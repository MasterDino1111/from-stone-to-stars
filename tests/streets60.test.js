import assert from 'node:assert/strict';
import test from 'node:test';
import {roadFootprint,routePoint,advanceTrip,tripPose} from '../src/streets60.js';
const path=Array.from({length:25},(_,x)=>({type:'strasse',x,z:0,rot:0}));
test('A 5 m road keeps buildings in place and provides separate lanes',()=>{
 const cells=roadFootprint({buildings:path,at:(x,z)=>x===9&&z===2?{type:'haus'}:null,cityTiles:new Map([['10,-2',{}]])});
 assert.equal([...cells.values()].filter(q=>q.x===11).length,5);
 assert(!cells.has('9,2'));assert(!cells.has('10,-2'));
 assert(routePoint(path,10).z-routePoint(path,10,true).z>2);
});
test('Car starts parked, doors open only while stopped, drives with rider and returns without teleporting',()=>{
 let t={},prev,stages=new Set();
 for(let j=0;j<900;j++){
   advanceTrip(t,path,.05,true);
   const point=tripPose(t,path);
   if(point.door>0)assert.equal(t.speed||0,0);
   if(t.speed>0)assert.equal(point.seat,1);
   if(prev)assert(Math.hypot(point.x-prev.x,point.z-prev.z)<.4);
   prev=point;stages.add(t.stage);
   if(t.arrivals===2)break;
   if(j===190)t=JSON.parse(JSON.stringify(t));
 }
 assert.equal(t.arrivals,2);assert.equal(t.d,0);assert.equal(stages.size,5);
});
test('No journey without a destination, no driving against a red signal',()=>{
 const t={};advanceTrip(t,[],.05,true);assert(!t.stage);
 for(let i=0;i<250;i++)advanceTrip(t,path,.05,false);
 assert.equal(t.stage,'park');assert.equal(t.d,0);
 for(let i=0;i<180;i++)advanceTrip(t,path,.05,true,1,true);
 assert.equal(t.d,0);assert.equal(t.stage,'drive');
});

import {Group} from 'three';
import {vehicles60} from '../src/streets60.js';
test('Actual commuter waits overnight, walks to the door, parks at work and returns home after the shift',()=>{
 const driver={i:1,car:'Testwagen',work:2};
 const soc={lines:[]},sites=[{id:1,x:0,z:3,code:'D',families:[driver]},{id:2,x:24,z:3,code:'D'}];
 const state={journey:{district:{soc,sites,months:3}}};
 const world={root:new Group(),buildings:path,at:()=>null,layoutVersion:1};
 let tick=0;
 const step=(hour,n)=>{
   world.clockHour40=hour;
   for(let i=0;i<n;i++)vehicles60(world,state,{x:8,y:2,z:7},.05,++tick*.05);
   return soc.trips60['ride:1'];
 };
 assert.equal(step(5,100).stage,'park');
 const car=world.vehicles60.get('ride:1').userData;
 assert.equal(step(7,42).stage,'board');assert(car.passengers[0].visible);
 assert.equal(step(8,60).stage,'drive');assert(world.riding60.has('h1'));
 const commute=step(12,340);
 assert.equal(commute.stage,'park');assert.equal(commute.d,24);assert(!car.passengers[0].visible);
 step(19,100);assert(car.car.userData.lamps.visible);
 step(20,330);assert.equal(commute.arrivals,2);assert.equal(commute.d,0);
 assert.equal(world.vehicles60.size,1);
});

import {roadPreview,roadScene} from '../src/streets60.js';
import {Mesh} from 'three';
test('Road hologram matches the built surface, clips obstacles and updates at a bend',()=>{
 const ghost=new Mesh(),b={x:60,z:45,rot:0,type:'strasse'};
 const w={root:new Group(),buildings:[],at(x,z){return this.buildings.find(o=>o.x===x&&o.z===z);},layoutVersion:0};
 roadPreview(ghost,w,60,45,0,0);
 const geo=ghost.geometry;
 geo.computeBoundingBox();
 assert.equal(geo.boundingBox.max.x-geo.boundingBox.min.x,5);
 assert.equal(geo.boundingBox.max.z-geo.boundingBox.min.z,5);
 roadPreview(ghost,w,60,45,0,0);
 assert.equal(ghost.geometry,geo);
 w.buildings.push(b);roadScene(w);
 assert.deepEqual(geo.attributes.position.array,w.street60.mesh.geometry.attributes.position.array);
 w.buildings.push({...b,x:61,z:46},{x:59,z:44,type:'haus'});w.layoutVersion++;
 roadPreview(ghost,w,61,45,1,0);
 assert.notEqual(ghost.geometry,geo);
 const cells=roadFootprint(w,{...b,x:61,rot:1});
 assert(cells.get('61,45').cross);
 assert.equal(cells.size,24);assert(!cells.has('59,44'));
});
