import {dress} from './parts19.js';
import {animateHeavy} from './build170.js';
import {suspension202} from './living202.js';
import * as T from 'three';
import {trailer} from './scenery36.js';
import {chassis,fleet,spin,fly} from './fleet.js';
import {drivePower,mount} from './projects.js';
import {rig} from './rig.js';
import {customCar,supported} from './garage.js';
import {box,bake} from './workshop.js';
import {height} from './terrain.js';
import {DIRS} from './data.js';
import {fish,rabbit} from './animals.js';

export const landmarks=[
 ['dorf',-89,-24,'Bergdorf'],['vulkan',37,88,'Vulkan'],['labor',109,-3,'Labor'],
 ['archiv',109,-5.6,'LUMA-Archiv'],['schatz',87,-9,'Schatzkammer'],['truhe',104,9,'Schatzkammer']
];
const stages=[
 ['dorf','Mira · Hütten sichern · 8 Holz, 4 Stein',{holz:8,stein:4},{nahrung:6},'Mira: „Danke! Bring uns noch vier Portionen Nahrung.“'],
 ['dorf','Noah · Vorräte bringen · 4 Nahrung',{nahrung:4},{kupfer:6,glas:2},'Noah: „Im Süden am Vulkan liegt der Basaltkern für den Generator.“'],
 ['vulkan','Basaltkern am Kraterrand bergen',{}, {gold:2},'LUMA: „Kern gesichert. Das Labor liegt in der östlichen Kammer des Ostbergs.“'],
 ['labor','Generator reparieren · Basaltkern, 4 Kupfer, 2 Glas',{kupfer:4,glas:2},{},'Notstrom aktiv. Die Schleuse öffnet sich. Lies das Archiv im Labor.'],
 ['archiv','Logbuch 01 öffnen',{}, {},'Log 01 · Das Magnetfeld brach zusammen. Wir schlossen die Stahltore, als der Himmel grün wurde.'],
 ['archiv','Logbuch 02 öffnen',{}, {chip:3,kristall:6},'LUMA: „Ich erinnere mich. Ich habe die Kapsel gestartet, um euch zu retten. Die anderen leben im Bergdorf.“']
];
export const objective=s=>stages[s.step||0]?.[1]||'Archiv geborgen · LUMA erinnert sich';
export function resolveJourney(s,key,id,inv){
 const step=s.step||0;
 let cost={},reward={},message='',advance=false;
 if(key==='schatz'||key==='truhe'){
   if(s[key])return {error:'Die Truhe ist leer.'};
   s[key]=true;reward={gold:3,kristall:2};message='Schatz geborgen · 3 Gold und 2 Kristalle';
 }else if(key==='gehege'){
   const n=s.pens?.[id]||0;
   if(n>=5)return {error:'Das Gehege ist voll.'};
   cost={nahrung:n<2?2:3};message=n<2?'Ein Hase ist jetzt zahm.':'Nachwuchs im Gehege!';
 }else{
   const next=stages[step];
   if(!next||next[0]!==key)return {error:objective(s)};
   [, ,cost,reward,message]=next;advance=true;
 }
 if(Object.entries(cost).some(([k,v])=>!(inv[k]>=v)))return {error:'Es fehlt Material · '+(key==='gehege'?cost.nahrung+' Nahrung':objective(s))};
 if(advance)s.step=step+1;
 if(key==='gehege'){s.pens??={};s.pens[id]=(s.pens[id]||0)+1;}
 return {cost,reward,message};
}

