import {Vector3 as V, Quaternion} from 'three';
export const diameters=[50,95,145,230,340,500,20];
export const periods=[34,43,19,24,11,61,112];
export const origin=()=>new V(0,1,0);
export const radius=i=>diameters[i]*500;
export function frame(n=origin()){
 const east=new V(n.y,-n.x,0);
 if(east.lengthSq()<1e-12)east.set(1,0,0);
 east.normalize();
 return {n,east,south:new V().crossVectors(east,n)};
}
// Exponential map on a sphere. Parallel transport keeps the walking direction at poles.
export function point(f,x,z,r){
 const d=Math.hypot(x,z),s=d?Math.sin(d/r)/d:0;
 return f.n.clone().multiplyScalar(Math.cos(d/r)).addScaledVector(f.east,x*s).addScaledVector(f.south,z*s).normalize();
}
export function shift(f,x,z,r){
 const n=point(f,x,z,r),q=new Quaternion().setFromUnitVectors(f.n,n);
 return {n,east:f.east.clone().applyQuaternion(q),south:f.south.clone().applyQuaternion(q)};
}
export function local(f,n,r){
 const x=n.dot(f.east),z=n.dot(f.south),s=Math.hypot(x,z);
 const d=Math.atan2(s,n.dot(f.n))*r;
 return {x:s?x*d/s:d,z:s?z*d/s:0,d};
}
export function coords(n){
 return (-Math.asin(Math.max(-1,Math.min(1,n.z)))*180/Math.PI).toFixed(3)+'° / '+(Math.atan2(n.x,n.y)*180/Math.PI).toFixed(3)+'°';
}
function waves(n,k,s){
 return Math.sin(k*n.x+s)*Math.cos(k*n.y-s)+.66*Math.sin(k*(n.z+.42*n.y)+s*3)+.35*Math.cos(k*(n.x-n.z)*2+s);
}
export function elevation(i,n){
 const r=radius(i),s=i*4.3+1.7;
 const d=n.distanceTo(origin())*r;
 const ridge=waves(n,13,s),h=waves(n,4,s)+ridge*.34+waves(n,39,s)*.14;
 const relief=waves(n,r/93,s)*5+waves(n,r/22,s)*1.4+waves(n,r/7,s)*.36;
 const ground=i===6?16+9*h+relief:Math.max(-45,(h+.22)*44+Math.max(0,ridge-.45)**2*51+relief);
 const t=Math.min(1,d/460);
 return 5+(ground-5)*t*t*(3-2*t);
}
export const prices={Wohnkuppel:{stahl:4,glas:2},Solarturm:{silizium:2,kabel:1},Fabrik:{stahl:6,chip:1},Farm:{erde:2,wasserkanne:2}};
export function build(s,i,n,kind){
 const bill=prices[kind];
 if(!Object.hasOwn(prices,kind)||!Number.isInteger(i)||!diameters[i]||!Number.isFinite(n.lengthSq())||Math.abs(n.lengthSq()-1)>.00001)return 'Ungültige Position';
 const list=(s.journey.frontier??={})[i]??=[];
 if(list.some(b=>n.distanceTo(new V(...b.p))*radius(i)<5))return 'Mindestens 5 m Abstand nötig';
 if(!s.creative&&Object.entries(bill).some(([k,v])=>!(s.inv[k]>=v)))return 'Material fehlt';
 if(!s.creative)for(const [k,v] of Object.entries(bill))s.inv[k]-=v;
 list.push({kind,p:n.toArray(),last:Date.now(),people:0,stock:0});return null;
}
export function production(list,r,now){
 const power=list.filter(a=>a.kind==='Solarturm'),homes=list.filter(a=>a.kind==='Wohnkuppel');
 const near=(a,b)=>new V(...a.p).distanceTo(new V(...b.p))*r<=45;
 for(const b of list){
   b.on=power.some(a=>near(a,b));
   const ticks=Math.floor((now-b.last)/60000);if(ticks<1)continue;
   b.last+=ticks*60000;
   if(!b.on)continue;
   if(b.kind==='Wohnkuppel'&&list.some(a=>a.kind==='Farm'&&near(a,b)&&power.some(t=>near(t,a))))b.people=Math.min(6,b.people+ticks);
   if(b.kind==='Farm'||b.kind==='Fabrik')b.stock=Math.min(100,b.stock+ticks*(b.kind==='Farm'?1:Math.min(4,homes.filter(a=>a.people&&a.on&&near(a,b)).length)));
 }
}
