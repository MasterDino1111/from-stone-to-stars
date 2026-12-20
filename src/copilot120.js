// Only the pilot simulates the flight. A passenger can hold a side thruster
// while explicitly invited. Stale commands expire even if a release packet is lost.
export function link120(coop){
 let offer=null,panel=null,timeout,timer,axis=0;
 function close(){
   clearTimeout(timeout);clearInterval(timer);panel?.remove();panel=null;offer=null;axis=0;
 }
 function start(){
   if(!offer)return;
   panel.innerHTML='<output>Navigation</output><button data-x="-1">◀ Links</button><button data-x="1">Rechts ▶</button><button data-close>Beenden</button>';
   const send=()=>coop.send('helm120',{kind:'axis',to:offer.from,session:offer.session,axis});
   for(const b of panel.querySelectorAll('[data-x]')){
     b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);axis=Number(b.dataset.x);send();};
     b.onpointerup=b.onlostpointercapture=b.onpointercancel=()=>{axis=0;send();};
   }
   panel.querySelector('[data-close]').onclick=()=>{axis=0;send();close();};
   timer=setInterval(()=>{if(axis)send();},130);send();
 }
 coop.on('helm120',p=>{
   if(p.to!==coop.id||!coop.peers.has(p.from)||typeof p.session!=='string')return;
   if(p.kind==='axis'){
     const a=coop.cockpit120;
     if(a&&a.to===p.from&&p.session===a.session&&[-1,0,1].includes(p.axis)){
       a.axis=p.axis;a.until=performance.now()+450;
     }
     return;
   }
   if(p.kind==='invite'&&!panel&&!coop.cockpit120){
     offer=p;panel=document.createElement('aside');panel.id='helm120';
     panel.innerHTML='<span></span><button>Navigation übernehmen</button><button>×</button>';
     panel.firstChild.textContent=coop.peers.get(p.from).name+' bittet um Landehilfe';
     panel.querySelector('button').onclick=start;panel.lastChild.onclick=close;
     document.body.append(panel);timeout=setTimeout(close,12000);
   }
   if(!offer||p.from!==offer.from||offer.session!==p.session)return;
   if(p.kind==='end')close();
   if(p.kind==='read'&&panel.querySelector('output')){
     panel.querySelector('output').textContent=Math.round(p.h)+' m Höhe · '+Number(p.x).toFixed(1)+' m Versatz · '+Number(p.u).toFixed(1)+' m/s seitlich';
     clearTimeout(timeout);timeout=setTimeout(close,3000);
   }
 });
}
export function invite120(coop,to){
 const a=coop.cockpit120={to,session:Math.random().toString(36).slice(2),until:0,last:0,axis:0};
 coop.send('helm120',{kind:'invite',to,session:a.session});
}
export function side120(coop,flight,now){
 const a=coop?.cockpit120;if(!a)return 0;
 if(!flight){
   coop.send('helm120',{kind:'end',to:a.to,session:a.session});delete coop.cockpit120;return 0;
 }
 if(now-a.last>=125){
   a.last=now;const {h,x,u}=flight;
   coop.send('helm120',{kind:'read',h,x,u,to:a.to,session:a.session});
 }
 return a.until>now?a.axis:0;
}
