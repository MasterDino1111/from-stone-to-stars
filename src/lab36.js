import './lab36.css';
import {alloy,metals} from './research36.js';
import {services,house,cargo,closest} from './life36.js';
import {near,plot} from './projects.js';
import {region} from './regions.js';
import {ITEMS} from './data.js';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(op,text,i='',active=false)=>'<button data-op="'+op+'" data-i="'+i+'" class="'+(active?'selected':'')+'">'+esc(text)+'</button>';
const sel=(id,options,n=0)=>'<select aria-label="'+id+'" id="lc-'+id+'">'+options.map((v,i)=>'<option value="'+i+'" '+(i===n?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
const input=(id,v)=>'<input aria-label="'+id+'" id="lc-'+id+'" maxlength="24" value="'+esc(v)+'">';
export function openLab(s,w,p,coop,commit,market,trade){
 const d=document.createElement('dialog');d.id='life36';
 d.innerHTML='<header><strong>✧ Forschung & Stadt</strong>'+btn('close','Schliessen ×')+'</header><nav></nav><article></article><footer role="status"></footer>';
 document.body.appendChild(d);d.onclose=()=>d.remove();
 const el=id=>d.querySelector('#lc-'+id),val=id=>el(id)?.value,idx=id=>+val(id);
 const msg=t=>d.querySelector('footer').textContent=t;
 let page=0,offers=[],peers=[];
 function preview(){
   if(page!==0)return;
   const m=alloy(metals[idx('Metall')],metals[idx('Zusatz')],idx('Anteil')+1);
   d.querySelector('output').textContent=m?'Härte '+m.hard.toFixed(1)+' · Elastizität '+m.flex.toFixed(1)+' · Schmelzpunkt '+m.limit+' °C · Schub +'+Math.round(100*(m.efficiency-1))+' %':'Zwei unterschiedliche Metalle wählen';
 }
 function render(){
   const j=s.journey,c=j.civic,pos=p.pos,lot=plot(pos),firm=j.company;
   d.querySelector('nav').innerHTML=['Labor','Natur','Stadt','Verkehr','Markt'].map((t,i)=>btn('page',t,i,i===page)).join('');
   let html='';
   const panel=(heading,body)=>html+='<section><h3>'+esc(heading)+'</h3>'+body+'</section>';
   const names=ks=>ks.map(k=>ITEMS[k].name+' ('+(s.inv[k]||0)+')');
   if(page===0){
     panel('Legierung testen',input('Name','Aurora')+sel('Metall',names(metals))+sel('Zusatz',names(metals),2)+sel('Anteil',['1 + 3','2 + 2','3 + 1'],1)+'<output></output><label>Prüflast <input id="lc-Last" type="number" min="1" max="120" value="60"></label>'+btn('test','4 Stück testen')+'<p>LUMA · Spielmodell mit vereinfachten Materialwerten. Eine bestandene Probe verbessert einen Zusatzantrieb aus F8 in bis zu 5 m Entfernung.</p>');
     const cams=Object.entries(j.inventions?.units||{}).filter(([id,u])=>u.plan?.parts.some(o=>o.kind==='linse')&&u.plan.parts.some(o=>o.kind==='sensor')&&w.byId(+id));
     if(cams.length)panel('Livebild · 8 Sekunden',cams.map(([id,u])=>btn('view',u.plan.name+' · '+id,+id)).join(''));
     const samples=j.samples||[];
     panel('Versuchsbuch · '+samples.length+' / 24',samples.map((m,i)=>'<div class="row"><b>'+esc(m.name)+'</b> '+m.ratio+' '+ITEMS[m.a].name+' + '+(4-m.ratio)+' '+ITEMS[m.b].name+' · '+m.loadTest+' / '+m.load.toFixed(1)+' · '+(m.ok?btn('fit','Einbauen',i):'Gebrochen')+btn('discard','Entfernen',i)+'</div>').reverse().join('')||'<p>Vergleiche die Prüflast mit der erreichten Belastungsgrenze.</p>');
   }
   if(page===1){
     const r=region(s,pos.x,pos.z),trees=j.orchard||[];
     panel('Boden und Luft','Wasser '+Math.round(r.water)+' %<meter max="100" value="'+r.water+'"></meter> Belastung '+Math.round(r.smog)+' %<meter max="100" value="'+r.smog+'"></meter><p>Kohleöfen belasten die Luft. Regen und Kanäle helfen dem Boden. Der See im Südwesten friert im Winter zu.</p>');
     panel('Fruchtbarkeit · '+Math.round(r.fertility??85)+' %',btn('compost','Kompost · 2 Nahrung')+'<p>Intensiver Anbau zehrt den Boden aus. Pausiere die Felder deiner Region zur Erholung.</p>');
     panel('Forst · '+trees.length+' / 64',btn('plant','Kiefer · 1 Nahrung')+btn('oak','Eiche · 1 Nahrung')+btn('cut','Ernten')+'<p>Gepflanzt wird 2 m vor dir. Kiefern liefern 6 Holz, langsamere Eichen 8. Sonne, fruchtbarer Boden und Wasser fördern das Wachstum. Reife Bäume können sich aussäen.</p>'+trees.map(o=>'<span>'+(o.species?'Eiche ':'Kiefer ')+o.x+' / '+o.z+' · '+Math.floor(o.growth)+' %</span>').join(''));
   }
   if(page===2){
     if(!c)panel('Stadt gründen','Name '+input('Name','Morgenau')+' Währung '+input('Währung','Sonnen')+btn('town','Gründen')+'<p>Baue zuerst ein Wohnhaus. Reserviere freie Gebäude für öffentliche Dienste, bevor du Essen einlagerst.</p>');
     else {
       panel(c.name+' · '+c.cash+' '+c.unit,'<p>'+s.money+' Taler · Offener Kredit '+c.debt+' · Produktionsbonus '+(c.bonus||0)+' %</p>'+btn('exchange','5 Taler → 10 '+c.unit)+btn(c.debt?'repay':'loan',c.debt?'44 zurückzahlen':'40 leihen · 44 zurückzahlen'));
       const b=near(w,pos,house);
       panel('Versorgung · '+c.food+' Rationen',btn('meal','5 Nahrung einlagern')+'<p>Pro Spielminute wächst ein versorgtes Kind um ein Jahr. Schulhaus mit Lehrkraft im Stadtbau bildet Fachkräfte aus, Klinik stärkt die Gesundheit, Restaurant halbiert den Verbrauch und Laden bringt Einnahmen.</p>');
       panel(b?services[c.roles[b.id]||0]+' bei '+b.x+' / '+b.z:'Kein Wohnhaus in der Nähe',sel('Dienst',services)+btn('role','Umwidmen · 10')+'<p>Nur freie Häuser bis 5 m. Rückkehr zur Wohnnutzung kostenlos.</p>');
       panel('Familien · Jahr '+c.turn,Object.entries(c.homes).map(([id,h])=>'<p>Haus '+esc(id)+' · '+esc(h.job)+' · '+h.age+' Jahre · Bildung '+h.edu+'/6 · Gesundheit '+h.health+' %</p>').join('')||'Nahrung und freien Wohnraum bereitstellen.');
     }
   }
   if(page===3){
     const rover=closest(w,pos,'rover'),box=j.trailers?.[rover?.id],station=closest(w,pos,'ladebahnhof'),road=closest(w,pos,'strasse');
     panel('Rover · '+(box?.n?box.n+' / 30 '+ITEMS[box.k].name:'Laderaum'),!rover?'Gehe zu einem Rover.':!box?btn('trailer','Anhänger · 2 Stahl + 4 Holz'):sel('Fracht',names(cargo),Math.max(0,cargo.indexOf(box.k)))+btn('load','5 laden')+btn('unload','Alles entladen')+(!box.n?btn('unhook','Zerlegen'):''));
     if(station)panel('Güterzug · '+(j.trains202?.[station.id]||0)+' / 4 Wagen','<p>Pro Wagen 8 zusätzliche Plätze. Für jeden Wagen ein freies Gleisfeld auf der Strecke einplanen.</p>'+btn('wagon202','Ankuppeln · 3 Stahl, 4 Holz, 2 Achsen'));
     panel('Bahn und Strasse',(station?'<p>Abstand der Abfahrten · '+(j.transit?.[station.id]||'Automatisch')+'</p>'+sel('Takt',['Automatisch','15 s','30 s','60 s'])+btn('interval','Takt setzen'):'<p>Gehe zum Ladebahnhof, um den Takt zu ändern.</p>')+(road?btn('signal',j.transit?.[road.id]?'Ampel entfernen':'Ampel setzen'):'<p>Auf einer Strasse kannst du eine Ampel für Lieferwagen setzen. Grün gibt die Ost-West-Richtung frei, Rot die Nord-Süd-Richtung.</p>'));
   }
   if(page===4){
     const data=market();offers=data.offers||[];peers=[...coop.peers.keys()];
     panel('Bauplanbörse · aktuelle Sitzung','<p>Exportcode aus F7 einfügen. Bezahlt wird aus dem persönlichen Goldbeutel. Käufe vor dem Verlassen in F7 sichern. Die Gruppe teilt die Sitzungsdaten.</p><textarea id="lc-Code" placeholder="LUMA1-…"></textarea>'+sel('Preis',['1 Gold','5 Gold','10 Gold'])+btn('offer','Anbieten')+btn('refresh','Aktualisieren'));
     for(const [i,o] of offers.entries())panel(o.name+' · '+o.price+' Gold',o.id===coop.id?btn('cancel','Zurückziehen'):btn('buy','Kaufen',i));
     for(const o of data.orders?.[coop.id]||[])panel('Kauf · '+o.name,'<textarea readonly>'+esc(o.code)+'</textarea>'+btn('copy','Kopieren')+btn('forget','Aus Liste entfernen',o.no));
     if(!coop.isGuest&&firm?.lots[lot])panel('Baurecht · Grundstück '+lot,sel('Zugriff',['Alle','Nur Host',...peers.map(id=>coop.peers.get(id).name)],firm.rights?.[lot]?Math.max(1,2+peers.indexOf(firm.rights[lot])):0)+btn('right','Zuweisen'));
     else panel('Grundstücke','Die Spielleitung kann auf gekauften Firmengrundstücken Baurechte vergeben.');
   }
   d.querySelector('article').innerHTML=html;preview();
 }
 d.oninput=preview;
 d.onclick=async e=>{
   const b=e.target.closest('button');if(!b)return;
   const op=b.dataset.op,i=+b.dataset.i;
   if(op==='close')return d.close();
   if(op==='view'){const result=commit({op,i});if(result)msg(result);else d.close();return;}
   if(op==='page'||op==='refresh'){if(op==='page')page=i;render();d.scrollTop=0;msg(coop.isGuest?'Gäste handeln im Markt. Die Spielleitung verwaltet die Welt.':'Zum Aktualisieren den Reiter erneut antippen.');return;}
   if(op==='copy'){const t=b.parentElement.querySelector('textarea');t.select();try{await navigator.clipboard.writeText(t.value);msg('Code kopiert.');}catch{msg('Markierten Code kopieren.');}return;}
   if(['offer','cancel','buy','forget'].includes(op)){
     trade({a:'market36',op,price:[1,5,10][idx('Preis')],code:op==='offer'?val('Code').trim():undefined,id:offers[i]?.id,no:op==='buy'?offers[i]?.no:i});
     msg('Auftrag gesendet. Aktualisieren zeigt neue Käufe.');render();return;
   }
   msg(commit({op,i:op==='role'?idx('Dienst'):op==='interval'?[0,15,30,60][idx('Takt')]:i,k:cargo[idx('Fracht')],name:val('Name'),unit:val('Währung'),who:['','host',...peers][idx('Zugriff')],a:metals[idx('Metall')],b:metals[idx('Zusatz')],ratio:idx('Anteil')+1,load:+val('Last')}));render();
 };
 render();msg('Versuche und Stadtentwicklung werden mit der Welt gespeichert.');d.showModal();
}
