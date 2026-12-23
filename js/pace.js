'use strict';
// Pacing. No timers the player can see and no objectives: only how much the world is prepared to show.
//   0  the routine      ordinary work, ordinary voices
//   1  after a night    one thing out of place
//   2  the network      the stations answer one another. Voices, but not yet lies
//   3  the discrepancy  proof in the hand. From here, nothing has to agree
//   4  the blind spot   two pencil lines have crossed, or somebody has gone to look
//   5  the last transmission   page two of the brief has been read. Now it can end
const phase = () => flag('ch4end') || S.reed > 6 || S.ended.length > 0 || S.day >= 14 || (flag('ch3end') && now() - S.flags.ch3end > 4320) ? 5 : flag('ch3end') || S.reed > 5 || S.day >= 10 || (flag('blind') && flag('ch2end')) ? 4 : flag('ch2end') || S.reed > 1 || S.day >= 6 || (flag('blind') && S.day > 1) ? 3 : flag('heardStartup') || S.day >= 3 ? 2 : flag('startupTape') ? 1 : 0;
// How far Chapter III has got: contradictions found, plus a day at a time for anyone not looking.
const COPIES = { cutting: 'cuttingB', crewlist: 'crewlistB', ledger: 'ledgerB', sheet: 'sheetB' };
const heat = () => phase() < 3 ? 0 : !flag('ch2end') || phase() > 3 ? 9 : Object.values(COPIES).filter(d => S.docs.includes(d)).length + Math.floor((now() - S.flags.ch2end) / 1440);
const TIME = .55; // game minutes per real second: a day is about three quarters of an hour

// ---- Repairs: each relay needs something real done to it, once
const FAULT = {
  alpha: () => flag('fuse') ? null : 'The fuse has gone. A neat black smear inside the glass.',
  break: () => flag('emery') ? null : 'The contacts are furred green. They want rubbing back to metal.',
  skerry: () => flag('feeder') ? null : 'Current going in and nothing going out. Something has come adrift between here and the mast.',
  dredge: () => flag('dried') ? null : 'Wet through. You can see it beading on the copper. It would trip the moment you touched it.'
};
const FIXED = { alpha: 'You fit the new fuse. It clicks in as if it had been waiting.', break: 'You rub the contacts back until they shine.', skerry: 'The needle lifts off its stop.', dredge: 'Bone dry. The copper is warm to the hand.' };
function faulty(k) { // true if the breaker cannot be closed yet
  if (S.fixed[k]) return false; const f = FAULT[k](); if (f) { Snd.fx.click(); caption(f, 5); act('fault', k); return true; } S.fixed[k] = 1; caption(FIXED[k], 4); save(); return false;
}

// ---- The station sheets. The routine that later signs itself.
function signSheet(p) {
  const last = S.sheet.filter(e => e.p === p).slice(-1)[0]; Snd.fx.paper(); if (last && last.d === S.day && S.t - last.t < 60) { readDoc('sheet'); return; }
  if (phase() > 1 && !flag('twice')) { setFlag('twice'); S.sheet.push({ p: p === 'dredge' ? 'break' : 'dredge', d: S.day, t: S.t - 1, v: 1313 }); }
  S.sheet.push({ p, d: S.day, t: S.t, v: 1004 + Math.round(5 * Math.sin(now() / 400)) }); if (S.sheet.length > 40) S.sheet.shift(); act('sheet', p); save(); readDoc('sheet');
}
function ghostEntry() { S.sheet.push({ p: 'alpha', d: S.day, t: 250, v: 1313 }); }
DOCS.sheet = { t: 'Station sheets', k: 'type', b: () => `<h3>Relay stations: daily sheet</h3><table><tr><th>Day</th><th>Time</th><th>Station</th><th>mb</th><th>Signed</th></tr>${S.sheet.slice(-14).map(e => `<tr><td>${e.d}</td><td>${hhmm(e.t)}</td><td>${e.p === 'break' ? 'Breakwater' : esc(PLACE[e.p])}</td><td>${e.v}</td><td class="hand sig">${esc(S.name)}</td></tr>`).join('')}</table><p><small>Sheets are carbon-copied between stations. Sign once at each visit.</small></p>` };
ECHOES.push(
  { v: 'reed', on: 'wire', k: 'true', t: "Phone. No, let it ring. ...Too late, they've got it." }, { v: 'chen', on: 'wire', k: 'true', t: 'They breathe in before they speak. On the wire you can hear them decide.' },
  { v: 'bell', on: 'wire', k: 'bent', t: 'Order wire in use. I cut the order wire in September.' }, { v: 'ward', k: 'early', un: 'wire', t: 'If that rings it will be for them. Nobody is to answer it.' }
);
Object.assign(LOGTEXT, { wire: e => `Rang round the stations from ${PLACE[e.p]}.`, sheet: e => `Signed the sheet, ${PLACE[e.p]}.`, fuse: () => 'Took a fuse from the drawer. Left one.' });

