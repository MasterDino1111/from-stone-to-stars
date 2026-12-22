import {freshwater} from './map14.js';
import {isWater} from './terrain.js';
import {nearest} from './guide180.js';
// Kapitel von der Steinzeit bis zur Raumfahrt. Die Schritte (STEPS in main.js) behalten ihre Nummern, damit alte Spielstände passen.
export const CHAPTERS=[
 {icon:'🪨',name:'Steinzeit',steps:[0,1,20,2,3,28],reward:{holz:20,stein:20},text:'Du bist allein auf der Erde. Sammle Holz und Stein, finde Wasser und zähme das Feuer.',end:'Feuer, Wasser, Werkzeug: Du kannst überleben. Jetzt wartet das erste Metall.'},
 {icon:'🔶',name:'Kupferzeit',steps:[4,5,6,21,7,8],reward:{kupfer:12,fell:4},text:'Lass Maschinen für dich arbeiten: Rutschen, Posten, Öfen und die Kraft von Wasser oder Wind.',end:'Deine erste Fabrik läuft allein. LUMA hört Stimmen im Funk …'},
 {icon:'🏘️',name:'Das Dorf',steps:[9,10,11,22],reward:{nahrung:15,glas:5},text:'Überlebende melden sich. Gib ihnen ein Zuhause und Nahrung, dann hilft euch das ganze Dorf.',end:'Aus einem Lager ist ein Dorf geworden. Dein Reisepass liegt bereit.'},
 {icon:'🥉',name:'Bronzezeit',steps:[12,13,23],reward:{bronze:10},text:'Zinn und Kupfer ergeben Bronze. Grab tiefer, unter dir liegen Schätze.',end:'Mit Bronze baust du Werkzeug, das hält.'},
 {icon:'⚒️',name:'Eisenzeit und Dampf',steps:[17,18,19,27],reward:{eisen:12},text:'Heissere Öfen, Dampf und Greifarme. Aus Rohstoffen werden Bauteile.',end:'Dampf treibt deine Maschinen. Der Weg in die Industrie ist frei.'},
 {icon:'🏭',name:'Industrie',steps:[24,26,25],reward:{stahl:6,kristall:4},text:'Strom, Bausätze und Fahrzeuge. Die ganze Erde liegt vor dir.',end:'Du fährst, baust und forschst. Es fehlt nur noch der Himmel.'},
 {icon:'🚀',name:'Raumfahrt',steps:[14,15,16,29],reward:{diamant:3,gold:10},text:'Repariere die Kapsel, baue die Rakete und flieg zu den Sternen.',end:'Vom Stein zu den Sternen. Du hast es geschafft!'},
];
export const ORDER=CHAPTERS.flatMap(c=>c.steps);
export const currentStep=done=>{const i=ORDER.findIndex(k=>!done.includes(k));return i<0?ORDER.length-1:i};
export const chapterOf=k=>CHAPTERS.findIndex(c=>c.steps.includes(k));
export const finished=done=>CHAPTERS.map((c,i)=>c.steps.every(k=>done.includes(k))?i:-1).filter(i=>i>=0);

