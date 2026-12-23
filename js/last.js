'use strict';
// Chapters IV and V. The room that has been writing about you, and the night everyone crosses to it.
// Loaded after pace.js. Phase 4 is the Blind Spot; phase 5 is the last transmission.

// ---- The typewriter. What goes into the log happens. Or it was about to, and somebody typed it first.
const Typist = {
  seen: -1, next: 0,
  options() {
    const o = [], door = ['break', 'dredge', 'skerry', 'alpha'].find(k => !S.doors[k]), lamp = ['skerry', 'dredge', 'break'].find(k => S.relays.includes(k));
    if (door) o.push([`Door left open, ${PLACE[door]}.`, () => { S.doors[door] = true; (W.doors || []).forEach(d => d.id === door && d.set(true)); }]);
    if (lamp) o.push([`Lamp out, ${PLACE[lamp]}.`, () => { S.relays = S.relays.filter(r => r !== lamp); setTimeout(() => Snd.fx.clunk(), 1500); }]);
    if (!flag('kettleTyped')) o.push(['Kettle on, Alpha.', () => setFlag('kettleTyped')]);
    o.push(['Technician at the typewriter.', () => { /* already true */ }]); return o;
  },
  open() {
    act('type', 'blind'); ask(S.typed.length ? 'The last line is the one you typed. Under it the paper has been wound on, ready.' : 'There is a sheet in it, half full. The last line is about you. The keys are warm.',
      this.options().map(([t, f]) => [t, () => { f(); S.typed.push({ t: now(), x: t }); if (S.typed.length > 8) S.typed.shift(); this.clack(1); save(); }]).concat([['Leave it', null]]));
  },
  clack(vol) { for (let i = 0; i < 3; i++) setTimeout(() => Snd.at('keys', 0, vol), i * 620); },
  // It types when you do something, but not while you are standing at it.
  tick() {
    if (Player.place() !== 'blind') { this.seen = -1; return; } if (this.seen < 0) { this.seen = S.log.length; return; } if (S.log.length === this.seen || UI.busy || playSeconds < this.next) return;
    const h = W.typer, dx = h.x - camera.position.x, dz = h.z - camera.position.z, d = Math.hypot(dx, dz); if (d < 2.4) return; this.seen = S.log.length; this.next = playSeconds + 9;
    const pan = clamp((dx * Math.cos(V.yaw) - dz * Math.sin(V.yaw)) / d, -1, 1); for (let i = 0; i < 2; i++) setTimeout(() => Snd.at('keys', pan, clamp(1.1 - d / 22, .1, .9)), 900 + i * 620);
  }
};
// The end of Chapter IV: the page that says the technician is not to be told.
function told() { if (flag('ch4end')) return; setFlag('ch4end'); W.dip = 1; silence = 18; S.echo.last = playSeconds; Pace.next = playSeconds + 40; S.typed.push({ t: now() + 4, x: 'Technician reads page two. Is not to be told.' }); setTimeout(() => Typist.clack(.6), 9000); save(); }

// ---- The crossing. Twenty to midnight, on a date nobody will confirm.
const Crossing = {
  t: -1, LEN: 100, sound: 0,
  due() { return phase() > 4 && S.reed > 6 && !flag('crossed'); },
  wait() { mode = 'sleep'; fade(true, () => setTimeout(() => { if (S.t > 240) S.t = Math.max(S.t, 1415); S.wx = 'clear'; S.wxUntil = now() + 400; V.x = ISL.blind.x - 2.6; V.z = ISL.blind.z - 5.2; V.yaw = Math.PI; pitch = -.02; mode = 'play'; fade(false); caption('Twenty to midnight. The wind has dropped. You did not hear it go.', 6); this.t = 0; save(); }, 2200)); },
  tick(dt) {
    const D = W.dyn, here = Player.place() === 'blind'; D.launch.visible = false; D.wet.visible = flag('crossed');
    if (this.t < 0) { if (here && this.due() && mode === 'play' && (S.t > 1395 || S.t < 200)) this.t = 0; return; }
    if (!here || mode !== 'play') { if (mode !== 'sleep') this.t = -1; return; } this.t += dt; silence = Math.max(silence, .5);
    const q = clamp(this.t / this.LEN, 0, 1), e = q * (2 - q), x = lerp(ISL.blind.x + 150, ISL.blind.x + 4.6, e), z = lerp(ISL.blind.z + 190, ISL.blind.z + 58, e); D.launch.visible = q < 1; D.launch.position.set(x, tide(now()) + waveH(x, z, gtime) * .5, z); D.launch.rotation.set(0, Math.atan2(145.4, 132) + .02 * Math.sin(gtime), Math.sin(gtime * .8) * .05); D.launchLamp.visible = q < .93;
    if ((this.sound -= dt) < 0 && q < .97) { this.sound = 2.3; const dx = x - camera.position.x, dz = z - camera.position.z, d = Math.hypot(dx, dz); Snd.at('oar', clamp((dx * Math.cos(V.yaw) - dz * Math.sin(V.yaw)) / d, -1, 1), clamp(1.05 - d / 260, .05, .8)); }
    if (this.t > this.LEN + 7) { this.t = -1; setFlag('crossed'); act('cross', 'blind'); S.typed.push({ t: now(), x: 'All across. Six. Count again.' }); silence = 8; save(); }
  },
  // Sleep on it, and it is the seventeenth again.
  morning() { if (flag('crossed')) { delete S.flags.crossed; save(); } }
};
Object.assign(LOGTEXT, { type: () => 'Sat down at the typewriter.', cross: () => 'Watched them come across.' });
ECHOES.push(
  { v: 'bell', on: 'type', k: 'true', t: 'Somebody is typing the log ahead of me. The spelling is better.' }, { v: 'reed', on: 'type', k: 'bent', t: "It says I'm standing up. I wasn't. I am now." },
  { v: 'voss', on: 'type', k: 'true', t: 'I had always supposed that one of us was the observer.' }, { v: 'chen', k: 'early', un: 'type', t: 'There is a typewriter under everything. Can nobody else hear it?' }
);
HAILS.push(
  { id: 'h18', when: () => phase() === 4 && did('visit:blind'), L: [['mara', "There you are. I'd lost you off the board, and then I hadn't. Is it nice, where you are? ...No. Forget I asked that."]] },
  { id: 'h19', when: () => S.typed.length > 0 && phase() < 6, L: [['man1', 'Something just changed, out on the chain. Did you see it?'], ['man2', 'What sort of something?'], ['man1', 'I was looking straight at it. I could not tell you.']] },
  { id: 'h20', when: () => phase() === 5 && S.reed < 7, L: [['mara', "I've got the seventeenth on my calendar. I tore it off this morning, too."]] },
  { id: 'h21', when: () => phase() === 5 && S.reed > 6 && !flag('crossed'), L: [['man2', 'All boats, I am going in early.'], ['man1', 'Is it weather?'], ['man2', 'No. There is no weather at all.']] }
);

