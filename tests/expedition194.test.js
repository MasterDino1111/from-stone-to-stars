import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {tide194,pinAction,journal194,pressure194,near194} from '../src/expedition194.js';
import {catalogue,drawAlps,obstacle15,covered15} from '../src/alpine15.js';
import {ITEMS} from '../src/data.js';
import {vents,crater15} from '../src/storm15.js';
test('Shared route has bounded entries, stable IDs and owner-only removals',()=>{
 const j={},a={x:1,z:2,symbol:'★',name:'Pass'};
 assert.equal(pinAction(j,{...a,x:NaN},false),false);
 assert.equal(pinAction(j,a,false),true);
 assert.equal(pinAction(j,{remove:1},false),false);
 assert.equal(pinAction(j,{remove:1},true),true);
 for(let i=0;i<24;i++)assert.equal(pinAction(j,a,true),true);
 assert.equal(j.route194[0].id,2);assert.equal(pinAction(j,a,true),false);
});
test('Field journal records each sector once. Tide reverses after half a cycle',()=>{
 const j={};for(const x of [0,20,499,500])journal194(j,{x,z:1},1);
 assert.equal(j.log194.length,2);assert.ok(tide194(75)>.12&&tide194(225)<-.12);
});
test('All five vents are reachable and build pressure only with hazards on',()=>{
 assert.equal(vents.length,5);
 for(const [name,x,z] of vents)assert.equal(crater15([x,z]).name,name);
 const c={hazards:false},v={name:'Fuji'};let n=0;
 pressure194(c,v);assert.equal(c.pressure194,undefined);
 c.hazards=true;for(let i=0;i<501;i++)pressure194(c,v,()=>n++);
 assert.equal(n,1);assert.equal(c.event,'Ausbruch');assert.equal(c.left,18);
});
test('Six expedition models have finite dimensions, valid costs and open entrances',()=>{
 const w={root:new T.Group()},j={alps:[]};
 for(const [k,[,bill]] of Object.entries(catalogue))if(k.endsWith('194')){
  for(const item in bill)assert.ok(ITEMS[item]);
  const p={x:j.alps.length*12,y:0,z:0,angle:0,k};j.alps.push(p);
  assert.ok(near194({journey:j},p,k));
  if(k==='tent194'||k==='lab194'){
   assert.equal(obstacle15(j,p.x,1.55),false);assert.ok(covered15(j,p));
   assert.equal(obstacle15(j,p.x+1.49,0),true);
  }
 }
 drawAlps(w,j,0);assert.equal(w.alpine.children.length,6);
 for(const obj of w.alpine.children){
  const box=new T.Box3().setFromObject(obj);
  assert.ok(Number.isFinite(box.max.y)&&box.max.y>0);
 }
});
