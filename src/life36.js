import {expertise} from './district.js';
import {spend,testSample,tune} from './research36.js';
import {region} from './regions.js';
import {near,mount} from './projects.js';
import {isWater} from './terrain.js';
import {ITEMS} from './data.js';

export const ice=(x,z,winter)=>winter>.7&&Math.hypot(x+50,z-44)<11&&isWater(x,z);
export const house=b=>['haus2','haus3','haus4','haus3o','steinhuette'].includes(b.type);
export const services=['Wohnhaus','Schule','Klinik','Restaurant','Laden'];
export const cargo=['holz','stein','eisen','stahl','nahrung','kupfer'];
export const closest=(w,p,t)=>near(w,p,b=>b.type===t);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function manage(s,w,p,a){
 const j=s.journey,pos=p.pos,c=j.civic;
 if(a.op==='test')return testSample(s,a);
 if(a.op==='fit')return tune(s,near(w,pos,b=>mount(s,b)),a.i);
 if(a.op==='discard'){j.samples?.splice(a.i,1);return 'Probe entfernt.';}
 if(a.op==='compost'){
   const r=region(s,pos.x,pos.z);
   if(!j.regions||!Object.values(j.regions).includes(r))return 'Gehe zu einem bewirtschafteten Feld.';
   if((r.fertility??85)>=100)return 'Der Boden ist bereits gesättigt.';
   if(!spend(s,{nahrung:2}))return 'Zwei Nahrung fehlen.';
   r.fertility=Math.min(100,(r.fertility??85)+25);return 'Kompost ausgebracht.';
 }
 if(a.op==='plant'||a.op==='oak'){
   const trees=j.orchard??=[],x=Math.floor(pos.x+2*Math.cos(p.face)),z=Math.floor(pos.z-2*Math.sin(p.face));
   if(trees.length>=64||isWater(x+.5,z+.5)||w.at(x,z)||w.nodeTiles?.has(x+','+z)||trees.some(o=>dist(o,{x,z})<2))return 'Wähle freien Boden zwei Meter vor dir. Maximal 64 Bäume.';
   if(!spend(s,{nahrung:1}))return 'Du brauchst eine Nahrung als Saatgut.';
   trees.push({x,z,growth:0,species:a.op==='oak'?1:0});return 'Setzling gepflanzt.';
 }
 if(a.op==='cut'){
   const i=j.orchard?.findIndex(o=>o.growth>=100&&dist(pos,o)<5);
   if(!(i>=0))return 'Kein ausgewachsener Baum im Umkreis von 5 m.';
   const [tree]=j.orchard.splice(i,1);
   s.inv.holz+=tree.species?8:6;
   return tree.species?'Acht Holz geerntet.':'Sechs Holz geerntet.';
 }
 if(a.op==='town'&&!c){
   if(!a.name?.trim()||!a.unit?.trim()||(!w.buildings.some(house)&&!j.district?.sites.some(o=>o.kind===0)))return 'Gib Stadt und Währung einen Namen und baue ein Wohnhaus.';
   j.civic={name:a.name.trim().slice(0,24),unit:a.unit.trim().slice(0,14),cash:0,debt:0,roles:{},homes:{},food:0,turn:0};
   return 'Stadtrat gegründet.';
 }
 if(c){
   if(a.op==='exchange'&&s.money>=5){s.money-=5;c.cash+=10;return '5 Taler eingezahlt.';}
   if(a.op==='loan'&&!c.debt){c.cash+=40;c.debt=44;return '40 gutgeschrieben. Rückzahlung inklusive Zins 44.';}
   if(a.op==='repay'&&c.cash>=c.debt&&c.debt){c.cash-=c.debt;c.debt=0;return 'Kredit zurückgezahlt.';}
   if(a.op==='meal'&&spend(s,{nahrung:5})){c.food+=5;return 'Fünf Rationen eingelagert.';}
   if(a.op==='role'){
     const b=near(w,pos,house);
     if(a.i===1)return 'Schulen im Stadtbau einrichten und Lehrkräfte einstellen.';
     if(!b||!services[a.i])return 'Gehe zu einem Wohnhaus.';
     if(c.roles[b.id]===a.i)return 'Schon eingerichtet.';
     if(c.homes[b.id])return 'Dieses Haus ist bewohnt.';
     if(a.i&&c.cash<10)return 'Der Umbau kostet 10 Stadtmünzen.';
     if(a.i)c.cash-=10;
     c.roles[b.id]=a.i;return services[a.i]+' eingerichtet.';
   }
 }
 const b=closest(w,pos,'rover');
 if(a.op==='trailer'&&b){
   const all=j.trailers??={};
   if(all[b.id])return 'Anhänger bereits montiert.';
   if(!spend(s,{stahl:2,holz:4}))return 'Es fehlen Bauteile.';
   all[b.id]={};return 'Anhänger montiert.';
 }
 const box=j.trailers?.[b?.id];
 if(box&&a.op==='unhook'&&!box.n){delete j.trailers[b.id];if(!s.creative){s.inv.stahl+=2;s.inv.holz+=4;}return 'Anhänger zerlegt.';}
 if(box&&a.op==='load'&&cargo.includes(a.k)&&(!box.n||box.k===a.k)&&(box.n||0)<30&&spend(s,{[a.k]:5})){
   box.k=a.k;box.n=(box.n||0)+5;return 'Fracht verladen.';
 }
 if(box&&a.op==='unload'&&box.n){s.inv[box.k]=(s.inv[box.k]||0)+box.n;const msg=box.n+' '+ITEMS[box.k].name+' entladen.';box.n=0;return msg;}
 if(a.op==='wagon202'){
   const station=closest(w,pos,'ladebahnhof');
   if(!station||station.ride)return 'Gehe zu einem ruhenden Ladebahnhof.';
   const trains=j.trains202??={},n=trains[station.id]||0;
   if(n>=4)return 'Maximal vier Güterwagen.';
   if(!spend(s,{stahl:3,holz:4,achse:2}))return 'Es fehlen 3 Stahl, 4 Holz oder 2 Achsen.';
   trains[station.id]=n+1;return 'Güterwagen angekuppelt.';
 }
 const t=j.transit??={};
 if(a.op==='signal'||a.op==='interval'){
   const target=closest(w,pos,a.op==='signal'?'strasse':'ladebahnhof');
   if(!target)return 'Gehe näher an die Strasse oder den Ladebahnhof.';
   if(a.op==='signal')t[target.id]=!t[target.id];
   else if([0,15,30,60].includes(a.i))t[target.id]=a.i;
   return 'Verkehrssteuerung aktualisiert.';
 }
 return 'Prüfe Vorräte, Guthaben und Standort.';
}
export function lifeTick(w,s,dt,winter){
 const j=s.journey,c=j.civic;
 w.traffic=j.transit;w.trains202=j.trains202;
 w.bioTime=(w.bioTime||0)+dt;
 if(w.bioTime<3)return;
 const elapsed=w.bioTime;w.bioTime=0;
 for(const o of j.orchard?.slice()||[]){
   const r=region(s,o.x,o.z);
   if(w.at(o.x,o.z))continue;
   const mature=o.growth>=100;
   const light=.15+.85*Math.max(0,Math.min(1,w.daylight??1));
   o.growth=Math.min(100,o.growth+elapsed*light*(.5+(r.fertility??85)/170)*(1+.1*expertise(j.district,11,12))/(o.species?2.7:1.8)*(1-winter*.88)*Math.min(1,r.water/50)*(1-r.smog*.008));
   if(mature&&j.orchard.length<64&&!o.seeded&&r.water>=30&&winter<.6){
     o.bloom=(o.bloom||0)+elapsed;
     if(o.bloom>=90){
       o.bloom=0;
       for(let i=0;i<8;i++){
         const a=i*Math.PI/4+o.x*.3,x=o.x+Math.round(Math.cos(a)*4),z=o.z+Math.round(Math.sin(a)*4);
         if(w.at(x,z)||w.nodeTiles?.has(x+','+z)||w.cityTiles?.has(x+','+z)||isWater(x+.5,z+.5)||j.orchard.some(t=>dist(t,{x,z})<2))continue;
         o.seeded=true;j.orchard.push({x,z,growth:0,species:o.species||0});break;
       }
     }
   }
 }
 const staff=j.district;
 const industry=Math.min(20,expertise(staff,9,10,16))+(staff?.soc?.tech.length>=2?8:0);
 w.civicBoost=1+((c?.bonus||0)+industry)/100;
 if(!c)return;
 c.time=(c.time||0)+elapsed;
 if(c.time<60)return;
 c.time-=60;c.turn++;
 const houses=w.buildings.filter(house).concat((j.district?.sites||[]).filter(b=>b.kind===0&&(b.res!=null||b.families?.length)).map(b=>({id:'city'+b.id}))),residents=houses.filter(b=>!c.roles[b.id]&&!b.broken&&!b.flooded);
 for(const id in c.homes)if(!houses.some(b=>String(b.id)===id))delete c.homes[id];
 const service=i=>staff?.sites?.some(b=>b.kind===i&&staff.staff?.some(t=>t.id===b.id&&t.active))||houses.some(b=>c.roles[b.id]===i&&!b.broken&&!b.flooded);
 const clinic=service(2),school=j.district?.places||0,dining=service(3),shop=service(4);
 let skilled=0,served=0;
 for(const b of residents.slice(0,64)){
   if(!c.homes[b.id]&&!c.food)continue;
   const h=c.homes[b.id]??={age:0,edu:0,health:80};
   const fed=c.food>0||(dining&&served%2===1);
   if(fed){if(!dining||served%2===0)c.food--;served++;h.age=Math.min(18,h.age+1);if(served<=school)h.edu=Math.min(6,h.edu+Math.max(1,Math.floor(j.district.learning/school)));}
   h.health=Math.min(100,Math.max(0,h.health+(fed?5:-15)+(clinic?8+expertise(staff,1,2):0)));
   h.job=h.age<18?'Kind':h.edu>=6?'Techniker':'Hilfskraft';
   if(fed&&h.health>=50){skilled+=h.job==='Techniker'?3:h.age===18?1:0;if(shop)c.cash++;}
 }
 c.bonus=Math.min(20,skilled);w.civicBoost=1+(c.bonus+industry)/100;
}
