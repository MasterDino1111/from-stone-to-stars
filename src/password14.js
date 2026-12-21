// Retain the same input node, value, autocomplete and native form validation.
const inputs=document.querySelectorAll('#playerForm input[type="password"],#accountForm input[type="password"]');
for(const input of inputs){
 const form=input.form,wrap=document.createElement('div'),btn=document.createElement('button');
 wrap.className='secret14';input.before(wrap);wrap.append(input,btn);
 btn.type='button';btn.setAttribute('aria-controls',input.id);
 btn.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 12Q12 -2 22 12Q12 26 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3L21 21"/></svg>';
 function show(on){
  input.type=on?'text':'password';
  btn.title=(['playerRepeat','repeatPass'].includes(input.id)?'Wiederholung':'Passwort')+(on?' verbergen':' anzeigen');
  btn.setAttribute('aria-label',btn.title);
  btn.setAttribute('aria-pressed',String(on));
 }
 function reset(){show(false);wrap.hidden=input.disabled||input.classList.contains('hidden')}
 btn.onmousedown=e=>e.preventDefault();
 btn.onclick=()=>{
  const a=input.selectionStart,b=input.selectionEnd;
  show(input.type==='password');
  if(a!=null)input.setSelectionRange(a,b);
 };
 new MutationObserver(reset).observe(input,{attributes:true,attributeFilter:['class','disabled','autocomplete']});
 new MutationObserver(reset).observe(form,{attributes:true,attributeFilter:['class','hidden']});
 form.addEventListener('submit',reset,true);
 form.addEventListener('reset',reset);
 form.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('.secret14'))reset()},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
 window.addEventListener('pagehide',reset);
 reset();
}
