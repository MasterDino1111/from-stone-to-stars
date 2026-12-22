import {spring194} from './expedition194.js';
import {summit,hot193,feed193,chamber193} from './caldera193.js';
import {crater15} from './storm15.js';
import {earth} from './geo13.js';
import {magmaStep,magmaMaterial,crater,seedBasin,hotBasin} from './magma50.js';
import {surfacePatch,samplePatch,validEdge} from './hydro42.js';
import {waterStep,velocity,disturb} from './flow21.js';
import * as THREE from 'three';
import { ITEMS } from './data.js';
import { basalt50,digState, DIG, DIGW, HALF_N, N as TN, height, height0, isWater, inIsland, R } from './terrain.js';
import { supabase } from './save.js';
// v2.4: water and lava physics in dug pits, deep drill, pit lift, water pump, geothermal power, fossils and museum,
// depth record with friends, new year fireworks, earthquakes, trade with neighbour islands, archaeology expedition.

const FOSSILS = ['Ammonit', 'Trilobit', 'Haizahn', 'Dino-Schädel', 'Dino-Rippen', 'Dino-Beine', 'Dino-Schwanz', 'Urzeit-Ei'];
const RELICS = [
  ['Goldene Maske', 'Die ersten Siedler kamen über das Meer. Ihr Anführer trug eine goldene Maske, die im Sonnenlicht leuchtete.'],
  ['Bronzeschwert', 'Sie lernten, Kupfer und Zinn zu Bronze zu schmelzen – genau wie du. Dieses Schwert wurde nie benutzt.'],
  ['Sternenkarte', 'Auf Tontafeln zeichneten sie die Sterne. Sie wussten, dass die Sonne alle paar hundert Jahre zornig wird.'],
  ['Zahnrad aus Kupfer', 'Kurz vor dem grossen Sonnensturm bauten sie Maschinen. Ein Zahnrad wie dieses steckt vielleicht in deinem Wasserrad.'],
  ['Kristallkugel', 'Die letzte Tafel: „Wer diese Kugel findet, soll die Sterne wieder erreichen.“ Jetzt bist du dran.'],
];
const ISLES = [['Nordinsel', '🌲'], ['Sonneninsel', '☀️'], ['Felseninsel', '🪨'], ['Fischerinsel', '🐟']];
const GOODS = ['holz', 'stein', 'kohle', 'kupfer', 'glas', 'nahrung', 'eisen', 'bronze', 'zinn', 'fell'];

