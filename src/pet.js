import {detail} from './craft.js';
import * as THREE from 'three';
import { height, isWater } from './terrain.js';

// A companion that follows you. The fox sniffs around and sometimes digs something up, the robot hovers and scans.
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.8, metalness: o.m ?? 0, flatShading: true, emissive: o.e || '#000' });
function fox(C = {}) {
  const g = new THREE.Group(), fur = M(C.fur || '#d9742e'), white = M(C.white || '#f4ebe0'), dark = M(C.dark || '#3a2a20');
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6).scale(1.6, 0.9, 0.85), fur); body.position.y = 0.32; g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.15, 7, 5).scale(1.5, 0.6, 0.8), white); belly.position.set(0.05, 0.26, 0); g.add(belly);
  const head = new THREE.Group(); head.position.set(0.32, 0.45, 0); g.add(head);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), fur));
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 6).rotateZ(-Math.PI / 2), white); snout.position.set(0.15, -0.03, 0); head.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 5, 4), dark); nose.position.set(0.24, -0.03, 0); head.add(nose);
  for (const z of [-0.07, 0.07]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.13, 4), fur); ear.position.set(-0.02, 0.14, z); head.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 5, 4), dark); eye.position.set(0.1, 0.03, z * 0.9); head.add(eye); }
  const tail = new THREE.Group(); tail.position.set(-0.3, 0.38, 0); g.add(tail);
  const t1 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 7, 5).scale(2.2, 0.9, 0.9), fur); t1.position.x = -0.18; tail.add(t1);
  const t2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), white); t2.position.x = -0.38; tail.add(t2);
  const legs = [];
  for (const [x, z] of [[0.18, -0.08], [0.18, 0.08], [-0.18, -0.08], [-0.18, 0.08]]) { const l = new THREE.Group(); l.position.set(x, 0.25, z); const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.25, 0.05), dark); m.position.y = -0.12; l.add(m); g.add(l); legs.push(l); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  detail(head,(b,p)=>{
    for(const z of [-1,1]){
      p(0xffefd5,.078,-.032,z*.084,.081,.049,.061,0,z*.32);
      p(0x542e24,.005,.145,z*.07,.014,.043,.023);
      p(0xffffff,.116,.037,z*.07,.006,.006,.006);
      p(0x8a3d23,.097,.059,z*.058,.012,.009,.028);
    }
  });
  detail(g,(b,p,t)=>{t(0x126176,.239,.39,0,.148,.061,.143,0,0,-.98);p(0xffb943,.35,.278,0,.029,.041,.042);});
  for(const leg of legs)detail(leg,(b,p)=>p(0x392e29,.018,-.215,0,.055,.036,.036));
  return { g, head, tail, legs, hover: 0 };
}
function robot() {
  const g = new THREE.Group(), shell = M('#e8ecef', { m: 0.4, r: 0.35 }), dark = M('#2a3038', { m: 0.6, r: 0.4 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), shell); body.position.y = 0.7; g.add(body);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6).scale(1, 0.6, 1.4), new THREE.MeshBasicMaterial({ color: '#5fe0ff', toneMapped: false })); eye.position.set(0.17, 0.72, 0); g.add(eye);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 20).rotateX(Math.PI / 2), dark); ring.position.y = 0.66; g.add(ring);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 4), dark); ant.position.set(-0.05, 0.95, 0); g.add(ant);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), new THREE.MeshBasicMaterial({ color: '#ff5a4a', toneMapped: false })); tip.position.set(-0.05, 1.06, 0); g.add(tip);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#5fe0ff', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  beam.position.y = 0.3; beam.rotation.x = Math.PI; g.add(beam);
  g.traverse(o => { if (o.isMesh && o !== beam) o.castShadow = true; });
  detail(g,(b,p,t,h)=>{
    for(const s of [-1,1]){t(0xff922e,0,.72,s*.187,.065,.052,.065,Math.PI/2);t(0x233747,0,.72,s*.216,.04,.02,.04,Math.PI/2);}
    h(0x64edff,0,.617,0,.176,.009,Math.PI/2);
  });
  return { g, head: body, tail: tip, legs: [], hover: 1, beam };
}

