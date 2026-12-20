import {detail} from './craft.js';
import * as THREE from 'three';
import { height } from './terrain.js';

// Survivors who move into stone huts. They walk to machines near their hut and work there (30 % faster),
// sleep at night and need food. Every client animates them; only the host's boost and hunger count.
export let toastHook = null; export const setVillagerToast = f => { toastHook = f; };
const PROFS = ['Bäckerin', 'Schmied', 'Fischerin', 'Gärtner', 'Holzfällerin', 'Bauer', 'Töpferin', 'Zimmermann', 'Weberin', 'Müller', 'Ärztin', 'Lehrer', 'Sternguckerin', 'Koch'];
const NAMES = ['Mira', 'Jonas', 'Lea', 'Noah', 'Elif', 'Luca', 'Nina', 'Arda', 'Sofia', 'Tim', 'Yara', 'Ben', 'Aiko', 'Malik'];
const SKIN = ['#f1cfb4', '#e8b99a', '#c98e6a', '#a86a48', '#8d5a3c', '#5e3a26'];
const TUNIC = ['#a0583c', '#5f7f9a', '#7a8a4a', '#9a6a9a', '#c99a4a', '#4a6a7a', '#b04a4a'];
const HAIR = ['#2a1e16', '#5a3a22', '#c9a060', '#1a1614', '#8a3a24', '#d8d0c8'];
const PANTS = ['#5a4a3a', '#3a4a5a', '#6a5a3a', '#4a3a2a'];

const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true });
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };

// a two-part limb (upper + lower) with a joint in the middle; returns { root, joint }
function limb(parent, x, y, z, upper, lower, w, matU, matL, end) {
  const root = new THREE.Group(); root.position.set(x, y, z); parent.add(root);
  root.add(mesh(new THREE.BoxGeometry(w, upper, w * 1.05).translate(0, -upper / 2, 0), matU));
  const joint = new THREE.Group(); joint.position.y = -upper; root.add(joint);
  joint.add(mesh(new THREE.BoxGeometry(w * 0.92, lower, w * 0.95).translate(0, -lower / 2, 0), matL));
  if (end) { end.position.y = -lower; joint.add(end); }
  return { root, joint };
}

