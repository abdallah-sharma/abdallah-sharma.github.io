/* AM Pulse: a small working demo of the Revit add-in. A sick model, an uneven heartbeat, and fixes that calm it down. Then the film, with a ribbon that jumps to each tool. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], sec = $('#pulse'); if (!sec) return;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), eo = x => 1 - Math.pow(1 - x, 3), FX = (n, g, v) => window.SND && SND.play(n, g, v), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fit = c => { const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); return [x, w, h]; };

/* ---------- state ---------- */
const FIX = { codes: { pts: 15, at: 0 }, keys: { pts: 10, at: 0 }, pins: { pts: 12, at: 0 } }, BASE = 58; let iso = 0, isoOn = false, shown = BASE, seen = false;
const score = () => BASE + Object.values(FIX).reduce((a, f) => a + (f.at ? f.pts : 0), 0), sick = () => (95 - shown) / (95 - BASE);

/* ---------- heartbeat: starts at the end of the word PULSE ---------- */
const eC = $('#pecg'), word = $('#pword'), ring = $('.pring .fg', sec), num = $('.pring b', sec), grade = $('.pgr', sec);
const P0 = [[-70, 0], [-55, -9], [-40, 0], [-14, 0], [-8, 12], [0, -128], [8, 30], [17, 0], [40, 0], [60, -17], [82, 0]];
const wave = d => { if (d < -70 || d > 82) return 0; for (let i = 0; i < 10; i++) { const [a, b] = P0[i], [c, e] = P0[i + 1]; if (d <= c) return b + (e - b) * (d - a) / (c - a); } return 0; };
/* loud when the demo fills the screen, fading out as it scrolls away */
const heard = () => { const r = $('.pdemo', sec).getBoundingClientRect(), q = $('.phd', sec).getBoundingClientRect(), v = Math.min(r.bottom, innerHeight) - Math.max(q.top, 0); return document.querySelector('.ov.on') ? 0 : cl(v / Math.min(innerHeight, r.bottom - q.top) * 1.6 - 0.2); };
const halo = $('#phal'), hear = $('.phear', sec);
/* defibrillator: a fix charges the paddles, then the shock itself does the fixing */
let pend = null, shT = -9, shN = 0; const CHG = RM ? 0.05 : 0.72, card = $('.pdemo', sec);
let beats = [], next = 0, flash = 0; const V = 250; /* px per second */
function ecg(t) {
  const [x, w, h] = fit(eC); if (!w) return; const s = sick(), tight = innerWidth < 760, k = tight ? 0.42 : 0.62, mid = h * 0.64;
  if (t >= next && !pend) { const j = s * (Math.random() - 0.5); beats.push({ t, a: cl(1 - s * (0.15 + Math.random() * 0.6), 0.2, 1) }); next = t + 1.05 + j * 1.1; flash = 1; { const a = heard(); if (a > 0.05) FX('beat', 0, { v: a * (0.55 + 0.45 * beats[beats.length - 1].a), s: cl(s) }); } if (window.__wave && s < 0.05 && beats.length % 2) window.__wave(0.28); }
  beats = beats.filter(b => (t - b.t) * V < w + 260); flash *= 0.93;
  const col = s > 0.66 ? [255, 120, 112] : s > 0.2 ? [233, 196, 143] : [92, 156, 255], head = w - 14, y = q => { let v = 0; for (const b of beats) v += wave((q - (head - (t - b.t) * V)) / k) * b.a * k; return mid + v + (s > 0.02 ? Math.sin(q * 0.11 + t * 9) * s * 1.6 : 0) + (pend && !RM ? Math.sin(q * 0.55 + t * 70) * cl(1 - (pend.at - t) / CHG) * 3.2 : 0); };
  x.lineJoin = x.lineCap = 'round'; const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, `rgba(${col},.95)`); g.addColorStop(0.5, `rgba(${col},.55)`); g.addColorStop(1, `rgba(${col},1)`);
  const line = () => { x.beginPath(); for (let q = 0; q <= head; q += 2) x.lineTo(q, y(q)); }; x.strokeStyle = `rgba(${col},.16)`; x.lineWidth = 9; line(); x.stroke(); x.strokeStyle = g; x.lineWidth = 2.6; x.stroke();
  x.fillStyle = `rgba(${col},.35)`; x.beginPath(); x.arc(head, y(head), 9, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(head, y(head), 4, 0, 7); x.fill();
  word.style.textShadow = flash > 0.03 ? `0 0 ${(26 * flash).toFixed(0)}px rgba(${col},${(0.75 * flash).toFixed(2)})` : 'none'; sec.style.setProperty('--hb', flash.toFixed(2)); sec.style.setProperty('--hc', col.join()); halo.style.setProperty('--hc', t - shT < 0.55 ? '130,185,255' : col.join()); halo.style.opacity = (flash * heard() * (0.35 + s * 0.65)).toFixed(3);
}