export class Pet {
  constructor(scene) { this.scene = scene; this.kind = ''; this.o = null; this.pos = new THREE.Vector3(); this.face = 0; this.walk = 0; this.digT = 40 + Math.random() * 40; this.state = 'follow'; }
  set(kind) {
    if (kind === this.kind) return; if (this.o) this.scene.remove(this.o.g); this.kind = kind; this.o = null;
    if (kind === 'fuchs') this.o = fox(); if (kind === 'roboter') this.o = robot();
    if (kind === 'hund') { this.o = fox({ fur: '#a8743f', white: '#f0e2c8', dark: '#3a2a20' }); this.o.tail.scale.set(.6, 1, 1); this.o.head.children.forEach(c => { if (c.geometry?.type === 'ConeGeometry' && c.position.y > .1) { c.rotation.z = 2.4; c.position.y = .06; } }); }
    if (kind === 'katze') { this.o = fox({ fur: '#5a5a62', white: '#e8e8ea', dark: '#222226' }); this.o.g.scale.setScalar(.8); this.o.tail.scale.set(1.2, .5, .5); }
    if (this.o) this.scene.add(this.o.g);
  }
  // onFind(x, z) is called when the pet digs something up
  // home: where to sleep at night (a house near the player), or null
  update(dt, t, player, onFind, particles, home = null) {
    if (!this.o) return; const o = this.o;
    const sleeping = !!home && !o.hover;
    const target = sleeping ? home.clone() : new THREE.Vector3(player.pos.x - Math.cos(player.face) * 1.3 + Math.sin(player.face) * 0.9, 0, player.pos.z + Math.sin(player.face) * 1.3 + Math.cos(player.face) * 0.9);
    if (sleeping && this.state === 'dig') this.state = 'follow';
    if (this.pos.distanceTo(target) > 25) this.pos.copy(target);
    const d = new THREE.Vector3(target.x - this.pos.x, 0, target.z - this.pos.z), L = d.length();
    let moving = false;
    this.digT -= dt;
    if (this.state === 'dig') { this.digLeft -= dt; if (Math.random() < dt * 8) particles.dust(this.pos.x + Math.cos(this.face) * 0.3, this.pos.y, this.pos.z - Math.sin(this.face) * 0.3, 2, '#8a6a4a');
      if (this.digLeft <= 0) { this.state = 'follow'; onFind(this.pos.x + Math.cos(this.face) * 0.4, this.pos.z - Math.sin(this.face) * 0.4); } }
    else if (L > 0.6) { const sp = Math.min(L, (L > 4 ? 7 : 3.2) * dt); this.pos.addScaledVector(d.normalize(), sp); this.face = Math.atan2(-d.z, d.x); moving = true; }
    else if (sleeping) { if (Math.random() < dt * .4) particles.dust?.(this.pos.x, this.pos.y + .6, this.pos.z, 1, '#ffffff'); }
    else if (this.digT <= 0 && player.speed < 0.1) { this.digT = 60 + Math.random() * 60; this.state = 'dig'; this.digLeft = 2.5; }
    const gh = height(this.pos.x, this.pos.z); this.pos.y = sleeping && L < 1 ? home.y : (gh < 0 && isWater(this.pos.x, this.pos.z) ? 0 : gh);
    this.walk += dt * (moving ? 14 : 0);
    o.g.position.set(this.pos.x, this.pos.y + (o.hover ? 0.25 + Math.sin(t * 2.5) * 0.08 : 0), this.pos.z);
    o.g.rotation.x = sleeping && L < 0.7 ? 0 : 0; if (!o.hover) o.g.scale.y = (sleeping && L < 0.7 ? .55 : 1) * (this.kind === 'katze' ? .8 : 1);
    let df = this.face - o.g.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); o.g.rotation.y += df * Math.min(1, dt * 8);
    o.legs.forEach((l, i) => l.rotation.z = moving ? Math.sin(this.walk + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.5 : 0)) * 0.6 : 0);
    if (!o.hover) { o.tail.rotation.y = Math.sin(t * (moving ? 10 : 3)) * 0.4; o.head.rotation.z = this.state === 'dig' ? -0.6 + Math.sin(t * 20) * 0.1 : Math.sin(t * 1.3) * 0.08; o.g.position.y -= this.state === 'dig' ? 0.05 : 0; }
    else { o.tail.material.color.set((t % 1.2) < 0.15 ? '#ff5a4a' : '#5a1a1a'); o.beam.visible = this.state === 'dig'; o.g.rotation.z = moving ? -0.15 : 0; }
  }
}
