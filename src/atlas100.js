import {mountains,waypoint194,radar194,routeDraw,spring194} from './expedition194.js';
import {gameBorders,borders} from './borders15.js';
import {zone,atlasTone} from './climate15.js';
import { height, region, inIsland, islandCover } from './terrain.js';
import {earth,snowline,local,relief} from './geo13.js';
import {drawNatural} from './map14.js';
import './atlas100.css';

const palette={Wüste:[224,179,109],Dschungel:[44,123,87],Moor:[110,133,79],Schneegebirge:[156,171,180],Vulkan:[115,77,72],Ruinenstadt:[157,143,123]};
function colour(x,z,h){
 if(earth.origin)return atlasTone(...local(x,z),h);
 if(h<.05){
   const depth=Math.min(1,(.05-h)/2.5);
   return [46-28*depth,156-88*depth,167-67*depth];
 }
 if(h<.36)return [236,211,151];
 const line=snowline(earth.origin?.[0]||0);
 const id=zone(x,z).id;
 if(h<line&&[5,6,7,8].includes(id))return palette.Wüste;
 return h>line?[226,240,243]:h>line-700?[145,149,132]:[114,163,98];
}
export function atlas100(world,player,items,capsule,nav,current,friends=()=>[],field){
 const dialog=document.createElement('dialog');dialog.id='atlas100';
 dialog.innerHTML=`<header><label><input type="checkbox" id="countries15" checked> Grenzen</label><select aria-label="Kartenebene"><option value="">Orte</option><option value="contour">Höhenlinien</option><option value="radar">Wetterradar</option><option value="stadt">Siedlung</option><option value="baum">Holz</option><option value="fels">Stein</option><option value="erz">Kupfererz</option><option value="zinn">Zinn</option><option value="magnetit">Magnetit</option><option value="sand">Sand</option></select><button data-k="home">Heimat</button><button data-k="me">Mein Standort</button><button data-k="exit" aria-label="Schliessen">×</button></header>
 <section><canvas></canvas><aside><b>↑ N</b><button data-k="earth" title="Weltübersicht">🌍</button><button data-k="plus" aria-label="Vergrössern">+</button><button data-k="minus" aria-label="Verkleinern">−</button></aside><small></small></section>
 <footer><button data-k="field">Expedition</button><button data-k="pin">+ Punkt</button><output></output><button data-k="clear">Ziel löschen</button><button data-k="go">Hinführen</button></footer>`;
 document.body.append(dialog);
 const q=s=>dialog.querySelector(s),canvas=q('canvas'),g=canvas.getContext('2d',{willReadFrequently:true}),select=q('select'),pos=player.pos;
 // live layer: friends move, so they are drawn on their own canvas above the map and refreshed often
 const live=document.createElement('canvas');live.style.cssText='position:absolute;left:0;top:0;pointer-events:none';canvas.after(live);const lg=live.getContext('2d');
 function drawLive(){if(span>2000000)return;const w=canvas.clientWidth,h=canvas.clientHeight,s=scale(),r=Math.min(2,devicePixelRatio);if(!w||!h)return;live.style.left=canvas.offsetLeft+'px';live.style.top=canvas.offsetTop+'px';live.style.width=w+'px';live.style.height=h+'px';live.width=w*r;live.height=h*r;lg.setTransform(r,0,0,r,0,0);
   const u=a=>w/2+(a-x)*s,v=b=>h/2+(b-z)*s;lg.font='bold 13px system-ui';lg.textAlign='center';lg.lineJoin='round';
   for(const f of friends()){let a=u(f.x),b=v(f.z);const out=a<10||b<10||a>w-10||b>h-10;a=Math.max(10,Math.min(w-10,a));b=Math.max(10,Math.min(h-10,b));
     lg.beginPath();lg.arc(a,b,out?5:8,0,7);lg.fillStyle=f.color;lg.fill();lg.lineWidth=3;lg.strokeStyle='#fff';lg.stroke();
     const t=f.name+(out?' ('+Math.round(Math.hypot(f.x-pos.x,f.z-pos.z))+' m)':'');lg.lineWidth=4;lg.strokeStyle='#123039';lg.strokeText(t,a,b-13);lg.fillStyle='#fff';lg.fillText(t,a,b-13);}
   const a=u(pos.x),b=v(pos.z);lg.beginPath();lg.arc(a,b,7,0,7);lg.fillStyle='#53fff0';lg.fill();lg.lineWidth=2;lg.strokeStyle='#122c38';lg.stroke();}
 const liveTimer=setInterval(()=>{if(!dialog.isConnected)return clearInterval(liveTimer);drawLive();},250);
 const pins=[...mountains(),...[spring194()].filter(Boolean),{x:1.5,z:5.5,name:'Startort'},...(earth.detail?.names||[])];
 let x=pos.x,z=pos.z,span=270,target=current,frame,drag,labels=[];
 const dist=p=>Math.hypot(p.x-pos.x,p.z-pos.z);
 const scale=()=>Math.min(canvas.clientWidth,canvas.clientHeight)/span;
 function info(){
   q('[data-k=pin]').disabled=!target||!field;
   q('output').textContent=select.value==='radar'&&field?'Blau · Niederschlag / Orange · Gefahr / '+Math.round(field.sky.wind||0)+' km/h':target?target.name+' · '+Math.round(dist(target))+' m · Höhe '+Math.round(height(target.x,target.z))+' m':'Auf die Karte tippen, um ein Ziel zu wählen';
   q('[data-k=go]').disabled=!target;
 }
 q('#countries15').onchange=render;
 function render(){
   cancelAnimationFrame(frame);
   const w=canvas.clientWidth,h=canvas.clientHeight,s=scale(),ratio=Math.min(2,devicePixelRatio);
   if(!w||!h)return;
   live.hidden=span>2000000;
   if(span>2000000){
    canvas.width=w*ratio;canvas.height=h*ratio;g.scale(ratio,ratio);
    const k=Math.min(w/360,h/180),u=lon=>w/2+lon*k,v=lat=>h/2-lat*k;
    const bg=document.createElement('canvas');bg.width=720;bg.height=360;
    const b=bg.getContext('2d'),img=b.createImageData(720,360);
    for(let i=0;i<earth.base.length;i++){
     const t=earth.base[i],c=atlasTone(89.75-Math.floor(i/720)*.5,(i%720)*.5-179.75,t);
     img.data.set([...c,255],i*4);
    }
    b.putImageData(img,0,0);g.drawImage(bg,u(-180),v(90),360*k,180*k);
    if(q('#countries15').checked)borders(g,[0,0],90,180,(a,b)=>[u(b),v(a)],w);
    const [lat,lon]=local(pos.x,pos.z);
    g.fillStyle='#ff9946';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(u(lon),v(lat),6,0,7);g.fill();g.stroke();
    q('small').textContent='Welt · + zum Spielgebiet';q('small').style.width='auto';
    return;
   }
   canvas.width=w*ratio;canvas.height=h*ratio;g.scale(ratio,ratio);
   const u=a=>w/2+(a-x)*s,v=b=>h/2+(b-z)*s;
   const elevation=(x,z)=>span>120000?relief(...local(x,z),true,true):height(x,z);
   const bg=document.createElement('canvas'),k=Math.min(1,460/w,360/h);
   const W=bg.width=Math.ceil(w*k),H=bg.height=Math.ceil(h*k),ctx=bg.getContext('2d'),img=ctx.createImageData(W,H),prev=new Float32Array(W);
   let j=0;
   function paint(){
     const until=performance.now()+6;
     for(;j<H;j++){
       const b=z+((j+.5)/H-.5)*h/s;
       let last;
       for(let i=0;i<W;i++){
         const a=x+((i+.5)/W-.5)*w/s,t=elevation(a,b),rgb=colour(a,b,t);
         const shade=Math.min(1.4,Math.max(.55,1+((i?t-last:0)+(j?t-prev[i]:0))*Math.min(1,s*k)*.57));
         const n=(j*W+i)*4;
         for(let c=0;c<3;c++)img.data[n+c]=rgb[c]*shade;
         if(select.value==='contour'&&t>0){
           const gap=span<500?5:span<3000?20:span<20000?100:500;
           if(i&&Math.floor(last/gap)!==Math.floor(t/gap)||j&&Math.floor(prev[i]/gap)!==Math.floor(t/gap))
             for(let c=0;c<3;c++)img.data[n+c]*=.47;
         }
         img.data[n+3]=255;prev[i]=last=t;
       }
       if(performance.now()>until){j++;break;}
     }
     if(j<H){frame=requestAnimationFrame(paint);return;}
     ctx.putImageData(img,0,0);g.drawImage(bg,0,0,w,h);drawNatural(g,u,v,s);if(q("#countries15").checked)gameBorders(g,x,z,s,w,h,u,v);overlay();drawLive();
   }
   function dot(p,r,c){
     g.beginPath();g.arc(u(p.x),v(p.z),r,0,Math.PI*2);g.fillStyle=c;g.fill();g.strokeStyle='#122c38';g.lineWidth=2;g.stroke();
   }
   function overlay(){
     const mode=select.value;
     if(mode==='radar'&&field)radar194(g,pos,field.journey().world50?.six,field.sky,u,v,s);
     const points=field?.journey().route194||[];
     routeDraw(g,points,u,v);
     labels=[];
     g.lineWidth=1;g.strokeStyle='#ffffff29';
     const unit=10**Math.floor(Math.log10(150/s));
     const step=unit*(150/s/unit>=5?5:150/s/unit>=2?2:1);
     g.fillStyle='#ffffff24';
     for(let a=u(Math.floor(x/step)*step)%(s*step);a<w;a+=step*s)g.fillRect(a,0,1,h);
     for(let b=v(Math.floor(z/step)*step)%(s*step);b<h;b+=step*s)g.fillRect(0,b,w,1);
     q('small').textContent=step>=1000?(step/1000)+' km':step+' m';q('small').style.width=step*s+'px';
     const square=(a,b,size,c)=>{g.fillStyle=c;g.fillRect(u(a)-size/2,v(b)-size/2,size,size);};
     if(!mode||mode==='stadt'){
       for(const o of items)square(o.x,o.z,Math.max(2,s),'#e4d7bf');
       for(const b of world.buildings){
         const r=b.def.size||1,road=b.type==='strasse';
         square(b.x+r/2,b.z+r/2,Math.max(2,s*(road?3:r)),road?'#495360':b.broken?'#ff5642':'#f9bb60');
       }
     }else for(const n of world.nodes)if(!n.map14&&n.type===mode&&n.amount>0)square(n.x+.5,n.z+.5,Math.max(3,s*.8),mode==='baum'?'#104334':'#ffda68');
     if(target){
       g.setLineDash([6,6]);g.strokeStyle='white';g.lineWidth=2;g.beginPath();g.moveTo(u(pos.x),v(pos.z));g.lineTo(u(target.x),v(target.z));g.stroke();g.setLineDash([]);
     }
     g.font='bold 14px system-ui';g.textAlign='center';g.lineWidth=4;g.lineJoin='round';
     function label(p){
       const a=u(p.x),b=v(p.z)-13;
       if(a<0||b<12||a>w||b>h||labels.some(l=>Math.abs(l.a-a)<85&&Math.abs(l.b-b)<20))return;
       labels.push({a,b,p});g.strokeStyle='#123039';g.strokeText(p.name,a,b);g.fillStyle='white';g.fillText(p.name,a,b);
     }
     for(const p of points){label(p);dot(p,5,'#ffad48')}
     if(!mode||mode==='contour'||mode==='radar'){
       for(const p of pins){if(!Number.isFinite(p.x))continue;label(p);dot(p,5,'#ffcc6c');}
       if(!earth.origin&&span<6000)for(let i=Math.floor((x-w/s/2)/192);i<=(x+w/s/2)/192;i++)for(let j=Math.floor((z-h/s/2)/192);j<=(z+h/s/2)/192;j++){
         const a=i*192+96,b=j*192+96,name=region(a,b);
         if(name!=='Heimat'&&height(a,b)>.05)label({x:a,z:b,name});
       }
     }
     dot(pos,7,'#53fff0');if(target)dot(target,6,'#ff714c');
   }
   // Low resolution preview while the detailed relief is drawn in short batches.
   for(let b=0;b<h;b+=12)for(let a=0;a<w;a+=12){
     const X=x+(a-w/2)/s,Z=z+(b-h/2)/s;
     g.fillStyle='rgb('+colour(X,Z,elevation(X,Z)).join(',')+')';g.fillRect(a,b,12,12);
   }
   overlay();frame=requestAnimationFrame(paint);
 }
 function zoom(f,a=0,b=0){
   if(span>2000000){if(f<1){span=2000000;x=pos.x;z=pos.z;render()}return}
   const old=scale();span=Math.min(4000000,Math.max(35,span*f));
   x+=a*(1/old-1/scale());z+=b*(1/old-1/scale());render();
 }
 canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.35:1/1.35,e.offsetX-canvas.clientWidth/2,e.offsetY-canvas.clientHeight/2);};
 canvas.onpointerdown=e=>{if(span>2000000)return;if(e.isPrimary){canvas.setPointerCapture(e.pointerId);drag={x,z,a:e.clientX,b:e.clientY};}};
 canvas.onpointermove=e=>{
   if(!drag||!e.isPrimary)return;
   const dx=e.clientX-drag.a,dy=e.clientY-drag.b;
   if(Math.hypot(dx,dy)>5||drag.moved){drag.moved=true;x=drag.x-dx/scale();z=drag.z-dy/scale();render();}
 };
 canvas.onpointercancel=()=>drag=null;
 canvas.onpointerup=e=>{
   if(!drag||!e.isPrimary)return;
   const click=!drag.moved;drag=null;if(!click)return;
   const a=e.offsetX,b=e.offsetY,s=scale(),X=x+(a-canvas.clientWidth/2)/s,Z=z+(b-canvas.clientHeight/2)/s;
   if(!inIsland(X,Z))return;
   const fr=friends().find(f=>Math.hypot(f.x-X,f.z-Z)*s<14);
   target=fr?{x:fr.x,z:fr.z,name:fr.name}:(!select.value&&(labels.find(l=>Math.abs(l.a-a)<34&&Math.abs(l.b-5-b)<10)?.p||pins.find(p=>Math.hypot(p.x-X,p.z-Z)*s<10)))||{x:X,z:Z,name:(height(X,Z)<.05?'Meer':zone(X,Z).name)+' · Ziel'};
   info();render();
 };
 select.onchange=()=>{info();render()};
 let stamp=JSON.stringify(field?.journey().route194||[]);
 const poll=setInterval(()=>{
  const rev=JSON.stringify(field?.journey().route194||[]);
  if(stamp!==rev||select.value==='radar'&&span<2000&&Math.floor(performance.now()/700)%6===0){stamp=rev;render()}
 },700);
 dialog.onclick=e=>{
   switch(e.target.dataset.k){
     case 'field':dialog.close();field?.open();return;
     case 'pin':if(target&&field)waypoint194(target,field);return;
     case 'exit':return dialog.close();
     case 'go':if(target)nav.go(target);return dialog.close();
     case 'clear':target=null;nav.clear();info();break;
     case 'earth':span=4000000;break;
     case 'home':x=z=0;span=1100;break;
     case 'me':x=pos.x;z=pos.z;span=180;break;
     case 'plus':return zoom(.5);
     case 'minus':return zoom(2);
     default:return;
   }
   render();
 };
 const resize=new ResizeObserver(render);
 dialog.onclose=()=>{clearInterval(poll);resize.disconnect();cancelAnimationFrame(frame);dialog.remove();};
 dialog.showModal();resize.observe(canvas);info();render();
}