// next river, lake or sea around the player (rings, coarse to keep it cheap)
export function nearestWater(p,max=420){
 for(let r=2;r<=max;r+=r<40?4:12){const n=Math.min(48,Math.max(10,Math.round(r*.8)));
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;if(freshwater(x,z)||isWater(x,z))return {x,z,name:'Wasser'}}}
 return null;
}
const el=(tag,cls,html='')=>{const d=document.createElement(tag);d.className=cls;d.innerHTML=html;return d};
export function createStory(ctx){
 const {state:S,steps,toast}=ctx;let wait=0,spot=null,spotFor=-1,at=null,queue=[],card=null,cardT=0;
 const near=el('div','near20');near.id='near20';ctx.goal.querySelector('#goalT').after(near);
 const dialog=el('dialog','book20');dialog.id='story20book';document.body.append(dialog);
 dialog.onclick=e=>{if(e.target===dialog||e.target.closest('.x'))dialog.close()};
 const names=r=>Object.entries(r).map(([k,n])=>`${n} ${ctx.itemName(k)}`).join(', ');
 function banner(html){queue.push(html)}
 function next(){card?.remove();card=null;const h=queue.shift();if(!h)return;card=el('div','panel card20',h+'<button aria-label="Schliessen">✕</button>');card.querySelector('button').onclick=()=>next();document.body.append(card);cardT=11}
 // first call on an old save: accept finished chapters quietly
 function check(){
  const done=finished(S.goals);
  if(!S.chapters){S.chapters=done;if(!S.goals.length)banner(intro(0));return}
  for(const i of done)if(!S.chapters.includes(i)){
   S.chapters.push(i);const c=CHAPTERS[i];
   if(!ctx.guest())for(const [k,n] of Object.entries(c.reward))ctx.give(k,n);
   ctx.jingle();banner(`<small>Kapitel ${i+1} geschafft</small><h3>${c.icon} ${c.name}</h3><p>${c.end}</p><b>🎁 ${names(c.reward)}</b>`);
   const n=CHAPTERS.findIndex((_,j)=>!done.includes(j));if(n>=0)banner(intro(n));ctx.dirty();
  }
 }
 const intro=i=>`<small>Kapitel ${i+1} von ${CHAPTERS.length}</small><h3>${CHAPTERS[i].icon} ${CHAPTERS[i].name}</h3><p>${CHAPTERS[i].text}</p>`;
 function open(){
  const cur=ORDER[currentStep(S.goals)];
  dialog.innerHTML=`<button class="x" aria-label="Schliessen">✕</button><h2>Vom Stein zu den Sternen</h2><p>${S.goals.filter(k=>ORDER.includes(k)).length} von ${ORDER.length} Zielen geschafft</p>`+CHAPTERS.map((c,i)=>{
   const n=c.steps.filter(k=>S.goals.includes(k)).length,now=c.steps.includes(cur);
   return `<details ${now?'open':''} class="${n===c.steps.length?'done':now?'now':''}"><summary>${c.icon} <b>${i+1}. ${c.name}</b><span>${n===c.steps.length?'✓':n+' / '+c.steps.length}</span></summary><p>${c.text}</p><ul>${c.steps.map(k=>`<li class="${S.goals.includes(k)?'ok':k===cur?'cur':''}"><b>${S.goals.includes(k)?'✓ ':''}${steps[k].t}</b><br><small>${steps[k].p}</small></li>`).join('')}</ul><small>Belohnung: ${names(c.reward)}</small></details>`}).join('');
  ctx.stop();if(!dialog.open)dialog.showModal();
 }
 function tick(dt){
  if(card){cardT-=dt;if(cardT<=0)next()}else if(queue.length&&ctx.running()&&!ctx.mode()&&document.getElementById('radio')?.classList.contains('hidden')!==false)next();
  wait-=dt;const p=ctx.pos();
  if(wait<=0){wait=1.5;
   if(ctx.running())check();
   const i=ORDER[currentStep(S.goals)],k=steps[i].k,moved=!at||Math.hypot(at.x-p.x,at.z-p.z)>12;
   if(!k||!ctx.earth())spot=null;
   else if(i!==spotFor||moved||k!=='wasser'){spot=k==='wasser'?nearestWater(p):nearest(ctx.world().nodes,p,k);at={x:p.x,z:p.z};spotFor=i}
   if(k&&!spot&&ctx.earth())near.textContent=steps[i].none||'Hier in der Nähe gibt es nichts davon. Schau weiter weg oder grab in die Tiefe.';
  }
  const show=ctx.earth()&&steps[ORDER[currentStep(S.goals)]].k;near.hidden=!show;
  if(show&&spot){const dx=spot.x-p.x,dz=spot.z-p.z,y=ctx.yaw(),d=Math.hypot(dx,dz),deg=Math.atan2(dx*Math.cos(y)-dz*Math.sin(y),-dx*Math.sin(y)-dz*Math.cos(y))*57.3;
   near.innerHTML=`<i style="transform:rotate(${deg.toFixed(0)}deg)">⬆</i> ${spot.name} · ${d<3?'direkt bei dir':Math.round(d)+' m'}`}
 }
 return {tick,open,banner};
}
