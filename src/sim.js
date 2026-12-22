import {material} from './systems.js';
import {atCity,rise,storey,railing,liftPanel} from './storeys.js';
import {recordOutput} from './monitor.js';
import {utilities} from './home.js';
import {grid} from './grid.js';
import {prepareIndustry,industrialStep,industrialVisual} from './industry.js';
import {recipes,runLogistics,animateFactory} from './automation.js';
import {H,fitRoof,ROOFS} from './modular.js';
import {reserved} from './mountain.js';
import * as THREE from 'three';
import { BUILDINGS, ITEMS, DIRS, NODE_ITEM } from './data.js';
import { height, isWater, inIsland } from './terrain.js';
import { freshwater } from './map14.js';

const key = (x, z) => x + ',' + z;

export function wood90(max,age){
  const scale=.35+.65*Math.sqrt(Math.max(0,Math.min(age,14400))/14400);
  return Math.max(1,Math.floor(max*scale*scale));
}

export class World {
  constructor(scene, models) {
    this.scene = scene; this.models = models;
    this.slabs=new Map();this.upper=new Map();this.stacks=new Map();
    this.roofs = new Map();
    this.saplings70=new Set();
    this.floors = new Map(); // deck layer below machines
    this.tiles = new Map();          // tile key -> building
    this.buildings = [];
    this.layoutVersion=0;this.resourceVersion=0;this.resourceCells=new Map();this.depleted=new Set();
    this.nodes = [];                 // resource nodes {type, x, z, amount, max, regrow, obj}
    this.nodeTiles = new Map();
    this.root = new THREE.Group();this.root.matrixAutoUpdate=false;scene.add(this.root);
    this.itemRoot = new THREE.Group(); scene.add(this.itemRoot);
    this.nextId = 1;
    this.onDeliver = () => {}; this.onDrop = () => {}; this.onPlace = () => {}; this.onRemove = () => {};
    this.onDeplete = () => {}; this.onRegrow = () => {};
    this.boost = new Map(); this.floodLevel = 0; this.pick = Math.random;
  }

