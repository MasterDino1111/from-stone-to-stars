import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {World} from '../src/sim.js';
import {workshop} from '../src/workshop.js';
import {transfer} from '../src/warehouse.js';
import {recipes} from '../src/automation.js';
import {Changes} from '../src/performance.js';
const models={};workshop(models);
function make(power=true){
 const w=new World(new T.Scene(),{clone:k=>models[k]?.clone()||new T.Group()});
 if(power)w.place('wasserrad',2,3);
 return w;
}
function run(w,secs){for(let i=0;i<Math.round(secs*20);i++)w.step(.05,i*.05);}
test('Chest transfers cannot duplicate items or take more than available',()=>{
 const w=make(),b=w.place('kiste',1,1),inv={holz:12,stein:3};
 const move=(op,k,n)=>transfer(w,b,inv,{op,k,n},[]);
 assert.ok(move('put','holz',10));assert.equal(inv.holz,2);
 assert.equal(move('put','holz',-10),false);assert.equal(move('put','__proto__',1),false);
 assert.ok(move('put','stein','all'));assert.ok(move('get','stein',10));
 assert.ok(move('empty',null,'all'));assert.deepEqual(inv,{holz:12,stein:3});
 assert.equal(move('empty',null,'all'),false);
});
test('Crafter keeps recipe in saves and coop, returns old buffer on a switch',()=>{
 const w=make(),b=w.place('crafter',4,1),inv={holz:4};
 assert.equal(transfer(w,b,inv,{op:'recipe',recipe:'meiler'},[]),false);
 assert.ok(transfer(w,b,inv,{op:'recipe',recipe:'meiler'},recipes));
 assert.ok(transfer(w,b,inv,{op:'put',k:'holz',n:10},recipes));
 run(w,6.3);
 const copy=make();copy.load(JSON.parse(JSON.stringify(w.serialize())));
 const c=copy.at(4,1);
 assert.equal(c.recipe,'meiler');assert.deepEqual(c.out,['kohle']);
 assert.equal(new Changes().packet(w,true).b.find(r=>r.id===b.id).recipe,'meiler');
 assert.ok(copy.changeRecipe(c,'glasofen',inv));assert.deepEqual(inv,{holz:2,kohle:1});
 assert.deepEqual(c.buf,{});assert.deepEqual(c.out,[]);assert.equal(c.timer,0);
});
test('Reserve store keeps 10 of each kind and waits for a compatible target',()=>{
 const w=make(),b=w.place('vorratslager',0,0);
 b.store={holz:13,eisen:11};run(w,3);assert.equal(b.store.holz,13);
 const dst=w.place('kiste',1,0);run(w,4);
 assert.deepEqual(dst.store,{holz:3,eisen:1});assert.equal(w.takeFrom(b,()=>true),null);
});
test('Electrical smelter pauses without power and the long arm skips a belt',()=>{
 const w=make(false),src=w.place('kiste',0,0),arm=w.place('langarm',2,0);
 w.place('rutsche',3,0);const dst=w.place('kupferofen',4,0);
 src.store.erz=1;run(w,5);assert.equal(dst.buf.erz,1);assert.equal(dst.out.length,0);
 w.place('wasserrad',1,2);run(w,3.2);assert.deepEqual(dst.out,['kupfer']);
 assert.ok(arm.obj.getObjectByName('transfer'));
});
test('Distribution chooses the least supplied nearby input, ignores full buffers',()=>{
 const w=make(),hub=w.place('verteillager',1,1),a=w.place('kupferofen',2,1),b=w.place('kupferofen',1,2);
 a.buf.erz=4;hub.store.erz=12;run(w,.5);assert.equal(b.buf.erz,1);
 a.buf.erz=b.buf.erz=5;run(w,1);assert.equal(hub.store.erz,11);
});
test('Drone cargo stays at source if destination vanishes, then flies to another machine',()=>{
 const w=make(),p=w.place('drohnenport',1,1),target=w.place('teilepresse',13,1);
 p.store.eisen=1;run(w,.7);assert.equal(p.trip.dst,target.id);
 w.remove(target);run(w,4);assert.equal(p.store.eisen,1);
 const again=w.place('teilepresse',14,1);run(w,4.7);
 assert.equal(again.buf.eisen,1);assert.equal(p.store.eisen,0);
});
test('Two collection robots never duplicate a loose item',()=>{
 const w=make(),a=w.place('sammelbot',1,1),b=w.place('sammelbot',1,3);
 w.physics={items:[{age:2,type:'erz',body:{position:{x:3,y:1,z:2}}}],remove(it){this.items=this.items.filter(o=>o!==it);}};
 run(w,5);assert.equal(w.physics.items.length,0);assert.equal((a.store.erz||0)+(b.store.erz||0),1);
});
test('Parts press feeds service station and exactly one local breakdown consumes a spare',()=>{
 const w=make(),press=w.place('teilepresse',0,1),service=w.place('wartung',1,1);
 const near=w.place('glaswanne',3,1),far=w.place('induktion',16,1);
 near.broken=far.broken=true;press.buf={eisen:1,kupfer:1};run(w,9);
 assert.equal(near.broken,false);assert.equal(far.broken,true);assert.equal(service.buf.ersatzteil,0);
 assert.equal(press.out.length,0);
});
test('Saving mid-flight never loses drone cargo or credits the destination twice',()=>{
 const w=make(),port=w.place('drohnenport',1,1);
 w.place('teilepresse',12,1);port.store.eisen=1;run(w,1);
 assert.ok(port.trip);
 const copy=make();copy.load(JSON.parse(JSON.stringify(w.serialize())));run(copy,6);
 assert.equal(copy.at(12,1).buf.eisen,1);assert.equal(copy.at(1,1).store.eisen,0);
});
test('Full output stops a crafter without using more input',()=>{
 const w=make(),b=w.place('crafter',4,1);
 b.out=Array(5).fill('ersatzteil');b.buf={kupfer:1,eisen:1};run(w,8);
 assert.deepEqual(b.buf,{kupfer:1,eisen:1});
 assert.equal(b.out.length,5);assert.equal(b.timer,0);
});
