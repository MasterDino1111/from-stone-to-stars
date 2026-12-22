import {validEdge,seaInflow} from './hydro42.js';
// Shallow water on the metre grid (virtual pipes). Each cell keeps one outflow per side [+x,-x,+z,-z] in m³/s.
//  · Gravity accelerates the flow by height difference times the wet cross-section: deep water moves in bulk, a film only creeps.
//  · Manning friction slows shallow water strongly, deep water keeps its swing and sloshes.
//  · No side can give away more water than the cell holds, so volume is conserved.
export const G=9.81,ROUGH=.012,SWING=.32,MAXA=4,FAST=7,STEEP=.4;
export function waterStep({W,F,bed,sea,tide=0,width,dt=.08,falls=null}){
 const nb=[1,-1,width,-width],cells=new Set(),beds=new Map();
 const b=o=>{let v=beds.get(o);if(v===undefined)beds.set(o,v=bed(o));return v};
 for(const o of W.keys()){cells.add(o);for(const k of nb)if(validEdge(o,o+k,width)&&!sea(o+k))cells.add(o+k)}
 const surf=o=>sea(o)?Math.max(tide,b(o)):b(o)+(W.get(o)||0);
 for(const o of cells){
  if(sea(o))continue;
  const d=W.get(o)||0;let f=F.get(o);
  if(d<=0){if(f)F.delete(o);continue}
  const h=b(o)+d;let sum=0;
  for(let i=0;i<4;i++){
   const n=o+nb[i];
   if(!validEdge(o,n,width)){if(f)f[i]=0;continue}
   const s=surf(n),old=f?f[i]:0,dh=h-s;
   if(dh<=0&&!old)continue;
   // water deep enough to pass over the sill between both cells
   const area=Math.min(MAXA,Math.max(0,Math.max(h,s)-Math.max(b(o),b(n)))),open=Math.min(area,d);
   if(open<=1e-5&&dh<=0){f[i]=0;continue}
   f??=new Float32Array(4);
   const v=old/Math.max(.02,open),drag=SWING+ROUGH*v/Math.pow(Math.max(.01,open),1.333);
   f[i]=Math.min(open*FAST,Math.max(0,(old+dt*G*dh*open)/(1+dt*drag)));
   sum+=f[i];
  }
  if(!f)continue;
  if(sum*dt>d){const k=d/(sum*dt);for(let i=0;i<4;i++)f[i]*=k;sum*=k}
  if(sum<1e-6)F.delete(o);else F.set(o,f);
 }
 const next=new Map();let change=0;
 for(const o of cells){
  if(sea(o))continue;
  let v=W.get(o)||0,inlets=0;const f=F.get(o);
  if(f)for(let i=0;i<4;i++)v-=f[i]*dt;
  for(let i=0;i<4;i++){
   const n=o+nb[i];if(!validEdge(o,n,width))continue;
   if(sea(n)){inlets++;continue}
   const q=F.get(n)?.[i^1];if(!q)continue;
   v+=q*dt;
   if(falls&&q>.05&&b(n)-surf(o)>.7)falls.push(o,b(n)-surf(o),q);
  }
  next.set(o,Math.max(0,v)+seaInflow(b(o)+v,tide,inlets));
 }
 for(const [o,v] of next){
  change=Math.max(change,Math.abs(v-(W.get(o)||0)));
  if(v>.0015)W.set(o,v);else{W.delete(o);F.delete(o)}
 }
 // breaking waves: a water surface cannot stand steeper than this, the crest tumbles into the next cell
 for(const o of next.keys())for(const k of [1,width]){
  const n=o+k,d=W.get(o),e=W.get(n);
  if(!d||!e||!validEdge(o,n,width)||sea(n))continue;
  const dh=b(o)+d-b(n)-e,over=Math.abs(dh)-STEEP;if(over<=0)continue;
  const from=dh>0?o:n,to=dh>0?n:o,m=Math.min(over*.2,W.get(from)*.22);
  W.set(from,W.get(from)-m);W.set(to,W.get(to)+m);change=Math.max(change,m);
 }
 for(const o of F.keys())if(!W.has(o))F.delete(o);
 return change;
}
// mean velocity (m/s) through a cell, from what leaves and what arrives
export function velocity(o,W,F,width){
 const d=W.get(o)||0;if(d<.01)return [0,0];
 const f=F.get(o),q=(n,i)=>F.get(n)?.[i]||0;
 const x=(f?f[0]-f[1]:0)+q(o-1,0)-q(o+1,1),z=(f?f[2]-f[3]:0)+q(o-width,2)-q(o+width,3);
 const k=.5/Math.max(.06,d),v=Math.hypot(x,z)*k,cap=v>7?7/v:1;
 return [x*k*cap,z*k*cap];
}
// something moves through or falls into the water: push it outwards (ring) and along (wake); no water is created
export function disturb(o,W,F,sea,width,ring,dx=0,dz=0){
 if(!(W.get(o)>.05)||sea(o))return false;
 const push=(n,i,q)=>{if(q<=0||!(W.get(n)>.02)||!validEdge(n,n+[1,-1,width,-width][i],width))return;
  let f=F.get(n);if(!f)F.set(n,f=new Float32Array(4));f[i]+=Math.min(q,W.get(n)*2)};
 for(let i=0;i<4;i++)push(o,i,ring+(i===0?dx:i===1?-dx:i===2?dz:-dz));
 return true;
}
