import assert from 'node:assert/strict';
import test from 'node:test';
import {build,frame,point,radius} from '../src/globe110.js';
import {lander120,descend120,send120} from '../src/flight120.js';
import {station80,step80} from '../src/orbit80.js';
import {link120,invite120,side120} from '../src/copilot120.js';
import {roof120,teach120,tick120} from '../src/works120.js';
import {street120} from '../src/roads120.js';
import {downhill120} from '../src/regions.js';

test('Closed squares produce a centred roof, gaps and repeated edges are rejected',()=>{
 const walls=[[[0,0],[5,0]],[[5,0],[5,5]],[[5,5],[0,5]],[[0,5],[0,0]]];
 const q=roof120(walls,2);assert.equal(q.dx,2500);assert.equal(q.length,5200);
 walls[3]=walls[0];assert.equal(roof120(walls,2),null);assert.equal(roof120(walls.slice(1),2),null);
});
test('Recorded logistics consume only a successful delivery, respect reserves and reload',()=>{
 const a={id:1,store:{holz:3},def:{kind:'storage',reserve:1}},b={id:2,def:{kind:'crafter'},n:0};
 let on=false;
 const w={byId:i=>[a,b][i-1],hasElec:()=>on,accepts:()=>b.n<2,insert:()=>b.n++},s={journey:{}};
 const step={from:1,to:2,key:'holz'};
 teach120(s,w,step);assert.equal(s.journey.shuttle120.steps.length,0);on=true;
 teach120(s,w,step);assert.equal(b.n,1);
 const saved=structuredClone(s);saved.journey.shuttle120.loop=true;
 for(let i=0;i<10;i++)tick120(saved,w,2);
 assert.equal(b.n,2);assert.equal(a.store.holz,1);
});
test('Lander can brake on every world, crashing without thrust',()=>{
 for(const g of [.85,1.1,1,.95,1.2,.7,2.7/16]){
   const a=lander120(g),b=lander120(g);
   for(let j=0;j<6000&&a.phase==='fly';j++){
     descend120(a,.02,a.v>Math.min(9,Math.sqrt(4+9*a.h)),0);
     descend120(b,.02,false,0);
   }
   assert.equal(a.phase,'land');assert.equal(b.phase,'miss');assert.ok(a.fuel<100);
 }
});
test('One crew slot controls lateral thrust, bad inputs and stale commands are ignored',()=>{
 const c={peers:new Map([['a',{}],['b',{}]]),id:'pilot',on:(e,f)=>c.recv=f,send:()=>{}};
 link120(c);invite120(c,'a');
 const a={session:c.cockpit120.session,to:'pilot',from:'b',axis:-1,kind:'axis'};
 c.recv(a);assert.equal(c.cockpit120.axis,0);a.from='a';c.recv(a);
 assert.equal(side120(c,{},performance.now()),-1);
 assert.equal(side120(c,{},performance.now()+600),0);
 side120(c,null);c.recv(a);assert.equal(c.cockpit120,undefined);
});
test('Freighter reserves goods once and waits for space at docking',()=>{
 const o={modules:[]},a=station80(o),s={journey:{},inv:{treibstoff:2},creative:true};
 build(s,2,point(frame(),15,5,radius(2)),'Fabrik');
 const b=s.journey.frontier[2][0];b.stock=18;s.creative=false;
 send120(s,o,2);assert.equal(b.stock,18);a.ship=true;a.crew=1;a.rooms.push({k:'dock',x:1,z:0});
 send120(s,o,2);send120(s,o,2);assert.equal(b.stock,6);assert.equal(s.inv.treibstoff,0);
 a.stock.sporen=995;step80(o,76);assert.equal(a.stock.sporen,999);assert.equal(a.flight.freight120.count,8);
 a.stock.sporen=0;step80(o,6);assert.equal(a.stock.sporen,8);assert.equal(a.flight,undefined);
});
test('Municipal road search bypasses blocked plots and stops on a connected entrance',()=>{
 const map=new Map([['13,0',{}]]),w={roads41:{maps:[map]}},b={x:0,z:0,code:'D'};
 const path=street120(w,{},b,(x,z)=>x!==8||z>=3);
 assert.ok(path.length>=8);assert.ok(path.every(p=>p.x!==8||p.z>=3));
 map.set('5,0',{});assert.equal(street120(w,{},b,()=>true).length,0);
});
test('Runoff only flows downhill',()=>{
 assert.equal(downhill120(0,0,(x,z)=>x+z*.4),'-1,0');assert.equal(downhill120(0,0,()=>0),null);
});
import {gate120} from '../src/research120.js';
import {execute100} from '../src/lab100.js';
test('Visual gates compile to the same sensor logic executed on the controller',()=>{
 for(const op of ['AND','OR','XOR'])for(const a of [0,1])for(const b of [0,1]){
   const v=execute100(gate120('LICHT','REGEN',op,25),{LICHT:a*50,REGEN:b*60});
   assert.equal(+v.on,op==='AND'?a&b:op==='OR'?a|b:a^b);
 }
});
