'use strict';
// All sound is synthesised. Voices are formant murmur; the words are what you make out.
const Snd = (() => {
  let ctx, master, amb, radio, rFilter, hissG, toneG, toneO, noiseBuf, on = false;
  const loops = {};
  const VO = { reed: [118, 1, 13], voss: [188, 1.16, 11], bell: [96, .92, 9], chen: [214, 1.2, 10], ward: [82, .9, 8], mara: [178, 1.12, 12], you: [140, 1.04, 9], op1: [106, .97, 9], op2: [164, 1.09, 10], mach: [110, 1, 10], man1: [128, 1, 13], man2: [104, .96, 11] };
  const VOW = { a: [730, 1090], e: [530, 1840], i: [300, 2200], o: [570, 840], u: [320, 900], y: [310, 2000] };

  function init() {
    if (ctx) { ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ctx = new AC(); } catch (e) { return; }
    master = ctx.createGain(); master.gain.value = .8; master.connect(ctx.destination);
    amb = ctx.createGain(); amb.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    loops.wind = noiseLoop('bandpass', 380, .7); loops.sea = noiseLoop('lowpass', 420, .5); loops.rain = noiseLoop('highpass', 2600, .4);
    loops.gen = osc('sawtooth', 47, 170); loops.eng = osc('sawtooth', 38, 210); loops.hum = osc('square', 100, 240);
    radio = ctx.createGain(); rFilter = ctx.createBiquadFilter(); rFilter.type = 'bandpass'; rFilter.frequency.value = 1300; rFilter.Q.value = .6;
    radio.connect(rFilter); rFilter.connect(master);
    const h = src(); hissG = ctx.createGain(); hissG.gain.value = 0; h.connect(hissG); hissG.connect(rFilter);
    toneO = ctx.createOscillator(); toneO.frequency.value = 620; toneG = ctx.createGain(); toneG.gain.value = 0; toneO.connect(toneG); toneG.connect(rFilter); toneO.start();
    on = true;
  }
  const src = () => { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(0, Math.random() * 3); return s; };
  function noiseLoop(type, f, q) { const s = src(), b = ctx.createBiquadFilter(), g = ctx.createGain(); b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(amb); return { g, b }; }
  function osc(type, f, cut) { const o = ctx.createOscillator(), b = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = type; o.frequency.value = f; b.type = 'lowpass'; b.frequency.value = cut; g.gain.value = 0; o.connect(b); b.connect(g); g.connect(amb); o.start(); return { g, b, o }; }
  const set = (p, v, k = .25) => p.setTargetAtTime(v, ctx.currentTime, k);

  function ambient(a) { // levels 0..1
    if (!on) return;
    const muffle = a.inside ? .35 : 1;
    set(loops.wind.g.gain, a.wind * .16 * muffle); set(loops.wind.b.frequency, (a.inside ? 220 : 380) + Math.sin(performance.now() / 3100) * 110);
    set(loops.sea.g.gain, a.sea * (.16 + .1 * Math.sin(performance.now() / 1900)) * muffle); set(loops.rain.g.gain, a.rain * .07 * muffle); set(loops.rain.b.frequency, a.inside ? 900 : 2600);
    set(loops.gen.g.gain, a.gen * .2); set(loops.eng.g.gain, a.eng * .16); set(loops.eng.o.frequency, 34 + a.eng * 26); set(loops.hum.g.gain, a.hum * .02);
    set(amb.gain, a.silence ? 0 : 1, a.silence ? 1.4 : .8);
  }
  function burst(f, dur, vol, type = 'bandpass', q = 1) {
    if (!on) return; const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    s.buffer = noiseBuf; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(b); b.connect(g); g.connect(master); s.start(t, Math.random() * 3, dur + .05);
  }
  function beep(f, dur, vol, type = 'sine', dest) {
    if (!on) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + .05);
  }
  const fx = {
    step: k => burst(k === 'wood' ? 240 : k === 'wet' ? 900 : 1500, .09, k === 'wood' ? .28 : .1, 'bandpass', .9), click: () => burst(2400, .03, .25), clunk: () => { burst(160, .22, .7, 'lowpass'); burst(1900, .04, .3); },
    paper: () => burst(3600, .2, .09), door: () => { burst(320, .4, .2, 'bandpass', 6); setTimeout(() => burst(180, .15, .4, 'lowpass'), 260); }, tick: () => burst(4200, .015, .035), kettle: () => { burst(900, .5, .1); setTimeout(() => beep(1900, 1.6, .02), 2600); },
    buoy: v => { beep(523, 2.6, .09 * v); beep(1290, 1.4, .03 * v); }, squelch: () => burst(1500, .14, .22), start: () => { for (let i = 0; i < 6; i++) setTimeout(() => burst(120, .16, .5, 'lowpass'), i * 130); }
  };
  // Positional cue: something small, making a noise, over there.
  function at(kind, pan, vol) {
    if (!on || vol < .01) return; const t = ctx.currentTime, g = ctx.createGain(); let d = g; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); d = p; } d.connect(master); g.gain.value = vol;
    const n = (when, f, len, v) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), e = ctx.createGain(); s.buffer = noiseBuf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 5; e.gain.setValueAtTime(v, t + when); e.gain.exponentialRampToValueAtTime(.0001, t + when + len); s.connect(b); b.connect(e); e.connect(g); s.start(t + when, Math.random() * 3, len + .05); };
    const o = (when, f, to, len, v) => { const s = ctx.createOscillator(), e = ctx.createGain(); s.frequency.setValueAtTime(f, t + when); s.frequency.exponentialRampToValueAtTime(to, t + when + len); e.gain.setValueAtTime(.0001, t + when); e.gain.linearRampToValueAtTime(v, t + when + len * .2); e.gain.exponentialRampToValueAtTime(.0001, t + when + len); s.connect(e); e.connect(g); s.start(t + when); s.stop(t + when + len + .05); };
    if (kind === 'tick') { n(0, 3200, .03, .9); n(.57, 2600, .03, .7); } if (kind === 'drip') { o(0, 700, 1500, .09, .5); o(.31, 620, 1100, .07, .2); } if (kind === 'knock') for (const q of [0, .22, .44]) n(q, 210, .12, 1.6); if (kind === 'keys') for (const q of [0, .11, .19, .33, .41, .52]) n(q, 2300 + 500 * Math.random(), .035, 1.3); if (kind === 'oar') { n(0, 260, .14, 1.4); n(.35, 900, .5, .35); } if (kind === 'ring') for (const q of [0, .09, .18, .27, .5, .59, .68, .77]) o(q, 1180, 1160, .16, .3); if (kind === 'hum') { const m = [196, 220, 246.9, 220, 164.8, 196]; humI = (humI + 1) % m.length; o(0, m[humI], m[humI], 1.1, .34); }
  }
  let humI = 0;
  // Speak text as murmur; returns estimated seconds.
  const dur = (text, v) => { const c = VO[v]; return c ? Math.max(.8, text.length / (c[2] * 1.35)) : 1.4; };
  function voice(v, text, vol = 1, rate = 1) {
    const c = VO[v], D = dur(text, v) / rate; if (!on || !c || vol < .03) return D;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), g = ctx.createGain(), out = ctx.createGain();
    o.type = 'sawtooth'; o2.type = 'triangle'; f1.type = f2.type = 'bandpass'; f1.Q.value = 7; f2.Q.value = 9; g.gain.value = 0; out.gain.value = vol * .95;
    o.connect(f1); o.connect(f2); o2.connect(f1); f1.connect(g); f2.connect(g); g.connect(out); out.connect(radio);
    const chars = text.toLowerCase(), t0 = ctx.currentTime + .03, dt = D / chars.length, base = c[0] * rate, q = text.trim().endsWith('?');
    for (let i = 0; i < chars.length; i++) {
      const t = t0 + i * dt, ch = chars[i], w = VOW[ch], pr = i / chars.length;
      const p = v === 'mach' ? base : base * (1.1 - .18 * pr + .05 * Math.sin(i * .9) + (q && pr > .8 ? .22 : 0));
      if (w) { f1.frequency.setTargetAtTime(w[0] * c[1] * rate, t, .02); f2.frequency.setTargetAtTime(w[1] * c[1] * rate, t, .02); o.frequency.setTargetAtTime(p, t, .03); o2.frequency.setTargetAtTime(p, t, .03); g.gain.setTargetAtTime(1.5, t, .018); }
      else if (/[ .,?!]/.test(ch)) g.gain.setTargetAtTime(0, t, .02); else g.gain.setTargetAtTime(.45, t, .015);
    }
    g.gain.setTargetAtTime(0, t0 + D, .03); o.start(t0); o2.start(t0); o.stop(t0 + D + .2); o2.stop(t0 + D + .2);
    return D;
  }
  function radioMix(hiss, tone, narrow) { if (!on) return; set(hissG.gain, hiss * .16, .06); set(toneG.gain, tone * .1, .06); set(rFilter.Q, narrow ? 1.8 : .6, .1); if (tone) set(toneO.frequency, 520 + 60 * Math.sin(performance.now() / 700), .1); }
  return { init, ambient, fx, at, voice, dur, radioMix, get on() { return on; }, mute(m) { if (on) set(master.gain, m ? 0 : .8, .05); } };
})();
