import {dress} from './parts19.js';
import {carve16,slope16,tracks16} from './carve16.js';
import {flotation} from './swell15.js';
import {climate,meteo,switchWeather} from './climate15.js';
import * as T from 'three';
import {freshwater} from './map14.js';
import {earth,local,quality,snowline} from './geo13.js';
export function gear(p,scene,height,allowed,toast,hasCamp,deploy,dive,diving,surface,openAnimals,particles){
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
 const carve={speed:0,edge:0,heading:0},trail=tracks16(scene,height);
 let rig=travelRig(),{group,kits}=rig;scene.add(group);
 const motion={speed:0,turn:0,stop:0,air:0,land:0,phase:0,tilt:0,roll:0,push:0};
 let wasAir=false,turn=0,stopping=false;
 button.onclick=()=>{
  if(!allowed())return;
  const loc=local(p.pos.x,p.pos.z);
  dialog.innerHTML='<h2>Unterwegs</h2><p>'+loc.map(v=>v.toFixed(5)).join(', ')+' · '+quality(...loc)+'</p><p>Mit WASD oder dem Stick anschieben und lenken. Auf Ski mit W abstossen, mit A und D Kurven fahren, mit S bremsen und mit der Leertaste springen. Ski und Schlitten gleiten bergab schneller. Schneeschuhe helfen bergauf.</p>';
  const c=climate(...loc),wx=document.createElement('button');
  wx.textContent=(meteo.on?'✓ ':'')+'Aktuelles Wetter · '+meteo.status;
  wx.onclick=()=>{switchWeather();dialog.close()};
  const desc=document.createElement('p');
  desc.textContent=c.name+' ('+c.code+') · Beim Einschalten wird der gerundete Spielort an Open-Meteo gesendet. Im Koop bestimmt die Spielleitung den Niederschlag.';
  const credit=document.createElement('a');credit.href='https://open-meteo.com/';credit.target='_blank';credit.textContent='Wetterdaten von Open-Meteo ↗';
  const book=document.createElement('button');
  book.textContent='Tierlexikon · ⇧ I';book.onclick=()=>{dialog.close();openAnimals()};
  dialog.append(book,desc,wx,credit);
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
    mode=i;speed=0;carve.edge=0;last=0;heading=null;dialog.close();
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
  style19(styles){
   if(!changed19(rig,styles))return;
   group.removeFromParent();rig=travelRig(styles);({group,kits}=rig);scene.add(group);
  },
  get packet(){
   if(!this.active||!mode||p.gondola15||diving())return null;
   return [mode,...['speed','turn','stop','air','land','phase','tilt','roll','push'].map(k=>Math.round(motion[k]*100)/100)];
  },
  show(on){
   swim.hidden=!on||!(this.float||diving()||p.swimming&&height(p.pos.x,p.pos.z)<-1);
   const label=this.float?'Aussteigen':diving()?'Auftauchen':'Tauchen';
   if(swim.textContent!==label)swim.textContent=label;
   button.hidden=!on;if(!on)group.visible=false;
   if(on&&performance.now()>last){last=performance.now()+250;button.textContent=names[mode]+(mode===1||mode===2?' · '+Math.round(speed*3.6)+' km/h':'')+' ▾ · '+Math.round(p.pos.y)+' m';button.title='Ausrüstung (Shift + G) · '+Math.round(speed*3.6)+' km/h'}
  },
  get skiing(){return this.active&&mode===1},
  loseSpeed(){speed*=.33},
  move(dt,x,z,yaw,valid){
   this.launch=0;this.slopeVy=0;this.powder=false;
   const h=height(p.pos.x,p.pos.z),water=h<.05||freshwater(p.pos.x,p.pos.z);
   this.float=valid&&mode===4&&water;
   if(!valid||!mode||dialog.open||water!==(mode===4)){this.active=false;speed=0;heading=null;this.fast=false;this.wasSlope=null;this.forward=0;return 0}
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
   const fill=earth.fill16?.[Math.round(p.pos.x)+','+Math.round(p.pos.z)]?.at(-1);
   const snow=fill?fill==='schnee':h>=snowline(earth.origin[0])||terrainSnow();
   const target=mode===4?6:mode===3?5.8:Math.min(29,Math.max(1.4,(mode===1?7:4)+grade*28)*(snow?1:.42));
   speed=T.MathUtils.damp(speed,input*target,input?1.7:3.6,dt);
   return speed<.05?0:speed;
  },
  // skis and sledge: real momentum. Gravity pulls you down the slope, snow friction and air drag slow you down,
  // A/D (or the stick) carve the turn, W pushes with the poles when slow, S brakes (snowplough). Letting go keeps you gliding.
  glide(dt,x,z,yaw,h,input){
   const sk=mode===1,air=!p.onGround;
   turn=0;stopping=false;
   if(heading===null)heading=sk?-yaw:p.face!==undefined?Math.atan2(Math.cos(p.face),Math.sin(p.face)):0;
   let fx=Math.sin(heading),fz=-Math.cos(heading);
   const fill=earth.fill16?.[Math.round(p.pos.x)+','+Math.round(p.pos.z)]?.at(-1);
   const snow=fill?fill==='schnee':h>=snowline(earth.origin[0])||terrainSnow();
   if(sk){
    this.powder=snow;
    const {grade,side,cos}=slope16(height,p.pos,heading);
    if(!air){
     carve.speed=speed;carve.heading=heading;
     const result=carve16(carve,dt,x,z,snow,grade,side);
     heading=carve.heading;speed=carve.speed;turn=carve.edge;stopping=result.brake;
     motion.push=T.MathUtils.damp(motion.push,result.push?1:0,9,dt);
     const up=-speed*grade*cos;
     if(speed>6&&this.wasSlope!=null&&this.wasSlope-up>2.4)this.launch=this.wasSlope;
     this.slopeVy=up;this.wasSlope=up;
    }else{this.wasSlope=null;motion.push*=Math.exp(-dt*6)}
    fx=Math.sin(heading);fz=-Math.cos(heading);
    this.x=fx*Math.cos(yaw)-fz*Math.sin(yaw);this.z=fx*Math.sin(yaw)+fz*Math.cos(yaw);
    this.fast=speed>7;
    if(speed<.1)p.face=Math.PI/2-heading;
    if(!air)this.forward=speed*cos;
    return speed<.05?0:air?(this.forward||speed):speed*cos;
   }
   if(!air){
    const ahead=height(p.pos.x+fx*1.2,p.pos.z+fz*1.2),grade=(h-ahead)/1.2,slope=grade/Math.sqrt(1+grade*grade);
    let acc=9.81*slope*(sk?.92:.85);
    const mu=(snow?(sk?.05:.06):(sk?.32:.4))*9.81;acc-=Math.sign(speed)*mu;
    acc-=.0032*speed*speed*Math.sign(speed);
    let brake=false;
    if(input){
     const wx=x*Math.cos(yaw)+z*Math.sin(yaw),wz=-x*Math.sin(yaw)+z*Math.cos(yaw),want=Math.atan2(wx,-wz);
     let d=want-heading;d=Math.atan2(Math.sin(d),Math.cos(d));
     if(Math.abs(d)>2.3&&speed>.6){brake=stopping=true}
     else{turn=T.MathUtils.clamp(d*1.3,-1,1);
      const rate=(sk?2.6:1.5)*(speed<2?1.6:1)/(1+speed*.025);heading+=Math.sign(d)*Math.min(Math.abs(d),rate*dt*input);
      // carving costs a little speed, pushing with the poles helps when slow
      acc-=Math.abs(d)*speed*.12;if(Math.abs(d)<.6&&speed<(sk?7:4))acc+=(sk?4.4:2)*input;}
    }
    if(brake)acc-=(sk?11:7)*Math.sign(speed)+speed*.3;

    speed=Math.max(0,Math.min(38,speed+acc*dt));
    if(speed<.08&&!input)speed=0;
   }
   this.fast=speed>7;
   motion.push=T.MathUtils.damp(motion.push,sk&&input&&speed<7&&!air&&!stopping?1:0,10,dt);
   fx=Math.sin(heading);fz=-Math.cos(heading);
   // the main loop turns this back into a world direction
   this.x=fx*Math.cos(yaw)-fz*Math.sin(yaw);this.z=fx*Math.sin(yaw)+fz*Math.cos(yaw);
   return speed<.05?0:speed;
  },
  alignBoat(){
   if(!this.active||mode!==4||!this.float||p.gondola15||diving())return false;
   const {x,z}=p.pos;
   const h=flotation(x,z,p.face,surface);
   if(h.y< -50)return false;
   motion.roll=h.roll;motion.tilt=h.pitch;group.position.set(x,h.y,z);group.rotation.set(h.roll,p.face,h.pitch,'YXZ');
   p.obj.position.y=h.y-.58;
   p.pos.y=p.visY=h.y;p.vy=0;
   return true;
  },
  pose(dt=.016){
   trail(p.pos,this.skiing&&this.powder&&p.onGround&&speed>.5);
   if(this.skiing&&this.powder&&p.onGround&&speed>2&&particles){
    const strength=Math.abs(turn)+Number(stopping)+(wasAir?2:0);
    if(Math.random()<dt*(3+30*strength)){
     const s=turn>0?-1:1;
     particles.emit('soft',Math.ceil(2+strength*3),{x:p.pos.x-.5*Math.cos(p.face),y:p.pos.y+.12,z:p.pos.z+.5*Math.sin(p.face)},()=>({
      vx:s*Math.sin(p.face)*3*Math.random(),vz:s*Math.cos(p.face)*3*Math.random(),vy:.7+Math.random()*strength*2,g:6,size:.055+.08*Math.random(),life:.25+Math.random()*.36,r:.83,gg:.92,b:1
     }));
    }
   }
   group.visible=!!this.active&&p.obj.visible&&allowed();
   if(!this.active)return;
   kits.forEach((g,i)=>g.visible=i===mode);
   const {x,y,z}=p.pos,dx=Math.cos(p.face),dz=-Math.sin(p.face);
   const tilt=mode===4?0:Math.atan((height(x+dx,z+dz)-height(x-dx,z-dz))/2);
   // smooth tilt; in the air the skis keep their angle instead of following the ground far below
   if(p.onGround)tiltS+=(tilt-tiltS)*Math.min(1,dt*10);
   group.position.set(x,y+.018,z);group.rotation.set(0,p.face,mode===4?0:tiltS,'YXZ');
   motion.speed=speed;
   motion.phase=(motion.phase+dt*Math.min(8,speed*1.6))%(Math.PI*2);
   motion.turn=T.MathUtils.damp(motion.turn,turn*Math.min(1,speed/5),9,dt);
   motion.stop=T.MathUtils.damp(motion.stop,stopping?1:0,11,dt);
   motion.air=T.MathUtils.damp(motion.air,p.onGround?0:1,10,dt);
   motion.land=wasAir&&p.onGround?1:motion.land*Math.exp(-dt*8);
   wasAir=!p.onGround;
   if(mode!==4){motion.tilt=tiltS;
    if(mode!==1)motion.roll=0;
    else if(p.onGround)motion.roll=T.MathUtils.damp(motion.roll,Math.atan2(height(x+dz,z-dx)-height(x-dz,z+dx),2*Math.cos(tiltS)),10,dt)}
   travelPose(rig,p,mode,motion);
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

function changed19(rig,styles){return rig.kits.some((g,i)=>g.userData.style19!==styles?.['gear'+i])}
export function travelRig(styles){
 const group=new T.Group();group.name="Reiseausrüstung";group.visible=false;
 const kits=[0,1,2,3,4].map(()=>new T.Group());group.add(...kits);
 function part(i,x,y,z,l,h,w,color,tilt=0){
  const m=new T.Mesh(new T.BoxGeometry(l,h,w),new T.MeshStandardMaterial({color,roughness:.55}));
  m.position.set(x,y,z);m.rotation.z=tilt;m.castShadow=true;(i===1?skiParent:kits[i]).add(m);return m;
 }
 let skiParent;const runners=[],poles=[];
 for(const s of [-1,1]){
  skiParent=new T.Group();kits[1].add(skiParent);runners.push(skiParent);
  part(1,0,.03,0,1.85,.055,.12,'#176088');
  part(1,.99,.09,0,.2,.055,.12,'#ff673a',.55);
  part(1,.52,.063,0,.34,.014,.12,'#f9b33d');
  const pole=new T.Group();kits[1].add(pole);poles.push(pole);
  const runner=skiParent;skiParent=pole;
  part(1,0,-.53,0,.027,1.29,.027,'#344552');
  part(1,0,-1.08,0,.133,.032,.13,'#fa7538');
  part(1,0,0,0,.054,.19,.055,'#202d35');skiParent=runner;
  part(2,0,.06,.28*s,1.72,.09,.08,'#314651');
  part(2,.9,.127,.28*s,.21,.09,.08,'#f36242',.63);
  for(const x of [-.48,.4])part(2,x,.21,.28*s,.08,.33,.08,'#855731');
  part(3,-.07,.02,.15*s,.64,.042,.22,'#ff8547');
  part(1,0,.071,0,.33,.03,.155,'#1b2c39');
  for(const end of [-1,1])part(1,end*.151,.113,0,.044,.065,.158,'#ed763f');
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
 kits.forEach((k,i)=>{k.userData.style19=styles?.['gear'+i];dress(k,k.userData.style19)});
 return {group,kits,paddle,runners,poles};
}

// The pilot and every observer use the same articulation and slope frame.
export function travelPose(rig,p,mode,m){
 const {group,kits,paddle,runners,poles}=rig;
 kits.forEach((o,i)=>o.visible=i===mode);
 const {turn,stop,air,land,speed,phase,push,tilt,roll}=m;
 const stroke=Math.sin(phase),v=Math.min(1,speed/18),bank=turn*(1-air);
 if(mode===3)return;
 if(mode!==1){
  p.obj.position.y=p.pos.y+(mode===4?-.58:-.42);
  p.legL.rotation.z=p.legR.rotation.z=1.36;
  p.body.rotation.set(roll*.64,mode===4?.18*stroke:0,tilt-.19);
  p.armL.rotation.z=.69+.34*stroke;p.armR.rotation.z=.69-.34*stroke;
  p.armL.rotation.x=-.25;p.armR.rotation.x=.25;
  const home=paddle.userData.home19;
  paddle.rotation.set(.47*stroke+(home?.[2]||0),.31*Math.cos(phase)+(home?.[3]||0),home?.[4]||0);
  paddle.position.set(.28+.18*Math.cos(phase*2),.64-.08*stroke**2,0);if(home)paddle.position.add(paddle.userData.offset19);
  for(const bend of p.joints||[])bend(.43);
  return;
 }
 const tuck=Math.min(1,.14+.54*v+.31*stop+.48*air+.58*land+.18*Math.abs(bank));
 group.position.copy(p.pos);
 group.rotation.set(roll,p.face,tilt,'YZX');
 p.obj.position.copy(p.pos);p.obj.rotation.y=p.face;
 if(p.hipHeight)p.body.position.y=p.hipHeight;
 const frame=rig.frame??=new T.Quaternion();
 frame.copy(p.obj.quaternion).invert().multiply(group.quaternion);
 p.body.rotation.set(.38*bank,-.12*bank,-.58*tuck+.07*push*stroke,'YXZ');
 p.body.quaternion.premultiply(frame);
 const invBody=(rig.invBody??=new T.Quaternion()).copy(p.body.quaternion).invert().multiply(frame);
 group.updateWorldMatrix(true,false);
 const intoKit=(rig.intoKit??=new T.Matrix4()).copy(group.matrixWorld).invert();
 const tmp=rig.tmp??=new T.Vector3();
 const rot=rig.rot??=new T.Quaternion();
 for(let i=0;i<2;i++){
  const s=i?1:-1,swing=Math.sin(phase+s*.22)*push;
  const leg=i?p.legR:p.legL,arm=i?p.armR:p.armL;
  const flex=.19+.72*tuck+.14*s*bank,elbow=.4+.53*tuck+.16*swing;
  arm.rotation.set(-s*(.22+.48*air+.23*stop+.16*Math.abs(bank)),0,.32+.39*tuck+.74*swing-.19*s*bank);
  p.joints?.[i](flex);p.joints?.[i+2](elbow);
  const ski=runners[i],pole=poles[i];
  ski.rotation.set(.18*bank,s*(.13*stop-.035*air),air*(.08+.055*s));
  // Cancel the knee rotation at the sole, keeping the boot parallel to the binding.
  const bend=contact(tmp,.05,-.9,0,-.43,-flex);
  rot.setFromAxisAngle(axisZ,-bend);
  leg.quaternion.copy(invBody).multiply(ski.quaternion).multiply(rot);
  leg.updateWorldMatrix(true,false);
  ski.position.copy(tmp).applyMatrix4(leg.matrixWorld).applyMatrix4(intoKit);
  // Custom suit proportions can skew the sole. Align the ski normal with its actual plane.
  const normal=rig.normal??=new T.Vector3(),up=rig.up??=new T.Vector3();
  const mat=rig.mat??=new T.Matrix3();
  mat.getNormalMatrix(leg.matrixWorld);
  normal.set(-Math.sin(bend),Math.cos(bend),0).applyNormalMatrix(mat).transformDirection(intoKit);
  up.set(0,1,0).applyQuaternion(ski.quaternion);
  if(leg.parent)ski.quaternion.premultiply(rot.setFromUnitVectors(up,normal));
  ski.position.sub(tmp.set(0,.086,0).applyQuaternion(ski.quaternion));
  arm.updateWorldMatrix(true,false);
  contact(pole.position,.083,-.547,.034*s,-.29,elbow);
  pole.position.applyMatrix4(arm.matrixWorld).applyMatrix4(intoKit);
  pole.rotation.set(-s*(.12+.25*air),0,-.36-.64*tuck+.61*swing-.19*bank*s);
 }
 // Centre the skier over the snow without moving the physical player or the camera.
 tmp.copy(runners[0].position).add(runners[1].position).multiplyScalar(-.5);
 tmp.y+=.015;
 for(const o of [...runners,...poles])o.position.add(tmp);
 p.obj.position.add(tmp.applyQuaternion(group.quaternion));
}

const axisZ=new T.Vector3(0,0,1);
// Same linear interpolation between the two authored morph targets as joint() on the GPU.
function contact(out,x,y,z,pivot,angle){
 const a=Math.trunc(angle/.6)*.6,b=a+Math.sign(angle)*.6,t=Math.abs(angle-a)/.6;
 const c=(1-t)*Math.cos(a)+t*Math.cos(b),s=(1-t)*Math.sin(a)+t*Math.sin(b);
 out.set(c*x-s*(y-pivot),pivot+s*x+c*(y-pivot),z);
 return Math.atan2(s,c);
}
export function peerTravel(scene,a,data,dt,styles){
 if(!Array.isArray(data)||data.length!==10||!data.every(Number.isFinite)||![1,2,3,4].includes(data[0]))return;
 if(!a.travel||changed19(a.travel,styles)){a.travel?.group.removeFromParent();a.travel=travelRig(styles);scene.add(a.travel.group)}
 const rig=a.travel,mode=data[0],f=1-Math.exp(-dt*16);
 const m=a.motion152??={};
 for(const [i,k] of ['speed','turn','stop','air','land','phase','tilt','roll','push'].entries()){
  const target=data[i+1],cur=m[k]??target,delta=target-cur;
  m[k]=cur+f*(k==='phase'?Math.atan2(Math.sin(delta),Math.cos(delta)):delta);
 }
 rig.group.visible=true;
 rig.group.position.copy(a.pos);rig.group.rotation.set(m.roll,a.face,m.tilt,'YXZ');
 travelPose(rig,a,mode,m);
}
