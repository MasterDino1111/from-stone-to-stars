import * as T from 'three';
import {height} from './terrain.js';
export function grab100(canvas,camera,player,physics,enabled){
 const ray=new T.Raycaster(),point=new T.Vector3(),mouse=new T.Vector2(),plane=new T.Plane();
 let held=null;
 function aim(e){
   mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);
   ray.setFromCamera(mouse,camera);
 }
 function move(e){
   if(!held||e.pointerId!==held.id)return;
   aim(e);if(!ray.ray.intersectPlane(plane,point))return;
   point.sub(player.pos).clampLength(0,4).add(player.pos);
   point.y=Math.max(point.y,height(point.x,point.z)+.36);
   held.it.grip.copy(point);
 }
 function release(){
   if(!held)return;
   const it=held.it;held=null;delete it.grip;it.age=-1.5;
   it.body.velocity.setZero();it.body.angularVelocity.setZero();it.body.wakeUp();
   player.grab100=false;
 }
 canvas.addEventListener('pointerdown',e=>{
   if(!e.altKey||e.button!==0||!enabled()||held)return;
   aim(e);
   let best=Infinity;
   for(const it of physics.items){
     if(it.magnet||it.mesh.position.distanceTo(player.pos)>4)continue;
     const [hit]=ray.intersectObject(it.mesh,true);
     if(hit&&hit.distance<best){held={it,id:e.pointerId};best=hit.distance;}
   }
   if(!held)return;
   e.stopImmediatePropagation();e.preventDefault();canvas.setPointerCapture(e.pointerId);
   const it=held.it;it.grip=it.mesh.position.clone();player.grab100=true;
   plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(point),it.grip);
 },true);
 canvas.addEventListener('pointermove',move,true);
 canvas.addEventListener('wheel',e=>{
   if(!held)return;
   e.preventDefault();e.stopImmediatePropagation();held.it.body.angularVelocity.y=Math.sign(e.deltaY)*5;
 },{capture:true,passive:false});
 for(const key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,e=>{if(e.pointerId===held?.id)release();});
 window.addEventListener('blur',release);
}
