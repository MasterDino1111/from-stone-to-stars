import {month180} from './region180.js';
import {crater15,hazards,naturalHazard} from './storm15.js';
import {ITEMS} from './data.js';
import {inspect,cleanPlan} from './invent.js';
import {spend} from './research36.js';
import {material} from './systems.js';
import {lab,log,install50,distance} from './world50.js';

export const tech=['Landwirtschaft','Metallbau','Elektrotechnik','Robotik','Raumfahrt','Kolonien'];
export const trades=['holz','eisen','kabel','chip','motor','silizium'];
export const traits=['Erfinderisch','Gesellig','Ehrgeizig','Hilfsbereit'];
export function civ(s){
 const v=lab(s);
 return v.six??={patents:[],orders:[],partners:['Nordhafen','Talheim','Azur'].map((name,i)=>({name,pop:12+i*7,science:i*12,stock:8,trust:40})),clock:0,months:0,news:[],fund:0,tech:0,dividend:0,limit:25,pace:1};
}
export function report(c,text){
 c.news.unshift(text);if(c.news.length>12)c.news.pop();
}
export function patent(s,raw,name){
 const c=civ(s),plan=cleanPlan(raw),a=inspect(plan);
 name=String(name||plan.name).trim().slice(0,28);
 if(!name||a.fault||plan.parts.length<2)return 'Wähle einen funktionierenden Entwurf mit mindestens zwei Teilen.';
 if(c.patents.length>=16||c.patents.some(p=>p.name===name||JSON.stringify(p.plan.parts)===JSON.stringify(plan.parts)&&p.plan.code===plan.code))return 'Name oder Konstruktion bereits eingetragen, oder Register voll.';
 if(!s.creative&&s.money<300)return '300 Taler für die Anmeldung nötig.';
 if(!s.creative)s.money-=300;
 c.patents.push({plan,name,value:Math.round(35+plan.parts.length*7+a.motors*32+a.joints*12),stock:0,sold:0,earned:0,licenses:[]});
 return 'Patent eingetragen · '+name;
}
export function produce(s,i){
 const a=civ(s).patents[i];if(!a||a.stock>=20)return 'Lager voll.';
 if(!spend(s,inspect(a.plan).bill))return 'Bauteile fehlen.';
 a.stock++;return 'Ein Exemplar im Verkauf.';
}
export const level=q=>Math.min(5,Math.floor(q.science/40));
export function trade(s,i,mode,index){
 const c=civ(s),q=c.partners[i];if(!q)return 'Handelspartner fehlt.';
 const k=trades[level(q)];
 if(mode==='buy'){
   if(q.stock<1||s.money<60)return 'Ware oder Taler fehlen.';
   q.stock--;s.money-=60;s.inv[k]=(s.inv[k]||0)+1;return '+1 '+ITEMS[k].name;
 }
 if(mode==='research'){
   if(q.project)return 'Projekt läuft bereits.';
   if(!spend(s,{chip:2,kabel:4}))return '2 Chips und 4 Kabel nötig.';
   q.project=3;return 'Gemeinsame Forschung läuft drei Monate.';
 }
 const a=c.patents[index];if(!a||a.licenses.includes(i))return 'Keine neue Lizenz verfügbar.';
 if(q.trust<40)return 'Zuerst gemeinsam forschen.';
 a.licenses.push(i);return 'Lizenzvertrag abgeschlossen.';
}
export function recycle(s,k){
 if(!Object.hasOwn(ITEMS,k)||!(s.inv[k]>=3))return 'Drei Stück benötigt.';
 const out=({Holz:'holz',Gestein:'stein',Eisen:'eisen',Stahl:'eisen',Kupfer:'kupfer',Glas:'sand',Kunststoff:'granulat',Organisch:'erde',Aluminium:'aluminium',Faser:'tuch',Wasser:'wasserkanne',Keramik:'ton'})[material(k).group];
 if(!ITEMS[out])return 'Kein verwertbares Material.';
 s.inv[k]-=3;s.inv[out]=(s.inv[out]||0)+1;return 'Zurückgewonnen · '+ITEMS[out].name;
}
export function advanceMonth(s){
 const c=civ(s),d=s.journey.district,people=d?.sites.flatMap(b=>b.families||[])||[];
 c.months++;c.dividend=0;
 for(const [i,q] of c.partners.entries()){
   const before=level(q);
   q.science+=1+(i===c.months%3?1:0);
   q.stock=Math.min(50,q.stock+1+before);q.pop+=1+before;
   if(q.project&&!--q.project){
     q.science+=12;c.tech+=12;q.trust=Math.min(100,q.trust+15);report(c,q.name+' · Forschung abgeschlossen');
   }
   if(level(q)>before)report(c,q.name+' erforscht '+tech[level(q)]);
   if(level(q)===5)q.colonies=1+Math.floor((q.science-200)/70);
   let demand=Math.min(6,1+level(q));
   for(const a of c.patents){
     const licensed=a.licenses.includes(i);
     const n=Math.min(a.stock,demand),royalty=licensed?Math.floor(a.value*(.09+q.trust/1000)):0;
     const income=Math.floor((n*a.value*(1+Math.min(80,c.tech)/200)+royalty)*(d?.soc?.crisis?.72:1));
     a.stock-=n;a.sold+=n;demand-=n;a.earned+=income;c.dividend+=income;
   }
 }
 s.money+=c.dividend;
 const firms=[];
 for(const [i,f] of people.entries()){
   f.trait??=f.i%4;
   const other=people[(i+1)%people.length];
   if(other!==f){
     const change=(c.months+i)%5===0?-18:4+(f.trait===1?4:0);
     f.bond=Math.max(0,Math.min(100,(f.friend===other.i?f.bond:50)+change));
     f.friend=other.i;
     if(change<0){f.joy=Math.max(0,f.joy-3);f.last60='Streit';}
     else if(f.bond>=75){f.joy=Math.min(100,f.joy+2);f.last60='Freundschaft';}
   }
   if(f.grown&&!f.apprentice)f.apprentice=['Technik','Pflege','Handwerk','Handel'][f.trait];
   if(!f.firm&&f.age<65&&f.cash>=1800&&!f.work){
     f.cash-=900;f.firm={name:['Elektronik','Café','Baufirma','Pflegedienst'][f.trait],fund:900};
     report(c,'Neugründung · '+f.firm.name+' der Familie '+f.i);
   }
   if(f.firm){
     const firm=f.firm;firm.fund+=d.soc?.crisis?-120:80+Math.min(80,people.length*5);
     if(firm.fund<=0){delete f.firm;continue;}
     if(firm.fund>1000){f.cash+=70;firm.fund-=70;}
     if(!f.work)f.job=firm.name;
     firms.push(firm);
   }
 }
 for(const f of people)if(!f.work&&!f.firm&&f.age<65){
   const employer=firms.find(t=>t.fund>=1100);
   if(employer){employer.fund-=120;f.cash+=120;f.job=employer.name;}
 }
 month180(s,c,people);
 c.unemployed=people.filter(f=>!f.job&&f.age<65).length;
 if(c.autoSpace&&c.tech>=36&&c.dividend>=60&&s.money>=60){
   s.money-=60;c.fund+=60;
   if(c.fund>=600){c.fund-=600;c.settlers=(c.settlers||0)+4;report(c,'Vier Menschen erreichen die Orbitalkolonie.');}
 }
}
export function catchUp(s,stamp,now=Date.now()){
 const v=s.journey?.world50;if(!v?.six||!stamp)return;
 const c=v.six,dt=Math.min(604800,Math.max(0,(now-Math.max(stamp,c.last||0))/1000));
 c.last=now;c.clock+=dt;
 while(c.clock>=300){advanceMonth(s);c.clock-=300;}
}
export function order(s,p,index){
 const v=lab(s),c=civ(s),list=v.templates[index];
 if(!list||c.orders.length>=8)return 'Bauplan fehlt oder Warteschlange voll.';
 if(!s.creative&&s.money<250)return '250 Taler nötig.';
 if(!s.creative)s.money-=250;
 c.orders.push({list:structuredClone(list),pos:{x:p.pos.x,y:p.pos.y,z:p.pos.z},face:p.face,left:8+list.length*3});
 return 'Bautrupp unterwegs · Material bei Baubeginn bereithalten.';
}
export function construction(s,w,dt){
 const c=civ(s),a=c.orders[0];if(!a)return;
 a.left-=dt;if(a.left>0)return;
 const r=install50(s,w,a,a.list);
 if(!r.includes('montiert')&&!s.creative)s.money+=250;
 report(c,'Bautrupp · '+r);c.orders.shift();
}
export function structures(v,dt){
 const parts=v.items.filter(o=>o.kind==='part').sort((a,b)=>b.y-a.y);
 for(const o of parts)o.load=0;
 for(const o of parts){
   if(o.shape===13)o.cure=Math.min(60,(o.cure||0)+dt);
   if(o.ruin)continue;
   const under=o.up<=200?[]:parts.filter(t=>t!==o&&!t.ruin&&t.y<o.y&&Math.abs(t.y+t.h-o.y)<.35&&distance(t,o)<(t.l+o.l)/2+.1);
   const mass=o.l*o.h*([1,3,2,1.5][o.mat])*(o.shape===13?4:1);
   o.capacity=o.shape===13?o.l*3*(1+o.cure):o.l*[15,36,45,9][o.mat];
   const overload=o.load>o.capacity||o.up>200&&!under.length;
   o.strain=Math.max(0,(o.strain||0)+(overload?dt:-dt));
   if(o.strain>12&&v.six?.hazards){o.ruin=true;log(v,'Einsturz · Bauteil #'+o.id);continue;}
   for(const t of under)t.load+=(o.load+mass)/under.length;
 }
}
export const utilityNames=['Steckdose','Lichtschalter','Küche','Dusche','Heizung','Aufzug','Wassertank','Drucklufttank','Industrie-PC','Kühlschrank','Klimaanlage','Toilette','Sicherungskasten'];
export const utilities=[{kabel:2,kupfer:1},{kabel:1,ledmodul:1},{stahl:3,holz:3},{glas:2,rohrteil:2},{rohrteil:2,kohle:2},{motor:2,kabel:4,stahl:6},{glas:2,rohrteil:1},{stahl:3,rohrteil:2},{chip:2,ledmodul:1,kabel:2},{stahl:3,kabel:1,motor:1},{motor:1,rohrteil:2,kabel:2},{stein:2,rohrteil:1},{kabel:2,kupfer:2}];
export function device(s,p,id){
 const v=lab(s),q={x:p.pos.x+2*Math.cos(p.face),z:p.pos.z-2*Math.sin(p.face),y:p.pos.y};
 if(!utilities[id]||v.items.length>=160||v.items.some(o=>o.kind==='device'&&distance(o,q)<.8&&Math.abs(o.y-q.y)<1.8))return 'Mehr Platz nötig.';
 if(!spend(s,utilities[id]))return 'Material fehlt.';
 v.items.push({...q,kind:'device',unit:id,id:++v.serial,active:true,store:0,level:0,lift:0,h:12,shape:id===5?12:undefined,a:0,l:1.4});
 return 'Montiert · '+utilityNames[id];
}
export function useUnit(s,p,o,target){
 const v=lab(s),c=civ(s);
 if(o.unit===5){
   if(!Number.isInteger(target)||target<0||target>4||!o.powered)return 'Strom und Etage 0–4 nötig.';
   o.level=target;return 'Fahrt zu Etage '+target;
 }
 if(o.unit===6){if(o.store>=8||!spend(s,{wasserkanne:1}))return 'Tank voll oder Wasser fehlt.';o.store++;return 'Wasser eingefüllt.';}
 if(o.unit===0){if(o.store>=360||!spend(s,{akkupack:1}))return 'Akku fehlt oder Speicher voll.';o.store+=180;return 'Strom für 180 Sekunden.';}
 if(o.unit===12){o.active=!o.active;return o.active?'Sicherung ein':'Stromkreis getrennt';}
 if(o.unit===11){
   const tank=v.items.find(t=>t.unit===6&&t.store>=1&&(distance(t,o)<8||linked70(v,t,o,17)));
   if(!tank)return 'Wassertank fehlt oder ist leer';
   tank.store--;const drain=v.items.find(t=>t.kind==='filter'&&t.active&&linked70(v,o,t,18));
   if(drain)drain.storage=Math.min(6,drain.storage+.8);
   else if(s.journey.district?.soc)s.journey.district.soc.waste++;
   return 'Gespült';
 }
 if(!o.powered)return 'Geladene Steckdose im Umkreis von 8 m nötig.';
 if(o.unit===9){
   if(target==='take'){if(o.store<1)return 'Leer';o.store--;s.inv.nahrung=(s.inv.nahrung||0)+1;return 'Eine Nahrung entnommen';}
   if(o.store>=24||!spend(s,{nahrung:1}))return 'Voll oder Nahrung fehlt';
   o.store++;return 'Eingelagert';
 }
 if(o.unit===2){
   if(!spend(s,{fleisch:1}))return 'Rohes Fleisch fehlt.';
   s.inv.braten=(s.inv.braten||0)+1;return 'Braten zubereitet.';
 }
 if(o.unit===3){
   const tank=v.items.find(t=>t.unit===6&&t.store>=1&&(distance(t,o)<8||linked70(v,t,o,17)));
   if(!tank||distance(o,p.pos)>2.6)return 'Stelle dich zur Dusche. Wassertank im Umkreis von 8 m nötig.';
   const drain=v.items.find(t=>t.kind==='filter'&&t.active&&linked70(v,o,t,18));
   if(drain)drain.storage=Math.min(6,drain.storage+.8);
   else if(s.journey.district?.soc)s.journey.district.soc.waste++;
   tank.store--;c.dirt=0;c.wet=1;return 'Anzug gereinigt.';
 }
 o.active=!o.active;return o.active?'Ein':'Aus';
}
export function hazard(s,k){
 const c=civ(s);
 if(!s.creative||!hazards.includes(k))return 'Nur im Kreativmodus.';
 if(k==='Ausbruch'&&!crater15())return 'Wähle auf der Startkarte einen Vulkan als Startort.';
 delete c.wave15;delete c.front15;c.event=k;c.left=18;return k+' ausgelöst';
}
import {pressure194} from './expedition194.js';
export function tick60(s,w,p,dt,sky,winter,fluid,fx){
 const c=civ(s),v=lab(s);
 c.clock+=dt;if(c.clock>=300){c.clock-=300;advanceMonth(s);}
 c.elapsed=(c.elapsed||0)+dt;
 const units=v.items.filter(o=>o.kind==='device');
 for(const o of units){
   if(o.unit===0){
     const load=units.filter(t=>t.powered&&t.active&&[4,9,10].includes(t.unit)&&distance(o,t)<8).length;
     o.store=Math.max(0,o.store-dt*(1+load*.35));
   }
   o.powered=o.unit===0?o.store>0:units.some(t=>t.unit===0&&t.store>0&&(distance(o,t)<8&&Math.abs(t.y-o.y)<5||linked70(v,t,o,19)));
   if(o.unit!==12&&o.unit!==0&&units.some(t=>t.unit===12&&!t.active&&distance(t,o)<6))o.powered=false;
   if(o.unit===9&&o.store>0&&!o.powered){
     o.warm=(o.warm||0)+dt;if(o.warm>=120){o.warm=0;o.store--;}
   }
   if(o.unit===5&&o.powered)o.lift+=Math.sign(o.level*3-o.lift)*Math.min(dt,Math.abs(o.level*3-o.lift));
   if(o.unit===7&&o.powered&&o.active)o.store=Math.min(10,o.store+dt*.35);
   if(o.unit===8&&o.active&&o.powered){
     const value=o.rule===1?sky.rain>.3:o.rule===2?distance(o,p)<5:sky.hour<6||sky.hour>=19;
     for(const t of v.items)if(t.id===o.output)t.active=value;
   }
 }
 construction(s,w,dt);
 if(c.elapsed<1)return;
 c.elapsed-=1;
 structures(v,1);
 const cooler=units.some(t=>t.unit===10&&t.active&&t.powered&&distance(t,p)<5);
 const heater=units.some(t=>t.unit===4&&t.active&&t.powered&&distance(t,p)<5);
 c.temp=Math.round((sky.wx?.temp??(19-26*winter-.0065*p.y))-3*sky.rain+4*Math.cos((sky.hour-14)*Math.PI/12)+(heater?15:0)-(cooler?9:0)+60*(fluid?.heatAt(p.x,p.z)||0));
 c.wet=Math.max(0,Math.min(1,(c.wet||0)+(sky.rain>.2?.1:heater?-.18:-.025)));
 pressure194(c,crater15(),fx?.warn);
 if(!c.left&&c.hazards&&v.clock>0&&Math.floor(v.clock)%420===0){c.left=18;c.event=naturalHazard(p,sky.wx,Math.floor(v.clock/420)-1);}
 if(c.left>0){
   if(c.left===18&&c.event==='Ausbruch'){c.force194=1+((c.cycle194||0)%3);c.cycle194=(c.cycle194||0)+1}
   if(c.left===18){report(c,c.event);fx?.warn(c.event);}
   if(c.event==='Ausbruch'&&crater15())fluid?.erupt(c.force194||1);
   if(c.event==='Erdrutsch'&&c.left===18)fx?.slide();
   if(c.event==='Seebeben'&&c.left===18)for(const b of s.journey.district?.sites||[])if((b.y??p.y)<5)b.damage=Math.min(90,(b.damage||0)+4);
   c.left--;
 }
 for(const o of v.items){
   if(o.ruin)continue;
   const heat=fluid?.heatAt(o.x,o.z,o.y)||0;
   if(heat>.2){
     o.heat=Math.min(1400,(o.heat||20)+heat*130);
     if(o.kind==='part'&&(o.mat===0&&o.heat>290||o.mat===2&&o.heat>950)){o.ruin=true;report(c,'Hitzeschaden · #'+o.id);}
     if(o.unit===6&&o.store>0){o.store--;fx?.steam(o);}
   }else if(o.heat)o.heat=Math.max(20,o.heat-30);
   if(o.kind==='rig'&&o.air!=null){
     const tank=units.find(t=>t.unit===7&&t.store>=.2&&distance(t,o)<6);
     if(tank&&o.running){tank.store-=.2;o.air=1;}
   }
 }
}

// Link fittings by their two physical ends, including bends between pipes.
export function linked70(v,source,target,shape){
 const ends=[];
 for(const o of v.items)if(o.shape===shape&&!o.ruin){
   const dx=Math.cos(o.a)*o.l/2,dz=-Math.sin(o.a)*o.l/2;
   ends.push([{x:o.x-dx,z:o.z-dz,y:o.y},{x:o.x+dx,z:o.z+dz,y:o.y}]);
 }
 const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,(a.y||0)-(b.y||0))<1.35;
 const queue=[source],seen=new Set();
 for(const p of queue)for(const pair of ends){
   if(seen.has(pair)||!pair.some(q=>near(q,p)))continue;
   if(pair.some(q=>near(q,target)))return true;
   seen.add(pair);queue.push(...pair);
 }
 return false;
}
