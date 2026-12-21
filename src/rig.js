import * as T from 'three';
import {inspect,contour} from './invent.js';
const cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(.5,.5,1,24).rotateX(Math.PI/2),ring=new T.TorusGeometry(.375,.11,8,32);
const colors={stahl:0x63778a,aluminium:0xb7ceda,glas:0x78deef,plastik:0xe88660,kupfer:0xb87047,balken:0x9b6746,keramik:0xdde3dd};
const palette=new Map();
function shape(root,geo,color,w,h,d,x=0,y=0,z=0){
 if(!palette.has(color))palette.set(color,new T.MeshStandardMaterial({color,metalness:.32,roughness:.55}));
 const o=new T.Mesh(geo,palette.get(color));o.scale.set(w,h,d);o.position.set(x,y,z);root.add(o);return o;
}
const gold=0xfdb446,ink=0x182e3d,mint=0x49f4c1;
export function rig(plan,preview=false){
 const root=new T.Group(),nodes=[],info=inspect(plan);
 for(const [i,p] of plan.parts.entries()){
   const joint=new T.Group();(nodes[p.parent]?.joint||root).add(joint);
   joint.position.set(p.x,p.y,p.z);
   const g=new T.Group();joint.add(g);
   const {w,h,d,kind:k}=p,c=colors[p.mat],axis=['x','y','z'][p.axis];
   if(p.axis===0)g.rotation.y=Math.PI/2;
   if(p.axis===1)g.rotation.x=Math.PI/2;
   const box=(...args)=>shape(g,cube,...args),disc=(...args)=>shape(g,cylinder,...args);
   let glow,screen;
   if(k==='propeller'){
     disc(gold,w*.22,h*.22,d);
     for(let i=0;i<4;i++){
       const a=i*Math.PI/2;
       const blade=box(c,w*.41,h*.105,d*.42,Math.cos(a)*w*.29,Math.sin(a)*h*.29,0);
       blade.rotation.set(.4,0,a,'ZXY');
     }
   }else if(k==='solar'){
     box(ink,w,h,d);
     for(let i=-2;i<=2;i++)box(0x347fcd,w*.177,h*.2,d*.9,i*w*.19,h*.54,0);
   }else if(k==='akku'){
     box(ink,w,h,d);box(mint,w*.7,h*.25,d*.08,0,0,d*.51);
   }else if(k==='fuss'){box(ink,w,h,d);box(gold,w*1.8,h*.22,d*1.4,w*.3,-h*.5,0);}
   else if(k==='kabel'){box(ink,w,h*.18,d*.18);for(const j of [-1,1])box(gold,w*.15,h*.28,d*.26,j*w*.46,0,0);}
   else if(k==='luft'){box(c,w*.6,h*.63,d*.6);box(ink,w*.28,h*.5,d*.28,0,h*.52,0);}
   else if(k==='profil'||k==='block'&&p.bore){
     const points=k==='profil'?contour(p):[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
     const outline=new T.Shape(points.map(pt=>new T.Vector2(...pt)));
     if(p.bore){const path=new T.Path();path.absarc(0,0,p.bore/200,0,2*Math.PI,true);outline.holes.push(path);}
     const geo=new T.ExtrudeGeometry(outline,{depth:1,steps:1,bevelEnabled:false}).translate(0,0,-.5);
     shape(g,geo,c,w,h,d);
   }else if(k==='reifen'){
     disc(ink,w,h,d);disc(c,w*.61,h*.61,d*1.06);disc(gold,w*.21,h*.21,d*1.12);
     box(gold,w*.44,h*.08,d*1.08);
   }else if(k==='hydraulik'){
     box(ink,w*.53,h,d*.55);box(gold,w,h*.62,d,0,-h*.18,0);
   }else if(k==='rad'||k==='rolle'){
     disc(c,w*.84,h*.84,d);
     disc(ink,w*.54,h*.54,d*1.05);disc(gold,w*.22,h*.22,d*1.15);
     const n=k==='rad'?Math.min(p.teeth,preview?64:18):4;
     for(let j=0;j<n;j++){
       const a=j*Math.PI*2/n;
       box(k==='rad'?c:gold,w*.16,h*1.8/n,d*.85,.419*w*Math.cos(a),.419*h*Math.sin(a)).rotation.z=a;
     }
   }else if(k==='feder'){
     for(let i=0;i<7;i++)shape(g,ring,c,w,w,h*.42,0,h*(i/6-.5)).rotation.x=Math.PI/2+.15;
   }else if(k==='greifer'||k==='magnet'){
     box(c,w,.26*h,d,0,.35*h);
     for(const s of [-1,1]){box(ink,w*.24,h*.78,d,s*w*.38,-.06*h);box(gold,w*.3,h*.2,d,s*w*.36,-h*.4);}
   }else if(['welle','motor','gelenk','lager','linse'].includes(k)){
     disc(k==='motor'?gold:c,w,h,d);disc(ink,w*.6,h*.6,d*1.12);
     disc(k==='linse'?mint:c,w*.32,h*.32,d*1.3);
     box(gold,w*.12,h*.24,d*1.16,0,h*.32);
   }else if(k==='display'){
     box(ink,w,h,d);screen=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:mint}),64);
     screen.frustumCulled=false;g.add(screen);
   }else if(k==='ram'){
     box(0x116e5c,w,h,d);for(let m=-1;m<=1;m++)box(ink,w*.23,h*.65,d*.2,m*w*.3,0,d*.55);
   }else if(k==='sensor'){
     box(c,w,h,d);disc(ink,w*.85,h*.85,d*.5,0,0,d*.53);glow=disc(mint,w*.43,h*.43,d*.1,0,0,d*.81);
   }else if(k==='kolben'||k==='pumpe'){
     box(c,w,h*.55,d,0,h*.21);box(ink,w*.5,h*.65,d*.55,0,-h*.15);box(gold,w,h*.14,d,0,-h*.45);
   }else{
     box(k==='chip'?ink:c,w,h,d);
     if(['licht','chip','spiegel'].includes(k))glow=box(mint,w*.85,h*.75,d*.1,0,0,d*.54);
   }
   nodes.push({joint,g,p,axis,glow,screen});
 }
 const box=new T.Box3().setFromObject(root),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
 const group=new T.Group(),scale=1/Math.max(size.x,size.y,size.z,100);group.add(root);
 root.scale.setScalar(scale);root.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);
 const matrix=new T.Matrix4();
 function animate(time,on=true,pixels){
   for(const [i,{joint,g,p,axis,glow}] of nodes.entries()){
     const a=time*info.ratios[i]*Math.PI*2;
     joint.rotation[axis]=p.angle*Math.PI/180+(p.join==='dreh'?Math.sin(a)*.8*(p.z<0?-1:1):0);
     if(p.join==='hub')joint.position[axis]=p[axis]+Math.sin(a)*p.h*.25;
     if(['rad','reifen','rolle','motor','welle','propeller'].includes(p.kind))g.rotation.z=a;
     if(p.kind==='feder')g.scale.y=.88+.12*Math.sin(a);
     if(glow)glow.visible=on;
     const display=nodes[i].screen;
     if(display){
       let count=0;
       for(let j=0;j<64;j++)if(pixels?pixels[j]:j%8===(Math.floor(time*4)%8)){
         matrix.makeScale(p.w/10,p.h/10,2);matrix.setPosition((j%8-3.5)*p.w/9,(3.5-Math.floor(j/8))*p.h/9,p.d*.52+1);
         display.setMatrixAt(count++,matrix);
       }
       display.count=count;display.instanceMatrix.needsUpdate=true;
     }
   }
 }
 animate(0);return {group,animate,nodes,dispose(){
   group.removeFromParent();
   for(const n of nodes)if(n.screen){n.screen.dispose();n.screen.material.dispose();}
   group.traverse(o=>{if(o.geometry?.isExtrudeGeometry||o.geometry?.type==='ExtrudeGeometry')o.geometry.dispose();});
 }};
}
export function drawRigs(w,s,dt){
 const units=s.journey.inventions?.units;if(!units)return;
 for(const [id,u] of Object.entries(units)){
   const b=w.byId(+id);if(!b?.obj.visible)continue;
   if(!u.plan){b.rig?.dispose();b.rig=null;b.rigStamp=null;continue;}
   const stamp=u.plan;
   if(b.rigStamp!==stamp){
     b.rigStamp=stamp;
     const hash=JSON.stringify(stamp);
     if(!b.rig||b.rigHash!==hash){b.rig?.dispose();b.rig=rig(u.plan);b.rigHash=hash;}
     b.rig.group.position.y=.28;b.obj.add(b.rig.group);
   }
   if(u.running)b.rigTime=(b.rigTime||0)+dt;
   b.rig.animate(b.rigTime||0,u.running,u.vm?.pixels);
 }
}
let renderer;
export function preview(canvas){
 if(!renderer){
   renderer=new T.WebGLRenderer({antialias:true,alpha:true});
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
 }
 canvas.append(renderer.domElement);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.01,30);
 const light=new T.DirectionalLight(0xffecd9,3);light.position.set(2,4,2);
 scene.add(light,new T.HemisphereLight(0xe1fbff,0x957558,1.8),new T.GridHelper(4,32,0x38798c,0x234355));
 let yaw=.56,pitch=.32,dist=2.1,drag,now=0,model,frame,t=0,outline,active=true;
 canvas.onpointerdown=e=>{drag=e;canvas.setPointerCapture(e.pointerId);};
 canvas.onpointermove=e=>{if(drag){yaw-=(e.clientX-drag.clientX)*.012;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.clientY)*.009,-1.4,1.4);drag=e;}};
 canvas.onlostpointercapture=()=>drag=null;
 canvas.onwheel=e=>{e.preventDefault();dist=T.MathUtils.clamp(dist+e.deltaY*.002,1,5);};
 function render(ms){
   if(!canvas.isConnected)return;
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(w&&h){
     if(cam.aspect!==w/h||renderer.domElement.style.width!==w+'px'){cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h);}
     if(active)t+=Math.min((ms-now)*.001,.04);
     now=ms;model?.animate(t);outline?.update();
     cam.position.set(dist*Math.cos(pitch)*Math.sin(yaw),.42+dist*Math.sin(pitch),dist*Math.cos(pitch)*Math.cos(yaw));cam.lookAt(0,.42,0);
     renderer.render(scene,cam);
   }
   frame=requestAnimationFrame(render);
 }
 function clear(){model?.dispose();outline?.removeFromParent();outline?.geometry.dispose();outline?.material.dispose();outline=null;}
 return {set(p,i){clear();model=rig(p,true);scene.add(model.group);if(model.nodes[i]){outline=new T.BoxHelper(model.nodes[i].g,0xffca63);scene.add(outline);}cancelAnimationFrame(frame);render(performance.now());},
 pause(){active=!active;},dispose(){cancelAnimationFrame(frame);clear();scene.children.find(o=>o.isGridHelper)?.geometry.dispose();}};
}
