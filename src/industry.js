import * as T from 'three';
import {height} from './terrain.js';
import {DIRS,ITEMS} from './data.js';

const live=b=>b&&!b.broken&&!b.flooded&&!b.paused;
const around=(w,b)=>DIRS.map(([x,z])=>w.at(b.x+x,b.z+z));
const distance=(b,x,z)=>Math.hypot(x-b.x-.5,z-b.z-.5);
export function configure(b,k,n,op){
 if(!b||!['logik','lieferbox','bestelllager'].includes(b.type)||!Object.hasOwn(ITEMS,k)||!Number.isInteger(n)||n<1||n>999||!['lt','ge','off'].includes(op))return false;
 b.rule={k,n,op};return true;
}
export function plan(w,b,parts,known){
 if(b?.type!=='bauport'||b.jobs?.length||!Array.isArray(parts)||!parts.length||parts.length>400)return false;
 if(!parts.every(p=>p&&known.includes(p.t)&&[p.x,p.z,p.r].every(Number.isInteger)&&DIRS[p.r]&&distance(b,p.x+.5,p.z+.5)<=b.def.radius))return false;
 b.jobs=parts.map(({t,x,z,r,recipe,rule})=>({t,x,z,r,recipe,rule}));
 b.problem='';return true;
}

// Breadth-first search over orthogonally connected track or pipe tiles, including bends.
function route(w,b,link,end,ready){
 const prev=new Map([[b,null]]),q=[b];
 for(const cur of q)for(const n of around(w,cur)){
   if(!live(n)||prev.has(n))continue;
   prev.set(n,cur);
   if(n.type===end&&cur!==b&&ready(n)){
     const points=[];
     for(let i=n;i;i=prev.get(i))points.push([i.x,i.z,i.y]);
     return {points:points.reverse(),id:n.id};
   }
   if(n.type===link)q.push(n);
 }
}
function stock(b){return Object.keys(b.store).find(k=>b.store[k]>0);}
function output(w,b){
 const k=stock(b);if(k&&w.push(b,k)){b.store[k]--;return true;}
 return false;
}
// The cargo remains in the source until the truck returns. Recheck stock and the road before handover.
function order(w,b,dt){
 const r=b.rule;
 if(!r||r.op==='off'){b.problem='Kein Auftrag';return;}
 if(!b.ride){
   if((b.timer+=dt)<1)return;
   b.timer=0;
   if((b.store[r.k]||0)>=r.n){b.problem='Zielbestand erreicht';return;}
   const src=route(w,b,'strasse','vorratslager',s=>s.store[r.k]>s.def.reserve);
   if(!src){b.problem='Strasse zum Vorratslager oder Überschuss fehlt';return;}
   b.ride={...src,p:0};b.problem='';return;
 }
 const trip=b.ride;
 if(w.traffic){
   const end=trip.points.length-1,back=trip.p>=end,i=back?Math.ceil(2*end-trip.p):Math.floor(trip.p);
   const current=trip.points[i],next=trip.points[i+(back?-1:1)];
   if(next&&w.traffic[w.at(...next)?.id]&&Math.floor((w.meterTime||0)/5)%2!==Number(current[0]===next[0])){
     b.problem='Rote Ampel';return;
   }
   b.problem='';
 }
 trip.p+=dt*4;
 if(trip.p<2*(trip.points.length-1))return;
 b.ride=null;
 const src=w.byId(trip.id);
 if(!live(src)||!trip.points.slice(1,-1).every(([x,z])=>w.at(x,z)?.type==='strasse'))return;
 const n=Math.min(10,r.n-(b.store[r.k]||0),(src.store[r.k]||0)-src.def.reserve);
 if(n>0){src.store[r.k]-=n;b.store[r.k]=(b.store[r.k]||0)+n;}
}
function train(w,b,dt){
 if(!b.ride){
   const interval=w.traffic?.[b.id],now=w.meterTime||0;
   if(interval&&now<(b.departure||0)+interval){b.problem='Abfahrt in '+Math.ceil((b.departure||0)+interval-now)+' s';return;}
   if((b.timer+=dt)<1)return;
   b.timer=0;const k=stock(b);
   b.problem=k?'Gleis zum Ziel fehlt':'Wartet auf Fracht';
   if(!k)return;
   const line=route(w,b,'schiene','zielbahnhof',()=>true);
   if(line){
     const cars=Math.min(w.trains202?.[b.id]||0,line.points.length-2);
     b.departure=now;b.ride={...line,k,cars,n:Math.min(12+8*cars,b.store[k]),p:0};
     b.problem='';
   }
   return;
 }
 const ride=b.ride,len=ride.points.length-1;
 const prev=ride.p;ride.p+=dt*4;
 if(prev<len&&ride.p>=len){
   const dst=w.byId(ride.id);
   const intact=ride.points.slice(1,-1).every(([x,z])=>{const rail=w.at(x,z);return live(rail)&&rail.type==='schiene';});
   if(live(dst)&&intact){
     const n=Math.min(ride.n,b.store[ride.k]||0);
     if(n){b.store[ride.k]-=n;dst.store[ride.k]=(dst.store[ride.k]||0)+n;}
   }
 }
 if(ride.p>=2*len)b.ride=null;
}
function fuel(w,b,dt){
 if((b.timer+=dt)<4)return;
 b.timer=0;
 const line=route(w,b,'rohr','raffinerie',m=>w.accepts(m,'rohoel'));
 if(!line){b.problem='Rohr fehlt oder Raffinerie voll';return;}
 b.problem='';w.insert(w.byId(line.id),'rohoel');
 for(const [x,z] of line.points.slice(1,-1))w.at(x,z).flow=1.8;
}
function flight(w,b,dt){
 if(!b.flight){
   if((b.timer+=dt)<.6)return;
   b.timer=0;
   let x,z;
   if(b.type==='bauport'){
     const part=b.jobs?.[0];if(!part)return;
     b.problem=w.canPlace(part.t,part.x,part.z)||w.checkBuild?.(part)||'';
     if(b.problem)return;
     x=part.x+.5;z=part.z+.5;
   }else{
     const rule=b.rule,p=w.pilotFor?w.pilotFor(b):w.pilot;
     b.problem='';
     if(!rule||rule.op==='off'||!p||!w.inventory)return;
     if(!(b.store[rule.k]>0)||w.inventory[rule.k]>=rule.n)return;
     x=p.x;z=p.z;
     if(distance(b,x,z)>b.def.radius){b.problem='Ausser Reichweite';return;}
   }
   b.problem='';b.flight={x,z,p:0,seconds:Math.max(.6,distance(b,x,z)/8)};
   return;
 }
 const f=b.flight,old=f.p;f.p+=dt/f.seconds;
 if(old<1&&f.p>=1){
   if(b.type==='bauport'){
     const job=b.jobs?.[0];
     if(job){
       b.problem=w.canPlace(job.t,job.x,job.z)||w.checkBuild?.(job)||'';
       if(!b.problem&&w.construct?.(job)){
         b.jobs.shift();
         if(!b.jobs.length)w.finished?.();
       }
     }
   }else{
     const r=b.rule,p=w.pilotFor?w.pilotFor(b):w.pilot;
     if(p&&r&&r.op!=='off'&&distance(b,p.x,p.z)<=b.def.radius){
       const n=Math.min(5,b.store[r.k]||0,r.n-(w.inventory[r.k]||0));
       if(n>0){b.store[r.k]-=n;w.inventory[r.k]=(w.inventory[r.k]||0)+n;w.received?.(r.k,n);}
     }
   }
 }
 if(f.p>=2)b.flight=null;
}

