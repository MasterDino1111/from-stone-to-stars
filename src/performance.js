import * as THREE from 'three';

// Nearby models keep individual meshes for chopping, fading and picking.
// Distant copies sharing the same geometry and material use one draw call.
export function distantModels(scene,nodes){
 const buckets=new Map();
 for(const n of nodes){
   n.obj.updateMatrixWorld(true);
   n.obj.traverse(o=>{
     if(!o.isMesh)return;
     const key=o.geometry.uuid+o.material.uuid;
     if(!buckets.has(key))buckets.set(key,{source:o,instances:[]});
     buckets.get(key).instances.push({n,transform:o.matrixWorld.clone()});
   });
 }
 for(const b of buckets.values()){
   const mesh=b.mesh=new THREE.InstancedMesh(b.source.geometry,b.source.material,b.instances.length);
   mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
   scene.add(mesh);
 }
 return (camera,hidden,range)=>{
   for(const n of nodes){
     const d=n.obj.position.distanceToSquared(camera);
     n.far=!hidden&&d>17**2&&d<range**2&&n.amount>0&&!n.removed;
     if(n.amount>0)n.obj.visible=!hidden&&d<=17**2;
   }
   for(const {mesh,instances} of buckets.values()){
     let count=0;
     for(const {n,transform} of instances)if(n.far)mesh.setMatrixAt(count++,transform);
     mesh.count=count;mesh.visible=count>0;mesh.instanceMatrix.needsUpdate=true;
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
     const row={id,t,x,z,r,recipe:obj.recipe,charge:obj.charge===undefined?undefined:Math.round(obj.charge),rule:obj.rule,flight:obj.flight,ride:obj.ride,problem:obj.problem,jobsLeft:obj.jobs?.length,trip:obj.trip?{...obj.trip,progress:+obj.trip.progress.toFixed(2)}:undefined,side:!!obj.side,buf,out,store,timer:+timer.toFixed(2),item:obj.item?.type||null,prog:obj.item?.prog||0};
     current.add(id);
     const key=JSON.stringify(row);
     if(full||this.buildings.get(id)!==key)b.push(row);
     this.buildings.set(id,key);
   }
   for(const id of this.buildings.keys())if(!current.has(id)){removed.push(id);this.buildings.delete(id);}
   world.nodes.forEach(({amount},i)=>{
     if(full)n.push(amount);else if(this.nodes[i]!==amount)n.push([i,amount]);
     this.nodes[i]=amount;
   });
   return {b,n,removed,delta:!full};
 }
}
