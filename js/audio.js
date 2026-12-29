/* The first v2 sound, retuned: the same low chord, but it breathes in and out instead of holding, in a wide clean space.
   Everything is generated. level: 'calm' | 'balanced' | 'future'. */
(function () {
'use strict';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const SET = { calm: { bed: 0.5, fx: 0.7, fut: 0.15, pad: 0 }, balanced: { bed: 0.75, fx: 0.85, fut: 0.55, pad: 0.6 }, future: { bed: 0.9, fx: 0.95, fut: 1.1, pad: 1 } };
function build(C, level = 'balanced') {
  const K = SET[level], out = C.createGain(); out.gain.value = 0;
  const lim = C.createDynamicsCompressor(); lim.threshold.value = -20; lim.ratio.value = 3; lim.release.value = 0.4;
  const low = C.createBiquadFilter(); low.type = 'highpass'; low.frequency.value = 50;
  /* loud enough on a laptop, a phone or earbuds: less of the deep end that they cannot play, more of the middle, then a limiter so nothing distorts */
  const sh = C.createBiquadFilter(); sh.type = 'lowshelf'; sh.frequency.value = 150; sh.gain.value = -9; const pr = C.createBiquadFilter(); pr.type = 'peaking'; pr.frequency.value = 1100; pr.Q.value = 0.5; pr.gain.value = 4; const mk = C.createGain(); mk.gain.value = 4.2;
  const end = C.createDynamicsCompressor(); end.threshold.value = -4; end.knee.value = 2; end.ratio.value = 20; end.attack.value = 0.002; end.release.value = 0.15; const trim = C.createGain(); trim.gain.value = 0.85;
  low.connect(sh); sh.connect(pr); pr.connect(mk); mk.connect(lim); lim.connect(out); out.connect(end); end.connect(trim); trim.connect(C.destination);
  /* smooth hall: no hiss, the tail loses its top as it fades */
  const L = 4.2, ir = C.createBuffer(2, C.sampleRate * L, C.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length, k = 0.22 * Math.pow(1 - t, 2) + 0.03; a += ((Math.random() * 2 - 1) - a) * k; b += (a - b) * k; d[i] = b * Math.pow(1 - t, 3) * Math.min(1, i / 900) * 2.4; } }
  const rev = C.createConvolver(); rev.buffer = ir; rev.connect(low);
  /* bed: the original 55 / 82 / 110 chord; each voice swells on its own slow cycle, so nothing drones */
  const bf = C.createBiquadFilter(); bf.type = 'lowpass'; bf.frequency.value = 300; bf.Q.value = 0.2; bf.connect(low); const bw = C.createGain(); bw.gain.value = 0.7; bf.connect(bw); bw.connect(rev);
  [[55, 0.031, 0.05], [82.41, 0.043, 0.032], [110, 0.057, 0.022], [164.8, 0.037, 0.009]].forEach(([f, sp, g]) => {
    const o = C.createOscillator(); o.frequency.value = f; const a = C.createGain(); a.gain.value = g * K.bed * 0.5;
    const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = sp; lg.gain.value = g * K.bed * 0.46; l.connect(lg); lg.connect(a.gain); o.connect(a); a.connect(bf); o.start(); l.start();
  });
  /* the same chord two octaves up, very soft, so the bed is there on small speakers too */
  const mf = C.createBiquadFilter(); mf.type = 'lowpass'; mf.frequency.value = 900; mf.connect(low); mf.connect(rev);
  [[220, 0.041, 0.003], [329.6, 0.053, 0.002], [440, 0.029, 0.0011]].forEach(([f, sp, g]) => { [-3, 3].forEach(dt => { const o = C.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = dt; const a = C.createGain(); a.gain.value = g * K.bed * 0.5; const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = sp; lg.gain.value = g * K.bed * 0.46; l.connect(lg); lg.connect(a.gain); o.connect(a); a.connect(mf); o.start(); l.start(); }); });
  const voice = (t, a, peak, r, wet, pan = 0) => { const g = C.createGain(); g.gain.setValueAtTime(0.00001, t); g.gain.linearRampToValueAtTime(peak * K.fx * 1.7, t + a); g.gain.exponentialRampToValueAtTime(0.00001, t + a + r); let e = g; if (C.createStereoPanner && pan) { e = C.createStereoPanner(); e.pan.value = pan; g.connect(e); } e.connect(low); const w = C.createGain(); w.gain.value = wet; e.connect(w); w.connect(rev); return g; };
  const osc = (t, f0, f1, dur, g) => { const o = C.createOscillator(); o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8); o.connect(g); o.start(t); o.stop(t + dur + 0.05); };
  /* glass: a pure tone with two short upper partials */
  function glass(t, f, v = 0.03, r = 0.9, pan = 0) { osc(t, f, f, r + 0.02, voice(t, 0.006, v, r, 1.1, pan)); osc(t, f * 2.76, f * 2.76, r * 0.3, voice(t, 0.004, v * 0.2, r * 0.26, 1, pan)); }
  function thump(t, v = 0.2, f = 118) { osc(t, f, 42, 0.9, voice(t, 0.012, v, 0.85, 0.5)); osc(t, f * 3.2, f * 1.5, 0.32, voice(t, 0.005, v * 0.2, 0.28, 0.5)); /* the knock that small speakers can play */ }
  /* the electronic touch: one soft gliding tone */
  function glide(t, a, b, dur, v) { if (K.fut < 0.05) return; const g = voice(t, dur * 0.45, v * K.fut, dur * 0.6, 1.4), f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(400, t); f.frequency.linearRampToValueAtTime(1500, t + dur * 0.5); f.frequency.linearRampToValueAtTime(350, t + dur); f.connect(g); [0, 7].forEach(dt => { const o = C.createOscillator(); o.type = 'triangle'; o.detune.value = dt; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + dur); o.connect(f); o.start(t); o.stop(t + dur * 1.1); }); }
  const S = [329.6, 392, 493.9, 587.3, 659.3];
  const fx = {
    stone(v = 1, t = C.currentTime) { glass(t, S[Math.random() * 5 | 0], 0.017 * v, 0.35, Math.random() * 1.2 - 0.6); },
    crush(v = 1, t = C.currentTime) { thump(t, 0.22); glide(t, 420, 130, 1.5, 0.035); for (let i = 0; i < 6; i++) glass(t + 0.05 + i * 0.09 + Math.random() * 0.05, S[(4 - i + 5) % 5] * (i < 2 ? 2 : 1), 0.02 - i * 0.002, 1, Math.random() * 1.6 - 0.8); },
    gather(v = 1, t = C.currentTime) { glide(t, 110, 330, 1.7, 0.026); [0, 1, 2, 4].forEach((n, i) => glass(t + 0.35 + i * 0.28, S[n], 0.013 + i * 0.002, 1.1, i * 0.4 - 0.6)); },
    wave(v = 1, t = C.currentTime) { thump(t, 0.2, 105); glass(t + 0.04, 246.9, 0.018, 1.6); },
    air(v = 1, t = C.currentTime) { glide(t, 196, 294, 1.3, 0.024); glass(t + 0.2, 392, 0.012, 1.3, -0.3); glass(t + 0.38, 587.3, 0.009, 1.3, 0.3); },
    arrive(v = 1, t = C.currentTime) { thump(t, 0.26, 98); [146.8, 220, 329.6, 493.9].forEach((f, i) => glass(t + 0.02 + i * 0.05, f, 0.026 - i * 0.004, 2.6, i * 0.4 - 0.6)); glide(t + 0.1, 165, 220, 2.2, 0.03); },
    pop(v = 1, t = C.currentTime) { [0, 1, 2].forEach(i => glass(t + i * 0.035, S[2 + i] * 2, 0.012 - i * 0.002, 0.45, Math.random() - 0.5)); },
    /* AM Pulse: lub-dub with the soft tone of a heart monitor. s: how unwell the model is, 1 to 0 */
    beat({ v = 1, s = 0 } = {}, t = C.currentTime) {
      [[0, 1, 92], [0.27 + s * 0.05, 0.62, 108]].forEach(([d, a, f]) => { osc(t + d, f, 44, 0.3, voice(t + d, 0.008, 0.5 * a * v, 0.26, 0.3)); osc(t + d, f * 3.6, f * 1.6, 0.16, voice(t + d, 0.005, 0.34 * a * v, 0.15, 0.3)); });
      const f = 880 - s * 190, g = 0.04 * v; osc(t, f, f, 0.16, voice(t, 0.006, g, 0.13, 0.7, 0.25)); if (s > 0.15) osc(t, f * 1.06, f * 1.05, 0.16, voice(t, 0.006, g * s * 0.7, 0.13, 0.7, -0.25)); else osc(t, f * 2, f * 2, 0.12, voice(t, 0.006, g * 0.3, 0.1, 0.9, -0.2)); },
    /* the monitor wakes up: one held tone before the first beat */
    flat(v = 1, t = C.currentTime) { osc(t, 690, 690, 1.05, voice(t, 0.06, 0.011 * v, 1.0, 0.5)); glide(t, 110, 165, 1.1, 0.03); },
    /* the defibrillator: a rising whine while it charges, then the discharge: crackle, buzz and a body knock */
    charge(n = 0, t = C.currentTime) { [1, 1.504].forEach((m, i) => { const o = C.createOscillator(), g = voice(t, 0.6, 0.036 - i * 0.012, 0.12, 0.35, i ? 0.3 : -0.3); o.type = 'triangle'; o.frequency.setValueAtTime(260 * m, t); o.frequency.exponentialRampToValueAtTime((1250 + n * 160) * m, t + 0.68); o.connect(g); o.start(t); o.stop(t + 0.76); }); glass(t + 0.62, 1318, 0.014, 0.12); },
    shock(n = 0, t = C.currentTime) {
      const B = C.createBuffer(1, C.sampleRate * 0.42 | 0, C.sampleRate), d = B.getChannelData(0); let h = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length; if (i % 190 === 0) h = Math.random() < 0.75 * (1 - u) ? 0.4 + Math.random() * 0.6 : 0.05; d[i] = (Math.random() * 2 - 1) * h * Math.pow(1 - u, 1.6); }
      const s = C.createBufferSource(), f = C.createBiquadFilter(); s.buffer = B; f.type = 'bandpass'; f.frequency.value = 2300; f.Q.value = 0.6; s.connect(f); f.connect(voice(t, 0.002, 0.34 + n * 0.03, 0.4, 0.4)); s.start(t);
      const o = C.createOscillator(), lp = C.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(116, t); o.frequency.linearRampToValueAtTime(58, t + 0.26); lp.type = 'lowpass'; lp.frequency.value = 900; o.connect(lp); lp.connect(voice(t, 0.003, 0.09, 0.25, 0.3)); o.start(t); o.stop(t + 0.32); thump(t, 0.34, 132); },
    /* a fix: a short charge upwards, a knock, then two bright notes; every fix starts higher */
    heal(n = 0, t = C.currentTime) { const r = [1, 1.122, 1.335][n] || 1; glide(t, 196 * r, 587 * r, 0.42, 0.042); thump(t + 0.3, 0.16, 104); glass(t + 0.34, 493.9 * r, 0.026, 1.1, -0.3); glass(t + 0.45, 740 * r, 0.022, 1.4, 0.3); },
    alive(v = 1, t = C.currentTime) { thump(t + 0.5, 0.24, 98); [220, 329.6, 440, 554.4, 659.3, 880].forEach((f, i) => glass(t + 0.5 + i * 0.09, f, 0.026 - i * 0.002, 2.6, (i % 2 ? 1 : -1) * (0.15 + i * 0.1))); glide(t + 0.4, 220, 440, 2, 0.035); },
    /* isolating: a sonar ping with its echoes */
    ping(v = 1, t = C.currentTime) { [0, 0.24, 0.48].forEach((d, i) => { const g = voice(t + d, 0.004, 0.026 / (1 + i * 1.6), 0.5, 1.4, i * 0.5 - 0.5); osc(t + d, 1046.5, 990, 0.5, g); }); glide(t, 520, 180, 0.5, 0.03); },
    tick(v = 1, t = C.currentTime) { glass(t, 659.3, 0.008, 0.14); },
    ok(v = 1, t = C.currentTime) { glass(t, 493.9, 0.022, 0.7, -0.2); glass(t + 0.11, 740, 0.018, 0.9, 0.2); }
  };
  function pad(f, t = C.currentTime) { if (!K.pad) return; const g = voice(t, 2.6, 0.012 * K.pad, 4.5, 1.6, Math.random() - 0.5); osc(t, f, f, 7.4, g); }
  return { C, out, fx, pad, level };
}
const A = { on: false, k: null, tm: 0, last: {}, build, level: 'balanced' }, NOTES = [220, 246.9, 329.6, 293.7, 196];
function sched() { clearTimeout(A.tm); if (!A.on) return; A.k.pad(NOTES[Math.random() * NOTES.length | 0]); A.tm = setTimeout(sched, 11000 + Math.random() * 9000); }
const LV = 0.8, fade = (v, s) => { const g = A.k.out.gain, t = A.k.C.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, s); };
A.set = on => { A.on = on; if (on && !A.k) A.k = build(new (window.AudioContext || window.webkitAudioContext)(), A.level); if (!A.k) return; if (on && A.k.C.state === 'suspended') A.k.C.resume(); fade(on ? LV : 0, on ? 0.7 : 0.25); if (on) A.tm = setTimeout(sched, 5000); else clearTimeout(A.tm); };
A.play = (n, gap = 0, v) => { if (!A.on || !A.k) return; const t = performance.now(); if (gap && t - (A.last[n] || 0) < gap) return; A.last[n] = t; A.k.fx[n](v); };
A.scene = () => A.play('air', 1500);
document.addEventListener('visibilitychange', () => { if (A.k) fade(!document.hidden && A.on ? LV : 0, 0.3); });
window.SND = A;
})();