export function person(seed,showHunger=true) {
  const pick = (a, k) => a[(seed * k + 3) % a.length];
  const female = seed % 2 === 0, skin = M(pick(SKIN, 7)), tunicC = pick(TUNIC, 5), tunic = M(tunicC), hair = M(pick(HAIR, 5)), pants = M(pick(PANTS, 11));
  const dark = M('#2a1e16'), shoe = M('#4a3220'), belt = M('#3a2a1a'), white = M('#f4f0ea');
  const g = new THREE.Group(), body = new THREE.Group(); body.position.y = 0.52; g.add(body);
  // torso: tunic with collar, belt with buckle and pouch, apron for some
  body.add(mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.46, 8).translate(0, 0.23, 0), tunic));
  body.add(mesh(new THREE.TorusGeometry(0.1, 0.025, 4, 10).rotateX(Math.PI / 2), M(new THREE.Color(tunicC).multiplyScalar(0.75)), 0, 0.46, 0));
  body.add(mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.05, 8), belt, 0, 0.04, 0));
  body.add(mesh(new THREE.BoxGeometry(0.06, 0.04, 0.04), M('#c9953c'), 0.19, 0.04, 0));
  body.add(mesh(new THREE.BoxGeometry(0.1, 0.09, 0.05), M('#7a5032'), -0.05, -0.02, 0.18));
  if (seed % 3 === 0) body.add(mesh(new THREE.BoxGeometry(0.03, 0.34, 0.26), white, 0.17, 0.1, 0));
  // head with face
  const head = new THREE.Group(); head.position.y = 0.56; body.add(head);
  head.add(mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.07, 6), skin, 0, -0.04, 0));
  head.add(mesh(new THREE.SphereGeometry(0.125, 10, 8).scale(1, 1.08, 0.95), skin, 0, 0.09, 0));
  head.add(mesh(new THREE.SphereGeometry(0.025, 5, 4), skin, 0.125, 0.07, 0));
  for (const z of [-0.12, 0.12]) head.add(mesh(new THREE.SphereGeometry(0.028, 5, 4).scale(0.6, 1, 1), skin, 0, 0.08, z));
  const eyes = [];
  for (const z of [-0.045, 0.045]) { const e = new THREE.Group(); e.position.set(0.108, 0.115, z); head.add(e);
    e.add(mesh(new THREE.SphereGeometry(0.02, 6, 4).scale(0.5, 1, 1), white)); e.add(mesh(new THREE.SphereGeometry(0.011, 5, 4), dark, 0.008, 0, 0)); eyes.push(e);
    head.add(mesh(new THREE.BoxGeometry(0.01, 0.012, 0.035), hair, 0.115, 0.15, z)); }
  head.add(mesh(new THREE.BoxGeometry(0.01, 0.012, 0.045), M('#8a4a3a'), 0.122, 0.03, 0));
  // hair styles: short, ponytail, bun, beard
  const style = seed % 4;
  head.add(mesh(new THREE.SphereGeometry(0.135, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, -0.01, 0.1, 0));
  if (style === 1) { const tail = mesh(new THREE.CylinderGeometry(0.035, 0.02, 0.22, 6), hair, -0.13, 0.04, 0); tail.rotation.z = -0.4; head.add(tail); }
  if (style === 2) head.add(mesh(new THREE.SphereGeometry(0.06, 7, 5), hair, -0.1, 0.18, 0));
  if (style === 3 && !female) head.add(mesh(new THREE.SphereGeometry(0.08, 7, 5, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.5), hair, 0.04, 0.06, 0));
  if(seed%7===2){
    for(const z of [-.045,.045])head.add(mesh(new THREE.TorusGeometry(.032,.004,4,12).rotateY(Math.PI/2),dark,.13,.115,z));
    head.add(mesh(new THREE.BoxGeometry(.008,.007,.03),dark,.13,.12,0));
  }
  if(seed%7===4)for(const z of [-.09,.09])for(let j=0;j<4;j++)head.add(mesh(new THREE.SphereGeometry(.042-.004*j,6,4),hair,-.072,.09-j*.052,z));
  // straw hat or headscarf for some
  if (seed % 5 === 1) { head.add(mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.02, 12), M('#d9b860'), 0, 0.2, 0)); head.add(mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.1, 10), M('#d9b860'), 0, 0.25, 0)); }
  if (seed % 5 === 3) head.add(mesh(new THREE.SphereGeometry(0.14, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), M(pick(TUNIC, 13)), -0.01, 0.1, 0));
  // arms with elbows and hands, legs with knees and shoes
  const hand = () => mesh(new THREE.SphereGeometry(0.035, 6, 4), skin);
  const shoeM = () => mesh(new THREE.BoxGeometry(0.14, 0.05, 0.08).translate(0.03, -0.02, 0), shoe);
  const armL = limb(body, 0, 0.42, -0.2, 0.2, 0.2, 0.07, tunic, skin, hand());
  const armR = limb(body, 0, 0.42, 0.2, 0.2, 0.2, 0.07, tunic, skin, hand());
  const legL = limb(g, 0, 0.52, -0.08, 0.25, 0.25, 0.09, pants, pants, shoeM());
  const legR = limb(g, 0, 0.52, 0.08, 0.25, 0.25, 0.09, pants, pants, shoeM());
  // hammer for working
  const tool = new THREE.Group(); tool.position.y = -0.2; armR.joint.add(tool);
  const th = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 5), M('#8a6a42'), 0.14, 0, 0); th.rotation.z = Math.PI / 2; tool.add(th);
  tool.add(mesh(new THREE.BoxGeometry(0.06, 0.1, 0.05), M('#8a8680'), 0.3, 0.03, 0));
  // basket they carry home now and then
  const basket = new THREE.Group(); basket.position.set(0.12, -0.18, 0); armL.joint.add(basket);
  const bk = mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.1, 8, 1, true), M('#b08a5a')); bk.material.side = THREE.DoubleSide; basket.add(bk);
  basket.add(mesh(new THREE.SphereGeometry(0.06, 6, 4), M('#e8b04a'), 0, 0.04, 0)); basket.visible = false;
  let bub;
  if(showHunger){
  // hunger bubble
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(32, 28, 24, 0, 7); x.fill(); x.fillStyle = '#e8463a'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.fillText('!', 32, 41);
  bub = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); bub.scale.setScalar(0.35); bub.position.y = 1.55; bub.visible = false; g.add(bub);
  }
  // v1.3: as tall as the player, with more detail: rosy cheeks, smile, eyelids, sleeves, boots, a satchel strap
  g.scale.setScalar((0.92 + (seed % 5) * 0.04) * 1.36);
  for (const z of [-0.075, 0.075]) head.add(mesh(new THREE.SphereGeometry(0.022, 5, 4).scale(.4, .7, 1), M('#e88a7a'), 0.108, 0.06, z));
  const smile = mesh(new THREE.TorusGeometry(0.025, 0.006, 4, 8, Math.PI), M('#7a3a2a'), 0.124, 0.035, 0); smile.rotation.set(0, Math.PI / 2, Math.PI); head.add(smile);
  for (const e of eyes) { const lid = mesh(new THREE.SphereGeometry(0.021, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2).scale(.55, 1, 1.05), skin, 0, 0.002, 0); lid.name = 'lid'; lid.scale.y = .15; e.add(lid); }
  for (const z of [-0.2, 0.2]) body.add(mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.06, 6), M(new THREE.Color(tunicC).multiplyScalar(.8)), 0, 0.24, z));
  const strap = mesh(new THREE.BoxGeometry(0.03, 0.55, 0.02), belt, 0.15, 0.24, 0); strap.rotation.x = 0.55; body.add(strap);
  body.add(mesh(new THREE.BoxGeometry(0.06, 0.13, 0.16), M('#8a5a32'), 0.0, 0.0, -0.21));
  for (const L of [legL, legR]) L.joint.add(mesh(new THREE.CylinderGeometry(0.058, 0.06, 0.12, 6), shoe, 0, -0.2, 0));
  detail(body,(b,p,t,h)=>{
    const scarf=[0x208a88,0xc14931,0xf2aa41,0x40639c][seed%4];
    h(scarf,0,.45,0,.121,.028,Math.PI/2);
    b(scarf,.155,.36,.043,.03,.19,.063,.2,0,.26);
    for(let i=0;i<3;i++)p(0xeec17c,.184,.128+i*.057,0,.011,.011,.011);
  });
  detail(basket,(b,p,t,h)=>{for(const y of [-.028,.014,.045])h(0x794429,0,y,0,.096+y*.17,.007,Math.PI/2);});
  return { g, body, head, eyes, armL, armR, legL, legR, tool, basket, bub };
}

