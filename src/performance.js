import * as THREE from 'three';

import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshoptSimplifier } from 'meshoptimizer';

// Low-poly copies of heavy model meshes, used for far-away trees and rocks (share the vertex data, only a smaller index).
export async function makeLods(models, ratio = .14) {
 await MeshoptSimplifier.ready;
 for (const root of models) root?.traverse(o => {
   if (!o.isMesh || o.geometry.userData.lod) return; const g = o.geometry, pos = g.attributes.position; if (!pos || pos.count < 600) return;
   const n = pos.count, src = g.index ? g.index.array : null, weld = new Map(), rep = [], remap = new Uint32Array(n), wp = [];
   for (let i = 0; i < n; i++) { const k = Math.round(pos.getX(i) * 500) + ',' + Math.round(pos.getY(i) * 500) + ',' + Math.round(pos.getZ(i) * 500); let w = weld.get(k);
     if (w === undefined) { w = rep.length; weld.set(k, w); rep.push(i); wp.push(pos.getX(i), pos.getY(i), pos.getZ(i)); } remap[i] = w; }
   const tri = src ? src.length : n, idx = new Uint32Array(tri); for (let i = 0; i < tri; i++) idx[i] = remap[src ? src[i] : i];
   const target = Math.max(36, Math.floor(tri * ratio / 3) * 3);
   const [w2] = MeshoptSimplifier.simplify(idx, new Float32Array(wp), 3, target, .05, []);
   const out = new Uint32Array(w2.length); for (let i = 0; i < w2.length; i++) out[i] = rep[w2[i]];
   if (!out.length || out.length >= tri * .8) return;
   const lod = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(g.attributes)) lod.setAttribute(k, v); lod.setIndex(new THREE.BufferAttribute(out, 1));
   lod.boundingSphere = g.boundingSphere; lod.boundingBox = g.boundingBox; g.userData.lod = lod;
 });
}

// Static decoration built from many small meshes becomes one mesh per material (far fewer draw calls).
export function bakeStatic(root, skip = []) {
 if (!root) return 0; const no = new Set(); for (const s of skip) s?.traverse(o => no.add(o)); root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), groups = new Map();
 root.traverse(o => {
   if (!o.isMesh || no.has(o) || o.isInstancedMesh || o.isSkinnedMesh || o.name || !o.visible) return; const m = o.material;
   if (Array.isArray(m) || !m.isMeshStandardMaterial || m.transparent || o.parent?.name || o.morphTargetInfluences) return;
   let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
   for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
   if (!g.attributes.normal) g.computeVertexNormals();
   const mk = [m.type, m.color?.getHex(), m.emissive?.getHex(), m.emissiveIntensity, m.roughness, m.metalness, m.flatShading, m.side, m.map?.uuid, m.vertexColors, m.opacity].join(':');
   const sig = mk + '|' + Object.keys(g.attributes).sort().join(',') + '|' + o.castShadow;
   g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
   if (!groups.has(sig)) groups.set(sig, { m, cast: o.castShadow, list: [], src: [] }); const e = groups.get(sig); e.list.push(g); e.src.push(o);
 });
 let saved = 0;
 for (const e of groups.values()) { if (e.list.length < 2) { e.list.forEach(g => g.dispose()); continue; }
   const merged = mergeGeometries(e.list, false); e.list.forEach(g => g.dispose()); if (!merged) continue;
   for (const o of e.src) o.removeFromParent();
   const mesh = new THREE.Mesh(merged, e.m); mesh.castShadow = e.cast; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; root.add(mesh); saved += e.src.length - 1; }
 (window.__baked ||= []).push([saved, groups.size]); return saved;
}

