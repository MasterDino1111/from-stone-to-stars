import {detail} from './craft.js';
import * as THREE from 'three';
import { SEASONS, ITEMS } from './data.js';

// Seasons, weather moments (rainbow, morning fog, shooting stars, snow), trader ship, treasure hunt,
// team goals, timed challenge, LUMA radio story and production statistics.
export const DAYS_PER_SEASON = 3;

export class Seasons {
  constructor(scene, TPL, terrainMesh, sky, grassMat) {
    this.sky = sky; this.mats = [];
    const grab = (m, kind) => { if (m && m.color && !this.mats.some(x => x.m === m)) this.mats.push({ m, kind, base: m.color.clone() }); };
    for (const k of ['laubbaum', 'kiefer']) TPL[k]?.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (m.color.g > m.color.r * 1.05 && m.color.g > m.color.b) grab(m, k === 'laubbaum' ? 'leaf' : 'pine'); }); });
    if (grassMat) grab(grassMat, 'grass');
    if (terrainMesh) grab(terrainMesh.material, 'ground');
    this.idx = -1;
    this.snow = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: '#ffffff', size: 0.12, transparent: true, opacity: 0.9, depthWrite: false }));
    const P = new Float32Array(3000 * 3); for (let i = 0; i < P.length; i++) P[i] = (Math.random() - .5) * 40; this.snow.geometry.setAttribute('position', new THREE.BufferAttribute(P, 3));
    this.snow.visible = false; scene.add(this.snow);
  }
  get name() { return SEASONS[this.idx] || SEASONS[0]; }
  // day: day counter (float). Returns { season, winter, growth }
  update(dt, day, center, rain) {
    const wx=this.sky.wx;
    day=wx?.season??day;
    const s = Math.floor(day / DAYS_PER_SEASON) % 4, f = (day / DAYS_PER_SEASON) % 1;
    if (s !== this.idx || Math.random() < dt) { this.idx = s; this.apply(wx?.cold===0?1:s, f); }
    const winter=wx?(wx.snow?1:0):s===3?Math.min(1,f*6,(1-f)*6):0;
    this.snow.visible = winter > 0.2 && rain > 0.02;
    if (this.snow.visible) { const P = this.snow.geometry.attributes.position; this.snow.position.set(center.x, center.y, center.z);
      for (let i = 0; i < P.count; i++) { let y = P.getY(i) - dt * 1.2; if (y < -5) y += 20; P.setY(i, y); P.setX(i, P.getX(i) + Math.sin(y + i) * dt * 0.3); } P.needsUpdate = true; }
    return { season: s, winter, growth: winter ? 0.15 : s === 0 ? 1.2 : 1 };
  }
  apply(s, f) {
    const ease = Math.min(1, f * 4);
    for (const x of this.mats) {
      const c = x.base.clone();
      if (s === 2 && x.kind === 'leaf') c.lerp(new THREE.Color('#d9822b'), 0.75 * ease);
      if (s === 2 && x.kind === 'grass') c.lerp(new THREE.Color('#b8a050'), 0.35 * ease);
      if (s === 3) { const k = x.kind === 'leaf' ? 0.8 : x.kind === 'pine' ? 0.45 : x.kind === 'grass' ? 0.7 : 0.75; c.lerp(new THREE.Color('#f2f6fb'), k * Math.min(1, ease, (1 - f) * 6)); }
      if (s === 0 && x.kind !== 'ground') c.lerp(new THREE.Color('#8fd06a'), 0.15);
      x.m.color.copy(c);
    }
  }
}

