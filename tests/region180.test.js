import test from 'node:test';
import assert from 'node:assert/strict';
import {month180,region180,commission,regionalTick} from '../src/region180.js';
import {nearest,prerequisite} from '../src/guide180.js';
import {BUILDINGS,RESEARCH} from '../src/data.js';
import {initialPlan,supported} from '../src/garage.js';
import {salePrice} from '../src/town40.js';
const state=()=>({money:0,inv:{treibstoff:2,ersatzteil:1},journey:{district:{soc:{prices:{}},sites:[{kind:6}]},world50:{six:{hazards:true,event:'Orkan',left:8,months:1}}}});
test('LUMA points to the first unmet research step and skips invisible trees',()=>{
 const tech=prerequisite('bagger170',[]);
 assert.equal(tech.id,'meiler');assert.ok(!tech.needs.length);
 assert.equal(prerequisite('bagger170',RESEARCH.map(x=>x.id).filter(k=>k!=='strom')).id,'strom');
 const nodes=[{type:'baum',x:1,z:0,amount:2,map14:true},{type:'baum',x:4,z:0,amount:3}];
 assert.equal(nearest(nodes,{x:0,z:0},'baum').x,4.5);
});
test('Wind breaks a relay. Its outage raises prices until the repair service spends one part.',()=>{
 const s=state(),r=region180(s),town=s.journey.district.soc;
 const relay={id:5,def:{relay:true,name:'Mast'}},factory={id:6,def:{elec:true}};
 const w={buildings:[relay,factory],hasElec:()=>!relay.broken};
 let calls=0;
 const tick=()=>regionalTick(s,w,2,()=>calls++);
 tick();assert.ok(relay.broken);assert.ok(salePrice(town,'stahl')>38);
 r.dispatch=true;for(let i=0;i<14;i++)tick();
 assert.equal(calls,2);assert.equal(relay.broken,false);
 assert.equal(s.inv.ersatzteil,0);assert.equal(salePrice(town,'stahl'),38);
});
test('A broken dam creates a transient local flood, high ground stays dry',()=>{
 const s=state();s.journey.world50.six.event='Erdbeben';
 const dam={type:'damm',def:{},x:0,z:0,y:1};
 const w={buildings:[dam,{x:3,z:1,y:1,def:{}},{x:3,z:1,y:8,def:{}}],rebuildReservoirs(){}};
 const tick=()=>regionalTick(s,w,2,()=>{});
 tick();assert.ok(dam.broken&&w.buildings[1].wave180&&!w.buildings[2].wave180);
 for(let i=0;i<15;i++)tick();assert.ok(!w.buildings[1].wave180);
});
test('Monthly elections and autonomous settlement draw from actual household funds',()=>{
 const s=state(),c=s.journey.world50.six;
 c.months=6;const f={i:4,trait:2,firm:{fund:2000},joy:60,food:3};
 month180(s,c,[f]);const r=region180(s);
 assert.equal(r.law,2);assert.equal(r.towns.length,1);assert.equal(f.firm.fund,1200);
});
test('Interstellar orders spend fuel and stock once per flight, even across a save',()=>{
 let s=state();const base={crew:1,ship:true,rooms:[{k:'dock'}],stock:{gold:4}};
 s.journey.world50.orbit=[{base80:base}];
 assert.ok(commission(s,0,0,'gold'));assert.ok(!commission(s,0,1,'gold'));
 const advance=()=>month180(s,s.journey.world50.six,[]);
 advance();assert.equal(base.stock.gold,0);assert.equal(s.inv.treibstoff,0);
 s=JSON.parse(JSON.stringify(s));advance();assert.equal(s.money,0);advance();advance();assert.equal(s.money,140);
});
test('Four new vehicles provide editable garage templates',()=>{
 for(const k of ['camper180','tow180','segel180','liner180']){
  assert.ok(BUILDINGS[k].vehicle);assert.ok(supported.includes(k));assert.ok(initialPlan(k));
 }
});

import * as T from 'three';
import {route,drawAlps,station,ride} from '../src/alpine15.js';
test('Zahnradbahn und Sessellift fahren nach Laden zur zweiten Station',()=>{
 for(const k of ['rack180','chair180']){
 const a={x:0,z:0,y:3,k},b={x:70,z:0,y:3,k};
 const r=JSON.parse(JSON.stringify(route(a,b,()=>3)));
 assert.ok(!r.error);
 const w={root:new T.Group()},j={lifts:[r]};
 drawAlps(w,j,1);
 assert.equal(w.cars[0].length,2);
 const p={obj:new T.Group(),pos:new T.Vector3().copy(a),gondola15:station(j,a,1)};
 ride(p,p.gondola15.depart+r.duration);
 assert.ok(Math.abs(p.pos.x-70)<.01);
 }
});
