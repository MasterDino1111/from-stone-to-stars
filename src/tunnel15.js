import * as T from 'three';
import {box,bake} from './workshop.js';
import {height,HALF_N} from './terrain.js';
import {DIRS} from './data.js';

export const direction15=face=>((Math.round(-face*2/Math.PI)%4)+4)%4;
export function cellAt(j,p,r=1.04){
 return j.drifts?.find(c=>Math.abs(c.x-p.x)<=r&&Math.abs(c.z-p.z)<=r&&p.y<c.floor+2.5);
}
export function nextCell(j,p,face){
 const dir=direction15(face),[dx,dz]=DIRS[dir];
 const from=cellAt(j,p,1.3);
 return {x:(from?.x??Math.round(p.x))+2*dx,z:(from?.z??Math.round(p.z))+2*dz,
   floor:from?.floor??height(p.x,p.z),dir};
}
export function planDrift(j,p,face,canDig,ground=height){
 const c=nextCell(j,p,face),{x,z,floor}=c,pts=[];
 if(Math.max(Math.abs(x),Math.abs(z))>HALF_N-6)return {error:'Ausserhalb des Grabgebiets.'};
 if(floor<.1||Math.abs(p.y-floor)>1.3)return {error:'Stell dich auf festen, trockenen Boden.'};
 if(j.drifts?.length>=256)return {error:'256 Tunnelabschnitte erreicht.'};
 if(j.drifts?.some(t=>Math.abs(t.x-x)<2&&Math.abs(t.z-z)<2))return {error:'Hier ist schon ein Gang. Geh weiter oder drehe dich.'};
 if(j.tunnels?.some(t=>{
  const [a,b]=DIRS[t.dir],l=(x-t.x)*a+(z-t.z)*b;
  return l>=-1&&l<t.n+2&&Math.abs((x-t.x)*b-(z-t.z)*a)<3;
 }))return {error:'Abstand zum Stollen halten.'};
 let top=0;
 for(let a=x-1;a<=x+1;a++)for(let b=z-1;b<=z+1;b++){
  const reason=canDig(a,b);if(reason)return {error:reason};
  const y=ground(a,b);top=Math.max(top,y);
  if(y<floor-.85)return {error:'Zu steil bergab. Beginne auf einer tieferen Ebene.'};
  pts.push([a,b,floor]);
 }
 if(top<floor+.25&&!cellAt(j,p,1.3))return {error:'Zum Hang drehen oder zuerst nach unten graben.'};
 if(top<floor+.25)return {error:'Du bist bereits im Freien.'};
 c.top=top;
 return {c,pts};
}
export function driftWall(j,x,z,y){
 for(const c of j.drifts||[]){
  if(y>=c.floor+2.4||Math.abs(x-c.x)>1.17||Math.abs(z-c.z)>1.17)continue;
  for(const i of c.walls||[]){
   const [a,b]=DIRS[i];if((x-c.x)*a+(z-c.z)*b>.77)return true;
  }
 }
 return false;
}
export function connectDrifts(cells){
 for(const c of cells){
  c.walls=[];
  DIRS.forEach(([a,b],i)=>{
   if((c.dir+2)%4===i||cells.some(q=>q.x===c.x+a*2&&q.z===c.z+b*2))return;
   if(height(c.x+a*2,c.z+b*2)>c.floor+.45)c.walls.push(i);
  });
 }
}
export function drawDrifts(w,j){
 const cells=j.drifts||[];
 if(w.driftCount===cells.length)return;
 w.driftCount=cells.length;
 w.drifts?.removeFromParent();w.drifts?.traverse(o=>o.geometry?.dispose());
 const group=w.drifts=new T.Group();w.root.add(group);
 for(const c of cells){
  const g=new T.Group();group.add(g);g.position.set(c.x,c.floor,c.z);
  const h=Math.max(2.64,c.top-c.floor);
  if(c.top>c.floor+1.4){
   box(g,'#776552',0,(h+2.45)/2,0,2.03,h-2.45,2.03);
   box(g,'#a77a51',0,2.38,0,2,.14,.18);
   box(g,'#ffe2a0',0,2.28,0,.24,.09,.24);
  }
  for(const i of c.walls||[]){
   const [a,b]=DIRS[i];
   box(g,'#746659',a*.98,1.23,b*.98,a?.12:2,2.48,b?.12:2);
   for(const s of [-1,1])box(g,'#98603c',a*.9+b*s*.91,1.2,b*.9+a*s*.91,.13,2.4,.13);
  }
  bake(g);
 }
}
