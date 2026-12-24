import * as T from 'three';
import {height,HALF_N} from './terrain.js';
import {earth,snowline} from './geo13.js';
import {freshwater} from './map14.js';
import {spring194} from './expedition194.js';

const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
export function riverBank(p){
 for(let i=0;i<64;i++){
  const x=Math.round(p.x+Math.random()*36-18),z=Math.round(p.z+Math.random()*36-18);
  if(Math.max(Math.abs(x),Math.abs(z))>=HALF_N-2||freshwater(x,z))continue;
  if(dirs.some(([a,b])=>freshwater(x+a,z+b)&&height(x,z)<height(x+a,z+b)+.5))return [x,z];
 }
 return [];
}
function findFall(p){
 for(let i=0;i<64;i++){
  const x=Math.round(p.x+Math.random()*24-12),z=Math.round(p.z+Math.random()*24-12);
  if(!freshwater(x,z))continue;
  const y=height(x,z);
  for(const [a,b] of dirs){
   const h=height(x+a*2,z+b*2);
   if(y-h>.84&&freshwater(x+a*2,z+b*2))return {x,z,y,a,b,h};
  }
 }
}
export function fieldEffects(scene,tools){
 const lens=new T.PerspectiveCamera(),panel=document.createElement('div');
 panel.id='lens194';panel.hidden=true;document.body.append(panel);
 const marks=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:1}),400);
 marks.count=0;marks.frustumCulled=false;
 const rope=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xff9c42}));
 rope.frustumCulled=false;rope.visible=false;scene.add(marks,rope);
 const shape=new T.Object3D(),color=new T.Color(),steps=[],last=new T.Vector3(),box=new T.Box3();
 let zoom=3,cool=0,search=0,fall,shake=0,side=1,snow=0;
 function view(k){
  tools.mode=k===tools.mode?'':k;
  panel.replaceChildren();panel.hidden=!tools.mode;
  if(!tools.mode)return;
  const title=document.createElement('span');panel.append(title);
  function button(label,f){const b=document.createElement('button');b.textContent=label;b.onclick=f;panel.append(b)}
  function adjust(n){zoom=Math.min(8,Math.max(1,zoom+n));title.textContent=(k==='glass'?'Fernglas':'Drohne')+' ×'+zoom}
  if(k==='rope')title.textContent='Seil · Leertaste halten';
  else{adjust(0);button('−',()=>adjust(-1));button('+',()=>adjust(1))}
  button('Beenden',()=>view(''));
 }
 function camera(cam,p,t){
  const mode=tools.mode;
  if(mode!=='glass'&&mode!=='drone'&&!shake)return cam;
  lens.copy(cam,false);
  if(mode==='drone'){
   const x=p.x+Math.cos(t*.18)*11,z=p.z+Math.sin(t*.18)*11;
   lens.position.set(x,Math.max(height(x,z)+5,p.y+22),z);lens.lookAt(p);lens.fov=80/Math.sqrt(zoom);
  }else if(mode==='glass')lens.fov=cam.fov/zoom;
  lens.position.y+=shake*Math.sin(t*34);lens.updateProjectionMatrix();return lens;
 }
 function add(x,y,z,a,b,c,tint,angle=0){
  if(marks.count>=400)return;
  shape.position.set(x,y,z);shape.scale.set(a,b,c);shape.rotation.y=angle;shape.updateMatrix();
  marks.setColorAt(marks.count,color.set(tint));marks.setMatrixAt(marks.count++,shape.matrix);
 }
 function update(dt,player,w,s,sky,particles,sound,away,indoors){
  const p=player.pos,j=s.journey,c=j.world50?.six,t=sky.time;
  marks.visible=!away;rope.visible=false;
  shake=!away&&c?.hazards&&c.pressure194>=94?.045:0;
  if(away){if(tools.mode)view('');return}
  if(tools.mode==='rope'){
   const q=j.alps?.find(o=>o.k==='rope194'&&Math.hypot(o.x-p.x,o.z-p.z,o.y-p.y)<9);
   if(q){
    rope.visible=true;const a=rope.geometry.attributes.position;
    a.setXYZ(0,q.x,q.y+.55,q.z);a.setXYZ(1,p.x,p.y+1,p.z);a.needsUpdate=true;
   }else view('');
  }
  snow=Math.min(1,Math.max(0,snow+dt*(sky.wx?.snow?sky.rain*.08:-.03)));
  if((cool-=dt)>0)return;
  cool=.14;marks.count=0;
  const h=height(p.x,p.z);
  const winter=snow>.035||j.world50?.snow>.1||earth.origin&&h>snowline(earth.origin[0]);
  const tires=['rover','laster','camper180','tow180','bus162'].includes(player.vehicle);
  if((!player.vehicle||tires)&&!indoors&&(winter||sky.rain>.28)&&h>.12&&Math.abs(p.y-h)<.55&&!freshwater(p.x,p.z)&&p.distanceTo(last)>.55){
   last.copy(p);side=-side;
   const x=p.x+side*.12*Math.sin(player.face),z=p.z-side*.12*Math.cos(player.face);
   if(tires){
    for(const d of [-.53,.53])steps.push({x:p.x+d*Math.sin(player.face),z:p.z+d*Math.cos(player.face),t,a:player.face,tires,winter});
   }else steps.push({x,z,t,a:player.face,winter});
   while(steps.length>64)steps.shift();
  }
  for(const m of steps)if(t>=m.t&&t-m.t<35&&(!m.winter||winter))add(m.x,height(m.x,m.z)+.014,m.z,m.tires?.62:.18,.026,.09,m.winter?0x9daebc:0x52402e,m.a);
  for(const log of j.logs202||[]){
   const age=t-log.t;
   if(age<2.35||age>90||Math.hypot(log.x-p.x,log.z-p.z)>65)continue;
   const angle=Math.atan2(-log.dz,log.dx);
   for(let i=0;i<5;i++){
    const d=log.length*(i+.5)/5,x=log.x+log.dx*d,z=log.z+log.dz*d,r=.18-.012*i;
    add(x,height(x,z)+r*.66,z,log.length*.18,r,r,i===0?0xad7848:0x60402b,angle);
   }
  }
  for(const m of j.scars194||[]){
   const age=t-m.t;if(age<0||age>90||Math.hypot(m.x-p.x,m.z-p.z)>48)continue;
   const y=height(m.x,m.z);
   add(m.x,y+.02,m.z,.62,.08,.48,age<24?0x382c2b:0x647b37);
   if(age>50)add(m.x,y+.1,m.z,.14,.35,.12,0x89ac46);
  }
  for(const m of j.lava194||[]){
   const age=t-m.t;
   if(age<100||Math.hypot(m.x-p.x,m.z-p.z)>50)continue;
   const y=height(m.x,m.z);
   if(y<.25||y>2600||freshwater(m.x,m.z)||w.at(m.x,m.z))continue;
   add(m.x,y+.03,m.z,.72,.09,.54,0x627938);
   if(age>280)add(m.x,y+.12,m.z,.25,.33,.22,0x799546);
   if(age>900&&(m.x+m.z)%4===0){
    add(m.x,y+.55,m.z,.11,.72,.11,0x674632);
    add(m.x,y+1.22,m.z,.61,.83,.62,0x397341);
   }
  }
  const spring=spring194();
  if(spring&&Math.hypot(spring.x-p.x,spring.z-p.z)<55){
   const {x,z}=spring,y=height(x,z);
   add(x,y+.04,z,1.35,.16,1.12,0x46cbc3);
   for(let i=0;i<16;i++){
    const u=x+1.08*Math.cos(i*.393),v=z+.92*Math.sin(i*.393);
    add(u,height(u,v)+.08,v,.35,.26,.34,0x685849,i);
   }
   particles.smoke(x,y+.18,z,.28);
  }
  if(snow>.04){
   let count=0;
   for(const b of w.buildings){
    if(!b.obj?.visible||Math.hypot(b.obj.position.x-p.x,b.obj.position.z-p.z)>32||b.type==='strasse')continue;
    box.setFromObject(b.obj);if(box.isEmpty()||box.max.y-box.min.y<.6)continue;
    const {min,max}=box;
    add((min.x+max.x)/2,max.y,(min.z+max.z)/2,(max.x-min.x)*.56,snow*.18,(max.z-min.z)*.56,0xe9f6ff);
    if(++count>=24)break;
   }
  }
  if(indoors&&sky.rain>.2&&!sky.wx?.snow&&indoors.obj){
   box.setFromObject(indoors.obj);
   if(!box.isEmpty())for(let i=0;i<32;i++){
    const x=T.MathUtils.lerp(box.min.x,box.max.x,(i*.618)%1);
    add(x,box.min.y+1.98-(t*.8+i*.357)%1.1,i%2?box.min.z-.01:box.max.z+.01,.014,.063,.018,0xb0d5e7);
   }
  }
  if(earth.origin&&h>snowline(earth.origin[0])+100){
   const x0=Math.round(p.x/20)*20,z0=Math.round(p.z/20)*20;
   for(let i=-1;i<=1;i++)for(let k=-1;k<=1;k++){
    const x=x0+20*i,z=z0+20*k;
    if(Math.sin(x*31+z*7)<.36||height(x,z)<h-15)continue;
    const dx=height(x-1,z)-height(x+1,z),dz=height(x,z-1)-height(x,z+1);
    const slope=Math.hypot(dx,dz);if(slope<.05||slope>1.1)continue;
    const shift=(t/600)%1;
    for(let n=-3;n<=3;n++){
     const u=x+dx*(n+shift)/slope,v=z+dz*(n+shift)/slope;
     add(u,height(u,v)-.11,v,1.6,.54,1.3,0xb9d9e3,n);
    }
   }
  }
  if(t>=search){
   search=t+1.25;
   if(!fall||Math.hypot(p.x-fall.x,p.z-fall.z)>17)fall=findFall(p);
   if(fall)sound.splash(fall.x,fall.h,fall.z,.46);
  }
  if(fall){
   const {x,y,z,h,a,b}=fall;
   for(let i=0;i<16;i++){
    const f=((t*1.25+i/16)%1);
    add(x+2*a*f,y+.09-(y-h)*f*f,z+2*b*f,.54,.26,.54,i%4?0x73bbc9:0xc1e4e8);
   }
   particles.dust(x+2*a,h+.18,z+2*b,3,'#ddfaff');
  }
  marks.instanceMatrix.needsUpdate=true;if(marks.instanceColor)marks.instanceColor.needsUpdate=true;
 }
 return {view,camera,update};
}
