import * as T from 'three';
import {height,height0} from './terrain.js';
import {earth,snowline} from './geo13.js';
import {freshwater} from './map14.js';
import {box,bake} from './workshop.js';
import {hash16} from './deposits16.js';

// Move a small amount of surface material downhill. Never touch foundations or excavated terrain.
export function creep16(d,p,canDig){
 const n=Math.floor(d.clock/15);
 if(!n||n===d.creep||!earth.origin)return;
 d.creep=n;
 const x=Math.round(p.x+20*Math.cos(n*2.4)),z=Math.round(p.z+20*Math.sin(n*2.4));
 const h=height(x,z),ice=h>snowline(earth.origin[0]);
 if(Math.max(Math.abs(x),Math.abs(z))>480||h<1||!ice&&!freshwater(x,z)&&n%4)return;
 let target;
 for(const [u,v] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){
  const y=height(u,v);if(y<h-.06&&(!target||y<target[2]))target=[u,v,y];
 }
 if(!target)return;
 const [u,v,y]=target;
 if(Math.abs(height0(x,z)-h)>.13||Math.abs(height0(u,v)-y)>.13||canDig(x,z)||canDig(u,v))return;
 const delta=Math.min((h-y)/3,ice?.052:.022);
 return [[x,z,h-delta],[u,v,y+delta]];
}
function asset(type){
 const g=new T.Group(),b=(...args)=>box(g,...args),gold='#ffae41',steel='#416077',ink='#233347',light='#dce5db';
 if(type==='mine'){
  for(const s of [-1,1])for(const q of [-1,1]){
   b(steel,q*.86,2.25,s*.84,.19,4.9,.2,q*.21);
   b(gold,0,1.3+q,s*.84,2.1,.13,.15);
  }
  b(ink,0,4.55,0,2.2,.22,2.2);b(gold,0,4.93,0,1.46,.73,1.58);
  b('#64dcf5',0,5,.8,1.14,.36,.05);b(ink,0,.08,0,2.6,.16,2.6);
  for(const s of [-1,1])b(steel,s*.37,2.4,0,.057,4.6,.053);
  b(gold,0,1,0,1.13,1.54,1.05,0,'cage');
 }else if(type==='port'){
  b('#795641',2,.3,0,6,.3,3.7);
  for(let i=0;i<4;i++)for(const s of [-1,1])b(steel,i*1.5,-.68,s*1.55,.26,2.4,.25);
  b(gold,1.8,2.7,1,.32,4.6,.36);b(gold,3.7,5,1,5.6,.33,.35);
  b(ink,5,3.9,1,.08,2.2,.08);b(light,1.83,4.2,1,1,.85,1);
 }else if(type==='ship'){
  b(ink,0,.14,0,9,1.15,2.45);b('#b65532',0,.53,0,9.14,.21,2.56);
  for(let i=-1;i<=1;i++)for(const s of [-1,1])b([steel,gold,'#b05239'][i+s+2>2?1:i+s+2],i*2.12+.57,1.25,s*.59,2,1.05,1.1);
  b(light,-3.37,1.85,0,1.2,2.3,2.1);b(steel,-3.37,2.67,0,1.3,.37,2.16);
 }else if(type==='plane'){
  b(light,0,0,0,7,1.21,1.18);b(steel,3.55,.1,0,.67,.77,1.13,-.28);
  b(gold,-3,.85,0,1.36,2.32,.2,.4);
  for(const s of [-1,1]){
   b(steel,0,0,2*s,1.66,.15,4.35).rotation.y=-.35*s;
   b(gold,.26,-.37,2.5*s,1.6,.64,.57);
  }
 }else{
  b(ink,0,.62,0,4,.45,2);b(gold,1.38,1.4,0,1.14,1.43,1.89);
  b(steel,1.44,1.7,0,1.14,.56,1.93);b(gold,-.7,1.23,0,2.9,.83,2.2,.15);
  for(const x of [-1.35,0,1.29])for(const s of [-1,1])b(ink,x,.43,s,.73,.86,.27);
 }
 return bake(g);
}
export function field16(w,s,t,p){
 const d=s.journey.deep16;if(!d)return;
 const depot=w.depot16??={};
 function set(type,visible,x=0,y=0,z=0,angle=0){
  if(!visible){if(depot[type])depot[type].visible=false;return}
  if(!depot[type])w.root.add(depot[type]=asset(type));
  const g=depot[type];g.visible=true;g.position.set(x,y,z);g.rotation.y=angle;return g;
 }
 const m=d.mine,h=d.port;
 const tower=m&&set('mine',true,m.x,height(m.x,m.z),m.z);
 if(tower)tower.getObjectByName('cage').position.y=1.99+Math.sin(t*.78);
 const face=h?Math.atan2(h.z-h.to[1],h.to[0]-h.x):0;
 if(h)set('port',true,h.x,height(h.x,h.z),h.z,face);
 const base=m||h||{x:1,z:5};
 for(let i=0;i<3;i++){
  const type=['truck','ship','plane'][i],job=d.trips.find(v=>v.r===i);
  if(!job){set(type,false);continue}
  const u=1-(job.end-d.clock)/[22,85,36][i];
  if(i===1&&h){
   const r=8+11*Math.sin(Math.PI*u),x=h.x+Math.cos(face)*r,z=h.z-Math.sin(face)*r;
   const y=height(x,z);set(type,y<0||freshwater(x,z),x,Math.max(0,y)+.08*Math.sin(t),z,face+(u>.5?Math.PI:0));
  }else if(i===2)set(type,true,base.x+250*(u-.5),height(base.x,base.z)+40,base.z+12);
  else if(!i){
   const x=base.x+Math.sin(u*Math.PI)*12,z=base.z+4;
   set(type,height(x,z)>.1,x,height(x,z),z,u>.5?Math.PI:0);
  }
 }
 if((w.greenTime16??0)>t)return;
 w.greenTime16=t+4;
 const district=s.journey.district;
 if(!district?.sites)return;
 const sites=district.sites.filter(b=>b.kind===0&&!b.families?.length&&b.res==null&&Number.isFinite(b.x+b.z)).slice(0,48);
 const group=w.vines16??=new T.Group();if(!group.parent)w.root.add(group);
 const mark=sites.map(b=>b.x+','+b.z+':'+Math.min(4,Math.floor((district.months-(b.empty16??=district.months))/2))).join('/');
 for(const b of district.sites)if(b.families?.length||b.res!=null)delete b.empty16;
 if(mark===w.greenMark16)return;
 w.greenMark16=mark;group.traverse(o=>o.geometry?.dispose());group.clear();
 for(const b of sites){
  const n=Math.min(4,Math.floor((district.months-b.empty16)/2));
  for(let j=0;j<n*3;j++){
   const x=b.x+hash16(j+1)*3,z=b.z-.25;
   box(group,j%2?'#456944':'#689445',x,height(x,z)+.33+.18*j,z,.77,.92,.45,j*.3);
  }
 }
 bake(group);
}
