import test from 'node:test';
import assert from 'node:assert/strict';
import {rocket100,lift100,poll100,festival100,simulate100,execute100} from '../src/lab100.js';
import {machineStep50} from '../src/world50.js';
import {station80} from '../src/orbit80.js';
import {draft} from '../src/invent.js';
import {useUnit} from '../src/civil60.js';
import {lifeTick} from '../src/life36.js';
const base=()=>({money:300,inv:{nahrung:4},journey:{}});
test('Stage jettison improves speed. Payload costs are atomic and unload exactly once',()=>{
 const s=base();assert(rocket100(4,1).delta>rocket100(3,1).delta);
 assert(rocket100(4,2).delta<rocket100(4,1).delta);
 assert.throws(()=>rocket100(0,1));
 s.inv={motor:6,kabel:4,chip:2,stahl:14,treibstoff:50,eisenerz:1};
 lift100(s,4,5);assert.equal(s.inv.treibstoff,50);
 lift100(s,4,1);assert.equal(s.inv.treibstoff,0);
 const o=s.journey.world50.orbit[0];
 assert.equal(station80(o).stock.eisenerz,1);
 station80(o).stock={};assert.deepEqual(station80(o).stock,{});
});
test('Simulation is isolated. Replacing code on a live controller invalidates its cached program',()=>{
 const plan=draft('Solarlüfter'),initial=JSON.stringify(plan);
 assert(simulate100(plan,1,0).seconds>simulate100(plan,0,0).seconds);
 assert.equal(JSON.stringify(plan),initial);
 const r=execute100('IN A LICHT\nOUT A\nPIX 1 2 1',{LICHT:80});
 assert(r.on);assert.equal(r.pixels[17],1);
 const o={kind:'rig',x:0,z:0,wear:0,power:50,phase:0,active:true,plan:{...draft('Temperaturregler'),code:'OUT 0'}};
 const tick=()=>machineStep50(base(),{items:[o]},o,.2,o,0,{at:()=>null});
 tick();assert(!o.running);o.plan={...o.plan,code:'OUT 1'};tick();assert(o.running);
});
test('Election, voluntary housing assistance and once per month festivals',()=>{
 const s=base(),f={joy:45,cash:30,complaint70:'Miete'},d={soc:{news:[],bank:20},months:3,sites:[{families:[f]}]};
 poll100(d);assert.equal(f.cash,30);
 d.soc.aid100=true;d.months++;poll100(d);assert.equal(f.cash,50);assert.equal(d.soc.bank,0);
 assert.equal(f.memory100.length,1);
 festival100(s,d);festival100(s,d);assert.equal(s.money,100);assert.equal(s.inv.nahrung,3);
});
test('Cold storage conserves food and requires power',()=>{
 const s=base(),o={unit:9,store:0,powered:true};useUnit(s,{},o);assert.equal(o.store,1);
 o.powered=false;useUnit(s,{},o,'take');assert.equal(o.store,1);
 o.powered=true;useUnit(s,{},o,'take');assert.equal(s.inv.nahrung,4);
});
test('Mature planted trees can seed once on free ground',()=>{
 const s=base(),w={buildings:[],at:()=>null,daylight:1};
 s.journey.orchard=[{x:6,z:6,growth:100}];
 lifeTick(w,s,90,0);assert.equal(s.journey.orchard.length,2);
 lifeTick(w,s,3,0);assert.equal(s.journey.orchard.length,2);
});