// ---- Mainland calling: ordinary company, and the only directions anyone gives
const HAILS = [
  { id: 'h1', when: () => S.gen && S.mara === 0, L: [['mara', "Any station Kittiwake, Mainland. If you've found the switch, I'm on one five six decimal eight."]] },
  { id: 'h2', when: () => helm && S.day === 1 && !did('visit:break'), L: [['mara', "Is that the Lantern moving? Breakwater's oh seven seven from you, if the old chart's honest."]] },
  { id: 'h3', when: () => S.relays.length === 1 && S.day === 1, L: [['mara', "That's a lamp on my board. First one I've ever seen lit. Lovely."]] },
  { id: 'h4', when: () => helm && S.relays.length > 0 && S.day === 1, L: [['man1', 'Boat off Kittiwake, this is Marigold. You are not after crab, are you?'], ['man1', 'Good. There is none.']] },
  { id: 'h5', when: () => S.day === 1 && S.t > 985, L: [['mara', "All stations, wind's getting up after dark, with rain. Kittiwake, that's you. Nobody gives medals for a second trip."]] },
  { id: 'h6', when: () => S.day === 2 && phase() === 1 && S.t > 465, L: [['mara', 'Morning, Kittiwake. You were up late. Your lamp was on, that\'s all. I could see it from the front.']] },
  { id: 'h7', when: () => S.day === 2 && S.relays.length > 1 && phase() === 1, L: [['man2', 'Marigold, did you call me just now?'], ['man1', 'Not me.'], ['man2', 'Somebody did. Somebody doing you.']] },
  // Chapter II. Ordinary people noticing the line come alive, and never knowing what it is
  { id: 'h8', when: () => phase() === 2 && S.relays.length === 2, L: [['mara', "Two lamps now. There's a brass strip on the old board that joins them up. When there's three it lights, it says here. Nobody's ever told me what for."]] },
  { id: 'h9', when: () => phase() === 2 && S.echo.count > 0, L: [['mara', 'Kittiwake, were you just talking to somebody? My needle moved. ...No? Gulls, then.']] },
  { id: 'h10', when: () => phase() === 2 && S.relays.length > 2 && S.reed === 0, L: [['man1', "There's a fellow on six two one again. Testing, testing. Been at it since breakfast."], ['man2', 'Which fellow?'], ['man1', "Never says. Old set, by the sound of it. Stops, like he's waiting for you."]] },
  { id: 'h11', when: () => phase() === 2 && S.day > 2 && S.t > 465 && S.t < 720, L: [['man2', 'Marigold, you awake?'], ['man1', 'I am now. Kittiwake was lit up like a town last night. All four.'], ['man2', 'There is only the one technician.'], ['man1', 'Then they can shift.']] },
  { id: 'h12', when: () => phase() === 2 && S.reed === 1, L: [['mara', "The strip's lit. All the way along. It's rather... sorry. Somebody just said good night to me. Was that you?"]] },
  // Chapter III. Everyone is certain, and no two of them agree
  { id: 'h13', when: () => phase() === 3 && S.relays.length > 0 && S.relays.length < 4, L: () => { const k = ['skerry', 'break', 'dredge', 'alpha'].find(q => !powered(q)); return [['mara', `I've ${k ? PLACE[k] : 'the fifth'} lit on my board, Kittiwake. Mind you don't leave it on.`]]; } },
  { id: 'h14', when: () => phase() === 3 && heat() > 0 && S.t > 465, L: [['man1', 'Passed the Lantern off Skerry at first light. Gave them a wave.'], ['man2', 'Lantern is on her mooring. I am looking at her.'], ['man1', 'Well, they waved.']] },
  { id: 'h15', when: () => phase() === 3 && heat() > 1 && !flag('carrier'), L: [['mara', "There's a whistle at the top of my set. Forty-one. It comes and goes when you turn the aerial. ...When I turn it. Sorry. I haven't got an aerial that turns."]] },
  { id: 'h16', when: () => phase() === 3 && heat() > 1 && flag('carrier'), L: [['man2', 'I thought I had a lamp last night, out past Skerry.'], ['man1', 'There is nothing out there to put one on.'], ['man2', 'I drew it on the chart. I got a different place each time, until I moved.']] },
  { id: 'h17', when: () => flag('ch3end') && !flag('blind') && !did('visit:blind'), L: [['man1', 'Somebody has a lamp lit, out past Skerry.'], ['man2', 'Since when?'], ['man1', 'Since just now.']] }
];
// Small talk. Kept apart from MARA so saves keep their place.
const CHATS = [
  { when: () => S.relays.length > 0, n: {
    0: { say: [['mara', "I'm meant to take readings off you. Give me a number from the wall. Any number, nobody's checked since ninety-seven."]], o: [['One thousand and eight, falling.', 1], ["It's mostly damp.", 2]] },
    1: { say: [['mara', 'One oh oh eight. There. That is a proper entry in a proper book.']], o: [['What happens to the book?', 3]] },
    2: { say: [['mara', "I'll put damp. There's a column."]], o: [['What happens to the book?', 3]] },
    3: { say: [['mara', 'It goes in a cupboard with the others. I expect somebody reads them.']], o: [] } } },
  { when: () => S.relays.length > 1, n: {
    0: { say: [['mara', "Do you know there's no kittiwakes on Kittiwake? Never have been. My dad fished round there. He said it was named for the noise."]], o: [['What noise?', 1], ["I've seen some gulls.", 2]] },
    1: { say: [['mara', "He never said. He did it for me once, at the table. Mum made him stop."]], o: [] },
    2: { say: [['mara', "Everyone's seen some gulls. What are they doing?"]], o: [['Watching me.', 3], ['Being gulls.', 3]] },
    3: { say: [['mara', "Same here. Standing by."]], o: [] } } },
  { when: () => S.t > 1050 || S.day > 1, n: {
    0: { say: [['mara', "What's for your tea?"]], o: [['Beans.', 1], ["Whatever's in the tin with no label.", 1]] },
    1: { say: [['mara', 'Living like a king. I do a crossword about now. "Comes back when called", four letters.']], o: [['Echo.', 2], ['Gull.', 3]] },
    2: { say: [['mara', "...Echo. Fits. You're quick."]], o: [] },
    3: { say: [['mara', "They do, though, don't they. It doesn't fit with nine down. Standing by."]], o: [] } } },
  { when: () => S.day > 1, n: {
    0: { say: [['mara', "I looked at last night's crossword, and I'd filled that one in already. In pen. I do it in pencil."]], o: [['Someone else in the office?', 1], ['Maybe you were tired.', 1]] },
    1: { say: [['mara', "There's one chair in this office. Oh, well. Saves me the bother."]], o: [] } } }
];
const Pace = {
  next: 0, busy: false, bell: null, bellT: 0,
  // The end of Chapter II: something from 1996 in your hand, and then the line, once.
  turn() { if (flag('ch2end')) return; setFlag('ch2end'); W.dip = 1; silence = 22; S.echo.last = playSeconds; Echo.gap = 240; this.next = playSeconds + 24; save(); },
  // The end of Chapter III: their own two lines cross where the chart has nothing, and something there is lit.
  crossed() { const L = S.chart.filter(l => Math.hypot(l[2] - l[0], l[3] - l[1]) > 60), [bx, by] = Chart.px(ISL.blind.x, ISL.blind.z); for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) { const [a, b, c, d] = L[i], [e, f, g, h] = L[j], rx = c - a, ry = d - b, sx = g - e, sy = h - f, q = rx * sy - ry * sx; if (Math.abs(q) < .25 * Math.hypot(rx, ry) * Math.hypot(sx, sy)) continue; const t = ((e - a) * sy - (f - b) * sx) / q, u = ((e - a) * ry - (f - b) * rx) / q; if (t > 0 && t < 1.3 && u > 0 && u < 1.3 && Math.hypot(a + rx * t - bx, b + ry * t - by) < 60) return true; } return false; },
  checkChart() { if (phase() === 3 && heat() > 1 && this.crossed()) this.lamp(); },
  lamp() { if (flag('ch3end')) return; setFlag('ch3end'); W.dip = 1; silence = 20; S.echo.last = playSeconds; Echo.gap = 240; this.next = playSeconds + 24; save(); },
  // Overnight, a copy of one of the player's own recordings, which does not quite match.
  morning() { this.checkChart(); Crossing.morning(); const t = S.tapes.find(t => /^own/.test(t.id)); if (phase() !== 3 || heat() < 1 || !t || S.tapes.some(q => q.id === 'ownB')) return; const lines = t.lines.slice(0, 6).map(l => l.slice()); lines.push([lines[lines.length - 1][0] + 6, 'you', 'No. That is not how it went. Do it again.']); S.tapes.push({ id: 'ownB', label: t.label + ' (copy)', cond: 'Your label, or a careful copy of it. You did not make a copy.', lines }); },
  tick(near) {
    const b = this.bell; if (b) { if (playSeconds > b.until || helm || Player.place() !== b.k) { this.bell = null; return; } if (playSeconds < this.bellT) return; this.bellT = playSeconds + 2.1; const h = W.hands[b.k], dx = h.x - camera.position.x, dz = h.z - camera.position.z, d = Math.hypot(dx, dz); Snd.at('ring', clamp((dx * Math.cos(V.yaw) - dz * Math.sin(V.yaw)) / Math.max(d, 1), -1, 1), clamp(1.1 - d / 16, .15, 1)); return; }
    const pl = Player.place(); if (!near || helm || !W.hands[pl] || this.busy || UI.busy || Echo.speaking || S.night || silence > 0 || playSeconds < this.next || (playing && playing.on)) return; const r = RINGS.find(r => !flag(r.id) && r.when()); if (!r) return;
    setFlag(r.id); this.bell = { k: pl, L: r.L(), until: playSeconds + 26 }; this.bellT = 0; this.next = playSeconds + 60; caption('The order wire is ringing.', 5);
  },
  hail(near) { if (!near || this.bell || (playing && playing.on) || this.busy || UI.busy || Echo.speaking || playSeconds < this.next) return; const h = HAILS.find(h => !flag(h.id) && h.when()); if (!h) return; setFlag(h.id); this.next = playSeconds + 45; this.busy = true; Snd.fx.squelch(); let t = 700; for (const [v, s] of typeof h.L === 'function' ? h.L() : h.L) { setTimeout(() => say(v, s, .8), t); t += Snd.dur(s, v) * 1000 + 900; } setTimeout(() => { Snd.fx.squelch(); this.busy = false; }, t); },
  // The first recording that knows what you did. Then, for a while, nothing at all.
  tapeHeard() { if (flag('heardStartup')) return; setFlag('heardStartup'); W.dip = 1; silence = 14; S.echo.last = playSeconds; Echo.gap = 200; save(); },
  night() { S.flags.startupTape = S.flags.startupTape || now(); ghostEntry(); },
  weather() { if (S.day === 1) { S.wx = S.t < 960 ? 'clear' : 'rain'; S.wxNext = S.t < 960 ? 'rain' : 'haze'; S.wxUntil = S.t < 960 ? 1440 + 990 : 2880 + 440; S.forecastWrong = false; return true; } return false; }
};

