import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {visibility} from '../src/visibility151.js';
import {distantModels} from '../src/performance.js';
test('Sekündlich wechselnde Nebelsignale verändern die Reichweite nicht',()=>{
 const sight=visibility();
 for(let i=0;i<1200;i++)assert.equal(sight(.05,200,0,!!(Math.floor(i/20)%2)),200000);
});
test('Nebelfront zieht allmählich auf und lichtet sich ohne Sprünge',()=>{
 const sight=visibility();
 let d=sight(.05,200,0,false);
 for(const fog of [true,false]){
  for(let i=0;i<1600;i++){
   const next=sight(.05,200,0,fog);
   assert.ok(fog?next<=d:next>=d);
   assert.ok(Math.abs(next/d-1)<.011);d=next;
  }
  assert.equal(d,fog?230:200000);
 }
 assert.equal(sight(.05,10,0,false),10000);
});
test('Fernwald respektiert Wachstum, Fällung, Wechsel in Höhle und Sichtgrenze',()=>{
 const scene=new T.Scene(),obj=new T.Group();
 obj.add(new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial()));
 obj.scale.setScalar(.42);scene.add(obj);
 const n={model:'kiefer',obj,type:'baum',amount:6};
 const cull=distantModels(scene,[n]);
 function visible(d,hidden=false){
  cull(new T.Vector3(d,0,0),hidden,100,true);
  return scene.children.filter(m=>m.isInstancedMesh&&m.visible);
 }
 assert.equal(visible(100).length,1);
 const matrix=new T.Matrix4();
 visible(160)[0].getMatrixAt(0,matrix);
 assert.ok(Math.abs(matrix.elements[0]-.42)<.001);
 assert.equal(visible(170,true).length,0);
 assert.equal(visible(301).length,0);
 n.amount=0;assert.equal(visible(130).length,0);
});
