import {life120} from './works120.js';
import {rehouse90} from './neighborhood90.js';
import {applicants,contract,wishes,offer,roles,buildSite,findPlot,example} from './district.js';
import {ventures202,accounts202} from './living202.js';
import {city,occupants,news,surname,price,rent,tenant} from './town40.js';
import {spend} from './research36.js';
export const night42=h=>h>=22||h<6;
export const plan42=(b,n)=>b.plans?.[n]||b.code;
export function apartments(b){
 const list=[];
 for(let n=0;n<=(b.floors||0);n++){
   const code=plan42(b,n),seen=new Set();
   for(let i=0;i<99;i++){
     if(code[i]!=='S'||seen.has(i))continue;
     list.push({level:n,bed:i});
     const q=[i];seen.add(i);
     for(const k of q)for(const j of [k-1,k+1,k-11,k+11]){
       if(code[j]&&Math.abs(j%11-k%11)<=1&&!'.WGD'.includes(code[j])&&!seen.has(j)){q.push(j);seen.add(j);}
     }
   }
 }
 return list;
}
export const address=(b,i)=>apartments(b)[i]||{level:0,bed:b.code.indexOf('S')};
export function listHouse(b){
 const units=apartments(b);
 b.units=units.length;b.baseUnits=apartments({...b,floors:0}).length;
 b.ask=Math.min(800,Math.max(8,Math.floor(price(b,0).value*(b.agent?1.1:1)/125/Math.max(1,b.units))));
 b.offer42=wishes.map((_,i)=>price(b,i).price);
 b.rents42=wishes.map((_,i)=>Math.max(1,Math.floor(b.ask*Math.max(.4,offer(b,i).ratio))));
}
export const regions42=['Fjord','Osttal','Sonnenküste','Hochland'];
export const name42=i=>i<10?surname(i):['Mara','Kai','Lou','Alva','Ravi','Kim','Toni','Eli'][i%8]+' '+['Berg','Meyer','Roth','Frei','Kern','Graf','Voss'][Math.floor(i/8)%7]+' · '+i;
export function expand42(s,d,w){
 if(!w.at||d.sites.length>=64||d.months<6)return false;
 const base=d.sites.find(o=>o.expand&&(!o.built42||d.months-o.built42>=6));
 if(!base||!s.creative&&(s.inv.holz||0)<60||d.sites.some(o=>o.listing===1&&o.units>occupants(o).length))return false;
 base.built42=d.months;
 const p={x:base.x+5,z:base.z+4};
 const a=findPlot(w,d,p,{kind:0,name:'Quartier '+(d.serial+1),paint:d.months%4,code:example(0)});
 const err=a?buildSite(s,w,p,a):'Kein freier Bauplatz';
 news(city(d),err||'Bauunternehmen · '+a.name+' fertig');
 return !err;
}
export function market42(s,d,elapsed){
 const c=city(d);let changed=false;
 for(const b of d.sites){
   if(b.bid&&d.sites.some(o=>occupants(o).some(f=>f.i===b.bid.i)))delete b.bid;
   if(!b.listing||b.kind!==0||b.res!=null)continue;
   if(b.wait42==null||!b.offer42){listHouse(b);b.wait42=30;}
   if(b.bid||occupants(b).length>=b.units)continue;
   b.wait42-=elapsed;
   if(b.wait42<=15&&!b.visit42){b.visit42=true;changed=true;news(c,'Besichtigung · '+b.name);}
   if(b.wait42>0)continue;
   const taken=new Set(d.sites.flatMap(o=>occupants(o).map(f=>f.i)));
   const candidates=wishes.map((_,i)=>i).filter(i=>!d.paid[i]&&!taken.has(i)&&!c.wait90?.some(f=>f.i===i)&&!d.sites.some(o=>o.bid?.i===i)).sort((i,j)=>b.offer42[j]-b.offer42[i]);
   const i=candidates[(b.skip42||0)%candidates.length];
   b.wait42=30;b.visit42=false;changed=true;
   if(b.listing===2){
     if(i!=null&&!occupants(b).length){b.bid={i,amount:Math.floor(b.offer42[i]*.9),round:0};news(c,name42(i)+' bietet '+b.bid.amount+' für '+b.name);}
     continue;
   }
   if(taken.size>=64)continue;
   const returning=rehouse90(c,b,taken,d.months);
   if(returning){news(c,name42(returning.i)+' hat wieder eine Wohnung · '+b.name);continue;}
   const grown=(c.graduates42||0)>0;
   if(grown)c.graduates42--;
   const id=(grown?null:i)??(c.next42=Math.max(10,(c.next42||9)+1));
   const f=tenant(id);
   const child=grown&&c.alumni120?.shift();
   if(child){f.parent120=child.parent;f.education=child.education;f.degree=child.degree;f.generation=child.generation;f.cv=['Ausgezogen aus '+child.house];}
   f.rent=b.rents42?.[id]??b.ask;
   f.age=grown?18:20+id%10*3;f.cash=3800+id%9*350;f.region=grown?"Vor Ort":regions42[id%4];f.moved=d.months;f.auto=true;
   (b.families??=[]).push(f);news(c,name42(id)+' zieht ein · '+b.name+' · '+f.rent+' Taler / Monat');
   c.arrivals=(c.arrivals||0)+1;
 }
 return changed;
}
export const policies=['Wohnraum','Bildung','Gesundheit'];
export function actions42(s,d,b,a){
 const c=city(d),i=a.i;
 if(a.cmd==='policy42'&&policies[i]){c.vote=i;return 'Stimme für '+policies[i]+' abgegeben.';}
 if(a.cmd==='listing42'&&b?.kind===0&&b.res==null&&[0,1,2].includes(i)){
   if(i===2&&occupants(b).length)return 'Noch vermietet.';
   b.listing=i;b.wait42=30;b.visit42=false;delete b.bid;listHouse(b);return ['Anzeige pausiert.','Automatischer Einzug in 30 Spielsekunden.','Angebot in 30 Spielsekunden.'][i];
 }
 if(a.cmd==='bid42'&&b?.bid){
   const q=b.bid;
   if(i===1&&q.round<2){q.round++;q.amount=Math.floor(price(b,q.i).price*(.9+.05*q.round));return 'Neues Angebot · '+q.amount;}
   if(i===2){delete b.bid;b.skip42=(b.skip42||0)+1;return 'Nächste Besichtigung geplant.';}
   if(i!==0)return 'Höchstangebot erreicht.';
   const before=s.money,msg=contract(s,'give',b.id,q.i);
   if(b.res!==q.i){delete b.bid;return msg;}
   const amount=Math.min(q.amount,s.money-before);s.money=before+amount;b.sale.price=amount;
   b.listing=0;delete b.bid;return 'Verkauft · '+amount+' Taler';
 }
 if(a.cmd==='order42'&&b){
   const f=occupants(b).find(f=>f.i===i);
   if(!f?.order||f.cash<120)return 'Auftrag nicht verfügbar.';
   if(!spend(s,{balken:2}))return '2 Balken fehlen.';
   f.cash-=120;s.money+=120;f.decor=(f.decor||0)+1;f.joy=Math.min(100,f.joy+8);delete f.order;
   return 'Möbel geliefert · 120 Taler.';
 }
 if(a.cmd==='insurance42'){
   const f=d.sites.flatMap(occupants).find(f=>f.i===i);
   if(f){f.insured=!f.insured;return f.insured?'Krankenkasse aktiv.':'Versicherung beendet.';}
 }
 return business42(s,d,b,a);
}
export function life42(s,d,b,f,job){
 const c=city(d),m=d.months,id=f.i;
 f.cv??=[];const event=t=>{f.cv.unshift(t);f.cv.length=Math.min(4,f.cv.length);news(c,name42(id)+' · '+t);};
 if(f.job&&f.cvJob!==f.job){f.cvJob=f.job;event('Neue Stelle · '+f.job);}
 if(f.kids){
   f.childMonths=(f.childMonths||0)+1;
   if(f.childMonths===216){
     if((c.graduates42||0)<64)(c.alumni120??=[]).push({parent:f.i,house:b.name,education:f.education,degree:!!f.degree,generation:(f.generation||1)+1});
     c.graduates42=Math.min(64,(c.graduates42||0)+1);
     f.kids=0;f.childMonths=0;f.grown=true;
     event('Erwachsen geworden · sucht eine Wohnung.');
   }
 }
 if(f.age>=65){f.job='Pension';f.work=null;f.cash+=125;}
 if(f.age>=82){
   f.generation=(f.generation||1)+1;f.age=22;f.grown=false;f.partner=false;f.kids=0;f.childMonths=0;f.education=0;f.degree=false;
   delete f.bio120;
   event('Generation '+f.generation+' übernimmt das Erbe.');
 }
 life120(c,d,b,f);
 if(f.partner&&f.joy<36){f.partner=false;event('Trennung');}
 if(f.relation>=60&&!f.partner)f.inLove=true;
 if(f.partner)f.inLove=false;
 if(f.insured&&f.cash>=4)f.cash-=4;
 if((m+id*3)%31===0)f.sick=true;
 if(f.sick){
   const doctor=d.staff.some(t=>t.active&&applicants[t.i][3]===1),fee=f.insured?5:45;
   if(doctor&&f.cash>=fee){f.cash-=fee;f.sick=false;event('Arztbesuch · wieder gesund');}
   else if((m+id*3)%31>=3)f.sick=false;
   else f.joy=Math.max(0,f.joy-5);
 }
 if(m%12===id%12){
   event('Geburtstag · '+Math.floor(f.age)+' Jahre');
   if(f.cash>1000){f.cash-=95;f.holiday=m;f.joy=Math.min(100,f.joy+10);event('Ferien im '+regions42[(m+id)%4]);}
 }
 if(!f.order&&f.cash>=120&&(m+id)%6===0&&(f.decor||0)<4)f.order='Regal';
 if(c.policy===2&&f.sick)f.sick=false;
 if(c.policy===1&&f.kids)f.education=Math.min(100,f.education+2);
 if(c.policy===0&&!f.owner)f.cash+=15;
}
export const roadKinds=['Strasse','Autobahn','Kreisel','Brücke','Tunnel','Parkplatz','Tiefgarage','Zebrastreifen','Gehweg','Veloweg','Baustelle'];
export const fees=[0,250,350,600,900,150,700,55,40,65,30];
export function business42(s,d,b,a){
 const c=city(d),i=a.i;
 if(a.cmd==='road42'&&b&&roadKinds[i]&&s.money>=fees[i]){
   if(!a.road)return 'Gehe zuerst auf eine Strasse.';
   const list=c.roads??={};
   if(Object.keys(list).length>=120&&!list[a.road])return '120 Umbauten erreicht.';
   if(list[a.road]===i)return 'Bereits gebaut.';
   s.money-=fees[i];if(i)list[a.road]=i;else delete list[a.road];
   return roadKinds[i]+' am Standort eingerichtet.';
 }
 if(a.cmd==='company42'&&b&&b.kind!==0&&!b.firm&&s.money>=500){
   s.money-=500;b.firm={name:c.brand,fund:500,profit:0};return 'Firma gegründet · 500 Startkapital.';
 }
 if(b?.firm?.owner202!=null&&['issue42','supply42'].includes(a.cmd))return 'Dieser Betrieb gehört einem Einwohner.';
 if(a.cmd==='issue42'&&b?.firm){
   const f=b.firm;
   if((f.sold||0)>=40||f.profit<=0)return 'Positive Gewinne nötig. Höchstens 40 % verkaufen.';
   const price=Math.floor((f.fund+6*f.profit)/10);
   f.sold=(f.sold||0)+10;s.money+=price;return '10 % verkauft · '+price+' Taler';
 }
 if(a.cmd==='supply42'&&b?.firm){
   b.firm.supply=!b.firm.supply;return b.firm.supply?'Liefervertrag aktiv.':'Lieferung gestoppt.';
 }
 if(a.cmd==='trade42'&&c.towns?.[i]&&s.inv.holz>=5&&c.towns[i].stock>0){
   s.inv.holz-=5;s.inv.stein=(s.inv.stein||0)+4;c.towns[i].stock--;return '5 Holz gegen 4 Stein getauscht.';
 }
 if(a.cmd==='district42'&&b){
   b.expand=!b.expand;return b.expand?'Bautrupp darf freie Flächen und Baumaterial nutzen.':'Bauauftrag pausiert.';
 }
 return 'Voraussetzungen oder Taler fehlen.';
}
export function month42(s,d){
 const c=city(d),m=d.months;
 const people=d.sites.flatMap(occupants),pop=people.length;
 if(!pop)return;
 for(const f of people)accounts202(f);
 const founded=ventures202(d,people);
 if(founded)news(c,founded.firm.name+' startet mit 500 Talern.');
 c.crisis=m%36>=32;c.inflation=c.crisis?-14:Math.min(24,Math.floor(m/3)%12+pop);
 if(m%12===0){
   const votes=[0,0,0];for(const f of people)votes[f.sick?2:f.kids?1:f.i%3]++;
   if(c.vote!=null)votes[c.vote]+=2;
   c.policy=votes.indexOf(Math.max(...votes));c.mayor=['Alva Frei','Milan Kern','Sina Graf'][c.policy];
   news(c,'Wahl · '+c.mayor+' gewinnt mit '+policies[c.policy]+'.');
 }
 const towns=c.towns??=[];
 if(pop>=2&&m%6===0&&towns.length<4){
   towns.push({name:regions42[towns.length],people:3,stock:2});
   news(c,'Neue Handelspartner · '+towns.at(-1).name);
 }
 for(const town of towns){town.stock=Math.min(24,town.stock+1);if(m%3===0)town.people++;}
 for(const b of d.sites){
   const f=b.firm;if(!f)continue;
   const staff=d.staff.filter(t=>t.id===b.id&&t.active);
   const units=Math.min(pop,staff.reduce((n,t)=>n+(t.rank||0)+1,0));
   const profit=units*(c.crisis?2:25)-14-2*c.rival;
   f.profit=profit;f.fund+=profit;
   if(f.fund<=0){news(c,f.name+' ist insolvent.');delete b.firm;continue;}
   if(f.fund>500){
     const owner=f.owner202==null?s:people.find(t=>t.i===f.owner202);
     if(owner){
       const key=owner===s?'money':'cash';
       owner[key]+=Math.floor((f.fund-500)*(100-(f.sold||0))/100);f.fund=500;
     }
   }
   if(f.supply&&staff.length&&c.products.length<12&&!c.products.some(p=>p.shop===b.id&&p.count)){
     const k=b.kind===6?'balken':'nahrung';
     if(s.inv[k]>=5){s.inv[k]-=5;c.products.push({k,count:5,shop:b.id,name:f.name,factor:100});}
   }
 }
 const busy=c.lines.filter(l=>!l.blocked&&l.type===0).length;
 c.congestion=Math.min(90,Math.max(0,busy*9+people.filter(f=>f.car).length*3-Object.values(c.roads||{}).filter(k=>k===5||k===6).length*8));
 c.incident=busy&&m%10===0?['Polizei','Feuerwehr','Ambulanz'][Math.floor(m/10)%3]:null;
 if(c.incident)news(c,'Verkehrsunfall · '+c.incident+' unterwegs. Umleitung im Busverkehr.');
}
