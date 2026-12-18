export function spielkonto(client,el,user,openMail){
 const form=el('playerForm'),out=el('playerMessage'),name=el('playerName'),pw=el('playerPass'),again=el('playerRepeat'),code=el('rescue'),go=el('playerSubmit');
 const labels={login:'Anmelden',create:'Konto erstellen',reset:'Passwort zurücksetzen'};
 let mode='login',busy=false;
 const show=(id,on)=>el(id).classList.toggle('hidden',!on);
 const errors={name:'Nutze 3–20 Zeichen aus A–Z, 0–9 und Unterstrich. Beginne mit einer Zahl oder einem Buchstaben.',taken:'Dieser Name ist vergeben.',code:'Der Rettungscode passt nicht oder wurde schon verwendet.',password:'Wähle ein anderes Passwort mit mindestens 12 Zeichen und höchstens 72 Bytes.',session:'Sitzung abgelaufen. Lade das Spiel neu.',create:'Konto konnte nicht erstellt werden. Falls du schon ein Konto hast, melde dich an.',server:'Kontodienst gerade nicht erreichbar. Versuche es später erneut.'};
 async function request(body){
  const {data,error}=await client.functions.invoke('spielkonto',{body});
  if(error||data?.error)throw new Error(errors[data?.error]||errors.server);
  return data;
 }
 const signedName=user?.app_metadata?.spielname;
 if(signedName){
  show('getRescue',true);
  el('getRescue').onclick=async e=>{
   const button=e.currentTarget;button.disabled=true;
   try{
    const {code}=await request({action:'issue'});
    el('rescueOut').textContent=code.match(/.{4}/g).join('-');
    button.textContent='Neuen Code erzeugen (ersetzt alten)';
   }catch(err){el('rescueOut').textContent=err.message;}
   finally{button.disabled=false;}
  };
  el('accountBack').addEventListener('click',()=>el('rescueOut').textContent='');
 }
 if(user?.email)return;
 function set(m){
  mode=m;out.textContent='';pw.value=again.value=code.value='';
  for(const btn of form.querySelectorAll('[data-action]'))btn.setAttribute('aria-pressed',btn.dataset.action===m);
  for(const input of [again,code]){
   input.disabled=input===again?m==='login':m!=='reset';
   input.classList.toggle('hidden',input.disabled);
  }
  pw.autocomplete=m==='login'?'current-password':'new-password';
  pw.placeholder=m==='login'?'Passwort':'Neues Passwort · mind. 12 Zeichen';
  go.textContent=labels[m];
  el('playerHint').textContent=m==='login'?'Spiele auf jedem Gerät mit deinem Namen und Passwort.':m==='create'?'Ohne E-Mail. Bewahre danach unter „Mein Konto“ deinen Rettungscode auf. Deine Gastwelt bleibt separat erhalten.':'Gib deinen Namen, den einmaligen Rettungscode und ein neues Passwort ein.';
 }
 for(const btn of form.querySelectorAll('[data-action]'))btn.onclick=()=>set(btn.dataset.action);
 el('playerBack').onclick=()=>{set('login');show('playerForm',false);show('mMain',true);};
 el('oldLogin').onclick=()=>{set('login');show('playerForm',false);openMail(true);};
 el('account').onclick=()=>{show('mMain',false);show('playerForm',true);set('login');};
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  const n=name.value.trim().toLowerCase(),password=pw.value;
  if(!/^[a-z0-9][a-z0-9_]{2,19}$/.test(n)){out.textContent=errors.name;return;}
  if(mode!=='login'&&(password.length<12||!password.trim()||new TextEncoder().encode(password).length>72)){out.textContent=errors.password;return;}
  if(mode!=='login'&&password!==again.value){out.textContent='Die Passwörter stimmen nicht überein.';return;}
  busy=true;form.querySelector('fieldset').disabled=true;out.textContent='Bitte warten …';
  let done=false;
  try{
   if(mode!=='login'){
    const result=await request({name:n,password,action:mode,code:code.value.toLowerCase().replace(/[-\s]/g,'')});
    if(!result?.ok)throw new Error(errors.server);
    done=true;
   }
   const {data,error}=await client.auth.signInWithPassword({email:n+'@spieler.invalid',password});
   if(!data?.session)throw new Error(error?.status===429?'Zu viele Versuche. Warte kurz.':error?.status===400?'Name oder Passwort stimmt nicht.':errors.server);
   location.reload();
  }catch(err){
   if(done)set('login');
   out.textContent=done?'Gespeichert. Bitte melde dich mit deinem neuen Passwort an.':err.message;
  }finally{busy=false;form.querySelector('fieldset').disabled=false;}
 };
 set('login');
}
