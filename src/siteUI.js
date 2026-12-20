import {BUILDINGS,ITEMS} from './data.js';
import {height} from './terrain.js';
import {report,sourceFor,bearing} from './monitor.js';
import {survey,alternative} from './projects.js';
import './site.css';

const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const options=map=>Object.entries(map).map(([k,v])=>'<option value="'+k+'">'+safe(v)+'</option>').join('');
const rows=['wand','steinwand','boden','steinboden','wasserleitung','ogboden'];
const types={...Object.fromEntries(rows.map(k=>[k,BUILDINGS[k].name])),kanal:'Wasserkanal',damm:'Erdwall',stollen:'Stollen'};
function plot(canvas,w,r,a){
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 ctx.fillStyle='#071922';ctx.fillRect(0,0,W,H);
 if(!r.pts.length)return;
 const offset=a.op==='row'?.5:0,points=[[r.x,r.z],...r.pts],xs=points.map(q=>q[0]),zs=points.map(q=>q[1]);
 const mx=(Math.min(...xs)+Math.max(...xs))/2+offset,mz=(Math.min(...zs)+Math.max(...zs))/2+offset;
 const scale=Math.min(40,W/(Math.max(...xs)-Math.min(...xs)+5),H/(Math.max(...zs)-Math.min(...zs)+5));
 const X=x=>W/2+(x-mx)*scale,Z=z=>H/2+(z-mz)*scale;
 for(let x=Math.floor(mx-W/2/scale);x<mx+W/2/scale;x++)for(let z=Math.floor(mz-H/2/scale);z<mz+H/2/scale;z++){
   const h=height(x+.5,z+.5),site=w.at(x,z)||w.deckAt(x,z)||w.roofs.has(x+','+z);
   ctx.fillStyle=site?'#95795b':w.nodeTiles.get(x+','+z)?.amount?'#43795c':h<=0?'#215e82':h>3?'#3a5054':'#1f413d';
   ctx.fillRect(X(x),Z(z),scale-1,scale-1);
 }
 for(const [x,z] of r.pts){
   const bad=r.blocked.some(([u,v])=>u===x&&v===z),k=scale*.8;
   ctx.fillStyle=bad?'#ff826c':'#6ce1bc';ctx.fillRect(X(x+offset)-k/2,Z(z+offset)-k/2,k,k);
   if(bad){ctx.fillStyle='#4b1515';ctx.font='bold '+Math.max(8,k)+'px sans-serif';ctx.textAlign='center';ctx.fillText('×',X(x+offset),Z(z+offset)+k*.3);}
 }
 ctx.beginPath();ctx.arc(X(r.x+offset),Z(r.z+offset),Math.min(12,scale*.5),0,Math.PI*2);ctx.fillStyle='#ffd477';ctx.fill();
 ctx.textAlign='left';ctx.fillStyle='#f1ffff';ctx.font='bold 22px sans-serif';ctx.fillText('↑ N',14,27);
}
export function planner(el,s,w,p,guest,execute,known){
 el.innerHTML='<div class="siteGrid"><div><label>Vorhaben<select id="rowType">'+options(types)+'</select></label><div class="siteFields"><label>Richtung<select id="rowDir">'+options(['Osten','Süden','Westen','Norden'])+'</select></label><label>Meter<input id="metres" type="number" min="1" max="24" value="4"></label></div><div id="bill35"></div><button id="commit35"></button></div><div><canvas id="map35" width="512" height="336" aria-label="Baufelder von oben"></canvas><div class="mapKey">● Start &nbsp; <span>■ Geplant</span> &nbsp; <em>× Blockiert</em></div><div id="check35" role="status"></div></div></div>';
 const q=id=>el.querySelector('#'+id),btn=q('commit35'),info=q('check35');
 let token,armed=false;
 function read(){
   const type=q('rowType').value;
   const a={type,op:rows.includes(type)?'row':type,n:+q('metres').value,dir:+q('rowDir').value};
   const r=survey(s,w,p.pos,a,known());
   return {a,r,signature:JSON.stringify([a,r.pts,r.error])};
 }
 function draw(){
   const {a,r,signature}=read();token=signature;armed=false;
   el.closest('dialog').querySelector('output').textContent='';
   plot(q('map35'),w,r,a);
   const cost=Object.entries(r.bill).map(([k,n])=>'<div class="'+(!s.creative&&(s.inv[k]||0)<n?'low35':'')+'">'+safe(ITEMS[k].name)+' <b>'+n+'</b> · Vorrat '+(s.inv[k]||0)+'</div>').join('');
   q('bill35').innerHTML=(s.creative?'Kreativmodus · kostenlos':cost||'Kein Material nötig')+(r.earth?'<div>+ '+r.earth+' Erde</div>':'');
   const end=r.pts.at(a.op==='row'?-1:-2);
   info.textContent=r.error||(end?'Ziel '+end[0]+' / '+end[1]+(a.op==='row'?'':' · Boden wird dauerhaft verändert.'):'');
   if(r.blocked.length){
     const alt=alternative(s,w,p.pos,a,known());
     if(alt!==null){
       const suggestion=document.createElement('button');
       suggestion.textContent='Freie Richtung · '+q('rowDir').options[alt].text;
       suggestion.onclick=()=>{q('rowDir').value=alt;draw();};
       info.append(document.createElement('br'),suggestion);
     }
   }
   btn.disabled=!!r.error||guest;btn.textContent=guest?'Nur Spielleitung':r.error?'Plan prüfen':a.op==='row'?'Reihe bauen':'Gelände prüfen';
 }
 el.oninput=draw;
 btn.onclick=()=>{
   const {a,r,signature}=read();
   if(signature!==token||r.error){draw();return;}
   if(a.op!=='row'&&!armed){armed=true;btn.textContent='Jetzt dauerhaft umformen';return;}
   const result=execute(a);draw();
   const notice=el.closest('dialog').querySelector('output');
   notice.textContent=result;
   if(result==='Gelände umgebaut.')info.textContent='Fertig · '+types[a.op]+' · '+a.n+' m';
 };
 draw();
}