// ---- The order wire: a handset at each breaker. It carries whatever is in the other room.
const ROOM = { alpha: '(a small room. A clock, and a kettle going cold)', break: '(a tin roof, ticking in the wind)', skerry: '(a needle, scratching on a drum)', dredge: '(water, moving about under a floor)' };
const PICKUP = {
  break: [['bell', 'Breakwater. There is nobody here.'], ['bell', 'I say so every time, and they go on ringing.']], skerry: [['chen', "Don't say anything. I'm counting."]],
  dredge: [['ward', 'Who gave you this line?']], alpha: [['you', 'Alpha.'], ['you', "Hello? ...There's no one on it."]]
};
const RINGS = [
  { id: 'r1', when: () => phase() === 2 && S.relays.length > 1 && S.echo.count > 1, L: () => [['noise', '(an open line)'], ['noise', '(breathing. Not yours: you have stopped, to check)'], ['noise', '(whoever it is puts it down first)']] },
  { id: 'r2', when: () => flag('ch2end') && now() - S.flags.ch2end < 1440, L: () => [['noise', '(a room with a set in it, humming)'], ['you', S.said.length ? S.said[0] : 'Hello?'], ['noise', '(a pencil, writing that down)']] }
];
function wireLines(k) {
  const L = [['noise', ROOM[k]]]; if (S.doors[k]) L.push(['noise', '(a door you left open, knocking)']); if (phase() < 2) { L.push(['noise', '(nobody)']); return L; }
  if (S.wire > (k === 'alpha' ? 3 : 2) && !flag('w_' + k)) { setFlag('w_' + k); L.push(['noise', '(it is picked up)'], ...PICKUP[k], ['noise', '(it is put down, gently)']); }
  else L.push(['noise', S.wire < 2 ? '(a chair, taking weight)' : S.wire === 2 ? '(footsteps. They come up to the handset, and stop)' : '(the handset there is off its hook, and swinging)']);
  if (phase() > 2) L.push(['noise', ['(two people, being quiet)', '(a door you are sure you shut, knocking)', '(somebody lifts the handset there, and presses the button for here)'][S.wire % 3]]);
  if (S.relays.length > 2 && S.reed === 0) L.push(['reed', '...six two one, testing. Nobody. Testing...']); return L;
}
function playWire(L) { let t = .7; playLines(L.map(([v, s]) => { const l = [t, v, s]; t += Snd.dur(s, v) + 2.1; return l; })); }
function liftHandset(k) {
  Snd.fx.click(); const b = Pace.bell; if (b && b.k === k) { Pace.bell = null; act('wire', k); playWire(b.L); return; }
  if (!powered(k)) { caption('Dead. It takes its supply from the relay side.'); return; } const to = ['alpha', 'break', 'skerry', 'dredge'].filter(q => q !== k && powered(q)); if (!to.length) { caption('The line is open. None of the other lamps are lit.'); return; }
  ask(`A row of buttons under the cradle, one for each station. ${to.length === 1 ? 'One lamp is' : 'The lamps are'} lit where a relay is closed.`, to.map(q => [PLACE[q].replace('the D', 'D'), () => { S.wire++; act('wire', k); playWire(wireLines(q)); }]).concat([['Hang up', null]]));
}

