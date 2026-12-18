import { createClient } from '@supabase/supabase-js';

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const LOCAL = 'vszs-save-v1';

export const supabase = URL && KEY ? createClient(URL, KEY) : null;
let user = null;
let checked=false;
const registered=()=>!!user?.email;
const slot=()=>registered()?LOCAL+'-'+user.id:LOCAL;
export function cacheGame(payload){
  try {localStorage.setItem(slot(), JSON.stringify(payload));return true;} catch {return false;}
}

export async function initCloud() {
  if (!supabase) return { ok: false, reason: 'Kein Cloud-Speicher eingerichtet' };
  try {
    const { data: s } = await supabase.auth.getSession();
    user = s.session?.user || null;
    if (!user) {
      const { data, error } = await supabase.auth.signInAnonymously();
      if (error) throw error;
      user = data.user;
    }
    return { ok: true, id: user.id, account:registered(), suffix:registered()?"-"+user.id:"" };
  } catch (e) {
    console.warn('cloud', e);
    return { ok: false, reason: 'Cloud nicht erreichbar' };
  }
}

export async function saveGame(state) {
  const payload = { ...state, savedAt: new Date().toISOString() };
  const cached=cacheGame(payload);
  if (!supabase || !user || !checked) return cached?'lokal':'Fehler';
  const { error } = await supabase.from('spielstaende').upsert({ user_id: user.id, data: payload, updated_at: payload.savedAt });
  if (error) { console.warn(error); return cached?'lokal':'Fehler'; }
  return 'cloud';
}

export async function loadGame() {
  let local = null;
  try { local = JSON.parse(localStorage.getItem(slot()) || 'null'); } catch (e) { local = null; }
  if (supabase && user) {
    const { data, error } = await supabase.from('spielstaende').select('data').eq('user_id', user.id).maybeSingle();
    checked=!error;
    if (!error && data?.data) {
      const cloud = data.data;
      if (!local || (cloud.savedAt || '') >= (local.savedAt || '')) {cacheGame(cloud);return cloud;}
    }
  }
  return local;
}

export function cloudReady(){return checked;}
export async function resetGame() {
  try { localStorage.removeItem(slot()); } catch (e) { /* ignore */ }
  if (supabase && user) await supabase.from('spielstaende').delete().eq('user_id', user.id);
}

// Passwordless sign-in leaves the original guest slot untouched.
export function accountMenu(save){
 const el=id=>document.getElementById(id);
 const form=el('accountForm'),info=el('accountInfo'),msg=el('accountResult'),link=el('emailLink');
 const toggle=open=>{form.classList.toggle('hidden',!open);el('mMain').classList.toggle('hidden',open);};
 const signed=registered();
 el('account').disabled=false;
 el('account').textContent=signed?'Mein Konto · Angemeldet':'Gast · Anmelden oder Konto erstellen';
 el('account').onclick=()=>toggle(true);
 el('accountBack').onclick=()=>toggle(false);
 info.textContent=signed?'Angemeldet als '+user.email+(checked?'':' · Cloud gerade nicht erreichbar.'):
   supabase?'Gib deine E-Mail-Adresse ein. Der Link meldet dich an oder erstellt beim ersten Mal dein Konto. Öffne ihn im Spielbrowser. Die Gastwelt bleibt auf diesem Gerät.':'Offline-Version · Gastspiel auf diesem Gerät. Für Konten öffne die Online-Version.';
 for(const id of ['mail','emailLink'])el(id).classList.toggle('hidden',signed||!supabase);
 el('logout').classList.toggle('hidden',!signed);
 let guest;
 try {guest=JSON.parse(localStorage.getItem(LOCAL));}catch{}
 const copy=el('importWorld');
 if(signed&&checked&&!save&&guest?.v===1){
   copy.classList.remove('hidden');
   el('account').textContent='Mein Konto · Gastwelt übernehmen';
   info.textContent+=' Du kannst deine Gastwelt jetzt einmalig in dieses leere Konto kopieren. Wenn du eine neue Welt speicherst, bleibt die Gastwelt separat.';
   copy.onclick=async()=>{
     copy.disabled=true;
     const {error}=await supabase.from('spielstaende').insert({user_id:user.id,data:guest});
     if(error){msg.textContent='Kopieren fehlgeschlagen. Bestehende Welten bleiben erhalten.';copy.disabled=false;return;}
     cacheGame(guest);location.reload();
   };
 }
 form.onsubmit=async e=>{
   e.preventDefault(); if(!supabase||signed||link.disabled)return;
   link.disabled=true;msg.textContent='Sende …';
   try{
     const {error}=await supabase.auth.signInWithOtp({email:el('mail').value.trim(),options:{emailRedirectTo:location.origin+'/'}});
     if(error)throw error;
     msg.textContent='Prüfe dein Postfach und den Spamordner. Öffne den Link auf diesem Gerät.';
   }catch{msg.textContent='Versand fehlgeschlagen. Prüfe die Adresse und versuche es später nochmals.';}
   finally{link.disabled=false;}
 };
 el('logout').onclick=async()=>{
   const {error}=await supabase.auth.signOut({scope:'local'});
   if(error)msg.textContent='Abmelden fehlgeschlagen.';else location.reload();
 };
 // A magic link normally opens a second tab. Never write the old world as the new user.
 supabase?.auth.onAuthStateChange((event,session)=>{
   if((event==='SIGNED_IN'||event==='SIGNED_OUT')&&session?.user?.id!==user?.id){
     checked=false;
     if(!el('start').classList.contains('hidden'))setTimeout(()=>location.reload(),0);
   }
 });
}
