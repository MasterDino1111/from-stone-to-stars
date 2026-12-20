// Routes are cached per network, never included in world snapshots.
const key=(x,z)=>x+','+z;
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
function nearest(map,b){
 const i=b.code?.indexOf('D')??-1;
 const x=b.x+(i<0?5:i%11),z=b.z+(i<0?7:Math.floor(i/11));
 let best=null,d=6.01;
 for(let j=-6;j<=6;j++)for(let k=-6;k<=6;k++){
   const node=map.get(key(x+j,z+k));
   if(node&&Math.hypot(j,k)<d){d=Math.hypot(j,k);best=node;}
 }
 return best;
}
export function roadPath(map,a,b){
 const first=nearest(map,a),last=nearest(map,b);
 if(!first||!last||first===last)return [];
 const q=[first],prev=new Map([[first,null]]);
 for(let i=0;i<q.length;i++){
   const node=q[i];
   if(node===last){
     const path=[];
     for(let n=node;n;n=prev.get(n))path.push(n);
     return path.reverse();
   }
   for(const [dx,dz] of dirs){
     const next=map.get(key(node.x+dx,node.z+dz));
     if(next&&!prev.has(next)&&Math.abs((next.y||0)-(node.y||0))<=.85){
       prev.set(next,node);q.push(next);
     }
   }
 }
 return [];
}
export function pathFor(w,a,b,type){
 if(!a||!b)return [];
 const cache=w.roads41;
 if(!cache)return [];
 const id=[a.x,a.z,b.x,b.z,type===1,a.code?.indexOf('D'),b.code?.indexOf('D')].join('/');
 if(!cache.paths.has(id))cache.paths.set(id,roadPath(cache.maps[+(type===1)],a,b));
 return cache.paths.get(id);
}
export function transport(w,d){
 const maps=[new Map(),new Map()];
 for(const o of w.buildings){
   if(!['strasse','schiene'].includes(o.type)||o.broken||o.flooded||o.paused)continue;
   maps[+(o.type==='schiene')].set(key(o.x,o.z),o);
 }
 w.roads41={maps,layout:w.layoutVersion,paths:new Map()};
 signals42(w,d.soc.roads);
 for(const l of d.soc.lines){
   if(l.type===2){l.blocked=false;continue;}
   const path=pathFor(w,d.sites.find(o=>o.id===l.from),d.sites.find(o=>o.id===l.to),l.type);
   l.blocked=!path.length;l.length=Math.max(0,path.length-1);
 }
}
// Rounded bends, lane offset, and a pause with acceleration at both terminals.
export function travel(path,time,type,phase){
 const n=path.length-1;if(n<1)return null;
 const duration=2+n/[3.8,6,1,4.5][type];
 let u=phase??((time/duration)%2),back=u>=1;
 if(back)u=2-u;
 if(phase==null)u=Math.max(0,Math.min(1,(u*duration-1)/(duration-2)));
 const s=n*u*u*(3-2*u);
 const sample=x=>{
   x=Math.max(0,Math.min(n,x));const i=Math.min(n-1,Math.floor(x)),a=path[i],b=path[i+1];
   return [a.x+.5+(b.x-a.x)*(x-i),a.z+.5+(b.z-a.z)*(x-i)];
 };
 const a=sample(s-.33),b=sample(s+.33),m=sample(s);
 const yaw=Math.atan2(a[1]-b[1],b[0]-a[0])+(back?Math.PI:0),lane=type===1?0:.19;
 const index=Math.min(n-1,Math.floor(s)),left=path[index],right=path[index+1];
 const y=Number.isFinite(left.y)&&Number.isFinite(right.y)?left.y+(right.y-left.y)*(s-index):undefined;
 return {y,x:(a[0]+m[0]*2+b[0])/4+Math.sin(yaw)*lane,z:(a[1]+m[1]*2+b[1])/4+Math.cos(yaw)*lane,yaw};
}
export function signals42(w,roads={}){
 const map=w.roads41.maps[0],signs=[];
 for(const [k,o] of map){
   const links=dirs.filter(([x,z])=>map.has(key(x+o.x,z+o.z)));
   const kind=roads[k]||0;
   if(!kind&&links.length<3)continue;
   signs.push({x:o.x,z:o.z,kind,axis:links.some(d=>d[0])?0:1,signal:links.length>=3&&kind!==2});
 }
 const signature=JSON.stringify(roads);
 if(w.signs70!==signature){w.signs70=signature;if(w.street60)w.street60.version=-1;}
 w.roads41.signs=signs;
 w.roads41.lookup=new Map(signs.map(s=>[key(s.x,s.z),s]));
}
export function green42(t,axis){
 const u=t%12;
 return axis===0?u<5:u>=6&&u<11;
}
export function roadMotion(w,c,id,path,time,dt,phase,type){
 const map=w.traffic42??=new Map();
 const state=map.get(id)||{time:phase,last:time,slow:1};
 const car=type===3;
 const point=travel(path,car?0:state.time,type,car?state.time:null);
 if(!point)return null;
 const dx=Math.round(Math.cos(point.yaw)),dz=-Math.round(Math.sin(point.yaw));
 const at=(n)=>w.roads41.lookup?.get(key(Math.floor(point.x+dx*n),Math.floor(point.z+dz*n)));
 const here=at(0),next=at(1.2),red=next?.signal&&!here?.signal&&!green42(time,dx?0:1);
 let target=red?0:here?.kind===1?1.45:here?.kind===2?.54:1;
 for(const [other,v] of map)if(other!==id&&time-v.last<.25){
   const x=v.x-point.x,z=v.z-point.z;
   if(x*dx+z*dz>.12&&Math.hypot(x,z)<2.5&&Math.abs(x*dz-z*dx)<.34&&Math.cos(point.yaw-v.yaw)>.85)target=0;
 }
 state.slow+=(target-state.slow)*(1-Math.exp(-dt*(target?4:15)));
 const speed=state.slow*(1-(c.congestion||0)/120)*(c.incident?.6:1);
 if(car){
   if(phase===0)state.time=0;
   else state.time+=Math.min(Math.max(0,phase-state.time),dt*.12*speed);
 }else state.time+=Math.min(.1,dt)*speed;
 Object.assign(state,point,{last:time});map.set(id,state);
 return point;
}
