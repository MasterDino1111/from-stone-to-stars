import {fleet120,tick120} from './works120.js';
import {city,news,surname,salePrice} from './town40.js';
import {pathFor,transport} from './traffic41.js';
import {lab,facilities,place50,cost50,distance,front,install50} from './world50.js';
import {spend} from './research36.js';
import {height,isWater} from './terrain.js';
export const bill70={stahl:6,glas:2,gummi:4,chip:1,motor:1};
const supply={nahrung:8};
const stop=o=>o.code?o:{x:Math.floor(o.x),z:Math.floor(o.z),code:'D'};
export const bureau=d=>city(d).seven??={serial:0,history:[],air:0,water:100,km:0};
export const stages=['Material unterwegs','Montage','Transport zum Autohaus','Abholung und Heimfahrt','Regale auffüllen'];
const outlet=(v,k)=>v.items.filter(o=>o.active&&!o.ruin&&o.kind===k);
function chain(w,sites){
 return sites.every((b,i)=>!i||pathFor(w,stop(sites[i-1]),stop(b),0).length>=3);
}
export function dispatch(s,w,food=false){
 const v=lab(s),d=s.journey.district,c=city(d),r=bureau(d);
 if(r.order)return 'Eine Lieferung ist bereits unterwegs.';
 transport(w,d);
 const depots=outlet(v,'depot70'),plants=outlet(v,food?'shop':'plant70'),dealers=outlet(v,'dealer');
 const price=food?0:salePrice(c,'auto');
 if(!depots.length||!plants.length||!food&&!dealers.length)return 'Baue zuerst '+(food?'Warenlager und Supermarkt.':'Warenlager, Autofabrik und Autohaus.');
 const buyers=food?[]:d.sites.flatMap(b=>(b.families||[]).filter(f=>!f.car&&f.cash>=price+(f.rent||0)).map(f=>({b,f})));
 if(!food&&!buyers.length)return 'Kein Haushalt ohne Auto hat momentan '+price+' Taler.';
 if(food&&!plants.some(o=>o.storage<=8))return 'Die Regale sind ausreichend gefüllt.';
 for(const a of depots)for(const b of plants){
   if(!chain(w,[a,b])||food&&b.storage>8)continue;
   const dealer=food?null:dealers.find(m=>chain(w,[b,m])&&buyers.some(q=>chain(w,[m,q.b])));
   if(!food&&!dealer)continue;
   const buyer=food?null:buyers.find(q=>chain(w,[dealer,q.b]));
   const detailed=!food&&r.line120;
   const depot=detailed&&r.stock120>0;
   const goods=food?supply:detailed?{pruefwagen:1}:bill70;
   if(depot)r.stock120--;
   if(!depot&&!spend(s,goods))return 'Es fehlt Material. Benötigt werden '+cost50(goods);
   const job=r.order={id:++r.serial,phase:0,food,price,depot120:!!depot,goods:{...goods},depot:a.id,plant:b.id,dealer:dealer?.id,home:buyer?.b.id,buyer:buyer?.f.i,paid:!s.creative};
   if(buyer){buyer.f.cash-=price;buyer.f.reserved70=job.id;}
   return 'Auftrag #'+job.id+' · '+stages[0];
 }
 return 'Strassenverbindung fehlt. Jeder Halt braucht eine eigene Zufahrt innerhalb von 6 m und mindestens drei Streckenfelder zum nächsten Halt.';
}
export function leg70(v,d,o){
 const get=id=>v.items.find(t=>t.id===id&&t.active&&!t.ruin);
 const a=get(o.depot),b=get(o.plant),m=get(o.dealer),h=d.sites.find(t=>t.id===o.home);
 const [from,to]=o.phase===0?[a,b]:o.phase===2?[b,m]:o.phase===3?[m,h]:[];
 if(from&&to)return ['cargo:'+o.id+':'+o.phase,stop(from),stop(to)];
}
export function cancel70(s){
 const d=s.journey.district,r=bureau(d),o=r.order;
 if(!o)return;
 const f=d.sites.flatMap(b=>b.families||[]).find(f=>f.reserved70===o.id);
 if(f){f.cash+=o.price;delete f.reserved70;}
 if(o.depot120)r.stock120=(r.stock120||0)+1;
 else if(o.paid)for(const [k,n] of Object.entries(o.goods))s.inv[k]=(s.inv[k]||0)+n;
 delete r.order;r.auto=false;return 'Auftrag storniert, Material zurück im Inventar.';
}
export function fuelOrder100(s,w,station){
 const v=lab(s),r=bureau(s.journey.district);
 if(r.tanker100||!outlet(v,'fuel70').includes(station))return 'Tankstelle oder Fahrzeug nicht verfügbar.';
 transport(w,s.journey.district);
 const depot=outlet(v,'depot70').find(a=>chain(w,[a,station]));
 if(!depot)return 'Warenlager über eine durchgehende Strasse verbinden.';
 if(!spend(s,{treibstoff:8}))return '8 Treibstoff fehlen.';
 r.tanker100={from:stop(depot),to:stop(station),id:station.id,refund:!s.creative};
 return 'Lieferwagen vom Warenlager unterwegs.';
}
export function fuelTick100(s,c,v){
 const r=c.seven,t=r?.tanker100;if(!t)return;
 const target=v.items.find(x=>x.kind==='fuel70'&&x.id===t.id);
 if(!target){
   if(t.refund&&!t.delivered)s.inv.treibstoff=(s.inv.treibstoff||0)+8;
 }else{
   const n=c.trips60?.tanker100?.arrivals||0;
   if(n>=1&&!t.delivered){target.fuel100=(target.fuel100||0)+8;t.delivered=true;}
   if(n<2)return;
 }
 delete r.tanker100;if(c.trips60)delete c.trips60.tanker100;
}
export function tick70(s,w,dt){
 const d=s.journey.district;if(!d)return;
 const v=lab(s),c=city(d),r=bureau(d);
 tick120(s,w,dt);
 fuelTick100(s,c,v);
 if(r.payMonth!==d.months){
   if(r.payMonth!=null)for(const shop of outlet(v,'shop'))if(shop.clerk70){
     if(s.money>=120)s.money-=120;else {shop.clerk70=false;news(c,'Supermarkt · Lohn fehlt. Regalservice gestoppt.');}
   }
   r.payMonth=d.months;
 }
 r.timer=(r.timer||0)-dt;
 if(r.timer<=0){
   r.timer=8;fleet120(s,w);
   const traffic=Object.values(c.trips60||{}).filter(t=>t.stage==='drive').length;
   const filters=outlet(v,'filter').length,parks=outlet(v,'park').length;
   r.air=Math.max(0,Math.min(100,r.air+traffic*.22+(r.order?.phase===1?2:0)-.4-parks*.6-(w.rain40||0)));
   r.water=Math.max(0,Math.min(100,r.water+filters+.2-r.air*.008-(c.waste||0)*.012));
   if(r.auto&&!r.order){
     r.message=dispatch(s,w,!!r.nextFood);
     if(!r.order)r.message=dispatch(s,w,!r.nextFood);
     if(r.order)r.nextFood=!r.order.food;
   }
 }
 if(r.tow&&c.trips60?.tow70?.arrivals>=2){
   const f=c.fleet[r.tow.id];
   if(f){f.flat=false;f.wear=Math.max(0,f.wear-15);f.tyre=0;}
   news(c,'Pannendienst · Rover #'+r.tow.id+' zurück in der Werkstatt.');
   delete r.tow;delete r.crash;delete c.trips60.tow70;
 }
 const o=r.order;if(!o)return;
 const plant=v.items.find(x=>x.id===o.plant&&x.active&&!x.ruin);
 const f=o.food?null:d.sites.find(b=>b.id===o.home)?.families?.find(f=>f.reserved70===o.id);
 if(!o.food&&!f){cancel70(s);return;}
 if(o.phase===1||o.phase===4){
   o.blocked=!plant||o.food&&!plant.clerk70;
   if(o.blocked)return;
   o.left=Math.max(0,o.left-dt);if(o.left>0)return;
   if(!o.food){o.phase=2;return;}
   plant.storage+=8;plant.restock70=(plant.restock70||0)+1;
 }else{
   const leg=leg70(v,d,o);
   o.blocked=!leg||!chain(w,leg.slice(1));
   if(o.blocked||!c.trips60?.[leg[0]]?.arrivals)return;
   if(o.phase===0){o.phase=o.food?4:1;o.left=o.food?6:24;return;}
   if(o.phase===2){o.phase=3;return;}
   f.car=(o.goods.pruefwagen?'Volt #':'Aurora #')+o.id;delete f.reserved70;s.money+=o.price;
 }
 const text=o.food?'8 Lebensmittel eingeräumt':surname(f.i)+' hat '+f.car+' abgeholt · '+o.price+' Taler';
 news(c,text);r.history.unshift({...o,text});r.history.length=Math.min(12,r.history.length);delete r.order;
}
export function cityMonth70(d){
 const r=d.soc.seven;if(!r)return;
 for(const b of d.sites)for(const f of b.families||[]){
   const reason=r.water<55?'Trinkwasser':r.air>50?'Luftqualität':f.rent>f.cash*.45?'Miete':d.soc.congestion>60?'Verkehrslärm':!b.water?'Wasseranschluss':null;
   if(reason&&reason!==f.complaint70)news(d.soc,surname(f.i)+' beklagt sich über '+reason+'.');
   if(reason)f.joy=Math.max(0,f.joy-2);
   f.complaint70=reason;
 }
}
export function panel70({s,w,p,v,card,btn,field}){
 const d=s.journey.district,c=city(d),r=bureau(d),o=r.order;
 card('Lieferkette','Baue an einer durchgehenden Strasse. Warenlager → Autofabrik → Autohaus → bewohntes Haus. Das Lager nimmt Material aus deinem Inventar. Für Lebensmittel genügt ein Supermarkt mit Personal.');
 for(const k of ['depot70','plant70','dealer','shop','fuel70']){
   const [title,bill]=facilities[k];
   btn(title+' · '+outlet(v,k).length,()=>place50(s,w,p,k)).title=cost50(bill);
 }
 for(const a of outlet(v,'fuel70')){
   card('Tankstelle #'+a.id,(a.fuel100||0)+' Treibstoff · Pendler kaufen vor der Fahrt automatisch für 12 Taler pro Einheit.');
   if(!r.tanker100)btn('8 Treibstoff liefern',()=>fuelOrder100(s,w,a));
   else if(r.tanker100.id===a.id)btn(r.tanker100.delivered?'Rückfahrt beenden':'Lieferung abbrechen',()=>{
     const t=r.tanker100;if(!t.delivered&&t.refund)s.inv.treibstoff=(s.inv.treibstoff||0)+8;
     delete r.tanker100;if(c.trips60)delete c.trips60.tanker100;
   });
 }
 card('Auftragsbuch',o?'#'+o.id+' · '+stages[o.phase]+(o.blocked?' · Halt oder Personal fehlt':'')+(o.left?' · '+Math.ceil(o.left)+' s':'')+' · '+cost50(o.goods):r.message||'Autopreis '+salePrice(c,'auto')+' Taler · '+cost50(bill70));
 if(o)btn('Stornieren',()=>cancel70(s));
 else {btn('Auto bestellen',()=>dispatch(s,w));btn('8 Lebensmittel liefern',()=>dispatch(s,w,true));}
 btn(r.auto?'Automatik ausschalten':'Automatisch nachbestellen',()=>{r.auto=!r.auto;});
 btn('Aktualisieren',()=>o?stages[o.phase]:'Auftragsbuch aktualisiert');
 for(const a of outlet(v,'shop')){
   card('Supermarkt #'+a.id,a.storage+' Produkte · '+(a.restock70||0)+' Lieferungen · '+(a.clerk70?'Personal im Dienst':'Stelle frei'));
   if(!a.clerk70)btn('Verkaufskraft einstellen · 120 Taler/Monat',()=>{if(s.money<120)return 'Zu wenig Taler';s.money-=120;a.clerk70=true;});
 }
 card('Stadtklima','Luftbelastung '+Math.round(r.air)+' % · Wasserqualität '+Math.round(r.water)+' %. Parks und Klärwerke helfen. Beschwerden findest du in der Stadtpost.');
 for(const a of r.history)card('#'+a.id+' · '+a.text,'Lager #'+a.depot+' → '+(a.food?'Markt':'Werk')+' #'+a.plant+(a.food?'':' → Autohaus #'+a.dealer)+' · '+cost50(a.goods));
}

