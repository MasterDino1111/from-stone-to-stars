import {filter90} from './hub90.js';
import './touch.css';
import {handy} from './handy.js';

const icons={
 menu:'M4 6h16M4 12h16M4 18h16',
 bag:'M5 21V10a7 7 0 0 1 14 0v11ZM9 3V2h6v1M8 21v-7h8v7M10 9h4',
 map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17m6-14v17',
 build:'M3 19 14 8l2 2L5 21Zm9-8L8 7l3-3 2 1 2-2 6 6-3 3-2-2',
 jump:'M12 18V3m-7 7 7-7 7 7M5 21h14',
 sprint:'M3 6l6 6-6 6m10-12 6 6-6 6',
 close:'M5 5l14 14M19 5 5 19'
};
const icon=k=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const get=id=>document.getElementById(id);

export function setupTouch({keys,cam,press,zoom,book}){
 if(!('ontouchstart' in window)&&!navigator.maxTouchPoints)return false;
 document.body.classList.add('touch');
 const ui=document.createElement('div');ui.id='touchui';
 ui.innerHTML=`<div id="pocketNav">
  <button data-pageid="menu" aria-label="Spielmenü">${icon('menu')}</button>
  <button data-pageid="bag" aria-label="Rucksack">${icon('bag')}</button>
  <button data-pageid="map" aria-label="Karte und Dorf">${icon('map')}</button></div>
  <button id="fastBuild" aria-label="Bauen">${icon('build')}</button>
  <div id="joy"><div id="knob"></div></div>
  <div id="tbtns"><button id="quickSprint" aria-pressed="false" aria-label="Sprint umschalten">${icon('sprint')}</button>
  <button id="quickJump" aria-label="Springen">${icon('jump')}</button>
  <button id="quickUse" aria-label="Benutzen">E</button></div>`;
 document.body.append(ui);
 const notices=document.createElement('div');notices.id='touchHints';
 // Some expansion hints are mounted after the asynchronous game modules load.
 const pending=new Set(['lifeBar','breath','radio','hunt','v12hint','v17hint','v22hint','v24hint','v25hint','toolHint']);
 function collect(el){
   if(!pending.delete(el.id))return;
   notices.append(el);
   if(!pending.size)watch.disconnect();
 }
 const watch=new MutationObserver(records=>{
   for(const record of records)for(const el of record.addedNodes)collect(el);
 });
 watch.observe(document.body,{childList:true});
 for(const id of pending)if(get(id))collect(get(id));
 ui.append(notices);
 const panel=document.createElement('dialog');panel.id='pocket';
 panel.innerHTML=`<header><button data-pageid="menu">Menü</button><button data-pageid="bag">Rucksack</button><button data-pageid="map">Karte</button><button id="pocketClose" aria-label="Schliessen">${icon('close')}</button></header><section></section>`;
 document.body.append(panel);
 const area=panel.querySelector('section'),slots=new Map();
 const actions=document.createElement('div');actions.id='pocketActions';
 actions.innerHTML='<button data-key="F10">Weltlabor</button><button data-key="F9">▥ Leitstand</button><button data-key="KeyQ">↓ Senken</button><button data-key="F3">Fahrzeug</button><button data-key="KeyV">Bauplan</button><button data-key="KeyF">🏹 Speer</button><button data-key="KeyH">🍖 Essen</button><button data-key="F4">◉ Ansicht</button><button data-key="KeyT">☺ Emotes</button>';
 const pages={menu:['menuBtns'],bag:[],map:['goal','minimap','clock','v22drought','v22city','money','coop']};
 function restore(){
   for(const [el,slot] of slots)slot.replaceWith(el);
   slots.clear();area.replaceChildren();
 }
 function close(){restore();panel.close();}
 document.addEventListener('allTouch180',()=>show('menu',true));
 function show(page,full=false){
   if(page==='menu'&&!full&&get('all90')){close();get('all90').click();return;}
   if(page==='bag'){close();get('bag90').click();return;}
   restore();area.dataset.page=page;
   panel.querySelectorAll('[data-pageid]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pageid===page));
   if(page==='menu')area.append(actions);
   for(const id of pages[page]){
     const el=get(id);if(!el)continue;
     if(id==='minimap'&&(el.classList.contains('hidden')||el.style.visibility==='hidden')){
       const note=document.createElement('p');note.textContent=el.classList.contains('hidden')?'Die Karte ist in den Einstellungen ausgeschaltet.':'Hier ist keine Karte verfügbar.';area.append(note);continue;
     }
     const slot=document.createComment(id);slots.set(el,slot);el.replaceWith(slot);area.append(el);
   }
   if(page==='map'&&slots.has(get('minimap'))){
     const open=document.createElement('button');open.textContent='Weltkarte öffnen';
     open.onclick=()=>{close();get('minimap').click();};area.prepend(open);
   }
   if(page==='menu')filter90(area);
   if(!panel.open)panel.showModal();
   area.scrollTop=0;
 }
 for(const b of document.querySelectorAll('[data-pageid]'))b.onclick=()=>show(b.dataset.pageid);
 get('pocketClose').onclick=close;
 panel.oncancel=e=>{e.preventDefault();close();};
 panel.onclick=e=>{if(e.target===panel)close();};
 // Restore original controls before they open another dialog.
 area.addEventListener('click',e=>{
   if(e.target.id==='minimap')close();
   const b=e.target.closest('[data-key]');
   if(b){close();press(b.dataset.key);}
   else if(e.target.closest('#menuBtns button,#money,#v22city'))close();
 },true);
 get('fastBuild').onclick=()=>get('btnBuild').click();
 get('quickUse').onclick=()=>press('KeyE');
 get('quickJump').onclick=()=>press('Space');
 const sprint=get('quickSprint');
 sprint.onclick=()=>{keys.touchSprint=!keys.touchSprint;sprint.setAttribute('aria-pressed',keys.touchSprint);};
 const food=get('vitals');food.setAttribute('role','button');food.setAttribute('aria-label','Essen');food.onclick=()=>press('KeyH');
 const fold=document.createElement('button');fold.id='foldBuild';fold.className='cat';
 get('bar').querySelector('.buildRow').prepend(fold);
 function compact(on){
   get('bar').classList.toggle('folded',on);
   fold.textContent=on?'▴ Teile':'▾';fold.setAttribute('aria-label',on?'Bauteile öffnen':'Bauteile einklappen');fold.setAttribute('aria-expanded',!on);
 }
 compact(false);fold.onclick=()=>compact(!get('bar').classList.contains('folded'));
 get('removeBuild').addEventListener('click',()=>compact(true));
 get('tools').addEventListener('click',e=>{if(e.target.closest('.tool:not(.locked)'))compact(true);},true);
 new MutationObserver(()=>{if(get('bar').matches('.hidden.folded'))compact(false);}).observe(get('bar'),{attributes:true,attributeFilter:['class']});
 const joy=get('joy'),knob=get('knob');
 let jid=null,cx=0,cy=0,lid=null,lx=0,ly=0;
 function steer(dx,dy){
   const d=Math.hypot(dx,dy),r=joy.clientWidth*.29;
   knob.style.transform='translate('+dx/Math.max(r,d)*r+'px,'+dy/Math.max(r,d)*r+'px)';
   keys.KeyW=dy<-10;keys.KeyS=dy>10;keys.KeyA=dx<-10;keys.KeyD=dx>10;
 }
 joy.addEventListener('touchstart',e=>{
   e.preventDefault();if(jid!==null)return;
   const t=e.changedTouches[0],r=joy.getBoundingClientRect();jid=t.identifier;cx=r.left+r.width/2;cy=r.top+r.height/2;steer(t.clientX-cx,t.clientY-cy);
 },{passive:false});
 window.addEventListener('touchmove',e=>{
   for(const t of e.changedTouches){
     if(t.identifier===jid)steer(t.clientX-cx,t.clientY-cy);
     if(t.identifier===lid){cam.yaw-=(t.clientX-lx)*.008;cam.pitch=Math.max(cam.dist===0?-1.38:-.55,Math.min(1.4,cam.pitch+(t.clientY-ly)*.006));lx=t.clientX;ly=t.clientY;}
   }
 },{passive:true});
 function finish(e){
   for(const t of e.changedTouches){
     if(t.identifier===jid){jid=null;steer(0,0);}
     if(t.identifier===lid)lid=null;
   }
 }
 window.addEventListener('touchend',finish);window.addEventListener('touchcancel',finish);
 window.addEventListener('blur',()=>{jid=lid=null;steer(0,0);keys.touchSprint=false;sprint.setAttribute('aria-pressed','false');});
 document.querySelector('body > canvas').addEventListener('touchstart',e=>{
   if(document.body.classList.contains('building-mode'))return;
   const t=e.changedTouches[0];if(lid===null){lid=t.identifier;lx=t.clientX;ly=t.clientY;}
 },{passive:true});
 handy(ui,actions,keys,cam,press,zoom,book);
 return true;
}
