import {circuit120,elements120} from './research120.js';
import {send120,engines120} from './flight120.js';
import {worlds} from './world50.js';
import {spend} from './research36.js';
import {industry120,profile120} from './worksUI120.js';
import {roof120} from './works120.js';
import {lab,cost50,install50} from './world50.js';
import {city,manageTown,surname} from './town40.js';
import {workshopState,examples,draft} from './invent.js';
import {wall90} from './neighborhood90.js';
import {simulate100,execute100,rocket100,lift100,festival100} from './lab100.js';
import {region} from './regions.js';
import './laptop100.css';
const apps=['Zentrale','Bauplan','Prüfstand','Computer','Stadtblatt','Börse','Raumfahrt','Industrie'];
export function laptop100(s,w,p,save,open,watch){
 const d=s.journey.district,c=city(d),v=lab(s);
 const el=document.createElement('dialog');el.id='laptop100';
 el.innerHTML='<header><strong>◈ &nbsp; LUMA OS</strong><span></span><button aria-label="Schliessen">✕</button></header><nav></nav><main></main><footer>Bereit</footer>';
 document.body.append(el);
 const $=q=>el.querySelector(q),nav=$('nav'),main=$('main'),msg=$('footer');
 let tab=0,box;
 const make=(parent,k,t)=>{const e=document.createElement(k);e.textContent=t;parent.append(e);return e;};
 function card(t,body){box=make(main,'article','');make(box,'h3',t);if(body)make(box,'p',body);}
 function button(t,fn,parent=box){
   const b=make(parent,'button',t);
   b.onclick=()=>{try{const r=fn();if(typeof r==='string')msg.textContent=r;}catch(e){msg.textContent=e.message;}};
   return b;
 }
 function act(t,fn){button(t,()=>{const r=fn();save();draw();return r;});}
 function select(opts){const sel=make(box,'select','');opts.forEach((name,i)=>make(sel,'option',name).value=i);return sel;}
 function go(page){el.close();open(page);}
 function draw(){
   const old=main.scrollTop;main.replaceChildren();
   $('header span').textContent='Monat '+d.months+'  ·  '+Math.floor(s.money).toLocaleString('de-CH')+' Taler';
   [...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
   const rigs=v.items.filter(t=>t.kind==='rig');
   const people=d.sites.flatMap(t=>t.families||[]);
   if(tab===0){
     const z=region(s,p.pos.x,p.pos.z);
     card('Mein Standort','Wasser '+Math.round(z.water)+' % · Boden '+Math.round(z.fertility??85)+' % · Smog '+Math.round(z.smog)+' % · Abfluss '+(z.runoff120||0).toFixed(1)+' · Erosion '+(z.erosion120||0).toFixed(1));
     button('Wasser & Lava',()=>go(0));button('Haustechnik',()=>go(6));
     card('Betrieb',rigs.filter(o=>o.running).length+' / '+rigs.length+' Maschinen laufen');
     button('Industrie',()=>{tab=7;draw();});button('Maschinen',()=>go(2));button('Transport',()=>go(8));button('Fahrzeuge',()=>go(4));
     card('Gemeinde',people.length+' Haushalte · '+(c.wait90?.length||0)+' auf Wohnungssuche');
     button('Immobilien',()=>go(1));button('Stadt',()=>go(3));button('Handel',()=>go(7));
     card('Raumfahrt',v.orbit.length+' Satelliten · '+v.orbit.reduce((n,o)=>n+(o.base80?.crew||0),0)+' Personen im All');
     button('Stationen',()=>go(5));
     for(const r of rigs){
       card('#'+r.id+' · '+r.plan.name,Math.round(r.temp||20)+' °C · '+Math.round(r.wear)+' % Verschleiss');
       act(r.active?'Anhalten':'Starten',()=>{r.active=!r.active;return r.active?'Gestartet':'Gestoppt';});
       if(r.plan.parts.some(q=>['sensor','linse'].includes(q.kind)))button('Kamera',()=>{el.close();watch(r);});
     }
   }else if(tab===1){
     card('Grundriss','Linien mit Maus oder Finger ziehen. Ein Kästchen entspricht einem Meter. Der Mittelpunkt liegt drei Meter vor dir.');
     const cv=make(box,'canvas','');cv.width=540;cv.height=360;
     const ctx=cv.getContext('2d'),walls=[];let start=null;
     const mat=select(['Fichte','Granit','Messing','Glas']);
     const label=make(box,'p','');
     function paint(last){
       ctx.fillStyle='#0c263a';ctx.fillRect(0,0,540,360);
       function line(x,z,u,t,color,size){
         ctx.beginPath();ctx.moveTo(270+x*30,180+z*30);ctx.lineTo(270+u*30,180+t*30);
         ctx.strokeStyle=color;ctx.lineWidth=size;ctx.stroke();
       }
       for(let i=-9;i<=9;i++){line(i,-6,i,6,'#345470',1);line(-9,i,9,i,'#345470',1);}
       for(const [a,b] of walls)line(...a,...b,'#81efce',6);
       if(last&&start)line(...start,...last,'#ffd781',5);
       ctx.fillStyle='#ffd781';ctx.fillRect(266,176,8,8);
       label.textContent=walls.length+' Wände · Höhe 2,4 m'+(last&&start?' · '+Math.hypot(last[0]-start[0],last[1]-start[1]).toFixed(2)+' m':'');
     }
     const point=e=>{const r=cv.getBoundingClientRect();const k=[1,10,1000][grid.value];return [Math.round(k*((e.clientX-r.left)*18/r.width-9))/k,Math.round(k*((e.clientY-r.top)*12/r.height-6))/k];};
     cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);start=point(e);};
     cv.onpointermove=e=>{if(start)paint(point(e));};
     cv.onpointercancel=()=>{start=null;paint();};
     cv.onpointerup=e=>{
       if(!start)return;
       const b=point(e),l=Math.hypot(start[0]-b[0],start[1]-b[1]);
       if(l>=.25&&l<=10&&walls.length<48)walls.push([start,b]);else msg.textContent='0,25–10 m pro Wand · höchstens 48 Wände';
       start=null;paint();
     };
     const outline=()=>walls.map(([[x,z],[u,t]])=>wall90({dx:x*1000,dz:z*1000,mat:+mat.value,up:0,high:2400},u*1000,t*1000));
     const option=select(['Offen','Satteldach · quadratischer Grundriss']);
     const grid=select(['Raster 1 m','Raster 10 cm','Raster 1 mm']);
     function parts(){
       const list=outline();
       if(+option.value){
         const roof=roof120(walls,+mat.value);
         if(!roof)throw Error('Vier Wände als Quadrat mit 1–10 m Seitenlänge zeichnen');
         list.push(roof);
       }
       return list;
     }
     paint();button('Zurück',()=>{walls.pop();paint();});
     button('Plan speichern',()=>{if(!walls.length)return 'Zuerst zeichnen';v.templates.unshift(parts());v.templates.length=Math.min(10,v.templates.length);save();return 'Im Weltlabor unter Bauen gespeichert';});
     button('Bauen',()=>{if(!walls.length)return 'Zuerst zeichnen';const r=install50(s,w,p,parts());if(r.endsWith('montiert')){save();walls.length=0;paint();}return r;});
     card('Weiterbauen','Im Weltlabor kannst du gespeicherte Pläne kopieren oder teilen und Fenster, Türen und Dächer hinzufügen.');
     button('Weltlabor öffnen',()=>go(1));
   }else if(tab===2){
     card('Digitaler Zwilling','Teste deinen Entwurf zwei Minuten lang ohne Materialverbrauch. Die Maschine startet ohne angeschlossene Lager und Turbinen.');
     const plans=[...workshopState(s).plans,...Object.keys(examples).map(n=>draft(n))];
     const plan=select(plans.map(t=>t.name)),env=select(['Sonne','Regen','Nacht']);
     const out=make(box,'p','');
     button('Probelauf',()=>{const r=simulate100(plans[plan.value],env.value==='2'?0:1,env.value==='1'?1:0);out.textContent=r.mass+' kg · '+r.rpm+' U/min · '+r.seconds+' s aktiv · max. '+r.peak+' °C · '+r.coal+' Kohle · '+r.charge+' kJ Restladung';});
     button('Maschine aufstellen',()=>go(2));
   }else if(tab===3){
     card('Bordrechner','Teste acht Takte mit Licht und Temperatur als Eingang. Die Befehle entsprechen dem F7-Studio.');
     const edit=make(box,'textarea','');edit.value=v.program100??'IN A LICHT\nGT B A 35\nOUT B\nMOD C T 8\nPIX C 4 B';edit.maxLength=1300;
     const pixels=make(box,'div','');pixels.className='pixels100';
     button('Ausführen',()=>{
       const vm=execute100(edit.value,{LICHT:Math.round((w.daylight??1)*100),REGEN:Math.round((w.rain40||0)*100),TEMP:Math.round(v.six?.temp??20)});
       pixels.replaceChildren();for(const x of vm.pixels)make(pixels,'i','').style.background=x?'#72faca':'#2b4757';
       v.program100=edit.value;save();return 'Ausgang '+(vm.on?'an':'aus')+' · '+Object.entries(vm.r).map(([k,v])=>k+' '+v).join(' · ');
     });
     circuit120({card,select,button,edit,w,v});
     const units=rigs.filter(r=>r.plan.parts.some(t=>t.kind==='chip'));
     if(units.length){
       card('Steuerung ersetzen','Die gewählte Maschine übernimmt das Programm sofort.');
       const machine=select(units.map(u=>'#'+u.id+' '+u.plan.name));
       button('Übertragen',()=>{execute100(edit.value,{});const r=units[machine.value];r.plan={...r.plan,code:edit.value};r.vm={};v.program100=edit.value;save();return 'Übertragen an #'+r.id;});
     }
   }else if(tab===4){
     const vote=c.council100;
     card('Gemeinderat',vote?['Wohnen','Bildung','Umwelt'][vote.winner]+' gewinnt · Stimmen '+vote.counts.join(' / ')+' · Neuwahl im Monat '+vote.next:'Die Haushalte wählen beim nächsten Monatswechsel.');
     act(c.aid100?'Wohnhilfe stoppen':'Wohnhilfe erlauben',()=>{c.aid100=!c.aid100;return 'Bei Wahlsieg Wohnen bis 20 Taler je bedürftigem Haushalt aus dem Bankguthaben pro Monat.';});
     act('Stadtfest · 200 Taler + '+people.length+' Nahrung',()=>festival100(s,d));
     const road=c.road120??={enabled:false};
     card('Strassenbau', (road.note||'Automatische Zufahrten')+' · Nach Freischaltung der Strasse plant der Bautrupp pro Monat einen Anschluss bis 28 m. Ein Stein je Feld. Beginne mit einem Strassenstück.');
     act(road.enabled?'Strassenbau pausieren':'Strassenbau erlauben',()=>{road.enabled=!road.enabled;delete road.last;return road.enabled?'Bautrupp aktiv':'Bautrupp pausiert';});
     card('Nachrichten',c.news.slice(0,8).join(' • ')||'Noch keine Meldungen');
     for(const f of people)card(surname(f.i)+' · '+Math.round(f.joy)+' % zufrieden',profile120(f));
   }else if(tab===5){
     card('Depot',c.stock+' Aktien · Kurs '+c.quote+' Taler');
     cardButtons([['Kaufen','share',1],['Verkaufen','share',-1]]);
     card('Bank',c.bank+' Taler Guthaben · '+c.loan+' Taler Restschuld');
     cardButtons([['500 einzahlen','deposit'],['500 abheben','withdraw'],['3’000 leihen · 3’300 zurück','borrow'],['Kredit tilgen','repay']]);
     function cardButtons(list){for(const [label,cmd,i] of list)act(label,()=>manageTown(s,w,{cmd,i}));}
   }else if(tab===7){
     industry120({s,w,card,select,act});
     elements120(main,s);
   }else{
     card('Stufenrakete','Vereinfachtes Modell mit 7’800 m/s Zielgeschwindigkeit. Zusätzliche Nutzlast ist Eisenerz für die neue Station.');
     const stage=select([1,2,3,4].map(i=>i+' Stufen')),cargo=select(Array.from({length:6},(_,i)=>i+' t Erz'));stage.value=2;
     const out=make(box,'p','');
     const refresh=()=>{const r=rocket100(+stage.value+1,+cargo.value);out.textContent=r.mass+' t · '+r.delta+' m/s · '+r.burns.map((b,i)=>'Stufe '+(i+1)+' +'+b.speed).join(' / ')+' · '+cost50({...r.bill,stahl:r.bill.stahl+6,motor:r.bill.motor+2,chip:2,kabel:4,...(+cargo.value?{eisenerz:+cargo.value}:{})});};
     stage.onchange=cargo.onchange=refresh;refresh();
     button('Starten',()=>{const result=lift100(s,+stage.value+1,+cargo.value);save();return result;});
     button('Zum Orbit',()=>go(5));
     card('Landefähre · '+engines120[s.journey.engine120||0][0],'Manueller Anflug ab 90 m. Leichtbau senkt den Verbrauch um 16 %, Schwerlast liefert 40 % mehr Schub.');
     const model=select(engines120.map(m=>m[0]));
     model.value=s.journey.engine120||0;
     act('Umbauen · 1 Motor + 2 Stahl',()=>{
       if(+model.value===(s.journey.engine120||0))return 'Bereits installiert';
       if(!spend(s,{motor:1,stahl:2}))return 'Bauteile fehlen';
       s.journey.engine120=+model.value;return 'Antrieb installiert';
     });
     card('Koloniefracht','AURORA holt bis zu zwölf Einheiten aus den Fabriken einer Kolonie. Entladen im Orbit. Kosten je Flug · 2 Treibstoff');
     const target=select([...worlds,'Mond']);
     if(v.orbit.length){
       const orbit=select(v.orbit.map((o,j)=>'Station '+(j+1)+' · '+(o.base80?.flight?'unterwegs':'bereit')));
       act('Fracht anfordern',()=>send120(s,v.orbit[orbit.value],+target.value));
     }
   }
   main.scrollTop=old;
 }
 apps.forEach((name,i)=>button(name,()=>{tab=i;main.scrollTop=0;msg.textContent='Bereit';draw();},nav));
 $('header button').onclick=()=>el.close();el.onclose=()=>el.remove();el.onkeydown=e=>e.stopPropagation();draw();el.showModal();
}
