import files from './lines15.js';
// Compact lon/lat arrays shared between outline rendering and land classification.
const chunks=[],bands=new Map(),rows=new Map();
export function coastLines(){
 if(chunks.length)return chunks;
 for(const file of files){
  const data=atob(file);
  let i=0;
  function read(){
   let n=0,k=0,c;
   do{c=data.charCodeAt(i++);n+=(c&127)<<k;k+=7}while(c&128);
   return n;
  }
  const delta=()=>{const v=read();return (v>>1)^-(v&1)};
  while(i<data.length){
   const header=read(),length=header>>2,type=header&3;
   const points=new Int32Array(length*2);
   let x=0,y=0,start=0;
   for(let j=0;j<length;j++){
    x+=delta();y+=delta();
    points[j*2]=x;points[j*2+1]=y;
    if(j&&type!==3){
     const py=points[j*2-1];
     if(py!==y)for(let r=Math.floor(Math.min(py,y)/100);r<=Math.floor(Math.max(py,y)/100);r++){
      if(!bands.has(r))bands.set(r,[]);
      bands.get(r).push(points[j*2-2],py,x,y,type);
     }
    }
    if(j-start===48||j===length-1){
     let west=Infinity,east=-Infinity,lo=Infinity,hi=-Infinity;
     for(let k=start;k<=j;k++){
      const a=points[k*2]/2000,b=points[k*2+1]/2000;
      west=Math.min(west,a);east=Math.max(east,a);lo=Math.min(lo,b);hi=Math.max(hi,b);
     }
     chunks.push({points:points.subarray(start*2,j*2+2),west,east,lo,hi,type});start=j;
    }
   }
  }
 }
 for(const [r,v] of bands)bands.set(r,Int32Array.from(v));
 return chunks;
}
function inside(list,x){
 let a=0,b=list.length;
 while(a<b){const m=(a+b)>>1;if(list[m]<=x)a=m+1;else b=m}
 return a&1;
}
// Even-odd crossings preserve interior holes, including islands within lakes.
export function surfaceKind(lat,lon){
 if(!chunks.length)coastLines();
 const y=Math.round(lat*10000)*.2+.00001,x=(((lon+180)%360+360)%360-180)*2000;
 let row=rows.get(y);
 if(!row){
  const edges=bands.get(Math.floor(y/100));
  if(!edges)return lat< -89?1:0;
  row=[[],[],[]];
  for(let i=0;i<edges.length;i+=5){
   const a=edges[i+1],b=edges[i+3];
   if((a>y)!==(b>y))row[edges[i+4]].push(edges[i]+(edges[i+2]-edges[i])*(y-a)/(b-a));
  }
  for(const list of row)list.sort((a,b)=>a-b);
  if(rows.size>=2304)rows.delete(rows.keys().next().value);
  rows.set(y,row);
 }
 if(inside(row[2],x))return 2;
 return inside(row[0],x)||inside(row[1],x);
}
