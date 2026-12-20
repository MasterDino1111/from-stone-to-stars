import {ITEMS} from './data.js';
const get=id=>document.getElementById(id);
const actions={F10:"Weltlabor",KeyE:'Benutzen',Space:'Springen',KeyF:'Speer',KeyH:'Essen',KeyT:'Emotes',F4:'Ansicht',KeyQ:'Senken',KeyV:'Bauplan',F2:'Werkstatt',F3:'Fahrzeug',F6:'Akademie',F7:'Erfinden',F8:'Projekte',F9:'Leitstand',KeyB:'Bauen',Tab:'LUMA',KeyR:'Drehen'};
for(const [k,it] of Object.entries(ITEMS))actions['item_'+k]=it.name;
export function handy(ui,menu,keys,cam,press,zoom,book){
 let pref={size:1,show:false,slots:['KeyF','KeyH','F4','F3','F8'],pos:{}};
 try{Object.assign(pref,JSON.parse(localStorage.getItem('vszs-handy34')||'{}'));}catch{}
 const store=()=>{try{localStorage.setItem('vszs-handy34',JSON.stringify(pref));}catch{}};
 const controls=['joy','tbtns','pocketNav','fastBuild','quickSlots'];
 const slots=document.createElement('div');slots.id='quickSlots';ui.append(slots);
 const done=document.createElement('button');done.id='layoutDone';done.textContent='✓ Fertig';ui.append(done);
 function apply(){
   slots.replaceChildren();slots.hidden=!pref.show;
   for(const code of pref.slots){
     const b=document.createElement('button');b.textContent=actions[code];b.onclick=()=>code.startsWith('item_')?book(code.slice(5)):press(code);slots.append(b);
   }
   for(const id of controls){
     const el=get(id),p=pref.pos[id],scale=id==='quickSlots'?1:pref.size;
     el.style.transform='scale('+scale+')';
     el.style.transformOrigin='top left';
     el.style.inset='';
     if(id==='quickSlots')el.style.transform='translateX(-50%)';
     if(!p){el.style.transformOrigin=(id==='tbtns'||id==='joy'?'bottom':'top')+' '+(id==='fastBuild'||id==='tbtns'?'right':'left');continue;}
     const r=el.getBoundingClientRect();
     el.style.transform='scale('+scale+')';
     el.style.inset=Math.max(0,(innerHeight-r.height)*p.y)+'px auto auto '+Math.max(0,(innerWidth-r.width)*p.x)+'px';
   }
   document.body.classList.toggle('hasQuick',pref.show);
 }
 apply();window.addEventListener('resize',apply);
 let drag;
 function edit(e){
   if(!ui.classList.contains('arrange')||e.target===done)return;
   const el=e.target.closest('#joy,#tbtns,#pocketNav,#fastBuild,#quickSlots');if(!el)return;
   e.stopPropagation();e.preventDefault();
   if(e.type==='pointerdown'){const r=el.getBoundingClientRect();drag={el,x:e.clientX-r.left,y:e.clientY-r.top};el.setPointerCapture(e.pointerId);}
   if(e.type==='pointermove'&&drag){
     const r=drag.el.getBoundingClientRect(),clamp=n=>Math.min(1,Math.max(0,n));
     pref.pos[drag.el.id]={x:clamp((e.clientX-drag.x)/Math.max(1,innerWidth-r.width)),y:clamp((e.clientY-drag.y)/Math.max(1,innerHeight-r.height))};
     apply();
   }
   if(e.type==='pointerup'||e.type==='pointercancel')drag=null;
 }
 for(const t of ['pointerdown','pointermove','pointerup','pointercancel'])ui.addEventListener(t,edit,true);
 for(const t of ['touchstart','click'])ui.addEventListener(t,e=>{if(ui.classList.contains('arrange')&&e.target!==done){e.stopPropagation();e.preventDefault();}},{capture:true,passive:false});
 done.onclick=()=>{ui.classList.remove('arrange');store();};
 const config=document.createElement('button');config.textContent='⚙ Touch';menu.append(config);
 config.onclick=()=>{
   get('pocketClose').click();
   const d=document.createElement('dialog');d.className='mobilePrefs';
   d.innerHTML='<header>Handysteuerung <button>Schliessen</button></header><p>Zum Zoomen zwei Finger bewegen. Zweimal kurz auf den Joystick tippen startet den Dauerlauf. Erneutes Berühren stoppt ihn.</p><label>Grösse <input type="range" min="85" max="135" step="5" value="'+Math.round(pref.size*100)+'"></label><p><button id="adjust34">Position ändern</button> <button id="reset34">Zurücksetzen</button></p><label><input type="checkbox" '+(pref.show?'checked':'')+'> Fünf Schnellplätze anzeigen · Gegenstände öffnen ihr Rezept</label><div>'+pref.slots.map((code,i)=>'<select aria-label="Platz '+(i+1)+'">'+Object.entries(actions).map(([k,v])=>'<option value="'+k+'" '+(code===k?'selected':'')+'>'+v+'</option>').join('')+'</select>').join('')+'</div><p><button id="fs34">Vollbild wechseln</button></p><small>Zum Installieren im Browsermenü «Zum Home-Bildschirm» oder «App installieren» wählen.</small>';
   document.body.append(d);d.showModal();d.onclose=()=>d.remove();d.querySelector('button').onclick=()=>d.close();
   d.oninput=()=>{pref.size=d.querySelector('input').value/100;pref.show=d.querySelector('[type=checkbox]').checked;pref.slots=[...d.querySelectorAll('select')].map(s=>s.value);store();apply();};
   get('adjust34').onclick=()=>{d.close();ui.classList.add('arrange');};
   get('reset34').onclick=()=>{pref.pos={};pref.size=1;store();apply();d.close();};
   get('fs34').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{get('fs34').textContent='Vollbild über den Home-Bildschirm öffnen';}};
 };
 let tap=0,start=0,origin=null,canTap=false;
 get('joy').addEventListener('touchstart',e=>{canTap=!keys.autoWalk;keys.autoWalk=false;start=performance.now();origin=e.changedTouches[0];});
 get('joy').addEventListener('touchend',e=>{
   const now=performance.now(),t=e.changedTouches[0];
   if(canTap&&origin&&now-start<230&&Math.hypot(origin.clientX-t.clientX,origin.clientY-t.clientY)<12){
     if(tap&&now-tap<370){keys.autoWalk=true;tap=0;}else tap=now;
   }else tap=0;
   get('joy').classList.toggle('walking',!!keys.autoWalk);
 });
 function stop(){keys.autoWalk=false;get('joy').classList.remove('walking');}
 window.addEventListener('blur',stop);window.addEventListener('touchcancel',stop);
 document.addEventListener('click',e=>{if(e.target.closest('button'))stop();},true);
 const cv=document.querySelector('body > canvas');let span=0;
 function pinch(e){
   if(e.targetTouches.length!==2){span=0;return;}
   const [a,b]=e.targetTouches,d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
   if(span&&d>0&&e.type==='touchmove'){
     if(cam.dist===0){if(d<span-1)zoom(false);}
     else{cam.dist=Math.min(30,Math.max(2.2,cam.dist*span/d));if(cam.dist<=2.2&&d>span+1)zoom(true);}
   }
   span=d;e.preventDefault();e.stopPropagation();
 }
 for(const t of ['touchstart','touchmove','touchend','touchcancel'])cv.addEventListener(t,pinch,{passive:false});
}
