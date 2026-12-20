import {invite120,side120} from './copilot120.js';
import {production,radius,frame,point} from './globe110.js';
export const resources120=['kobalt','ferrit','sporen','kristall','obsidian','gold','mondstein'];
export const engines120=[['Standard',1,1],['Leichtbau',1.12,.84],['Schwerlast',1.4,1.18]];
export function lander120(g,engine=0){
 return {h:90,v:5,x:0,u:0,g:9.81*g,fuel:100,engine,phase:'fly'};
}
export function descend120(a,dt,thrust,axis){
 if(a.phase!=='fly')return;
 const [,power,burn]=engines120[a.engine];
 for(let left=Math.min(.15,dt);left>0&&a.phase==='fly';left-=.01){
   const t=Math.min(.01,left),on=a.fuel>0&&thrust,steer=a.fuel>0?Math.sign(axis):0;
   a.v+=(a.g-(on?21*power:0))*t;
   a.u=(a.u+steer*t*5)*Math.exp(-t*.62);
   a.x+=a.u*t;a.h-=a.v*t;
   a.fuel=Math.max(0,a.fuel-((on?6.4*burn:0)+Math.abs(steer)*.9)*t);
   if(a.h<=0){a.h=0;a.phase=a.v<=4&&Math.abs(a.u)<=3?'land':'miss';}
   if(a.h>160)a.phase='abort';
 }
}
export function pilot120(d,n,i,gravity,engine,done,coop){
 const section=document.createElement('section');section.id='pilot120';d.append(section);d.classList.add('manual120');
 section.innerHTML='<h2>Manueller Anflug</h2><canvas width="540" height="228"></canvas><output></output><p>Mit maximal 4 m/s sinken und seitlich unter 3 m/s bleiben. Halte Schub zum Bremsen.</p><button data-key="ArrowLeft">◀</button><button data-key="Space">Schub</button><button data-key="ArrowRight">▶</button><button data-retry>Neustart</button><button data-back>Zurück</button>';
 const q=k=>section.querySelector(k),ctx=q('canvas').getContext('2d'),keys=new Set();
 let a=lander120(gravity,engine),last=performance.now(),id;
 if(coop?.active&&coop.peers.size){
   const pick=document.createElement('select');
   pick.add(new Option('Co-Pilot einladen',''));
   for(const [id,p] of coop.peers)pick.add(new Option(p.name,id));
   pick.onchange=()=>{side120(coop,null);if(pick.value)invite120(coop,pick.value);pick.blur();};
   section.append(pick);
 }
 function key(e){
   if(e.target?.tagName==='SELECT')return;
   if(['Space','ArrowLeft','ArrowRight','ArrowUp'].includes(e.code)){
     e.preventDefault();e.stopPropagation();if(e.type==='keydown')keys.add(e.code);else keys.delete(e.code);
   }
 }
 function blur(){keys.clear();}
 function stop(){
   side120(coop,null);cancelAnimationFrame(id);removeEventListener('blur',blur);
   for(const k of ['keydown','keyup'])removeEventListener(k,key,true);
   section.remove();d.classList.remove('manual120');d.removeEventListener('close',stop);
 }
 for(const k of ['keydown','keyup'])addEventListener(k,key,true);
 addEventListener('blur',blur);d.addEventListener('close',stop);
 for(const b of section.querySelectorAll('[data-key]')){
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);};
   b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>keys.delete(b.dataset.key);
 }
 q('[data-back]').onclick=stop;q('[data-retry]').onclick=()=>{a=lander120(gravity,engine);blur();};
 function draw(now){
   const up=keys.has('Space')||keys.has('ArrowUp');
   descend120(a,(now-last)/1000,up,Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))||side120(coop,a,now));last=now;
   if(a.phase!=='fly')side120(coop,null);
   const safe=a.v<=4&&Math.abs(a.u)<=3;
   const color=safe?'#7fffd2':'#ffb76f';
   const g=ctx;g.fillStyle='#061822';g.fillRect(0,0,540,228);
   g.font='bold 15px system-ui';g.textAlign='left';
   for(let j=0;j<=150;j+=25){g.fillStyle='#548698';g.fillText(j+' m',9,202-j);g.fillStyle='#203949';g.fillRect(65,198-j,466,1);}
   const x=270+Math.max(-180,Math.min(180,a.x*2)),y=198-a.h;
   g.fillStyle='#639887';g.fillRect(66,200,462,6);g.fillStyle=color;g.fillRect(x-24,y-6,48,6);
   g.fillStyle='#e3f1ff';g.beginPath();g.moveTo(x-20,y-6);g.lineTo(x-12,y-29);g.lineTo(x+12,y-29);g.lineTo(x+20,y-6);g.fill();
   g.fillStyle='#1c566d';g.fillRect(x-10,y-24,20,9);
   if(up&&a.fuel>0){g.fillStyle='#ffb65d';g.fillRect(x-5,y,10,17);}
   g.fillStyle=color;g.fillText(a.h.toFixed(1)+' m',80,24);g.fillText(a.v.toFixed(1)+' m/s ↓',206,24);g.fillText(a.u.toFixed(1)+' m/s →',370,24);
   g.fillStyle='#8ddbf3';g.fillRect(66,215,4.62*a.fuel,5);
   q('output').textContent=a.phase==='miss'?'Zu schnell · erneut versuchen':a.phase==='abort'?'Anflug abgebrochen · Neustart':Math.round(a.fuel)+' % Tank · '+Math.round(a.x)+' m Versatz';
   if(a.phase==='land'){
     stop();done(point(frame(n),a.x,0,radius(i)));return;
   }
   id=requestAnimationFrame(draw);
 }
 id=requestAnimationFrame(draw);
}
export function send120(s,o,i){
 const a=o?.base80;
 if(!a?.ship||!a.crew||!a.rooms.some(b=>b.k==='dock'))return 'Station mit Dock, Crew und AURORA nötig';
 if(a.flight||o.trip||a.pilot90)return 'Schiff unterwegs';
 const list=s.journey.frontier?.[i]||[];
 production(list,radius(i),Date.now());
 const k=resources120[i];
 let count=Math.min(12,999-(a.stock[k]||0),list.filter(b=>b.kind==='Fabrik').reduce((v,b)=>v+b.stock,0));
 if(count<1)return 'Keine Fabrikware verfügbar oder Stationslager voll';
 if(!s.creative&&!(s.inv.treibstoff>=2))return 'Zwei Treibstoff fehlen';
 if(!s.creative)s.inv.treibstoff-=2;
 a.flight={start:a.time,freight120:{k,count,i},left:45+15*i};
 for(const b of list)if(b.kind==='Fabrik'){const n=Math.min(count,b.stock);b.stock-=n;count-=n;}
 return 'Fracht auf dem Weg zur Station';
}
