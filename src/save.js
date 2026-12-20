import {backup120,copies120} from './backups120.js';
import {spielkonto} from './spielkonto.js';
import {emailFlow,loginError} from './signin.js';
const fragment=new URLSearchParams(location.hash.slice(1)),query=new URLSearchParams(location.search);
const callbackError=fragment.get('error_code')||query.get('error_code')||fragment.get('error')||query.get('error');
const returning=fragment.has('access_token')||query.has('code');
import { createClient } from '@supabase/supabase-js';

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const LOCAL = 'vszs-save-v1';

export const supabase = URL && KEY ? createClient(URL, KEY) : null;
let user = null;
let checked=false;
const registered=()=>!!user?.email;
// several save slots: slot 1 keeps the original keys and cloud table, slots 2–5 use their own
export const SLOTS = 5;
let active = (() => { try { const n = +localStorage.getItem('vszs-slot'); return n >= 1 && n <= SLOTS ? n : 1; } catch { return 1; } })();
let curName = '';
export const activeSlot = () => active;
const keyFor = n => (registered() ? LOCAL + '-' + user.id : LOCAL) + (n > 1 ? '-s' + n : '');
const slot = () => keyFor(active);
const readLocal = n => { try { return JSON.parse(localStorage.getItem(keyFor(n)) || 'null'); } catch { return null; } };
async function readCloud(n) {
  if (!supabase || !user) return { data: null, error: true };
  const q = n === 1 ? supabase.from('spielstaende').select('data').eq('user_id', user.id) : supabase.from('spielstand_slots').select('data').eq('user_id', user.id).eq('slot', n);
  const { data, error } = await q.maybeSingle(); return { data: data?.data || null, error };
}
async function writeCloud(n, payload) {
  if (!supabase || !user) return { error: true };
  return n === 1 ? supabase.from('spielstaende').upsert({ user_id: user.id, data: payload, updated_at: payload.savedAt })
    : supabase.from('spielstand_slots').upsert({ user_id: user.id, slot: n, data: payload, updated_at: payload.savedAt });
}
async function deleteCloud(n) {
  if (!supabase || !user) return;
  if (n === 1) await supabase.from('spielstaende').delete().eq('user_id', user.id);
  else await supabase.from('spielstand_slots').delete().eq('user_id', user.id).eq('slot', n);
}
const summary = (n, d) => d ? { n, used: true, name: d.slotName || 'Welt ' + n, savedAt: d.savedAt || '', research: (d.researched || []).length, won: !!d.won, launched: !!d.launched } : { n, used: false, name: 'Welt ' + n };
// overview of all slots (newest of local copy and cloud)
export async function listSlots() {
  const out = [];
  let cloud = new Map();
  if (supabase && user && checked) {
    const a = await supabase.from('spielstaende').select('updated_at, slotName:data->slotName, savedAt:data->savedAt, researched:data->researched, won:data->won').eq('user_id', user.id).maybeSingle();
    if (a.data) cloud.set(1, a.data);
    const b = await supabase.from('spielstand_slots').select('slot, updated_at, slotName:data->slotName, savedAt:data->savedAt, researched:data->researched, won:data->won').eq('user_id', user.id);
    for (const r of b.data || []) cloud.set(r.slot, r);
  }
  for (let n = 1; n <= SLOTS; n++) {
    const l = readLocal(n), c = cloud.get(n);
    out.push(summary(n, c && (!l || (c.savedAt || '') >= (l.savedAt || '')) ? c : l));
  }
  return out;
}
export function useSlot(n) { try { localStorage.setItem('vszs-slot', String(n)); } catch { /* ignore */ } location.reload(); }
export async function renameSlot(n, name) {
  name = String(name || '').trim().slice(0, 28) || 'Welt ' + n;
  if (n === active) { curName = name; return name; }
  let d = readLocal(n); const c = await readCloud(n);
  if (c.data && (!d || (c.data.savedAt || '') >= (d.savedAt || ''))) d = c.data;
  if (!d) return name;
  d.slotName = name; try { localStorage.setItem(keyFor(n), JSON.stringify(d)); } catch { /* ignore */ }
  await writeCloud(n, d); return name;
}
export async function backups(n){return copies120(keyFor(n)).catch(()=>[]);}
export async function restore120(raw,n){
 if(n===active||n<1||n>SLOTS||readLocal(n))return false;
 if(supabase&&user){
   const {error,data}=await readCloud(n);if(error||data)return false;
 }
 const payload=JSON.parse(raw);
 payload.savedAt=new Date().toISOString();payload.slotName='Kopie · '+(payload.slotName||'Welt');
 if(readLocal(n))return false;
 localStorage.setItem(keyFor(n),JSON.stringify(payload));return true;
}
export async function deleteSlot(n) { backup120(keyFor(n),null);try { localStorage.removeItem(keyFor(n)); } catch { /* ignore */ } await deleteCloud(n); }
export const slotName = () => curName || 'Welt ' + active;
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
  const payload = { ...state, slotName: slotName(), savedAt: new Date().toISOString() };
  const cached=cacheGame(payload);
  if(cached)try{backup120(slot(),localStorage.getItem(slot()));}catch{}
  if (!supabase || !user || !checked) return cached?'lokal':'Fehler';
  const { error } = await writeCloud(active, payload);
  if (error) { console.warn(error); return cached?'lokal':'Fehler'; }
  return 'cloud';
}

export async function loadGame() {
  const local = readLocal(active);
  if (supabase && user) {
    const { data: cloud, error } = await readCloud(active);
    checked=!error;
    if (!error && cloud && (!local || (cloud.savedAt || '') >= (local.savedAt || ''))) { cacheGame(cloud); curName = cloud.slotName || ''; return cloud; }
  }
  curName = local?.slotName || '';
  return local;
}

export function cloudReady(){return checked;}
export async function resetGame() {
  backup120(slot(),null);
  try { localStorage.removeItem(slot()); } catch (e) { /* ignore */ }
  await deleteCloud(active);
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
 info.textContent=signed?'Angemeldet als '+(user.app_metadata?.spielname||user.email)+(checked?'':' · Cloud gerade nicht erreichbar.'):
   supabase?'Für ein neues Konto oder bei vergessenem Passwort nutze den Anmeldelink. Mit Passwort kannst du dich ohne Mail anmelden. Die Gastwelt bleibt auf diesem Gerät.':'Offline-Version · Gastspiel auf diesem Gerät. Für Konten öffne die Online-Version.';
 for(const id of ['mail','emailLink'])el(id).classList.toggle('hidden',signed||!supabase);
 el('logout').classList.toggle('hidden',!signed);
 let guest;
 try {guest=JSON.parse(localStorage.getItem(LOCAL));}catch{}
 const copy=el('importWorld');
 if(active===1&&signed&&checked&&!save&&guest?.v===1){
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
 if(supabase){emailFlow(supabase.auth,el,signed);spielkonto(supabase,el,user,toggle);if(user?.app_metadata?.spielname)info.textContent+=' Speichere deinen Rettungscode privat. Ohne ihn kannst du ein vergessenes Passwort nicht zurücksetzen.';}
 else el('codeArea').classList.add('hidden');
 if(callbackError||returning){
   toggle(true);
   const ok=!callbackError&&signed;
   msg.classList.toggle('warning',!ok);
   msg.textContent=ok?'Anmeldung bestätigt. Über „Zurück“ kommst du zum Spiel.':loginError({code:callbackError||'otp_expired',status:400},true);
   for(const k of ['error','error_code','error_description','code'])query.delete(k);
   history.replaceState(null,'',location.pathname+(query.size?'?'+query:''));
 }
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
