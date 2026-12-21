import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {surfaceKind} from '../src/coast151.js';
import {earth,relief} from '../src/geo13.js';
import {atlasTone} from '../src/climate15.js';
import {channelWidth,channelDepth,naturalFeature} from '../src/map14.js';
import {canoe} from '../src/travel13.js';
import {animal,bird,species} from '../src/life151.js';
import {regionalModels} from '../src/trees151.js';

test('Kreta, Ägäis und der Längengradwechsel haben getrennte Land- und Wasserflächen',()=>{
 for(const p of [[35.047652,24.980166],[36.4,25.45],[35.1,33.2],[-8.41,115.18],[47,7]]){
  assert.equal(surfaceKind(...p),1);
  assert.equal(surfaceKind(p[0],p[1]+360),1);
 }
 assert.equal(surfaceKind(36,25),0);
 assert.equal(surfaceKind(46.5,6.5),2);
 earth.coasts=true;earth.base=new Float32Array(720*360).fill(-50);
 assert.ok(relief(35.047652,24.980166)>0);
 assert.ok(relief(36,25)<0);
});
test('Wüste, Savanne und feuchter Regenwald haben unterschiedliche Farben',()=>{
 assert.deepEqual(atlasTone(29.529285,12.806938,560),[237,186,109]);
 assert.deepEqual(atlasTone(-24,132,560),[237,186,109]);
 assert.deepEqual(atlasTone(-2.33,34.83,1330),[197,174,88]);
 assert.deepEqual(atlasTone(-2,22,220),[54,127,67]);
});
test('Gewässermaske, Breiten und natürliche Ufer',()=>{
 assert.equal(channelWidth({class:'river',width:'63 m'}),63);
 assert.equal(naturalFeature('water',{class:'lagoon'}),true);
 assert.equal(naturalFeature('waterway',{class:'stream',brunnel:'tunnel'}),false);
 const mask=new Uint8Array(2048*2048).fill(1);
 earth.detail={mask,x:0,z:0};
 assert.equal(channelDepth(0,0),4);
 assert.equal(channelDepth(799.8,0),.24);
 assert.equal(channelDepth(850,0),0);
});
test('Rumpf, Akazie und Tierglieder verwenden gültige Koordinaten',()=>{
 const boat=canoe();
 boat.geometry.computeBoundingBox();assert.ok(boat.geometry.boundingBox.max.x>1.4);
 earth.origin=[-2.33,34.83];
 const n={type:'baum',obj:new T.Group(),x:1.5,z:5.5};
 regionalModels([n]);assert.equal(n.model,'akazie');assert.ok(n.obj.children[0].geometry.attributes.position.count>300);
 const part=(color,...vals)=>assert.ok(vals.every(Number.isFinite));
 for(const k of ['Löwe','Bison','Känguru','Wildschwein','Elefant','Puma','Dickhornschaf','Giraffe','Zebra','Rothirsch','Fennek','Jaguar','Tiger'])assert.ok(animal(k,1.23,part));
 for(const k of ['Ara','Stockente','Adler','Möwe'])bird(k,3,part);
 assert.equal(species(-2.33,34.83,4,1230,.3,'Bär'),'Giraffe');
});
