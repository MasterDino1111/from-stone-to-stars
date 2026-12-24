import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {accounts202,ventures202,devices202,broadcast202,newSeat,carry202,suspension202} from '../src/living202.js';
import {machineStep50,floor50,parse50} from '../src/world50.js';
import {draw50} from '../src/build50.js';
import {cleanPlan,draft} from '../src/invent.js';
import {industrialStep,industrialVisual} from '../src/industry.js';
test('Sensor opens and closes a garage when a guest comes and goes. No power fails closed',()=>{
 const rig={kind:'rig',active:true,plan:cleanPlan(draft('Türsensor')),power:1,wear:0,phase:0,x:0,y:0,z:0};
 const door={x:3,z:0,y:0,kind:'part',shape:14};
 const w={at:()=>null,visitors202:[{x:1,y:0,z:2}]};
 const v={items:[rig,door]},tick=()=>{
  machineStep50({inv:{}},v,rig,.25,{x:20,z:20},0,w);devices202(v.items);
 };
 tick();assert.equal(door.open,true);
 w.visitors202=[];tick();assert.equal(door.open,false);
 rig.power=0;w.visitors202.push({x:0,y:0,z:0});tick();assert.equal(door.open,false);
});
test('Monitor requires a powered, matching camera',()=>{
 const items=['Funkmonitor','Funkkamera'].map(name=>({plan:cleanPlan(draft(name)),running:true,active:true}));
 assert.equal(broadcast202({items},items[0]),items[1]);
 items[1].plan.channel=1;assert.equal(broadcast202({items},items[0]),undefined);
});
test('Escalator carries uphill on either axis, respects obstacles and stop switch',()=>{
 const part={shape:20,angle:90,up:0,mat:1,length:4000,high:2000,dx:0,dz:0};
 assert.equal(parse50('BAU5-'+JSON.stringify([part]))[0].shape,20);
 const o={...part,id:1,x:0,z:0,y:0,l:4,h:2,a:Math.PI/2,kind:'part'},p={x:0,z:2,y:0},v={items:[o]};
 for(let i=0;i<20;i++)carry202(v.items,p,.05,()=>true);
 assert.ok(Math.abs(p.y-.575)<1e-6);assert.ok(Math.abs(floor50(v,p.x,p.z,p.y)-p.y)<1e-5);
 const old=p.z;carry202(v.items,p,.05,()=>false);o.open=true;carry202(v.items,p,.05,()=>true);assert.equal(p.z,old);
 const w={root:new T.Group()};draw50(w,{journey:{world50:v}},p,1,.05);assert.ok(w.root.children.length);
});
test('Family savings and startup capital preserve total cash',()=>{
 const f={i:0,partner:true,kids:1,joy:80,cash:1800,rent:30},b={id:1,name:'Laden',kind:4};
 const d={months:3,sites:[b],staff:[{id:1,active:true}]};
 accounts202(f);assert.equal(ventures202(d,[f]),b);assert.equal(ventures202(d,[f]),undefined);
 assert.equal(f.cash+f.accounts202.reduce((a,b)=>a+b)+b.firm.fund,1800);
});
test('Vehicle seat order is stable and wheel travel bounded across frame rates',()=>{
 assert.equal(newSeat('camper180',['b','a'],'c'),2);
 assert.equal(newSeat('rover',['a'],'b'),-1);
 for(const dt of [.01,.1]){
  const o=new T.Group();for(let i=0;i<2/dt;i++)suspension202(o,.3,dt);
  assert.ok(Math.abs(o.position.y-.14)<.001);
 }
});
test('Added goods wagons raise cargo capacity and unload exactly once',()=>{
 const b={type:'ladebahnhof',id:1,x:0,z:0,y:0,rot:0,timer:0,store:{holz:60},obj:new T.Group()};
 const train=new T.Group();train.name='train';b.obj.add(train);
 const end={type:'zielbahnhof',x:4,y:0,z:0,id:2,store:{}};
 const map=[b,...[1,2,3].map(x=>({x,y:0,z:0,type:'schiene'})),end];
 const w={trains202:{1:2},at:(x,z)=>z===0?map[x]:null,byId:()=>end};
 industrialStep(w,b,1);assert.equal(b.ride.n,28);
 industrialStep(w,b,.8);industrialVisual(b,.1,0);assert.equal(b.obj.children.length,3);
 industrialStep(w,b,.3);industrialStep(w,b,.8);assert.equal(end.store.holz,28);assert.equal(b.store.holz,32);
});
