import {machineStatus} from './warehouse.js';
import {NODE_ITEM} from './data.js';

// Count completed cycles in the simulation, independent of frame rate or inventory withdrawals.
export function recordOutput(b,time,key){
 const epoch=Math.floor(time/5);
 if(!b.outputHistory)b.outputHistory=Array(13);
 let slot=b.outputHistory[epoch%13];
 if(slot?.epoch!==epoch)slot=b.outputHistory[epoch%13]={epoch,counts:{}};
 slot.counts[key]=(slot.counts[key]||0)+1;
}
export function history(b,time,key){
 const epoch=Math.floor(time/5);
 return Array.from({length:12},(_,i)=>{
   const n=epoch-11+i,slot=b.outputHistory?.[n%13];
   if(!slot||slot.epoch!==n)return 0;
   return key?slot.counts[key]||0:Object.values(slot.counts).reduce((a,b)=>a+b,0);
 });
}
export function sourceFor(w,k,p,exclude){
 let best=null;
 function add(x,z,name,type,amount){
   const distance=Math.hypot(x-p.x,z-p.z);
   if(!best||best.type>type||(best.type===type&&distance<best.distance))best={x,z,name,type,amount,distance};
 }
 for(const b of w.buildings){
   if(b===exclude)continue;
   const qty=(b.store?.[k]||0)+(b.out?.filter(t=>t===k).length||0);
   if(qty||b.def.makes===k)add(b.x+b.def.size/2,b.z+b.def.size/2,b.def.name,qty?0:2,qty);
 }
 if(!best||best.type>0)for(const n of w.nodes){
   if(n.amount>0&&!n.removed&&NODE_ITEM[n.type]===k)add(n.x+.5,n.z+.5,'Vorkommen',1,n.amount);
 }
 return best;
}
export function report(w,s,p){
 const time=w.meterTime||0;
 const rows=[];
 for(const b of w.buildings){
   const d=b.def;
   if(!d.makes&&!d.lab&&!d.studio&&!d.industrial&&!d.automatic&&!b.broken&&!b.flooded)continue;
   const status=machineStatus(w,b);
   const shortage=Object.entries(d.input||{}).filter(([k,v])=>v>(b.buf[k]||0)).map(([k,v])=>[k,v-(b.buf[k]||0)]);
   const fault=/^(Defekt|Überflutet|Netz überlastet|Kein Strom|Ausgang voll|Gleis zum Ziel fehlt|Rohr fehlt)/.test(status);
   const msg=fault?status:b.type==='montage33'?s.journey.inventions?.units?.[b.id]?.status||status:d.lab?s.journey.lab?.devices?.[b.id]?.status||status:status;
   const bins=history(b,time,d.makes),qty=bins.reduce((a,b)=>a+b,0);
   const priority=fault?3:shortage.length||/fehlt|überlast|abgeschaltet|prüfen|gestoppt/i.test(msg)?2:!b.working?1:0;
   rows.push({b,msg,shortage,priority,bins,qty,distance:Math.round(Math.hypot(b.x+d.size/2-p.x,b.z+d.size/2-p.z))});
 }
 return rows.sort((a,b)=>b.priority-a.priority||a.distance-b.distance);
}
export function bearing(p,goal,yaw){
 const x=goal.x-p.x,z=goal.z-p.z;
 return {distance:Math.hypot(x,z),angle:Math.atan2(x,-z)+yaw};
}
