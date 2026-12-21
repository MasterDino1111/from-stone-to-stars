import {aquatic,airborne} from './ecology152.js';
import {catalog} from './species152.js';
const birds=['duck','swan','hen','crane','penguin','peacock','ostrich'];
export function drops(a){
 const n=Math.min(6,Math.max(1,Math.round(a.size*2)));
 if(airborne(a)||birds.includes(a.shape))return {fleisch:n,vogelfeder:2};
 if(aquatic(a)&&a.shape!=='otter')return a.shape==='shark'?{fleisch:n,haizahn:1}:{nahrung:n,schuppe:2};
 if(a.shape==='snake'||a.shape==='lizard')return {fleisch:1,schuppe:n};
 return {fleisch:n,fell:Math.ceil(n/2)};
}
export function members(g){
 g.members??=[];g.serial??=0;
 if(g.members.length>g.n)g.members.length=g.n;
 while(g.members.length<g.n)g.members.push({id:++g.serial,hp:Math.ceil(Math.min(9,g.a.size*1.8))});
 return g.members;
}
export function wound(g,id,damage,t){
 const i=members(g).findIndex(m=>m.id===id);
 if(i<0||!Number.isFinite(damage)||damage<=0)return;
 g.angry=t+16;
 if((g.members[i].hp-=damage)>0)return false;
 if(i>=g.n-g.young)g.young--;
 g.members.splice(i,1);g.n--;
 if(!g.n)g.next=t+270;
 return drops(g.a);
}
export function choose(list,p,reach){
 let best,score=-Infinity;
 for(const a of list){
  const dx=a.x-p.x,dz=a.z-p.z,d=Math.hypot(dx,dz),r=Math.hypot(d,a.y-p.y);
  if(r>reach||d<.01)continue;
  const dot=(Math.cos(p.face)*dx-Math.sin(p.face)*dz)/d;
  const s=dot-r*.018;
  if(dot>(d<2?.2:.72)&&s>score){best=a;score=s}
 }
 return best;
}
const aggressive=new Set(['Löwe','Tiger','Jaguar','Puma','spots','hyena','shark','orca']);
export function chase(g,t,players){
 const a=g.a,sea=aquatic(a);
 if(!g.n||!(aggressive.has(a.shape)||['Grauwolf','Afrikanischer Wildhund','Eisbär'].includes(a.name)||g.angry>t&&a.size>.6&&!airborne(a)))return;
 let best,r=g.angry>t?19:sea?17:8;
 for(const p of players){
  if(p.safe||p.env||p.vehicle||!!p.swim!==sea)continue;
  const d=Math.hypot(p.x-g.x,p.z-g.z);
  if(d<r){best=p;r=d}
 }
 return best;
}
const round=n=>Math.round(n*100)/100;
export function pack(groups){
 return groups.filter(g=>g.n).map(g=>[g.id,catalog.indexOf(g.a),round(g.x),round(g.z),round(g.angle),round(g.phase),g.activity,g.young,g.born,round(g.speed),g.depth??null,...members(g).map(m=>m.id)]);
}
export function unpack(rows,old=[]){
 const prev=new Map(old.map(g=>[g.id,g]));
 return rows.map(([id,index,x,z,angle,phase,activity,young,born,speed,depth,...ids])=>{
  const g=prev.get(id)||{id,x,z,angle};
  return Object.assign(g,{a:catalog[index],tx:x,tz:z,ta:angle,phase,activity,young,born,speed,depth,n:ids.length,members:ids.map(id=>({id}))});
 });
}
export function approach(g,f){
 g.x+=(g.tx-g.x)*f;g.z+=(g.tz-g.z)*f;
 g.angle+=Math.atan2(Math.sin(g.ta-g.angle),Math.cos(g.ta-g.angle))*f;
}
