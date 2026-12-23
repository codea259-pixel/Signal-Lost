// node tests/content.js : checks the written material holds together. No dependencies.
const fs = require('fs'), path = require('path'), vm = require('vm'); let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
const src = ['core', 'story', 'story-late', 'pace', 'last'].map(f => fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8')).join('\n').replace(/'use strict';/g, '');
const audio = fs.readFileSync(path.join(__dirname, '../js/audio.js'), 'utf8'), voices = new Set([...audio.match(/const VO = \{(.*?)\};/s)[1].matchAll(/(\w+):/g)].map(m => m[1]).concat('noise', 'me'));
const c = vm.createContext({ console, Math, tideNext: () => 0, tide: () => 0, document: {}, localStorage: { setItem() {}, getItem: () => null } });
vm.runInContext(src + ';this.X={COPIES,ROOM,PICKUP,RINGS,HAILS,CHATS,DOCS,TAPES,REED,MARA,ECHOES,PAIRS,ENDINGS,TRAFFIC,get S(){return S},setS(v){S=v},freshState};', c); const X = c.X;
const V = (v, w) => voices.has(v) || fail(`unknown voice ${v} in ${w}`);
for (const variant of [0, 1, 2]) { const s = X.freshState(); s.name = '<b>Test</b>'; s.day = 1 + variant * 3; s.typed = [{ t: 2000, x: 'Kettle on, Alpha.' }]; s.sheet = [{ p: 'alpha', d: 1, t: 500, v: 1004 }, { p: 'break', d: 1, t: 700, v: 1002 }]; if (variant) { s.said = ['a', 'b']; s.tin = 'dredge'; s.startup = ['generator', 'radio']; s.wall.strings = [1]; s.choice = variant === 1 ? { bell: 'up', last: 'home', ward: 'name', chen: 'rain' } : { bell: 'down', last: 'stay', ward: 'decline', chen: 'breath' }; } X.setS(s);
  for (const k in X.DOCS) { const h = X.DOCS[k].b(); if (/undefined|NaN|\[object/.test(h)) fail(`doc ${k} renders badly`); if (h.includes('<b>Test')) fail(`doc ${k} does not escape the name`); }
  for (const k in X.TAPES) { let t = -1; for (const l of X.TAPES[k].lines) { V(l[1], 'tape ' + k); if (l[0] < t) fail(`tape ${k} out of order at ${l[0]}`); t = l[0]; if (/undefined/.test(l[2])) fail('tape ' + k); } }
  for (const k in X.TRAFFIC) for (const l of X.TRAFFIC[k]()) V(l[0], 'traffic ' + k); for (const k in X.ENDINGS) if (X.ENDINGS[k].p().length < 3) fail('ending ' + k); }
for (const [n, A] of [['REED', X.REED], ['MARA', X.MARA], ['CHATS', X.CHATS]]) A.forEach((q, i) => { q.when(); const seen = new Set(), go = k => { if (seen.has(k)) return; seen.add(k); const N = q.n[k]; if (!N) return fail(`${n}[${i}] missing node ${k}`); N.say.forEach(s => V(s[0], n + i)); N.o.forEach(o => go(o[1])); }; go(0); for (const k in q.n) if (!seen.has(+k)) fail(`${n}[${i}] node ${k} unreachable`); });
for (const e of X.ECHOES) { V(e.v, 'echo'); if (!['true', 'bent', 'false', 'early'].includes(e.k)) fail('echo type'); if ((e.k === 'true' || e.k === 'bent') && !e.on) fail('echo without trigger: ' + e.t); if (e.k === 'early' && !e.un) fail('early without condition'); }
for (const h of X.HAILS) for (const l of typeof h.L === 'function' ? h.L() : h.L) V(l[0], h.id);
for (const k in X.COPIES) if (!X.DOCS[k] || !X.DOCS[X.COPIES[k]]) fail('copy ' + k);
for (const k in X.ROOM) { if (!X.PICKUP[k]) fail('no pickup ' + k); for (const l of X.PICKUP[k]) V(l[0], 'wire ' + k); } for (const r of X.RINGS) for (const l of r.L()) V(l[0], r.id);
for (const p of X.PAIRS) if (!X.TAPES[p.a] || !X.TAPES[p.b]) fail('pair ' + p.a);
console.log(bad ? bad + ' problems' : `ok: ${Object.keys(X.DOCS).length} documents, ${Object.keys(X.TAPES).length} tapes, ${X.REED.length + X.MARA.length + X.CHATS.length} conversations, ${X.ECHOES.length} echoes`); process.exit(bad ? 1 : 0);
