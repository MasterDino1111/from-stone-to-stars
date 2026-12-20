import * as T from 'three';
import {height} from './terrain.js';

// One pair every half metre. Old tracks are overwritten, even on long trips.
export function tracks90(scene){
 let mesh,index=0,previous=null;
 const mark=new T.Object3D();
 return (player,snow,away)=>{
   if(away||snow<.08){
     if(mesh){mesh.visible=false;mesh.count=0;index=0;}
     previous=null;return;
   }
   if(player.vehicle!=='rover'){previous=null;return;}
   const {x,y,z}=player.pos;
   if(previous&&Math.hypot(previous.x-x,previous.z-z)<.46)return;
   previous={x,z};
   if(Math.abs(y-height(x,z))>.37)return;
   if(!mesh){
     mesh=new T.InstancedMesh(new T.PlaneGeometry(.54,.15).rotateX(-Math.PI/2),
       new T.MeshBasicMaterial({color:0x526676,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),200);
     mesh.count=0;mesh.frustumCulled=false;scene.add(mesh);
   }
   mesh.visible=true;
   const a=player.face;
   for(const side of [-.64,.64]){
     const X=x+Math.sin(a)*side,Z=z+Math.cos(a)*side;
     mark.position.set(X,height(X,Z)+.022,Z);
     mark.rotation.set(0,a,0);mark.updateMatrix();
     mesh.setMatrixAt(index,mark.matrix);
     index=(index+1)%200;mesh.count=Math.min(200,mesh.count+1);
   }
   mesh.instanceMatrix.needsUpdate=true;
 };
}
