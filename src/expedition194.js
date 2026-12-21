import {earth} from './geo13.js';
import {toGame} from './map14.js';
import {vents,crater15} from './storm15.js';
import {inIsland} from './terrain.js';
import {zone} from './climate15.js';
import {summit} from './caldera193.js';
export const peaks=[...vents,['Matterhorn',45.9763,7.6586],['Everest',27.988,86.925],['Jungfrau',46.537,7.962],['Mont Blanc',45.833,6.865],['Kilimandscharo',-3.067,37.355]];
export function mountains(){
 return earth.origin?peaks.map(([name,lat,lon])=>{
  const [x,z]=toGame(earth.origin,lat,lon);return {name,x,z};
 }):[];
}
export const symbols=['●','⌂','⚑','★','⚠'];
export function pinAction(j,a,host){
 const list=j.route194??=[];
 if(a.remove){
  const i=list.findIndex(o=>o.id===a.remove);
  if(i<0||!host)return false;
  list.splice(i,1);return true;
 }
 if(list.length>=24||typeof a.name!=='string'||!Number.isFinite(a.x)||!Number.isFinite(a.z)||!inIsland(a.x,a.z)||!symbols.includes(a.symbol))return false;
 j.serial194=(j.serial194||0)+1;
 list.push({x:a.x,z:a.z,name:a.symbol+' '+(a.name.trim().slice(0,24)||'Punkt '+j.serial194),id:j.serial194});
 return true;
}
export function routeDraw(g,list,u,v,small=false){
 if(!list?.length)return;
 g.save();g.strokeStyle='#fff3bc';g.lineWidth=small?1.5:2.5;g.setLineDash([5,4]);g.beginPath();
 for(const p of list)g.lineTo(u(p.x),v(p.z));
 g.stroke();g.setLineDash([]);
 if(small)for(const p of list){
  g.fillStyle='#f8bc56';g.beginPath();g.arc(u(p.x),v(p.z),3,0,7);g.fill();
 }
 g.restore();
}
export const tide194=t=>.125*Math.sin(t*Math.PI/150);
export function pressure194(c,peak,notify){
 if(!peak||!c.hazards)return;
 if(c.event==='Ausbruch'&&c.left>0){c.pressure194=0;return}
 const prev=c.pressure194||0;
 c.pressure194=Math.min(100,prev+.2);
 if(prev<94&&c.pressure194>=94)notify?.('Vorwarnung · Erdstösse am '+peak.name+' · Krater verlassen!');
 if(c.pressure194>=100&&!c.left){
  c.pressure194=0;c.event='Ausbruch';c.left=18;delete c.front15;
 }
}
export const strength194=c=>c?.event==='Ausbruch'&&c.left?c.force194||1:0;
export const near194=(s,p,k)=>s.journey.alps?.some(o=>o.k===k&&Math.hypot(o.x-p.x,o.z-p.z,o.y-p.y)<9);
export function exposure(sky,s){
 const c=s.journey.world50?.six;
 return {rain:Math.round(sky.rain*100),wind:Math.round(sky.wind||0),temp:Math.round(sky.wx?.temp??c?.temp??0),event:c?.left?c.event:'',pressure:Math.floor(c?.pressure194||0)};
}
export function spring194(){
 const v=summit();if(!v)return;
 const x=v.x-36,z=v.z+22;
 return {x,z,name:'♨ Heisse Quelle'};
}
export function journal194(j,p,day){
 const log=j.log194??=[];
 const name=zone(p.x,p.z).name;
 const key=Math.floor(p.x/500)+','+Math.floor(p.z/500);
 if(log.length<80&&!log.some(l=>l.key===key))log.push({key,name,x:Math.round(p.x),z:Math.round(p.z),day});
}
export function radar194(g,p,six,sky,u,v,s){
 g.save();
 const front=six?.left&&six.front15;
 const spot=(x,z,r,color)=>{
  const a=u(x),b=v(z),d=Math.min(1500,Math.max(4,s*r));
  const fill=g.createRadialGradient(a,b,0,a,b,d);fill.addColorStop(0,color);fill.addColorStop(1,'transparent');
  g.fillStyle=fill;g.fillRect(a-d,b-d,d*2,d*2);
 };
 if(sky.rain>.03)spot(p.x,p.z,250,'rgba(55,145,255,'+(.25+.5*sky.rain)+')');
 if(front)spot(front.x,front.z,85,'#ff873ad0');
 const vent=crater15();if(vent)spot(vent.x,vent.z,70,'#ff3b12df');
 g.restore();
}
export function waypoint194(target,actions){
 const d=document.createElement('dialog');d.className='field194';
 d.innerHTML='<h2>Wegpunkt hinzufügen</h2><p>Alle Mitspieler sehen die gemeinsame Route.</p><select aria-label="Symbol"></select> <input maxlength="24" placeholder="Name"><footer><button>Abbrechen</button> <button>Hinzufügen</button></footer>';
 const select=d.querySelector('select');for(const s of symbols)select.add(new Option(s));
 document.body.append(d);d.onkeydown=e=>e.stopPropagation();d.onclose=()=>d.remove();
 d.querySelector('button').onclick=()=>d.close();
 d.querySelector('button:last-child').onclick=()=>{actions.pin({x:target.x,z:target.z,name:d.querySelector('input').value,symbol:select.value});d.close()};
 d.showModal();d.querySelector('input').focus();
}
export function fieldPanel194(ctx){
 const {s,p,sky,tools,nav,atlas,build,view,toast}=ctx;
 const d=document.createElement('dialog');d.className='field194';
 document.body.append(d);d.onkeydown=e=>e.stopPropagation();d.onclose=()=>d.remove();
 const text=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;d.append(e);return e};
 const button=(t,f)=>{const b=text('button',t);b.onclick=f;return b};
 const go=f=>()=>{d.close();f()};
 const j=s.journey,c=j.world50?.six,wx=exposure(sky,s),v=crater15(),lab=near194(s,p,'lab194');
 button('Schliessen ×',go(()=>{})).style.float='right';text('h2','Expedition');
 text('p',zone(p.x,p.z).name+' · '+Math.round(p.y)+' m · '+(wx.event||sky.front?.name||'Ruhig'));
 button('Karte & Route',go(atlas));button('Ausrüstung bauen',go(build));
 text('h3','Minikarte · Radius');
 for(const r of [40,75,112])button((tools.radius===r?'✓ ':'')+r+' m',()=>{tools.radius=r;localStorage.setItem('vszs-radius194',r);d.close()});
 text('h3','Ausrüstung');
 for(const [k,label] of [['glass','Fernglas'],['drone','Drohnenkamera'],['rope','Kletterseil']]){
  const needs=k==='drone'&&!lab&&!near194(s,p,'drone194')?'Drohnenplatz oder Forschungsstation in 9 m':k==='rope'&&!near194(s,p,'rope194')?'Seilanker in 9 m':'';
  button((tools.mode===k?'Beenden · ':'')+label,go(()=>{
   if(needs&&(!s.creative||k==='rope')&&tools.mode!==k)return toast('Benötigt '+needs);
   view(k);
  }));
 }
 text('p','Das Fernglas folgt deiner Blickrichtung. Die Drohne kreist über deinem Standort. Der Seilanker hilft beim Aufstieg in seiner Nähe.');
 text('h3','Messwerte');
 text('p',lab||near194(s,p,'weather194')||s.creative?wx.temp+' °C · Wind '+wx.wind+' km/h · Niederschlag '+wx.rain+' % · Gezeiten '+Math.round(tide194(sky.time)*100)+' cm':'Für Messwerte Wetterstation oder Forschungsstation bauen.');
 if(v){
  text('p',lab||near194(s,p,'quake194')||s.creative?v.name+' · Magmadruck '+wx.pressure+' % · '+(strength194(c)?'Ausbruch Stufe '+strength194(c):c?.hazards?'Überwachung aktiv':'Naturgefahren aus'):'Für den Magmadruck Seismograf oder Forschungsstation bauen.');
  const spring=spring194();if(spring)button(spring.name,go(()=>nav.go(spring)));
 }
 text('h3','Gemeinsame Route');
 text('p','Auf der Karte ein Ziel antippen und „+ Punkt“ wählen. Die Spielleitung kann Punkte entfernen.');
 (j.route194||[]).forEach((o,i)=>{
  const row=text('div','');const b=button((i+1)+' · '+o.name,go(()=>nav.go(o)));row.append(b);
  if(ctx.host)row.append(button('×',()=>{ctx.pin({remove:o.id});row.remove()}));
 });
 text('h3','Reisetagebuch · Entdeckte Gebiete');
 for(const l of [...(j.log194||[])].reverse())button(l.name+' · Tag '+l.day+' · '+Math.round(Math.hypot(l.x-p.x,l.z-p.z))+' m',go(()=>nav.go(l)));
 d.showModal();
}
