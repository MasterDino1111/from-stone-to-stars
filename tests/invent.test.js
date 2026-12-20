import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {World} from '../src/sim.js';
import {workshop} from '../src/workshop.js';
import {part,draft,cleanPlan,fabricate,operate,compile,run,inspect,handleStudio,heating} from '../src/invent.js';
import {rig,drawRigs} from '../src/rig.js';
import {region,updateRegions} from '../src/regions.js';
import {initialPlan,inspectPlan} from '../src/garage.js';
const models={};workshop(models);
const make=()=>new World(new T.Scene(),{clone:k=>models[k]?.clone()||new T.Group()});
test('A live batch pauses without electricity and resumes after JSON save, retaining both machines',()=>{
 let w=make(),s={journey:{},creative:true};
 const b=w.place('montage33',9,11);
 w.place('kiste',8,11).store.holz=9;w.place('kiste',10,11);
 assert.equal(fabricate(s,b,draft(),2),'');
 const advance=n=>{for(let j=0;j<n;j++){w.step(.25,j/4);operate(w,s,.25,{rain:0});drawRigs(w,s,.25);}};
 advance(36);
 const unit=()=>s.journey.inventions.units[b.id];
 assert.equal(unit().done,0);
 w.place('wasserrad',9,14);advance(30);
 assert.equal(unit().done,1);
 const data=JSON.parse(JSON.stringify(w.serialize()));s=JSON.parse(JSON.stringify(s));w=make();w.load(data);
 advance(40);assert.equal(unit().done,2);
 assert.equal(w.at(10,11).store.holz,1);assert.equal(w.at(8,11).store.holz,8);
 assert.equal(s.journey.inventions.stock.length,1);
 handleStudio(s,b,{cmd:'swap',index:-1});advance(1);
 assert.equal(s.journey.inventions.stock.length,2);assert.equal(w.byId(b.id).rig,null);
});
test('Batch billing is atomic and validates limits',()=>{
 const b={type:'montage33',id:1},s={inv:{stahl:1},journey:{}},p=draft();
 assert.ok(fabricate(s,b,p,2));assert.deepEqual(s.inv,{stahl:1});
 s.inv=Object.fromEntries(Object.entries(inspect(p).bill).map(([k,v])=>[k,v*2]));
 assert.ok(fabricate(s,b,p,11));assert.equal(fabricate(s,b,p,2),'');
 assert.ok(Object.values(s.inv).every(v=>v===0));
});
test('Free contour changes volume, survives export, rejects invalid coordinates and cycles',()=>{
 const p=draft('Leer');p.parts=[part('profil')];
 const m=inspect(p).kg;p.parts[0].outline[0]=12;
 assert.ok(inspect(p).kg<m);
 const r=rig(cleanPlan(JSON.parse(JSON.stringify(p))));r.animate(1);r.dispose();
 p.parts[0].outline[0]=-1;assert.throws(()=>cleanPlan(p));
 p.parts[0]=part('motor',0);assert.throws(()=>cleanPlan(p));
});
test('Programmable controller, signal and display are bounded',()=>{
 const vm=run(compile('IN A FUNK\nGT B A 1\nPIX 2 3 B\nSEND A\nOUT B'),{},{FUNK:3});
 assert.equal(vm.send,3);assert.equal(vm.pixels[26],1);assert.equal(vm.on,true);
 assert.throws(()=>compile('CLR\n'.repeat(65)));assert.throws(()=>compile('CALL 0'));
 assert.ok(heating(110,15,true,.25,0)<110);
});
test('Dry fields recover with irrigation. Remote cells stay clean',()=>{
 const s={journey:{}},field={x:1,z:1,type:'feld',def:{}},w={buildings:[field,{...field,type:'lehmofen',def:{input:{kohle:1}},working:true}]};
 for(let i=0;i<120;i++)updateRegions(w,s,3,0,0);
 const dry=field.soil;assert.ok(dry<.8);assert.equal(region(s,36,1).smog,0);
 w.buildings[1].type='kanal';w.buildings[1].working=false;
 for(let i=0;i<120;i++)updateRegions(w,s,3,1,0);
 assert.ok(field.soil>dry);
});
test('An elevated off-centre plate lowers stability',()=>{
 const a=initialPlan().split(''),base=inspectPlan(a.join(''));
 a[63+27+5]='6';const top=inspectPlan(a.join(''));
 assert.ok(top.balance<base.balance);assert.ok(top.center[1]>0);
});
test('Remote walls no longer support a whole row of roof panels',()=>{
 const w=make();w.place('wand',4,5);
 const panels=Array.from({length:5},(_,i)=>w.place('dach',4+i,5));
 assert.equal(panels[1].obj.getObjectByName('supports').visible,false);
 assert.equal(panels[4].obj.getObjectByName('supports').visible,true);
 w.place('steinwand',8,5);
 assert.equal(panels[4].obj.getObjectByName('supports').visible,false);
});
