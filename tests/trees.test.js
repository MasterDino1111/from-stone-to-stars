import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {World} from '../src/sim.js';
import {distantModels,Changes} from '../src/performance.js';

function grove(){
 const scene=new T.Scene(),model=new T.Group();
 const crown=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
 crown.position.set(.25,3,.5);
 crown.geometry.userData.lod=new T.BoxGeometry();
 model.add(crown);
 const w=new World(scene,{clone:()=>model.clone()});
 const n=w.addNode('baum',5,2,1.3,.7,1);
 const cull=distantModels(scene,w.nodes);
 return {scene,w,n,cull};
}
test('Regrowing crown retains its height, rotation and scale across both distance thresholds',()=>{
 const {scene,w,n,cull}=grove();
 const meshes=scene.children.filter(o=>o.isInstancedMesh);
 assert.equal(meshes.length,2);
 w.harvest(n);w.step(50,50);
 assert.equal(n.obj.scale.x,.35*n.baseScale);
 for(const dt of [0,3600,10800]){
   w.step(dt,50+dt);
   const expected=new T.Matrix4().multiplyMatrices(n.obj.matrix,n.obj.children[0].matrix);
   for(const d of [16,18,43,41,16,55]){
     cull(n.obj.position.clone().add(new T.Vector3(d,0,0)),false,80);
     assert.equal(n.obj.visible,d<=17);
     assert.equal(meshes.filter(m=>m.visible).length,d<=17?0:1);
     if(d<=17)continue;
     const m=meshes[+(d>42)],actual=new T.Matrix4();
     assert(m.visible);m.getMatrixAt(0,actual);
     expected.elements.forEach((v,i)=>assert(Math.abs(v-actual.elements[i])<1e-5));
   }
 }
 assert.equal(n.obj.scale.x,n.baseScale);
});
test('Save, load and co-op packets preserve age immediately after regrowth',()=>{
 const {w,n}=grove(),changes=new Changes();
 w.harvest(n);changes.packet(w);w.step(50,50);
 assert.deepEqual(changes.packet(w).ages,[[0,0]]);
 w.step(3600,3650);
 const copy=grove();copy.w.load(w.serialize());
 assert.equal(copy.n.obj.scale.x,n.obj.scale.x);
 assert.deepEqual(changes.packet(copy.w,true).ages,[[0,3600]]);
 w.harvest(n);assert.deepEqual(w.serialize().nodes[0],[0,50]);
});
test('Wood tracks size, with earlier cuts deducted across saves and maturity',()=>{
 const {w,n}=grove();n.amount=n.max=6;
 w.setTreeAge(n,0);assert.equal(n.amount,1);
 w.step(3600,0);assert.equal(n.amount,2);
 assert.equal(w.harvest(n),'holz');assert.equal(n.amount,1);
 const b=grove();b.n.max=6;b.w.load(w.serialize());
 assert.equal(b.n.amount,1);
 b.w.step(10800,0);assert.equal(b.n.amount,5);
 for(let i=0;i<5;i++)b.w.harvest(b.n);
 assert.equal(b.w.harvest(b.n),null);
 b.w.step(50,0);assert.equal(b.n.amount,1);
});
test('A logging post uses the same finite sapling as a player',()=>{
 const {w,n}=grove();n.max=n.amount=6;w.setTreeAge(n,0);
 const post=w.place('holzfaeller',2,2);
 w.step(6,6);assert.equal(n.amount,0);assert.deepEqual(post.out,['holz']);
 w.step(6,12);assert.deepEqual(post.out,['holz']);
});
