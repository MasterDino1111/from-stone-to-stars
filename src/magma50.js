import * as T from 'three';
import {height,height0,region} from './terrain.js';
import {validEdge} from './hydro42.js';

// Heat 1 = 1200 °C (runny, yellow), .18 = 700 °C (solid). Viscosity rises steeply while it cools, and cool lava has a
// yield strength: it only creeps once it is thick or steep enough. So hot lava runs, old lava stops as a thick lobe.
export const mobility=t=>Math.exp(-4.2*(1-t));
export const strength=t=>.002+.06*Math.max(0,1-t)**2;
// Each flow transfers both volume and heat. No cell can spend incoming melt twice.
export function magmaStep(L,H,vents,W,width,bed,sea,rain,solid,heated=()=>false,speed=null){
 const dv=new Map(),energy=new Map(),dirs=[1,-1,width,-width];
 const add=(o,v,t)=>{dv.set(o,(dv.get(o)||0)+v);energy.set(o,(energy.get(o)||0)+v*t);};
 speed?.clear();
 for(const o of vents){
   const d=L.get(o)||0;L.set(o,d+Math.min(.025,Math.max(0,1.2-d)));H.set(o,1);
 }
 for(const [o,d] of L){
   const t=H.get(o)??.86;
   if(d<=0)continue;
   const y=bed(o)+d,m=mobility(t),hold=strength(t)/(d+.03);let out=0;
   for(const k of dirs){
     const n=o+k;if(!validEdge(o,n,width))continue;
     const slope=y-bed(n)-(L.get(n)||0)-hold;
     if(slope<=0)continue;
     // laminar sheet: thick flows are much faster than thin ones
     const amount=Math.min(d*.16,slope*.13,slope*(.05+.6*d*d))*m;
     // a front only advances once enough melt has piled up behind it
     if(amount<.003&&!(L.get(n)>0))continue;
     add(o,-amount,t);add(n,amount,t);out+=amount;
   }
   if(out)speed?.set(o,out/d);
 }
 let cooled=0;
 for(const o of new Set([...L.keys(),...dv.keys()])){
   const d=L.get(o)||0,v=d+(dv.get(o)||0);
   if(!(v>1e-6)){L.delete(o);H.delete(o);continue;}
   const seaWet=sea(o),water=W.get(o)||0;
   const quench=seaWet?v:Math.min(v,water*2);
   let temp=(d*(H.get(o)??.86)+(energy.get(o)||0))/v;
   // radiation grows with the fourth power of temperature: glowing lava loses heat fast, a dark crust insulates
   const glow=((temp*.68+.32)**4);
   temp=Math.min(1,temp-(.00012+.0007*glow+.0022*rain)/(.18+Math.min(1.6,v)));
   if(vents.has(o)||heated(o)&&v>.045)temp=1;
   const crust=temp<=.18||v<.0008?v:quench;
   if(crust>0){
     if(quench>0){
       if(!seaWet){const rest=water-quench*.5;if(rest>.0001)W.set(o,rest);else W.delete(o);}
       vents.delete(o);
     }
     solid(o,crust,quench>0);cooled+=crust;
   }
   if(v-crust<=1e-6){L.delete(o);H.delete(o);}
   else {L.set(o,v-crust);H.set(o,temp);}
 }
 return cooled;
}
export function magmaMaterial(){
 return new T.ShaderMaterial({
   uniforms:{clock:{value:0}},vertexColors:true,side:T.DoubleSide,
   vertexShader:`varying vec3 world;varying vec3 data;uniform float clock;
   void main(){
     vec4 p=modelMatrix*vec4(position,1.);data=color;
     p.y+=min(.065,color.g*.18)*color.r*sin(p.x*3.1+clock*1.8)*cos(p.z*2.+clock*.94);
     world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
   }`,
   fragmentShader:`varying vec3 world;varying vec3 data;uniform float clock;
   vec2 rand(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
   void main(){

     float t=clock*.43;vec2 p=world.xz*1.16;
     vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
     vec2 downhill=normal.xz*sign(normal.y);
     p+=.37*downhill*sin(1.2*t-world.y*1.4);
     p.y+=.68*world.y-.37*t;
     p+=.29*vec2(sin(2.4*p.y+t+sin(p.x)),cos(2.7*p.x-t+sin(p.y)));

     float swirl=sin(p.x*2.3+cos(p.y*1.7+t))+sin(p.y*2.75-t)+.41*sin(dot(p,vec2(5.6,-6.1))+t);
     p+=.073*vec2(swirl,sin(3.*p.x+t+swirl));
     p+=.24*vec2(sin(p.y*1.8+t),cos(p.x*2.2-t))+.19*vec2(t,-t);
     vec2 base=floor(p),f=fract(p);float a=5.,b=5.;
     for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
       vec2 k=vec2(float(i),float(j)),q=k+.5+.38*sin(6.283*rand(base+k)+t)-f;
       float d=dot(q,q);b=min(b,max(a,d));a=min(a,d);
     }
     // data.b = how fast it moves: flow tears the dark skin open, resting lava crusts over and only glows through cracks
     float skin=smoothstep(.96,.5,data.r)*(1.-smoothstep(.004,.05,data.b));
     float heat=clamp(data.r-.3*skin+.086*swirl,0.,1.);
     float gap=sqrt(b)-sqrt(a);
     float cracks=1.-smoothstep(.005,.029+heat*.21,gap);
     float sparks=sin(world.x*7.+world.z*9.+t*5.)*.5+.5;
     float mixHeat=clamp(cracks*.57+heat*.57+data.g*.23-.19+sparks*.11,0.,1.)*smoothstep(.15,.66,heat);
     vec3 rock=mix(vec3(.022,.014,.023),vec3(.12,.039,.035),a+sparks*.14);
     vec3 melt=mix(vec3(.55,.018,.001),vec3(1.,.28,.008),smoothstep(.24,.86,mixHeat));
     melt=mix(melt,vec3(1.,.69,.18),smoothstep(.81,1.,mixHeat));
     vec3 lava=mix(rock,melt,smoothstep(.19,.69,mixHeat));
     // seams between cooled plates keep glowing
     lava+=vec3(1.,.22,.03)*skin*cracks*smoothstep(.2,.6,data.r)*.75;
     gl_FragColor=vec4(lava,1.);
   }`
 });
}
// A saved excavation changes the bed, never the amount of melt seeded on migration.
export const hotBasin=(x,z)=>Math.hypot(x-37,z-84)<3.84;
export function seedBasin(l,h,index,rock){
 for(let z=80;z<=88;z++)for(let x=33;x<=41;x++){
   const o=index(x,z),d=7.76-height0(x,z);
   if(hotBasin(x,z)&&d>.01&&!rock.has(o)){l.set(o,d);h.set(o,1);}
 }
}
// The outer volcanoes are outside the editable island. Simulate the nearest basin
// on its own metre grid. The mesh uses the same split triangles as the terrain.
export function crater(scene,mat){
 const N=35,R=17,count=N*N;
 const g=new T.PlaneGeometry(2*R,2*R,N-1,N-1).rotateX(-Math.PI/2);
 const col=new T.BufferAttribute(new Float32Array(count*3),3);g.setAttribute('color',col);
 const pool=new T.Mesh(g,mat),light=new T.PointLight(0xff5212,0,17);
 const rim=new T.InstancedMesh(new T.DodecahedronGeometry(.5),new T.MeshStandardMaterial({color:0x503937,roughness:.91,flatShading:true}),48);
 const o=new T.Object3D();rim.castShadow=true;rim.frustumCulled=false;
 pool.visible=rim.visible=false;pool.frustumCulled=false;scene.add(pool,rim,light);
 const bed=new Float32Array(count),l=new Map(),h=new Map(),empty=new Set(),dry=new Map();
 let cx,cz,elapsed=0,next=0;
 return (p,sky,time,near,dt)=>{
   if(!p){rim.visible=pool.visible=false;light.intensity=0;return false;}
   mat.uniforms.clock.value=time;light.intensity=0;
   rim.visible=Math.hypot(p.x-37,p.z-84)<75;
   if(rim.visible){
     for(let i=0;i<48;i++){
       const a=i*2.4,r=4.33+.32*Math.sin(i),x=37+Math.cos(a)*r,z=84+Math.sin(a)*r;
       const y=height(x,z),s=.65+.2*Math.sin(i*7);
       o.position.set(x,y+.05,z);o.rotation.set(i,.4*i,i*.28);
       o.scale.set(s,s*.94,s);o.updateMatrix();rim.setMatrixAt(i,o.matrix);
     }
     rim.instanceMatrix.needsUpdate=true;
   }
   const x=(Math.floor(p.x/192)+.5)*192,z=(Math.floor(p.z/192)+.5)*192;
   const r=Math.hypot(x-p.x,z-p.z);
   pool.visible=r<95&&region(x,z)==='Vulkan'&&region(p.x,p.z)==='Vulkan';
   if(pool.visible){
     if(cx!==x||cz!==z){
       cx=x;cz=z;pool.position.set(x,0,z);l.clear();h.clear();elapsed=.1;
       const level=height(x,z)+4.9;
       for(let i=0;i<count;i++){
         const u=i%N-R,v=Math.floor(i/N)-R;
         bed[i]=height(x+u,z+v);
         if(Math.hypot(u,v)<10&&bed[i]<level){l.set(i,level-bed[i]);h.set(i,1);}
       }
     }
     elapsed+=dt;
     if(elapsed>=.1){
       elapsed%=.1;
       const mid=R*N+R;
       if(sky.time%90<11&&time>=next&&(l.get(mid)||0)<7){l.set(mid,(l.get(mid)||0)+.55);next=time+.55;}
       magmaStep(l,h,empty,dry,N,i=>bed[i],()=>false,sky.rain||0,()=>{},()=>true);
       for(let i=0;i<count;i++){
         const d=l.get(i)||0;
         g.attributes.position.setY(i,bed[i]+(d>.005?d:-.15));col.setXYZ(i,h.get(i)||0,Math.min(1,d),0);
       }
       col.needsUpdate=g.attributes.position.needsUpdate=true;
     }
     if(r<19){light.position.set(x,height(x,z)+6,z);light.intensity=70+10*Math.sin(time*7);}
     const j=(Math.round(p.z-z)+R)*N+Math.round(p.x-x)+R;
     if(r<R&&l.get(j)>.02&&p.y<bed[j]+l.get(j)+.15)return true;
   }
   if(near){light.position.set(near.x,near.y+.55,near.z);light.intensity=near.hot*(14+2*Math.sin(5*time));}
   return false;
 };
}