// ---- Second copies. Same layout as the first, so that held together only the differences blur.
const SWAP = { alpha: 'dredge', break: 'skerry', skerry: 'break', dredge: 'alpha' };
Object.assign(DOCS, {
  cuttingB: { t: 'Newspaper cutting, from Alpha', k: 'type', b: () => `<h3>Search for research ship called off</h3><p><i>24 October 1996</i></p><p>The search for the RV Pelagic, last seen off the Kittiwake Chain on the 17th, ended on Tuesday. No distress call was received and no wreckage has been found.</p><p>The vessel was engaged in a study of radio propagation. Six persons were aboard.</p><p class="hand">five. i counted them on</p>` },
  crewlistB: { t: 'Crew list, from Breakwater', k: 'type', b: () => `<h3>RV PELAGIC, October 1996</h3><p>Capt. E. Ward, Master<br>Dr E. Voss, Chief researcher<br>A. Bell, Chief engineer<br>M. Chen, Hydrophones<br>${esc(S.name)}, Radio</p><p>1 berth, reserved. <span class="hand">for Mr Reed</span></p>` },
  ledgerB: { t: 'Fuel ledger, from the Dredge', k: 'type', b: () => DOCS.ledger.b().replace(/PELAGIC/g, 'LANTERN').replace('Stopped asking who signs for it.', 'I know who signs for it.') },
  sheetB: { t: 'Station sheets, from Skerry North', k: 'type', b: () => { const s = S.sheet; try { S.sheet = s.map(e => Object.assign({}, e, { p: SWAP[e.p] || e.p })); return DOCS.sheet.b(); } finally { S.sheet = s; } } }
});
ECHOES.push(
  { v: 'voss', on: 'held', k: 'true', t: 'They have put one over the other and held it to the window. Good. So did I.' }, { v: 'bell', on: 'held', k: 'bent', t: 'Two copies, one original. I typed neither. Both have my thumb on them.' },
  { v: 'reed', on: 'held', k: 'true', t: "It's like those puzzles. Spot the difference. I never liked the last one." }, { v: 'voss', k: 'early', un: 'held', t: 'Do not show them the second copy. They will only want to know which is the first.' }
);
Object.assign(LOGTEXT, { held: () => 'Compared two papers. Kept both.' });
function holdUp(id, other) { act('held', Player.place()); Snd.fx.paper(); const p = $('paper'); p.className = 'paper held ' + DOCS[id].k; p.innerHTML = `<div>${DOCS[id].b()}</div><div>${DOCS[other].b()}</div>`; p.scrollTop = 0; $('paperNote').textContent = 'Both, against the light.'; }

