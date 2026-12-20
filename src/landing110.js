import {pilot120} from './flight120.js';
import {Vector3 as V} from 'three';
import {diameters,periods,radius,origin,frame,coords,elevation} from './globe110.js';
const hues=[[157,199,227],[221,155,77],[145,174,64],[55,152,87],[164,81,56],[143,103,212],[151,154,168]];
export function choose110(i,name,s,fly,gravity=1,coop){
 const d=document.createElement('dialog');d.id='base110';document.body.append(d);
 d.innerHTML='<button data-k="close" style="float:right">×</button><h2>'+name+' · Ø '+diameters[i]+' km</h2><p>Tag · '+periods[i]+' Spielstunden. Ziehen dreht den Globus. Tippe auf dein Ziel.</p><canvas width="268" height="268"></canvas><p></p><button data-k="land">Hier landen</button><button data-k="manual">Selbst landen</button><button data-k="base">Zur Basis</button><select aria-label="Landeplatz"><option value="">Gespeicherte Orte</option></select>';
 const c=d.querySelector('canvas'),g=c.getContext('2d'),sel=d.querySelector('select'),pins=[];
 if(s.journey.landings?.[i])pins.push({label:'Letzte Landung',p:s.journey.landings[i]});
 for(const b of s.journey.frontier?.[i]||[])pins.push({label:b.kind+' '+coords(new V(...b.p)),p:b.p});
 pins.forEach((p,k)=>sel.add(new Option(p.label,''+k)));
 let n=origin(),f=frame(n),start,zoom=1;
 function pixel(x,y){
   const a=(x-134)/(129*zoom),b=(y-134)/(129*zoom),q=1-a*a-b*b;
   return q<0?null:f.n.clone().multiplyScalar(Math.sqrt(q)).addScaledVector(f.east,a).addScaledVector(f.south,b);
 }
 function draw(){
   const img=g.createImageData(268,268);
   for(let y=0;y<268;y++)for(let x=0;x<268;x++){
     const v=pixel(x,y);if(!v)continue;
     const h=elevation(i,v),light=.48+.62*Math.max(0,v.dot(f.n)*.82-(x+y-268)*.0036);
     const rgb=h<0?[24,99,157]:h>105?[236,242,249]:h<3?[249,213,152]:hues[i];
     const k=(x+268*y)*4;
     for(let j=0;j<3;j++)img.data[k+j]=rgb[j]*light*(.85+.25*Math.sin(h*.063));
     img.data[k+3]=255;
   }
   g.putImageData(img,0,0);
   if(zoom>1)return;
   for(const p of [origin(),n]){
     if(p.dot(f.n)<0)continue;
     const x=134+129*p.dot(f.east),y=134+129*p.dot(f.south);
     g.beginPath();g.arc(x,y,p===n?6:3,0,Math.PI*2);g.fillStyle=p===n?'#ffe392':'white';g.fill();g.stroke();
   }
   d.querySelector('canvas+p').textContent=coords(n)+' · '+(elevation(i,n)<0?'Ozean':'Land')+' · '+Math.round(n.angleTo(origin())*radius(i)/1000)+' km zur Basis';
 }
 sel.onchange=()=>{if(sel.value!==''){n=new V(...pins[sel.value].p).normalize();f=frame(n);draw();}};
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY,n:f.n};};
 c.onpointermove=e=>{
   if(!start)return;
   const a=(e.clientX-start.x)/c.clientWidth,b=(e.clientY-start.y)/c.clientHeight;
   if(Math.hypot(a,b)<.015)return;
   start.drag=true;
   const lon=Math.atan2(start.n.x,start.n.y)-a*3.14,lat=Math.max(-1.57079,Math.min(1.57079,Math.asin(start.n.z)-b*3.14));
   f=frame(new V(Math.sin(lon)*Math.cos(lat),Math.cos(lon)*Math.cos(lat),Math.sin(lat)));
   n=f.n;draw();
 };
 c.onpointercancel=()=>start=null;
 c.onpointerup=e=>{
   if(start&&!start.drag)n=pixel(e.offsetX*268/c.clientWidth,e.offsetY*268/c.clientHeight)||n;
   start=null;draw();
 };
 d.onclick=e=>{
   const k=e.target.dataset.k;if(!k)return;
   if(k==='close')return d.close();
   if(k==='manual')return pilot120(d,n,i,gravity,s.journey.engine120||0,site=>{
     s.journey.land120=(s.journey.land120||0)+1;n=site;d.querySelector('[data-k=land]').click();
   },coop);
   if(k==='base')n=origin();
   f=frame(n);draw();fly(n);
   d.inert=true;d.classList.add('diving110');
   const startTime=performance.now(),limit=radius(i)/92;
   // Magnify a continuous patch of the selected hemisphere down to the local mesh.
   function dive(){
     if(!d.open)return;
     const t=Math.min(1,(performance.now()-startTime)/1150);
     zoom=Math.pow(limit,t*t*(3-2*t));draw();
     d.style.opacity=String(Math.min(1,(1-t)*4));
     if(t<1)requestAnimationFrame(dive);else d.close();
   }
   requestAnimationFrame(dive);setTimeout(()=>{if(d.open)d.close();},1500);
 };
 d.onclose=()=>d.remove();d.showModal();draw();
}
