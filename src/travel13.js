import {flotation} from './swell15.js';
import {climate,meteo,switchWeather} from './climate15.js';
import * as T from 'three';
import {freshwater} from './map14.js';
import {earth,local,quality,snowline} from './geo13.js';
export function gear(p,scene,height,allowed,toast,hasCamp,deploy,dive,diving,surface){
 const button=document.createElement('button'),dialog=document.createElement('dialog');
 button.id='travel13';button.hidden=true;dialog.id='kit13';
 document.body.append(button,dialog);
 const swim=document.createElement('button');swim.id='swim15';swim.hidden=true;document.body.append(swim);
 function leave(){
  if(mode!==4)return false;
  mode=0;last=0;speed=0;heading=null;group.visible=false;
  toast('Ausgestiegen · Q zum Tauchen. Über die Höhenanzeige wieder einsteigen.');return true;
 }
 swim.onclick=()=>{if(!leave())dive()};
 const names=['Zu Fuss','Ski','Schlitten','Schneeschuhe','Paddelboot'];
 let mode=height(p.pos.x,p.pos.z)<.05||freshwater(p.pos.x,p.pos.z)?4:0,speed=0,angle=0,last=0,heading=null,tiltS=0;
 const group=new T.Group();group.name="Reiseausrüstung";scene.add(group);group.visible=false;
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
  part(1,.14,.08,.145*s,.22,.09,.132,'#1b2c39');
  part(2,0,.012,.28*s,1.76,.024,.064,'#b5c8ce');
  part(2,-.69,.45,.28*s,.09,.32,.075,'#865731',.25);
 }
 for(let i=0;i<5;i++)part(2,0,.38,.135*(i-2),1.3,.095,.12,'#d9a771');
 kits[4].add(canoe());
 for(const x of [-.73,0,.73])part(4,x,.12,0,.24,.065,x===0?.93:.76,'#bc8452');
 const paddle=part(4,.23,.62,0,.055,.055,2.3,'#dfbf7c');
 for(const s of [-1,1]){
  const blade=new T.Mesh(new T.SphereGeometry(1,10,6),new T.MeshStandardMaterial({color:'#ed7d37'}));
  blade.scale.set(.13,.034,.31);blade.position.z=s*1.13;paddle.add(blade);
 }
 button.onclick=()=>{
  if(!allowed())return;
  const loc=local(p.pos.x,p.pos.z);
  dialog.innerHTML='<h2>Unterwegs</h2><p>'+loc.map(v=>v.toFixed(5)).join(', ')+' · '+quality(...loc)+'</p><p>Mit WASD oder dem Stick anschieben und lenken. Loslassen zum Bremsen. Ski und Schlitten gleiten bergab schneller. Schneeschuhe helfen bergauf.</p>';
  const c=climate(...loc),wx=document.createElement('button');
  wx.textContent=(meteo.on?'✓ ':'')+'Aktuelles Wetter · '+meteo.status;
  wx.onclick=()=>{switchWeather();dialog.close()};
  const desc=document.createElement('p');
  desc.textContent=c.name+' ('+c.code+') · Beim Einschalten wird der gerundete Spielort an Open-Meteo gesendet. Im Koop bestimmt die Spielleitung den Niederschlag.';
  const credit=document.createElement('a');credit.href='https://open-meteo.com/';credit.target='_blank';credit.textContent='Wetterdaten von Open-Meteo ↗';
  dialog.append(desc,wx,credit);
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
    if(diving())dive();
    mode=i;speed=0;last=0;heading=null;dialog.close();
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
  if(e.code==='KeyE'&&!e.repeat&&mode===4&&!swim.hidden&&allowed()&&!document.querySelector('dialog[open]')){e.preventDefault();e.stopImmediatePropagation();leave();return}
  if(e.shiftKey&&e.code==='KeyG'&&!e.repeat&&!button.hidden){e.preventDefault();e.stopImmediatePropagation();dialog.open?dialog.close():button.click()}
 },true);
 dialog.onkeydown=e=>{if(e.code!=='KeyG')e.stopPropagation()};
 return {
  leave,
  show(on){
   swim.hidden=!on||!(this.float||diving()||p.swimming&&height(p.pos.x,p.pos.z)<-1);
   const label=this.float?'Aussteigen':diving()?'Auftauchen':'Tauchen';
   if(swim.textContent!==label)swim.textContent=label;
   button.hidden=!on;if(!on)group.visible=false;
   if(on&&performance.now()>last){last=performance.now()+250;button.textContent=names[mode]+' ▾ · '+Math.round(p.pos.y)+' m';button.title='Ausrüstung (Shift + G) · '+Math.round(speed*3.6)+' km/h'}
  },
  move(dt,x,z,yaw,valid){
   const h=height(p.pos.x,p.pos.z),water=h<.05||freshwater(p.pos.x,p.pos.z);
   this.float=valid&&mode===4&&water;
   if(!valid||!mode||dialog.open||water!==(mode===4)){this.active=false;speed=0;heading=null;this.fast=false;return 0}
   this.active=true;
   const input=Math.min(1,Math.hypot(x,z));
   if(mode===1||mode===2)return this.glide(dt,x,z,yaw,h,input);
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
  // skis and sledge: real momentum. Gravity pulls you down the slope, snow friction and air drag slow you down,
  // A/D (or the stick) carve the turn, W pushes with the poles when slow, S brakes (snowplough). Letting go keeps you gliding.
  glide(dt,x,z,yaw,h,input){
   const sk=mode===1,air=!p.onGround;
   if(heading===null)heading=p.face!==undefined?Math.atan2(Math.cos(p.face),Math.sin(p.face)):0;
   let fx=Math.sin(heading),fz=-Math.cos(heading);
   const snow=h>=snowline(earth.origin[0])||terrainSnow();
   if(!air){
    const ahead=height(p.pos.x+fx*1.2,p.pos.z+fz*1.2),grade=(h-ahead)/1.2,slope=grade/Math.sqrt(1+grade*grade);
    let acc=9.81*slope*(sk?.92:.85);
    const mu=(snow?(sk?.05:.06):(sk?.32:.4))*9.81;acc-=Math.sign(speed)*mu;
    acc-=.0032*speed*speed*Math.sign(speed);
    let brake=false;
    if(input){
     const wx=x*Math.cos(yaw)+z*Math.sin(yaw),wz=-x*Math.sin(yaw)+z*Math.cos(yaw),want=Math.atan2(wx,-wz);
     let d=want-heading;d=Math.atan2(Math.sin(d),Math.cos(d));
     if(Math.abs(d)>2.3&&speed>.6){brake=true}
     else{const rate=(sk?2.6:1.5)*(speed<2?1.6:1)/(1+speed*.025);heading+=Math.sign(d)*Math.min(Math.abs(d),rate*dt*input);
      // carving costs a little speed, pushing with the poles helps when slow
      acc-=Math.abs(d)*speed*.12;if(Math.abs(d)<.6&&speed<(sk?7:4))acc+=(sk?3.2:2)*input;}
    }
    if(brake)acc-=(sk?7.5:5)*Math.sign(speed)+speed*.3;
    speed=Math.max(0,Math.min(38,speed+acc*dt));
    if(speed<.08&&!input)speed=0;
   }
   this.fast=speed>7;
   fx=Math.sin(heading);fz=-Math.cos(heading);
   // the main loop turns this back into a world direction
   this.x=fx*Math.cos(yaw)-fz*Math.sin(yaw);this.z=fx*Math.sin(yaw)+fz*Math.cos(yaw);
   return speed<.05?0:speed;
  },
  alignBoat(){
   if(!group.visible||mode!==4||!this.float||p.gondola15||diving())return false;
   const {x,z}=p.pos;
   const h=flotation(x,z,p.face,surface);
   if(h.y< -50)return false;
   group.position.set(x,h.y,z);group.rotation.set(h.roll,p.face,h.pitch,'YXZ');
   p.obj.position.y=h.y-.58;
   p.pos.y=p.visY=h.y;p.vy=0;
   return true;
  },
  pose(dt=.016){
   group.visible=!!this.active&&p.obj.visible&&allowed();
   if(!group.visible)return;
   kits.forEach((g,i)=>g.visible=i===mode);
   const {x,y,z}=p.pos,dx=Math.cos(p.face),dz=-Math.sin(p.face);
   const tilt=mode===4?0:Math.atan((height(x+dx,z+dz)-height(x-dx,z-dz))/2);
   // smooth tilt; in the air the skis keep their angle instead of following the ground far below
   if(p.onGround)tiltS+=(tilt-tiltS)*Math.min(1,dt*10);
   group.position.set(x,y+.018,z);group.rotation.set(0,p.face,mode===4?0:tiltS,'YXZ');
   if(mode===3)return;
   p.obj.position.y=y+(mode===2?-.42:mode===4?-.6:.075);
   p.legL.rotation.z=p.legR.rotation.z=mode===1?-.04:1.4;
   p.armL.rotation.z=p.armR.rotation.z=.45;p.body.rotation.z=-.2;
   paddle.rotation.x=.42*Math.sin(p.walk);
  }
 };
 function terrainSnow(){return earth.snow>.2}
}

// Sweep a continuous open hull, with a raised bow, keel and contrasting gunwale.
export function canoe(){
 const pos=[],colors=[],c=new T.Color();
 let prev;
 for(let i=-10;i<=10;i++){
  const u=i/10,w=.56*(1-.995*u*u),y=.16*u**4;
  const row=[[-1,.24],[-1,.18],[-.95,.02],[-.65,-.18],[0,-.23],[.65,-.18],[.95,.02],[1,.18],[1,.24],[.88,.24],[.77,.04],[.54,-.095],[-.54,-.095],[-.77,.04],[-.88,.24],[-1,.24]].map(([a,b])=>[1.44*u,y+b,a*w]);
  if(prev)for(let j=0;j<row.length-1;j++){
   c.set(j===0||j===7||j===8||j===14?'#673c28':j===1||j===6?'#ffd785':j<8?'#c25025':'#a46c40');
   for(const p of [prev[j],row[j],row[j+1],prev[j],row[j+1],prev[j+1]]){pos.push(...p);colors.push(c.r,c.g,c.b)}
  }
  prev=row;
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const hull=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}));
 hull.castShadow=hull.receiveShadow=true;return hull;
}
