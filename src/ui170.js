import {life,at,car,cook,perish} from './life170.js';
import {heavy} from './build170.js';
import {mineView} from './shaft170.js';
import {material} from './systems.js';
import {plot} from './projects.js';
import {ITEMS} from './data.js';
const name=k=>ITEMS[k]?.name||k;
export function panel170(b,{s,w,p,act,coop,pouch,studio}){
 const d=document.createElement('dialog'),pos=p.pos,kind=b?.def.base||b?.type;
 d.id='desk162';document.body.append(d);
 let stop,tab='Ort',feedback='';
 d.onclose=()=>{stop?.();d.remove()};
 function el(tag,text,cb){const e=document.createElement(tag);e.textContent=text;if(cb)e.onclick=cb;d.append(e);return e}
 const btn=(t,f)=>el('button',t,f),line=t=>el('p',t),title=t=>el('h3',t);
 function action(label,op,args={}){
  btn(label,()=>{
   feedback=act({a:'life170',id:b?.id,op,...args})||'';
   if(coop.isGuest)setTimeout(()=>{if(d.open)draw()},550);else draw();
  })
 }
 function draw(){
  d.replaceChildren();
  btn('× Schliessen',()=>d.close()).className='exit';
  el('small','LUMA   /   17.0');el('h2',b?.def.name||'Entdecken');
  if(feedback)line(feedback);
  if(kind==='schacht170')return;
  const u=life(s),c=s.journey.company,host=!coop.isGuest;
  function news(){
   title('Tagesbericht');
   const city=s.journey.district;
   line((city?.sites?.length||0)+' Bauprojekte · '+(city?.sites?.reduce((n,b)=>n+(b.families?.length||0),0)||0)+' Familien · '+(c?.cash||0)+' Firmentaler');
   for(const t of (s.journey.world50?.six?.news||[]).slice(0,5))line(t);
   if(u.jobs.length)line(u.jobs.length+' offene Lieferaufträge');
  }
  if(kind==='ofen170'){
   line(w.hasElec(b)?'Elektrobetrieb':'Pro Portion zusätzlich 1 Holz');
   for(const k in cook)action(name(k)+' · '+Object.keys(cook[k]).map(name).join(' + '),'cook',{k});
   return;
  }
  if(kind==='wasch170'){line('Strom und eine Wasserkanne erforderlich.');return action('Anzug waschen','wash')}
  if(kind==='kuehl170'){
   line('Zum Einlagern wird Strom benötigt.');
   for(const k of perish){
    if(!s.inv[k]&&!b.store[k])continue;
    title(name(k));if(s.inv[k])action('Einlagern · '+s.inv[k],'cool',{k});
    if(b.store[k])action('Entnehmen · '+b.store[k],'fetch',{k});
   }
   return;
  }
  if(b&&!s.creative&&!w.hasElec(b))return line('Stromanschluss fehlt.');
  if(kind==='tv170')return news();
  for(const k of ['Ort','Fuhrpark','Firma','Bauen','Material'])btn((tab===k?'● ':'')+k,()=>{tab=k;feedback='';draw()});
  if(tab==='Ort'){
   const trees=w.nodesNear('baum',pos.x,pos.z,5).filter(n=>n.amount&&!n.map14&&!n.covered70&&Math.hypot(pos.x-n.x,pos.z-n.z)<=4);
   title('Baumernte');
   if(trees.some(n=>n.tropical))line('Liane · W/S schwingen, Leertaste hoch, Q runter, E loslassen.');
   if(trees.length&&trees.every(n=>u.trees[n.idx]>u.clock))line('Die nächste Ernte wächst nach.');
   if(!trees.length)line('Geh bis auf vier Meter an einen Baum heran.');
   for(const n of trees){
    if(!(u.trees[n.idx]>u.clock))action(n.idx%7===0?'Honig sammeln':'Früchte pflücken','harvest',{id:n.idx});
    if(n.tropical&&!p.vehicle&&!p.passenger&&!p.gondola15)btn('Liane greifen',()=>{
     p.vine170={x:n.x+.5,z:n.z+.5,y:n.obj.position.y+6,angle:0,speed:.7,length:4,face:p.face};d.close();
    });
   }
   news();line('Umschalt + U öffnet dieses Menü. Geräte und Grubeneingänge bedienst du mit E.');
  }else if(tab==='Fuhrpark'){
   line('In der Nähe deines Stellplatzes kannst du Fahrzeuge warten. Kran und Stapler können Kisten umladen. Im Bagger gräbst du mit F.');
   for(const v of w.buildings){
    if(!v.def.vehicle||!at(v,pos)&&p.garage!==v)continue;
    const a=car(s,v.id),id=v.id;
    title(v.def.name+' · Tank '+Math.floor(a.fuel)+' % · Verschleiss '+Math.floor(a.wear)+' %');
    if(a.fuel<100)action('1 Treibstoff','fuel',{id});
    if(a.wear>0)action('1 Ersatzteil','fix',{id});
    if(!heavy.includes(v.type))continue;
    if(a.cargo)line(a.cargo.n+' × '+name(a.cargo.k));
    for(const t of w.buildings){
     if(!at(t,pos,v.type==='kran170'?9:t.def.vehicle?6:4))continue;
     const other=t.id;
     if(v.type==='tankwagen170'&&t.def.vehicle&&t!==v)action('Betanken · '+t.def.name,'tank',{id,other});
     if(!host||t.def.kind!=='storage')continue;
     if(a.cargo)action('Abladen · '+t.x+' / '+t.z,'unload',{id,other});
     else for(const k in t.store)if(t.store[k])action('Laden · '+name(k)+' · '+t.x+' / '+t.z,'load',{id,other,k});
    }
   }
  }else if(tab==='Firma'){
   if(!c){if(host)action('Horizont gründen · 20 Taler','company',{k:'found'});else line('Der Gastgeber kann eine Firma gründen.');return}
   title(c.name+' · '+c.cash+' Taler');
   if(host){
    action('10 einzahlen','company',{k:'deposit'});
    if(c.lots[plot(pos)]){
     action('Grundstück verkaufen +10','company',{k:'sell'});
     for(const [to,a] of coop.peers)action('Baurecht · '+a.name,'rights',{to});
     action('Freigabe aufheben','rights');
    }else action('Grundstück kaufen · 12','company',{k:'buy'});
    title('Auftrag für Mitspieler · je 15 Taler');
    for(const k of ['holz','eisen','glas','brot'])action('3 × '+name(k),'order',{k});
   }
   for(const j of u.jobs){
    title('3 × '+name(j.k)+' liefern · Tasche '+(pouch()[j.k]||0));
    if(!host){
     if((pouch()[j.k]||0)<3)btn('1 aus dem Lager nehmen',()=>{
      act({a:'pocket',op:'take',k:j.k,n:1});setTimeout(()=>{if(d.open)draw()},600);
     });
     action('Abgeben · +15','work',{job:j.id});
    }
    else action('Stornieren','cancel',{job:j.id});
   }
   line('Persönlicher Lohn · '+(u.wages[coop.id]||0)+' Taler');
   action('Proviant kaufen · 5','wage');
  }else if(tab==='Bauen'){
   if(host){
    title('Architekt · verbraucht Baumaterial aus dem Lager');
    for(const [i,t] of [[0,'Gartenhaus'],[1,'Schule'],[5,'Lesesaal']])action(t+' errichten','architect',{kind:i});
   }
   btn('Maschinen entwerfen',()=>{d.close();studio()});
  }else{
   title('Werkstoffvergleich');
   const select=el('select',''),details=line('');
   for(const k of Object.keys(ITEMS).sort((a,b)=>name(a).localeCompare(name(b))))select.add(new Option(name(k),k));
   select.onchange=()=>{const m=material(select.value);details.textContent=m.group+' · Dichte '+m.density+' · Härte '+m.hard+' · Grenzwert '+m.limit+' · Leitfähigkeit '+m.conduct};
   select.value='stahl';select.onchange();
  }
 }
 draw();d.showModal();
 if(kind==='schacht170')stop=mineView(d,s,(op,dir)=>act({a:'life170',id:b.id,op,dir}));
}