export function createV24(ctx) {
  const { scene, player, state: S, toast, give, sound, particles } = ctx;
  const world = () => ctx.world;
  S.fossils ||= {}; S.museum ||= []; S.deepest ||= 0; S.trade ||= {}; S.arch ||= []; S.fluid ||= null;
  const css = document.createElement('style');
  css.textContent = `#v24hint{position:fixed;left:50%;bottom:216px;transform:translateX(-50%);padding:7px 13px;font-weight:700;font-size:13.5px;z-index:4}`;
  document.head.appendChild(css);
  const el = (id, cls, html = '') => { const d = document.createElement('div'); d.id = id; d.className = cls; d.innerHTML = html; document.body.appendChild(d); return d; };
  const hint = el('v24hint', 'panel hidden');
  const modal = html => { document.querySelectorAll('.v10m').forEach(e => e.remove()); const m = el('v24m', 'v10m', `<div class="panel" style="max-width:760px;width:min(760px,95vw);max-height:90vh;overflow:auto"><button class="x">×</button>${html}</div>`); m.querySelector('.x').onclick = () => m.remove(); return m; };
  const nm = k => ITEMS[k]?.name || k;
  const day = () => Math.floor(ctx.sky.time / 600);
  const near = (b, r) => Math.hypot(b.x + b.def.size / 2 - player.pos.x, b.z + b.def.size / 2 - player.pos.z) < r;

  // ==================================================================== fluids
  // One value per terrain grid point: water depth W and lava depth L. Sea cells (water from the start) are a fixed level 0.
  const H=new Map(),sealed=new Set();
  const W = new Map(), F = new Map(), L = new Map(), wake = new Set(), lavaSrc = new Set();
  const idx = (ix, iz) => (iz + HALF_N) * DIGW + ix + HALF_N, gx = o => o % DIGW - HALF_N, gz = o => Math.floor(o / DIGW) - HALF_N;
  // natural height per grid point, remembered: the solver asks for it many times per step
  let natural=new Map(),rev=earth.revision;
  const h0=o=>{let v=natural.get(o);if(v===undefined){if(natural.size>60000)natural.clear();natural.set(o,v=height0(gx(o),gz(o)))}return v};
  const ground = o => h0(o) + DIG[o], sea = o => h0(o) < 0.05 && ground(o) < 0.05;
  const V=new Map();              // how fast each lava cell moves (for the shader)
  let calm=0,recheck=0;           // resting water sleeps and is only checked once a second
  const peak=summit(),chamber=chamber193(scene,peak);
  const heated=(x,z)=>earth.origin?hot193(peak,x,z):hotBasin(x,z);
  const NB = [1, -1, DIGW, -DIGW];
  const valid=(o,n)=>validEdge(o,n,DIGW);
  const tide=()=>world()?.floodLevel||0;
  const edits=new Set();
  function wakeArea(x, z, r) {waterDirty=true;calm=0; for (let iz = Math.floor(z - r - 2); iz <= Math.ceil(z + r + 2); iz++) for (let ix = Math.floor(x - r - 2); ix <= Math.ceil(x + r + 2); ix++) { const o = idx(ix, iz); if (Math.abs(ix)<=HALF_N&&Math.abs(iz)<=HALF_N){wake.add(o);edits.add(o);dirty=true;} } }
  let erosionClock=0;
  let stepT = 0, dirty = true,waterDirty=true;
  const falls=[];
  // rain collects in dug hollows near the player, thin puddles soak away again
  function weather(){
    const rain=ctx.sky.wx?.snow?0:ctx.sky.rain||0;
    if(rain>.25)for(let i=0;i<14;i++){
      const o=at(player.pos.x+(Math.random()-.5)*50,player.pos.z+(Math.random()-.5)*50);
      if(o<0||DIG[o]>-.35||DIG[o]<-8||L.has(o)||sea(o)||(W.get(o)||0)>.12||world().at(gx(o),gz(o)))continue;
      W.set(o,(W.get(o)||0)+.012*rain);edits.add(o);calm=0;
    }
    else for(const [o,d] of W)if(d<.05){const v=d-.0012;if(v>.0015)W.set(o,v);else{W.delete(o);F.delete(o)}waterDirty=dirty=true;}
  }
  let weatherT=0;
  function step() {
    if(rev!==earth.revision){rev=earth.revision;natural.clear();calm=0;}
    if(++weatherT>=6){weatherT=0;weather();}
    // newly dug cells: fill from the sea if lower than sea level and touching it; deep cells start a lava spring
    for (const o of wake) { const g = ground(o), b0 = height0(gx(o), gz(o));
      if (!sea(o) && g < tide() && NB.some(d => valid(o,o+d)&&sea(o+d))) W.set(o, Math.max(W.get(o) || 0, .02));
      if(b0-g<55){if(!heated(gx(o),gz(o)))sealed.delete(o);lavaSrc.delete(o);}
      if (b0 - g >= 55&&!sealed.has(o)) { if(!lavaSrc.has(o))H.set(o,1);lavaSrc.add(o); L.set(o, Math.max(L.get(o) || 0, .3)); }
      if (NB.some(d => (L.get(o + d) || 0) > .05)) L.set(o, L.get(o) || 0); }
    wake.clear();
    if(W.size&&(calm<30||++recheck>=12)){
      recheck=0;falls.length=0;
      // lava is part of the bed for water: water runs over it and meets it at its surface
      const change=waterStep({W,F,bed:o=>ground(o)+(L.get(o)||0),sea,tide:tide(),width:DIGW,falls});
      if(change>.0004){calm=0;waterDirty=dirty=true;}else calm++;
    }
    // Move a small amount of sediment from a fast stream to the next bed cell.
    if(++erosionClock>=32&&S.journey?.world50?.six?.hazards&&!ctx.coop.isGuest){
      erosionClock=0;
      const w=world();
      const safe=o=>{
        const x=gx(o),z=gz(o);
        if(L.has(o)||basalt50.has(o)||sea(o)||Math.abs(DIG[o])>2||Math.hypot(x,z)<6)return false;
        for(const i of [x-1,x])for(const j of [z-1,z]){
          if(w.at(i,j)||w.cityTiles?.has(i+','+j)||w.street60?.cells.has(i+','+j))return false;
        }
        return !S.journey.world50.items.some(a=>Math.hypot(x-a.x,z-a.z)<3);
      };
      for(const [o,f] of F){
        if((W.get(o)||0)<.12)continue;
        const rate=Math.max(...f),n=o+NB[f.indexOf(rate)];
        if(rate<.45||!valid(o,n)||ground(o)-ground(n)<.15||!safe(o)||!safe(n))continue;
        DIG[o]-=.012;DIG[n]+=.012;edits.add(o);edits.add(n);
        digState.on=true;S.digDirty=dirty=waterDirty=true;
        ctx.refreshMesh(gx(o)-2,gz(o)-2,gx(o)+2,gz(o)+2);ctx.markDirty();break;
      }
    }
    for(const o of lavaSrc)if(-DIG[o]<55)lavaSrc.delete(o);
    if(L.size||lavaSrc.size){
      let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity,steam=0;
      magmaStep(L,H,lavaSrc,W,DIGW,ground,o=>sea(o)&&ground(o)<tide(),ctx.sky.rain||0,(o,depth,wet)=>{
        const x=gx(o),z=gz(o);
        if(wet){if(-DIG[o]>=55||heated(x,z))sealed.add(o);F.delete(o);}
        if(depth>.008){
          if(!basalt50.has(o)&&o%11===0&&S.journey){
            const sites=S.journey.lava194??=[];
            sites.push({x,z,t:ctx.sky.time});if(sites.length>48)sites.shift();
          }
          basalt50.add(o);
        }
        digState.on=true;S.digDirty=true;DIG[o]+=depth;edits.add(o);
        x0=Math.min(x,x0);x1=Math.max(x,x1);z0=Math.min(z,z0);z1=Math.max(z,z1);
        if(wet)calm=0;
        if(wet&&Math.hypot(x-player.pos.x,z-player.pos.z)<45&&steam++<4){
          hiss(x,ground(o)+.2,z,1);
          // a lot of water on thick lava: steam blast throws glowing chunks
          if(depth>.35){particles.chips?.(x,ground(o)+.4,z,'#5a3a30',10);particles.sparks?.(x,ground(o)+.5,z,12);}
          if(!ctx.coop.isGuest&&depth>=.15&&Math.hypot(x-player.pos.x,z-player.pos.z)<10){
            give('obsidian',1);toast('Wasser kühlt Lava ab · Obsidian +1');
          }
        }
      },o=>heated(gx(o),gz(o))&&!sealed.has(o),V);
      dirty=true;
      // hot rock beside water: it chills from the side and the water boils off as steam
      if(W.size)for(const [o,d] of L){
        const hot=H.get(o)??.86;if(hot<.25)continue;
        const top=ground(o)+d;
        for(const k of NB){
          const n=o+k,w=W.get(n)||0;
          if(!valid(o,n)||w<.02||L.has(n)||ground(n)+w<ground(o)||ground(n)>top)continue;
          H.set(o,Math.max(.19,(H.get(o)??.86)-.012/(.2+d)));
          if(w>.0055)W.set(n,w-.004*hot);else W.delete(n);
          calm=0;waterDirty=true;
          if(steam<4&&Math.random()<.12&&Math.hypot(gx(n)-player.pos.x,gz(n)-player.pos.z)<45){steam++;hiss(gx(n),ground(n)+w,gz(n),hot);}
        }
      }
      if(Number.isFinite(x0)){waterDirty=true;ctx.refreshMesh(x0-1,z0-1,x1+1,z1+1);ctx.markDirty();}
    }
  }
  let hissT=0;
  function hiss(x,y,z,k){
    particles.emit?.('soft',4,{},()=>({x:x+Math.random()*.8-.4,y:y+.1,z:z+Math.random()*.8-.4,vx:.2+Math.random()*.3,vy:1.3+Math.random()*1.4*k,vz:Math.random()*.4-.2,life:2+Math.random()*2.5,size:.35,grow:.9,drag:.45,r:.93,gg:.95,b:.97,a:.5}));
    const now=performance.now();if(now-hissT>260){hissT=now;sound.at?.(x,y,z,.5+.5*k,30,(g,p)=>sound.burst({dur:.7,gain:g*.28,pan:p,filt:'highpass',freq:2600,f1:1200,q:.4}));}
  }
  // spray and roar where water drops over an edge, waves around the swimmer
  let sprayT=0,wetWas=false,wakeT=0;
  function lively(dt){
    sprayT-=dt;
    if(sprayT<=0&&falls.length&&calm<30){
      sprayT=.12;let n=0,near=99,best=null;
      for(let k=0;k<12;k++){
        const i=Math.floor(Math.random()*falls.length/3)*3,o=falls[i],x=gx(o),z=gz(o),d=Math.hypot(x-player.pos.x,z-player.pos.z);
        if(d>40)continue;if(d<near){near=d;best=[x,z,falls[i+1],falls[i+2]];}
        if(n++<4)particles.emit?.('soft',2,{},()=>({x:x+Math.random()-.5,y:ground(o)+(W.get(o)||0)+.05,z:z+Math.random()-.5,vx:Math.random()*1.6-.8,vy:.8+Math.random()*Math.min(2.6,falls[i+1]*.7),vz:Math.random()*1.6-.8,g:6,life:.6,size:.2,r:.9,gg:.96,b:1}));
      }
      if(best&&Math.random()<.35)sound.splash?.(best[0],player.pos.y,best[1],Math.min(1,.15+best[3]*.25));
    }
    const o=at(player.pos.x,player.pos.z),d=o<0||sea(o)?0:W.get(o)||0,wet=d>.12&&player.pos.y<ground(o)+d+.1&&!player.vehicle;
    if(wet&&!wetWas){
      const hit=Math.min(1.6,Math.abs(Math.min(0,player.vy||0))*.14+.12);
      if(disturb(o,W,F,sea,DIGW,hit*d))calm=0;
      if(hit>.4){{const y=ground(o)+d;particles.emit?.('soft',Math.round(10+hit*16),{},()=>{const a=Math.random()*6.28,q=Math.random()*1.6*hit;return {x:player.pos.x,y,z:player.pos.z,vx:Math.cos(a)*q,vy:(1.6+Math.random()*2.4)*hit,vz:Math.sin(a)*q,life:.9,size:.09,g:9.8,drag:.3,r:.85,gg:.95,b:1,a:.8}})}sound.splash?.(player.pos.x,player.pos.y,player.pos.z,hit);}
    }
    wetWas=wet;wakeT-=dt;
    if(wet&&wakeT<=0&&player.speed>.5){wakeT=.16;const v=Math.min(6,player.speed)*.05*Math.min(1,d);if(disturb(o,W,F,sea,DIGW,v*.4,Math.cos(player.face)*v,-Math.sin(player.face)*v))calm=0;}
  }
  // rendering: one smooth surface. Corner heights are averaged from the wet cells around them, the colour shows depth (shallow = light, deep = dark)
  // and white foam appears where water flows fast. Small waves run over it in the shader.
  const MAXI = 15000;
  function surfMesh(mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXI * 12), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAXI * 12), 3).setUsage(THREE.DynamicDrawUsage)); const ix = new Uint32Array(MAXI * 6); for (let i = 0; i < MAXI; i++) ix.set([i * 4, i * 4 + 2, i * 4 + 1, i * 4 + 1, i * 4 + 2, i * 4 + 3], i * 6);
    g.setIndex(new THREE.BufferAttribute(ix, 1)); g.setDrawRange(0, 0); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m; }
  const base=ctx.water.material;
  const wMat=new THREE.ShaderMaterial({uniforms:{...base.uniforms,uTile:{value:1}},
    vertexShader:base.vertexShader,fragmentShader:base.fragmentShader,side:THREE.DoubleSide,transparent:true,depthWrite:false});
  wMat.forceSinglePass=true;
  const lMat=magmaMaterial(),volcano=earth.origin?()=>false:crater(scene,lMat);
  const wMesh = surfMesh(wMat), lMesh = surfMesh(lMat); wMesh.renderOrder = 3; scene.add(wMesh, lMesh);
  let nearPool=null;
  let drawT=0,lastFlood=-1;
  const patches=new Map(),mask=base.uniforms.uPatch.value;
  const width=DIGW-1;
  wMesh.geometry.setAttribute('hydro',wMesh.geometry.attributes.color);
  function rebuild(){
    const squares=new Set();
    for(const list of [W.keys(),edits])for(const o of list){
      if(!W.has(o)&&ground(o)>.45+tide()&&height0(gx(o),gz(o))>.45+tide())continue;
      for(const dx of [0,-1])for(const dz of [0,-1]){
        const x=gx(o)+dx+HALF_N,z=gz(o)+dz+HALF_N;
        if(x>=0&&z>=0&&x<width&&z<width)squares.add(z*width+x);
      }
    }
    let changed=false;
    for(const k of patches.keys())if(!squares.has(k)){mask.image.data[k]=0;changed=true;}
    patches.clear();
    const geo=wMesh.geometry,P=geo.attributes.position,C=geo.attributes.hydro;
    let count=0;
    const levels=new Map(),bank=new Map();
    const value=n=>{
      if(!levels.has(n))levels.set(n,sea(n)?tide():W.get(n)>.008?ground(n)+W.get(n):null);
      return levels.get(n);
    };
    function edge(n){
      if(!bank.has(n)){
        let sum=0,count=0;
        for(const dx of [-1,0,1])for(const dz of [-1,0,1]){
          const j=n+dx+dz*DIGW;
          if(j<0||j>=DIG.length||Math.abs(gx(n)-gx(j))>1)continue;
          const level=value(j);if(level!=null){sum+=level;count++;}
        }
        bank.set(n,count?sum/count:null);
      }
      return bank.get(n);
    }
    for(const k of squares){
      const x=k%width,z=Math.floor(k/width),o=z*DIGW+x;
      const nodes=[o,o+1,o+DIGW,o+DIGW+1];
      const patch=nodes.some(n=>value(n)!=null)&&surfacePatch(nodes,n=>value(n)??edge(n),
         ground,n=>velocity(n,W,F,DIGW));
      if(patch&&count>=MAXI){if(mask.image.data[k]){mask.image.data[k]=0;changed=true;}continue;}
      if(!mask.image.data[k]){mask.image.data[k]=255;changed=true;}
      patches.set(k,patch||null);
      if(!patch)continue;
      for(let j=0;j<4;j++){
        const [y,d,speed]=patch[j],i=count*4+j;
        P.setXYZ(i,x-HALF_N+j%2,y,z-HALF_N+(j>>1));C.setXYZ(i,d,speed[0],speed[1]);
      }
      count++;
    }
    if(changed)mask.needsUpdate=true;
    geo.setDrawRange(0,count*6);
    for(const attr of [P,C]){attr.clearUpdateRanges();if(count)attr.addUpdateRange(0,count*12);attr.needsUpdate=true;}
  }
  function surface(x,z){
    if(x< -HALF_N||z< -HALF_N||x>=HALF_N||z>=HALF_N)return undefined;
    const k=(Math.floor(z)+HALF_N)*width+Math.floor(x)+HALF_N;
    if(!patches.has(k))return undefined;
    return samplePatch(patches.get(k),x-Math.floor(x),z-Math.floor(z));
  }
  // Reuse terrain vertices. Dry neighbours meet the bed below its surface.
  function draw(t) {
    if(waterDirty)rebuild();waterDirty=false;
    nearPool=null;let radius=9;
    const squares=new Set(),g=lMesh.geometry,P=g.attributes.position,C=g.attributes.color;
    for(const [o,d] of L){
      if(d<.006)continue;
      const x=gx(o),z=gz(o),hot=H.get(o)??.86;
      const dist=Math.hypot(player.pos.x-x,player.pos.z-z,player.pos.y-ground(o)-d);
      if(dist<radius){radius=dist;nearPool={x,y:ground(o)+d,z,hot};}
      for(const dx of [-1,0])for(const dz of [-1,0]){
        if(x+dx>=-HALF_N&&z+dz>=-HALF_N&&x+dx<HALF_N&&z+dz<HALF_N)squares.add(o+dx+dz*DIGW);
      }
    }
    let i=0;
    for(const o of squares){
      if(i>=MAXI*4)break;
      for(const n of [o,o+1,o+DIGW,o+DIGW+1]){
        const d=L.get(n)||0;
        let y=ground(n)+(d>.005?d+.012:-.055);
        if(d<=.005){
          let low=Infinity;
          for(const delta of NB)if(valid(n,n+delta)&&L.get(n+delta)>.005)low=Math.min(low,ground(n+delta)+L.get(n+delta));
          y=Math.min(y,low);
        }
        P.setXYZ(i,gx(n),y,gz(n));
        C.setXYZ(i++,H.get(n)??.12,Math.min(1,d),V.get(n)||0);
      }
    }
    g.setDrawRange(0,i*1.5);
    for(const a of [P,C]){a.clearUpdateRanges();if(i){a.addUpdateRange(0,i*3);a.needsUpdate=true;}}
    dirty=false;
  }
  // current: flowing water carries you along, the deeper you stand in it the stronger
  function current(x, z) { const o=at(x,z);if(o<0||sea(o))return null;const v=velocity(o,W,F,DIGW),k=Math.min(1,(W.get(o)||0)/.9);return { x: v[0] * k, z: v[1] * k }; }
  const at=(x,z)=>Math.max(Math.abs(x),Math.abs(z))>HALF_N?-1:idx(Math.round(x),Math.round(z));

  let safe = null, burnT = 0;
  function lavaCheck(dt,t) {
    const contact=volcano(player.pos,ctx.sky,t,nearPool,dt);
    if(Math.hypot(player.pos.x-37,player.pos.z-84)<30&&Math.random()<dt*3){
      const o=idx(36+Math.floor(Math.random()*3),83+Math.floor(Math.random()*3));
      if(L.get(o)>.05)particles.smoke?.(gx(o),ground(o)+L.get(o)+.1,gz(o),.38);
    }
    const o = at(player.pos.x, player.pos.z), d = L.get(o) || 0; burnT -= dt;
    if (contact||d > .025 && player.pos.y < ground(o) + d + .22) { if (burnT <= 0) { burnT = 1.5; toast('🔥 Aua, Lava! Zurück an den Rand.', true); particles.sparks?.(player.pos.x, player.pos.y + .5, player.pos.z, 20); }
      if(!safe||L.has(at(safe.x,safe.z))||Math.hypot(safe.x-player.pos.x,safe.z-player.pos.z)>38){
        for(let r=2;r<=20;r+=2){
          const x=player.pos.x+(player.pos.x<37?-r:r),z=player.pos.z;
          if(!L.has(at(x,z))&&!ctx.blocked(x,z)&&!isWater(x,z)&&(!contact||r>=16)){safe=new THREE.Vector3(x,height(x,z),z);break;}
        }
      }
      if (safe) { player.pos.x = safe.x; player.pos.z = safe.z; player.pos.y = safe.y + .5; player.vy = 3; } }
    else if (!d && player.onGround&&!player.vehicle&&!player.swimming&&!(W.get(o) > .6) && Math.random() < .1) safe = player.pos.clone();
  }
  function saveFluids() { const w = [], l = []; for (const [o, d] of W) if (d >= .005 && w.length < 30000) w.push(o, Math.round(d * 100)); for (const [o, d] of L) if (d >= .005 && l.length < 20000) l.push(o, Math.round(d * 100)); return {basin:1,caldera193:!!peak,w,l,heat:l.filter((_,i)=>i%2===0).map(o=>Math.round(1000*(H.get(o)??.86))),basalt:[...basalt50].slice(-12000),sealed:[...sealed].slice(-10000)}; }
  function loadFluids(f) {
    basalt50.clear();for(const o of f?.basalt||[])basalt50.add(o);
    if(basalt50.size){
      const x=[...basalt50].map(gx),z=[...basalt50].map(gz);
      ctx.refreshMesh(Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z));
    }
    H.clear();sealed.clear();safe=null;for(const o of f?.sealed||[])sealed.add(o);W.clear(); F.clear(); L.clear();V.clear();natural.clear();calm=0; lavaSrc.clear();wake.clear();edits.clear();dirty=waterDirty=true;
    for(let i=0;i<DIG.length;i++)if(DIG[i]){edits.add(i);wake.add(i);}
    if(!earth.origin&&!f?.basin)seedBasin(L,H,idx,basalt50);
    if(peak&&!f?.caldera193)feed193(peak,L,H,idx,ground,basalt50);
    if (!f)return; for (let i = 0; i < (f.w || []).length; i += 2) W.set(f.w[i], f.w[i + 1] / 100); for (let i = 0; i < (f.l || []).length; i += 2) { if(earth.origin&&!f.caldera193&&hotBasin(gx(f.l[i]),gz(f.l[i]))&&-DIG[f.l[i]]<55)continue; L.set(f.l[i], f.l[i + 1] / 100); const o = f.l[i]; H.set(o,(f.heat?.[i/2]??860)/1000);if(-DIG[o]>=55&&!sealed.has(o))lavaSrc.add(o); } dirty = true; }

  // ==================================================================== dig hook: fossils, depth record, fluids
  let recT = 0;
  ctx.v10.setDigHook((kind, x, z, v) => {
    if (kind === 'apply') { wakeArea(x, z, v);drawT=0;return; }
    const depth = v;
    if (depth > 6 && Math.random() < .025) { const missing = FOSSILS.map((_, i) => i).filter(i => !S.fossils[i] && !S.museum.includes(i)), i = missing.length && Math.random() < .7 ? missing[Math.floor(Math.random() * missing.length)] : Math.floor(Math.random() * FOSSILS.length);
      S.fossils[i] = (S.fossils[i] || 0) + 1; toast(`🦴 Fossil gefunden: ${FOSSILS[i]}! Bring es ins Museum.`); particles.sparks?.(x, height(x, z) + .3, z, 10); ctx.markDirty(); }
    if (depth > S.deepest + .5) { const old = S.deepest; S.deepest = +depth.toFixed(1); for (const m of [10, 25, 40, 60]) if (old < m && S.deepest >= m) { toast(`🏆 Tiefenrekord: ${m} m! ${m >= 60 ? 'Tiefer geht es nicht!' : ''}`); ctx.earn(m * 5); }
      ctx.markDirty(); if (performance.now() - recT > 15000) { recT = performance.now(); uploadDepth(); } }
  });
  async function uploadDepth() { try { const { data } = await supabase.auth.getUser(); if (data?.user) await supabase.from('spieler').update({ tiefe: Math.floor(S.deepest) }).eq('user_id', data.user.id); } catch { /* offline */ } }

  // ==================================================================== museum, depth record, expedition map
  const SITES = (() => { const out = [], rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242);
    for (let k = 0; k < 4000 && out.length < 5; k++) { const a = rnd() * 6.28, r = R * (.62 + rnd() * .33), x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (inIsland(x, z) && height0(x, z) > .8 && !out.some(p => Math.hypot(p[0] - x, p[1] - z) < R * .35)) out.push([Math.round(x), Math.round(z)]); }
    return out; })();
  const siteObjs = SITES.map(([x, z], i) => { const g = new THREE.Group(), M = c => new THREE.MeshStandardMaterial({ color: c, flatShading: true });
    const mound = new THREE.Mesh(new THREE.ConeGeometry(1.1, .5, 8), M('#8a6a4a')); mound.position.y = .2; mound.name = 'mound'; g.add(mound);
    g.position.set(x, height(x, z), z); scene.add(g); return g; });
  const dir = (x, z) => { const a = Math.atan2(z - player.pos.z, x - player.pos.x) * 180 / Math.PI; return ['Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten', 'Norden', 'Nordosten'][Math.round(((a + 360) % 360) / 45) % 8]; };
  async function museum(b, tab = 'f') {
    const tabs = `<div class="v17tabs">${[['f', '🦴 Ausstellung'], ['x', '📜 Expedition'], ['r', '🏆 Tiefenrekord']].map(([k, n]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    let html = '';
    if (tab === 'f') { const all = [...FOSSILS.map((n, i) => [i, n, '🦴']), ...RELICS.map((r, i) => [8 + i, r[0], '🏺'])];
      html = `<h2>🏛️ Museum</h2><p>${S.museum.length} von ${all.length} Stücken ausgestellt. Für jedes Stück gibt es 50 Münzen, für die ganze Sammlung 1000.</p><div class="v17list">${all.map(([i, n, ic]) => { const shown = S.museum.includes(i), have = i < 8 ? S.fossils[i] > 0 : S.arch.includes(i - 8);
        return `<div class="v17row"><div class="v17big">${shown ? ic : '❔'}</div><div class="i"><b>${shown || have ? n : '???'}</b><br><small>${shown ? 'ausgestellt' : have ? 'im Rucksack – jetzt ausstellen!' : i < 8 ? 'Tief graben (ab 6 m)' : 'Bei der Expedition finden'}</small></div><button data-give="${i}" ${shown || !have ? 'disabled' : ''}>${shown ? '✓' : 'Ausstellen'}</button></div>`; }).join('')}</div>`; }
    if (tab === 'x') html = `<h2>📜 Expedition</h2><p>Achte auf Erdhügel in der Natur. Geh hin und grab mit E. Jedes Fundstück erzählt ein Stück Geschichte.</p><div class="v17list">${SITES.map(([x, z], i) => { const done = S.arch.includes(i);
      return `<div class="v17row"><div class="v17big">${done ? '🏺' : '🚩'}</div><div class="i"><b>${done ? RELICS[i][0] : `Grabungsstelle ${i + 1}`}</b><br><small>${done ? RELICS[i][1] : `${Math.round(Math.hypot(x - player.pos.x, z - player.pos.z))} m Richtung ${dir(x, z)}`}</small></div></div>`; }).join('')}</div>`;
    if (tab === 'r') { let rows = `<p>Dein Rekord: <b>${S.deepest} m</b></p>`;
      try { const { data } = await supabase.from('spieler').select('name,tiefe').order('tiefe', { ascending: false }).limit(20); if (data?.length) rows += `<div class="v17list">${data.map((r, i) => `<div class="v17row"><div class="v17big">${['🥇', '🥈', '🥉'][i] || i + 1}</div><div class="i"><b>${r.name || 'Spieler'}</b></div><b>${r.tiefe || 0} m</b></div>`).join('')}</div>`; else rows += '<p><small>Noch keine Freunde mit Tiefenrekord.</small></p>'; } catch { rows += '<p><small>Bestenliste gerade nicht erreichbar.</small></p>'; }
      html = `<h2>🏆 Tiefenrekord</h2><p>Wer gräbt am tiefsten? Du und deine Freunde (Freunde unter 👥).</p>${rows}`; }
    const m = modal(tabs + html); m.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => museum(b, t.dataset.tab));
    m.querySelectorAll('[data-give]').forEach(btn => btn.onclick = () => { const i = +btn.dataset.give; if (i < 8) S.fossils[i]--; S.museum.push(i); ctx.earn(50); toast(`🏛️ ${i < 8 ? FOSSILS[i] : RELICS[i - 8][0]} ist jetzt im Museum! +50 Münzen`);
      if (S.museum.length === 13) { ctx.earn(1000); toast('🎉 Die Sammlung ist komplett! +1000 Münzen'); } showMuseum(); ctx.markDirty(); museum(b, 'f'); });
  }
  function showMuseum() { for (const b of world()?.buildings || []) if (b.type === 'museum') for (let i = 0; i < 13; i++) { const f = b.obj.getObjectByName('f' + i); if (f) f.visible = S.museum.includes(i); } }
  const dig = {};
  function excavate(i) { dig[i] = (dig[i] || 0) + 1; player.swing = 1; const [x, z] = SITES[i]; particles.dust?.(x, height(x, z) + .3, z, 12, '#8a6a4a'); sound.step?.(x, height(x, z), z, false);
    if (dig[i] < 5) return toast(`⛏️ Graben … ${dig[i]}/5`);
    S.arch.push(i); ctx.markDirty(); const g = siteObjs[i].getObjectByName('mound'); if (g) g.visible = false; ctx.earn(150);
    modal(`<h2>🏺 ${RELICS[i][0]}</h2><p><i>${RELICS[i][1]}</i></p><p>+150 Münzen. Stelle es im Museum aus! (${S.arch.length}/5 Fundstücke)</p>`); }

  // ==================================================================== machines
  const DRILL = [['erz', 20], ['kohle', 18], ['eisenerz', 16], ['stein', 20], ['zinn', 10], ['gold', 6], ['kristall', 4], ['diamant', .8]];
  function drillPick() { const sum = DRILL.reduce((a, d) => a + d[1], 0); let r = Math.random() * sum; for (const [k, w] of DRILL) if ((r -= w) <= 0) return k; return 'stein'; }
  function pumpWet(b) { for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) if (x * x + z * z <= 36 && isWater(b.x + .5 + x, b.z + .5 + z)) return true; return false; }
  function lift(b) { let lo = 1e9, hi = -1e9; for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) { const h = height(b.x + .5 + x, b.z + .5 + z); lo = Math.min(lo, h); hi = Math.max(hi, h); }
    const up = player.pos.y < (lo + hi) / 2; let best = null, bd = 1e9; for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) { const px = b.x + .5 + x, pz = b.z + .5 + z, h = height(px, pz), d = Math.abs(h - (up ? hi : lo)) + Math.hypot(x, z) * .05; if (d < bd) { bd = d; best = [px, pz, h]; } }
    ctx.fade(() => { player.pos.set(best[0], best[2] + .1, best[1]); player.vy = 0; toast(up ? '🛗 Oben am Grubenrand' : '🛗 Unten in der Grube'); }); }
  function harbour(b) {
    const d = day(), ship = S.trade[`${b.x},${b.z}`];
    const offer = i => { const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(d * 31 + i * 7 + 1); r(); const want = GOODS[Math.floor(r() * GOODS.length)]; let give2; do give2 = GOODS[Math.floor(r() * GOODS.length)]; while (give2 === want); return { want, give: give2, rate: +(0.6 + r() * 1.1).toFixed(2) }; };
    if (ship && Date.now() < ship.back) return modal(`<h2>⚓ Handelshafen</h2><p>Dein Schiff ist unterwegs zur ${ISLES[ship.i][0]} und kommt in ${Math.ceil((ship.back - Date.now()) / 1000)} Sekunden zurück.</p>`);
    if (ship) { give(ship.get, ship.n); toast(`⛵ Das Schiff ist zurück von der ${ISLES[ship.i][0]}: +${ship.n} ${nm(ship.get)}`); delete S.trade[`${b.x},${b.z}`]; ctx.markDirty(); }
    const m = modal(`<h2>⚓ Handelshafen</h2><p>Die Nachbarinseln tauschen jeden Tag andere Waren. Eine Fahrt dauert 90 Sekunden.</p><div class="v17list">${ISLES.map(([n, ic], i) => { const o = offer(i);
      return `<div class="v17row"><div class="v17big">${ic}</div><div class="i"><b>${n}</b><br><small>will ${nm(o.want)} · gibt ${nm(o.give)} (1 → ${o.rate}) · du hast ${S.inv[o.want] || 0}</small></div>${[10, 25, 50].map(k => `<button data-i="${i}" data-n="${k}" ${(S.inv[o.want] || 0) < k ? 'disabled' : ''}>${k}</button>`).join('')}</div>`; }).join('')}</div>`);
    m.querySelectorAll('[data-i]').forEach(btn => btn.onclick = () => { const i = +btn.dataset.i, n = +btn.dataset.n, o = offer(i); if ((S.inv[o.want] || 0) < n) return;
      ctx.spendItem(o.want, n); S.trade[`${b.x},${b.z}`] = { i, get: o.give, n: Math.max(1, Math.round(n * o.rate)), back: Date.now() + 90000 }; ctx.markDirty(); m.remove(); toast(`⛵ Das Schiff segelt zur ${ISLES[i][0]} …`); });
  }

  // ==================================================================== fireworks
  const sparks = [], sparkGeo = new THREE.BufferGeometry(), MAXS = 3000, sp = new Float32Array(MAXS * 3), sc = new Float32Array(MAXS * 3);
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sparkGeo.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const sparkPts = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ size: .5, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sparkPts.frustumCulled = false; scene.add(sparkPts);
  const rockets = [];
  function launch(x, z, y0) { rockets.push({ p: new THREE.Vector3(x, y0, z), v: new THREE.Vector3((Math.random() - .5) * 2, 18 + Math.random() * 6, (Math.random() - .5) * 2), t: 1 + Math.random() * .5, c: new THREE.Color().setHSL(Math.random(), 1, .6) }); sound.whoosh?.(); }
  function burst(r) { const n = 120; for (let i = 0; i < n && sparks.length < MAXS; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(6 + Math.random() * 4); sparks.push({ p: r.p.clone(), v, t: 1.6 + Math.random() * .6, c: Math.random() < .2 ? new THREE.Color('#ffffff') : r.c }); } sound.thunk?.(r.p.x, r.p.y, r.p.z); }
  function updateFireworks(dt) {
    for (const r of [...rockets]) { r.t -= dt; r.v.y -= 6 * dt; r.p.addScaledVector(r.v, dt); if (sparks.length < MAXS) sparks.push({ p: r.p.clone(), v: new THREE.Vector3(), t: .35, c: new THREE.Color('#ffd27a') }); if (r.t <= 0) { burst(r); rockets.splice(rockets.indexOf(r), 1); } }
    let i = 0; for (const s of [...sparks]) { s.t -= dt; if (s.t <= 0) { sparks.splice(sparks.indexOf(s), 1); continue; } s.v.y -= 4 * dt; s.v.multiplyScalar(1 - dt * .9); s.p.addScaledVector(s.v, dt); sp.set([s.p.x, s.p.y, s.p.z], i * 3); const k = Math.min(1, s.t); sc.set([s.c.r * k, s.c.g * k, s.c.b * k], i * 3); i++; }
    sparkGeo.setDrawRange(0, i); sparkGeo.attributes.position.needsUpdate = sparkGeo.attributes.color.needsUpdate = true;
  }
  let nyT = 0;
  function newYear(dt) { const d = new Date(), on = (d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() === 1); if (!on || ctx.sky.day > .3) return;
    nyT -= dt; if (nyT > 0) return; nyT = .6 + Math.random() * 1.2; const a = Math.random() * 6.28, r = 15 + Math.random() * 25; launch(player.pos.x + Math.cos(a) * r, player.pos.z + Math.sin(a) * r, height(player.pos.x, player.pos.z) + 1);
    if (!S.nyShown) { S.nyShown = d.getFullYear(); toast('🎆 Frohes neues Jahr! Feuerwerk über der Insel!'); } }

  // ==================================================================== earthquakes
  let quakeT = 0, quakeDay = -1;
  function quakes(dt) {
    if (quakeT > 0) { quakeT -= dt; if (quakeT <= 0) ctx.setCamOverride(null); return; }
    const d = day(), w = world(); if (!S.journey?.world50?.six?.hazards||ctx.coop.isGuest || quakeDay === d || w.buildings.length < 10) return; quakeDay = d; if (Math.random() > .05) return;
    quakeT = 3.5; ctx.setCamOverride(cam => { const k = Math.min(1, quakeT) * .25; cam.position.x += (Math.random() - .5) * k; cam.position.y += (Math.random() - .5) * k; });
    const list = w.buildings.filter(b => !b.broken && !b.def.walk); for (let k = 0; k < 2 && list.length; k++) ctx.breakBuilding(list.splice(Math.floor(Math.random() * list.length), 1)[0]);
    let made = 0; for (let k = 0; k < 200 && made < 4; k++) { const x = Math.floor(player.pos.x + (Math.random() - .5) * 50), z = Math.floor(player.pos.z + (Math.random() - .5) * 50);
      if (inIsland(x, z) && !isWater(x, z) && !w.at(x, z) && !w.nodeTiles.get(x + ',' + z)) { w.addNode(made % 2 ? 'erz' : 'zinn', x, z, 1, Math.random() * 6, 10); made++; } }
    toast('🌍 Erdbeben! Zwei Gebäude sind beschädigt, aber der Boden hat neue Erzadern freigelegt.', true);
  }

  // ==================================================================== per frame
  let prompt0 = null, machT = 0;
  function tick(dt, t) {
    const w = world();wMesh.visible=lMesh.visible=!!w&&!ctx.places?.kind;
    lMat.uniforms.clock.value=t;
    if(peak)chamber(w&&!ctx.places?.kind?player.pos:null,t,L.has(idx(peak.x,peak.z)));
    if (!w || ctx.places?.kind) {volcano(null); hint.classList.add('hidden'); return; }
    if(Math.abs(tide()-lastFlood)>.015){lastFlood=tide();dirty=waterDirty=true;calm=0;for(const o of edits)wake.add(o);}
    stepT=Math.min(.24,stepT+dt);while(stepT>=.08){stepT-=.08;if(W.size||L.size||wake.size||(ctx.sky.rain||0)>.25)step();}
    drawT -= dt; if (drawT <= 0 && (dirty || L.size)) { drawT = .075; draw(t); }
    { const c = W.size ? current(player.pos.x, player.pos.z) : null; if (c && player.pos.y < ground(at(player.pos.x, player.pos.z)) + (W.get(at(player.pos.x, player.pos.z)) || 0) + .2) { const x=player.pos.x+Math.max(-4,Math.min(4,c.x))*dt,z=player.pos.z+Math.max(-4,Math.min(4,c.z))*dt;
      if(!player.vehicle&&!world().deckAt(x,z)&&!ctx.blocked(x,z)){player.pos.x=x;player.pos.z=z;} } }
    lively(dt);lavaCheck(dt,t); updateFireworks(dt); newYear(dt); quakes(dt);
    machT -= dt; if (machT <= 0) { machT = 1;
      for (const b of w.buildings) {
        if (b.type === 'tiefbohrer') { if (b.broken || !w.hasElec(b)) continue; b.dt = (b.dt || 0) + 1; if (b.dt >= 7) { b.dt = 0; const k = drillPick(); if (!w.push(b, k)) { b.buf ||= []; if (b.buf.length < 20) b.buf.push(k); } } }
        if (b.type === 'wasserpumpe' && !b.broken) { if (b.wet === undefined || Math.random() < .05) b.wet = pumpWet(b); if (b.wet) { const [ox, oz] = w.outTile(b), o = idx(ox, oz); if (ground(o) < height0(ox, oz) - .3 || ground(o) < height(b.x + .5, b.z + .5) - .5) { W.set(o, (W.get(o) || 0) + .35); dirty = true; calm = 0; } } }
        if (b.type === 'geothermie') { const spring=spring194();let hot = !!spring&&Math.hypot(spring.x-b.x,spring.z-b.z)<5; for (let x = -4; x <= 5 && !hot; x++) for (let z = -4; z <= 5 && !hot; z++) if ((L.get(idx(b.x + x, b.z + z)) || 0) > .05) hot = true; if (hot !== !!b.hot) { b.hot = hot; if (hot) toast('🌋 Das Erdwärme-Kraftwerk liefert Strom!'); } }
      } }
    for (const b of w.buildings) if (b.type === 'tiefbohrer' && w.hasElec(b)) { const d = b.obj.getObjectByName('drill'); if (d) d.rotation.y += dt * 6; }
    prompt0 = null;
    for (const b of w.buildings) { if (!near(b, b.def.size / 2 + 1.4)) continue;
      if (b.type === 'museum') prompt0 = { t: 'E: Museum (Fossilien, Expedition, Tiefenrekord)', fn: () => museum(b) };
      if (b.type === 'grubenlift') prompt0 = { t: 'E: Grubenlift fahren', fn: () => lift(b) };
      if (b.type === 'feuerwerk') prompt0 = { t: 'E: Feuerwerk zünden (1 Kohle)', fn: () => { if ((S.inv.kohle || 0) < 1 && !S.creative) return toast('Du brauchst 1 Kohle.', true); if (!S.creative) ctx.spendItem('kohle', 1); for (let k = 0; k < 5; k++) setTimeout(() => launch(b.x + .5, b.z + .5, b.y + .8), k * 350); } };
      if (b.type === 'handelshafen') prompt0 = { t: 'E: Handelshafen', fn: () => harbour(b) };
      if (b.type === 'tiefbohrer' && b.buf?.length) prompt0 = { t: `E: ${b.buf.length} Mineralien abholen`, fn: () => { const c = {}; for (const k of b.buf) c[k] = (c[k] || 0) + 1; for (const [k, n] of Object.entries(c)) give(k, n); toast(`Abgeholt: ${Object.entries(c).map(([k, n]) => `${n} ${nm(k)}`).join(', ')}`); b.buf = []; } };
      if (b.type === 'wasserpumpe') prompt0 = { t: b.wet ? 'Wasserpumpe läuft' : 'Die Pumpe ist zu weit vom Wasser weg (max. 6 Felder)', fn: () => {} };
      if (b.type === 'geothermie') prompt0 = { t: b.hot ? '🌋 Liefert Strom aus Erdwärme' : 'Braucht Lava oder eine heisse Quelle in 4 m Nähe', fn: () => {} };
    }
    SITES.forEach(([x, z], i) => { if (!S.arch.includes(i) && Math.hypot(x - player.pos.x, z - player.pos.z) < 2.5) prompt0 = { t: `E: Grabungsstelle ${i + 1} ausgraben`, fn: () => excavate(i) }; });
    if (prompt0 && !ctx.getMode()) { hint.textContent = prompt0.t; hint.classList.remove('hidden'); } else hint.classList.add('hidden');
  }
  function key(e) { if (document.querySelector('.v10m')) return false; if (e.code === 'KeyE' && prompt0 && !ctx.getMode()) { prompt0.fn(); return true; } return false; }
  function afterLoad() { loadFluids(S.fluid);rebuild(); showMuseum(); SITES.forEach((_, i) => { const g = siteObjs[i].getObjectByName('mound'); if (g) g.visible = !S.arch.includes(i); }); }
  afterLoad();
  function pour(fluid){
    const x=Math.round(player.pos.x+Math.cos(player.face)*3),z=Math.round(player.pos.z-Math.sin(player.face)*3),o=at(x,z);
    if(o<0||Math.abs(x)>=HALF_N||Math.abs(z)>=HALF_N)return 'Nur auf der Heimatinsel.';
    if(ctx.coop.isGuest||world().at(x,z)||world().cityTiles?.has(x+','+z))return 'Kein freier Platz.';
    if(!S.creative)return 'Giessen ist im Kreativmodus verfügbar.';
    remotePour(x,z,fluid);ctx.hostEv({a:'pour60',x,z,fluid});ctx.markDirty();return 'Ausgegossen · drei Meter vor dir.';
  }
  function remotePour(x,z,fluid){
    if(!Number.isInteger(x)||!Number.isInteger(z)||Math.abs(x)>=HALF_N||Math.abs(z)>=HALF_N||!['lava','water'].includes(fluid))return;
    const o=at(x,z);
    if(fluid==='lava'){L.set(o,Math.min(3,(L.get(o)||0)+1.5));H.set(o,1);}
    else W.set(o,Math.min(4,(W.get(o)||0)+2));
    edits.add(o);waterDirty=dirty=true;calm=0;
  }
  // which level should be mirrored: a pool close to the player, else the sea, else nothing (saves a whole render pass inland)
  let mirrorT=0,mirrorY=null;
  function mirror(seaY){
    const now=performance.now();
    if(now>mirrorT){
      mirrorT=now+400;mirrorY=null;let best=18;
      for(let r=0;r<=16&&mirrorY===null;r+=r<4?2:4)for(let i=0;i<(r?10:1);i++){
        const a=i*.628+r,x=player.pos.x+Math.cos(a)*r,z=player.pos.z+Math.sin(a)*r,y=W.size?surface(x,z):undefined;
        if(y!=null&&Math.abs(y-player.pos.y)<best&&y-height(x,z)>.15){mirrorY=y;break}
      }
      if(mirrorY===null&&player.pos.y<90)mirrorY=NaN;
    }
    return Number.isNaN(mirrorY)?seaY:mirrorY;
  }
  return {pool:wMesh,mirror,tick,key,afterLoad,surface,saveFluids,pour,remotePour,
    mapLava(plot){for(const [o,d] of L)if(d>.025)plot(gx(o),gz(o),H.get(o)??.86)},
    heatAt(x,z,y){const o=at(x,z);return (L.get(o)||0)>.008&&(y==null||y<ground(o)+L.get(o)+.35)?(H.get(o)||0):0;},
    erupt(force=1){
      const vent=peak||crater15();if(!vent||height(vent.x,vent.z)<1)return;
      force=Math.max(1,Math.min(3,Number(force)||1));ctx.hostEv({a:'eruption60',force});ctx.markDirty();
      if(peak){
        // Shallow submarine fissures can grow above the tide through quenching.
        if(force>=2&&peak.name==='Anak Krakatau'){
          for(let r=70;r<=260;r+=5){
            const x=peak.x+r,z=peak.z;
            if(x>HALF_N-4)break;
            const o=idx(x,z);
            if(height0(x,z)>=0||height0(x,z)<-24)continue;
            for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
              const n=o+a+b*DIGW;
              if(!sea(n)||a*a+b*b>5)continue;
              L.set(n,(L.get(n)||0)+force*(.8-.1*(a*a+b*b)));H.set(n,1);
            }
            break;
          }
        }
        // A fissure opens on the lower flank. Use the existing flow solver.
        let best=Infinity,dx=0,dz=0;
        for(let i=0;i<24;i++){
          const a=i*Math.PI/12,x=Math.round(Math.cos(a)*38),z=Math.round(Math.sin(a)*38);
          if(Math.max(Math.abs(peak.x+x),Math.abs(peak.z+z))>HALF_N-6)continue;
          const y=height(peak.x+x,peak.z+z);if(y<best){best=y;dx=x;dz=z}
        }
        if(best<Infinity)for(let i=-2;i<=2;i++){
          const k=idx(peak.x+dx+Math.round(i*dx/38),peak.z+dz+Math.round(i*dz/38));
          L.set(k,(L.get(k)||0)+1.6*force);H.set(k,1);sealed.delete(k);
        }
      }
      for(let z=vent.z-1;z<=vent.z+1;z++)for(let x=vent.x-1;x<=vent.x+1;x++){
      const o=idx(x,z);L.set(o,(L.get(o)||0)+.78*force);H.set(o,1);sealed.delete(o);
    }dirty=true;},

    draw(x,z,n){
      const o=at(x,z);if(o<0||n<=0)return 0;
      if(sea(o)&&ground(o)<tide())return n;
      const a=W.get(o)||0,b=Math.min(n,a);if(b){W.set(o,a-b);waterDirty=dirty=true;calm=0;}return b;
    },
    release(x,z,n){
      const o=at(x,z);if(o<0||!(n>0))return false;
      if(!sea(o)){W.set(o,(W.get(o)||0)+n);edits.add(o);waterDirty=dirty=true;calm=0;}return true;
    }};
}
