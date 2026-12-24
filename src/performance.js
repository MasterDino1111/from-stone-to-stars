import {tropical,jungleTree} from './jungle162.js';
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

// Rocks and ores: bake every material colour into the vertices, so one node is one mesh instead of five.
export function mergeParts(root){
 if(!root)return 0;root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),groups=new Map(),c=new THREE.Color();
 root.traverse(o=>{
  const m=o.material;if(!o.isMesh||o.isSkinnedMesh||Array.isArray(m)||!m.isMeshStandardMaterial||m.transparent||m.emissive.getHex())return;
  const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)),n=g.attributes.position.count,old=m.vertexColors&&g.attributes.color;
  const col=new Float32Array(n*3);for(let i=0;i<n;i++){c.setRGB(1,1,1);if(old)c.setRGB(old.getX(i),old.getY(i),old.getZ(i));c.multiply(m.color);col.set([c.r,c.g,c.b],i*3)}
  for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  g.setAttribute('color',new THREE.BufferAttribute(col,3));if(!g.attributes.normal)g.computeVertexNormals();if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));
  const k=(m.metalness>.35)+'';if(!groups.has(k))groups.set(k,{m,list:[],src:[]});const e=groups.get(k);if(!e.m.map&&m.map)e.m=m;e.list.push(g);e.src.push(o);
 });
 let saved=0;
 for(const e of groups.values()){if(e.list.length<2)continue;const geo=mergeGeometries(e.list,false);if(!geo)continue;
  const m=e.m.clone();m.color.set('#fff');m.vertexColors=true;for(const o of e.src)o.removeFromParent();
  const mesh=new THREE.Mesh(geo,m);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);saved+=e.src.length-1}
 return saved;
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
 if(typeof window!=='undefined')(window.__baked ||= []).push([saved, groups.size]);
 return saved;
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
 let skyline;
 return (camera,hidden,range,extended=false)=>{
   if(extended)(skyline??=canopies(scene,nodes))(camera,hidden,range);
   for(const n of nodes){
     const d=n.obj.position.distanceToSquared(camera);
     n.far=!hidden&&!n.map14&&!n.covered70&&d>17**2&&d<range**2&&n.amount>0&&!n.removed; n.lod=d>(LOD+(extended&&n.lod?-3:0))**2;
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

// Vertex-coloured silhouettes. A whole belt of forest costs two draw calls.
function canopies(scene,nodes){
 const groups=[];
 for(const model of ['kiefer','laubbaum','akazie',...tropical]){
  const trees=nodes.filter(n=>n.model===model);
  if(!trees.length)continue;
  if(tropical.includes(model)){
   const ref=jungleTree(tropical.indexOf(model));
   const mesh=new THREE.InstancedMesh(ref.geometry.userData.lod,ref.material,trees.length);
   mesh.visible=false;mesh.frustumCulled=false;scene.add(mesh);groups.push({trees,mesh});continue;
  }
  const pine=model==='kiefer';
  const parts=[];
  function piece(geometry,x,y,z,tint){
   const g=geometry.index?geometry.toNonIndexed():geometry;
   g.translate(x,y,z);
   const c=new THREE.Color(tint),a=new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3),3);
   for(let k=0;k<a.count;k++)a.setXYZ(k,c.r,c.g,c.b);
   g.setAttribute('color',a);parts.push(g);
  }
  piece(new THREE.CylinderGeometry(.09,.17,2,4),0,1,0,0x573728);
  if(model==='akazie'){
   piece(new THREE.IcosahedronGeometry(1).scale(2.25,.64,1.95),0,3,0,0x708039);
   piece(new THREE.CylinderGeometry(.08,.13,1.5,4),0,2,0,0x573728);
  }else if(pine){
   piece(new THREE.ConeGeometry(1.12,2.7,7),0,2.15,0,0x234930);
   piece(new THREE.ConeGeometry(.84,2.4,7),0,3.13,0,0x376439);
  }else{
   piece(new THREE.IcosahedronGeometry(1.23),-.36,2.35,0,0x406328);
   piece(new THREE.IcosahedronGeometry(1.04),.58,2.56,.13,0x54772d);
   piece(new THREE.IcosahedronGeometry(1.07),0,3.13,-.22,0x6a883c);
  }
  const mesh=new THREE.InstancedMesh(mergeGeometries(parts),new THREE.MeshLambertMaterial({flatShading:true,vertexColors:true}),trees.length);
  mesh.visible=false;mesh.frustumCulled=false;scene.add(mesh);
  groups.push({trees,mesh});
 }
 const matrix=new THREE.Matrix4();
 return (p,hidden,r)=>{
  for(const {trees,mesh} of groups){
   let i=0;
   if(!hidden)for(const n of trees){
    if(n.map14||n.covered70||n.removed||n.amount<=0)continue;
    const d=p.distanceTo(n.obj.position);
    if(d<r||d>=3*r)continue;
    n.obj.updateMatrix();matrix.copy(n.obj.matrix);
    if(n.obj.parent)matrix.premultiply(n.obj.parent.matrixWorld);
    // Sink progressively into the ground at the outer edge.
    matrix.elements[13]-=(n.tropical?11:5)*n.obj.scale.y*THREE.MathUtils.smoothstep(d,2.45*r,3*r);
    mesh.setMatrixAt(i++,matrix);
   }
   mesh.count=i;mesh.visible=i>0;if(i)mesh.instanceMatrix.needsUpdate=true;
  }
 };
}
