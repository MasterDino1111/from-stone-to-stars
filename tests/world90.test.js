import test from 'node:test';
import assert from 'node:assert/strict';
import {machineStep50,geometry50,local50} from '../src/world50.js';
import {draft,inspect} from '../src/invent.js';
import {quote90,wall90,seek90,rehouse90} from '../src/neighborhood90.js';
test('Solar pump stores power, works at night and conserves water',()=>{
 const o={kind:'rig',plan:draft('Solarpumpe'),active:true,phase:0,wear:0,power:0,x:0,z:0,inlet:1,outlet:2};
 const a={id:1,x:2,z:0,y:1,active:true,kind:'well',storage:4},b={...a,id:2,kind:'tank',storage:0};
 const v={items:[o,a,b]},s={inv:{kohle:2}},w={at:()=>null,daylight:1};
 assert(!inspect(o.plan).fault);
 const tick=()=>machineStep50(s,v,o,.25,o,0,w);
 for(let i=0;i<8;i++)tick();
 assert(o.charge>0);assert(b.storage>0);
 const last=o.charge;w.daylight=0;tick();assert(o.charge<last);
 for(let i=0;i<30;i++)tick();
 assert(!o.running);assert.equal(s.inv.kohle,2);
 assert(Math.abs(a.storage+b.storage-4)<1e-6);
});
test('Connected wall endpoints, parcel amenities and affordable re-housing',()=>{
 const o=geometry50(wall90({dx:0,dz:0,high:2400},3000,4000),0,0);
 assert.equal(o.l,5);assert(Math.abs(local50(o,3,4)[1])<.01);
 const d={sites:[]},w={buildings:[]};
 const price=()=>quote90('0,0',d,w);
 const old=price();w.buildings.push({type:'strasse',x:7,z:5});assert(price().value>old.value);
 const c={},f={cash:140,i:4,joy:20},b={ask:150};
 seek90(c,f);assert(!rehouse90(c,b,new Set(),5));
 b.ask=100;assert.equal(rehouse90(c,b,new Set(),6),f);
 assert.equal(b.families[0].cash,140);assert.equal(c.wait90.length,0);
});
