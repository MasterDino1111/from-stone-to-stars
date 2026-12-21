import {earth,local} from './geo13.js';
import {zone} from './climate15.js';
import {woodland} from './habitat161.js';
function woods(x,z){
 if(!earth.origin)return true;
 const [lat,lon]=local(x,z);
 return woodland({lat,lon,id:zone(x,z).id,y:height(x,z)});
}
import {freshwater} from './map14.js';
import {fox} from './scenery36.js';
import {detail} from './craft.js';
import {reserved} from './mountain.js';
import * as THREE from 'three';
import { height, isWater, inIsland, riverDist } from './terrain.js';

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; return o; };
const SPH = new THREE.IcosahedronGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 6), CONE = new THREE.ConeGeometry(1, 1, 5);

export function bird(color, size = 1) {
  const g = new THREE.Group(), m = M(color), w = M(color);
  g.add(mesh(SPH, m, 0, 0, 0, 0.18 * size, 0.09 * size, 0.08 * size));
  g.add(mesh(SPH, m, 0.14 * size, 0.03 * size, 0, 0.06 * size, 0.06 * size, 0.06 * size));
  const beak = mesh(CONE, M('#E8A23B'), 0.21 * size, 0.03 * size, 0, 0.015 * size, 0.05 * size, 0.015 * size); beak.rotation.z = -Math.PI / 2; g.add(beak);
  const wingGeo = new THREE.BufferGeometry(); wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.1, 0, 0, -0.05, 0, 0.32, 0.1, 0, 0, 0.02, 0, 0.3, -0.05, 0, 0.32], 3)); wingGeo.computeVertexNormals();
  w.side = THREE.DoubleSide;
  const L = new THREE.Mesh(wingGeo, w), Rr = new THREE.Mesh(wingGeo, w); L.scale.setScalar(size); Rr.scale.set(size, size, -size);
  g.add(L, Rr); g.userData.wings = [L, Rr];
  detail(g,(b,p)=>{
    for(const z of [-1,1]){
      p(0x132638,.167*size,.046*size,z*.047*size,.012*size,.012*size,.012*size);
      p(0x3b4850,-.19*size,.02*size,z*.036*size,.13*size,.018*size,.045*size,0,z*.2);
    }
  });
  return g;
}
export function butterfly() {
  const g = new THREE.Group(), c = ['#F2C14E', '#E8743B', '#5FA8E8', '#FFFFFF', '#B07CE8'][Math.floor(Math.random() * 5)];
  const geo = new THREE.CircleGeometry(0.06, 12);
  const tint=[];for(let i=0;i<14;i++)tint.push(...(i===0?[1,1,1]:i%3===1?[.14,.19,.25]:[.8,.64,.8]));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(tint,3)); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, 0.06);
  const m = M(c, { side: THREE.DoubleSide, vertexColors:true, emissive: c, emissiveIntensity: 0.15 });
  const L = new THREE.Mesh(geo, m), Rr = new THREE.Mesh(geo, m); Rr.scale.z = -1; g.add(L, Rr, mesh(CYL, M('#2A2F36'), 0, 0, 0, 0.008, 0.07, 0.008));
  g.children[2].rotation.z = Math.PI / 2; g.userData.wings = [L, Rr]; return g;
}
export function rabbit() {
  const g = new THREE.Group(), fur = M('#9C8467'), light = M('#E9E4DA');
  const body = new THREE.Group(); g.add(body);
  body.add(mesh(SPH, fur, 0, 0.16, 0, 0.2, 0.15, 0.13));
  body.add(mesh(SPH, fur, 0.17, 0.27, 0, 0.09, 0.08, 0.08));
  [0.04, -0.04].forEach(z => { const e = mesh(SPH, fur, 0.15, 0.4, z, 0.025, 0.1, 0.02); e.rotation.z = 0.25; body.add(e); });
  body.add(mesh(SPH, light, -0.2, 0.2, 0, 0.05, 0.05, 0.05));
  body.add(mesh(SPH, M('#111'), 0.24, 0.29, 0.05, 0.012, 0.012, 0.012), mesh(SPH, M('#111'), 0.24, 0.29, -0.05, 0.012, 0.012, 0.012));
  detail(body,(b,p)=>{
    for(const z of [-1,1]){
      p(0xf3ad99,.173,.402,.04*z,.011,.068,.013,0,0,.25);
      p(0xd6b695,-.09,.11,.102*z,.099,.11,.062);
      p(0xf0ddbc,.129,.035,.069*z,.076,.038,.039);
      p(0xf5e9d9,.232,.249,.026*z,.035,.034,.032);
    }
    p(0xd47a70,.265,.263,0,.014,.012,.016);
  });
  g.userData.body = body; return g;
}
export function deer(antlers) {
  const g = new THREE.Group(), fur = M('#A8703F'), belly = M('#E3CFA8'), dark = M('#3A2A1E');
  g.add(mesh(SPH, fur, 0, 0.95, 0, 0.55, 0.26, 0.22));
  g.add(mesh(SPH, belly, 0, 0.82, 0, 0.45, 0.13, 0.17));
  const neck = new THREE.Group(); neck.position.set(0.42, 1.05, 0); g.add(neck);
  const n = mesh(CYL, fur, 0.1, 0.22, 0, 0.08, 0.45, 0.08); n.rotation.z = -0.5; neck.add(n);
  const head = mesh(SPH, fur, 0.28, 0.45, 0, 0.16, 0.09, 0.08); neck.add(head);
  neck.add(mesh(SPH, dark, 0.43, 0.42, 0, 0.03, 0.03, 0.03));
  [0.06, -0.06].forEach(z => { const e = mesh(SPH, fur, 0.2, 0.55, z, 0.03, 0.08, 0.02); e.rotation.x = z > 0 ? -0.6 : 0.6; neck.add(e); });
  if (antlers) [0.05, -0.05].forEach(z => { const a = mesh(CYL, M('#D9C9A8'), 0.25, 0.68, z, 0.012, 0.25, 0.012); a.rotation.x = z > 0 ? -0.35 : 0.35; neck.add(a);
    const b = mesh(CYL, M('#D9C9A8'), 0.3, 0.72, z * 1.6, 0.01, 0.14, 0.01); b.rotation.z = -0.6; neck.add(b); });
  g.add(mesh(SPH, belly, -0.55, 1.02, 0, 0.06, 0.08, 0.05));
  const legs = [];
  [[0.35, 0.12], [0.35, -0.12], [-0.38, 0.12], [-0.38, -0.12]].forEach(([x, z]) => { const L = new THREE.Group(); L.position.set(x, 0.85, z);
    L.add(mesh(SPH, fur, 0, -0.08, 0, 0.11, 0.22, 0.09)); L.add(mesh(CYL, fur, 0, -0.45, 0, 0.032, 0.8, 0.032)); L.add(mesh(SPH, dark, 0, -0.84, 0, 0.04, 0.03, 0.04)); g.add(L); legs.push(L); });
  detail(neck,(b,p)=>{
    for(const z of [-1,1]){
      p(0x282128,.317,.472,z*.078,.019,.02,.011);
      p(0xffffff,.326,.478,z*.085,.006,.006,.006);
      p(0xf4ce96,.238,.545,z*.073,.016,.052,.015,.55*z);
      p(0xf6d59e,.36,.409,z*.027,.076,.031,.035);
    }
    p(0xd6aa76,.122,.22,0,.095,.24,.081,0,0,-.5);
  });
  detail(g,(b,p)=>{for(const z of [-1,1])for(let i=0;i<7;i++){
    const x=-.32+i*.078,y=.08+.057*(i%2);
    p(0xf3d994,x,.95+y,z*.218*Math.sqrt(1-(x/.55)**2-(y/.26)**2),.036,.026,.017);
  }});
  g.userData.legs = legs; g.userData.neck = neck; return g;
}
export function fish() {
  const g = new THREE.Group(), m = M('#9FB6C4', { metalness: 0.5, roughness: 0.3 });
  g.add(mesh(SPH, m, 0, 0, 0, 0.2, 0.06, 0.04)); const t = mesh(CONE, m, -0.22, 0, 0, 0.06, 0.1, 0.02); t.rotation.z = Math.PI / 2; g.add(t);
  detail(g,(b,p)=>{for(const z of [-1,1])p(0x172735,.133,.015,z*.033,.012,.014,.009);
    p(0xcb8051,-.02,.051,0,.067,.042,.009,0,0,-.35);});
  return g;
}

