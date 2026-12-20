import * as T from 'three';
import {ITEMS} from './data.js';
const list=[
 ['Rahmen','leichtbau',4,0x448c89],['Motor','motor',12,0xe48440],['Akku','akkupack',8,0x6eb369],
 ['Rad','reifen',3,0x202a34],['Achse','achse',3,0x7e91a5],['Scheibe','scheibe',3,0x98e2eb],['Platte','platte',8,0xb1bfcb],
 ['Flügel','rotorblatt',2,0xa7dddd],['Schwimmer','balken',2,0xcb8853],['Sitz','polster',3,0xbd6458],['Scheinwerfer','ledmodul',1,0xfcdb71]
];
const cube=new T.BoxGeometry(),wheel=new T.CylinderGeometry(.5,.5,1,24).rotateX(Math.PI/2);
const materials=list.map(([,,,color],i)=>new T.MeshStandardMaterial({color,metalness:.18,roughness:.54,transparent:i===5,opacity:i===5?.55:1}));
const highlight=new T.MeshStandardMaterial({color:'#f7d14e',emissive:'#66410b'});
export function starter(type){
 if(type==='schiene')type='rover';if(type==='helikopter')type='flieger';
 const p=[[0,0,42,0,210,18,80,0,0,0],[1,-70,71,0,48,40,62,0,0,0],[2,65,65,0,42,30,60,0,0,0],[9,0,60,0,46,18,54,0,0,0]];
 for(const s of [-1,1]){
   if(type==='rover'||type==='flieger'){
     p.push([4,70*s,32,0,14,14,126,0,0,0]);
     for(const side of [-1,1])p.push([3,70*s,32,side*62,64,64,18,0,0,0]);
   }
   if(type==='flieger')p.push([7,0,46,142*s,84,10,224,0,0,0]);
   if(type==='bootshaus')p.push([8,0,20,45*s,240,40,38,0,0,0]);
 }
 return p;
}
export const encodeFree=a=>'V37'+JSON.stringify(a);
const rotation=p=>new T.Euler(...p.slice(7).map(v=>v*Math.PI/180));
export function freeStats(code,type){
 if(type==='schiene')type='rover';if(type==='helikopter')type='flieger';
 if(typeof code!=='string'||code.length>12000||!code.startsWith('V37'))return null;
 let data;try{data=JSON.parse(code.slice(3));}catch{return null;}
 if(!Array.isArray(data)||!data.length||data.length>96)return null;
 const bill={},center=[0,0,0],bounds=[],support=new Set();
 let mass=0,motors=0,area=0;
 for(const p of data){
   if(!Array.isArray(p)||p.length!==10||!p.every(Number.isInteger)||!list[p[0]]||p.slice(1,4).some(n=>Math.abs(n)>600)||p[2]<0||p.slice(4,7).some(n=>n<5||n>400)||p.slice(7).some(n=>Math.abs(n)>180))return null;
   const [k,x,y,z,w,h,d]=p,[,item,weight]=list[k],units=Math.max(1,Math.ceil(w*h*d/170000));
   const kg=units*weight;mass+=kg;bill[item]=(bill[item]||0)+units;
   for(let i=0;i<3;i++)center[i]+=kg*p[i+1]/100;
   if(k===1)motors++;
   const size=new T.Vector3(w,h,d),box=new T.Box3().setFromCenterAndSize(new T.Vector3(),size).applyMatrix4(new T.Matrix4().makeRotationFromEuler(rotation(p))).translate(new T.Vector3(x,y,z));
   bounds.push(box.expandByScalar(2));
   if(k===(type==='rover'?3:type==='flieger'?7:8)&&(type!=='rover'||Math.abs(box.min.y+2)<=6)){
     support.add(Math.sign(z));area+=type==='bootshaus'?w*h*d/10000:w*d/1000;
   }
 }
 const linked=new Set([0]);for(const i of linked)for(let j=0;j<data.length;j++)if(bounds[i].intersectsBox(bounds[j]))linked.add(j);
 for(let i=0;i<3;i++)center[i]/=mass;
 const balance=Math.max(.25,1-.38*Math.abs(center[2])-.14*Math.abs(center[0])-.14*center[1]);
 const error=linked.size!==data.length?'Lose Teile verbinden.':!motors||!bill.akkupack||!bill.polster?'Motor, Akku und Sitz nötig.':
 !support.has(-1)||!support.has(1)?'Links und rechts Bodenkontakt, Flügel oder Schwimmer vorsehen.':
 type==='rover'&&(!bill.achse||data.filter(p=>p[0]===3).length<3)?'Achse und drei Räder nötig.':
 type!=='rover'&&area*4<mass?'Auftrieb zu gering. Fläche vergrössern.':'';
 return {data,bill,mass,center,balance,error,speed:1+balance*Math.min(2.8,145*motors/(mass+20))};
}
export function freeModel(stats,chosen=-1){
 const g=new T.Group();g.userData.factor=stats.speed;
 stats.data.forEach((p,i)=>{
   const [k,x,y,z,w,h,d]=p,o=new T.Mesh(k===3?wheel:cube,i===chosen?highlight:materials[k]);
   o.scale.set(w/100,h/100,d/100);o.position.set(x/100,y/100,z/100);o.rotation.copy(rotation(p));o.castShadow=true;
   if(k===3){o.name='wheel';const hub=new T.Mesh(cube,materials[4]);hub.scale.set(.76,.12,1.04);o.add(hub);}
   g.add(o);
 });return g;
}
export function freeUI(b,state,act){
 const old=state.journey.designs?.[b.id],base=freeStats(old,b.type);
 let parts=base?.data||starter(b.type),i=0,yaw=.72,pitch=.5,model;
 const d=document.createElement('dialog');d.id='free37';document.body.append(d);
 d.innerHTML='<header>Freier Fahrzeugbau · cm / Grad<button id="close37">Schliessen</button></header><main class="draft"><div><canvas style="width:100%;aspect-ratio:1.25;touch-action:none"></canvas><p>Zum Drehen ziehen. Gelb zeigt das ausgewählte Teil.</p><div id="stats37"></div></div><div id="params37"></div></main><footer><span></span><button id="mount37">Montieren</button></footer>';
 const $=sel=>d.querySelector(sel),canvas=$('canvas'),scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.01,100);
 const renderer=new T.WebGLRenderer({canvas,antialias:true});renderer.setSize(580,464,false);
 scene.background=new T.Color('#112734');scene.add(new T.HemisphereLight(0xffffff,0x8d97af,2.3),new T.GridHelper(12,24,0x509887,0x254152));
 const sun=new T.DirectionalLight(0xffe6c7,2);sun.position.set(5,7,2);scene.add(sun);
 function draw(){
   const stats=freeStats(encodeFree(parts),b.type);if(!stats)return;
   if(model)scene.remove(model);model=freeModel(stats,i);scene.add(model);
   const box=new T.Box3().setFromObject(model),center=box.getCenter(new T.Vector3()),r=Math.max(1,box.getSize(new T.Vector3()).length()*.56);
   camera.left=-r*1.25;camera.right=r*1.25;camera.top=r;camera.bottom=-r;camera.updateProjectionMatrix();
   camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(22).add(center);camera.lookAt(center);renderer.render(scene,camera);
   $('#stats37').textContent=stats.mass+' kg · Stabilität '+Math.round(stats.balance*100)+' % · '+Object.entries(stats.bill).map(([k,n])=>n+' '+ITEMS[k].name).join(' · ');
   $('footer span').textContent=stats.error||'Antriebsfaktor × '+stats.speed.toFixed(2);$('#mount37').disabled=!!stats.error;
 }
 function inputs(){
   $('#params37').innerHTML='<select id="part37">'+parts.map((p,j)=>'<option '+(i===j?'selected':'')+' value="'+j+'">'+(j+1)+' · '+list[p[0]][0]+'</option>').join('')+'</select> <select id="type37">'+list.map(([n],j)=>'<option value="'+j+'" '+(parts[i][0]===j?'selected':'')+'>'+n+'</option>').join('')+'</select><p class="line"><button id="add37">+ Teil</button><button id="copy37">Duplizieren</button><button id="del37">Entfernen</button></p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">'+['X','Höhe Y','Z','Länge','Höhe','Breite','Drehung X','Y','Z'].map((label,k)=>'<label>'+label+'<input style="width:100%" type="number" data-k="'+(k+1)+'" min="'+(k<3?k===1?0:-600:k<6?5:-180)+'" max="'+(k<3?600:k<6?400:180)+'" value="'+parts[i][k+1]+'"></label>').join('')+'</div><p>Teile müssen sich berühren. Die Fahrzeugmitte ist der Fahrersitz. Bis 96 Teile. Ausgebaute Teile verfallen.</p><button id="reset37">Vorlage</button> <button id="blank37">Leer beginnen</button>';
   draw();
 }
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){yaw-=e.movementX*.012;pitch=Math.max(-1.45,Math.min(1.45,pitch+e.movementY*.012));draw();}};
 d.oninput=e=>{const k=e.target.dataset.k;if(k&&e.target.value!==''&&e.target.checkValidity()){parts[i][+k]=+e.target.value;draw();}};
 d.onchange=e=>{if(e.target.id==='part37')i=+e.target.value;else if(e.target.id==='type37')parts[i][0]=+e.target.value;else if(e.target.dataset.k){e.target.value=parts[i][+e.target.dataset.k];return;}inputs();};
 d.onclick=e=>{
   const id=e.target.id;if(!e.target.matches('button'))return;
   if(id==='close37')return d.close();
   if(id==='mount37'){act({a:'design',id:b.id,code:encodeFree(parts),base:old??null});return d.close();}
   if(id==='del37'&&parts.length>1){parts.splice(i,1);i=Math.max(0,i-1);}
   if(['copy37','add37'].includes(id)&&parts.length<96){parts.push(id==='copy37'?[...parts[i]]:[0,0,80,0,40,40,40,0,0,0]);i=parts.length-1;}
   if(id==='reset37'||id==='blank37'){parts=starter(b.type);if(id==='blank37')parts.length=1;i=0;}
   inputs();
 };
 d.onclose=()=>{renderer.dispose();renderer.forceContextLoss();d.remove();};d.showModal();inputs();
}
