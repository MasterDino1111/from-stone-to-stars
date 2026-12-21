import test from 'node:test';
import assert from 'node:assert/strict';
import {track162,status162,airportAction,hub,pump162} from '../src/port162.js';
import {vehicles,facilities} from '../src/airfield162.js';
import {initialPlan,inspectPlan,customCar,supported} from '../src/garage.js';
import {starter,encodeFree} from '../src/free37.js';
const setup=()=>{
 const s={journey:{},money:0,inv:{treibstoff:1}},buildings=[];
 const w={buildings,byId:id=>buildings.find(b=>b.id===id)};
 const add=(type,x,z,rot=0)=>{const b={id:buildings.length+1,type,x,z,y:10,rot,def:facilities[type]?.[4]||{size:1}};buildings.push(b);return b};
 return {s,w,add};
};
test('new vehicles accept grid and free plans',()=>{
 for(const k of Object.keys(vehicles)){
  assert.ok(supported.includes(k));
  for(const code of [initialPlan(k),encodeFree(starter(k))]){
   assert.equal(inspectPlan(code,k)?.error,'',k);assert.ok(customCar(code,k).children.length);
  }
 }
});
test('runways need continuous aligned segments and payment needs takeoff then landing',()=>{
 const {s,w,add}=setup();
 const a=add('terminal162',0,0),b=add('terminal162',60,0);
 for(const x of [0,60])for(let i=0;i<3;i++)add('piste162',x,5+i*3);
 assert.ok(status162(w,a).ready);
 w.buildings[3].rot=1;assert.ok(!status162(w,a).ready);w.buildings[3].rot=0;
 const p={x:1,z:1,y:10,alt:0,vehicle:'cargo162',garage:999};
 airportAction(s,w,p,{op:'start',id:a.id,to:b.id});
 p.x=61;track162(s,w,p);
 const pay=()=>airportAction(s,w,p,{op:'arrive',id:b.id});
 pay();assert.equal(s.money,0);
 p.x=1;p.alt=9;track162(s,w,p);p.x=61;track162(s,w,p);pay();assert.equal(s.money,0);
 p.alt=0;track162(s,w,p);pay();const money=s.money;pay();
 assert.ok(money>0);assert.equal(money,s.money);assert.equal(hub(s).flights,1);
});
test('borrow, save a page, reload away from shelf and return at another shelf',()=>{
 const {s,w,add}=setup(),a=add('regal',1,1),b=add('og_regal',32,0);
 b.def.base='regal';
 const p={x:1,z:1,y:10};
 airportAction(s,w,p,{op:'take',id:a.id,index:0});
 p.x=32;airportAction(s,w,p,{op:'page',index:0,page:3});
 const copy=JSON.parse(JSON.stringify(s));assert.equal(hub(copy).pages[0],3);
 airportAction(copy,w,p,{op:'return',id:a.id,index:0});assert.equal(hub(copy).pages[0],3);
 airportAction(copy,w,p,{op:'return',id:b.id,index:0});assert.deepEqual(hub(copy).pages,{});
});
test('refuelling cannot overspend and coverage is local',()=>{
 const {s,w,add}=setup(),a=add('tank162',0,0);
 for(let j=0;j<2;j++)airportAction(s,w,{x:1,z:1,y:10},{op:'fill',id:a.id});
 assert.equal(hub(s).fuel[a.id],1);assert.equal(s.inv.treibstoff,0);
 assert.equal(pump162(s,w,add('bus162',3,5)),a);
 assert.equal(pump162(s,w,add('bus162',33,5)),undefined);
});

import {jungleTree,tropical} from '../src/jungle162.js';
import {regionalModels} from '../src/trees151.js';
import {earth} from '../src/geo13.js';
import * as T from 'three';
test('Amazon trees share meshes and retain silhouettes across detail levels',t=>{
 const old=earth.origin;t.after(()=>{earth.origin=old});
 earth.origin=[-3,-61.2];
 const nodes=Array.from({length:80},(_,x)=>({type:'baum',x,z:2,obj:new T.Group()}));
 regionalModels(nodes);
 assert.deepEqual(new Set(nodes.map(n=>n.model)),new Set(tropical));
 for(const n of nodes){
  const geo=n.obj.children[0].geometry,low=geo.userData.lod;
  assert.equal(geo,jungleTree(tropical.indexOf(n.model)).geometry);
  geo.computeBoundingBox();low.computeBoundingBox();
  assert.ok(low.attributes.position.count<geo.attributes.position.count);
  assert.ok(Math.abs(geo.boundingBox.max.y-low.boundingBox.max.y)<.35);
 }
});
