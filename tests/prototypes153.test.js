import test from 'node:test';
import assert from 'node:assert/strict';
import {weapons,forge,available} from '../src/forge13.js';
import {ITEMS,BUILDINGS,RESEARCH} from '../src/data.js';
import {fly} from '../src/fleet.js';
import {carModel} from '../src/journey.js';
for(const [i,v] of weapons.entries())if(v.pulse)test(v.name+' requires all four stages and pays once',()=>{
 const s={researched:['jagd','strom'],journey:{},inv:{}},w={buildings:[]};
 for(const [j,[,station,cost]] of v.steps.entries()){
  assert.ok(BUILDINGS[station]);
  assert.ok(!available(s,i));
  assert.ok(forge(s,w,i,j));
  w.buildings=[{type:station}];
  assert.equal(forge(s,w,i,j),'Material fehlt');
  for(const [k,n] of Object.entries(cost)){assert.ok(ITEMS[k]);s.inv[k]=n}
  assert.ok(forge(s,w,i,j-1));
  assert.equal(forge(s,w,i,j),'');
  assert.ok(Object.values(s.inv).every(n=>n===0));
 }
 assert.ok(available(JSON.parse(JSON.stringify(s)),i));
 assert.ok(forge(s,w,i,4));
 assert.deepEqual(s.journey.forge13,[i]);
 if(v.vehicle){
  assert.ok(RESEARCH.find(r=>r.id==='strom').unlocks.includes(v.vehicle));
  assert.equal(fly(v.vehicle),v.vehicle==='jet');
  assert.ok(carModel(v.vehicle).children[0].geometry.attributes.position.count>150);
 }
});
