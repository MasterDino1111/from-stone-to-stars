import {BUILDINGS,ITEMS,RESEARCH,RESEARCH_NAMES,NODE_ITEM,NODE_NAME} from './data.js';
import {BUILD_GROUPS} from './visuals.js';
import {unlockTech} from './catalog.js';
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/([aou])e/g,'$1');
const groups={
 Start:['story20','earth202','btnBuild','bag90','btnLuma','atlas','discover','region','btnFriends','btnSave','btnMenu'],
 Bauen:['btnBuild','garage19','alpine15','open37','studioOpen','book30','projectOpen','laptop100open','lab90','region'],
 Forschen:['btnLuma','life36open','academyOpen','btnBook','btnJournal','btnStars','btnMoon','orbit90','mines16'],
 Unterwegs:['pass20','wear20','field194','garage19','atlas','discover','region','btnFriends','btnGames','quick100','bag90','btnSound','hide100','btnSave','btnMenu','mobile']
};
const labels={
 earth202:'Lebendige Erde|Stadt, Technik, Mitfahren, Gegenstände teilen und Fotomodus',
 story20:'Kapitel|Der rote Faden von der Steinzeit bis zur Raumfahrt',
 pass20:'Reisepass|Stempel an bekannten Orten der Erde sammeln',
 wear20:'Kleidung und Klima|Gegen Kälte und Hitze anziehen',
 field194:'Expedition|Fernglas, Drohne, Kletterseil, Minikarte, Wetter und Reisetagebuch',
 garage19:'Fahrzeugwerkstatt|Auto, Boot, Flugzeug, Ski und mehr umbauen · F3',
 btnBuild:'Bauen|Bauteil wählen und platzieren',bag90:'Rucksack|Was habe ich dabei?',btnLuma:'Forschen|Neue Baupläne freischalten',atlas:'Karte|Ort suchen und Route setzen',discover:'Entdecken|Ernten, Firma und Fuhrpark',region:'Meine Welt|Versorgung, Notfälle und Politik',btnFriends:'Freunde|Gemeinsam spielen',btnSave:'Speichern|Spielstand sichern',btnMenu:'Pause|Einstellungen und Hauptmenü',
 alpine15:'Bergbau & Expedition|Zelt, Forschungsstation, Wetterstation, Seismograf, Seilanker, Drohnenplatz und Bergbahnen',open37:'Stadt bauen|Häuser, Schulen und Berufe',studioOpen:'Maschinen bauen|Teile, Steuerung und Programme',book30:'Rezepte|Wie stelle ich etwas her?',projectOpen:'Projekte|Grundstücke und Fahrzeuge',laptop100open:'Laptop|Industrie, Handel und Computer',lab90:'Weltlabor|Eigene Konstruktionen und Raumfahrt',life36open:'Technik|Forschungsprojekte',academyOpen:'Akademie|Experimente und Aufgaben',btnBook:'Handbuch|Spielregeln nachlesen',btnJournal:'Reisetagebuch|Fortschritt und Entdeckungen',btnStars:'Sternenbuch|Den Himmel erkunden',btnMoon:'Mond|Reise zum Mond',orbit90:'Raumstation|Module im Orbit',mines16:'Bergbau|Stollen und Lagerstätten',mobile:'Alle Touch-Tasten|Werkzeuge und Kurzbefehle'
};
const goals=['baum','fels','meiler','meiler','rutsche','holzfaeller','lehmofen','wasserrad','kiste','steinhuette','feld','glasofen','zinn','bronzeofen',null,'sternwarte','rakete','eisenhuette','dampfmaschine','chipfabrik'];
const list=[...new Set(BUILD_GROUPS.flatMap(g=>g.items))].filter(k=>BUILDINGS[k]);
export function prerequisite(id,known){
 let tech=unlockTech(id);
 const seen=new Set();
 while(tech&&!seen.has(tech.id)){
  seen.add(tech.id);
  const need=tech.needs?.find(k=>!known.includes(k));
  if(!need)return tech;
  tech=RESEARCH.find(t=>t.id===need);
 }
}
export function nearest(nodes,p,type){
 let best,dist=Infinity;
 for(const n of nodes){
  if(n.type!==type||n.map14||n.covered70||n.removed||!(n.amount>0))continue;
  const d=Math.hypot(n.x+.5-p.x,n.z+.5-p.z);
  if(d<dist){dist=d;best={x:n.x+.5,z:n.z+.5,name:NODE_NAME[type]}}
 }
 return best;
}
export function guide180(ctx){
 const modal=document.createElement('dialog');modal.id='hub90';modal.setAttribute('aria-label','LUMA · Spielmenü');
 modal.innerHTML='<header><h2>LUMA <small>Spielmenü</small></h2><button aria-label="Schliessen">✕</button></header><input type="search" placeholder="Suche · z. B. Holz oder Bagger" aria-label="Funktionen und Bauteile suchen"><nav></nav><main></main>';
 document.body.append(modal);
 const input=modal.querySelector('input'),nav=modal.querySelector('nav'),main=modal.querySelector('main');
 const make=(parent,tag,text)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
 const button=(parent,t,fn)=>{const b=make(parent,'button',t);b.onclick=fn;return b};
 const run=f=>{modal.close();f()};
 const click=k=>{const el=document.getElementById(k);if(ctx.actions[k])ctx.actions[k]();else el?.click()};
 let tab,limit;
 modal.querySelector('button').onclick=()=>modal.close();
 modal.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&e.target===input&&input.value)main.querySelector('button')?.click()};
 function route(parent,k){
  const dest=nearest(ctx.world().nodes,ctx.pos(),k);
  if(!dest)return make(parent,'p','Kein Vorkommen in der geladenen Umgebung. Erkunde die Karte.');
  const p=ctx.pos(),m=Math.round(Math.hypot(p.x-dest.x,p.z-dest.z));
  button(parent,'↗ '+dest.name+' finden · '+m+' m',()=>run(()=>ctx.go(dest))).className='primary';
 }
 function detail(id){
  main.replaceChildren();button(main,'‹ Zurück',draw);
  const b=BUILDINGS[id],box=make(main,'article',''),ready=ctx.known().includes(id),tech=prerequisite(id,ctx.state.researched);
  make(box,'h2',b.name);make(box,'p',b.desc||'');
  const bill=ready?ctx.price(id):tech?ctx.researchCost(tech.cost):{};
  if(!ready&&tech&&tech.id!==unlockTech(id)?.id)make(box,'p','Für '+b.name+' brauchst du '+RESEARCH_NAMES[unlockTech(id)?.id]+'. Beginne mit dieser Voraussetzung.');
  make(box,'strong',ready?'Zum Bauen brauchst du':'Zuerst erforschen · '+(RESEARCH_NAMES[tech?.id]||b.name));
  for(const [k,n] of Object.entries(bill)){
   const have=ctx.state.inv[k]||0,ok=have>=n||ctx.state.creative;
   const row=make(box,'div',(ok?'✓ ':'')+ITEMS[k].name+' · '+have+' / '+n+(ok?'':' · '+(n-have)+' fehlen'));
   row.className=ok?'ok':'missing';
   const type=Object.keys(NODE_ITEM).find(j=>NODE_ITEM[j]===k);
   if(!ok&&type)route(box,type);
  }
  if(ready)button(box,'Im Baumenü auswählen →',()=>run(()=>ctx.build(id))).className='primary';
  else button(box,'Zur Forschung →',()=>run(()=>ctx.research(RESEARCH_NAMES[tech?.id]||b.name))).className='primary';
  button(box,'Rezepte',()=>run(()=>click('book30')));
  main.scrollTop=0;
 }
 function draw(){
  main.replaceChildren();main.scrollTop=0;nav.replaceChildren();
  const q=norm(input.value.trim());
  for(const t in groups)button(nav,t,()=>{tab=t;input.value='';draw()}).setAttribute('aria-pressed',!q&&t===tab);
  if(!q&&tab==='Start'){
   const {i,at,n,s}=ctx.step(),box=make(main,'article','');
   make(box,'small','DEIN NÄCHSTER SCHRITT   ·   '+(at+1)+' / '+n);
   make(box,'h2',s.t+(i<2?' · '+Math.min(i?6:8,ctx.state.stats[i?'stein':'holz']||0)+' / '+(i?6:8):''));make(box,'p',document.body.classList.contains('touch')&&i<2?'Folge dem Pfeil. Geh ganz nah heran und tippe auf die Aktion zum Sammeln. Du brauchst '+(i?'6 Stein.':'8 Holz.'):s.p);
   const bar=make(box,'progress','');bar.max=1;bar.value=Math.min(1,s.v()||0);
   const k=s.k||s.b||goals[i];
   if(NODE_NAME[k])route(box,k);
   else if(BUILDINGS[k])button(box,'So geht’s →',()=>detail(k)).className='primary';
   else button(box,'Karte öffnen',()=>run(ctx.actions.atlas));
  }
  if(q)for(const [k,v] of Object.entries(NODE_ITEM))if(norm(ITEMS[v].name+' '+NODE_NAME[k]).includes(q))route(main,k);
  const section=make(main,'section','');
  const choices=q?new Set(Object.values(groups).flat()):groups[tab];
  for(const k of choices){
   const el=document.getElementById(k);
   if(!el&&!ctx.actions[k]||k==='mobile'&&!document.body.classList.contains('touch'))continue;
   const [title,sub]=(labels[k]||el.textContent).split('|');
   if(q&&!norm([title,sub,el?.textContent].join(' ')).includes(q))continue;
   const b=button(section,title,()=>run(()=>click(k)));if(sub)make(b,'span',sub);
  }
  if(q){
   const results=list.filter(k=>norm(BUILDINGS[k].name).includes(q));
   if(results.length)make(main,'h3','Bauteile · '+results.length);
   const tiles=make(main,'section',''),known=new Set(ctx.known());
   for(const k of results.slice(0,limit)){
    const b=button(tiles,BUILDINGS[k].name,()=>detail(k));
    make(b,'span',!known.has(k)?'Forschung nötig':ctx.afford(ctx.price(k))?'Bereit zum Bauen':'Material fehlt');
   }
   if(results.length>limit)button(main,'Weitere Treffer',()=>{limit+=18;draw()});
   if(!section.children.length&&!results.length&&!main.querySelector('button'))make(main,'p','Nichts gefunden. Versuche „Baum“, „Karte“ oder „Auto“.');
  }
 }
 input.oninput=()=>{limit=18;draw()};
 return ()=>{if(modal.open)return;ctx.stop();tab='Start';limit=18;input.value='';draw();modal.showModal();if(!document.body.classList.contains('touch'))input.focus()};
}