/* ---------- the sample model ---------- */
const mC = $('#pmod'), M = [], G = 6, NB = 3, FL = 6, H = 3.6, add = (x, y, z, w, d, h, c, f) => M.push({ x, y, z, w, d, h, c, f });
add(-1, -1, -1.2, G * NB + 2, G * NB + 2, 1.2, 'raft', -1);
for (let f = 0; f < FL; f++) { const z = f * H; for (let i = 0; i <= NB; i++) for (let j = 0; j <= NB; j++) if (!(i > 0 && i < NB && j > 0 && j < NB)) add(i * G - 0.3, j * G - 0.3, z, 0.6, 0.6, H - 0.3, 'col', f); add(G - 0.1, G - 0.1, z, G + 0.2, G + 0.2, H - 0.3, 'core', f);
  for (const i of [0, NB]) for (let j = 0; j < NB; j++) { add(i * G - 0.2, j * G + 0.3, z + H - 0.85, 0.4, G - 0.6, 0.55, 'beam', f); add(j * G + 0.3, i * G - 0.2, z + H - 0.85, G - 0.6, 0.4, 0.55, 'beam', f); } add(-0.3, -0.3, z + H - 0.3, G * NB + 0.6, G * NB + 0.6, 0.3, 'slab', f); }
M.forEach((b, i) => { b.r = ((i * 9301 + 49297) % 233280) / 233280; b.bad = b.c === 'beam' && b.r < 0.45 ? 'codes' : b.c === 'col' && b.r < 0.3 ? 'keys' : ''; });
const C0 = { raft: [58, 68, 84], col: [118, 134, 158], core: [92, 106, 128], beam: [106, 122, 146], slab: [80, 93, 114] }, RED = [255, 104, 98], GRN = [61, 220, 151], BLU = [76, 141, 255]; let turn = 0, spin = 0, dragX = null, t00 = 0;
const mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
function model(t, dt) {
  const [x, w, h] = fit(mC); if (!w) return; turn += (dragX === null && !RM ? 0.13 : 0) * dt + spin; spin *= 0.9; iso += ((isoOn ? 1 : 0) - iso) * Math.min(1, dt * 7); const bd = RM ? 1 : cl((t - t00) / 1.9), su = t - shT, jolt = RM || su > 1.4 ? 0 : Math.exp(-4.2 * su) * Math.abs(Math.sin(su * 13)) * (0.8 + shN * 0.25), jx = jolt * Math.sin(su * 90) * 7;
  const th = -0.75 + turn, ph = 0.46, ct = Math.cos(th), st = Math.sin(th), cp = Math.cos(ph), sp = Math.sin(ph), F = Math.min(w * 2.05, h * 2.02), c = G * NB / 2, cz = FL * H / 2 - 0.6;
  const pr = (X, Y, Z) => { X -= c; Y -= c; Z -= cz; const a = X * ct - Y * st, q = X * st + Y * ct, d = 86 + q * cp - Z * sp; return [w / 2 + jx + F * a / d, h * 0.475 - F * (q * sp + Z * cp) / d, d]; };
  /* grids and levels: shaking and red until they are pinned */
  const pk = FIX.pins.at ? eo(cl((t - FIX.pins.at) / 0.7)) : 0, sh = (1 - pk) * 0.16, gc = mixc(RED, [92, 140, 214], pk); x.lineWidth = 1.2; x.setLineDash([7, 5]); x.strokeStyle = `rgba(${gc.map(Math.round)},${0.75 * bd})`; x.fillStyle = `rgba(${gc.map(Math.round)},${bd})`; x.font = '600 11px "JetBrains Mono",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 0; i <= NB; i++) { const o = Math.sin(t * 7 + i * 2) * sh; [[i * G + o, -5, i * G + o, G * NB + 1.5, 'ABCD'[i]], [-5, i * G + o, G * NB + 1.5, i * G + o, i + 1]].forEach(([a, b, e, f, l]) => { const p = pr(a, b, -1.2), q = pr(e, f, -1.2); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); x.setLineDash([]); x.beginPath(); x.arc(p[0], p[1], 10, 0, 7); x.stroke(); x.fillText(l, p[0], p[1] + 0.5); x.setLineDash([7, 5]); }); }
  x.setLineDash([]);
  const Q = []; for (const b of M) { const vis = b.f < 0 ? cl(bd * 6) : cl((bd * (FL + 1) - b.f - 0.2) * 1.6); if (vis <= 0) continue; const e = eo(vis), dz = (1 - e) * 5, x1 = b.x + b.w, y1 = b.y + b.d, z0 = b.z + dz + (b.f < 0 ? 0 : (b.f + 1) * 0.42 * jolt), z1 = z0 + b.h, p = [[b.x, b.y, z0], [x1, b.y, z0], [x1, y1, z0], [b.x, y1, z0], [b.x, b.y, z1], [x1, b.y, z1], [x1, y1, z1], [b.x, y1, z1]].map(q => pr(...q));
    let co = C0[b.c], lit = 0; if (b.bad) { const at = FIX[b.bad].at, u = at ? cl((t - at - b.r * 0.7 - b.f * 0.05) / 0.3) : 0, out = at ? cl((t - at - 2.4) / 1.2) : 0; co = mixc(mixc(RED, GRN, u), C0[b.c], out); lit = 1 - out; }
    const pick = b.c === 'core'; if (iso > 0.01 && pick) { co = mixc(co, BLU, iso); lit = Math.max(lit, iso); } const al = vis * (pick ? 1 : 1 - 0.84 * iso);
    [[4, 5, 6, 7, 1.12], [0, 1, 5, 4, 0.74], [1, 2, 6, 5, 0.92], [2, 3, 7, 6, 0.62], [3, 0, 4, 7, 0.82]].forEach(([a, b2, c2, d, s]) => { const A = p[a], B = p[b2], D = p[c2], E = p[d]; if ((B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]) >= 0) return; Q.push([-(b.f + (b.c === 'slab' ? 0.5 : 0)) * 1000 + (A[2] + B[2] + D[2] + E[2]) / 4, A, B, D, E, co, s, al, lit]); }); }
  Q.sort((a, b) => b[0] - a[0]); x.lineWidth = 0.8; x.lineJoin = 'round';
  for (const [, A, B, D, E, co, s, al, lit] of Q) { x.globalAlpha = al; x.fillStyle = `rgb(${co.map(v => Math.round(Math.min(255, v * (s + lit * 0.1))))})`; x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); x.lineTo(D[0], D[1]); x.lineTo(E[0], E[1]); x.closePath(); x.fill(); x.strokeStyle = lit > 0.3 ? 'rgba(235,242,255,.35)' : 'rgba(8,12,18,.6)'; x.stroke(); } x.globalAlpha = 1; if (!RM) paddles(x, w, h, t, su);
}
/* two paddles close in on the model, and the current jumps across it */
let arcs = [], arcT = 0;
function paddles(x, w, h, t, su) {
  const c = pend ? cl(1 - (pend.at - t) / CHG) : 0, k = pend ? eo(cl(c * 1.7)) : 1 - cl((su - 0.35) / 0.35); if (k <= 0) return; const cy = h * 0.47, gap = Math.min(w * 0.4, h * 0.47) - (pend ? 0 : Math.exp(-su * 9) * 16), L = w / 2 - gap - (1 - k) * 90, Rr = w / 2 + gap + (1 - k) * 90;
  const live = !pend && su < 0.5, hot = live ? 1 : c;
  [[L, -1], [Rr, 1]].forEach(([px, d]) => { x.save(); x.translate(px, cy); x.globalAlpha = k; x.shadowColor = `rgba(110,170,255,${0.35 + hot * 0.6})`; x.shadowBlur = 10 + hot * 26; x.fillStyle = '#0e1826'; x.strokeStyle = `rgba(140,190,255,${0.55 + hot * 0.45})`; x.lineWidth = 2; const r = (a, b, e, f, q) => { x.beginPath(); x.moveTo(a + q, b); x.arcTo(a + e, b, a + e, b + f, q); x.arcTo(a + e, b + f, a, b + f, q); x.arcTo(a, b + f, a, b, q); x.arcTo(a, b, a + e, b, q); x.closePath(); }; r(d > 0 ? 0 : -15, -42, 15, 84, 6); x.fill(); x.stroke(); x.shadowBlur = 0; r(d > 0 ? 15 : -33, -11, 18, 22, 5); x.fill(); x.stroke();
    /* the charge climbs inside each paddle */ x.fillStyle = `rgba(150,200,255,${0.4 + hot * 0.6})`; const q = live ? 1 : c; x.fillRect(d > 0 ? 5 : -10, 34 - 68 * q, 5, 68 * q); x.restore(); });
  if (live) { if (t - arcT > 0.045) { arcT = t; arcs = [0, 1, 2].map(n => { const P = [], y0 = cy + (Math.random() - 0.5) * 50, y1 = cy + (Math.random() - 0.5) * 50, bow = (n - 1) * h * 0.17, N = 15; for (let i = 0; i <= N; i++) { const u = i / N, e = Math.sin(u * Math.PI); P.push([L + (Rr - L) * u, y0 + (y1 - y0) * u + bow * e + (Math.random() - 0.5) * 34 * e]); } const br = [], b0 = P[4 + (Math.random() * 7 | 0)]; let [bx, by] = b0; br.push([bx, by]); for (let i = 0; i < 5; i++) { bx += (Math.random() - 0.5) * 34; by += (n - 1 || 0.6) * 15 + (Math.random() - 0.5) * 12; br.push([bx, by]); } return [P, br]; }); }
    const al = 1 - su / 0.5; x.save(); x.lineJoin = 'round'; x.shadowColor = '#5b9bff'; x.shadowBlur = 20; arcs.forEach(([P, br], n) => [[P, 2.6], [br, 1.3]].forEach(([Q, lw]) => { x.beginPath(); Q.forEach(p => x.lineTo(p[0], p[1])); x.globalAlpha = al * 0.4; x.strokeStyle = '#5b9bff'; x.lineWidth = lw * 3.4; x.stroke(); x.globalAlpha = al * (n === 1 ? 1 : 0.75); x.strokeStyle = '#eef6ff'; x.lineWidth = lw; x.stroke(); })); x.restore(); }
}
mC.addEventListener('pointerdown', e => { dragX = e.clientX; try { mC.setPointerCapture(e.pointerId); } catch (_) {} }); mC.addEventListener('pointermove', e => { if (dragX === null) return; const d = (e.clientX - dragX) * 0.008; turn += d; spin = d * 0.4; dragX = e.clientX; }); ['pointerup', 'pointercancel'].forEach(n => mC.addEventListener(n, () => { dragX = null; }));

