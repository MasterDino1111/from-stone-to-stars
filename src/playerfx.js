import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Extra detail for the astronaut: tools in hand, reflective visor, Swiss patch, backpack antenna with blinking light,
// footprints in sand and breath puffs on cold nights.
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.7, metalness: o.m ?? 0, flatShading: true, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1 });

function axe() {
  const g = new THREE.Group();
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.62, 6), M('#8a6038')); h.rotation.z = Math.PI / 2; h.position.x = 0.22; g.add(h);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.035), M('#c87a4a', { r: 0.35, m: 0.7 })); head.position.set(0.5, 0.06, 0); g.add(head);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.24, 0.02), M('#e8c8a0', { r: 0.2, m: 0.9 })); edge.position.set(0.5, 0.06, 0); edge.position.y = 0.06; edge.position.x = 0.53; g.add(edge);
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 6), M('#5a3a22')); wrap.rotation.z = Math.PI / 2; wrap.position.x = 0.0; g.add(wrap);
  return g;
}
function pick() {
  const g = new THREE.Group();
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.62, 6), M('#8a6038')); h.rotation.z = Math.PI / 2; h.position.x = 0.22; g.add(h);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.04), M('#8a8680', { r: 0.4, m: 0.6 })); head.position.set(0.5, 0, 0); head.rotation.z = 0.12; g.add(head);
  for (const s of [1, -1]) { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 5), M('#b0aca4', { r: 0.3, m: 0.8 })); tip.position.set(0.52 - s * 0.02, s * 0.25, 0); tip.rotation.z = s > 0 ? 0.1 : Math.PI - 0.1; g.add(tip); }
  return g;
}
function swissPatch() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.012), M('#d52b1e', { r: 0.6 })));
  const w = M('#ffffff', { r: 0.6 });
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.02, 0.014), w), b = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.068, 0.014), w); a.position.z = b.position.z = 0.002; g.add(a, b);
  return g;
}

export class PlayerFx {
  constructor(scene, renderer, player) {
    this.p = player; this.scene = scene;
    // reflective visor
    const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    player.obj.traverse(o => { if (o.isMesh && o.material.name?.startsWith('visor')) {
      o.material = new THREE.MeshPhysicalMaterial({ color: '#1b2a44', metalness: 0.95, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, envMap: env, envMapIntensity: 1.6, emissive: '#0a1428', flatShading: false });
    } });
    // tools in the right hand (arm pivot at shoulder, hand ~0.56 m below)
    this.tools = { axe: axe(), pick: pick() };
    for (const t of Object.values(this.tools)) { t.position.set(0.05, -0.55, 0.02); t.visible = false; player.armR.add(t); }
    // tool on the back when not in use
    this.back = axe(); this.back.scale.setScalar(0.9); this.back.position.set(-0.42, 1.25, 0.12); this.back.rotation.set(0, 0, 1.9); player.body.add(this.back);
    // Swiss patch on the left upper arm, facing outwards
    const sp = swissPatch(); sp.position.set(0.03, -0.12, -0.115); sp.rotation.y = Math.PI; player.armL.add(sp);
    // antenna + blinking light on the backpack
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.35, 4), M('#cccccc', { m: 0.8, r: 0.3 })); ant.position.set(-0.3, 1.52, -0.14); player.body.add(ant);
    this.led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 4), new THREE.MeshBasicMaterial({ color: '#ff4a3a', toneMapped: false })); this.led.position.set(-0.3, 1.7, -0.14); player.body.add(this.led);
    this.chest = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.03, 0.06), new THREE.MeshBasicMaterial({ color: '#5fe0ff', toneMapped: false })); this.chest.position.set(0.245, 1.15, -0.06); player.body.add(this.chest);
    // footprints
    this.prints = []; const pg = new THREE.PlaneGeometry(0.13, 0.24).rotateX(-Math.PI / 2);
    for (let i = 0; i < 50; i++) { const m = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: '#7a6440', transparent: true, opacity: 0, depthWrite: false })); m.renderOrder = 1; scene.add(m); this.prints.push({ m, t: 0 }); }
    this.pi = 0; this.toolT = 0; this.tool = 'axe'; this.breathT = 2;
  }
  use(kind) { this.tool = kind === 'baum' ? 'axe' : 'pick'; this.toolT = 1.6; }
  footprint(x, y, z, face, side) {
    const f = this.prints[this.pi++ % this.prints.length], off = side ? 0.1 : -0.1;
    f.m.position.set(x + Math.sin(face) * off, y + 0.015, z + Math.cos(face) * off); f.m.rotation.y = face - Math.PI / 2; f.t = 10;
  }
  update(dt, t, { night, particles }) {
    this.toolT = Math.max(0, this.toolT - dt);
    for (const [k, m] of Object.entries(this.tools)) m.visible = this.toolT > 0 && k === this.tool;
    this.back.visible = !(this.toolT > 0 && this.tool === 'axe');
    this.led.visible = (t % 1.6) < 0.12; this.led.material.color.set(night > 0.5 ? '#ff4a3a' : '#7dff6a');
    this.chest.material.color.setHSL(0.53, 1, 0.5 + Math.sin(t * 3) * 0.15);
    for (const f of this.prints) if (f.t > 0) { f.t -= dt; f.m.material.opacity = Math.min(0.45, f.t / 10 * 0.6); }
    // breath vapour when it's cold at night
    this.breathT -= dt;
    if (night > 0.6 && this.breathT <= 0) { this.breathT = 2.8 + Math.random(); const p = this.p, fwd = [Math.cos(p.face), -Math.sin(p.face)];
      for (let i = 0; i < 3; i++) particles.soft.spawn({ x: p.pos.x + fwd[0] * 0.3, y: p.pos.y + 1.55, z: p.pos.z + fwd[1] * 0.3, vx: fwd[0] * 0.3 + (Math.random() - .5) * 0.1, vy: 0.15, vz: fwd[1] * 0.3,
        life: 1.4, size: 0.08, grow: 0.22, drag: 1.2, r: 0.92, gg: 0.95, b: 1, a: 0.28 }); }
  }
}
