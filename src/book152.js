import {drops} from './hunt152.js';
import {ITEMS} from './data.js';
import * as T from 'three';
import {catalog,biomes,kind} from './species152.js';
import {model} from './models152.js';
import './book152.css';

// Project the same faceted parts as the game into a lightweight canvas portrait.
const vertices=new T.IcosahedronGeometry(1,0).attributes.position;
function portrait(canvas,a,angle){
 const ctx=canvas.getContext('2d'),faces=[],box=new T.Box3(),light=new T.Vector3(.4,.84,.56).normalize();
 const view=new T.Matrix4().makeRotationX(.17).multiply(new T.Matrix4().makeRotationY(angle));
 const obj=new T.Object3D();
 model(a,.6,(c,x,y,z,w,h,d,rz=0,rx=0)=>{
  obj.position.set(x,y,z);obj.rotation.set(rx,0,rz);obj.scale.set(w,h,d);obj.updateMatrix();
  obj.matrix.premultiply(view);
  for(let i=0;i<vertices.count;i+=3){
   const pts=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(vertices,i+k).applyMatrix4(obj.matrix));
   const normal=T.Triangle.getNormal(...pts,new T.Vector3());
   if(normal.z<=0)continue;
   for(const pt of pts)box.expandByPoint(pt);
   const color=new T.Color(c).multiplyScalar(.55+.81*Math.max(0,light.dot(normal))).getStyle();
   faces.push({pts,color,depth:pts.reduce((sum,v)=>sum+v.z,0)});
  }
 });
 const middle=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
 const zoom=Math.min(540/size.x,303/size.y);
 ctx.clearRect(0,0,640,380);
 ctx.save();ctx.translate(320,182);ctx.scale(zoom,-zoom);ctx.translate(-middle.x,-middle.y);
 ctx.lineWidth=1/zoom;
 for(const {pts,color} of faces.sort((a,b)=>a.depth-b.depth)){
  ctx.beginPath();for(const v of pts)ctx.lineTo(v.x,v.y);ctx.closePath();
  ctx.fillStyle=ctx.strokeStyle=color;ctx.fill();ctx.stroke();
 }
 ctx.restore();
}
export function fieldBook(wild,p){
 if(document.querySelector('#wild152'))return;
 const dialog=document.createElement('dialog');dialog.id='wild152';
 const {seen,log}=wild.sim,found=Object.keys(seen).length;
 const near=new Map();
 for(const {x,z,d,g} of wild.nearby){
  const dir=['N','NO','O','SO','S','SW','W','NW'][(Math.round(Math.atan2(x-p.x,p.z-z)*4/Math.PI)+8)%8];
  if(!near.has(g.a)||near.get(g.a).d>d)near.set(g.a,{d,info:Math.round(d)+' m '+dir+' · '+g.activity+(g.young?' · mit Nachwuchs':'')});
 }
 const milestone=[5,15,40,80,140,catalog.length].find(n=>n>found);
 dialog.innerHTML=`<header><div><small>FELDTAGEBUCH　/　${found} VON ${catalog.length}</small><h2>Tierwelt</h2></div><button aria-label="Schliessen">✕</button></header>
 <progress value="${found}" max="${catalog.length}"></progress>
 <div class="filters"><input type="search" placeholder="Tier suchen …" aria-label="Tier suchen"><select aria-label="Auswahl"><option value="all">Alle Regionen</option><option value="near">In der Nähe</option><option value="seen">Entdeckt</option><option value="new">Noch offen</option></select></div>
 <section><nav></nav><article><canvas width="640" height="380" aria-label="Tiermodell"></canvas><input aria-label="Modell drehen" type="range" min="-180" max="180" value="-22"><small></small><h3></h3><p></p><strong></strong></article></section>
 <footer>${milestone?'Nächstes Ziel · '+milestone+' Arten':'Alle Arten entdeckt!'}　·　Zum Entdecken Tiere aus der Nähe anschauen.</footer>
 <details><summary>Beobachtungen aus der Umgebung</summary></details>`;
 document.body.append(dialog);
 const q=s=>dialog.querySelector(s),nav=q('nav'),filter=q('select'),query=q('input'),slider=q('article input');
 for(const [id,name] of Object.entries(biomes))filter.add(new Option(name,id));
 for(const e of log){
  const entry=document.createElement('div');
  entry.textContent='Tag '+(1+Math.floor(e.time/600))+' · '+e.label+' · '+e.name+(e.prey?' → '+e.prey:'');
  q('details').append(entry);
 }
 if(!log.length)q('details').hidden=true;
 let chosen;
 function show(a){
  chosen=a;
  for(const el of nav.children)el.classList.toggle('active',el.dataset.name===a?.name);
  q('article').hidden=!a;if(!a)return;
  const sight=seen[a.name];
  q('article small').textContent=biomes[a.place];
  q('h3').textContent=a.name;
  q('article p').textContent='Nahrung · '+kind[a.diet]+'　/　'+(a.count>1?'Gruppe':'Einzeltier')+(near.has(a)?'\n'+near.get(a).info:'');
  q('article p').textContent+=' · Beute '+Object.entries(drops(a)).map(([k,n])=>n+' × '+ITEMS[k].name).join(', ');
  q('article strong').textContent=sight?'Entdeckt an Tag '+sight.day+' · '+sight.at.map(v=>v.toFixed(3)+'°').join(' / '):'Noch nicht entdeckt';
  portrait(q('canvas'),a,slider.value*Math.PI/180);
 }
 function refresh(){
  const id=filter.value,term=query.value.toLocaleLowerCase().trim();
  const list=catalog.filter(a=>a.name.toLocaleLowerCase().includes(term)&&(id==='all'||a.place===id||id==='near'&&near.has(a)||id==='seen'&&seen[a.name]||id==='new'&&!seen[a.name]));
  list.sort((a,b)=>(near.get(a)?.d??999)-(near.get(b)?.d??999)||a.name.localeCompare(b.name,'de'));
  nav.replaceChildren();
  for(const a of list){
   const el=document.createElement('button');el.dataset.name=a.name;
   el.textContent=(seen[a.name]?'✓  ':'')+a.name;
   if(near.has(a))el.title=near.get(a).info;
   el.onclick=()=>show(a);nav.append(el);
  }
  if(!list.length)nav.textContent='Keine Treffer';
  nav.scrollTop=0;show(list[0]);
 }
 slider.oninput=()=>{if(chosen)portrait(q('canvas'),chosen,+slider.value*Math.PI/180)};
 filter.onchange=query.oninput=refresh;q('header button').onclick=()=>dialog.close();
 dialog.onclose=()=>dialog.remove();
 dialog.showModal();refresh();
}
