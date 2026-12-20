// Independent definitions keep the workshop, research and model catalogue in sync.
export const machines={
 crafter:['🧰','Crafter',{eisen:5,kupfer:4,glas:2},'Mit E ein erforschtes Rezept wählen. Nimmt Zutaten vom Band und gibt fertige Ware vorne aus.',{kind:'crafter',input:{eisen:1,kupfer:1},makes:'ersatzteil',time:5,program:true}],
 drohnenport:['🚁','Drohnenhafen',{eisen:8,chip:2,kupfer:6},'Per E oder Band beladen. Die Drohne fliegt passende Ware zu Maschinen in 18 Feldern Umkreis.',{kind:'storage',dispatch:true,elec:true,radius:18,time:.55,mobile:true}],
 sammelbot:['🤖','Roboterdepot',{eisen:6,chip:1,glas:3},'Der Roboter sammelt lose Ware innerhalb von 9 Feldern. Vorne ein Band oder eine Kiste anschliessen.',{kind:'storage',bot:true,elec:true,radius:9,time:.5,mobile:true}],
 vorratslager:['📦','Vorratslager',{holz:10,stein:4},'Hält je 10 Stück zurück. Schickt Überschuss in Pfeilrichtung weiter. E leert das Lager.',{kind:'storage',reserve:10,time:.55}],
 langarm:['↔','Langarmgreifer',{eisen:4,kupfer:2},'Greift zwei Felder hinter sich und legt zwei Felder vor sich ab. Überquert dabei andere Bänder.',{kind:'inserter',reachTiles:2,time:1.35}],
 blitzarm:['⏩','Schnellgreifer',{eisen:3,kupfer:4,chip:1},'Elektrisch. Transportiert bis zu drei Teile pro Sekunde von hinten nach vorne.',{kind:'inserter',elec:true,time:1/3}],
 verteillager:['🔀','Verteillager',{eisen:6,kupfer:4,chip:1},'Mit Strom direkt an Maschinen im Umkreis von 5 Feldern liefern. Leere Eingänge zuerst. Per Band befüllen, E leert das Lager.',{kind:'storage',dispatch:true,elec:true,radius:5,time:.4}],
 wartung:['🛠','Wartungsstation',{eisen:6,kupfer:4,glas:2},'Repariert alle 3 Sekunden einen Defekt in 8 Feldern Entfernung. Verbraucht 1 Ersatzteil. Per Band oder E befüllen.',{kind:'service',elec:true,radius:8,time:3,input:{ersatzteil:1}}],
 teilepresse:['⚙️','Ersatzteilpresse',{eisen:5,bronze:3},'Presst aus 1 Eisen und 1 Kupfer ein Ersatzteil für die Wartungsstation.',{kind:'crafter',input:{eisen:1,kupfer:1},makes:'ersatzteil',time:5}],
 induktion:['🧲','Induktionsofen',{eisen:8,kupfer:6,chip:1},'Strom ersetzt Holzkohle. Aus 2 Eisenerz wird in 4 Sekunden 1 Eisen.',{kind:'crafter',elec:true,input:{eisenerz:2},makes:'eisen',time:4}],
 kupferofen:['⚡','Elektroschmelze',{eisen:5,kupfer:4,glas:2},'Schmilzt mit Strom alle 3 Sekunden 1 Erz zu 1 Kupfer.',{kind:'crafter',elec:true,input:{erz:1},makes:'kupfer',time:3}],
 glaswanne:['🧪','Elektroglasofen',{eisen:4,glas:4,kupfer:3},'Schmilzt mit Strom alle 4 Sekunden 2 Sand zu 1 Glas.',{kind:'crafter',elec:true,input:{sand:2},makes:'glas',time:4}],
 gewaechshaus:['🌱','Gewächshaus',{glas:6,kupfer:4,holz:8},'Mit Pflanzenlicht alle 6 Sekunden 1 Nahrung, auch im Winter. Liefert direkt aufs Band.',{kind:'producer',elec:true,makes:'nahrung',time:6}],
};

