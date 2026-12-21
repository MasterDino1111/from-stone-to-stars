import {fly} from './fleet.js';
export const library=[
 ['Die letzte Landung','LUMA fand das Flugbuch in einer Kiste unter dem Cockpit. Der letzte Eintrag war nur eine Zahl. 17. Dahinter klebte ein gepresstes Blatt.','Siebzehn Jahre nach dem Sturm stand an der Piste ein Wald. An jedem Stamm fand ich ein kleines Schild mit dem Namen eines Besatzungsmitglieds.','Am Ende der Reihe war ein Loch im Boden. LUMA öffnete ihr letztes Fach. Darin lag eine Eichel und ein Schild mit meinem Namen.'],
 ['Flugschule am See','Stelle an beiden Orten ein Terminal auf. Zwischen den Terminals brauchst du mindestens 40 Meter. Für kurze Bauplätze eignet sich der Helikopter.','Lege neben jedes Terminal drei gleich ausgerichtete Pistenstücke in eine gerade Reihe. Für eine Helikopterlinie reicht je ein Landeplatz. Beide Plätze brauchen dieselbe Betriebsart.','Wähle die Verbindung mit E am Terminal. Steige beim Start auf mehr als fünf Meter, fliege zum Ziel und setze dort auf. Melde dich danach am Zielterminal.'],
 ['Spuren im Schnee','Zwei parallele Linien führten über den Pass. Dazwischen erschienen in regelmässigen Abständen kleine Kreise. Ich fragte LUMA, welches Tier so etwas machte.','Sie zeigte mir eine Aufnahme vom Morgen. Ein Astronaut versuchte zum ersten Mal auf Ski zu bremsen. Die Kreise stammten von den Stöcken.','Ich erkannte meinen eigenen Anzug. Den Rest des Weges gingen wir schweigend. Am nächsten Hang wollte ich es noch einmal versuchen.'],
 ['Werkstatt für Einsteiger','Stell dich neben ein Fahrzeug und drücke F3. Im Raster hängen alle Bauteile am mittleren Rahmen. Ohne Motor und Akku bleibt dein Entwurf in der Werkstatt.','Beginne mit einem symmetrischen Aufbau. Beobachte beim Einbau die Masse und die Lage des Schwerpunkts. Tragflächen und Schwimmer müssen beide Seiten unterstützen.','Im freien Modus bestimmst du Grösse, Drehung und Position jedes Bauteils. Prüfe die Vorschau aus mehreren Richtungen, bevor du die Teile montierst.'],
 ['Unter dem Basalt','In der ersten Schicht fanden wir nichts. In der zweiten steckte ein Stück Metall. Es war warm, obwohl die Luft im Stollen kalt war.','Wir schalteten die Lampen aus. Im Dunkeln erschien eine Schrift. Sie zählte rückwärts. Bei null vibrierte mein Handschuh.','Ein alter Wecker. Jemand hatte ihn auf den ersten Sonnenaufgang nach dem Sturm gestellt. Er war nur ein paar Jahrhunderte zu spät.']
];
const center=b=>({x:b.x+b.def.size/2,z:b.z+b.def.size/2});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const near=(b,p,r)=>b&&!b.broken&&!b.flooded&&dist(center(b),p)<=r;
export const isDesk=b=>['living','airfield'].includes(b?.def.kind);
const type=b=>b?.def.base||b?.type;
const ports=w=>w.buildings.filter(b=>b.type==='terminal162'&&!b.broken&&!b.flooded);
const heli=k=>['rettung162','helikopter'].includes(k);
export function status162(w,b){
 const local=w.buildings.filter(v=>near(v,center(b),24));
 const runway=local.filter(v=>v.type==='piste162');
 const ready=runway.some(v=>[-1,1].every(s=>runway.some(u=>u.rot%2===v.rot%2&&u.x===v.x+(v.rot%2?3*s:0)&&u.z===v.z+(v.rot%2?0:3*s))));
 return {ready,pad:local.some(v=>v.type==='pad162')};
}
function route(w,a,b){
 if(!a||!b||a.type!=='terminal162'||b.type!=='terminal162'||a.broken||b.broken||a.flooded||b.flooded)return;
 const d=Math.round(dist(center(a),center(b))),u=status162(w,a),v=status162(w,b);
 if(d<40||!(u.ready&&v.ready||u.pad&&v.pad))return;
 return {from:a.id,to:b.id,d,plane:u.ready&&v.ready,heli:u.pad&&v.pad,pay:50+Math.round(d*.45)};
}
export const hub=s=>s.journey.port162??={pages:{},fuel:{},open:{},flights:0};
export function airportAction(s,w,p,q){
 const h=hub(s),b=w.byId(q.id),k=type(b),i=q.index;
 if(q.op==='page'&&Number.isInteger(i)&&library[i]&&h.pages[i]&&Number.isInteger(q.page)&&library[i][q.page]&&q.page>0){h.pages[i]=q.page;return}
 if(!b||!p||p.env||!near(b,p,b.def.size*.71+2.2)||Math.abs(p.y-b.y)>3.5)return 'Geh näher heran.';
 if(k==='regal'&&Number.isInteger(i)&&library[i]){
  if(q.op==='take'&&!h.pages[i]){h.pages[i]=1;return 'Buch im Rucksack · Bücher'}
  if(q.op==='return'&&h.pages[i]){delete h.pages[i];return 'Buch zurückgestellt.'}
 }
 if(k==='hangar162'&&q.op==='gate'){h.open[b.id]=!h.open[b.id];return h.open[b.id]?'Tor offen':'Tor geschlossen'}
 if(k==='tank162'&&q.op==='fill'){
  if(!(s.inv.treibstoff>=1))return 'Treibstoff fehlt.';
  s.inv.treibstoff--;h.fuel[b.id]=(h.fuel[b.id]||0)+1;return 'Eine Tankfüllung eingelagert.';
 }
 if(k==='terminal162'){
  if(q.op==='start'&&!h.trip){h.trip=route(w,b,w.byId(q.to));return h.trip?'Linienflug angenommen.':'Piste oder Landeplatz fehlt.'}
  if(q.op==='cancel'){delete h.trip;return 'Auftrag beendet.'}
  if(q.op==='arrive'&&h.trip?.landed&&h.trip.to===b.id){
   const r=route(w,w.byId(h.trip.from),b);if(!r)return 'Flugplätze überprüfen.';
   s.money+=r.pay;h.flights++;delete h.trip;return 'Flug abgeschlossen · +'+r.pay+' Taler';
  }
 }
}
export function track162(s,w,p){
 const r=hub(s).trip;
 if(!r||p.alt==null||r.landed||!fly(p.vehicle)||!(heli(p.vehicle)?r.heli:r.plane))return;
 const a=w.byId(r.from),b=w.byId(r.to);
 if(!a||!b)return;
 if(!r.air&&near(a,p,30)&&p.alt<=.25)r.departure=p.garage?.id??p.garage;
 if(!r.air&&(near(a,p,30)||r.departure!=null&&r.departure===(p.garage?.id??p.garage)&&near(a,p,65))&&p.alt>5){r.air=true;r.pilot=p.garage?.id??p.garage}
 if(r.air&&r.pilot===(p.garage?.id??p.garage)&&near(b,p,25)&&p.alt<=.25){r.landed=true;r.arrival={x:p.x,z:p.z}}
}
export function pump162(s,w,b){
 return w.buildings.find(v=>v.type==='tank162'&&hub(s).fuel[v.id]>0&&near(v,center(b),24));
}
let alarm,hud;
export function fieldTick(s,w,p,sky,dt,toast){
 const h=hub(s);
 if(alarm!==undefined&&Math.floor(sky.hour)===alarm){toast('⏰ Wecker · '+alarm+' Uhr');alarm=undefined}
 if(w.version162!==w.layoutVersion||!w.fields162){
  w.version162=w.layoutVersion;
  w.fields162=w.buildings.filter(b=>['wind162','gep162','wasch170','hangar162','turm162','regal','uhr162'].includes(type(b)));
 }
 for(const b of w.fields162){
  if(type(b)==='gep162'){
   for(const sign of [-1,1]){
    const item=b.obj.getObjectByName('case'+sign);
    if(item){item.position.x=.67*sign*Math.cos(sky.time);item.position.z=.54*sign*Math.sin(sky.time)}
   }
  }else if(type(b)==='wasch170'){
   const rotor=b.obj.getObjectByName('rot170');
   if(rotor&&s.journey.life170?.wash>s.journey.life170?.clock)rotor.rotation.z+=dt*9;
  }else if(type(b)==='regal'){
   const taken=library.reduce((mask,_,i)=>h.pages[i]?mask|(1<<i):mask,0);
   if(taken===b.taken162)continue;
   b.taken162=taken;
   for(let i=0;i<library.length;i++){const book=b.obj.getObjectByName('book162_'+i);if(book)book.visible=!h.pages[i]}
  }else if(type(b)==='uhr162'){
   const arm=b.obj.getObjectByName('hand162');
   if(arm){const a=sky.hour*Math.PI/6;arm.rotation.z=-a;arm.position.set(.083*Math.sin(a),1.53+.083*Math.cos(a),.26)}
  }else if(b.type==='hangar162'){
   const open=!!h.open[b.id];
   if(b.open162===open)continue;
   b.open162=open;
   for(const n of ['gateL','gateR']){const gate=b.obj.getObjectByName(n);if(gate){gate.scale.y=open?.06:1;gate.position.y=open?2.84:1.46}}
  }else if(b.type==='turm162'){const a=b.obj.getObjectByName('radar162');if(a)a.rotation.y+=dt*1.4}
  else if(b.type==='wind162')b.obj.rotation.y=0;
 }
 const r=h.trip,b=r&&w.byId(r.to);
 if(!b){if(hud)hud.hidden=true;return}
 if(!hud){hud=document.createElement('output');hud.id='flight162';document.body.append(hud)}
 hud.hidden=false;
 const t=center(b),angle=Math.atan2(t.x-p.pos.x,p.pos.z-t.z);
 hud.textContent='✈ '+(r.landed?'Am Zielterminal mit E abschliessen':!r.air?'Am Start auf über 5 m steigen':Math.round(dist(t,p.pos))+' m · '+['N','NO','O','SO','S','SW','W','NW'][(Math.round(angle*4/Math.PI)+8)%8]+' · am Ziel landen');
}
export function panel162(b,{s,w,p,sky,act,garage,map,sit}){
 const d=document.createElement('dialog');d.id='desk162';document.body.append(d);d.onclose=()=>d.remove();
 const k=type(b),h=()=>hub(s),send=(op,data={})=>act({a:'port162',op,id:b?.id,...data});
 function el(tag,text,cb){const o=document.createElement(tag);o.textContent=text;if(cb)o.onclick=cb;d.append(o);return o}
 const btn=(text,f)=>el('button',text,f),line=text=>el('p',text);
 function header(title){d.replaceChildren();btn('✕',()=>d.close()).className='exit';el('small','LUMA   /   '+(b?.def.name||'Rucksack'));el('h2',title)}
 function read(i,n){
  const book=library[i];header(book[0]);el('article',book[n]);line('Seite '+n+' von '+(book.length-1));
  for(const j of [n-1,n+1])if(j>0&&j<book.length)btn(j<n?'← Zurück':'Weiter →',()=>{send('page',{index:i,page:j});read(i,j)});
  btn('Zur Übersicht',draw);
 }
 function draw(){
  header(b?.def.name||'Meine Bücher');
  if(!b||['regal','lesepult162','sessel162'].includes(k)){
   if(k==='sessel162')btn('Hinsetzen',()=>{d.close();sit()});
   line('Gemeinsame Ausleihe · Der Rucksack merkt sich die letzte gelesene Seite.');
   if(k!=='regal'&&!Object.keys(h().pages).length)line('Leihe mit E an einem Bücherregal einen Band aus.');
   library.forEach(([title],i)=>{
    const n=h().pages[i];if(!n&&k!=='regal')return;
    el('h3',title);
    if(n)btn('Lesen · S. '+n,()=>read(i,n));
    if(k==='regal')btn(n?'Zurückstellen':'Mitnehmen',()=>{send(n?'return':'take',{index:i});wait()});
   });
  }else if(k==='uhr162'){
   line('Jetzt '+Math.floor(sky.hour)+' Uhr · '+(alarm===undefined?'Kein Wecker':alarm+' Uhr eingestellt'));
   for(const n of [6,8,12,18,22])btn(n+' Uhr',()=>{alarm=n;draw()});btn('Aus',()=>{alarm=undefined;draw()});
  }else if(k==='karten162'){line('Ost '+Math.round(p.pos.x)+' m · Süd '+Math.round(p.pos.z)+' m · Höhe '+Math.round(p.pos.y)+' m');btn('Karte öffnen',()=>{d.close();map()})}
  else if(k==='hangar162'){
   btn(h().open[b.id]?'Tor schliessen':'Tor öffnen',()=>{send('gate');wait()});
   line('Werkstatt · Fahrzeugstellplatz im Umkreis von 16 m bauen.');
   for(const v of w.buildings.filter(o=>o.def.vehicle&&near(o,center(b),16)&&o.type!=='velo'&&o.type!=='moto'))btn(v.def.name+' #'+v.id,()=>{d.close();garage(v)});
  }else if(k==='tank162'){
   line((h().fuel[b.id]||0)+' Tankfüllungen · Starts im Umkreis von 24 m werden versorgt.');
   btn('1 Treibstoff einlagern',()=>{send('fill');wait()});
  }else{
   line('Wind nach Osten · '+Math.round(sky.wind||0)+' km/h · '+(sky.rain>.2?'Niederschlag':'Trocken'));
   line('Je Terminal drei gerade verbundene Pistenstücke oder einen Helikopterlandeplatz im Umkreis von 24 m bauen. Mindestdistanz 40 m.');
   if(k==='terminal162'&&h().trip){
    if(h().trip.to===b.id&&h().trip.landed)btn('Flug abrechnen',()=>{send('arrive');wait()});
    btn('Auftrag abbrechen',()=>{send('cancel');wait()});
   }
   for(const v of ports(w)){
    const f=status162(w,v),r=route(w,b,v);
    line('Terminal #'+v.id+' · '+Math.round(dist(center(v),p.pos))+' m · '+(f.ready?'Piste bereit':'Keine Piste')+(f.pad?' · H':''));
    if(r&&!h().trip)btn((r.plane?'Flugzeug ':'')+(r.heli?'Helikopter ':'')+'· '+r.pay+' Taler',()=>{send('start',{to:v.id});wait()});
   }
   line('Abgeschlossene Linienflüge · '+h().flights);
  }
 }
 function wait(){draw();setTimeout(()=>{if(d.open&&d.querySelector("article")==null)draw()},650)}
 draw();d.showModal();
}
