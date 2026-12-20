import {city,occupants,syncHomes,cityPulse,news} from './town40.js';
import {syncPeople,tickDistrict} from './district.js';
import {transport} from './traffic41.js';
// Resident-owned enterprises pay for improvements from their own surplus.
export function develop(d){
 const c=city(d),homes=d.sites.filter(b=>occupants(b).length);
 const families=homes.flatMap(occupants);
 if(!families.length)return;
 const fund=c.civic??={fund:0,shops:0,projects:0,graduates:0};
 fund.graduates=families.filter(f=>f.degree).length;
 fund.fund+=families.length*24+fund.shops*18+fund.graduates*12;
 if(fund.fund>=90&&fund.shops<families.length){
   fund.fund-=90;fund.shops++;news(c,'Die Stadt erhält einen neuen Familienbetrieb.');
 }
 for(const b of homes)if(b.damage>=12&&fund.fund>=60){
   fund.fund-=60;b.damage=Math.max(0,b.damage-12);fund.projects++;
   news(c,b.name+' · Nachbarschaft hat Schäden repariert.');
 }
 if(fund.fund>=180+60*homes.filter(b=>b.damage>=9).length&&fund.shops){
   fund.fund-=180;fund.projects++;c.science+=5;
   news(c,'Die Betriebe finanzieren ein Forschungsprojekt.');
 }
 fund.fund=Math.min(5000,fund.fund);
}
export function resumeCity(s,w,save,now=Date.now()){
 const d=s.journey?.district;
 if(!d?.sites?.length||!save.civicTime||save.cityAge!=null)return;
 const dt=Math.min(604800,Math.floor((now-save.civicTime)/1000));
 if(!(dt>0))return;
 const c=city(d),start=d.months,before=s.money,arrivals=c.arrivals||0,shops=c.civic?.shops||0,tech=c.tech.length;
 syncHomes(d);syncPeople(d);transport(w,d);
 for(let left=dt;left>0;){
   const step=Math.min(left,300-d.seconds||300);
   if(step<=0){tickDistrict(s,0);break;}
   if(left===dt||d.sites.some(o=>o.expand||o.listing&&o.units>occupants(o).length&&!o.bid))cityPulse(s,w,step,c.rain||0,{rainTarget:0,weatherTimer:60});
   tickDistrict(s,step);left-=step;
 }
 syncPeople(d);
 c.away42=(d.months-start)+' Monate · '+((c.arrivals||0)-arrivals)+' Einzüge · '+((c.civic?.shops||0)-shops)+' Betriebe · '+(c.tech.length-tech)+' Entdeckungen · '+(s.money-before)+' Taler';
 w.townTimer=12;
 if(d.months>start)news(c,'Während deiner Abwesenheit · '+(d.months-start)+' Monate · '+(s.money-before)+' Taler');
}
