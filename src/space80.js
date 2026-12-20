import * as T from 'three';
import {lab,cost50,worlds,mission50} from './world50.js';
import {station80,grid80,build80,remove80,action80,slots,parts80,routes80,tile,crew80} from './orbit80.js';
import {sky80} from './spaceView80.js';
import './space80.css';

const clamp=T.MathUtils.clamp;
export function visit80(s,o,commit,exit){
 const landing=new T.Vector3(),target90=new T.Vector3();
 let inside=false,scanned=false,oxygen=120,floating=false;
 const a=station80(o),view=sky80(),{camera,scene,pilot,rocks}=view,el=document.createElement('dialog');
 const canvas=document.querySelector('body>canvas');
 el.id='orbit80';
 el.innerHTML='<header><b>✦ <span></span></b><output></output><button data-exit>Erde ↙</button></header><div class="read80"></div><aside hidden></aside><div class="tip80"></div><div class="stick80"></div><div class="fly80"></div><nav></nav>';
 document.body.append(el);canvas.classList.add('sky80');document.body.classList.add('space80');el.showModal();
 const $=q=>el.querySelector(q),nav=$('nav'),tray=$('aside'),tip=$('.tip80'),pad=$('.stick80'),fly=$('.fly80'),out=$('output'),read=$('.read80');
 const abort=new AbortController(),keys={},pos=new T.Vector3(),velocity=new T.Vector3(),focus=new T.Vector3();
 let mode='map',pick='solar',target=slots(a)[0],yaw=.61,pitch=.54,zoom=1,clock=0,until=0,drag=null,next=0,info='',oldFault='',nearest,closed=false;
 const tag=(parent,type,text)=>{const item=document.createElement(type);item.textContent=text;parent.append(item);return item;};
 const button=(parent,t,fn,on=false)=>{const b=tag(parent,'button',t);b.onclick=fn;if(on)b.className='active';return b;};
 const say=msg=>{info=msg;until=clock+3.7;tip.textContent=msg;};
 const rebuild=()=>{view.rebuild(a);oldFault=a.rooms.map(m=>+!!m.fault).join('')+'/'+a.crew;};
 const change=msg=>{say(msg);commit();next=0;refresh();};
 function refresh(){
   const scroll=tray.scrollTop,index=tray.querySelector('select')?.selectedIndex;
   render();
   if(index!=null&&tray.querySelector('select'))tray.querySelector('select').selectedIndex=index;
   tray.scrollTop=scroll;
 }
 function close(){
   if(closed)return;closed=true;abort.abort();el.close();el.remove();
   document.body.classList.remove('space80');canvas.classList.remove('sky80');view.dispose();exit();commit();
 }
 $('header span').textContent='ORBIT  /  '+String(lab(s).orbit.indexOf(o)+1).padStart(2,'0');
 $('[data-exit]').onclick=close;
 el.oncancel=e=>{e.preventDefault();if(mode==='map')close();else go('map');};
 function go(m){
   mode=m;until=0;drag=null;next=0;velocity.setScalar(0);
   for(const k of Object.keys(keys))delete keys[k];
   if(m==='flight'){
     const dock=a.rooms.find(t=>t.k==='dock');
     landing.set(dock.x*6,8,dock.z*6);pos.copy(landing);pitch=0;yaw=0;
     scanned=false;inside=false;
   }else if(m==='walk'){pos.set(0,1.63,.6);yaw=0;pitch=0;}
   else if(m==='eva'){pos.set(0,7,5);yaw=0;pitch=.14;}
   else {yaw=.61;pitch=.54;zoom=1;}
   if(m==='build')target=slots(a)[0];
   render();
 }
 function render(){
   nav.replaceChildren();tray.replaceChildren();tray.hidden=true;
   el.dataset.mode=mode;
   const walk=mode==='walk',eva=mode==='eva',flying=mode==='flight',moving=walk||eva||flying;
   pad.hidden=!moving;fly.hidden=!(eva||flying||walk&&floating);
   if(mode!=='map')button(nav,'‹ Übersicht',()=>go('map'));
   if(mode==='map'){
     button(nav,'＋ Bauen',()=>go('build'),true);
     button(nav,'Betreten',()=>go('walk'));button(nav,'Jetpack',()=>go('eva'));
     button(nav,'Betrieb',()=>go('ops'));button(nav,'Missionen',()=>go('missions'));
   }
   if(flying){
     button(nav,'Anpeilen',guide);
     button(nav,'Bremsen',()=>velocity.setScalar(0));
     button(nav,inside?'Aussenansicht':'Cockpit',()=>{inside=!inside;render();});
     button(nav,'Andocken',dock90,true);
   }else if(moving){
     button(nav,walk?'Zum Ausgang':'Zur Schleuse',()=>go(walk?'eva':'walk'));
     if(eva){
       button(nav,'Anpeilen',aim);
       button(nav,'Bergen · E',collect,true);
     }
     else {
       button(nav,floating?'Magnetstiefel an':'Schweben',()=>{floating=!floating;pos.y=1.63;velocity.setScalar(0);render();});
       button(nav,'Konsole · E',()=>go('ops'));
     }
   }
   if(mode==='build'){
     const select=tag(nav,'select','');select.setAttribute('aria-label','Modul');
     for(const [k,[label]] of Object.entries(parts80))if(k!=='core')tag(select,'option',label).value=k;
     select.value=pick;select.onchange=()=>{pick=select.value;until=0;next=0;};
     button(nav,'Nächster +',()=>{const list=slots(a);target=list[(list.findIndex(t=>t.x===target?.x&&t.z===target?.z)+1)%list.length];until=0;});
     button(nav,'Andocken',()=>{
       if(!target)return;
       const count=a.rooms.length,msg=build80(s,o,pick,target.x,target.z);
       if(a.rooms.length>count){rebuild();target=slots(a)[0];}
       change(msg);
     },true);
     button(nav,'Abbau',()=>go('remove'));
   }
   if(!moving){
     const adjust=k=>zoom=clamp(zoom*k,.4,3);
     button(nav,'−',()=>adjust(1.2));button(nav,'+',()=>adjust(.82));
   }
   if(!['ops','missions','remove'].includes(mode))return;
   tray.hidden=false;
   tray.dataset.latest=a.log[0]||'';
   const head=t=>tag(tray,'strong',t),note=t=>tag(tray,'p',t);
   const doIt=(label,op,i)=>button(tray,label,()=>change(action80(s,o,op,i)));
   if(mode==='remove'){
     head('Modul abkoppeln');note('Bei selbst bezahlten Modulen erhältst du das Baumaterial zurück.');
     for(const m of a.rooms.slice(1))button(tray,parts80[m.k][0]+'  ['+m.x+' / '+m.z+']',()=>{
       const msg=remove80(s,o,m);rebuild();change(msg);
     });
   }else if(mode==='ops'){
     head('Bordbetrieb · '+a.rooms.length+' / 36');
     note('Zuerst Solarflügel, Speicher und Raumhafen bauen. Die Crew braucht Wohnquartier und Luftaufbereitung. Ein Gewächshaus ernährt zwei Personen.');
     note(crew80.slice(0,a.crew).join(' · ')||'Keine Crew an Bord');
     doIt('＋ Crew','crew');doIt('Crew zurück','return');
     doIt('Vorräte · 5 Nahrung + 1 Wasserkanne','supply');doIt('Notstrom · 1 Akkupack','power');
     doIt('Reparieren · 1 Stahl','repair');
     head('Fracht');tag(tray,'p','').className='stock80';
     doIt('Zur Erde liefern','collect');head('Logbuch');
     for(const msg of a.log.slice(0,5))note(msg);
   }else{
     head('Expeditionen · '+a.visits.length+' / 4');
     note('Die Crew sammelt Forschungspunkte im Labor. Die Sternwarte verdoppelt das Tempo. Pro Flug brauchst du 2 Treibstoff.');
     if(!a.ship){note('Werft · 3 Titan, 8 Stahl, 3 Chips, 3 Motoren');doIt('AURORA bauen','ship');}
     if(a.ship&&!a.flight&&grid80(o).n.dock){
       note('Freiflug · Fliege zur goldenen Titanprobe und zurück. Unter 3 m/s andocken. Übersicht ruft das Schiff automatisch zurück.');
       button(tray,'Selbst fliegen',()=>go('flight'),true);
     }
     routes80.forEach(([n,d,f],i)=>doIt((a.visits.includes(i)?'✓ ':'')+n+' · '+d+' s · '+f+' FP','launch',i));
     head('Planetennetz');
     const sel=tag(tray,'select','');worlds.forEach((name,i)=>tag(sel,'option',name).value=i);
     for(const [label,kind] of [['Handelsflug','cargo'],['Erstkontakt','signal'],['Terraforming','climate']])button(tray,label,()=>change(mission50(s,kind,lab(s).orbit.indexOf(o),+sel.value)));
   }
 }
 function guide(){
   if(!scanned){
     const t=rocks.find((r,i)=>i%3===0&&!(a.taken?.[i]>a.time));
     if(t)target90.copy(t.position);
   }
   const d=dir.subVectors(scanned?landing:target90,pos).normalize();
   yaw=Math.atan2(-d.x,-d.z);pitch=-Math.asin(d.y);
   velocity.setScalar(0);
 }
 function dock90(){
   if(landing.distanceTo(pos)>3||velocity.length()>3)return say('Abstand und Tempo unter 3 bringen');
   if(scanned&&a.time>=(a.nextSample||0)){
     a.nextSample=a.time+120;a.stock.titan=(a.stock.titan||0)+1;a.science+=5;
     commit();go('map');say('Andocken gelungen · 1 Titan und 5 FP');
   }else{go('map');say('Sicher angedockt');}
 }
 function aim(){
   if(!nearest)return say('Alle Proben geborgen. Später wiederkommen.');
   const d=dir.subVectors(rocks[nearest.i].position,pos).normalize();
   yaw=Math.atan2(-d.x,-d.z);pitch=-Math.asin(d.y);
   velocity.setScalar(0);
   say((nearest.i%3?'Eisenerz':'Titan')+' · Mit W oder ▲ vorwärts fliegen');
 }
 function collect(){
   if(!nearest||nearest.distance>3.5)return say('Näher an einen Asteroiden fliegen · unter 3,5 m');
   const i=nearest.i,k=i%3?'eisenerz':'titan';
   (a.taken??={})[i]=a.time+180;a.stock[k]=(a.stock[k]||0)+1;nearest=null;
   say(k==='titan'?'Titan geborgen':'Eisenerz geborgen');commit();
 }
 function key(e){
   e.stopImmediatePropagation();
   if(e.code==='Escape')return;
   if(e.target.tagName==='SELECT')return;
   if(e.code==='KeyE'&&e.type==='keydown'&&!e.repeat){
     if(mode==='flight')dock90();else if(mode==='walk')go('ops');else if(mode==='eva')collect();
   }
   if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
   keys[e.code]=e.type==='keydown';
 }
 const opts={capture:true,signal:abort.signal};
 window.addEventListener('keydown',key,opts);window.addEventListener('keyup',key,opts);
 window.addEventListener('blur',()=>{for(const k in keys)delete keys[k];drag=null;},opts);
 for(const [parent,list] of [[pad,[['◀','KeyA'],['▲','KeyW'],['▼','KeyS'],['▶','KeyD']]],[fly,[['↑','Space'],['↓','ShiftLeft']]]]){
   for(const [txt,k] of list){
     const b=button(parent,txt,()=>{});
     b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[k]=true;};
     b.onpointercancel=b.onlostpointercapture=b.onpointerup=()=>keys[k]=false;
   }
 }
 el.onpointerdown=e=>{
   if(e.target!==el)return;
   el.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId,yaw,pitch};
 };
 el.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   yaw=drag.yaw-(e.clientX-drag.x)*.007;
   const d=(e.clientY-drag.y)*.006;
   pitch=mode==='walk'||mode==='eva'||mode==='flight'?clamp(drag.pitch+d,-1.44,1.44):clamp(drag.pitch+d,-.75,1.53);
 };
 el.onpointercancel=()=>drag=null;
 el.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   if(mode==='build'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8){
     const hit=view.hit(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);
     if(hit){target=hit;until=0;next=0;}
   }
   drag=null;
 };
 el.onwheel=e=>{if(e.target===el)zoom=clamp(zoom*Math.exp(e.deltaY*.001),.4,3);};
 const allowed=(x,z)=>{
   const i=Math.round(x/6),j=Math.round(z/6);
   if(!tile(a,i,j))return false;
   const u=x-6*i,v=z-6*j;
   if(Math.abs(u)>2.5&&(Math.abs(v)>1||!tile(a,i+Math.sign(u),j)))return false;
   if(Math.abs(v)>2.5&&(Math.abs(u)>1||!tile(a,i,j+Math.sign(v))))return false;
   return Math.abs(u)<1.24||Math.abs(v)<1.13;
 };
 const dir=new T.Vector3(),up=new T.Vector3(0,1,0);
 function frame(dt,draw){
   if(closed)return;
   clock+=dt;
   if(oldFault!==a.rooms.map(m=>+!!m.fault).join('')+'/'+a.crew)rebuild();
   if(camera.aspect!==innerWidth/innerHeight){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
   const walk=mode==='walk',eva=mode==='eva';
   if(eva){
     oxygen-=dt*(1+velocity.length()*.07);
     if(oxygen<=0){go('walk');say('Notrückkehr · Sauerstoffflasche leer');return {scene,camera};}
   }else oxygen=Math.min(120,oxygen+dt*6);
   pilot.visible=eva;
   const axis=(a,b)=>Number(!!keys[a])-Number(!!keys[b]);
   yaw+=axis('ArrowLeft','ArrowRight')*dt*1.7;
   pitch=clamp(pitch+axis('ArrowDown','ArrowUp')*dt,-1.44,1.53);
   if(mode==='flight'){
     const rock=rocks.find((r,i)=>i%3===0&&!(a.taken?.[i]>a.time));
     if(!rock&&!scanned){go('missions');say('Keine Titanprobe verfügbar');return {scene,camera};}
     if(rock)target90.copy(rock.position);
     camera.rotation.set(-pitch,yaw,0,'YXZ');
     dir.set(axis('KeyD','KeyA'),0,axis('KeyS','KeyW')).applyQuaternion(camera.quaternion);
     dir.y+=axis('Space','ShiftLeft');
     velocity.addScaledVector(dir.clampLength(0,1),dt*9).multiplyScalar(Math.exp(-dt*.64)).clampLength(0,13);
     pos.addScaledVector(velocity,dt).clampLength(0,75);
     pos.y=Math.max(7.5,pos.y);
     if(!scanned&&target90.distanceTo(pos)<3.2){scanned=true;say('Probe gescannt · Raumhafen anpeilen');}
     view.ship.position.copy(pos);view.ship.quaternion.copy(camera.quaternion);
     view.ship.rotateZ(-axis('KeyD','KeyA')*.23);
     camera.position.set(0,inside?.4:2,inside?-2.3:8).applyQuaternion(camera.quaternion).add(pos);
   }else if(walk||eva){
     camera.rotation.set(-pitch,yaw,0,'YXZ');
     dir.set(axis('KeyD','KeyA'),0,axis('KeyS','KeyW'));
     if(eva||floating)dir.applyQuaternion(camera.quaternion);else dir.applyAxisAngle(up,yaw);
     if(eva||floating)dir.y+=axis('Space','ShiftLeft');
     dir.clampLength(0,1).multiplyScalar(eva?7:3.55);
     if(walk&&floating)velocity.addScaledVector(dir,dt).multiplyScalar(Math.exp(-dt*.32)).clampLength(0,3);
     else velocity.lerp(dir,1-Math.exp(-dt*(eva?3:16)));
     const x=pos.x+velocity.x*dt,z=pos.z+velocity.z*dt;
     if(walk){
       if(allowed(x,pos.z))pos.x=x;
       if(allowed(pos.x,z))pos.z=z;
       if(floating){
         pos.y+=velocity.y*dt;
         if(pos.y<.4||pos.y>2.32){pos.y=clamp(pos.y,.4,2.32);velocity.y*=-.28;}
       }
       camera.position.copy(pos);if(!floating)camera.position.y+=Math.sin(clock*9)*velocity.length()*.009;
     }else{
       const top=(x,z)=>tile(a,Math.round(x/6),Math.round(z/6))?6.95:-40;
       if(pos.y>=top(x,z)){pos.x=x;pos.z=z;}
       pos.y=clamp(pos.y+velocity.y*dt,top(pos.x,pos.z),40);pos.clampLength(0,60);
       camera.position.set(0,1.05,4).applyQuaternion(camera.quaternion).add(pos);
       pilot.position.copy(pos);pilot.rotation.set(-pitch*.45,yaw,0,'YXZ');
     }
   }else{
     const xs=a.rooms.map(t=>t.x*6),zs=a.rooms.map(t=>t.z*6);
     const span=Math.hypot(Math.max(...xs)-Math.min(...xs)+7,Math.max(...zs)-Math.min(...zs)+7);
     const dist=span*(mode==='build'?1.56:1.18)*zoom/Math.min(camera.aspect,1.15);
     focus.set((Math.max(...xs)+Math.min(...xs))/2,1.6,(Math.max(...zs)+Math.min(...zs))/2);
     camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(dist).add(focus);
     camera.lookAt(focus);
   }
   nearest=null;
   for(const [i,r] of rocks.entries()){
     r.visible=!(a.taken?.[i]>a.time);
     if(!r.visible||!eva)continue;
     const distance=r.position.distanceTo(pos);
     if(!nearest||distance<nearest.distance)nearest={distance,i};
   }
   if(clock>=next){
     if(tray.dataset.latest!==(a.log[0]||'')&&['ops','missions'].includes(mode)&&!tray.contains(document.activeElement))refresh();
     next=clock+.23;
     const g=grid80(o),m=tile(a,Math.round(pos.x/6),Math.round(pos.z/6));
     out.textContent=(g.eclipse?'◐':'☀')+'  '+Math.round(g.q.alt)+' km   ·   '+(g.gen-g.load>0?'+':'')+(g.gen-g.load)+' kW   ·   '+Math.ceil(100*a.power/g.cap)+' % Akku';
     read.textContent=(walk&&m?parts80[m.k][0]+'   ·   ':'')+'O₂ '+Math.ceil(a.air)+' %   ·   Crew '+a.crew+'   ·   Nahrung '+Math.ceil(a.food)+'   ·   '+Math.floor(a.science)+' FP';
     if(mode==='ops')$('.stock80').textContent=cost50(a.stock)||'Noch keine Ladung. Drohnenhangar und Werft arbeiten mit Strom und Crew.';
     read.classList.toggle('warn',!g.live||a.air<25||eva&&oxygen<25||a.rooms.some(m=>m.fault));
     let hint=mode==='build'?parts80[pick][3]+' · '+(s.creative?'Kreativ':cost50(parts80[pick][1]))+' · + wählen':walk?'WASD oder Pfeile am Bildschirm · Ziehen zum Umsehen':eva?'Flasche '+Math.ceil(oxygen/1.2)+' % · Leertaste ↑  Shift ↓'+(nearest?' · Probe '+nearest.distance.toFixed(1)+' m':''):mode==='map'?a.rooms.length+' Module · Ziehen zum Drehen':'';
     if(mode==='flight')hint=(scanned?'Hafen':'Titan')+' · '+pos.distanceTo(scanned?landing:target90).toFixed(1)+' m · '+velocity.length().toFixed(1)+' m/s'+(a.nextSample>a.time?' · Probenpause '+Math.ceil(a.nextSample-a.time)+' s':'');
     if(mode==='map'&&a.next-a.time<45&&!(g.n.shield&&g.live))hint='Mikrometeoriten in '+Math.ceil(a.next-a.time)+' s · Schutzfeld aktivieren';
     if(mode==='map'&&a.rooms.some(m=>m.fault))hint='Modul beschädigt · Betrieb → Reparieren';
     if(mode==='map'&&!g.live)hint='Strommangel · Speicher oder Solarflügel ergänzen';
     if((mode==='map'||mode==='missions')&&a.flight)hint=(a.flight.freight120?'Koloniefracht':routes80[a.flight.i][0])+' · Rückkehr in '+Math.ceil(a.flight.left)+' s';
     if(clock>=until)tip.textContent=hint;
   }
   if(draw){view.animate(a,clock,mode,target);if(mode==='flight'&&inside)view.ship.visible=false;return {scene,camera};}
 }
 rebuild();render();
 return {frame,close};
}
