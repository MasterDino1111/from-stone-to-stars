import {hazards} from './storm15.js';
import {civ,tech,level,trades,traits,patent,produce,trade,device,utilities,utilityNames,useUnit,hazard,order,recycle} from './civil60.js';
import {city} from './town40.js';
import {pathFor,transport} from './traffic41.js';
import {ITEMS} from './data.js';
import {cost50,distance} from './world50.js';
import {inspect} from './invent.js';
import {spend} from './research36.js';
import {surname} from './town40.js';

export function panels({s,p,w,v,page,plans,card,btn,field,label}){
 const c=civ(s);
 if(page===0){
   card('Naturgewalten · '+(c.temp??19)+' °C',c.left>0?c.event+' · '+c.left+' s':'Zusätzliche Ausbrüche, Beben, Hochwasser, Baumschäden und Einstürze sind optional. Lava bleibt heiss.');
   btn(c.hazards?'Naturgefahren ausschalten':'Naturgefahren einschalten',()=>{c.hazards=!c.hazards;if(!c.hazards)c.left=0;return c.hazards?'Gefahren aktiv':'Gefahren aus';});
   if(s.creative)for(const k of hazards)btn(k==='Seebeben'?'Seebeben · Tsunami':k,()=>hazard(s,k));
 }
 if(page===1){
   card('Bauunternehmen','250 Taler je Auftrag. Der Bautrupp bleibt am gewählten Ort. Beton braucht 60 Sekunden zum Aushärten.');
   v.templates.forEach((a,i)=>btn('Plan '+(i+1)+' beauftragen',()=>order(s,p,i)));
   if(c.orders.length)card('Baustelle',c.orders.length+' Aufträge · nächster in '+Math.ceil(c.orders[0].left)+' s');
   for(const o of v.items.filter(x=>x.kind==='part'&&distance(p.pos,x)<12)){
     if(o.shape===13||o.load||o.ruin||o.strain)card(label(o),o.ruin?'Eingestürzt':(o.strain?'Stütze nötig · ':'')+(o.shape===13?'Beton '+Math.floor((o.cure||0)*100/60)+' % · ':'')+'Last '+Math.ceil(o.load||0)+' / '+Math.floor(o.capacity||0));
     if(o.ruin)btn('Instand setzen',()=>{if(!spend(s,{balken:2,stein:4}))return '2 Balken und 4 Steine nötig.';o.strain=0;o.heat=0;o.ruin=false;return 'Bauteil repariert';});
   }
 }
 if(page===2){
   const jam=w.buildings.filter(b=>b.def.kind==='belt'&&b.item&&b.load60>c.limit);
   card('Fördertechnik',jam.length+' überladene Bänder · Gewicht reduziert die Geschwindigkeit. Gilt für alle Bänder.');
   const a=field('Traglast kg',1,c.limit),b=field('Tempo ×',.1,c.pace);
   btn('Bänder einstellen',()=>{if(!(a.value>=1&&a.value<=100&&b.value>=.2&&b.value<=2))return '1–100 kg und 0.2–2 ×';c.pace=+b.value;c.limit=+a.value;return 'Eingestellt';});
   const keys=Object.keys(ITEMS).filter(k=>s.inv[k]>=3);
   card('Recycling','Drei Gegenstände ergeben einen Rohstoff ihrer Materialgruppe.');
   if(keys.length){const what=field('Ware',keys.map(k=>ITEMS[k].name));btn('3 zerlegen',()=>recycle(s,keys[what.value]));}
 }
 if(page===3){
   const f=s.journey.district.sites.flatMap(t=>t.families||[]);
   card('Arbeitsmarkt',(c.unemployed||0)+' ohne Stelle · '+f.filter(a=>a.firm).length+' Familienbetriebe');
   for(const a of f)card(surname(a.i)+' · '+traits[a.trait??a.i%4],(a.job||'Auf Stellensuche')+(a.friend!=null?' · '+(a.last60||'Bekanntschaft')+' mit '+surname(a.friend):'')+(a.apprentice?' · Nachwuchs in '+a.apprentice:''));
 }
 if(page===4){
   const d=s.journey.district,town=city(d),lines=town.shuttles60??=[];
   const roads=w.buildings.filter(o=>o.type==='strasse'&&!o.broken&&!o.flooded);
   const stop=roads.filter(t=>distance(p.pos,{x:t.x+.5,z:t.z+.5})<4).sort((a,b)=>distance(p.pos,{x:a.x+.5,z:a.z+.5})-distance(p.pos,{x:b.x+.5,z:b.z+.5}))[0];
   card('Taxifahrten','Auf eine Strasse stellen und Start merken. Dann auf einer verbundenen Strasse das Ziel festlegen. Pendler nutzen ihre eigenen Autos.');
   if(stop){
     btn('Start merken · '+stop.x+' / '+stop.z,()=>{town.pickup60=stop.id;return 'Gehe zum Ziel und öffne Fahrzeuge erneut.';});
     if(town.pickup60!=null)btn('Ziel festlegen',()=>{
       const first=w.byId(town.pickup60);
       if(!first||first.type!=='strasse')return 'Start fehlt.';
       transport(w,d);
       if(pathFor(w,{x:first.x,z:first.z,code:'D'},{x:stop.x,z:stop.z,code:'D'},0).length<7)return 'Verbinde die Halte mit mindestens 7 Strassenfeldern.';
       if(lines.length>=12||lines.some(o=>o.a===first.id||o.b===stop.id||o.b===first.id||o.a===stop.id))return 'Haltestelle belegt oder 12 Linien erreicht.';
       lines.push({a:first.id,b:stop.id});delete town.pickup60;return 'Taxi wartet am Start.';
     });
   }
   lines.forEach((l,i)=>{
     const a=w.byId(l.a),b=w.byId(l.b),trip=town.trips60?.['taxi:'+l.a+':'+l.b];
     card('Taxi '+(i+1),a&&b?a.x+' / '+a.z+' ↔ '+b.x+' / '+b.z+' · '+({board:'Einsteigen',exit:'Aussteigen',drive:'Unterwegs',turn:'Wenden',park:'Parkiert'}[trip?.stage]||'Wartet')+' · '+(trip?.arrivals||0)+' Ankünfte':'Haltestelle fehlt');
     btn('Linie entfernen',()=>{lines.splice(i,1);return 'Entfernt';});
   });
 }
 if(page===6){
   card('Haustechnik','Baue zuerst eine Steckdose und lade sie mit einem Akkupack. Reichweite 8 m. Die Dusche braucht einen Wassertank. Aufzug und Steuerung werden hier bedient.');
   const u=field('Gerät',utilityNames.map((n,i)=>n+' · '+cost50(utilities[i])));
   btn('Gerät bauen',()=>device(s,p,+u.value));
   for(const o of v.items.filter(t=>t.kind==='device')){
     card('#'+o.id+' '+utilityNames[o.unit],(o.powered?'Strom an':'Ohne Strom')+' · '+distance(o,p.pos).toFixed(1)+' m · '+(o.unit===0?Math.ceil(o.store)+' s':o.unit===6?o.store+' / 8 Wasser':o.unit===7?o.store.toFixed(1)+' bar':o.active?'Aktiv':'Aus'));
     if(o.unit===5)for(let i=0;i<=4;i++)btn('Etage '+i,()=>useUnit(s,p,o,i));
     else btn(['Akku einsetzen','Schalten','Fleisch braten','Duschen','Schalten','','Wasser einfüllen','Verdichter umschalten','Start / Stopp','Nahrung einlagern','Schalten','Spülen','Sicherung schalten'][o.unit],()=>useUnit(s,p,o));
     if(o.unit===9)btn('Entnehmen · '+o.store+' / 24',()=>useUnit(s,p,o,'take'));
     if(o.unit===8){
       if(o.powered&&o.active)card('WerkOS · Rechner #'+o.id,'Temperatur '+(c.temp??19)+' °C · '+c.partners.length+' Handelspartner · '+v.items.filter(t=>t.running).length+' laufende Maschinen · Signal an '+(o.output?'#'+o.output:'kein Gerät'));
       const list=v.items.filter(t=>t.kind==='rig'||[1,4,7].includes(t.unit));
       const target=field('Ausgang',list.map(label)),sensor=field('Einschalten bei',['Nacht','Regen','Person im Umkreis von 5 m'],o.rule||0);
       btn('Regel speichern',()=>{if(!list[target.value])return 'Baue ein steuerbares Gerät.';o.output=list[target.value].id;o.rule=+sensor.value;return 'Automatik für #'+o.output;});
     }
     if(distance(o,p.pos)<10)btn('Demontieren',()=>{v.items.splice(v.items.indexOf(o),1);return 'Entfernt';});
   }
 }
 if(page===7){
   card('Patentamt · '+c.dividend+' Taler im letzten Monat','Einen F7-Entwurf anmelden, Exemplare herstellen und Lizenzen an andere Städte vergeben. Ein Monat dauert 5 Spielminuten.');
   const a=field('Entwurf',plans.map(t=>t.name)),n=field('Produktname',1,'');
   n.type='text';n.maxLength=28;n.placeholder='Eigener Name';
   btn('Patent anmelden · 300',()=>patent(s,plans[a.value],n.value));
   c.patents.forEach((t,i)=>{
     card(t.name,'Lager '+t.stock+' · verkauft '+t.sold+' · Umsatz '+t.earned+' · '+cost50(inspect(t.plan).bill));
     btn('Exemplar fertigen',()=>produce(s,i));
     c.partners.forEach((q,j)=>{if(!t.licenses.includes(j))btn('Lizenz an '+q.name,()=>trade(s,j,'license',i));});
   });
   c.partners.forEach((q,i)=>{
     card(q.name+' · '+tech[level(q)],q.pop+' Einwohner · '+q.science+' Forschung · '+q.trust+' Vertrauen · '+(q.colonies||0)+' Kolonien');
     btn(ITEMS[trades[level(q)]].name+' kaufen · 60',()=>trade(s,i,'buy'));
     btn(q.project?'Noch '+q.project+' Monate':'Gemeinsam forschen',()=>trade(s,i,'research'));
   });
   card('Orbitalkolonie · '+(c.settlers||0)+' Bewohner',c.tech+' / 36 Forschung · '+c.fund+' / 600 Taler. Ab 36 Punkten fliessen monatlich 60 Taler aus dem Umsatz in die nächste Reise.');
   btn(c.autoSpace?'Finanzierung stoppen':'Siedlungsprogramm starten',()=>{c.autoSpace=!c.autoSpace;return 'Auswahl gespeichert';});
   card('Chronik',c.news.join(' • ')||'Noch keine Nachrichten.');
 }
}