const free = (x, z) => woods(x,z) && !reserved(x,z) && inIsland(x, z) && !freshwater(x,z) && !isWater(x, z) && height(x, z) > 0.4 && riverDist(x, z) > 3.2;
function randomLand(cx = 0, cz = 0, r = 70) { for (let i = 0; i < 100; i++) { const x = cx + (Math.random() * 2 - 1) * r, z = cz + (Math.random() * 2 - 1) * r; if (free(x, z)) return new THREE.Vector3(x, height(x, z), z); } return null; }
const land = (cx, cz, r) => randomLand(cx, cz, r) || randomLand(cx, cz, r * 3) || null;
// animals only live on land: an animal standing in water is moved to land nearby, or hidden until there is some
function keepOnLand(a) { const o = a.o; if (!o.visible || !freshwater(o.position.x,o.position.z)&&!isWater(o.position.x, o.position.z) && height(o.position.x, o.position.z) > 0.2) return true;
  const p = land(o.position.x, o.position.z, 25); if (p) { o.position.copy(p); a.target?.copy(p); if (a.home) a.home.copy(p); return true; } o.visible = false; a.respawn = 20; return false; }
const dry = (x, z) => !freshwater(x,z) && !isWater(x, z) && height(x, z) > 0.25;

export function meadow16(i,flowers,used,valid){
 for(let j=0;j<64;j++){
  const angle=(i+28*j)*2.39996,r=4+Math.sqrt(i+1)*3.1+j*.28;
  const spot=j<8?flowers[(i*97+j*53)%flowers.length]:null;
  const x=spot?.x??Math.cos(angle)*r,z=spot?.z??Math.sin(angle)*r;
  if(!Number.isFinite(x+z)||Math.hypot(x,z)>65||used.some(b=>b.home&&Math.hypot(x-b.home.x,z-b.home.z)<3.6)||!valid(x,z))continue;
  return new THREE.Vector3(x,height(x,z),z);
 }
 return null;
}
export class Animals {
  constructor(scene, flowerSpots, particles, sound) {
    this.woods=woods(1.5,5.5);
    this.scene = scene; this.particles = particles; this.sound = sound; this.flowerSpots = flowerSpots;
    this.flocks = [];
    for (let f = 0; f < 3; f++) {
      const center = new THREE.Vector3((Math.random() - 0.5) * 110, 12 + Math.random() * 6, (Math.random() - 0.5) * 110), birds = [];
      const col = ['#5B4636', '#3A3F4A', '#8C5A3C'][f];
      for (let i = 0; i < 7; i++) { const b = bird(col); scene.add(b); birds.push({ o: b, off: new THREE.Vector3(Math.random() * 6 - 3, Math.random() * 2, Math.random() * 6 - 3), ph: Math.random() * 6 }); }
      this.flocks.push({ center, birds, ang: Math.random() * 6, r: 15 + Math.random() * 10, speed: 0.12 + Math.random() * 0.08 });
    }
    this.gulls = []; for (let i = 0; i < 6; i++) { const b = bird('#F2F2EE', 1.8); scene.add(b); this.gulls.push({ o: b, ang: Math.random() * 6.28, r: 88 + Math.random() * 16, h: 8 + Math.random() * 6, sp: 0.05 + Math.random() * 0.03, ph: Math.random() * 6 }); }
    this.butterflies = []; for (let i = 0; i < 28; i++) { const o = butterfly(); scene.add(o); const home=meadow16(i,flowerSpots,this.butterflies,dry);
      if(!home){o.visible=false;this.butterflies.push({o,inactive:true});continue}
      o.position.copy(home);o.position.y+=.6;
      this.butterflies.push({ o, home: home.clone(), pos: home.clone().add(new THREE.Vector3(0, 0.6, 0)), vel: new THREE.Vector3(), ph: Math.random() * 6 }); }
    this.rabbits = []; for (let i = 0; i < 16; i++) { const o = rabbit(); scene.add(o); const p = this.woods&&land(0, 0, 70) || new THREE.Vector3(); o.position.copy(p);
      this.rabbits.push({ o, home: p.clone(), target: p.clone(), hop: 0, rest: Math.random() * 3, flee: false }); }
    this.deer = []; for (let i = 0; i < 7; i++) { const o = deer(i % 3 === 0); scene.add(o); const p = this.woods&&land(-10, 10, 45) || new THREE.Vector3(); o.position.copy(p);
      if(i===2||i===5){o.scale.multiplyScalar(.65);o.position.copy(this.deer[i-1].o.position);o.position.x+=1;}
      this.deer.push({ o, home:o.position.clone(),maturity:i===2||i===5?0:1,forage:0,parent:i===2||i===5?this.deer[i-1]:null, target: p.clone(), rest: Math.random() * 1.8, speed: 0, walk: 0, graze: 0, call: 10 + Math.random() * 30 }); }
    if(!this.woods)for(const a of [...this.rabbits,...this.deer])a.o.visible=false;
    this.fish = fish(); this.fish.visible = false; scene.add(this.fish); this.fishT = -1; this.nextFish = 5;
  }

