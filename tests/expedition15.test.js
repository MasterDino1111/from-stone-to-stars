import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {climate,weatherAt,conditions,sunPosition,forecast,temperature} from '../src/climate15.js';
import {earth} from '../src/geo13.js';
import {route,timetable,location,ride,drawAlps,station} from '../src/alpine15.js';
import {connectDrifts,nextCell,planDrift,driftWall,drawDrifts} from '../src/tunnel15.js';
import {habitat,fauna15} from '../src/fauna15.js';
import {borders} from '../src/borders15.js';
test('Sahara und Äquator, Jahreszeiten südlich des Äquators, Schnee auf Gipfeln',()=>{
 assert.equal(climate(23.3,12.1).code,'BWh');
 assert.equal(climate(0,-30).id,32);
 assert.equal(habitat(climate(23,12),99),'Dromedar');
 assert.equal(habitat(climate(23,12),-99),'Meer');
 const prev=earth.origin;
 try{
  earth.origin=[-35,10];assert.equal(weatherAt({x:1.5,z:5.5,y:300},1).season,7);
  earth.origin=[47,7];assert.equal(conditions({x:1.5,z:5.5,y:4100},5,false).snow,true);
  assert.ok(temperature(47,4100,5)<temperature(47,500,5));
 }finally{earth.origin=prev}
});
test('Sonnenlauf spiegelt die Jahreszeiten auf beiden Halbkugeln',()=>{
 assert.ok(sunPosition(47,12,4.5)[1]>sunPosition(47,12,10.5)[1]);
 assert.ok(sunPosition(-47,12,4.5)[1]<sunPosition(-47,12,10.5)[1]);
 assert.ok(sunPosition(0,7,1)[0]>0);
 assert.equal(forecast({live:{code:45,wind:6,cloud:.9}},1,8,0,600).name,'Nebel');
 assert.equal(forecast({live:{code:96,wind:66,cloud:1}},1,8,1,600).hail,true);
});
test('Gondeln treffen beide Stationen auch auf der Rückfahrt und nach dem Laden',()=>{
 const a={x:0,z:0,y:3},b={x:70,z:0,y:3};
 const r=JSON.parse(JSON.stringify(route(a,b,()=>3)));
 assert.ok(route(a,a,()=>3).error);
 assert.ok(route(a,b,()=>60).error);
 const w={root:new T.Group()},j={lifts:[r]};
 drawAlps(w,j,1);
 assert.equal(w.cars[0].length,2);
 for(const t of [1,r.duration+9]){
  for(const [from,to] of [[a,b],[b,a]]){
   const p={obj:new T.Group(),pos:new T.Vector3().copy(from),gondola15:station(j,from,t)};
   const d=p.gondola15.depart;
   ride(p,t);assert.ok(Math.abs(p.pos.x-from.x)<1e-9);
   ride(p,d+r.duration/2);
   assert.ok(Math.abs(p.pos.x-35)<.01);
   drawAlps(w,j,d+r.duration/2);
   assert.ok(w.cars[0].some(o=>p.pos.distanceTo(o.position)<.01));
   ride(p,d+r.duration+.01);assert.equal(p.pos.x,to.x);assert.equal(p.gondola15,null);
  }
 }
 assert.equal(timetable(r,0).u,0);
 assert.ok(location(r,.5).y>8);
});
test('Graben erlaubt seitliche Abzweigungen und schützt Bauten und bestehende Gänge',()=>{
 const p={x:4,y:3,z:0},j={drifts:[{x:4,z:0,floor:3,dir:0,top:6,walls:[1]}]};
 assert.ok(driftWall(j,4,.9,3));
 assert.equal(nextCell(j,p,-Math.PI/2).z,2);
 const plan=planDrift(j,p,-Math.PI/2,()=>null,()=>7);
 assert.equal(plan.pts.length,9);assert.equal(plan.c.floor,3);
 assert.ok(planDrift(j,p,0,()=>'Bebaut',()=>7).error);
 j.drifts.push(plan.c);connectDrifts(j.drifts);
 assert.ok(planDrift(j,p,-Math.PI/2,()=>null,()=>7).error);
 const w={root:new T.Group()};drawDrifts(w,j);assert.equal(w.drifts.children.length,2);
});
test('Grenzen und Tiere werden geometrisch erzeugt',()=>{
 let count=0;
 const ctx={save(){},beginPath(){},moveTo(){},lineTo(){count++},stroke(){},restore(){}};
 borders(ctx,[47,8],2,3,(lat,lon)=>[lon*120,lat*120],900);
 assert.ok(count>30);
 const scene=new T.Scene();fauna15(scene)({x:0,z:0},1,true,false);
 assert.ok(scene.children[0].count>0);
});

import {seaHeight,coast} from '../src/swell15.js';
test('Seebeben mit Rückzug, zwei versetzten Kämmen und ruhiger See danach',()=>{
 const wave={...coast(0,0,x=>x),start:10};
 assert.equal(wave.dx,1);
 const y=t=>seaHeight(0,0,t+10,0,wave);
 assert.ok(y(4.9)<-1);
 assert.ok(y(7.5)>4);
 assert.ok(y(11.8)>2);
 assert.ok(seaHeight(57,0,20.5,0,wave)>4);
 assert.equal(Math.abs(y(18.1)),0);
 assert.ok(Math.abs(seaHeight(2,0,5,.5,null))>Math.abs(seaHeight(2,0,5,.1,null)));
});

import {crater15,stormWeather,stormEffects} from '../src/storm15.js';
test('Ätna-Krater liegt in der Vulkanwelt, kein Ausbruch auf dem Atlantik',()=>{
 const vent=crater15([37.747,14.999]);
 assert.equal(vent.name,'Ätna');
 assert.ok(vent.z< -100&&vent.z> -110);
 assert.equal(crater15([0,-30]),undefined);
 const wx={temp:15},f={};
 assert.equal(stormWeather('Schneesturm',wx,f),1);
 assert.ok(wx.snow&&wx.temp<0);
 assert.equal(stormWeather('Sandsturm',wx,f),0);
 assert.ok(f.fog);
 const particles={emit(){this.n++},n:0,dust(){}};
 stormEffects({left:12,event:'Tornado',front15:{x:0,z:0,start:0}},{},6,()=>2,particles);
 assert.ok(particles.n>0);
});

import {flotation,oceanOrigin,waveCell,waterMeshY} from '../src/swell15.js';
test('Bootsränder bleiben über den Wasser-Dreiecken, auch 5745 m vom Start bei Sturm und Tsunami',()=>{
 for(const x of [-5745,5745,5753,32140]){
  const z=-3300,face=1.07,wave={x,z,dx:1,dz:0,start:0};
  assert.ok(Math.abs(oceanOrigin(x)%waveCell)<.00001||Math.abs(Math.abs(oceanOrigin(x)%waveCell)-waveCell)<.00001);
  for(let t=0;t<18;t+=.1){
   const sample=(a,b)=>waterMeshY(a,b,t,.56,wave);
   const h=flotation(x,z,face,sample);
   for(const i of [-1.2,1.2])for(const j of [-.55,.55]){
    const sea=sample(x+i*Math.cos(face)+j*Math.sin(face),z-i*Math.sin(face)+j*Math.cos(face));
    assert.ok(h.y+i*Math.tan(h.pitch)-j*Math.tan(h.roll)+.22>sea+.24);
   }
  }
 }
});
