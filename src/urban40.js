import {atCity,rise,storey,railing,liftPanel} from './storeys.js';
import * as T from 'three';
import {height} from './terrain.js';
import {box,bake} from './workshop.js';
import {pathFor,travel,roadMotion,green42} from './traffic41.js';
import {customCar} from './garage.js';
const metal='#465d64',gold='#eba736',glass='#9ddfee';
export const stamp=b=>[b.code,b.paint,b.finish,b.floors,!!b.construction,b.garden,b.pool,b.garage,b.lit,b.power,b.water,b.station,b.damage>35,JSON.stringify(b.moves),JSON.stringify(b.partitions)].join(':');
export function upgrade(b,inside,roof,outside){
 const upper=b.floors||0;
 for(const part of b.partitions||[]){
   const [x,z,r,a]=part;
   (inside.blocks??=[]).push(['#c69970',new T.Matrix4().makeRotationY(a*Math.PI/180).scale(new T.Vector3(r,2.3,.1)).setPosition(x,1.15,z)]);
 }
 const put=(dest,c,x,y,z,w,h,l)=>(dest.blocks??=[]).push([c,new T.Matrix4().makeScale(w,h,l).setPosition(x,y,z)]);
 let pad=(...args)=>put(inside,...args);
 if(b.power)pad('#dc983f',5.5,2.28,3,7,.044,.045);
 if(b.water)pad('#549cba',5.5,.12,2,7,.085,.085);
 if(b.power&&b.lit)pad('#fff2ac',5.5,2.32,3,.68,.08,.45);
 pad=(...args)=>put(outside,...args);
 if(b.garden){
   for(let j=1;j<10;j++){if(b.code[77+j]==='D')continue;pad('#507444',j+.5,.06,8.5,.98,.16,.75);pad(j%2?'#ffc64b':'#ec957a',j+.5,.32,8.5,.32,.42,.33);}
 }
 if(b.pool){pad('#ded6c8',.45,.04,4.5,.94,.15,4);pad('#56cde4',.45,.13,4.5,.78,.04,3.75);}
 if(b.garage){pad(metal,9.95,2.15,4,2.1,.14,4);for(const z of [2.15,5.86])pad(metal,10.8,1,z,.13,2.1,.13);}
 if(b.station){pad('#295766',1,.7,8,.6,1.45,.5);pad(b.station==='Tankstelle'?gold:'#8befae',1,1.21,8.28,.45,.32,.08);}
 if(b.damage>35)pad('#785949',4,1.6,7.63,.5,.19,.05);
 const color=['#dfa976','#a5775a','#7d929b','#efe9e4'][b.finish||0];
 if(upper){
   for(let i=0;i<b.code.length;i++){
     if('.X'.includes(b.code[i]))continue;
     const x=i%11+.5,z=Math.floor(i/11)+.5;
     put(roof,color,x,2.73+upper*rise/2,z,1,upper*rise,1);
     if('WG'.includes(b.code[i])){
       for(let j=0;j<upper;j++)if(i%2===0)put(roof,glass,x,4+j*rise,z,1.015,1.3,1.015);
     }
     put(roof,metal,x,2.77+upper*rise,z,1.02,.13,1.02);
   }
 }
 if(b.construction){
   const top=6+upper*rise;
   pad(gold,1,top/2,1,.28,top,.28);pad(gold,4,top,1,10,.23,.26);pad(metal,7,top-1.3,1,.04,2.6,.04);
   pad('#926940',7,top-2.55,1,1.5,.48,.65);
   for(let i=0;i<3;i++){
     const x=i*3+2,z=8.2;
     pad(gold,x,.42,z,1.75,.58,.7);
     pad(glass,x-.42,.97,z,.65,.57,.68);
     for(const k of [-.55,.55])pad('#24333c',x+k,.22,z,.38,.45,.85);
     if(i===0){pad(gold,x+.58,1.2,z,.12,1.45,.2);pad(gold,x+1,1.88,z,1.1,.15,.2);pad(metal,x+1.55,1.65,z,.38,.55,.46);}
     if(i===1)pad('#f1ece3',x+.42,1,z,.85,.86,.88);
     if(i===2)pad(metal,x+.43,.88,z,.88,.35,.84);
   }
 }
}
function vehicle(type){
 const g=new T.Group(),paint=['#eca332','#339b9d','#f2ede2','#bd5147'][type];
 if(type===2){
   box(g,paint,0,0,0,3.8,.52,.6);box(g,paint,-.3,0,0,.8,.14,4);box(g,'#4a738b',-1.5,.42,0,.62,.84,.12);
 }else{
   const w=[3.5,4.3,0,1.7][type];
   box(g,paint,0,.7,0,w,.85,1.03);box(g,'#7fbacc',0,1.24,0,w-.3,.48,.97);
   box(g,'#fff0ca',0,1.54,0,w-.3,.1,1.05);
   for(const side of [-1,1])for(const x of [-w*.3,w*.3])box(g,'#1d3040',x,.29,side*.49,.5,.52,.17);
 }
 return bake(g);
}
function commute(h){
 return h<7?0:h<8?h-7:h<17?1:h<18?h-16:0;
}
function windowRain(w,d,p,time){
 if(!(w.rain40>.12)){if(w.drops40)w.drops40.visible=false;return;}
 if(!w.drops40){
   const geom=new T.BufferGeometry();
   geom.setAttribute('position',new T.BufferAttribute(new Float32Array(384*3),3).setUsage(T.DynamicDrawUsage));
   const o=new T.LineSegments(geom,new T.LineBasicMaterial({color:0xd9f3ff,transparent:true,opacity:.6,depthWrite:false}));
   o.frustumCulled=false;w.root.add(o);w.drops40=o;
 }
 const o=w.drops40,pos=o.geometry.attributes.position;
 let n=0;
 for(const b of d.sites){
   if(Math.hypot(b.x+5-p.x,b.z+4-p.z)>17)continue;
   for(let i=b.code.indexOf('G');i>=0&&n<384;i=b.code.indexOf('G',i+1)){
     const cross=i%11>0&&'WGD'.includes(b.code[i-1])||i%11<10&&'WGD'.includes(b.code[i+1]);
     for(let j=0;j<8&&n<384;j++){
       const r=((j*37+i*13)%83)/100-.4,a=j%2?.052:-.052;
       const x=b.x+i%11+.5+(cross?r:a),z=b.z+Math.floor(i/11)+.5+(cross?a:r);
       const y=b.y+storey(b,p.y)*rise+2.2-((time*(.22+.03*j)+i+j*.27)%1.2);
       pos.setXYZ(n++,x,y,z);pos.setXYZ(n++,x,y-.1,z);
     }
   }
 }
 o.geometry.setDrawRange(0,n);pos.needsUpdate=true;o.visible=n>0;
}
export function streetLife(w,s,p,dt,time){
 const d=s.journey.district;if(!d?.soc)return;
 windowRain(w,d,p,time);
 const pool=w.transit40??=new Map(),used=new Set();
 for(const s of w.roads41?.signs||[]){
   if(Math.hypot(p.x-s.x,p.z-s.z)>44)continue;
   const id='sign'+s.x+','+s.z+'-'+s.kind+'-'+s.signal;
   let o=pool.get(id);
   if(!o){
     const g=new T.Group();
     if(s.kind===2){
       const ring=new T.Mesh(new T.TorusGeometry(.54,.06,5,24),new T.MeshStandardMaterial({color:'#fff3d8'}));
       ring.rotation.x=Math.PI/2;ring.position.y=.07;g.add(ring);
       box(g,'#579451',0,.06,0,.54,.13,.54);
     }
     if(s.kind===1)for(const k of [-1,1])box(g,'#ffeda0',0,.06,k*.44,1,.02,.05);
     if(s.kind===3)for(const k of [-1,1]){box(g,metal,0,.45,k*.65,1,.09,.09);box(g,metal,0,.2,k*.65,.09,.6,.09);}
     if(s.kind===4||s.kind===6){box(g,'#677780',0,2.45,0,1.1,.2,2.4);for(const k of [-1,1])box(g,metal,0,1.2,k*1.1,1,2.45,.16);}
     if(s.kind>=5){box(g,'#2b69b0',0,1.26,.89,.53,.52,.11);box(g,metal,0,.55,.89,.08,1.1,.08);box(g,'#ffffff',-.1,1.25,.96,.065,.32,.02);box(g,'#ffffff',0,1.34,.96,.22,.14,.02);}
     if(s.signal){box(g,metal,.73,1,.73,.08,2,.08);box(g,'#192c38',.73,1.95,.73,.32,.64,.32);}
     o=bake(g);
     if(s.signal){
       o.userData.bulbs=[];
       for(let i=0;i<4;i++){
         const lamp=new T.Mesh(new T.SphereGeometry(.092,6,5),new T.MeshBasicMaterial());
         lamp.position.set(.73+[.16,0,-.16,0][i],1.95,.73+[0,.16,0,-.16][i]);o.add(lamp);o.userData.bulbs.push(lamp);
       }
     }
     o.position.set(s.x+.5,(w.at(s.x,s.z)?.y??height(s.x+.5,s.z+.5))+.05,s.z+.5);if(!s.signal)o.rotation.y=s.axis*Math.PI/2;pool.set(id,o);w.root.add(o);
   }
   if(s.signal)o.userData.bulbs.forEach((m,i)=>m.material.color.set(green42(time,i%2)?'#5aff98':'#ff3531'));
   used.add(id);o.visible=true;
 }
 const draw=(id,a,b,type,phase,design)=>{
   if(!a||!b)return;
   let t=phase%2,back=t>1;if(back)t=2-t;
   const path=type===2?[]:pathFor(w,a,b,type);
   const drive=type===2?null:type===1||id==='sos'?travel(path,phase,type):roadMotion(w,d.soc,id,path,time,dt,phase,type);
   if(!drive&&type!==2)return;
   const x=drive?.x??a.x+5.5+t*(b.x-a.x),z=drive?.z??a.z+8.45+t*(b.z-a.z);
   if(Math.hypot(p.x-x,p.z-z)>70)return;
   let o=pool.get(id);
   if(!o){o=design&&customCar(design,'rover')||vehicle(type);
     if(id==='sos'){const beacon=new T.Mesh(new T.BoxGeometry(.42,.2,.35),new T.MeshBasicMaterial({color:0x248bff}));beacon.position.y=1.7;o.add(beacon);o.userData.beacon=beacon;}
     pool.set(id,o);w.root.add(o);}
   if(id==='sos')o.userData.beacon.visible=Math.floor(time*6)%2===0;
   used.add(id);o.visible=true;o.position.set(x,(type===2?height(x,z):drive.y??height(x,z))+(type===2?1+Math.max(22,((a.floors||0)+(b.floors||0))*rise+12)*Math.sin(t*Math.PI):.16),z);o.rotation.y=drive?.yaw??Math.atan2(a.z-b.z,b.x-a.x)+(back?Math.PI:0);
 };
 d.soc.lines.forEach((l,i)=>{
   const a=d.sites.find(o=>o.id===l.from),b=d.sites.find(o=>o.id===l.to);
   if(!a||!b)return;
   const route=pathFor(w,a,b,l.type);
   if(l.type!==2&&!route.length)return;
   for(const end of [a,b]){
     const start=end===a,stop=route.at(start?0:-1),next=route.at(start?1:-2);
     const x=l.type===2?end.x+5.5:stop.x+.5+(next.z-stop.z)*1.6,z=l.type===2?end.z+9.8:stop.z+.5-(next.x-stop.x)*1.6;
     if(Math.hypot(p.x-x,p.z-z)>70)continue;
     const key='stop'+end.id+':'+l.type;
     if(!pool.has(key)){
       const g=new T.Group(),wide=[2.4,5,6][l.type];
       box(g,'#808787',0,0,0,wide,.18,1.3);
       for(const side of [-1,1])box(g,metal,side*(wide/2-.15),1,0,.1,2,.1);
       box(g,['#eca332','#339b9d','#e9e6d5'][l.type],0,2,0,wide,.15,1.4);
       box(g,metal,0,.45,.2,wide*.65,.18,.45);
       if(l.type===2){
         box(g,metal,2,2,0,.6,4,.6);box(g,glass,2,4,0,1.5,.9,1.5);box(g,'#f1ece0',2,4.5,0,1.7,.12,1.7);
       }
       const o=bake(g);o.position.set(x,height(x,z),z);pool.set(key,o);w.root.add(o);
     }
     used.add(key);const platform=pool.get(key);platform.visible=true;
     platform.position.set(x,height(x,z),z);
     if(l.type!==2)platform.rotation.y=Math.atan2(stop.z-next.z,next.x-stop.x);
   }
   if(d.soc.incident&&l===d.soc.lines.find(o=>!o.blocked&&o.type===0))draw('sos',a,b,3,time*1.7);
   draw('line'+l.type+':'+i,a,b,l.type,l.type===2?time/9+i/5:time+i*3);
 });
 for(const b of d.sites){
   if(b.visitor||b.visit42)draw('tour'+b.id,{x:b.x-6,z:b.z+2},b,3,b.visitor?(30-b.visitor.left)/15:1-b.wait42/15);
   for(const f of b.families||[])if(f.car&&f.work&&!f.sick&&f.holiday!==d.months)draw('ride'+f.i,b,d.sites.find(o=>o.id===f.work),3,commute(w.clockHour40??12),f.design);
 }
 for(const [id,o] of pool)if(!used.has(id))o.visible=false;
 if(!w.light40){w.light40=new T.PointLight(0xffdd97,0,9);w.root.add(w.light40);}
 const local=atCity(w,p.x,p.z)?.site;
 if(!w.night42){w.night42=new T.PointLight(0xffbf82,0,7);w.root.add(w.night42);}
 const lamp=w.night42;
 lamp.intensity=0;
 if(local&&(w.clockHour40<6||w.clockHour40>=22)){
   const level=storey(local,p.y),bed=(local.plans?.[level]||local.code).indexOf('S');
   if(bed>=0){lamp.position.set(local.x+bed%11+.5,local.y+level*rise+1.84,local.z+Math.floor(bed/11)+.8);lamp.intensity=3.7;}
 }
 const l=w.light40,home=d.sites.find(b=>b.power&&b.lit&&Math.hypot(b.x+5-p.x,b.z+4-p.z)<8);
 l.intensity=home&&(home.kind!==0||w.clockHour40<22&&w.clockHour40>=6)?12:0;if(home)l.position.set(home.x+5.5,home.y+storey(home,p.y)*rise+2,home.z+4.5);
}
