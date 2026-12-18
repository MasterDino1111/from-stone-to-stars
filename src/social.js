import { ITEMS } from './data.js';
import { ITEM_ICONS } from './visuals.js';
import { supabase } from './save.js';
import { PRICE } from './v10.js';

// =====================================================================================
// v1.1 Freunde & Gemeinschaft: Freundescode, Freundesliste mit Online-Status, direkt beitreten, Einladungen,
// Geschenke, Chat, Bestenlisten, Profilkarte, Wochen-Challenge und eine Handelsstation für alle Spieler.
// Braucht die Online-Version (Supabase). Profil und Wochen-Challenge funktionieren auch ohne.
// =====================================================================================
const WEEKLY = [
  { id: 'taler', name: 'Erz-Magnat', desc: 'Verdiene diese Woche 3000 Taler im Erzverkauf', stat: s => s.stats.sold || 0, goal: 3000 },
  { id: 'arten', name: 'Naturforscher', desc: 'Entdecke diese Woche 12 neue Arten auf Planeten', stat: s => Object.values(s.disc || {}).reduce((a, d) => a + d.f.length + d.a.length, 0), goal: 12 },
  { id: 'holz', name: 'Holzfäller', desc: 'Sammle diese Woche 400 Holz', stat: s => s.stats.holz || 0, goal: 400 },
  { id: 'graben', name: 'Maulwurf', desc: 'Grabe diese Woche 150 Mal mit der Schaufel', stat: s => s.stats.gegraben || 0, goal: 150 },
  { id: 'kupfer', name: 'Kupferschmied', desc: 'Stelle diese Woche 150 Kupfer her', stat: s => s.stats.kupfer || 0, goal: 150 },
  { id: 'planeten', name: 'Sternenreisender', desc: 'Lande diese Woche auf 4 verschiedenen Planeten', stat: s => s.week?.planets?.length || 0, goal: 4 },
];
const weekNo = () => Math.floor((Date.now() / 864e5 + 3) / 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ago = t => { const s = (Date.now() - new Date(t)) / 1000; return s < 90 ? 'gerade eben' : s < 3600 ? `vor ${Math.round(s / 60)} Min.` : s < 86400 ? `vor ${Math.round(s / 3600)} Std.` : `vor ${Math.round(s / 86400)} Tagen`; };
const SUIT = { weiss: '#f2f2f2', orange: '#f08a3c', blau: '#3f8fd8', gruen: '#5fb85a', rot: '#d84a3a', lila: '#a07fe0', tarn: '#6b7a3a', glut: '#d0502a', gelb: '#ffd23a', tuerkis: '#3fd0c8' };

export function createSocial(ctx) {
  const { state, settings, toast, give, $ } = ctx;
  let me = null, uid = null, online = !!supabase, friends = [], requests = [], outgoing = [], mail = [], chats = {}, tab = 'freunde', el = null, chatWith = null;
  state.week ||= null; state.visited ||= [];

  // ------------------------------------------------ weekly challenge (works offline too)
  function week() {
    const w = weekNo(), ch = WEEKLY[w % WEEKLY.length];
    if (!state.week || state.week.w !== w) state.week = { w, id: ch.id, start: ch.id==='planeten'?0:ch.stat(state), planets:[], done: false };
    const prog = Math.max(0, ch.stat(state) - state.week.start);
    if (!ctx.away() && !state.week.done && prog >= ch.goal) { state.week.done = true; ctx.earn(500); toast(`Wochen-Challenge „${ch.name}“ geschafft! +500 Taler`); ctx.sound.jingle?.(); }
    return { ch, prog: Math.min(prog, ch.goal), done: state.week.done, left: Math.ceil(((weekNo() + 1) * 7 - 3) - Date.now() / 864e5) };
  }

  // ------------------------------------------------ profile
  const myStats = () => { const w = week(); return { taler: Math.floor(state.money || 0), verdient: state.stats.sold || 0,
    arten: Object.values(state.disc || {}).reduce((a, d) => a + d.f.length + d.a.length, 0), planeten: (state.visited || []).length,
    erfolge: ctx.ach?.done?.size || 0, gebaeude: ctx.world?.buildings.length || 0, woche: w.done ? w.ch.goal : w.prog, wocheId: state.week?.w, zeit: Math.round((state.stats.zeit || 0) / 60) }; };
  const karte = () => (ctx.world?.buildings || []).slice(0, 500).map(b => [b.x, b.z, b.def.size, b.def.kind === 'belt' ? 1 : b.def.kind === 'house' ? 2 : b.def.kind === 'floor' ? 3 : 0]);
  let started=false;
  async function init() {
    if(started)return;
    started=true;
    setInterval(()=>{if(!ctx.away())week();},5000);
    if (!supabase) { online = false; return; }
    try {
      const { data: s } = await supabase.auth.getSession(); uid = s.session?.user?.id; if (!uid) { online = false; return; }
      const { data } = await supabase.from('spieler').select('*').eq('user_id', uid).maybeSingle();
      if (data) me = data;
      else for (let k = 0; k < 6 && !me; k++) {
        const base = (settings.name || 'ASTRO').normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase().padEnd(4, 'X').slice(0, 4);
        const code = `${base}-${String(Math.floor(1000 + Math.random() * 9000))}`;
        const r = await supabase.from('spieler').insert({ user_id: uid, name: (settings.name || 'Astronaut').slice(0, 24), code, stats: myStats() }).select().single();
        if (!r.error) me = r.data;
      }
      if(!me){online=false;if(el)render();return;}
      await refresh(); if(el)render();setInterval(() => sync().catch(() => {}), 30000); setInterval(() => pollMail().catch(() => {}), 15000); sync(); pollMail();
    } catch (e) { console.warn('social', e); online = false; }
  }
  async function sync() {
    if (!online || !me || ctx.away()) return;
    const ort = ctx.place();
    await supabase.from('spieler').update({ name: (settings.name || me.name).slice(0, 24), stats: myStats(), looks: { suit: settings.suit, visor: settings.visor }, karte: { b: karte() }, raum: ctx.coop.isHost ? ctx.coop.code : null, ort, gesehen: new Date().toISOString() }).eq('user_id', uid);
  }
  async function refresh() {
    if (!online || !uid) return;
    const { data: rel } = await supabase.from('freunde').select('*');
    const ids = new Set(); (rel || []).forEach(r => ids.add(r.a === uid ? r.b : r.a));
    const { data: ps } = ids.size ? await supabase.from('spieler').select('user_id,name,code,stats,looks,raum,ort,gesehen,karte').in('user_id', [...ids]) : { data: [] };
    const {data:pending}=(rel||[]).some(r=>!r.ok)?await supabase.rpc('spiel_kontakte',{}):{data:[]};
    const P=Object.fromEntries([...(pending||[]),...(ps||[])].map(p=>[p.user_id,p]));
    friends = (rel || []).filter(r => r.ok).map(r => P[r.a === uid ? r.b : r.a]).filter(Boolean);
    requests = (rel || []).filter(r => !r.ok && r.b === uid).map(r => P[r.a]).filter(Boolean);
    outgoing = (rel || []).filter(r => !r.ok && r.a === uid).map(r => P[r.b]).filter(Boolean);
    badge();
  }
  const isOnline = p => Date.now() - new Date(p.gesehen) < 80000;
  // ------------------------------------------------ mailbox: gifts, invites, chat, market income
  async function pollMail() {
    if (!online || !uid) return;
    const { data } = await supabase.from('post').select('*').eq('an', uid).eq('gelesen', false).order('erstellt').limit(50);
    for (const m of data || []) {
      const value=m.art==='geschenk'||m.art==='erloes';
      if(value&&ctx.away())continue;
      const claimed=await supabase.from('post').update({gelesen:true}).eq('id',m.id).eq('an',uid).eq('gelesen',false).select('id');
      if(!claimed.data?.length)continue;
      const from = friends.find(f => f.user_id === m.von)?.name || 'Ein Spieler';
      if (m.art === 'geschenk') { if (m.data.taler>0) ctx.earn(Math.min(100000, Number(m.data.taler))); if (Object.hasOwn(ITEMS,m.data.item)&&m.data.menge>0) give(m.data.item, Math.min(999, Number(m.data.menge)));
        toast(`🎁 Geschenk von ${from}: ${m.data.taler ? m.data.taler + ' Taler' : (m.data.menge + ' ' + ITEMS[m.data.item]?.name)}`); ctx.sound.jingle?.();  }
      else if (m.art === 'erloes') { ctx.earn(m.data.preis | 0); toast(`🛰️ Handelsstation: ${m.data.menge} ${ITEMS[m.data.item]?.name || m.data.item} verkauft für ${m.data.preis} Taler`); ctx.sound.jingle?.();  }
      else if (m.art === 'einladung') { invitePop(from, m.data.raum);  }
      else if (m.art === 'chat') { (chats[m.von] ||= []).push({ me: false, t: m.data.text, at: m.erstellt }); mail.push(m); if (chatWith !== m.von) toast(`💬 ${from}: ${String(m.data.text).slice(0, 80)}`);  if(el&&tab==='freunde'&&chatWith===m.von){const draft=el.querySelector('#ct')?.value||'';render();el.querySelector('#ct').value=draft;} }
      if(value)ctx.persist();
    }
    badge();
  }

  const send = (an, art, data) => supabase.from('post').insert({ an, art, data });
  function invitePop(from, raum) {
    if(!/^[a-z0-9]{5}$/i.test(raum))return;
    const d = document.createElement('div'); d.className = 'panel'; d.style.cssText = 'position:fixed;right:14px;top:120px;z-index:35;padding:12px 14px;max-width:280px';
    d.innerHTML = `<b>🚀 ${esc(from)} lädt dich ein!</b><div style="margin:6px 0 10px;color:var(--quiet);font-size:13px">In seine Welt (Code ${esc(raum)})</div><button class="go">Beitreten</button> <button class="no">Später</button>`;
    for (const b of d.querySelectorAll('button')) b.style.cssText = 'border:0;border-radius:8px;padding:6px 10px;font-weight:800;cursor:pointer;' + (b.className === 'go' ? 'background:var(--accent);color:#1a1108' : 'background:rgba(255,255,255,.1);color:var(--ink)');
    d.querySelector('.go').onclick = () => { d.remove();close(); ctx.joinRoom(raum); }; d.querySelector('.no').onclick = () => d.remove();
    document.body.appendChild(d); ctx.sound.jingle?.(); setTimeout(() => d.remove(), 60000);
  }
  const badge = () => { const n = requests.length; const b = $('btnFriends'); if (b) b.innerHTML = `👥 Freunde${n ? ` <i style="background:#ff6b5b;color:#fff;border-radius:8px;padding:0 6px;font-style:normal">${n}</i>` : ''}`; };

  // ------------------------------------------------ UI
  const css = document.createElement('style');
  css.textContent = `#social .tabs{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0 12px}#social .tabs button{border:1px solid var(--line);background:rgba(255,255,255,.05);color:var(--ink);border-radius:10px;padding:6px 11px;font-weight:700;cursor:pointer}
  #social .tabs button.on{border-color:var(--accent);background:rgba(240,138,60,.2)}#social .row{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--line);border-radius:11px;margin-bottom:6px;background:rgba(255,255,255,.03)}
  #social .row .grow{flex:1;min-width:0}#social .row small{color:var(--quiet);display:block}#social .dot{width:10px;height:10px;border-radius:50%;flex:none}#social .av{width:34px;height:34px;border-radius:50%;flex:none;display:grid;place-items:center;font-size:18px;border:2px solid rgba(255,255,255,.25)}
  #social button.sm{border:0;border-radius:8px;padding:5px 9px;font-weight:700;cursor:pointer;background:rgba(255,255,255,.1);color:var(--ink)}#social button.sm.a{background:var(--accent);color:#1a1108}
  #social .row{flex-wrap:wrap}#social .grow{overflow-wrap:anywhere}#social input,#social select{min-width:0;max-width:100%;background:rgba(0,0,0,.3);border:1px solid var(--line);color:var(--ink);border-radius:8px;padding:7px 9px;font:inherit;font-size:14px}
  #social .note{color:var(--quiet);font-size:13px;margin:6px 0}#social .chat{max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:4px;margin:8px 0}
  #social .msg{overflow-wrap:anywhere;padding:6px 10px;border-radius:10px;max-width:80%;font-size:13.5px}#social .msg.me{align-self:flex-end;background:rgba(240,138,60,.25)}#social .msg.th{align-self:flex-start;background:rgba(255,255,255,.08)}
  #social canvas{width:100%;max-width:420px;border-radius:12px;background:#2b5a7a;display:block;margin:8px auto}#social table{width:100%;border-collapse:collapse;font-size:14px}#social td,#social th{padding:6px 8px;text-align:left;border-bottom:1px solid var(--line)}
  #social .bar{height:10px;border-radius:5px;background:rgba(0,0,0,.4);overflow:hidden;margin:6px 0}#social .bar i{display:block;height:100%;background:var(--accent)}`;
  document.head.appendChild(css);
  const avatar = p => `<span class="av" style="background:${SUIT[p?.looks?.suit] || '#f2f2f2'}">👨‍🚀</span>`;
  const needOnline = () => `<div class="note">Dafür brauchst du die Online-Version auf <b>from-stone-to-stars.vercel.app</b>. Diese Version hier hat keine Verbindung zum Server.</div>`;
  function open(t) { if(t)tab=t;render();const current=el;
    if(online&&uid&&tab==='freunde')refresh().then(()=>{if(el===current&&!el.contains(document.activeElement)&&!el.querySelector('#fc')?.value)render();});
  }
  function close() { el?.remove(); el = null; chatWith = null; }
  function render() {
    el?.remove(); el = document.createElement('div'); el.id = 'social'; el.className = 'v10m';
    const T = [['freunde', '👥 Freunde'], ['beste', '🏆 Bestenliste'], ['woche', '📅 Woche'], ['markt', '🛰️ Handelsstation'], ['profil', '🪪 Profil']];
    el.innerHTML = `<div class="panel"><button class="x">×</button><h2>Gemeinschaft</h2><div class="tabs">${T.map(([k, n]) => `<button data-t="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div><div id="sBody"></div></div>`;
    document.body.appendChild(el);
    el.querySelector('.x').onclick = close; el.onclick = e => { if (e.target === el) close(); };
    el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; chatWith = null; open(); });
    const B = el.querySelector('#sBody');
    ({ freunde: tFriends, beste: tBoard, woche: tWeek, markt: tMarket, profil: tProfile })[tab](B);
  }
  function tFriends(B) {
    if (!online) { B.innerHTML = needOnline(); return; }
    if(!me){B.textContent='Freundescode wird geladen …';return;}
    if (chatWith) return tChat(B);
    B.innerHTML = `<div class="note">Dein Freundescode: <b style="font-size:16px;color:#ffd23a">${esc(me?.code || '…')}</b> <button class="sm" id="cp">Kopieren</button></div>
      <div style="display:flex;gap:6px;margin-bottom:12px"><input id="fc" placeholder="Freundescode, z. B. DINO-4821" maxlength="9" style="flex:1;text-transform:uppercase"><button class="sm a" id="add">Hinzufügen</button></div>
      ${requests.length ? '<h3>Anfragen</h3>' + requests.map(p => `<div class="row">${avatar(p)}<div class="grow"><b>${esc(p.name)}</b><small>${esc(p.code)} möchte dein Freund sein</small></div><button class="sm a" data-acc="${p.user_id}">Annehmen</button><button class="sm" data-del="${p.user_id}">Ablehnen</button></div>`).join('') : ''}
      <h3>Freunde (${friends.length})</h3>${friends.length ? friends.sort((a, b) => isOnline(b) - isOnline(a)).map(p => { const on = isOnline(p);
        return `<div class="row"><span class="dot" style="background:${on ? '#7dff6a' : '#666'}"></span>${avatar(p)}<div class="grow"><b>${esc(p.name)}</b><small>${on ? (p.ort ? 'Online · ' + esc(p.ort) : 'Online') : 'Zuletzt ' + ago(p.gesehen)} · ${Number(p.stats?.taler)||0} Taler · ${Number(p.stats?.planeten)||0} Planeten</small></div>
          ${on && p.raum ? `<button class="sm a" data-join="${esc(p.raum)}">Beitreten</button>` : ''}<button class="sm" data-inv="${p.user_id}" title="In deine Welt einladen">Einladen</button><button class="sm" data-gift="${p.user_id}" title="Geschenk">🎁</button><button class="sm" data-chat="${p.user_id}" title="Chat">💬</button><button class="sm" data-visit="${p.user_id}" title="Insel ansehen">🗺️</button></div>`; }).join('')
        : '<div class="note">Noch keine Freunde. Gib einem Freund deinen Code oder trag seinen oben ein.</div>'}
      ${outgoing.length ? `<div class="note">Gesendete Anfragen: ${outgoing.map(p => esc(p.name)).join(', ')}</div>` : ''}<div id="pop"></div>`;
    B.querySelector('#cp').onclick = () => { navigator.clipboard?.writeText(me?.code || '').catch(() => {}); toast('Freundescode kopiert'); };
    B.querySelector('#add').onclick = async () => { const code = B.querySelector('#fc').value.trim().toUpperCase(); if (!/^[A-Z0-9]{4}-[0-9]{4}$/.test(code)) return toast('Der Code sieht so aus: ABCD-1234', true);
      if (code === me?.code) return toast('Das ist dein eigener Code 🙂', true);
      const { data: p } = await supabase.rpc('spiel_kontakte',{p_code:code}).maybeSingle(); if (!p) return toast('Keinen Spieler mit diesem Code gefunden.', true);
      if (requests.some(r => r.user_id === p.user_id)) { await supabase.from('freunde').update({ ok: true }).eq('a', p.user_id).eq('b', uid); toast(`Du und ${p.name} seid jetzt Freunde!`); }
      else { const r = await supabase.from('freunde').insert({ a: uid, b: p.user_id }); toast(r.error ? 'Anfrage existiert schon.' : `Freundschaftsanfrage an ${p.name} gesendet`); }
      open(); };
    B.querySelectorAll('[data-acc]').forEach(b => b.onclick = async () => { await supabase.from('freunde').update({ ok: true }).eq('a', b.dataset.acc).eq('b', uid); toast('Neuer Freund!'); ctx.sound.jingle?.(); open(); });
    B.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { await supabase.from('freunde').delete().or(`and(a.eq.${b.dataset.del},b.eq.${uid}),and(a.eq.${uid},b.eq.${b.dataset.del})`); open(); });
    B.querySelectorAll('[data-join]').forEach(b => b.onclick = () => { close(); ctx.joinRoom(b.dataset.join); });
    B.querySelectorAll('[data-inv]').forEach(b => b.onclick = async () => { const raum = await ctx.ensureHost(); if (!raum) return; const r = await send(b.dataset.inv, 'einladung', { raum }); toast(r.error ? 'Einladung fehlgeschlagen' : 'Einladung gesendet'); sync(); });
    B.querySelectorAll('[data-chat]').forEach(b => b.onclick = () => { chatWith = b.dataset.chat; loadChat().then(()=>{if(el&&chatWith===b.dataset.chat)render()}); });
    B.querySelectorAll('[data-gift]').forEach(b => b.onclick = () => giftPop(B.querySelector('#pop'), b.dataset.gift));
    B.querySelectorAll('[data-visit]').forEach(b => b.onclick = () => visit(B.querySelector('#pop'), friends.find(f => f.user_id === b.dataset.visit)));
  }
  function giftPop(box, to) {
    if(ctx.away())return toast('Geschenke verschickst du von deiner eigenen Insel.',true);
    const items = Object.keys(ITEMS).filter(k => state.inv[k] > 0);
    box.innerHTML = `<div class="row" style="flex-wrap:wrap"><b>🎁 Geschenk an ${esc(friends.find(f => f.user_id === to)?.name)}</b><select id="gi"><option value="__taler">🪙 Taler (${Math.floor(state.money)})</option>${items.map(k => `<option value="${k}">${ITEM_ICONS[k] || ''} ${ITEMS[k].name} (${state.inv[k]})</option>`).join('')}</select><input id="gn" type="number" min="1" value="10" style="width:90px"><button class="sm a" id="gs">Senden</button></div>`;
    box.querySelector('#gs').onclick = async () => { const k = box.querySelector('#gi').value, n = Math.floor(+box.querySelector('#gn').value);
      if (!(n > 0)||n>(k==='__taler'?100000:999))return toast('Wähle 1–999 Gegenstände oder bis zu 100000 Taler.',true); if (k === '__taler' ? state.money < n : state.inv[k] < n) return toast('So viel hast du nicht.', true);
      const btn=box.querySelector('#gs');btn.disabled=true; const r = await send(to, 'geschenk', k === '__taler' ? { taler: n } : { item: k, menge: n }); if (r.error){btn.disabled=false;return toast('Senden fehlgeschlagen', true);}ctx.persist();
      if (k === '__taler') ctx.earn(-n); else ctx.spendItem(k, n); toast('Geschenk verschickt! Es kommt an, sobald dein Freund online ist.'); box.innerHTML = ''; };
  }
  function visit(box, p) {
    const b = Array.isArray(p?.karte?.b)?p.karte.b.filter(Array.isArray).slice(0,500):[];
    box.innerHTML = `<div class="row" style="display:block"><b>🗺️ Insel von ${esc(p.name)}</b><small>${b.length} Gebäude · ${Number(p.stats?.arten)||0} entdeckte Arten · ${Number(p.stats?.erfolge)||0} Erfolge · ${Number(p.stats?.zeit)||0} Min. gespielt</small><canvas width="420" height="420"></canvas></div>`;
    const c = box.querySelector('canvas'), g = c.getContext('2d'), S = 420 / 264, cx = 210;
    g.fillStyle = '#2b6a8a'; g.fillRect(0, 0, 420, 420); g.fillStyle = '#7fa650'; g.beginPath(); g.ellipse(cx, cx, 124 * S, 124 * S / 1.08, 0, 0, 7); g.fill();
    g.fillStyle = '#3e9bc8'; for (let z = -120; z < 120; z += 2) { const x = -13 + 5 * Math.sin(z / 9) + 2 * Math.sin(z / 4.3); g.fillRect(cx + x * S - 2, cx + z * S, 4, 2 * S); }
    for (const [x, z, s, k] of b) { g.fillStyle = ['#f08a3c', '#d9b07a', '#e8d8b0', '#a8804e'][k] || '#f08a3c'; g.fillRect(cx + x * S, cx + z * S, Math.max(1.5, s * S), Math.max(1.5, s * S)); }
  }
  async function loadChat() {
    const peer=chatWith;const { data } = await supabase.from('post').select('*').eq('art', 'chat').or(`and(von.eq.${uid},an.eq.${chatWith}),and(von.eq.${chatWith},an.eq.${uid})`).order('erstellt', { ascending: false }).limit(40);
    if(chatWith!==peer)return;chats[chatWith] = (data || []).reverse().map(m => ({ me: m.von === uid, t: m.data.text, at: m.erstellt }));
  }
  function tChat(B) {
    const p = friends.find(f => f.user_id === chatWith), L = chats[chatWith] || [];
    B.innerHTML = `<button class="sm" id="back">← Zurück</button> <b>💬 ${esc(p?.name)}</b><div class="chat">${L.map(m => `<div class="msg ${m.me ? 'me' : 'th'}">${esc(m.t)}</div>`).join('') || '<div class="note">Noch keine Nachrichten.</div>'}</div>
      <div style="display:flex;gap:6px"><input id="ct" maxlength="200" placeholder="Nachricht …" style="flex:1"><button class="sm a" id="cs">Senden</button></div>`;
    const ch = B.querySelector('.chat'); ch.scrollTop = 1e6;
    B.querySelector('#back').onclick = () => { chatWith = null; render(); };
    const go = async () => { const t = B.querySelector('#ct').value.trim(); if (!t) return; const r = await send(chatWith, 'chat', { text: t.slice(0, 200) }); if (r.error) return toast('Nachricht nicht gesendet', true); (chats[chatWith] ||= []).push({ me: true, t }); render(); };
    B.querySelector('#cs').onclick = go; B.querySelector('#ct').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go(); }; B.querySelector('#ct').focus();
  }
  let boardKey = 'taler', boardFriends = false;
  async function tBoard(B) {
    if (!online) { B.innerHTML = needOnline(); return; }
    const K = [['taler', '🪙 Taler'], ['arten', '🔬 Arten'], ['planeten', '🪐 Planeten'], ['woche', '📅 Woche'], ['erfolge', '🏅 Erfolge']];
    B.innerHTML = `<div class="tabs">${K.map(([k, n]) => `<button data-k="${k}" class="${boardKey === k ? 'on' : ''}">${n}</button>`).join('')}<button data-f="1" class="${boardFriends ? 'on' : ''}">Nur Freunde</button></div><div id="bl" class="note">Lade …</div>`;
    B.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { boardKey = b.dataset.k; tBoard(B); });
    B.querySelector('[data-f]').onclick = () => { boardFriends = !boardFriends; tBoard(B); };
    let q = supabase.rpc('spiel_rangliste',{}).order(`stats->${boardKey}`, { ascending: false, nullsFirst: false }).limit(25);
    if (boardKey === 'woche') q = q.eq('stats->>wocheId', String(weekNo()));
    if (boardFriends) q = q.in('user_id', [uid, ...friends.map(f => f.user_id)]);
    const { data, error } = await q; const bl = B.querySelector('#bl'); if (!bl) return;
    if (error) { bl.textContent = 'Bestenliste konnte nicht geladen werden.'; return; }
    bl.outerHTML = `<table><tr><th>#</th><th>Spieler</th><th>${K.find(k => k[0] === boardKey)[1]}</th></tr>${(data || []).map((p, i) => `<tr style="${p.user_id === uid ? 'background:rgba(240,138,60,.15)' : ''}"><td>${['🥇', '🥈', '🥉'][i] || i + 1}</td><td>${avatar(p)} ${esc(p.name)}</td><td><b>${Number(p.stats?.[boardKey])||0}</b></td></tr>`).join('')}</table>`;
  }
  function tWeek(B) {
    const w = week();
    B.innerHTML = `<div class="row" style="display:block"><b style="font-size:18px">📅 ${w.ch.name}</b><small>${w.ch.desc} · noch ${w.left} ${w.left === 1 ? 'Tag' : 'Tage'}</small>
      <div class="bar"><i style="width:${w.prog / w.ch.goal * 100}%"></i></div><b>${w.prog} / ${w.ch.goal}</b> ${w.done ? '✅ Geschafft! +500 Taler' : '· Belohnung: 500 Taler'}</div>
      <div class="note">Jeden Montag gibt es eine neue Challenge für alle Spieler. In der Bestenliste unter „Woche“ siehst du, wer am weitesten ist.</div>`;
  }
  let mkSort = 'neu';
  async function tMarket(B) {
    if(ctx.away()){B.textContent='Handeln kannst du in deiner eigenen Welt.';return;}
    if (!online) { B.innerHTML = needOnline(); return; }
    const items = Object.keys(PRICE).filter(k => state.inv[k] > 0);
    B.innerHTML = `<div class="note">Hier verkaufen und kaufen alle Spieler untereinander. Der Händler zahlt fix, hier bestimmst du den Preis selbst. Du hast <b style="color:#ffd23a">${Math.floor(state.money)} Taler</b>.</div>
      <div class="row" style="flex-wrap:wrap"><b>Angebot einstellen:</b><select id="mi">${items.map(k => `<option value="${k}">${ITEM_ICONS[k] || ''} ${ITEMS[k].name} (${state.inv[k]})</option>`).join('') || '<option value="">Nichts im Inventar</option>'}</select>
      <input id="mn" type="number" min="1" value="10" style="width:80px" title="Menge"><input id="mp" type="number" min="1" value="50" style="width:90px" title="Preis in Taler"><button class="sm a" id="ms">Einstellen</button></div>
      <div id="ml" class="note">Lade Angebote …</div>`;
    const mi = B.querySelector('#mi'), upd = () => { const k = mi.value; if (k) B.querySelector('#mp').value = Math.max(1, Math.round(PRICE[k] * 1.2 * +B.querySelector('#mn').value)); };
    mi.onchange = upd; B.querySelector('#mn').oninput = upd; upd();
    B.querySelector('#ms').onclick = async () => { const k = mi.value, n = Math.floor(+B.querySelector('#mn').value), p = Math.floor(+B.querySelector('#mp').value);
      if (!k || !(n > 0) || !(p > 0) || state.inv[k] < n) return toast('Das geht so nicht.', true);
      const submit=B.querySelector('#ms');submit.disabled=true;const r = await supabase.from('markt').insert({ name: (settings.name || 'Astronaut').slice(0, 24), item: k, menge: n, preis: p }); if (r.error){submit.disabled=false;return toast('Angebot fehlgeschlagen', true);}ctx.persist();
      ctx.spendItem(k, n); toast('Angebot eingestellt. Wenn jemand kauft, bekommst du die Taler per Post.'); tMarket(B); };
    const { data } = await supabase.from('markt').select('*').eq('verkauft', false).order('erstellt', { ascending: false }).limit(60);
    const ml = B.querySelector('#ml'); if (!ml) return;
    const L = (data||[]).filter(o=>Object.hasOwn(ITEMS,o.item)&&o.preis>0&&o.menge>0), mine = L.filter(o => o.verkaeufer === uid), others = L.filter(o => o.verkaeufer !== uid);
    ml.outerHTML = `<h3>Angebote (${others.length})</h3>${others.map(o => `<div class="row"><span style="font-size:22px">${ITEM_ICONS[o.item] || '◆'}</span><div class="grow"><b>${o.menge} ${esc(ITEMS[o.item]?.name || o.item)}</b><small>von ${esc(o.name)} · ${ago(o.erstellt)} · Händlerwert ${(PRICE[o.item] || 1) * o.menge}</small></div><b style="color:#ffd23a">${o.preis} 🪙</b><button class="sm a" data-buy="${o.id}" ${state.money < o.preis ? 'disabled' : ''}>Kaufen</button></div>`).join('') || '<div class="note">Gerade keine Angebote.</div>'}
      ${mine.length ? `<h3>Deine Angebote</h3>${mine.map(o => `<div class="row"><span style="font-size:22px">${ITEM_ICONS[o.item] || '◆'}</span><div class="grow"><b>${o.menge} ${esc(ITEMS[o.item]?.name || o.item)}</b><small>${ago(o.erstellt)}</small></div><b>${o.preis} 🪙</b><button class="sm" data-back="${o.id}">Zurückziehen</button></div>`).join('')}` : ''}`;
    B.querySelectorAll('[data-buy]').forEach(b => b.onclick = async () => { const o = others.find(x => x.id == b.dataset.buy); if (state.money < o.preis) return toast('Zu wenig Taler', true);
      b.disabled = true; const { data: r, error } = await supabase.rpc('markt_kaufen', { p_id: o.id }); if (error || !r) { toast('Schon verkauft, schade!', true); return tMarket(B); }
      ctx.persist();ctx.earn(-o.preis); give(o.item, o.menge); toast(`Gekauft: ${o.menge} ${ITEMS[o.item]?.name}`); ctx.sound.jingle?.(); tMarket(B); });
    B.querySelectorAll('[data-back]').forEach(b => b.onclick = async () => { const o = mine.find(x => x.id == b.dataset.back); const { error, count } = await supabase.from('markt').delete({ count: 'exact' }).eq('id', o.id).eq('verkauft', false);
      if (!error && count) {ctx.persist(); give(o.item, o.menge); toast('Angebot zurückgezogen'); } else toast('Wurde gerade verkauft!'); tMarket(B); });
  }
  function tProfile(B) {
    const s = myStats();
    B.innerHTML = `<div class="row" style="align-items:flex-start;gap:16px"><span class="av" style="width:84px;height:84px;font-size:46px;background:${SUIT[settings.suit] || '#f2f2f2'}">👨‍🚀</span><div class="grow">
      <input id="pn" value="${esc(settings.name || 'Astronaut')}" maxlength="24" style="font-size:18px;font-weight:800;width:100%"><small style="margin-top:6px">${online && me ? `Freundescode: <b style="color:#ffd23a">${esc(me.code)}</b>` : 'Freundescode gibt es in der Online-Version'}</small></div></div>
      <table>${[['🪙 Taler', s.taler], ['💰 Insgesamt verdient', s.verdient], ['🔬 Entdeckte Arten', s.arten], ['🪐 Besuchte Planeten', `${s.planeten} / 6`], ['🏅 Erfolge', s.erfolge], ['🏗️ Gebäude', s.gebaeude], ['⏱️ Spielzeit', `${s.zeit} Min.`]].map(([a, b]) => `<tr><td>${a}</td><td><b>${b}</b></td></tr>`).join('')}</table>`;
    const pn = B.querySelector('#pn'); pn.onkeydown = e => e.stopPropagation(); pn.onchange = () => { settings.name = pn.value.trim().slice(0, 24) || 'Astronaut'; ctx.saveSettings(); sync(); toast('Name gespeichert'); };
  }
  return { init, open, close, sync, week, get isOpen() { return !!el; }, visitedPlanet(i) { week();state.week.planets??=[];if(!state.week.planets.includes(i))state.week.planets.push(i);if (!state.visited.includes(i)) state.visited.push(i);week(); } };
}