function buildLast() {
  const D = W.dyn; org = { x: ISL.blind.x, y: 2, z: ISL.blind.z }; grp = W.groups.blind; place = 'blind';
  box(-.55, .8, -11.35, .4, .1, .34, 'dark'); box(-.55, .9, -11.44, .4, .1, .16, 'dark'); box(-.55, .99, -11.46, .5, .06, .06, 'black'); box(-.55, .98, -11.45, .24, .24, .01, 'paper', { rx: -.25, cast: false }); for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) box(-.7 + i * .043, .9 + r * .012, -11.24 - r * .045, .026, .012, .026, 'cream', { cast: false });
  W.typer = item(-.55, 1, -11.35, 'The typewriter', () => Typist.open(), { r: 2.2 });
  // A bag like yours
  const bag = new THREE.Group(); grp.add(bag); const g0 = grp; grp = bag; box(3, 0, -5, .75, .34, .36, 'cloth2'); box(3, .34, -5, .5, .05, .06, 'dark'); box(3.1, .05, -5.19, .2, .16, .02, 'paper'); grp = g0; item(3, .3, -5, 'Look in the kit bag', () => { Snd.fx.paper(); act('bag', 'blind'); caption(flag('unpacked') ? 'Two jumpers, a torch, a tin of tea. You unpacked yours. The jumpers are still in their folds.' : 'Two jumpers, a torch, a tin of tea. Yours is where you left it. This one has been here longer.', 7); }, { r: 2.3, show: () => flag('kit') });
  W.anim.push(() => { bag.visible = flag('kit'); });
  item(-1.6, .75, -10.5, 'Sit down and wait', () => Crossing.wait(), { r: 2, show: () => Crossing.due() && Crossing.t < 0 });
  // The launch, and what it leaves
  D.launch = hull(W.m.cream); D.launch.scale.setScalar(.85); const g1 = grp; grp = D.launch; box(0, .82, .6, 1.6, .06, .3, 'plank'); box(0, .82, -1.2, 1.4, .06, .3, 'plank'); cyl(0, .8, -3.6, .03, 1.5, 'dark'); grp = g1; D.launchLamp = beacon(0, 2.5, -3.6, '#ffc070', 5); D.launch.add(D.launchLamp); D.launch.visible = false; scene.add(D.launch);
  const N = 6, L = 84, im = new THREE.InstancedMesh(new THREE.CircleGeometry(.075, 8), new THREE.MeshBasicMaterial({ color: '#0a0d0f', transparent: true, opacity: .5, depthWrite: false }), N * L), m = new THREE.Object3D(); let n = 0;
  // Six gaits: each has a lane, a stride out of step with the others, and a wander.
  for (let a = 0; a < N; a++) for (let i = 0; i < L; i++) { const u = clamp((i + (a * .37) % 1) / L, 0, 1), z0 = lerp(56, -3.1, u), lane = [-.85, .7, -.3, .95, .2, -.6][a] * (1 - .55 * smooth(.85, 1, u)), x0 = lerp(2, 1.4, smooth(.5, 1, u)) + lane + Math.sin(u * 23 + a * 2.1) * (z0 > 24 ? .1 : .3), wx = ISL.blind.x + x0 + (i % 2 ? .1 : -.1), wz = ISL.blind.z + z0; m.position.set(wx, Math.max(ground(wx, wz, 9) + .025, z0 > 26 ? DOCK_Y + .025 : 0), wz); m.rotation.set(-Math.PI / 2, 0, (i % 2 ? -.12 : .12) + Math.sin(i * 1.7 + a) * .08); const k = [1, .86, .95, 1.08, .8, .97][a]; m.scale.set(k, 2.1 * k, 1); m.updateMatrix(); im.setMatrixAt(n++, m.matrix); }
  im.frustumCulled = false; im.visible = false; scene.add(im); D.wet = im;
  W.anim.push(dt => { Typist.tick(); Crossing.tick(dt); if (flag('kettleTyped') && !flag('kettleHot') && Player.place() === 'alpha' && room(camera.position)) { setFlag('kettleHot'); Snd.fx.kettle(); caption('The kettle has just boiled.', 5); } });
}
