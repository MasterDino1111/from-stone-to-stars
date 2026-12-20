import {detail} from './craft.js';
import * as THREE from 'three';
import { mountain } from './rockwork.js';
import { bakeStatic } from './performance.js';
import { solid } from './mountain.js';
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.9, metalness: o.m ?? 0, flatShading: true, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1, side: o.side ?? THREE.FrontSide });
const jitter = (geo, a) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + (Math.random() - .5) * a, p.getY(i) + (Math.random() - .5) * a, p.getZ(i) + (Math.random() - .5) * a); geo.computeVertexNormals(); return geo; };
export const MOON = new THREE.Vector3(-1500,0,0);
const MR=42;
const CRATERS = Array.from({ length: 18 }, (_, i) => ({ x: Math.cos(i * 2.4) * (8 + (i * 7) % 30), z: Math.sin(i * 2.4) * (8 + (i * 11) % 30), r: 2 + (i * 5) % 6 }));
const moonH = (x, z) => { let h = 0; for (const c of CRATERS) { const d = Math.hypot(x - c.x, z - c.z) / c.r; if (d < 1.3) h += d < 1 ? -0.6 * (1 - d * d) * c.r * 0.25 : 0.25 * Math.sin((d - 1) / 0.3 * Math.PI) * c.r * 0.12; } return h; };

