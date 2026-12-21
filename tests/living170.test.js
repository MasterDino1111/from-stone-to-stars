import test from 'node:test';
import assert from 'node:assert/strict';
import {shaft170,seep,drill} from '../src/shaft170.js';
import {patch170,life,car} from '../src/life170.js';
import {flight,service} from '../src/flight170.js';
import {draft,inspect} from '../src/invent.js';
import {BUILDINGS} from '../src/data.js';
const state=()=>({journey:{},inv:{holz:10,stein:2}});
const at={x:0,z:0,y:0};
const site=(type,id=1,x=0)=>({type,id,def:BUILDINGS[type],x,y:0,z:0,store:{}});
function world(...buildings){return {byId:id=>buildings.find(b=>b.id===id),hasElec:()=>false}}
test('Shared mine has six exits below the lift and conserves stone after reload',()=>{
 const s=state();drill(s,'cut',5);drill(s,'move',5);drill(s,'post');
 for(let i=0;i<6;i++)drill(s,'cut',i);
 assert.equal(Object.keys(shaft170(s).cells).length,7);
 const copy=JSON.parse(JSON.stringify(s));
 const n=copy.inv.stein;
 drill(copy,'cut',2);drill(copy,'move',4);
 assert.equal(n,copy.inv.stein);assert.equal(copy.inv.holz,8);
 assert.deepEqual(shaft170(copy).pos,[0,0,0]);
});
test('Water flows down one level per step and can be sealed',()=>{
 const s=state(),m=shaft170(s);
 Object.assign(m.cells,{'0,-1,0':{},'0,-2,0':{wet:true},'0,-3,0':{},'0,-4,0':{}});
 m.pos=[0,-1,0];assert.equal(seep(m),1);assert.ok(!m.cells[m.pos].wet);
 assert.ok(!m.cells['0,-4,0'].wet);drill(s,'seal',5);
 assert.equal(s.inv.stein,0);seep(m);assert.ok(!m.cells['0,-2,0'].wet);
});
test('Unsupported galleries collapse and rubble pays no second reward',()=>{
 const s=state(),m=shaft170(s);
 for(let i=0;i<8;i++){drill(s,'cut',1);drill(s,'move',1)}
 assert.ok(m.cells['4,0,0'].rubble);drill(s,'exit');
 for(let i=0;i<3;i++)drill(s,'move',1);
 const n=s.inv.stein;drill(s,'cut',1);assert.equal(s.inv.stein,n);
});
test('A multiplayer delivery is settled only once from a personal pouch',()=>{
 const s=state(),w=world(),bag={holz:3};
 s.journey.company={cash:15,lots:{}};
 patch170(s,w,at,{op:'order',k:'holz'},'a',true,{});
 for(let i=0;i<2;i++)patch170(s,w,at,{op:'work',job:1},'b',false,bag);
 assert.deepEqual([s.inv.holz,bag.holz,life(s).wages.b,s.journey.company.cash],[13,0,15,0]);
});
test('Truck loads cannot be duplicated or deposited remotely from a parked truck',()=>{
 const s=state(),v=site('stapler170'),a=site('kiste',2),b=site('kiste',3,50),w=world(v,a,b);
 a.store.holz=10;
 const cmd=(op,other,pos,driver)=>patch170(s,w,pos,{op,id:1,k:'holz',other},'a',true,{},driver);
 cmd('load',2,at);cmd('load',2,at);assert.equal(a.store.holz,4);
 cmd('unload',3,b);assert.equal(b.store.holz,undefined);
 cmd('unload',3,b,v);assert.equal(b.store.holz,6);assert.ok(!car(s,1).cargo);
});
test('Oven spends one portion and wood without electricity',()=>{
 const s=state(),w=world(site('ofen170'));s.inv.fleisch=1;
 for(let i=0;i<2;i++)patch170(s,w,at,{op:'cook',id:1,k:'braten'},'a',true,{});
 assert.deepEqual([s.inv.holz,s.inv.fleisch,s.inv.braten],[9,0,1]);
});
test('Aircraft need a takeoff run and descend after loss of power',()=>{
 const v=site('cargo162'),s=state(),p={face:0,alt:0,vehicle:v.type,speed:1,garage:v};
 flight(p,{Space:true},.1,0,true);assert.equal(p.alt,0);
 for(let i=0;i<40;i++)flight(p,{KeyW:true,Space:true},.1,0,true);
 assert.ok(p.alt>5);service(s,world(v),p,20);assert.ok(car(s,1).fuel<100);
 for(let i=0;i<100;i++)flight(p,{},.1,0,false);
 assert.equal(p.alt,0);
});
test('New machine presets can run under their standard load',()=>{
 for(const k of ['Mobilkran','Hubwagen','Schaufellader']){
  const result=inspect(draft(k));assert.equal(result.fault,'',k);assert.equal(result.bill.reifen,4);
 }
});
