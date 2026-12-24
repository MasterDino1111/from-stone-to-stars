import * as T from 'three';
import {city} from './town40.js';

const rear=new T.PerspectiveCamera(43,3,.18,80),mirror=new T.Vector2();
let carLight,noise,volume,unit,ui,gauge;
function control(){
 ui=document.createElement('div');ui.id='cab40';ui.hidden=true;
 ui.innerHTML=['◀','Licht','Rückblick','▶','Bremse','Automatik','−','+'].map((n,i)=>'<button data-i="'+i+'">'+n+'</button>').join('');
 const brake=ui.children[4];
 brake.style.touchAction='none';
 brake.onpointerdown=e=>{
   if(!unit||unit.brake)return;
   brake.setPointerCapture(e.pointerId);
   unit.brake=true;
 };
 const release=()=>{if(unit)unit.brake=false};
 brake.onlostpointercapture=brake.onpointercancel=brake.onpointerup=release;
 window.addEventListener('blur',release);
 ui.onclick=e=>{
   const i=+e.target.dataset.i;
   if(i===0||i===3)unit.signal=unit.signal===i?null:i;
   if(i===5)unit.manual=unit.manual?0:1;
   if(i===6||i===7)unit.manual=Math.max(1,Math.min(5,(unit.manual||1)+(i===6?-1:1)));
   ui.children[5].textContent=unit.manual?'Gang '+unit.manual:'Automatik';
   if(i===1)unit.light=!unit.light;
   if(i===2)unit.rear=!unit.rear;
   for(const [k,b] of [...ui.children].entries())b.classList.toggle('on',k===unit.signal||k===1&&unit.light||k===2&&unit.rear);
 };
 gauge=document.createElement('output');gauge.id='gauge202';gauge.hidden=true;
 document.body.append(ui,gauge);
}
export function drive40(scene,s,p,dt,t,sound,guest,hidden){
 const rover=p?.vehicle==='rover'&&!hidden;
 if(!rover){
   if(ui&&!ui.hidden){ui.hidden=true;unit.brake=false;}
   if(gauge)gauge.hidden=true;
   if(carLight)carLight.visible=false;
   if(volume)volume.gain.setTargetAtTime(0,sound.ctx.currentTime,.12);
   return 1;
 }
 if(!ui)control();ui.hidden=false;
 const prev=p.lastSpeed202;
 p.lastSpeed202={x:p.pos.x,z:p.pos.z,t};
 if(!prev||t-prev.t>.4)p.speed202=0;
 else if(t>prev.t)p.speed202=T.MathUtils.damp(p.speed202||0,Math.hypot(p.pos.x-prev.x,p.pos.z-prev.z)*3.6/(t-prev.t),9,dt);
 gauge.hidden=false;
 const text=Math.round(p.speed202||0)+' km/h'+(p.dash50||'');
 if(gauge.textContent!==text)gauge.textContent=text;
 if(!carLight){
   carLight=new T.Group();scene.add(carLight);
   const light=new T.SpotLight(0xffefcc,55,18,.55,.36,1.25);
   light.position.set(1,.82,0);light.target.position.set(9,0,0);carLight.add(light,light.target);
   for(const side of [-1,1])for(const sign of [-1,1]){
     const o=new T.Mesh(new T.BoxGeometry(.12,.12,.12),new T.MeshBasicMaterial({color:'#ffa622'}));
     o.position.set(sign*.99,.66,side*.54);carLight.add(o);
   }
   for(const side of [-1,1]){
     const lamp=new T.Mesh(new T.BoxGeometry(.12,.1,.22),new T.MeshBasicMaterial({color:0xff2020}));
     lamp.position.set(-1,.66,side*.34);carLight.add(lamp);
   }
 }
 unit=p.driveControls??={signal:null,light:false,rear:false};
 carLight.children[6].visible=carLight.children[7].visible=!!p.brake120;
 ui.children[4].classList.toggle('on',!!p.brake120);
 carLight.visible=true;carLight.position.copy(p.pos);carLight.rotation.y=p.face;
 carLight.children[0].visible=!!unit.light;
 for(let i=2;i<6;i++)carLight.children[i].visible=Math.floor(t*3)%2===0&&unit.signal===(i<4?0:3);
 if(sound.ctx&&sound.master){
   if(!noise){noise=sound.ctx.createOscillator();volume=sound.ctx.createGain();volume.gain.value=0;noise.connect(volume);volume.connect(sound.master);noise.start();}
   noise.type=p.design?'triangle':'sine';noise.frequency.setTargetAtTime((p.design?58:42)+p.speed*73,sound.ctx.currentTime,.07);
   volume.gain.setTargetAtTime(.015+.025*p.speed,sound.ctx.currentTime,.09);
 }
 if(!s.journey.district||!p.garage)return 1;
 const fleet=city(s.journey.district).fleet;
 const f=fleet[p.garage.id]??={charge:100,wear:0};
 const tuning=s.journey.world50?.tuning,ratio=[1,.83,1.18][tuning?.gear||0],damping=[1,.6,1.2][tuning?.spring||0];
 const gear=unit.manual||Math.min(5,1+Math.floor(p.speed*4/ratio));
 p.dash50=' · G'+gear+' · '+Math.round(f.charge)+'% ⚡ · '+Math.round(100-f.wear)+'% 🛠';
 if(!guest){
   f.temp=Math.max(18,(f.temp||20)+dt*(p.speed*(p.sprint?5:2.6)*ratio-((f.temp||20)-18)*.045));
   f.tyre=Math.min(100,(f.tyre||0)+dt*p.speed*.041);
   f.dirt=Math.min(100,(f.dirt||0)+dt*p.speed*.3);
   if(f.tyre>=100)f.flat=true;
 }
 if(f.flat)p.dash50+=' · Platten';
 if(f.temp>98)p.dash50+=' · Überhitzt';
 p.grime60=f.dirt;p.steer60=Math.atan2(p.rollX||0,-(p.rollZ||0)||.001);
 const hit=p.crash50;p.crash50=false;
 const town=city(s.journey.district),exam=town.exam100;
 if(exam&&!guest&&!town.license){
   if(hit){exam.distance=0;exam.failed=true;}
   else if(exam.last&&exam.id===p.garage.id){
     const delta=Math.hypot(exam.last.x-p.pos.x,exam.last.z-p.pos.z);
     if(delta<2)exam.distance+=delta;
   }
   exam.last={x:p.pos.x,z:p.pos.z};exam.id=p.garage.id;
   p.dash50+=' · Prüfung '+Math.floor(exam.distance)+' m / 50';
   if(exam.distance>=50){
     p.dash50+=' · Anhalten';
     if(p.speed<.04){town.license=true;delete town.exam100;town.news.unshift('Praktische Fahrprüfung bestanden.');}
   }
 }
 if(!guest&&p.speed>.02){
   if(hit&&!(p.cool50>t)){
     const r=s.journey.district.soc.seven;
     if(r&&!r.crash)r.crash={id:p.garage.id,x:Math.floor(p.pos.x),z:Math.floor(p.pos.z),code:'D'};
     p.cool50=t+1.6;f.tyre=Math.min(100,f.tyre+18);f.wear=Math.min(100,f.wear+6*damping);p.rollX=p.rollZ=0;}
   f.wear=Math.min(100,f.wear+Math.abs(p.pos.y-(p.lastY50??p.pos.y))*.04*damping);
   p.lastY50=p.pos.y;
   f.charge=Math.max(0,f.charge-dt*p.speed*.14);f.wear=Math.min(100,f.wear+dt*p.speed*.025);
 }
 const mud=p.mud180&&tuning?.tyre!==1;
 if(mud)p.dash50+=' · Schlamm';
 const factor=unit.manual?[0,.34,.54,.74,.92,1.12][gear]:1;
 return factor*(mud?(gear>2?.31:.73):1)*(f.flat?.32:1)*(f.temp>98?.52:1)*(f.charge<=0 ? .45 : 1)*(1-f.wear*.003)*(p.speed<.6?1/ratio:ratio)*(tuning?.tyre===1?.94:1);
}
export function drawRear(renderer,scene,p){
 if(!unit?.rear||ui?.hidden||p?.vehicle!=='rover')return;
 renderer.getSize(mirror);
 const width=Math.min(245,Math.round(mirror.x*.29)),h=Math.round(width/3),x=(mirror.x-width)>>1,y=mirror.y-h-6;
 rear.position.copy(p.pos);rear.position.y+=1.52;
 rear.lookAt(p.pos.x-8*Math.cos(p.face),p.pos.y+1,p.pos.z+8*Math.sin(p.face));

 const old=renderer.shadowMap.autoUpdate;
 try{
   renderer.shadowMap.autoUpdate=false;renderer.setScissorTest(true);renderer.setScissor(x,y,width,h);renderer.setViewport(x,y,width,h);
   renderer.render(scene,rear);
 }finally{renderer.setScissorTest(false);renderer.setViewport(0,0,mirror.x,mirror.y);renderer.shadowMap.autoUpdate=old;}
}
