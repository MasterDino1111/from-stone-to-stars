import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import '../src/v10.js';
import '../src/v12.js';
import {World} from '../src/sim.js';
import {workshop} from '../src/workshop.js';
import {recipes} from '../src/automation.js';
import {FactoryBatches} from '../src/performance.js';
import {initialPlan,inspectPlan,customCar,fitPlan} from '../src/garage.js';
import {sitesAt,nearestSite} from '../src/terrain.js';
import {frontierAction,advanceSettlements} from '../src/frontier.js';
import {Rooms} from '../src/rooms.js';
import {Physics} from '../src/physics.js';
const tpl={};workshop(tpl);
const models={clone:k=>tpl[k]?.clone()||new T.Group()};
test('Laser waits for power, consumes a sheet and cannot be bypassed by the multi-crafter',()=>{
 const w=new World(new T.Scene(),models),b=w.place('werk_zuschnitt',0,0);
 assert.ok(!recipes.includes(b.type));
 w.insert(b,'platte');w.step(.05,0);assert.equal(b.timer,0);
 const r=w.place('reaktor',0,2);
 r.buf={kernmodul:1,wasserkanne:3};w.step(.05,0);assert.equal(r.timer,0);
 w.insert(r,'wasserkanne');w.step(.05,0);
 assert.equal(w.net().circuits[0].capacity,96);
 assert.equal(r.buf.kernmodul,0);assert.equal(r.buf.wasserkanne,0);
 assert.ok(b.obj.getObjectByName('beam').visible);
 for(let i=0;i<85;i++)w.step(.05,i*.05);
 assert.deepEqual(b.out,['zuschnitt']);assert.equal(b.buf.platte,0);
 assert.ok(!b.obj.getObjectByName('beam').visible);
});
test('Garage requires a connected, paid design and does not charge twice',()=>{
 const code=initialPlan(),b={type:'rover',id:8},state={inv:{},journey:{}};
 assert.equal(inspectPlan(code).error,'');assert.ok(customCar(code));
 assert.ok(inspectPlan('3'+code.slice(1)).error);
 assert.equal(fitPlan(state,b,code),false);
 state.inv={...inspectPlan(code).bill};assert.ok(fitPlan(state,b,code));
 assert.ok(fitPlan(state,b,code));assert.ok(Object.values(state.inv).every(v=>v===0));
});
test('All six outer zones have usable resources, depletion and recovery',()=>{
 const zones=new Map();
 for(let x=624;x<8000;x+=32)for(const s of sitesAt(x,80))zones.set(s.zone,s);
 assert.equal(zones.size,6);
 for(const s of zones.values()){
   const state={inv:{},journey:{}};
   frontierAction(state,s,2,{site:s.id});assert.equal(state.inv[s.item],s.n);
   assert.notEqual(nearestSite(s,state.journey,3)?.id,s.id);
   advanceSettlements(state.journey,2000);
   assert.equal(nearestSite(s,state.journey,2000).id,s.id);
 }
 const p=zones.get('Ruinenstadt'),state={inv:{balken:4,ziegel:4,brot:3,wasserkanne:3,platte:0},journey:{}};
 for(let i=0;i<2;i++)frontierAction(state,p,200,{site:p.id,supply:true});
 advanceSettlements(state.journey,440);
 frontierAction(state,p,440,{site:p.id});
 assert.equal(state.inv.platte,5);
 advanceSettlements(state.journey,2000);
 assert.equal(state.journey.settlements[p.id].people,1);
});
test('Static collision bodies wake locally, move between cells and release cleanly',()=>{
 const p=new Physics(new T.Scene(),models);
 p.addStatic('tree',1,2,1,.5,1,.5);p.addStatic('rock',100,2,100,.5,1,.5);
 const item=p.spawn('holz',{x:0,y:4,z:0});
 const distant=new T.Vector3(50,0,50);
 p.step(.02,distant,()=>{});assert.equal(p.active.size,1);
 item.body.position.set(100,5,100);p.step(.02,distant,()=>{});
 assert.ok(p.active.has(p.statics.get('rock')));p.removeStatic('rock');assert.equal(p.active.size,0);
});
test('Instanced factories follow movement, respect hidden parts and restore picking',()=>{
 const scene=new T.Scene(),w=new World(scene,models),batch=new FactoryBatches(scene);
 for(let i=0;i<5;i++)w.place('werk_tuch',i,0);
 batch.begin(w);assert.ok(batch.batches.length);
 const {entries,mesh}=batch.batches[0];batch.end();
 entries[0].part.visible=false;entries[1].root.position.x=15;
 batch.begin(w);assert.equal(mesh.count,entries.length-1);batch.end();
 assert.ok(entries[1].part.visible);assert.ok(!entries[0].part.visible);
});
test('Persistent rooms keep personal profile private and serialize save and release',async()=>{
 const calls=[],coop={isHost:true,host:async()=>true};
 const db={rpc:async(k,args)=>{calls.push(args);return {data:{code:'A'.repeat(24),host:true}};}};
 const rooms=new Rooms(db,coop,()=>({profile:{},world:{}}),()=>{},()=>{});
 await rooms.open(null,'Test');await Promise.all([rooms.commit(),rooms.commit(true)]);
 assert.deepEqual(calls.map(c=>c.op),['create','save','release']);
 assert.ok(calls.every(c=>!c.payload.profile&&c.ticket===rooms.ticket));
});
