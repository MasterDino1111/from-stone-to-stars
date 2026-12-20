import {isWater,height} from './terrain.js';
import {transport} from './traffic41.js';
const key=(x,z)=>x+','+z;
// Search from entrances towards the existing network. No demolition or bridges.
export function street120(w,d,site,valid){
 const i=site.code?.indexOf('D')??-1;if(i<0)return [];
 const x=site.x+i%11,z=site.z+Math.floor(i/11),roads=w.roads41.maps[0];
 const q=[],seen=new Set();
 for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){
   const dist=Math.hypot(a,b);if(dist>6)continue;
   if(roads.has(key(x+a,z+b)))return [];
   if(dist>=3&&dist<=5)q.push({x:x+a,z:z+b,dist});
 }
 q.sort((a,b)=>a.dist-b.dist);
 const queue=[];
 for(const p of q)if(valid(p.x,p.z)){
   seen.add(key(p.x,p.z));queue.push({...p,path:[p]});
 }
 for(let n=0;n<queue.length&&n<2600;n++){
   const a=queue[n];
   for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const X=a.x+u,Z=a.z+v,k=key(X,Z);
     if(roads.has(k))return a.path.reverse();
     if(seen.has(k)||a.path.length>=28)continue;
     seen.add(k);
     if(valid(X,Z)&&Math.abs(height(X+.5,Z+.5)-height(a.x+.5,a.z+.5))<.6)queue.push({x:X,z:Z,path:[...a.path,{x:X,z:Z}]});
   }
 }
 return [];
}
export function roadWork120(s,w,allow,emit){
 const d=s.journey.district,c=d?.soc,job=c?.road120;
 if(!job?.enabled||!allow||!d.sites.length)return;
 const valid=(x,z)=>!w.canPlace('strasse',x,z)&&!isWater(x+.5,z+.5)&&
   !(s.journey.world50?.items||[]).some(o=>Math.hypot(o.x-x-.5,o.z-z-.5)<2.5)&&
   !w.cityTiles?.has(key(x,z))&&
   [[2,0],[0,2],[-2,0],[0,-2],[1,0],[0,1],[-1,0],[0,-1]].every(([a,b])=>!w.cityTiles?.has(key(x+a,z+b)));
 if(!job.path?.length){
   if(job.last===d.months)return;
   job.last=d.months;transport(w,d);
   if(!w.roads41.maps[0].size){job.note='Erstes Strassenstück fehlt';return;}
   for(const b of d.sites){
     const path=street120(w,d,b,valid);if(!path.length)continue;
     job.path=path;job.name=b.name;break;
   }
   if(!job.path?.length){job.note='Kein offener Anschluss in Reichweite';return;}
 }
 const p=job.path[0];
 if(!valid(p.x,p.z)){job.path=[];job.note='Weg inzwischen belegt';return;}
 if(!s.creative&&!(s.inv.stein>=1)){job.note='Ein Stein fehlt';return;}
 const b=w.place('strasse',p.x,p.z,0);if(!b)return;
 if(!s.creative)s.inv.stein--;
 job.path.shift();job.note=job.name+' · '+job.path.length+' Felder übrig';emit(b);
}