  hunt(pos, face, reach=16, power=1) {
    const fwd = new THREE.Vector3(Math.cos(face), 0, -Math.sin(face));
    let best = null, score = Infinity;
    for (const [list, deer] of [[this.rabbits, false], [this.deer, true]]) for (const a of list) {
      if (!a.o.visible) continue;
      const d = a.o.position.clone().sub(pos); d.y = 0; const range = d.length();
      if (Math.hypot(range,a.o.position.y-pos.y)>reach || range < .05 || d.normalize().dot(fwd) < .68) continue;
      if (range < score) { best = { a, deer }; score = range; }
    }
    if (!best) return null;
    const {a, deer} = best; a.hp = (a.hp ?? (deer ? 2 : 1)) - power;
    const killed = a.hp <= 0; if (killed) { a.o.visible = false; a.respawn = 45; }
    return { pos: a.o.position.clone(), killed, deer };
  }
  revive(a, dt) {
    if(this.woods===false)return false;
    if (a.o.visible) return true;
    a.respawn -= dt;
    if (a.respawn <= 0) { const p = land(this.near?.x || 0, this.near?.z || 0, 70); if (!p) { a.respawn = 15; return false; } a.o.position.copy(p); a.target.copy(p); if (a.home) a.home.copy(p); a.hp = undefined; a.o.visible = true; }
    return false;
  }
  ensureFox(){
    if(!this.predator){
      const o=fox();this.scene.add(o);o.position.copy(this.rabbits[0].home);o.visible=this.woods;this.predator={o,rest:2};
    }
  }
  update(dt, t, player, env) {
    this.near = player;
    const day = env.day, rain = env.rain;
    // songbird flocks
    for (const f of this.flocks) {
      f.ang += f.speed * dt; const c = f.center, cx = Math.cos(f.ang) * f.r, cz = Math.sin(f.ang * 1.3) * f.r;
      for (const b of f.birds) {
        b.o.visible = height(c.x+cx,c.z+cz)<2200 && day > 0.25 && rain < 0.6&&(this.shared16||Math.hypot(c.x+cx-player.x,c.z+cz-player.z)<55);
        const x=c.x+cx+b.off.x*3+Math.sin(t*.7+b.ph)*2.5,z=c.z+cz+b.off.z*3+Math.cos(t*.6+b.ph)*2.5;
        const y=Math.max(0,height(x,z))+c.y+b.off.y+Math.sin(t+b.ph)*.8;
        const dir = new THREE.Vector3(x - b.o.position.x, y - b.o.position.y, z - b.o.position.z);
        b.o.position.set(x, y, z); if (dir.lengthSq() > 1e-6) b.o.rotation.y = Math.atan2(-dir.z, dir.x);
        const flap = Math.sin(t * 14 + b.ph) > -0.2 || Math.sin(t * 0.5 + b.ph) > 0 ? Math.sin(t * 16 + b.ph) * 0.9 : 0.1;
        b.o.userData.wings[0].rotation.x = flap; b.o.userData.wings[1].rotation.x = -flap;
      }
    }
    for (const g of this.gulls) {
      g.ang += g.sp * dt; g.o.visible = height(g.o.position.x,g.o.position.z)<250 && day > 0.2 && rain < 0.8;
      const x = Math.cos(g.ang) * g.r, z = Math.sin(g.ang) * g.r * 1.1, y = g.h + Math.sin(t * 0.4 + g.ph) * 1.5;
      g.o.position.set(x, y+Math.max(0,height(x,z)), z); g.o.rotation.y = -g.ang - Math.PI / 2; g.o.rotation.x = 0.25;
      const fl = Math.sin(t * 0.6 + g.ph) > 0.4 ? Math.sin(t * 7 + g.ph) * 0.6 : 0.12; g.o.userData.wings[0].rotation.x = fl; g.o.userData.wings[1].rotation.x = -fl;
    }
    // butterflies
    for (const b of this.butterflies) {
      if(b.inactive){b.o.visible=false;continue}
      b.o.visible = b.home.y<2050 && day > 0.4 && rain < 0.3&&(b.pos.distanceToSquared(player)<28**2||this.shared16);
      const toHome = b.home.clone().add(new THREE.Vector3(0, 0.7, 0)).sub(b.pos);
      b.vel.add(new THREE.Vector3((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 6).multiplyScalar(dt)).addScaledVector(toHome, dt * 0.5).multiplyScalar(0.97);
      b.vel.clampLength(0, 1.2); b.pos.addScaledVector(b.vel, dt); b.pos.y = Math.max(b.pos.y, height(b.pos.x, b.pos.z) + 0.25);
      b.o.position.copy(b.pos); b.o.rotation.y = Math.atan2(-b.vel.z, b.vel.x);
      const fl = Math.sin(t * 22 + b.ph) * 1.1; b.o.userData.wings[0].rotation.x = fl; b.o.userData.wings[1].rotation.x = -fl;
    }
    // fireflies at night near trees and the river
    if (day < 0.4 && rain < 0.5 && Math.random() < dt * 25) {
      const a = Math.random() * 6.28, r = 3 + Math.random() * 14, x = player.x + Math.cos(a) * r, z = player.z + Math.sin(a) * r;
      if (inIsland(x, z)&&woods(x,z)) this.particles.firefly(x, height(x, z) + 0.4 + Math.random() * 1.4, z);
    }
    this.ensureFox();
    const f=this.predator,q=f.o.position;
    f.o.visible=free(q.x,q.z);
    if(!f.o.visible&&this.rabbits.some(a=>a.o.visible))q.copy(this.rabbits.find(a=>a.o.visible).o.position);
    f.rest-=dt;
    if(f.rest>0&&f.o.visible){
      f.angle??=0;f.angle+=dt*(.38+.4*Math.sin(t));
      const x=q.x+dt*.65*Math.cos(f.angle),z=q.z-dt*.65*Math.sin(f.angle);
      if(free(x,z)){q.set(x,height(x,z)+.025*Math.abs(Math.sin(t*6)),z);f.o.rotation.y=f.angle}
      else f.angle+=1.7;
    }
    if(f.rest<=0&&!f.o.userData.down152){
      const prey=this.rabbits.filter(r=>r.o.visible).sort((a,b)=>q.distanceToSquared(a.o.position)-q.distanceToSquared(b.o.position))[0];
      if(prey){
        const v=prey.o.position,dx=v.x-q.x,dz=v.z-q.z,len=Math.hypot(dx,dz);
        if(len<.55){prey.o.visible=false;prey.respawn=45;f.rest=55;}
        else {
          const x=q.x+dx/len*dt*2.5,z=q.z+dz/len*dt*2.5;
          if(free(x,z)){q.set(x,height(x,z)+.04*Math.abs(Math.sin(t*10)),z);f.o.rotation.y=Math.atan2(-dz,dx);}
          else {f.rest=8;q.copy(land(q.x,q.z,40)||q);}
        }
      }
    }
    // A recovered population is bounded to keep the cost of predator searches small.
    this.litter90=(this.litter90||0)+dt;
    if(this.litter90>=90&&this.rabbits.length<26){
      this.litter90=0;
      const adults=this.rabbits.filter(a=>a.o.visible&&!a.young90&&!a.flee);
      const parent=adults.find(a=>adults.some(b=>a!==b&&a.o.position.distanceToSquared(b.o.position)<100));
      if(parent){
        const o=rabbit(),home=parent.o.position.clone();
        o.position.copy(home);o.scale.setScalar(.48);this.scene.add(o);
        this.rabbits.push({o,home,target:home.clone(),young90:120,hop:0,rest:2,flee:false});
      }
    }
    // rabbits: hop around, flee from the player
    for (const r of this.rabbits) {
      if (!this.revive(r, dt) || !keepOnLand(r)) continue;
      if(r.young90){r.young90=Math.max(0,r.young90-dt);r.o.scale.setScalar(1-.52*r.young90/120);}
      const close=r.o.position.distanceToSquared(player)<36**2;
      r.o.children.forEach(o=>o.visible=close);
      if(!close&&!this.shared16)continue;
      const o = r.o, threat=f.rest<=0&&q.distanceToSquared(o.position)<14?q:player,d = Math.hypot(threat.x - o.position.x, threat.z - o.position.z);
      if (d < 4 && !r.flee) { r.flee = true; const away = new THREE.Vector3(o.position.x - threat.x, 0, o.position.z - threat.z).normalize().multiplyScalar(7);
        const tgt = o.position.clone().add(away); if (free(tgt.x, tgt.z)) r.target.copy(tgt); else r.target.copy(land(r.home.x, r.home.z, 8) || o.position); r.rest = 0; }
      if (r.rest > 0) { r.rest -= dt; o.userData.body.rotation.z = Math.sin(t * 9) * 0.04 + 0.1; continue; }
      const dx = r.target.x - o.position.x, dz = r.target.z - o.position.z, dist = Math.hypot(dx, dz);
      if (dist < 0.3) { r.flee = false; r.rest = 1 + Math.random() * 4; r.target.copy(land(r.home.x, r.home.z, 6) || o.position); o.position.y = height(o.position.x, o.position.z); continue; }
      const sp = r.flee ? 4.5 : 1.6; r.hop += dt * (r.flee ? 7 : 4);
      { const nx = o.position.x + dx / dist * sp * dt, nz = o.position.z + dz / dist * sp * dt; if (dry(nx, nz)&&woods(nx,nz)) { o.position.x = nx; o.position.z = nz; } else { r.target.copy(land(r.home.x, r.home.z, 8) || o.position); r.flee = false; } }
      o.position.y = height(o.position.x, o.position.z) + Math.abs(Math.sin(r.hop * Math.PI)) * (r.flee ? 0.35 : 0.2);
      o.rotation.y = Math.atan2(-dz, dx); o.userData.body.rotation.z = Math.cos(r.hop * Math.PI) * 0.25;
    }
    // Families stay in a territory and seek nearby blossom patches between rests.
    if(this.deer.length<14){
      for(const adult of this.deer){
        if(!adult.o.visible||adult.maturity<1||adult.forage<70||adult.parent)continue;
        const mate=this.deer.find(a=>a!==adult&&a.maturity===1&&a.o.visible&&a.o.position.distanceTo(adult.o.position)<14);
        if(!mate)continue;
        adult.forage=0;
        const o=deer(false);o.position.copy(adult.o.position);o.scale.setScalar(.55);this.scene.add(o);
        this.deer.push({o,home:adult.home.clone(),target:adult.o.position.clone(),parent:adult,maturity:0,forage:0,rest:1,speed:0,walk:0,graze:0,call:14});break;
      }
    }
    // deer: graze, wander, run away
    for (const k of this.deer) {
      if (!this.revive(k, dt) || !keepOnLand(k)) continue;
      if(k.maturity<1){
        k.maturity=Math.min(1,k.maturity+dt/180);
        k.o.scale.setScalar(.55+.45*k.maturity);
        if(k.maturity===1)k.parent=null;
      }
      const close=k.o.position.distanceToSquared(player)<50**2;
      k.o.children.forEach(o=>o.visible=close);
      if(!close&&!this.shared16)continue;
      const o = k.o, d = Math.hypot(player.x - o.position.x, player.z - o.position.z);
      k.call -= dt; if (k.call < 0) { k.call = 25 + Math.random() * 40; this.sound?.deer(o.position.x, o.position.y, o.position.z); }
      if (d < 8 && k.speed < 3) { const away = new THREE.Vector3(o.position.x - player.x, 0, o.position.z - player.z).normalize().multiplyScalar(16);
        const tgt = o.position.clone().add(away); k.target.copy(free(tgt.x, tgt.z) ? tgt : land(k.home.x, k.home.z, 25) || o.position); k.rest = 0; k.speed = 5.5; }
      if(k.parent?.o.visible&&d>8&&k.parent.o.position.distanceToSquared(o.position)>12){
        k.target.copy(k.parent.o.position);k.target.x+=.9;k.rest=0;k.speed=2.7;
      }
      const dx = k.target.x - o.position.x, dz = k.target.z - o.position.z, dist = Math.hypot(dx, dz);
      if (k.rest > 0 || dist < 0.5) {
        if (dist < 0.5 && k.rest <= 0) { k.rest = 1 + Math.random() * 2.5; k.speed = 0; }
        // Resting on a depleted grazing patch no longer counts as feeding.
        const id=Math.floor(o.position.x/10)+','+Math.floor(o.position.z/10);
        const meadows=this.meadows120??=new Map(),patch=meadows.get(id)||{food:30,last:t};
        patch.food=Math.min(30,patch.food+Math.max(0,t-patch.last)*.18);patch.last=t;
        const bite=Math.min(patch.food,dt);k.forage+=bite;patch.food-=bite;meadows.set(id,patch);
        if(!bite)k.rest=0;
        k.rest-=dt;
        if(k.rest<=0){
          const herd=this.deer.find(m=>m!==k&&m.o.visible&&m.maturity===1&&m.o.position.distanceToSquared(o.position)>15**2&&m.o.position.distanceToSquared(o.position)<32**2);
          const patch=this.flowerSpots?.find(f=>Math.hypot(f.x-k.home.x,f.z-k.home.z)<17&&Math.hypot(f.x-o.position.x,f.z-o.position.z)>5&&free(f.x,f.z));
          if(herd&&Math.random()<.55)k.target.copy(herd.o.position);
          else if(patch)k.target.set(patch.x,height(patch.x,patch.z),patch.z);
          else k.target.copy(land(k.home.x,k.home.z,14)||o.position);
          k.speed=1.2;
        }
        k.graze = Math.min(1, k.graze + dt); k.walk *= 0.9;
      } else {
        k.graze = Math.max(0, k.graze - dt * 2); const sp = k.speed;
        { const nx = o.position.x + dx / dist * sp * dt, nz = o.position.z + dz / dist * sp * dt; if (dry(nx, nz)&&woods(nx,nz)) { o.position.x = nx; o.position.z = nz; } else { k.target.copy(land(k.home.x, k.home.z, 14) || o.position); k.speed = Math.min(k.speed, 1.5); } } k.walk += dt * sp * 2.6;
        let tr = Math.atan2(-dz, dx) - o.rotation.y; tr = Math.atan2(Math.sin(tr), Math.cos(tr)); o.rotation.y += tr * Math.min(1, dt * 5);
      }
      o.position.y = height(o.position.x, o.position.z) + (k.speed > 3 ? Math.abs(Math.sin(k.walk)) * 0.15 : 0);
      const sw = k.speed > 0.1 && k.rest <= 0 ? 0.5 : 0;
      o.userData.legs.forEach((L, i) => L.rotation.z = Math.sin(k.walk + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * sw);
      o.userData.neck.rotation.z = -k.graze * 1.1 + Math.sin(t * 3) * 0.03 * k.graze;
    }
    // jumping fish
    this.nextFish -= dt;
    if (this.fishT < 0 && this.nextFish < 0) {
      for (let i = 0; i < 30; i++) { const a = Math.random() * 6.28, r = 6 + Math.random() * 22, x = player.x + Math.cos(a) * r, z = player.z + Math.sin(a) * r;
        if (height(x, z) < -0.35) { this.fishT = 0; this.fishFrom = new THREE.Vector3(x, 0, z); this.fishDir = Math.random() * 6.28; this.fish.visible = true;
          this.particles.splash(x, z, 10, 0.6); this.sound?.splash(x, 0, z, 0.5); break; } }
      this.nextFish = 4 + Math.random() * 10;
    }
    if (this.fishT >= 0) {
      this.fishT += dt / 0.9; const u = this.fishT, f = this.fish;
      f.position.set(this.fishFrom.x + Math.cos(this.fishDir) * u * 1.2, Math.sin(u * Math.PI) * 0.9, this.fishFrom.z - Math.sin(this.fishDir) * u * 1.2);
      f.rotation.set(0, this.fishDir, (0.5 - u) * 2.4);
      if (u >= 1) { this.fishT = -1; f.visible = false; this.particles.splash(f.position.x, f.position.z, 14, 0.7); this.sound?.splash(f.position.x, 0, f.position.z, 0.6); }
    }
  }
}