export function serviceTarget(world,b){
 let best=null,distance=b.def.radius;
 for(const other of world.buildings){
   if(other===b||!other.broken)continue;
   const r=Math.hypot(other.x+other.def.size/2-b.x-.5,other.z+other.def.size/2-b.z-.5);
   if(r<=distance){best=other;distance=r;}
 }
 return best;
}

// Send one item per pulse. Check the receiving slot before subtracting stock.
export function dispatch(world,b){
 const keys=Object.keys(b.store),reserve=b.def.reserve||0;
 for(let i=0;i<keys.length;i++){
   const j=((b.cursor||0)+i)%keys.length,t=keys[j];
   if(!(b.store[t]>reserve))continue;
   if(b.def.dispatch){
     let dst=null,lowest=Infinity,next=0;
     const buildings=world.buildings;
     for(let offset=0;offset<buildings.length;offset++){
       const index=((b.nextTarget||0)+offset)%buildings.length,m=buildings[index];
       const need=m.def.input?.[t];
       if(!need||m.broken||m.flooded||!world.accepts(m,t))continue;
       if(Math.hypot(m.x+m.def.size/2-b.x-.5,m.z+m.def.size/2-b.z-.5)>b.def.radius)continue;
       if(m.def.elec&&!world.hasElec(m))continue;
       const supply=(m.buf[t]||0)/need;
       if(supply<lowest){lowest=supply;dst=m;next=index+1;if(!supply)break;}
     }
     if(!dst)continue;
     b.nextTarget=next;
     if(b.def.mobile){
       startTrip(b,t,dst.x+dst.def.size/2,dst.z+dst.def.size/2,dst.y+1,dst.id);
       b.cursor=(j+1)%keys.length;return true;
     }
     world.insert(dst,t);
   }else if(!world.push(b,t))continue;
   b.store[t]--;b.cursor=(j+1)%keys.length;return true;
 }
 return false;
}

export const recipes=['teilepresse','meiler','lehmofen','glasofen','bronzeofen','eisenhuette','grillstelle','chipfabrik','steinbrecher','goldsieb','chemielabor'];

function startTrip(b,item,x,z,y,dst){
 const dx=x-b.x-.5,dz=z-b.z-.5;
 b.trip={item,dx,dz,dy:y-b.y,dst,progress:0,duration:Math.max(.7,Math.hypot(dx,dz)/(b.def.bot?3.3:7))};
}
function collectNearby(b,physics){
 let best=null,r=b.def.radius;
 for(const it of physics?.items||[]){
   const p=it.body.position,d=Math.hypot(p.x-b.x-.5,p.z-b.z-.5);
   if(!it.magnet&&it.age>.65&&d<=r&&Math.abs(p.y-b.y)<4){best=it;r=d;}
 }
 if(!best)return;
 const p=best.body.position;
 b.pickup=best;
 startTrip(b,best.type,p.x,p.z,p.y,null);
}

// Stock remains in the source until arrival so a full input, a save or a demolition cannot lose cargo.
export function runLogistics(world,b,dt,halt){
 const d=b.def;
 b.working=false;
 if(halt||world.remote)return;
 if(b.trip){
   const t=b.trip;
   b.working=true;
   const old=t.progress;t.progress+=dt/t.duration;
   if(old<1&&t.progress>=1){
     t.missed=true;
     if(d.bot&&t.route){
       const other=world.byId(t.dst),src=t.route===2?other:b,dst=t.route===2?b:other;
       if(other&&!other.flooded&&!other.broken&&world.accepts(dst,t.item)&&world.takeFrom(src,k=>k===t.item)){
         world.insert(dst,t.item,src.rot);t.missed=false;
       }
     }else if(d.bot){
       const it=b.pickup;
       if(it&&!it.magnet&&world.physics?.items.includes(it)){
         const p=it.body.position;
         if(Math.hypot(p.x-b.x-.5-t.dx,p.z-b.z-.5-t.dz)<1.2){
           world.physics.remove(it);world.insert(b,it.type);t.missed=false;
         }
       }
       b.pickup=null;
     }else{
       const dst=world.byId(t.dst);
       if(dst&&!dst.broken&&!dst.flooded&&dst.def.input?.[t.item]&&b.store[t.item]>0&&world.accepts(dst,t.item)){
         world.insert(dst,t.item);b.store[t.item]--;t.missed=false;
       }
     }
   }
   if(t.progress>=2)b.trip=null;
   return;
 }
 b.timer+=dt;
 if(b.timer<d.time)return;
 b.timer%=d.time;
 if(d.kind==='service'){
   if(!b.buf.ersatzteil)return;
   const target=serviceTarget(world,b);
   if(!target)return;
   b.buf.ersatzteil--;target.broken=false;b.working=true;
   world.onRepair?.(target);
 }else{
   b.working=dispatch(world,b);
   if(d.bot)collectNearby(b,world.physics);
 }
 if(b.working||b.trip)b.flash=.45;
}

