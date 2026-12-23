'use strict';
// Things beyond the timetable: sites at sea, boxes found by ear, bad nights, and a base that will not hold still.
const BOXES = [
  { id: 'op03', k: 'alpha', x: 21, z: -17, snd: 'tick', need: null }, { id: 'op11', k: 'break', x: 25, z: 9, snd: 'drip', need: null },
  { id: 'op19', k: 'skerry', x: -17, z: 9, snd: 'knock', need: null }, { id: 'opEnd', k: 'dredge', x: -17, z: 5, snd: 'hum', need: 'op19' }
];
const SITES = [
  { id: 'launch', x: 165, z: -245, label: 'Go alongside the overturned launch', show: () => true, use() { grab('launch', 'launchlog', "A ship's launch, keel up. The locker has kept its air."); } },
  { id: 'raft', x: -115, z: -225, label: 'Pull in the instrument raft', show: () => true, use() { grab(null, 'raft', 'The printer is chattering as you come up to it. It stops.'); } },
  { id: 'crate', x: 60, z: 150, label: 'Haul the crate aboard', show: () => S.day >= 2 && !S.docs.includes('crate'), use() { grab(null, 'crate', 'New wood. It has not been in the water long.'); } },
  { id: 'mast', x: -165, z: 85, label: 'Tie on to the drowned mast', show: () => true, ready: () => tide(now()) < -.15, use() { if (tide(now()) >= -.15) caption('Something is lashed to it, a fathom down. The tide would have to be a good deal lower.'); else grab('deckT', null, 'A steel case, lashed at what must once have been head height.'); } },
  { id: 'other', x: -395, z: -300, label: 'Go alongside', show: () => S.day >= 4 && heat() > 1 && !flag('otherGone'), use() { grab(null, 'otherlog', 'The same boat. The same dent in the rail. The kettle in her wheelhouse is hot.'); } }
];
// The first box waits a day after the tape. The ones that know more wait for Chapter III.
const boxOut = b => {
  const has = id => S.tapes.some(t => t.id === id); if (has(b.id)) return true; if (phase() < 2) return false;
  if (b.id === 'op03') return phase() > 2 || now() - (S.flags.heardStartup || 0) > 720; if (b.id === 'op11') return phase() > 2 || has('op03'); return heat() > 2;
};
function grab(tape, doc, text) {
  const had = (!tape || S.tapes.some(t => t.id === tape)) && (!doc || S.docs.includes(doc)); if (had) { if (doc) readDoc(doc); else caption('You have already had what there was.'); return; }
  Snd.fx.clunk(); act('site', 'sea'); if (tape && !S.tapes.some(t => t.id === tape)) S.tapes.push({ id: tape }); caption(text, 5); save(); if (doc) setTimeout(() => { if (mode === 'play' && !UI.busy) readDoc(doc); }, 2600);
}
function buildSea() {
  for (const b of BOXES) { org = { x: ISL[b.k].x, y: 0, z: ISL[b.k].z }; grp = W.groups[b.k]; place = b.k; const y = b.y = terrain(org.x + b.x, org.z + b.z); const me = box(b.x, y - .12, b.z, .5, .3, .36, 'olive', { ry: .5, rx: .12 }), lid = box(b.x, y + .16, b.z, .54, .05, .4, 'steel', { ry: .5, rx: .12 }); b.wx = org.x + b.x; b.wz = org.z + b.z; item(b.x, y + .25, b.z, 'Open the tin box', () => { S.tapes.push({ id: b.id }); Snd.fx.clunk(); caption(`A recorder, still turning. ${TAPES[b.id].label}.`, 5); act('dig', b.k); save(); }, { r: 2.6, show: () => boxOut(b) && !S.tapes.some(t => t.id === b.id) }); b.lid = lid; W.anim.push(() => { me.visible = lid.visible = boxOut(b); lid.rotation.z = S.tapes.some(t => t.id === b.id) ? .9 : 0; }); }
  org = { x: 0, y: 0, z: 0 }; place = 'sea';
  for (const s of SITES) { const g = s.g = new THREE.Group(); g.position.set(s.x, 0, s.z); scene.add(g); grp = g;
    if (s.id === 'launch') { const h = hull(W.m.cream); h.scale.setScalar(.85); h.rotation.z = Math.PI - .25; h.position.y = .9; g.add(h); box(0, .82, -1, .12, .16, 5.6, 'red'); }
    if (s.id === 'raft') { box(0, .1, 0, 3, .3, 3, 'plank'); for (const a of [-1.2, 1.2]) for (const b of [-1.2, 1.2]) cyl(a, -.35, b, .34, .8, 'orange'); box(0, .4, 0, .9, 1.1, .7, 'white'); cyl(.8, .4, .8, .04, 3.2, 'steel'); box(.8, 3.4, .8, .9, .05, .05, 'steel'); g.add(beacon(.8, 3.8, .8, '#8fffc0', .8)); }
    if (s.id === 'crate') { const k = crate(0, 0, 1.1, -.35, .4); }
    if (s.id === 'mast') { cyl(0, -7, 0, .16, 9.6, 'rust', { rz: .13 }); cyl(-.1, 1.1, 0, .05, 2.6, 'rust', { rx: Math.PI / 2 }); box(.2, -.85, .25, .4, .5, .3, 'steel'); }
    if (s.id === 'other') { const c = boat.clone(); c.position.set(0, 0, 0); g.add(c); }
  }
  // Alpha, by degrees
  org = { x: 0, y: 2.3, z: -8 }; grp = W.groups.alpha; place = 'alpha'; const D = W.dyn; D.shelf = []; for (let i = 0; i < 18; i++) { const c = box(-3.35 + (i % 9) * .13, 1.55 + Math.floor(i / 9) * .0, -3.3 + Math.floor(i / 9) * .1, .02, .07, .11, i % 3 ? 'black' : 'cream', { cast: false }); D.shelf.push(c); }
  D.cup2 = cyl(.95, .8, .55, .045, .09, 'red'); box(-3, 1.75, 3.36, .5, .05, .04, 'dark'); cyl(-3.1, 1.66, 3.3, .012, .1, 'brass', { rx: 1 }); D.hook2 = cyl(-2.9, 1.66, 3.3, .012, .1, 'brass', { rx: 1 }); D.coat = new THREE.Group(); grp.add(D.coat); const old = grp; grp = D.coat; box(-3.1, .75, 3.24, .44, .92, .12, 'cloth'); box(-3.35, .85, 3.24, .12, .7, .1, 'cloth', { rz: .08 }); box(-2.85, .85, 3.24, .12, .7, .1, 'cloth', { rz: -.08 }); grp = old; item(-3.1, 1.25, 3.2, 'Go through the coat pockets', () => readDoc('coat'), { r: 2, show: () => D.coat.visible });
  D.bunk2 = new THREE.Group(); grp.add(D.bunk2); grp = D.bunk2; box(-2.55, .02, 2.3, .8, .12, 1.8, 'cream'); box(-2.55, .13, 2.5, .84, .05, 1.2, 'cloth'); grp = old;
  D.brief = null; org = { x: ISL.blind.x, y: 2, z: ISL.blind.z - 8 }; grp = W.groups.blind; place = 'blind'; docProp('wardbrief', -4.45, .815, 1.15, { rz: 1.5, show: () => S.reed >= 6 });
  org = { x: 0, y: 0, z: 0 }; grp = W.groups.alpha; place = 'alpha'; const cy = terrain(-20, 30); D.wash = chair(-20, 30, 1.1, 1.35); D.wash.position.y = cy + .3; D.far = beacon(0, 0, 0, '#ffe9b8', 1.6); scene.add(D.far);
}
let emT = 0;
function updateSea(dt, t) {
  const D = W.dyn, p = camera.position; for (const s of SITES) { const v = s.show(); s.g.visible = v && Math.hypot(p.x - s.x, p.z - s.z) < 420; if (!v) continue; const fl = s.id !== 'mast'; s.g.position.y = fl ? tide(now()) + waveH(s.x, s.z, t) : 0; if (fl) { s.g.rotation.z = Math.sin(t * .8 + s.x) * .06; s.g.rotation.x = Math.sin(t * .6 + s.z) * .05; } if (s.id === 'other' && S.docs.includes('otherlog') && Math.hypot(p.x - s.x, p.z - s.z) > 55) setFlag('otherGone'); }
  D.shelf.forEach((c, i) => { c.visible = i < S.tapes.length; }); D.cup2.visible = S.day >= 3; D.coat.visible = S.day >= 3; D.hook2.visible = S.day >= 5; D.bunk2.visible = S.day >= 5; D.wash.visible = S.day >= 4;
  D.far.visible = !!S.night; if (S.night) { const a = t * .02; D.far.position.set(Math.sin(a) * 150, 2.2 + Math.sin(t) * .3, 150 + Math.cos(a) * 30); D.far.material.opacity = .8; }
  if (mode !== 'play' || UI.busy || phase() < 2) return; emT -= dt; if (emT > 0) return; emT = 1.15;
  let best = null, bd = 30; for (const b of BOXES) { if (S.tapes.some(q => q.id === b.id) || !boxOut(b)) continue; const d = Math.hypot(b.wx - p.x, b.wz - p.z); if (d < bd) { bd = d; best = b; } } if (best && !helm) { const dx = best.wx - p.x, dz = best.wz - p.z, pan = (dx * Math.cos(V.yaw) - dz * Math.sin(V.yaw)) / Math.max(bd, 1); Snd.at(best.snd, clamp(pan, -1, 1), Math.pow(1 - bd / 30, 1.7)); }
}
const sitesNear = () => SITES.find(s => s.show() && Math.hypot(s.x - B.x, s.z - B.z) < 13);
// Waking at ten past four. Returns true if tonight is one of those nights.
function badNight() {
  const n = S.day < 2 || phase() < 2 ? null : !flag('night1') ? (now() - (S.flags.heardStartup || 0) > 120 ? 'night1' : null) : heat() > 1 && S.day * 1440 - S.flags.night1 > 1440 ? 'night2' : null; if (!n || flag(n)) return false; setFlag(n); S.night = n; S.t = 250; S.day++; S.gen = false; S.relays = S.relays.filter(r => r !== 'alpha'); S.doors.alpha = true; (W.doors || []).forEach(d => d.set(!!S.doors[d.id])); return true;
}
function nightRadio() {
  act('night', 'alpha'); Snd.fx.squelch(); const L = S.night === 'night1' ? [[.6, 'noise', '(it is on. There is no power for it to be on.)'], [4, 'you', 'Generator first.'], [7, 'you', 'Then the radio.'], [11, 'reed', 'And then what do they do?'], [15, 'you', 'Then they stand there, and listen to this.']] : [[.6, 'noise', '(five people breathing, out of step)'], [5, 'voss', 'Is that them?'], [8, 'chen', 'Shh. They have got up.'], [12, 'ward', 'Then we have been too loud. Good night, all.'], [17, 'noise', '(one goes on breathing)']]; playLines(L); S.nightDone = true;
}
function endNight() { S.night = null; S.nightDone = false; }
// Someone has been at the wall.
function wallVisitor() { if (S.day < 4 || heat() < 1 || flag('wallself') || S.wall.cards.length < 3) return; setFlag('wallself'); const c = S.wall.cards; S.wall.strings.push([c[0].k, c[c.length - 1].k]); c.push({ k: 'n:self', t: 'nearly. look at this one again', kind: 'hand', x: clamp(c[0].x + 14, 0, 84), y: clamp(c[0].y + 12, 0, 80), r: 3 }); Wall.paint(); }
