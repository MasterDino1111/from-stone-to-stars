import {borders} from './borders15.js';
import {climate,atlasTone} from './climate15.js';
import './password14.js';
import {earth,coordinates,overview,relief,stream,wrap,quality,point} from './geo13.js';
import {initCloud,loadGame,activeSlot,listSlots,useSlot} from './save.js';
import './earth13.css';
import {spots} from './spots20.js';
import {vectors,buildMap} from './map14.js';
const root=document.createElement('div');
root.id='atlas13';document.body.append(root);
root.innerHTML=`<section><div class="atlasMap"><header>VOM STEIN ZU DEN STERNEN　 /　 20.1</header>
<canvas width="900" height="450" aria-label="Weltkarte, Startpunkt antippen"></canvas>
<div class="tools"><button id="out13" aria-label="Verkleinern">−</button><button id="all13">Welt</button><button id="in13" aria-label="Vergrössern">+</button><label><input type="checkbox" id="borders15" checked> Ländergrenzen</label><span></span></div>
<div class="legend151"><b>Wüste</b><b>Savanne</b><b>Regenwald</b><b>Steppe</b><b>Eis</b></div><small>Karte antippen · Ziehen zum Verschieben · Rad zum Zoomen</small></div>
<aside><small>01　/　STARTORT</small><h1>Erde</h1>
<form><label for="coord13">Breite, Länge oder Google-Kartenlink</label><div><input id="coord13" autocomplete="off"><button>Ort zeigen</button></div></form>
<nav></nav><div class="links"><a target="_blank" rel="noreferrer">Google Maps ↗</a>　<a target="_blank" rel="noreferrer">Google Earth ↗</a></div>
<output>Relief wird geladen …</output><button disabled id="go13">Hier starten →</button>
<button id="resume13" hidden></button><div id="slot13"></div>
<small>Kartendaten · OpenFreeMap © OpenMapTiles · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a><br>Höhen · <a href="/terrain-sources.txt" target="_blank">Mapzen / GMT SRTM15+ · Quellen</a></small></aside></section>`;
const q=s=>root.querySelector(s),out=q('output'),go=q('#go13'),input=q('#coord13'),map=q('canvas'),ctx=map.getContext('2d',{willReadFrequently:true});
let selected=spots[0].slice(1),center=[0,0],zoom=1,ready=false,working=false;
q('#borders15').onchange=draw;
function draw(){
 if(!earth.base||working)return;
 const w=map.width,h=map.height,m=360/w/zoom,img=ctx.createImageData(w,h);
 for(let j=0;j<h;j++){
  const heights=new Float32Array(w);
  for(let i=0;i<w;i++)heights[i]=relief(center[0]+(h/2-j)*m,center[1]+(i-w/2)*m,zoom>=256);
  const step=Math.min(12,Math.max(1,Math.round(zoom*.25)));
  for(let i=0;i<w;i++){
   const lat=center[0]+(h/2-j)*m,lon=center[1]+(i-w/2)*m;
   const v=heights[i],p=(j*w+i)*4;
   const slope=heights[Math.min(w-1,i+step)]-heights[Math.max(0,i-step)];
   const light=1+(v<=0?.032:.14)*Math.tanh(slope/Math.max(45,step*2400/zoom));
   const c=atlasTone(lat,lon,v);
   for(let k=0;k<3;k++)img.data[p+k]=c[k]*light;
   img.data[p+3]=255;
  }
 }
 ctx.putImageData(img,0,0);ctx.strokeStyle='#e0fcff18';ctx.beginPath();
 for(let x=0;x<w;x+=75){ctx.moveTo(x,0);ctx.lineTo(x,h)}
 for(let y=0;y<h;y+=75){ctx.moveTo(0,y);ctx.lineTo(w,y)}ctx.stroke();
 if(q('#borders15').checked)borders(ctx,center,m*h/2,m*w/2,(lat,lon)=>[w/2+wrap(lon-center[1])/m,h/2-(lat-center[0])/m],w);
 const x=w/2+wrap(selected[1]-center[1])/m,y=h/2-(selected[0]-center[0])/m;
 ctx.beginPath();ctx.arc(x,y,zoom>4?6:9,0,2*Math.PI);ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();ctx.fillStyle='#ff904cd8';ctx.fill();ctx.lineWidth=1;
 q('.tools span').textContent='× '+zoom+'　·　'+(zoom>=256?quality(...selected):'Übersicht');
}
function limit(){
 center[0]=Math.max(-90+90/zoom,Math.min(90-90/zoom,center[0]));center[1]=wrap(center[1]);
}
function pick(pos,focus=false){
 selected=pos;
 if(focus){center=[...pos];zoom=16;limit()}
 const pair=pos.map(v=>v.toFixed(6)).join(', ');
 input.value=pair;
 q('.links a').href='https://www.google.com/maps/search/?api=1&query='+pos.join(',');
 q('.links a+a').href='https://earth.google.com/web/search/'+pos.join(',');
 if(ready)out.textContent=climate(...pos).name+' · '+climate(...pos).code+' · '+pair;
 draw();
}
function parse(){
 const p=coordinates(input.value);
 if(!p){out.textContent='Bitte zwei Dezimalzahlen oder einen langen Link mit Koordinaten eingeben.';return}
 return p;
}
q('form').onsubmit=e=>{e.preventDefault();const p=parse();if(p)pick(p,true)};
for(const [name,...pos] of spots){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>pick(pos,true);q('nav').append(b);
}
let drag;
map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,...center]};
map.onpointermove=e=>{
 if(!drag)return;
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1];
 if(Math.hypot(dx,dy)<4)return;
 center=[drag[2]+dy*180/map.clientHeight/zoom,drag[3]-dx*360/map.clientWidth/zoom];limit();
 if(!drag.pending)drag.pending=requestAnimationFrame(()=>{if(drag)drag.pending=0;draw()});
};
map.onpointercancel=()=>drag=null;
map.onpointerup=e=>{
 if(!drag)return;
 const [x,y]=drag;drag=null;if(Math.hypot(e.clientX-x,e.clientY-y)>4)return;
 const b=map.getBoundingClientRect();
 pick([center[0]+(.5-(e.clientY-b.top)/b.height)*180/zoom,wrap(center[1]+((e.clientX-b.left)/b.width-.5)*360/zoom)]);
};
let timer;
function magnify(f){
 zoom=Math.min(8192,Math.max(1,zoom*f));center=zoom===1?[0,0]:[...selected];limit();draw();
 clearTimeout(timer);if(zoom>=256)timer=setTimeout(()=>stream(...selected).then(draw),250);
}
q('#in13').onclick=()=>magnify(2);q('#out13').onclick=()=>magnify(.5);q('#all13').onclick=()=>magnify(0);
map.onwheel=e=>{e.preventDefault();magnify(e.deltaY<0?2:.5)};
pick(selected);
// Say what is wrong and what helps, instead of a general "failed".
function has3D(){try{const c=document.createElement('canvas'),g=c.getContext('webgl2');g?.getExtension('WEBGL_lose_context')?.loseContext();return !!g}catch{return false}}
const no3D='Dein Browser zeigt gerade keine 3D-Grafik (WebGL 2). Schalte in den Browser-Einstellungen unter „System“ die Grafik- oder Hardwarebeschleunigung ein und starte den Browser neu. Hilft das nicht, nimm einen aktuellen Chrome, Edge oder Firefox.';
function startError(err){
 const m=String(err?.message||err);
 if(!has3D())return no3D;
 if(!navigator.onLine)return 'Keine Internetverbindung. Verbinde dich und drücke nochmals auf Start.';
 if(/dynamically imported|module script|Failed to fetch|Importing a module/i.test(m))return 'Das Spiel wurde gerade aktualisiert oder die Verbindung war kurz weg. Lade die Seite neu.';
 return 'Start fehlgeschlagen. Lade die Seite neu. Kommt es wieder, schick diesen Text mit: '+m.slice(0,140);
}
async function start(pos,save){
 if(working)return;
 if(!globalThis.__vszsDedicated&&!has3D()){out.textContent=no3D;return}
 working=true;root.classList.add('busy');out.textContent='Höhen und Täler werden geladen …';
 try{
  clearTimeout(timer);earth.origin=pos;
  const current=save?.player?point(pos,save.player[0]-1.5,save.player[1]-5.5):pos;
  const tiles=vectors(...current);
  await stream(...pos);
  if(save?.player&&Math.hypot(...save.player)>750)await stream(...current);
  out.textContent='Wälder, Fels und Gewässer werden geladen …';
  try{earth.detail=await buildMap(await tiles,save?.player?.[0]??1.5,save?.player?.[1]??5.5)}catch(err){console.warn(err)}
  earth.saved=save;out.textContent=quality(...current)+' · Welt wird aufgebaut …';
  await new Promise(r=>setTimeout(r,30));await import('./main.js');root.remove();
 }catch(err){console.error(err);out.textContent=startError(err);root.classList.remove('busy');working=false}
}
async function init(){
 const state=initCloud().then(async cloud=>{earth.cloud=cloud;return loadGame()});
 await overview();draw();
 const save=await state;
 ready=true;
 const query=new URLSearchParams(location.search),invite=query.get('join')&&coordinates(query.get('geo'));
 if(invite||globalThis.__vszsDedicated)return start(invite||save?.geo13||selected,null);
 const prev=save?.geo13;
 if(query.has('join'))return start(prev||selected,save);
 pick(prev||selected);
 if(prev){
  const b=q('#resume13');b.hidden=false;b.textContent='Weiterspielen · Welt '+activeSlot();b.onclick=()=>start(prev,save);
 }
 const slots=q('#slot13');
 slots.textContent='Welt '+activeSlot()+(save?' · belegt':' · frei');
 const choose=document.createElement('button');choose.textContent='Speicherplatz wechseln';slots.append(' ',choose);
 choose.onclick=async()=>{
  const list=await listSlots();slots.replaceChildren();
  for(const s of list){const b=document.createElement('button');b.textContent=s.n+' · '+(s.used?s.name:'frei');b.onclick=()=>useSlot(s.n);slots.append(b)}
 };
 go.disabled=false;
 go.onclick=()=>{
  const p=parse();if(!p)return;
  if(prev&&Math.hypot(prev[0]-p[0],prev[1]-p[1])<.000001)return start(prev,save);
  if(save&&!confirm('Welt '+activeSlot()+' ist belegt. Beim Speichern wird sie durch eine neue Erdwelt ersetzt. Zum Behalten abbrechen und einen freien Speicherplatz wählen.'))return;
  start(p,null);
 };
}
init().catch(e=>{console.error(e);out.textContent='Karte nicht erreichbar. Bitte Seite neu laden.'});
