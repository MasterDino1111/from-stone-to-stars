import {members,approach} from './hunt152.js';
import {airborne,swimmer,aquatic,ecology} from './ecology152.js';
import {catalog} from './species152.js';
import {model} from './models152.js';
import {local,earth} from './geo13.js';
import * as T from 'three';
import {height} from './terrain.js';
import {freshwater} from './map14.js';
import {zone} from './climate15.js';

const hash=i=>{const n=Math.sin(i*74.47+41.33)*43265.21;return n-Math.floor(n)};
export function habitat(c,h){
 if(h<0)return 'Meer';
 if(h>2600)return 'Steinbock';
 if(c.id===7)return 'Dromedar';
 if(c.id===8)return 'Trampeltier';
 if(c.id===3||c.id===4||c.id===5)return 'Antilope';
 if(c.id>29&&c.id<32)return 'Polarfuchs';
 return c.id>=18?'Wolf':'Bär';
}
export function fauna15(scene){
 // Reuse a single draw call even for a shoal of many independently animated fish.
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({flatShading:true,roughness:.75}),2800);
 mesh.count=0;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
 const obj=new T.Object3D(),root=new T.Object3D(),color=new T.Color();
 function part(c,x,y,z,w,h,d,a=0,b=0){
  if(mesh.count>=2800)return;
  obj.position.set(x,y,z);obj.rotation.set(b,0,a);obj.scale.set(w,h,d);
  obj.updateMatrix();obj.matrix.premultiply(root.matrix);
  mesh.setMatrixAt(mesh.count,obj.matrix);mesh.setColorAt(mesh.count++,color.set(c));
 }
 function start(x,y,z,yaw=0,size=1){
  root.position.set(x,y,z);root.rotation.set(0,yaw,0);root.scale.setScalar(size);root.updateMatrix();
 }
 const sim=ecology((x,z)=>{
  const y=height(x,z),[lat,lon]=local(x,z);
  return {lat,lon,y,wet:y>.05&&freshwater(x,z),id:zone(x,z).id};
 });
 const nearby=[],targets=[],probe=new T.Vector3();
 let notice=0,last=-1;
 function tick(p,time,on,diving,camera,toast,players=[],remote=null){
  mesh.visible=on;if(time-last<.04&&time>=last)return;
  const blend=1-Math.exp(-Math.max(.01,time-last)*13);last=time;mesh.count=0;targets.length=0;
  const sea=height(p.x,p.z)<0;
  nearby.length=0;
  if(earth.origin){
   const groups=remote||sim.update(p,time,players);
   if(remote)for(const g of groups)approach(g,blend);
   for(const g of groups)g.dist=Math.hypot(g.x-p.x,g.z-p.z);
   groups.sort((a,b)=>a.dist-b.dist);
   let inspected=false;
   for(const g of groups){
    const {a}=g;
    if(!g.n||g.dist>92&&!players.some(v=>Math.hypot(v.x-g.x,v.z-g.z)<60))continue;
    const ids=members(g);
    const fly=airborne(a),swim=swimmer(a),seaAnimal=aquatic(a)&&a.place!=='lake';
    const rest=g.activity==='Ruht',size=a.size;
    const glide=rest||remote?0:Math.max(0,time-sim.last)*g.speed;
    const stride=g.phase+glide*3.4;
    const co=Math.cos(g.angle),si=Math.sin(g.angle);

    let listed=false;
    for(let j=0;j<Math.min(1,g.n);j++){
     const young=j>=g.n-g.young;
     const x=g.x+glide*co,z=g.z-glide*si;
     const ground=height(x,z),wet=freshwater(x,z)&&ground>.05;
     if(!fly&&(seaAnimal?ground>=-.52:a.place==='lake'?!wet:ground<.05||wet||Math.abs(height(x+.75,z)-ground)>.72||Math.abs(height(x,z+.75)-ground)>.72))continue;
     const scale=size*(young?.42+.58*Math.min(1,(time-g.born)/350):1);
     const y=fly?Math.max(ground,0)+(rest?.16:7+hash(g.id)*10+Math.sin(time*1.4+j)*.49):
      seaAnimal?(g.depth??(-Math.max(scale*.52,.37)-hash(j+g.id)*Math.min(4,-ground*.45))):ground+(swim?-.035:0);
     if(seaAnimal&&y-scale*.34<ground)continue;
     targets.push({x,y,z,id:'w'+g.id+':'+ids[j].id,member:ids[j].id,g,name:a.name});
     if(!on||g.dist>92||mesh.count>2690)continue;
     start(x,y,z,g.angle,scale);
     if(!fly&&!swim){
      const breath=Math.sin(time*2.8+hash(g.id)*6);
      root.scale.y*=(rest?.62:1)+.013*breath;
      root.rotation.z=g.activity==="Frisst"?-.12-.06*breath:0;
      root.updateMatrix();
     }
     model(a,rest?0:fly||swim?time*(fly?4:6)+hash(g.id)*6:stride,part);
     const d=Math.hypot(x-p.x,y-p.y,z-p.z);
     if(!listed&&d<85){
      nearby.push({g,x,y,z,d});listed=true;
     }
     if(!inspected&&camera&&d<Math.min(52,15+size*23)&&!sim.seen[a.name]&&(!seaAnimal||diving||y> -1.8)){
      probe.set(x,y+scale*(swim?.03:.68),z).project(camera);
      if(Math.abs(probe.x)<.85&&Math.abs(probe.y)<.85&&Math.abs(probe.z)<1){
       let clear=true;
       for(let r=.1;r<.96;r+=.1){
        const c=camera.position;
        if(height(c.x+(x-c.x)*r,c.z+(z-c.z)*r)>c.y+(y+scale*.6-c.y)*r+.08){clear=false;break}
       }
       if(clear){
        sim.seen[a.name]={day:1+Math.floor(time/600),at:local(x,z)};
        inspected=true;
        if(time>=notice){toast?.('Entdeckt · '+a.name+' · Tierlexikon mit ⇧ I');notice=time+5}
       }
      }
     }
    }
   }
  }
  if(sea){
   if(diving){
    for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
     const a=Math.floor(p.x/4)+i,b=Math.floor(p.z/4)+j,n=a*193+b;
     const x=a*4+hash(n)*4,z=b*4+hash(n+1)*4,y=height(x,z);
     if(y>-.85||y< -42)continue;
     start(x,y,z,hash(n)*6,.5+hash(n+2));
     part('#71756c',0,0,0,.9,.38,.74);
     for(let s=-2;s<=2;s++){
      const coral=hash(n+9)>.53,c=coral?(hash(n)>.5?'#f16656':'#ebae4d'):'#519269';
      const l=.37+hash(n+s)*(coral?.45:1.1);
      part(c,.21*s,l*.7,.22,l*.13,l,.104,-s*.23+.12*Math.sin(time+n));
      if(coral)part(c,.34*s+.1,l*1.14,.22,.078,.31,.09,.42);
     }
    }
   }
  }else if(!earth.origin){
   start(p.x,height(p.x,p.z),p.z);model(catalog[0],time,part);
  }
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 }
 return Object.assign(tick,{sim,nearby,targets});
}
