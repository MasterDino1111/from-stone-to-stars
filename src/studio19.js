import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {blank,meshes,modify,forms,decode} from './parts19.js';
import {ITEMS} from './data.js';

const names={axle180:'Rad',wheel:'Rad',blade:'Rotor',prop:'Propeller',steering180:'Lenkrad',pedal180:'Pedal',bumper180:'Stossstange',bucket:'Schaufel',hook:'Haken',rope:'Seil','fork1':'Gabel','fork-1':'Gabel'};
function title(o){
 if(names[o.name])return names[o.name];
 if(o.parent?.name==='axle180'||o.parent?.name==='wheel')return 'Felge';
 const {width:w,height:h,depth:d}=o.geometry.parameters||{};
 if(!w||!d)return ({TorusGeometry:'Ring',CylinderGeometry:'Zylinder',SphereGeometry:'Kugel'})[o.geometry.type]||'Rumpf';
 if(Math.max(w,h,d)/Math.min(w,h,d)>4)return h<Math.min(w,d)?'Platte':h>Math.max(w,d)?'Strebe':'Leiste';
 return 'Aufbau';
}
export function studio19({model,name,base,state,save,classic,back}){
 const modal=document.createElement('dialog');modal.id='garage';modal.className='studio19';
 modal.innerHTML=`<header><button id="back19">‹</button><strong></strong><button id="undo19">↶ Zurück</button><button id="redo19">↷</button><button id="close19">✕</button></header>
 <section><article><div class="view19"><canvas></canvas><small>Teil antippen · Ziehen dreht · Zoomen mit zwei Fingern oder Mausrad</small></div>
 <nav><button id="fit19">Übersicht</button><button id="solo19">Einzeln</button><button id="focus19">Detail</button><button id="all19">Original</button></nav></article>
 <aside><b>Bauteil wählen</b><div class="line19"><button id="prev19">‹</button><select id="list19"></select><button id="next19">›</button></div>
 <div class="line19"><input aria-label="Farbe" type="color" id="paint19"><select id="finish19"><option>Original</option><option>Matt</option><option>Metall</option><option>Glas</option><option>Leuchtend</option></select><button id="reset19">Zurücksetzen</button></div>
 <nav id="modes19"><button>Position</button><button>Grösse</button><button>Drehen</button></nav><div id="fields19"></div>
 <nav><button id="dup19">Kopieren</button><button id="mirror19">Spiegeln</button><button id="del19">Entfernen</button></nav>
 <div class="line19"><select id="shape19"></select><button id="add19">+ Hinzufügen</button></div>
 <p id="bill19"></p><p>Position in cm ab Original, Grösse in % und Winkel in Grad. Werte gelten im jeweiligen Bauteilrahmen. Optische Änderungen lassen Antrieb und Fahrphysik unverändert.</p></aside></section>
 <footer><button id="old19">Grundbau ändern</button><span></span><button id="apply19">Montieren ✓</button></footer>`;
 const $=s=>modal.querySelector(s);
 $('strong').textContent=name;
 document.body.append(modal);modal.showModal();
 const original=meshes(model),n=original.length,existing=decode(base,n)||[];
 const seed=Array.from({length:n},(_,i)=>blank(i));
 for(const r of existing)if(r[12]===1)seed.push(r);else seed[r[0]]=r;
 const initial=JSON.stringify(seed);
 const discard=()=>JSON.stringify(data)===initial||confirm('Ungespeicherte Änderungen verwerfen? Mit Abbrechen bleibst du in der Werkstatt.');
 let data=JSON.parse(initial),index=Math.max(0,seed.findIndex(r=>r[12]!==2)),mode=0,solo=false,shown,parts;
 const undo=[],redo=[],snapshot=()=>JSON.stringify([data,index]);
 function mark(){undo.push(snapshot());if(undo.length>60)undo.shift();redo.length=0}
 function step(from,to){if(!from.length)return;to.push(snapshot());[data,index]=JSON.parse(from.pop());draw()}
 const canvas=$('canvas'),scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.003,500);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 const controls=new OrbitControls(camera,canvas);controls.enablePan=true;
 const sun=new T.DirectionalLight(0xfff4dc,2.5);sun.position.set(5,8,4);
 const rim=new T.DirectionalLight(0x83cdff,2);rim.position.set(-4,1,-4);
 const outline=new T.Box3Helper(new T.Box3(),0xffc974);outline.material.depthTest=false;outline.renderOrder=100;
 scene.add(sun,rim,new T.HemisphereLight(0xffffff,0x94aabb,1.75),outline);
 const render=()=>renderer.render(scene,camera);
 controls.addEventListener('change',render);
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();render()}
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 function bounds(list){
  const box=new T.Box3();shown.updateMatrixWorld(true);
  for(const o of list)if(o.material.visible){
   o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
  }
  return box;
 }
 function frame(detail=false){
  const b=bounds(detail?[parts[index]]:parts);if(b.isEmpty())return;
  b.getCenter(controls.target);
  camera.position.set(1,.58,1.42).normalize().multiplyScalar(Math.max(.18,b.getSize(new T.Vector3()).length()*1.55/Math.min(camera.aspect,1))).add(controls.target);
  controls.update();render();
 }
 function release(){
  if(!shown)return;
  scene.remove(shown);
  for(let i=0;i<parts.length;i++)if(dataForPreview[i])parts[i].material.dispose();
 }
 let dataForPreview=[];
 function preview(){
  release();shown=model.clone();scene.add(shown);
  parts=modify(shown,data);dataForPreview=data.slice();
  outline.box.copy(bounds([parts[index]]));outline.visible=!outline.box.isEmpty();
  parts.forEach((o,i)=>{if(solo&&i!==index)o.material.visible=false});
  render();
 }
 let start;
 canvas.onpointerdown=e=>start=[e.clientX,e.clientY];
 canvas.onpointerup=e=>{
  if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return;
  const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster();
  ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera);
  const hit=ray.intersectObjects(parts,false).find(h=>h.object.material.visible);
  if(hit){index=parts.indexOf(hit.object);draw()}
 };
 const current=()=>data[index];
 function status(){
  const added=Math.max(0,data.length-seed.length),stock=state.inv?.leichtbau||0;
  const missing=!state.creative&&added>stock;
  $('#bill19').textContent=(data.length-n)+' / 100 Zusatzteile'+(state.creative?' · Kreativmodus':' · '+ITEMS.leichtbau.name+' · Bedarf '+added+' · Vorrat '+stock+' · Entfernte Teile werden nicht erstattet.');
  $('footer span').style.color=missing?'#ffb5ad':'';
  const empty=data.every(r=>r[12]===2);
  $('footer span').textContent=empty?'Mindestens ein Teil behalten':state.creative?'Kreativmodus':missing?(added-stock)+' × '+ITEMS.leichtbau.name+' fehlt':added?added+' × '+ITEMS.leichtbau.name:'Keine Kosten';
  $('#apply19').disabled=missing||empty;
  $('#undo19').disabled=!undo.length;$('#redo19').disabled=!redo.length;
  for(const id of ['dup','mirror','add'])$('#'+id+'19').disabled=data.length>=n+100;
 }
 function draw(){
  preview();status();
  const r=current(),list=$('#list19');list.replaceChildren();
  data.forEach(([id,...rest],i)=>{
   const label=id<0?forms[-id-1]:title(original[id]);
   list.add(new Option((i+1)+' · '+label+(rest.at(-1)===2?' (entfernt)':''),i));
  });
  list.selectedIndex=index;
  $('#paint19').value='#'+parts[index].material.color.getHexString();
  $('#finish19').selectedIndex=r[11];
  $('#solo19').textContent=solo?'Alle zeigen':'Einzeln';
  $('#del19').textContent=r[12]===2?'Einbauen':'Entfernen';
  [...$('#modes19').children].forEach((o,i)=>o.classList.toggle('on',i===mode));
  const fields=$('#fields19');fields.replaceChildren();
  for(let i=0;i<3;i++){
   const k=1+i+mode*3,f=mode===2?1:100,min=[-1500,2,-360][mode],max=[1500,800,360][mode];
   const line=document.createElement('label');
   line.innerHTML='<span>'+[['Vor','Hoch','Seite'],['Länge','Höhe','Breite'],['X','Y','Z']][mode][i]+'</span><input type="range"><input type="number">';
   fields.append(line);
   const inputs=line.querySelectorAll('input');
   for(const el of inputs){
    el.min=min;el.max=max;el.value=Math.round(r[k]*f);
    let editing=false;
    el.oninput=()=>{
     if(!Number.isFinite(el.valueAsNumber))return;
     if(!editing)mark();editing=true;
     r[k]=Math.max(min,Math.min(max,el.valueAsNumber))/f;
     for(const other of inputs)if(el!==other)other.value=Math.round(r[k]*f);
     preview();status();
    };
    el.onchange=()=>{editing=false;el.value=Math.round(r[k]*f)};
   }
  }
 }
 function button(id,fn){$('#'+id+'19').onclick=fn}
 function change(fn){mark();fn();draw()}
 button('undo',()=>step(undo,redo));button('redo',()=>step(redo,undo));
 button('prev',()=>{index=(index+data.length-1)%data.length;draw()});
 button('next',()=>{index=(index+1)%data.length;draw()});
 $('#list19').onchange=e=>{index=e.target.selectedIndex;draw()};
 $('#paint19').oninput=e=>{mark();current()[10]=e.target.value;preview();status()};
 $('#finish19').onchange=e=>change(()=>current()[11]=e.target.selectedIndex);
 [...$('#modes19').children].forEach((o,i)=>o.onclick=()=>{mode=i;draw()});
 button('solo',()=>{solo=!solo;draw();frame(solo)});
 button('fit',()=>{solo=false;draw();frame()});button('focus',()=>frame(true));
 button('all',()=>change(()=>{data=original.map((_,i)=>blank(i));index=0;solo=false}));
 button('reset',()=>change(()=>{const r=blank(current()[0]);if(index>=n)r[12]=1;data[index]=r}));
 button('del',()=>change(()=>{if(index<n)current()[12]=current()[12]===2?0:2;else{data.splice(index,1);index--}}));
 function add(r){r[12]=1;index=data.push(r)-1;solo=false}
 button('dup',()=>change(()=>{const r=current().slice();r[2]=Math.min(15,r[2]+.15);add(r)}));
 button('mirror',()=>change(()=>{const r=current().slice(),o=original[r[0]];r[3]=T.MathUtils.clamp(-r[3]-2*(o?.position.z||0),-15,15);r[7]*=-1;r[8]*=-1;add(r)}));
 forms.forEach(s=>$('#shape19').add(new Option(s)));
 button('add',()=>change(()=>{const r=blank(-1-$('#shape19').selectedIndex);r[2]=1.3;add(r)}));
 button('apply',()=>{
  const rows=data.filter((r,i)=>i>=n||JSON.stringify(r)!==JSON.stringify(blank(i)));
  save(rows.length?JSON.stringify(rows):'');modal.close();
 });
 button('close',()=>{if(discard())modal.close()});
 button('back',()=>{if(discard()){modal.close();back()}});
 modal.oncancel=e=>{if(!discard())e.preventDefault()};
 $('#old19').hidden=!classic;
 button('old',()=>{if(discard()&&(!base||confirm('Ein neuer Grundbau ersetzt bei der Montage die Detailänderungen. Weiter?'))){modal.close();classic()}});
 modal.onkeydown=e=>e.stopPropagation();
 modal.onclose=()=>{observer.disconnect();controls.dispose();release();outline.geometry.dispose();outline.material.dispose();renderer.dispose();renderer.forceContextLoss();modal.remove()};
 draw();frame();
}
