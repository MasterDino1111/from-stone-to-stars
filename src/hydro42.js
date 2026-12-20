// Resolve one surface per terrain square. Render and sample the very same triangles.
export function surfacePatch(indices,level,bed,flow){
 const hs=indices.map(level),wet=hs.filter(Number.isFinite);
 if(!wet.length)return;
 const mean=wet.reduce((s,h)=>s+h,0)/wet.length;
 return indices.map((o,i)=>{
   const y=hs[i]??mean;
   return [y,Math.max(0,y-bed(o)),flow(o)];
 });
}
export function samplePatch(a,u,v){
 if(!a)return null;
 const [p,q,r,s]=a.map(t=>t[0]);
 return u+v<=1?p+(q-p)*u+(r-p)*v:s+(r-s)*(1-u)+(q-s)*(1-v);
}
export function validEdge(o,n,w){
 return n>=0&&n<w*w&&(Math.abs(n-o)===w||Math.floor(n/w)===Math.floor(o/w));
}
export function seaInflow(h,level,count){
 return Math.min(Math.max(0,level-h),Math.max(0,Math.min(level-h,.4)*.35*count));
}
