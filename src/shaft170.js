import * as T from 'three';
import {extract} from './deposits16.js';

const dirs=[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0],[0,1,0],[0,-1,0]];
const add=(p,d)=>p.map((x,i)=>x+d[i]);
const valid=p=>p.every(Number.isInteger)&&Math.max(Math.abs(p[0]),Math.abs(p[2]))<=24&&p[1]<=0&&p[1]>=-24;
const origin=[0,0,0];
export function shaft170(s){
 const j=s.journey;
 return j.vox170??={cells:{'0,0,0':{post:true}},pos:[0,0,0],steps:0};
}
export function drill(s,op,i){
 const m=shaft170(s),c=m.cells;
 if(op==='exit'){m.pos=[...origin];return 'Zurück am Aufzug.'}
 if(op==='post'||op==='drain'){
  const a=c[m.pos],k=op==='post'?'holz':'stein';
  if(op==='post'?a.post:!a.wet)return 'Hier nicht nötig.';
  if(!s.creative&&!(s.inv[k]>=2))return 'Zwei '+(k==='holz'?'Holz':'Stein')+' fehlen.';
  if(!s.creative)s.inv[k]-=2;
  if(op==='post')a.post=true;else {a.seal=true;a.wet=false}
  return op==='post'?'Stütze gesetzt.':'Wasser abgedichtet.';
 }
 if(!Number.isInteger(i)||!dirs[i])return 'Richtung wählen.';
 const q=add(m.pos,dirs[i]),key=q.join();
 if(!valid(q))return 'Rand der Grube.';
 if(op==='move'){
  if(!c[key]||c[key].rubble)return 'Zuerst freigraben.';
  if(c[key].wet&&!s.creative&&!(s.inv.pumpe16||s.journey.deep16?.addons?.pumpe16))return 'Wasser! Dichte den Zufluss ab oder baue eine Pumpe.';
  m.pos=q;return 'Gang betreten.';
 }
 if(op==='seal'&&c[key]?.wet){
  if(!s.creative&&!(s.inv.stein>=2))return 'Zwei Stein fehlen.';
  if(!s.creative)s.inv.stein-=2;
  c[key].wet=false;c[key].seal=true;return 'Zufluss abgedichtet.';
 }
 if(op!=='cut'||c[key]&&!c[key].rubble)return 'Gang ist frei.';
 if(!c[key]&&Object.keys(c).length>=720)return 'Ausbaugrenze erreicht.';
 const [x,y,z]=q,clear=c[key]?.rubble;
 const wet=!clear&&y<=-2&&Math.abs(x*17+z*31+y*13)%19===0;
 c[key]={wet};m.steps++;
 let ore;
 if(!clear){
  s.inv.stein=(s.inv.stein||0)+1;
  ore=extract(s,(m.x||0)+x*2,(m.z||0)+z*2,Math.abs(y)*2+4);
 }
 const protectedBy=Object.keys(c).filter(k=>c[k].post).map(k=>k.split(',').map(Number));
 const safe=p=>protectedBy.some(a=>Math.hypot(...a.map((v,j)=>v-p[j]))<=3.1);
 if(!safe(q)&&m.steps%4===0){
  const old=Object.keys(c).find(k=>k!==key&&k!==m.pos.join()&&!c[k].rubble&&!safe(k.split(',').map(Number)));
  if(old){c[old]={rubble:true};return 'Einsturz! Schutt erneut freigraben. Alle drei Zellen abstützen.'}
 }
 return clear?'Schutt entfernt.':wet?'Grundwasser getroffen!':'+1 Stein'+(ore?' · +'+ore.amount+' '+ore.k:'');
}
export function seep(m){
 const flood=new Set();
 for(const key in m.cells){
  if(!m.cells[key].wet)continue;
  const p=key.split(',').map(Number);
  for(const d of dirs){
   const q=add(p,d),a=m.cells[q];
   if(q[1]<0&&d[1]<=0&&a&&!a.wet&&!a.seal&&!a.rubble)flood.add(q.join());
  }
 }
 for(const k of flood)m.cells[k].wet=true;
 return flood.size;
}
export function mineView(d,s,send){
 const canvas=document.createElement('canvas'),out=document.createElement('p');
 canvas.style.cssText='display:block;width:100%;height:min(36vh,330px);border-radius:12px;touch-action:none';
 d.append(canvas,out);
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(73,1,.025,60);
 scene.background=new T.Color(0x223240);scene.fog=new T.FogExp2(0x172432,.046);
 const torch=new T.PointLight(0xffedca,10,12);scene.add(torch,new T.AmbientLight(0xbbddee,.48));
 const cube=new T.BoxGeometry(),obj=new T.Object3D(),color=new T.Color();
 const mesh=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),12000);
 mesh.frustumCulled=false;scene.add(mesh);
 let dir=0,pitch=0,stamp='',msg='',last=0;
 function paint(){
  const m=shaft170(s),key=JSON.stringify(m)+dir+'/'+pitch;
  if(key===stamp)return;stamp=key;
  mesh.count=0;
  function box(x,y,z,w,h,l,tint){
   obj.position.set(x,y,z);obj.scale.set(w,h,l);obj.updateMatrix();
   mesh.setMatrixAt(mesh.count,obj.matrix);mesh.setColorAt(mesh.count++,color.set(tint));
  }
  for(const k in m.cells){
   const p=k.split(',').map(Number),[x,y,z]=p.map(v=>v*2.4),a=m.cells[k];
   if(a.rubble){box(x,y,z,2.4,2.4,2.4,0x886350);continue}
   dirs.forEach((v,i)=>{
    if(m.cells[add(p,v)])return;
    const [u,r,t]=v;
    const shade=[0x695046,0x7b6657,0x74665c,0x8a7664][Math.abs(p[0]+p[1]*5+p[2]*3+i)%4];
    box(x+u*1.24,y+r*1.24,z+t*1.24,u?.09:2.4,r?.09:2.4,t?.09:2.4,shade);
    if(!r)for(const side of [-1,1])box(x+u*1.178,y+.56*side,z+t*1.178,u?.04:2.37,.068,t?.04:2.37,0x574538);
   });
   if(a.post)for(const side of [-1,1]){box(x+side*1.04,y,z,.15,2.4,.18,0xb37d48);box(x,y+1.04,z+side*.1,2.25,.17,.2,0xb37d48)}
   if(a.wet)box(x,y-.87,z,2.39,.65,2.39,0x248daf);
   if(a.seal)box(x,y-1.12,z,2.3,.12,2.3,0x567781);
  }
  mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
  camera.position.set(...m.pos.map(v=>2.4*v));camera.rotation.set(pitch,-dir*Math.PI/2,0,'YXZ');torch.position.copy(camera.position);
  const w=canvas.clientWidth||400,h=canvas.clientHeight||240;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.render(scene,camera);
  const ahead=m.cells[add(m.pos,dirs[aim()])];
  out.textContent=['Nord','Ost','Süd','West','Oben','Unten'][aim()]+' · '+(ahead?.wet?'Wasser':ahead?.rubble?'Schutt':ahead?'Frei':'Fels')+' · '+m.pos.map(x=>x*2).join(' / ')+' m · '+(m.cells[m.pos].post?'Gestützt':'Ohne Stütze')+' '+msg;
 }
 const aim=()=>pitch>1?4:pitch< -1?5:dir;
 const controls={
  a:['↶',()=>{dir=(dir+3)%4;pitch=0}],d:['↷',()=>{dir=(dir+1)%4;pitch=0}],
  q:['↑ Blick',()=>pitch=1.54],x:['↓ Blick',()=>pitch=-1.54],
  h:['Boden abdichten',()=>send('drain')],k:['Graben',()=>send('cut',aim())],w:['Gehen / Klettern',()=>send('move',aim())],
  f:['Stütze · 2 Holz',()=>send('post')],g:['Abdichten · 2 Stein',()=>send('seal',aim())],
  r:['Zum Aufzug',()=>send('exit')]
 };
 function run(key){msg=controls[key][1]()||'';if(typeof msg!=='string')msg='';stamp='';paint()}
 for(const [k,[label]] of Object.entries(controls)){
  const el=document.createElement('button');el.textContent=k.toUpperCase()+' '+label;el.onclick=()=>run(k);d.append(el);
 }
 const help=document.createElement('p');help.textContent='A/D richten den Blick wieder geradeaus. Stütze alle drei Felder. Wasser fliesst seitwärts und abwärts. Die Gruppe erkundet die Grube gemeinsam.';d.append(help);
 d.onkeydown=e=>{const k=e.key.toLowerCase();if(Object.hasOwn(controls,k)){e.preventDefault();e.stopPropagation();if(!e.repeat)run(k)}};
 const timer=setInterval(()=>{if(Date.now()-last>180){paint();last=Date.now()}},220);
 paint();
 return ()=>{clearInterval(timer);d.onkeydown=null;mesh.dispose();cube.dispose();mesh.material.dispose();renderer.dispose();renderer.forceContextLoss()};
}
