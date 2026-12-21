import test from 'node:test';
import assert from 'node:assert/strict';
import {summit,barren193,bowl,feed193,roof193,hot193} from '../src/caldera193.js';
import {earth} from '../src/geo13.js';
import {height} from '../src/terrain.js';
import {magmaStep} from '../src/magma50.js';

test('Volcanic summit blends into terrain, with a dry gallery around molten rock',t=>{
 const old={...earth};t.after(()=>Object.assign(earth,old));
 earth.base=new Float32Array(720*360).fill(3000);
 for(const site of [[37.747,14.999],[35.3606,138.7274]]){
  earth.origin=site;earth.revision++;
  const v=summit(),{x,z,y}=v;
  assert.ok(barren193(x-4,z+3));assert.ok(!barren193(x+65,z));
  assert.equal(bowl(v,x+62,z,2888),2888);
  assert.ok(height(x-32,z)>height(x,z)+14);
  assert.ok(roof193(x+9,z)-height(x+9,z)>5);
  assert.equal(roof193(x-9,z),undefined);
  const idx=(a,b)=>a-x+32+(b-z+32)*65,bed=k=>height(x+k%65-32,z+Math.floor(k/65)-32);
  const L=new Map(),H=new Map(),center=idx(x,z);
  feed193(v,L,H,idx,bed,new Set());
  assert.ok(L.get(center)>1&&L.size<170);
  for(let i=0;i<40;i++)magmaStep(L,H,new Set(),new Map(),65,bed,()=>false,.7,()=>{},k=>hot193(v,x+k%65-32,z+Math.floor(k/65)-32));
  assert.equal(H.get(center),1);assert.ok(!L.has(idx(x+9,z)));
  const cooled=new Map();feed193(v,cooled,H,idx,bed,new Set([center]));assert.ok(!cooled.has(center));
 }
 earth.origin=[47,7];assert.equal(summit(),null);
});
