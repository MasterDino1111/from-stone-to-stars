import lines from './lines15.js';
import {wrap,earth,local} from './geo13.js';
import {toGame} from './map14.js';
// Split long outlines into short sections for viewport culling.
const chunks=[];
function decode(){
 const data=atob(lines);
 let i=0;
 function read(){
  let n=0,k=0,c;
  do{c=data.charCodeAt(i++);n+=(c&127)<<k;k+=7}while(c&128);
  return n;
 }
 const delta=()=>{const v=read();return (v>>1)^-(v&1)};
 while(i<data.length){
  const length=read();
  let a=0,b=0,points=[];
  for(let j=0;j<length;j++){
   a+=delta();b+=delta();
   points.push([b/1000,a/1000]);
   if(points.length===40||j===length-1){
    const lats=points.map(p=>p[0]),lons=points.map(p=>p[1]);
    const min=Math.min(...lons),max=Math.max(...lons);
    chunks.push({points,west:min,east:max,lo:Math.min(...lats),hi:Math.max(...lats)});
    points=points.slice(-1);
   }
  }
 }
}
export function borders(g,[lat,lon],dy,dx,project,width){
 if(!chunks.length)decode();
 g.save();g.beginPath();g.lineJoin='round';
 for(const c of chunks){
  if(c.lo>lat+dy||c.hi<lat-dy||Math.abs(wrap((c.west+c.east)/2-lon))>dx+(c.east-c.west)/2)continue;
  let prev,prevY;
  for(const [a,b] of c.points){
   const [x,y]=project(a,b);
   if(prev!=null&&Math.abs(x-prev)+Math.abs(y-prevY)<1.35&&a!==c.points.at(-1)[0])continue;
   if(prev==null||Math.abs(x-prev)>width*.7)g.moveTo(x,y);else g.lineTo(x,y);
   prev=x;prevY=y;
  }
 }
 g.strokeStyle='#102532aa';g.lineWidth=2.5;g.stroke();
 g.strokeStyle='#fff5d7';g.lineWidth=1;g.stroke();g.restore();
}
export function gameBorders(g,x,z,s,w,h,u,v){
 if(!earth.origin)return;
 const pos=local(x,z),dy=Math.hypot(w,h)/s/95000;
 borders(g,pos,dy,dy/Math.max(.001,Math.cos(pos[0]*Math.PI/180)),(a,b)=>{
  const [east,south]=toGame(earth.origin,a,b);return [u(east),v(south)];
 },Infinity);
}
