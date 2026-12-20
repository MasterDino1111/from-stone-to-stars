import {factory,planner} from './siteUI.js';
import {near,fleetBay,belt,wall,plot,mount} from './projects.js';
import {inspect} from './invent.js';

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const button=(id,label,value='')=>'<button data-action="'+id+'" data-val="'+value+'">'+esc(label)+'</button>';
const tabs=['Antrieb','Werk','Bau','Firma','Raumfahrt','Leitstand'];
export function projects(s,w,p,guest,execute,{known,guide,share,initial=0}){
 const d=document.createElement('dialog');d.id='projects34';
 d.innerHTML='<header>Projekte · F8 '+button('close','Schliessen')+'</header><nav>'+tabs.map((k,i)=>button('tab',k,i)).join('')+'</nav><article></article><output role="status"></output>';
 let stop;document.body.append(d);d.onclose=()=>{stop?.();d.remove();};
 const article=d.querySelector('article'),out=d.querySelector('output');
 let page=initial;
 const title=b=>b?esc(b.def.name)+' · '+b.x+' / '+b.z:'Keine Anlage in 5 m Nähe';
 function render(){
   stop?.();stop=null;
   const j=s.journey,car=near(w,p.pos,fleetBay),motor=mount(s,car),bank=near(w,p.pos,b=>b.type==='montage33'),u=j.inventions?.units[bank?.id],line=near(w,p.pos,belt),home=near(w,p.pos,wall),c=j.company;
   d.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',i===page));
   if(page===0){
     const stock=j.inventions?.stock||[];
     article.innerHTML='<h3>'+title(car)+'</h3><p>Baue mit F3 ein Fahrzeug. Montiere an der Montagebank die F7-Vorlage «Kompaktantrieb» und lagere die Maschine ein. Stehe neben dem Fahrzeug und wähle hier den Motor.</p>'+
     (motor?'<h3>'+esc(motor.plan.name)+'</h3><p>'+motor.mass.toFixed(1)+' kg gesamt · bis zu +'+Math.round(motor.boost*100)+' % Tempo · '+Math.floor(motor.energy*100)+' % Ladung · '+Math.round(motor.wear*100)+' % Verschleiss</p>'+button('service','Überholen · 1 Kabel, 1 Zahnrad')+button('motor','Ausbauen',-1):
       stock.map((plan,i)=>inspect(plan).motors?button('motor',plan.name+' · '+inspect(plan).kg.toFixed(1)+' kg',i):'').join('')||'<p>Kein Motor im Maschinenlager.</p>')+'<p>Bei leerem Zusatzantrieb bleibt der Grundmotor verfügbar.</p>';
   }
   if(page===1)article.innerHTML='<h3>'+title(line)+'</h3><p>Tempo des nächsten Förderbands</p>'+[0,.25,.5,1,1.5,2].map(n=>button('speed',n*100+' %',n)).join('')+
    '<h3>'+title(bank)+'</h3><p>Mit der Vorlage «Druckgreifer» steuerst du per Programm einen Greifer. Druckluft lädt schneller. Hydraulik beschleunigt den Arbeitstakt und verbraucht je 20 Takte einen Wasserbehälter aus dem Lager.</p><p>'+esc(u?.status||'Bereit')+' · '+Math.round((u?.pressure||0)*100)+' % Druck</p>'+button('pressure','Druckluft','luft')+button('pressure','Hydraulik','wasser')+button('pressure','Mechanisch','aus')+'<p>V kopiert eine Anlage zwischen zwei Ecken. R dreht den Plan. Gespeicherte Anlagen findest du in Spiele. Bauroboter können sie ausführen.</p>';
   if(page===2){
     article.innerHTML='<section id="build35"></section><details><summary>Hausleitungen · '+title(home)+'</summary>'+button('pipe','Wasser · 1 Rohrteil')+button('wire','Strom · 1 Kabel')+'</details>';
     planner(article.firstChild,s,w,p,guest,execute,known);
   }
   if(page===5){
     article.replaceChildren();
     stop=factory(article,w,s,p,guest,guide,share);return;
   }
   if(page===3)article.innerHTML='<h3>Gemeinsame Firma · '+Math.floor(s.money||0)+' Taler</h3>'+(c?'<strong>'+esc(c.name)+' · '+c.cash+' Taler</strong><p>'+(c.active||0)+' / '+c.staff+' besetzte Stellen · '+c.sales+' Balken verkauft</p>'+button('deposit','10 einzahlen')+button('withdraw','10 abheben')+'<p>Grundstück '+plot(p.pos)+' · 16 × 16 m · '+Object.keys(c.lots).length+' im Besitz</p>'+(c.lots[plot(p.pos)]?button('sell','Für 10 verkaufen'):button('buy','Für 12 kaufen'))+'<p>Alle 60 Spielsekunden erhalten arbeitende Dorfbewohner auf Betriebsland 2 Taler je besetzter Stelle. Pro Person verkauft die Firma einen Balken aus einer Kiste auf eigenem Boden für 5 Taler.</p>'+button('hire','Stelle schaffen')+button('dismiss','Stelle abbauen')+'<p>Zwei Aussenposten tauschen bei Vorrat zwei Platten gegen eine Ration. Bisher '+(c.trips||0)+' Lieferungen.</p>'+button('route',c.route?'Handel stoppen':'Handel starten'):'<input id="firmName" maxlength="28" placeholder="Firmenname">'+button('found','20 Taler einbringen'));
   if(page===4)article.innerHTML='<h3>Sonde zu einem Nachbarstern</h3><p>Baue unter Sternenbuch eine Raumstation mit Kern, Solar, Labor und Dock. Die Expedition dauert fünf Spielminuten und liefert drei Gold.</p><p>'+(j.surveys||0)+' Sternsysteme untersucht</p>'+(j.probe?'<progress value="'+(300-j.probe)+'" max="300"></progress> '+Math.ceil(j.probe)+' s':button('probe','Start · 3 Chips, 8 Stahl, 4 Kabel'));
   if(guest){article.querySelectorAll('button').forEach(b=>b.disabled=true);out.textContent='Gemeinsame Projekte verwaltet der Host. F3 und Baupläne sind auch im Team verfügbar.';}
 }
 const val=id=>d.querySelector('#'+id)?.value;
 d.onclick=e=>{
   const {action:op,val:v}=e.target.dataset;if(!op)return;
   if(op==='close')return d.close();
   if(op==='tab'){page=+v;out.textContent='';render();d.scrollTop=0;return;}
   if(guest)return;
   const a={op,value:op==='pressure'?v:+v,type:val('rowType'),dir:+val('rowDir'),n:+val('metres'),name:val('firmName')};
   out.textContent=execute(a);if(page!==2)render();
 };
 render();d.showModal();d.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
