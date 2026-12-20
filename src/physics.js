import * as CANNON from 'cannon-es';
import * as THREE from 'three';
import { height, riverDist, R } from './terrain.js';
import { ITEMS } from './data.js';

// Real rigid-body physics for loose items: they tumble, roll down slopes, bump into buildings and each other,
// float in water and drift with the river. The player pushes them and picks them up when close.
const SHAPES = {
  holz: () => new CANNON.Cylinder(0.17, 0.17, 0.9, 8),
  stein: () => new CANNON.Sphere(0.2),
  erz: () => new CANNON.Sphere(0.19),
  kohle: () => new CANNON.Sphere(0.17),
  kupfer: () => new CANNON.Box(new CANNON.Vec3(0.27, 0.08, 0.13)),
};

export class Physics {
  constructor(scene, models) {
    this.scene = scene; this.models = models;
    this.world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });
    // The dense Cannon matrix clears N² entries per tick, even for idle trees.
    this.world.collisionMatrix=new CANNON.ObjectCollisionMatrix();
    this.world.collisionMatrixPrevious=new CANNON.ObjectCollisionMatrix();
    this.cells=new Map();this.active=new Set();
    this.world.broadphase = new CANNON.SAPBroadphase(this.world); this.world.allowSleep = true;
    this.world.defaultContactMaterial.friction = 0.5; this.world.defaultContactMaterial.restitution = 0.25;
    // terrain heightfield (1 m grid)
    const H = Math.ceil(R + 4), S = H * 2, data = [];
    for (let i = 0; i <= S; i++) { const col = []; for (let j = 0; j <= S; j++) col.push(height(-H + i, H - j)); data.push(col); }
    const hf = new CANNON.Heightfield(data, { elementSize: 1 });
    this.hf = hf; this.hfH = H;
    const ground = new CANNON.Body({ mass: 0 }); ground.addShape(hf);
    ground.position.set(-H, 0, H); ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(ground);
    this.items = []; this.statics = new Map();
    this.player = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, shape: new CANNON.Sphere(0.4) });
    this.world.addBody(this.player);
    this.onSplash = () => {};
  }

  addStatic(key, x, y, z, hx, hy, hz) {
    const b = new CANNON.Body({ mass: 0, shape: new CANNON.Box(new CANNON.Vec3(hx, hy, hz)) });
    this.removeStatic(key);
    b.position.set(x,y,z);this.statics.set(key,b);b.cells=[];
    for(let i=Math.floor((x-hx)/5);i<=Math.floor((x+hx)/5);i++)
      for(let j=Math.floor((z-hz)/5);j<=Math.floor((z+hz)/5);j++){
        const cell=i+','+j;
        if(!this.cells.has(cell))this.cells.set(cell,new Set());
        this.cells.get(cell).add(b);b.cells.push(cell);
      }
  }
  removeStatic(key){
    const b=this.statics.get(key);if(!b)return;
    for(const k of b.cells){
      const cell=this.cells.get(k);cell.delete(b);if(!cell.size)this.cells.delete(k);
    }
    if(this.active.delete(b))this.world.removeBody(b);
    this.statics.delete(key);
  }
  nearbyStatics(dt){
    const next=new Set(),visited=new Set();
    for(const {body,magnet} of this.items){
      if(magnet)continue;
      const {x,z}=body.position,r=1+Math.min(10,dt*body.velocity.length());
      for(let i=Math.floor((x-r)/5);i<=Math.floor((x+r)/5);i++)
        for(let j=Math.floor((z-r)/5);j<=Math.floor((z+r)/5);j++){
          const k=i+','+j;if(visited.has(k))continue;visited.add(k);
          for(const b of this.cells.get(k)||[])next.add(b);
        }
    }
    for(const b of this.active)if(!next.has(b))this.world.removeBody(b);
    for(const b of next)if(!this.active.has(b))this.world.addBody(b);
    this.active=next;
  }

  spawn(type, pos, vel = null, spin = true) {
    const body = new CANNON.Body({ mass: type === 'holz' ? 3 : 2, shape: (SHAPES[type] || (() => new CANNON.Sphere(0.18)))(), linearDamping: 0.05, angularDamping: 0.2, sleepSpeedLimit: 0.15, sleepTimeLimit: 1 });
    body.position.set(pos.x, pos.y, pos.z);
    if (type === 'holz') body.quaternion.setFromEuler(0, Math.random() * 6.28, Math.PI / 2);
    if (vel) body.velocity.set(vel.x, vel.y, vel.z);
    if (spin) body.angularVelocity.set((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    this.world.addBody(body);
    const mesh = this.models.clone(ITEMS[type].model); mesh.scale.setScalar(1.3);
    const holder = new THREE.Group(); holder.add(mesh);
    // align visual with physics shape centre
    if (type === 'holz') { mesh.rotation.set(0, 0, Math.PI / 2); mesh.position.set(0.18, 0, 0); }
    else mesh.position.y = { stein: -0.14, erz: -0.13, kohle: -0.1, kupfer: -0.07 }[type] ?? -0.12;
    this.scene.add(holder);
    const it = { type, body, mesh: holder, age: 0, wet: false };
    this.items.push(it);
    return it;
  }
  remove(it) { this.world.removeBody(it.body); this.scene.remove(it.mesh); this.items = this.items.filter(o => o !== it); }

  step(dt, playerPos, collect) {
    if(!this.items.length){if(this.active.size)this.nearbyStatics(dt);return;}
    this.player.position.set(playerPos.x, playerPos.y + 0.45, playerPos.z);
    for (const it of this.items) {
      const b = it.body, p = b.position;
      if(it.grip){
        b.wakeUp();
        const pull=new CANNON.Vec3(it.grip.x-p.x,it.grip.y-p.y,it.grip.z-p.z);
        pull.scale(14,pull);if(pull.length()>8)pull.scale(8/pull.length(),pull);
        b.velocity.copy(pull);b.angularVelocity.scale(Math.exp(-dt*2.8),b.angularVelocity);
        continue;
      }
      it.age += dt;
      if(Math.max(Math.abs(p.x),Math.abs(p.z))>R+3){
        const floor=height(p.x,p.z)+.17;
        if(p.y<floor){p.y=floor;b.velocity.y=Math.max(0,-b.velocity.y*.25);b.velocity.x*=.93;b.velocity.z*=.93;}
      }
      // buoyancy and river drift
      if (p.y < 0.05 && height(p.x, p.z) < 0.02) {
        const sub = Math.min(1, (0.05 - p.y) / 0.3);
        b.applyForce(new CANNON.Vec3(0, 9.82 * b.mass * (0.6 + sub * 1.3), 0));
        b.velocity.scale(0.97, b.velocity);
        if (riverDist(p.x, p.z) < 3) b.applyForce(new CANNON.Vec3(0, 0, 4 * b.mass));
        b.wakeUp();
        if (!it.wet) { it.wet = true; this.onSplash(p.x, p.z, Math.min(1.5, Math.abs(b.velocity.y) / 4)); }
      } else if (p.y > 0.3) it.wet = false;
      if (p.y < -5 && p.y < height(p.x,p.z)-3) { this.remove(it); continue; }
      // pickup: magnet when the player is close and the item has settled a bit
      const dx = playerPos.x - p.x, dz = playerPos.z - p.z, dy = playerPos.y + 0.8 - p.y, d = Math.hypot(dx, dy, dz);
      if (it.age > 0.7 && (d < 2.6 || it.magnet)) {
        it.magnet = true; b.collisionResponse = false; b.type = CANNON.Body.KINEMATIC;
        const sp = Math.min(12, 4 + it.age * 2); b.velocity.set(dx / d * sp, dy / d * sp, dz / d * sp);
        if (d < 0.9) { collect(it.type, p); this.remove(it); continue; }
      }
    }
    this.nearbyStatics(dt);
    this.world.step(1 / 60, dt, 3);
    for (const it of this.items) { it.mesh.position.copy(it.body.position); it.mesh.quaternion.copy(it.body.quaternion); }
  }
}
