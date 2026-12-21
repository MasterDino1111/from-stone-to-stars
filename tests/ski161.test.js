import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {readFile} from 'node:fs/promises';
import {joint,bindSuit} from '../src/motion.js';
import {peerTravel,travelPose,travelRig} from '../src/travel13.js';

test('boots and gloves stay attached to skis and grips on both clients',async()=>{
 const bytes=await readFile(new URL('../public/models/astronaut_rig.glb',import.meta.url));
 const {scene:obj}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const scene=new T.Scene(),rig=travelRig();
 scene.add(obj,rig.group);
 const p={pos:new T.Vector3(-41,3753,67),obj,face:1.83};
 for(const [key,id] of Object.entries({body:'body',legL:'leg_l',legR:'leg_r',armL:'arm_l',armR:'arm_r'}))p[key]=obj.getObjectByName('astro_'+id);
 bindSuit(p);
 const limbs=[p.legL,p.legR,p.armL,p.armR];
 p.joints=limbs.map((part,i)=>i<2?joint(part,-.43,-1):joint(part,-.29,1));
 const v=new T.Vector3();
 for(const packet of [[1,5,0,0,0,0,1,.3,0,1],[1,22,1,1,0,0,2,-.45,.31,0],[1,19,-1,0,1,0,3,.1,-.2,0],[1,18,0,0,0,1,4,-.2,.1,0]]){
  for(const remote of [false,true]){
   if(remote)peerTravel(scene,p,packet,.05);
   else{
    const [,speed,turn,stop,air,land,phase,tilt,roll,push]=packet;
    travelPose(rig,p,1,{speed,turn,stop,air,land,phase,tilt,roll,push});
   }
   scene.updateMatrixWorld(true);
   const kit=remote?p.travel:rig;
   limbs.forEach((limb,i)=>{
    const gear=i<2?kit.runners[i]:kit.poles[i-2];
    const bounds=new T.Box3(),inverse=gear.matrixWorld.clone().invert();
    limb.traverse(o=>{
     if(!o.isMesh)return;
     for(let j=0;j<o.geometry.attributes.position.count;j++){
      v.fromBufferAttribute(o.geometry.attributes.position,j);
      if(v.y>(i<2?-.77:-.49))continue;
      bounds.expandByPoint(o.getVertexPosition(j,v).applyMatrix4(o.matrixWorld).applyMatrix4(inverse));
     }
    });
    assert.ok(!bounds.isEmpty());
    if(i<2)assert.ok(Math.abs(bounds.min.y-.086)<.004);
    assert.ok(bounds.distanceToPoint(v.set(0,i<2?.10:0,0))<.005);
   });
   obj.scale.set(1.12,.92,1.12);
   p.armL.scale.y=p.armR.scale.y=1.15;
  }
 }
});