/* ---------- fixes ---------- */
const rows = $$('.pis', sec), say = $('.psay', sec); let NOW = 0;
const LINES = { codes: 'Assembly Codes corrected from the reference file.', keys: 'Keynotes filled in from the reference file.', pins: 'Levels and grids pinned. Nothing will move by accident.' };
rows.forEach(r => { const id = r.dataset.f, b = $('button', r); b.addEventListener('click', () => {
  if (id === 'iso') { if (pend) return; isoOn = !isoOn; b.setAttribute('aria-pressed', isoOn); $('span', b).textContent = isoOn ? 'Show all' : 'Isolate'; if (isoOn) FX('ping'); say.textContent = isoOn ? 'Found and isolated. This one needs an engineer to decide.' : ''; if (!isoOn) FX('tick'); return; }
  if (FIX[id].at || pend) return; if (isoOn) $('.pis[data-f=iso] button', sec).click(); shN = Object.values(FIX).filter(f => f.at).length; pend = { at: NOW + CHG, run: () => shock(r, b, id) }; card.classList.add('chg'); $('span', b).textContent = 'Charging'; say.textContent = 'Charging the paddles. Stand clear.'; FX('charge', 0, shN); }); });
function shock(r, b, id) { card.classList.remove('chg'); card.classList.remove('zap'); void card.offsetWidth; card.classList.add('zap'); FIX[id].at = shT = NOW; r.classList.add('ok'); b.disabled = true; $('span', b).textContent = 'Fixed'; if (navigator.vibrate) navigator.vibrate([90, 60, 30]); FX('shock', 0, shN); FX('heal', 0, shN); beats.push({ t: NOW, a: 1.42 }); /* one tall strike, a held breath, then a calmer beat */ next = NOW + 1.15; flash = 1.6; if (window.__wave) window.__wave(1.3);
  const all = Object.values(FIX).every(f => f.at); if (all) FX('alive'); say.textContent = all ? 'Healthy model. Steady pulse.' : LINES[id]; sec.classList.toggle('well', all); $('.pagain', sec).hidden = !all; }