// Nearby models keep individual meshes for chopping, fading and picking.
// Distant copies sharing the same geometry and material use one draw call; very far ones use the low-poly copy.
export function distantModels(scene,nodes){
 const buckets=new Map(), LOD=42, treeMatrix=new THREE.Matrix4();
 for(const n of nodes){
   n.obj.updateMatrixWorld(true);
   // Keep child offsets relative to the trunk, so the canopy grows with it.
   const inverse=n.type==='baum'?n.obj.matrixWorld.clone().invert():null;
   n.obj.traverse(o=>{
     if(!o.isMesh)return;
     const key=o.geometry.uuid+o.material.uuid;
     if(!buckets.has(key))buckets.set(key,{source:o,instances:[]});
     const transform=o.matrixWorld.clone();
     const local=inverse?transform.clone().premultiply(inverse):null;
     buckets.get(key).instances.push({n,transform,local,scale:n.obj.scale.x,y:n.obj.position.y});
   });
 }
 const inst=(geo,mat,n)=>{const mesh=new THREE.InstancedMesh(geo,mat,n);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.visible=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(mesh);return mesh;};
 for(const b of buckets.values()){
   b.mesh=inst(b.source.geometry,b.source.material,b.instances.length);
   const lod=b.source.geometry.userData.lod; if(lod)b.far=inst(lod,b.source.material,b.instances.length);
 }
 return (camera,hidden,range)=>{
   for(const n of nodes){
     const d=n.obj.position.distanceToSquared(camera);
     n.far=!hidden&&!n.map14&&!n.covered70&&d>17**2&&d<range**2&&n.amount>0&&!n.removed; n.lod=d>LOD**2;
     if(n.amount>0)n.obj.visible=!hidden&&!n.map14&&!n.covered70&&d<=17**2;
     n.obj.matrixWorldAutoUpdate=n.obj.visible;
   }
   for(const b of buckets.values()){
     let c=0,f=0;
     for(const part of b.instances){
       const {n,transform,local}=part;
       if(!n.far)continue;
       // Hidden originals have world matrix updates disabled. Refresh only changed trees.
       if(local&&(part.scale!==n.obj.scale.x||part.y!==n.obj.position.y)){
         n.obj.updateMatrix();
         treeMatrix.copy(n.obj.matrix);
         if(n.obj.parent)treeMatrix.premultiply(n.obj.parent.matrixWorld);
         transform.multiplyMatrices(treeMatrix,local);
         part.scale=n.obj.scale.x;part.y=n.obj.position.y;
       }
       if(b.far&&n.lod)b.far.setMatrixAt(f++,transform);
       else b.mesh.setMatrixAt(c++,transform);
     }
     b.mesh.count=c;b.mesh.visible=c>0;if(c){b.mesh.instanceMatrix.clearUpdateRanges();b.mesh.instanceMatrix.addUpdateRange(0,c*16);b.mesh.instanceMatrix.needsUpdate=true;}
     if(b.far){b.far.count=f;b.far.visible=f>0;if(f){b.far.instanceMatrix.clearUpdateRanges();b.far.instanceMatrix.addUpdateRange(0,f*16);b.far.instanceMatrix.needsUpdate=true;}}
   }
 };
}
export class Quality {
 constructor(){this.elapsed=this.frames=this.fast=0;}
 sample(dt,current,max){
   if(dt>.3||dt<=0)return current;
   this.frames++;this.elapsed+=dt;
   if(this.elapsed<2)return current;
   const fps=this.frames/this.elapsed;
   this.frames=this.elapsed=0;
   this.fast=fps>56?this.fast+1:0;
   if(fps<38)return Math.max(Math.min(.6,max),current-.15);
   if(this.fast>=3){this.fast=0;return Math.min(max,Math.round((current+.1)*100)/100);}
   return current;
 }
}
export class Changes{
 constructor(){this.nodes=[];this.buildings=new Map();this.count=0;}
 packet(world,force=false){
   const full=force||this.count++%8===0;
   const b=[],n=[],removed=[],current=new Set();
   for(const obj of world.buildings){
     const {id,type:t,x,z,rot:r,buf,out,store,timer}=obj;
     const row={id,t,x,z,r,labStop:obj.labStop||undefined,kitT:obj.kitT,recipe:obj.recipe,dir:obj.item?.dir,up:obj.up,level:obj.level,windowOpen:t==="schiebefenster"?obj.open:undefined,spray:obj.spray,charge:obj.charge===undefined?undefined:Math.round(obj.charge),rule:obj.rule,flight:obj.flight,ride:obj.ride,problem:obj.problem,jobsLeft:obj.jobs?.length,trip:obj.trip?{...obj.trip,progress:+obj.trip.progress.toFixed(2)}:undefined,side:!!obj.side,buf,out,store,timer:+timer.toFixed(2),item:obj.item?.type||null,prog:obj.item?.prog||0};
     current.add(id);
     const key=JSON.stringify(row);
     if(full||this.buildings.get(id)!==key)b.push(row);
     this.buildings.set(id,key);
   }
   for(const id of this.buildings.keys())if(!current.has(id)){removed.push(id);this.buildings.delete(id);}
   const ages=[];
   world.nodes.forEach((node,i)=>{
     const {amount}=node;
     if(amount>0&&(full||this.nodes[i]!==amount)&&world.saplings70?.has(node))ages.push([i,node.age70]);
     if(full)n.push(amount);else if(this.nodes[i]!==amount)n.push([i,amount]);
     this.nodes[i]=amount;
   });
   return {b,n,removed,delta:!full,ages};
 }
}

