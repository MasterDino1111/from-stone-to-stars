import {chipPrograms} from './research36.js';
import {ITEMS} from './data.js';
import {draft,contour,examples,parts,part,mats,inspect,run,cleanPlan,workshopState,handleStudio} from './invent.js';
import {preview} from './rig.js';
import './studio.css';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const button=(key,text)=>'<button data-do="'+key+'">'+esc(text)+'</button>';
const select=(id,obj,v)=>'<select id="iv-'+id+'">'+Object.entries(obj).map(([k,t])=>'<option value="'+esc(k)+'" '+(String(v)===k?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>';
const options=keys=>Object.fromEntries(keys.map(k=>[k,ITEMS[k].name]));
const number=(k,name,v,min,max)=>'<label>'+name+'<input id="iv-'+k+'" type="number" min="'+min+'" max="'+max+'" value="'+v+'"></label>';
const partsList=Object.fromEntries(Object.entries(parts).map(([k,v])=>[k,v[0]]));
const demo='IN A TASTE\nEQ B A 1\nSKIP B\nADD C C 1\nEQ B A 2\nSKIP B\nADD C C 7\nMOD C C 8\nMOD D T 8\nCLR\nPIX C 7 1\nPIX E D 1\nEQ F D 7\nEQ G C E\nAND H G F\nSKIP H\nADD A A 1\nSKIP F\nADD E E 3\nMOD E E 8\nOUT H';
const drafts=new WeakMap();
export function studio({state,b,commit,guest,build}){
 if(document.getElementById('studio'))return;
 const el=document.createElement('dialog');el.id='studio';
 const store=workshopState(state),unit=()=>store.units[b?.id],initial=unit()?.plan||drafts.get(store)||store.plans[0]||draft();
 let plan=structuredClone(initial),tab=0,i=0,vm={},press=0,view,worker,history=[],tick,stamp=0,closing=false;
 el.innerHTML='<header><b>✦ &nbsp; LUMA</b> Erfinderstudio <span>F7</span>'+button('exit','Schliessen ×')+'</header><div class="isplit"><section><div class="viewport"></div><div class="iplay">'+button('pause','Animation ⏯')+' Ziehen zum Drehen · Mausrad zum Zoomen</div><div class="metrics"></div><div id="iv-info" role="status"></div></section><aside><nav>'+['Entwurf','Rechner','Prüfstand','Baupläne'].map((t,j)=>button('tab'+j,t)).join('')+'</nav><article></article></aside></div>';
 document.body.append(el);el.showModal();
 const q=s=>el.querySelector(s),get=k=>q('#iv-'+k),val=k=>get(k)?.value;
 const msg=t=>get('info').textContent=t;
 function dispose(){if(closing)return;closing=true;try{drafts.set(store,cleanPlan(plan));}catch{}worker?.terminate();clearInterval(tick);view?.dispose();el.close();el.remove();}
 el.onclose=dispose;
 try{view=preview(q('.viewport'));}catch{msg('3D-Vorschau auf diesem Gerät nicht verfügbar.');}
 function record(){history.push(structuredClone(plan));if(history.length>32)history.shift();}
 function apply(cmd,more={}){
   if(guest)throw Error('Nur der Host kann Änderungen speichern.');
   const error=handleStudio(state,b,{cmd,plan,...more});if(error)throw Error(error);commit();
 }
 function validate(){
   const a=inspect(plan);q('.metrics').innerHTML=[['Masse',a.kg.toFixed(1)+' kg'],['Drehzahl',a.motors?a.rpm.toFixed(0)+' / min':'Passiv'],['Last',a.need.toFixed(1)+' / '+a.available.toFixed(0)],['Teile',plan.parts.length+' / 48']].map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join('');
   if(a.fault)msg(a.fault);
   return a;
 }
 function profile(o){
   const canvas=get('profile'),ctx=canvas.getContext('2d');
   function paint(){
     ctx.clearRect(0,0,240,240);
     const pts=contour(o).map(([x,y])=>[120+x*220,120-y*220]);
     ctx.strokeStyle='#43606c';
     for(const pt of pts){ctx.beginPath();ctx.moveTo(120,120);ctx.lineTo(...pt);ctx.stroke();}
     ctx.beginPath();for(const pt of pts)ctx.lineTo(...pt);ctx.closePath();
     ctx.fillStyle='#24bca966';ctx.fill();ctx.strokeStyle='#8fe8cd';ctx.stroke();
     ctx.fillStyle='#ffc757';for(const [x,y] of pts)ctx.fillRect(x-4,y-4,8,8);
   }
   function edit(e){
     const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*240/r.width-120,y=120-(e.clientY-r.top)*240/r.height;
     const j=(Math.round(Math.atan2(y,x)*6/Math.PI)+12)%12;
     o.outline[j]=Math.min(100,Math.max(10,Math.round(Math.hypot(x,y)/1.1)));paint();
   }
   canvas.onpointerdown=e=>{record();canvas.setPointerCapture(e.pointerId);edit(e);};
   canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))edit(e);};
   canvas.onlostpointercapture=()=>{try{msg('');validate();view?.set(plan,i);}catch(e){msg(e.message);}};
   paint();
 }
 function render(){
   stamp++;const o=plan.parts[i],article=q('article');msg('');
   [...q('nav').children].forEach((n,j)=>n.classList.toggle('sel',j===tab));
   let a;try{a=validate();view?.set(plan,i);}catch(e){msg(e.message);}
   if(tab===0){
     const parent=Object.fromEntries([[-1,'Grundplatte'],...plan.parts.slice(0,i).map((p,j)=>[j,(j+1)+' · '+partsList[p.kind]])]);
     article.innerHTML='<h2>Mechanik</h2><div class="iline">'+select('new',Object.keys(examples),0)+button('new','Vorlage laden')+button('undo','↶')+'</div>'+
     '<p>Alle Masse in Millimetern. Wähle das Bezugsteil für die Verbindung und stelle die Achse ein.</p><div class="iline">'+select('item',plan.parts.map((p,j)=>(j+1)+' · '+partsList[p.kind]),i)+button('add','+ Teil')+button('copy','Kopie')+button('remove','−')+'</div>'+
     '<div class="igrid"><label>Bauteil'+select('kind',partsList,o.kind)+'</label><label>Werkstoff'+select('mat',options(mats),o.mat)+'</label><label>Bezugsteil'+select('parent',parent,o.parent)+'</label><label>Verbindung'+select('join',{fest:'Verschraubt',schweiss:'Verschweisst',dreh:'Drehgelenk',hub:'Schubgelenk'},o.join)+'</label><label>Achse'+select('axis',['X','Y','Z'],o.axis)+'</label>'+number('angle','Winkel °',o.angle,-360,360)+'</div>'+
     '<div class="igrid three">'+['x','y','z','w','h','d'].map((k,j)=>number(k,['X','Y','Z','Breite','Höhe','Tiefe'][j],o[k],j<3?-1000:10,1000)).join('')+'</div>'+
     (o.kind==='profil'?'<p>Ziehe die zwölf Eckpunkte. Die Tiefe bestimmt die Stärke des Profils.</p><canvas width="240" height="240" id="iv-profile" style="display:block;max-width:100%;touch-action:none;margin:auto;background:#0c202e"></canvas>':'')+
     (['block','profil'].includes(o.kind)?number('bore','Zentrale Bohrung · % der Achsen',o.bore||0,0,80):'')+
     (o.kind==='rad'?number('teeth','Zähne',o.teeth,6,64):'')+
     '<p>Verbinde zwei Räder als Bezugsteil und Kind für eine Übersetzung. Ein Motor mit Greifer oder Magnet transportiert die gewählte Ware von hinten nach vorne.</p>'+button('tab2','Zum Prüfstand →');
     if(o.kind==='profil')profile(o);
   }else if(tab===1){
     article.innerHTML='<h2>Mikrorechner · 4 Hz</h2><p>Für den Einsatz einen Rechner einbauen. Register A–H speichern Zahlen, T ist der Takt. Kanal 0–15 verbindet Maschinen.</p>'+
     '<details open><summary>LUMA OS · Programme und Blöcke</summary><div class="iline">'+select('program',Object.keys(chipPrograms),0)+button('boot','Starten')+button('empty','Leeren')+'</div><div class="iline">'+['Licht lesen','Bewegung lesen','Wert umkehren','Motor schalten','Pixel setzen','Wert senden','In RAM speichern','Aus RAM laden','Ware holen','Ware liefern'].map((k,j)=>button('block'+j,k)).join('')+'</div><p>Die Blöcke arbeiten mit Register A. LOAD A 0 liest Speicherzelle 0. STORE 0 A speichert A. 32 Speicherzellen stehen zur Verfügung.</p></details>'+
     '<div class="iline">'+button('demo','Spiel laden')+button('reset','Neustart')+button('left','◀')+button('right','▶')+'</div><div class="iedit"><textarea id="iv-code" spellcheck="false" maxlength="1300">'+esc(plan.code)+'</textarea><div><div class="iled">'+'<i></i>'.repeat(64)+'</div>'+number('channel','Funkkanal',plan.channel,0,15)+'</div></div><output id="iv-register"></output>'+
     '<details><summary>Befehle & Spielregeln</summary><p>Fange den fallenden Punkt mit ◀ und ▶. Bei einem Treffer leuchtet der Ausgang für einen Takt.</p><p>IN A HINTEN liest die Eingangsmenge. Weitere Eingänge sind VORNE, REGEN, LICHT, TEMP, FUNK, TASTE. SET A 4 setzt A. ADD B A 1 addiert. SUB, MUL, MOD, AND, OR, XOR, EQ und GT folgen demselben Muster. NOT B A kehrt den Wahrheitswert um. SKIP B überspringt bei null eine Zeile. CLR löscht die Anzeige. PIX X Y W setzt einen Punkt auf dem 8×8-Feld. OUT A schaltet den Motor. SEND A sendet A im gewählten Kanal. Roboterzelle benötigt rechts vom Ausgangspfeil ein versorgtes Roboterdepot. IN A DEPOT liest den Bestand. HOLE 1 holt die gewählte Ware aus der hinteren Kiste. BRING 1 liefert sie nach vorne.</p></details>';
   }else if(tab===2){
     const cargo=options(Object.keys(ITEMS).sort((a,b)=>ITEMS[a].name.localeCompare(ITEMS[b].name,'de')));
     article.innerHTML='<h2>Belastungstest</h2><div class="iline"><label>Ladung '+select('cargo',cargo,plan.cargo)+'</label>'+button('test','60 s simulieren')+'</div><p id="iv-result">Test mit gefülltem Eingang, freiem Ausgang und konstanter Stromversorgung.</p>'+
       '<h3>Material je Maschine</h3><div class="ibill">'+Object.entries(a?.bill||{}).map(([k,n])=>'<span class="'+(state.inv[k]>=n||state.creative?'':'lack')+'">'+n+' × '+ITEMS[k].name+'</span>').join('')+'</div>'+
       (b?'<h3>Montagebank</h3>'+number('n','Seriengrösse',1,1,10)+button('produce','Auftrag starten')+'<p id="iv-live"></p>'+button('store','Maschine einlagern')+'<h3>Gemeinsames Lager</h3>'+(store.stock||[]).map((p,j)=>button('place'+j,p.name+' einsetzen')).join(''):'<p>Baue eine Montagebank und öffne sie mit E. Die erste Maschine läuft direkt auf der Bank. Weitere Exemplare landen im Lager.</p>'+button('build','Montagebank bauen'));
   }else{
     article.innerHTML='<h2>Meine Baupläne</h2><label>Name <input id="iv-name" value="'+esc(plan.name)+'" maxlength="32"></label>'+button('save','Speichern')+'<p>Gleiche Namen überschreiben den vorhandenen Entwurf. Teile den Code mit Freunden. Er enthält nur die Konstruktion und das Programm.</p><textarea id="iv-transfer" placeholder="Bauplancode einfügen" maxlength="32000"></textarea>'+button('export','Code kopieren')+button('import','Code laden')+'<hr>'+store.plans.map((p,j)=>'<div class="iline">'+button('load'+j,p.name)+button('del'+j,'Löschen')+'</div>').join('');
   }
   article.scrollTop=0;
 }
 function update(){
   if(get('live')){
     const u=unit();get('live').textContent=(u?.plan?.name||'Kein Aufbau')+' · '+(u?.status||'Bereit')+' · '+(u?.queue.length||0)+' offen · '+(u?.moved||0)+' geliefert';
   }
   if(tab!==1)return;
   try{
     const a=validate();run(a.rows,vm,{BEWEGUNG:press?1:0,HINTEN:10,VORNE:0,REGEN:0,LICHT:80,FUNK:0,TASTE:press,TEMP:20});press=0;
     q('.iled').childNodes.forEach((node,j)=>node.classList.toggle('lit',!!vm.pixels[j]));
     get('register').textContent='ABCDEFGH'.split('').map(k=>k+' '+(vm.r[k]||0)).join('  ')+' · '+(vm.on?'AN':'AUS');
   }catch(e){msg(e.message);}
 }
 function load(p){record();plan=cleanPlan(p);i=0;vm={};tab=0;render();}
 el.oninput=e=>{
   const k=e.target.id.slice(3);
   if(k==='code'||k==='name'){plan[k]=e.target.value;msg('');}
 };
 el.onchange=e=>{
   const k=e.target.id.slice(3),v=e.target.value;
   if(['program','new','name','code','transfer','n'].includes(k))return;
   if(k==='item'){i=+v;render();return;}
   if(!e.target.checkValidity()){msg('Wert ausserhalb des Bereichs');return;}
   record();
   if(k==='cargo')plan.cargo=v;
   else if(k==='channel')plan.channel=+v;
   else plan.parts[i][k]=['mat','kind','join'].includes(k)?v:+v;
   if(k==='kind'&&!['profil','block'].includes(v))plan.parts[i].bore=0;
   if(k==='kind'&&v==='profil')plan.parts[i].outline??=Array(12).fill(85);
   if(e.target.type==='number'){try{msg('');validate();view?.set(plan,i);}catch(err){msg(err.message);}return;}
   const old=q('article').scrollTop;render();q('article').scrollTop=old;
 };
 el.onclick=async e=>{
   const cmd=e.target.dataset.do;if(!cmd)return;
   try{
     if(cmd==='exit')return dispose();
     if(cmd==='boot'||cmd==='empty'||cmd.startsWith('block')){
       const line=['IN A LICHT','IN A BEWEGUNG','NOT A A','OUT A','PIX 4 4 A','SEND A','STORE 0 A','LOAD A 0','HOLE A','BRING A'][+cmd.slice(5)];
       const code=cmd==='boot'?Object.values(chipPrograms)[+val('program')]:cmd==='empty'?'':[plan.code,line].filter(Boolean).join('\n');
       if(code.length>1300||code.split('\n').length>64)return msg('Programm voll');
       record();plan.code=code;get('code').value=code;vm={};return;
     }
     if(cmd==='pause')return view?.pause();
     if(cmd==='build'){dispose();return build();}
     if(cmd.startsWith('tab')){tab=+cmd.slice(3);render();return;}
     if(cmd==='new')return load(draft(Object.keys(examples)[+val('new')]));
     if(cmd==='undo'){if(history.length){plan=history.pop();i=0;}return render();}
     if(cmd==='add'||cmd==='copy'){
       if(plan.parts.length>=48)throw Error('48 Teile erreicht');
       record();plan.parts.push(cmd==='add'?part('block',i,0,200,0):{...structuredClone(plan.parts[i]),x:Math.min(1000,plan.parts[i].x+120)});i=plan.parts.length-1;return render();
     }
     if(cmd==='remove'){
       if(plan.parts.length===1||plan.parts.some(p=>p.parent===i))throw Error('Zuerst abhängige Teile entfernen');
       record();plan.parts.splice(i,1);for(const p of plan.parts)if(p.parent>i)p.parent--;i=Math.max(0,i-1);return render();
     }
     if(cmd==='test'){
       validate();worker?.terminate();const v=stamp;
       worker=new Worker(new URL('./bench.worker.js',import.meta.url),{type:'module'});
       worker.onmessage=({data})=>{if(v===stamp)get('result').textContent=data.cycles+' Arbeitstakte in 60 s · Spitzentemperatur '+data.peak.toFixed(1)+' °C';};
       worker.onerror=()=>msg('Test konnte nicht starten.');worker.postMessage({plan,input:500});return;
     }
     if(cmd==='left'||cmd==='right'){press=cmd==='left'?2:1;return;}
     if(cmd==='reset'){vm={};return;}
     if(cmd==='demo'){record();plan.code=demo;vm={};render();return;}
     if(cmd==='export'){
       const code='LUMA1-'+btoa(encodeURIComponent(JSON.stringify(cleanPlan(plan))));
       get('transfer').value=code;get('transfer').select();
       try{await navigator.clipboard.writeText(code);msg('Code kopiert');}catch{msg('Markierten Code kopieren');}return;
     }
     if(cmd==='import'){const text=val('transfer').trim();if(!text.startsWith('LUMA1-'))throw Error('Bauplancode fehlt');return load(JSON.parse(decodeURIComponent(atob(text.slice(6)))));}
     if(cmd.startsWith('load'))return load(store.plans[+cmd.slice(4)]);
     if(cmd.startsWith('del')){if(!confirm('Gespeicherten Bauplan löschen?'))return;apply('delete',{index:+cmd.slice(3)});}
     else if(cmd==='save')apply('save');
     else if(cmd==='produce')apply('produce',{n:+val('n')});
     else if(cmd==='store'||cmd.startsWith('place'))apply('swap',{index:cmd==='store'?-1:+cmd.slice(5)});
     render();msg(cmd==='produce'?'Auftrag angenommen · 6 Sekunden je Maschine':'Gespeichert');
   }catch(e){msg(e.message);}
 };
 render();tick=setInterval(update,250);
}
