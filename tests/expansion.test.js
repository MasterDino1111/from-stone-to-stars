import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {World} from '../src/sim.js';
import {RESEARCH} from '../src/data.js';
import {workshop,extraBuildings} from '../src/workshop.js';
import {Changes,Quality} from '../src/performance.js';
import {expedition,resolveJourney} from '../src/journey.js';
import {height} from '../src/terrain.js';
import {solid} from '../src/mountain.js';
const models={};workshop(models);
const make=()=>new World(new T.Scene(),{clone:k=>models[k]?.clone()||new T.Group()});
const run=(w,n)=>{for(let i=0;i<n;i++)w.step(.05,i*.05);};
test('all new buildings have models, research and persistent state',()=>{
 const w=make(),ids=Object.keys(extraBuildings);
 assert.equal(ids.length,449);
 for(const [i,key] of ids.entries()){
   assert.ok(RESEARCH.some(r=>r.unlocks.includes(key)));
   assert.ok(models[key].children.length);
   w.place(key,i*3,13,i%4);
 }
 run(w,3);
 const copy=make();copy.load(JSON.parse(JSON.stringify(w.serialize())));run(copy,4);
 assert.equal(copy.buildings.length,ids.length);
});
test('side selection, blocked filters and alternating outputs conserve items',()=>{
 for(const type of ['filter','weiche']){
   const w=make(),b=w.place(type,0,0),f=w.place('kiste',1,0),r=w.place('kiste',0,1);
   for(const k of ['holz','erz','kupfer','stein']){w.insert(b,k);run(w,12);}
   assert.deepEqual(f.store,type==='filter'?{holz:1,stein:1}:{holz:1,kupfer:1});
   assert.equal(r.store.erz,1);
   w.remove(r);w.remove(f);w.insert(b,'gold');run(w,12);assert.equal(b.item.type,'gold');
 }
});
test('dam powers at night, channel doubles field speed, lift raises cargo',()=>{
 const w=make();w.daylight=0;
 const dam=w.place('damm',0,0);w.place('kanal',2,2);
 const farm=w.place('feld',3,2),lift=w.place('lift',6,2);
 w.insert(lift,'holz');run(w,20);
 assert.ok(w.hasElec(farm)&&farm.timer>1.9&&lift.rise>1);
 assert.ok(w.ground(6.5,2.5)>lift.y+1);
 dam.broken=true;run(w,1);assert.ok(!w.hasElec(farm));
});
test('host sends changes only and regularly repairs missing updates',()=>{
 const c=new Changes(),w=make();w.nodes=Array.from({length:1132},()=>({amount:6}));
 const b=w.place('kiste',1,1),first=c.packet(w);
 assert.ok(!first.delta);assert.equal(first.n.length,1132);
 assert.ok(JSON.stringify(c.packet(w)).length<JSON.stringify(first).length*.03);
 w.nodes[21].amount--;b.store.holz=2;
 const next=c.packet(w);assert.deepEqual(next.n,[[21,5]]);assert.equal(next.b.length,1);
 w.remove(b);assert.deepEqual(c.packet(w).removed,[b.id]);
 assert.ok(Array.from({length:8},()=>c.packet(w)).some(p=>!p.delta));
});
test('dynamic resolution uses sustained frame times and respects the set maximum',()=>{
 const q=new Quality();let r=1;
 for(let i=0;i<130;i++)r=q.sample(.05,r,1);
 assert.ok(r<1&&r>=.6);
 for(let i=0;i<2000;i++)r=q.sample(.015,r,1);
 assert.equal(r,1);
});
test('village, volcano and laboratory unlock in sequence with reachable door',()=>{
 const w=make(),s={},j=expedition(w.scene,w,{journey:s});
 assert.equal(j.blocked(109,-3.3),false); // No invisible door on the Earth surface.
 j.update({pos:new T.Vector3(109,0,-3.3)},"cave",0,0);
 assert.ok(j.blocked(109,-3.3));
 assert.ok(resolveJourney(s,'dorf',0,{}).error);
 assert.ok(resolveJourney(s,'archiv',0,{}).error);
 const stock={holz:8,stein:4,nahrung:4,kupfer:4,glas:2};
 for(const k of ['dorf','dorf','vulkan','labor','archiv','archiv'])assert.ok(!resolveJourney(s,k,0,stock).error);
 assert.equal(s.step,6);
 for(let z=-2.5;z>=-5.8;z-=.1){assert.ok(!j.blocked(109,z)&&!solid(109,z));}
 assert.ok(!resolveJourney(s,'truhe',0,stock).error);
 assert.ok(resolveJourney(s,'truhe',0,stock).error);
 assert.ok(height(87,15)<0&&height(108,-13)<0);
});
test('five rabbits per pen, train follows corners and stops at end',()=>{
 const w=make(),s={},j=expedition(w.scene,w,{journey:s});
 for(let n=0;n<5;n++)assert.ok(!resolveJourney(s,'gehege',7,{nahrung:3}).error);
 assert.ok(resolveJourney(s,'gehege',7,{nahrung:3}).error);
 const a=w.place('schiene',0,0);w.place('schiene',1,0,1);w.place('schiene',1,1);
 const p={pos:new T.Vector3()};j.ride(p,a);
 for(let i=0;i<20;i++)j.travel(p,.05);
 assert.equal(p.vehicle,null);assert.equal(p.pos.z,1.5);assert.equal(p.pos.x,1.5);
});
test('reservoir extends upstream and drains after dam removal',()=>{
 const w=make(),dam=w.place('damm',-87,24);
 assert.ok(w.pools.size>3&&w.waterAt(-88,24)>0);
 w.remove(dam);assert.equal(w.waterAt(-88,24),0);
});

