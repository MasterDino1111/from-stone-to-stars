import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {buildProcModels} from '../src/procmodels.js';
import {workshop} from '../src/workshop.js';
import {v10Models} from '../src/v10.js';
import {finishModels,shade} from '../src/craft.js';
import {enhanceModels} from '../src/visuals.js';

test('all model templates retain valid attributes and moving pivots',async()=>{
 const tpl={},loader=new GLTFLoader();
 for(const file of readdirSync('public/models').filter(f=>f.endsWith('.glb'))){
  const a=readFileSync('public/models/'+file);
  tpl[file.slice(0,-4)]=(await loader.parseAsync(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength),'')).scene;
 }
 buildProcModels(tpl);workshop(tpl);v10Models(tpl);
 finishModels(tpl);enhanceModels(tpl);
 const done=new WeakSet();
 for(const [id,g] of Object.entries(tpl)){
  shade(g,done);let count=0;
  g.traverse(o=>{
   if(!o.isMesh)return;
   count++;
   const a=o.geometry.attributes;
   for(const attr of Object.values(a)){
    assert.equal(attr.count,a.position.count,id);
    assert.ok(attr.array.every(Number.isFinite),id);
   }
   if(o.material.vertexColors)assert.ok(a.color,id);
   if(o.material.map)assert.ok(a.uv,id);
  });
  assert.ok(count,id);
 }
 for(const [id,part] of [['astronaut_rig','astro_arm_l'],['tiefbohrer','tiefbohrer_bohrer'],['raumschiff','schiff_flamme'],['goldsieb','goldsieb_wiege'],['verkauf','verkauf_muenze']])assert.ok(tpl[id].getObjectByName(part));
});
