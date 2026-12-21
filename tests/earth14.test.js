import test from 'node:test';
import assert from 'node:assert/strict';
import {limit,range14,drop,ring} from '../src/horizon14.js';
import {naturalFeature,toGame} from '../src/map14.js';
import {earth,point,relief,level,mercator} from '../src/geo13.js';

test('Fernsicht endet spätestens bei 200 km und sinkt bei Regen',()=>{
 assert.equal(limit(300),200000);
 assert.equal(range14(200,0),200000);
 assert.equal(range14(60,0),60000);
 assert.ok(range14(200,1)<10000);
 assert.ok(Math.abs(drop(200000)-3139)<2);
 for(let i=1;i<=160;i++)assert.ok(ring(i,160)>ring(i-1,160));
 assert.ok(ring(160,160)>200000);
});

test('Die Naturkarte lässt nur passende Objekte durch',()=>{
 for(const name of ['building','transportation','landuse','poi','place','aerodrome_label'])
  assert.equal(naturalFeature(name,{class:'wood'}),false);
 for(const [name,type] of [['waterway','canal'],['water','reservoir'],['landcover','farmland']])
  assert.equal(naturalFeature(name,{class:type}),false);
 assert.equal(naturalFeature('water',{class:'lake',subclass:'reservoir'}),false);
 for(const [name,type] of [['waterway','river'],['landcover','wood'],['mountain_peak','peak']])
  assert.equal(naturalFeature(name,{class:type}),true);
});

test('Kartendetails bleiben am Datumswechsel an der richtigen Stelle',()=>{
 const origin=[42,179.999], xy=toGame(origin,...point(origin,700,-220));
 assert.ok(Math.hypot(xy[0]-701.5,xy[1]+214.5)<.01);
});

test('Ferne Höhenkacheln verändern den Boden unter dem Spieler nicht',()=>{
 const lat=30,lon=7.33,z=level(lat)-7;
 const [x,y]=mercator(lat,lon).map(a=>Math.floor(a*2**z));
 const base=earth.base,key=[z,x,y].join('/');
 try{
  earth.base=new Float32Array(720*360).fill(200);
  earth.farTiles.set(key,new Float32Array(256*256).fill(950));
  assert.ok(relief(lat,lon,true,true)>200);
  assert.equal(relief(lat,lon),200);
 }finally{earth.base=base;earth.farTiles.delete(key)}
});
