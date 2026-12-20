import {lab,launch50,cost50,orbit50} from './world50.js';
import {spend} from './research36.js';
export const parts80={
 core:['Kommando',{},0,'Flugleitung und Notstrom'],
 solar:['Solarflügel',{silizium:2,kabel:1},0,'+12 kW bei Sonnenlicht'],
 battery:['Speicher',{akkupack:2,kabel:2},0,'+240 kJ für die Nacht'],
 dock:['Raumhafen',{stahl:3,motor:1},1,'Versorgung, Besatzung und Schiffe'],
 habitat:['Wohnquartier',{stahl:5,glas:3},1,'Zwei Schlafplätze'],
 air:['Luftaufbereitung',{stahl:2,rohrteil:3},2,'Sauerstoff für vier Personen'],
 garden:['Gewächshaus',{glas:5,erde:2,wasserkanne:2},2,'Ernährt zwei Personen und speichert Ernten'],
 lab:['Labor',{chip:2,glas:3},2,'Erforscht mit Crew neue Technik'],
 scope:['Sternwarte',{glas:5,chip:3},2,'Beschleunigt die Forschung, öffnet Fernziele'],
 mine:['Drohnenhangar',{motor:3,chip:2,stahl:5},3,'Baut Eisenerz im Asteroidengürtel ab'],
 factory:['Orbitalwerft',{stahl:8,motor:2,chip:3},3,'Verarbeitet Erz zu Bauteilen und baut Schiffe'],
 shield:['Schutzfeld',{kupfer:5,chip:2},2,'Schützt vor Mikrometeoriten']
};
export const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
export const crew80=['Mira','Noah','Ayla','Levi','Suki','Finn','Amir','Nora'];
export const routes80=[
 ['Mondkrater',45,0,{eisenerz:12,silizium:6}],
 ['Asteroidengürtel',90,25,{titan:6,gold:5}],
 ['Saturnringe',140,60,{wasserkanne:12,chip:6}],
 ['Helix-System',210,120,{titan:16,chip:12}]
];
export const tile=(a,x,z)=>a.rooms.find(m=>m.x===x&&m.z===z);
export function slots(a){
 const seen=new Set(),result=[];
 for(const m of a.rooms)for(const [i,j] of dirs){
   const x=m.x+i,z=m.z+j,id=x+','+z;
   if(Math.max(Math.abs(x),Math.abs(z))>5||seen.has(id)||tile(a,x,z))continue;
   seen.add(id);result.push({x,z});
 }
 return result;
}
export function station80(o){
 const a=o.base80??={rooms:[{k:'core',x:0,z:0}],power:100,air:100,food:10,crew:0,science:0,time:0,next:360,stock:{},visits:[],log:[],rescued:0};
 if(o.launch100?.load&&!o.launch100.unloaded){
   a.stock.eisenerz=(a.stock.eisenerz||0)+o.launch100.load;
   o.launch100.unloaded=true;
 }
 // Ground control may have added a module since the last visit.
 for(const k of o.modules){
   if(!Object.hasOwn(parts80,k)||a.rooms.some(m=>m.k===k))continue;
   if(a.rooms.length>=36)break;
   const pos=slots(a)[0];if(pos)a.rooms.push({k,...pos});
 }
 return a;
}
export function prepare80(s,index=0){
 const v=lab(s);
 if(!v.orbit.length){
   if(s.station?.includes('kern')){
     const map={solar:'solar',labor:'lab',wohn:'habitat',garten:'garden',dock:'dock'};
     v.orbit.push({alt:400,e:.01,inc:.43,start:v.clock,modules:s.station.map(k=>map[k]).filter(Boolean)});
   }else{
     const status=launch50(s,400,.01,28);
     if(!v.orbit.length)return status;
     if(s.creative)v.orbit[0].modules.push('solar','dock','lab','habitat','garden','air','battery');
   }
 }
 const o=v.orbit[index]||v.orbit[0];const a=station80(o);
 a.offset=(v.clock-o.start)-a.time;
 return o;
}
function report(a,msg){a.log.unshift(msg);a.log.length=Math.min(10,a.log.length);return msg;}
export function build80(s,o,k,x,z){
 const a=station80(o);
 if(!Object.hasOwn(parts80,k)||k==='core'||a.rooms.length>=36)return 'Bis zu 36 Module pro Station.';
 if(!slots(a).some(m=>m.x===x&&m.z===z))return 'Wähle einen freien Anschluss.';
 const bill=parts80[k][1];if(!spend(s,bill))return 'Benötigt · '+cost50(bill);
 a.rooms.push({k,x,z,paid:!s.creative});
 if(!o.modules.includes(k))o.modules.push(k);
 return report(a,parts80[k][0]+' angedockt');
}
export function remove80(s,o,m){
 const a=station80(o);
 if(!a.rooms.includes(m)||m.k==='core')return 'Die Kommandozentrale bleibt erhalten.';
 const left=a.rooms.filter(t=>t!==m),seen=new Set([left[0]]);
 for(const p of seen)for(const t of left)if(Math.abs(t.x-p.x)+Math.abs(t.z-p.z)===1)seen.add(t);
 if(seen.size!==left.length)return 'Damit würdest du einen Gang abtrennen.';
 if(m.k==='habitat'&&left.filter(t=>t.k==='habitat').length*2<a.crew)return 'Zuerst Crew zurückholen.';
 if(!left.some(t=>t.k===m.k)){
   if(m.k==='dock'&&(a.crew||a.flight||o.trip))return 'Der Hafen wird noch gebraucht.';
   o.modules=o.modules.filter(k=>k!==m.k);
 }
 a.rooms=left;
 if(m.paid)for(const [k,n] of Object.entries(parts80[m.k][1]))s.inv[k]=(s.inv[k]||0)+n;
 return report(a,'Modul abgekoppelt');
}
export function grid80(o){
 const a=station80(o),n={};let load=0;
 for(const m of a.rooms)if(!m.fault){n[m.k]=(n[m.k]||0)+1;load+=parts80[m.k][2];}
 const q=orbit50(o.alt,o.e,o.inc,(a.time+(a.offset||0))*60);
 const eclipse=q.x<0&&Math.hypot(q.y,q.z)<6371;
 const gen=1+(n.solar||0)*(eclipse?0:12),cap=120+240*(n.battery||0);
 return {n,gen,load,cap,eclipse,live:gen>=load||a.power>0,q};
}
export function action80(s,o,op,i=0){
 const a=station80(o),{n,live}=grid80(o);
 if(op==='return'){if(!a.crew)return 'Keine Crew an Bord.';a.crew--;return report(a,crew80[a.crew]+' ist zurück auf der Erde.');}
 if(op==='repair'){
   const t=a.rooms.find(m=>m.fault);if(!t)return 'Alle Systeme intakt.';
   if(!spend(s,{stahl:1}))return '1 Stahl nötig.';
   delete t.fault;return report(a,parts80[t.k][0]+' repariert.');
 }
 if(op==='collect'){
   if(!Object.values(a.stock).some(Boolean))return 'Frachtraum leer.';
   if(!n.dock)return 'Raumhafen benötigt.';
   for(const [k,v] of Object.entries(a.stock))s.inv[k]=(s.inv[k]||0)+v;
   const msg=cost50(a.stock);a.stock={};return report(a,'Zur Erde · '+msg);
 }
 if(op==='power'){
   if(a.power>=grid80(o).cap)return 'Speicher voll.';
   if(!spend(s,{akkupack:1}))return 'Ein Akkupack fehlt.';
   a.power=Math.min(grid80(o).cap,a.power+120);return report(a,'Notstrom eingespeist');
 }
 if(!n.dock)return 'Baue zuerst einen Raumhafen.';
 if(op==='supply'){
   if(!spend(s,{nahrung:5,wasserkanne:1}))return '5 Nahrung und 1 Wasserkanne nötig.';
   a.food+=5;a.air=100;return report(a,'Versorgungskapsel angekommen');
 }
 if(!live)return 'Strom fehlt. Solarflügel oder Akkupack einsetzen.';
 if(op==='crew'){
   if(!n.air||!n.solar||!n.habitat)return 'Solarflügel, Wohnquartier und Luftaufbereitung nötig.';
   if(a.crew>=Math.min(8,n.habitat*2))return 'Alle Betten belegt.';
   if(a.air<40||a.food<2)return 'Versorgung auffüllen.';
   return report(a,crew80[a.crew++]+' ist eingezogen.');
 }
 if(op==='ship'){
   if(a.ship)return 'Schiff bereits gebaut.';
   if(!n.factory||!a.crew)return 'Orbitalwerft und Crew fehlen.';
   const bill={titan:3,stahl:8,chip:3,motor:3};
   if(!spend(s,bill))return cost50(bill);
   a.ship=true;return report(a,'Sternenschiff AURORA startklar');
 }
 if(op==='launch'&&Number.isInteger(i)&&routes80[i]){
   const [name,duration,science]=routes80[i];
   if(a.flight)return 'Schiff unterwegs.';
   if(!a.crew||!a.ship)return 'Crew und Sternenschiff nötig.';
   if(i>=2&&!n.scope)return 'Sternwarte fehlt.';
   if(a.science<science)return science+' Forschungspunkte nötig.';
   if(!spend(s,{treibstoff:2}))return '2 Treibstoff nötig.';
   a.flight={i,left:duration,start:a.time};return report(a,'Start nach '+name);
 }
 return 'Auftrag prüfen.';
}
export function step80(o,dt){
 const a=o.base80;if(!a||dt<=0)return;
 a.time+=dt;
 const {n,gen,load,cap}=grid80(o);
 a.power=Math.max(0,Math.min(cap,a.power+dt*(gen-load)));
 const live=gen>=load||a.power>0;
 const add=(k,v)=>a.stock[k]=Math.min(999,(a.stock[k]||0)+v);
 if(a.flight&&(a.flight.left-=dt)<=0){
   if(a.flight.freight120){
     const {k,count}=a.flight.freight120;
     const n=Math.min(count,999-(a.stock[k]||0));
     add(k,n);
     if(n<count){a.flight.freight120.count-=n;a.flight.left=5;}
     else {delete a.flight;report(a,'Koloniefracht entladen · '+k);}
   }else{
   const i=a.flight.i,[name,,,loot]=routes80[i];
   for(const [k,v] of Object.entries(loot))add(k,v);
   if(!a.visits.includes(i))a.visits.push(i);
   delete a.flight;report(a,'Rückkehr · '+name+' · Fracht bereit');
   }
 }
 if(a.time>=a.next){
   a.next=a.time+360;
   const target=a.rooms.find(m=>['lab','scope','mine','factory','garden'].includes(m.k)&&!m.fault);
   if(target&&!(live&&n.shield)){target.fault=true;report(a,'Mikrometeorit · '+parts80[target.k][0]+' ausgefallen');}
 }
 a.air=Math.max(0,Math.min(100,a.air+dt*((live?n.air||0:0)*2-a.crew*.5)));
 if(a.crew)a.food=Math.max(0,a.food-dt*a.crew/90);
 if(!a.air||!a.food){
   if(a.crew){report(a,'Crew zur Sicherheit evakuiert');a.crew=0;}
 }
 if(!live)return;
 if(n.garden){
   a.harvest=(a.harvest||0)+dt*n.garden;
   while(a.harvest>=45){a.harvest-=45;if(a.food<20)a.food++;else add('nahrung',1);}
 }
 if(!a.crew)return;
 a.science=Math.min(999,a.science+dt*(n.lab||0)*(1+(n.scope||0))*.25*Math.sqrt(a.crew));
 if(n.mine){
   a.ore=(a.ore||0)+dt*n.mine;
   while(a.ore>=25){a.ore-=25;add('eisenerz',3);}
 }
 if(n.factory&&a.stock.eisenerz>=3){
   a.refine=(a.refine||0)+dt*n.factory;
   if(a.refine>=20){a.refine-=20;a.stock.eisenerz-=3;add('stahl',1);}
 }
}
