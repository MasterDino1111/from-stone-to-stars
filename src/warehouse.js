import {BUILDINGS,ITEMS} from './data.js';
import {ITEM_ICONS} from './visuals.js';
import {recipes} from './automation.js';

export const accessible=b=>!!b&&(b.def.program||b.def.kind==='storage'&&b.type!=='verkauf');
const counts=o=>Object.entries(o).filter(([k,n])=>Object.hasOwn(ITEMS,k)&&n>0);
const list=o=>counts(o).map(([k,n])=>n+' '+ITEMS[k].name).join(' + ');

export function transfer(world,b,inv,a,known){
 if(!accessible(b)||b.broken)return false;
 if(a.op==='recipe')return known.includes(a.recipe)&&world.changeRecipe(b,a.recipe,inv);
 if(!['put','get','empty'].includes(a.op)||![1,10,'all'].includes(a.n))return false;
 const put=a.op==='put',takeAll=a.op==='empty';
 if(!takeAll&&!Object.hasOwn(ITEMS,a.k))return false;
 if(b.def.program&&!put){
   if(!b.out.length||!takeAll&&a.k!==b.def.makes)return false;
   const amount=takeAll||a.n==='all'?b.out.length:Math.min(a.n,b.out.length);
   inv[b.def.makes]=(inv[b.def.makes]||0)+amount;b.out.splice(0,amount);return true;
 }
 const local=b.def.program?b.buf:b.store;
 const src=put?inv:local,dst=put?local:inv;
 let moved=false;
 for(const [k,v] of counts(src)){
   if(!takeAll&&k!==a.k)continue;
   const limit=b.def.program?(b.def.input[k]||0)*5-(local[k]||0):Infinity;
   const n=Math.min(v,takeAll||a.n==='all'?v:a.n,limit);
   if(n>0){src[k]-=n;dst[k]=(dst[k]||0)+n;moved=true;}
 }
 return moved;
}

export function machineStatus(world,b){
 if(b.labStop)return 'Prozessrechner hat abgeschaltet';
 if(b.broken)return 'Defekt';
 if(b.flooded)return 'Überflutet';
 if(b.paused)return 'Durch Schalter gestoppt';
 if(b.def.elec&&!world.hasElec(b))return b.overload?'Netz überlastet':'Kein Strom';
 if(b.type==='akku')return Math.round((b.charge||0)/3)+' % · '+(b.working?(world.daylight>.2?'Lädt':'Entlädt'):'Bereit');
 if((b.type==='generator'||b.type==='reaktor')&&b.timer>0)return Math.ceil(b.timer)+' s Strom';
 if(b.type==='bauport')return (b.jobsLeft??b.jobs?.length??0)+' offen · '+(b.problem|| (b.flight?'Baut':'Bauplan mit V'));
 if(['lieferbox','bestelllager'].includes(b.type)&&b.rule&&b.rule.op!=='off')return ITEMS[b.rule.k].name+' bis '+b.rule.n+' · '+(b.problem||(b.flight||b.ride?'Unterwegs':'Bereit'));
 if(b.type==='logik'&&(!b.rule||b.rule.op==='off'))return 'Keine Regel aktiv';
 if(b.problem)return b.problem;
 if(b.ride)return 'Zug unterwegs';
 if(b.out.length>=5)return 'Ausgang voll';
 if(b.trip)return b.trip.progress<1?'Unterwegs':'Rückweg';
 if(b.def.input){
   const missing=Object.entries(b.def.input).filter(([k,n])=>(b.buf[k]||0)<n).map(([k])=>ITEMS[k].name);
   if(missing.length)return 'Fehlt · '+missing.join(', ');
 }
 if(b.def.reserve&&counts(b.store).some(([,n])=>n>b.def.reserve)){
   const dst=world.at(...world.outTile(b));
   if(!dst||!counts(b.store).some(([k,n])=>n>b.def.reserve&&world.accepts(dst,k)))return 'Ausgang voll';
 }
 if(b.def.reserve)return 'Reserve · 10 je Sorte';
 if(b.def.kind==='service')return 'Bereit';
 if(b.def.kind==='storage')return counts(b.store).length?'Ware im Lager':'Leer';
 if(b.def.kind==='inserter')return b.swing>0?'Transport':'Wartet';
 return b.working?'In Betrieb':'Wartet';
}

