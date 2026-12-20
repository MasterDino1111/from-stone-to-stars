// A 12 m plot is priced at its centre so moving within one plot cannot change its price.
export function quote90(id,d,w){
 const [a,b]=id.split(',').map(Number),x=a*12+6,z=b*12+6;
 let services=0,smog=0,roads=0;
 for(const site of d.sites){
   if(Math.hypot(site.x-x,site.z-z)>35)continue;
   if(site.kind!==0)services++;
   smog+=Math.max(0,site.pollution||0);
 }
 for(const r of w.buildings)if(r.type==='strasse'&&Math.hypot(r.x-x,r.z-z)<16)roads++;
 const value=Math.max(450,1000+Math.min(6,services)*120+Math.min(10,roads)*26-Math.round(smog*2));
 return {value,sale:Math.floor(value*.9),services,roads};
}
export function seek90(c,f){
 const q=c.wait90??=[];
 if(q.some(t=>t.i===f.i))return;
 delete f.work;delete f.job;delete f.reserved70;
 q.push(f);
}
export function rehouse90(c,b,taken,month){
 const q=c.wait90;if(!q?.length)return;
 const rate=f=>b.rents42?.[f.i]??b.ask;
 const index=q.findIndex(f=>!taken.has(f.i)&&rate(f)<=f.cash);
 if(index===-1)return;
 const [f]=q.splice(index,1);
 f.rent=rate(f);f.moved=month;f.joy=Math.max(f.joy,45);
 (b.families??=[]).push(f);return f;
}
export function wall90(part,x,z){
 const dx=x-part.dx,dz=z-part.dz;
 return {...part,shape:0,dx:Math.round((x+part.dx)/2),dz:Math.round((z+part.dz)/2),
   length:Math.round(Math.hypot(dx,dz)),angle:Math.round(Math.atan2(-dz,dx)*180/Math.PI)};
}
