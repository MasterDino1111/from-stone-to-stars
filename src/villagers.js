import * as THREE from 'three';
import { height } from './terrain.js';

// Survivors who move into stone huts. They walk to machines near their hut and work there (30 % faster),
// sleep at night and need food. Every client animates them; only the host's boost and hunger count.
const NAMES = ['Mira', 'Jonas', 'Lea', 'Noah', 'Elif', 'Luca', 'Nina', 'Arda', 'Sofia', 'Tim', 'Yara', 'Ben', 'Aiko', 'Malik'];
const SKIN = ['#e8b99a', '#c98e6a', '#8d5a3c', '#f1cfb4'], TUNIC = ['#a0583c', '#5f7f9a', '#7a8a4a', '#9a6a9a', '#c99a4a'], HAIR = ['#3a2a1e', '#6a4a2a', '#c9a060', '#1e1a18', '#8a3a24'];

function person(seed) {
  const r = i => [SKIN, TUNIC, HAIR][i][(seed * (7 + i * 3)) % [SKIN, TUNIC, HAIR][i].length];
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true });
  const skin = M(r(0)), tunic = M(r(1)), hair = M(r(2)), pants = M('#5a4a3a'), belt = M('#3a2a1a');
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.5, 7), tunic); body.position.y = 0.72; g.add(body);
  const bl = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.05, 7), belt); bl.position.y = 0.55; g.add(bl);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), skin); head.position.y = 1.1; g.add(head);
  const hr = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), hair); hr.position.y = 1.12; hr.rotation.z = 0.25; g.add(hr);
  const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.025, 0.12), M('#1a1a1a')); eyes.position.set(0.12, 1.12, 0); g.add(eyes);
  const limb = (w, h, mat, x, y, z) => { const p = new THREE.Group(); p.position.set(x, y, z); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat); m.position.y = -h / 2; p.add(m); g.add(p); return p; };
  const legL = limb(0.1, 0.48, pants, 0, 0.5, -0.08), legR = limb(0.1, 0.48, pants, 0, 0.5, 0.08);
  const armL = limb(0.08, 0.42, tunic, 0, 0.94, -0.21), armR = limb(0.08, 0.42, tunic, 0, 0.94, 0.21);
  const tool = new THREE.Group(); tool.position.y = -0.4; armR.add(tool);
  const th = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 5), M('#8a6a42')); th.position.set(0.18, 0, 0); th.rotation.z = Math.PI / 2; tool.add(th);
  const tb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.03), M('#c87a4a')); tb.position.set(0.42, 0.05, 0); tool.add(tb);
  // hunger bubble
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(32, 28, 24, 0, 7); x.fill(); x.fillStyle = '#e8463a'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.fillText('!', 32, 41);
  const bub = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); bub.scale.setScalar(0.35); bub.position.y = 1.5; bub.visible = false; g.add(bub);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, legL, legR, armL, armR, tool, bub, body };
}