const damp = (o, k, v, f) => { o.rotation[k] += (v - o.rotation[k]) * f; };

const trades={
 'Bäckerin':['brot','kuchen'],'Schmied':['eisen','stahl','winkel'],'Fischerin':['nahrung','perle'],
 'Gärtner':['flachs','baumwolle','nahrung'],'Holzfällerin':['holz','balken'],'Bauer':['weizen','milch'],
 'Töpferin':['ton','keramik'],'Zimmermann':['balken','rahmen'],'Weberin':['tuch','garn'],
 'Müller':['mehl'],'Ärztin':['seife'],'Lehrer':['papier'],'Sternguckerin':['optik'],'Koch':['braten','proviant']
};
export class Villagers {
  constructor(scene, world) { this.scene = scene; this.world = world; this.list = []; this.hungry = false; this.seed = 1; this.canRepair = true; this.onRepair = null; }
  // where residents of a home stand in front of it (k = which resident) and where they sleep
  spot(h, k, inside = false) {
    if (h.type === 'steinhuette') return inside ? new THREE.Vector3(h.x + 1.5, h.y, h.z + 1.6) : new THREE.Vector3(h.x + 1.5 + (k ? 0.9 : -0.9), h.y, h.z + 3.4);
    const s = h.def.size, half = s / 2, a = -h.rot * Math.PI / 2, lx = inside ? (k - 1) * .6 : (k - 1) * .8, lz = inside ? -half * .3 : half + 1.0;
    return new THREE.Vector3(h.x + half + lx * Math.cos(a) + lz * Math.sin(a), h.y + (inside ? .22 : 0), h.z + half - lx * Math.sin(a) + lz * Math.cos(a));
  }
  sync() {
    if(this.synced&&this.version===this.world.layoutVersion)return;
    this.version=this.world.layoutVersion;
    const SEATS = { steinhuette: 2, haus2: 1, haus3: 2, haus4: 3, haus3o: 3 };
    const huts = this.world.buildings.filter(b => SEATS[b.type]);
    for (const h of huts) for (let k = 0; k < SEATS[h.type]; k++) if (!this.list.some(v => v.hut === h && v.k === k)) {
      const p = person(this.seed++); this.scene.add(p.g);
      const pos = this.spot(h, k); if (this.synced) toastHook?.(`${NAMES[(this.seed - 2) % NAMES.length]} (${PROFS[(this.seed - 2) % PROFS.length]}) ist in ${h.def.name} eingezogen`);
      p.g.position.copy(pos);
      this.list.push({ ...p, name: NAMES[(this.seed - 2) % NAMES.length], prof: PROFS[(this.seed - 2) % PROFS.length], hut: h, k, pos, visY: pos.y, target: null, job: null, state: 'idle', t: Math.random() * 3, walk: 0, face: 0, spd: 0, blinkT: Math.random() * 4, lookT: 0, look: 0 });
    }
    for (const v of [...this.list]) if (!huts.includes(v.hut)) { this.scene.remove(v.g); this.list.splice(this.list.indexOf(v), 1); }
    this.synced = true;
  }
  get count() { return this.list.length; }
  // nearest broken building around the hut that nobody else is fixing yet
  repairFor(v) {
    let best = null, bd = 30;
    for (const b of this.world.buildings) {
      if (!b.broken || this.list.some(o => o !== v && o.fix === b)) continue;
      const d = Math.hypot(b.x + b.def.size / 2 - v.hut.x - 1.5, b.z + b.def.size / 2 - v.hut.z - 1.5);
      if (d < bd) { bd = d; best = b; }
    }
    return best;
  }
  jobFor(v) {
    const assigned=this.town?.duties?.[v.hut.id+'-'+v.k];
    const target=assigned&&this.world.byId(assigned);
    if(target&&!target.broken&&['producer','crafter'].includes(target.def.kind))return target;
    let best = null, bd = 16;
    for (const b of this.world.buildings) {
      if (b.def.kind !== 'producer' && b.def.kind !== 'crafter') continue;
      const d = Math.hypot(b.x + b.def.size / 2 - v.hut.x - 1, b.z + b.def.size / 2 - v.hut.z - 1);
      const taken = this.list.filter(o => o !== v && o.job === b).length;
      if(b.broken||b.labStop||b.flooded||b.paused||d>16||b.out.length>=5)continue;
      const specialist=trades[v.prof]?.includes(b.def.makes);
      const urgent=this.hungry&&['nahrung','braten','brot'].includes(b.def.makes);
      const score=d+taken*6-(specialist?5:0)-(urgent?10:0)+(b.def.elec&&!this.world.hasElec(b)?12:0);
      if(score<bd){bd=score;best=b;}
    }
    return best;
  }
  update(dt, t, night, playerPos) {
    this.sync();
    const boost = new Map(), f = Math.min(1, dt * 10);
    for (const v of this.list) {
      v.t -= dt; v.bub.visible = this.hungry && Math.sin(t * 4) > -0.3;
      const hour=this.world.clockHour40;
      const sleep=hour==null?night>.75:hour>=22||hour<6;
      if(v.resting!==sleep){v.resting=sleep;v.t=0;}
      if(sleep&&v.state==='sleep'){v.bub.visible=false;continue;}
      if (v.fix && (!v.fix.broken || !this.world.buildings.includes(v.fix))) { if (v.fix.fixer === v) { v.fix.fixer = null; v.fix.fixProg = 0; } v.fix = null; if (v.goal === 'repair') { v.state = 'idle'; v.t = 0; } }
      if (v.t <= 0 && !sleep && !v.fix && this.canRepair) { const fb = this.repairFor(v);
        if (fb) { v.fix = fb; v.job = null; v.rep = 0; const sz = fb.def.size, a = Math.random() * 6.28; v.target = new THREE.Vector3(fb.x + sz / 2 + Math.cos(a) * (sz / 2 + 0.55), 0, fb.z + sz / 2 + Math.sin(a) * (sz / 2 + 0.55)); v.state = 'walk'; v.goal = 'repair'; v.t = 40; } }
      if (v.t <= 0) {
        v.t = 6 + Math.random() * 8;
        if (sleep) { v.job = null; if (v.fix) { v.fix.fixer = null; v.fix = null; } v.state = 'walk'; v.target = this.spot(v.hut, v.k, true); v.goal = 'sleep'; }
        else { const was = v.job; v.job = this.jobFor(v); v.state = 'walk'; v.basket.visible = !!was && !v.job;
          if (v.job) { const s = v.job.def.size, a = Math.random() * 6.28; v.target = new THREE.Vector3(v.job.x + s / 2 + Math.cos(a) * (s / 2 + 0.6), 0, v.job.z + s / 2 + Math.sin(a) * (s / 2 + 0.6)); v.goal = 'work'; }
          else { const c = this.spot(v.hut, v.k); v.target = new THREE.Vector3(c.x + (Math.random() - .5) * 7, 0, c.z + (Math.random() - .5) * 7); v.goal = 'idle'; } }
      }
      let want = 0;
      if (v.state === 'walk' && v.target) {
        const d = new THREE.Vector3(v.target.x - v.pos.x, 0, v.target.z - v.pos.z), L = d.length();
        if (L < 0.15) { v.state = v.goal; v.basket.visible = false; if (v.goal === 'sleep') v.g.visible = false; }
        else { want = (this.hungry ? 0.9 : 1.5) * (this.world.at(Math.floor(v.pos.x), Math.floor(v.pos.z))?.type === 'strasse' ? 1.6 : 1) * (this.mood ?? 1); v.pos.addScaledVector(d.normalize(), Math.min(L, want * dt)); v.face = Math.atan2(-d.z, d.x); v.g.visible = true; }
      }
      if (!sleep && v.state === 'sleep') { v.g.visible = true; v.state = 'idle'; v.t = 0; }
      v.spd += (want - v.spd) * Math.min(1, dt * 6);
      v.pos.y = Math.max(0, height(v.pos.x, v.pos.z)); v.visY += (v.pos.y - v.visY) * Math.min(1, dt * 10);
      const moving = v.spd > 0.1, k = v.spd / 1.5;
      v.walk += dt * v.spd * 6;
      v.g.position.set(v.pos.x, v.visY + Math.abs(Math.sin(v.walk)) * 0.035 * k, v.pos.z);
      const repairing = v.state === 'repair' && v.fix && v.fix.broken;
      if (repairing) {
        const b = v.fix; b.fixer = v; v.face = Math.atan2(-(b.z + b.def.size / 2 - v.pos.z), b.x + b.def.size / 2 - v.pos.x);
        v.rep = (v.rep || 0) + dt * (this.hungry ? 0.5 : 1); b.fixProg = v.rep / 8;
        if (v.rep >= 8 && this.canRepair) { b.broken = false; b.fixer = null; b.fixProg = 0; v.fix = null; v.state = 'idle'; v.t = 1; this.onRepair?.(v, b); }
      }
      const working = (v.state === 'work' && v.job && this.world.buildings.includes(v.job)) || repairing;
      if(this.town&&this.canRepair){
        const id=v.hut.id+'-'+v.k,balances=this.town.wallets??={};
        const skills=this.town.journey?this.town.journey.skills??={}:{};
        v.level=Math.min(5,Math.floor((skills[id]||0)/4));
        v.wallet=balances[id]||0;
        if(working&&(v.shift=(v.shift||0)+dt)>=30){
          v.shift=0;
          const skilled=trades[v.prof]?.includes(v.job?.def.makes);
          skills[id]=Math.min(20,(skills[id]||0)+1);
          v.wallet+=(skilled?2:1)+(v.level>=4?1:0);balances[id]=v.wallet;
          const price=this.town.inv.brot<this.count?4:this.town.inv.brot>2*this.count?2:3;
          if(v.wallet>=price&&this.world.buildings.some(b=>b.type==='markt')&&this.town.inv.brot>0){
            this.town.inv.brot--;balances[id]-=price;v.wallet=balances[id];this.town.money=(this.town.money||0)+price;this.onSale?.();
          }
        }
      }
      const near = playerPos && v.g.visible && v.pos.distanceTo(playerPos) < 3.5 && !working;
      if (working && !repairing) { const b = v.job; v.face = Math.atan2(-(b.z + b.def.size / 2 - v.pos.z), b.x + b.def.size / 2 - v.pos.x); if (!this.hungry) boost.set(b.id, Math.min(1.9, (boost.get(b.id) || 1) + (trades[v.prof]?.includes(b.def.makes)?.45:.3)+.04*(v.level||0))); }
      if (near) v.face = Math.atan2(-(playerPos.z - v.pos.z), playerPos.x - v.pos.x);
      let df = v.face - v.g.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); v.g.rotation.y += df * Math.min(1, dt * 6);
      // walk cycle with knees and elbows
      const s = Math.sin(v.walk), c2 = Math.cos(v.walk);
      damp(v.legL.root, 'z', s * 0.55 * k, f); damp(v.legR.root, 'z', -s * 0.55 * k, f);
      damp(v.legL.joint, 'z', -Math.max(0, -c2) * 0.8 * k, f); damp(v.legR.joint, 'z', -Math.max(0, c2) * 0.8 * k, f);
      let aL = -s * 0.45 * k, aR = s * 0.45 * k, eL = 0.25 + 0.2 * k, eR = 0.25 + 0.2 * k, lean = 0.06 * k + (this.hungry ? 0.15 : 0);
      if (working) { const hit = Math.max(0, Math.sin(t * 4 + v.k * 2)); aR = 1.2 + hit * 1.1; eR = 0.9 - hit * 0.6; aL = 0.4; eL = 0.6; lean = 0.15; }
      if (near) { aL = 2.7; eL = 0.3 + Math.sin(t * 9) * 0.35; }
      if (v.basket.visible) { aL = 0.1; eL = 1.4; }
      damp(v.armL.root, 'z', aL, f); damp(v.armR.root, 'z', aR, f); damp(v.armL.joint, 'z', eL, f); damp(v.armR.joint, 'z', eR, f);
      damp(v.body, 'z', -lean, f);
      v.body.position.y = 0.52 + (moving ? 0 : Math.sin(t * 1.6 + v.k) * 0.006);
      v.body.scale.y = 1 + (moving ? 0 : Math.sin(t * 1.6 + v.k) * 0.012);
      // look around now and then, blink every few seconds
      v.lookT -= dt; if (v.lookT <= 0) { v.lookT = 2 + Math.random() * 4; v.look = moving || working ? 0 : (Math.random() - .5) * 1.4; }
      damp(v.head, 'y', near ? 0 : v.look, Math.min(1, dt * 3)); damp(v.head, 'z', working ? -0.25 : 0, f);
      v.blinkT -= dt; const blink = v.blinkT < 0.12; if (v.blinkT <= 0) v.blinkT = 2.5 + Math.random() * 3;
      for (const e of v.eyes) e.scale.y = blink ? 0.15 : 1;
      v.tool.visible = working;
    }
    this.world.boost = boost;
  }
}
