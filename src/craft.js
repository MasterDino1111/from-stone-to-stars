import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Small fittings share one draw call per moving part. Positions are local to its pivot.
const ink=0x203345,steel=0x8199a7,ivory=0xf5e7c7,amber=0xffab36,aqua=0x65ebff,
 rust=0xc95831,oak=0x794029,cedar=0xb76b37,brass=0xe39a42;
const paint=new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.5});
const sides=[-1,1],pi=Math.PI;
export function detail(root,build){
 const parts=[];
 function add(geo,c,x,y,z,w,h,d,a=0,b=0,r=0){
   const g=geo.index?geo.toNonIndexed():geo;
   g.scale(w,h,d).rotateX(a).rotateY(b).rotateZ(r).translate(x,y,z);
   g.deleteAttribute('uv');
   const color=new T.Color(c),arr=new Float32Array(g.attributes.position.count*3);
   for(let i=0;i<arr.length;i+=3)color.toArray(arr,i);
   g.setAttribute('color',new T.BufferAttribute(arr,3));parts.push(g);
 }
 const box=(...v)=>add(new T.BoxGeometry(),...v);
 const peb=(...v)=>add(new T.IcosahedronGeometry(1,0),...v);
 const tube=(...v)=>add(new T.CylinderGeometry(1,1,1,12),...v);
 const hoop=(c,x,y,z,r,t,a=0,b=0)=>add(new T.TorusGeometry(r,t,5,24),c,x,y,z,1,1,1,a,b);
 build(box,peb,tube,hoop);
 if(!parts.length)return;
 const mesh=new T.Mesh(mergeGeometries(parts),paint);mesh.castShadow=mesh.receiveShadow=true;
 mesh.userData.fixedColor=true;root.add(mesh);
}
function astronaut(g){
 const torso=g.getObjectByName('astro_body')||g;
 detail(torso,(b,p,t,h)=>{
  h(ink,0,1.407,0,.169,.018,pi/2);h(brass,0,1.428,0,.162,.008,pi/2);
  for(const s of sides){
   for(const [z,r,c] of [[.218,.085,ink],[.236,.065,ivory],[.25,.043,steel],[.26,.024,aqua]])
    t(c,-.02,1.6,s*z,r,.022,r,pi/2);
   b(ink,-.369,1.1,s*.165,.04,.44,.055);
   b(amber,-.393,1.25,s*.165,.014,.105,.04);
   b(ink,.176,1.21,s*.15,.044,.27,.044,0,0,.14);
   b(steel,.2,1.26,s*.15,.036,.047,.059);
  }
  b(ink,-.379,1.125,0,.045,.34,.255);
  for(let i=0;i<5;i++)b(steel,-.41,1.04+i*.04,0,.025,.014,.204);
  b(aqua,-.41,1.255,0,.02,.023,.17);
  b(ink,.219,1.16,0,.025,.111,.173);
  for(let i=0;i<4;i++)b(i===3?amber:aqua,.234,1.155,-.052+i*.035,.009,.04+i*.01,.022);
  b(ink,.171,.905,0,.062,.075,.397);b(brass,.214,.905,0,.04,.074,.104);
 });
}
function shuttle(g){
 detail(g,(b,p,t,h)=>{
  for(const s of sides){
   for(const [x,r,y,z] of [[.9,.275,1,-2.51],[0,.65,1.3,-2.12]]){
    if(!x&&s<0)continue;
    t(ink,x*s,y,z,r,.16,r,pi/2);
    h(steel,x*s,y,z-.082,r*.95,.034);h(aqua,x*s,y,z-.09,r*.7,.03);
    t(0x286989,x*s,y,z-.095,r*.63,.035,r*.63,pi/2);
   }
   b(ink,s*2.8,.93,-.97,.23,.24,1.85);
   b(s>0?0x58ffd6:0xff5244,s*2.8,.93,-.015,.19,.135,.11);
   for(let i=0;i<3;i++)b(i===0?rust:ink,s*(1.68+i*.16),1.151-i*.019,-.65-i*.04,.093,.036,1.51,0,s*.25,-s*.12);
   b(ink,s*.32,2.27,-1.61,.115,.1,.96);
   for(let i=0;i<5;i++)b(steel,s*.66,1.41,-1.88+i*.16,.12,.34,.072,0,0,-s*.3);
   b(amber,s*.7,.22,1.2,.13,.16,.13);
   b(ink,s*.54,.911,1.2,.185,.73,.229,0,0,s*.6);
   b(steel,s*.49,.886,1.2,.109,.62,.25,0,0,s*.57);
   b(ink,s*.64,1.154,.234,.146,.126,2.46,0,s*-.17);
   b(rust,s*.618,1.44,.03,.092,.103,1.37,0,s*.061);
   b(steel,s*1.16,1.25,-1.05,.3,.212,1.64,0,s*.12);
   b(ink,s*1.16,1.25,-.23,.237,.129,.052,0,s*.12);
   b(aqua,s*1.16,1.25,-.2,.171,.041,.034,0,s*.12);
  }
  for(const z of [-1.95,-.76,.04,1.99])h(z<0?ink:rust,0,1.3,z,.652-z*.047,.033);
  for(const z of [.62,1.25])h(ink,0,1.73,z,.427,.027);
 });
}
function fittings(g,key){
 detail(g,(b,p,t,h)=>{
  if(key==='schule'){
   for(const s of sides){
    b(oak,s*.55,.6,.652,.343,.022,.035);b(oak,s*.55,.6,.652,.022,.33,.035);
    b(cedar,s*.55,.43,.649,.401,.048,.122);
    b(oak,s*.82,.51,.586,.083,1.02,.084);
    b(oak,-1.05+s*.164,.245,.192,.04,.49,.04);
   }
   b(oak,0,.624,.636,.41,.061,.079);b(brass,.09,.31,.65,.036,.046,.041);
   h(brass,0,1.77,.161,.118,.013);t(ivory,0,1.77,.164,.111,.018,.111,pi/2);
   b(ink,0,1.805,.18,.012,.07,.008);b(ink,.025,1.77,.18,.059,.012,.008);
  }
  if(key==='brunnen'){
   h(oak,0,.41,0,.369,.028,pi/2);h(steel,0,.116,0,.396,.017,pi/2);
   for(let i=0;i<6;i++)h(ivory,-.078+i*.031,.82,0,.048,.013,0,pi/2);
   t(ivory,0,.72,0,.012,.18,.012);h(steel,0,.651,0,.069,.009,pi/2);
  }
  if(key==='chipfabrik'){
   b(ink,.5,1.3,.041,.28,.27,.03);
   for(let i=0;i<5;i++)for(const s of sides)b(brass,.37+.065*i,1.3+.19*s,.041,.032,.115,.025);
   for(const s of sides){
    b(ink,.91*s,.44,0,.043,.67,1.28);
    for(let i=0;i<8;i++)b(steel,.94*s,.25+i*.06,0,.028,.025,1.07);
    b(ink,.79*s,.22,.804,.09,.44,.09);
   }
   for(const y of [1.16,1.52,1.64])h(ink,-.6,y,-.4,.126,.022,pi/2);
   b(ink,0,.202,.812,1.45,.171,.04);
   for(let i=0;i<10;i++)b(i<7?aqua:amber,-.596+i*.13,.2,.843,.087,.04,.03);
  }
  if(key==='markt'){
   for(let i=0;i<3;i++){
    const x=(i-1)*.425;b(oak,x,.586,.51,.408,.105,.05);
    for(let j=0;j<4;j++)p([0xd24e37,0x8eb940,0xffb638][i],x-.14+j*.095,.63,.449,.064,.065,.057);
   }
   for(let i=0;i<5;i++)b(cedar,-.56+i*.28,.254,.509,.245,.38,.039);
  }
  if(key==='steg')for(const s of sides)for(let i=0;i<6;i++)t(ink,-.416+i*.166,.141,s*.246,.013,.007,.013);
  if(key==='lampe'){h(brass,.4,1.68,0,.082,.008,pi/2);t(brass,0,.11,0,.095,.185,.095);}
  if(key==='trampolin')for(const s of sides)b(aqua,0,.423,0,.039,.009,.41,0,s*pi/4);
  if(key==='goldsieb')for(const z of sides)b(oak,0,.065,z*.35,.92,.084,.078);
  if(key==='wand'||key==='fenster'){
   for(const x of sides)for(const y of [.12,2.11])for(const z of sides)p(brass,x*.45,y,z*.09,.022,.021,.011);
   if(key==='fenster')for(const z of sides)b(cedar,0,.85,z*.077,.9,.061,.133);
  }
  if(key==='steinhuette'){
   for(const s of sides){
    b(oak,0,.98,1.65*s,1.15,.84,.09);b(0xffbc65,0,.98,1.71*s,.84,.59,.052);
    b(oak,0,.98,1.75*s,.06,.65,.05);b(oak,0,.98,1.75*s,.9,.055,.05);
    b(cedar,0,.62,1.74*s,1.23,.095,.25);
    b(oak,1.7,.69,s*.471,.135,1.38,.125);
    for(let i=0;i<6;i++)p(i%2?0x739644:0x50784a,-.45+i*.18,.73,s*1.83,.16,.145,.135);
   }
   b(oak,1.72,1.27,0,.19,.146,1.17);b(brass,1.696,.63,.223,.09,.086,.08);
   b(0x76675a,-.91,2.53,-.62,.45,1.32,.45);
   for(let i=0;i<4;i++)b(i===3?steel:0x473e39,-.91,2.32+i*.286,-.62,i===3?.55:.46,i===3?.29:.031,i===3?.55:.46);
   b(ink,-.91,3.35,-.62,.35,.02,.35);
  }
  if(key==='kiste'){
   for(const s of sides){b(ink,0,.37,s*.424,.17,.23,.036);b(brass,0,.36,s*.448,.1,.12,.03);
    for(const x of sides)for(const y of [.12,.48])p(steel,x*.32,y,s*.417,.023,.023,.015);}
  }
  if(key==='verkauf'){
   for(const x of sides)b(amber,.38*x,1.68,.933,.025,.46,.025,0,0,-x*.387);
   for(const s of sides){
    b(oak,.8*s,1.88,0,.14,.14,1.88);b(oak,0,1.88,s*.8,1.88,.14,.14);
    for(const y of [.24,1.55,1.78])for(const z of sides)t(brass,s*.8,y,.8*z,.082,.078,.082);
    for(const z of sides)b(cedar,.62*s,1.672,z*.8,.09,.59,.073,0,0,-s*.74);
   }
   for(let i=0;i<11;i++)b(i%2?ivory:rust,(i-5)*.19,1.88,.99,.193,.08,.39,.34);
   for(let i=0;i<6;i++)b(cedar,(i-2.5)*.255,.44,.807,.232,.45,.035);
   for(const x of [.17,.63])b(ink,x,1.15,.55,.012,.19,.012);
  }
  if(key==='tiefbohrer'){
   for(const s of sides)for(let i=0;i<4;i++){
    const w=.91-i*.1;b(amber,0,.89+i*.6,s*w/2,.048,Math.hypot(w,.6),.048,0,0,(i%2?1:-1)*Math.atan(w/.6));
   }
   for(let i=0;i<7;i++)b(ink,.75,.34+i*.05,.859,.46,.025,.02);
   t(rust,0,3.5,0,.091,.16,.091);t(amber,0,3.59,0,.069,.051,.069);
  }
  if(key==='steinbrecher'){
   for(const s of sides){b(ink,0,.3,.457*s,.72,.25,.04);
    for(let i=0;i<6;i++)b(i%2?amber:steel,(i-2.5)*.108,.3,.485*s,.06,.2,.018,0,0,-.32);}
  }
  if(key==='rakete'){
   for(const y of [1.65,2.63,4.8,6.07])h(ink,0,y,0,.566,.025,pi/2);
   for(let i=0;i<8;i++){const a=i*pi/4;b(i%2?amber:steel,.57*Math.sin(a),3.36,.57*Math.cos(a),.14,.53,.035,0,a);}
  }
  if(key==='laubbaum'||key==='kiefer'){
   const pine=key==='kiefer';
   for(let i=0;i<7;i++){
    const a=i*2.4;b(0x71442b,.205*Math.sin(a),.094,.205*Math.cos(a),.13,.15,.58,.36,a);
   }
   for(let i=0;i<18;i++){
    const a=i*2.4,r=pine?.76-(i%3)*.154:1.12;
    p(pine?[0x25584c,0x417958,0x699654][i%3]:[0x57843c,0x8dbd4e,0xb0cb55][i%3],Math.sin(a)*r,pine?.85+i%3*.78:2.25+.48*Math.sin(i*1.3),Math.cos(a)*r,pine?.31:.36,pine?.175:.26,pine?.431:.3,pine?.64:0,a);
   }
  }
  if(['eisenerz','magnetit','zinnerz','felsen'].includes(key)){
   for(let i=0;i<11;i++){
    const a=i*2.4,r=.59+.1*Math.cos(i);
    p(key==='felsen'?0x859554:key==='zinnerz'?0xb1d9d3:key==='magnetit'?0x607a91:0xd97a48,r*Math.cos(a),.1,r*Math.sin(a),.14,.16+(i%3)*.05,.13,.4,a);
   }
  }
  if(['item_kupfer','item_bronze','item_eisen','item_gold'].includes(key)){
   for(const s of sides)b(ink,s*.035,.121,0,.013,.005,.072,0,s*.53);
  }
 });
}
// Chamfers catch a narrow highlight along exposed edges. Avoid replacing deformed meshes.
export function chamfer(o){
 const g=o.geometry;
 if(g.type!=='BoxGeometry'||g.attributes.position.count!==24)return;
 const {width:w,height:h,depth:d}=g.parameters;
 const size=Math.min(w,h,d);
 if(size<.055||Math.max(w,h,d)<.22)return;
 const pos=g.attributes.position;
 for(let i=0;i<24;i++)if(Math.abs(Math.abs(pos.getX(i))-w/2)+Math.abs(Math.abs(pos.getY(i))-h/2)+Math.abs(Math.abs(pos.getZ(i))-d/2)>.00001)return;
 o.geometry=new RoundedBoxGeometry(w,h,d,1,Math.min(.035,size*.15));
}
export function finishModels(templates){
 for(const [key,g] of Object.entries(templates)){
   g.traverse(o=>{if(o.isMesh)chamfer(o);});
   if(key.startsWith('astronaut'))astronaut(g);
   if(key==='raumschiff')shuttle(g);
   fittings(g,key);
 }
}