export function animateFactory(b,dt,time,ground){
 if(!b.obj.visible)return;
 const part=k=>b.obj.getObjectByName(k);
 b.flash=Math.max(0,(b.flash||0)-dt);
 if(['werk_rohbau','werk_lackiert','werk_fahrzelle','werk_montageauto','werk_pruefwagen'].includes(b.type)){
   const phase=b.timer/b.def.time;
   part('bridge120').position.x=.33*Math.sin(phase*Math.PI*4);
   part('volt120').visible=!!(b.working||b.timer||b.out.length);
   part('scan120').visible=!!b.working;
   return;
 }
 if(b.type==='werk_zuschnitt'){
   const p=b.timer/b.def.time;
   part('gantry').position.x=.26*Math.sin(6*Math.PI*p);
   for(const id of ['nozzle','beam','spark'])part(id).position.z=.44*(p-.5);
   part('beam').visible=part('spark').visible=!!b.working;
   return;
 }
 if(b.type==='werk_nabe'){
   if(b.working)part('spindle').rotation.x+=dt*10;
   part('tool').position.x=.14*Math.cos(b.timer/b.def.time*2*Math.PI);return;
 }
 if(b.type==='werk_leichtbau'){
   const a=2*Math.PI*b.timer/b.def.time;
   part('welder').rotation.y=.43*Math.cos(a);
   part('arc').visible=!!b.working&&Math.sin(time*30)>-.64;return;
 }
 if(b.def.category&&b.working&&b.type!=='werk_winkel')part('shaft').rotation.y+=dt*3;
 const lit=part('working');if(lit)lit.visible=!!(b.working||b.flash||b.trip);
 if(b.def.mobile){
   const t=b.trip,v=part('carrier'),u=t?Math.max(0,1-Math.abs(1-t.progress)):0;
   const a=b.rot*Math.PI/2,c=Math.cos(a),s=Math.sin(a),x=(t?.dx||0)*u,z=(t?.dz||0)*u;
   const y=b.def.bot?(t?ground(b.x+.5+x,b.z+.5+z)-b.y+.29:.48):.7+(t?.dy||0)*u+Math.min(1,u*5)*3.5+.045*Math.sin(time*5);
   v.position.set(x*c+z*s,y,z*c-x*s);
   v.rotation.y=t?a-Math.atan2(t.dz,t.dx)+(t.progress>1?Math.PI:0):0;
   part('cargo').visible=!!t&&(b.def.bot&&t.route!==3?t.progress>=1&&!t.missed:t.progress<1||t.missed);
   for(const rotor of v.children)if(rotor.name==='rotor')rotor.rotation.y=time*32;
 }
 if(b.def.kind==='inserter'){
   b.swing=Math.max(0,(b.swing||0)-dt/b.def.time);
   const arm=part('transfer');
   arm.rotation.y=Math.PI*(.5-.5*Math.cos(2*Math.PI*b.swing));
   arm.rotation.z=-.15*Math.cos(4*Math.PI*b.swing);
   arm.position.y=1.02+.28*Math.abs(Math.sin(Math.PI*2*b.swing));
 }
 const radar=part('radar');if(radar&&lit.visible)radar.rotation.y+=dt*5;
 const piston=part('piston');if(piston)piston.position.y=b.working?.73+.22*Math.cos(b.timer/b.def.time*2*Math.PI):.88;
}