test('Four rotations close corners, level floors and support a separate roof layer',()=>{
 for(let r=0;r<4;r++){
   const w=make(),[dx,dz]=[[0,1],[-1,0],[0,-1],[1,0]][r];
   const floor=w.place('boden',4,5),wall=w.place('wand',4,5,r);
   const next=w.place('fachwerk',4+dx,5+dz,(r+1)%4);
   assert.equal(w.canPlace('dach',4,5),null);
   const roof=w.place('dach',4,5);
   assert.equal(wall.y,next.y);
   assert.equal(roof.y,wall.y);
   assert.equal(floor.y+.14,wall.y);
   assert.ok(wall.obj.getObjectByName('return1').visible);
   assert.ok(w.canPlace('glasdach',4,5));
   const copy=make();copy.load(w.serialize());
   assert.equal(copy.roofs.get('4,5').y,copy.at(4,5).y);
   assert.equal(copy.at(4,5).y,wall.y);
   w.remove(next);assert.equal(wall.obj.getObjectByName('return1').visible,false);
 }
});
test('Roof can be placed before furniture and removed independently',()=>{
 const w=make(),roof=w.place('glasdach',4,5);
 assert.equal(w.canPlace('sofa',4,5),null);
 const sofa=w.place('sofa',4,5);w.remove(roof);
 assert.equal(w.at(4,5),sofa);
});
import {digIndex,DIGW,HALF_N,inIsland} from '../src/terrain.js';
test('Old dig grid retains world coordinates on the larger map',()=>{
 for(const [x,z] of [[-118,4],[0,0],[56,-89],[118,24]]){
  const index=(z+HALF_N)*DIGW+x+HALF_N;
  assert.equal(digIndex((z+132)*265+x+132),index);
  assert.equal(digIndex(index,DIGW),index);
 }
 assert.ok(inIsland(460,0));
 assert.ok(Array.from({length:60},(_,i)=>height(390+i,0)).some(y=>y>.4));
});
import {bodies,trim} from '../src/skins.js';
test('Five interchangeable body shells stay attached and reset cleanly',()=>{
 const a=Object.fromEntries(['torso','armL','armR','legL','legR'].map(k=>[k,new T.Group()]));
 const joints=Object.values(a);
 for(const b of bodies){
   trim(a,b.c);
   assert.equal(a.shells.length,5);
   a.shells.forEach((m,i)=>assert.equal(m.parent,joints[i]));
   assert.equal(joints.flatMap(j=>j.children).filter(m=>m.name.startsWith('shell_')).length,5);
 }
 trim(a,'#ffffff');assert.equal(a.shells.length,0);assert.equal(a.armL.scale.x,1);
});
import {TAN,H} from '../src/modular.js';
test('Pitched roofs meet the wall centre line and a matching ridge after reload',()=>{
 const w=make();
 w.place('fachwand',5,6);
 w.place('steinwand',5,2);
 w.place('dachschraege',5,5);
 w.place('dachschraege',5,6);
 w.place('dachfirst',5,4);
 w.place('bibliothek',5,5);
 const copy=make();copy.load(w.serialize());
 for(const world of [w,copy]){
   const panel=z=>world.roofs.get('5,'+z).obj.position.y;
   const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6);
   close(panel(6)+.5*TAN,world.at(5,6).y+H);
   close(panel(6)+TAN,panel(5));
   close(panel(5)+TAN,panel(4));
   assert.equal(world.at(5,5).type,'bibliothek');
 }
});
test('Double stairs, block landing and a second storey work in four orientations',()=>{
 for(const [r,[dx,dz]] of [[1,0],[0,1],[-1,0],[0,-1]].entries()){
  const w=make(),put=(id,i)=>w.place(id,4+i*dx,5+i*dz,r);
  put('lauf1',0);put('holzblock',1);put('steinblock',1);put('lauf2',2);
  put('boden',3);put('ogboden',3);put('ogboden',4);put('og_fenster',4);
  put('dach',4);put('dach',2);
  const copy=make();copy.load(JSON.parse(JSON.stringify(w.serialize())));
  for(const world of [w,copy]){
   const base=world.at(4,5).y;
   let feet=base;
   for(let j=0;j<40;j++){
    const u=j/10-.45,x=4.5+dx*u,z=5.5+dz*u;
    assert.equal(world.obstructed(x,z,feet),false);
    const y=world.surface(x,z,feet);
    assert.ok(y>=feet-1e-6&&y-feet<.21);
    feet=y;
   }
   assert.ok(Math.abs(feet-base-H)<1e-6);
   assert.equal(world.obstructed(4+dx*4,5+dz*4,feet),true);
   assert.equal(world.obstructed(4+dx*4,5+dz*4,base),false);
   assert.ok(Math.abs(world.surface(4.5+dx*3,5.5+dz*3,base)-base)<1e-6);
   for(const roof of world.roofs.values())assert.equal(roof.y,feet);
  }
 }
});
test('Block stacks have a top limit and removal preserves the lower blocks',()=>{
 const w=make();
 for(let i=0;i<4;i++){
  assert.equal(w.canPlace('steinblock',4,5),null);
  w.place('steinblock',4,5);
 }
 assert.ok(w.canPlace('holzblock',4,5));assert.ok(w.canPlace('ogboden',4,5));
 const h=w.surface(4.5,5.5,0);
 w.remove(w.stackAt(4,5).at(-1));
 assert.ok(Math.abs(w.surface(4.5,5.5,0)-h+H/4)<1e-6);
 assert.equal(w.canPlace('holzblock',4,5),null);
});
test('Light fixtures and upper furniture occupy independent levels',()=>{
 const w=make();assert.ok(w.canPlace('og_leselicht',4,5));
 w.place('fackel',4,5);w.place('ogboden',4,5);
 assert.equal(w.canPlace('og_leselicht',4,5),null);
 const up=w.place('og_leselicht',4,5);
 assert.ok(w.canPlace('og_bett',4,5));
 assert.ok(Math.abs(up.y-w.at(4,5).y-H)<1e-6);
 for(const k of ['fackel','leselicht','kristalllicht']){
  for(const prefix of ['','og_'])assert.ok(models[prefix+k].getObjectByName('bulb').material.emissiveIntensity>0);
 }
});
