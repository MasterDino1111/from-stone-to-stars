import {coastLines} from './coast151.js';
import {wrap,earth,local} from './geo13.js';
import {toGame} from './map14.js';
export function borders(g,[lat,lon],dy,dx,project,width){
 const chunks=coastLines();
 g.save();g.beginPath();g.lineJoin='round';
 for(const c of chunks){
  if(c.lo>lat+dy||c.hi<lat-dy||Math.abs(wrap((c.west+c.east)/2-lon))>dx+(c.east-c.west)/2)continue;
  let prev,prevY;
  if(c.type===2)continue;
  if(width!==Infinity&&(c.east-c.west)+(c.hi-c.lo)<dx/width*2)continue;
  for(let k=0;k<c.points.length;k+=2){
   const a=c.points[k+1]/2000,b=c.points[k]/2000;
   if(Math.abs(b)===180){prev=null;continue}
   const [x,y]=project(a,b);
   if(prev!=null&&Math.abs(x-prev)+Math.abs(y-prevY)<1.35&&k<c.points.length-2)continue;
   if(prev==null||Math.abs(x-prev)>width*.7)g.moveTo(x,y);else g.lineTo(x,y);
   prev=x;prevY=y;
  }
 }
 g.strokeStyle='#102532aa';g.lineWidth=1.6;g.stroke();
 g.strokeStyle='#fff5d7';g.lineWidth=.72;g.stroke();g.restore();
}
export function gameBorders(g,x,z,s,w,h,u,v){
 if(!earth.origin)return;
 const pos=local(x,z),dy=Math.hypot(w,h)/s/95000;
 borders(g,pos,dy,dy/Math.max(.001,Math.cos(pos[0]*Math.PI/180)),(a,b)=>{
  const [east,south]=toGame(earth.origin,a,b);return [u(east),v(south)];
 },Infinity);
}
