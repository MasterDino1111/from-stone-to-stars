import {night42,policies,roadKinds,fees,apartments} from './living42.js';
import {city,format as money,valuation,occupants,personal,surname,extras,materials,lines,cost,goods,salePrice,skill,payRate} from './town40.js';
import {applicants,roles,kinds,tools} from './district.js';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const field=(key,v)=>'<input id="p40'+key+'" maxlength="24" value="'+esc(v)+'" aria-label="'+key+'">';
const btn=(cmd,text,id=0,i=0,active=false)=>'<button class="'+(active?'sel':'')+'" data-phone="'+cmd+'" data-id="'+id+'" data-index="'+i+'">'+esc(text)+'</button>';
const select=(key,list,chosen)=>'<select id="p40'+key+'" aria-label="'+key+'">'+list.map(([k,name])=>'<option value="'+esc(k)+'" '+(k===chosen?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select>';
const selectArray=(key,list,chosen)=>select(key,list.map((s,i)=>[i,s]),chosen);
const apps=['Post','Wohnen','Menschen','Berufe','Bank','Handel','Verkehr','Umwelt'];
export function phoneHTML(s,w,tab,selected){
 const d=s.journey.district,c=city(d),sites=d.sites,homes=sites.filter(b=>b.kind===0),b=sites.find(o=>o.id===selected)||sites[0];
 let h='<div class="hand40"><div class="status40"><b>'+esc(c.logo+' '+c.brand)+'</b><span>Monat '+(d.months+1)+' · '+money(s.money)+' Taler</span></div><div class="apps40">'+apps.map((v,i)=>btn('app',v,0,i,i===tab)).join('')+'</div>';
 const row=(name,x)=>h+='<section><b>'+esc(name)+'</b><div class="line">'+x+'</div></section>';
 if(tab===0){
   const fund=c.civic||{};
   row('Gemeinde','<p>Spielmonat '+d.months+' · Familienbetriebe '+(fund.shops||0)+' · Projekte '+(fund.projects||0)+' · Gemeindekasse '+money(fund.fund||0)+' Taler</p><p>Dauerwelten laufen auf dem Server weiter. Einzelspielstände holen beim Laden bis zu sieben Tage nach.</p>');
   row('LUMA · Stadtbericht','<p>Wohnhäuser '+homes.length+' · Haushalte '+homes.reduce((n,o)=>n+occupants(o).length,0)+' · Verträge '+d.staff.length+'</p><p>Letzter Monat vor Löhnen und Betriebserlösen · '+money(c.income)+' Taler</p>'+btn('app','Immobilien',0,1)+btn('app','Konten',0,4));
   row('Rathaus · '+(c.mayor||'Wahl alle 12 Monate'),'<p>Deine Stimme zählt doppelt. Gewählt wird über Mietzuschüsse, Unterricht oder medizinische Versorgung.</p>'+policies.map((k,i)=>btn('policy42',k,0,i,c.vote===i)).join(''));
   if(c.away42)row('LUMA · Während deiner Abwesenheit','<p>'+esc(c.away42)+'</p>');
   row('Nachrichten',c.news.map(t=>'<p>'+esc(t)+'</p>').join('')||'<p>Baue ein Wohnhaus und öffne „Wünsche“. Du kannst es verkaufen oder vermieten.</p>');
 }
 if(tab===1){
   if(!b)row('Dein erstes Haus','<p>Erstelle im Plan ein Gebäude und wähle es hier aus.</p>');
   else{
     row('Immobilien',select('site',sites.map(o=>[o.id,o.name+' #'+o.id]),b.id)+'<p>'+esc(kinds[b.kind])+' · '+(1+(b.floors||0))+' Etagen · '+(b.age||0)+' Monate · Zustand '+(100-(b.damage||0))+' %</p><p>Lage +'+(b.location||0)+' % · '+(b.kind===0?money(valuation(b))+' Taler':'Nutzgebäude')+' · '+esc(materials[b.finish||0])+'</p>');
     if(b.kind===0&&b.res==null){
       const l=b.listing||0;
       row('Wohnungsmarkt · '+occupants(b).length+' / '+apartments(b).length,'<p>Jeder getrennte Raum mit Bett ist eine Wohnung. Richtmiete '+money(b.ask||0)+' Taler pro Monat vor Wunschabzug. Neue Häuser werden automatisch vermietet. Besichtigung nach 15 s, Einzug nach 30 s Spielzeit. Bestehende Mietverträge bleiben erhalten.</p>'+['Freihalten','Auto-Miete','Verkauf'].map((n,i)=>btn('listing42',n,b.id,i,i===l)).join('')+(b.bid?'<p>'+esc(surname(b.bid.i))+' bietet '+money(b.bid.amount)+' Taler.</p>'+btn('bid42','Verkaufen',b.id,0)+btn('bid42','Verhandeln',b.id,1)+btn('bid42','Ablehnen',b.id,2):''));
     }
     row('Architekturbüro','<p>Alle 6 Monate ein neues Haus bei Wohnungsbedarf. Verbraucht Holz, Stein und Glas aus dem Inventar und belegt freie Flächen in der Nähe.</p>'+btn('district42',b.expand?'Auftrag stoppen':'Viertel erweitern',b.id,0,b.expand));
     row('Anschlüsse und Aussenbereich',extras.map((label,i)=>{
       const key=['power','water','garden','pool','garage','insured','lit','damage','floors','visitor','agent','construction'][i];
       if(i===9||i===10&&b.kind!==0)return '';
       const detail=['2 Kabel','2 Rohrteile','3 Holz','10 Stein','3 Stahl','12 / Monat','','','20 Holz + 15 Stein','','','20 Holz + 15 Stein'][i];
       return btn('extra',(i===8?'Etage selbst bauen':i===11?'Bautrupp · 60 s':label)+(cost(b,i)?' · '+money(cost(b,i)):'')+(detail?' · '+detail:''),b.id,i,!!b[key]&&![7,8].includes(i));
     }).join('')+'<p>Makler erhöhen die Mietnachfrage. Ab Etage vier sind Stein und zusätzliche tragende Wände nötig.</p>');
     row('Fassade',materials.map((v,i)=>btn('finish',v+' · '+(i*400)+' + '+(i>=2?'12 Stein':'8 Holz'),b.id,i,(b.finish||0)===i)).join(''));
     const furniture=[...b.code].flatMap((k,i)=>'TCSBRLPKA'.includes(k)?[[i,tools[k][0]+' · '+(i%11)+' / '+Math.floor(i/11)]]:[]);
     row('Innenausbau','<p>Am Türfeld bringt dich der Lift zu jedem Stockwerk. Alle Etagen nutzen denselben Grundriss.</p><p>Koordinaten in Metern ab der oberen linken Ecke. Möbel lassen sich innerhalb ihres Felds um 45 cm verschieben. Trennwände dienen als Sichtschutz.</p>'+select('item',furniture)+' X '+field('dx',0)+' Z '+field('dz',0)+' Winkel ° '+field('angle',0)+btn('move','Möbel verschieben',b.id)+'<p>Freie Trennwand · Mitte X / Z und Winkel wie oben. Länge in Metern</p>'+field('len',2)+btn('wall','Wand setzen',b.id)+btn('unwall','Letzte entfernen',b.id));
     if(b.kind===0)row('Bewohner',occupants(b).map(f=>'<p>'+esc(surname(f.i))+' · '+(f.owner?'Eigentum':money(f.rent)+' Taler Miete')+'</p>').join('')||'<p>Wähle unter Wünsche einen Käufer oder Mieter.</p>');
   }
 }
 if(tab===2){
   const families=homes.flatMap(o=>occupants(o));
   row('Gesellschaft','<p>'+families.filter(f=>!f.job).length+' ohne Stelle · '+families.reduce((n,f)=>n+f.kids,0)+' Kinder · '+families.filter(f=>f.degree).length+' Abschlüsse</p>');
   for(const f of families)row(surname(f.i)+' · '+Math.floor(f.age)+' Jahre','<p>'+personal[f.taste]+' · '+(f.partner?'verheiratet':'ledig')+' · Kinder '+f.kids+' · Bildung '+f.education+' %</p><p>'+esc(f.job||'Arbeitssuche')+' · '+money(f.cash)+' Taler · Zufriedenheit '+f.joy+' %</p><p>Nachbarschaft '+f.relation+' % · '+esc(f.car||'zu Fuss')+' · '+(f.decor||0)+' Anschaffungen</p>');
   for(const f of families)row(surname(f.i)+' · '+(night42(w.clockHour40)?'schläft':f.holiday===d.months?'Ferien':f.sick?'krank':f.job||'zu Hause'),'<p>'+esc(f.region||'Insel')+' · Generation '+(f.generation||1)+(f.inLove?' · verliebt':'')+(f.kids?' · Nachwuchs '+Math.floor((f.childMonths||0)/12)+' Jahre':'')+'</p><p>'+esc((f.cv||[]).join(' · '))+'</p>'+btn('insurance42','Krankenkasse · 4 / Monat',0,f.i,f.insured)+(f.order?btn('order42','Regal liefern · 2 Balken → 120 Taler',homes.find(b=>occupants(b).includes(f)).id,f.i):''));
   row(c.tech.length>=3?'Forschung abgeschlossen':'Forschung · '+c.science+' / 30','<p>Lehrkräfte bilden Kinder aus. Eine besetzte Bibliothek ermöglicht Studienabschlüsse. Forscher sammeln jeden Monat Punkte.</p><p>'+esc(c.tech.join(' · ')||'Nächstes Ziel · Kreislaufwirtschaft')+'</p>');
 }
 if(tab===3){
   row('Verträge','<p>Stelle zuerst im Reiter Jobs Personal ein. Nach drei bezahlten Monaten ist eine Beförderung möglich.</p>');
   for(const t of d.staff)row(applicants[t.i][0]+' · '+roles[applicants[t.i][3]][0],'<p>Stufe '+skill(t)+' / 5 · Erfahrung '+(t.xp||0)+' · '+payRate(t)+' Taler pro Monat</p>'+btn('lower','−1',t.id,t.i)+btn('raise','+1',t.id,t.i)+btn('promote','Befördern · +2',t.id,t.i));
 }
 if(tab===4){
   row('Sparkonto · '+money(c.bank)+' Taler','<p>0,2 % Zins pro Monat. Kredit über 3’000 Taler mit elf Raten zu 300 Talern.</p>'+btn('deposit','500 einzahlen')+btn('withdraw','500 abheben')+(c.loan?btn('repay','Restschuld '+money(c.loan)+' tilgen'):btn('borrow','3’000 leihen')));
   row('Einkommensteuer',[0,5,10,15,20,25].map(i=>btn('tax',i+' %',0,i,c.tax===i)).join(''));
   row('Börse · Inselindex','<p>Kurs '+money(c.quote)+' Taler · im Depot '+c.stock+' Aktien · Konkurrenzfirmen '+c.rival+'</p>'+btn('share','Kaufen',0,1)+btn('share','Verkaufen',0,-1));
   const v=c.ledger;if(v)row('Monatsabrechnung','<p>Mieten '+v.rent+' · Steuern '+v.tax+' · Handel '+v.sales+' · Verkehr '+v.fares+' · Kredite und Versicherungen −'+v.expenses+'</p><p>Löhne −'+d.history[0].total+' · Betriebe +'+d.history[0].income+'</p>');
 }
 if(tab===5){
   row(c.crisis?'Wirtschaftskrise':'Marktlage','<p>Preisänderung '+(c.inflation||0)+' % · Konkurrenz '+c.rival+'</p>');
   for(const o of sites.filter(t=>t.kind!==0))row(o.name,o.firm?'<p>'+esc(o.firm.name)+' · Kapital '+o.firm.fund+' · Ergebnis '+o.firm.profit+' Taler. Lieferung reserviert 5 '+(o.kind===6?'Balken':'Nahrung')+' pro leerem Regal.</p>'+btn('supply42','Liefervertrag',o.id,0,o.firm.supply)+btn('issue42','10 % verkaufen · eigener Anteil '+(100-(o.firm.sold||0))+' %',o.id):btn('company42','Firma gründen · 500',o.id));
   for(const [i,t] of (c.towns||[]).entries())row(t.name+' · '+t.people+' Einwohner',btn('trade42','5 Holz → 4 Stein · Vorrat '+t.stock,0,i));
   row('Architektur- und Fahrzeugmarke',field('brand',c.brand)+select('logo',['◆','⚙','✦','▲','☀'].map(x=>[x,x]),c.logo)+btn('brand','Speichern'));
   const cars=w.buildings.filter(o=>o.type==='rover'&&s.journey.designs?.[o.id]);
   row('Neues Produkt',field('name',c.brand+' 01')+select('goods',Object.entries(goods).map(([k,[n]])=>[k,n+' · '+salePrice(c,k)+' Taler']))+select('factor',[[80,'80 %'],[100,'100 %'],[120,'120 %']])+select('model',cars.length?cars.map(b=>[b.id,'Rover #'+b.id]):[[0,'Kein eigener Rover']])+btn('product','Anbieten')+'<p>Fünf Stück aus dem Lager oder ein Auto aus den Teilen des gewählten Entwurfs. Für Möbel brauchst du Balken. Die Preise ändern sich mit Angebot und Nachfrage.</p>');
   c.products.forEach((o,i)=>row(o.name,'<p>'+o.count+' × '+goods[o.k][0]+' · '+Math.round(salePrice(c,o.k)*o.factor/100)+' Taler pro Stück</p>'+btn('takeback','Zurücknehmen',0,i)));
 }
 if(tab===6){
   if(b)row('Strassenbau am Standort','<p>Stehe auf einem Strassenfeld. Baue für Brücken zuerst Holzstege und darauf Strassen. Tunnel sind überdachte Abschnitte. Stau '+(c.congestion||0)+' % · '+(c.incident||'Freie Fahrt')+'. Kreuzungen bekommen automatisch Ampeln.</p>'+roadKinds.map((n,i)=>btn('road42',n+' · '+fees[i],b.id,i)).join(''));
   row('Mobilität',btn('license',c.license?'Führerschein erhalten':'Fahrschule · 100',0,0,c.license));
   const targets=sites.map(o=>[o.id,o.name+' #'+o.id]);
   if(sites.length>=2)row('Linienverkehr','<p>Verbinde die Türen mit Strassen oder Gleisen. Die nächste Haltestelle darf höchstens 6 m von der ersten Tür entfernt sein. Unterbrochene Linien pausieren.</p>'+select('origin',targets)+select('dest',targets,sites[1].id)+selectArray('line',['Bus · 500','Bahn · 2’000','Flug · 5’000'])+btn('route','Eröffnen'));
   c.lines.forEach((l,i)=>row(lines[l.type]+' · #'+l.from+' → #'+l.to,'<p>'+(l.blocked?'Keine Verbindung · ':l.length?l.length+' m · ':'')+l.passengers+' Passagiere im letzten Monat</p>'+btn('cancel','Stilllegen',0,i)));
   if(b)row('Versorgung',select('site',targets,b.id)+(b.station?esc(b.station):btn('station','Tankstelle · 500',b.id,0)+btn('station','Ladestation · 500',b.id,1)));
   for(const o of w.buildings.filter(o=>o.type==='rover')){
     const v=c.fleet[o.id];row('Rover #'+o.id,'<p>Energie '+Math.floor(v?.charge??100)+' % · Verschleiss '+Math.floor(v?.wear||0)+' %</p>'+btn('service','Aufladen · 20',o.id,0)+btn('service','Reparieren · 80',o.id,1));
   }
 }
 if(tab===7){
   row('Wetter und Wald','<p>'+esc(c.forecast||'Messung läuft')+'</p><p>Waldverlust '+c.climate+' · Bei starker Rodung trocknet der Boden schneller aus. Setzlinge helfen.</p>');
   const soil=w.buildings.filter(b=>b.type==='feld');
   row('Felder',soil.slice(0,12).map(b=>'<p>'+b.x+' / '+b.z+' · '+(b.soilType||'Analyse läuft')+' · '+Math.round((b.soil??1)*100)+' % Wachstum</p>').join('')||'Keine Felder.');
   row('Abfall · '+c.waste,btn('recycle','5 Abfall → 1 Holz')+'<p>Bei mehr als 20 Abfall sinkt die Zufriedenheit. Kreislaufwirtschaft automatisiert die Verwertung.</p>');
 }
 return h+'</div>';
}
export function phoneAction(el,t,d){
 const get=k=>el.querySelector('#p40'+k)?.value;
 let {phone:cmd,id,index}=t.dataset,i=+index,rate;
 if(cmd==='raise'||cmd==='lower'){const job=d.staff.find(t=>t.i===i);if(job)rate=payRate(job)+(cmd==='raise'?1:-1);cmd='raise';}
 if(cmd==='route'){id=get('origin');i=+get('line');}
 if(cmd==='product'){id=get('model');i=+get('factor');}
 if(cmd==='move')i=+get('item');
 return {op:'phone',cmd,id:+id,i,rate,dx:+get('dx'),dz:+get('dz'),len:+get('len'),angle:+get('angle'),to:+get('dest'),k:get('goods'),name:get(cmd==='brand'?'brand':'name'),logo:get('logo')};
}
