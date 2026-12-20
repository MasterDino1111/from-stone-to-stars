import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import '../src/v10.js';
import '../src/v12.js';
import {World} from '../src/sim.js';
import {workshop} from '../src/workshop.js';
import {ITEMS,BUILDINGS} from '../src/data.js';
import {initialPlan,inspectPlan,supported,customCar} from '../src/garage.js';
import {control,material,config,labState,labAction,runSystems,visualSystems,mechanics} from '../src/systems.js';
import {buildModule,powered} from '../src/colonies.js';
import {offlineRoutes} from '../src/offline.js';
const tpl={};workshop(tpl);
function setup(type){
 const w=new World(new T.Scene(),{clone:k=>tpl[k]?.clone()||new T.Group()});
 const state={journey:{},inv:Object.fromEntries(Object.keys(ITEMS).map(k=>[k,20]))},l=labState(state);
 const b=w.place(type,0,0);w.place('wasserrad',0,3);
 const run=n=>{for(let i=0;i<4*n;i++){w.step(.25,i*.25);runSystems(w,state,.25,{time:i*.25,rain:0});visualSystems(w,state,.25);}};
 return {w,state,b,l,run,d:control(l,b),op:a=>labAction(state,w,b,a)};
}
test('Crane needs power, material and a clear transfer. Overload prevents lifting.',()=>{
 const {b,w,l,d,op,run,state}=setup('kranwerk');
 const src=w.place('kiste',-1,0),dst=w.place('kiste',1,0);
 src.store.holz=4;
 op({op:'program',cfg:config()});assert.equal(state.inv.stahl,19);
 run(2);assert.equal(src.store.holz,4);run(1);
 assert.equal(src.store.holz,3);assert.equal(dst.store.holz,1);assert.ok(l.lifted);
 w.remove(w.at(0,3));run(3);assert.equal(dst.store.holz,1);
 assert.equal(d.status,'Strom fehlt');assert.equal(b.type,'kranwerk');
 const m=mechanics({...config(),beam:'balken',reach:4},'stahl',20,100);
 assert.ok(m.torque>m.capacity);
});
test('All material profiles resolve. Fluid drives wait for pressure and wear can be serviced.',()=>{
 for(const k of Object.keys(ITEMS))assert.ok(Number.isFinite(material(k).density));
 const {d,op,w,run}=setup('kranwerk');w.place('kiste',-1,0).store.holz=3;w.place('kiste',1,0);
 op({op:'program',cfg:{...config(),drive:1}});run(3);assert.equal(d.status,'Druckaufbau');
 run(7);assert.ok(d.cycles>0);
 d.wear=100;run(1);assert.equal(d.status,'Wartung nötig');op({op:'service'});assert.equal(d.wear,0);
});
test('Controller validates instructions, reads the input stock and removes its signal on demolition',()=>{
 const {w,b,d,run,op}=setup('leitstand');
 const src=w.place('kiste',-1,0),dst=w.place('werk_tuch',1,0);
 op({op:'program',cfg:{...config(),rules:[[0,0,3,9]]}});assert.equal(d.cfg.rules.length,0);
 op({op:'program',cfg:{...config(),rules:[[0,0,3,1]]}});run(1);assert.ok(dst.labStop);
 src.store.holz=5;run(1);assert.equal(dst.labStop,false);
 src.store.holz=0;run(1);w.remove(b);run(1);assert.equal(dst.labStop,false);
});
test('Robot transfers selected inventory once from input through depot to output',()=>{
 const {w,run,op}=setup('leitstand');
 const src=w.place('kiste',-1,0),dst=w.place('kiste',1,0);
 const robot=w.place('sammelbot',0,1);src.store.holz=1;
 op({op:'program',cfg:{...config(),rules:[[0,1,1,2],[0,0,1,3]]}});run(4);
 assert.equal(src.store.holz,0);assert.equal(robot.store.holz,0);assert.equal(dst.store.holz,1);
});
test('Printer charges once, resumes from serialized job and issues a single kit',()=>{
 const {w,l,state,op,run}=setup('formdruck');
 BUILDINGS.testblock={block:true,cost:{holz:3}};state.blocks=[{id:'testblock'}];
 op({op:'print',block:'testblock'});run(5);op({op:'print',block:'testblock'});
 state.journey=JSON.parse(JSON.stringify(state.journey));run(7);
 assert.equal(state.inv.holz,17);assert.equal(state.inv.granulat,19);assert.equal(state.kits.testblock,1);
 delete BUILDINGS.testblock;
});
test('Biotope needs water, supports predators and outputs food',()=>{
 const {l,w,op,run,d}=setup('biotop');const box=w.place('kiste',1,0);
 run(12);assert.equal(d.grass,0);op({op:'seed'});run(84);
 assert.ok(l.foodChain);assert.ok(box.store.nahrung>0);
});
test('Correct isotope rewarded only once',()=>{
 const {state,op}=setup('kernlabor');const a={op:'study',item:'eisen',p:26,n:30};
 op({...a,p:25});assert.equal(state.inv.eisen,20);op(a);op(a);assert.equal(state.inv.eisen,19);assert.equal(state.inv.sensor,21);
});
test('All custom vehicle classes can be built, excess wing loading prevents mounting',()=>{
 for(const type of supported){const code=initialPlan(type);assert.ok(customCar(code,type));assert.equal(inspectPlan(code,type).error,'');}
 assert.ok(inspectPlan(initialPlan(),'flieger').error);
});
test('Colony modules respect inventory, power range, distances and planet boundaries',()=>{
 const s={journey:{},inv:{stahl:4,glas:2,silizium:2,kabel:1}};
 assert.equal(buildModule(s,1,-5,0,'haus'),null);assert.ok(buildModule(s,1,-4,0,'solar'));
 assert.equal(buildModule(s,1,-8,0,'solar'),null);assert.ok(buildModule(s,1,90,1,'garten'));
 assert.ok(powered(s.journey.colonies[1],{x:-5,z:0}));assert.ok(!powered(s.journey.colonies[1],{x:8,z:0}));
});
test('Offline production honours power and refuses occupied conveyors',()=>{
 const {w,b}=setup('werk_zuschnitt');const belt=w.place('bergband',1,0);w.place('kiste',2,0);
 assert.equal(offlineRoutes(w)[0].out,'zuschnitt');
 belt.item={type:'holz'};assert.equal(offlineRoutes(w).length,0);belt.item=null;w.remove(w.at(0,3));assert.equal(offlineRoutes(w).length,0);
});