export function dashboard(el,world,player){
 const targets=world.buildings.filter(b=>(b.def.industrial&&b.type!=='rohr')||b.def.automatic||['producer','crafter','engine'].includes(b.def.kind));
 const rows=targets.map(b=>({b,status:machineStatus(world,b),distance:Math.round(Math.hypot(player.pos.x-b.x-.5,player.pos.z-b.z-.5))}));
 const issue=s=>/^(Fehlt|Kein Strom|Netz überlastet|Defekt|Überflutet|Ausgang voll|Gleis zum Ziel fehlt|Rohr fehlt)/.test(s);
 rows.sort((a,b)=>Number(issue(b.status))-Number(issue(a.status))||a.distance-b.distance);
 el.innerHTML='<strong>Fabrik · '+rows.length+(rows.length===1?' Maschine':' Maschinen')+' · '+rows.filter(r=>issue(r.status)).length+' mit Handlungsbedarf</strong>'+
 rows.map(({b,status,distance})=>'<div class="line"><span>'+b.def.name+' <small>'+distance+' m · '+b.x+' / '+b.z+'</small></span><b class="'+(issue(status)?'warn':'')+'">'+status+'</b></div>').join('');
}

export function warehouse({building:b,world,player,inv,known,act,toast}){
 const el=document.getElementById('warehouse');
 if(el.open)return;
 b.open=true;
 let amount=1,last='',dragging=false;
 const craft=b.def.program;
 const send=(op,k,recipe,n=amount)=>{act({a:'warehouse',id:b.id,op,k,recipe,n});draw();};
 const slot=([k,n],op)=>'<button draggable="true" data-op="'+op+'" data-item="'+k+'" title="'+(op==='get'?'Entnehmen':'Einlagern')+'"><i>'+ (ITEM_ICONS[k]||'◆')+'</i><b>'+n+'</b><span>'+ITEMS[k].name+'</span></button>';
 function draw(){
   if(!el.open||dragging)return;
   if(world.byId(b.id)!==b||Math.hypot(player.pos.x-b.x-.5,player.pos.z-b.z-.5)>5||b.broken){el.close();return;}
   const d=b.def,stock=craft?{[d.makes]:b.out.length}:b.store;
   const status=machineStatus(world,b);
   const key=JSON.stringify([inv,stock,b.recipe,b.buf,status,amount]);
   if(craft&&el.querySelector('progress'))el.querySelector('progress').value=b.timer/d.time;
   if(key===last)return;
   last=key;
   const backpack=counts(inv).filter(([k])=>!craft||d.input[k]),stored=counts(stock);
   const offsets=[...el.querySelectorAll('.bins')].map(o=>o.scrollTop);
   const options=recipes.filter(k=>known().includes(k)).sort((a,b)=>ITEMS[BUILDINGS[a].makes].name.localeCompare(ITEMS[BUILDINGS[b].makes].name,'de')).map(k=>'<option value="'+k+'" '+(k===b.recipe?'selected':'')+'>'+ITEMS[BUILDINGS[k].makes].name+(BUILDINGS[k].elec?' ⚡':'')+' · '+BUILDINGS[k].name+'</option>').join('');
   el.innerHTML='<header><div><small>'+status+'</small><h2>'+d.name+'</h2></div><button data-close aria-label="Schliessen">✕</button></header>'+
   (craft?'<section><label>Rezept <select>'+options+'</select></label><p>'+list(d.input)+' → 1 '+ITEMS[d.makes].name+' · '+d.time+' s</p><progress max="1" value="'+b.timer/d.time+'"></progress><p>Eingang · '+(list(b.buf)||'Leer')+'</p><small>Beim Rezeptwechsel kommen Zutaten und Produkte in den Rucksack.</small></section>':'<p>'+d.desc+'</p>')+
   (['lieferbox','bestelllager'].includes(b.type)?'<button data-rule>Lieferauftrag einstellen</button>':'')+
   '<nav>'+[1,10,'all'].map(n=>'<button data-n="'+n+'" aria-pressed="'+(n===amount)+'">'+(n==='all'?'Stapel':n+'×')+'</button>').join('')+'<button data-empty>'+(craft?'Produkte nehmen':'Alles nehmen')+'</button></nav>'+
   '<div class="shelves"><div><h3>Rucksack</h3><div class="bins" data-side="put">'+(backpack.map(v=>slot(v,'put')).join('')||'<small>'+(craft?'Keine passenden Zutaten':'Leer')+'</small>')+'</div></div>'+
   '<div><h3>'+(craft?'Ausgang':'Lager')+'</h3><div class="bins" data-side="get">'+(stored.map(v=>slot(v,'get')).join('')||'<small>Leer</small>')+'</div></div></div><footer>Antippen oder auf die andere Seite ziehen · Esc schliesst</footer>';
   el.querySelectorAll('.bins').forEach((o,i)=>o.scrollTop=offsets[i]||0);
 }
 el.onclick=e=>{
   const btn=e.target.closest('button');if(!btn)return;
   const data=btn.dataset;
   if(btn.hasAttribute('data-close'))el.close();
   else if(btn.hasAttribute('data-rule')){el.close();controls(b,world,act);}
   else if(data.n){amount=data.n==='all'?'all':Number(data.n);draw();}
   else if(btn.hasAttribute('data-empty'))send('empty',null,null,'all');
   else if(data.op)send(data.op,data.item,null,e.shiftKey?'all':amount);
 };
 el.onchange=e=>{if(e.target.tagName==='SELECT')send('recipe',null,e.target.value);};
 el.ondragstart=e=>{
   const slot=e.target.closest('[data-item]');if(!slot)return;
   dragging=true;e.dataTransfer.setData('text/plain',slot.dataset.op+','+slot.dataset.item);
 };
 el.ondragend=()=>{dragging=false;draw();};
 el.ondragover=e=>e.preventDefault();
 el.ondrop=e=>{
   e.preventDefault();dragging=false;
   const [op,k]=e.dataTransfer.getData('text/plain').split(','),side=e.target.closest('[data-side]')?.dataset.side;
   if(side&&side!==op)send(op,k);
 };
 el.showModal();draw();
 const clock=setInterval(draw,300);
 el.onclose=()=>{clearInterval(clock);b.open=false;el.replaceChildren();};
}

