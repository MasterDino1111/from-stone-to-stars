// Co-op networking. Host-authoritative: the host runs the real simulation and owns the shared inventory,
// guests send actions and receive events plus regular state syncs.
// Transport: Supabase Realtime broadcast channel (online) or BroadcastChannel (?net=local, for testing in two tabs).
import { supabase } from './save.js';

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newCode = () => Array.from({ length: 5 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
const myId = Math.random().toString(36).slice(2, 10);

function transport(code, onMsg) {
  const name = 'vszs-coop-' + code;
  if (new URLSearchParams(location.search).get('net') === 'local' || !supabase) {
    const bc = new BroadcastChannel(name);
    bc.onmessage = e => onMsg(e.data.ev, e.data.p);
    return { ready: Promise.resolve(true), send: (ev, p) => bc.postMessage({ ev, p }), close: () => bc.close() };
  }
  const ch = supabase.channel(name, { config: { broadcast: { self: false, ack: false } } });
  ch.on('broadcast', { event: '*' }, m => onMsg(m.event, m.payload));
  const ready = new Promise(res => {
    ch.subscribe(status => { if (status === 'SUBSCRIBED') res(true); if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') res(false); });
    setTimeout(() => res(false), 10000);
  });
  return { ready, send: (ev, p) => ch.send({ type: 'broadcast', event: ev, payload: p }), close: () => supabase.removeChannel(ch) };
}

export class Coop {
  constructor() {
    this.role = 'solo'; this.code = null; this.id = myId; this.name = 'Spieler'; this.job = '';
    this.peers = new Map();       // id -> {name, host, seen, pos}
    this.handlers = {};
    this.t = null;
  }
  get active() { return this.role !== 'solo'; }
  get isHost() { return this.role === 'host'; }
  get isGuest() { return this.role === 'guest'; }
  on(ev, fn) { this.handlers[ev] = fn; }
  emit(ev, p) { this.handlers[ev]?.(p); }

  async open(code) {
    this.code = code;
    this.t = transport(code, (ev, p) => this.recv(ev, p));
    const ok = await this.t.ready;
    if (!ok) { this.t.close(); this.t = null; return false; }
    this.beat = setInterval(() => this.heartbeat(), 2000); this.heartbeat();
    return true;
  }
  async host(code = newCode(), name) {
    this.name = name || this.name; this.role = 'host';
    if (!await this.open(code)) { this.role = 'solo'; return null; }
    return code;
  }
  // resolves with the host's snapshot, or null if nobody answers
  async join(code, name) {
    this.name = name || this.name; this.role = 'guest';
    if (!await this.open(code)) { this.role = 'solo'; return { error: 'Keine Verbindung zum Co-op-Server.' }; }
    return new Promise(res => {
      let tries = 0;
      const ask = () => { this.send('hello', { name: this.name }); if (++tries > 8) { clearInterval(iv); this.leave(); res({ error: `Kein Spiel mit dem Code ${code} gefunden.` }); } };
      const iv = setInterval(ask, 1000); ask();
      this.handlers.__snap = p => { if (p.to !== this.id) return; this.authority=p.from;this.touch(p.from,p.name||'Host',true);this.emit('peers');clearInterval(iv); delete this.handlers.__snap; res({ snap: p.data, host: p.from }); };
    });
  }
  leave() {
    if (this.t) { this.send('bye', {}); this.t.close(); }
    clearInterval(this.beat); this.t = null; this.role = 'solo'; this.peers.clear(); this.emit('peers');
  }
  // messages over ~90 KB (a big world snapshot) are cut into parts: the realtime server drops oversized messages and can close the connection
  send(ev, p = {}) { if (!this.t) return; const msg = { ...p, from: this.id }, j = JSON.stringify(msg);
    if (j.length < 90000) { this.t.send(ev, msg); return; }
    const id = Math.random().toString(36).slice(2, 8), n = Math.ceil(j.length / 80000);
    for (let i = 0; i < n; i++) setTimeout(() => this.t?.send('part', { from: this.id, ev, id, i, n, d: j.slice(i * 80000, (i + 1) * 80000) }), i * 120); }
  heartbeat() {
    this.send('here', { name: this.name, host: this.isHost, job: this.job, cust: this.cust || null });
    const now = performance.now();
    for (const [id, p] of this.peers) if (now - p.seen > 30000) { this.peers.delete(id); this.emit('left', { id, ...p }); }
    this.emit('peers');
  }
  touch(id, name, host) {
    let p = this.peers.get(id), fresh = !p;
    if (!p) { p = { name, host, seen: 0 }; this.peers.set(id, p); }
    p.seen = performance.now(); if (name) p.name = name; if (host !== undefined) p.host = host;
    if (fresh) { this.emit('joined', { id, ...p }); this.emit('peers'); }
    return p;
  }
  recv(ev, p) {
    if (!p || p.from === this.id) return;
    if (ev === 'part') { const bag = (this.parts ||= new Map()), k = p.from + p.id; let e = bag.get(k); if (!e) { e = { got: 0, d: [], t: performance.now() }; bag.set(k, e); }
      if (e.d[p.i] === undefined) { e.d[p.i] = p.d; e.got++; } if (this.peers.has(p.from)) this.peers.get(p.from).seen = performance.now();
      for (const [kk, v] of bag) if (performance.now() - v.t > 60000) bag.delete(kk);
      if (e.got === p.n) { bag.delete(k); try { this.recv(p.ev, JSON.parse(e.d.join(''))); } catch (err) { console.warn('part', err); } } return; }
    if (ev === 'here') { const q = this.touch(p.from, p.name, p.host); q.job = p.job || ''; q.cust = p.cust || null; return; }
    if (ev !== 'bye' && this.peers.has(p.from)) this.peers.get(p.from).seen = performance.now();
    if (ev === 'bye') { const q = this.peers.get(p.from); if (q) { this.peers.delete(p.from); this.emit('left', { id: p.from, ...q }); this.emit('peers'); } return; }
    if (ev === 'snap') { this.handlers.__snap?.(p); return; }
    if (ev === 'hello') { if (this.isHost) { this.touch(p.from, p.name, false); this.emit('hello', p); } return; }
    if (ev === 'pos') { const q = this.touch(p.from, p.name); q.pos = p; return; }
    if (this.isHost && ev === 'act') { this.emit('act', p); return; }
    if (this.isGuest && ['ev', 'inv', 'sync', 'deny','market36'].includes(ev)) { this.emit(ev, p); return; }
    if (['rescue180','helm120','chat', 'ping', 'emote', 'race', 'rtc', 'treasure', 'trader', 'paint'].includes(ev)) { this.emit(ev, p); return; }
  }
}
