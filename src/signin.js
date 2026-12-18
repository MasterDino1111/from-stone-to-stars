export function loginError(error,verification=false){
 const code=error?.code||'';
 if(error?.status===429||code.includes('rate_limit'))return 'Zu viele Anfragen. Warte ein paar Minuten, bevor du eine neue Mail anforderst.';
 if(code==='email_address_not_authorized')return 'Der Maildienst erlaubt diese Adresse noch nicht. Die Spielverwaltung muss den Mailversand für externe Adressen freischalten.';
 if(code==='email_address_invalid')return 'Prüfe die Schreibweise deiner E-Mail-Adresse.';
 if(code==='otp_expired'||code==='access_denied')return 'Der Link oder Code ist ungültig oder abgelaufen. Verwende nur die neueste Mail oder fordere eine neue an.';
 if(['signup_disabled','otp_disabled','email_provider_disabled'].includes(code))return 'Die Anmeldung per E-Mail ist derzeit im Spielserver deaktiviert.';
 if(error?.status>=500)return 'Der Anmeldedienst antwortet mit einem Fehler. Versuche es später nochmals.';
 if(!error?.status||error?.name==='AuthRetryableFetchError')return 'Verbindung zum Anmeldedienst fehlgeschlagen. Prüfe dein Internet und versuche es erneut.';
 return verification?'Die Bestätigung ist fehlgeschlagen. Prüfe die Adresse und den Code aus der neuesten Mail.':'Die Mail konnte nicht angefordert werden. Prüfe die Adresse und versuche es später erneut.';
}
export function emailFlow(auth,el){
 const form=el('accountForm'),mail=el('mail'),link=el('emailLink'),result=el('accountResult');
 const verify=el('verifyMail'),code=el('mailCode'),area=el('codeArea');
 let busy=false,waiting=false,timer;
 const key='vszs-last-mail';
 let sent=0;
 try{sent=Number(sessionStorage.getItem(key))||0;}catch{}
 function display(){
   const seconds=Math.max(0,Math.ceil((sent+60000-Date.now())/1000));
   link.disabled=busy||seconds>0;
   link.textContent=seconds?'Erneut senden in '+seconds+' s':waiting?'E-Mail erneut senden':'Anmeldemail senden';
   verify.disabled=busy;mail.readOnly=busy;code.readOnly=busy;
   clearTimeout(timer);
   if(seconds)timer=setTimeout(display,1000);
 }
 const tell=(text,bad=false)=>{result.textContent=text;result.classList.toggle('warning',bad);};
 function mark(){sent=Date.now();try{sessionStorage.setItem(key,String(sent));}catch{}}
 mail.oninput=()=>{code.value='';area.open=false;tell('');waiting=false;display();};
 async function run(confirm){
   if(busy||!auth||(!confirm&&link.disabled))return;
   mail.value=mail.value.trim();
   if(!mail.reportValidity())return;
   const email=mail.value,token=code.value.replace(/[\s-]/g,'');
   if(confirm&&!/^\d{6,10}$/.test(token)){tell('Gib den Zahlencode aus deiner Mail ein. Enthält sie nur einen Link, öffne diesen.',true);code.focus();return;}
   busy=true;display();tell(confirm?'Code wird geprüft …':'Anmeldemail wird angefordert …');
   try{
     const response=confirm?await auth.verifyOtp({email,token,type:'email'}):
       await auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+'/',shouldCreateUser:true}});
     if(response.error)throw response.error;
     if(confirm){
       if(!response.data?.session)throw {status:400};
       code.value='';tell('Angemeldet. Deine Welt wird geladen …');location.reload();return;
     }
     mark();waiting=true;code.value='';
     tell('Mail für '+email+' angefordert. Öffne den neuesten Anmeldelink. Prüfe auch den Spamordner. Steht ein Zahlencode in der Mail, kannst du ihn hier eingeben.');
   }catch(error){
     if(error.status===429)mark();
     tell(loginError(error,confirm),true);
   }finally{busy=false;display();}
 }
 form.onsubmit=e=>{e.preventDefault();run(false);};
 verify.onclick=()=>run(true);
 code.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();run(true);}};
 display();
}
