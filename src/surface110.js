import * as T from 'three';
import {origin,point,frame,shift,local,radius,elevation,periods,coords,production,prices,build} from './globe110.js';
const vec=a=>new T.Vector3(...a);
const cap=(x,a,b)=>Math.max(a,Math.min(x,b));
export function surface110(ctx,i,planet,oldHeight,galaxy){
 const {player,places,state,scene,toast}=ctx,r=radius(i),moon=i===6;
 const base=moon?places.moon:planet.g,o=base.position;
 const biome=planet?.p.biome||{ground:['#aaa7af','#766f79','#c0c1c9'],flora:['#999999'],res:'mondstein'};
 const root=new T.Group();scene.add(root);root.position.copy(o);
 const landGeo=new T.PlaneGeometry(240,240,120,120).rotateX(-Math.PI/2);
 const pos=landGeo.attributes.position,col=new T.BufferAttribute(new Float32Array(pos.count*3),3);
 landGeo.setAttribute('color',col);
 const mesh=new T.Mesh(landGeo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}));root.add(mesh);mesh.receiveShadow=true;
 const sea=new T.Mesh(new T.PlaneGeometry(244,244).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:i===4?'#bf4418':'#147b9e',transparent:true,opacity:.84,roughness:.29}));
 root.add(sea);
 const colors=biome.ground.map(c=>new T.Color(c)),sand=new T.Color('#e4c787'),ice=new T.Color('#d9e9fd'),tint=new T.Color();
 const blocks=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),2800),rocks=new T.InstancedMesh(new T.DodecahedronGeometry(),new T.MeshStandardMaterial({flatShading:true}),1200);
 root.add(blocks,rocks);
 const obj=new T.Object3D(),actors=[],life=[],residents=[],walls=[],ores=[];
 const settlements=[origin(),...(state.journey.villages110?.[i]||[]).map(vec)];
 const oldY=new Float32Array(pos.count);
 let cachedFrame;
 const citizens=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),384);root.add(citizens);
 citizens.frustumCulled=false;
 const ship=ctx.models.clone('raumschiff');root.add(ship);ship.scale.setScalar(.7);
 const sky=moon?new T.Color('#000008'):new T.Color(biome.sky);
 const dome=new T.Mesh(new T.SphereGeometry(210,24,12),new T.MeshBasicMaterial({side:T.BackSide,fog:false}));root.add(dome);
 let f=frame(),home=true,landing=origin(),cx=Infinity,cz=Infinity,seconds=0,day=1,down=0;
 const list=()=>state.journey.frontier?.[i]||[];
 const X=()=>player.pos.x-o.x,Z=()=>player.pos.z-o.z;
 const at=(x=X(),z=Z())=>point(f,x,z,r);
 const button=document.createElement('button');button.id='survey110';button.onclick=panel;document.body.append(button);
 const homeGround=(x,z)=>oldHeight(o.x+x,o.z+z);
 function raw(x,z){
   const n=at(x,z),d=n.distanceTo(origin())*r;
   const limit=moon?39:59;
   if(d<limit+36){
     const a=home?x:n.x*r,b=home?z:n.z*r;
     const t=cap((d-limit)/36,0,1);
     return T.MathUtils.lerp(homeGround(a,b),elevation(i,n),t*t*(3-2*t));
   }
   return elevation(i,n);
 }
 function shape(pool,x,y,z,w,h,d,color,angle=0){
   if(pool.count>=pool.instanceMatrix.count)return;
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,angle,0);obj.updateMatrix();
   pool.setColorAt(pool.count,tint.set(color));pool.setMatrixAt(pool.count++,obj.matrix);
 }
 const box=(...a)=>shape(blocks,...a),rock=(...a)=>shape(rocks,...a);
 function buildings(x,z,k){
   const y=raw(x,z);
   box(x,y-.25,z,4,1,4,'#495465');
   if(k==='Solarturm'){
     box(x,y+1.5,z,.42,3,.42,'#ccd8d8');
     for(let t=-1;t<=1;t++)box(x+t*1.42,y+3,z,1.34,.2,3.4,'#2a598f');
   }else if(k==='Farm'){
     for(let j=-1;j<=1;j++)box(x+j,y+.5,z,.7,.54,3.4,'#77c463');
     rock(x,y+.2,z,2.4,1.1,2.4,'#579b88');
   }else{
     const plant=k==='Fabrik';
     box(x,y+1.38,z,3.7,2.6,3.7,plant?'#bb7742':'#dde1d0');
     box(x,y+2,z,3.84,.55,3.84,'#27546b');
     box(x,y+1,z+1.9,.85,1.8,.12,'#293640');
     if(plant)for(const a of [-1,1])box(x+a,y+3,z,.6,3,.6,'#65727d');
     else rock(x,y+2.5,z,2.1,1.1,2.1,'#74c7ce');
   }
 }
 function refresh(){
   const left=cx,top=cz;
   for(let j=0;j<pos.count;j++)oldY[j]=pos.getY(j);
   cx=Math.round(X()/24)*24;cz=Math.round(Z()/24)*24;
   mesh.position.set(cx,0,cz);sea.position.set(cx,0,cz);
   let wet=false;
   for(let j=0;j<pos.count;j++){
     const x=cx+pos.getX(j),z=cz+pos.getZ(j);
     const a=(x-left)/2+60,b=(z-top)/2+60;
     const y=cachedFrame===f&&a>=0&&b>=0&&a<=120&&b<=120?oldY[a+121*b]:raw(x,z);
     if(y<0)wet=true;
     pos.setY(j,y);
     const c=y>120?ice:y<1&&!moon?sand:colors[y>49?2:Math.sin(x*.11)*Math.cos(z*.17)>.13?1:0];
     col.setXYZ(j,c.r,c.g,c.b);
   }
   cachedFrame=f;ores.length=life.length=residents.length=walls.length=0;
   sea.visible=wet;pos.needsUpdate=col.needsUpdate=true;landGeo.computeVertexNormals();landGeo.computeBoundingSphere();
   blocks.count=rocks.count=0;actors.length=0;
   const landingPoint=local(f,landing,r);
   ship.visible=landingPoint.d<105&&landing.distanceTo(origin())*r>90;
   if(ship.visible)ship.position.set(landingPoint.x,Math.max(0,raw(landingPoint.x,landingPoint.z)),landingPoint.z);
   for(let a=cx-96;a<=cx+96;a+=12)for(let b=cz-96;b<=cz+96;b+=12){
     const n=at(a,b),seed=Math.sin(72*n.x*r+41*n.y*r+37*n.z*r)*415.89;
     const t=seed-Math.floor(seed),x=a+t*8,z=b+Math.cos(seed)*4,y=raw(x,z);
     if(y<.5||n.distanceTo(origin())*r<62||n.distanceTo(landing)*r<9)continue;
     if(moon||t<.27){
       const v=at(x,z).multiplyScalar(r/24);
       const id=[i,Math.round(v.x),Math.round(v.y),Math.round(v.z)].join('/');
       if((state.journey.ore110?.[id]||0)>Date.now())continue;
       if(t<.23)ores.push({x,z,id});
       rock(x,y,z,.6+t,1.5*t+.4,.8+t,biome.ground[2]);
       if(t<.23)rock(x,y+.64,z,.29,.5,.32,'#71e9ea');
     }
     else{
       life.push({x,z,species:Math.floor((t-.27)*5.47),fauna:false});
       const h=1+t*4;
       box(x,y+h*.44,z,.29,h,.29,'#604e45');
       rock(x,y+h,z,1.4,h*.4,1.4,biome.flora[Math.floor(t*biome.flora.length)]);
       if(t>.87){
         life.push({x,z,species:Math.floor((t-.87)*23),fauna:true});
         actors.push({index:rocks.count,x,y,z,t});
         rock(x,y+.48,z,.75,.5,.38,biome.flora[0]);
       }
     }
   }
   // Connected lava tubes, with two branches and a natural skylight.
   for(const anchor of settlements){
     const site=local(f,anchor,r);
     if(Math.hypot(site.x-X(),site.z-Z())>150)continue;
     const ax=site.x+29,az=site.z;
     for(let j=-12;j<=12;j++){
       if(Math.abs(j)<=1)continue;
       for(const cross of [true,false]){
         const x=ax+(cross?j*2:0),z=az+(cross?0:j*2),y=raw(x,z);
         if(y<0)continue;
         for(const side of [-1,1]){
           const a=x+(cross?0:side*4),b=z+(cross?side*4:0);
           walls.push({x:a,z:b,r:1.67});
           rock(a,raw(a,b)+1.6,b,1.85,3.8,1.85,biome.ground[1]);
         }
         rock(x,y+5.7,z,cross?2:5.4,1.75,cross?5.4:2,biome.ground[2]);
       }
     }
     if(!moon)for(let j=0;j<6;j++){
       const x=site.x-37+8*(j%3),z=site.z-14+Math.floor(j/3)*10;
       if(raw(x,z)>.5){
         buildings(x,z,j===0?'Solarturm':'Wohnkuppel');
         walls.push({x,z,r:2.15});
         if(j)residents.push({x,z:z+3,native:true});
       }
     }
   }
   for(const b of list()){
     const p=local(f,vec(b.p),r);if(Math.hypot(p.x-cx,p.z-cz)<110){
       buildings(p.x,p.z,b.kind);walls.push({...p,r:2});
       if(b.people)residents.push({x:p.x,z:p.z+3,native:false});
     }
   }
   for(const pool of [blocks,rocks]){pool.instanceMatrix.needsUpdate=true;if(pool.instanceColor)pool.instanceColor.needsUpdate=true;pool.boundingSphere=null;}
 }
 function reset(n){
   home=n.distanceTo(origin())*r<180;f=home?frame():frame(n);base.visible=home;
   const p=local(f,n,r);player.pos.set(o.x+p.x,Math.max(0,raw(p.x,p.z)),o.z+p.z);
   player.visY=player.camY=player.pos.y;player.vy=0;refresh();
 }
 function arrive(n){
   if(!ctx.coop.isGuest&&elevation(i,n)>4&&settlements.length<65&&settlements.every(a=>a.distanceTo(n)*r>330)){
     const v=state.journey.villages110??={};(v[i]??=[]).push(n.toArray());settlements.push(n.clone());
   }
   landing=n.clone();reset(n.distanceTo(origin())<1e-9?point(frame(),moon?0:2.5,moon?7:8.5,r):point(frame(n),2.5,3,r));
   down=2.3;
 }
 function panel(){
   if(document.querySelector('dialog[open]'))return;
   const d=document.createElement('dialog');d.id='base110';document.body.append(d);
   const n=at(),friends=!moon&&residents.some(a=>a.native&&Math.hypot(a.x-X(),a.z-Z())<18);
   const nearby=list().filter(b=>n.distanceTo(vec(b.p))*r<45);
   if(!ctx.coop.isGuest){production(list(),r,Date.now());refresh();ctx.markDirty();}
   d.innerHTML='<button style="float:right" data-act="exit">×</button><h2>'+ (moon?'Mond':planet.p.name)+'</h2><p>'+coords(n)+' · Tageslänge '+periods[i]+' Spielstunden</p><button data-act="map">Galaxiekarte</button><button data-act="home">Zur Basis</button><button data-act="ship">Zum Landeplatz</button><p>An der Heimatbasis liegen die Felsgänge 29 m östlich. '+(moon?'':'Im Westen liegt die Siedlung. Nähere dich auf 18 m zum Handeln. Ruf · '+(state.journey.relations?.[i]||0)+'')+'</p><h3>Kolonie · 45 m Umkreis</h3><p>'+nearby.reduce((a,b)=>a+b.people,0)+' Bewohner · '+nearby.reduce((a,b)=>a+b.stock,0)+' Waren · '+nearby.filter(b=>b.on).length+' Module am Netz</p><p>Erst Solarturm, Farm und Wohnkuppel errichten. Mit Strom und Nahrung ziehen Bewohner ein und betreiben die Fabrik.</p>'+Object.entries(prices).map(([k,v])=>'<button data-act="'+k+'">'+k+' · '+Object.entries(v).map(([a,b])=>b+' '+a).join(', ')+'</button>').join('')+'<button data-act="take">Lager leeren</button>'+(friends?'<button data-act="trade">Handel · 3 Nahrung gegen 1 lokalen Rohstoff</button>':'')+'<p data-msg></p>';
   for(const k in ctx.keys)ctx.keys[k]=false;
   d.onclose=()=>d.remove();d.showModal();
   d.onclick=e=>{
     const a=e.target.dataset.act;if(!a)return;
     const msg=s=>d.querySelector('[data-msg]').textContent=s;
     if(a==='exit')return d.close();
     if(a==='map'){d.close();galaxy();return;}
     if(a==='ship'||a==='home'){d.close();arrive(a==='home'?origin():landing);return;}
     if(ctx.coop.isGuest)return msg('Nur für den Gastgeber');
     if(a==='take'){
       for(const b of nearby)if(b.stock){ctx.give(b.kind==='Farm'?'nahrung':biome.res,b.stock);b.stock=0;}
     }else if(a==='trade'){
       if(!(state.inv.nahrung>=3))return msg('Drei Nahrung fehlen');
       ctx.spendItem('nahrung',3);ctx.give(biome.res,1);
       const rep=state.journey.relations??={};rep[i]=(rep[i]||0)+1;toast('Handelsruf +1 · '+rep[i]);
     }else{
       const x=X()+5*Math.cos(player.face),z=Z()-5*Math.sin(player.face);
       if(walls.some(b=>Math.hypot(x-b.x,z-b.z)<b.r+2)||raw(x,z)<.5||at(x,z).distanceTo(origin())*r<12)return msg('Wähle trockenes Gelände mit Abstand zur Basis.');
       const err=build(state,i,at(x,z),a);if(err)return msg(err);
       ctx.renderInv();refresh();toast(a+' gebaut');
     }
     ctx.markDirty();d.close();
   };
 }
 refresh();
 return {i,at,arrive,panel,life,get descending(){return down>0;},
   findOre(){return ores.find(a=>Math.hypot(a.x-X(),a.z-Z())<2.4);},
   mine(a){
     if(ctx.coop.isGuest||!ores.includes(a))return;
     const cache=state.journey.ore110??={},now=Date.now();
     if(cache[a.id]>now)return;
     for(const key in cache)if(cache[key]<=now)delete cache[key];
     cache[a.id]=now+120000;ctx.give(biome.res,2);ctx.markDirty();player.swing=1;refresh();
   },get home(){return home;},get day(){return day;},
   height:(x,z)=>Math.max(0,raw(x-o.x,z-o.z)),water:()=>raw(X(),Z())<-.45,
   blocked(x,z){
     return walls.some(b=>(x-o.x-b.x)**2+(z-o.z-b.z)**2<b.r*b.r);
   },
   tick(dt,t){
     seconds+=dt;down=Math.max(0,down-dt);
     const n=at(),dist=n.distanceTo(origin())*r;
     const beforeX=X(),beforeZ=Z();
     if(!home&&dist<152)reset(n);
     else if(Math.hypot(X(),Z())>210){
       f=shift(f,X(),Z(),r);home=base.visible=false;
       player.pos.x=o.x;player.pos.z=o.z;refresh();
     }else if(Math.abs(X()-cx)>13||Math.abs(Z()-cz)>13)refresh();
     if(beforeX!==X()||beforeZ!==Z()){
       for(const a of [ctx.camera,player.obj]){
         a.position.x+=X()-beforeX;a.position.z+=Z()-beforeZ;
       }
     }
     day=.5+.5*Math.cos(t*2*Math.PI/(periods[i]*25)+Math.atan2(n.x,n.y));
     dome.position.set(X(),player.pos.y,Z());dome.visible=!home||Math.hypot(X(),Z())>70;
     dome.material.color.copy(sky).multiplyScalar(.09+.91*day);
     sea.position.y=.04*Math.sin(t*1.4);
     citizens.count=0;
     for(const a of residents){
       const u=t*.63+a.x,x=a.x+2*Math.sin(u)*day,z=a.z+.6*Math.cos(u),y=raw(x,z);
       const c=a.native?biome.flora[0]:'#c2daef';
       shape(citizens,x,y+1,z,.51,.76,.35,c);
       shape(citizens,x,y+1.61,z,.55,.47,.49,a.native?'#8cdebe':'#97c0d6');
       shape(citizens,x,y+1.64,z+.25,.42,.13,.04,'#152631');
       for(const sign of [-1,1])shape(citizens,x+sign*.15,y+.33,z+sign*.14*Math.sin(6*t)*day,.19,.64,.22,'#253849');
     }
     citizens.instanceMatrix.needsUpdate=true;if(citizens.instanceColor)citizens.instanceColor.needsUpdate=true;
     for(const a of actors){
       obj.position.set(a.x+Math.sin(t*.56+a.t)*2,a.y+.48+.09*Math.sin(7*t),a.z);
       obj.scale.set(.75,.5,.38);obj.rotation.y=Math.cos(t*.56)>0?0:Math.PI;obj.updateMatrix();rocks.setMatrixAt(a.index,obj.matrix);
     }
     if(actors.length)rocks.instanceMatrix.needsUpdate=true;
     if(seconds>=.5||!button.textContent){
       seconds=0;button.textContent='◉ '+(moon?'Mond':planet.p.name)+' · '+String(Math.floor((t/(periods[i]*25)+Math.atan2(n.x,n.y)/(2*Math.PI)+1.5)%1*24)).padStart(2,'0')+' Uhr · Basis '+Math.round(2*r*Math.asin(Math.min(1,dist/(2*r))))+' m';
     }
   },
   camera(c){if(down>0){const k=(down/2.3)**2;c.position.y+=k*78;c.position.z+=k*13;c.lookAt(player.pos.x,player.pos.y+1.3,player.pos.z);}},
   dispose(){button.remove();document.querySelector('#base110')?.close();root.removeFromParent();base.visible=true;
     for(const a of [blocks,rocks,citizens,mesh,sea,dome]){a.dispose?.();a.geometry.dispose();a.material.dispose();}}
 };
}
