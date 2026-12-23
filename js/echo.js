'use strict';
// The Echo Engine. Records what the player does; answers late, sideways, and not always truthfully.
function act(a, p) {
  S.log.push({ a, p, t: now() }); if (S.log.length > 320) S.log.shift();
  if (S.day === 1 && !flag('startupTape')) { S.startup = S.startup || []; const k = a === 'doorway' ? 'door' : a; if (!S.startup.includes(k)) S.startup.push(k); }
}
const did = tag => { const [a, p] = tag.split(':'); return S.log.find(e => e.a === a && (!p || e.p === p)); };
const Echo = {
  gap: 170, speaking: false,
  choose() {
    const open = ECHOES.map((e, i) => [e, i]).filter(([, i]) => !S.echo.used.includes(i));
    const of = { true: [], bent: [], false: [], early: [] };
    for (const [e, i] of open) { if (e.on) { const d = did(e.on); if (d && now() - d.t > 80) of[e.k].push([e, i]); } else if (e.k === 'false') { if (S.echo.count > 1) of.false.push([e, i]); } else if (!did(e.un)) of.early.push([e, i]); }
    const W8 = S.echo.count === 0 || phase() < 2 ? { true: 1 } : phase() === 2 ? { true: 60, bent: S.echo.count > 3 ? 25 : 0, early: S.echo.count > 2 ? 15 : 0 } : { true: 40, bent: 25, false: heat() < 1 ? 0 : 20, early: 15 }; let sum = 0; for (const k in W8) if (of[k].length) sum += W8[k]; let r = Math.random() * sum;
    for (const k in W8) if (of[k].length && (r -= W8[k]) <= 0) return pick(of[k]); return null;
  },
  speak(force) {
    let c = this.choose(); if (!c) { if (!force) return; const h = pick(S.echo.heard) || { v: 'chen', t: 'Not yet. It has not happened yet.' }; Snd.fx.squelch(); say(h.v, h.t, .7); return; }
    const [e, i] = c; S.echo.used.push(i); S.echo.count++; S.echo.last = playSeconds; S.echo.heard.push({ v: e.v, t: e.t, at: now() }); if (S.echo.heard.length > 14) S.echo.heard.shift(); this.gap = (phase() === 2 ? 230 : 170) + Math.random() * 190;
    this.speaking = true; Snd.fx.squelch(); Snd.radioMix(.35, 0); setTimeout(() => { const d = say(e.v, e.t, .75); setTimeout(() => { Snd.fx.squelch(); this.speaking = false; if (!Radio.isOpen) Snd.radioMix(0, 0); }, d * 1000 + 500); }, 700); save();
  },
  update(near) { if (phase() < 2 || S.reed > 6) return; if (near && !Pace.bell && !Pace.busy && !UI.busy && !this.speaking && playSeconds - S.echo.last > this.gap && playSeconds > 100) this.speak(); }
};
// The Skerry book keeps itself. Some of it is early.
function writeMlog() {
  if (phase() < 2) { if (!S.mlog.length) S.mlog.push('Gutters cleared. Door eased.', 'Barometer B sent back again.', 'Nothing to enter.', 'Nothing to enter.'); return; }
  const from = S.mlogN || 0, fresh = S.log.slice(from).filter((e, i, a) => LOGTEXT[e.a] && a.findIndex(q => q.a === e.a && q.p === e.p) === i).slice(-4); S.mlogN = S.log.length;
  for (const e of fresh) S.mlog.push(`${hhmm(e.t - 6)}  ${LOGTEXT[e.a](e)}`);
  const F = []; if (!did('visit:dredge')) F.push('Goes to the Dredge. Moves the chair.'); if (!did('visit:blind')) F.push('Finds the other one. Does not log it.'); if (!flag('cage')) F.push('Opens the cage. Counts the clocks.'); if (S.reed === 0) F.push('Speaks to T.R. It goes as well as it did.'); if (!S.tie) F.push('Closes the bus tie. We agreed not to.'); F.push('Walks back to the boat. Looks round once.', 'Lies down at Alpha. Hears the kettle.');
  const f = F.find(x => !S.mlog.some(m => m.endsWith(x))); if (f) S.mlog.push(`${hhmm(now() + 45 + Math.random() * 200)}  ${f}`); S.mlog.push(`${hhmm(now() - 1)}  Reads this page.`); S.mlog = S.mlog.slice(-14); save();
}
