import {car} from './life170.js';
import {heavy} from './build170.js';
export const fixed=t=>['flieger','jet','raumgleiter','cargo162','doppel162'].includes(t);
const motor=t=>fixed(t)||heavy.includes(t);
export function service(s,w,p,dt){
 const id=p?.garage?.id??p?.garage;
 if(s.creative||!motor(p?.vehicle)||w.byId(id)?.type!==p.vehicle||!Number.isFinite(p.speed))return;
 const v=car(s,id),load=Math.min(1,Math.max(0,p.speed))+(p.alt>0?.15:0);
 v.fuel=Math.max(0,v.fuel-load*dt*.28);v.wear=Math.min(100,v.wear+load*dt*.056);
}
export function flight(p,k,dt,yaw,ok){
 const a=p.air170??={power:0,heading:p.face};
 const boost=k.KeyW||k.autoWalk,brake=k.KeyS;
 a.power=Math.max(0,Math.min(1,a.power+dt*(!ok?-.25:brake?-.62:boost?.36:-.07)));
 a.heading+=dt*((k.KeyA?1:0)-(k.KeyD?1:0))*(p.alt>0?.88:1.7)*Math.min(1,a.power*6);
 const lift=Math.min(1,Math.max(-1,(a.power-.38)*4));
 const rate=lift<0?lift*6:k.KeyQ?-8:k.Space?lift*8:0;
 p.alt=Math.max(0,Math.min(120,p.alt+dt*rate));
 return [a.power*Math.cos(a.heading-yaw),-a.power*Math.sin(a.heading-yaw)];
}
export function drive170(s,p,k,dt,yaw,x,z){
 if(!motor(p.vehicle)||!p.garage)return [x,z];
 const v=car(s,p.garage.id),ok=s.creative||v.fuel>0&&v.wear<100;
 return fixed(p.vehicle)?flight(p,k,dt,yaw,ok):ok?[x,z]:[0,0];
}
let hud;
export function instruments(s,p,dt){
 if(!motor(p.vehicle)||!p.garage){if(hud)hud.hidden=true;return}
 if(!hud){
  hud=document.createElement('output');document.body.append(hud);
  hud.style.cssText='position:fixed;bottom:19%;left:50%;transform:translateX(-50%);background:#0c2439e8;color:#abf7db;pointer-events:none;padding:7px 11px;font:12px monospace;border-radius:10px;text-align:center;z-index:8';
 }
 hud.hidden=false;
 const v=car(s,p.garage.id),a=p.air170;
 const speed=p.last170?Math.hypot(p.last170.x-p.pos.x,p.last170.z-p.pos.z)/Math.max(.001,dt):0;
 p.last170={x:p.pos.x,z:p.pos.z};
 p.kmh170=(p.kmh170||0)*.86+speed*3.6*.14;
 const text=Math.round(p.kmh170)+' km/h · Tank '+Math.ceil(v.fuel)+' % · Zustand '+Math.ceil(100-v.wear)+' %'+
 (a?' · '+Math.round(p.alt)+' m · '+Math.round(a.power*100)+' % '+(a.power<.38?(p.alt>0?'⚠ Sinkflug · W':'W beschleunigen'):'A/D Kurs · Leertaste ↑ Q ↓ S bremsen'):p.vehicle==='bagger170'?' · F graben':' · Umschalt + U');
 if(hud.textContent!==text)hud.textContent=text;
}
export function cabin(p,q,k,dt){
 const aisle=['cargo162','bus162','schiene','camper180','liner180'].includes(q.vehicle);
 if(aisle&&!p.seated170)p.aisle170=Math.min(q.vehicle==="liner180"?3:.55,Math.max(q.vehicle==="liner180"?-4.6:-1.75,(p.aisle170||0)+dt*1.7*((k.KeyW?1:0)-(k.KeyS?1:0))));
 const seat=p.seat202||0;
 const along=aisle?p.seated170?-(Math.floor(seat/2)*.78):p.aisle170||0:0;
 const side=aisle&&!p.seated170?0:seat%2?-.46:.46;
 p.pos.set(q.x+side*Math.sin(q.face)+along*Math.cos(q.face),q.y+(q.vehicle==='cargo162'?1.11:q.vehicle==='camper180'?1:q.vehicle==='liner180'?.26:aisle?.49:.14),q.z+side*Math.cos(q.face)-along*Math.sin(q.face));
 p.legL.rotation.z=p.legR.rotation.z=aisle&&!p.seated170?0:1.3;
}
