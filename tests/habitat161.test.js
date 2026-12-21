import test from 'node:test';
import assert from 'node:assert/strict';
import {suitable,woodland} from '../src/habitat161.js';
import {catalog} from '../src/species152.js';
import {ecology,createGroup,step} from '../src/ecology152.js';
const fuji={lat:35.36,lon:138.73,id:9,y:2448,wet:false};
const tiger=catalog.find(a=>a.name==='Amurtiger');
test('Fuji slopes and peak reject starter deer, saved tigers and new land animals',()=>{
 for(const y of [2448,3753]){
  const site={...fuji,y};
  assert.ok(!woodland(site));
  const sim=ecology(()=>site);
  sim.load({groups:[['0,0',{...createGroup(0,tiger,2,0,200),a:tiger.name}]]});
  assert.equal(sim.update({x:0,z:0},200).length,0);
 }
});
test('lowland Japan gets regional wildlife without tigers or pandas',()=>{
 const sim=ecology(()=>({...fuji,y:450}));
 const list=sim.update({x:0,z:0},200);
 assert.ok(list.length>0);
 assert.ok(list.every(g=>!['Tiger'].includes(g.a.shape)&&!g.a.name.includes('Panda')));
});
test('regional ranges retain suitable animals and exclude high or barren land',()=>{
 assert.ok(suitable(tiger,{lat:45,lon:134,id:20,y:380}));
 assert.ok(woodland({lat:47,lon:8,id:10,y:650}));
 assert.ok(!woodland({lat:47,lon:8,id:10,y:2600}));
 assert.ok(!woodland({lat:28,lon:14,id:7,y:300}));
});
test('a feeding deer walks, flees a player and steers around a blocked path',()=>{
 const g=createGroup(4,catalog.find(a=>a.name==='Reh'),0,0,200);
 g.angle=0;g.y=30;
 step([g],200,.125,()=>true,()=>{});
 assert.ok(g.speed>0);
 step([g],201,.125,(a,x,z)=>Math.abs(z)>.1,()=>{},[{x:-2,z:0,y:30}]);
 assert.equal(g.activity,'Flucht');assert.ok(Math.abs(g.z)>.1);
});
