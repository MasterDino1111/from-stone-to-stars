import {atlasTone} from './climate15.js';
import {earth,local} from './geo13.js';
import {drawNatural} from './map14.js';
import {cells,doors} from './mountain.js';
import { height, riverDist, R } from './terrain.js';

// Minimap: terrain painted once, then buildings, resources, players, villagers and pings on top.
const NODE_COL = { baum: '#3f7a3a', fels: '#b8b2a6', erz: '#d9824a', sand: '#f2e2b0', zinn: '#9fc0e0', magnetit: '#a0503a' };
export class Minimap {
  constructor(canvas) {
    this.c = canvas; this.g = canvas.getContext('2d'); this.S = canvas.width; this.span = (R + 4) * 2;
    this.base = document.createElement('canvas'); this.base.width = this.base.height = this.S;
    const b = this.base.getContext('2d'), img = b.createImageData(this.S, this.S);
    for (let j = 0; j < this.S; j++) for (let i = 0; i < this.S; i++) {
      const [x, z] = this.toWorld(i, j), h = height(x, z), k = (j * this.S + i) * 4;
      let c;
      if(earth.origin)c=atlasTone(...local(x,z),h);
      else if (h < -0.2) c = riverDist(x, z) < 3.5 ? [70, 140, 170] : [40, 100, 150];
      else if (h < 0.05) c = [80, 160, 190];
      else if (h < 0.35) c = [222, 204, 152];
      else if (h > 3.6) c = [150, 146, 138];
      else { const t = Math.min(1, h / 3.6); c = [110 - t * 20, 150 - t * 20, 80 - t * 10]; }
      img.data.set([c[0], c[1], c[2], 255], k);
    }
    b.putImageData(img, 0, 0);
    drawNatural(b,x=>this.toMap(x,0)[0],z=>this.toMap(0,z)[1],this.S/this.span);
    this.pings = [];
  }
  toWorld(i, j) { return [(i / this.S - 0.5) * this.span, (j / this.S - 0.5) * this.span]; }
  toMap(x, z) { return [(x / this.span + 0.5) * this.S, (z / this.span + 0.5) * this.S]; }
  ping(x, z, color = '#ff5a4a') { this.pings.push({ x, z, color, t: 12 }); }
  tunnels(player){
    const g=this.g,s=this.S/58;
    g.clearRect(0,0,this.S,this.S);g.save();g.translate(this.S/2,this.S/2);g.scale(s,s);
    g.fillStyle='#14212a';g.beginPath();g.arc(0,0,29,0,7);g.fill();
    for(const [x,z,k] of cells)if(k===1){
      const h=height(x+.5,z+.5);
      g.fillStyle=h<1.5?'#507593':h<2.6?'#7499ac':h<3.7?'#99bac3':h<4.8?'#c3dbd2':'#fff2cd';
      g.fillRect(x-96,z,1.13,1.13);
    }
    g.fillStyle='#f9bd64';for(const d of doors)g.fillRect(d.x-98,d.z-1,4,2);
    g.fillStyle='#ff7457';g.fillRect(11.5,-6.5,3,3);
    g.fillStyle='#37b6ec';g.fillRect(-11,13,4,4);g.fillRect(10,-15,4,4);
    g.translate(player.pos.x-96,player.pos.z);g.rotate(-player.face);g.fillStyle='#3bfbda';g.strokeStyle='#032627';g.lineWidth=.45;
    g.beginPath();g.moveTo(2,0);g.lineTo(-1.5,1.3);g.lineTo(-1.5,-1.3);g.closePath();g.fill();g.stroke();g.restore();
  }
  draw(dt, { world, player, face, peers, villagers, capsule, ruins }) {
    const g = this.g, S = this.S;
    g.clearRect(0, 0, S, S); g.save();
    g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 1, 0, 7); g.clip();
    if(!this.resources||world.resourceVersion!==this.revision){
      this.resources??=this.base.cloneNode();
      const layer=this.resources.getContext('2d');
      layer.drawImage(this.base,0,0);
      for(const n of world.nodes){
        if(n.map14||n.amount<=0)continue;
        const [x,y]=this.toMap(n.x+.5,n.z+.5),w=n.type==='baum'?2:3;
        layer.fillStyle=NODE_COL[n.type]||'#fff';layer.fillRect(x-1,y-1,w,w);
      }
      this.revision=world.resourceVersion;
    }
    g.drawImage(this.resources,0,0);
    for (const b of world.buildings) { const [x, y] = this.toMap(b.x, b.z), s = b.def.size / this.span * S;
      g.fillStyle = b.broken ? '#ff4a3a' : b.def.kind === 'belt' ? '#d9b07a' : b.def.kind === 'house' ? '#e8d8b0' : '#f08a3c'; g.fillRect(x, y, Math.max(1.5, s), Math.max(1.5, s)); }
    for(const [x,z,c] of [[-89,-24,'#64ffe6'],[37,88,'#ff8032']]){
      const [u,v]=this.toMap(x,z);g.fillStyle=c;g.strokeStyle='#1d2334';g.beginPath();g.moveTo(u,v-6);g.lineTo(u+5,v+4);g.lineTo(u-5,v+4);g.closePath();g.fill();g.stroke();
    }
    if (ruins) {const [x,y]=this.toMap(ruins.x,ruins.z);g.fillStyle="#94efe0";g.beginPath();g.moveTo(x,y-5);g.lineTo(x+4,y);g.lineTo(x,y+5);g.lineTo(x-4,y);g.closePath();g.fill();}
    if (capsule) { const [x, y] = this.toMap(capsule.x, capsule.z); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    for (const v of villagers) { const [x, y] = this.toMap(v.pos.x, v.pos.z); g.fillStyle = '#ffe0a0'; g.fillRect(x - 1, y - 1, 2, 2); }
    if(this.destination){
      const [x,y]=this.toMap(this.destination.x,this.destination.z);
      g.beginPath();g.arc(x,y,5,0,Math.PI*2);g.fillStyle='#78ffe1';g.fill();g.strokeStyle='#112834';g.lineWidth=2;g.stroke();
    }
    for (const p of this.pings) { p.t -= dt; const [x, y] = this.toMap(p.x, p.z), r = 4 + (1 - (p.t % 1)) * 6;
      g.strokeStyle = p.color; g.lineWidth = 2; g.globalAlpha = Math.min(1, p.t / 2); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.globalAlpha = 1; }
    this.pings = this.pings.filter(p => p.t > 0);
    for (const p of peers || []) { if (!p.pos) continue; let [x, y] = this.toMap(p.pos.x, p.pos.z); const W = g.canvas.width, Hh = g.canvas.height, out = x < 6 || y < 6 || x > W - 6 || y > Hh - 6; x = Math.max(6, Math.min(W - 6, x)); y = Math.max(6, Math.min(Hh - 6, y));
      g.fillStyle = p.color || '#7fb7ff'; g.beginPath(); g.arc(x, y, out ? 3 : 4.5, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke();
      if (!out) { g.font = 'bold 9px system-ui'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#0b1b23'; g.strokeText(String(p.name || 'Freund').slice(0, 10), x, y - 7); g.fillStyle = '#fff'; g.fillText(String(p.name || 'Freund').slice(0, 10), x, y - 7); } }
    // me: arrow
    const [px, py] = this.toMap(player.x, player.z);
    g.translate(px, py); g.rotate(-face); g.fillStyle = '#ffffff'; g.strokeStyle = '#11151d'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(7, 0); g.lineTo(-5, 4.5); g.lineTo(-2.5, 0); g.lineTo(-5, -4.5); g.closePath(); g.fill(); g.stroke();
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 1, 0, 7); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '700 11px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('N', S / 2, 12);
  }
}
