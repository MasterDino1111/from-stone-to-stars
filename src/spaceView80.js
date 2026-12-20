import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {tile,dirs,slots,parts80} from './orbit80.js';
const TAU=Math.PI*2,ivory=0xd2deeb,hull=0x8ca1b5,ink=0x182739,edge=0x384e66,cyan=0x68faff,gold=0xffaa39;
const colors={core:gold,dock:0xff8153,solar:0x499fff,habitat:0xffc778,garden:0x65ef93,lab:cyan,scope:0xc3a4ff,air:0x42e6d0,mine:0xff713e,battery:0xffd644,factory:0xef8355,shield:0x76aaff};
function dispose(root){
 const geo=new Set(),mats=new Set();
 root.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)mats.add(o.material);});
 geo.forEach(g=>g.dispose());mats.forEach(m=>{m.map?.dispose();m.dispose();});
 root.removeFromParent();
}
function mesh(parent,geo,mat,x,y,z){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
}
// Static hull panels, frames and fittings use two draw calls per group.
function builder(parent){
 const bins=[[],[]];
 function part(g,c,x,y,z,rx=0,ry=0,rz=0,lit=false){
   g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
   const geo=g.index?g.toNonIndexed():g,col=new T.Color(c),count=geo.attributes.position.count,values=new Float32Array(count*3);
   for(let i=0;i<count;i++)col.toArray(values,3*i);
   geo.setAttribute('color',new T.BufferAttribute(values,3));bins[+lit].push(geo);
 }
 return {
   box:(c,x,y,z,w,h,d,r=0,lit=false)=>part(new T.BoxGeometry(w,h,d),c,x,y,z,0,0,r,lit),
   tube:(c,x,y,z,r,h,rx=0,rz=0)=>part(new T.CylinderGeometry(r,r,h,16),c,x,y,z,rx,0,rz),
   orb:(c,x,y,z,r)=>part(new T.SphereGeometry(r,16,10),c,x,y,z),
   finish:()=>bins.forEach((list,i)=>{
     if(!list.length)return;
     mesh(parent,mergeGeometries(list),i?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,metalness:.24,roughness:.49}),0,0,0);
     list.length=0;
   })
 };
}
function earth(scene){
 const globe=mesh(scene,new T.SphereGeometry(206,80,48),new T.ShaderMaterial({
 vertexShader:`varying vec3 p,N,V;
 void main(){p=normal; N=normalMatrix*normal;vec4 v=modelViewMatrix*vec4(position,1.);V=-v.xyz;gl_Position=projectionMatrix*v;}`,
 fragmentShader:`varying vec3 p,N,V;
 float hash(vec3 q){q=fract(q*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise3(vec3 q){
 vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);vec3 d=vec3(1,0,0);
 return mix(mix(mix(hash(i),hash(i+d),f.x),mix(hash(i+d.yxy),hash(i+d+d.yxy),f.x),f.y),
 mix(mix(hash(i+d.yyx),hash(i+d+d.yyx),f.x),mix(hash(i+vec3(0,1,1)),hash(i+1.),f.x),f.y),f.z);}
 float terrain(vec3 v){return .53*noise3(v)+.26*noise3(v*2.13)+.13*noise3(v*4.43)+.08*noise3(v*10.2);}
 void main(){
 vec3 q=normalize(p),n=normalize(N); float land=terrain(q*5.+31.);
 float cloud=smoothstep(.46,.72,terrain(q*vec3(14.,29.,14.)+land*7.));
 vec3 sea=mix(vec3(.003,.032,.143),vec3(.01,.35,.56),smoothstep(.29,.52,land));
 vec3 base=mix(sea,mix(vec3(.024,.18,.12),vec3(.43,.31,.175),smoothstep(.52,.75,land)),smoothstep(.508,.522,land));
 base=mix(base,vec3(.82,.92,1.),max(cloud*.94,smoothstep(.82,.98,abs(q.y)+land*.075)));
 float sun=smoothstep(-.2,.72,dot(n,normalize(vec3(-.8,.46,.35))));
 float rim=pow(1.-max(dot(n,normalize(V)),0.),3.);
 gl_FragColor=vec4(base*(.065+sun*1.25)+vec3(.09,.52,1.)*rim*2.6+vec3(.01,.04,.14)*rim,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
 }),-82,-275,-193);
 return globe;
}
function suit(parent,tint){
 const g=new T.Group();parent.add(g);
 const {box,orb,finish}=builder(g);
 box(ivory,0,0,0,.59,.62,.4);box(tint,0,.07,-.215,.39,.19,.05);
 box(edge,0,0,.29,.51,.61,.21);orb(ivory,0,.56,0,.345);orb(ink,0,.56,-.095,.31);
 box(cyan,.09,.66,-.38,.16,.03,.03,0,true);
 const legs=[];
 for(const i of [-1,1]){
   box(hull,i*.38,.02,-.04,.18,.48,.21,i*.16);box(tint,i*.41,-.12,-.06,.19,.09,.22);
   const leg=new T.Group();leg.position.set(i*.155,-.25,0);g.add(leg);legs.push(leg);
   const b=builder(leg);b.box(ivory,0,-.28,0,.25,.62,.31);b.box(ink,0,-.58,-.04,.26,.16,.39);b.finish();
 }
 finish();g.userData.legs=legs;return g;
}
export function sky80(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(59,1,.045,1100);
 scene.background=new T.Color(0x020614);
 const sun=new T.DirectionalLight(0xfff4df,3.5);sun.position.set(-12,16,8);
 const blue=new T.DirectionalLight(0x62aaff,2.4);blue.position.set(5,1,-8);
 scene.add(sun,blue,new T.HemisphereLight(0xcce6ff,0x6282b4,1.25));
 const globe=earth(scene);
 let seed=57223;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(let i=0;i<3;i++){
   const geo=new T.BufferGeometry(),coords=[];
   for(let j=0;j<[4100,620,140][i];j++){
     const v=new T.Vector3(rand()-.5,rand()-.5,rand()-.5).normalize().multiplyScalar(620);
     coords.push(...v.toArray());
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
   scene.add(new T.Points(geo,new T.PointsMaterial({color:[0x7998c0,0xd5f3ff,0xffefcc][i],size:[.91,1.56,2.1][i],sizeAttenuation:false})));
 }
 const moon=mesh(scene,new T.IcosahedronGeometry(12,3),new T.MeshStandardMaterial({color:0xd7d6cc,flatShading:true}),-90,20,-285);
 const rocks=[],pilot=suit(scene,gold);
 for(let i=0;i<15;i++){
   const angle=i*2.4,r=16+rand()*17;
   const rock=mesh(scene,new T.DodecahedronGeometry(.34+rand()*.48),new T.MeshStandardMaterial({color:i%3?0x738091:0xe6a152,flatShading:true}),Math.sin(angle)*r,8+rand()*5,Math.cos(angle)*r);
   rocks.push(rock);
 }
 const ship=new T.Group();scene.add(ship);const b=builder(ship);
 b.tube(ivory,0,0,0,.75,3.6,Math.PI/2);b.orb(ink,0,0,-1.4,.77);
 for(const i of [-1,1]){
   b.box(hull,1.1*i,0,.51,1.6,.12,1.5);
   b.tube(ink,.65*i,0,1.38,.38,1.6,Math.PI/2);b.tube(cyan,.65*i,0,2.17,.27,.1,Math.PI/2);
 }
 b.finish();
 let base,crew=[],ports=[],rings=[];
 function rebuild(a){
   if(base)dispose(base);
   base=new T.Group();scene.add(base);crew=[];ports=[];rings=[];
   const {box,tube,orb,finish}=builder(base);
   const pane=new T.MeshStandardMaterial({color:0x4598c8,transparent:true,depthWrite:false,opacity:.21});
   for(const m of a.rooms){
     const x=m.x*6,z=m.z*6,c=m.fault?0xff403d:colors[m.k];
     box(edge,x,-.23,z,6,.44,6);box(hull,x,.002,z,5.73,.045,5.73);
     box(ink,x,.034,z,2.12,.024,5.64);box(edge,x,.047,z,5.63,.022,2.11);
     box(ivory,x,3.37,z,5.96,.28,5.96);
     box(hull,x,3.57,z,4.96,.16,4.96);
     box(edge,x,3.69,z,3.87,.09,3.87);
     for(const i of [-1,1]){
       box(c,x+2.69*i,3.54,z,.25,.12,5.94);
       box(cyan,x+i*.89,3.21,z,.095,.045,4.96,0,true);
       box(c,x+i*.98,.059,z,.04,.022,5.6,0,true);
       for(const j of [-1,1])box(ink,x+i*2.79,1.61,z+j*2.79,.38,3.8,.38);
     }
     for(const [i,j] of dirs){
       const open=tile(a,m.x+i,m.z+j);
       function wall(color,y,width,h,d,shift=0,lit=false){
         box(color,x+i*2.91+j*shift,y,z+j*2.91+i*shift,i?d:width,h,i?width:d,0,lit);
       }
       wall(ivory,2.94,5.8,.68,.24);
       wall(c,3.06,4.82,.12,.28,0,true);
       for(const t of [-1,1]){
         wall(hull,1.31,1.57,2.62,.26,t*2.15);
         wall(ink,1.31,.18,2.67,.34,t*1.35);
         wall(open?cyan:gold,1.65,.066,1.45,.37,t*1.35,true);
         for(let k=0;k<3;k++)wall(edge,.55+k*.25,.63,.1,.32,t*2.12);
       }
       if(!open){
         wall(edge,.4,2.62,.8,.27);
         mesh(base,new T.BoxGeometry(i?.08:2.65,1.82,i?2.65:.08),pane,x+i*2.91,1.7,z+j*2.91);
       }
     }
     for(const j of [-1,1]){
       box(edge,x+j*2.07,.59,z-2.02,1.11,1.18,1.15);
       box(ink,x+j*2.07,1.49,z-2.37,1.12,.73,.1);
       for(let l=0;l<3;l++)box(l?cyan:c,x+j*2.07,1.3+l*.18,z-2.3,.82-l*.17,.055,.035,0,true);
       if(m.k==='habitat'){
         box(ivory,x+2*j,.46,z+1.85,1.18,.82,1.97);box(c,x+2*j,.89,z+1.99,1.15,.12,1.36);
       }
       if(m.k==='garden')for(let l=0;l<3;l++){
         tube(0x8b5634,x+j*2,.35,z+.9+l*.68,.33,.65);
         orb(0x42c87c,x+j*2,.89,z+.9+l*.68,.38);
       }
     }
     if(m.k==='solar'){
       tube(edge,x,4.4,z,.16,1.8);
       for(const j of [-1,1]){
         box(ink,x+2.12*j,5.22,z,3.98,.19,5.71);
         for(let u=0;u<4;u++)for(let v=0;v<6;v++)box((u+v)%2?0x1e53bc:0x326fda,x+j*(.69+u*.95),5.34,z-2.34+v*.94,.9,.05,.89);
         box(gold,x+j*.22,5.24,z,.14,.24,5.81);
       }
     }else if(['core','garden','lab'].includes(m.k)){
       tube(ivory,x,3.8,z,1.64,.22);
       orb(m.k==='garden'?0x56bf8c:0x2876a3,x,3.54,z,1.53);
       tube(c,x,4.12,z,1.48,.13);
       if(m.k==='core'){tube(ivory,x+2,4.54,z,.06,2);orb(gold,x+2,5.56,z,.12);}
     }else if(m.k==='dock'||m.k==='shield'){
       tube(ink,x,3.85,z,1.8,.39);
       const ring=mesh(base,new T.TorusGeometry(1.55,.103,6,32),new T.MeshBasicMaterial({color:c}),x,4.15,z);
       ring.rotation.x=Math.PI/2;rings.push(ring);
     }else if(m.k==='scope'){
       tube(hull,x,4.82,z,.78,3,0,-.49);tube(ink,x+.68,6.12,z,.86,.45,0,-.49);
     }else for(let l=-1;l<=1;l++)tube(l?ivory:c,x+l*1.17,4.22,z,.53,3.27,Math.PI/2);
   }
   finish();
   for(const pos of slots(a)){
     const g=new T.Group();g.position.set(pos.x*6,1.4,pos.z*6);
     const w=builder(g);w.box(cyan,0,0,0,1.09,.22,.14,0,true);w.box(cyan,0,0,0,.22,1.09,.14,0,true);w.finish();
     const circle=mesh(g,new T.CircleGeometry(.87,24),new T.MeshBasicMaterial({color:0x163750,transparent:true,opacity:.84}),0,0,-.12);
     circle.userData.slot=pos;ports.push(circle);base.add(g);
   }
   for(let i=0;i<a.crew;i++)crew.push(suit(base,i%2?gold:cyan));
 }
 function animate(a,t,mode,selected){
   globe.rotation.y=.27+a.time*.002;moon.rotation.y=t*.018;
   for(const p of ports){p.parent.visible=mode==='build';p.parent.quaternion.copy(camera.quaternion);
     p.material.color.setHex(p.userData.slot.x===selected?.x&&p.userData.slot.z===selected?.z?0xff9d32:0x154263);}
   for(const r of rings)r.material.opacity=.85+.15*Math.cos(t*3);
   for(let i=0;i<crew.length;i++){
     const m=a.rooms[(i+1)%a.rooms.length],u=t*.76+i;
     crew[i].position.set(m.x*6+1.49,1+Math.sin(t*4)*.025,m.z*6+1.2*Math.sin(u));
     crew[i].rotation.y=Math.cos(u)>0?Math.PI:0;
     crew[i].userData.legs.forEach((leg,j)=>leg.rotation.x=Math.sin(6*u+j*Math.PI)*.37);
   }
   const dock=a.rooms.find(m=>m.k==='dock');
   ship.visible=!!dock&&!!a.ship;
   if(ship.visible&&mode!=='flight'){
     const lift=a.flight?Math.min(90,a.flight.left*3,(a.time-(a.flight.start??a.time))*3):0;
     ship.position.set(dock.x*6,5.42+lift,dock.z*6);ship.rotation.x=Math.min(1.56,lift*.29);
   }
   for(const r of rocks)r.rotation.set(t*.07,r.position.x+t*.08,0);
 }
 const ray=new T.Raycaster();
 return {scene,camera,rocks,pilot,ship,rebuild,animate,hit(x,y){
   ray.setFromCamera(new T.Vector2(x,y),camera);
   return ray.intersectObjects(ports,false)[0]?.object.userData.slot;
 },dispose:()=>dispose(scene)};
}