export function mobility70({s,w,p,v,card,btn,el}){
 const d=s.journey.district,c=city(d),r=bureau(d);
 card('Fahrschule',c.license?'Für eine Probefahrt neben ein parkiertes Auto stellen. E beendet die Fahrt und gibt das Fahrzeug zurück.':'Der Führerschein gilt für Probefahrten und Verkehrslinien.');
 if(!c.license)btn('Führerschein · 100',()=>{if(s.money<100)return 'Zu wenig Taler';s.money-=100;c.license=true;});
 else for(const [id,g] of w.vehicles60||[]){
   const car=g.userData.car;
   if(!car||!g.visible||id.startsWith('cargo:')||id==='tow70'||id==='tanker100'||id.startsWith('bike:')||c.trips60?.[id]?.stage!=='park'||distance(p.pos,car.position)>5)continue;
   btn('Probefahrt · '+(id.startsWith('line:')?'Bus':id.startsWith('taxi:')?'Taxi':'Auto'),()=>{
     if(c.trips60[id]?.stage!=='park')return 'Schon abgefahren';
     w.loan70={driver:p,car,id};p.loan70=id;p.dash50='';p.vehicle='rover';p.pos.copy(car.position);p.face=car.rotation.y;p.vy=0;
     el.close();
   });
 }
 if(!c.license)btn('Prüfungsfahrt mit eigenem Rover',()=>{c.exam100={distance:0};return '50 m ohne Unfall fahren, dann anhalten. Bei Erfolg ist der Führerschein kostenlos.';});
 card('Navigation','Blaue Markierungen führen ab der nächsten Strasse zum Ziel. Bei einer Sperrung wird neu gerechnet.');
 if(r.destination)btn('Navigation beenden',()=>{delete r.destination;});
 for(const b of [...d.sites,...v.items.filter(t=>facilities[t.kind]&&t.active)]){
   const label=b.name||facilities[b.kind]?.[0]||'Haus';
   btn(label+' #'+b.id,()=>{
     transport(w,d);
     const to=stop(b),path=pathFor(w,stop(p.pos),to,0);
     if(!path.length)return 'Keine Strecke. Stelle dich auf eine verbundene Strasse.';
     r.destination={x:to.x,z:to.z,code:to.code};return path.length+' m bis '+label;
   });
 }
 if(r.crash){
   card('Unfallstelle',r.crash.x+' / '+r.crash.z+(r.tow?' · Pannendienst im Einsatz':' · Abschleppwagen ab Warenlager oder Tankstelle'));
   if(!r.tow){
     btn('Abschleppen und Reifen wechseln · 80',()=>{
       transport(w,d);
       const base=[...outlet(v,'fuel70'),...outlet(v,'depot70')].find(a=>chain(w,[a,r.crash]));
       if(!base)return 'Keine Strasse zum Unfallort.';
       if(s.money<80)return 'Zu wenig Taler';
       s.money-=80;r.tow={...r.crash,from:stop(base)};return 'Pannendienst unterwegs';
     });
     btn('Selber bergen',()=>{delete r.crash;return 'Einsatz abgemeldet · Schäden bleiben bestehen';});
   }else btn('Einsatz abbrechen',()=>{delete r.tow;delete r.crash;delete c.trips60?.tow70;return 'Einsatz abgebrochen';});
 }
 const at=outlet(v,'fuel70').find(o=>distance(p.pos,o)<8);
 if(at){
   const price=Math.ceil(12+12*(c.prices.stahl||1));
   for(const b of w.buildings)if(b.type==='rover'&&distance(at,b)<18)btn('Rover #'+b.id+' waschen · 1 Wasser',()=>{
     const car=c.fleet[b.id];if(!car?.dirt)return 'Fahrzeug ist sauber';
     if(!spend(s,{wasserkanne:1}))return 'Eine Wasserkanne fehlt';car.dirt=0;return 'Gewaschen';
   });
   card('Energie am Standort','Tagespreis '+price+' Taler pro Ladung');
   for(const b of w.buildings)if(b.type==='rover'&&distance(at,b)<18)btn('Rover #'+b.id+' laden',()=>{
     if(s.money<price)return 'Zu wenig Taler';
     const tank=c.fleet[b.id]??={charge:100,wear:0};
     if(tank.charge>=100)return 'Bereits voll';
     s.money-=price;tank.charge=100;return 'Voll geladen';
   });
 }
}
