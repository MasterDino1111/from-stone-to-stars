import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {World} from '../src/sim.js';
import {workshop} from '../src/workshop.js';
import {alloy,chipPrograms,testSample,tune} from '../src/research36.js';
import {exchange,privatePlot} from '../src/exchange36.js';
import {pockets} from '../src/team.js';
import {draft,inspect,part,run,compile} from '../src/invent.js';
import {rig} from '../src/rig.js';
import {manage,lifeTick,ice} from '../src/life36.js';
import {drawLife,trailer} from '../src/scenery36.js';
const models={};workshop(models);
const world=()=>new World(new T.Scene(),{clone:k=>models[k]?.clone()||new T.Group()});
const p={pos:{x:0,z:0},face:0};
test('A failed and a successful sample consume exact amounts and only one can be mounted',()=>{
 const d={plan:{},rate:1,boost:1},s={inv:{stahl:4,kupfer:4},journey:{drives:{2:d}}},a={a:'stahl',b:'kupfer',ratio:2,load:120,name:'Test'};
 assert.equal(alloy('stahl','stahl',1),null);
 testSample(s,a);tune(s,{id:2},0);assert.equal(d.rate,1);
 testSample(s,{...a,load:20});testSample(s,a);assert.equal(s.journey.samples.length,2);
 tune(s,{id:2},1);assert.ok(d.boost>1&&d.rate<1);assert.deepEqual(s.inv,{stahl:0,kupfer:0});
 assert.equal(s.journey.samples.length,1);
});
test('RAM and the screen retain the count. Motion turns on the transmitter.',()=>{
 for(const app of Object.values(chipPrograms))compile(app);
 const plan=draft('Bordrechner'),vm={},rows=inspect(plan).rows;
 run(rows,vm,{});run(rows,vm,{});assert.equal(vm.ram[0],2);assert.equal(vm.pixels[34],1);
 const model=rig(plan);model.animate(1,0,vm);model.dispose();
 run(compile(chipPrograms.Bewegungsmelder),vm,{BEWEGUNG:1});assert.equal(vm.send,1);
 plan.parts=[part('block')];const kg=inspect(plan).kg;
 plan.parts[0].bore=40;assert.ok(inspect(plan).kg<kg);rig(plan).dispose();
 plan.parts[0].bore=85;assert.throws(()=>inspect(plan));
});
test('Market prevents double sales and plot rights cover the footprint',()=>{
 const m=exchange(),b=pockets(),s={inv:{gold:5},journey:{company:{lots:{'1,0':true},rights:{'1,0':'z'}}}};
 b.move(s.inv,'x','take','gold',5);
 m.act({op:'offer',code:'LUMA1-'+btoa(encodeURIComponent(JSON.stringify(draft()))),price:5},'z',b,s);
 const a={op:'buy',id:'z',no:m.packet().offers[0].no};
 m.act(a,'x',b,s);m.act(a,'x',b,s);
 assert.equal(b.get('x').gold,0);assert.equal(b.get('z').gold,5);assert.equal(m.packet().orders.x.length,1);
 assert.equal(privatePlot(s,'x',15,0,2),true);assert.equal(privatePlot(s,'z',15,0,2),false);
});
test('Town loan, public service and education can survive a JSON save',()=>{
 const w=world(),s={money:10,inv:{nahrung:20},journey:{}};
 w.place('haus2',0,0);w.place('haus2',7,0);
 const op=(op,o={})=>manage(s,w,p,{op,...o});
 op('town',{name:'Tal',unit:'S'});op('loan');op('loan');op('role',{i:1});op('exchange');op('exchange');op('repay');
 for(let i=0;i<4;i++)op('meal');
 const copy=JSON.parse(JSON.stringify(s)),c=copy.journey.civic;
 assert.equal(c.cash,6);assert.equal(c.debt,0);assert.equal(s.money,0);
 for(let i=0;i<360;i++)lifeTick(w,copy,3,0);
 assert.equal(Object.values(c.homes)[0].job,'Techniker');assert.equal(c.food,2);assert.equal(w.civicBoost,1.03);
});
test('Lake thaws, saplings grow, harvest once. Trailer conserves stock.',()=>{
 assert.equal(ice(-50,44,1),true);assert.equal(ice(-50,44,0),false);
 const s={inv:{holz:12,stahl:2,nahrung:1},journey:{}},w=world();
 const op=(op,o={})=>manage(s,w,p,{op,...o});
 op('plant');lifeTick(w,s,181,0);drawLife(w,s,.6,null,1);assert.equal(w.scenery.trees.length,1);
 op('cut');op('cut');assert.equal(s.inv.holz,18);
 const b=w.place('rover',0,0);
 op('trailer');op('load',{k:'holz'});assert.equal(s.inv.holz,9);
 assert.ok(trailer(s.journey.trailers[b.id]).children.length);
 op('unload');op('unload');assert.equal(s.inv.holz,14);
});
test('Rail timetable holds loaded trains and then dispatches exactly one load',()=>{
 const w=world(),b=w.place('ladebahnhof',0,0);w.place('wasserrad',2,3);w.place('schiene',1,0);
 const end=w.place('zielbahnhof',2,0);w.traffic={[b.id]:15};b.store.holz=22;
 for(let i=0;i<280;i++)w.step(.05,i*.05);assert.equal(b.store.holz,22);
 for(let i=280;i<390;i++)w.step(.05,i*.05);assert.equal(end.store.holz,12);
});
test('Red light pauses delivery without losing the shipment',()=>{
 const w=world(),b=w.place('bestelllager',0,0),road=w.place('strasse',0,1),src=w.place('vorratslager',0,2);
 w.place('wasserrad',2,3);w.traffic={[road.id]:true};
 b.rule={op:'lt',k:'holz',n:8};src.store.holz=50;
 for(let i=0;i<80;i++)w.step(.05,i*.05);
 assert.equal(b.problem,'Rote Ampel');assert.equal(src.store.holz,50);
 for(let i=80;i<150;i++)w.step(.05,i*.05);
 assert.equal(b.store.holz,8);assert.equal(src.store.holz,42);
});
