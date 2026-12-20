// The same accessible plan repeats on every level. The outer doors are lift landings.
export const rise=2.76;
export function storey(b,y){
 return Math.min(b.floors||0,Math.max(0,Math.floor((y-b.y+.24)/rise)))||0;
}
export const atCity=(w,x,z)=>w.cityTiles?.get(Math.floor(x)+','+Math.floor(z));
export function railing(w,p,x,z){
 const here=atCity(w,p.x,p.z)?.site;
 return !!here&&storey(here,p.y)>0&&atCity(w,x,z)?.site!==here;
}
export function rideFloor(w,p,by){
 const t=atCity(w,p.pos.x,p.pos.z);
 if(t?.k!=='D'||!t.site.floors||p.vehicle||!p.onGround)return false;
 const b=t.site,n=storey(b,p.pos.y)+by;
 if(!Number.isInteger(n)||n<0||n>b.floors)return false;
 p.pos.y=b.y+rise*n;p.vy=0;p.onGround=true;return true;
}
let panel;
export function liftPanel(w,p,hidden){
 const t=!hidden&&!p.vehicle&&atCity(w,p.pos.x,p.pos.z);
 if(!t?.site?.floors){if(panel)panel.hidden=true;return;}
 if(!panel){
   panel=document.createElement('div');panel.id='floor41';
   panel.innerHTML='<button aria-label="Abwärts">▼</button><b></b><button aria-label="Aufwärts">▲</button>';
   panel.onclick=e=>{if(e.target.tagName==='BUTTON')panel.take(e.target===panel.firstChild?-1:1);};
   panel.onpointerdown=e=>e.stopPropagation();document.body.append(panel);
 }
 if(panel.player!==p||panel.world!==w){
   panel.player=p;panel.world=w;panel.take=by=>rideFloor(w,p,by);
 }
 const b=t.site,n=storey(b,p.pos.y),available=t.k==='D';
 const key=[n,b.floors,available,p.onGround].join('/');
 panel.hidden=false;if(panel.dataset.state===key)return;panel.dataset.state=key;
 panel.children[1].textContent=(n?n+'. OG':'EG')+' / '+b.floors+(available?' · Lift':' · Lift an der Tür');
 panel.firstChild.disabled=!available||!p.onGround||!n;
 panel.lastChild.disabled=!available||!p.onGround||n===b.floors;
}