export class Villagers {
  constructor(scene, world) { this.scene = scene; this.world = world; this.list = []; this.hungry = false; this.seed = 1; }
  sync() {
    const huts = this.world.buildings.filter(b => b.type === 'steinhuette');
    // two per hut
    for (const h of huts) for (let k = 0; k < 2; k++) if (!this.list.some(v => v.hut === h && v.k === k)) {
      const p = person(this.seed++); this.scene.add(p.g);
      const pos = new THREE.Vector3(h.x + 1 + (k ? 0.7 : -0.7), h.y, h.z + 2.3);
      p.g.position.copy(pos);
      this.list.push({ ...p, name: NAMES[(this.seed - 2) % NAMES.length], hut: h, k, pos, target: null, job: null, state: 'idle', t: Math.random() * 3, walk: 0, face: 0 });
    }
    for (const v of [...this.list]) if (!huts.includes(v.hut)) { this.scene.remove(v.g); this.list.splice(this.list.indexOf(v), 1); }
  }
  get count() { return this.list.length; }
  jobFor(v) {
    let best = null, bd = 16;
    for (const b of this.world.buildings) {
      if (b.def.kind !== 'producer' && b.def.kind !== 'crafter') continue;
      const d = Math.hypot(b.x + b.def.size / 2 - v.hut.x - 1, b.z + b.def.size / 2 - v.hut.z - 1);
      const taken = this.list.filter(o => o !== v && o.job === b).length;
      if (d + taken * 6 < bd) { bd = d + taken * 6; best = b; }
    }
    return best;
  }
  update(dt, t, night, playerPos) {
    this.sync();
    const boost = new Map();
    for (const v of this.list) {
      v.t -= dt; v.bub.visible = this.hungry && Math.sin(t * 4) > -0.3;
      const sleep = night > 0.75;
      if (v.t <= 0) {
        v.t = 6 + Math.random() * 8;
        if (sleep) { v.job = null; v.state = 'walk'; v.target = new THREE.Vector3(v.hut.x + 1, v.hut.y, v.hut.z + 1.1); v.goal = 'sleep'; }
        else { v.job = this.jobFor(v); v.state = 'walk';
          if (v.job) { const s = v.job.def.size, a = Math.random() * 6.28; v.target = new THREE.Vector3(v.job.x + s / 2 + Math.cos(a) * (s / 2 + 0.6), 0, v.job.z + s / 2 + Math.sin(a) * (s / 2 + 0.6)); v.goal = 'work'; }
          else { v.target = new THREE.Vector3(v.hut.x + 1 + (Math.random() - .5) * 6, 0, v.hut.z + 1 + (Math.random() - .5) * 6); v.goal = 'idle'; } }
      }
      let moving = false;
      if (v.state === 'walk' && v.target) {
        const d = new THREE.Vector3(v.target.x - v.pos.x, 0, v.target.z - v.pos.z), L = d.length();
        if (L < 0.15) { v.state = v.goal; if (v.goal === 'sleep') v.g.visible = false; }
        else { const sp = (this.hungry ? 0.9 : 1.6) * dt; v.pos.addScaledVector(d.normalize(), Math.min(L, sp)); v.face = Math.atan2(-d.z, d.x); moving = true; v.g.visible = true; }
      }
      if (!sleep && v.state === 'sleep') { v.g.visible = true; v.state = 'idle'; v.t = 0; }
      v.pos.y = Math.max(0, height(v.pos.x, v.pos.z));
      v.g.position.copy(v.pos);
      let df = v.face - v.g.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); v.g.rotation.y += df * Math.min(1, dt * 8);
      const working = v.state === 'work' && v.job && this.world.buildings.includes(v.job);
      if (working) { const b = v.job; v.face = Math.atan2(-(b.z + b.def.size / 2 - v.pos.z), b.x + b.def.size / 2 - v.pos.x); if (!this.hungry) boost.set(b.id, Math.min(1.9, (boost.get(b.id) || 1) + 0.3)); }
      v.walk += dt * (moving ? 9 : 0);
      const sw = moving ? Math.sin(v.walk) * 0.6 : 0, hit = working ? Math.max(0, Math.sin(t * 5 + v.k * 2)) * 1.6 : 0;
      v.legL.rotation.z = sw; v.legR.rotation.z = -sw; v.armL.rotation.z = -sw * 0.8; v.armR.rotation.z = sw * 0.8 + hit;
      if (playerPos && v.g.visible && v.pos.distanceTo(playerPos) < 3.5 && !working) { v.armL.rotation.z = 2.8 + Math.sin(t * 10) * 0.3; v.face = Math.atan2(-(playerPos.z - v.pos.z), playerPos.x - v.pos.x); }
      v.tool.visible = working; v.body.position.y = 0.72 + (moving ? Math.abs(Math.cos(v.walk)) * 0.03 : Math.sin(t * 1.5 + v.k) * 0.008);
    }
    this.world.boost = boost;
  }
}
