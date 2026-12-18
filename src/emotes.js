import * as THREE from 'three';

// Emotes for the astronaut (and for co-op players): animation + little effects.
export const EMOTES = [
  { id: 'wave', name: 'Winken', icon: '👋', dur: 2.4 },
  { id: 'dance', name: 'Robo-Tanz', icon: '🕺', dur: 5 },
  { id: 'flag', name: 'Flagge hissen', icon: '🚩', dur: 2.2 },
  { id: 'heureka', name: 'Heureka!', icon: '💡', dur: 2.2 },
  { id: 'jet', name: 'Jetpack-Hüpfer', icon: '🚀', dur: 2.6 },
  { id: 'stars', name: 'Sterne zeigen', icon: '✨', dur: 6 },
  { id: 'sit', name: 'Hinsetzen', icon: '🔥', dur: 9999 },
  { id: 'float', name: 'Schwerelos', icon: '🌌', dur: 4.5 },
  { id: 'highfive', name: 'High Five', icon: '🙌', dur: 2.5 },
  { id: 'selfie', name: 'Selfie', icon: '📸', dur: 2.2 },
];
const byId = Object.fromEntries(EMOTES.map(e => [e.id, e]));

function bubble(text) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(64, 58, 50, 0, 7); g.fill(); g.beginPath(); g.moveTo(50, 100); g.lineTo(64, 124); g.lineTo(76, 100); g.fill();
  g.font = '64px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 64, 62);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true })); sp.scale.setScalar(0.6); sp.renderOrder = 11; return sp;
}
export function swissFlag() {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.8, 6), new THREE.MeshStandardMaterial({ color: '#d8d8d8', metalness: 0.7, roughness: 0.3 })); pole.position.y = 0.9; g.add(pole);
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#d52b1e'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#fff'; x.fillRect(26, 13, 12, 38); x.fillRect(13, 26, 38, 12);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6, 8, 1), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide, roughness: 0.8 }));
  cloth.position.set(0.32, 1.45, 0); cloth.name = 'cloth'; g.add(cloth); g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
export const DIPPER = [[0, 0], [1, 0.15], [2, 0.1], [3, 0.35], [3.3, 1.3], [4.4, 1.5], [4.6, 0.55]];

