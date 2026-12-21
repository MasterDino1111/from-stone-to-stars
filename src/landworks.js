import * as T from 'three';
import {box,bake} from './workshop.js';
import {height} from './terrain.js';
import {DIRS} from './data.js';
export function showTunnels(w,s){
 const list=s.journey.tunnels;
 if(list===w.lastTunnels&&w.numTunnels===(list?.length||0))return;
 w.lastTunnels=list;w.numTunnels=list?.length||0;
 const key=JSON.stringify(list);
 if(w.tunnelStamp===key)return;
 w.tunnelStamp=key;
 if(w.gallery){w.gallery.removeFromParent();w.gallery.traverse(o=>o.geometry?.dispose());}
 if(!list?.length)return;
 const root=w.gallery=new T.Group();w.root.add(root);
 for(const {x,z,n,dir,floor} of list){
   const g=new T.Group();root.add(g);g.position.set(x,floor,z);g.rotation.y=-dir*Math.PI/2;
   box(g,'#565553',(n+1)/2,2.8,0,n,.42,2.9);
   for(const side of [-1,1])box(g,'#797770',(n+1)/2,1.3,side*1.27,n,2.6,.33);
   for(let i=1;i<=n;i++){
     if(i%3!==1&&i!==n)continue;
     for(const side of [-1,1])box(g,'#99623b',i,1.25,side,.19,2.5,.17);
     box(g,'#b4794c',i,2.5,0,.22,.2,2.32);
     box(g,'#ffcd68',i,2.34,0,.16,.12,.22);
   }
   bake(g);
 }
}
export function galleryWall(w,x,z){
 for(const t of w.lastTunnels||[]){
   const [dx,dz]=DIRS[t.dir],a=x-t.x,b=z-t.z,l=a*dx+b*dz,r=Math.abs(a*dz-b*dx);
   if(l>=.5&&l<t.n+.5&&r>.79&&r<1.55)return true;
 }
 return false;
}
export function snowSlide(w,p,dt,winter,rain,particles,toast){
 w.snowCooldown=Math.max(0,(w.snowCooldown||0)-dt);
 if(!w.slide){
   if(w.snowCooldown||rain<(winter<.5?.85:.45)||p.pos.y<4||p.vehicle)return;
   w.snowCooldown=4;
   let at=null;
   for(let i=0;i<12;i++){
     const x=p.pos.x+Math.cos(i*Math.PI/6)*8,z=p.pos.z+Math.sin(i*Math.PI/6)*8,y=height(x,z);
     if(y>p.pos.y+2.8&&(!at||at.y<y))at={x,y,z};
   }
   if(!at)return;
   w.slide=at;w.snowCooldown=65;at.t=0;at.dx=(p.pos.x-at.x)/8;at.dz=(p.pos.z-at.z)/8;
   at.rock=winter<.5;toast((at.rock?'Steinschlag':'Lawine')+'! Weiche seitlich aus.',true);
 }
 const a=w.slide;a.t+=dt;
 if(a.t>4){w.slide=null;return;}
 const v=Math.min(8,a.t*3.4);
 a.x+=dt*v*a.dx;a.z+=dt*v*a.dz;
 const h=height(a.x,a.z);a.y=h;
 for(const side of [-1,0,1])particles.dust(a.x+side*a.dz,h+.4,a.z-side*a.dx,4,a.rock?'#846348':'#e7f4ff');
 if(!p.vehicle&&Math.hypot(p.pos.x-a.x,p.pos.z-a.z)<2&&Math.abs(p.pos.y-h)<2)p.snowSlow=3;
}