  // ---------------------------------------------------------------- resource nodes
  addNode(type, x, z, scale = 1, rot = 0, amount = 6) {
    const model = type === 'baum' ? (this.pick() < 0.5 ? 'laubbaum' : 'kiefer') : { fels: 'felsen', erz: 'eisenerz', sand: 'sandhaufen', zinn: 'zinnerz', magnetit: 'magnetit' }[type];
    const obj = this.models.clone(model);
    const s = type === 'fels' ? scale * 0.62 : type === 'erz' || type === 'zinn' || type === 'magnetit' ? scale * 0.85 : scale;
    obj.scale.setScalar(s); obj.rotation.y = rot;
    obj.position.set(x + 0.5, height(x + 0.5, z + 0.5) - 0.05, z + 0.5);
    obj.userData.node = true; this.root.add(obj);
    const n = { type, x, z, amount, max: amount, regrow: 0, obj, baseScale: s, model };
    const cell=key(Math.floor((x+.5)/16),Math.floor((z+.5)/16));
    if(!this.resourceCells.has(cell))this.resourceCells.set(cell,[]);
    this.resourceCells.get(cell).push(n);this.resourceVersion++;
    this.nodes.push(n); this.nodeTiles.set(key(x, z), n);
    obj.traverse(o => o.userData.nodeRef = n);
    return n;
  }
  setTreeAge(n,age=14400) {
    const harvested=this.saplings70.has(n)?wood90(n.max,n.age70)-n.amount:n.max-n.amount;
    n.age70=Math.min(14400,Math.max(0,age));
    n.amount=Math.max(1,wood90(n.max,n.age70)-Math.max(0,harvested));
    n.obj.scale.setScalar(n.baseScale*(.35+.65*Math.sqrt(n.age70/14400)));
    n.obj.updateMatrix();
    if(n.age70>=14400)this.saplings70.delete(n);
    else if(!this.saplings70.has(n))this.saplings70.add(n);
  }
  harvest(n,automatic=false) {
    if (n.amount <= 0) return null;
    n.amount--;
    if(n.type!=='baum'&&n.amount>0){
      n.obj.scale.y=n.baseScale*(.45+.55*n.amount/n.max);
      n.obj.scale.x=n.baseScale*(.68+.32*n.amount/n.max);
    }
    if (n.amount <= 0) { this.saplings70.delete(n); n.regrow = 50; this.depleted.add(n);this.resourceVersion++;this.onDeplete(n,automatic); }
    return NODE_ITEM[n.type];
  }
  // something was built where this tree/rock used to be: it must not grow back into the building
  nodeBlocked(n) { const cx = Math.round(n.x), cz = Math.round(n.z);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const k = key(cx + dx, cz + dz), near = dx === 0 && dz === 0 || Math.hypot(cx + dx - n.x, cz + dz - n.z) < 1.05;
      if (near && (this.tiles.has(k) || this.floors?.has(k) || this.slabs?.has(k) || this.stacks?.has(k))) return true; }
    return false; }
  removeNode(n) { this.depleted.delete(n);this.resourceVersion++;n.removed = true; n.amount = 0; n.regrow = 1e12; n.obj.visible = false; this.nodeTiles.delete(key(n.x, n.z)); this.onDeplete(n, true); }
  nodesNear(type, cx, cz, r) {
    const found=[];
    for(let i=Math.floor((cx-r)/16);i<=Math.floor((cx+r)/16);i++)
      for(let j=Math.floor((cz-r)/16);j<=Math.floor((cz+r)/16);j++){
        const list=this.resourceCells.get(key(i,j));
        if(list)for(const n of list)if(n.type===type&&!n.map14&&!n.covered70&&n.amount>0&&(n.x+.5-cx)**2+(n.z+.5-cz)**2<=r*r)found.push(n);
      }
    return found;
  }

  // ---------------------------------------------------------------- placement
  footprint(type, x, z) { const s = BUILDINGS[type].size, t = []; for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) t.push([x + i, z + j]); return t; }
  deckAt(x, z) { return this.floors.get(key(Math.floor(x), Math.floor(z))); }
  slabAt(x,z){return this.slabs.get(key(Math.floor(x),Math.floor(z)));}
  upperAt(x,z){return this.upper.get(key(Math.floor(x),Math.floor(z)));}
  stackAt(x,z){return this.stacks.get(key(Math.floor(x),Math.floor(z)))||[];}
  surface(x,z,feet){
    const city=atCity(this,x,z);
    if(city)return city.site.y+rise*storey(city.site,feet);
    const road=this.street60?.cells.get(key(Math.floor(x),Math.floor(z)));
    if(road)return road.ground(x-road.x,z-road.z);
    const slab=this.slabAt(x,z);
    if(slab&&feet>=slab.y-.36)return slab.y;
    const stack=this.stackAt(x,z);
    if(stack.length)return stack.at(-1).y+H/4;
    const b=this.at(Math.floor(x),Math.floor(z));
    if(b?.type==='hauslift')return b.y+(b.level||0)+.1;
    if(b?.def.stairs!=null){
      const [dx,dz]=DIRS[b.rot],u=.5+dx*(x-b.x-.5)+dz*(z-b.z-.5);
      return b.y+H*(b.def.stairs/2+Math.max(1,Math.ceil(6*u))/12);
    }
    return this.ground(x,z);
  }
  obstructed(x,z,feet){
    const city=this.cityTiles?.get(key(Math.floor(x),Math.floor(z)));
    if(city){
      const code=city.site.plans?.[storey(city.site,feet)];
      const k=code?.[Math.floor(x)-city.site.x+11*(Math.floor(z)-city.site.z)]||city.k;
      if(!['D','F'].includes(k))return true;
    }
    const slab=this.slabAt(x,z),above=slab&&feet>=slab.y-.36;
    if(slab&&!above&&feet>slab.y-1.97)return true;
    const b=above?this.upperAt(x,z):this.at(Math.floor(x),Math.floor(z));
    if(!above&&(b?.def.stairs!=null||this.stackAt(x,z).length)&&this.surface(x,z,feet)>feet+.43)return true;
    return !!b&&b.def.kind!=='belt'&&!b.def.walk;
  }
  ground(x, z) {
    const city=this.cityTiles?.get(key(Math.floor(x),Math.floor(z)));
    if(city)return city.site.y;
    const deck=this.deckAt(x,z),b=this.at(Math.floor(x),Math.floor(z));
    if(['tuer','fachtuer','teppich','webteppich'].includes(b?.type))return b.y;
    if(b?.type==='lift')return b.y+.2+(b.rise||0);
    if(b?.type==='treppe'){const [dx,dz]=DIRS[b.rot];return b.y+.18*Math.ceil(5*(.5+dx*(x-b.x-.5)+dz*(z-b.z-.5)));}
    if(b?.type==='angel'||b?.type==='bootshaus')return b.y+.23;
    if(b?.def.hollow)return b.y+.22;
    return Math.max(height(x, z), deck ? deck.y + .14 : -Infinity);
  }
  layer(d){return d.upper?this.upper:d.slab?this.slabs:d.roof?this.roofs:d.kind==='floor'?this.floors:this.tiles;}
  // Every connected house uses a single finished floor height, independent of build order.
  levelHouse(x,z,done){
    const queue=[[x,z]],seen=new Set(),parts=[];
    let top=-Infinity;
    for(const [i,j] of queue){
      const k=key(i,j);if(seen.has(k))continue;seen.add(k);
      const deck=this.floors.get(k),wall=this.tiles.get(k),roof=this.roofs.get(k);
      const slab=this.slabs.get(k),upper=this.upper.get(k),stack=this.stacks.get(k);
      if(!deck?.def.house&&!wall?.def.house&&!roof&&!slab&&!upper&&!stack)continue;
      if(slab)parts.push(slab);
      if(upper)parts.push(upper);
      if(stack)parts.push(...stack);
      top=Math.max(top,this.site(i,j));
      if(deck?.def.house)parts.push(deck);
      if(wall?.def.house||deck?.def.house&&wall?.def.size===1)parts.push(wall);
      if(roof)parts.push(roof);
      for(const [dx,dz] of DIRS)queue.push([i+dx,j+dz]);
    }
    // Limit the unsupported span independently for each roof panel.
    const bearings=new Set();
    for(const wall of parts)if(wall.def.wall&&!wall.def.walk){
      const reach=wall.type==='steinwand'?3:2;
      for(let dx=-reach;dx<=reach;dx++)for(let dz=-reach;dz<=reach;dz++)
        if(Math.abs(dx)+Math.abs(dz)<=reach)bearings.add(key(wall.x+dx,wall.z+dz));
    }
    for(const b of parts){
      if(b.def.roof){
        const posts=b.obj.getObjectByName('supports');
        if(posts)posts.visible=!bearings.has(key(b.x,b.z));
        b.unsupported=!posts&&!bearings.has(key(b.x,b.z));
      }
      done?.add(b);
      const y=top+this.offset(b.def,b.x,b.z,b);
      b.baseY=top;
      if(b.y!==y){b.y=b.obj.position.y=y;this.onLevel?.(b);}
      if(ROOFS.has(b.type)||b.type==='giebel')fitRoof(this,b);
      if(b.def.wall){
        const [dx,dz]=DIRS[(b.rot+1)%4];
        for(const sign of [-1,1]){
          const n=this.layer(b.def).get(key(b.x+sign*dx,b.z+sign*dz)),piece=b.obj.getObjectByName('return'+sign);
          if(piece)piece.visible=!b.def.walk&&!!n?.def.wall&&n.type!=='eckwand'&&n.rot%2!==b.rot%2;
        }
      }
      const base=b.obj.getObjectByName('foundation');
      if(base){
        const depth=Math.max(.16,y-height(b.x+.5,b.z+.5)+.55);
        base.scale.y=depth;base.position.y=.012-depth/2;
        base.visible=!b.def.upper&&(b.def.kind==='floor'||!this.deckAt(b.x,b.z));
      }
    }
  }
  site(x,z){
    const deck=this.deckAt(x,z);
    if(deck&&!deck.def.house)return deck.y+.14;
    return .14+Math.max(height(x,z),height(x+1,z),height(x,z+1),height(x+1,z+1),height(x+.5,z+.5));
  }
  highRoof(x,z){
    return !!(this.slabAt(x,z)||this.at(x,z)?.def.stairs!=null||this.stackAt(x,z).length);
  }
  offset(d,x,z,b){
    if(d.block){const stack=this.stackAt(x,z);return (b?stack.indexOf(b):stack.length)*H/4;}
    if(d.upper||d.slab||d.roof&&this.highRoof(x,z))return H;
    return d.kind==='floor'?-.14:0;
  }
  placementY(type, x, z) {
    const d = BUILDINGS[type], s = d.size;
    if(d.house){
      let top=this.site(x,z);
      for(const [dx,dz] of [[0,0],...DIRS])for(const layer of [this.tiles,this.floors,this.roofs,this.slabs,this.stacks]){
        const entry=layer.get(key(x+dx,z+dz)),b=Array.isArray(entry)?entry[0]:entry;
        if(b?.def.house)top=Math.max(top,b.baseY??this.site(b.x,b.z));
      }
      return top+this.offset(d,x,z);
    }
    if(['angel','bootshaus','bruecke','kanal'].includes(type))return Math.max(0,height(x+.5,z+.5));
    if (d.kind === 'floor') return Math.max(.35, height(x + .5, z + .5));
    if (d.water) return 0;
    if (d.kind === 'belt') return this.ground(x + s / 2, z + s / 2);
    return Math.max(...this.footprint(type, x, z).map(([tx, tz]) => this.ground(tx + .5, tz + .5)));
  }
  canPlace(type, x, z) {
    const def = BUILDINGS[type]; let water = 0;
    for (const [tx, tz] of this.footprint(type, x, z)) {
      const cx = tx + 0.5, cz = tz + 0.5;
      if(this.cityTiles?.has(key(tx,tz)))return 'Stadtgrundstück belegt';
      if(reserved(cx,cz)) return 'Felsmassiv und Zugänge freihalten';
      if (!inIsland(cx, cz)) return 'Ausserhalb der Insel';
      const k=key(tx,tz),lower=this.tiles.get(k),stack=this.stackAt(tx,tz);
      if(def.upper&&!this.slabs.has(k))return 'Zuerst einen OG-Boden setzen';
      if(def.block&&stack.length>=4)return 'Vier Blöcke sind ein Stockwerk';
      if(def.slab&&(lower?.def.stairs!=null||lower?.def.hollow||lower?.def.size>1||stack.length))return 'Treppenöffnung und hohe Bauten frei lassen';
      if(def.roof&&lower?.def.hollow)return 'Dach hier nicht möglich';
      if(def.upper||def.slab||def.roof){
        if(this.layer(def).has(k))return 'Diese Ebene ist belegt';
      }else{
        if(lower||(!def.block&&stack.length)||(def.kind==='floor'&&this.floors.has(k)))return 'Feld ist belegt';
        if(((def.block||def.stairs!=null)&&this.slabs.has(k))||((def.hollow||def.size>1)&&(this.slabs.has(k)||this.roofs.has(k))))return 'Zu wenig Platz nach oben';
      }
      if (this.nodeTiles.has(key(tx, tz))&&!this.nodeTiles.get(key(tx,tz)).map14) return 'Hier steht ein Baum, Fels oder Erz';
      if ((isWater(cx, cz) || def.water && freshwater(cx, cz)) && !this.deckAt(cx, cz)) water++;
    }
    if (def.water && water === 0) return 'Muss an einem Fluss, See oder am Meer stehen';
    if(def.house&&def.kind==='floor'&&water)return 'Auf Wasser brauchst du einen Holzsteg';
    if (!def.water && !def.span && !def.shore && def.kind !== 'floor' && water > 0) return 'Baue zuerst einen Holzsteg';
    if (def.shore && water === def.size ** 2) return 'Die Leiter braucht festen Boden';
    return null;
  }
  program(b,id){
    if(!b?.def.program||!recipes.includes(id)||!BUILDINGS[id])return false;
    const {input,makes,time,elec}=BUILDINGS[id];
    this._net=null;b.recipe=id;b.def={...BUILDINGS.crafter,input,makes,time,elec};
    return true;
  }
  changeRecipe(b,id,inv){
    if(!b?.def.program||b.recipe===id||!recipes.includes(id)||!BUILDINGS[id])return false;
    for(const [k,n] of Object.entries(b.buf))inv[k]=(inv[k]||0)+n;
    for(const k of b.out)inv[k]=(inv[k]||0)+1;
    b.buf={};b.out=[];b.timer=0;b.working=false;
    return this.program(b,id);
  }
  place(type, x, z, rot = 0, state = null, forceId = null) {
    const def = BUILDINGS[type];
    const id = forceId ?? state?.id ?? this.nextId; this.nextId = Math.max(this.nextId, id + 1);
    const b = { id, type, x, z, rot, def, item: null, prog: 0, buf: {}, out: [], timer: 0, store: {}, working: false };
    if (state) Object.assign(b, state, { id });
    if(def.program)this.program(b,state?.recipe||recipes[0]);
    const s = def.size, cx = x + s / 2, cz = z + s / 2;
    b.y = this.placementY(type, x, z);
    const obj = this.models.clone(type);
    obj.scale.setScalar(def.scale);
    obj.position.set(cx, b.y, cz);
    obj.rotation.y = -rot * Math.PI / 2;
    obj.traverse(o => o.userData.building = b);
    this.layoutVersion++;this._net=null;this.root.add(obj); b.obj = obj;
    if(def.block){
      const stack=this.stackAt(x,z);stack.push(b);this.stacks.set(key(x,z),stack);
    }else for (const [tx, tz] of this.footprint(type, x, z)) this.layer(def).set(key(tx, tz), b);
    this.buildings.push(b);if(type==="damm")this.rebuildReservoirs();
    if (def.kind === 'belt') this.refreshBeltLook(b);
    if(def.house&&!this.loading)this.levelHouse(x,z);
    this.onPlace(b, !!state);
    return b;
  }
  remove(b) {
    this.layoutVersion++;this._net=null;
    if(b.def.block){
      const stack=this.stackAt(b.x,b.z).filter(v=>v!==b),k=key(b.x,b.z);
      if(stack.length)this.stacks.set(k,stack);else this.stacks.delete(k);
    }else for (const [tx, tz] of this.footprint(b.type, b.x, b.z)) this.layer(b.def).delete(key(tx, tz));
    if(b.def.house&&!this.loading)for(const [dx,dz] of [[0,0],...DIRS])this.levelHouse(b.x+dx,b.z+dz);
    this.root.remove(b.obj); this.onRemove(b);
    if (b.item?.mesh) this.itemRoot.remove(b.item.mesh);
    this.buildings = this.buildings.filter(o => o !== b);if(b.type==="damm")this.rebuildReservoirs();
    const refund = {}; for (const [k, v] of Object.entries(b.def.cost)) refund[k] = Math.ceil(v / 2);
    if (b.item) refund[b.item.type] = (refund[b.item.type] || 0) + 1;
    for (const [k, v] of Object.entries(b.store)) refund[k] = (refund[k] || 0) + v;
    for (const it of b.out) refund[it] = (refund[it] || 0) + 1;
    for (const [k, v] of Object.entries(b.buf)) refund[k] = (refund[k] || 0) + v;
    return refund;
  }
  setRot(b, rot) { b.rot = rot; b.obj.rotation.y = -rot * Math.PI / 2; this.refreshBeltLook(b);if(b.def.wall||b.def.roof)this.levelHouse(b.x,b.z);if(b.type==="damm")this.rebuildReservoirs(); }
  refreshBeltLook(b) {
    if (b.def.kind !== 'belt') return;
    const [dx, dz] = DIRS[b.rot];
    const h0 = this.ground(b.x + 0.5 - dx * 0.49, b.z + 0.5 - dz * 0.49), h1 = this.ground(b.x + 0.5 + dx * 0.49, b.z + 0.5 + dz * 0.49);
    b.obj.rotation.z = Math.atan2(h1 - h0, 1);  // tilt along flow (local x after y-rotation)
    b.obj.rotation.order = 'YZX';
  }
  at(x, z) { return this.tiles.get(key(x, z)); }
  byId(id) { return this.buildings.find(b => b.id === id); }

  // where a building sends its products
  outTile(b) {
    const s = b.def.size, [dx, dz] = DIRS[b.rot];
    if (s === 1) return [b.x + dx, b.z + dz];
    return [[b.x + s, b.z], [b.x, b.z + s], [b.x - 1, b.z], [b.x, b.z - 1]][b.rot];
  }

  // power network: water wheels and dams (always) and solar panels (by day) are sources.
  // Poles (Holzmast, Strommast) link to a powered node within their range and pass the power on.
  // Everything within reach of a source or a linked pole gets power (belts and electric machines).
  net() {
    if (this._net && this._netT === this.tick) return this._net;
    const on = this.buildings.filter(b => !b.broken && !b.paused && ((b.type==='akku'&&this.daylight<=.2&&b.charge>0&&!b.flooded)||((b.type==='generator'||b.type==='reaktor')&&b.timer>0&&!b.flooded)||b.type === 'wasserrad' || b.type === 'windrad' || b.type === 'damm' || (b.type === 'solarpanel' && this.daylight > 0.2) || (b.type === 'geothermie' && b.hot)));
    // Reuse connected components until generation, relays or consumer states change.
    const relays=this.buildings.filter(b=>b.def.relay&&!b.broken&&!b.paused);
    const inactive=this.buildings.filter(b=>(b.def.elec||b.def.power||b.def.kind==='lamp')&&(b.broken||b.paused));
    const unchanged=(a,list)=>a?.length===list.length&&list.every((b,i)=>a[i]===b);
    if(this._net&&unchanged(this.sources,on)&&unchanged(this.relays,relays)&&unchanged(this.inactive,inactive)){
      this._netT=this.tick;return this._net;
    }
    this.sources=on.slice();this.relays=relays;this.inactive=inactive;
    const seen = new Set(on), parent = new Map(), c = b => [b.x + b.def.size / 2, b.z + b.def.size / 2];
    for (let i = 0; i < on.length; i++) { const [ax, az] = c(on[i]);
      for (const m of relays) if (!seen.has(m)) { const [mx, mz] = c(m);
        if (Math.hypot(mx - ax, mz - az) <= Math.max(on[i].def.radius || 0, m.def.radius || 0)) { seen.add(m); on.push(m); parent.set(m, on[i]); } } }
    this._net = grid(this,on,parent); this._netT = this.tick; return this._net;
  }
  elecNodes() { return this.net().nodes; }
  reachOf(n) { return n.def.reach ?? n.def.radius; }
  hasElec(b) { const net=this.net();if(net.supply.has(b))return net.supply.get(b);return net.nodes.some(p => Math.hypot(p.x + p.def.size / 2 - b.x - b.def.size / 2, p.z + p.def.size / 2 - b.z - b.def.size / 2) <= this.reachOf(p)); }
  powered(b) { return this.hasElec(b); }

  // can building b take item type t right now?
  accepts(b, t) {
    const d = b.def;
    if (d.kind === 'belt') return !b.item;
    if (d.kind === 'storage') return true;
    if (d.kitFactory) return (b.store?.[t] || 0) < 300;
    if (d.kind === 'crafter' || d.kind === 'engine' || d.kind==='service'||(b.type==='generator'||b.type==='reaktor')) return d.input[t] !== undefined && (b.buf[t] || 0) < d.input[t] * 5;
    return false;
  }
  insert(b, t, fromDir = null) {
    const d = b.def;
    if (d.kind === 'belt') { b.item = { type: t, dir:fromDir??b.rot,prog: 0, mesh: this.itemMesh(t) }; return; }
    if (d.kind === 'storage') { b.store[t] = (b.store[t] || 0) + 1; this.onDeliver(b, t); return; }
    if (d.kitFactory) { b.store ||= {}; b.store[t] = (b.store[t] || 0) + 1; return; }
    if (d.kind === 'crafter' || d.kind === 'engine' || d.kind==='service'||(b.type==='generator'||b.type==='reaktor')) { b.buf[t] = (b.buf[t] || 0) + 1; }
  }
  itemMesh(t) { const m = this.models.clone(ITEMS[t].model); m.scale.setScalar(1.25); this.itemRoot.add(m); return m; }

  push(b, t) {               // try to hand item t to whatever is in front of building b
    const [ox, oz] = this.outTile(b);
    const tgt = this.at(ox, oz);
    if (tgt && tgt !== b && this.accepts(tgt, t)) { this.insert(tgt, t,b.rot); return true; }
    return false;
  }

  // take one item out of building b (for the grabber arm)
  takeFrom(b, want) {
    const d = b.def;
    if (d.kind === 'storage') { const k = Object.keys(b.store).find(k => b.store[k] > (d.reserve||0) && want(k)); if (k) { b.store[k]--; return k; } }
    if ((d.kind === 'crafter' || d.kind === 'producer') && b.out.length && want(d.makes)) { b.out.pop(); return d.makes; }
    if (d.kind === 'belt' && b.item && b.item.prog > 0.5 && want(b.item.type)) { const t = b.item.type; this.itemRoot.remove(b.item.mesh); b.item = null; return t; }
    return null;
  }
  engineBoost() {
    const m = new Map();
    for (const e of this.buildings) if (e.def.kind === 'engine' && e.working)
      for (const b of this.buildings) if ((b.def.kind === 'producer' || b.def.kind === 'crafter') && Math.hypot(b.x - e.x, b.z - e.z) <= e.def.radius) m.set(b.id, 1.5);
    return m;
  }

  // Recalculate local storage lakes only after a change to the dam network.
  rebuildReservoirs(){
    this.pools=new Map();
    for(const b of this.buildings){
      if(b.type!=='damm'||b.broken)continue;
      const [dx,dz]=DIRS[b.rot];
      const wet=new Set();
      for(let d=0;d<8;d++)for(let side=-3;side<=3;side++){
        const x=b.x+1-dx*(d+.5)-dz*(side+.5),z=b.z+1-dz*(d+.5)+dx*(side+.5);
        const level=.52*(1-d/8)*(1-Math.max(0,Math.abs(side+.5)-1)*.26);
        const tile=key(Math.floor(x),Math.floor(z));
        if(height(x,z)>=level)continue;
        if(d>0&&![0,1,-1].some(k=>wet.has(key(Math.floor(x+dx+dz*k),Math.floor(z+dz-dx*k)))))continue;
        wet.add(tile);
        this.pools.set(tile,Math.max(level,this.pools.get(tile)||0));
      }
    }
  }
  waterAt(x,z){return Math.max(this.floodLevel,this.pools?.get(key(Math.floor(x),Math.floor(z)))??this.floodLevel);}
  // ---------------------------------------------------------------- simulation step
  step(dt, time) {
    this.meterTime=(this.meterTime||0)+dt;
    this.tick = (this.tick || 0) + 1; this.daylight = this.daylight ?? 1;
    prepareIndustry(this,dt);
    const eng = this.engineBoost(), happy = this.buildings.filter(b => b.def.kind === 'village' && b.type !== 'schule').length;
    for(const n of this.saplings70){
      if(n.removed||!n.amount){this.saplings70.delete(n);continue;}
      this.setTreeAge(n,n.age70+dt);
    }
    for(const n of this.depleted){
      if(n.removed||n.amount>0){this.depleted.delete(n);continue;}
      n.regrow-=dt*(this.green180||1);
      if(n.regrow<=0&&this.nodeBlocked(n)){this.removeNode(n);continue;}
      if(n.regrow<=0){this.depleted.delete(n);this.resourceVersion++;n.amount=n.max;
        if(n.type==='baum')this.setTreeAge(n,0);
        this.onRegrow(n);}
    }
    for (const b of this.buildings) {
      const d = b.def;
      b.flooded = !d.water && (!!b.wave180|| d.kind !== 'belt' && b.y < (this.pools?.size?this.waterAt(b.x,b.z):this.floodLevel) - 0.02);
      const halt = b.stop16 || b.labStop || b.paused || b.broken || b.flooded || (d.elec && !this.hasElec(b)), vb = this.boost.get(b.id), bdt = dt * (this.factor180||1) * (d.automatic ? this.boost16||1 : 1) * (this.civicBoost||1) * (vb ? vb + Math.min(3, happy) * 0.05 : 1) * (eng.get(b.id) || 1) * (b.type === 'feld' ? (b.soil??1)*(this.growth??1)*(this.buildings.some(c=>(c.type==='kanal'&&!c.broken&&Math.hypot(c.x-b.x,c.z-b.z)<=6)||(c.type==='bewaesserung'&&c.wet&&!c.broken&&Math.hypot(c.x-b.x,c.z-b.z)<=5))?2:(this.drought?.25:1)) : 1);
      if(d.special){industrialStep(this,b,dt,halt);continue;}
      if(d.reserve||d.dispatch||d.bot||d.kind==='service'){
        runLogistics(this,b,dt,halt);continue;
      }
      if (d.kind === 'engine') {
        if (b.timer > 0) { b.timer -= dt; b.working = !halt; }
        else if ((b.buf.kohle || 0) > 0 && !halt) { b.buf.kohle--; b.timer = d.time; b.working = true; } else b.working = false;
        continue;
      }
      if (d.kind === 'inserter') {
        b.timer += dt; b.working = false; if (b.timer < d.time) continue; b.timer %= d.time;
        const [dx, dz] = DIRS[b.rot], range=d.reachTiles||1, src = this.at(b.x - range*dx, b.z - range*dz), dst = this.at(b.x + range*dx, b.z + range*dz);
        if (!src || !dst || src === dst || halt) continue;
        const t = this.takeFrom(src, k => this.accepts(dst, k)); if (t) { this.insert(dst, t,b.rot); b.working = true; b.swing = 1;b.flash=.25;b.gripped=t; }
        continue;
      }
      if (d.kind === 'producer') {
        if(d.near&&b.sourceVersion!==this.resourceVersion){
          b.sourceVersion=this.resourceVersion;
          b.hasSource=this.nodesNear(d.near,b.x+d.size/2,b.z+d.size/2,d.radius).length>0;
        }
        b.working=!halt&&(!d.near||b.hasSource)&&b.out.length<5;
        if (b.working) {
          b.timer+=bdt;
          if(b.timer>=d.time){
            b.timer=0;
            if(d.near==='baum'&&!this.remote){
              const trees=this.nodesNear('baum',b.x+d.size/2,b.z+d.size/2,d.radius);
              const tree=trees.reduce((best,t)=>!best||t.amount>best.amount?t:best,null);
              if(!tree||!this.harvest(tree,true))continue;
            }
            if(b.type==="werk_bruch16"&&this.mine16&&!this.mine16(b)){b.working=false;continue}
            b.out.push(d.makes);recordOutput(b,this.meterTime,d.makes);
          }
        }
      } else if (d.kind === 'crafter') {
        const ready = !halt && Object.entries(d.input).every(([k, v]) => (b.buf[k] || 0) >= v) && b.out.length < 5;
        b.working = ready;
        if (ready) { b.timer += bdt; if (b.timer >= d.time) { b.timer = 0; for (const [k, v] of Object.entries(d.input)) b.buf[k] -= v; b.out.push(d.makes);recordOutput(b,this.meterTime,d.makes); } }
      }
      if (!b.paused && b.out.length && (d.kind === 'producer' || d.kind === 'crafter')) { if (this.push(b, b.out[0])) b.out.shift(); }
    }
    // belts
    for (const b of this.buildings) {
      if (b.def.kind !== 'belt' || !b.item) continue;
      const d=b.def,dir=d.cross?(b.item.dir??b.rot):d.turn?(b.rot+1)%4:b.rot,[dx,dz]=DIRS[dir];
      if(b.paused||b.labStop||b.broken||b.wave180){b.stuck=true;continue;}
      let speed = d.speed*(b.rate??1);
      if(this.conveyor60){
        const c=this.conveyor60;
        b.load60=material(b.item.type).density*2.5;
        speed*=b.load60>c.limit?0:c.pace/(1+b.load60/110);
      }
      if (d.power && !this.powered(b)) speed = 0;
      if (d.elec && !this.hasElec(b)) speed = 0;
      if (b.type === 'rutsche') {
        const hNext = this.ground(b.x + 0.5 + dx, b.z + 0.5 + dz), hHere = this.ground(b.x + 0.5, b.z + 0.5);
        if (hNext > hHere + 0.12 && b.item.prog >= 0.5) speed = 0;   // can't go uphill
      }
      b.stuck = speed === 0;
      b.item.prog = Math.min(1, b.item.prog + speed * dt);
      if (b.item.prog >= 1 && d.tunnel) {   // tunnel: jump to the next tunnel in the same direction
        let exit = null; for (let k = 2; k <= d.tunnel + 1 && !exit; k++) { const t = this.at(b.x + dx * k, b.z + dz * k); if (t && t.type === 'tunnel' && t.rot === b.rot) exit = t; }
        if (exit && !exit.item) { exit.item = b.item; exit.item.prog = 0.5; exit.jumped = true; b.item = null; continue; }
        if (exit) { b.item.prog = 1; b.stuck = true; continue; }
      }
      if (b.item.prog >= 1) {
        let tgt = this.at(b.x + dx, b.z + dz);
        if(b.type==='filter'||b.type==='weiche'){
          const right=this.at(b.x-dz,b.z+dx);
          const metal=['erz','eisenerz','kupfer','zinn','bronze','eisen','gold'].includes(b.item.type);
          if(b.type==='filter')tgt=metal?right:tgt;
          else{
            const options=b.side?[right,tgt]:[tgt,right];
            tgt=options.find(o=>o&&this.accepts(o,b.item.type));
            if(tgt)b.side=tgt!==right;
          }
          if(!tgt){b.stuck=true;continue;}
        }
        if (!tgt) {   // nothing in front: the item tumbles off the end
          const ex = b.x + 0.5 + dx * 0.55, ez = b.z + 0.5 + dz * 0.55;
          this.itemRoot.remove(b.item.mesh);
          this.onDrop(b.item.type, ex, b.y + b.def.top + (b.rise||0) + 0.15, ez, dx * speed * 1.2, dz * speed * 1.2);
          b.item = null; continue;
        }
        if (tgt !== b && this.accepts(tgt, b.item.type)) {
          if (tgt.def.kind === 'belt') { tgt.item = b.item;tgt.item.dir=dir; tgt.item.prog = 0; }
          else { this.itemRoot.remove(b.item.mesh); this.insert(tgt, b.item.type); }
          b.item = null;
        }
      }
    }
    // item visuals
    for (const b of this.buildings) {
      if (b.def.kind !== 'belt' || !b.item) continue;
      const [dx,dz]=DIRS[b.def.cross?(b.item.dir??b.rot):b.rot],u=b.item.prog-.5;
      if(b.def.turn){
        const a=b.item.prog*Math.PI/2,f=.5*Math.sin(a)-.5,r=.5-.5*Math.cos(a);
        b.item.mesh.position.set(b.x+.5+dx*f-dz*r,b.y+b.def.top,b.z+.5+dz*f+dx*r);
        b.item.mesh.rotation.y=-b.rot*Math.PI/2-a;continue;
      }
      const x = b.x + 0.5 + dx * u, z = b.z + 0.5 + dz * u;
      b.item.mesh.position.set(x,b.y+b.def.top+(b.type==='lift'?b.rise||0:u*Math.sin(b.obj.rotation.z)),z);
      b.item.mesh.rotation.y = -b.rot * Math.PI / 2;
    }
    // Production and collisions keep their normal tick rate. Distant visual updates are staggered.
    for (const b of this.buildings) {
      if(!b.def.utility&&b.type!=='lift'&&!b.gripped){
        if(!b.obj.visible)continue;
        if(this.pilot&&(b.x-this.pilot.x)**2+(b.z-this.pilot.z)**2>32**2&&(this.tick+b.id)%4)continue;
      }
      if(b.def.utility)utilities(this,b,dt,time);
      if(b.def.roof&&b.obj.visible){
        const dy=b.broken?-1.65:0;
        b.obj.position.y+=(b.y+dy-b.obj.position.y)*Math.min(1,dt*6);
      }
      if(b.def.industrial)industrialVisual(b,dt,time);
      if(b.def.automatic)animateFactory(b,dt,time,height);
      if(b.gripped&&b.def.automatic&&b.def.kind==='inserter'){
        const arm=b.obj.getObjectByName('transfer');
        if(b.swing<.48){
          if(b.held)arm.remove(b.held);
          b.gripped=null;b.held=null;
        }else if(!b.held){
          b.held=this.models.clone(ITEMS[b.gripped].model);
          b.held.position.set(b.def.reachTiles||1,-.24,0);arm.add(b.held);
        }
      }
      if(b.type==='kiste'&&b.obj.visible){
        const lid=b.obj.getObjectByName('lid');
        if(lid)lid.rotation.x=THREE.MathUtils.damp(lid.rotation.x,b.open?1.98:0,9,dt);
        if(b.open){
          const types=Object.keys(b.store).filter(k=>b.store[k]>0).slice(0,4);
          if(b.visibleStock!==types.join(',')){
            b.visibleStock=types.join(',');
            for(const o of b.displayItems||[])b.obj.remove(o);
            b.displayItems=types.map((t,i)=>{
              const o=this.models.clone(ITEMS[t].model);
              const size=new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
              o.scale.multiplyScalar(.3/Math.max(.001,size.x,size.y,size.z));
              o.position.set(i%2?.17:-.17,.405,i<2?-.16:.16);b.obj.add(o);return o;
            });
          }
        }
        for(const o of b.displayItems||[])o.visible=!!b.open;
      }
      if(b.type==='lift'){
        b.rise=3*(b.item?b.item.prog:(1-Math.cos(time*1.6))*.5);
        const car=b.obj.getObjectByName('car');if(car)car.position.y=.1+b.rise;
      }
      if (b.type === 'grillstelle' && b.working) { const spit = b.obj.getObjectByName('grill_spit'); if (spit) spit.rotation.x = time * 2; }
      if (b.type === 'dampfmaschine' && b.working) b.obj.getObjectByName('dampfmaschine_schwungrad')?.rotation.set(0, 0, -time * 3);
      if (b.type === 'greifarm') { b.swing = Math.max(0, (b.swing || 0) - dt * 1.6); const ry = Math.sin((1 - b.swing) * Math.PI) * Math.PI; for (const n of ['greifarm_drehteil', 'greifarm_arm_unten', 'greifarm_arm_oben']) { const o = b.obj.getObjectByName(n); if (o) o.rotation.y = ry; } }
      if (b.type === 'windrad') b.obj.getObjectByName('windrad_rotor')?.rotation.set(0, 0, time * 1.3);
      if (b.type === 'wasserrad') b.obj.getObjectByName('wasserrad_rad')?.rotation.set(0, 0, -time * 0.9);
      if(!b.obj.visible||!['meiler','lehmofen','eisenhuette','bronzeofen','glasofen','grillstelle'].includes(b.type))continue;
      const glow = b.obj.getObjectByName(b.type + '_glut') || b.obj.getObjectByName('lehmofen_glut');
      if (glow) glow.visible = b.working;
      const smoke = b.obj.getObjectByName('meiler_rauch');
      if (smoke) { smoke.visible = b.working; smoke.position.y = 0.0 + Math.sin(time) * 0.05; }
    }
  }

  // ---------------------------------------------------------------- save / load
  serialize() {
    return {
      buildings: this.buildings.map(b => ({ id: b.id, t: b.type, x: b.x, z: b.z, r: b.rot, kitT:b.kitT,dir:b.item?.dir,up:b.up,level:b.level,windowOpen:b.type==="schiebefenster"&&b.open,charge:b.charge,rule:b.rule,jobs:b.jobs,recipe:b.recipe, item: b.item?.type || null, prog:b.item?.prog||0,side:!!b.side, buf: b.buf, out: b.out, store: b.store, timer: b.timer, broken: !!b.broken })),
      wv: 3, nodes: this.nodes.map(n => n.amount>0&&this.saplings70.has(n)?[n.max-wood90(n.max,n.age70)+n.amount,0,n.age70]:[n.amount, Math.min(9999, Math.round(n.regrow))]),
    };
  }
  load(data) {
    this.loading=true;
    for (const b of [...this.buildings]) this.remove(b);
    for (const s of [...(data.buildings || [])].sort((a,b)=>Number(BUILDINGS[b.t].kind==="floor")-Number(BUILDINGS[a.t].kind==="floor"))) {
      const b = this.place(s.t, s.x, s.z, s.r, { id: s.id, kitT:s.kitT,up:s.up,level:s.level,open:s.windowOpen,charge:s.charge,rule:s.rule,jobs:s.jobs,recipe:s.recipe, buf: s.buf || {}, out: s.out || [], store: s.store || {}, timer: s.timer || 0, broken: !!s.broken });
      b.side=!!s.side;if (s.item) b.item = { type: s.item,dir:s.dir, prog: s.prog||0, mesh: this.itemMesh(s.item) };
    }
    this.loading=false;
    const done=new Set();
    for(const b of this.buildings)if(b.def.house&&!done.has(b))this.levelHouse(b.x,b.z,done);
    // a bigger island can put new trees where old buildings stand: clear them
    for (const b of this.buildings) for (const [tx, tz] of this.footprint(b.type, b.x, b.z)) { const n = this.nodeTiles.get(key(tx, tz)); if (n && n.obj) this.removeNode(n); }
    if (data.wv !== 3) return;   // node data from the smaller island does not match any more
    this.saplings70.clear();
    (data.nodes || []).forEach(([a, r,age], i) => { if (this.nodes[i]?.removed) return; const n = this.nodes[i]; if (!n) return; const was = n.amount; n.amount = a; n.regrow = r;this.resourceVersion++;if(a<=0)this.depleted.add(n);else this.depleted.delete(n);
      if(n.type==='baum'&&a>0){
        this.setTreeAge(n,age);
      }
      if(n.type!=='baum'&&a>0){n.obj.scale.y=n.baseScale*(.45+.55*a/n.max);n.obj.scale.x=n.baseScale*(.68+.32*a/n.max);}
      if (a <= 0 && was > 0) this.onDeplete(n, true); if (a > 0 && was <= 0) this.onRegrow(n); });
  }
}