export class Emotes {
  constructor(scene, particles, sound) { this.scene = scene; this.p = particles; this.sound = sound; this.flags = []; this.fx = []; }
  play(actor, id) {
    const e = byId[id]; if (!e) return;
    this.stop(actor);
    actor.emote = { id, t: 0, dur: e.dur };
    const b = bubble(e.icon); b.position.y = 2.45; actor.obj.add(b); actor.emote.bubble = b;
    const pos = actor.obj.position;
    if (id === 'flag') { setTimeout(() => { const f = swissFlag(); const fw = new THREE.Vector3(Math.cos(actor.obj.rotation.y), 0, -Math.sin(actor.obj.rotation.y));
      f.position.copy(pos).addScaledVector(fw, 0.8); this.scene.add(f); this.flags.push({ f, t: 60 }); this.p.dust(f.position.x, f.position.y, f.position.z, 10, '#8a7a5a'); this.sound.thunk?.(f.position.x, f.position.y, f.position.z); }, 900); }
    if (id === 'heureka') { this.p.sparks(pos.x, pos.y + 2.2, pos.z, 26); this.sound.jingle?.(); }
    if (id === 'stars') { const g = new THREE.Group(), m = new THREE.SpriteMaterial({ color: '#fff6c8', transparent: true, depthTest: false, blending: THREE.AdditiveBlending });
      const pts = DIPPER.map(([x, y]) => new THREE.Vector3(x * 1.2 - 2.6, y * 1.2, 0));
      pts.forEach(p => { const s = new THREE.Sprite(m); s.position.copy(p); s.scale.setScalar(0.35); g.add(s); });
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.6, depthTest: false })));
      g.position.set(pos.x, pos.y + 7, pos.z); g.lookAt(pos.x + Math.cos(actor.obj.rotation.y) * 10, pos.y + 4, pos.z - Math.sin(actor.obj.rotation.y) * 10);
      this.scene.add(g); this.fx.push({ o: g, t: e.dur }); }
  }
  stop(actor) { if (!actor.emote) return; actor.obj.remove(actor.emote.bubble); actor.emote = null;
    for (const k of ['armL', 'armR', 'legL', 'legR']) if (actor[k]) actor[k].rotation.x = 0; if (actor.body) actor.body.rotation.set(0, 0, 0); actor.obj.children.forEach(c => { if (c.name === 'selfiecam') c.visible = false; }); }
  // call after the normal walk animation; returns a vertical offset for the body
  apply(actor, dt, t) {
    const em = actor.emote; if (!em) return 0;
    em.t += dt; const k = em.t, { body, armL, armR, legL, legR } = actor;
    if (em.bubble) em.bubble.material.opacity = Math.min(1, (em.dur - k) * 2, k * 4);
    if (k > em.dur) { this.stop(actor); return 0; }
    let y = 0;
    switch (em.id) {
      case 'wave': armR.rotation.z = 2.9; armR.rotation.x = Math.sin(k * 12) * 0.45; break;
      case 'dance': { const b = Math.floor(k * 2.5) % 4; armL.rotation.z = [0.3, 1.6, 0.3, 3][b]; armR.rotation.z = [1.6, 0.3, 3, 0.3][b];
        body.rotation.y = Math.sin(k * 5) * 0.35; legL.rotation.z = b % 2 ? 0.4 : 0; legR.rotation.z = b % 2 ? 0 : -0.4; y = Math.abs(Math.sin(k * 7.85)) * 0.08; break; }
      case 'flag': armR.rotation.z = k < 0.9 ? 2.6 - k * 1.5 : 0.6; armL.rotation.z = k < 0.9 ? 2.4 - k * 1.4 : 0.4; body.rotation.z = k < 0.9 ? 0.25 : 0; break;
      case 'heureka': armR.rotation.z = 3; armL.rotation.z = 3; y = Math.max(0, Math.sin(Math.min(1, k * 1.6) * Math.PI)) * 0.7; break;
      case 'jet': y = Math.max(0, Math.sin(Math.min(1, k / 2.2) * Math.PI)) * 2.6; armL.rotation.z = -0.4; armR.rotation.z = -0.4; legL.rotation.z = 0.2; legR.rotation.z = -0.2;
        if (y > 0.05 && k < 2.2) { const p = actor.obj.position; for (let i = 0; i < 3; i++) this.p.glow.spawn({ x: p.x - Math.cos(actor.obj.rotation.y) * 0.35, y: p.y + y + 0.9, z: p.z + Math.sin(actor.obj.rotation.y) * 0.35, vx: (Math.random() - .5) * 0.6, vy: -3 - Math.random() * 2, vz: (Math.random() - .5) * 0.6, life: 0.35, size: 0.22, r: 1, gg: 0.55 + Math.random() * 0.3, b: 0.15, a: 1 }); }
        if (k > 2.15 && !em.landed) { em.landed = true; const p = actor.obj.position; this.p.dust(p.x, p.y, p.z, 16, '#b5a58a'); } break;
      case 'stars': armR.rotation.z = 2.5; armR.rotation.x = 0.2; body.rotation.z = -0.15; break;
      case 'sit': legL.rotation.z = 1.5; legR.rotation.z = 1.5; y = -0.45; armL.rotation.z = 0.9 + Math.sin(t * 2) * 0.05; armR.rotation.z = 0.9 + Math.sin(t * 2 + 1) * 0.05; body.rotation.z = 0.1; break;
      case 'float': y = 0.6 + Math.sin(k * 2) * 0.15; body.rotation.z = -1.3 * Math.min(1, k); armL.rotation.z = 1.4 + Math.sin(k * 1.3) * 0.3; armR.rotation.z = 1.4 - Math.sin(k * 1.1) * 0.3; legL.rotation.z = 0.3; legR.rotation.z = -0.2; break;
      case 'highfive': armR.rotation.z = 2.4; armR.rotation.x = -0.3; break;
      case 'selfie': armR.rotation.z = 2.2; armR.rotation.x = -0.6; body.rotation.y = 0.3; break;
    }
    return y;
  }
  update(dt, t) {
    for (const f of this.flags) { f.t -= dt; const c = f.f.getObjectByName('cloth'), pa = c.geometry.attributes.position;
      for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) + 0.3; pa.setZ(i, Math.sin(t * 6 - x * 6) * 0.06 * x); } pa.needsUpdate = true;
      if (f.t <= 0) this.scene.remove(f.f); }
    this.flags = this.flags.filter(f => f.t > 0);
    for (const f of this.fx) { f.t -= dt; f.o.traverse(o => { if (o.material) o.material.opacity = Math.min(1, f.t, (6 - f.t) * 2) * (o.isLine ? 0.6 : 1); }); if (f.t <= 0) this.scene.remove(f.o); }
    this.fx = this.fx.filter(f => f.t > 0);
  }
}
