import {routeDraw} from './expedition194.js';
import {drawNatural} from './map14.js';
import {cells,doors} from './mountain.js';
import {height} from './terrain.js';

// Reuse the streamed terrain instead of sampling a second, fixed world map.
const srgb=Uint8Array.from({length:1025},(_,i)=>Math.round(255*(i<4?12.92*i/1024:1.055*(i/1024)**(1/2.4)-.055)));
export function terrainPixels(chunk,img){
  const {position:p,color:c}=chunk.geometry.attributes;
  const w=img.width,stride=w+1;
  for(let z=0;z<w;z++)for(let x=0;x<w;x++){
    const i=x+z*stride,k=4*(x+z*w),h=p.getY(i);
    if(h<.05){
      const deep=Math.min(1,Math.max(0,-h/18));
      img.data[k]=48-deep*24;img.data[k+1]=147-deep*64;img.data[k+2]=174-deep*49;
    }else{
      const slope=p.getY(i+1)+p.getY(i+stride)-2*h;
      const light=1+Math.tanh(slope*1.35)*.34;
      for(let a=0;a<3;a++)img.data[k+a]=srgb[Math.min(1024,Math.max(0,Math.round(c.array[i*3+a]*1024)))]*light;
    }
    img.data[k+3]=255;
  }
}
export class Minimap {
  constructor(canvas) {
    this.c=canvas;this.g=canvas.getContext('2d');this.S=canvas.width;
    this.span=224;this.x=this.z=0;
    this.tiles=new WeakMap();this.pings=[];
  }
  toWorld(i,j){return [this.x+(i/this.S-.5)*this.span,this.z+(j/this.S-.5)*this.span]}
  toMap(x,z){return [((x-this.x)/this.span+.5)*this.S,((z-this.z)/this.span+.5)*this.S]}
  ground(terrain){
    const g=this.g,s=this.S/this.span;
    g.fillStyle='#243e47';g.fillRect(0,0,this.S,this.S);
    for(const chunk of terrain.children){
      const geo=chunk.geometry;
      if(!geo?.attributes.color)continue;
      const w=geo.parameters.widthSegments,half=geo.parameters.width/2;
      const {x,z}=chunk.position;
      if(Math.abs(x-this.x)>this.span/2+half||Math.abs(z-this.z)>this.span/2+half)continue;
      let tile=this.tiles.get(geo);
      if(!tile){
        const canvas=document.createElement('canvas');canvas.width=canvas.height=w;
        const ctx=canvas.getContext('2d');
        tile={canvas,ctx,img:ctx.createImageData(w,w)};this.tiles.set(geo,tile);
      }
      const rev=geo.attributes.color.version;
      if(tile.rev!==rev){
        terrainPixels(chunk,tile.img);tile.ctx.putImageData(tile.img,0,0);tile.rev=rev;
      }
      const [u,v]=this.toMap(x-half,z-half),[r,b]=this.toMap(x+half,z+half);
      g.drawImage(tile.canvas,Math.round(u),Math.round(v),Math.round(r)-Math.round(u),Math.round(b)-Math.round(v));
    }
    drawNatural(g,x=>this.S/2+(x-this.x)*s,z=>this.S/2+(z-this.z)*s,s);
  }
  marker(face){
    const g=this.g;
    g.save();g.translate(this.S/2,this.S/2);g.rotate(-face);
    g.lineWidth=2;g.strokeStyle='#102431';g.fillStyle='#ffffff';
    g.beginPath();g.arc(0,0,5.5,0,Math.PI*2);g.fill();g.stroke();
    g.fillStyle='#0c8f87';g.beginPath();g.arc(2,0,2.4,0,Math.PI*2);g.fill();g.restore();
  }
  ping(x, z, color = '#ff5a4a') { this.pings.push({ x, z, color, t: 12 }); }
  tunnels(player){
    const g=this.g,s=this.S/58;
    g.clearRect(0,0,this.S,this.S);g.save();g.translate(this.S/2,this.S/2);g.scale(s,s);
    g.fillStyle='#14212a';g.beginPath();g.arc(0,0,29,0,7);g.fill();g.clip();g.translate(96-player.pos.x,-player.pos.z);
    for(const [x,z,k] of cells)if(k===1){
      const h=height(x+.5,z+.5);
      g.fillStyle=h<1.5?'#507593':h<2.6?'#7499ac':h<3.7?'#99bac3':h<4.8?'#c3dbd2':'#fff2cd';
      g.fillRect(x-96,z,1.13,1.13);
    }
    g.fillStyle='#f9bd64';for(const d of doors)g.fillRect(d.x-98,d.z-1,4,2);
    g.fillStyle='#ff7457';g.fillRect(11.5,-6.5,3,3);
    g.fillStyle='#37b6ec';g.fillRect(-11,13,4,4);g.fillRect(10,-15,4,4);
    g.restore();this.marker(player.face);
  }
  draw(dt, { terrain,route,radius=112,fluids,world,player,face,peers,villagers,capsule,ruins }) {
    this.span=radius*2;this.x=player.x;this.z=player.z;
    const g = this.g, S = this.S;
    g.clearRect(0, 0, S, S); g.save();
    g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 1, 0, 7); g.clip();
    this.ground(terrain);
    fluids?.mapLava?.((x,z,heat)=>{
      if(Math.abs(x-this.x)>this.span/2||Math.abs(z-this.z)>this.span/2)return;
      const [u,v]=this.toMap(x,z);g.fillStyle=heat>.65?'#ff782d':'#aa3820';g.fillRect(u-.7,v-.7,1.5,1.5);
    });
    for (const b of world.buildings) { const [x, y] = this.toMap(b.x, b.z), s = b.def.size / this.span * S;
      g.fillStyle = b.broken ? '#ff4a3a' : b.def.kind === 'belt' ? '#d9b07a' : b.def.kind === 'house' ? '#e8d8b0' : '#f08a3c'; g.fillRect(x, y, Math.max(1.5, s), Math.max(1.5, s)); }
    if (ruins) {const [x,y]=this.toMap(ruins.x,ruins.z);g.fillStyle="#94efe0";g.beginPath();g.moveTo(x,y-5);g.lineTo(x+4,y);g.lineTo(x,y+5);g.lineTo(x-4,y);g.closePath();g.fill();}
    if (capsule) { const [x, y] = this.toMap(capsule.x, capsule.z); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    for (const v of villagers) { const [x, y] = this.toMap(v.pos.x, v.pos.z); g.fillStyle = '#ffe0a0'; g.fillRect(x - 1, y - 1, 2, 2); }
    routeDraw(g,route,x=>this.toMap(x,0)[0],z=>this.toMap(0,z)[1],true);
    if(this.destination){
      const [x,y]=this.toMap(this.destination.x,this.destination.z);
      g.beginPath();g.arc(x,y,5,0,Math.PI*2);g.fillStyle='#78ffe1';g.fill();g.strokeStyle='#112834';g.lineWidth=2;g.stroke();
    }
    for (const p of this.pings) { p.t -= dt; const [x, y] = this.toMap(p.x, p.z), r = 4 + (1 - (p.t % 1)) * 6;
      g.strokeStyle = p.color; g.lineWidth = 2; g.globalAlpha = Math.min(1, p.t / 2); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.globalAlpha = 1; }
    this.pings = this.pings.filter(p => p.t > 0);
    for (const p of peers || []) { if (!p.pos) continue; let [x, y] = this.toMap(p.pos.x, p.pos.z); const d=Math.hypot(x-S/2,y-S/2),out=d>S/2-7;
      if(out){const f=(S/2-7)/d;x=S/2+(x-S/2)*f;y=S/2+(y-S/2)*f}
      g.fillStyle = p.color || '#7fb7ff'; g.beginPath(); g.arc(x, y, out ? 3 : 4.5, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke();
      if (!out) { g.font = 'bold 9px system-ui'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#0b1b23'; g.strokeText(String(p.name || 'Freund').slice(0, 10), x, y - 7); g.fillStyle = '#fff'; g.fillText(String(p.name || 'Freund').slice(0, 10), x, y - 7); } }
    this.marker(face);
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 1, 0, 7); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '700 11px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('N', S / 2, 12);
  }
}
