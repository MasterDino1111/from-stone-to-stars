import test from 'node:test';
import assert from 'node:assert/strict';
import {Minimap,terrainPixels} from '../src/minimap.js';
import * as T from 'three';

test('Minimap follows movement and teleports without changing north',()=>{
 const g=new Proxy({},{get:(o,k)=>o[k]||(()=>{})});
 const m=new Minimap({width:190,getContext:()=>g});
 for(const [x,z] of [[0,0],[.2,-3.6],[98.4,17],[87563,-91712]]){
  m.draw(.08,{terrain:{children:[]},player:{x,z},face:1.5,world:{buildings:[]},villagers:[]});
  assert.deepEqual(m.toMap(x,z),[95,95]);
  assert.deepEqual(m.toWorld(95,95),[x,z]);
  assert.deepEqual(m.toMap(x,z-112),[95,0]);
 }
});
test('Terrain follows the actual mesh colours and changes to water after excavation',()=>{
 const geometry=new T.PlaneGeometry(2,2,2,2).rotateX(-Math.PI/2);
 geometry.translate(0,2,0);
 geometry.setAttribute('color',new T.Float32BufferAttribute(Array(9).fill([.1,.6,.08]).flat(),3));
 const img={width:2,data:new Uint8ClampedArray(16)};
 terrainPixels({geometry},img);
 assert.ok(img.data[1]>img.data[2]);
 geometry.attributes.position.setY(0,-5);
 terrainPixels({geometry},img);
 assert.ok(img.data[2]>img.data[1]);
 assert.ok(img.data[5]>img.data[6]);
});