// Bake soft contact shading into each template once. A small lattice samples the
// density above a surface, keeping the GPU cost independent of the instance count.
export function shade(root,done=new WeakSet()){
 root.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(root),size=bounds.getSize(new T.Vector3());
 const step=Math.max(size.x,size.y,size.z)/20;
 if(!Number.isFinite(step)||step<.0001)return;
 const v=new T.Vector3(),norm=new T.Vector3(),grid=new Uint8Array(32**3),parts=[];
 const at=(x,y,z)=>Math.floor(x)+32*Math.floor(y)+1024*Math.floor(z);
 root.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshStandardMaterial||o.material.transparent||o.material.emissive.getHex()||o.isInstancedMesh)return;
  const g=o.geometry,pos=g.attributes.position;
  if(!g.attributes.normal)return;
  o.material.vertexColors=true;
  if(done.has(g))return;
  done.add(g);parts.push(o);
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).sub(bounds.min).divideScalar(step).addScalar(5);
   grid[at(v.x,v.y,v.z)]=1;
  }
 });
 for(const o of parts){
  const g=o.geometry,{position:p,normal:n,color:old}=g.attributes,colors=new Float32Array(p.count*3),mat=new T.Matrix3().getNormalMatrix(o.matrixWorld);
  const foliage=/leaf|pine|grass/.test(o.material.name);
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).sub(bounds.min).divideScalar(step).addScalar(5);
   norm.fromBufferAttribute(n,i).applyNormalMatrix(mat);
   const y=(v.y-5)*step/Math.max(.001,size.y);
   v.addScaledVector(norm,1.15);
   let hits=0;
   for(let j=1;j<=3;j++)for(const d of sides){
    hits+=grid[at(v.x+d,v.y+j,v.z)]+grid[at(v.x,v.y+j,v.z+d)];
   }
   const oc=Math.min(.32,hits*.042),up=norm.y;
   const l=(.83+Math.sqrt(Math.max(0,y))*.22+up*.09-oc)*(foliage?.78+.45*y:1);
   colors[i*3]=l*(old?old.getX(i):1)*(foliage?.81+.4*y:1+.045*up);
   colors[i*3+1]=l*(old?old.getY(i):1);
   colors[i*3+2]=l*(old?old.getZ(i):1)*(1.03-.13*up);
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3));
 }
}