export function factory(el,w,s,p,guest,guide,share){
 el.innerHTML='<div class="factoryFilter"><input type="search" placeholder="Maschine oder Ware" aria-label="Fabrik durchsuchen"><select aria-label="Anlagen filtern"><option value="all">Alle</option><option value="issues">Engpässe</option><option value="active">Produktion</option></select></div><div class="factorySummary"></div><div class="plantRows"></div>';
 const list=el.querySelector('.plantRows'),search=el.querySelector('input'),mode=el.querySelector('select');
 let entries=[],limit=30,selected=null,previous='';
 function refresh(){
   if(!el.isConnected)return;
   const all=report(w,s,p.pos),q=search.value.trim().toLowerCase();
   const match=all.filter(r=>(mode.value==='all'||(mode.value==='issues'?r.priority>=2:r.qty>0))&&[r.b.def.name,r.msg,ITEMS[r.b.def.makes]?.name].join(' ').toLowerCase().includes(q));
   el.querySelector('.factorySummary').textContent=all.length+' Anlagen · '+all.filter(r=>r.priority>=2).length+' mit Engpass · '+(guest?'lokale Schätzung':'bis zu 60 Spielsekunden');
   entries=[];
   let html=match.slice(0,limit).map(r=>{
     const {b,msg,priority,bins,qty,distance,shortage}=r,top=Math.max(1,...bins);
     const target={x:b.x+b.def.size/2,z:b.z+b.def.size/2,name:b.def.name};
     const at=entries.push(target)-1;
     const bars=b.def.makes?'<span class="spark35" title="Zwölf Zeitfenster zu je 5 Sekunden">'+bins.map(n=>'<i style="height:'+Math.max(5,n*100/top)+'%"></i>').join('')+'</span>':'';
     let detail='';
     if(selected===b.id){
       detail='<div class="inspect35"><button data-go="'+at+'">Weg anzeigen</button>'+(share?'<button data-team="'+at+'">Team markieren</button>':'')+'<div>Position '+b.x+' / '+b.z+'</div>';
       for(const [k,n] of shortage){
         const src=sourceFor(w,k,p.pos,b),i=src?entries.push(src)-1:-1;
         detail+='<p>Bedarf · '+n+' × '+safe(ITEMS[k].name)+' · '+(src?'<button data-go="'+i+'">'+safe(src.name)+' · '+Math.round(src.distance)+' m'+(src.amount?' · '+src.amount+' da':' · Produktion')+' →</button>':'Keine Quelle gefunden')+'</p>';
       }
       detail+='</div>';
     }
     return '<div class="plant35"><button data-pick="'+b.id+'" aria-expanded="'+(selected===b.id)+'"><span><strong>'+safe(b.def.name)+' · '+distance+' m</strong><small class="'+(priority>=2?'low35':'')+'">'+safe(msg)+'</small></span><span>'+bars+'<small>'+(b.def.makes?qty+' × '+safe(ITEMS[b.def.makes]?.name||b.def.makes):'')+'</small></span></button>'+detail+'</div>';
   }).join('');
   if(!match.length)html='<p>Keine passenden Anlagen. Baue zum Beispiel ein Sägewerk, um dessen Produktion zu verfolgen.</p>';
   if(match.length>limit)html+='<button data-more="1">Weitere Anlagen</button>';
   if(html!==previous){previous=html;list.innerHTML=html;}
 }
 list.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const {more,pick,go,team}=b.dataset;
   if(more)limit+=30;
   if(pick)selected=selected===+pick?null:+pick;
   if(go!==undefined){guide(entries[+go]);el.closest('dialog').close();return;}
   if(team!==undefined&&share){share(entries[+team]);b.textContent='Markiert';return;}
   refresh();
 };
 search.oninput=mode.onchange=refresh;refresh();
 const tick=setInterval(()=>{if(!list.isConnected)clearInterval(tick);else if(!list.matches(':active'))refresh();},1500);
 return ()=>clearInterval(tick);
}

export function compass(){
 const btn=document.createElement('button');btn.id='compass35';btn.hidden=true;
 btn.innerHTML='<b>↑</b><span></span><small>×</small>';btn.title='Navigation beenden';document.body.append(btn);
 let target;
 const clear=()=>{target=null;btn.hidden=true;};
 btn.onclick=clear;
 return {clear,go(t){
   const hints=document.getElementById('touchHints');
   if(hints&&btn.parentNode!==hints)hints.prepend(btn);
   target=t;btn.hidden=false;
 },update(p,yaw,away,map){
   if(!target){if(map)map.destination=null;return;}
   const {angle,distance}=bearing(p,target,yaw);
   if(away){btn.hidden=true;return;}
   if(distance<2){clear();return;}
   btn.hidden=false;if(map)map.destination=target;
   btn.firstChild.style.transform='rotate('+angle+'rad)';
   const text=target.name.slice(0,22)+' · '+Math.round(distance)+' m';
   if(btn.children[1].textContent!==text)btn.children[1].textContent=text;
 }};
}