const wood='#98613a',stone='#68727b',rust='#b54d39',light='#c4d3d0',mint='#59eee1',amber='#ffbd42',dark='#253141';
export function carModel(id){return chassis(id,box,bake);}
export function raw19(type,design){
 return (design&&customCar(design,type))||(fleet[type]?chassis(type,box,g=>g):vehicle(type==='schiene',true));
}
export function detailed19(type,design,code){
 const g=dress(raw19(type,design),code);
 g.userData.factor??=fleet[type]?.[2]??(type==='schiene'?2:1.55);
 return g;
}
export function vehicle(train,raw=false){
 const g=new T.Group();
 box(g,train?dark:wood,0,.1,0,1.65,.21,.82);
 for(const side of [-1,1]){
   box(g,train?rust:wood,0,.32,.42*side,1.68,.34,.09);
   box(g,train?amber:wood,.84*side,.32,0,.1,.4,.87,train?0:-side*.42);
   if(train)for(const x of [-.5,.5]){
     const wheel=new T.Mesh(new T.CylinderGeometry(.19,.19,.1,10),new T.MeshStandardMaterial({color:dark}));
     wheel.rotation.x=1.57;wheel.position.set(x,0,side*.37);g.add(wheel);
   }
   else box(g,light,0,.35,side*.56,1.36,.06,.13,.23);
 }
 if(train){box(g,dark,.53,.6,0,.42,.55,.64);box(g,amber,.53,1,0,.18,.5,.18);box(g,dark,.53,1.28,0,.25,.1,.25);}
 if(train){
   for(const side of [-1,1]){
     for(const x of [-.5,.5])box(g,amber,x,0,.435*side,.102,.102,.034);
     box(g,light,0,.31,.474*side,1.6,.04,.026);
     box(g,dark,-.59,.78,side*.338,.062,.62,.062);
     box(g,dark,-.062,.78,side*.338,.062,.62,.062);
   }
   box(g,rust,-.32,1.103,0,.88,.11,.99);
   box(g,mint,.752,.702,0,.05,.141,.21);
 }else{
   for(const x of [-.51,0,.51])box(g,'#d79f63',x,.37,0,.22,.067,.796);
   for(const s of [-1,1])box(g,amber,0,.5,s*.42,1.686,.048,.097);
 }
 return raw?g:bake(g);
}
export function expedition(scene,world,state){
 const outside=new T.Group(),cave=new T.Group();cave.visible=false;scene.add(outside,cave);
 const make=(parent,x,z)=>{
   const g=new T.Group();g.position.set(x,height(x,z),z);parent.add(g);return g;
 };

 // Local vegetation shares two meshes per biome.
 for(const desert of [true,false]){
   const patch=new T.Group();
   const shape=desert?new T.CylinderGeometry(.12,.16,1.65,7):new T.CylinderGeometry(.15,.26,3.4,8);
   const trunks=new T.InstancedMesh(shape,new T.MeshStandardMaterial({color:desert?'#768843':'#825234'}),65);
   const leaves=new T.InstancedMesh(desert?new T.CylinderGeometry(.08,.08,.68,6):new T.OctahedronGeometry(1),new T.MeshStandardMaterial({color:desert?'#90a451':'#2d9147',flatShading:true}),455);
   const dummy=new T.Object3D();let count=0,k=0;
   function put(mesh,index,x,y,z,rx,ry,rz,w,h,d){
     dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);
   }
   for(let i=0;i<160&&count<65;i++){
     const x=desert?53+25*Math.sin(i*34.3):-78+20*Math.sin(i*14.8),z=desert?-67+19*Math.cos(i*8.21):30+23*Math.cos(i*4.68);
     const y=height(x,z);
     if(y<.4||y>4||world.nodeTiles.has(Math.floor(x)+','+Math.floor(z)))continue;
     const h=desert?1.65:3.4;
     put(trunks,count++,x,y+h/2-.08,z,0,0,0,1,1,1);
     if(desert){
       for(const sign of [-1,1])put(leaves,k++,x+.23*sign,y+1+.19*sign,z,0,0,-sign*.52,1,1,1);
     }else for(let j=0;j<7;j++){
       const a=i+j*.898;
       put(leaves,k++,x+.86*Math.cos(a),y+3.34,z-.86*Math.sin(a),0,a,-.34+.17*Math.cos(j),1.32,.17,.45);
     }
   }
   trunks.count=count;leaves.count=k;patch.add(trunks,leaves);outside.add(patch);
 }

 const lab=make(cave,109,-5);
 box(lab,dark,0,.04,0,3.6,.22,3.6);
 for(const s of [-1,1]){
   box(lab,stone,s*1.71,1.21,0,.17,2.55,3.55);
   box(lab,light,s*1.27,1.2,1.7,.88,2.48,.13);
   box(lab,mint,s*1.55,2.28,0,.12,.08,3.4);
 }
 box(lab,stone,0,1.21,-1.72,3.54,2.52,.15);const labRoof=box(lab,light,0,2.52,0,3.67,.15,3.67,0,'roof');
 const gate=box(lab,rust,0,1.22,1.7,1.75,2.44,.14,0,'lock');
 box(lab,dark,0,.54,-1.12,2,1,.62);
 const screen=box(lab,mint,0,1.39,-1.3,1.48,.68,.11,0,'screen');
 screen.material=new T.MeshBasicMaterial({color:mint});
 for(let i=0;i<4;i++)box(lab,amber,-.6+i*.38,1.06,-.91,.16,.05,.13);
 bake(lab);
 const chests=[];
 for(const [key,x,z] of landmarks.slice(4)){
   const g=make(cave,x,z);chests.push([key,g]);
   box(g,wood,0,.38,0,1.3,.75,.84);box(g,amber,0,.62,0,1.34,.1,.89);
   for(const i of [-1,1])box(g,amber,.43*i,.38,0,.09,.81,.91);bake(g);
 }
 // The roof lifts out of the view when the camera enters the room.
 const falls=make(outside,98,-25.8);falls.visible=false;
 const streams=[];
 for(let i=0;i<13;i++){
   const o=box(falls,mint,(i-6)*.39,4,0,.43,9,.21,0,'stream');
   o.material=new T.MeshBasicMaterial({color:i%2?'#9cdded':'#51afc9',transparent:true,opacity:.48,depthWrite:false});
   streams.push(o);
 }
 const spray=new T.InstancedMesh(new T.IcosahedronGeometry(.14),new T.MeshBasicMaterial({color:'#dcffff'}),64);falls.add(spray);
 const matrix=new T.Matrix4();
 const school=Array.from({length:15},(_,i)=>{
   const f=fish();outside.add(f);f.scale.setScalar(1.4);return f;
 });
 let previousPools,poolMesh;
 const poolWater=new T.MeshStandardMaterial({color:'#409eb9',transparent:true,opacity:.82,roughness:.19});
 const poolGeometry=new T.BoxGeometry(1.01,1,1.01);
 function refreshPools(){
   if(world.pools===previousPools)return;
   previousPools=world.pools;
   if(poolMesh){outside.remove(poolMesh);poolMesh.dispose();poolMesh=null;}
   if(!world.pools?.size)return;
   poolMesh=new T.InstancedMesh(poolGeometry,poolWater,world.pools.size);
   let i=0;
   for(const [tile,h] of world.pools){
     const [x,z]=tile.split(',').map(Number);
     poolMesh.setMatrixAt(i++,matrix.makeScale(1,h,1).setPosition(x+.5,h/2,z+.5));
   }
   outside.add(poolMesh);
 }
 const penAnimals=new Map();
 const train=vehicle(true),boat=vehicle(false);scene.add(train,boat);train.visible=boat.visible=false;
 const camp=make(outside,3.5,2.5);camp.visible=false;
 for(const s of [-1,1])box(camp,wood,.56*s,.46,0,.064,.96,.06);
 box(camp,dark,0,.91,0,1.35,.05,.05);
 const roast=box(camp,'#b75e39',0,.91,0,.59,.29,.24,0,'roast');bake(camp);
 let wagon=null,cart=null,active=null,engine=null,baseSpeed=1,shaft=0;const cars=new Map();
 function ride(p,b){
   p.air170=null;p.last170=null;p.kmh170=0;
   if(p.vehicle){
     engine?.dispose();engine=null;
     if(wagon){wagon.removeFromParent();wagon.traverse(o=>o.geometry?.dispose());wagon=null;}
     if(active){active.visible=false;if(p.design||p.detail19)scene.remove(active);active=null;}
     p.detail19=null;p.design=null;p.factor=null;
     const parked=p.garage?.obj.getObjectByName('parked');if(parked)parked.visible=true;
     if(world.loan70?.driver===p){world.loan70=null;p.loan70=null;}
     p.vehicle=null;p.garage=null;cart=null;p.alt=0;return;
   }
   p.vehicle=b.type;
   p.detail19=state.journey.details19?.[b.id];
   if(p.detail19){
     p.garage=b;p.alt=0;p.design=state.journey.designs?.[b.id];
     active=detailed19(b.type,p.design,p.detail19);
     const parked=b.obj.getObjectByName('parked');if(parked)parked.visible=false;
     scene.add(active);p.factor=active.userData.factor;
   }else if(['schiene','bootshaus'].includes(b.type)&&state.journey.designs?.[b.id]){
     p.garage=b;p.design=state.journey.designs[b.id];active=customCar(p.design,b.type);
     if(active){scene.add(active);p.factor=active.userData.factor;}
   }else if(fleet[b.type]){
     p.garage=b;p.alt=0;
     b.obj.getObjectByName('parked').visible=false;
     if(!cars.has(b.type)){const model=carModel(b.type);cars.set(b.type,model);scene.add(model);}
     p.design=supported.includes(b.type)?state.journey.designs?.[b.id]:null;
     active=p.design&&customCar(p.design,b.type);
     if(active){scene.add(active);p.factor=active.userData.factor;}
     else active=cars.get(b.type);
     active.visible=true;
   }
   if(active&&b.type==='rover'&&state.journey.trailers?.[b.id]){
     wagon=trailer(state.journey.trailers[b.id],state.journey.details19?.['wagon'+b.id]);active.add(wagon);
   }
   const d=mount(state,b);
   if(active&&p.design&&d){
     engine=rig(d.plan);engine.group.scale.setScalar(.56);engine.group.position.set(-.46,.45,0);active.add(engine.group);
     baseSpeed=p.factor;
   }
   p.pos.set(b.x+.5,b.y+.4,b.z+.5);p.vy=0;
   if(b.type==='schiene')cart={b,progress:0};
 }
 function travel(p,dt){
   if(engine){
     const d=mount(state,p.garage);
     p.factor=baseSpeed*drivePower(d,world.remote?0:dt,p.speed||0);
     const on=p.factor>baseSpeed;
     if(on)shaft+=dt*p.speed;
     engine.animate(shaft,on);
   }
   if(!cart)return;
   const {b}=cart,[dx,dz]=DIRS[b.rot],next=world.at(b.x+dx,b.z+dz);
   if(next?.type!=='schiene'||world.at(b.x,b.z)!==b){ride(p);return;}
   cart.progress+=dt*(p.factor?Math.min(10,3*p.factor):6);
   const t=Math.min(1,cart.progress);
   p.pos.x=b.x+.5+dx*t;p.pos.z=b.z+.5+dz*t;p.face=Math.atan2(-dz,dx);
   if(t>=1)cart={b:next,progress:cart.progress-1};
 }
 return {
 ride,travel,
 blocked(x,z){
   if(!cave.visible)return false;
   const a=Math.abs(x-109),b=z+5;
   if(a>1.95||Math.abs(b)>1.95)return false;
   return a>1.48||b< -1.46||(b>1.46&&(a>.68||!(state.journey.step>=4)));
 },
 target(p,env){
   if(p.vehicle)return {key:'exit',text:p.vehicle==='panzer'?'Aussteigen · F feuern':p.vehicle==='jet'?'Aussteigen · F feuern · Leertaste ↑ · Q ↓':fly(p.vehicle)||p.vehicle==='taucherboot'?'Aussteigen · Leertaste ↑ · Q ↓':'Aussteigen'};
   if(env!=='cave')return;
   const s=state.journey;
   for(const [key,x,z,name] of landmarks){
     if(Math.hypot(x-p.pos.x,z-p.pos.z)>(key==='dorf'?3:2.1))continue;
     if(key==='archiv'&&(!(s.step>=4)||p.pos.z> -3.5))continue;
     if(key==='labor'&&s.step>=4)continue;
     if(s[key])continue;
     return {key,text:name+' · '+(key==='schatz'||key==='truhe'?'Truhe öffnen':objective(s))};
   }
 },
 update(p,env,time,dt){
   const s=state.journey;
   cave.visible=env==='cave';outside.visible=!env;
   labRoof.visible=Math.hypot(p.pos.x-109,p.pos.z+5)>3.4;
   gate.visible=screen.visible=false;
   if(s.step>=4)screen.visible=true;else gate.visible=true;
   for(const [key,g] of chests)g.visible=!s[key];
   camp.visible=!!s.camp14;
   if(outside.visible){
     refreshPools();
     school.forEach((f,i)=>{
       const x=i<8?-87:-50,z=i<8?24:44;
       f.visible=Math.hypot(x-p.pos.x,z-p.pos.z)<21;
       if(!f.visible)return;
       const angle=time*.65+2.4*i;
       f.position.set(x+(2+i%3)*Math.sin(angle),-.09+.06*Math.cos(angle*4),z+(1+i%4)*Math.cos(angle));
       f.rotation.y=angle+.13*Math.sin(time*10+i);
     });
     roast.visible=!!state.inv.fleisch;roast.rotation.x=time*2;
     if(Math.hypot(p.pos.x-98,p.pos.z+26)<55){
       streams.forEach((o,i)=>o.position.y=3.9+Math.sin(time*4+i)*.47);
       for(let i=0;i<64;i++)spray.setMatrixAt(i,matrix.makeTranslation(2.5*Math.sin(i*12),((i*1.72+time*3)%1)**2*.88,-.48*Math.cos(i)));
       spray.instanceMatrix.needsUpdate=true;
     }
   }
   const rail=p.vehicle==='schiene';
   train.visible=rail&&!active;boat.visible=p.vehicle==='bootshaus'&&!active;
   if(p.vehicle&&active){
     active.position.copy(p.pos);active.rotation.y=p.face;
     if(p.air170||p.vehicle==='jet'){
       const angle=p.face-(active.userData.lastFace??p.face);
       active.userData.lastFace=p.face;
       active.rotation.order='YXZ';
       active.rotation.x=T.MathUtils.damp(active.rotation.x,T.MathUtils.clamp(Math.sin(angle)*7,-.52,.52),6,dt);
       active.rotation.z=T.MathUtils.damp(active.rotation.z,T.MathUtils.clamp((p.alt-(active.userData.lastAlt??p.alt))*.8,-.24,.24),7,dt);
       active.userData.lastAlt=p.alt;
     }
     if(wagon){const x=p.pos.x-2.1*Math.cos(p.face),z=p.pos.z+2.1*Math.sin(p.face);
       wagon.rotation.z=T.MathUtils.damp(wagon.rotation.z,T.MathUtils.clamp((p.pos.y-world.ground(x,z))/2.1,-.32,.32),9,dt);}
     p.obj.position.y=p.pos.y+.18;spin(active,dt);animateHeavy(active,p,state.journey.life170?.cars?.[p.garage?.id],dt);
     if(p.vehicle==='rover'){
       if(!active.userData.mud){
         const mud=new T.Group();active.add(mud);active.userData.mud=mud;
         const geo=new T.BoxGeometry(.12,.035,.025),mat=new T.MeshStandardMaterial({color:0x684d32});
         for(let i=0;i<26;i++){
           const m=new T.Mesh(geo,mat);m.position.set(.85*Math.sin(i*5),.31+.125*Math.cos(i*7),i%2?.57:-.57);
           m.rotation.z=Math.cos(i)*.56;mud.add(m);
         }
       }
       active.userData.mud.children.forEach((m,i)=>m.visible=i<(p.grime60||0)*.26);
     }
     if(!p.design)for(const o of active.children){
       const home=o.userData.home19;
       if(o.name==='axle180'){
        const x=p.pos.x+o.position.x*Math.cos(p.face)+o.position.z*Math.sin(p.face);
        const z=p.pos.z-o.position.x*Math.sin(p.face)+o.position.z*Math.cos(p.face);
        const rise=T.MathUtils.clamp(world.ground(x,z)-p.pos.y,-.13,.13);
        suspension202(o,rise,dt);
        o.rotation.z-=dt*p.speed*15;
       }
       if(o.name==='steering180')o.rotation.z=(home?.[4]||0)+(p.steer60||0);
       if(o.name==='pedal180')o.rotation.z=(home?.[4]||0)+(p.brake120?-.6:.12);
       if(o.name==='bumper180')o.rotation.y=(home?.[3]||0)+Math.min(.26,(state.journey.district?.soc?.fleet?.[p.garage?.id]?.wear||0)*.003);
     }
     if(p.design)for(const wheel of active.children)if(wheel.name==='wheel'){
       const {x,z}=wheel.position,c=Math.cos(p.face),sn=Math.sin(p.face);
       suspension202(wheel,world.ground(p.pos.x+x*c+z*sn,p.pos.z-x*sn+z*c)-p.pos.y,dt);
       wheel.rotation.z-=dt*p.speed*p.factor*18;
     }
   }else if(p.loan70){
     p.obj.position.y=p.pos.y+.12;
   }else if(p.vehicle){
     const car=rail?train:boat;
     car.position.copy(p.pos);car.position.y=rail?p.pos.y-.22:world.waterAt(p.pos.x,p.pos.z)+.06+.045*Math.sin(time*3);
     car.rotation.y=p.face;
     p.obj.position.y=car.position.y+.08;
   }
   for(const b of world.buildings){
     if(b.type==='tuer'||b.type==='og_tuer'){
       const open=b.obj.position.distanceToSquared(p.pos)<3.1;
       for(const name of ['door','handle']){
         const m=b.obj.getObjectByName(name);m.position.x=T.MathUtils.damp(m.position.x,(name==='door'?0:.31)+(open?.82:0),14,dt);
       }
     }
     if(b.type!=='gehege')continue;
     const n=s.pens?.[b.id]||0;
     if(!penAnimals.has(b))penAnimals.set(b,[]);
     const arr=penAnimals.get(b);
     while(arr.length<n){const o=rabbit();if(arr.length>=2)o.scale.setScalar(.61);arr.push(o);b.obj.add(o);}
     arr.forEach((o,i)=>{o.visible=i<n;o.position.set(.55*Math.sin(i*3+time),.09*Math.abs(Math.sin(4*time+i)),.57*Math.cos(i*4+time*.6));o.rotation.y=time*.7+i;});
   }
   for(const b of penAnimals.keys())if(!b.obj.parent)penAnimals.delete(b);
 }
 };
}