// Shared factory geometry is rendered once per material and model. Keep original
// objects in the scene graph for editing, targeting and animated attachments.
export class FactoryBatches {
 constructor(scene){
   this.scene=scene;this.batches=[];this.version=-1;
   this.matrix=new THREE.Matrix4();this.hidden=[];
 }
 rebuild(world){
   for(const {mesh} of this.batches){this.scene.remove(mesh);mesh.dispose();}
   this.batches=[];this.version=world.layoutVersion;
   const groups=new Map();
   for(const b of world.buildings){
     if(!b.def.automatic&&!b.def.industrial&&b.def.kind!=='belt'&&b.type!=='kiste')continue;
     for(const part of b.obj.children){
       if(!part.isMesh||part.isSkinnedMesh||part.children.length||part.material.transparent||Array.isArray(part.material))continue;
       const key=part.geometry.id+':'+part.material.id+':'+part.castShadow+':'+part.receiveShadow;
       if(!groups.has(key))groups.set(key,[]);
       groups.get(key).push({part,root:b.obj});
     }
   }
   for(const entries of groups.values()){
     if(entries.length<4)continue;
     const {part}=entries[0],mesh=new THREE.InstancedMesh(part.geometry,part.material,entries.length);
     mesh.castShadow=part.castShadow;mesh.receiveShadow=part.receiveShadow;
     mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.matrixAutoUpdate=false;
     this.scene.add(mesh);this.batches.push({mesh,entries});
   }
 }
 begin(world){
   if(world.layoutVersion!==this.version)this.rebuild(world);
   for(const {mesh,entries} of this.batches){
     let count=0,changed=false;
     for(const {part,root} of entries){
       if(!root.visible||!part.visible||part.material!==mesh.material||root.parent!==world.root)continue;
       root.updateMatrix();part.updateMatrix();
       this.matrix.multiplyMatrices(root.matrix,part.matrix);
       const src=this.matrix.elements,arr=mesh.instanceMatrix.array;
       for(let j=0;j<16;j++){
         if(arr[count*16+j]!==Math.fround(src[j])){mesh.setMatrixAt(count,this.matrix);changed=true;break;}
       }
       this.hidden.push(part);part.visible=false;count++;
     }
     if(changed||count!==mesh.count){
       mesh.count=count;
       if(count){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();}
     }
     mesh.visible=count>0;
   }
 }
 end(){for(const part of this.hidden)part.visible=true;this.hidden.length=0;}
}
