import {ITEMS,BUILDINGS,RESEARCH,RESEARCH_NAMES} from './data.js';
import {ITEM_ICONS} from './visuals.js';
import {recipes} from './automation.js';
const routes=k=>Object.entries(BUILDINGS).filter(([,d])=>d.makes===k&&!d.program);
const item=k=>ITEMS[k].name;
const pill=(k,n='')=>'<button type="button" data-key="'+k+'">'+(ITEM_ICONS[k]||'◆')+' '+n+' '+item(k)+'</button>';
export function manual(inv,id,n,known){
 const d=BUILDINGS[id];
 if(!recipes.includes(id)||!known.includes(id)||!d?.input||d.elec||!Number.isInteger(n)||n<1||n>100)return false;
 const cost=Object.entries(d.input);
 if(cost.some(([k,v])=>!(inv[k]>=n*v)))return false;
 for(const [k,v] of cost)inv[k]-=n*v;
 inv[d.makes]=(inv[d.makes]||0)+n;
 return true;
}
export function planMaterials(id,n,inv,known){
 const left={...inv},need={},steps={};
 function visit(key,amount,path){
   const use=Math.min(left[key]||0,amount);
   left[key]=(left[key]||0)-use;amount-=use;
   if(!amount)return;
   const route=routes(key).find(([i,d])=>known.includes(i)&&d.input&&!path.includes(i));
   if(!route){need[key]=(need[key]||0)+amount;return;}
   const [i,d]=route;
   for(const [k,v] of Object.entries(d.input))visit(k,amount*v,[...path,i]);
   steps[key]=(steps[key]||0)+amount;
 }
 for(const [k,v] of Object.entries(BUILDINGS[id].input||{}))visit(k,n*v,[id]);
 return {need,steps};
}
const pills=obj=>Object.entries(obj).map(([k,v])=>pill(k,v+' ×')).join(' ')||'Alles vorhanden';
export function openBook({world,state,known,act,villagers,guest,save,initial,coop,pouch}){
 const el=document.getElementById('factoryBook');
 if(el.open)return;
 const inv=state.inv;
 let key=initial||'tuch',n=1,tab='recipes',last='';
 el.innerHTML=`<header><h2>Werkstatt</h2><button data-tab="recipes">Rezepte</button><button data-tab="grid">Strom</button><button data-tab="town">Dorf</button><button data-tab="team">Tasche</button><button data-close aria-label="Schliessen">✕</button></header>
 <div class="layout"><aside><input type="search" placeholder="Ware oder Maschine suchen" aria-label="Suchen"><select aria-label="Kategorie"></select><nav></nav></aside><article></article></div>`;
 const $=s=>el.querySelector(s),article=$('article'),cat=$('select'),search=$('input');
 const items=Object.keys(ITEMS).sort((a,b)=>item(a).localeCompare(item(b),'de'));
 const groups=new Set(items.map(k=>ITEMS[k].category||'Grundsortiment'));
 cat.innerHTML='<option value="">Alle '+items.length+' Waren</option><option>Im Rucksack</option>'+[...groups].map(g=>'<option>'+g+'</option>').join('');
 const locations=new Map(items.map(k=>[k,routes(k)]));
 function list(){
   const q=search.value.toLowerCase().trim();
   $('nav').innerHTML=items.filter(k=>(!cat.value||(cat.value==='Im Rucksack'?inv[k]>0:cat.value===(ITEMS[k].category||'Grundsortiment')))&&[item(k),...locations.get(k).map(([,d])=>d.name)].join(' ').toLowerCase().includes(q)).map(k=>'<button data-key="'+k+'" aria-pressed="'+(k===key)+'"><span>'+ (ITEM_ICONS[k]||'◆')+' '+item(k)+'</span><b>'+(inv[k]||0)+'</b></button>').join('')||'<p>Keine Treffer</p>';
 }
 function draw(){
   const open=known();
   for(const button of el.querySelectorAll('[data-tab]'))button.setAttribute('aria-pressed',button.dataset.tab===tab);
   $('aside').hidden=tab!=='recipes';$('.layout').classList.toggle('single',tab!=='recipes');
   if(tab==='team'){
     const bag=pouch(),peers=[...coop.peers];
     article.innerHTML='<h2>Meine Tasche</h2><p>Für diese Runde zurücklegen oder an Mitspieler übergeben. Beim Verlassen und beim Laden gehen diese Waren ins gemeinsame Inventar zurück.</p><label>Übergabe an <select id="receiver"></select></label><h3>Persönlich</h3><div id="mine"></div><h3>Gemeinsam</h3><div id="stock"></div>';
     for(const [id,p] of peers)$('#receiver').add(new Option(p.name,id));
     for(const [src,el,op] of [[bag,$('#mine'),'give'],[inv,$('#stock'),'take']]){
       el.innerHTML=Object.entries(src).filter(([k,v])=>v>0&&Object.hasOwn(ITEMS,k)).map(([k,v])=>'<p>'+v+' × '+item(k)+' <button data-op="'+op+'" data-ware="'+k+'">'+(op==='give'?'Zurücklegen':'Einstecken')+'</button>'+(op==='give'&&peers.length?' <button data-op="pass" data-ware="'+k+'">Übergeben</button>':'')+'</p>').join('')||'Leer';
     }
     return;
   }
   if(tab==='grid'){
     const lines=world.net().circuits;
     article.innerHTML='<h2>Stromnetze</h2><p>Bei Überlast warten neuere Maschinen zuerst. Verbinde Stromquellen über Masten oder ergänze einen Generator.</p>'+
     lines.map((g,i)=>`<section><b>Netz ${i+1} · ${g.load} / ${g.capacity} kW</b><progress value="${g.load}" max="${g.capacity||1}"></progress>Bedarf ${g.demand} kW · ${g.off} abgeschaltet</section>`).join('')+
     (!lines.length?'<p>Keine aktive Stromquelle.</p>':'')+world.buildings.filter(b=>b.overload).map(b=>'<p>'+b.def.name+' · '+b.x+' / '+b.z+'</p>').join('');
     return;
   }
   if(tab==='town'){
     const jobs=world.buildings.filter(b=>['producer','crafter'].includes(b.def.kind));
     article.innerHTML='<h2>Dorfverwaltung</h2><p>'+(villagers.count>=12?'Stadt':villagers.count>=6?'Dorf':'Siedlung')+' · '+villagers.count+' Bewohner · Brotpreis '+(inv.brot<villagers.count?4:inv.brot>villagers.count*2?2:3)+' Taler</p><p>Fachkräfte verdienen doppelt an passenden Maschinen. Bei Hunger suchen Bewohner zuerst Arbeit in der Lebensmittelproduktion.</p><p>Höhere Steuern senken die Zufriedenheit. Arbeitsplätze steigern die Produktion. '+(guest?'Die Spielleitung verwaltet die Zuteilung.':'')+'</p><label>Taler pro Person und Tag <select id="levy">'+[0,1,2,3,4,5,6].map(v=>'<option '+(v===(state.levy??3)?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
      (villagers.list.map((v,i)=>'<section><strong>'+v.name+' · '+v.prof+'</strong> · '+(v.job?.def.name||'Unterwegs')+'<p>Haus '+v.hut.x+' / '+v.hut.z+' · '+(v.wallet||0)+' Taler</p><select data-resident="'+i+'"><option value="">Automatisch</option>'+jobs.map(b=>'<option value="'+b.id+'" '+(state.duties?.[v.hut.id+'-'+v.k]===b.id?'selected':'')+'>'+b.def.name+' · '+b.x+' / '+b.z+'</option>').join('')+'</select></section>').join('')||'<p>Baue eine Steinhütte für die ersten beiden Bewohner.</p>');
     for(const s of article.querySelectorAll('select'))s.disabled=guest;
     return;
   }
   list();
   article.innerHTML=`<small>${ITEMS[key].category||'Grundsortiment'} · ${inv[key]||0} im Rucksack</small><h2>${item(key)}</h2><div>Menge ${[1,5,10,50].map(v=>'<button data-num="'+v+'" aria-pressed="'+(n===v)+'">'+v+'</button>').join(' ')}</div>`+
   locations.get(key).map(([id,d])=>{
     const tech=RESEARCH.find(r=>r.unlocks.includes(id)),locked=!open.includes(id),plan=planMaterials(id,n,inv,open);
     const ready=d.input&&Object.entries(d.input).every(([k,v])=>inv[k]>=v*n);
     return `<section><strong>${d.name}</strong> · ${n*d.time} s ${d.elec?'· ⚡ Strom':''}
       ${locked?'<p class="miss">Forschung · '+(RESEARCH_NAMES[tech?.id]||tech?.id||'gesperrt')+'</p>':''}
       ${d.input?'<p>'+pills(Object.fromEntries(Object.entries(d.input).map(([k,v])=>[k,v*n])))+'</p>':'<p>'+d.desc+'</p>'}
       ${d.input?'<small>Fehlende Ausgangsstoffe</small><p>'+pills(plan.need)+'</p>':''}
       ${Object.keys(plan.steps).length?'<small>Zwischenschritte</small><p>'+pills(plan.steps)+'</p>':''}
       ${d.dedicated?'<small>Nur an dieser Maschine · Baumenü → Präzisionsbau</small>':''}
       ${!locked&&recipes.includes(id)?'<small>Crafter · Rezept mit E wählen</small>':''}
       ${!locked&&recipes.includes(id)&&!d.elec?'<p><button data-craft="'+id+'" '+(ready?'':'disabled')+'>Von Hand herstellen × '+n+'</button></p>':''}</section>`;
   }).join('')+'<h3>Weiterverarbeitung</h3>'+[...new Set(Object.values(BUILDINGS).filter(d=>d.input?.[key]&&d.makes&&!d.program).map(d=>d.makes))].map(k=>pill(k)).join(' ')+
   '<p>'+Object.values(BUILDINGS).filter(d=>d.cost?.[key]&&!d.custom).map(d=>d.name.replace(/[<>&]/g,'')).join(' · ')+'</p>';
 }
 search.oninput=cat.onchange=list;
 el.onclick=e=>{
   const btn=e.target.closest('button');if(!btn)return;
   const d=btn.dataset;
   if(btn.hasAttribute('data-close'))return el.close();
   if(d.op)act({a:'pocket',op:d.op,k:d.ware,n:1,to:$('#receiver').value});
   if(d.tab)tab=d.tab;
   if(d.key){key=d.key;article.scrollTop=0;}
   if(d.num)n=Number(d.num);
   if(d.craft)act({a:'manual',id:d.craft,n});
   draw();
 };
 article.onchange=e=>{
   if(guest||tab!=='town')return;
   if(e.target.id==='levy')state.levy=Number(e.target.value);
   else{
     const v=villagers.list[e.target.dataset.resident];if(!v)return;
     (state.duties??={})[v.hut.id+'-'+v.k]=Number(e.target.value);v.t=0;
   }
   save();
 };
 draw();el.showModal();
 const timer=setInterval(()=>{
   if(!el.open){clearInterval(timer);return;}
   const s=JSON.stringify([inv,pouch()]);
   if(tab==='grid'||(tab==='recipes'||tab==='team')&&last!==s){last=s;draw();}
 },800);
}
