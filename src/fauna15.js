import {species,animal,bird} from './life151.js';
import {local,earth} from './geo13.js';
import * as T from 'three';
import {height} from './terrain.js';
import {freshwater} from './map14.js';
import {zone} from './climate15.js';

const hash=i=>{const n=Math.sin(i*74.47+41.33)*43265.21;return n-Math.floor(n)};
export function habitat(c,h){
 if(h<0)return 'Meer';
 if(h>2600)return 'Steinbock';
 if(c.id===7)return 'Dromedar';
 if(c.id===8)return 'Trampeltier';
 if(c.id===3||c.id===4||c.id===5)return 'Antilope';
 if(c.id>29&&c.id<32)return 'Polarfuchs';
 return c.id>=18?'Wolf':'Bär';
}
export function fauna15(scene){
 // Reuse a single draw call even for a shoal of many independently animated fish.
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({flatShading:true,roughness:.75}),2800);
 mesh.count=0;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
 const obj=new T.Object3D(),root=new T.Object3D(),color=new T.Color();
 function part(c,x,y,z,w,h,d,a=0,b=0){
  if(mesh.count>=2800)return;
  obj.position.set(x,y,z);obj.rotation.set(b,0,a);obj.scale.set(w,h,d);
  obj.updateMatrix();obj.matrix.premultiply(root.matrix);
  mesh.setMatrixAt(mesh.count,obj.matrix);mesh.setColorAt(mesh.count++,color.set(c));
 }
 function start(x,y,z,yaw=0,size=1){
  root.position.set(x,y,z);root.rotation.y=yaw;root.scale.setScalar(size);root.updateMatrix();
 }
 function fish(k,t){
  const flap=Math.sin(t),c=['#ff963d','#30a8ba','#ffcf50','#476e87','#6f92aa','#688953','#446486'][k];
  if(k===6){
   part(c,0,0,0,.8,.17,.52);part(c,-.96,0,0,.84,.035,.035);
   for(const s of [-1,1])part(c,0,flap*.25,s*.65,.49,.09,.8,0,-s*flap*.46);
  }else if(k===5){
   part('#486942',0,0,0,.66,.28,.46);part('#9dae65',.65,0,0,.22,.17,.17);
   for(const s of [-1,1])for(const a of [-1,1])part(c,a*.3,flap*.08,s*.51,.14,.08,.34,0,-s*flap*.5);
  }else{
   part(c,0,0,0,.72,.28,.23);
   part('#e3f1db',.05,-.12,0,.52,.155,.19);
   part(c,-.69,0,flap*.1,.32,.14,.12);
   part(c,-.94,0,flap*.21,.18,k===4?.055:.32,k===4?.36:.06,-.27);
   part(c,-.1,.25,0,.14,.19,.035,.4);
   for(const s of [-1,1])part(c,.04,-.1,s*.24,.23,.05,.19,0,s*.5);
   if(k===4)part(c,.69,-.04,0,.28,.078,.11);
  }
  for(const s of [-1,1])part('#14243a',k===5?.77:.46,.06,s*(k===5?.125:.155),.045,.042,.042);
 }
 function herd(k,t){
  const camel=k==='Dromedar'||k==='Trampeltier',horn=k==='Steinbock'||k==='Antilope';
  const c=camel?'#c99255':horn?'#9e7449':k==='Bär'?'#583d31':k==='Wolf'?'#717276':'#edeadf';
  const y=camel?1.36:horn?.94:.79;
  part(c,0,y,0,.89,.46,.4);
  const h=y+(camel?.92:horn?.62:.29);
  part(c,.67,(y+h)/2,0,.245,(h-y)*.61+.15,.24,-.39);
  part(c,.91,h,0,.34,.23,.23);part('#3c322b',1.16,h-.06,0,.14,.12,.17);
  if(camel){
   part(c,-.25,y+.34,0,.34,.35,.3);
   if(k==='Trampeltier')part(c,.32,y+.34,0,.29,.35,.25);
  }
  for(const s of [-1,1]){
   part(c,.78,h+.18,s*.16,.09,.155,.08);
   part('#141815',1.02,h+.04,s*.19,.035,.039,.034);
   if(horn)part('#493a32',.72,h+.41,s*.16,.064,.41,.064,.46);
   for(const a of [-1,1]){
    const swing=Math.sin(t)*s*a*.23;
    part(c,a*.49+swing*y*.5,y*.51,s*.21,.119,y*.57,.115,swing);
    part('#342c27',a*.49+swing*y,.085,s*.21,.13,.1,.115);
   }
  }
 }
 let last=-1;
 return (p,time,on,diving)=>{
  mesh.visible=on;if(!on||time-last<.04&&time>=last)return;last=time;mesh.count=0;
  const sea=height(p.x,p.z)<0;
  if(earth.origin&&!diving){
   const [lat,lon]=local(p.x,p.z),tropic=Math.abs(lat)<24&&lon< -30;
   const cx=Math.round(p.x/80)*80,cz=Math.round(p.z/80)*80;
   for(let i=0;i<12;i++){
    const t=time*.22+i*.32,r=27+hash(i)*34;
    const x=cx+r*Math.sin(t),z=cz+r*Math.cos(t),y=height(x,z);
    start(x,Math.max(y+7,p.y+9+hash(i)*18+Math.sin(t)*2),z,t,sea?.61:tropic?.52:1.11);
    bird(sea?'Möwe':tropic?'Ara':lon< -52&&lat>24?'Weisskopfseeadler':'Adler',time*4+i,part);
   }
   for(let i=0;i<55;i++){
    const t=time*.18+i,x=Math.round(p.x/6)*6+Math.sin(t)*3+(i%8-4)*4,z=Math.round(p.z/6)*6+Math.cos(t)*3+(Math.floor(i/8)-3)*4;
    if(!freshwater(x,z)||height(x,z)<.05)continue;
    start(x,height(x,z)+.022,z,t,.65);
    if(i%4===0)bird('Stockente',t,part);
    else if(height(x+1,z)>.05){start(x,height(x,z)-.014,z,t,.245);fish(2,time*6+i)}
   }
  }
  if(sea){
   for(let i=0;i<65;i++){
    const k=i<54?i%3:i%4+3,seed=i<54?i%6:i;
    const a=seed*4.42+time*(k===5?.08:.22)+i*.008,r=6+hash(seed)*15+hash(i)*3;
    const x=Math.round(p.x/40)*40+Math.sin(a)*r,z=Math.round(p.z/40)*40+Math.cos(a)*r;
    const y=k===4?-1.2+1.75*Math.sin(a*3):-1.25-hash(i)*6+.38*Math.sin(a*5);
    if(height(x,z)>y-.8||height(x,z)>-.7)continue;
    start(x,y,z,a,k<3?.24+.25*hash(i):k===3?2.05:k===4?1.65:1);
    fish(k,time*(k<3?7:3)+i);
   }
   if(diving){
    for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
     const a=Math.floor(p.x/4)+i,b=Math.floor(p.z/4)+j,n=a*193+b;
     const x=a*4+hash(n)*4,z=b*4+hash(n+1)*4,y=height(x,z);
     if(y>-.85||y< -42)continue;
     start(x,y,z,hash(n)*6,.5+hash(n+2));
     part('#71756c',0,0,0,.9,.38,.74);
     for(let s=-2;s<=2;s++){
      const coral=hash(n+9)>.53,c=coral?(hash(n)>.5?'#f16656':'#ebae4d'):'#519269';
      const l=.37+hash(n+s)*(coral?.45:1.1);
      part(c,.21*s,l*.7,.22,l*.13,l,.104,-s*.23+.12*Math.sin(time+n));
      if(coral)part(c,.34*s+.1,l*1.14,.22,.078,.31,.09,.42);
     }
    }
   }
  }else{
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const i=Math.round(p.x/56)+a,j=Math.round(p.z/56)+b,n=i*361+j;
    for(let m=0;m<3;m++){
     const t=n+time*.09+m*.44,x=i*56+12+Math.sin(t)*9,z=j*56+12+Math.cos(t)*9;
     const y=height(x,z);
     if(y<.32||freshwater(x,z)||Math.abs(y-height(x+1,z))>.74||Math.abs(y-height(x,z+1))>.74)continue;
     const c=zone(x,z),base=habitat(c,y);
     const k=earth.origin?species(...local(x,z),c.id,y,hash(n+15),base):base;
     if(m&&['Bär','Puma','Jaguar','Tiger','Löwe'].includes(k))continue;
     start(x,y,z,t,(m===2?.68:1)*(k==='Fennek'?.31:k==='Polarfuchs'?.53:k==='Wolf'?.8:1));
     if(!animal(k,time*4+m*2,part))herd(k,time*4+m*2);
    }
   }
  }
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 };
}
