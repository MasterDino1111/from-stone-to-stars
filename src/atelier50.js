import {quote90,wall90} from './neighborhood90.js';
import {prepare80} from './orbit80.js';
import {height,isWater} from './terrain.js';
import {broadcast202} from './living202.js';
import {lab,floor50,facilities,forms,skins50,waterTypes,distance,cost50,normalize50,parse50,install50,place50,pipe50,orbit50,launch50,mission50,worlds,log} from './world50.js';
import {draft,examples,workshopState} from './invent.js';
import {surname,manageTown,city} from './town40.js';
import {spend} from './research36.js';
import './atelier50.css';
import {panel70,mobility70} from './city70.js';
import {panels} from './panel60.js';
import {utilityNames} from './civil60.js';
let page=0;
export function atelier(s,w,p,fluid,commit,studio,garage,watch,cellar,visit,space=false){
 if(space===true)page=5;
 else if(Number.isInteger(space)&&space>=0&&space<=8)page=space;
 const v=lab(s),d=s.journey.district,el=document.createElement('dialog');
 el.id='atelier50';el.innerHTML='<header><strong>Weltlabor</strong><small>F10</small><button aria-label="Schliessen">×</button></header><nav></nav><section></section><footer>Du baust 3 m vor dir. Mit E bedienst du Bauteile.</footer>';
 document.body.append(el);
 el.querySelector('button').onclick=()=>el.close();el.onclose=()=>el.remove();
 const body=el.querySelector('section'),msg=el.querySelector('footer'),nav=el.querySelector('nav');
 const put=(par,tag,t)=>{const e=document.createElement(tag);e.textContent=t;par.append(e);return e;};
 let box,code='',part={shape:0,mat:0,length:2500,high:2400,dx:0,dz:0,up:0,angle:0},sat=0,planet=0;
 function card(name,t=''){box=put(body,'article','');put(box,'h3',name);if(t)put(box,'p',t);}
 function btn(t,fn){
   const b=put(box,'button',t);b.onclick=()=>{
     try{const r=fn();if(!el.open)return;msg.textContent=r||'Gespeichert';commit();render();}
     catch(e){msg.textContent=e.message;}
   };return b;
 }
 function field(t,data,initial=0){
   const l=put(box,'label',t),a=Array.isArray(data),e=put(l,a?'select':'input','');
   if(a)data.forEach((n,i)=>{put(e,'option',n).value=i;});else{e.type='number';e.step=data;}
   e.value=initial;return e;
 }
 const plans=[...workshopState(s).plans,...Object.keys(examples).map(n=>draft(n))];
 const label=o=>'#'+o.id+' '+(o.plan?.name||utilityNames[o.unit]||facilities[o.kind]?.[0]||forms[o.shape]);
 function facilitiesPanel(water){
   for(const [k,[name,bill]] of Object.entries(facilities)){
     if(waterTypes.includes(k)!==water)continue;
     card(name,cost50(bill));btn('Bauen',()=>place50(s,w,p,k));
   }
 }
 function render(){
   const scroll=body.scrollTop,offset=nav.scrollLeft;body.replaceChildren();nav.replaceChildren();
   ['Wasser & Lava','Bauen','Maschinen','Stadt','Fahrzeuge','Orbit','Haustechnik','Patente & Handel','Lieferketten'].forEach((n,i)=>{
     const b=put(nav,'button',n);b.classList.toggle('on',i===page);
     b.onclick=()=>{page=i;body.scrollTop=0;render();};
   });
   const pipes=v.items.filter(o=>waterTypes.includes(o.kind));
   if(page===0){
     card('Gestein & Schmelze','Ab 55 m Tiefe kann Lava austreten. Wasser kühlt sie zu Gestein ab. In der Nähe erhältst du Obsidian.');
     if(s.creative)for(const [k,n] of [['lava','Lava giessen'],['water','Wasser giessen']])btn(n,()=>fluid?.pour(k)||'Welt lädt …');
     card('Leitungsnetz','Brunnen → Pumpe → Wasserturm → Verbraucher. Maximal 36 m je Leitung. Pumpen benötigen Kohle. Eine offene Schleuse ohne Auslassrohr gibt Wasser ins Gelände ab.');
     if(pipes.length>1){
       const a=field('Von',pipes.map(label)),b=field('Nach',pipes.map(label),1);
       btn('Verbinden',()=>pipe50(s,pipes[a.value].id,pipes[b.value].id));
     }
     facilitiesPanel(true);
   }
   if(page===1){
     card('Massarbeit','Masse und Versatz in mm. Das Bauteil steht 3 m vor dir. Höhere Etagen brauchen eine Stütze.');
     for(const [key,title,values] of [['shape','Form',forms],['mat','Material',skins50],['length','Breite'],['high','Höhe'],['angle','Drehung °'],['dx','X'],['dz','Z'],['up','Sockelhöhe']]){
       const input=field(title,values||1,part[key]);input.oninput=()=>part[key]=input.valueAsNumber??+input.value;
       if(values)input.oninput=()=>{
         part[key]=+input.value;
         if(key==='shape'){
           [part.length,part.high]=({3:[3000,2600],4:[1050,2200],5:[1400,1400],7:[1600,750],8:[520,430],9:[660,3000],10:[2100,360],11:[2200,200],12:[1300,3200],13:[3000,200],14:[3200,2400],15:[3000,200],16:[4000,200],17:[3000,200],18:[3000,200],19:[3000,200],20:[4800,2600]})[part.shape]||[2500,2400];
           render();
         }
       };
     }
     const endX=field('Wandende X (mm)',1,part.dx+part.length),endZ=field('Wandende Z (mm)',1,part.dz);
     btn('Wand von X/Z bis Wandende',()=>{
       const end={dx:endX.valueAsNumber,dz:endZ.valueAsNumber};
       const result=install50(s,w,p,[wall90(part,end.dx,end.dz)]);
       if(result.endsWith('montiert'))Object.assign(part,end);
       return result;
     });
     btn('Montieren',()=>install50(s,w,p,[part]));
     btn('Keller · 20 Stein + 8 Balken',cellar);
     btn('Raum mit Satteldach',()=>{
       const L=Math.max(3000,part.length),H=Math.max(2200,part.high);
       const half=Math.round(L/2),side=Math.round((L-1200)/2),q=Math.round((L-side)/2);
       const panel=(shape,dx,dz,angle,length=L,high=H,up=0)=>({...part,shape,dx,dz,angle,length,high,up});
       return install50(s,w,p,[panel(0,0,-half,0),panel(0,-half,0,90),panel(0,half,0,90),panel(0,-q,half,0,side),panel(0,q,half,0,side),panel(4,0,half,0,1200),panel(2,0,0,0,L,Math.round(L*.32),H)]);
     });
     btn('Zum Bauplan',()=>{const arr=code?parse50(code):[];arr.push(normalize50(part));if(arr.length>48)throw Error('Plan voll');code='BAU5-'+JSON.stringify(arr);return arr.length+' Teile vorgemerkt';});
     card('Bauplan teilen','Code kopieren oder einfügen. Alle Teile beziehen sich auf denselben Ursprung.');
     const area=put(box,'textarea','');area.placeholder='BAU5-…';area.value=code;area.oninput=()=>code=area.value.trim();
     btn('Alles bauen',()=>install50(s,w,p,parse50(code)));
     btn('Merken',()=>{v.templates.unshift(parse50(code));v.templates.length=Math.min(10,v.templates.length);return 'Bauplan gespeichert';});
     btn('Leeren',()=>{code='';return 'Neuer Plan';});
     v.templates.forEach((a,i)=>btn('Plan '+(i+1)+' · '+a.length,()=>{code='BAU5-'+JSON.stringify(a);return 'Plan geladen';}));
     const id=Math.floor(p.pos.x/12)+','+Math.floor(p.pos.z/12),i=v.plots.indexOf(id);
     const price=quote90(id,d,w);
     card('Parzelle '+id,'12 × 12 m · '+price.services+' Einrichtungen · '+price.roads+' Strassenfelder · Abgase senken den Wert. Bauen bleibt frei.');
     btn(i<0?'Kaufen · '+price.value:'Verkaufen · '+price.sale,()=>{
       if(i>=0){v.plots.splice(i,1);s.money+=price.sale;return 'Verkauft';}
       if(s.money<price.value)return 'Zu wenig Taler';s.money-=price.value;v.plots.push(id);return 'Gekauft';
     });
   }
   if(page===2){
     card('Türsensor','Bis 4 m neben Tür oder Garagentor platzieren. Der Sensor öffnet bei Bewegung in 5 m Nähe. Kohle oder Turbinenstrom bereithalten.');
     card('Livebild','Funkkamera und Funkmonitor mit gleichem Kanal aufstellen. Am laufenden Monitor „Livebild“ wählen.');
     card('Solartechnik','Solarzellen ersetzen die Kohlezufuhr. Akkus speichern Überschüsse. Ein Propeller kühlt Maschinen im Umkreis von 6 m. Mit Pumpe fördert er Wasser zwischen zwei Anschlüssen.');
     card('Freie Montage','Platziere eine F7-Konstruktion. Eine Turbine im Umkreis von 8 m liefert Energie. Sonst wird Kohle verwendet. Frachtarm zwischen zwei Kisten platzieren. Transport in Blickrichtung, je ein Feld Abstand.');
     const a=field('Entwurf',plans.map(o=>o.name));btn('Aufstellen',()=>place50(s,w,p,'rig',plans[a.value]));
     btn('F7 · Entwerfen',()=>{el.close();studio();});
   }
   if(page===3){
     card('Stadtblatt · '+(v.cases||0)+' offene Fälle',v.messages.slice(0,6).join(' • ')||'Restaurants und Läden brauchen Vorräte. Familien kaufen zum Monatswechsel im Umkreis von 80 m ein.');
     const pop=d.sites.flatMap(b=>b.families||[]);
     if(pop.length){
       card('Nachbarschaft');const a=field('Familie',pop.map(f=>surname(f.i)));
       btn('Gespräch',()=>{const f=pop[a.value],m=v.faces[f.i]??={n:0};
         if(m.month!==d.months){f.relation=Math.min(100,f.relation+2);m.month=d.months;}
         const t=surname(f.i)+(m.n++?' · Schön, dich wiederzusehen! ':' · Hallo! ')+(f.food<2?'Bei uns ist der Kühlschrank leer.':f.joy<60?'Wir wünschen uns einen Freizeitpark.':f.last50?'Wir waren zuletzt hier – '+f.last50:'Wir fühlen uns wohl.');
         log(v,t);return t;
       });
     }
     const waiting=city(d).wait90||[];
     card('Wohnungssuche · '+waiting.length,'Bei einer Neuvermietung haben wohnungssuchende Familien Vorrang. Sie behalten ihr Erspartes und bekommen monatlich 80 Taler Unterstützung.');
     for(const f of waiting)put(box,'p',surname(f.i)+' · '+Math.floor(f.cash)+' Taler');
     facilitiesPanel(false);
   }
   if(page===4){
     card('Rover abstimmen','Diese Einstellungen gelten für deine Rover. Kurze Gänge verbessern den Antritt, lange die Höchstgeschwindigkeit.');
     const t=v.tuning??={tyre:0,gear:0,spring:0};
     const a=field('Reifen',['Strasse','Gelände','Winter'],t.tyre),b=field('Getriebe',['Normal','Kurz','Lang'],t.gear),c=field('Federung',['Normal','Weich','Sport'],t.spring);
     btn('Übernehmen',()=>{Object.assign(t,{tyre:+a.value,gear:+b.value,spring:+c.value});return 'Abstimmung gespeichert';});
     btn('Garage öffnen',()=>{el.close();garage();});
     for(const o of w.buildings)if(o.type==='rover'){
       const f=city(d).fleet[o.id]??={wear:0,charge:100};
       card('Rover #'+o.id,Math.round(f.charge)+' % Akku · '+Math.round(f.wear)+' % Verschleiss · '+Math.round(f.temp||20)+' °C · '+Math.round(f.dirt||0)+' % Schmutz'+(f.flat?' · Platten':''));
       btn('Reifen wechseln',()=>{if(!spend(s,{reifen:1}))return 'Ein Reifen fehlt';f.flat=false;f.tyre=0;return 'Reifen neu';});
       btn('Waschen',()=>{if(!spend(s,{wasserkanne:1}))return 'Wasser fehlt';f.dirt=0;return 'Sauber';});
       btn('Laden',()=>{if(!spend(s,{akkupack:1}))return 'Akku fehlt';f.charge=100;return 'Akku voll';});
       btn('Kraftstoffgenerator',()=>{if(!spend(s,{treibstoff:1}))return 'Treibstoff fehlt';f.charge=Math.min(100,f.charge+40);return 'Strom erzeugt';});
       btn('Reparieren',()=>{if(!f.wear)return 'Bereits intakt';if(!spend(s,{stahl:1,schraube:2}))return '1 Stahl und 2 Schrauben fehlen';f.wear=0;return 'Repariert';});
       if(v.items.some(o=>o.kind==='dealer'&&o.active))btn('Nachbau verkaufen',()=>manageTown(s,w,{cmd:'product',k:'auto',name:'Rover '+o.id,id:o.id,i:100}));
     }
   }

   if(page===5){
     card('✦ Raumstation · 3D','Betritt deine Station, baue Module an und fliege mit dem Jetpack. Tastenkürzel Shift + J. '+(v.orbit.length||s.station?.includes('kern')?'':s.creative?'Eine Station mit sieben Anbauten steht bereit.':'Startkosten · 6 Stahl, 2 Chips, 4 Kabel, 2 Motoren.'));
     btn(v.orbit.length?'Zur Station '+(sat+1):s.station?.includes('kern')?'Alte Station betreten':'Station starten',()=>{
       const station=prepare80(s,sat);
       if(typeof station==='string')return station;
       el.close();commit();visit(station);
     }).className='on';
     if(v.orbit.length>1)field('Station wählen',v.orbit.map((o,i)=>(i+1)+' · '+(o.plan?.name||'Standard')),sat).onchange=e=>{sat=+e.target.value;render();};
     card('Satellit starten','Perigäum 180–36’000 km · Exzentrizität 0–0.7 · Neigung 0–180°');
     const a=field('Höhe',1,400),b=field('Exzentrizität',.01,.05),c=field('Neigung',1,32),m=field('Nutzlast',['Standard',...plans.map(o=>o.name)]);
     btn('Start',()=>{const n=v.orbit.length,r=launch50(s,+a.value,+b.value,+c.value,plans[m.value-1]);if(v.orbit.length>n)sat=n;return r;});
     const names={solar:'Solarmodul',dock:'Andockmodul',lab:'Labor',habitat:'Habitat',signal:'Erstkontakt',cargo:'Handelsflug',climate:'Terraforming'};
     const o=v.orbit[sat];
     if(o){
       const q=orbit50(o.alt,o.e,o.inc,(v.clock-o.start)*60);
       card('Bodenstation',Math.round(q.alt)+' km · '+q.speed.toFixed(2)+' km/s · Umlauf '+q.minutes.toFixed(1)+' min · Zeit ×60');
       const plot=put(box,'canvas','');plot.width=560;plot.height=238;plot.style.cssText='width:100%;background:#0a1c29;border-radius:10px';
       const ctx=plot.getContext('2d'),a=(6371+o.alt)/(1-o.e),scale=104/a;
       const pt=k=>[280+scale*(k.x+a*o.e),119+scale*(k.z*.75+k.y*.48)];
       ctx.strokeStyle='#62bfcc';ctx.lineWidth=2;ctx.beginPath();
       for(let i=0;i<=120;i++)ctx.lineTo(...pt(orbit50(o.alt,o.e,o.inc,q.minutes*i/2)));
       ctx.stroke();
       const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
       dot(280+scale*a*o.e,119,6371*scale,'#20638c');
       dot(...pt(q),8,'#ffbf57');
       ctx.fillStyle='#aeeedb';ctx.font='20px system-ui';ctx.fillText('Erde',16,30);

       field('Ziel',worlds.map((n,i)=>n+' · '+(v.climate?.[i]||0)+' %'),planet).onchange=e=>planet=+e.target.value;
       for(const [k,n] of Object.entries(names))btn(n,()=>mission50(s,k,sat,planet)).disabled=o.modules.includes(k);
       if(o.trip)put(box,'p','Fracht unterwegs · '+Math.ceil(o.trip.left)+' s');
     }
   }
   for(const o of v.items){
     if(o.kind==='device')continue;
     if(page!==(o.kind==='part'?1:o.kind==='rig'?2:waterTypes.includes(o.kind)?0:3))continue;
     card(label(o)+' · '+distance(p.pos,o).toFixed(1)+' m',page===0?(o.storage||0).toFixed(2)+' m³ · '+(o.pressure||0).toFixed(2)+' bar · '+(o.flow||0).toFixed(2)+' m³/s'+(o.to?' → #'+o.to:''):page===2?Math.round(o.temp||20)+' °C · '+Math.round(o.wear)+' % Verschleiss':page===3?(o.visits||0)+' Besuche · '+o.storage+' Vorräte':'');
     if(page===1&&o.shape===20)btn(o.open?'Starten':'Anhalten',()=>{o.open=!o.open;return o.open?'Rolltreppe steht':'Rolltreppe läuft'});
     if(page===1&&o.auto202)put(box,'p','Sensorgesteuert');
     if(page===1&&[7,8,10].includes(o.shape)){
       btn('Vor mir abstellen',()=>{
         const x=p.pos.x+2*Math.cos(p.face),z=p.pos.z-2*Math.sin(p.face);
         if(w.at(Math.floor(x),Math.floor(z))||isWater(x,z)||w.cityTiles?.has(Math.floor(x)+','+Math.floor(z)))return 'Standort blockiert';
         o.x=x;o.z=z;o.y=Math.max(height(x,z),floor50(v,x,z,p.pos.y));o.a=p.face;return 'Möbel verschoben';
       });
     }
     if(page!==1)btn(o.active?'Stoppen':'Einschalten',()=>{o.active=!o.active;return label(o);});
     if(page===2){
       put(box,'p',(o.running?'In Betrieb':'Ruht')+' · '+(o.moved||0)+' Waren bewegt');
       if(o.plan.parts.some(t=>t.kind==='display'))btn('Livebild',()=>{
         const sender=broadcast202(v,o);
         if(!sender)return 'Monitor und Kamera auf demselben Kanal müssen laufen.';
         el.close();watch(sender);
       });
       if(o.plan.parts.some(t=>t.kind==='linse'||t.kind==='sensor'))btn('Kamerabild',()=>{el.close();watch(o);});
       if(o.plan.parts.some(t=>t.kind==='akku'))put(box,'p','Akku · '+Math.floor(o.charge||0)+' / '+60*o.plan.parts.filter(t=>t.kind==='akku').length+' kJ');
       if(o.plan.parts.some(t=>t.kind==='propeller')&&o.plan.parts.some(t=>t.kind==='pumpe')){
         const near=pipes.filter(t=>distance(t,o)<=12);
         put(box,'p','Förderung · '+(o.flow||0).toFixed(2)+' m³/s · Anschlüsse bis 12 m');
         if(near.length>1){
           const sel=(t,id,i)=>field(t,near.map(label),near.some(t=>t.id===id)?near.findIndex(t=>t.id===id):i);
           const a=sel('Quelle',o.inlet,0),b=sel('Ziel',o.outlet,1);
           btn('Verbinden',()=>{if(a.value===b.value)return 'Verschiedene Anschlüsse wählen';o.inlet=near[a.value].id;o.outlet=near[b.value].id;return 'Pumpe verbunden';});
         }
       }
       btn('Impuls',()=>{o.key=true;return 'TASTE = 1';});
       btn('Warten',()=>{if(!o.wear)return 'Wie neu';if(!spend(s,{schraube:1}))return 'Schraube fehlt';o.wear=0;return 'Gewartet';});
     }
     if(['cafe','shop'].includes(o.kind))for(const k of ['nahrung','braten'])btn('+ 5 '+(k==='braten'?'Braten':'Nahrung'),()=>{if(!spend(s,{[k]:5}))return 'Vorrat fehlt';o.storage+=5;return 'Aufgefüllt';});
     if(o.paid100&&o.kind==='rig'&&distance(p.pos,o)<12){
       btn('Zerlegen',()=>{
         if(o.running||o.active)return 'Zuerst stoppen';
         const ratio=1-Math.min(100,o.wear||0)/200,refund={};
         for(const [k,n] of Object.entries(o.paid100)){
           const count=Math.floor(n*ratio+.5);if(!count)continue;
           refund[k]=count;s.inv[k]=(s.inv[k]||0)+count;
         }
         delete o.paid100;v.items.splice(v.items.indexOf(o),1);
         return 'Zurückgewonnen · '+cost50(refund);
       });
     }else if(distance(p.pos,o)<12)btn('Abbauen',()=>{v.items.splice(v.items.indexOf(o),1);for(const t of v.items)if(t.to===o.id)delete t.to;return 'Entfernt · kein Material zurück';});
   }
   if(page===8)panel70({s,p,w,v,card,btn,field});
   if(page===4)mobility70({s,p,w,v,card,btn,field,el});
   panels({s,p,w,v,page,plans,card,btn,field,label});
   body.scrollTop=scroll;nav.scrollLeft=offset;
   const chosen=nav.querySelector('.on');
   if(chosen.offsetLeft+chosen.offsetWidth>nav.scrollLeft+nav.clientWidth||chosen.offsetLeft<nav.scrollLeft)nav.scrollLeft=chosen.offsetLeft-14;
 }
 el.showModal();render();
}
