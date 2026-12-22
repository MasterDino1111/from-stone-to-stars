import {spots} from './spots20.js';
import {toGame,freshwater} from './map14.js';
import {earth} from './geo13.js';
import {stampPost} from './models20.js';
// Reisepass: an jedem Startort der Weltkarte steht ein gelber Stempelkasten. Der Pass gilt für alle Welten dieses Browsers
// und wird zusätzlich im Spielstand gesichert.
const FLAG=['🏔️','⛰️','🌋','🏜️','🦁','🏜️','🌴','🏛️','🐪','🦜','🧊','🐻','🏙️','❄️','🗻','🌋','🌋','🌺','🗻','🏞️','🐧','🏖️','🦘'];
export const MILES=[[1,{nahrung:10}],[3,{kupfer:15,glas:5}],[6,{bronze:10,fell:6}],[10,{eisen:15,kristall:5}],[15,{gold:10,diamant:2}],[spots.length,{diamant:10,gold:25}]];
export const REWARD={holz:15,stein:15,nahrung:5};
const KEY='vszs-pass20';
export function mergePass(a={},b={}){const o={...a};for(const [k,v] of Object.entries(b||{}))if(!o[k]||v<o[k])o[k]=v;return o}
export function nearbySpots(origin,limit=3000){
 return spots.map(([name,lat,lon],i)=>({i,name,p:toGame(origin,lat,lon)})).filter(s=>Math.hypot(...s.p)<limit);
}
export function createPassport(ctx){
 const S=ctx.state,{player,toast,scene,height}=ctx;let posts=null,near=null,wait=0;
 const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return {}}};
 S.pass=mergePass(read(),S.pass);
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S.pass))}catch{}ctx.dirty()};save();
 const hint=document.createElement('div');hint.id='act20';hint.className='panel hidden';document.body.append(hint);
 const dialog=document.createElement('dialog');dialog.className='book20';dialog.id='pass20book';document.body.append(dialog);
 dialog.onclick=e=>{if(e.target===dialog||e.target.closest('.x'))dialog.close();const b=e.target.closest('[data-go]');if(b){dialog.close();const q=posts.find(o=>o.i===+b.dataset.go);ctx.go({x:q.x,z:q.z,name:'Stempelkasten '+q.name})}};
 const names=r=>Object.entries(r).map(([k,n])=>`${n} ${ctx.itemName(k)}`).join(', ');
 const count=()=>Object.keys(S.pass).length;
 function build(){
  posts=[];if(!earth.origin)return;
  for(const s of nearbySpots(earth.origin)){
   // a dry, free place 30–80 m from the spot, the same for every player
   for(let k=0;k<60;k++){const a=k*2.399+s.i,r=30+k*.8,x=Math.floor(s.p[0]+Math.cos(a)*r)+.5,z=Math.floor(s.p[1]+Math.sin(a)*r)+.5,h=height(x,z);
    if(h<.3||freshwater(x,z)||ctx.blocked(x,z)||Math.abs(height(x+1,z)-h)>.7||Math.abs(height(x,z+1)-h)>.7)continue;
    const g=stampPost();g.position.set(x,h,z);scene.add(g);posts.push({...s,x,z,g});break}
  }
 }
 function stamp(q){
  if(S.pass[q.name])return toast('Diesen Stempel hast du schon.');
  S.pass[q.name]=Date.now();save();const n=count(),mile=MILES.find(m=>m[0]===n),r={...REWARD};
  if(mile)for(const [k,v] of Object.entries(mile[1]))r[k]=(r[k]||0)+v;
  for(const [k,v] of Object.entries(r))ctx.give(k,v);
  ctx.jingle();ctx.banner(`<small>Stempel ${n} von ${spots.length}</small><h3>${FLAG[q.i]||'📍'} ${q.name}</h3><p>${mile?'Meilenstein erreicht! ':''}Neuer Stempel in deinem Reisepass.</p><b>🎁 ${names(r)}</b>`);
 }
 function open(){
  S.passSeen=1;ctx.dirty();if(!posts)build();const p=player.pos,m=MILES.find(([n])=>n>count());
  dialog.innerHTML=`<button class="x" aria-label="Schliessen">✕</button><h2>🛂 Reisepass</h2><p>${count()} von ${spots.length} Stempeln${m?` · Bei ${m[0]}: ${names(m[1])}`:' · Weltreise geschafft!'}</p>`+
  posts.filter(q=>!S.pass[q.name]).map(q=>`<div class="wear20 on"><span>📮</span><div><b>${q.name}</b> · Stempelkasten ${Math.round(Math.hypot(q.x-p.x,q.z-p.z))} m entfernt</div><button data-go="${q.i}">Hinführen</button></div>`).join('')+
  `<div class="pass20">${spots.map(([name],i)=>{const t=S.pass[name];return `<div class="${t?'got':posts.some(q=>q.i===i)?'here':''}">${FLAG[i]||'📍'} <b>${name}</b><br><small>${t?new Date(t).toLocaleDateString('de-CH'):'noch kein Stempel'}</small></div>`}).join('')}</div>
  <p><small>So reist du: Wähle auf der Weltkarte vor dem Spiel einen Ort und einen freien Speicherplatz. Dort steht ein gelber Kasten mit roter Fahne. Dein Pass gilt in allen Welten in diesem Browser. Die Belohnung landet in der Welt, in der du stempelst.</small></p>`;
  ctx.stop();if(!dialog.open)dialog.showModal();
 }
 function tick(dt){
  wait-=dt;if(wait>0)return;wait=.25;if(!ctx.running())return;if(!posts)build();
  near=ctx.place()||ctx.mode()?null:posts.find(q=>Math.hypot(q.x-player.pos.x,q.z-player.pos.z)<2.6&&!S.pass[q.name]);
  hint.classList.toggle('hidden',!near);if(near)hint.textContent='E: Reisepass stempeln · '+near.name;
 }
 return {tick,open,loaded(){S.pass=mergePass(read(),S.pass);save()},key(e){if(e.code!=='KeyE'||e.repeat||!near)return false;stamp(near);near=null;return true},get posts(){return posts}};
}
