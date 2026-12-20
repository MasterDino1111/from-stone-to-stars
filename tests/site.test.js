import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {World} from '../src/sim.js';
import {survey,alternative,layRow,digRoute} from '../src/projects.js';
import {history,report,sourceFor,bearing,recordOutput} from '../src/monitor.js';
const create=()=>new World(new T.Scene(),{clone:()=>new T.Group()});
const s=()=>({inv:{holz:18,stein:30,erde:24,balken:10},journey:{}});
const p={x:22,z:15},row={op:'row',type:'wand',dir:0,n:4};
test('Survey neither spends nor generates stock. Terrain is charged exactly once',()=>{
 const state=s(),w=create(),before=JSON.stringify(state);
 for(const op of ['kanal','damm','stollen']){
   const result=survey(state,w,p,{op,dir:0,n:4});
   assert.equal(result.error,undefined);
   assert.equal(result.pts.length,12);
 }
 assert.equal(JSON.stringify(state),before);
 assert.equal(digRoute(state,w,p,'damm',0,4).pts.length,12);
 assert.equal(state.inv.erde,16);assert.equal(state.inv.stein,26);
});
test('Plans reject a new obstacle before payment and offer a genuinely free direction',()=>{
 const state=s(),w=create(),known=['wand'];
 const before=survey(state,w,p,row,known);assert.equal(before.bill.holz,12);
 w.place('kiste',25,15);
 const blocked=survey(state,w,p,row,known);
 assert.equal(blocked.blocked.length,1);
 const other=alternative(state,w,p,row,known);
 assert.notEqual(other,null);assert.equal(survey(state,w,p,{...row,dir:other},known).error,undefined);
 layRow(state,w,p,'wand',0,4,known,()=>assert.fail());
 assert.equal(state.inv.holz,18);assert.equal(w.buildings.length,1);
});
test('Terrain planning protects separate roof layers and the gallery',()=>{
 const w=create(),state=s();w.place('dach',24,15);
 assert.ok(digRoute(state,w,p,'kanal',0,5).error);
 state.journey.tunnels=[{x:22,z:15,dir:0,n:6,floor:1}];
 assert.ok(survey(state,w,p,row,['wand']).error);
});
test('Meter handles time boundaries, changing recipes and long gaps',()=>{
 const b={};recordOutput(b,0,'holz');recordOutput(b,3,'holz');recordOutput(b,4,'balken');
 recordOutput(b,5,'holz');
 assert.deepEqual(history(b,5,'holz').slice(-2),[2,1]);
 assert.equal(history(b,60,'holz').reduce((x,y)=>x+y),1);
 assert.equal(history(b,601).reduce((x,y)=>x+y),0);
});
test('Saw output is counted even after withdrawal and sources are ranked by available stock',()=>{
 const w=create(),state=s(),mill=w.place('saegewerk',22,15);
 mill.buf.holz=2;for(let i=0;i<70;i++)w.step(.05,i*.05);
 mill.out.length=0;
 const r=report(w,state,p).find(t=>t.b===mill);
 assert.equal(r.qty,1);assert.deepEqual(r.shortage,[['holz',2]]);
 w.place('kiste',30,15).store.holz=12;w.place('kiste',25,15).store.holz=6;
 assert.equal(sourceFor(w,'holz',p,mill).amount,6);
 assert.equal(sourceFor(w,'holz',p,w.at(25,15)).amount,12);
});
test('Waypoint arrow follows camera direction and distance',()=>{
 assert.equal(bearing(p,{x:22,z:9},0).distance,6);
 assert.equal(bearing(p,{x:22,z:9},0).angle,0);
 assert.equal(bearing(p,{x:28,z:15},-Math.PI/2).angle,0);
});
