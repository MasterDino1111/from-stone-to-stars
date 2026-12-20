import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {World} from '../src/sim.js';
import {workshop} from '../src/workshop.js';
import {draft,inspect,fabricate,operate} from '../src/invent.js';
import {initialPlan,fitPlan} from '../src/garage.js';
import {install,drivePower,company,businessTick,configureSite,applyLines,layRow,digRoute,terraform,probeTick,sendProbe} from '../src/projects.js';
import {showTunnels,galleryWall} from '../src/landworks.js';
import {height} from '../src/terrain.js';
const tpl={};workshop(tpl);
const make=()=>new World(new T.Scene(),{clone:k=>tpl[k]?.clone()||new T.Group()});
const s0=()=>({inv:{},journey:{},creative:true,money:30});
test('Each vehicle accepts a physical drive from a batch and returns the same item',()=>{
 for(const type of ['rover','flieger','bootshaus']){
   const s=s0(),w=make(),bay=w.place(type,8,11),motor=draft('Kompaktantrieb');
   assert.ok(fitPlan(s,bay,initialPlan(type)));
   s.journey.inventions={stock:[motor]};
   assert.match(install(s,bay,0),/montiert/);
   const d=s.journey.drives[bay.id];
   assert.ok(drivePower(d,4,1)>1);assert.ok(d.energy<1&&d.wear>0);
   assert.equal(s.journey.inventions.stock.length,0);
   const save=JSON.parse(JSON.stringify(s));assert.equal(save.journey.drives[bay.id].energy,d.energy);
   assert.match(install(s,bay,-1),/eingelagert/);assert.equal(s.journey.inventions.stock[0],motor);
   assert.equal(s.journey.drives[bay.id],undefined);
 }
});
test('Firm pays only real jobs, sells one stored beam per worker and balances town deliveries',()=>{
 const s=s0(),w=make(),p={x:5,z:6};s.journey.settlements={a:{stock:3,food:0},b:{stock:0,food:6}};
 company(s,p,'found','Talwerke');company(s,p,'buy');company(s,p,'hire');company(s,p,'route');
 const k=w.place('kiste',4,5);k.store.balken=2;
 businessTick(s,w,[{job:p,hut:{id:1},k:3}],60);
 assert.equal(k.store.balken,1);assert.equal(s.wallets['1-3'],2);assert.equal(s.journey.company.cash,11);
 assert.equal(s.journey.settlements.a.food,1);assert.equal(s.journey.settlements.b.stock,2);
 assert.equal(s.money,10);
});
test('A pressure gripper needs water in hydraulic mode and transfers only when powered',()=>{
 const w=make(),s=s0(),b=w.place('montage33',9,11);
 const a=w.place('kiste',8,11),z=w.place('kiste',10,11);a.store.holz=6;w.place('wasserrad',9,14);
 const plan=draft('Druckgreifer');assert.equal(inspect(plan).fault,'');
 fabricate(s,b,plan,1);
 const run=n=>{for(let i=0;i<n;i++){w.step(.25,i/4);operate(w,s,.25,{rain:0});}};
 run(24);s.creative=false;
 configureSite(s,w,b,'pressure','wasser');run(30);assert.equal(a.store.holz,6);
 s.inv.wasserkanne=1;run(20);assert.equal(s.inv.wasserkanne,0);assert.ok(z.store.holz>0);assert.equal(a.store.holz+z.store.holz,6);
});
test('Band settings survive reload and the household cooker produces with electricity',()=>{
 const s=s0(),w=make(),b=w.place('rutsche',9,11);
 configureSite(s,w,b,'speed',.25);assert.equal(b.rate,.25);
 const v=make();v.load(w.serialize());applyLines(v,s);assert.equal(v.at(9,11).rate,.25);
 const h=w.place('herd34',13,11);h.buf.fleisch=1;
 for(let i=0;i<80;i++)w.step(.05,i*.05);
 assert.equal(h.buf.fleisch,1);w.place('wasserrad',13,13);
 for(let i=0;i<80;i++)w.step(.05,i*.05);
 assert.equal(h.buf.fleisch,0);
});
test('Rows reject occupied paths without consuming materials. Wall outlets are persistent',()=>{
 const w=make(),s=s0(),p={x:7,z:10};s.creative=false;s.inv={holz:12,kabel:1,rohrteil:1};
 w.place('kiste',10,10);layRow(s,w,p,'wand',0,4,['wand'],()=>{});
 assert.equal(s.inv.holz,12);assert.equal(w.at(8,10),undefined);
 const b=w.place('wand',8,10);configureSite(s,w,p,'wire');configureSite(s,w,p,'pipe');
 assert.ok(b.pipe&&b.def.relay);
});
test('Terrain works move ground, reject overlap, and produce a walkable gallery',()=>{
 const w=make(),s=s0(),p={x:24,z:10},r=digRoute(s,w,p,'stollen',0,5);
 assert.ok(r.pts,r.error);terraform(r.pts,{refreshMesh(){}},{clearTile(){}});
 showTunnels(w,s);assert.equal(w.gallery.children.length,1);
 assert.equal(galleryWall(w,26,10),false);assert.equal(galleryWall(w,26,11),true);
 assert.ok(Math.abs(height(26,10)-s.journey.tunnels[0].floor)<.001);
 assert.ok(digRoute(s,w,p,'kanal',0,5).error);
});
test('Station receives only one return per probe',()=>{
 const s=s0();sendProbe(s);probeTick(s,299);assert.equal(s.inv.gold,undefined);
 probeTick(s,1);probeTick(s,300);assert.equal(s.inv.gold,3);
});
test('Two builders can change separate layers without overwriting each other',()=>{
 const s=s0(),b={type:'rover',id:4},base=initialPlan(),a=[...base],c=[...base];
 a[94]='6';c[95]='4';
 assert.ok(fitPlan(s,b,a.join(''),base));assert.ok(fitPlan(s,b,c.join(''),base));assert.equal(s.journey.designs[4].slice(94,96),'64');
 a[94]='9';assert.equal(fitPlan(s,b,a.join(''),base),false);
});
test('Controller dispatches its adjacent robot to move one item between actual stores',()=>{
 const s=s0(),w=make(),b=w.place('montage33',9,11),a=w.place('kiste',8,11),z=w.place('kiste',10,11);
 w.place('wasserrad',9,14);const bot=w.place('sammelbot',9,12);a.store.holz=1;
 fabricate(s,b,draft('Roboterzelle'),1);
 for(let i=0;i<80;i++){w.step(.25,i/4);operate(w,s,.25,{rain:0});}
 assert.equal(z.store.holz,1);assert.equal(bot.store.holz||0,0);
});