export class WeatherFx {
  constructor(scene) {
    this.scene = scene;
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vUv; uniform float uA;
        vec3 hue(float h){ return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
        void main(){ float r = vUv.y; gl_FragColor = vec4(hue(r * 0.8), uA * smoothstep(0.0, 0.15, r) * smoothstep(1.0, 0.85, r) * 0.45); }` });
    this.bow = new THREE.Mesh(new THREE.RingGeometry(60, 66, 64, 1, 0, Math.PI), mat); this.bow.visible = false; scene.add(this.bow);
    // RingGeometry uv.y is not radial: rebuild uv from radius
    const p = this.bow.geometry.attributes.position, uv = this.bow.geometry.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setY(i, (Math.hypot(p.getX(i), p.getY(i)) - 60) / 6);
    this.star = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.08), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); scene.add(this.star);
    this.bowT = 0; this.lastRain = 0; this.starT = 20; this.wishT = 0;
  }
  // returns 'star' when a shooting star starts
  update(dt, { rain, night, hour, center, camera, fog }) {
    let ev = null;
    if (this.lastRain > 0.45 && rain < 0.15 && night < 0.3) { this.bowT = 40; ev = 'rainbow'; }
    this.lastRain = rain > 0.15 ? Math.max(this.lastRain, rain) : (this.bowT > 0 ? 0 : rain);
    if (this.bowT > 0) { this.bowT -= dt; this.bow.visible = true; this.bow.material.uniforms.uA.value = Math.min(1, this.bowT / 6, (40 - this.bowT) / 4);
      this.bow.position.set(center.x, -5, center.z); this.bow.lookAt(camera.position.x, -5, camera.position.z); this.bow.position.addScaledVector(new THREE.Vector3(center.x - camera.position.x, 0, center.z - camera.position.z).normalize(), 70); this.bow.lookAt(camera.position.x, -5, camera.position.z); }
    else this.bow.visible = false;
    // morning mist between 5 and 8 o'clock
    if (fog) { const m = hour > 4.5 && hour < 8.5 ? Math.sin((hour - 4.5) / 4 * Math.PI) : 0; fog.near = THREE.MathUtils.lerp(fog.near, fog.near * (1 - 0.8 * m), 1); fog.far = fog.far * (1 - 0.6 * m); }
    // shooting stars
    this.starT -= dt;
    if (night > 0.8 && this.starT <= 0) { this.starT = 25 + Math.random() * 40; this.sT = 1.2; ev = 'star'; this.wishT = 6;
      const a = Math.random() * 6.28; this.star.position.set(center.x + Math.cos(a) * 60, 45 + Math.random() * 15, center.z + Math.sin(a) * 60); this.star.lookAt(camera.position); this.star.rotation.z = -0.5; this.sv = new THREE.Vector3(-Math.sin(a), -0.4, Math.cos(a)).multiplyScalar(40); }
    if (this.sT > 0) { this.sT -= dt; this.star.position.addScaledVector(this.sv, dt); this.star.material.opacity = Math.sin(this.sT / 1.2 * Math.PI); } else this.star.material.opacity = 0;
    this.wishT = Math.max(0, this.wishT - dt);
    return ev;
  }
}

// trader ship that anchors at the beach every few days
export class Trader {
  constructor(scene, height) {
    const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#7a5032', roughness: 0.9, flatShading: true });
    const stations=[[-2.56,.12,.9],[-2.1,.63,.78],[-1.2,.74,.76],[1.1,.74,.76],[2.1,.63,.78],[2.87,.028,1.16]];
    const sides=[],indices=[];
    for(const [x,w,y] of stations){
      const i=sides.length/3;
      sides.push(x,y,-w,x,.21,-w*.74,x,-.18,0,x,.21,w*.74,x,y,w);
      if(i)for(let j=i;j<i+5;j++){const next=j===i+4?i:j+1;indices.push(j-5,j,next,next,next-5,j-5);}
    }
    const hullGeo=new THREE.BufferGeometry();
    hullGeo.setAttribute('position',new THREE.Float32BufferAttribute(sides,3));hullGeo.setIndex(indices);hullGeo.computeVertexNormals();
    const plank=wood.clone();plank.side=THREE.DoubleSide;
    g.add(new THREE.Mesh(hullGeo,plank));
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.1, 1.3), new THREE.MeshStandardMaterial({ color: '#b08a5a', flatShading: true })); deck.position.set(0, 0.75, 0); g.add(deck);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5, 6), wood); mast.position.y = 3; g.add(mast);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3, 6, 6), new THREE.MeshStandardMaterial({ color: '#f2ead8', side: THREE.DoubleSide, roughness: 0.9 })); sail.position.set(0.1, 3.3, 0); sail.rotation.y = Math.PI / 2; g.add(sail); this.sail = sail;
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.35), new THREE.MeshStandardMaterial({ color: '#3fb8ff', side: THREE.DoubleSide })); flag.position.set(0.3, 5.4, 0); g.add(flag);
    for (let i = 0; i < 3; i++) { const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.45, 8), wood); bar.position.set(-1.2 + i * 0.6, 1.0, 0.25); g.add(bar); }
    detail(g,(b,p,t,h)=>{
      for(const z of [-.647,.647]){
        b(0x663921,0,1.13,z,4.2,.065,.078);
        for(let i=0;i<8;i++)b(0x8e5a32,-2.03+i*.58,.95,z,.06,.415,.062);
      }
      for(const y of [1.8,4.8])b(0x643c27,.1,y,0,.08,.08,2.86);
      for(let i=0;i<3;i++)for(const y of [.876,1.136])h(0x364554,-1.2+i*.6,y,.25,.218,.017,Math.PI/2);
      for(const s of [-1,1])b(0xd5b17a,.95*s,2.79,0,.03,4.44,.03,0,0,s*.435);
    });
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.visible = false; scene.add(g);
    this.g = g; this.height = height; this.state = 'away'; this.t = 200; this.offers = [];
    // dock spot: on the south beach
    this.dock = new THREE.Vector3(10, 0, 114); this.sea = new THREE.Vector3(10, 0, 160);
  }
  newOffers() {
    const want = ['holz', 'stein', 'kohle', 'kupfer', 'nahrung', 'sand', 'fell', 'braten'], give = ['glas', 'zinn', 'bronze', 'eisen', 'gold', 'kristall', 'chip'];
    const pick = a => a[Math.floor(Math.random() * a.length)];
    this.offers = Array.from({ length: 3 }, () => { const w = pick(want), g = pick(give); return { w, wn: 10 + Math.floor(Math.random() * 4) * 5, g, gn: 1 + Math.floor(Math.random() * 3) }; });
  }
  // returns 'arrive' | 'leave' events
  update(dt, t) {
    const g = this.g; this.t -= dt; let ev = null;
    if (this.state === 'away' && this.t <= 0) { this.state = 'coming'; this.p = 0; g.visible = true; this.newOffers(); }
    if (this.state === 'coming') { this.p = Math.min(1, this.p + dt / 25); g.position.lerpVectors(this.sea, this.dock, 1 - (1 - this.p) ** 2); if (this.p >= 1) { this.state = 'docked'; this.t = 150; ev = 'arrive'; } }
    if (this.state === 'docked' && this.t <= 0) { this.state = 'going'; this.p = 0; ev = 'leave'; }
    if (this.state === 'going') { this.p = Math.min(1, this.p + dt / 25); g.position.lerpVectors(this.dock, this.sea, this.p * this.p); if (this.p >= 1) { this.state = 'away'; this.t = 400 + Math.random() * 200; g.visible = false; } }
    g.position.y = Math.sin(t * 1.2) * 0.12 - 0.1; g.rotation.z = Math.sin(t * 0.9) * 0.04; g.rotation.y = Math.PI / 2;
    const sp = this.sail.geometry.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, Math.sin(sp.getX(i) * 1.5 + t * 2) * 0.12); sp.needsUpdate = true;
    return ev;
  }
  near(pos) { return this.state === 'docked' && Math.hypot(pos.x - this.dock.x, pos.z - (this.dock.z - 6)) < 8; }
}

// LUMA radio messages along the story
export const STORY = [
  { when: s => s.stats.holz >= 1, t: 'LUMA', m: 'Systeme starten neu … Kommandantin, du lebst! Der Sonnensturm hat alles gelöscht. Aber du hast Hände und ich habe Wissen.' },
  { when: s => s.researched.includes('meiler'), t: 'LUMA', m: 'Erster Funkkontakt: ein schwaches Signal von einem Berghof. „Ist da wer? Wir sehen euren Rauch!“' },
  { when: s => s.won, t: 'Funk · Bergdorf', m: '„Hier spricht Mira vom Bergdorf. Wir kommen zu euch ins Tal. Habt ihr Platz für uns?“' },
  { when: s => s.researched.includes('bronze'), t: 'LUMA', m: 'Ich habe die Daten vor dem Sturm wiederhergestellt: Es war kein normaler Sturm. Die Sonne hat einen gewaltigen Ausbruch erlebt, wie zuletzt 1859.' },
  { when: s => s.capsuleFixed, t: 'Funk · Raumstation', m: '„… Aurora, hört ihr uns? Hier ist die Raumstation. Wir haben überlebt, weil wir im Erdschatten waren.“' },
  { when: s => s.launched, t: 'LUMA', m: 'Die Station meldet: Auf dem Mond steht ein alter Landeplatz. Wenn wir dort eine Basis bauen, kann so ein Sturm uns nie wieder alles nehmen.' },
  { when: s => s.researched.includes('strom'), t: 'LUMA', m: 'Strom fliesst wieder! Ich kann jetzt Warnsysteme bauen. Beim nächsten Sonnensturm sind wir vorbereitet.' },
  { when: s => s.moonStage >= 3, t: 'LUMA', m: 'Die Mondbasis steht. Von der Steinzeit bis zum Mond: Ihr habt die Zivilisation in einer einzigen Lebenszeit wieder aufgebaut. Danke.' },
];

export const TEAM_GOALS = [
  { id: 'holz500', name: 'Gemeinsam 500 Holz sammeln', key: 'holz', n: 500, reward: { kohle: 30 } },
  { id: 'kupfer100', name: 'Gemeinsam 100 Kupfer herstellen', key: 'made_kupfer', n: 100, reward: { bronze: 10 } },
  { id: 'nahrung200', name: 'Gemeinsam 200 Nahrung ernten', key: 'nahrung', n: 200, reward: { glas: 15 } },
  { id: 'bronze100', name: 'Gemeinsam 100 Bronze giessen', key: 'made_bronze', n: 100, reward: { eisen: 20 } },
  { id: 'eisen100', name: 'Gemeinsam 100 Eisen schmelzen', key: 'made_eisen', n: 100, reward: { gold: 10, kristall: 5 } },
];

// production statistics: rolling per-minute counts
export class Stats {
  constructor() { this.ev = []; }
  log(k, n = 1) { this.ev.push([performance.now(), k, n]); if (this.ev.length > 5000) this.ev.splice(0, 1000); }
  perMinute() {
    const now = performance.now(), m = {}; this.ev = this.ev.filter(e => now - e[0] < 60000);
    for (const [, k, n] of this.ev) m[k] = (m[k] || 0) + n; return m;
  }
  draw(canvas) {
    const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height, pm = this.perMinute(), keys = Object.keys(ITEMS).filter(k => pm[k]);
    g.clearRect(0, 0, W, H); g.font = '700 13px Nunito, sans-serif';
    if (!keys.length) { g.fillStyle = '#9aa3ad'; g.fillText('Noch nichts hergestellt in der letzten Minute.', 12, 30); return; }
    const max = Math.max(...keys.map(k => pm[k])), bh = Math.min(26, (H - 10) / keys.length - 4);
    keys.sort((a, b) => pm[b] - pm[a]).forEach((k, i) => { const y = 6 + i * (bh + 4), w = (W - 180) * pm[k] / max;
      g.fillStyle = '#cfd6dd'; g.textAlign = 'right'; g.fillText(ITEMS[k].name, 110, y + bh * 0.7);
      g.fillStyle = ITEMS[k].color; g.beginPath(); g.roundRect(118, y, Math.max(4, w), bh, 5); g.fill();
      g.fillStyle = '#F5F1E8'; g.textAlign = 'left'; g.fillText(`${pm[k]}/min`, 124 + w, y + bh * 0.7); });
  }
}
