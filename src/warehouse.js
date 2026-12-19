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
 if(b.broken)return 'Defekt';
 if(b.flooded)return 'Überflutet';
 if(b.def.elec&&!world.hasElec(b))return 'Kein Strom';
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
 const targets=world.buildings.filter(b=>b.def.automatic||['producer','crafter','engine'].includes(b.def.kind));
 const rows=targets.map(b=>({b,status:machineStatus(world,b),distance:Math.round(Math.hypot(player.pos.x-b.x-.5,player.pos.z-b.z-.5))}));
 const issue=s=>/^(Fehlt|Kein Strom|Defekt|Überflutet|Ausgang voll)/.test(s);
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
   const options=recipes.filter(k=>known().includes(k)).map(k=>'<option value="'+k+'" '+(k===b.recipe?'selected':'')+'>'+ITEMS[BUILDINGS[k].makes].name+'</option>').join('');
   el.innerHTML='<header><div><small>'+status+'</small><h2>'+d.name+'</h2></div><button data-close aria-label="Schliessen">✕</button></header>'+
   (craft?'<section><label>Rezept <select>'+options+'</select></label><p>'+list(d.input)+' → 1 '+ITEMS[d.makes].name+' · '+d.time+' s</p><progress max="1" value="'+b.timer/d.time+'"></progress><p>Eingang · '+(list(b.buf)||'Leer')+'</p><small>Beim Rezeptwechsel kommen Zutaten und Produkte in den Rucksack.</small></section>':'<p>'+d.desc+'</p>')+
   '<nav>'+[1,10,'all'].map(n=>'<button data-n="'+n+'" aria-pressed="'+(n===amount)+'">'+(n==='all'?'Stapel':n+'×')+'</button>').join('')+'<button data-empty>'+(craft?'Produkte nehmen':'Alles nehmen')+'</button></nav>'+
   '<div class="shelves"><div><h3>Rucksack</h3><div class="bins" data-side="put">'+(backpack.map(v=>slot(v,'put')).join('')||'<small>'+(craft?'Keine passenden Zutaten':'Leer')+'</small>')+'</div></div>'+
   '<div><h3>'+(craft?'Ausgang':'Lager')+'</h3><div class="bins" data-side="get">'+(stored.map(v=>slot(v,'get')).join('')||'<small>Leer</small>')+'</div></div></div><footer>Antippen oder auf die andere Seite ziehen · Esc schliesst</footer>';
   el.querySelectorAll('.bins').forEach((o,i)=>o.scrollTop=offsets[i]||0);
 }
 el.onclick=e=>{
   const btn=e.target.closest('button');if(!btn)return;
   const data=btn.dataset;
   if(btn.hasAttribute('data-close'))el.close();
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