export class Places {
  constructor(scene, { height, particles, sound, toast }) {
    this.scene = scene; this.height = height; this.p = particles; this.sound = sound; this.toast = toast;
    this.kind = null; this.nodes = []; this.base = { stage: 0, mondstein: 0, chip: 0, eisen: 0 };
    this.cave=mountain(this);try{bakeStatic(this.cave,this.nodes.filter(n=>n.place==='cave').map(n=>n.obj));}catch(e){console.warn(e);}this.buildMoon();
    const drops=new THREE.InstancedMesh(new THREE.BoxGeometry(.065,.49,.08),new THREE.MeshStandardMaterial({color:'#83e0ef',emissive:'#176e82',transparent:true,opacity:.72}),72);
    drops.position.set(87,0,15);drops.frustumCulled=false;
    this.cave.add(drops);this.falls=drops;this.dropMatrix=new THREE.Matrix4();
    this.lightSpots.push({p:new THREE.Vector3(87,1,15),i:4,c:'#4ae6fd'});
  }
  buildMoon() {
    const g = new THREE.Group(); g.position.copy(MOON); g.visible = false; this.moon = g;
    const geo = new THREE.CircleGeometry(MR + 4, 96, 0, Math.PI * 2).rotateX(-Math.PI / 2), pa = geo.attributes.position;
    // circle geometry has only a rim; use a plane grid instead for crater detail
    const plane = new THREE.PlaneGeometry((MR + 4) * 2, (MR + 4) * 2, 120, 120).rotateX(-Math.PI / 2), pp = plane.attributes.position;
    for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i), d = Math.hypot(x, z); pp.setY(i, moonH(x, z) + (d > MR ? (d - MR) * 0.8 : 0) + (Math.random() - .5) * 0.05); }
    plane.computeVertexNormals(); geo.dispose(); void pa;
    const ground = new THREE.Mesh(plane, M('#a8a8ac')); ground.receiveShadow = true; ground.visible=false; g.add(ground);
    const stars = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 12), new THREE.MeshBasicMaterial({ color: '#000000', side: THREE.BackSide, fog: false })); g.add(stars);
    const sp = []; for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(280); if (v.y > -20) sp.push(v.x, v.y, v.z); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 1.2, sizeAttenuation: false, fog: false })));
    // the Earth hanging in the black sky
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#1f5fa8'; x.fillRect(0, 0, 256, 128);
    x.fillStyle = '#4f9a42'; for (let i = 0; i < 14; i++) { x.beginPath(); x.ellipse(Math.random() * 256, 20 + Math.random() * 88, 10 + Math.random() * 30, 6 + Math.random() * 16, Math.random(), 0, 7); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 24; i++) { x.beginPath(); x.ellipse(Math.random() * 256, Math.random() * 128, 8 + Math.random() * 24, 2 + Math.random() * 5, 0, 0, 7); x.fill(); }
    const earth = new THREE.Mesh(new THREE.SphereGeometry(14, 32, 16), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), fog: false })); earth.position.set(70, 55, -120); g.add(earth); this.earth = earth;
    const halo = new THREE.Mesh(new THREE.SphereGeometry(15.5, 32, 16), new THREE.MeshBasicMaterial({ color: '#7fc0ff', transparent: true, opacity: 0.25, side: THREE.BackSide, fog: false })); halo.position.copy(earth.position); g.add(halo);
    // lander and moon base site
    const lander = new THREE.Group(); lander.position.set(0, moonH(0, 0), 4);
    lander.add(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.1, 1.3, 8), M('#e8e8e8', { m: 0.4, r: 0.4 }))); lander.children[0].position.y = 1.4;
    lander.add(Object.assign(new THREE.Mesh(new THREE.ConeGeometry(0.8, 0.9, 8), M('#f2f2f2', { m: 0.3 })), {})); lander.children[1].position.y = 2.5;
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.78, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 5), M('#c9953c', { m: 0.7 })); leg.position.set(Math.cos(a) * 1, 0.55, Math.sin(a) * 1); leg.rotation.set(-Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5); lander.add(leg); }
    detail(lander,(b,p,t,h)=>{
      t(0x293548,0,.77,0,1.09,.19,1.09);
      h(0xf9af47,0,.84,0,1.082,.039,Math.PI/2);
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2;
        b(0x132e4b,.846*Math.sin(a),1.695,.846*Math.cos(a),.62,.32,.144,0,a);
        b(0x72dbf7,.92*Math.sin(a),1.72,.92*Math.cos(a),.46,.19,.026,0,a);
        t(0x515662,1.3*Math.cos(a+.78),.049,1.3*Math.sin(a+.78),.193,.097,.193);
      }
      for(const x of [-.214,.214])b(0xdb9545,x,.657,1.056,.043,1.29,.044,-.24);
      for(let i=0;i<6;i++)b(0xa5b8bd,0,.16+i*.2,1.18-i*.048,.449,.04,.04);
    });
    g.add(lander); this.lander = lander;
    this.baseG = new THREE.Group(); this.baseG.position.set(8, moonH(8, -6), -6); g.add(this.baseG); this.drawBase();
    for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 6 + (i * 3.7) % (MR - 8), px = Math.cos(a) * r, pz = Math.sin(a) * r;
      const n = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(0.4 + (i % 3) * 0.12, 0), 0.12), M('#c8c8cc')); n.position.set(px, moonH(px, pz) + 0.25, pz); n.castShadow = true; g.add(n);
      this.nodes.push({ place: 'moon', obj: n, x: MOON.x + px, z: MOON.z + pz, item: 'mondstein', amount: 3, regrow: 0, name: 'Mondgestein' }); }
    g.traverse(o => { if (o.isMesh && o.material.fog !== false) o.castShadow = true; }); this.scene.add(g);
  }
  drawBase() {
    this.baseG.clear(); const st = this.base.stage, w = M('#eef0f2', { m: 0.3, r: 0.4 }), gl = M('#9fd8ff', { e: '#2a6a9a', ei: 0.6, r: 0.1 });
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.2, 0.15, 16), M('#7a7a80')); pad.position.y = 0.07; this.baseG.add(pad);
    if (st >= 1) { const hab = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), w); hab.position.set(-1, 0.15, 0); this.baseG.add(hab);
      const win = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.08, 6, 20).rotateX(Math.PI / 2), gl); win.position.set(-1, 0.6, 0); this.baseG.add(win); }
    if (st >= 2) { const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 2.2, 10).rotateZ(Math.PI / 2), w); tube.position.set(1, 0.55, 0); this.baseG.add(tube);
      const g2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 1.6), w); g2.position.set(2.2, 0.7, 0); this.baseG.add(g2); }
    if (st >= 3) { for (let i = 0; i < 3; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.8), M('#2a3a6a', { m: 0.6, r: 0.2 })); sp.position.set(2.2, 1.6 + i * 0.02, -1.5 + i * 1.5); sp.rotation.x = -0.4; this.baseG.add(sp); }
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 5), M('#cccccc', { m: 0.8 })); ant.position.set(-1, 2.6, 0); this.baseG.add(ant);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), M('#d52b1e', { side: THREE.DoubleSide })); flag.position.set(-0.68, 3.5, 0); this.baseG.add(flag); }
    detail(this.baseG,(b,p,t,h)=>{
      h(0xe89c36,0,.155,0,2.88,.026,Math.PI/2);
      if(st>=1)h(0x344454,-1,.66,0,1.31,.064,Math.PI/2);
      if(st>=2)for(const s of [-1,1]){
        b(0x284769,2.2,.826,s*.806,1.34,.369,.046);
        for(let i=0;i<3;i++)b(0x7dd4f1,1.794+i*.405,.838,s*.835,.339,.255,.02);
      }
      if(st>=3){
        b(0x515866,2.2,1.43,0,.082,.47,3.14);
        b(0xffffff,-.68,3.5,0,.07,.26,.012);b(0xffffff,-.68,3.5,0,.26,.07,.012);
      }
    });
    this.baseG.traverse(o => { if (o.isMesh) o.castShadow = true; });
  }
  get gravity() { return this.kind === 'moon' ? 2.7 : 16; }
  ground(x,z){return this.kind==='moon'?MOON.y+moonH(x-MOON.x,z-MOON.z):this.height(x,z);}
  blocked(x,z){return this.kind==='moon'?Math.hypot(x-MOON.x,z-MOON.z)>MR-1:solid(x,z);}
  enter(kind,player){
    this.kind=kind;this.moon.visible=true;this.cave.visible=false;
    player.pos.set(MOON.x,0,MOON.z+7);player.pos.y=this.ground(player.pos.x,player.pos.z);
  }
  leave(player){
    this.kind=null;this.moon.visible=false;this.cave.visible=true;
    player.pos.set(2,this.height(2,7),7);
  }
  // nearest thing to use; returns { txt, kind, node? }
  target(pos, state) {
    if (!this.kind) return null;
    if (this.kind === 'moon') {
      if (Math.hypot(pos.x - MOON.x, pos.z - (MOON.z + 4)) < 2.6) return { txt: 'Mit der Landefähre zurück zur Erde', kind: 'leave' };
      const bp = this.baseG.getWorldPosition(new THREE.Vector3());
      if (Math.hypot(pos.x - bp.x, pos.z - bp.z) < 3.6 && this.base.stage < 3) return { txt: `Mondbasis bauen (Stufe ${this.base.stage + 1}/3): Mondgestein ${this.base.mondstein}/20, Chips ${this.base.chip}/${3 * (this.base.stage + 1)}, Eisen ${this.base.eisen}/10`, kind: 'base' };
      if (Math.hypot(pos.x - bp.x, pos.z - bp.z) < 3.6) return { txt: 'Mondbasis: fertig! Willkommen im All', kind: 'none' };
    }
    let best = null, bd = 1.8;
    for (const n of this.nodes) { if (n.place !== this.kind || n.amount <= 0) continue; const d = Math.hypot(n.x - pos.x, n.z - pos.z); if (d < bd) { bd = d; best = n; } }
    return best ? { txt: `${best.name} abbauen`, kind: 'node', node: best } : null;
  }
  // deliver to the moon base; take(k, n) removes from inventory and returns how many were taken
  build(take) {
    const B = this.base, needChip = 3 * (B.stage + 1);
    B.mondstein += take('mondstein', 20 - B.mondstein); B.chip += take('chip', needChip - B.chip); B.eisen += take('eisen', 10 - B.eisen);
    if (B.mondstein >= 20 && B.chip >= needChip && B.eisen >= 10) { B.stage++; B.mondstein = B.chip = B.eisen = 0; this.drawBase(); return 'stage'; }
    return 'put';
  }
  update(dt, t, camera) {
    this.falls.visible=Math.hypot(camera.position.x-87,camera.position.z-15)<32;
    if(this.falls.visible){
      for(let i=0;i<72;i++){
        const phase=(t*.74+i*.618034)%1;
        this.falls.setMatrixAt(i,this.dropMatrix.makeTranslation(1.4+(i%8)*.075-phase*.9,5.8-5.8*phase**2,.17*Math.sin(i*27)+.14*Math.cos(i+phase)));
      }
      this.falls.instanceMatrix.needsUpdate=true;
    }
    for (const n of this.nodes) if (n.amount <= 0) { n.regrow -= dt; if (n.regrow <= 0) { n.amount = 3; n.obj.visible = true; } }
    if (this.kind !== 'moon') { const c = camera.position; for (const f of this.torches) { const near = Math.hypot(f.x - c.x, f.z - c.z) < 22; f.fire.group.visible = near; if (near) f.fire.update(dt, t, camera); }
      if (this.kind==='cave' && Math.random()<dt*.4) this.sound.splash?.(96,1,0,.15); }
    if (this.kind === 'moon') this.earth.rotation.y += dt * 0.02;
  }
}
