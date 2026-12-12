import { createClient } from '@supabase/supabase-js';

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const LOCAL = 'vszs-save-v1';

export const supabase = URL && KEY ? createClient(URL, KEY) : null;
let user = null;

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
    return { ok: true, id: user.id };
  } catch (e) {
    console.warn('cloud', e);
    return { ok: false, reason: 'Cloud nicht erreichbar' };
  }
}

export async function saveGame(state) {
  const payload = { ...state, savedAt: new Date().toISOString() };
  try { localStorage.setItem(LOCAL, JSON.stringify(payload)); } catch (e) { /* storage may be unavailable */ }
  if (!supabase || !user) return 'lokal';
  const { error } = await supabase.from('spielstaende').upsert({ user_id: user.id, data: payload, updated_at: payload.savedAt });
  if (error) { console.warn(error); return 'lokal'; }
  return 'cloud';
}

export async function loadGame() {
  let local = null;
  try { local = JSON.parse(localStorage.getItem(LOCAL) || 'null'); } catch (e) { local = null; }
  if (supabase && user) {
    const { data, error } = await supabase.from('spielstaende').select('data').eq('user_id', user.id).maybeSingle();
    if (!error && data?.data) {
      const cloud = data.data;
      if (!local || (cloud.savedAt || '') >= (local.savedAt || '')) return cloud;
    }
  }
  return local;
}

export async function resetGame() {
  try { localStorage.removeItem(LOCAL); } catch (e) { /* ignore */ }
  if (supabase && user) await supabase.from('spielstaende').delete().eq('user_id', user.id);
}
