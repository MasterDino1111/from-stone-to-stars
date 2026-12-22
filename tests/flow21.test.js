import {test} from 'node:test';
import assert from 'node:assert/strict';
import {waterStep,velocity,disturb} from '../src/flow21.js';
import {magmaStep} from '../src/magma50.js';
const w=41,at=(x,z)=>z*w+x,no=()=>false;
const sum=m=>[...m.values()].reduce((a,b)=>a+b,0);
const run=(W,F,bed,n,extra={})=>{let c=0;for(let i=0;i<n;i++)c=waterStep({W,F,bed,sea:no,width:w,...extra});return c};
const box=(o,floor=0)=>{const x=o%w,z=Math.floor(o/w);return x<5||x>35||z<5||z>35?60:floor};
test('water: a collapsing column keeps its volume, sloshes and ends as a level lake',()=>{
 const W=new Map(),F=new Map();for(let x=6;x<14;x++)for(let z=6;z<14;z++)W.set(at(x,z),6);
 const v=sum(W);run(W,F,o=>box(o),40);
 let up=0,last=W.get(at(34,34))||0;for(let i=0;i<300;i++){run(W,F,o=>box(o),1);const n=W.get(at(34,34))||0;if(n<last-1e-4)up++;last=n}
 assert.ok(up>5,'waves run back from the far wall');
 const c=run(W,F,o=>box(o),6000);
 assert.ok(Math.abs(sum(W)-v)/v<.002,sum(W)+' / '+v);
 const d=[...W.values()];assert.equal(d.length,31*31);assert.ok(Math.max(...d)-Math.min(...d)<.01);assert.ok(c<.0004);
});
test('water: stable in a very deep shaft',()=>{
 const W=new Map(),F=new Map();for(let x=5;x<36;x++)for(let z=5;z<36;z++)W.set(at(x,z),x<20?40:38);
 run(W,F,o=>box(o),3000);for(const d of W.values())assert.ok(Math.abs(d-39)<.4,''+d);
});
test('water: deep flow is fast, a thin film creeps',()=>{
 const slope=o=>box(o)>1?60:10-(o%w)*.1;
 const front=d=>{const W=new Map(),F=new Map();for(let i=0;i<60;i++){for(let z=5;z<36;z++)W.set(at(5,z),d);run(W,F,slope,1)}return Math.max(...[...W.keys()].map(o=>o%w))};
 assert.ok(front(1)>front(.05)+4,front(1)+' '+front(.05));
});
test('water: falls are reported, velocity points downhill, a swimmer only moves water',()=>{
 const bed=o=>box(o)>1?60:(o%w)<20?6:0,W=new Map(),F=new Map(),falls=[];for(let x=5;x<20;x++)for(let z=5;z<36;z++)W.set(at(x,z),1);
 for(let i=0;i<20;i++){falls.length=0;waterStep({W,F,bed,sea:no,width:w,falls})}
 assert.ok(falls.length&&falls[1]>.7);assert.ok(velocity(at(18,20),W,F,w)[0]>.5);
 const P=new Map(),Q=new Map();for(let x=5;x<36;x++)for(let z=5;z<36;z++)P.set(at(x,z),1);
 const v=sum(P);assert.ok(disturb(at(20,20),P,Q,no,w,.5));run(P,Q,o=>box(o),3);assert.ok(P.get(at(20,20))<1&&P.get(at(22,20))>1);assert.ok(Math.abs(sum(P)-v)<1e-6);
});
test('lava: hot runs far, cool stops as a thick lobe and nothing is lost',()=>{
 const go=(t,n)=>{const L=new Map([[at(8,20),0]]),H=new Map();for(let z=18;z<23;z++)for(let x=6;x<10;x++){L.set(at(x,z),1.2);H.set(at(x,z),t)}
  let rock=0;const v=sum(L);for(let i=0;i<n;i++)rock+=magmaStep(L,H,new Set(),new Map(),w,o=>10-(o%w)*.12,no,0,()=>{});
  assert.ok(Math.abs(sum(L)+rock-v)<1e-6);return Math.max(8,...[...L.keys()].map(o=>o%w))};
 const hot=go(1,250),cool=go(.45,250);assert.ok(hot>=cool+5,hot+' '+cool);
});
