import test from 'node:test';
import assert from 'node:assert/strict';
import {raw19,detailed19} from '../src/journey.js';
import {fleet} from '../src/fleet.js';
import {supported,initialPlan} from '../src/garage.js';
import {starter,encodeFree} from '../src/free37.js';
import {liftModel19} from '../src/alpine15.js';
import {travelRig} from '../src/travel13.js';
import {blank,decode,modify,meshes,install19} from '../src/parts19.js';

test('Every vehicle and each of its meshes can be edited independently',()=>{
 assert.deepEqual(supported.slice().sort(),[...Object.keys(fleet),'schiene','bootshaus'].sort());
 for(const k of supported){
  const g=raw19(k),all=meshes(g);
  const rows=all.map((_,i)=>{const r=blank(i);r[10]='#334499';r[1]=.12;r[6]=.65;return r});
  const car=detailed19(k,null,JSON.stringify(rows));
  assert.ok(car.userData.factor>0);
  meshes(car).forEach((o,i)=>{
   assert.equal(o.material.color.getHexString(),'334499',k);
   assert.equal(o.position.x,all[i].position.x+.12);
   assert.equal(o.scale.z,all[i].scale.z*.65);
   assert.notEqual(o.material,all[i].material);
  });
 }
});
test('Changes survive serialisation on legacy grid, free build and stock vehicles',()=>{
 for(const base of [null,initialPlan('rover'),encodeFree(starter('rover'))]){
  const s={journey:{},inv:{leichtbau:1}},copy=blank(0);
  copy[12]=1;copy[2]=.7;
  const code=JSON.stringify([copy]),g=raw19('rover',base);
  assert.ok(install19(s,'1',g,'',code));
  assert.equal(s.inv.leichtbau,0);
  assert.equal(install19(s,'1',g,'',''),false);
  const saved=JSON.parse(JSON.stringify(s));
  const result=detailed19('rover',base,saved.journey.details19[1]);
  assert.equal(meshes(result).length,meshes(g).length+1);
  assert.equal(install19(s,'1',g,code,JSON.stringify([copy,copy])),false);
  assert.ok(install19(s,'1',g,code,''));
  assert.ok(!s.journey.details19[1]);
 }
});
test('A hidden wheel keeps its hub editable. Invalid designs and empty models are rejected',()=>{
 const g=raw19('rover'),i=meshes(g).findIndex(o=>o.name==='axle180');
 const r=blank(i);r[12]=2;
 const out=modify(g,[r]);assert.equal(out[i].material.visible,false);assert.equal(out[i+1].material.visible,true);
 for(const c of ['{}','bad',JSON.stringify([r,r]),JSON.stringify([blank(99)]),JSON.stringify([blank(-1)])])assert.equal(decode(c,30),null);
 assert.equal(decode(JSON.stringify([r]),1),null);
});
test('All four travel kits and three mountain lines allow custom finishes',()=>{
 const r=blank(0);r[11]=3;
 const styles=Object.fromEntries([1,2,3,4].map(i=>['gear'+i,JSON.stringify([r])]));
 for(const k of travelRig(styles).kits.slice(1))assert.equal(meshes(k)[0].material.opacity,.44);
 for(const type of ['lift','chair180','rack180'])assert.equal(modify(liftModel19(type),[r])[0].material.opacity,.44);
});

import {trailer} from '../src/scenery36.js';
test('Anhänger behält die gewählte Lackierung bei wechselnder Ladung',()=>{
 const row=blank(1);row[10]='#ff1133';
 for(const n of [0,15]){
  const all=meshes(trailer({n},JSON.stringify([row])));
  assert.equal(all[1].material.color.getHexString(),'ff1133');
  assert.equal(all.length,8+n/5);
 }
});
