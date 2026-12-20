import {ITEMS,DIRS} from './data.js';
import {H} from './modular.js';
export function faucet(w,b){
 const q=[b],seen=new Set(q);
 for(const current of q)for(const [x,z] of DIRS){
   const n=w.at(current.x+x,current.z+z);
   if(!n||seen.has(n)||n.broken||n.paused)continue;
   seen.add(n);
   if(n.type==='werk_wasserkanne'&&n.out[0]==='wasserkanne'){n.out.shift();return true;}
   if(n.type==='wasserleitung'||n.pipe)q.push(n);
 }
 return false;
}
export function utilities(w,b,dt,time){
 const part=k=>b.obj.getObjectByName(k);
 if(b.type==='hauslift'){
   if(w.hasElec(b)){
     const delta=(b.up?H:0)-(b.level||0);
     b.level=(b.level||0)+Math.sign(delta)*Math.min(dt*1.75,Math.abs(delta));
   }
   part('platform').position.y=.05+(b.level||0);
 }
 if(!b.obj.visible)return;
 if(b.type==='schiebefenster'){
   const m=part('glass');m.position.x+=((b.open?-.22:.23)-m.position.x)*Math.min(1,dt*9);
 }
 if(b.type==='garagentor'){
   const p=w.pilot,m=part('gate'),near=p&&Math.hypot(p.x-b.x-.5,p.z-b.z-.5)<3;
   m.position.y+=((near?2.17:0)-m.position.y)*Math.min(1,dt*10);
 }
 if(b.type==='becken'||b.type==='dusche'){
   const spray=part('spray');spray.visible=b.spray>0;
   if(spray.visible){b.spray-=dt;spray.position.x=.04*Math.sin(20*time);}
 }
 if(b.type==='ablage'){
   const k=Object.keys(b.store).find(k=>b.store[k]>0);
   if(k!==b.display){
     if(b.product)b.obj.remove(b.product);
     if(k){const m=w.models.clone(ITEMS[k].model);m.position.y=.89;b.obj.add(m);b.product=m;}
     b.display=k;
   }
 }
}
export function protectedTile(w,x,z,size=1){
 return w.buildings.some(b=>b.type==='schutzzone'&&Math.hypot(Math.max(0,x-b.x,b.x-x-size+1),Math.max(0,z-b.z,b.z-z-size+1))<=12);
}
