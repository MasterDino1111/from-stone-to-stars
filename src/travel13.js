import * as T from 'three';
import {freshwater} from './map14.js';
import {earth,local,quality,snowline} from './geo13.js';
export function gear(p,scene,height,allowed,toast,hasCamp,deploy){
 const button=document.createElement('button'),dialog=document.createElement('dialog');
 button.id='travel13';button.hidden=true;dialog.id='kit13';
 document.body.append(button,dialog);
 const names=['Zu Fuss','Ski','Schlitten','Schneeschuhe','Paddelboot'];
 let mode=height(p.pos.x,p.pos.z)<.05||freshwater(p.pos.x,p.pos.z)?4:0,speed=0,angle=0,last=0;
 const group=new T.Group();scene.add(group);group.visible=false;
 const kits=names.map(()=>new T.Group());group.add(...kits);
 function part(i,x,y,z,l,h,w,color,tilt=0){
  const m=new T.Mesh(new T.BoxGeometry(l,h,w),new T.MeshStandardMaterial({color,roughness:.55}));
  m.position.set(x,y,z);m.rotation.z=tilt;m.castShadow=true;kits[i].add(m);return m;
 }
 for(const s of [-1,1]){
  part(1,0,.03,.145*s,1.85,.055,.12,'#176088');
  part(1,.99,.09,.145*s,.2,.055,.12,'#ff673a',.55);
  part(1,.52,.063,.145*s,.34,.014,.12,'#f9b33d');
  part(1,-.38,.64,.44*s,.027,1.36,.027,'#263b48',-.53);
  part(2,0,.06,.28*s,1.72,.09,.08,'#314651');
  part(2,.9,.127,.28*s,.21,.09,.08,'#f36242',.63);
  for(const x of [-.48,.4])part(2,x,.21,.28*s,.08,.33,.08,'#855731');
  part(3,-.07,.02,.15*s,.64,.042,.22,'#ff8547');
  part(4,0,.02,.49*s,2.36,.32,.23,'#f98d38');
  part(4,1.19*s,.02,0,.24,.32,1.15,'#f98d38');
 }
 for(let i=0;i<5;i++)part(2,0,.38,.135*(i-2),1.3,.095,.12,'#d9a771');
 part(4,0,-.08,0,2.2,.15,.84,'#394c53');part(4,0,.16,0,.4,.1,.84,'#ae8148');
 const paddle=part(4,.23,.62,0,.055,.055,2.3,'#dfbf7c');
 for(const s of [-1,1]){
  const blade=part(4,0,0,s*1.08,.19,.064,.42,'#ee6335');paddle.add(blade);
 }
 button.onclick=()=>{
  if(!allowed())return;
  const loc=local(p.pos.x,p.pos.z);
  dialog.innerHTML='<h2>Unterwegs</h2><p>'+loc.map(v=>v.toFixed(5)).join(', ')+' · '+quality(...loc)+'</p><p>Mit WASD oder dem Stick anschieben und lenken. Loslassen zum Bremsen. Ski und Schlitten gleiten bergab schneller. Schneeschuhe helfen bergauf.</p>';
  const area=earth.detail;
  if(area){
   const status=document.createElement('p');
   status.textContent=area.covers+' Naturflächen · '+area.water+' Gewässerabschnitte';
   dialog.append(status);
   const nearby=area.names.map(q=>({...q,d:Math.hypot(q.x-p.pos.x,q.z-p.pos.z)})).sort((a,b)=>a.d-b.d).slice(0,6);
   if(nearby.length){
    const labels=document.createElement('details'),head=document.createElement('summary');
    head.textContent='Gipfel und Gewässer · '+nearby[0].name;labels.append(head);
    for(const q of nearby){
     const line=document.createElement('div');
     const dir=Math.round(Math.atan2(q.x-p.pos.x,p.pos.z-q.z)*4/Math.PI);
     line.textContent=q.name+' · '+Math.round(q.d)+' m '+['N','NO','O','SO','S','SW','W','NW'][(dir+8)%8];labels.append(line);
    }
    dialog.append(labels);
   }
  }else dialog.append('Lokale Kartendetails nicht verfügbar.');
  names.forEach((label,i)=>{
   const b=document.createElement('button');b.textContent=(mode===i?'✓ ':'')+label;
   b.onclick=()=>{
    if(i===4&&height(p.pos.x,p.pos.z)>.05&&!freshwater(p.pos.x,p.pos.z)){toast('Zum Paddeln zuerst ins Wasser gehen.');return}
    mode=i;speed=0;last=0;dialog.close();
   };dialog.append(b);
  });
  if(!hasCamp()){
   const deployButton=document.createElement('button');deployButton.textContent='Lager mit Feuer und Kapsel am Startort aufstellen';
   deployButton.onclick=()=>{dialog.close();deploy()};dialog.append(deployButton);
  }
  const b=document.createElement('button');b.textContent='Schliessen';b.onclick=()=>dialog.close();dialog.append(b);
  const attr=document.createElement('p');
  attr.innerHTML='<a target="_blank" rel="noreferrer" href="https://openfreemap.org/">OpenFreeMap</a> © <a target="_blank" rel="noreferrer" href="https://openmaptiles.org/">OpenMapTiles</a> · Daten <a target="_blank" rel="noreferrer" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
  dialog.append(attr);
  const a=document.createElement('a');a.href='https://www.google.com/maps/search/?api=1&query='+loc.join(',');a.target='_blank';a.rel='noreferrer';a.textContent='Auf Google Maps ansehen ↗';dialog.append(document.createElement('br'),a);dialog.showModal();
 };
 addEventListener('keydown',e=>{
  if(e.shiftKey&&e.code==='KeyG'&&!e.repeat&&!button.hidden){e.preventDefault();e.stopImmediatePropagation();dialog.open?dialog.close():button.click()}
 },true);
 dialog.onkeydown=e=>{if(e.code!=='KeyG')e.stopPropagation()};
 return {
  show(on){
   button.hidden=!on;if(!on)group.visible=false;
   if(on&&performance.now()>last){last=performance.now()+250;button.textContent=names[mode]+' ▾ · '+Math.round(p.pos.y)+' m';button.title='Ausrüstung (Shift + G) · '+Math.round(speed*3.6)+' km/h'}
  },
  move(dt,x,z,yaw,valid){
   const h=height(p.pos.x,p.pos.z),water=h<.05||freshwater(p.pos.x,p.pos.z);
   this.float=valid&&mode===4&&water;
   if(!valid||!mode||dialog.open||water!==(mode===4)){this.active=false;speed=0;return 0}
   this.active=true;
   const input=Math.min(1,Math.hypot(x,z));
   if(input){
    const target=Math.atan2(x,-z)-yaw;
    const diff=target-angle;
    angle=speed<1?target:angle+Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*6));
   }
   this.x=Math.sin(angle+yaw);this.z=-Math.cos(angle+yaw);
   const grade=h-height(p.pos.x+Math.sin(angle),p.pos.z-Math.cos(angle));
   const snow=h>=snowline(earth.origin[0])||terrainSnow();
   const target=mode===4?6:mode===3?5.8:Math.min(29,Math.max(1.4,(mode===1?7:4)+grade*28)*(snow?1:.42));
   speed=T.MathUtils.damp(speed,input*target,input?1.7:3.6,dt);
   return speed<.05?0:speed;
  },
  pose(){
   group.visible=!!this.active&&p.obj.visible&&allowed();
   if(!group.visible)return;
   kits.forEach((g,i)=>g.visible=i===mode);
   const {x,y,z}=p.pos,dx=Math.cos(p.face),dz=-Math.sin(p.face);
   const tilt=mode===4?0:Math.atan((height(x+dx,z+dz)-height(x-dx,z-dz))/2);
   group.position.set(x,y+.018,z);group.rotation.set(0,p.face,tilt,'YXZ');
   if(mode===3)return;
   p.obj.position.y=y+(mode===2?-.42:mode===4?-.6:.075);
   p.legL.rotation.z=p.legR.rotation.z=mode===1?-.04:1.4;
   p.armL.rotation.z=p.armR.rotation.z=.45;p.body.rotation.z=-.2;
   paddle.rotation.x=.42*Math.sin(p.walk);
  }
 };
 function terrainSnow(){return earth.snow>.2}
}