hear.addEventListener('click', () => { $('#snd').click(); next = Math.min(next, NOW + 0.7); });
$('.pagain', sec).addEventListener('click', () => { FX('flat'); beats = []; next = NOW + 1.25; Object.values(FIX).forEach(f => { f.at = 0; }); isoOn = false; rows.forEach(r => { r.classList.remove('ok'); const b = $('button', r); b.disabled = false; $('span', b).textContent = b.dataset.t; }); sec.classList.remove('well'); say.textContent = ''; $('.pagain', sec).hidden = true; });

/* ---------- loop, only while it is on the screen ---------- */
let on = false, last = 0, run = 0; const demo = $('.pdemo', sec);
function tick(ms) { run = 0; if (!on) return; run = requestAnimationFrame(tick); if (ms - last < 24) return; const dt = Math.min(0.06, (ms - last) / 1000); last = ms; NOW = ms / 1000; draw(NOW, dt); }
function draw(t, dt) { if (!seen) { seen = true; t00 = t; next = t + 1.25; FX('flat'); } hear.hidden = !!(window.SND && SND.on) || !!window.__film; NOW = t; if (pend && t >= pend.at) { const p = pend; pend = null; p.run(); } shown += (score() - shown) * Math.min(1, dt * 2.6); if (Math.abs(score() - shown) < 0.3) shown = score(); const n = Math.round(shown); num.textContent = n; ring.style.strokeDashoffset = 1 - shown / 100; ring.style.stroke = n >= 90 ? '#3ddc97' : n >= 75 ? '#9ad46a' : n >= 65 ? '#e9c48f' : '#ff7870'; grade.textContent = n >= 90 ? 'Healthy' : n >= 75 ? 'Better' : 'Needs care'; ecg(t); model(t, dt); }
window.__pulse = { draw, FIX }; 
new IntersectionObserver(es => { on = es[es.length - 1].isIntersecting && !document.querySelector('.ov.on'); if (on && !run && !window.__manual) { last = performance.now(); run = requestAnimationFrame(tick); } }).observe(demo);

