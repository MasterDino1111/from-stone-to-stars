import * as THREE from 'three';
import { height, inIsland, R } from './terrain.js';

// A checkpoint race around the island: glowing rings, the next one blinks, finish time is kept as a record.
function course() {
  const pts = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + 0.3, r = R * (0.42 + 0.18 * Math.sin(i * 2.3));
    let x = Math.cos(a) * r, z = Math.sin(a) * r / 1.08;
    for (let k = 0; k < 10 && (!inIsland(x, z) || height(x, z) < 0.2); k++) { x *= 0.9; z *= 0.9; }
    pts.push(new THREE.Vector3(x, Math.max(0, height(x, z)), z));
  }
  return pts;
}

export class Race {
  constructor(scene) { this.scene = scene; this.active = false; this.pts = course(); this.rings = []; this.best = +(localStorage.getItem('vszs-race') || 0); }
  start() {
    this.stop(); this.active = true; this.i = 0; this.t = -3; this.lastCount = 4;
    this.pts.forEach((p, i) => {
      const g = new THREE.Group(); g.position.copy(p);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.12, 8, 32), new THREE.MeshBasicMaterial({ color: '#ffd23a', transparent: true, opacity: 0.85, toneMapped: false }));
      ring.position.y = 1.8; g.add(ring);
      const n = this.pts[(i + 1) % this.pts.length]; g.rotation.y = -Math.atan2(n.z - p.z, n.x - p.x) + Math.PI / 2;
      for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 6), new THREE.MeshStandardMaterial({ color: '#555' })); post.position.set(s * 1.6, 0.9, 0); g.add(post); }
      this.scene.add(g); this.rings.push({ g, ring });
    });
  }
  stop() { for (const r of this.rings) this.scene.remove(r.g); this.rings = []; this.active = false; }
  // returns events: 'count3' .. 'go', 'checkpoint', 'finish'
  update(dt, pos) {
    if (!this.active) return null;
    this.t += dt; let ev = null;
    if (this.t < 0) { const c = Math.ceil(-this.t); if (c < this.lastCount) { this.lastCount = c; ev = 'count' + c; } }
    else if (this.lastCount > 0) { this.lastCount = 0; ev = 'go'; }
    this.rings.forEach((r, k) => { const next = k === this.i, done = k < this.i; r.ring.material.color.set(done ? '#5a6a5a' : next ? '#7dff6a' : '#ffd23a');
      r.ring.material.opacity = done ? 0.25 : next ? 0.6 + Math.sin(this.t * 8) * 0.35 : 0.7; r.ring.rotation.z += dt * (next ? 2 : 0.3); });
    if (this.t >= 0 && this.i < this.pts.length) {
      const p = this.pts[this.i];
      if (Math.hypot(pos.x - p.x, pos.z - p.z) < 2.2) { this.i++; ev = this.i === this.pts.length ? 'finish' : 'checkpoint'; }
    }
    if (ev === 'finish') { this.time = this.t; if (!this.best || this.t < this.best) { this.best = this.t; this.record = true; try { localStorage.setItem('vszs-race', this.t.toFixed(2)); } catch (e) { /* ignore */ } } else this.record = false; setTimeout(() => this.stop(), 1500); }
    return ev;
  }
  get next() { return this.active ? this.pts[this.i] : null; }
}
export const fmtTime = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
