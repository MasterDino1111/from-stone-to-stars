import {freshwater} from './map14.js';
import {zone} from './climate15.js';
// Überleben je nach Klima: Körpertemperatur, Durst und Kleidung. Bewusst ohne Tod: Kälte, Hitze und Durst machen
// langsam und müde und ziehen höchstens Leben bis 15 % ab.
export const CLOTHES={
 anzug:{icon:'👨‍🚀',name:'Raumanzug',range:[-12,32],cost:{},text:'Dein Startanzug. Reicht für die meisten Orte.'},
 fell:{icon:'🧥',name:'Fellmantel',range:[-28,22],cost:{fell:4},text:'Warm für Berge und Winter. In der Wüste zu heiss.'},
 polar:{icon:'🥶',name:'Polaranzug',range:[-60,16],cost:{fell:8,kupfer:4,kohle:4},text:'Für Grönland, Everest und Schneestürme.'},
 hut:{icon:'👒',name:'Sonnenhut und Tuch',range:[-4,41],cost:{holz:6,fell:1},text:'Schatten für Savanne und Strand.'},
 wueste:{icon:'🥷',name:'Wüstengewand',range:[2,54],cost:{fell:2,sand:6,holz:4},text:'Luftig und lang. Schützt in Sahara, Namib und Gobi.'},
 expedition:{icon:'🧑‍🚒',name:'Expeditionsanzug',range:[-65,56],cost:{eisen:10,glas:6,fell:6,kristall:2},text:'Heizt und kühlt. Für jeden Ort der Erde.'},
};
const FIRE=/lagerfeuer|feuer162|kamin|ofen|feuerstelle|meiler|grill|dampfmaschine/;
export function feels({temp=15,day=1,arid=false,rain=0,wet=false,inside=false,fire=false}){
 let t=temp+(arid?-6+22*day:3*day)-rain*4;
 if(wet)t-=t<18?14:9;
 if(inside)t=t<18?Math.max(t+16,Math.min(18,t+30)):t>26?Math.max(26,t-9):t;
 if(fire)t=Math.max(t,Math.min(20,t+28));
 return t;
}
// -1 freezing … 0 comfortable … 1 overheating
export const strain=(t,[lo,hi])=>t<lo?-Math.min(1,(lo-t)/16):t>hi?Math.min(1,(t-hi)/11):0;
export const thirstRate=t=>.00055*(t>24?1+Math.min(2,(t-24)/9):1);
export function advance(s,t,dt,sprint=false){
 const goal=strain(t,CLOTHES[s.wear]?.range||CLOTHES.anzug.range),rate=Math.abs(goal)>Math.abs(s.body)&&goal*s.body>=0?1/110:1/22;
 s.body+=Math.max(-rate*dt,Math.min(rate*dt,goal-s.body));
 s.thirst=Math.max(0,s.thirst-dt*thirstRate(t)*(sprint?1.6:1));
 return goal;
}
export const slowdown=s=>(Math.abs(s.body)>.6?.8:1)*(s.thirst<.12?.78:1);
export const fresh=()=>({thirst:1,body:0,flask:1,wear:'anzug',own:['anzug'],drunk:0});
export function createClimate(ctx){
 const {player,toast}=ctx,S=ctx.state;let hudT=0,warned=0,temp=15,goal=0;
 const s=()=>S.surv??=fresh();
 const bar=document.createElement('div');bar.id='life20';bar.className='panel';
 bar.innerHTML='<div class="g20" id="water20" title="Durst: trinken mit H"><span>💧</span><div><div></div></div><small></small></div><button class="g20" id="temp20" title="Gefühlte Temperatur · klicken für Kleidung"></button>';
 document.body.append(bar);bar.prepend(document.getElementById('vitals'));
 const water=bar.querySelector('#water20'),tb=bar.querySelector('#temp20');tb.onclick=()=>open();water.onclick=()=>drink(true);
 const dialog=document.createElement('dialog');dialog.className='book20';dialog.id='wear20book';document.body.append(dialog);
 dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('.x'))return dialog.close();
  const b=e.target.closest('[data-w]');if(!b)return;const k=b.dataset.w,c=CLOTHES[k],v=s();
  if(!v.own.includes(k)){if(!has(c.cost))return;if(!S.creative)for(const [i,n] of Object.entries(c.cost))ctx.spend(i,n);v.own.push(k);toast(c.name+' genäht')}
  v.wear=k;ctx.dirty();open()});
 const has=c=>S.creative||Object.entries(c).every(([k,n])=>(S.inv[k]||0)>=n);
 function open(){
  const v=s();
  dialog.innerHTML=`<button class="x" aria-label="Schliessen">✕</button><h2>Kleidung und Klima</h2><p>Gefühlt ${Math.round(temp)} °C · ${goal<0?'zu kalt für deine Kleidung':goal>0?'zu heiss für deine Kleidung':'angenehm'}</p>`+Object.entries(CLOTHES).map(([k,c])=>{const own=v.own.includes(k),fit=strain(temp,c.range)===0;
   return `<div class="wear20 ${v.wear===k?'on':''}"><span>${c.icon}</span><div><b>${c.name}</b> · ${c.range[0]} bis ${c.range[1]} °C ${fit?'· passt hier':''}<br><small>${c.text}${own?'':'<br>Material: '+Object.entries(c.cost).map(([i,n])=>`${ctx.itemName(i)} ${S.inv[i]||0}/${n}`).join(', ')}</small></div><button data-w="${k}" ${v.wear===k||!own&&!has(c.cost)?'disabled':''}>${v.wear===k?'Angezogen':own?'Anziehen':'Nähen'}</button></div>`}).join('')+'<p><small>Fell bekommst du auf der Jagd. Feuer und Häuser wärmen, im Haus ist es bei Hitze kühler. Wasser findest du an Flüssen und Seen, am Brunnen oder am Taufänger. Mit H trinkst du.</small></p>';
  ctx.stop();if(!dialog.open)dialog.showModal();
 }
 const on=()=>ctx.on()&&!S.creative;
 function source(){
  const p=player.pos;for(let i=0;i<10;i++){const a=i*.628,r=i%2?1.1:2.4;if(freshwater(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r))return true}
  return freshwater(p.x,p.z)||ctx.near(/^(brunnen|taufaenger|wasserpumpe)$/,3.2);
 }
 // returns true when H was used for drinking
 function drink(click=false){
  if(!on()||!ctx.running())return false;const v=s();
  if(v.thirst>.93&&(v.flask>=3||!source()))return false;
  if((v.thirst<.93||v.flask<3)&&source()){v.thirst=1;v.flask=3;v.drunk=1;toast('💧 Getrunken, Feldflasche voll');ctx.sip();ctx.dirty();return true}
  if(!click&&v.thirst>ctx.satiety()+.02)return false;
  if(v.flask>0&&v.thirst<.8){v.flask--;v.thirst=Math.min(1,v.thirst+.35);v.drunk=1;toast('💧 Aus der Flasche getrunken · noch '+v.flask+' Schluck'+(v.flask===1?'':'e'));ctx.sip();return true}
  if(v.thirst<.7&&ctx.snow()){v.thirst=Math.min(1,v.thirst+.25);v.body=Math.max(-1,v.body-.12);v.drunk=1;toast('❄️ Schnee gegessen. Das kühlt dich aus.');ctx.sip();return true}
  if(click||v.thirst<.25)toast('Kein Trinkwasser hier. Suche einen Fluss oder See oder baue einen Taufänger.',true);
  return click;
 }
 function tick(dt){
  const v=s(),active=on()&&ctx.running(),shelter=!!player.vehicle&&!/velo|moto|quad/.test(player.vehicle)||ctx.place();
  if(active&&!shelter&&!ctx.paused()){
   const wx=ctx.weather(),p=player.pos,z=zone(p.x,p.z);
   temp=feels({temp:wx.temp??15,day:ctx.day(),arid:z.id>=4&&z.id<=7,rain:ctx.rain(),wet:!!player.wet20,inside:ctx.inside(),fire:ctx.near(FIRE,4.5)});
   goal=advance(v,temp,dt,player.sprint);
   if((Math.abs(v.body)>=.99||v.thirst<=0)&&S.hp>.15)S.hp=Math.max(.15,S.hp-dt*.008);
  }else if(shelter){v.body*=Math.exp(-dt/12);goal=0}
  player.slow20=active&&!shelter?slowdown(v):1;
  warned-=dt;
  if(active&&!shelter&&warned<=0){
   const m=v.thirst<.2?'💧 Du hast Durst. Trink mit H an einem Fluss, See, Brunnen oder Taufänger.':v.body<-.45?'🥶 Dir wird kalt. Geh ans Feuer, in ein Haus oder zieh dich wärmer an (Klick auf das Thermometer).':v.body>.45?'🥵 Dir wird heiss. Geh in den Schatten eines Hauses, ins Wasser oder zieh dich leichter an.':'';
   if(m){toast(m,true);warned=45}
  }
  hudT-=dt;if(hudT<=0){hudT=.3;const hide=!active||ctx.mode();water.classList.toggle('hidden',hide);tb.classList.toggle('hidden',hide);
   water.firstElementChild.nextElementSibling.firstElementChild.style.width=v.thirst*100+'%';water.classList.toggle('bad',v.thirst<.2);water.querySelector('small').textContent=v.flask?'×'+v.flask:'';
   tb.textContent=(v.body<-.45?'🥶':v.body>.45?'🥵':goal<0?'❄️':goal>0?'☀️':'🌡️')+' '+Math.round(temp)+'°';tb.classList.toggle('bad',Math.abs(v.body)>.45)}
 }
 return {tick,drink,open,adopt(){const h=document.getElementById('hpbar');if(h&&h.parentNode!==bar)bar.prepend(h)}};
}
