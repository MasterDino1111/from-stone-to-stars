import * as T from 'three';
import {height,region,basalt50,DIGW,HALF_N} from './terrain.js';
import {validEdge} from './hydro42.js';

// Each flow transfers both volume and heat. No cell can spend incoming melt twice.
export function magmaStep(L,H,vents,W,width,bed,sea,rain,solid){
 const dv=new Map(),energy=new Map(),dirs=[1,-1,width,-width];
 const add=(o,v,t)=>{dv.set(o,(dv.get(o)||0)+v);energy.set(o,(energy.get(o)||0)+v*t);};
 for(const o of vents){
   const d=L.get(o)||0;L.set(o,d+Math.min(.025,Math.max(0,1.2-d)));H.set(o,1);
 }
 for(const [o,d] of L){
   const t=H.get(o)??.86;
   if(d<=0)continue;
   const y=bed(o)+d;
   for(const k of dirs){
     const n=o+k;if(!validEdge(o,n,width))continue;
     const slope=y-bed(n)-(L.get(n)||0)-.015;
     if(slope<=0)continue;
     const amount=Math.min(d*.12,slope*.095)*t*t;
     add(o,-amount,t);add(n,amount,t);
   }
 }
 let cooled=0;
 for(const o of new Set([...L.keys(),...dv.keys()])){
   const d=L.get(o)||0,v=d+(dv.get(o)||0);
   if(!(v>1e-6)){L.delete(o);H.delete(o);continue;}
   const seaWet=sea(o),water=W.get(o)||0;
   const quench=seaWet?v:Math.min(v,water*2);
   let temp=(d*(H.get(o)??.86)+(energy.get(o)||0))/v;
   temp=Math.min(1,temp-(.0012+.003*rain)/(.25+Math.min(1,v)));
   if(vents.has(o))temp=1;
   const crust=temp<=.18||v<.002?v:quench;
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
     p.y+=.023*color.r*sin(p.x*3.1+clock*1.8)*cos(p.z*2.+clock*.94);
     world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
   }`,
   fragmentShader:`varying vec3 world;varying vec3 data;uniform float clock;
   vec2 rand(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
   void main(){
     if(data.b>.5&&distance(world.xz,vec2(37.,84.))>3.87)discard;
     float t=clock*.32;vec2 p=world.xz*1.43;
     float swirl=sin(p.x*2.3+cos(p.y*1.7+t))+sin(p.y*2.75-t)+.41*sin(dot(p,vec2(5.6,-6.1))+t);
     p+=.073*vec2(swirl,sin(3.*p.x+t+swirl));
     p+=.24*vec2(sin(p.y*1.8+t),cos(p.x*2.2-t))+.19*vec2(t,-t);
     vec2 base=floor(p),f=fract(p);float a=5.,b=5.;
     for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
       vec2 k=vec2(float(i),float(j)),q=k+.5+.38*sin(6.283*rand(base+k)+t)-f;
       float d=dot(q,q);b=min(b,max(a,d));a=min(a,d);
     }
     float heat=clamp(data.r+.086*swirl,0.,1.);
     float gap=sqrt(b)-sqrt(a);
     float cracks=1.-smoothstep(.005,.029+heat*.21,gap);
     float sparks=sin(world.x*7.+world.z*9.+t*5.)*.5+.5;
     float mixHeat=clamp(cracks*.71+heat*.5+data.g*.1-.18+sparks*.065,0.,1.)*smoothstep(.15,.66,heat);
     vec3 rock=mix(vec3(.022,.014,.023),vec3(.12,.039,.035),a+sparks*.14);
     vec3 melt=mix(vec3(.55,.018,.001),vec3(1.,.28,.008),smoothstep(.24,.86,mixHeat));
     melt=mix(melt,vec3(1.,.69,.18),smoothstep(.81,1.,mixHeat));
     gl_FragColor=vec4(mix(rock,melt,smoothstep(.14,.55,mixHeat)),1.);
   }`
 });
}
// The volcanic rim is terrain. A single pool follows the nearest active crater.
export function crater(scene,mat){
 const g=new T.CircleGeometry(12,72).rotateX(-Math.PI/2);
 const colors=new Float32Array(g.attributes.position.count*3);
 for(let i=0;i<colors.length;i+=3)colors.set(i?[.62,.18,0]:[1,1,0],i);
 g.setAttribute('color',new T.BufferAttribute(colors,3));
 const pool=new T.Mesh(g,mat),light=new T.PointLight(0xff5212,0,17);
 const floor=new T.PlaneGeometry(8,8,32,32).rotateX(-Math.PI/2),home=new T.Mesh(floor,mat);
 home.position.set(37,8.28,84);
 const paint=new T.BufferAttribute(new Float32Array(floor.attributes.position.count*3),3);
 floor.setAttribute('color',paint);let last=-1;
 home.visible=pool.visible=false;scene.add(home,pool,light);
 return (p,sky,time,near)=>{
   if(!p){home.visible=pool.visible=false;light.intensity=0;return;}
   mat.uniforms.clock.value=time;
   const x=(Math.floor(p.x/192)+.5)*192,z=(Math.floor(p.z/192)+.5)*192;
   const r=Math.hypot(x-p.x,z-p.z);
   pool.visible=r<93&&region(x,z)==='Vulkan'&&region(p.x,p.z)==='Vulkan';
   light.intensity=0;
   const range=Math.hypot(p.x-37,p.z-84);
   home.visible=range<108;
   if(home.visible){
     if(last!==basalt50.size){
       last=basalt50.size;
       for(let i=0;i<paint.count;i++){
         const a=floor.attributes.position.getX(i),b=floor.attributes.position.getZ(i);
         const cold=basalt50.has((Math.round(b)+84+HALF_N)*DIGW+Math.round(a)+37+HALF_N);
         paint.setXYZ(i,cold?.025:1-.075*Math.hypot(a,b),.75,1);
       }
       paint.needsUpdate=true;
     }
     if(range<14){light.position.set(37,9,84);light.intensity=34+6*Math.sin(time*4);}
     if(range<3.79&&p.y<8.42&&p.y>7.79&&!basalt50.has((Math.round(p.z)+HALF_N)*DIGW+Math.round(p.x)+HALF_N))return true;
   }
   if(pool.visible){
     const erupt=sky.time%90<11,y=height(x,z)+5.2+(erupt?1.2:0)+.11*Math.sin(time);
     pool.position.set(x,y,z);
     if(r<19){light.position.set(x,y+2,z);light.intensity=75+9*Math.sin(7*time);}
     if(r<12&&height(p.x,p.z)<y&&p.y<y+.16)return true;
   }
   if(near){light.position.set(near.x,near.y+.55,near.z);light.intensity=near.hot*(10+1.4*Math.sin(5*time));}
   return false;
 };
}
