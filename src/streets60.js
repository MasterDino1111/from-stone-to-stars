import * as T from 'three';
import {height} from './terrain.js';
import {green42,pathFor,transport} from './traffic41.js';
import {box,bake} from './workshop.js';
const key=(x,z)=>x+','+z;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>x*x*(3-2*x);
const directions=[[1,0],[-1,0],[0,1],[0,-1]];
// Road tiles remain the centreline and path graph. Shared shoulders are drawn once.
export function roadFootprint(w,preview=null){
 const road=new Map(),out=new Map();
 // A preview only needs the proposed centre and its immediate neighbours.
 if(preview){
   road.set(key(preview.x,preview.z),preview);
   for(const [i,j] of directions){
     const b=w.at(preview.x+i,preview.z+j);
     if(b?.type==='strasse')road.set(key(b.x,b.z),b);
   }
 }
 else for(const b of w.buildings)if(b.type==='strasse')road.set(key(b.x,b.z),b);
 for(const b of preview?[preview]:road.values()){
   const links=directions.map(([dx,dz])=>road.has(key(b.x+dx,b.z+dz)));
   const horizontal=links[0]||links[1],vertical=links[2]||links[3];
   const axis=horizontal||!vertical&&!(b.rot%2)?0:1;
   const cross=horizontal&&vertical;
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     const x=b.x+i,z=b.z+j,k=key(x,z),other=w.at(x,z);
     if((!preview||i||j)&&(other&&other.type!=='strasse'||w.cityTiles?.has(k)||w.slabs?.has(k)))continue;
     const dist=i*i+j*j;
     if((out.get(k)?.dist??Infinity)<=dist)continue;
     out.set(k,{x,z,dist,axis,cross,center:!dist,b});
   }
 }
 return out;
}
export function roadScene(w){
 const old=w.street60;
 if(old&&old.version===w.layoutVersion&&old.sites===w.cityTiles&&old.dig===w.dig60)return;
 if(old){old.mesh.removeFromParent();old.mesh.geometry.dispose();old.mesh.material.dispose();}
 const cells=roadFootprint(w);
 const mesh=new T.Mesh(roadGeometry(w,cells),new T.MeshStandardMaterial({vertexColors:true,roughness:.88}));
 mesh.receiveShadow=true;w.root.add(mesh);
 w.street60={version:w.layoutVersion,sites:w.cityTiles,dig:w.dig60,mesh,cells};
}
function roadGeometry(w,cells,preview=false){
 const pos=[],colors=[],c=new T.Color();
 const levels=new Map();
 const level=(x,z)=>{
   const id=key(x,z);if(levels.has(id))return levels.get(id);
   let y=height(x,z);
   for(const i of [-1,0])for(const j of [-1,0]){
     const a=cells.get(key(x+i,z+j));
     if(a&&w.deckAt?.(a.b.x+.5,a.b.z+.5))y=Math.max(y,a.b.y);
   }
   levels.set(id,y+.093);return y+.093;
 };
 for(const a of cells.values()){
   const {x,z,axis,center,cross,b}=a;
   const y00=level(x,z),y10=level(x+1,z),y01=level(x,z+1),y11=level(x+1,z+1);
   const ground=(u,v)=>u+v<=1?y00+(y10-y00)*u+(y01-y00)*v:y11+(y01-y11)*(1-u)+(y10-y11)*(1-v);
   a.ground=ground;
   function tile(i,j,l,r,color,lift=0){
     c.set(color);
     for(const [u,v] of [[i,j],[i,r],[l,j],[l,j],[i,r],[l,r]]){
       pos.push(x+u,ground(u,v)+lift,z+v);colors.push(c.r,c.g,c.b);
     }
   }
   tile(0,0,1,1,preview?(center?0xffffff:0xbfcaca):b.broken?0x695048:0x434950);
   if(center&&!cross&&(axis?z:x)%4<2&&Math.abs((axis?z:x)%4)<2){
     if(!axis)tile(0,.455,1,.545,0xffeec3,.018);else tile(.455,0,.545,1,0xffeec3,.018);
   }
   for(const [dx,dz] of directions)if(!cells.has(key(x+dx,z+dz))){
     const u=dx>0?.9:0,v=dz>0?.9:0;
     tile(u,v,dx<0?.1:1,dz<0?.1:1,0xbcc2c2,.043);
     if(dx)tile(dx>0?.79:.15,0,dx>0?.85:.21,1,0xf5f3dd,.022);
     else tile(0,dz>0?.79:.15,1,dz>0?.85:.21,0xf5f3dd,.022);
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 return g;
}
export function roadPreview(ghost,w,x,z,rot,y){
 const id=[x,z,rot,y,w.layoutVersion,w.dig60].join('/');
 if(ghost.userData.patch===id&&ghost.userData.sites===w.cityTiles)return;
 ghost.userData.patch=id;ghost.userData.sites=w.cityTiles;
 const cells=roadFootprint(w,{x,z,rot,y,type:'strasse'});
 ghost.geometry.dispose();
 ghost.geometry=roadGeometry(w,cells,true);
 ghost.position.y=.064;
}
export function streetY(w,x,z){
 const a=w.street60?.cells.get(key(Math.floor(x),Math.floor(z)));
 return a?.ground(x-a.x,z-a.z)??height(x,z);
}
export function routePoint(path,d,back=false,lane=1.09){
 const n=path.length-1;
 if(n<1)return null;
 const at=t=>{
   t=clamp(t,0,n);const i=Math.min(n-1,Math.floor(t)),a=path[i],b=path[i+1];
   return [a.x+.5+(b.x-a.x)*(t-i),a.z+.5+(b.z-a.z)*(t-i)];
 };
 const a=at(d-.88),b=at(d+.88),m=at(d);
 const yaw=Math.atan2(a[1]-b[1],b[0]-a[0])+(back?Math.PI:0);
 const blend=Math.min(1,d,n-d)*.26;
 const x=m[0]+(a[0]+b[0]-2*m[0])*blend,z=m[1]+(a[1]+b[1]-2*m[1])*blend;
 return {x:x+Math.sin(yaw)*lane,z:z+Math.cos(yaw)*lane,yaw};
}
// Stops use the same berth for arrival and departure. No mid-route initial phase.
export function advanceTrip(t,path,dt,request,limit=1,blocked=false){
 const end=path.length-1;
 if(end<1)return;
 t.stage??='park';t.d=clamp(t.d||0,0,end);t.back??=false;t.timer=(t.timer||0)+dt;
 const next=k=>{t.stage=k;t.timer=0;};
 if(t.stage==='park'&&request&&t.timer>=1)next('board');
 else if(t.stage==='board'&&t.timer>=3.4)next('drive');
 else if(t.stage==='drive'){
   const remain=t.back?t.d:end-t.d;
   const desired=blocked?0:Math.min(5.4*limit,Math.sqrt(5*remain));
   t.speed=clamp((t.speed||0)+clamp(desired-(t.speed||0),-dt*6,dt*2.4),0,8);
   const step=Math.min(remain,t.speed*dt);
   t.d+=step*(t.back?-1:1);
   if(remain-step<.003){t.d=t.back?0:end;t.speed=0;next('exit');}
 }else if(t.stage==='exit'&&t.timer>=3.4){t.arrivals=(t.arrivals||0)+1;next('turn');}
 else if(t.stage==='turn'&&t.timer>=2.5){t.back=!t.back;next('park');}
 return t;
}
function body(bus,paint){
 const g=new T.Group(),half=bus?2.72:1.91,wide=bus?.96:.86,h=bus?2.28:1.57;
 const ink=0x18272e,trim=0x394b57;
 box(g,ink,0,.33,0,2*half-.08,.18,2*wide-.06);
 box(g,paint,0,.58,0,2*half,.44,2*wide);
 const front=bus?half-.1:1.02,tail=bus?-half+.08:-1.46;
 box(g,paint,(front+tail)/2,h,0,front-tail,.12,2*wide-.05);
 box(g,trim,half,.52,0,.07,.15,.75);
 box(g,0xd5e6e8,half+.04,.39,0,.034,.13,.45);
 for(const s of [-1,1]){
   box(g,0xfff2c5,half,.68,.59*s,.055,.145,.38);
   box(g,0xc03429,-half,.67,.58*s,.055,.18,.41);
   for(const x of [front,tail,-.41])box(g,paint,x,(h+.76)/2,s*(wide-.08),.092,h-.76,.09);
   box(g,ink,front-.1,1.04,wide*s,.23,.115,.23);
   for(const x of (bus?[1.52,.4,-.72,-1.85]:[.36,-.82])){
     box(g,trim,x,.51,.38*s,.57,.17,.54);
     box(g,trim,x-.29,.85,.38*s,.14,.73,.56);
     box(g,trim,x-.3,1.25,.38*s,.13,.22,.33);
   }
   if(bus)for(let x=-1.57;x<2;x+=1.04)box(g,paint,x,1.47,wide*s,.065,1.4,.06);
 }
 bake(g);
 const glass=new T.Mesh(new T.BoxGeometry(front-tail-.06,h-.85,2*wide-.13),new T.MeshStandardMaterial({color:0x78b3c5,opacity:.19,transparent:true,depthWrite:false,roughness:.1}));
 glass.position.set((front+tail)/2,(h+.76)/2,0);g.add(glass);
 const door=new T.Group();door.position.set(bus?2.15:.91,.35,wide+.01);g.add(door);
 box(door,paint,-.61,.28,0,1.21,.45,.064);box(door,ink,-.91,.385,.048,.18,.045,.044);
 for(const x of [-1.18,0])box(door,paint,x,(h-.36)/2,0,.053,h-.36,.047);
 box(door,paint,-.59,h-.41,0,1.2,.056,.055);bake(door);
 const wheels=[];
 for(const x of [-half*.66,half*.66])for(const side of [-1,1]){
   const wheel=new T.Group(),r=bus?.406:.339;
   wheel.position.set(x,r,wide*side);g.add(wheel);wheels.push(wheel);
   const ty=new T.Mesh(new T.CylinderGeometry(r,r,.175,14).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0x171e24}));
   const hub=new T.Mesh(new T.CylinderGeometry(r*.56,r*.56,.025,12).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0xafbac4}));
   hub.position.z=.097*side;wheel.add(ty,hub);
   box(wheel,ink,0,0,.112*side,.07,.27,.014);
 }
 const brake=new T.Mesh(new T.BoxGeometry(.085,.075,.76),new T.MeshBasicMaterial({color:0xff392b}));
 brake.position.set(-half-.01,.78,0);g.add(brake);
 const lamps=new T.Group();
 for(const side of [-1,1]){
   const lens=new T.Mesh(new T.BoxGeometry(.065,.155,.39),new T.MeshBasicMaterial({color:0xfff7cd}));
   lens.position.set(half,.68,.59*side);lamps.add(lens);
 }
 g.add(lamps);
 g.userData={door,wheels,brake,half,wide,lamps};return g;
}
function rider(seed){
 const g=new T.Group(),skin=[0xc08a68,0xe8ae82,0x88523e][seed%3];
 box(g,[0x348393,0xdd772d,0x458353,0x42659e][seed%4],0,.85,0,.35,.56,.47);
 box(g,skin,0,1.31,0,.33,.37,.34);box(g,0x422e2a,-.035,1.49,0,.38,.14,.39);
 for(const s of [-1,1])box(g,0x27313b,.174,1.32,s*.079,.026,.05,.046);
 bake(g);g.userData.limbs=[];
 for(const s of [-1,1]){
   const leg=new T.Group(),arm=new T.Group();g.add(leg,arm);
   leg.position.set(0,.62,s*.112);arm.position.set(0,1.06,s*.28);
   box(leg,0x324455,0,-.28,0,.18,.56,.19);box(leg,0x192932,.05,-.55,0,.27,.11,.18);
   box(arm,skin,0,-.25,0,.12,.51,.13);bake(leg);bake(arm);
   g.userData.limbs.push({arm,leg,s});
 }
 return g;
}
function entrance(b){
 const i=b.code?.indexOf('D')??-1;
 return {x:b.x+(i<0?.5:i%11+.5),z:b.z+(i<0?.5:Math.floor(i/11)+.5)};
}
export function tripPose(t,path){
 const turn=t.stage==='turn'?smooth(clamp(t.timer/2.5)):0;
 const a=routePoint(path,t.d,t.back,1.1*(1-2*turn));
 if(turn){
   const arc=Math.sin(turn*Math.PI)*.92;
   a.x+=Math.cos(a.yaw)*arc;a.z-=Math.sin(a.yaw)*arc;a.yaw+=turn*Math.PI;
 }
 const inside=t.stage==='drive',walking=t.stage==='board'||t.stage==='exit';
 const u=t.stage==='exit'?1-clamp(t.timer/3.4):clamp(t.timer/3.4);
 const seat=inside?1:walking?smooth(clamp((u-.66)/.24)):0;
 const door=walking?smooth(clamp((u-.38)/.25))*(1-smooth(clamp((u-.87)/.13))):0;
 return {...a,inside,walking,seat,door,walk:smooth(clamp(u/.67))};
}
function remove(g){
 g.removeFromParent();g.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material&&!m.material.vertexColors)m.material.dispose();});
}
const palettes=[0xad483b,0x2e8c87,0x4a6a9e,0xf7bc52,0xe6e2d4];
export function vehicles60(w,s,p,dt,time){
 roadScene(w);
 const d=s.journey.district,c=d?.soc;
 if(!c)return;
 if(!w.roads41||w.roads41.layout!==w.layoutVersion||(!d.sites.length&&(w.nextBus60??0)<=time)){transport(w,d);w.nextBus60=time+3;}
 const models=w.vehicles60??=new Map(),active=new Set(),trips=c.trips60??={},hour=w.clockHour40??12;
 const actors=w.riding60??=new Set();actors.clear();
 const traffic=w.flow60??=new Map();
 let closest=24;
 if(w.headlight60)w.headlight60.visible=false;
 const run=(id,a,b,bus,seed,mode='line',away=false)=>{
   if(!a||!b||a===b)return;
   const route=pathFor(w,a,b,0);
   if(route.length<3){if(trips[id]){active.add(id);trips[id].speed=0;}return;}
   active.add(id);
   const t=trips[id]??={d:0,back:false,timer:0,stage:'park',speed:0};
   const request=mode==='work'?(t.back?hour>=17||hour<7:!away&&hour>=7&&hour<17):
      mode==='visit'?t.back||!t.arrivals:t.timer>=2;
   const prev=routePoint(route,clamp(t.d,0,route.length-1),t.back);
   const dx=Math.cos(prev.yaw),dz=-Math.sin(prev.yaw),direction=t.back?-1:1;
   let stop=false;
   const site=route[clamp(Math.round(t.d),0,route.length-1)];
   const limit=w.roads41.lookup?.get(key(site.x,site.z))?.kind===1?1.35:1;
   for(let j=1;j<=4;j++){
     const o=route[Math.round(t.d)+direction*j];
     if(!o)break;
     if(w.roads41.lookup?.get(key(o.x,o.z))?.signal&&!green42(time,Math.abs(dx)>.6?0:1)){stop=true;break;}
   }
   for(const [k,q] of traffic){
     if(k===id||time-q.time>.5)continue;
     const x=q.x-prev.x,z=q.z-prev.z,gap=x*dx+z*dz;
     if(gap>0&&gap<(bus||q.bus?6:4.55)+t.speed*.36&&Math.abs(x*dz-z*dx)<1.5&&Math.cos(q.yaw-prev.yaw)>.3){stop=true;break;}
   }
   const px=p.x-prev.x,pz=p.z-prev.z;
   if(Math.abs(p.y-(site.y??0))<2&&px*dx+pz*dz>0&&px*dx+pz*dz<4.5&&Math.abs(px*dz-pz*dx)<1.1)stop=true;
   advanceTrip(t,route,Math.min(dt,.1),request,limit*(1-(c.congestion||0)/150),stop);
   const pose=tripPose(t,route),{x,z,yaw,seat}=pose;
   traffic.set(id,{x,z,yaw,time,bus});
   if(mode==='work'&&(pose.walking||pose.inside||t.back&&t.stage==='park'))actors.add('h'+seed);
   let model=models.get(id);
   if(Math.hypot(p.x-x,p.z-z)>95){if(model)model.visible=false;return;}
   if(!model){
     const car=body(bus,bus?0xd89b38:palettes[seed%palettes.length]);
     const g=new T.Group(),passengers=[rider(seed)];
     if(bus)passengers.push(rider(seed+1),rider(seed+2));
     g.add(car,...passengers);w.root.add(g);model=g;model.userData={car,passengers};models.set(id,g);
   }
   model.visible=true;
   const {car,passengers}=model.userData;
   const {wheels,door,brake,lamps,half}=car.userData;
   lamps.visible=(hour<6||hour>=18)&&(pose.inside||pose.walking);
   const distance=Math.hypot(p.x-x,p.z-z);
   if(lamps.visible&&distance<closest){
     closest=distance;
     if(!w.headlight60){w.headlight60=new T.PointLight(0xffedbb,5,5);w.root.add(w.headlight60);}
     const lx=x+Math.cos(yaw)*(half+1.5),lz=z-Math.sin(yaw)*(half+1.5);
     w.headlight60.visible=true;
     w.headlight60.position.set(lx,streetY(w,lx,lz)+.85,lz);
   }
   const y=streetY(w,x,z)+.022;
   car.position.set(x,y,z);
   const slope=(streetY(w,x+dx,z+dz)-streetY(w,x-dx,z-dz))/2;
   car.rotation.set(0,yaw,clamp(Math.atan(slope),-.32,.32),'YXZ');
   for(const wheel of wheels)wheel.rotation.z-=dt*t.speed/(bus?.406:.339);
   door.rotation.y=pose.door*1.24;brake.visible=stop||t.stage==='exit';
   const end=(t.stage==='exit')!==t.back?b:a,entry=entrance(end);
   if(end.taxi){entry.x=x+Math.sin(yaw)*2.16-Math.cos(yaw)*2.44;entry.z=z+Math.cos(yaw)*2.16+Math.sin(yaw)*2.44;}
   for(const [i,person] of passengers.entries()){
     const waiting=end.taxi&&t.stage==='park';
     person.visible=pose.walking||pose.inside||waiting;
     if(!person.visible)continue;
     const side=bus?2.28:1.62,forward=bus?1.58:.27;
     const ix=x+Math.sin(yaw)*side+Math.cos(yaw)*forward,iz=z+Math.cos(yaw)*side-Math.sin(yaw)*forward;
     const walkX=entry.x+(ix-entry.x)*(waiting?0:pose.walk)-i*.72*Math.cos(yaw),walkZ=entry.z+(iz-entry.z)*(waiting?0:pose.walk)+i*.72*Math.sin(yaw);
     const seatX=bus?1.54-i*1.12:.31,seatZ=i%2?.37:-.37;
     const insideX=x+Math.cos(yaw)*seatX+Math.sin(yaw)*seatZ,insideZ=z-Math.sin(yaw)*seatX+Math.cos(yaw)*seatZ;
     const h=streetY(w,walkX,walkZ);
     person.position.set(walkX+(insideX-walkX)*seat,h+(y+.04+seatX*car.rotation.z-h)*seat,walkZ+(insideZ-walkZ)*seat);
     const face=Math.atan2(entry.z-iz,ix-entry.x)+(t.stage==='exit'?Math.PI:0);
     person.rotation.y=face+Math.atan2(Math.sin(yaw-face),Math.cos(yaw-face))*seat;
     person.scale.y=1-.105*seat;
     for(const {arm,leg,s} of person.userData.limbs){
       const swing=waiting?0:Math.sin(t.timer*9+i)*.52*s*(1-seat);
       arm.rotation.z=-swing+seat*1.1;leg.rotation.z=swing+seat*1.41;
     }
   }
 };
 const find=id=>d.sites.find(o=>o.id===id);
 for(const [i,l] of c.lines.entries())if(l.type===0)run('line:'+l.from+':'+l.to,find(l.from),find(l.to),true,100+i);
 for(const home of d.sites){
   for(const f of home.families||[])if(f.car&&f.work)run('ride:'+f.i,home,find(f.work),false,f.i,'work',f.sick||f.holiday===d.months);
   const visiting=trips['visit:'+home.id];
   if(home.visitor||home.visit42||visiting&&(visiting.arrivals||0)<2){
     const from=d.sites.find(o=>o!==home&&pathFor(w,o,home,0).length>=3);
     if(from)run('visit:'+home.id,from,home,false,home.id,'visit');
   }
 }
 for(const [id,t] of Object.entries(trips)){
   if(!id.startsWith('rescue:')||(t.arrivals||0)>=2)continue;
   const [,from,to]=id.split(':');
   run(id,find(+from),find(+to),false,15,'visit');
 }
 if(c.incident){
   const origin=d.sites.find(b=>b.kind===11||b.kind===2);
   const target=d.sites.find(b=>b!==origin&&b.damage>0);
   if(origin&&target&&!active.has('rescue:'+origin.id+':'+target.id))run('rescue:'+origin.id+':'+target.id,origin,target,false,15,'visit');
 }
 for(const l of c.shuttles60||[]){
   const a=w.byId(l.a),b=w.byId(l.b);
   if(a&&b)run('taxi:'+l.a+':'+l.b,{x:a.x,z:a.z,code:'D',taxi:true},{x:b.x,z:b.z,code:'D',taxi:true},false,l.a);
 }
 for(const [id,g] of models)if(!active.has(id)){remove(g);models.delete(id);traffic.delete(id);}
 for(const id of Object.keys(trips))if(!active.has(id))delete trips[id];
}
