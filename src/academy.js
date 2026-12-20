import {region} from './regions.js';
import {ITEMS,BUILDINGS} from './data.js';
import {labState,control,material,mechanics,beams,drives,sensors,functions,samples} from './systems.js';
import {machineStatus} from './warehouse.js';
import './academy.css';
const missions=[
 ['Strom für die Fabrik','wasserrad','Baue das Wasserrad am Fluss. F2 zeigt unter Strom die Netzlast. Erforsche danach Strom bei LUMA.','kabel',3],
 ['Ein Schnitt mit Licht','werk_zuschnitt','F2 zeigt den Weg zur Fokuslinse. Stelle den Laserschneider in ein Stromnetz und lege mit E eine Metallplatte ein.','platte',3],
 ['Die erste Fertigungslinie','werk_winkel','Richte den Laserausgang mit R zur Abkantpresse. Sie biegt aus einem Zuschnitt einen Winkel.','aluminium',2],
 ['Fahrzeugbau','rover','F3 neben dem Elektroauto öffnet die Montage. Platziere Teile auf vier Ebenen und montiere dein Fahrzeug. E startet die Fahrt.','reifen',2],
 ['Der erste Kran','kranwerk','Stelle eine volle Kiste hinter den Kran und eine leere davor. Wähle mit E die Ladung und montiere einen kurzen Ausleger.','schmieroel',2],
 ['Maschinen programmieren','leitstand','Stelle den Rechner zwischen eine Kiste und eine Maschine. Lege mit E eine Regel fest. Beispiel: Unter 5 Holz hinten → Ausschalten.','chip',1],
 ['Schicht für Schicht','formdruck','Gestalte in der Baufabrik einen eigenen Block. Drucke ihn mit seinen Baustoffen und einem Granulat. Der Bausatz erscheint im Baumenü.','granulat',3],
 ['Aufbau der Atome','kernlabor','Nimm eine Materialprobe mit. Bestimme das Isotop anhand der Ordnungszahl und der Massenzahl.','glas',3],
 ['Ein kleines Ökosystem','biotop','Fülle Erde und Wasser ein. Beobachte, wie Gräser, Hasen und Füchse voneinander abhängen.','brot',4],
 ['Eine neue Stadt',null,'Gründe mit Umschalt + E in einer Ruinenstadt eine Siedlung. Versorge sie mit Brot und Wasser.','wasserkanne',6],
 ['Energie aus Kernen','reaktor','Versorge den Spaltungsreaktor mit einem fiktiven Kernmodul und vier Wasser. F2 zeigt die elektrische Leistung.','titan',2],
 ['Zweite Heimat',null,'Fliege über den Mond zu einem Planeten. Errichte dort in der Akademie ein Habitat, einen Solarturm und einen Garten.','diamant',1],
 ['Die erste Lieferung',null,'Laptop → Industrie. Fülle eine Kiste im Stromnetz, wähle Quelle und Ziel, mache eine Lieferung vor und starte die Schleife.','chip',2],
 ['Vom Blech zum Auto','werk_pruefwagen','Verbinde Walzwerk, Karosseriepresse und Schweisszelle. Ergänze Lack, Innenausbau, Radsätze und Antrieb. Eine Prüfung auf dem Rollenprüfstand schliesst die Fertigung ab.','motor',1],
 ['Nachbarschaft',null,'Auf einem Planeten über den Planetennamen eine Wohnkuppel und eine Farm höchstens 45 m vom Solarturm errichten. Warte eine Minute und öffne die Kolonieübersicht.','titan',2],
 ['Sanfte Landung',null,'In der Galaxiekarte einen Ort auswählen, Selbst landen wählen und mit Schub kurz vor dem Boden auf weniger als 4 m/s bremsen.','treibstoff',4]
];
export function progress(state,w){
 const l=labState(state),j=state.journey;
 const done=[w.buildings.some(b=>b.type==='wasserrad'),state.stats.made_zuschnitt,state.stats.made_winkel,
 Object.keys(j.designs||{}).length,l.lifted,l.programmed,l.printed,Object.keys(l.discoveries).length,l.foodChain,
 Object.keys(j.settlements||{}).length,w.buildings.some(b=>b.type==='reaktor'&&b.timer>0),
 Object.values(j.colonies||{}).some(list=>['haus','solar','garten'].every(k=>list.some(o=>o.k===k))),
 j.shuttle120?.count,state.stats.made_pruefwagen,Object.values(j.frontier||{}).some(list=>list.some(b=>b.people>0)),j.land120];
 done.forEach((v,i)=>{if(v)l.completed[i]=true;});return l;
}
export function reward(state,w,i){
 const l=progress(state,w);if(!Number.isInteger(i)||!missions[i]||!l.completed[i]||l.claimed[i])return false;
 const [,,,k,n]=missions[i];state.inv[k]+=n;l.claimed[i]=true;return true;
}
const safe=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(cmd,t)=>'<button data-action="'+cmd+'">'+safe(t)+'</button>';
const select=(id,options,val)=>'<select id="'+id+'">'+Object.entries(options).map(([k,name])=>'<option value="'+safe(k)+'" '+(String(val)===k?'selected':'')+'>'+safe(name)+'</option>').join('')+'</select>';
const items=keys=>Object.fromEntries(keys.map(k=>[k,ITEMS[k].name]));
const all=items(Object.keys(ITEMS).sort((a,b)=>ITEMS[a].name.localeCompare(ITEMS[b].name,'de')));
export function academy({state,world,player,steps,known,plan,act,book,guest,place,planet,colonize},station){
 if(document.getElementById('academy'))return;
 const el=document.createElement('dialog');el.id='academy';document.body.append(el);
 const tabs=['Lernpfad','Werkstoffe','Diagnose','Kolonie'];if(station)tabs.push(station.def.name);
 let tab=station?4:place==='planet'?3:0,index=0,key='stahl',sample='eisen';
 const l=()=>labState(state),dev=()=>control(l(),station);
 let draft=station?structuredClone(dev().cfg):null;
 const $=id=>el.querySelector('#'+id);
 function close(){clearInterval(refresh);el.close();el.remove();}
 function status(){
   if(!$('readout'))return;
   const d=dev(),extra=station.type==='biotop'?'<p>Wasser '+Math.round(d.moisture||0)+' % · Nährstoffe '+Math.round(d.nutrients||0)+' %</p><p>Gras '+Math.round(d.grass||0)+' · Hasen '+(d.hares||0)+' · Füchse '+(d.foxes||0)+'</p>':
     station.type==='leitstand'&&d.readings?'<p>Hinten '+d.readings[0]+' · Vorne '+d.readings[1]+' · Signal '+(d.signal?'1':'0')+'</p>':'';
   $('readout').innerHTML='<strong>'+safe(d.status||'Startet …')+'</strong> · '+Math.round(d.heat)+' °C · Verschleiss '+Math.round(d.wear)+' % · '+d.cycles+' Zyklen'+extra+
    (station.type==='kranwerk'?'<p>Druck '+Math.round(d.pressure)+' %</p>':'')+'<progress value="'+d.progress+'" max="1"></progress>';
 }
 function render(){
   el.innerHTML='<header><b>✦ LUMA</b><span>Akademie</span>'+btn('close','Schliessen ×')+'</header><nav>'+tabs.map((t,i)=>btn('tab'+i,t)).join('')+'</nav><article></article>';
   el.querySelectorAll('nav button')[tab].className='chosen';
   const a=el.querySelector('article');
   if(tab===0){
     const lab=progress(state,world);
     const rows=missions.map(([name,b,info,k,n],i)=>{
       const done=lab.completed[i];
       return '<details '+(i===index?'open':'')+'><summary>'+(done?'✓ ':'')+(i+1)+' · '+name+'</summary><p>'+info+'</p>'+
         (b?btn('plan'+i,known().includes(b)?'Hologramm platzieren':'Forschung anzeigen'):'')+
         (done&&!lab.claimed[i]?btn('reward'+i,'Abholen · '+n+' '+ITEMS[k].name):'<small>'+(lab.claimed[i]?'Abgeholt':'Belohnung · '+n+' '+ITEMS[k].name)+'</small>')+
         (i<missions.length-1?btn('next'+i,'Weiter →'):'')+'</details>';
     });
     a.innerHTML='<h2>Dein Weg zur eigenen Fabrik</h2><details><summary>Weltlabor · F10</summary><p>Am Handy findest du das Weltlabor im Menü. Baue einen Brunnen und drei Meter weiter eine Pumpe. Im Leitungsnetz wählst du zuerst den Brunnen und dann die Pumpe. Verbinde diese mit einem Turm und danach mit einer Turbine und einer Schleuse. Stelle einen F7-Entwurf in der Nähe der Turbine auf.</p><p>Am Vulkan bei 37 / 84 bleibst du am Rand. Giesse im Kreativmodus Wasser auf Lava. Wenn die Schmelze erstarrt, kannst du in der Nähe Obsidian erhalten.</p></details><details><summary>Bauplanung und Leitstand · F8 / F9</summary><p>Prüfe vor dem Bauen die farbigen Felder unter Projekte → Bau. Bei einem Hindernis kannst du eine freie Richtung übernehmen. Bestätige die Änderung erst nach der Kontrolle. Der Leitstand zeigt zwölf Abschnitte zu je fünf Spielsekunden, einschliesslich des gerade laufenden Abschnitts. Die Zählung beginnt beim Laden. Wähle bei einem Engpass eine Maschine und danach eine Materialquelle. Der Pfeil führt dich in Luftlinie dorthin. Tippe ihn an, um die Navigation zu beenden.</p></details><details><summary>Projekte · F8</summary><p>Baue in der Nähe einer Fahrzeugstation mit F3 ein eigenes Fahrzeug. Lade an der Montagebank den Kompaktantrieb und montiere ihn. Lagere den Antrieb ein. Stelle dich neben das Fahrzeug und montiere den Motor über Projekte. Prüfe dort regelmässig Ladung und Verschleiss. Im Bereich Werk findest du Bandtempo und Drucksteuerung. Im Bereich Bau setzt du Reihen in Kartenrichtung oder legst einen Stollen an.</p></details><details><summary>Eigene Maschinen · F7</summary><p>Lade den Frachtarm, verändere die Zähne der beiden Räder und starte den Prüfstand. Prüfe Last und Arbeitstakte. Speichere unter Baupläne. Erforsche Strom, baue die Montagebank und verbinde sie mit Strom. Stelle eine Kiste mit Holz hinter die Bank und eine leere davor. Öffne die Bank mit E und bestelle eine Maschine. Nach sechs Sekunden beginnt sie zu arbeiten. Weitere Exemplare landen im Maschinenlager.</p></details><p>Wähle jede Übung frei. Mit Esc kehrst du ins Spiel zurück. F6 öffnet die Akademie wieder.</p><details><summary>Grundkurs · '+state.goals.length+' / '+steps.length+'</summary>'+steps.map((v,i)=>'<p>'+(state.goals.includes(i)?'✓ ':'')+safe(v.t)+' · '+safe(v.p)+'</p>').join('')+'</details>'+rows.join('');
   }else if(tab===1){
     const m=material(key);
     a.innerHTML='<h2>Material prüfen</h2>'+select('material',all,key)+btn('book','Rezept öffnen')+
       '<p>Modellgruppe '+m.group+' · Richtwerte für das Spiel. Mischprodukte verwenden eine vereinfachte Ersatzgruppe.</p><div class="metrics">'+
       Object.entries({'Dichte':m.density+' kg/L','Temperaturgrenze':m.limit+' °C','Härte':m.hard+'/10','Elektrisch leitfähig':m.conduct+'/10','Wärmeleitung':m.thermal+'/10','Elastizität':m.flex+'/10','Brennbarkeit':m.burn+'/10','Masse für 10 L':(10*m.density).toFixed(1)+' kg'}).map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div><p>Leichte Ausleger sparen Kraft. Harte Materialien vertragen grössere Lasten. Wärme schwächt den Ausleger.</p>';
   }else if(tab===2){
     const c=region(state,player.pos.x,player.pos.z);
     a.innerHTML='<h2>Umwelt im Umkreis</h2><p>Grundwasser '+Math.round(c.water)+' % · Luftbelastung '+Math.round(c.smog)+' %</p><p>Felder und Brunnen entnehmen Wasser. Kanäle und Regen füllen es auf. Kohleöfen belasten die Luft. Beides beeinflusst die Ernte im 32 × 32 m grossen Gebiet.</p><h2>Maschinen in der Nähe</h2>'+world.buildings.filter(b=>b.def.lab||b.def.input||b.def.kind==='producer').map(b=>[Math.hypot(b.x-player.pos.x,b.z-player.pos.z),b]).sort((a,b)=>a[0]-b[0]).slice(0,18).map(([r,b])=>{
       const missing=Object.entries(b.def.input||{}).filter(([k,n])=>n>(b.buf[k]||0)).map(([k,n])=>(n-(b.buf[k]||0))+' '+ITEMS[k].name);
       const msg=b.def.lab?l().devices[b.id]?.status:machineStatus(world,b);
       return '<details><summary>'+safe(b.def.name)+' · '+Math.round(r)+' m · '+safe(msg||'Bereit')+'</summary><p>Position '+b.x+' / '+b.z+'</p><p>'+(missing.length?'Lege ein · '+missing.join(', '):b.def.elec&&!world.hasElec(b)?'Verbinde eine Stromquelle. Prüfe die Last unter F2.':b.out.length>=5?'Verbinde den Ausgang mit einer Kiste.':'Prüfe die Richtung der Anschlüsse.')+'</p></details>';
     }).join('')+'<p>'+btn('diagnose','Neu prüfen')+'</p>';
   }else if(tab===3){
     a.innerHTML='<h2>Planetenbasis</h2>'+(place!=='planet'?'<p>Reise mit dem Raumschiff vom Mond zu einem der sechs Planeten.</p>':
       '<p>Die Module stehen zwei Meter vor dir. Solar versorgt Habitat und Garten in acht Metern Umkreis. Das Habitat füllt die Atemluft auf. Der Garten erzeugt Nahrung.</p>'+
       btn('haus','Habitat · 4 Stahl, 2 Glas')+btn('solar','Solarturm · 2 Silizium, 1 Kabel')+btn('garten','Garten · 2 Erde, 2 Wasser')+
       btn('klima','Klimaturm · 5 Stahl, 3 Glas, 4 Wasser, 1 Chip')+
       '<p>Atmosphäre '+Math.round((state.journey.air?.[planet]||0)*100)+' % · Ein Klimaturm mit Strom und einem versorgten Garten in 8 m Entfernung verbessert die Luft während des Aufenthalts. Dein Atemvorrat hält bis zu viermal länger.</p><p>Module auf diesem Planeten · '+(state.journey.colonies?.[planet]?.length||0)+'</p>');
   }else{
     const d=dev(),type=station.type;
     let html='<h2>'+station.def.name+'</h2><section id="readout"></section>';
     if(type==='kranwerk'||type==='leitstand')html+='<p>Transportgut '+select('filter',all,draft.filter)+'</p>';
     if(type==='kranwerk'){
       const m=mechanics(draft,draft.filter,d.heat,100);
       html+='<p>Ausleger '+select('beam',items(beams),draft.beam)+select('reach',{1:'1 m',2:'2 m',3:'3 m',4:'4 m'},draft.reach)+'</p><p>Antrieb '+select('drive',drives,draft.drive)+select('gear',{1:'Direkt',2:'2 zu 1',3:'3 zu 1'},draft.gear)+'</p>'+
       '<p>Lastmoment '+m.torque.toFixed(1)+' / '+m.capacity.toFixed(1)+' · '+(m.torque>m.capacity?'Überlast':'Tragfähig')+' · '+m.seconds.toFixed(1)+' s je Hub</p><p>Lager vorne und hinten im gewählten Abstand platzieren. Eine Wasserleitung kühlt heisse Maschinen. Jede Montage verbraucht '+draft.reach+' '+ITEMS[draft.beam].name+', '+draft.gear+' Zahnrad'+(draft.drive===1?', 1 Wasser':'')+'.</p>'+btn('program','Montieren');
     }else if(type==='leitstand'){
       html+='<p>LUMA OS · Regeln laufen von oben nach unten. Der letzte passende Schalter gilt. Ohne Treffer ist der Ausgang an. Stelle das Roboterdepot seitlich auf die Seite des gedrehten Ausgangs (+90°).</p>';
       draft.rules.forEach(([i,op,n,cmd],j)=>{html+='<div class="rule">'+select('s'+j,sensors,i)+select('o'+j,['<','≥'],op)+'<input id="n'+j+'" type="number" value="'+n+'" min="0" max="999">'+select('c'+j,functions,cmd)+btn('remove'+j,'×')+'</div>';});
       html+=btn('add','+ Regel')+btn('program','Programm starten');
     }else if(type==='kernlabor'){
       const [p,n,sym]=samples[sample];
       html+=select('sample',items(Object.keys(samples)),sample)+'<p>Modellprobe · '+sym+'-'+(p+n)+' · Ordnungszahl '+p+'</p><div class="scope">'+Array.from({length:p+n},(_,i)=>'<i class="'+(i%2===0&&i<2*p?'proton':'')+'"></i>').join('')+'</div><p>Orange Protonen bestimmen das Element. Protonen und Neutronen zusammen ergeben die Massenzahl. Kohle steht für Kohlenstoff.</p>Protonen <input id="protons" type="number"> Neutronen <input id="neutrons" type="number">'+btn('study',l().discoveries[sample]?'Erforscht':'1 Probe untersuchen');
     }else if(type==='formdruck'){
       html+='<p>Je Druck brauchst du die Kosten des eigenen Blocks und ein Granulat.</p>'+(state.blocks?.map(x=>btn('print'+x.id,x.name)).join('')||'Entwirf in der Baufabrik zuerst einen eigenen Block.');
     }else html+='<p>Gras ernährt Hasen. Ab vier Hasen kommen Füchse hinzu. Regen und angeschlossene Wasserleitungen befeuchten die Erde. Schliesse vorne eine Kiste für überschüssige Nahrung an.</p>'+btn('seed','1 Erde und 1 Wasser einfüllen');
     a.innerHTML=html+'<hr>'+btn('service','Warten · 1 Schmieröl');
     status();
   }
   if(guest)a.insertAdjacentHTML('beforeend','<p>Die Bedienung und Belohnungen übernimmt der Host.</p>');
 }
 function read(){
   if(!$('filter'))return;
   draft.filter=$('filter').value;
   if($('beam'))Object.assign(draft,{beam:$('beam').value,reach:+$('reach').value,drive:+$('drive').value,gear:+$('gear').value});
   else draft.rules=draft.rules.map((r,j)=>['s','o','n','c'].map(k=>+$(k+j).value));
 }
 el.onchange=e=>{
   if(e.target.id==='material')key=e.target.value;
   else if(e.target.id==='sample')sample=e.target.value;
   else if(!$('beam'))return;
   read();render();
 };
 el.onclick=e=>{
   const cmd=e.target.dataset.action;if(!cmd)return;
   read();
   if(cmd==='close')return close();
   if(cmd==='book'){close();return book(key);}
   if(cmd.startsWith('plan')){close();return plan(missions[+cmd.slice(4)][1]);}
   if(cmd.startsWith('tab'))tab=+cmd.slice(3);
   else if(cmd.startsWith('next'))index=+cmd.slice(4)+1;
   else if(cmd==='add'&&draft.rules.length<6)draft.rules.push([0,0,5,1]);
   else if(cmd.startsWith('remove'))draft.rules.splice(+cmd.slice(6),1);
   else if(cmd!=='diagnose'){
     if(guest)return;
     if(['haus','solar','garten','klima'].includes(cmd)){close();return colonize(cmd);}
     if(cmd.startsWith('reward')){index=+cmd.slice(6);act({a:'lesson',i:index});}
     else{
       const op=cmd.startsWith('print')?'print':cmd;
       act({a:'lab',id:station.id,op,cfg:draft,item:sample,p:+$('protons')?.value,n:+$('neutrons')?.value,block:cmd.slice(5)});
       close();return;
     }
   }
   render();
 };
 const current=progress(state,world);index=Math.max(0,missions.findIndex((_,i)=>!current.completed[i]));
 const refresh=setInterval(()=>{if(!el.open)clearInterval(refresh);else if(station)status();},350);
 el.onclose=close;render();el.showModal();
}
