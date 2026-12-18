export function loginError(error,verification=false){
 const code=error?.code||'';
 if(error?.status===429||code.includes('rate_limit'))return 'Zu viele Anfragen. Warte bitte, bevor du es erneut versuchst. Das Serverlimit kann länger gelten.';
 if(code==='email_address_not_authorized')return 'Der Maildienst erlaubt diese Adresse noch nicht. Die Spielverwaltung muss den Mailversand für externe Adressen freischalten.';
 if(code==='email_address_invalid')return 'Prüfe die Schreibweise deiner E-Mail-Adresse.';
 if(code==='otp_expired'||code==='access_denied')return 'Der Link oder Code ist ungültig oder abgelaufen. Verwende nur die neueste Mail oder fordere eine neue an.';
 if(['signup_disabled','otp_disabled','email_provider_disabled'].includes(code))return 'Die Anmeldung per E-Mail ist derzeit im Spielserver deaktiviert.';
 if(error?.status>=500)return 'Der Anmeldedienst antwortet mit einem Fehler. Versuche es später nochmals.';
 if(!error?.status||error?.name==='AuthRetryableFetchError')return 'Verbindung zum Anmeldedienst fehlgeschlagen. Prüfe dein Internet und versuche es erneut.';
 return verification?'Die Bestätigung ist fehlgeschlagen. Prüfe die Adresse und den Code aus der neuesten Mail.':'Die Mail konnte nicht angefordert werden. Prüfe die Adresse und versuche es später erneut.';
}

const key='vszs-mail-until';
export function mailPause(now=Date.now()){
 let until=0;
 try{until=Number(localStorage.getItem(key))||0;}catch{}
 return until>now&&until<=now+300000?until:0;
}
export function reserveMail(ms=60000){
 const until=Date.now()+ms;
 try{localStorage.setItem(key,String(until));}catch{}
 return until;
}
export function emailFlow(auth,el,signed=false){
 const form=el('accountForm'),mail=el('mail'),link=el('emailLink'),result=el('accountResult');
 const verify=el('verifyMail'),code=el('mailCode'),area=el('codeArea');
 const mode=el('passMode'),pass=el('accountPass'),repeat=el('repeatPass'),submit=el('passSubmit');
 let busy=false,waiting=false,password=false,timer,until=mailPause();
 const tell=(text,bad=false)=>{result.textContent=text;result.classList.toggle('warning',bad);};
 mail.disabled=signed;
 mode.classList.remove('hidden');
 pass.autocomplete=signed?'new-password':'current-password';
 submit.textContent=signed?'Passwort speichern':'Mit Passwort anmelden';
 function display(){
   const seconds=Math.max(0,Math.ceil((until-Date.now())/1000));
   link.disabled=signed||password||busy||seconds>0;
   link.textContent=seconds?'Erneut senden in '+seconds+' s':waiting?'E-Mail erneut senden':'Anmeldemail senden';
   verify.disabled=busy;mail.readOnly=busy;code.readOnly=busy;
   el("accountBack").disabled=busy;mode.disabled=busy;submit.disabled=busy||!password;
   pass.readOnly=repeat.readOnly=busy;
   clearTimeout(timer);
   if(seconds&&!signed&&!password)timer=setTimeout(display,1000);
 }
 function switchMode(on){
   password=on;
   pass.value=repeat.value=code.value='';
   for(const input of [pass,repeat]){
     input.disabled=!on||(input===repeat&&!signed);
     input.classList.toggle('hidden',input.disabled);
   }
   submit.classList.toggle('hidden',!on);
   for(const item of [link,area])item.classList.toggle('hidden',on||signed);
   mode.textContent=on?(signed?'Abbrechen':'Anmeldelink oder Code'):(signed?'Passwort festlegen oder ändern':'Mit Passwort anmelden');
   tell(on&&signed?'Wähle mindestens 12 Zeichen. Danach kannst du dich ohne Anmeldemail einloggen.':'');
   display();
 }
 mode.onclick=()=>switchMode(!password);
 el('accountBack').addEventListener('click',()=>switchMode(false));
 window.addEventListener('storage',e=>{if(e.key===key){until=mailPause();display();}});
 mail.oninput=()=>{code.value='';area.open=false;tell('');waiting=false;display();};
 async function send(email){
   until=Math.max(until,mailPause());
   if(until>Date.now()){tell('Eine Mail wurde kürzlich angefordert. Prüfe auch den Spamordner.');return;}
   until=reserveMail();
   display();
   const {error}=await auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+'/',shouldCreateUser:true}});
   if(error)throw error;
   until=reserveMail();waiting=true;code.value='';
   tell('Mail angefordert. Öffne den neuesten Link oder gib den Code aus der Mail ein. Prüfe auch den Spamordner.');
 }
 async function run(confirm){
   if(busy||(!confirm&&!password&&link.disabled))return;
   mail.value=mail.value.trim();
   if(!signed&&!mail.reportValidity())return;
   const email=mail.value,token=code.value.replace(/[\s-]/g,'');
   if(confirm&&!/^\d{6,10}$/.test(token)){tell('Gib den Zahlencode aus der Mail ein oder öffne den Link.',true);return;}
   if(password&&signed&&(pass.value.length<12||pass.value!==repeat.value)){
     tell('Beide Passwörter müssen übereinstimmen und mindestens 12 Zeichen haben.',true);return;
   }
   busy=true;display();tell(password?'Bitte warten …':confirm?'Code wird geprüft …':'Anmeldemail wird angefordert …');
   try{
     if(!password&&!confirm){
       if(navigator.locks)await navigator.locks.request(key,()=>send(email));
       else await send(email);
       return;
     }
     if(signed){
       const {error}=await auth.updateUser({password:pass.value});
       if(error)throw error;
       switchMode(false);tell('Passwort gespeichert. Beim nächsten Login kannst du „Mit Passwort anmelden“ wählen.');return;
     }
     const {data,error}=password?await auth.signInWithPassword({email,password:pass.value}):await auth.verifyOtp({email,token,type:'email'});
     if(error||!data?.session)throw error||{status:400};
     pass.value=code.value='';tell('Angemeldet. Deine Welt wird geladen …');location.reload();
   }catch(error){
     const limited=error.status===429||error.code?.includes('rate_limit');
     if(limited&&!confirm&&!password)until=reserveMail(300000);
     if(password&&!limited&&error.status>=400&&error.status<500){
       tell(signed?'Passwort nicht gespeichert. Wähle ein anderes Passwort oder melde dich erneut per Link an.':'Adresse oder Passwort stimmt nicht. Alternativ kannst du den Anmeldelink nutzen.',true);
     }else tell(loginError(error,confirm),true);
   }finally{busy=false;display();}
 }
 submit.onclick=()=>run(false);
 pass.onkeydown=repeat.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();run(false);}};
 mail.onkeydown=e=>{if(password&&e.key==='Enter'){e.preventDefault();pass.focus();}};
 form.onsubmit=e=>{e.preventDefault();run(!password&&area.open&&!!code.value.trim());};
 verify.onclick=()=>run(true);
 code.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();run(true);}};
 switchMode(false);
}
