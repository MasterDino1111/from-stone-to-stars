import test from 'node:test';
import assert from 'node:assert/strict';
import {deep,geology,extract,commerce16,tick16} from '../src/deposits16.js';
import {carve16,slope16} from '../src/carve16.js';
import {earth,snowline} from '../src/geo13.js';
import {soilType,alterSoil} from '../src/soil16.js';
import {meadow16} from '../src/animals.js';

test('Fuji snow and stacked fill survive excavation',t=>{
 const {origin,fill16}=earth; t.after(()=>Object.assign(earth,{origin,fill16}));
 earth.origin=[35.3606,138.7274];
 assert.ok(snowline(...earth.origin)<3000);
 assert.equal(soilType(3753,0),'schnee');
 const s={journey:{}};
 alterSoil(s,2,4,1,'sand');alterSoil(s,2,4,1,'schnee');alterSoil(s,2,4,-1);
 assert.deepEqual(earth.fill16['2,4'],['sand']);
});
test('carving gains speed downhill, steers gradually and brakes',()=>{
 const m={edge:0,speed:0,heading:0};
 const {grade}=slope16((x,z)=>z*.4,{x:0,z:0},0);
 for(let i=0;i<120;i++)carve16(m,1/60,0,0,true,grade,0);
 assert.ok(m.speed>5);
 carve16(m,1/60,1,0,true,grade,0);
 assert.ok(m.edge>0&&m.edge<1&&m.heading>0);
 for(let i=0;i<90;i++)carve16(m,1/60,0,1,true,grade,0);
 assert.equal(m.speed,0);
});
test('butterflies disperse even with just one flower',()=>{
 const used=[];
 for(let i=0;i<28;i++){
  const home=meadow16(i,[{x:1,z:1}],used,()=>true);
  assert.ok(home&&used.every(b=>Math.hypot(home.x-b.home.x,home.z-b.home.z)>=3.6));
  used.push({home});
 }
});
test('depleted vein stays exhausted after loading',()=>{
 const s={journey:{},inv:{}},n=geology(s,0,0,20).left;
 for(let i=0;i<n;i++)assert.ok(extract(s,0,0,20));
 assert.equal(extract(JSON.parse(JSON.stringify(s)),0,0,20,true),null);
});
test('a shipment pays once',()=>{
 const s={journey:{},inv:{lithium:3,diesel16:1},money:0};
 deep(s).addons.kipper16=1;
 commerce16(s,'ship',{k:'lithium',n:2,r:0},'host',()=>true);
 assert.equal(s.inv.lithium,1);
 const paid=tick16(s,{buildings:[]},23,0);
 assert.ok(paid>0);
 tick16(s,{buildings:[]},23,0);assert.equal(s.money,paid);
});
