import * as T from 'three';
import {rig} from './rig.js';
import {waterTypes,orbit50,distance} from './world50.js';
import {bakeStatic} from './performance.js';
const metal=0x425964,amber=0xe29b40,ice=0x76d6e8,cream=0xe8dbb4,red=0xbc583a,green=0x50aa86;
const shades=[0xb37b4f,0x86939d,0xd7a150,0x89dae1];
function mesh(g,geo,c,x,y,z){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:c===ice?.14:.64,metalness:c===metal?.5:.12,transparent:c===ice,opacity:c===ice?.45:1}));
 m.position.set(x,y,z);m.castShadow=c!==ice;m.receiveShadow=true;g.add(m);return m;
}
const box=(g,c,x,y,z,a,b,d)=>mesh(g,new T.BoxGeometry(a,b,d),c,x,y,z);
const disc=(g,c,x,y,z,r,h)=>mesh(g,new T.CylinderGeometry(r,r,h,20),c,x,y,z);
function build(o){
 const g=new T.Group(),rot=new T.Group();let machine;
 const k=o.kind;
 if(k==='part'){
   const {l,h,shape:n}=o,c=o.mat===3?ice:shades[o.mat];g.rotation.y=o.a;
   if(n===0)box(g,c,0,h/2,0,l,h,.14);
   if(n===1)for(let i=0;i<24;i++){
     const a=(i+.5)*Math.PI/24;
     box(g,c,Math.cos(a)*l/2,h/2,-Math.sin(a)*l/2,l*.068,h,.14).rotation.y=a+Math.PI/2;
   }
   if(n===2)for(const j of [-1,1])box(g,c,0,h/2,j*l/4,l,.14,Math.hypot(h,l/2)+.12).rotation.x=j*Math.atan2(h,l/2);
   if(n===3){
     disc(g,metal,0,h/2,0,.072,h);
     for(let i=0;i<24;i++){
       const a=(i+.5)*Math.PI/12-Math.PI,y=h*(i+1)/24;
       box(g,c,l*.25*Math.cos(a),y-.05,l*.25*Math.sin(a),l*.5,.1,l*.13).rotation.y=-a;
       if(i%2===0)disc(g,amber,l*.49*Math.cos(a),y+.33,l*.49*Math.sin(a),.03,.66);
     }
   }
   if(n>=4&&n<=6){
     for(const j of [-1,1])box(g,metal,j*l/2,h/2,0,.068,h,.15);
     box(g,c,0,h,0,l,.06,.15);rot.position.x=-l/2;
     if(n===6)for(let j=0;j<12;j++)box(rot,c,l/2,h*(j+.5)/12,0,l,h/12,.055);
     else{
       box(rot,n===5?ice:c,l/2,h/2,0,l,h,.069);
       box(rot,amber,l*.85,h*.46,.069,.14,.056,.07);
       if(n===5)box(rot,c,l/2,h/2,0,.048,h,.08);
     }
   }
   if(n===7||n===8||n===10){
     const d=n===10?1.05:.74;
     box(g,c,0,h,0,l,.13,d);
     for(const a of [-1,1])for(const b of [-1,1])box(g,c,a*l*.42,h/2,b*d*.39,.08,h,.08);
     if(n===8)box(g,c,0,h+.37,-.32,l,.74,.11);
     if(n===10){box(g,green,0,h+.14,0,l,.2,d);box(g,cream,-l*.35,h+.26,0,l*.22,.12,.86);}
   }
   if(n===9){for(const j of [-1,1])box(g,c,l*j/2,h/2,0,.08,h,.08);for(let i=.16;i<h;i+=.26)box(g,c,0,i,0,l,.05,.06);}
   if(n===11||n===13)box(g,c,0,h/2,0,l,h,l);
   if(n===12){
     box(rot,c,0,0,0,1.3,.12,1.3);
     for(const j of [-1,1]){box(g,metal,j*.73,h/2,0,.08,h,.08);box(g,amber,j*.6,h/2,0,.023,h,.023);}
     box(g,metal,0,h,0,1.65,.2,.26);disc(g,amber,0,h+.15,0,.19,.3);
   }
 }else if(k==='device'){
   const i=o.unit;
   if(i===5){
     box(rot,metal,0,0,0,1.4,.13,1.4);
     for(const j of [-1,1]){box(g,metal,j*.77,6,0,.09,12,.12);box(rot,amber,j*.63,.76,0,.055,.08,1.3);}
     for(let y=0;y<=12;y+=3)box(g,amber,.77,y,.08,.13,.14,.06);
   }else if(i>=6&&i<=7){
     disc(g,i===6?ice:amber,0,.71,0,.49,1.36);for(const y of [.08,1.35])disc(g,metal,0,y,0,.52,.12);
     disc(rot,i===6?0x298fba:cream,0,.6,0,.46,1.17);
   }else if(i===3){
     box(g,cream,0,.06,0,1,.12,1);box(g,ice,.5,1,0,.04,2,1);
     box(g,metal,0,1,-.44,.06,2,.06);disc(g,metal,0,1.99,-.2,.22,.065);
   }else if(i===2){
     box(g,cream,0,.48,0,1.45,.96,.72);box(g,metal,0,.96,0,1.5,.07,.77);
     for(const x of [-.38,.38])disc(g,red,x,1,0,.21,.025);
     box(g,metal,0,.45,.37,.85,.5,.03);
   }else if(i===4){
     for(let j=-4;j<=4;j++)box(g,cream,j*.115,.48,0,.085,.84,.26);
     box(g,metal,0,.38,0,1,.12,.13);
   }else{
     box(g,metal,0,.55,0,.16,1.1,.17);box(g,cream,0,1,0,i===8?.95:.4,.51,.23);
     box(rot,0x193749,0,1,.124,i===8?.88:.32,.39,.02);
     if(i===0)for(const x of [-.08,.08])disc(g,metal,x,1,.155,.044,.047).rotation.x=1.57;
     if(i===8)for(let j=0;j<4;j++)box(g,green,-.14,1.135-j*.077,.15,.44-.06*j,.023,.014);
   }
 }else if(k==='rig'){
   g.rotation.y=-(o.rot||0)*Math.PI/2;machine=rig(o.plan);machine.group.scale.setScalar(1.8);g.add(machine.group);disc(g,metal,0,0,0,.81,.08);
 }else if(waterTypes.includes(k)){
   const h=k==='tank'?3:1;
   for(const j of [-1,1])box(g,metal,j*.36,h*.5,0,.11,h,.15);
   if(k==='wheel'){
     rot.position.y=.76;
     for(let i=0;i<10;i++)box(rot,i%2?amber:cream,0,0,0,.11,1.42,.36).rotation.z=i*Math.PI/10;
   }else if(k==='gate'){
     box(g,metal,0,1.32,0,1,.1,.42);box(rot,amber,0,.53,0,.68,1,.23);
   }else{
     disc(g,k==='well'?cream:metal,0,h-.37,0,.52,.76);
     disc(g,ice,0,h+.022,0,.47,.065);
     for(const y of [h-.68,h-.06])disc(g,amber,0,y,0,.54,.085);
   }
 }else if(k==='club'){
   box(g,green,0,.04,0,5,.07,3);box(g,cream,0,.09,0,.05,.012,3);
   for(const j of [-1,1]){
     for(const side of [-1,1])box(g,cream,j*2.41,.37,side*.6,.07,.74,.07);
     box(g,cream,j*2.41,.74,0,.08,.07,1.26);
   }
   mesh(rot,new T.IcosahedronGeometry(.17,1),cream,0,.24,0);
 }else if(k==='park'){
   rot.position.y=2.3;
   for(const j of [-1,1])box(g,metal,j*.54,1.15,-.25,.13,2.64,.16).rotation.z=j*.45;
   for(let i=0;i<12;i++){
     const a=i*Math.PI/6;
     box(rot,cream,0,0,0,3.7,.055,.055).rotation.z=a;
     box(rot,[amber,green,red][i%3],Math.cos(a)*1.8,Math.sin(a)*1.8,.15,.44,.33,.43);
   }
 }else{
   const roof=({shop:green,cafe:red,cinema:metal,watch:0x3486ba,dealer:amber})[k]||0x6e7b86;
   box(g,cream,0,1,0,3.1,2,2.4);box(g,roof,0,2.1,0,3.4,.24,2.7);
   box(g,metal,0,.81,1.22,.69,1.62,.1);
   for(const j of [-1,1])box(g,0x337586,j*.93,1.17,1.22,.88,.91,.07);
   if(k==='cafe'||k==='shop')for(let i=0;i<10;i++)box(g,i%2?roof:cream,(i-4.5)*.32,1.79,1.51,.32,.1,.74).rotation.x=.32;
   if(k==='cinema')box(g,0xa9cdf0,0,1.27,1.32,2.6,1.34,.06);
   if(k==='jail')for(let i=-6;i<=6;i++)box(g,metal,i*.22,.98,1.34,.04,1.95,.04);
   if(k==='law')for(const x of [-1.3,-.52,.52,1.3])disc(g,cream,x,1,1.39,.094,2);
   if(k==='shop')for(let j=0;j<5;j++)box(g,amber,1.6+.05*j,.3,1.56,.18,.52,.04);
 }
 g.add(rot);g.position.set(o.x,o.y,o.z);
 if(!machine)bakeStatic(g,[rot]);
 return {g,rot,machine};
}
export function draw50(w,s,p,time,dt){
 const v=s.journey.world50,cache=w.draw50??=new Map(),visible=new Set();
 const add=(key,init)=>{
   visible.add(key);
   if(!cache.has(key)){const o=init();cache.set(key,o);w.root.add(o.g);}
   return cache.get(key);
 };
 if(v)for(const o of v.items){
   const key=o.id+'-'+o.kind+'-'+o.x+'-'+o.z;
   if(distance(o,p)>105)continue;
   const {g,rot,machine}=add(key,()=>build(o));
   g.visible=true;
   if(o.kind==='part'){
     g.scale.y=o.ruin?.075:1;
     if(o.shape===13)g.scale.x=g.scale.z=.983+.017*(o.cure||0)/60;
   }
   if(o.unit===5)rot.position.y=o.lift||0;
   if(o.unit===6||o.unit===7)rot.scale.y=Math.max(.01,o.store/(o.unit===6?8:10));
   if(o.unit===1||o.unit===8)rot.children[0].material.emissive.setHex(o.active&&o.powered?0x36b393:0);
   if(o.unit===1&&o.active&&o.powered&&distance(o,p)<10){
     const light=add('light60',()=>({g:new T.PointLight(0xffdb89,10,8)}));light.g.position.set(o.x,o.y+1.8,o.z);
   }
   if(machine){
     g.userData.phase=T.MathUtils.damp(g.userData.phase??o.phase,o.phase,9,dt);
     machine.animate(g.userData.phase,o.running,o.vm?.pixels);
     if(o.flex)for(const n of machine.nodes)if(n.p.kind==='feder')n.g.scale.y+=o.flex;
     if(o.plan.parts.some(q=>q.kind==='fuss')){machine.group.position.x=o.stride||0;machine.group.position.y=.13*Math.abs(Math.sin(o.phase*6.28));}
   }
   if(o.kind==='part'){
     if(o.shape===6)rot.scale.y=T.MathUtils.damp(rot.scale.y,o.open?.07:1,8,dt);
     if([4,5].includes(o.shape))rot.rotation.y=T.MathUtils.damp(rot.rotation.y,o.open?1.55:0,8,dt);
     if(o.shape===12)rot.position.y=o.lift||0;
   }
   if(o.kind==='wheel')rot.rotation.z+=dt*(o.flow||0)*3;
   if(o.kind==='gate')rot.position.y=T.MathUtils.damp(rot.position.y,o.active?.81:0,6,dt);
   if(o.kind==='park'&&o.active)rot.rotation.z=time*.28;
   if(o.kind==='club'&&o.active)rot.position.x=Math.sin(time)*1.85;
   const to=o.to&&v.items.find(t=>t.id===o.to);
   if(to){
     const link=add('pipe'+key+'-'+to.id,()=>{
       const a=new T.Vector3(o.x,o.y+.44,o.z),b=new T.Vector3(to.x,to.y+.44,to.z);
       const g=new T.Mesh(new T.CylinderGeometry(.09,.09,a.distanceTo(b),8),new T.MeshStandardMaterial({color:0x44899d}));
       g.position.lerpVectors(a,b,.5);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return {g};
     });
     link.g.material.color.set(o.flow>0?ice:metal);
   }
 }
 for(const [id,o] of cache)if(!visible.has(id)){
   o.machine?.dispose();o.machine?.group.removeFromParent();o.g.removeFromParent();
   o.g.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();}});
   cache.delete(id);
 }
}