function buildPace() {
  const second = (k, y, id, x, z, rz, after, o = {}) => { org = { x: ISL[k].x, y, z: ISL[k].z }; grp = W.groups[k]; place = k; docProp(id, x, .815, z, { rz, show: () => S.docs.includes(id) || (phase() > 2 && after()) }); };
  second('alpha', 2.3, 'cuttingB', .85, -10.75, .25, () => phase() > 3 || heat() > 0 || now() - S.flags.ch2end > 90); second('break', 2.3, 'crewlistB', -.1, -13.25, -.2, () => heat() > 0); second('dredge', .75, 'ledgerB', -5.35, -7.5, 1.4, () => heat() > 0); second('skerry', 6.2, 'sheetB', -3.08, -3.62, 1.7, () => heat() > 1);
  const lit = beacon(ISL.blind.x, 19, ISL.blind.z - 8, '#ffb45a', 13); scene.add(lit); W.dyn.lit = lit; W.anim.push(() => { lit.visible = flag('ch3end') && (S.wx === 'clear' || S.wx === 'haze') && !(W.dyn.many) && Math.hypot(camera.position.x - ISL.blind.x, camera.position.z - ISL.blind.z) > 90; lit.material.opacity = (.75 + .25 * Math.sin(gtime * 1.4)) * (1 - (W.daylight || 0) * .7); });
  W.hands = {}; const phone = (k, y, x, z, s) => { org = { x: ISL[k].x, y, z: ISL[k].z }; grp = W.groups[k]; place = k; box(x, 1.2, z, .2, .34, .07, 'black'); box(x - .03, 1.24, z + s * .07, .06, .27, .06, 'dark'); for (const q of [.3, 0]) box(x - .03, 1.22 + q * .85, z + s * .09, .08, .06, .09, 'black'); for (let i = 0; i < 3; i++) box(x + .06, 1.27 + i * .075, z + s * .045, .025, .025, .02, 'orange', { cast: false }); W.hands[k] = item(x, 1.37, z + s * .06, () => Pace.bell && Pace.bell.k === k ? 'Answer it' : 'Lift the handset', () => liftHandset(k), { r: 2.1 }); };
  phone('alpha', 2.3, -.1, -4.64, -1); phone('break', 2.3, 2.3, -13.92, 1); phone('skerry', 6.2, .22, -7.22, 1); phone('dredge', .75, -2.1, -5.14, -1);
  const D = W.dyn, clip = (k, y, x, z, s) => { org = { x: ISL[k].x, y, z: ISL[k].z }; grp = W.groups[k]; place = k; box(x, 1.15, z, .26, .36, .02, 'dark'); docSheet(x, 1.33, z + s * .02, s); box(x, 1.49, z + s * .02, .1, .03, .02, 'steel'); item(x, 1.33, z, 'Fill in the station sheet', () => signSheet(k), { r: 2.1 }); };
  clip('alpha', 2.3, -1.1, -4.6, -1); clip('break', 2.3, 1.78, -13.88, 1); clip('skerry', 6.2, -.82, -7.18, 1); clip('dredge', .75, -1.6, -5.12, -1);
  // your kit on the dock
  org = { x: ISL.alpha.x, y: 0, z: 0 }; grp = W.groups.alpha; place = 'alpha'; const bag = new THREE.Group(); grp.add(bag); const g0 = grp; grp = bag; box(0, 0, 0, .75, .34, .36, 'cloth2'); box(0, .34, 0, .5, .05, .06, 'dark'); box(.1, .05, .19, .2, .16, .02, 'paper'); grp = g0; D.bag = bag; item(4.6, DOCK_Y + .3, 57.6, 'Pick up your kit bag', () => { setFlag('kit'); act('kit', 'alpha'); Snd.fx.paper(); caption('Two jumpers, a torch, a tin of tea. You sling it over your shoulder.'); save(); }, { r: 3, w: 2.2, show: () => !flag('kit') });
  item(-2.9, 2.55, -5.2, 'Unpack', () => { setFlag('unpacked'); act('unpack', 'alpha'); Snd.fx.paper(); caption('The drawer under the bunk is already empty, and already lined with newspaper.'); save(); }, { r: 2, show: () => flag('kit') && !flag('unpacked') });
  // repairs
  org = { x: ISL.break.x, y: 2.3, z: ISL.break.z }; grp = W.groups.break; place = 'break'; box(-3.5, .8, -5, .34, .2, .24, 'red'); box(-3.5, 1, -5, .16, .03, .03, 'steel'); item(-3.5, .95, -5, 'Look in the toolbox', () => { Snd.fx.click(); if (flag('emery')) caption('Spanners in order of size. One outline has no spanner.'); else { setFlag('emery'); act('found', 'break'); caption('Spanners in order of size, and a strip of emery cloth. You take the cloth.'); } }, { r: 2.2 });
  org = { x: ISL.skerry.x, y: 6, z: ISL.skerry.z }; grp = W.groups.skerry; place = 'skerry'; box(-9, .6, -7.86, .34, .46, .16, 'grey'); D.cable = cyl(-8.7, 0, -7.7, .025, .9, 'black', { rz: .9 }); item(-9, .9, -7.8, () => S.fixed.skerry || flag('feeder') ? 'The feeder is tight' : 'Screw the feeder back on', () => { if (flag('feeder') || S.fixed.skerry) { Snd.fx.click(); return; } setFlag('feeder'); act('feeder', 'skerry'); Snd.fx.clunk(); caption('It has not corroded. It has been unscrewed. Half a turn, and half a turn, and tight.', 5); }, { r: 2.7 });
  org = { x: ISL.dredge.x, y: .75, z: ISL.dredge.z }; grp = W.groups.dredge; place = 'dredge'; cyl(.1, 0, -5.6, .2, .5, 'black'); D.heat = cyl(.1, .5, -5.6, .13, .16, new THREE.MeshStandardMaterial({ color: '#30241c', emissive: '#ff6a1a', emissiveIntensity: 0 })); D.heatT = 0; item(.1, .55, -5.6, () => D.heatT ? 'The heater is burning' : 'Light the paraffin heater', () => { if (D.heatT) { caption('It ticks as it warms. The panel is steaming a little.'); return; } D.heatT = .01; Snd.fx.click(); act('heater', 'dredge'); caption(flag('dried') || S.fixed.dredge ? 'It is good just to have it lit.' : 'It catches with a soft thump. It will want a minute to dry the panel out.'); }, { r: 2.2 });
  W.anim.push(dt => { if (D.heatT) { D.heatT += dt; if (D.heatT > 45 && !flag('dried')) { setFlag('dried'); if (Player.place() === 'dredge') caption('The panel has stopped steaming.'); } if (D.heatT > 240) D.heatT = 0; } D.heat.material.emissiveIntensity = D.heatT ? 2.2 + Math.sin(gtime * 9) * .3 : 0; D.cable.rotation.z = flag('feeder') || S.fixed.skerry ? .15 : .9; bag.visible = !flag('kit') || flag('unpacked'); if (flag('unpacked')) bag.position.set(-3.1, 2.35, -4.9); else bag.position.set(4.6, DOCK_Y, 57.6); W.dip = Math.max(0, (W.dip || 0) - dt / 3.2); });
}
function docSheet(x, y, z, s) { const t = TEX.sheet || (TEX.sheet = canvas(128, 176, (g, w, h) => { g.fillStyle = '#e8e1cb'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a8779'; for (let i = 0; i < 14; i++) g.strokeRect(10, 24 + i * 10, 108, 10); g.beginPath(); for (const q of [34, 62, 88]) { g.moveTo(q, 24); g.lineTo(q, 164); } g.stroke(); })); plane(x, y, z, .21, .29, t, { ry: s < 0 ? Math.PI : 0 }); }
