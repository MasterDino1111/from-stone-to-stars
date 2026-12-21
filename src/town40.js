// A city month belongs to the simulation clock. All monetary changes happen on the host.
import {applicants,roles,wishes,offer,survey,appraisal,syncPeople} from './district.js';
import {height,isWater} from './terrain.js';
import {inspectPlan} from './garage.js';
import {listHouse,apartments,expand42,actions42,market42,life42,month42,name42} from './living42.js';
import {poll100} from './lab100.js';
import {seek90} from './neighborhood90.js';
import {cityMonth70} from './city70.js';
import {develop} from './civic41.js';
import {transport} from './traffic41.js';
import {region} from './regions.js';
export const materials=['Fichte','Eiche','Granit','Marmor'];
export const extras=['Strom','Wasser','Garten','Pool','Garage','Versicherung','Licht','Renovieren','Etage','Besichtigung','Makler','Bautrupp'];
export const goods={nahrung:['Lebensmittel',12],holz:['Brennholz',8],stahl:['Stahl',38],glas:['Fenster',25],balken:['Möbel',55],auto:['Auto',3200]};
export const lines=['Bus','Bahn','Flug'];
const cap=(n,a,b)=>Math.min(b,Math.max(a,n));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const format=n=>String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'’');
export const payRate=t=>(t.salary??applicants[t.i][2]);
export const skill=t=>Math.min(5,applicants[t.i][1]+(t.rank||0));
export const city=d=>d.soc??={tax:0,bank:0,loan:0,stock:0,quote:100,rival:0,news:[],brand:'Sonnenwerk',logo:'◆',lines:[],products:[],waste:0,science:0,prices:{},tech:[],fleet:{},income:0,climate:0};
export const news=(c,text)=>{c.news.unshift(text);c.news.length=Math.min(20,c.news.length);};
export function valuation(b){
 const base=appraisal(survey(b.code,b.kind)).value;
 const plus=(b.power?1200:0)+(b.water?1500:0)+(b.garden?1800:0)+(b.pool?5000:0)+(b.garage?3200:0);
 const factor=1+(b.location||0)/100+(b.finish||0)*.06+(b.floors||0)*.28;
 return cap(Math.round((base*factor+plus)*(1-(b.damage||0)/150)),1000,100000);
}
export function neighborhood(w,d,b){
 const x=b.x+5,z=b.z+4;
 const road=w.buildings.some(o=>o.type==='strasse'&&Math.hypot(o.x-x,o.z-z)<10);
 const view=height(x,z)>4||[[12,0],[-12,0],[0,12],[0,-12]].some(([i,j])=>isWater(x+i,z+j));
 const services=new Set(d.sites.filter(o=>o.id!==b.id&&[1,2,3,4,5].includes(o.kind)&&distance(o,b)<36).map(o=>o.kind));
 return (road?4:0)+(view?6:0)+services.size*2;
}
export function price(b,i){
 const q=offer(b,i);
 if(!q)return null;
 const value=valuation(b);
 return {...q,value,price:q.valid?Math.floor(value*q.ratio):0};
}
export function rent(b,i){
 const q=price(b,i);return Math.max(1,Math.floor(q.price*(b.agent?1.1:1)/125));
}
export const tenant=(i)=>({i,cash:3500+i*400,joy:70,food:3,age:20+i*3,partner:false,kids:0,education:0,skill:1,taste:i%4,relation:50,car:null,job:null});
export const personal=['naturverbunden','gesellig','technikbegeistert','wissbegierig'];
export const surname=i=>wishes[i]?.[0]||name42(i);
export function occupants(b){return b.families||[];}
export function syncHomes(d){
 for(const b of d.sites)if(b.res!=null&&!b.families)b.families=[{...tenant(b.res),owner:true}];
}
export const cost=(b,k)=>[350,450,600,2400,1400,0,0,(b.damage||0)*30,1800*(1+(b.floors||0)),0,250,900][k];
export const salePrice=(c,k)=>Math.max(1,Math.round(goods[k][1]*(c.prices[k]??1)*(1+(c.shortage180||0))));
export function manageTown(s,w,a){
 const d=s.journey.district,c=city(d),b=d.sites.find(o=>o.id===a.id),i=a.i;
 syncHomes(d);
 if(a.cmd?.endsWith("42"))return actions42(s,d,b,a);
 const debit=n=>{if(!(n>=0&&s.money>=n))return false;s.money-=n;return true;};
 const charge=(n,bill={})=>{
   if(!s.creative&&Object.entries(bill).some(([k,v])=>!(s.inv[k]>=v)))return false;
   if(!debit(n))return false;
   if(!s.creative)for(const [k,v] of Object.entries(bill))s.inv[k]-=v;
   return true;
 };
 const fail='Taler, Material oder Voraussetzungen fehlen.';
 if(a.cmd==='brand'&&a.name?.trim()&&['◆','⚙','✦','▲','☀'].includes(a.logo)){
   c.brand=a.name.trim().slice(0,24);c.logo=a.logo;return 'Marke eingetragen.';
 }
 if(a.cmd==='tax'&&[0,5,10,15,20,25].includes(i)){c.tax=i;return 'Einkommensteuer geändert.';}
 if(a.cmd==='deposit'&&debit(500)){c.bank+=500;return '500 Taler eingezahlt.';}
 if(a.cmd==='withdraw'&&c.bank>=500){c.bank-=500;s.money+=500;return '500 Taler abgehoben.';}
 if(a.cmd==='borrow'&&!c.loan){s.money+=3000;c.loan=3300;return '3’000 geliehen. Monatlich 300 Taler bis 3’300.';}
 if(a.cmd==='repay'&&c.loan&&debit(c.loan)){c.loan=0;return 'Kredit abbezahlt.';}
 if(a.cmd==='share'&&i===1&&debit(c.quote)){c.stock++;return 'Eine Aktie gekauft.';}
 if(a.cmd==='share'&&i===-1&&c.stock>0){c.stock--;s.money+=c.quote;return 'Eine Aktie verkauft.';}
 if(a.cmd==='recycle'&&c.waste>=5){const n=Math.floor(c.waste/5);c.waste%=5;s.inv.holz=(s.inv.holz||0)+n;return n+' Holz zurückgewonnen.';}
 if(a.cmd==='license'&&!c.license&&debit(100)){c.license=true;return 'Fahrschule abgeschlossen. Der Stadtverkehr kann starten.';}
 if(a.cmd==='product'){
   const k=a.k;
   if(!Object.hasOwn(goods,k)||c.products.length>=12||!a.name?.trim()||![80,100,120].includes(i))return fail;
   const design=k==='auto'&&s.journey.designs?.[a.id],stats=design&&inspectPlan(design,'rover');
   if(k==='auto'&&(!stats||stats.error||w.byId(a.id)?.type!=='rover'))return 'Zuerst einen eigenen Rover in der Garage montieren.';
   if(!charge(0,k==='auto'?stats.bill:{[k]:5}))return 'Fünf Waren oder die Teile für ein weiteres Fahrzeug fehlen.';
   c.products.push({name:a.name.trim().slice(0,20),k,count:k==='auto'?1:5,factor:i,design:design||undefined});
   return 'Ware im Schaufenster. Familien kaufen zum Monatswechsel.';
 }
 if(a.cmd==='takeback'&&c.products[i]){
   const p=c.products[i],bill=p.k==='auto'?inspectPlan(p.design,'rover').bill:{[p.k]:p.count};
   for(const [k,n] of Object.entries(bill))s.inv[k]=(s.inv[k]||0)+n;
   c.products.splice(i,1);return 'Material ins Lager zurückgelegt.';
 }
 if(a.cmd==='route'&&b&&lines[i]&&d.sites.some(o=>o.id===a.to&&o.id!==b.id)){
   if(!c.license||c.lines.length>=8||!debit([500,2000,5000][i]))return fail;
   c.lines.push({from:b.id,to:a.to,type:i,passengers:0});transport(w,d);return c.lines.at(-1).blocked?'Linie geplant · Strecke fehlt.':lines[i]+'linie eröffnet.';
 }
 if(a.cmd==='cancel'&&c.lines[i]){c.lines.splice(i,1);return 'Linie eingestellt.';}
 if(a.cmd==='station'&&b&&[0,1].includes(i)&&!b.station&&debit(500)){b.station=i===0?'Tankstelle':'Ladestation';return b.station+' eröffnet.';}
 if(a.cmd==='service'&&w.byId(a.id)?.type==='rover'){
   const f=c.fleet[a.id]??={wear:0,charge:100};
   const nearby=d.sites.find(o=>o.station&&distance({x:o.x+5,z:o.z+4},w.byId(a.id))<25);
   if(i===0&&nearby&&debit(20)){f.charge=100;return 'Energiespeicher voll.';}
   if(i===1&&d.staff.some(t=>t.active&&applicants[t.i][3]===9)&&debit(80)){f.wear=0;return 'Werkstatt hat den Rover repariert.';}
   return 'Station bis 25 m oder Mechaniker im Dienst nötig.';
 }
 if(a.cmd==='raise'||a.cmd==='promote'){
   const t=d.staff.find(o=>o.i===i);if(!t)return fail;
   if(a.cmd==='raise'){
     if(!Number.isInteger(a.rate)||a.rate<applicants[i][2]+(t.rank||0)*2||a.rate>60)return 'Lohnangebot abgelehnt.';
     t.salary=a.rate;
   }else{
     if(!(t.xp>=3)||skill(t)>=5)return 'Drei bezahlte Monate erforderlich. Höchste Stufe 5.';
     t.xp-=3;t.salary=payRate(t)+2;t.rank=(t.rank||0)+1;
   }
   return 'Arbeitsvertrag aktualisiert.';
 }
 if(!b)return fail;
 if(a.cmd==='move'){
   if(!'TCSBRLPKA'.includes(b.code[i])||!Number.isInteger(i)||!Number.isFinite(a.dx)||!Number.isFinite(a.dz)||!Number.isFinite(a.angle))return fail;
   (b.moves??={})[i]=[cap(a.dx,-.45,.45),cap(a.dz,-.45,.45),cap(a.angle,-180,180)];
   return 'Möbel ausgerichtet.';
 }
 if(a.cmd==='wall'){
   const x=a.dx,z=a.dz,len=a.len,angle=a.angle;
   if(![x,z,len,angle].every(Number.isFinite)||len<.25||len>10||Math.abs(angle)>180)return fail;
   if((b.partitions?.length||0)>=20)return 'Höchstens 20 Trennwände.';
   for(const side of [-1,1]){
     const xx=x+side*len/2*Math.cos(angle*Math.PI/180),zz=z-side*len/2*Math.sin(angle*Math.PI/180);
     if(xx<0||xx>11||zz<0||zz>9)return 'Die Wand ragt über das Grundstück.';
   }
   if(!charge(0,{holz:Math.ceil(len)}))return fail;
   (b.partitions??=[]).push([x,z,len,angle]);return 'Trennwand errichtet.';
 }
 if(a.cmd==='unwall'){b.partitions?.pop();return 'Letzte Trennwand entfernt.';}
 if(a.cmd==='rent'){
   if(b.kind!==0||b.res!=null||!offer(b,i)?.valid||d.paid[i]||d.sites.some(o=>occupants(o).some(f=>f.i===i))||occupants(b).length>=apartments(b).length)return 'Haushalt oder Wohnung ist schon vergeben.';
   const f=tenant(i);f.rent=rent(b,i);(b.families??=[]).push(f);news(c,surname(i)+' mietet für '+f.rent+' Taler.');return c.news[0];
 }
 if(a.cmd==='inspect'&&wishes[i]&&b.kind===0){
   const q=price(b,i);b.visitor={i,left:30};return surname(i)+' besichtigt das Haus. '+(q.missing.join(' · ')||'Alle Wünsche erfüllt.');
 }
 if(a.cmd==='extra'&&extras[i]){
   const key=['power','water','garden','pool','garage','insured','lit','damage','floors','visitor','agent','construction'][i];
   if(i===5){b.insured=!b.insured;return b.insured?'Versicherung aktiv · 12 Taler pro Monat.':'Versicherung beendet.';}
   if(i===6){if(!b.power)return 'Zuerst Strom verlegen.';b.lit=!b.lit;return b.lit?'Licht an.':'Licht aus.';}
   if(i===7&&b.damage&&debit(cost(b,i))){b.damage=0;return 'Renoviert.';}
   if(i===8){
     const levels=b.floors||0;
     const walls=survey(b.code,b.kind).counts.W||0;
     if(b.construction||levels>=11||walls<8+levels||levels>=2&&(b.finish||0)<2)return 'Zu wenig tragende Wände, ab Etage vier ist Stein nötig. Höchstens zwölf Etagen.';
     if(!charge(cost(b,i),{holz:20,stein:15}))return fail;
     b.floors=levels+1;if(!b.kind)listHouse(b);delete b.wait42;return 'Zusätzliche Etage fertig.';
   }
   if(i===11){
     if(b.construction||!charge(900,{holz:20,stein:15}))return fail;
     if(!supports(b)){s.money+=900;if(!s.creative){s.inv.holz+=20;s.inv.stein+=15;}return 'Tragfähigkeit reicht nicht aus.';}
     b.construction=60;return 'Bautrupp baut die nächste Etage in 60 Sekunden.';
   }
   if(i===3&&!b.water)return 'Pool benötigt Wasser.';
   if([0,1,2,3,4,10].includes(i)&&!b[key]&&charge(cost(b,i),[{kabel:2},{rohrteil:2},{holz:3},{stein:10},{stahl:3}][i]||{})){
     b[key]=true;if(i===0)b.lit=true;if(b.listing)listHouse(b);return extras[i]+' eingerichtet.';
   }
 }
 if(a.cmd==='finish'&&materials[i]&&i!==(b.finish||0)){
   if((b.floors||0)+(b.construction?1:0)>=3&&i<2)return 'Hohe Gebäude brauchen Stein.';
   if(charge(i*400,i>=2?{stein:12}:{holz:8})){b.finish=i;if(b.listing)listHouse(b);return 'Fassade erneuert.';}
 }
 return fail;
}
export function supports(b){
 const n=b.floors||0;
 return n<11&&(survey(b.code,b.kind).counts.W||0)>=8+n&&(n<2||b.finish>=2);
}
export function cityPulse(s,w,dt,rain,sky){
 const d=s.journey.district;if(!d?.sites.length)return false;
 const c=city(d);
 let changed=market42(s,d,dt);
 if(expand42(s,d,w))changed=true;
 for(const b of d.sites){
   if(b.visitor&&(b.visitor.left-=dt)<=0){delete b.visitor;changed=true;}
   if(b.construction&&(b.construction-=dt)<=0){
     delete b.construction;b.floors=(b.floors||0)+1;if(!b.kind)listHouse(b);delete b.wait42;news(c,b.name+' · Etage fertig.');changed=true;
   }
 }
 w.routeTimer=(w.routeTimer||0)-dt;
 if(!w.roads41||w.routeTimer<=0||w.roads41.layout!==w.layoutVersion){transport(w,d);w.routeTimer=3;}
 w.townTimer=(w.townTimer||0)+dt;
 if(w.townTimer>=12||!c.forecast){
   w.townTimer=0;
   const cut=w.nodes?.filter(n=>n.type==='baum'&&n.amount<=0).length||0;
   c.climate=cap(cut-(s.journey.orchard?.length||0),0,100);c.rain=rain;
   c.forecast=(sky.rainTarget>.6?'Starkregen':sky.rainTarget>.1?'Schauer':'Trocken')+' · nächste Wetteränderung in etwa '+Math.ceil(sky.weatherTimer/60)+' min';
   for(const b of d.sites){const next=neighborhood(w,d,b);if(next!==(b.location||0)){b.location=next;if(!b.kind&&b.listing)listHouse(b);changed=true;}b.pollution=region(s,b.x,b.z).smog;}
 }
 return changed;
}
export function societyMonth(s,d){
 const c=city(d);syncHomes(d);
 const month=d.months,start=s.money;
 for(const f of c.wait90||[]){
   f.cash+=80;f.age+=1/12;f.joy=Math.max(0,f.joy-3);
 }
 const ledger={rent:0,sales:0,tax:0,fares:0,expenses:0};
 const staffed=r=>d.staff.some(t=>t.active&&applicants[t.i][3]===r);
 let households=0;
 for(const t of d.staff)if(t.active)t.xp=(t.xp||0)+1;
 const active=d.staff.filter(t=>t.active);
 const safe=staffed(16);
 for(const b of d.sites){
   b.age=(b.age||0)+1;
   let wear=1+(b.pollution>45?2:0);
   if(c.rain>.7&&!b.water&&(month+b.id)%3===0){wear+=12;news(c,'Wasserschaden · '+b.name);}
   if(b.insured){
     if(s.money>=12){s.money-=12;ledger.expenses+=12;wear=Math.min(wear,1);}
     else {b.insured=false;news(c,b.name+' · Versicherung pausiert.');}
   }
   b.damage=cap((b.damage||0)+Math.max(0,wear-(safe?1:0)),0,90);
   if(b.kind!==0)continue;
   const families=occupants(b);
   for(const f of [...families]){
     const n=households++,name=surname(f.i),job=f.age<65?active[n]:null;
     f.job=job?roles[applicants[job.i][3]][0]:null;
     f.work=job?.id;f.age+=1/12;
     f.outsideIncome=job?234:140;
     const enterprise=n<(c.civic?.shops||0);
     if(enterprise&&!job)f.job='Familienbetrieb';
     if(enterprise)f.outsideIncome+=300+(f.degree?120:0);
     const salary=f.outsideIncome+(job?payRate(job):0),levy=Math.floor(salary*c.tax/100);
     f.cash+=salary-levy;ledger.tax+=levy;
     if(!f.owner){
       if(f.rent>f.cash){families.splice(families.indexOf(f),1);seek90(c,f);news(c,name+' zieht wegen der Miete aus.');continue;}
       f.cash-=f.rent;ledger.rent+=f.rent;
     }
     f.food=Math.max(0,f.food-1);
     for(const product of c.products){
       if(!product.count)continue;
       const k=product.k;
       if(k==='auto'&&(f.car||f.reserved70)||k==='nahrung'&&f.food>1||k==='balken'&&f.decor>=4)continue;
       const amount=Math.round(salePrice(c,k)*product.factor/100);
       if(f.cash<amount||product.factor===120&&f.joy<70)continue;
       f.cash-=amount;product.count--;ledger.sales+=amount;
       if(k==='nahrung')f.food+=3;
       else if(k==='auto'){f.car=product.name;f.design=product.design;news(c,name+' fährt jetzt '+product.name+'.');}
       else f.decor=(f.decor||0)+1;
       news(c,name+' kauft '+product.name+' für '+amount+' Taler.');break;
     }
     if(!f.food&&f.cash>=15){f.cash-=15;f.food=2;}
     const neighbor=d.sites.find(o=>o!==b&&occupants(o).length&&distance(o,b)<28);
     if(neighbor){
       f.relation=cap(f.relation+(b.garden||b.water?7:(month+f.i)%3===0?-16:2),0,100);
       f.neighbor=neighbor.name;
       if(f.relation<30)news(c,name+' streitet mit der Nachbarschaft.');
     }
     const benefit=[b.garden,neighbor,b.power,d.places][f.taste];
     f.joy=cap(f.joy+(benefit?6:0)+(f.job?4:-4)+(f.food?2:-20)+Math.min(3,f.decor||0)-Math.floor(b.damage/10)-Math.floor(c.tax/6)-(c.waste>20?6:0)-(f.relation<30?8:0),0,100);
     if(!f.partner&&f.joy>=75&&b.age>=3){f.partner=true;news(c,name+' feiert Hochzeit.');}
     if(f.partner&&!f.kids&&!f.grown&&b.age>=5&&f.joy>=70){f.kids=1;news(c,name+' hat Nachwuchs.');}
     if(f.kids&&(d.places>=n+1||enterprise)){
       f.education=Math.min(100,f.education+Math.max(5,Math.round(5*(d.learning||0)/(d.places||1))));
       if(f.education===100&&(staffed(7)||staffed(8)||c.civic?.projects>=2)){
         c.science+=10;f.skill=2;
         if(!f.degree){f.degree=true;news(c,name+' · Hochschulabschluss.');}
       }
     }
     life42(s,d,b,f,job);
     if(f.joy<20&&!f.owner){families.splice(families.indexOf(f),1);seek90(c,f);news(c,name+' sucht eine bessere Wohnung.');}
     c.waste+=1+f.kids;
   }
 }
 develop(d);month42(s,d);cityMonth70(d);poll100(d);
 c.products=c.products.filter(p=>p.count);
 for(const k of Object.keys(goods)){
   const supply=c.products.filter(p=>p.k===k).reduce((a,p)=>a+p.count,0);
   c.prices[k]=cap(1+(c.inflation||0)/100+households*.08-supply*.035-c.rival*.05+Math.sin(month+k.length)*.06,.5,2.5);
 }
 if(households>=2&&month%3===0&&c.rival<4){c.rival++;news(c,'Konkurrenz · Werk '+c.rival+' eröffnet.');}
 c.quote=cap(Math.round(c.quote*(1+Math.sin(month*1.8)*.09)+households-c.rival),30,600);
 c.lines=c.lines.filter(l=>d.sites.some(b=>b.id===l.from)&&d.sites.some(b=>b.id===l.to));
 for(const line of c.lines){
   line.passengers=line.blocked?0:Math.min(households+active.length,[8,20,40][line.type]);
   ledger.fares+=line.passengers*[4,8,14][line.type];
 }
 c.bank+=Math.floor(c.bank*.002);
 s.money+=ledger.tax+ledger.sales+ledger.rent+ledger.fares;
 const due=Math.min(c.loan,300,Math.floor(s.money));c.loan-=due;s.money-=due;ledger.expenses+=due;
 if(staffed(8))c.science+=5;
 if(c.tech.length>=3)c.science=0;
 const next=['Kreislaufwirtschaft','Präzisionsfertigung','Orbitallogistik'][c.tech.length];
 if(next&&c.science>=30){
   c.science-=30;c.tech.push(next);news(c,'Forschung abgeschlossen · '+next);
 }
 if(c.tech.length&&c.waste>=5){const n=Math.floor(c.waste/5);c.waste%=5;s.inv??={};s.inv.holz=(s.inv.holz||0)+n;}
 if(c.tech.length>=3){s.inv??={};s.inv.chip=(s.inv.chip||0)+1;}
 c.income=s.money-start;c.ledger=ledger;
 syncPeople(d);
}
