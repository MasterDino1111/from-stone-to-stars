import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {World} from '../src/sim.js';
import {workshop} from '../src/workshop.js';
import {configure,plan} from "../src/industry.js";
const models={};workshop(models);
function make(power=true){
 const w=new World(new T.Scene(),{clone:k=>models[k]?.clone()||new T.Group()});
 if(power)w.place('wasserrad',2,3);
 return w;
}
function run(w,secs){for(let i=0;i<Math.round(secs*20);i++)w.step(.05,i*.05);}
test('Cargo crosses a bend in batches and waits when rails disappear',()=>{
 const w=make(),b=w.place('ladebahnhof',0,0),track=w.place('schiene',1,0);
 w.place('schiene',1,1);const d=w.place('zielbahnhof',2,1);
 b.store.holz=17;run(w,1.1);assert.ok(b.ride);
 w.remove(track);run(w,3);assert.equal(b.store.holz,17);
 w.place('schiene',1,0);run(w,2);assert.equal(d.store.holz,12);
 run(w,4);assert.equal(d.store.holz,17);assert.equal(b.store.holz,0);
});
test('Oil travels only through connected pipes and fuels a generator',()=>{
 const w=make(),p=w.place('pumpe',0,0),r=w.place('raffinerie',2,0),g=w.place('generator',3,0);
 run(w,5);assert.ok(p.problem);assert.ok(!r.buf.rohoel);
 w.place('rohr',1,0);run(w,15);assert.ok(g.timer>0);
 assert.ok(w.net().nodes.includes(g));assert.equal(w.accepts(g,'holz'),false);
});
test('Night power expires and charge survives save',()=>{
 const w=make(false);w.place('solarpanel',0,0);const b=w.place('akku',2,0);
 run(w,4);assert.ok(Math.abs(b.charge-6)<.01);
 const saved=JSON.parse(JSON.stringify(w.serialize()));w.load(saved);
 w.daylight=0;run(w,1);assert.ok(w.hasElec(w.at(2,0)));run(w,6);assert.equal(w.net().nodes.length,0);
});
test('Stock threshold stops and restarts the pump in front',()=>{
 const w=make(),s=w.place('kiste',0,0),l=w.place('logik',1,0),p=w.place('pumpe',2,0);
 assert.ok(configure(l,'holz',10,'lt'));s.store.holz=10;run(w,1);assert.ok(p.paused);assert.equal(p.timer,0);
 s.store.holz--;run(w,1);assert.ok(p.timer>0);assert.ok(!configure(l,'holz',0,'ge'));
});
test('Delivery never exceeds target or consumes stock out of range',()=>{
 const w=make(),b=w.place('lieferbox',0,0);b.store.holz=10;w.inventory={holz:2};
 configure(b,'holz',9,'lt');w.pilot={x:80,z:0};run(w,3);assert.equal(b.store.holz,10);
 w.pilot.x=1;run(w,6);assert.equal(w.inventory.holz,9);assert.equal(b.store.holz,3);
});
test('Robot saves queue, waits for materials and constructs exactly once',()=>{
 const w=make(),b=w.place('bauport',0,0),job={t:'kiste',x:1,z:0,r:0};
 assert.ok(!plan(w,b,[{...job,x:80}],['kiste']));assert.ok(plan(w,b,[job],['kiste']));
 w.checkBuild=()=> 'Holz';run(w,2);assert.equal(b.problem,'Holz');
 w.load(JSON.parse(JSON.stringify(w.serialize())));let count=0;
 w.checkBuild=()=>'';w.construct=j=>{count++;return w.place(j.t,j.x,j.z,j.r);};
 run(w,5);assert.equal(count,1);assert.equal(w.at(0,0).jobs.length,0);
});
test('Power loss pauses the train and remote simulation cannot duplicate cargo',()=>{
 const w=make(),a=w.place('ladebahnhof',0,0),d=w.place('zielbahnhof',2,0);
 w.place('schiene',1,0);a.store.holz=2;
 run(w,1.1);const before=a.ride.p;
 w.at(2,3).broken=true;run(w,2);assert.equal(a.ride.p,before);
 w.at(2,3).broken=false;w.remote=true;run(w,3);assert.equal(a.store.holz,2);assert.ok(!d.store.holz);
});
test('Two couriers recheck the backpack at handover',()=>{
 const w=make();w.pilot={x:1,z:0};w.inventory={holz:0};
 const boxes=[w.place('lieferbox',0,0),w.place('lieferbox',1,0)];
 for(const b of boxes){b.store.holz=5;configure(b,'holz',4,'lt');}
 run(w,3);assert.equal(w.inventory.holz,4);assert.equal(boxes.reduce((n,b)=>n+b.store.holz,0),6);
});
