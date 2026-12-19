import * as T from 'three';
import {bindSuit} from './motion.js';
import {trim} from './skins.js';
import {Pet} from './pet.js';
import {PlayerFx} from './playerfx.js';
import {Particles} from './particles.js';
import {EMOTES,Emotes,swissFlag,DIPPER} from './emotes.js';

const $=id=>document.getElementById(id);
const front=-Math.PI/2-.36;

// One independent actor reuses the game's models and pose functions.
// A try-on must never start a network emote or change the player's pose.
export function dressingRoom(obj,tint){
 const canvas=$('suitView'),scene=new T.Scene();
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
 renderer.toneMapping=T.ACESFilmicToneMapping;
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,20);
 const part=k=>obj.getObjectByName('astro_'+k);
 const actor={obj,armL:part('arm_l'),armR:part('arm_r'),legL:part('leg_l'),legR:part('leg_r'),body:part('body')};
 bindSuit(actor);
 scene.add(obj,new T.HemisphereLight(0xe5faff,0x8b8899,1.6));
 for(const [x,y,z,color,intensity] of [[3,5,4,0xffefd2,2.25],[-3,2,-2,0x66eeff,3.8]]){
   const light=new T.DirectionalLight(color,intensity);light.position.set(x,y,z);scene.add(light);
 }
 const fx=new PlayerFx(scene,renderer,actor),particles=new Particles(scene),emotes=new Emotes(scene,particles,{});
 const pets=new Map(),flag=swissFlag();
 flag.scale.setScalar(.87);flag.position.set(.5,0,0);scene.add(flag);
 const stars=new T.Group(),dots=DIPPER.map(([x,y])=>new T.Vector3((x-2.3)*.25,2.2+y*.22,0));
 stars.add(new T.Line(new T.BufferGeometry().setFromPoints(dots),new T.LineBasicMaterial({color:0xaedbff})));
 for(const p of dots){
   const dot=new T.Mesh(new T.SphereGeometry(.028,8,6),new T.MeshBasicMaterial({color:0xffefac}));
   dot.position.copy(p);stars.add(dot);
 }
 scene.add(stars);
 const base=new T.Mesh(new T.CylinderGeometry(1.04,1.08,.09,64),new T.MeshStandardMaterial({color:0x193444,metalness:.4,roughness:.45}));
 base.position.y=-.052;scene.add(base);
 const rim=new T.Mesh(new T.TorusGeometry(.98,.009,6,80),new T.MeshBasicMaterial({color:0x76e6d2}));
 rim.rotation.x=Math.PI/2;scene.add(rim);
 let yaw=front,drag=null,pet=null,patch,zoom=false,time=0,w=0,h=0;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX;};
 canvas.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)*.018;drag=e.clientX;}};
 canvas.onlostpointercapture=()=>drag=null;
 $('leftTurn').onclick=()=>yaw-=Math.PI/4;
 $('rightTurn').onclick=()=>yaw+=Math.PI/4;
 $('resetTurn').onclick=()=>{yaw=front;focus(false);};
 function focus(on){zoom=on;$('suitZoom').textContent=on?'Ganzkörper':'Details';}
 $('suitZoom').onclick=()=>focus(!zoom);
 function stop(){
   actor.emote=null;flag.visible=stars.visible=false;
   $('poseName').textContent='Standpose';
   $('stopPose').disabled=true;
   for(const b of $('poses').children)b.setAttribute('aria-pressed','false');
 }
 function play(id){
   stop();focus(false);
   const e=EMOTES.find(item=>item.id===id);
   actor.emote={id,t:0,dur:e.dur};
   $('poseName').textContent=e.name;$('stopPose').disabled=false;
   $('poses').querySelector('[data-pose="'+id+'"]').setAttribute('aria-pressed','true');
   if(id==='heureka')particles.sparks(0,2,0,20);
 }
 $('poses').innerHTML=EMOTES.map(e=>`<button type="button" data-pose="${e.id}" aria-pressed="false"><span>${e.icon}</span>${e.name}</button>`).join('');
 for(const b of $('poses').children)b.onclick=()=>play(b.dataset.pose);
 $('stopPose').onclick=stop;
 function sync(settings,color,visor,key){
   tint(obj,color);trim(actor,color);fx.setVisor(visor);
   if(patch!==settings.patch){patch=settings.patch;fx.setPatch(patch);}
   if(pet)pet.g.visible=false;
   if(settings.pet&&!pets.has(settings.pet)){
     const companion=new Pet(scene);companion.set(settings.pet);pets.set(settings.pet,companion.o);
   }
   pet=pets.get(settings.pet);
   if(pet){pet.g.visible=true;pet.g.position.set(-.65,0,.16);pet.g.rotation.y=-1.05;}
   if(key==='patch'||key==='visor'){stop();yaw=key==='patch'?-Math.PI+.25:-Math.PI/2;focus(true);}
   if(key==='pet'||key==='suit')focus(false);
 }
 function draw(dt){
   const width=canvas.clientWidth,height=canvas.clientHeight;
   if(!width||!height)return;
   if(width!==w||height!==h){w=width;h=height;renderer.setSize(w,h,false);}
   time+=dt;obj.rotation.y=yaw;
   for(const o of [actor.body,actor.armL,actor.armR,actor.legL,actor.legR])o.rotation.set(0,0,0);
   actor.body.position.y=actor.hipHeight+.009*Math.sin(time*2.6);
   const id=actor.emote?.id;
   obj.position.y=0;
   const rise=emotes.apply(actor,dt,time);
   if(id&&!actor.emote)stop();
   obj.position.y=rise;
   if(!id){actor.armL.rotation.z=.04*Math.cos(time*2);actor.armR.rotation.z=-actor.armL.rotation.z;}
   flag.visible=id==='flag'&&actor.emote?.t>.88;
   stars.visible=id==='stars';
   if(pet){
     pet.g.visible=!zoom;
     pet.g.position.y=pet.hover?.055*Math.sin(time*3):0;
     pet.tail.rotation.y=.4*Math.sin(time*4);pet.head.rotation.z=.07*Math.sin(time*2);
   }
   const aspect=w/h,span=zoom?Math.max(1.15,1.05/aspect):Math.max(id==='stars'?3.15:id==='heureka'?3.1:2.58,2.38/aspect);
   const cy=zoom?1.4:id==='stars'||id==='heureka'?1.31:1.03+Math.max(0,rise)*.95;
   camera.top=span/2;camera.bottom=-span/2;camera.left=-span*aspect/2;camera.right=span*aspect/2;
   camera.position.set(0,cy+.83,6);camera.lookAt(0,cy,0);camera.updateProjectionMatrix();
   particles.update(dt,()=>0);
   renderer.render(scene,camera);
 }
 stop();return {sync,draw,stop,actor};
}
