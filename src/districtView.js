import {plan42,night42} from './living42.js';
import {atCity,rise,storey,railing,liftPanel} from './storeys.js';
import {stamp,upgrade} from './urban40.js';
import * as T from 'three';
const windowLight=new T.MeshBasicMaterial();
const cube=new T.BoxGeometry(),material=new T.MeshStandardMaterial({roughness:.81});
function box(g,c,x,y,z,w,h,d){
 (g.blocks??=[]).push([c,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)]);
}
function bake(g){
 if(!g.blocks)return;
 const m=new T.InstancedMesh(cube,material,g.blocks.length);
 g.blocks.forEach(([c,t],i)=>{m.setColorAt(i,new T.Color(c));m.setMatrixAt(i,t);});
 m.castShadow=m.receiveShadow=true;g.add(m);delete g.blocks;
}
import {person} from './villagers.js';
import {indexSites,W} from './district.js';
export const paints=[['Sandstein','#ead3ab','#a14f40'],['Fjord','#8abfc7','#365879'],['Salbei','#99b69b','#254c48'],['Kreide','#eee8de','#484154']];
export function model(b){
 const root=new T.Group(),roof=new T.Group(),walls=new T.Group(),inside=new T.Group();
 const snow=new T.Group(),glow=new T.Group();
 const [,original,tile]=paints[b.paint]||paints[0],wood='#8d5838',oak='#c49053';
 const wall=[original,'#a87a52','#87939a','#efe7df'][b.finish||0];
 root.position.set(b.x,b.y,b.z);root.add(roof,walls,inside);root.userData.roof=roof.uuid;root.userData.site=b;
 for(let i=0;i<b.code.length;i++){
   const k=b.code[i];if(k==='.'||k==='X')continue;
   const x=i%W+.5,z=Math.floor(i/W)+.5;
   const move=b.moves?.[i];
   const put=(c,y,w,h,d,dx=0,dz=0,parent=inside)=>{
     if(!move||parent!==inside||y<0)return box(parent,c,x+dx,y,z+dz,w,h,d);
     const [ox,oz,degrees]=move,rot=degrees*Math.PI/180;
     const mat=new T.Matrix4().makeRotationY(rot).scale(new T.Vector3(w,h,d));
     mat.setPosition(x+ox+dx*Math.cos(rot)+dz*Math.sin(rot),y,z+oz+dz*Math.cos(rot)-dx*Math.sin(rot));
     (inside.blocks??=[]).push([c,mat]);
   };
   put((i%2)?'#c4a27d':'#c9ab87',-.34,1,.68,1);
   const top=(b.floors||0)*rise;
   box(snow,0xe8f4fa,x,top+(top?2.85:2.77),z,1.005,.065,1.005);
   if(k==='G'){
     const along=i%W>0&&'WGD'.includes(b.code[i-1])||i%W<W-1&&'WGD'.includes(b.code[i+1]);
     for(let j=0;j<=(b.floors||0);j++)for(const side of [-1,1]){
       const off=side*(j?.52:.06);
       box(glow,0xffcf75,x+(along?0:off),1.5+j*rise,z+(along?off:0),along?.78:.025,1.19,along?.025:.78);
     }
   }
   put(tile,2.64,1.006,.22,1.006,0,0,roof);
   if(k==='D'&&b.floors){
     put('#236361',.012,.97,.022,.97);
     put('#ffe090',.029,.68,.014,.075);
     put('#ffe090',.029,.075,.014,.68);
   }
   if('WGD'.includes(k)){
     const cross=i%W>0&&'WGD'.includes(b.code[i-1])||i%W<W-1&&'WGD'.includes(b.code[i+1]);
     const panel=(c,y,w,h,d,dx=0)=>cross?put(c,y,w,h,d,dx,0,walls):put(c,y,d,h,w,0,dx,walls);
     const corner=cross&&('WGD'.includes(b.code[i-W])||'WGD'.includes(b.code[i+W]));
     if(corner)put(wood,1.27,.22,2.54,1,0,0,walls);
     panel(wood,2.39,1,.3,.25);
     if(k==='W')panel(wall,1.12,1,2.24,.2);
     if(k==='G'){panel(wall,.41,1,.82,.2);panel('#81c5db',1.53,.97,1.42,.08);panel('#fff2cc',1.53,.06,1.42,.14);panel(wood,.84,1,.08,.32);}
     if(k!=='W')for(const j of [-1,1])panel(wood,1.13,.09,2.26,.23,j*.455);
   }
   if(k==='T'||k==='C'){
     const y=k==='T'?.76:.44,l=k==='T'?.86:.54;
     put(k==='T'?oak:'#497f85',y,l,.09,l);
     for(const dx of [-1,1])for(const dz of [-1,1])put(wood,y/2,.065,y,.065,dx*l*.39,dz*l*.39);
     if(k==='C')put('#487378',.71,.54,.55,.08,0,.23);
   }
   if(k==='B'){put(wood,1.06,.12,2,.13);put(wood,1.43,.96,.98,.15);put('#1d5353',1.43,.88,.9,.18);for(let n=0;n<3;n++)put('#e5f2d8',1.6-.14*n,.52-n*.08,.023,.19);}
   if(k==='R'){put(wood,.92,.94,1.84,.4);for(let n=0;n<4;n++)for(let j=0;j<5;j++)put([tile,'#c2ae70','#538591'][(j+n)%3],.3+n*.4,.13,.29,.49,j*.16-.32);}
   if(k==='S'){put(wood,.2,.86,.4,.99);put('#b6d8df',.47,.82,.16,.95);put('#fff9df',.59,.67,.13,.28,0,-.3);}
   if(k==='L'){put(wood,.8,.08,1.6,.08);put('#ffe4a0',1.65,.38,.44,.38);}
   if(k==='P'){put('#b46043',.2,.45,.4,.45);for(let j=0;j<3;j++)put('#49875b',.59+j*.2,.62-j*.14,.31,.62-j*.14);}
   if(k==='K'||k==='A'){put(wood,.45,.94,.9,.7);put('#dad8c6',.93,.99,.08,.8);if(k==='K')for(const j of [-1,1])put('#434353',.99,.29,.04,.29,.21*j);}
 }
 const lower=new T.Group(),outside=b.floors?new T.Group():inside;
 if(b.floors)root.add(lower,outside);
 upgrade(b,inside,roof,outside);
 for(let level=0;level<b.floors;level++){
   for(let i=0;i<b.code.length;i++)if('WGD'.includes(b.code[i])){
     const x=i%11+.5,z=Math.floor(i/11)+.5,y=level*rise;
     box(lower,wall,x,y+rise/2,z,1,rise,1);
     if(b.code[i]!=='W')box(lower,'#70a5b9',x,y+1.42,z,1.012,1.37,1.012);
     box(lower,wood,x,y+rise-.105,z,1.03,.21,1.03);
   }
 }
 lower.userData.perLevel=(lower.blocks?.length||0)/(b.floors||1);
 for(const g of root.children)bake(g);
 bake(snow);bake(glow);
 if(glow.children.length)glow.children[0].material=windowLight;
 roof.add(snow,glow);snow.name='snow70';glow.name='lit70';
 lower.children[0]?.computeBoundingSphere();return root;
}
function dispose(o){o.removeFromParent();o.traverse(m=>{if(m.isInstancedMesh)m.dispose();else if(m.isMesh&&m.geometry!==cube)m.geometry.dispose();else if(m.isMesh)m.material.dispose();});}
export function drawDistrict(w,s,p,dt){
 const d=s.journey.district;if(!d&&!w.districtModels)return;
 const models=w.districtModels??=new Map(),actors=w.districtActors??=new Map();
 if(w.currentDistrict!==d||w.districtDirty){
   w.currentDistrict=d;w.districtDirty=false;
   indexSites(w,d);
   for(const [id,o] of models)if(!d?.sites.some(b=>b.id===id&&stamp(b)===o.userData.key)){dispose(o);models.delete(id);}
   for(const b of d?.sites||[])if(!models.has(b.id)){
     const o=model(b);o.userData.key=stamp(b);w.root.add(o);models.set(b.id,o);
   }
   for(const [id,o] of actors)if(!d?.people?.some(t=>t.key===id)){dispose(o.g);actors.delete(id);}
 }
 for(let o of models.values()){
   const dx=Math.abs(p.x-o.position.x-5.5),dz=Math.abs(p.z-o.position.z-4.5);
   o.visible=dx<80&&dz<80;
   const b=o.userData.site,near=dx<=6&&dz<=5&&p.y<b.y+rise*((b.floors||0)+1);
   const n=near?storey(b,p.y):0;
   const plan=plan42(b,n);
   if(o.userData.shown!==plan&&plan!==(o.userData.shown??b.code)){
     dispose(o);o=model({...b,code:plan});o.userData.site=b;o.userData.shown=plan;o.userData.key=stamp(b);models.set(b.id,o);w.root.add(o);
   }
   o.children[0].visible=!near;
   if(o.visible&&!near){
     const layer=o.children[0],snow=layer.getObjectByName('snow70'),glow=layer.getObjectByName('lit70');
     const amount=s.journey.world50?.snow||0;
     if(snow){snow.visible=amount>.06;snow.position.y=amount*.12;}
     if(glow)glow.visible=!!b.power&&!!b.lit&&(w.clockHour40>=18||w.clockHour40<6);
   }
   o.children[1].position.y=o.children[2].position.y=n*rise;
   const lower=o.children[3];if(!lower)continue;lower.visible=n>0;
   if(n&&lower.children.length)lower.children[0].count=n*lower.userData.perLevel;
 }
 const pupils=w.pupils50??=[];
 let used=0;
 if(d&&(w.clockHour40??12)>=8&&(w.clockHour40??12)<15){
   let left=Math.min(24,d.places||0,d.sites.reduce((n,b)=>n+(b.families||[]).reduce((m,f)=>m+(f.kids||0),0),0));
   for(const b of d.sites){
     if(!left||b.kind!==1||!d.staff.some(a=>a.active&&a.id===b.id)||Math.hypot(b.x+5-p.x,b.z+4-p.z)>33)continue;
     for(let i=0;i<b.code.length&&left>0;i++)if(b.code[i]==='C'){
       let t=pupils[used];
       if(!t){t=person(used+5,false);pupils.push(t);w.root.add(t.g);}
       const move=b.moves?.[i]||[0,0,0];
       t.g.visible=true;t.g.scale.setScalar(.68);t.g.rotation.y=1.57+move[2]*Math.PI/180;
       t.g.position.set(b.x+i%11+.5+move[0],b.y+.05,b.z+Math.floor(i/11)+.5+move[1]);
       t.armL.root.rotation.z=.85+.15*Math.sin(performance.now()*.005+used);
       t.legL.root.rotation.z=t.legR.root.rotation.z=1.12;
       used++;left--;
     }
   }
 }
 for(let i=used;i<pupils.length;i++)pupils[i].g.visible=false;
 for(const a of d?.people||[]){
   let t=actors.get(a.key);
   if(!t){t=person(+a.key.slice(1)+(a.key[0]==='t'?11:1),false);actors.set(a.key,t);w.root.add(t.g);t.g.position.fromArray(a.xyz);}
   if(w.riding60?.has(a.key)){t.g.visible=false;continue;}
   const q=t.g.position,[x,y,z]=a.xyz,dist=Math.hypot(x-q.x,z-q.z);
   const hour=w.clockHour40??12;
   const atWork=a.key.startsWith('t');
   const resident=atWork?null:atCity(w,x,z)?.site?.families?.find(f=>'h'+f.i===a.key);
   const away=atWork?(hour<8||hour>=17):(resident?.holiday===d.months||hour>=7&&hour<18&&resident?.work);
   const home=atCity(w,x,z)?.site;
   const level=a.level||0;
   const resting=!atWork&&home&&a.bed>=0&&resident?.holiday!==d.months&&(night42(hour)||resident?.sick);
   t.g.userData.asleep=!!resting; t.g.scale.setScalar(resting?.84:1);
   for(const eye of t.eyes)eye.scale.y=resting?.08:1;
   if(resting){
     const j=a.bed,move=home.moves?.[j]||[0,0,0];
     const angle=move[2]*Math.PI/180;
     t.g.visible=Math.hypot(p.x-x,p.z-z)<38&&storey(home,p.y)===level;

     t.g.rotation.set(0,angle,0);
     t.g.rotateX(-Math.PI/2);t.g.rotateY(-Math.PI/2);
     q.set(home.x+j%11+.5+move[0]+Math.sin(angle)*.53,home.y+level*rise+.68+Math.sin(performance.now()*.002)*.008,home.z+Math.floor(j/11)+.5+move[1]+Math.cos(angle)*.53);
     for(const limb of [t.legL,t.legR,t.armL,t.armR])limb.root.rotation.z=0;
     if(!t.blanket){
       const m=new T.Mesh(cube,new T.MeshStandardMaterial({color:'#377787',emissive:'#0d2428'}));
       m.scale.set(.29,.82,.8);m.position.set(.135,.44,0);t.g.add(m);t.blanket=m;
     }
     t.blanket.visible=true;t.head.rotation.y=.16;continue;
   }
   if(t.blanket)t.blanket.visible=false;
   t.g.rotation.x=0;t.g.rotation.z=0;
   q.y=y+level*rise;
   if(home?.floors){

     q.y=home.y+level*rise;
     if(atCity(w,p.x,p.z)?.site===home&&level!==storey(home,p.y)){t.g.visible=false;continue;}
   }
   t.g.visible=!away&&Math.hypot(p.x-x,p.z-z)<38;
   if(!t.g.visible||dist>1.5)q.set(x,home?.floors?q.y:y,z);
   else if(dist>.01){t.g.rotation.y=Math.atan2(q.z-z,x-q.x);q.x+=(x-q.x)*Math.min(1,1.4*dt/dist);q.z+=(z-q.z)*Math.min(1,1.4*dt/dist);}
   const swing=dist>.03?Math.sin(performance.now()*.01)*.37:0;
   t.legL.root.rotation.z=swing;t.legR.root.rotation.z=-swing;
   const work=a.key.startsWith('t')&&dist<.04;
   t.armR.root.rotation.z=work?.75+Math.sin(performance.now()*.006)*.28:-swing;
   t.armL.root.rotation.z=work?.48:swing;
   t.head.rotation.y=Math.sin(performance.now()*.001+Number(a.key.slice(1)))*.23;
 }
}