export function prepareIndustry(w,dt){
 const solar=[];
 for(const b of w.buildings){
   b.paused=false;
   if(b.type==='solarpanel'&&!b.broken&&w.daylight>.2)solar.push(b);
 }
 for(const b of w.buildings)if(b.type==='logik'&&live(b)&&b.rule&&b.rule.op!=='off'){
   const [dx,dz]=DIRS[b.rot],src=w.at(b.x-dx,b.z-dz),dst=w.at(b.x+dx,b.z+dz);
   if(!src||src.def.kind!=='storage'||!dst||dst.type==='logik'){
     b.problem='Hinten Lager, vorne Maschine';b.working=false;continue;
   }
   const {k,n,op}=b.rule,count=src.store[k]||0;
   b.working=op==='lt'?count<n:count>=n;
   b.problem=b.working?'Freigabe':'Gesperrt';
   if(!b.working)dst.paused=true;
 }
 for(const b of w.buildings){
   if(b.type==='akku'&&live(b)){
     const sun=solar.some(m=>live(m)&&distance(b,m.x+1,m.z+1)<=m.def.radius);
     b.charge=Math.max(0,Math.min(300,(b.charge||0)+(sun?dt*1.5:w.daylight<=.2?-dt:0)));
     b.working=sun||w.daylight<=.2&&b.charge>0;
   }
   if(b.type==='reaktor'){
     if(live(b)&&!w.remote){
       if(b.timer<=0&&b.buf.kernmodul>=1&&b.buf.wasserkanne>=4){
         b.buf.kernmodul--;b.buf.wasserkanne-=4;b.timer=120;
       }
       b.timer=Math.max(0,b.timer-dt);
     }
     b.working=live(b)&&b.timer>0;
   }
   if(b.type==='generator'&&live(b)){
     if(b.timer<=0&&b.buf.treibstoff>0){b.timer=50;b.buf.treibstoff--;}
     b.timer=Math.max(0,b.timer-dt);b.working=b.timer>0;
   }
 }
}