/* ---------- the film ---------- */
const box = $('.pvid', sec), peek = $('.peek', box), film = $('.film', box), chips = $$('.ptab button', sec), TM = chips.map(c => +c.dataset.t); let was = false;
new IntersectionObserver(es => { const v = es[es.length - 1].isIntersecting; if (v && !box.classList.contains('go') && !RM) { if (!peek.src) peek.src = peek.dataset.src; peek.play().catch(() => {}); } else peek.pause(); if (!v && !film.paused && !document.fullscreenElement && document.pictureInPictureElement !== film) film.pause(); }, { threshold: 0.15 }).observe(box);
let blob = null;
/* some servers cannot jump inside a video: then the whole file is fetched once and every jump works */
async function jump(at) { const s = film.seekable; if (!blob && !(s.length && s.end(s.length - 1) >= at)) { box.classList.add('wait'); film.pause(); try { blob = blob || URL.createObjectURL(await (await fetch(film.dataset.src, { cache: 'no-store' })).blob()); film.src = blob; await new Promise(r => film.addEventListener('loadedmetadata', r, { once: true })); } catch (_) {} box.classList.remove('wait'); } film.currentTime = at; film.play().catch(() => {}); }
function start(at) { if (!film.src) film.src = film.dataset.src; box.classList.add('go'); peek.pause(); film.controls = true; film.play().catch(() => {}); if (at == null) return; film.readyState > 0 ? jump(at) : film.addEventListener('loadedmetadata', () => jump(at), { once: true }); }
peek.addEventListener('playing', () => box.classList.add('pk'));
$('.pplay', box).addEventListener('click', () => { FX('tick'); start(null); });
chips.forEach((c, i) => c.addEventListener('click', () => { start(TM[i] + 0.7); box.scrollIntoView({ behavior: 'smooth', block: 'center' }); }));
/* the site's own sound steps aside while the film plays */
film.addEventListener('play', () => { window.__film = true; if (window.SND && SND.on) { was = true; SND.set(false); } }); ['pause', 'ended'].forEach(n => film.addEventListener(n, () => { window.__film = false; if (was) { was = false; SND.set(true); } }));
film.addEventListener('timeupdate', () => { const t = film.currentTime, k = t > 53 ? -1 : TM.reduce((a, v, i) => t >= v ? i : a, -1); chips.forEach((c, i) => c.classList.toggle('on', i === k)); });
film.addEventListener('ended', () => { box.classList.remove('go'); film.controls = false; });
})();