export function controls(b,world,act){
 const el=document.getElementById('controls21'),build=b.type==='bauport',delivery=['lieferbox','bestelllager'].includes(b.type);
 const r=b.rule||{k:'holz',n:20,op:'lt'};
 const jobs=b.jobsLeft??b.jobs?.length??0;
 el.innerHTML='<form><h2>'+b.def.name+'</h2><p>'+b.def.desc+'</p><strong></strong>'+
 (build?'':`<label>Ware<select name="item">${Object.entries(ITEMS).map(([k,v])=>'<option value="'+k+'">'+v.name+'</option>').join('')}</select></label>
 <label>${delivery?'Lieferung':'Maschine einschalten, wenn der Vorrat'}<select name="op"><option value="lt">${delivery?(b.type==='lieferbox'?'Rucksack auffüllen':'Lager auffüllen'):'kleiner ist als'}</option>${delivery?'':'<option value="ge">mindestens so gross ist wie</option>'}<option value="off">Aus</option></select></label>
 <label>${delivery?'Zielbestand':'Grenzwert'}<input name="qty" type="number" required min="1" max="999" value="${r.n}"></label>`)+
 '<footer><button type="button">Schliessen</button>'+(build&&!jobs?'':'<button type="submit">'+(build?'Auftrag stoppen':'Speichern')+'</button>')+'</footer></form>';
 el.querySelector('strong').textContent=machineStatus(world,b);
 const form=el.querySelector('form'),fields=form.elements;
 if(!build){fields.namedItem("item").value=r.k;fields.op.value=r.op;}
 el.querySelector('button').onclick=()=>el.close();
 form.onsubmit=e=>{
   e.preventDefault();
   act(build?{a:'cancelBuild',id:b.id}:{a:'rule',id:b.id,k:fields.namedItem("item").value,n:+fields.qty.value,op:fields.op.value});
   el.close();
 };
 el.showModal();
}
