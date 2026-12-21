import {deep,geology,loads,tile,price16,market16,routes16} from './deposits16.js';
import {properties,veins} from './minerals16.js';
import {ITEMS,BUILDINGS} from './data.js';
import './mine16.css';
const name=k=>ITEMS[k]?.name||k;
export const sale16=k=>typeof k==='string'&&(Object.hasOwn(properties,k)||veins.includes(k)||k.endsWith('16')&&Object.hasOwn(ITEMS,k)&&k!=='diesel16');
const action=(label,op,v='')=>`<button data-op="${op}" data-v="${v}">${label}</button>`;
const opts=(entries,sel)=>entries.map(([k,n])=>`<option value="${k}" ${k===sel?'selected':''}>${n}</option>`).join('');
export function mineMenu(s,p,send){
 const el=document.createElement('dialog');el.id='mine16';document.body.append(el);
 let tab=0,level=0,k='lithium',n=1,blast=false;
 el.innerHTML='<header><strong>Geologie & Industrie</strong>'+action('Schliessen ×','close')+'</header><nav></nav><section></section><footer></footer>';
 const body=el.querySelector('section');
 function paint(){
  const d=deep(s),a=d.addons,m=d.mine;
  const loc=geology(s,p.x,p.z,level*10+5);
  el.querySelector('nav').innerHTML=['Prospektion','Unter Tage','Betrieb','Handel'].map((v,i)=>`<button class="${i===tab?'on':''}" data-op="tab" data-v="${i}">${v}</button>`).join('');
  el.querySelector('footer').textContent=(d.message||'K öffnet die Schaufel · ⇧ K direkt den Seitwärtsmodus')+' · '+Math.floor(s.money||0)+' Taler';
  const levels=Array.from({length:6},(_,i)=>action((i===(tab?m?.level:level)?'● ':'')+(5+i*10)+' m',tab?'level':'probe',i)).join('');
  const view=body.scrollTop;
  if(!tab){
   body.innerHTML=`<div class="split"><div><canvas width="520" height="360"></canvas><small>Standort + · 2 m pro Feld · Norden oben</small></div><div>
   <h2>${name(loc.ore)} · ${loc.grade} %</h2><p>${loc.rock} · ${loc.left} / ${loc.total} Einheiten · ${loc.belt||'lokales Vorkommen'}</p>
   <div>${levels}</div><p>Die Bohrprobe zeigt den Standort in der gewählten Tiefe. Ein installierter Bodenscanner erweitert die Karte auf 66 × 46 m. Die Farben markieren verschiedene Adern.</p>
   ${m?action('Zum Bergwerk','tab',1):action('Schacht hier bauen · 1 Förderkorb','shaft')}
   <p>Baue nach der Stromforschung unter Schwerindustrie einen Schaufelradbagger. Führe das Bruchgestein über Steinbrecher und Erzwäsche zur Sortierung. Grabe einzelne Adern mit K ab.</p></div></div>`;
   const c=body.querySelector('canvas').getContext('2d');
   c.fillStyle='#10242d';c.fillRect(0,0,520,360);
   for(let z=-11;z<=11;z++)for(let x=-16;x<=16;x++){
    if(!a.scanner16&&Math.hypot(x,z)>2)continue;
    const site=geology(s,p.x+x*2,p.z+z*2,level*10+5);
    c.globalAlpha=site.left?.42+site.grade/170:.1;c.fillStyle=ITEMS[site.ore].color;c.fillRect(1+16*(x+16),1+16*(z+11),15,15);
   }
   c.fillStyle='white';c.globalAlpha=1;c.fillRect(257,182,15,4);c.fillRect(263,176,4,16);
   body.querySelector('canvas').onpointermove=e=>{
    const r=e.target.getBoundingClientRect(),x=Math.floor((e.clientX-r.x)/r.width*520/16)-16,z=Math.floor((e.clientY-r.y)/r.height*360/16)-11;
    if(!a.scanner16&&Math.hypot(x,z)>2)return;
    const v=geology(s,p.x+x*2,p.z+z*2,level*10+5);
    body.querySelector('small').textContent=name(v.ore)+' · '+v.grade+' % · '+v.left+' übrig · '+2*x+' m Ost / '+(-2*z)+' m Nord';
   };
  }else if(tab===1){
   if(!m){body.innerHTML='<h2>Schacht fehlt</h2>'+action('Förderkorb am Standort aufstellen','shaft');return}
   const cargo=Object.entries(m.cargo).map(([t,v])=>v+' '+name(t)).join(', ')||'leer';
   body.innerHTML=`<div class="split"><div><canvas width="520" height="390"></canvas><small>Blau · Wasser　Gold · Aufzug　Grün · Stütze</small></div><div>
    <h2>Sohle ${m.level+1} · ${m.level*10+5} m</h2>${levels}
    <p>Luft ${Math.floor(m.air)} % · Wasser ${Math.floor(m.water)} %<br>Fracht · ${cargo}</p>
    ${[0,1,2,3].map((v,i)=>action(['Ost →','Süd ↓','West ←','Nord ↑'][i],'dir',v)).join('')}
    <p>WASD oder Pfeile zum Gehen und Abbauen. Sichere tiefe Gänge alle drei Felder mit Stützen. Lüfter und Pumpen unter Betrieb installieren.</p>
    ${action('Stütze setzen','support')}${action(blast?'Felsbrecher bereit':'Felsbrecher wählen','blastMode')}
    ${action('Zurückholen','return')}${action('Entladen','unload')}${action('Gleise legen','rail')}${action('Bahn fahren','train')}
    <p>${d.warning||''}</p></div></div>`;
   const c=body.querySelector('canvas').getContext('2d');
   c.fillStyle='#07121c';c.fillRect(0,0,520,390);
   for(let j=-6;j<=6;j++)for(let i=-8;i<=8;i++){
    const x=m.i+i,z=m.j+j,t=tile(m,x,z),u=260+i*31,v=195+j*31;
    const rock=t==='wall',lift=t==='lift';
    c.globalAlpha=Math.max(.06,1-Math.hypot(i,j)/(a.lampe16?14:6));
    c.fillStyle=({edge:'#060b12',floor:'#55646b',post:'#488775',cave:'#304453',lift:'#e9a93c',wall:'#705543',lake:'#157eae',rubble:'#a34a32'})[t];
    c.fillRect(u-15,v-15,30,30);c.fillStyle='#0005';c.fillRect(u-15,v+7,30,8);
    if(rock){c.fillStyle=ITEMS[geology(s,m.x+x*2,m.z+z*2,m.level*10+5).ore].color;c.fillRect(u-8,v-7,8,4);c.fillRect(u+3,v-2,5,6)}
    if(t==='post'||lift){c.fillStyle='#fed';c.fillRect(u-12,v-10,24,4);for(const sign of [-1,1])c.fillRect(u-2+9*sign,v-8,4,18)}
   }
   c.globalAlpha=1;c.fillStyle='#58ecff';c.beginPath();c.arc(260,195,10,0,Math.PI*2);c.fill();c.fillStyle='#123849';c.fillRect(252,191,16,6);
  }else if(tab===2){
   const machines=Object.values(d.wear);
   body.innerHTML=`<h2>Netz ${d.load||0} / ${12+10*(a.leitung16||0)+(d.energy>d.clock?18:0)} · Gewässerbelastung ${Math.round(d.pollution)} %</h2>
    <p>${machines.filter(x=>x.age>=100).length} defekt · ${machines.filter(x=>x.hot).length} überhitzt · ${Math.floor(Math.max(0,...machines.map(t=>t.age)))} % maximaler Verschleiss. Wartungssätze werden bei Bedarf automatisch aus dem Inventar eingesetzt.</p>
    <div class="grid16">${Object.keys(loads).map(t=>`<article><b>${name(t)}</b><small>${s.inv[t]||0} im Lager · ${a[t]||0} / ${loads[t]} aktiv</small>${action('Installieren','install',t)}</article>`).join('')}</div>
    ${action('Energiegutschrift einsetzen · 3 min','energy')}${action('Dünger ausbringen · 3 min','fertile')}
    <p>Feuchtigkeit beschleunigt Korrosion. Kühlung und Schutz verlängern die Laufzeit. Stromkabel erweitern das Netz, Roboter beschleunigen die Fertigung. Filter reinigen das Wasser.</p>`;
  }else{
   const price=price16(d,k),prop=properties[k];
   body.innerHTML=`<h2>${market16(d)===5?'Lieferkrise':'Warenbörse'} · ${price} Taler pro Stück</h2>
    <select aria-label="Ware">${opts(Object.keys(ITEMS).filter(sale16).map(t=>[t,name(t)+' ('+(s.inv[t]||0)+')']),k)}</select>
    <input aria-label="Menge" type="number" min="1" max="80" value="${n}"> ${action('Koop-Auftrag erstellen','order')}
    <p>${prop?'Gewicht '+prop.m+' · Härte '+prop.h+' / 10 · ':''}Die Gruppe teilt Lager und Erlös. Jeder Transport braucht 1 Industriekraftstoff.</p>
    <div class="grid16">${routes16.map(([label,t,duration,factor,limit],i)=>{
     const trip=d.trips.find(o=>o.r===i);
     return `<article><b>${label} · ${name(t)}</b><small>${duration} s · bis ${limit} Stück · ${Math.round(n*price*factor)} Taler</small>${trip?Math.ceil(trip.end-d.clock)+' s unterwegs':action('Versenden','ship',i)}</article>`
    }).join('')}</div>
    ${d.port?'Hafen in Betrieb':action('Hafen am Ufer · 1 Container','port')}
    <h3>Lieferverträge</h3>${d.orders.map(o=>'<p>'+o.n+' '+name(o.k)+' · '+o.reward+' Taler '+action('Liefern','accept',o.id)+action('Stornieren','cancel',o.id)+'</p>').join('')||'Noch keine offenen Aufträge.'}
    <h3>Firma · ${d.shares} Aktien · ${d.delivered} Waren geliefert</h3>${s.journey.company?action('Aktie kaufen','share')+action('Verkaufen','sellShare'):action('Firma gründen · 20 Taler','found')}`;
   body.querySelector('select').onchange=e=>{k=e.target.value;paint()};
   body.querySelector('input').oninput=e=>{n=Math.max(1,Math.min(80,Math.floor(+e.target.value)))};
  }
  body.scrollTop=view;
 }
 function command(op,v){
  if(op==='close')return el.close();
  if(op==='tab'){tab=+v;body.scrollTop=0}
  else if(op==='probe')level=+v;
  else if(op==='blastMode')blast=!blast;
  else{
   if(op==='dir'){op=blast?'blast':'move';blast=false}
   send({a:'mine16',op,v:op==='install'?v:+v,k,n,r:+v,id:+v});
  }
  paint();
 }
 el.onclick=e=>{if(e.target.dataset.op)command(e.target.dataset.op,e.target.dataset.v)};
 el.onkeydown=e=>{
  e.stopPropagation();if(tab!==1||e.repeat)return;
  const i=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','KeyD','KeyS','KeyA','KeyW'].indexOf(e.code);
  if(i>=0){e.preventDefault();command('dir',i%4)}
 };
 paint();el.showModal();
 const refresh=setInterval(()=>{if(document.activeElement?.matches('select,input'))return;if(tab)paint();else el.querySelector('footer').textContent=deep(s).message||'Bohrprobe bereit'},1500);
 el.onclose=()=>{clearInterval(refresh);el.remove()};
}
