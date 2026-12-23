'use strict';
// Shared state, saving, and small helpers. Everything the world remembers lives in S.
const SAVE_KEY = 'signal-lost-save-1';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const pick = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad2 = n => String(Math.floor(n)).padStart(2, '0');
const hhmm = m => { m = ((m % 1440) + 1440) % 1440; return pad2(m / 60) + pad2(m % 60); };
const $ = id => document.getElementById(id);

function freshState() {
  return {
    v: 1, started: false, name: '', day: 1, t: 490, // minutes past midnight
    pos: null, yaw: 0, boat: null, fuel: 72,
    gen: false, relays: [], tie: false, doors: {},
    wx: 'haze', wxNext: 'clear', wxUntil: 620, forecastWrong: false,
    flags: {}, log: [], docs: ['form', 'packet', 'schedule', 'freqs', 'opnote'], tapes: [], recN: 0,
    wall: { cards: [], strings: [] }, chart: [],
    echo: { used: [], last: 0, heard: [], count: 0 }, mlog: [], startup: null,
    said: [], reed: 0, tin: null, mara: 0, maraDay: 0, master: 1127, ended: [], choice: {}, night: null, fixed: {}, sheet: [], chat: 0, wire: 0, typed: []
  };
}
let S = freshState();
let playSeconds = 0; // real seconds this sitting

function save() {
  if (!S.started) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* storage may be unavailable */ }
}
function loadSave() {
  try { const d = JSON.parse(localStorage.getItem(SAVE_KEY)); if (!d || d.v !== 1) return null; if (!d.fixed) d.fixed = { alpha: 1, break: 1, skerry: 1, dredge: 1 }; return Object.assign(freshState(), d); }
  catch (e) { return null; }
}
const flag = k => !!S.flags[k];
const setFlag = k => { if (!S.flags[k]) { S.flags[k] = S.day * 1440 + S.t; save(); } };
const now = () => S.day * 1440 + S.t;
const powered = place => place === 'alpha' ? S.gen : place === 'blind' ? true : S.relays.includes(place);
const PLACE = { alpha: 'Alpha', break: 'Breakwater', skerry: 'Skerry North', dredge: 'the Dredge', blind: 'here', sea: 'at sea' };
