import * as THREE from 'three';
import { Fire } from './fire.js';

// Extra detail + animation for the charcoal kiln (Kohlemeiler): glowing vents, top fire,
// smoke that changes with the burn (white steam -> grey -> thin blue), wood stack and charcoal pile that fill up.
const moundY = r => 0.547 * Math.sqrt(Math.max(0, 1 - (r / 0.884) ** 2)) - 0.034;
const wood = new THREE.MeshStandardMaterial({ color: '#8a5a34', roughness: 0.9, flatShading: true });
const woodEnd = new THREE.MeshStandardMaterial({ color: '#c9955e', roughness: 0.9, flatShading: true });
const coal = new THREE.MeshStandardMaterial({ color: '#1d1b1a', roughness: 0.55, metalness: 0.1, flatShading: true });
const handle = new THREE.MeshStandardMaterial({ color: '#9b7048', roughness: 0.85, flatShading: true });
const blade = new THREE.MeshStandardMaterial({ color: '#6d6a66', roughness: 0.5, metalness: 0.5, flatShading: true });
const logGeo = new THREE.CylinderGeometry(0.06, 0.065, 0.55, 7).rotateZ(Math.PI / 2);
const lumpGeo = new THREE.DodecahedronGeometry(0.06, 0);

export class MeilerFx {
  constructor(scene, b, particles, sound) {
    this.b = b; this.p = particles; this.sound = sound;
    const s = b.def.size; this.cx = b.x + s / 2; this.cz = b.z + s / 2; this.y = b.y;
    const g = this.g = new THREE.Group(); g.position.set(this.cx, b.y, this.cz); g.rotation.y = -b.rot * Math.PI / 2; scene.add(g);
    // glowing vent holes poked into the earth
    this.vents = [];
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2 + 0.3, r = i % 2 ? 0.62 : 0.48, y = moundY(r);
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.045, 8), new THREE.MeshBasicMaterial({ color: '#ff6a1a', transparent: true, toneMapped: false, depthWrite: false }));
      const n = new THREE.Vector3(Math.cos(a) * r / 0.884, y / 0.547 * 0.9 + 0.2, Math.sin(a) * r / 0.884).normalize();
      m.position.set(Math.cos(a) * r, y + 0.005, Math.sin(a) * r); m.lookAt(m.position.clone().add(n)); m.position.addScaledVector(n, 0.01);
      const rim = new THREE.Mesh(new THREE.RingGeometry(0.045, 0.075, 8), new THREE.MeshStandardMaterial({ color: '#2a2018', roughness: 1 }));
      rim.position.copy(m.position).addScaledVector(n, -0.003); rim.quaternion.copy(m.quaternion);
      g.add(m, rim); this.vents.push({ m, phase: Math.random() * 6.28, pos: m.position.clone().addScaledVector(n, 0.05) });
    }
    // fire licking out of the top vent
    this.fire = new Fire(g, 0, 0.62, 0, 0.42, 0.13); this.fire.setPower(0);
    // wood stack waiting to go in (front-right corner)
    this.logs = new THREE.Group(); this.logs.position.set(0.72, 0, 0.72); this.logs.rotation.y = Math.PI / 4; g.add(this.logs);
    const slots = [[-0.07, 0.065], [0.07, 0.065], [0, 0.18], [-0.14, 0.065], [0.14, 0.065], [-0.07, 0.18], [0.07, 0.18], [0, 0.29]];
    slots.forEach(([z, y]) => { const l = new THREE.Mesh(logGeo, wood); l.position.set(0, y, z); l.castShadow = true;
      for (const sx of [-0.276, 0.276]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.06, 7), woodEnd); e.position.set(sx, 0, 0); e.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2; l.add(e); }
      l.visible = false; this.logs.add(l); });
    // finished charcoal pile (front-left corner)
    this.coal = new THREE.Group(); this.coal.position.set(-0.72, 0, 0.72); g.add(this.coal);
    for (let i = 0; i < 14; i++) { const a = i * 2.4, r = Math.sqrt(i / 14) * 0.17, l = new THREE.Mesh(lumpGeo, coal);
      l.position.set(Math.cos(a) * r, 0.04 + (1 - r / 0.17) * 0.07 + (i > 9 ? 0.05 : 0), Math.sin(a) * r); l.rotation.set(i, i * 2, 0); l.scale.setScalar(0.8 + (i % 3) * 0.2);
      l.castShadow = true; l.visible = false; this.coal.add(l); }
    // shovel leaning against the mound
    const sh = new THREE.Group(); sh.position.set(-0.78, 0, -0.55); sh.rotation.set(0.0, 0.6, -0.42);
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.85, 6), handle); hd.position.y = 0.55;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.02), blade); bl.position.y = 0.06;
    sh.add(hd, bl); sh.traverse(o => o.castShadow = true); g.add(sh);
    this.fx = 0; this.vfx = 0; this.lastOut = b.out.length; this.heat = 0;
  }
  local(v) { return v.clone().applyEuler(this.g.rotation).add(this.g.position); }
  update(dt, t, camera) {
    const b = this.b, working = b.working, prog = b.def.time ? b.timer / b.def.time : 0;
    this.heat += ((working ? 1 : 0) - this.heat) * Math.min(1, dt * 0.6);
    const h = this.heat;
    // mound breathes with the fire inside
    b.obj.scale.y = b.def.scale * (1 + Math.sin(t * 1.3 + b.id) * 0.012 * h);
    for (const v of this.vents) { const k = (0.5 + 0.5 * Math.sin(t * 2.2 + v.phase)) * (0.7 + Math.random() * 0.3);
      v.m.material.opacity = 0.15 + h * (0.45 + k * 0.5); v.m.material.color.setRGB(1, 0.25 + k * 0.35 * h, 0.05); }
    this.fire.setPower(working ? 0.55 + Math.max(0, 0.5 - prog) * 0.8 : 0); this.fire.update(dt, t, camera);
    // stock visuals
    const wood = Math.min(8, (b.buf.holz || 0) * 2);
    this.logs.children.forEach((l, i) => l.visible = i < wood);
    const coalN = Math.min(14, Math.ceil(b.out.length * 2.8));
    this.coal.children.forEach((l, i) => l.visible = i < coalN);
    if (b.out.length > this.lastOut) { const top = this.local(new THREE.Vector3(0, 0.7, 0)); this.p.dust(top.x, top.y, top.z, 8, '#5a5450'); this.p.sparks(top.x, top.y, top.z, 10);
      this.sound.crumble(top.x, top.y, top.z); }
    this.lastOut = b.out.length;
    // smoke: thick white steam at the start of a burn, grey in the middle, thin blue haze when charcoal is nearly done
    this.fx -= dt; this.vfx -= dt;
    if (this.fx <= 0 && h > 0.05) { this.fx = 0.09 + (1 - h) * 0.4;
      const top = this.local(new THREE.Vector3(0, 0.66, 0));
      const c = prog < 0.3 ? [0.93, 0.93, 0.92] : prog < 0.75 ? [0.55, 0.53, 0.52] : [0.62, 0.68, 0.78];
      const a = (prog < 0.3 ? 0.55 : prog < 0.75 ? 0.45 : 0.22) * h;
      this.p.soft.spawn({ x: top.x + (Math.random() - .5) * 0.1, y: top.y, z: top.z + (Math.random() - .5) * 0.1, vx: 0.2 + Math.random() * 0.15, vy: 0.7 + Math.random() * 0.4, vz: (Math.random() - .5) * 0.15,
        life: 4.5 + Math.random() * 2.5, size: 0.25, grow: 0.55, drag: 0.35, r: c[0], gg: c[1], b: c[2], a });
      if (Math.random() < 0.08 * h) this.p.sparks(top.x, top.y + 0.1, top.z, 1);
    }
    if (this.vfx <= 0 && h > 0.05) { this.vfx = 0.25; const v = this.vents[Math.floor(Math.random() * this.vents.length)], p = this.local(v.pos);
      this.p.soft.spawn({ x: p.x, y: p.y, z: p.z, vx: 0.1, vy: 0.35 + Math.random() * 0.2, vz: 0, life: 2.5, size: 0.08, grow: 0.25, drag: 0.5, r: 0.8, gg: 0.8, b: 0.8, a: 0.3 * h }); }
  }
  get lightPos() { return this.local(new THREE.Vector3(0, 0.75, 0)); }
  dispose() { this.fire.dispose(); this.g.parent?.remove(this.g); }
}