export function industrialStep(w,b,dt,halt){
 if(halt){b.working=false;return;}
 if(w.remote){
   // Between host updates, advance the models only. The host transfers all cargo.
   if(b.ride)b.ride.p=Math.min(2*(b.ride.points.length-1),b.ride.p+4*dt);
   if(b.flight)b.flight.p=Math.min(2,b.flight.p+dt/b.flight.seconds);
   return;
 }
 switch(b.type){
   case 'bestelllager':order(w,b,dt);b.working=!!b.ride;break;
   case 'ladebahnhof':train(w,b,dt);b.working=!!b.ride;break;
   case 'zielbahnhof':if((b.timer+=dt)>.25){b.timer=0;b.working=output(w,b);}break;
   case 'pumpe':fuel(w,b,dt);b.working=!b.problem;break;
   case 'rohr':b.flow=Math.max(0,(b.flow||0)-dt);b.working=!!b.flow;break;
   case 'bauport':case 'lieferbox':flight(w,b,dt);b.working=!!b.flight;break;
 }
}
const wagons202=new WeakMap();
function railcars(b,model,r){
 let cars=wagons202.get(b.obj);
 if(!cars&&!r?.cars)return;
 if(!cars){cars=[];wagons202.set(b.obj,cars)}
 while(cars.length<(r?.cars||0)){
  const car=new T.Group();
  const part=(c,x,y,z,w,h,d)=>{
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:.8}));
   mesh.position.set(x,y,z);car.add(mesh);return mesh;
  };
  part(0x243038,0,-.08,0,.87,.12,.6);
  for(const s of [-1,1]){
   part(0xd27335,0,.08,s*.29,.87,.26,.035);
   part(0x98512a,s*.41,.08,0,.05,.27,.55);
   for(const a of [-1,1])part(0x263039,a*.28,-.19,s*.22,.17,.17,.13);
  }
  part(0xc69b64,0,.15,0,.71,.31,.47);
  model.parent.add(car);cars.push(car);
 }
 cars.forEach((car,j)=>{
  car.visible=false;if(!r||j>=r.cars)return;
  const len=r.points.length-1,back=r.p>=len;
  const p=back?2*len-r.p+j+1:r.p-j-1;
  if(p<0||p>len)return;
  const i=Math.min(len-1,Math.floor(p)),[x,z,y]=r.points[i],[X,Z,Y]=r.points[i+1];
  car.position.set(x-b.x+(X-x)*(p-i),y-b.y+.34+(Y-y)*(p-i),z-b.z+(Z-z)*(p-i));
  car.position.applyAxisAngle(new T.Vector3(0,1,0),b.rot*Math.PI/2);
  car.rotation.y=b.rot*Math.PI/2-Math.atan2(Z-z,X-x);
  car.children.at(-1).visible=!back&&r.n>12+8*j;
  car.visible=true;
 });
}
export function industrialVisual(b,dt,time){
 if(!b.obj.visible)return;
 const part=name=>b.obj.getObjectByName(name);
 const light=part('led');if(light)light.visible=!!b.working;
 if(b.type==='akku')part('charge').scale.y=Math.max(.01,(b.charge||0)/300);
 if(b.type==='pumpe'&&b.working)part('pump').rotation.z=.38*Math.sin(time*3);
 if(b.type==='logik')part('stop').visible=!b.working;
 if(b.type==='ladebahnhof'||b.type==='bestelllager'){
   const model=part('train'),r=b.ride;
   if(b.type==='ladebahnhof')railcars(b,model,r);
   const clearance=b.type==='bestelllager'?.14:.34;model.position.set(0,clearance,0);model.rotation.y=0;
   if(!r)return;
   const len=r.points.length-1,p=Math.max(0,Math.min(r.p,2*len-r.p)),i=Math.min(len-1,Math.floor(p));
   const [x,z,y]=r.points[i],[nx,nz,ny]=r.points[i+1];
   model.position.set(x-b.x+(nx-x)*(p-i),y-b.y+clearance+(ny-y)*(p-i),z-b.z+(nz-z)*(p-i));
   model.rotation.y=-Math.atan2(nz-z,nx-x)+(r.p>len?Math.PI:0);
   model.position.applyAxisAngle(new T.Vector3(0,1,0),b.rot*Math.PI/2);model.rotation.y+=b.rot*Math.PI/2;
 }
 if(b.type==='bauport'||b.type==='lieferbox'){
   const v=part('flyer'),f=b.flight;
   const t=f?Math.max(0,1-Math.abs(1-f.p)):0;
   const x=f?f.x-b.x-.5:0,z=f?f.z-b.z-.5:0;
   v.position.set(x*t,.78+Math.sin(time*4)*.04+Math.min(1,t*6)*3+t*(height(b.x+.5+x*t,b.z+.5+z*t)-b.y),z*t);
   v.position.applyAxisAngle(new T.Vector3(0,1,0),b.rot*Math.PI/2);
   v.rotation.y=time*.9;
 }
}
