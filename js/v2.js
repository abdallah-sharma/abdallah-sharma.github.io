/* Abdallah Mohamed Sharma — portfolio.
   One fixed WebGL stage behind the page: blocks -> point cloud -> building -> information -> work ribbon -> order again. */
(function () {
'use strict';
const T = THREE;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const eo = x => 1 - Math.pow(1 - x, 3);
const isTouch = matchMedia('(hover: none)').matches;
const small = innerWidth < 760;
let tall = small || innerWidth / innerHeight < 0.95; /* upright screens: phones and upright tablets */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- text scramble ---------------- */
const GLY = '▮▯◆/\\|-_=+<>0123456789ABCDEFXYZ';
function scramble(el, txt, dur = 700) {
  txt = txt ?? el.dataset.txt ?? el.textContent; el.dataset.txt = txt;
  const t0 = performance.now(), n = txt.length;
  cancelAnimationFrame(el._scr);
  const step = now => {
    const k = cl((now - t0) / dur); let out = '';
    for (let i = 0; i < n; i++) {
      const c = txt[i];
      if (c === ' ' || k * n * 1.15 > i + Math.random() * 3) out += c;
      else out += GLY[(Math.random() * GLY.length) | 0];
    }
    el.textContent = k >= 1 ? txt : out;
    if (k < 1) el._scr = requestAnimationFrame(step);
  };
  el._scr = requestAnimationFrame(step);
}
window.__scramble = scramble;


const SND = window.SND; let NOW = 0;
function audioSet(on) { SND.set(on); $('#snd').classList.toggle('on', on); $('#snd b').textContent = on ? 'On' : 'Off'; $('#snd').setAttribute('aria-pressed', on); }

/* ---------------- renderer / scene ---------------- */
const cv = $('#gl');
const R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
const DMAX = Math.min(devicePixelRatio || 1, 2), DMIN = Math.min(DMAX, small ? 1.4 : 1); let DPR = DMAX, qLv = 0;
R.setPixelRatio(DPR); R.setSize(innerWidth, innerHeight); R.setClearColor(0x050608, 1); R.outputEncoding = T.sRGBEncoding;
const S = new T.Scene(); S.fog = new T.FogExp2(0x070a10, 0.036);
const C = new T.PerspectiveCamera(tall ? 52 : 38, innerWidth / innerHeight, 0.05, 400);
S.add(new T.HemisphereLight(0x46618c, 0x070a10, 0.42));
const key = new T.DirectionalLight(0xdfe8ff, 0.72); key.position.set(-6, 9, 8); S.add(key);
let shN = 0; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; key.castShadow = true; key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); { const c = key.shadow.camera; c.left = c.bottom = -6.5; c.right = c.top = 6.5; c.near = 2; c.far = 30; } key.shadow.bias = -0.0016; key.shadow.normalBias = 0.03; key.shadow.radius = 3; key.target.position.set(0, 1.5, 0); S.add(key.target);
{ /* a dim studio, so stone, concrete and glass have something to reflect */
  const e = new T.Scene(), box = (c, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  e.add(new T.Mesh(new T.SphereGeometry(20, 16, 12), new T.MeshBasicMaterial({ color: 0x0a0d13, side: T.BackSide }))); box(0xc9d6ea, 9, 5, -9, 9, 7); box(0x5c86c8, 12, 3, 10, 4, -9); box(0x8fa3c0, 3, 9, 12, 3, 6); box(0x1c2430, 24, 24, 0, -10, 0);
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(e, 0.03).texture; pm.dispose();
}
/* cast concrete: stains, pores and worn edges, in world space so it never repeats */
function concrete(m, o = {}) {
  m.onBeforeCompile = sh => {
    if (o.lift) sh.uniforms.uLift = o.lift;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWc,vNc;').replace('#include <project_vertex>', '#include <project_vertex>\nvWc=(modelMatrix*vec4(transformed,1.)).xyz; vNc=normalize(mat3(modelMatrix)*objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWc,vNc; ${o.lift ? 'uniform float uLift;' : ''}
      float ch(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float cn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float cg(vec3 p){ return cn(p*9.)*.5+cn(p*31.)*.35+cn(p*70.)*.15; }`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec3 cq=vWc*${(o.scale || 1).toFixed(2)}; float g0=cg(cq); normal=normalize(normal-vec3(cg(cq+vec3(.012,0,0))-g0,cg(cq+vec3(0,.012,0))-g0,cg(cq+vec3(0,0,.012))-g0)*${(o.bump || 1).toFixed(2)});
      float stain=cn(cq*.9)*.6+cn(cq*2.7+4.)*.4; diffuseColor.rgb*=(.5+.62*stain)*(.78+.44*g0); float pore=smoothstep(.80,.88,cn(cq*46.)); diffuseColor.rgb*=1.-pore*.45;
      ${o.lift ? 'float an=atan(vWc.z,vWc.x); float rr=length(vWc.xz); float jt=smoothstep(.012,.004,abs(fract(an/6.28318*uSeg+uSo)-.5)*6.28318/uSeg*rr); diffuseColor.rgb*=1.-jt*.6;' : ''}`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      ${o.lift ? 'float wall=1.-smoothstep(.15,.6,abs(vNc.y)); totalEmissiveRadiance+=vec3(.20,.42,.95)*wall*(.09+uLift*2.4)*smoothstep(-.12,.10,.26-vWc.y+.1);' : ''}`);
    if (o.lift) { sh.uniforms.uSeg = { value: o.seg }; sh.uniforms.uSo = { value: o.so }; sh.fragmentShader = 'uniform float uSeg,uSo;\n' + sh.fragmentShader; }
  };
  m.customProgramCacheKey = () => 'conc' + (o.lift ? 'L' : '') + (o.scale || 1) + '_' + (o.bump || 1);
  return m;
}
const rim = new T.DirectionalLight(0x4c8dff, 2.0); rim.position.set(4, 5, -9); S.add(rim);
const glow = new T.PointLight(0x4c8dff, 1.6, 9, 2); glow.position.set(0, 0.6, 1.8); S.add(glow);

/* mouse as a ray in the world, shared by every particle shader */
const mouse = new T.Vector2(0, 0), mouseS = new T.Vector2(), mRay = { o: { value: new T.Vector3() }, d: { value: new T.Vector3(0, 0, -1) }, k: { value: 0 } };
let mouseIn = false, mouseV = 0, mLast = 0;
addEventListener('pointermove', e => { const x = e.clientX / innerWidth * 2 - 1, y = -(e.clientY / innerHeight) * 2 + 1; mouseV += Math.hypot(x - mouse.x, y - mouse.y); mouse.set(x, y); mouseIn = true; mLast = performance.now(); });
['touchstart', 'touchmove'].forEach(n => addEventListener(n, e => { const q = e.touches[0]; if (!q) return; const x = q.clientX / innerWidth * 2 - 1, y = -(q.clientY / innerHeight) * 2 + 1; if (n === 'touchmove') mouseV += Math.hypot(x - mouse.x, y - mouse.y); mouse.set(x, y); if (n === 'touchstart') raySm.set(x, y); mouseIn = true; mLast = performance.now(); }, { passive: true }));
document.addEventListener('pointerleave', () => { mouseIn = false; });
const ray = new T.Raycaster(), raySm = new T.Vector2();

/* stars + distant grid globe */
{
  const n = small ? 700 : 1500, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const th = Math.random() * 6.283, ph = Math.random() * 0.48 * Math.PI, r = 120 + Math.random() * 60; p[i * 3] = Math.cos(th) * Math.cos(ph) * r; p[i * 3 + 1] = Math.sin(ph) * r * 0.8 + 2; p[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * r; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  S.add(new T.Points(g, new T.PointsMaterial({ color: 0xcfe0ff, size: 0.5, sizeAttenuation: true, transparent: true, opacity: 0.6, fog: false })));
  const glb = new T.LineSegments(new T.EdgesGeometry(new T.SphereGeometry(26, 28, 16)), new T.LineBasicMaterial({ color: 0x4c8dff, transparent: true, opacity: 0.08, fog: false }));
  glb.position.set(18, 10, -70); S.add(glb); S.userData.globe = glb;
}
/* soft words far behind the scene */
const WORDS = new T.Group(); S.add(WORDS);
['LOD 350', 'IFC 4', 'ISO 19650', 'CDE / SHARED', 'AXIS B-3', '+12.450', 'CLASH 0', 'REBAR T25'].forEach((w, i) => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.font = '500 64px "JetBrains Mono",monospace'; x.textAlign = 'center'; x.shadowColor = 'rgba(170,205,255,1)'; x.shadowBlur = 13; x.shadowOffsetX = 2000; x.fillText(w, 256 - 2000, 86);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, opacity: 0, depthWrite: false, fog: false })); const a = i / 8 * 6.283 + 0.3; s.position.set(Math.cos(a) * 15, 2.2 + (i * 37 % 10) * 0.55, Math.sin(a) * 15); s.scale.set(5.6, 1.4, 1); s.userData.y = s.position.y; WORDS.add(s);
});

/* ground: blueprint grid + pulse ring */
const groundU = { uTime: { value: 0 }, uWave: { value: new T.Vector4(0, 0, -10, 0) }, uFade: { value: 1 } };
const ground = new T.Mesh(new T.PlaneGeometry(160, 160), new T.ShaderMaterial({
  transparent: true, uniforms: groundU,
  vertexShader: 'varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: `uniform float uTime; uniform vec4 uWave; uniform float uFade; varying vec3 vP;
  float gridl(vec2 p,float s,float w){ vec2 g=abs(fract(p/s-.5)-.5)/fwidth(p/s); return 1.-min(min(g.x,g.y)/w,1.); }
  void main(){
    float d=length(vP.xz-vec2(0.,1.)); float fade=exp(-d*.06);
    float g1=gridl(vP.xz,1.,1.)*.18, g2=gridl(vP.xz,5.,1.2)*.3;
    vec3 col=vec3(.02,.025,.035)+vec3(.30,.55,1.)*(g1+g2)*fade*uFade;
    float age=uTime-uWave.z; float wd=length(vP.xz-uWave.xy);
    float ring=(exp(-pow((wd-age*6.)*2.,2.))+.4*exp(-pow((wd-age*6.+1.3)*2.4,2.)))*exp(-age*1.3)*step(0.,age)*uWave.w;
    col+=vec3(.45,.7,1.)*ring*1.4;
    gl_FragColor=vec4(col,.84-ring*.2);
  }`
}));
ground.rotation.x = -Math.PI / 2; ground.renderOrder = 2; ground.material.extensions = { derivatives: true }; S.add(ground);

/* stage: separate concrete rings, each rising and settling on its own time, light coming up through the gaps */
const STAGE = new T.Group(), RINGS = []; S.add(STAGE); STAGE.visible = false;
{
  const seg = small ? 72 : 144;
  [[0, 4.5, 0.3, 1, 0], [4.72, 5.42, 0.235, 8, 0.1], [5.58, 6.42, 0.175, 12, 0.3], [6.6, 6.98, 0.12, 6, 0.7], [7.16, 8.15, 0.07, 16, 0.45]].forEach(([a, b, h, sg, so], i) => {
    const e = 0.028, y0 = -0.45, pr = a ? [[a, y0], [a, h - e], [a + e * 0.35, h - e * 0.35], [a + e, h], [b - e, h], [b - e * 0.35, h - e * 0.35], [b, h - e], [b, y0]] : [[0, h], [b - e, h], [b - e * 0.35, h - e * 0.35], [b, h - e], [b, y0]];
    const pts = []; pr.forEach((p, j) => { pts.push(new T.Vector2(p[0], p[1])); }); if (!a) pts.reverse(); else pts.reverse();
    const lift = { value: 0 }, m = concrete(new T.MeshStandardMaterial({ color: 0x303237, roughness: 0.88, metalness: 0, envMapIntensity: 0.35, flatShading: false }), { lift, seg: sg, so, scale: 1, bump: 1.5 });
    const g = new T.LatheGeometry(pts, seg).toNonIndexed(); g.computeVertexNormals(); { /* smooth round the ring, crisp across the profile */ const p = g.attributes.position, n = g.attributes.normal; for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), l = Math.hypot(x, z); if (l < 1e-5) continue; const nx = n.getX(k), nz = n.getZ(k), rd = (nx * x + nz * z) / l > 0 ? 1 : -1, hn = Math.hypot(nx, nz); n.setXYZ(k, x / l * hn * rd, n.getY(k), z / l * hn * rd); } }
    const d = new T.Mesh(g, m); d.receiveShadow = true; d.castShadow = i > 0; d.renderOrder = 3; STAGE.add(d); RINGS.push({ m: d, a, b, h, lift, y: 0, ph: i * 1.9 + 0.4, hov: 0 });
  });
  const under = new T.Mesh(new T.RingGeometry(4.4, 7.6, 96, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 vP; void main(){ float r=length(vP.xy); gl_FragColor=vec4(vec3(.26,.50,1.)*.62,1.); }' })); under.rotation.x = -Math.PI / 2; under.position.y = 0.012; under.renderOrder = 3; STAGE.add(under);
}
/* low mist drifting behind the scene */
const MIST = [];
{ const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(120,155,210,.55)'); g.addColorStop(0.5, 'rgba(110,145,200,.18)'); g.addColorStop(1, 'rgba(100,140,200,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const tx = new T.CanvasTexture(c); for (let i = 0; i < (small ? 4 : 7); i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, opacity: 0.13, depthWrite: false, fog: false })); const a = i / 7 * 6.283; s.userData = { a, r: 10 + (i * 37 % 5) }; s.scale.set(17, 4.2, 1); s.renderOrder = 2; MIST.push(s); S.add(s); } }

/* ---------------- AM monogram: floating stones ---------------- */
/* the big AM in reinforced concrete: chunks that fit together exactly, broken open in places, with the real cage inside (baked by logo_opts/bake.py) */
const FTURN = -0.4, FS = small ? 0.78 : 0.86, FY = 0.02, PARTS = [], CELLS = [], AMC = window.AMC;
{
  const tq = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), FTURN), up = new T.Vector3(0, 1, 0), V = (x, y, z) => new T.Vector3(x * FS, y * FS, z * FS).applyQuaternion(tq).setY(y * FS + FY), one = () => new T.Vector3(FS, FS, FS);
  AMC.c.forEach(c => PARTS.push({ o: V(...c), q: tq.clone(), s: one(), k: 0, fr: c[2] > 0 ? 1 : -1 }));
  AMC.bars.forEach(b => { const p = new T.Vector3(b[0], b[1], b[2]), e = new T.Vector3(b[3], b[4], b[5]), d = e.clone().sub(p), l = d.length(), c = p.add(e).multiplyScalar(0.5); PARTS.push({ o: V(c.x, c.y, c.z), q: new T.Quaternion().setFromUnitVectors(up, d.normalize()).premultiply(tq), s: new T.Vector3(0.021 * FS, l * FS, 0.021 * FS), k: 1, fr: c.z > 0 ? 1 : -1 }); });
  AMC.ties.forEach(b => PARTS.push({ o: V(b[0], b[1], 0), q: new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), b[2]).premultiply(tq), s: new T.Vector3(FS * (b[3] || 1), FS, FS), k: 2, fr: 1 }));
  AMC.chips.forEach(b => PARTS.push({ o: V(b[0], b[1], b[2]), q: new T.Quaternion().setFromEuler(new T.Euler(b[0] * 9, b[1] * 7, b[2] * 11)), s: one().multiplyScalar(b[3]), k: 3, fr: 1 }));
  AMC.mem.forEach(m => { for (let k = 0; k <= 8; k++) CELLS.push([(m[0] + (m[2] - m[0]) * k / 8) * FS * Math.cos(FTURN), (m[1] + (m[3] - m[1]) * k / 8) * FS + FY]); });
}
const NB = PARTS.length, ORDER = PARTS.map(p => p.o), N0 = AMC.c.length, N1 = N0 + AMC.bars.length, N2 = N1 + AMC.ties.length;
const heatA = new Float32Array(NB), mkHeat = (g, a, b) => { const q = new T.InstancedBufferAttribute(heatA.subarray(a, b), 1); q.setUsage(T.DynamicDrawUsage); g.setAttribute('aHeat', q); return q; };
const barGeo = new T.CylinderGeometry(1, 1, 1, small ? 7 : 10, 1), chipGeo = new T.IcosahedronGeometry(1, 1), tieGeo = (() => {
  const [w, d] = AMC.tw, rr = 0.0115, P = [], N = [], sg = small ? 5 : 7; [[-w, -d, w, -d], [w, -d, w, d], [w, d, -w, d], [-w, d, -w, -d]].forEach(([x, z, X, Z]) => { const L = Math.hypot(X - x, Z - z), g = new T.CylinderGeometry(rr, rr, L + rr, sg, 1, true).toNonIndexed(); g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(X - x, 0, Z - z).normalize())).setPosition((x + X) / 2, 0, (z + Z) / 2)); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; })();
{ const p = chipGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.9 + 0.12 * Math.sin(x * 5.1 + y * 3.3) * Math.cos(z * 4.7 + y * 2.1); p.setXYZ(i, x * k * 1.15, y * k * 0.85, z * k); } chipGeo.computeVertexNormals(); }
const hT = [mkHeat(barGeo, N0, N1), mkHeat(tieGeo, N1, N2), mkHeat(chipGeo, N2, NB)];
function steelMat(opacity) {
  const m = new T.MeshStandardMaterial({ color: 0x9db4d8, roughness: 0.34, metalness: 0.72, envMapIntensity: 2.6, transparent: opacity < 1, opacity });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aHeat; varying float vHeat; varying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHeat=aHeat; vQ=vec3(position.x,position.y*length(instanceMatrix[1].xyz),position.z);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHeat; varying vec3 vQ;').replace('#include <color_fragment>', `#include <color_fragment>\n${small ? '' : 'float ry=vQ.y*27.+atan(vQ.z,vQ.x)*.1592; float rf=1.-smoothstep(.2,.6,fwidth(vQ.y*27.)); diffuseColor.rgb*=mix(.8,.45+.75*smoothstep(.25,.5,abs(fract(ry)-.5)),rf);'}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.); totalEmissiveRadiance+=vec3(.12,.36,1.)*(.16+fr*.34+vHeat*(.25+fr*.7));');
  }; m.extensions = { derivatives: true };
  return m;
}
/* every chunk has its own place and turn, read from a small texture, so the whole thing is one draw */
const chD = new Float32Array(N0 * 12), chT = new T.DataTexture(chD, 3, N0, T.RGBAFormat, T.FloatType); chT.minFilter = chT.magFilter = T.NearestFilter; const chU = { tCh: { value: chT }, uPour: { value: 99 } };
const chGeo = (() => {
  const dec = (b, C) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new C(u.buffer); };
  const p = dec(AMC.p, Int16Array), n = dec(AMC.n, Int8Array), k = dec(AMC.k, Uint8Array), id = dec(AMC.i, Uint8Array), M = k.length, P = new Float32Array(M * 3), Rr = new Float32Array(M * 3), KI = new Float32Array(M * 2);
  for (let i = 0; i < M; i++) { const c = AMC.c[id[i]]; for (let j = 0; j < 3; j++) { Rr[i * 3 + j] = p[i * 3 + j] / 6000; P[i * 3 + j] = Rr[i * 3 + j] - c[j]; } KI[i * 2] = k[i]; KI[i * 2 + 1] = id[i]; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aRest', new T.BufferAttribute(Rr, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3, true)); g.setAttribute('aKI', new T.BufferAttribute(KI, 2)); g.setIndex(new T.BufferAttribute(dec(AMC.t, AMC.big ? Uint32Array : Uint16Array), 1)); return g;
})();
const chVS = sh => { sh.uniforms.tCh = chU.tCh; sh.uniforms.uPour = chU.uPour; sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
  attribute vec3 aRest; attribute vec2 aKI; uniform sampler2D tCh; varying float vK,vHeat; varying vec3 vRest; vec4 chq(float c){ return texture2D(tCh,vec2((c+.5)/3.,(aKI.y+.5)/${N0}.)); } vec3 qr(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }`)
  .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=qr(chq(1.),normal);').replace('#include <begin_vertex>', 'vec4 c0=chq(0.); vec3 transformed=qr(chq(1.),position*c0.w)+c0.xyz; vK=aKI.x; vHeat=chq(2.).x; vRest=aRest;'); };
function concMat(opacity, chip) {
  const m = new T.MeshStandardMaterial({ color: chip ? 0xb9bdc4 : 0x74767a, roughness: 0.92, metalness: 0, envMapIntensity: 0.5, transparent: opacity < 1, opacity, side: chip ? T.FrontSide : T.DoubleSide });
  m.onBeforeCompile = sh => {
    if (chip) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aHeat; varying float vK,vHeat; varying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=1.; vHeat=aHeat; vRest=position*.09+instanceMatrix[0].xyz*3.;'); else chVS(sh);
    if (chip) sh.uniforms.uPour = { value: 99 };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying float vK,vHeat; varying vec3 vRest; uniform float uPour;
      float ch(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));} float cn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z);}
      vec2 vo(vec3 x){vec3 i=floor(x),f=fract(x);float d=9.,id=0.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){vec3 g=vec3(a,b,c),h=i+g,r=g+vec3(ch(h),ch(h+7.),ch(h+13.))-f;float e=dot(r,r);if(e<d){d=e;id=ch(h);}}return vec2(sqrt(d),id);}
      float cg(vec3 p){return cn(p*12.)*.5+cn(p*40.)*.35${small ? '' : '+cn(p*90.)*.15'};}`)
    .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      float wet=0.; if(uPour<5.){ float lv=uPour+.05*sin(vRest.x*3.+uPour*4.)+.035*cn(vRest*9.); if(vRest.y>lv||vK>1.5) discard; wet=exp(-(lv-vRest.y)*7.); if(!gl_FrontFacing) wet=1.; }`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      bool cap=uPour<5.&&!gl_FrontFacing; float k=step(.5,vK), g0=cg(vRest); if(cap) normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
      normal=normalize(normal-(viewMatrix*vec4(cg(vRest+vec3(.008,0,0))-g0,cg(vRest+vec3(0,.008,0))-g0,cg(vRest+vec3(0,0,.008))-g0,0.)).xyz*(.8+k*1.3));
      float stain=cn(vRest*1.6)*.6+cn(vRest*5.)*.4; vec3 sm=diffuseColor.rgb*(.42+.75*stain)*(.8+.4*g0); sm*=1.-smoothstep(.80,.90,cn(vRest*62.))*.5; sm*=1.-smoothstep(.010,.004,abs(fract(vRest.y/.62+.12)-.5)*.62)*.45;
      if(k>.5&&!cap){ vec3 br=diffuseColor.rgb*(.22+.36*g0); ${small ? 'float a=cn(vRest*26.); br*=.7+.6*smoothstep(.45,.6,a);' : 'vec2 a=vo(vRest*15.); br=mix(br,mix(vec3(.022,.026,.036),vec3(.15,.16,.185),a.y)*(.7+.5*g0),smoothstep(.52,.40,a.x));'} sm=br; } diffuseColor.rgb=mix(sm,sm*.42,wet*.8);`)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat fre=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.); totalEmissiveRadiance+=vec3(.16,.42,1.)*(fre*.05+vHeat*(.02+k*.26+fre*.4)+pow(wet,3.)*.55*step(uPour,3.3));');
  };
  m.customProgramCacheKey = () => 'rc' + (chip ? 1 : 0) + opacity;
  return m;
}
const blocks = new T.Group(), refl = new T.Group(), reflG = new T.Group();
const mkI = (g, m, a, b) => { const q = new T.InstancedMesh(g, m, b - a); q.instanceMatrix.setUsage(T.DynamicDrawUsage); q.frustumCulled = false; return q; };
const iC = new T.Mesh(chGeo, concMat(1)), iS = [mkI(barGeo, steelMat(1), N0, N1), mkI(tieGeo, steelMat(1), N1, N2), mkI(chipGeo, concMat(1, true), N2, NB)];
iC.frustumCulled = false; { const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); d.onBeforeCompile = sh => { sh.vertexShader = 'vec3 dummyN;\n' + sh.vertexShader; chVS(sh); }; iC.customDepthMaterial = d; }
[iC, ...iS].forEach(q => { q.castShadow = q.receiveShadow = true; blocks.add(q); }); S.add(blocks);
{ const c = new T.Mesh(chGeo, concMat(0.3)); refl.add(c); [barGeo, tieGeo, chipGeo].forEach((g, n) => { const q = mkI(g, n < 2 ? steelMat(0.3) : concMat(0.3, true), 0, iS[n].count); q.instanceMatrix = iS[n].instanceMatrix; refl.add(q); }); refl.children.forEach(q => { q.renderOrder = 1; q.frustumCulled = false; }); reflG.scale.y = -1; reflG.add(refl); S.add(reflG); }
function chaosPt() { const th = Math.random() * Math.PI * 2, ph = (Math.random() - 0.3) * 1.2, r = 4 + Math.random() * 6; return new T.Vector3(Math.cos(th) * r, 2.2 + Math.sin(ph) * r * 0.55, Math.sin(th) * r * 0.7); }
const B = ORDER.map((o, i) => ({ o, n: i, start: new T.Vector3((Math.random() - 0.5) * 26, 6 + Math.random() * 12, (Math.random() - 0.5) * 16 - 5), rot: new T.Vector3(Math.random() * 6 - 3, Math.random() * 6 - 3, Math.random() * 6 - 3), delay: (o.x + 3) * 0.12 + Math.random() * 0.5, chaos: chaosPt(), spin: new T.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5), off: new T.Vector3(), vel: new T.Vector3(), p: new T.Vector3(), ph: Math.random() * 6.283, far: new T.Vector3(), bd: 0, h: 0, z: 0 }));
/* ---------------- building (MANTA BAY, from the site's 3D kit) ---------------- */
const BLDG = new T.Group(); S.add(BLDG);
const BP = []; let BST = 6, bldBox = new T.Box3();
if (window.BLD) {
  const def = BLD.DEFS.manta, K = BLD.Kit(); def.make(K); BST = def.stages.length;
  const g = new T.Group(); K.pieces.forEach(p => g.add(p.obj));
  const box = new T.Box3().setFromObject(g), sz = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3());
  const sc = 6.2 / Math.max(sz.x, sz.z); g.scale.setScalar(sc); g.position.set(-c.x * sc, -box.min.y * sc, -c.z * sc);
  BLDG.add(g); BLDG.position.y = 0.3; BLDG.updateMatrixWorld(true);
  K.pieces.forEach(p => {
    const mats = []; p.obj.traverse(o => { if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.transparent = true; if (m.isMeshStandardMaterial && !m.userData.dk) { m.userData.dk = 1; const gl = (m.userData.op ?? 1) < 1; if (gl) { m.color.setHex(0x16324f); m.roughness = 0.08; m.metalness = 0.75; m.envMapIntensity = 2.6; } else { const l = m.color.r * 0.3 + m.color.g * 0.6 + m.color.b * 0.1; m.color.lerp(new T.Color(l * 1.03, l, l * 0.95), 0.55).multiplyScalar(0.6); m.roughness = 0.9; m.envMapIntensity = 0.45; if (p.stage === 5 && p.delay > 0.7) m.color.multiplyScalar(1.7); concrete(m, { scale: 1.6, bump: 0.6 }); } } else if (m.isLineBasicMaterial && !m.userData.dk) { m.userData.dk = 1; m.userData.op = (m.userData.op ?? 1) * 0.45; } mats.push(m); }); } if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
    BP.push({ obj: p.obj, stage: p.stage, delay: p.delay || 0, y: p.obj.position.y, mats, t: 0 });
  });
  bldBox.setFromObject(BLDG); BLDG.userData.stages = def.stages;
  BLDG.visible = false;
}
/* invisible copy of the building: it hides the scan points that are behind it, up to the height the scan has reached */
const OCC = new T.Group(), occM = new T.MeshBasicMaterial({ color: 0x03060c, transparent: true, opacity: 0, side: T.DoubleSide, fog: false }), occPl = new T.Plane(new T.Vector3(0, -1, 0), 0); R.localClippingEnabled = true;
if (BP.length) { BLDG.updateMatrixWorld(true); const om = occM; om.clippingPlanes = [occPl]; om.polygonOffset = true; om.polygonOffsetFactor = 1; om.polygonOffsetUnits = 2; BP.forEach(p => { const m = new T.Mesh(p.obj.geometry, om); m.matrixAutoUpdate = false; m.matrix.copy(p.obj.matrixWorld); m.matrixWorldNeedsUpdate = true; m.renderOrder = 3; OCC.add(m); }); OCC.visible = false; S.add(OCC); }

/* ---------------- particles: glowing dust <-> solid lit grains ---------------- */
const NP = small ? 15000 : 42000, NF = small ? 2600 : 5200;
function sampleMeshes(root, n, wt) {
  root.updateMatrixWorld(true);
  const tris = []; let tot = 0; const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return; const g = o.geometry, pos = g.attributes.position, idx = g.index, cnt = idx ? idx.count : pos.count;
    for (let i = 0; i < cnt; i += 3) {
      [a, b, c].forEach((v, k) => v.fromBufferAttribute(pos, idx ? idx.getX(i + k) : i + k).applyMatrix4(o.matrixWorld));
      const N = new T.Vector3().subVectors(b, a).cross(new T.Vector3().subVectors(c, a)); let ar = N.length() / 2; if (ar < 1e-7) continue; if (wt) { ar *= wt(a, N, ar, Math.max(a.y, b.y, c.y) - Math.min(a.y, b.y, c.y)); if (ar < 1e-7) continue; }
      tot += ar; tris.push([a.clone(), b.clone(), c.clone(), tot, N.normalize()]);
    }
  });
  const p = new Float32Array(n * 3), nn = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = Math.random() * tot; let lo = 0, hi = tris.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (tris[m][3] < r) lo = m + 1; else hi = m; }
    const [A, Bv, Cv, , N] = tris[lo]; let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    p[i * 3] = A.x + (Bv.x - A.x) * u + (Cv.x - A.x) * v; p[i * 3 + 1] = A.y + (Bv.y - A.y) * u + (Cv.y - A.y) * v; p[i * 3 + 2] = A.z + (Bv.z - A.z) * u + (Cv.z - A.z) * v; N.toArray(nn, i * 3);
  }
  return [p, nn];
}
const TG = {}, F32 = () => new Float32Array(NP * 3);
{
  const rn = Math.random; let p = F32(), n = F32();
  { /* points on the outside of the concrete, and on the bars */ const ix = chGeo.index.array, rp = chGeo.attributes.aRest.array, ki = chGeo.attributes.aKI.array, tr = [], w = []; let tot = 0; const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), m = new T.Vector3(), q = PARTS[0].q;
    for (let f = 0; f < ix.length; f += 3) { if (ki[ix[f] * 2] > 1.5) continue; a.fromArray(rp, ix[f] * 3); b.fromArray(rp, ix[f + 1] * 3).sub(a); c.fromArray(rp, ix[f + 2] * 3).sub(a); tot += b.cross(c).length(); w.push(tot); tr.push(f); }
    for (let i = 0; i < NP; i++) { if (rn() < 0.12) { const B0 = PARTS[N0 + (rn() * (N1 - N0) | 0)]; m.set(rn() - 0.5, 0, rn() - 0.5).normalize(); a.set(m.x * B0.s.x, (rn() - 0.5) * B0.s.y, m.z * B0.s.x).applyQuaternion(B0.q).add(B0.o).toArray(p, i * 3); m.applyQuaternion(B0.q).toArray(n, i * 3); continue; }
      const x = rn() * tot; let lo = 0, hi = w.length - 1; while (lo < hi) { const z = (lo + hi) >> 1; w[z] < x ? lo = z + 1 : hi = z; } const f = tr[lo]; let u0 = rn(), v0 = rn(); if (u0 + v0 > 1) { u0 = 1 - u0; v0 = 1 - v0; } a.fromArray(rp, ix[f] * 3); b.fromArray(rp, ix[f + 1] * 3).sub(a); c.fromArray(rp, ix[f + 2] * 3).sub(a); m.crossVectors(b, c).normalize().applyQuaternion(q); a.addScaledVector(b, u0).addScaledVector(c, v0).multiplyScalar(FS).applyQuaternion(q); a.y += FY; a.toArray(p, i * 3); m.toArray(n, i * 3); } } TG.mono = [p, n];
  p = F32(); n = F32(); for (let i = 0; i < NP; i++) { const r = 4 + Math.pow(rn(), 0.6) * 11, th = rn() * 6.283; p[i * 3] = Math.cos(th) * r; p[i * 3 + 1] = 2.5 + (rn() - 0.3) * 9; p[i * 3 + 2] = Math.sin(th) * r * 0.8; n[i * 3 + 1] = 1; } TG.disp = [p, n];
  p = F32(); n = F32(); const ga = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < NP; i++) { const j = i % NF, y = 1 - 2 * (j + 0.5) / NF, r = Math.sqrt(1 - y * y), th = ga * j; n[i * 3] = Math.cos(th) * r; n[i * 3 + 1] = y; n[i * 3 + 2] = Math.sin(th) * r; p[i * 3] = n[i * 3] * 2.1; p[i * 3 + 1] = 2.4 + y * 2.1; p[i * 3 + 2] = n[i * 3 + 2] * 2.1; } TG.blob = [p, n];
  p = F32(); n = F32(); const side = Math.ceil(Math.sqrt(NP)); for (let i = 0; i < NP; i++) { p[i * 3] = ((i % side) / side - 0.5) * 22; p[i * 3 + 1] = 0.05; p[i * 3 + 2] = (((i / side) | 0) / side - 0.5) * 14; n[i * 3 + 1] = 1; } TG.grid = [p, n];
  if (BP.length) { BLDG.visible = true; { const top = bldBox.max.y, low = bldBox.min.y, H = top - low; TG.bld = sampleMeshes(BLDG, NP, (p, N, ar, dy) => { const ny = N.y / (ar * 2), h = (p.y - low) / H; /* scan what an eye would see: edges and walls, the court and the roof; not the undersides or the footings */ const back = (N.x * -0.46 + N.z * 0.88) / (ar * 2) < -0.25 ? 0.35 : 1; return h < 0.05 || ny < -0.5 ? 0 : ny > 0.5 ? (h > 0.84 ? 1 : h < 0.26 ? 0.8 : 0.03) : (dy < 0.03 ? 9 : dy < 0.08 ? 3 : 0.35) * back; }); } BLDG.visible = false; } else TG.bld = TG.blob;
}
const pGeo = new T.BufferGeometry(), mkA = a => { const b = new T.BufferAttribute(new Float32Array(a), 3); b.setUsage(T.DynamicDrawUsage); return b; };
const aA = mkA(TG.mono[0]), aB = mkA(TG.disp[0]), nA = mkA(TG.mono[1]), nB = mkA(TG.disp[1]);
const rnd = new Float32Array(NP), aI = new Float32Array(NP); for (let i = 0; i < NP; i++) { rnd[i] = Math.random(); aI[i] = i < NF ? 0 : 1; }
pGeo.setAttribute('position', aA); pGeo.setAttribute('aB', aB); pGeo.setAttribute('nA', nA); pGeo.setAttribute('nB', nB); pGeo.setAttribute('aR', new T.BufferAttribute(rnd, 1)); pGeo.setAttribute('aI', new T.BufferAttribute(aI, 1));
const u = v => ({ value: v });
const pU = { uMix: u(0), uTime: u(0), uOp: u(0), uSolid: u(0), uBlob: u(0), uPx: u(1), uSwirl: u(0), uClip: u(99), uThin: u(0), uBu: u([0, 1, 2, 3, 4].map(() => new T.Vector4(0, 0, 1, -9))), uGrain: u(small ? 0.062 : 0.05), uBM: u(new T.Vector3()), uRo: mRay.o, uRd: mRay.d, uMk: mRay.k, uDpr: u(DPR) };
const points = new T.Points(pGeo, new T.ShaderMaterial({
  transparent: true, depthWrite: true, uniforms: pU, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
  vertexShader: `attribute vec3 aB,nA,nB; attribute float aR,aI; uniform float uMix,uTime,uPx,uSwirl,uSolid,uBlob,uClip,uThin,uGrain,uMk,uDpr; uniform vec3 uRo,uRd,uBM; uniform vec4 uBu[5]; varying float vA,vG; varying vec3 vN;
  void main(){
    float k=smoothstep(aR*.45,aR*.45+.55,uMix); vec3 p=mix(position,aB,k); vN=normalize(mix(nA,nB,k)+.0001);
    float mid=sin(k*3.14159), t=uTime;
    vec3 n=nB; if(uMix<.001) n=nA;
    vec3 bp=vec3(0.,2.4,0.)+n*2.1*(1.+.10*sin(n.x*2.3+t*.5)*cos(n.y*2.+t*.37)+.08*sin(n.z*3.+n.y*1.4-t*.43)+.42*pow(max(dot(n,normalize(uBM+vec3(0.,0.,.0001))),0.),2.)*length(uBM)-.12*length(uBM));
    float bu=0.; if(uBlob>.5){ for(int q=0;q<5;q++){ float ag=t-uBu[q].w; if(ag<0.||ag>1.7) continue; vec3 dd=n-uBu[q].xyz; float en=smoothstep(0.,.16,ag)*(1.-smoothstep(.55,1.65,ag)); bu=max(bu,exp(-dot(dd,dd)/.032)*en); }
      vec3 br=vec3(sin(aR*91.),cos(aR*57.),sin(aR*133.)); bp+=(n*(.1+aR*.4)+br*.42)*bu; }
    p=mix(p,bp,uBlob);
    float a=t*.35+aR*6.283; float loose=(1.-uSolid)*(1.-uBlob);
    p+=vec3(sin(a+p.y),cos(a*1.3+p.x),sin(a*.7+p.z))*(.05*loose+mid*.5*(1.-uBlob*.7)+uSwirl*(.25+aR*.7));
    vec3 w=p-uRo; float tt=dot(w,uRd); vec3 pr=w-uRd*tt; float d2=dot(pr,pr); float f=exp(-d2/.42)*uMk*(1.-uBlob);
    vec3 rd=vec3(sin(aR*91.),cos(aR*57.),sin(aR*33.));
    p+=(normalize(pr+.001)*.55+rd*.45+vN*.35)*f*(.25+aR*aR*1.1)*(.35+.65*uSolid); vG=f+bu;
    vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
    float sz=mix(mix(.03*(.5+aR),uGrain*(.75+aR*.5),uSolid),.017+.014*bu,uBlob);
    gl_PointSize=clamp(sz*uPx/-mv.z,mix(1.2,1.6,uBlob)*uDpr,26.*uDpr);
    vA=mix(.5+.5*sin(t*2.+aR*40.),1.,max(uSolid,uBlob))*smoothstep(.8,3.,-mv.z);
    if(uBlob>.5&&aI>.5) vA=0.; else vA*=mix(1.,1.-aI,uBlob);
    if(uBlob>.01) vA*=mix(1.,.45+.55*smoothstep(.75,.0,abs(dot(n,normalize(cameraPosition-p)))),uBlob);
    if(fract(aR*7.3)<uThin||p.y>uClip+aR*.4||vA<.004) gl_Position=vec4(9.,9.,9.,1.);
  }`,
  fragmentShader: `uniform float uOp,uSolid,uBlob; varying float vA,vG; varying vec3 vN;
  void main(){ vec2 c=gl_PointCoord*2.-1.; float r=dot(c,c); if(r>1.) discard;
    vec3 dust=vec3(.5,.72,1.)*(1.-r)*vA; dust=mix(dust,vec3(.72,.82,1.)*smoothstep(1.,.4,r)*vA*(1.+vG*2.4*uBlob),uBlob);
    vec3 sn=vec3(c.x,-c.y,sqrt(1.-r)); vec3 vn=normalize((viewMatrix*vec4(vN,0.)).xyz); if(vn.z<0.) vn=-vn;
    vec3 l=normalize((viewMatrix*vec4(-.55,.75,.5,0.)).xyz), l2=normalize((viewMatrix*vec4(.7,.25,-.7,0.)).xyz);
    float df=max(dot(vn,l),0.)*.65+max(dot(sn,l),0.)*.5; float rm=pow(max(dot(normalize(vn+sn),l2),0.),2.);
    vec3 sol=vec3(.27,.34,.45)*(.13+df*1.5)+vec3(.18,.42,.95)*rm*.55+vec3(.45,.72,1.)*vG*(.35+sn.z*.7);
    float s=uSolid; gl_FragColor=vec4(mix(dust,sol*smoothstep(0.,.3,vA),s)*uOp,s*uOp); }`
}));
points.frustumCulled = false; points.renderOrder = 4; S.add(points);
let pCur = ['mono', 'disp'];
function setPair(a, b) { if (pCur[0] === a && pCur[1] === b) return; if (pCur[0] !== a) { aA.array.set(TG[a][0]); nA.array.set(TG[a][1]); aA.needsUpdate = nA.needsUpdate = true; } if (pCur[1] !== b) { aB.array.set(TG[b][0]); nB.array.set(TG[b][1]); aB.needsUpdate = nB.needsUpdate = true; } pCur = [a, b]; }

/* fine triangle net that lights up around the pointer */
const netU = { uRo: mRay.o, uRd: mRay.d, uMk: mRay.k, uOp: u(0), uTime: pU.uTime };
{
  const n = small ? 90 : 210, P = [], v = []; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), th = i * 2.39996, R0 = 4 + Math.random() * 1.1; P.push([Math.cos(th) * r * R0, 2.4 + y * 2.9, Math.sin(th) * r * R0]); }
  for (let i = 0; i < n; i++) { P.map((q, j) => [j, Math.hypot(q[0] - P[i][0], q[1] - P[i][1], q[2] - P[i][2])]).sort((a, b) => a[1] - b[1]).slice(1, 5).forEach(([j]) => { if (j > i) v.push(...P[i], ...P[j]); }); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3));
  const m = new T.LineSegments(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: netU,
    vertexShader: 'uniform vec3 uRo,uRd; uniform float uMk,uTime; varying float vF; void main(){ vec3 p=position; p+=.12*sin(p.yzx*2.+uTime*.6); vec3 w=p-uRo; vec3 q=w-uRd*dot(w,uRd); vF=exp(-dot(q,q)/1.1)*uMk; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
    fragmentShader: 'uniform float uOp; varying float vF; void main(){ gl_FragColor=vec4(vec3(.45,.68,1.)*vF*uOp*.35,1.); }' })); m.frustumCulled = false; m.renderOrder = 5; S.add(m); S.userData.net = m;
}

/* ---------------- work gallery: glass panels on a slow helix, the centre one comes forward ---------------- */
const RIB = new T.Group(), RIBM = new T.Group(); RIBM.scale.y = -1; S.add(RIB); S.add(RIBM); RIB.visible = RIBM.visible = false;
const GAL = [[0, ''], [1, 'vb_1'], [3, 'mb_1'], [4, 'wv_1'], [2, 'vet_c4'], [9, 'lib1'], [5, 'raville'], [7, 'gl_1'], [6, 'rs_1'], [-1, 'am_poster2'], [15, 'mq_ai1'], [8, 'des_e1'], [10, 'gr_hall_r'], [14, 'rv_tw1']].map(([i, n]) => ({ i, n })), PAN = [];
/* -1 = his own Revit add-in: not a project page, it leads to its section */
const galP = g => g.i < 0 ? { title: 'AM Pulse, Revit add-in', cat: 'My own tool · Model health and iLOD checks', vid: [['am_pulse2', 'AM Pulse']], clip: 'am_peek2' } : window.PROJ[g.i];
const GW = 2.75, GH = 1.72, GR = 0.09;
/* the face of a panel */
const faceM = (un, mir) => new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: mir ? { ...un, uMir: u(0.22) } : un,
      vertexShader: 'varying vec2 vU; varying float vD; void main(){ vU=uv; vec4 m=modelViewMatrix*vec4(position,1.); vD=-m.z; gl_Position=projectionMatrix*m; }',
      fragmentShader: `uniform sampler2D tM,tV; uniform float uFoc,uA,uSh,uMir,uV; varying vec2 vU; varying float vD; void main(){ vec2 q=(vU-.5)*vec2(${GW.toFixed(2)},${GH.toFixed(2)}); vec2 d=abs(q)-vec2(${(GW / 2 - GR).toFixed(3)},${(GH / 2 - GR).toFixed(3)}); float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-${GR.toFixed(3)}; float a=1.-smoothstep(-.006,.004,sd); if(a<.01) discard;
        vec3 c=texture2D(tM,vU).rgb; if(uV>.003) c=mix(c,texture2D(tV,vec2((vU.x-.5)*.9+.5,vU.y)).rgb,uV); float l=dot(c,vec3(.3,.59,.11)); float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)); c*=mix(1.,mix(.74,.92,smoothstep(.08,.4,sat)),smoothstep(.62,.98,l)); c*=mix(.42,1.,uFoc); if(!gl_FrontFacing) c*=.3;
        float gl=smoothstep(.16,0.,abs((vU.x*.8+vU.y*.45)-uSh)); c+=vec3(.75,.86,1.)*gl*.13*(.3+uFoc); float ed=smoothstep(-.028,-.004,sd); c=mix(c,vec3(.45,.68,1.),ed*(.25+.55*uFoc)); c*=.93+.07*vU.y; c=mix(vec3(.02,.028,.045),c,exp(-max(vD-6.,0.)*.09)); gl_FragColor=vec4(c*uMir,a*uA); }` });
/* the airport panel is a window: a drawn runway goes back into the glass, and the plane takes off out of it, towards the visitor.
   Everything behind the glass is cut to the window's edge in the shader (where the eye's line to it crosses the panel). A generic aircraft, no place, no names. */
const RP = { on: 0, c: 0, op: 0, U: { uIn: u(new T.Matrix4()), uCl: u(new T.Vector3(0, 0, 5)), uOp: u(0), uT: u(0), uRun: u(0) } }, FLOOR = -0.84, PK = 0.27;
const RKEY = [[0.3, 0, 0, -25], [1.3, 0, 0, -22], [2.3, 0, 0, -15.5], [3.1, 0, 0, -8.8], [3.9, 0, 0.16, -4.6], [4.7, 0, 0.52, -1.8], [5.4, 0.02, 0.76, 0.05], [6.2, 0.1, 0.95, 0.8], [7, 0.42, 1.28, 1.6], [7.7, 1.2, 1.85, 2.5], [8.3, 2.7, 2.9, 3.6]], RLEN = 10.4;
function rpos(c, o) { const K = RKEY; c = cl(c, K[0][0], K[K.length - 1][0] - 1e-4); let i = 0; while (c > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], p = K[i - 1] || a, q = K[i + 2] || b, h = b[0] - a[0], x = (c - a[0]) / h, r = [0, 0, 0]; for (let n = 1; n < 4; n++) { const m0 = i ? (b[n] - p[n]) / (b[0] - p[0]) * h : 0, m1 = (q[n] - a[n]) / (q[0] - a[0]) * h, x2 = x * x, x3 = x2 * x; r[n - 1] = (2 * x3 - 3 * x2 + 1) * a[n] + (x3 - 2 * x2 + x) * m0 + (3 * x2 - 2 * x3) * b[n] + (x3 - x2) * m1; } return o.set(r[0], FLOOR + 0.475 * PK + Math.max(0, r[1]), r[2]); }
const CUT = `uniform mat4 uIn; uniform vec3 uCl; uniform float uOp; varying vec3 vPw; float cut(){ vec3 l=(uIn*vec4(vPw,1.)).xyz; if(l.z>=0.) return 1.; float k=uCl.z/(uCl.z-l.z); vec2 d=abs(mix(uCl.xy,l.xy,k))-vec2(${(GW / 2 - GR).toFixed(3)},${(GH / 2 - GR).toFixed(3)}); return 1.-smoothstep(-.03,-.018,length(max(d,0.))+min(max(d.x,d.y),0.)-${GR.toFixed(3)}); }`;
function runwayPanel(g, k, face, slab) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const x = c.getContext('2d'), sky = () => { const q = x.createLinearGradient(0, 0, 0, 640); q.addColorStop(0, '#04070d'); q.addColorStop(0.5, '#0a1830'); q.addColorStop(0.54, '#0b1d3c'); q.addColorStop(0.6, '#070d18'); q.addColorStop(1, '#04060b'); x.fillStyle = q; x.fillRect(0, 0, 1024, 640); };
  sky(); const back = new T.CanvasTexture(c); back.needsUpdate = true; const c2 = document.createElement('canvas'); c2.width = 1024; c2.height = 640; const y = c2.getContext('2d'); y.drawImage(c, 0, 0);
  for (let i = 1; i < 22; i++) { const s = 1 / (i * 0.42), yy = 340 + 200 * s, r = Math.max(1.6, 9 * s); [-1, 1].forEach(d => { const X = 512 + d * 330 * s, q = y.createRadialGradient(X, yy, 0, X, yy, r * 3); q.addColorStop(0, 'rgba(205,226,255,1)'); q.addColorStop(0.3, 'rgba(90,150,255,.7)'); q.addColorStop(1, 'rgba(60,120,255,0)'); y.fillStyle = q; y.fillRect(X - r * 3, yy - r * 3, r * 6, r * 6); }); }
  const un = { tM: u(new T.CanvasTexture(c2)), uFoc: u(0), uA: u(1), uSh: u(0), uMir: u(1), tV: u(back), uV: u(0) }, P = new T.Group(), Q = new T.Group(), f = new T.Mesh(face, faceM(un, 0)), f2 = new T.Mesh(face, faceM(un, 1)), b = new T.Mesh(slab, new T.MeshStandardMaterial({ color: 0x0a1018, roughness: 0.12, metalness: 0.6, envMapIntensity: 1.8, transparent: true, depthWrite: false })); f.material.depthWrite = false; f.renderOrder = 6; b.renderOrder = 5; f2.renderOrder = 1; P.add(b, f); Q.add(f2); RIB.add(P); RIBM.add(Q);
  const U = RP.U, IN = RP.g = new T.Group(); P.add(IN); const add = (m, o) => { m.frustumCulled = false; m.renderOrder = o; IN.add(m); return m; };
  const VP = 'varying vec3 vPw,vL; void main(){ vL=position; vec4 w=modelMatrix*vec4(position,1.); vPw=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', mat = fs => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: U, vertexShader: VP, fragmentShader: `varying vec3 vL; uniform float uT,uRun; ${CUT} ${fs}`, extensions: { derivatives: true } });
  /* ground: runway, centre line, a faint setting-out grid */
  const gg = new T.PlaneGeometry(26, 44); gg.rotateX(-Math.PI / 2); gg.translate(0, FLOOR, -22);
  add(new T.Mesh(gg, mat(`float ln(float p,float w){ float g=abs(fract(p-.5)-.5)/fwidth(p); return 1.-min(g/w,1.); } void main(){ float d=-vL.z, fa=exp(-d*.055), ax=abs(vL.x); float on=1.-smoothstep(1.13,1.15,ax);
    vec3 c=vec3(.10,.22,.50)*(ln(vL.x/1.1,1.)+ln(vL.z/1.1,1.))*.22*fa*(1.-on); c+=vec3(.035,.055,.10)*on*(.5+.5*fa);
    float ds=step(ax,.03)*step(fract(vL.z/1.3+.2),.55); c+=vec3(.55,.70,1.)*ds*.8*fa; c+=vec3(.25,.50,1.)*(1.-smoothstep(.0,.02,abs(ax-1.14)))*.7*fa;
    float sw=exp(-pow((fract(uT*.55)*30.-(30.-d))*.35,2.)); c+=vec3(.16,.36,.9)*sw*on*.35*fa; gl_FragColor=vec4(c*cut()*uOp,1.); }`)), 7);
  /* horizon */
  const hz = new T.PlaneGeometry(60, 9); hz.translate(0, FLOOR + 0.6, -43); add(new T.Mesh(hz, mat(`void main(){ float y=vL.y-(${FLOOR.toFixed(2)}); float g=exp(-abs(y)*1.1)*exp(-vL.x*vL.x*.006); gl_FragColor=vec4(vec3(.16,.36,.95)*g*.85*step(0.,y)*cut()*uOp,1.); }`)), 7);
  { const sp = [], sn = []; let q = 5; const r = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 130; i++) { sp.push((r() - 0.5) * 34, FLOOR + 1 + r() * 12, -40); sn.push(0.12 + r() * 0.5); } const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); sg.setAttribute('aN', new T.Float32BufferAttribute(sn, 1)); add(new T.Points(sg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uDpr: pU.uDpr }, vertexShader: 'attribute float aN; uniform float uT,uDpr; varying vec3 vPw; varying float vB; void main(){ vec4 w=modelMatrix*vec4(position,1.); vPw=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; vB=aN*(.7+.3*sin(uT*2.+aN*90.)); gl_PointSize=(1.2+aN*1.6)*uDpr; }', fragmentShader: `varying float vB; ${CUT} void main(){ gl_FragColor=vec4(vec3(.7,.82,1.)*vB*cut()*uOp,1.); }` })), 7); }
  /* lights beside the runway, running towards the visitor */
  const L = [], LI = []; for (let i = 0; i < 30; i++) [-1, 1].forEach(s => { L.push(s * 1.27, FLOOR + 0.02, -i * 1.4 - 0.35); LI.push(i); }); const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(L, 3)); lg.setAttribute('aN', new T.Float32BufferAttribute(LI, 1));
  add(new T.Points(lg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uPx: pU.uPx }, vertexShader: `attribute float aN; uniform float uT,uPx,uRun; varying vec3 vPw; varying float vB; void main(){ vec4 w=modelMatrix*vec4(position,1.); vPw=w.xyz; vec4 m=viewMatrix*w; gl_Position=projectionMatrix*m; float ch=pow(1.-fract(uT*1.1+aN*.085),7.); vB=step(29.-aN,uRun*30.)*(.42+ch*1.3); gl_PointSize=clamp(uPx*(.13+ch*.08)/-m.z,2.,60.); }`, fragmentShader: `varying float vB; ${CUT} void main(){ vec2 c=gl_PointCoord*2.-1.; float r=length(c); if(r>1.) discard; vec3 k=vec3(.20,.46,1.)*pow(1.-r,2.2)+vec3(1.)*smoothstep(.26,.05,r); gl_FragColor=vec4(k*vB*cut()*uOp,1.); }` })), 9);
  /* the plane */
  const cutM = m => { m.transparent = true; m.fog = false; m.side = T.DoubleSide; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPw;').replace('#include <project_vertex>', '#include <project_vertex>\nvPw=(modelMatrix*vec4(transformed,1.)).xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + CUT).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat ct=cut()*uOp; if(ct<.02) discard;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a*=ct;'); }; m.customProgramCacheKey = () => 'win' + m.type; return m; };
  const pl = RP.pl = window.PLANE(T, cutM(new T.MeshStandardMaterial({ color: 0x56657f, roughness: 0.3, metalness: 0.66, envMapIntensity: 2.8, emissive: 0x040a18 })), cutM(new T.MeshStandardMaterial({ color: 0x0a0e16, roughness: 0.4, metalness: 0.6 })), cutM(new T.MeshBasicMaterial({ color: 0x5f9dff })), small); pl.scale.setScalar(PK); pl.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.renderOrder = 10; } }); IN.add(pl);
  /* wing tip trails, and lamps on the plane */
  const n = small ? 90 : 190, tg = new T.BufferGeometry(), tp = new Float32Array(n * 2 * 3 + 12), ta = new Float32Array(n * 2 + 4); tg.setAttribute('position', new T.BufferAttribute(tp, 3)); tg.setAttribute('aA', new T.BufferAttribute(ta, 1)); RP.tr = { n, tg, tp, ta };
  RP.tm = add(new T.Points(tg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uPx: pU.uPx }, vertexShader: `attribute float aA; uniform float uPx; varying vec3 vPw; varying float vB; void main(){ vec4 w=modelMatrix*vec4(position,1.); vPw=w.xyz; vec4 m=viewMatrix*w; gl_Position=projectionMatrix*m; vB=min(aA,1.4); gl_PointSize=clamp(uPx*(aA>1.4?.30:.06)/-m.z,1.5,aA>1.4?90.:26.); if(aA<.004) gl_Position=vec4(9.); }`, fragmentShader: `varying float vB; ${CUT} void main(){ float r=length(gl_PointCoord*2.-1.); if(r>1.) discard; gl_FragColor=vec4((vec3(.18,.44,1.)*pow(1.-r,1.6)+vec3(.8,.9,1.)*smoothstep(.3,.0,r)*step(1.3,vB))*vB*cut()*uOp,1.); }` })), 11);
  /* the glass answers when the plane goes through it */
  RP.rp = add(new T.Mesh(new T.PlaneGeometry(GW, GH), new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { uK: u(0), uOp: U.uOp }, vertexShader: 'varying vec2 vQ; void main(){ vQ=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy,.004,1.); }', fragmentShader: `uniform float uK,uOp; varying vec2 vQ; void main(){ vec2 d=abs(vQ)-vec2(${(GW / 2 - GR).toFixed(3)},${(GH / 2 - GR).toFixed(3)}); float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-${GR.toFixed(3)}; if(sd>0.||uK<=0.||uK>=1.) discard; float r=length(vQ-vec2(.0,.04)), a=uK*1.9; float w=exp(-pow((r-a)*13.,2.))+.5*exp(-pow((r-a+.22)*16.,2.)); float e=smoothstep(-.09,0.,sd); gl_FragColor=vec4(vec3(.35,.62,1.)*(w*1.1+e*1.4)*(1.-uK)*uOp,1.); }` })), 9);
  RP.p = { clip: '', g, P, Q, f, b, un, k, tx: 0, ty: 0, foc: 0, hv: 0 }; PAN.push(RP.p);
}
const rA = new T.Vector3(), rB = new T.Vector3(), rC = new T.Vector3(), rX = new T.Vector3(), rY = new T.Vector3(), rZ = new T.Vector3(), rM = new T.Matrix4(), rQ = new T.Quaternion();
function rpose(c, p, q) { rpos(c, p); const e = 0.12; rpos(c - e, rA); rpos(c + e, rB); rX.subVectors(rB, rA); if (rX.lengthSq() < 1e-7) rX.set(0, 0, 1); rX.normalize(); const lift = ss(2.9, 3.6, c); rX.y = rX.y * lift + 0.1 * ss(2.8, 3.3, c) * (1 - ss(4.2, 5.2, c)); rX.normalize(); const bank = ss(5.7, 7.6, c) * 0.8; rY.set(Math.sin(bank), Math.cos(bank), 0); rZ.crossVectors(rX, rY).normalize(); rY.crossVectors(rZ, rX); rM.makeBasis(rX, rY, rZ); q.setFromRotationMatrix(rM); }
function runwayStep(t, dt, near) {
  const p = RP.p; if (!p) return; const U = RP.U, live = near < 0.42 && !ovEl.classList.contains('on'), vis = 1 - ss(0.6, 1.25, near); RP.op += (vis - RP.op) * (1 - Math.pow(0.002, dt)); if (near > 1.3) RP.op = RP.c = 0;
  p.un.uV.value = RP.op; U.uOp.value = RP.op * p.un.uA.value; RP.g.visible = p.P.visible && U.uOp.value > 0.01; if (!RP.g.visible) { RP.c = 0; return; }
  U.uT.value = t; if (RM) RP.c = 3.55; else if (live || (RP.c > 0.3 && RP.c < 8.4)) { const c0 = RP.c; RP.c += dt; if (live) [[2.6, 'air'], [5.25, 'stone']].forEach(([e, n]) => { if (c0 < e && RP.c >= e) SND.play(n, 0, 0.7); }); if (RP.c > RLEN) RP.c = 0; }
  const c = RP.c; U.uRun.value = RM ? 1 : Math.max(ss(0, 1.1, c), RP.lit || 0); RP.lit = near > 1.3 ? 0 : Math.max(RP.lit || 0, U.uRun.value);
  p.P.updateMatrixWorld(true); U.uIn.value.copy(p.P.matrixWorld).invert(); U.uCl.value.copy(C.position).applyMatrix4(U.uIn.value);
  const pl = RP.pl; rpose(c, pl.position, pl.quaternion); pl.visible = c > 0.3 && c < 8.25; pl.scale.setScalar(PK * ss(0.3, 0.9, c)); pl.userData.gear.visible = c < 4.3; pl.updateMatrix();
  const { n, tg, tp, ta } = RP.tr, a = ss(3.2, 4, c) * (1 - ss(8, 9.6, c)); for (let w = 0; w < 2; w++) for (let i = 0; i < n; i++) { const j = w * n + i, f = i / (n - 1), cc = Math.min(c, 8.29) - f * 1.9; rpose(Math.max(3, cc), rC, rQ); rA.set(-0.84, 0.12, w ? 2.07 : -2.07).multiplyScalar(PK).applyQuaternion(rQ).add(rC).toArray(tp, j * 3); ta[j] = cc < 3.05 ? 0 : Math.pow(1 - f, 1.4) * a * 0.9; }
  [[-0.84, 0.12, 2.07], [-0.84, 0.12, -2.07], [1.5, -0.3, 0.12], [1.5, -0.3, -0.12]].forEach((q, i) => { rA.set(...q).multiplyScalar(PK).applyQuaternion(pl.quaternion).add(pl.position).toArray(tp, (n * 2 + i) * 3); ta[n * 2 + i] = pl.visible ? (i < 2 ? ((t * 1.1 + i * 0.4) % 1 < 0.14 ? 1.5 : 0) : 1.6 * ss(0.4, 1, c) * (1 - ss(5.6, 6.4, c))) : 0; }); tg.attributes.position.needsUpdate = tg.attributes.aA.needsUpdate = true;
  RP.rp.material.uniforms.uK.value = cl((c - 4.95) / 1.25);
}
function buildGallery(ims) {
  const sh = new T.Shape(), w = GW / 2, h = GH / 2, r = GR; sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r); sh.lineTo(w, h - r); sh.quadraticCurveTo(w, h, w - r, h); sh.lineTo(-w + r, h); sh.quadraticCurveTo(-w, h, -w, h - r); sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h);
  const slab = new T.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 6 }); slab.translate(0, 0, -0.066);
  const face = new T.PlaneGeometry(GW, GH);
  GAL.forEach((g, k) => {
    if (!g.n) { runwayPanel(g, k, face, slab); return; } const im = ims.find(q => q.src.endsWith(`/${g.n}.webp`)); if (!im) return;
    const W = 1024, H = 640, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), asp = im.naturalWidth / im.naturalHeight; 
    { x.drawImage(im, im.naturalWidth * 0.06, im.naturalHeight * 0.06, 3, 3, 0, 0, W, H); const s = asp < 1.25 ? Math.min(W / im.naturalWidth, H / im.naturalHeight) : Math.max(W / im.naturalWidth, H / im.naturalHeight), iw = im.naturalWidth * s, ih = im.naturalHeight * s; x.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih); }
    const tex = new T.CanvasTexture(c); tex.anisotropy = 8;
    const un = { tM: u(tex), uFoc: u(0), uA: u(1), uSh: u(0), uMir: u(1), tV: u(tex), uV: u(0) };
    const P = new T.Group(), Q = new T.Group(), f = new T.Mesh(face, faceM(un, 0)), f2 = new T.Mesh(face, faceM(un, 1)), b = new T.Mesh(slab, new T.MeshStandardMaterial({ color: 0x0a1018, roughness: 0.12, metalness: 0.6, envMapIntensity: 1.8, transparent: true })); f.renderOrder = 6; b.renderOrder = 5; f2.renderOrder = 1; P.add(b, f); Q.add(f2); RIB.add(P); RIBM.add(Q);
    PAN.push({ clip: RM ? '' : galP(g).clip, g, P, Q, f, b, un, k, tx: 0, ty: 0, foc: 0, hv: 0 });
  });
}
let gPos = 0, gOn = false, gCap = -1, gHot = null; const GH0 = 2.62;
function gRange() { return Math.max(1, ribH - innerHeight); }
/* projects with films play a short silent clip on the glass, only while they stand in the middle */
let gFk = -1;
function panFilm(p, near, dt) {
  if (!p.clip) return; const want = near < 0.42 && !ovEl.classList.contains('on');
  if (!p.v) { if (near > 1.3) return; const v = p.v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.setAttribute('aria-hidden', 'true'); v.preload = 'auto'; v.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none'; v.src = `img/${p.clip}.mp4`; document.body.appendChild(v); }
  const v = p.v; if (want && v.paused) v.play().catch(() => {}); else if (!want && !v.paused && p.un.uV.value < 0.02) v.pause();
  const live = want && !v.paused && v.readyState >= 2 && v.currentTime > 0.05; if (live && !p.tx2) { p.tx2 = new T.VideoTexture(v); p.un.tV.value = p.tx2; }
  p.un.uV.value += ((live ? 1 : 0) - p.un.uV.value) * (1 - Math.pow(0.02, dt)); if (p.un.uV.value < 0.004 && !live) p.un.uV.value = 0;
}
const panStop = () => PAN.forEach(p => { if (p.v && !p.v.paused) p.v.pause(); p.un.uV.value = 0; });
function gallery(t, dt, i, f) {
  const inY = Math.max(0, ribY - ysm - innerHeight * 0.02) / innerHeight, outY = Math.max(0, ysm + innerHeight - ribY - ribH) / innerHeight;
  gOn = PAN.length > 0 && ((i === 4 && f < 0.4) || (i === 3 && f > 0.55)) && inY < 1.1 && outY < 0.88; RIB.visible = RIBM.visible = gOn;
  const cap = $('#gcap'), show = gOn && inY < 0.12 && outY < 0.12; cap.classList.toggle('on', show); if (!gOn) { if (gHot !== 0) panStop(); gHot = 0; return; } gHot = gHot || null;
  const raw = cl((ysm - ribY) / gRange()) * (PAN.length - 1); gPos = raw - Math.sin(raw * 6.2832) / 6.2832 * 0.72;
  const dist = C.position.z - 2.6, perVh = 2 * dist * Math.tan(C.fov * Math.PI / 360), off = (outY - inY) * perVh;
  const near = Math.round(gPos); if (near !== gCap) { gCap = near; const p = galP(PAN[near].g); $('.gn', cap).textContent = `${String(near + 1).padStart(2, '0')} / ${PAN.length}`; $('.gt', cap).textContent = (p.title || '').split(' · ')[0].replace(' by Arista Properties', ''); $('.gc', cap).textContent = p.cat + (p.vid ? ' · With film' : ''); gFk = -1; if (show) SND.play('stone', 200, 0.8); }
  { const c = PAN[near], V = c.clip && galP(c.g).vid; if (V && V.length > 1 && c.un.uV.value > 0.3) { const k = window.__part(V, c.v.currentTime); if (k !== gFk) { gFk = k; $('.gc', cap).textContent = `${V[k][1]} · With film`; } } }
  PAN.forEach(p => {
    panFilm(p, show ? Math.abs(p.k - gPos) : 9, dt); const s = p.k - gPos, as = Math.abs(s), foc = 1 - ss(0, 0.85, as), sg = Math.sign(s); p.foc = foc; const vis = as < 3.1; p.P.visible = vis; p.Q.visible = vis && as < 3; if (!vis) return;
    const th = s * 0.6 + sg * 0.17 * ss(0, 0.9, as), Rr = tall ? 4.4 : 5.3, x = Math.sin(th) * Rr, z = 2.6 - (1 - Math.cos(th)) * Rr - (1 - foc) * 0.55;
    const y = GH0 + s * 0.30 + Math.sin(t * 0.5 + p.k * 1.7) * 0.05 * (1 - foc * 0.6) + off;
    const hot = gHot === p; p.hv += ((hot ? 1 : 0) - p.hv) * (1 - Math.pow(0.02, dt)); const mx = (look.x + (tall ? 0 : 0)) * 0.34 * foc, my = look.y * 0.2 * foc;
    p.P.position.set(x, y, z + p.hv * 0.18); p.P.rotation.set(-my + (1 - foc) * 0.03, th * (1 - foc * 0.6) * 0.92 + mx, -s * 0.035 * (1 - foc)); const sc = (tall ? 0.88 : 1) + foc * (tall ? 0.2 : 0.24) + p.hv * 0.03; p.P.scale.setScalar(sc);
    if (p === RP.p) runwayStep(t, dt, show ? as : Math.max(as, 0.5)); p.Q.position.copy(p.P.position); p.Q.rotation.copy(p.P.rotation); p.Q.scale.copy(p.P.scale);
    p.un.uFoc.value = Math.max(foc, p.hv * 0.55); const A = (1 - ss(2.2, 3.1, as)) * (1 - ss(0.55, 0.88, outY)); p.un.uA.value = A; p.b.material.opacity = A; p.un.uSh.value = foc > 0.05 ? -0.3 + ((t * 0.22 + p.k * 0.37) % 1) * 2.4 + look.x * 0.12 : -1;
  });
}
function galPick(x, y) { if (!gOn) return null; nd.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(nd, C); const h = ray.intersectObjects(PAN.filter(p => p.P.visible && Math.abs(p.k - gPos) < 2.6).map(p => p.f)); return h.length ? PAN.find(p => p.f === h[0].object) : null; }
function galHover(x, y) { const e = document.elementFromPoint(x, y); gHot = gOn && e && e.closest('.ribsp') ? galPick(x, y) : null; return gHot ? 'Open' : gOn && e && e.closest('.ribsp') ? 'Drag' : ''; }
{ /* drag sideways to turn the gallery: it drives the page scroll, so both always agree */
  const el = $('.ribsp'); let id = null, x0 = 0, y0 = 0, s0 = 0, mv = 0, vx = 0, lx = 0;
  el.addEventListener('pointerdown', e => { if (e.button) return; id = e.pointerId; x0 = lx = e.clientX; y0 = e.clientY; s0 = scrollY; mv = vx = 0; });
  addEventListener('pointermove', e => { if (e.pointerId !== id) return; const d = e.clientX - x0; mv = Math.max(mv, Math.abs(d)); vx = vx * 0.7 + (e.clientX - lx) * 0.3; lx = e.clientX; if (mv > 6) { document.body.classList.add('drag'); scrollTo(0, s0 - d * gRange() / (PAN.length - 1) / (innerWidth * (tall ? 0.62 : 0.34))); } });
  const up = e => { if (e.pointerId !== id) return; id = null; document.body.classList.remove('drag'); if (mv > 6) { const st = gRange() / (PAN.length - 1), k = Math.round((scrollY - ribY - vx * 6 * st / (innerWidth * 0.34)) / st); scrollTo({ top: ribY + cl(k, 0, PAN.length - 1) * st, behavior: 'smooth' }); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); el.addEventListener('dragstart', e => e.preventDefault());
  /* settle on the nearest panel when scrolling stops between two */
  let tm = 0; addEventListener('scroll', () => { clearTimeout(tm); tm = setTimeout(() => { if (!gOn || id !== null || !PAN.length) return; const st = gRange() / (PAN.length - 1), r = (scrollY - ribY) / st, k = Math.round(r); if (r > 0.05 && r < PAN.length - 1.05 && Math.abs(r - k) > 0.03) scrollTo({ top: ribY + k * st, behavior: 'smooth' }); }, 260); }, { passive: true });
  el.addEventListener('click', e => { if (mv > 6) return; const p = galPick(e.clientX, e.clientY); if (p) openPanel(p); });
}
function openPanel(p) {
  const v = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => new T.Vector3(a * GW / 2, b * GH / 2, 0).applyMatrix4(p.P.matrixWorld).project(C)), xs = v.map(q => (q.x * 0.5 + 0.5) * innerWidth), ys = v.map(q => (-q.y * 0.5 + 0.5) * innerHeight), l = Math.min(...xs), tp = Math.min(...ys), w = Math.max(...xs) - l, h = Math.max(...ys) - tp;
  if (p.g.i < 0) { $('#pulse').scrollIntoView({ behavior: 'smooth' }); return; }
  window.__open && window.__open(p.g.i, { dataset: { prev: p.g.n }, getBoundingClientRect: () => ({ left: l, top: tp, width: w, height: h }), exact: 1, fk: p.v && gFk > 0 ? gFk : 0 });
}
window.__gal = { go: d => { const st = gRange() / (PAN.length - 1); scrollTo({ top: ribY + cl(Math.round(gPos) + d, 0, PAN.length - 1) * st, behavior: 'smooth' }); }, open: () => PAN[Math.round(gPos)] && openPanel(PAN[Math.round(gPos)]) };

/* ---------------- post: soft bloom, goggle lens, fog-and-glitch passage between scenes ---------------- */
const ms = R.capabilities.isWebGL2 && !small && T.WebGLMultisampleRenderTarget;
const RT = ms ? new T.WebGLMultisampleRenderTarget(4, 4) : new T.WebGLRenderTarget(4, 4), Q1 = new T.WebGLRenderTarget(4, 4), Q2 = new T.WebGLRenderTarget(4, 4); RT.texture.encoding = T.sRGBEncoding;
const VS = 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }';
const blurU = { tD: u(null), uD: u(new T.Vector2()), uT: u(0) };
const blurM = new T.ShaderMaterial({ uniforms: blurU, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: `uniform sampler2D tD; uniform vec2 uD; uniform float uT; varying vec2 vU; vec3 s(vec2 q){ vec3 c=texture2D(tD,q).rgb; float l=max(c.r,max(c.g,c.b)); return c*mix(1.,smoothstep(.62,1.05,l),uT); } void main(){ vec3 c=s(vU)*.2; for(int i=1;i<6;i++){ float f=float(i); c+=(s(vU+uD*f)+s(vU-uD*f))*(.145-.022*f); } gl_FragColor=vec4(c,1.); }` });
const postU = { tD: u(RT.texture), tB: u(Q2.texture), uBl: u(0.75), uCA: u(0), uTime: u(0), uCov: u(0), uF: u(0), uLens: u(RM ? 0 : 0.07), uRes: u(new T.Vector2(1, 1)) };
const postM = new T.ShaderMaterial({ uniforms: postU, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: `uniform sampler2D tD,tB; uniform float uCA,uTime,uCov,uF,uLens,uBl; uniform vec2 uRes; varying vec2 vU;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  float fb(vec2 p){ return n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3+7.)*.15; }
  void main(){ vec2 c=vU-.5; float r=dot(c,c); vec2 as=vec2(uRes.x/uRes.y,1.);
    vec2 q=.5+c*(1.-uLens+uLens*2.*r);
    vec2 g=floor(vU*as*vec2(34.,34.)); float gl=h(g+floor(uTime*9.)); float on=step(1.-uCov*.22,gl); q+=(vec2(h(g+3.),h(g+7.))-.5)*on*uCov*.10*(.25+r*3.); q.y+=(h(vec2(g.x,1.))-.5)*uCov*.05*r*4.;
    vec2 o=c*(uCA*.03+uCov*.05+.0014)*(.3+r*2.6);
    vec3 col=vec3(texture2D(tD,q+o).r,texture2D(tD,q).g,texture2D(tD,q-o).b)+texture2D(tB,q).rgb*uBl;
    float cl=fb(vU*as*2.6+vec2(uTime*.12,-uTime*.25)); float fog=smoothstep(0.,1.,uCov*1.9-(1.-cl)*.7-vU.y*.25*(1.-uCov));
    vec3 fc=mix(vec3(.018,.026,.042),vec3(.10,.165,.27),cl*cl*(1.2-r*1.6)); col=mix(col,fc,fog*.97);
    float rr=length(c*as); col+=vec3(.45,.7,1.)*exp(-pow((rr-uF*1.15)*13.,2.))*uCov*.42;
    col*=1.-r*.85; col+=(h(vU*uRes+uTime)-.5)*.03; gl_FragColor=vec4(col,1.); }` });
const quad = new T.Mesh(new T.PlaneGeometry(2, 2), postM); quad.frustumCulled = false; const postS = new T.Scene(), postC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); postS.add(quad);
let bloomOn = true;
function render() {
  R.setRenderTarget(RT); R.render(S, C);
  if (bloomOn) { quad.material = blurM; blurU.tD.value = RT.texture; blurU.uT.value = 1; blurU.uD.value.set(1.6 / Q1.width, 0); R.setRenderTarget(Q1); R.render(postS, postC); blurU.tD.value = Q1.texture; blurU.uT.value = 0; blurU.uD.value.set(0, 1.6 / Q1.height); R.setRenderTarget(Q2); R.render(postS, postC); }
  quad.material = postM; postU.uBl.value = bloomOn ? 0.7 : 0; R.setRenderTarget(null); R.render(postS, postC);
}
function resize() {
  const w = innerWidth, h = innerHeight; tall = w < 760 || w / h < 0.95; CAM = tall ? CAMT : CAMD; C.fov = tall ? 52 : 38; R.setPixelRatio(DPR); R.setSize(w, h); C.aspect = w / h; C.updateProjectionMatrix();
  const W = Math.round(w * DPR), H = Math.round(h * DPR); RT.setSize(W, H); Q1.setSize(W >> 2, H >> 2); Q2.setSize(W >> 2, H >> 2); postU.uRes.value.set(w, h); pU.uDpr.value = DPR; pU.uPx.value = H / (2 * Math.tan(C.fov * Math.PI / 360)); measure();
}
/* ---------------- annotations (BIM tags over the building) ---------------- */
const TAGS = [];
const tagBox = $('#tags'), tagSvg = $('#tagl');
function mkTag(kind, label, pos, show, dx = 0, dy = 0) {
  const el = document.createElement('div'); el.className = 'tg ' + kind; el.innerHTML = kind === 'bub' ? `<b>${label}</b>` : `<i></i><span>${label}</span>`; tagBox.appendChild(el);
  const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); tagSvg.appendChild(ln);
  TAGS.push({ el, ln, kind, label, pos, show, dx, dy, on: false });
}
if (BP.length) {
  const b = bldBox, mid = b.getCenter(new T.Vector3());
  /* only three plain labels, no grid bubbles */
  if (0) ['A', 'B', 'C', 'D', 'E'].forEach((L, i) => mkTag('bub', L, new T.Vector3(lerp(b.min.x, b.max.x, i / 4), 0.02, b.max.z + 0.9), 0.08 + i * 0.03));
  if (0) ['1', '2', '3'].forEach((L, i) => mkTag('bub', L, new T.Vector3(b.min.x - 0.9, 0.02, lerp(b.max.z, b.min.z, i / 2)), 0.2 + i * 0.03));
  const st = BLDG.userData.stages;
  mkTag('call', st[1], new T.Vector3(b.min.x * 0.55, lerp(b.min.y, b.max.y, 0.11), b.max.z * 0.96), 0.32, -110, 60);
  mkTag('call', st[3], new T.Vector3(b.max.x * 0.93, lerp(b.min.y, b.max.y, 0.45), b.max.z * 0.7), 0.62, 60, -30);
  mkTag('call', st[5], new T.Vector3(mid.x, b.max.y - 0.03, b.min.z * 0.35), 0.93, 90, -50);
}
const _v = new T.Vector3();
function placeTags(vis, prog) {
  const w = innerWidth, h = innerHeight;
  TAGS.forEach(t => {
    const on = vis && prog >= t.show;
    if (on !== t.on) { t.on = on; t.el.classList.toggle('on', on); if (on) {  } }
    if (!vis) { t.ln.setAttribute('opacity', 0); return; }
    _v.copy(t.pos).project(C); { const L = postU.uLens.value, r = Math.min(0.5, (_v.x * _v.x + _v.y * _v.y) / 4), f = 1 / (1 - L + 2 * L * r); _v.x *= f; _v.y *= f; } const x = (_v.x * 0.5 + 0.5) * w, y = (-_v.y * 0.5 + 0.5) * h;
    if (t.kind === 'bub') { t.el.style.transform = `translate(${x}px,${y}px)`; t.ln.setAttribute('opacity', 0); }
    else {
      const lx = cl(x + t.dx, 20, w - 290), ly = cl(y + t.dy, 130, h - 60); t.el.style.transform = `translate(${lx}px,${ly}px)`;
      t.ln.setAttribute('x1', x); t.ln.setAttribute('y1', y); t.ln.setAttribute('x2', lx); t.ln.setAttribute('y2', ly); t.ln.setAttribute('opacity', t.on ? 0.8 : 0);
    }
  });
}

/* ---------------- scroll: every section is a scene, the screen between two sections is the passage ---------------- */
const SECS = $$('main > section'); let TOP = [], HH = [];
function measure() { TOP = SECS.map(s => s.offsetTop); HH = SECS.map(s => s.offsetHeight); ribY = ribEl.offsetTop + ribEl.offsetParent.offsetTop * (ribEl.offsetParent.tagName === 'SECTION' ? 1 : 0); ribH = ribEl.offsetHeight; const p = $('#pulse'); if (p) pulY = p.offsetTop + p.offsetParent.offsetTop * (p.offsetParent.tagName === 'SECTION' ? 1 : 0); }
let pulY = 1e9; window.__wave = a => groundU.uWave.value.set(0, 0, NOW, a); const ribEl = $('.ribsp'); let ribY = 0, ribH = 1, ysm = scrollY, sv = 0;
function state(y) { let i = 0; while (i < SECS.length - 1 && y >= TOP[i + 1]) i++; const d = Math.max(0, HH[i] - innerHeight), a = y - TOP[i]; if (a <= d || i === SECS.length - 1) return { i, f: 0, loc: d ? cl(a / d) : 0 }; return { i, f: cl((a - d) / innerHeight), loc: 1 }; }
const CAMD = [
  { p: [0, 1.6, 8.6], t: [0, 1.8, 0] }, { p: [-6.6, 8.2, 12.6], t: [0, 1.5, 0] }, { p: [7.6, 8.6, 12.0], t: [0, 1.3, 0] }, { p: [0.01, 12.5, 5.5], t: [0, 0.4, 0] },
  { p: [0, 2.5, 8.4], t: [0, 2.5, 0] }, { p: [0, 2.4, 9.2], t: [0, 2.4, 0] }, { p: [0, 1.6, 8.6], t: [0, 1.8, 0] }];
const CAMT = [[[0, 1.1, 14.6], [0, innerWidth < 760 ? -2.35 : -1.75, 0]], [[-7.6, 9, 14.6], [0, -0.9, 0]], [[8, 10, 13.6], [0, -1.6, 0]], [[0.01, 16, 6], [0, 0, 0]], [[0, 2.5, 11], [0, 2.4, 0]], [[0, 2.4, 12], [0, 2.4, 0]], [[0, 1.4, 12.5], [0, -0.4, 0]]].map(m => ({ p: m[0], t: m[1] })); let CAM = tall ? CAMT : CAMD;
/* passages: fly into the scene, cross in the fog, arrive in the next one */
const PASS = [
  { o: [[0, 1.75, 0.9], [0, 1.8, -6]], n: [[-15, 9, 25], [0, 2.2, 0]] }, null,
  { o: [[0.6, 3.6, 1.6], [0, 0.6, -0.5]], n: [[0.01, 27, 12], [0, 0.4, 0]] }, { o: [[0.01, 1.4, 0.8], [0, 0, 0]], n: [[0, 3.4, 19], [0, 2.5, 0]] },
  { o: [[0, 2.7, 0.4], [0, 2.6, -8]], n: [[0, 2.4, 22], [0, 2.4, 0]] }, { o: [[0, 2.4, 0.3], [0, 2.4, -6]], n: [[0, 3.6, 21], [0, 1.8, 0]] }];
const VO = [0.2, -0.235, 0.21, 0, 0, 0, 0.21];
const cp = new T.Vector3(), ct = new T.Vector3(), va = new T.Vector3(), vb = new T.Vector3();
const mixV = (out, a, b, k) => out.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
let vo = 0.2, cov = 0;
function camAt(s) {
  const A = CAM[s.i], Bk = CAM[s.i + 1], P = PASS[s.i], f = s.f; cov = 0;
  if (!Bk || f <= 0) { mixV(cp, A.p, A.p, 0); mixV(ct, A.t, A.t, 0); vo = VO[s.i]; return; }
  if (!P) { const k = ss(0.05, 0.95, f); mixV(cp, A.p, Bk.p, k); mixV(ct, A.t, Bk.t, k); cp.z += Math.sin(k * Math.PI) * 2.5; vo = lerp(VO[s.i], VO[s.i + 1], k); cov = Math.sin(f * Math.PI) * 0.16; return; }
  if (f < 0.5) { const k = Math.pow(f * 2, 2.2); mixV(cp, A.p, P.o[0], k); mixV(ct, A.t, P.o[1], k); vo = VO[s.i] * (1 - ss(0, 0.4, f)); }
  else { const k = 1 - Math.pow(1 - (f - 0.5) * 2, 2.6); mixV(cp, P.n[0], Bk.p, k); mixV(ct, P.n[1], Bk.t, k); vo = VO[s.i + 1] * ss(0.55, 0.95, f); }
  cov = 1 - ss(0.02, 0.3, Math.abs(f - 0.5));
}

/* ---------------- interaction ---------------- */
const clock = new T.Clock(), YAX = new T.Vector3(0, 1, 0);
let brk0 = -10, brkOn = false, brk = 0, intro0 = -1, cur = state(scrollY);
const gplaneZ = new T.Plane(new T.Vector3(0, 0, 1), 0), gplane = new T.Plane(new T.Vector3(0, 1, 0), 0), lplane = new T.Plane(new T.Vector3(0, 0, 1), 0), hit = new T.Vector3(), nd = new T.Vector2();
const logoHere = () => (cur.i === 0 && cur.f < 0.2) || cur.i === 6 || (cur.i === 5 && cur.f > 0.9);
function letterHit(cx, cy) { if (!logoHere()) return null; nd.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(nd, C); if (!ray.ray.intersectPlane(lplane, hit)) return null; let m = 9; for (const [x, y] of CELLS) m = Math.min(m, Math.hypot(hit.x - x, hit.y - y)); return m < (tall ? 0.5 : 0.34) ? hit : null; }
const bs = new T.Sphere(new T.Vector3(0, 2.4, 0), 2.2); let bN = 0;
function kitHit(x, y) { if (cur.i !== 5 || cur.f > 0.3) return null; nd.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); { const L = postU.uLens.value; nd.multiplyScalar(1 - L + L * 0.5 * nd.lengthSq()); } ray.setFromCamera(nd, C);
  /* follow the shape as it is right now, not a plain ball */
  bs.radius = 2.1; let p = ray.ray.intersectSphere(bs, hit); if (!p) { bs.radius = 2.4; return ray.ray.intersectSphere(bs, hit); }
  const m = pU.uBM.value, ml = m.length(), T0 = NOW; for (let k = 0; k < 4; k++) { const n = va.copy(hit).sub(bs.center).normalize(), dm = ml > 1e-4 ? Math.max(n.dot(m) / ml, 0) : 0; bs.radius = 2.1 * (1 + 0.1 * Math.sin(n.x * 2.3 + T0 * 0.5) * Math.cos(n.y * 2 + T0 * 0.37) + 0.08 * Math.sin(n.z * 3 + n.y * 1.4 - T0 * 0.43) + 0.42 * dm * dm * ml - 0.12 * ml); p = ray.ray.intersectSphere(bs, hv); if (!p) break; hit.copy(hv); }
  return hit; }
addEventListener('click', e => { if (e.target.closest('a,button,input,.ov,#hud,.edu > *,#lb')) return; const p = kitHit(e.clientX, e.clientY); if (!p) return; va.copy(p).sub(bs.center).normalize(); pU.uBu.value[bN++ % 5].set(va.x, va.y, va.z, NOW); SND.play('pop'); });
window.__letter = (x, y) => letterHit(x, y) || kitHit(x, y) ? (isTouch ? 'Tap' : 'Click') : galHover(x, y);
/* the first version's burst: out for a second, turning slowly in the air, then home */
const BRK = [1.15, 1.95, 3.5];
function breakAt() { if (brkOn) return; brkOn = true; brk0 = NOW; B.forEach(b => b.chaos.copy(chaosPt())); SND.play('crush'); setTimeout(() => SND.play('gather'), 1900); }
addEventListener('click', e => {
  if (!document.body.classList.contains('ready') || !logoHere() || e.target.closest('.pkh') || e.target.closest('a,button,input,.ov,.cts,.badge')) return;
  const p = letterHit(e.clientX, e.clientY); if (p) { breakAt(); return; }
  if (e.target.closest('h1')) return;
  nd.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(nd, C); if (!ray.ray.intersectPlane(gplane, hit)) return;
  const g = hit; groundU.uWave.value.set(g.x, g.z, NOW, 1); SND.play('wave');
  B.forEach(b => { va.copy(b.o).sub(g).setY(b.o.y * 0.3); const d = va.length() + 0.4; b.vel.addScaledVector(va.normalize(), 3.4 / (d * d + 0.8)); b.vel.y += 1.1 / (d + 0.5); });
});

/* building stages: scroll and arrows drive the same value */
const STG = BLDG.userData.stages || [], stEl = $('#stg'); let stI = -1, pulse = 0;
const MI = 2, stLoc = i => (i + 0.9) / STG.length * 0.86;
function goStage(i) { i = Math.max(0, Math.min(STG.length - 1, i)); scrollTo({ top: TOP[MI] + (HH[MI] - innerHeight) * stLoc(i), behavior: 'smooth' }); }
if (stEl) { $('.pv', stEl).onclick = () => goStage(stI - 1); $('.nx', stEl).onclick = () => goStage(stI + 1); }

/* ---------------- the gate: 25 squares float over the clean logo; on Enter they circle it, it flies to its corner, the stones build the big letters ---------------- */
const GT = { on: true, en0: null, sp: 1, te: -1, shown: false, ev: 0, load: 0, lx: 0 }, T_END = 5.7, TL = [];
const gBox = $('#gbox'), gLogo = $('#glogo'), gRing = $('#gring'), gp = { x: 9e3, y: 9e3, t: 0 };
{ const box = $('#gtl'); for (let n = 0; n < 25; n++) { const el = document.createElement('i'); box.appendChild(el); TL.push({ el, cx: n % 5 - 2, cy: ((n / 5) | 0) - 2, x: 0, y: 0, z: 0, r: 0, vx: 0, vy: 0, vz: 0, ph: Math.random() * 6.283, a: n / 25 * 6.283, lit: false }); } }
addEventListener('pointermove', e => { gp.x = e.clientX; gp.y = e.clientY; gp.t = performance.now(); }); addEventListener('touchmove', e => { gp.x = e.touches[0].clientX; gp.y = e.touches[0].clientY; gp.t = performance.now(); }, { passive: true });
B.forEach(b => { b.orb = new T.Vector3(Math.random() * 6.283, 0.4 + Math.random() * 3.2, 3.4 + Math.random() * 3.4); b.d2 = Math.random() * 0.4 + (b.o.x + 2.2) * 0.08; });
let gW = 0, gRect = null;
/* the tie is drawn at 0.75 of the speed of the rest, so it can be read */
const gWarp = r => r < 0.3 ? r : r < 2.7 ? 0.3 + (r - 0.3) * 0.75 : r - 0.6, G_SKIP = 4.1;
function gateStep(dt, t) {
  GT.te = GT.en0 === null ? -1 : gWarp((t - GT.en0) * GT.sp); const te = GT.te; if (!gW) gW = gBox.offsetWidth; const st = gW / 5, now = performance.now();
  if (te >= 0) {
    if (GT.ev === 0) { GT.ev = 1; SND.play('air'); } if (GT.ev === 1 && te > 2.35) { GT.ev = 2; SND.play('gather'); }
    if (GT.ev === 2 && te > 4) { GT.ev = 3; SND.play('arrive'); groundU.uWave.value.set(0, 0, t, 1.1); }
    if (!GT.shown && te > 3.55) reveal(); if (te > 3.72) document.body.classList.add('lg');
    if (te > T_END) { GT.on = false; /* it sets, then cracks */ B.forEach(q => { if (!PARTS[q.n].k) q.vel.set(q.o.x * 0.12 + (Math.random() - 0.5) * 0.5, (Math.random() - 0.3) * 0.35, PARTS[q.n].fr * 0.7 * Math.random()); }); SND.play('stone', 0, 1); $('#gate').remove(); document.body.classList.remove('intro'); if (location.hash.length > 1) { const h = document.getElementById(location.hash.slice(1)); if (h) setTimeout(() => h.scrollIntoView({ behavior: 'smooth' }), 500); } return; }
  }
  /* squares */
  const b = gBox.getBoundingClientRect(), ox = b.left + b.width / 2, oy = b.top + b.height / 2, idle = te < 0 && now - gp.t > (isTouch ? 1200 : 2600);
  const px = idle ? Math.sin(t * 0.6) * st * 1.8 : gp.x - ox, py = idle ? Math.sin(t * 0.93 + 1) * st * 1.6 : gp.y - oy;
  const u1 = te < 0 ? 0 : ss(0, 1.15, te), out = te < 0 ? 0 : ss(2.25, 3.1, te), spin = te < 0 ? 0 : te * 0.95 + ss(1.2, 2.8, te) * 1.4;
  TL.forEach((q, n) => {
    const lit = n / 25 < GT.load; if (lit !== q.lit) { q.lit = lit; q.el.classList.toggle('on', lit); }
    const hx = q.cx * st, hy = q.cy * st, dx = hx - px, dy = hy - py, d = Math.hypot(dx, dy), R0 = st * 2.1, w = GT.load > 0.99 && d < R0 ? Math.pow(1 - d / R0, 1.3) * (1 - u1) : 0;
    const tx = dx / (d + 6) * w * st * 1.25, ty = dy / (d + 6) * w * st * 1.25, k = 70 * dt, f = Math.pow(0.002, dt);
    q.vx = (q.vx + (tx - q.x) * k) * f; q.vy = (q.vy + (ty - q.y) * k) * f; q.vz = (q.vz + (w - q.z) * k) * f; q.x += q.vx * dt * 1; q.y += q.vy * dt; q.z += q.vz * dt;
    const fl = GT.load > 0.99 ? 1 : 0.35, bx = hx + q.x + Math.sin(t * 0.8 + q.ph) * 1.6 * fl, by = hy + q.y + Math.cos(t * 0.95 + q.ph * 2) * 2.4 * fl;
    const ra = q.a + spin, rr = Math.min(gW * 0.86, innerWidth / 2 - 24) * (1 + 0.04 * Math.sin(t * 1.3 + q.ph)) * (1 + out * 1.6), sx = Math.cos(ra) * rr, sy = Math.sin(ra) * rr;
    const X = lerp(bx, sx, u1), Y = lerp(by, sy, u1), Z = 1 + q.z * 0.28 - u1 * 0.52, rot = q.x * 0.12 * (1 - u1) + u1 * (ra * 57.3 + 90);
    q.el.style.transform = `translate(-50%,-50%) translate(${X.toFixed(2)}px,${Y.toFixed(2)}px) rotate(${rot.toFixed(1)}deg) scale(${Math.max(0, Z * (1 - out)).toFixed(3)})`; q.el.style.opacity = 1 - out;
  });
  /* logo: waits under the squares, comes forward, then flies to its place at the top left */
  if (te >= 0) {
    /* bars first, then the tie runs round them, then its hooks bend in */
    gLogo.style.setProperty('--b', ss(0.1, 0.55, te).toFixed(3)); gLogo.style.setProperty('--d', ss(0.4, 1.55, te).toFixed(3)); gLogo.style.setProperty('--k', ss(1.5, 1.95, te).toFixed(3)); if (!GT.tk && te > 1.9) { GT.tk = 1; SND.play('tick'); }
    const up = ss(0.25, 1.4, te), go = ss(2.55, 3.7, te); if (go > 0 && !gRect) { const r = $('.tlc .badge .am').getBoundingClientRect(); gRect = { x: r.left + r.width / 2 - ox, y: r.top + r.height / 2 - oy, s: r.width / gLogo.offsetWidth }; }
    const s = lerp(1, 1.12 + 0.02 * Math.sin(t * 2.2), up); let X = 0, Y = 0, S = s; if (gRect) { X = lerp(0, gRect.x, go); Y = lerp(0, gRect.y, go) - Math.sin(go * Math.PI) * 40; S = lerp(s, gRect.s, go); }
    gLogo.style.transform = `translate(-50%,-50%) translate(${X}px,${Y}px) scale(${S})`; gLogo.style.setProperty('--g', (12 + up * 26 + Math.exp(-Math.pow((te - 1.5) * 3, 2)) * 34).toFixed(0) + 'px'); gLogo.style.opacity = 1 - ss(3.75, 4.1, te);
    gRing.style.opacity = ss(0.8, 1.5, te) * (1 - ss(2.35, 2.8, te)); gRing.style.transform = `translate(-50%,-50%) rotate(${te * -14}deg) scale(${0.9 + up * 0.1})`;
  }
}
function gateCam() { vo = VO[0]; const k = GT.te < 0 ? 0 : ss(2.4, T_END, GT.te); cp.z += (1 - k) * 2.6; cov = 0; }
/* the big letters gather only after the logo has had its moment */
function gatePos(b, t, out) {
  const K = PARTS[b.n].k; if (!K) { out.copy(b.o); b.sp0 = 0; return 1; }
  const te = GT.te, sh = K === 3 ? 1.5 : -0.25, u2 = te < 0 ? 0 : ss(2.45 + sh + b.d2 * 0.8, 3.7 + sh + b.d2 * 0.8, te), a = b.orb.x + Math.max(0, te) * 0.7;
  out.set(Math.cos(a) * b.orb.z, b.orb.y, Math.sin(a) * b.orb.z * 0.7).lerp(b.o, u2); b.sp0 = 1 - u2; return ss(2.35 + Math.max(0, sh), 2.9 + Math.max(0, sh), te) * (te < 0 ? 0 : 1);
}
function reveal() {
  if (GT.shown) return; GT.shown = true; document.body.classList.remove('loading'); document.body.classList.add('ready'); measure(); window.__sig && window.__sig();
}
let muted = false;
function enter(sound = !muted) {
  if (GT.en0 !== null) return; let seen = false; try { seen = localStorage.getItem('am-in') === '1'; localStorage.setItem('am-in', '1'); } catch (_) {}
  scrollTo(0, 0); $('#ld').classList.add('out'); document.body.classList.add('intro'); audioSet(sound); GT.sp = seen ? 1.26 : 1.1; GT.en0 = RM ? NOW - G_SKIP / GT.sp : NOW;
}
$('#go1').addEventListener('click', () => enter());
$('#go0').addEventListener('click', () => { muted = !muted; const b = $('#go0'); b.classList.toggle('off', muted); b.setAttribute('aria-pressed', muted); b.setAttribute('aria-label', muted ? 'Sound is off' : 'Sound is on'); });
$('#skip').addEventListener('click', () => { if (GT.en0 !== null && GT.te < 3.5) GT.en0 = NOW - G_SKIP / GT.sp; });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

/* ---------------- main loop ---------------- */
const dummy = new T.Object3D(), e3 = new T.Euler(), hv = new T.Vector3(); let lastSec = -1, look = new T.Vector2(), look2 = new T.Vector2(), mk = 0, fT = 0, fN = 0, lastCov = 0, dead = false;
const parEls = $$('.par');
const ovEl = $('#pj'); let ovT = 0;
function frame() {
  if (dead) return; requestAnimationFrame(frame); if (ovEl.classList.contains('on')) { if (!ovT) ovT = performance.now(); if (performance.now() - ovT > 900) { clock.getDelta(); return; } } /* an open project covers the whole screen: rest the scene behind it */ else ovT = 0; { const d = clock.getDelta(); step(Math.min(d, 0.05), clock.elapsedTime); }
}
function step(dt, t) {
  NOW = t;
  const ny = scrollY, py = ysm; ysm += (ny - ysm) * (1 - Math.pow(0.0009, dt)); if (Math.abs(ny - ysm) < 0.4) ysm = ny; sv += ((ysm - py) / Math.max(dt, 0.001) - sv) * 0.15;
  if (GT.on) { gateStep(dt, t); ysm = scrollY; } cur = state(GT.on ? 0 : ysm); const { i, f, loc } = cur, qp = i + f;
  pU.uTime.value = t; groundU.uTime.value = t; postU.uTime.value = t % 97;
  const ready = document.body.classList.contains('ready');

  /* pointer */
  mouseS.lerp(mouse, 1 - Math.pow(0.004, dt)); raySm.lerp(mouse, 1 - Math.pow(0.0004, dt)); mouseV *= Math.pow(0.02, dt);
  const act = mouseIn && (!isTouch || performance.now() - mLast < 1100) ? 1 : 0; mk += (act - mk) * (1 - Math.pow(0.03, dt)); mRay.k.value = mk; if (isTouch && !act) mouse.multiplyScalar(Math.pow(0.05, dt));

  /* camera: scene path + head movement + slow breathing */
  camAt(cur); if (GT.on) gateCam(); const calm = RM ? 0 : (1 - cov * 0.7) * 1; look.lerp(mouseS, 1 - Math.pow(0.02, dt)); look2.lerp(look, 1 - Math.pow(0.05, dt));
  const dist = cp.distanceTo(ct); va.subVectors(cp, ct).normalize(); vb.crossVectors(YAX, va); if (vb.lengthSq() < 1e-4) vb.set(1, 0, 0); vb.normalize(); const up = hv.crossVectors(va, vb).clone();
  const bx = Math.sin(t * 0.31) * 0.012 + Math.sin(t * 0.17 + 2) * 0.01, by = Math.sin(t * 0.43 + 1) * 0.011;
  const ox = (look.x * 0.13 + bx) * dist * calm, oy = (look.y * 0.07 + by) * dist * calm;
  C.position.copy(cp).addScaledVector(vb, ox).addScaledVector(up, oy); if (C.position.y < 0.35) C.position.y = 0.35;
  ct.addScaledVector(vb, look2.x * 0.05 * dist * calm).addScaledVector(up, look2.y * 0.03 * dist * calm); C.up.set(0, 1, 0); C.lookAt(ct); C.rotateZ((-(look.x - look2.x) * 0.10 - look2.x * 0.012 + Math.sin(t * 0.23) * 0.004) * calm);
  C.setViewOffset(innerWidth, innerHeight, -(tall ? 0 : vo) * innerWidth, 0, innerWidth, innerHeight); C.updateMatrixWorld();
  ray.setFromCamera(raySm, C); mRay.o.value.copy(ray.ray.origin); mRay.d.value.copy(ray.ray.direction);
  if (!small && !RM) parEls.forEach(el => { const k = +el.dataset.par || 10; el.style.translate = `${(-look.x * k).toFixed(1)}px ${(look.y * k * 0.6).toFixed(1)}px`; });

  /* section label, nav, progress */
  const si = f > 0.5 ? i + 1 : i, inP = si === 3 && ysm > pulY - innerHeight * 0.4, sk = si + (inP ? 0.5 : 0);
  if (sk !== lastSec) { const s = SECS[si]; if (ready && Math.floor(lastSec) !== si) SND.scene(si); lastSec = sk; $('#secn').textContent = inP ? 'AM Pulse' : s.dataset.k; document.body.dataset.sec = inP ? 'pulse' : s.id; window.__nav && window.__nav(); }
  $('#secp').style.transform = `scaleX(${cl(ysm / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`;
  document.body.classList.toggle('past', ysm > innerHeight * 0.55);

  /* stones */
  const vis = i === 0 ? 1 - ss(0.4, 0.5, f) : i === 5 ? ss(0.5, 0.56, f) : i === 6 ? 1 : 0;
  blocks.visible = refl.visible = vis > 0.01; brk = 0;
  if (blocks.visible) {
    const intro = intro0 < 0 ? 0 : t - intro0, bt = t - brk0; if (brkOn && bt > BRK[2] + 0.1) brkOn = false; const hold = brkOn ? cl(bt / BRK[0]) * (1 - ss(BRK[1], BRK[2], bt)) : 0, chaos = eo(hold); brk = chaos; const ly = i > 4 ? RINGS[0].y * 0.55 + 0.165 : 0; 
    const fly = i === 0 ? ss(0.12, 0.5, f) : i === 5 ? 1 - ss(0.55, 0.98, f) : 0;
    let hx = 99, hy = 99; if (mk > 0.02 && logoHere() && ray.ray.intersectPlane(lplane, hit)) { hx = hit.x; hy = hit.y; }
    let moved = 0; const ha = heatA;
    for (let n = 0; n < NB; n++) {
      const b = B[n], k = 1, K = PARTS[n].k;
      const dx = b.o.x - hx, dy = b.o.y - hy, d = Math.hypot(dx, dy), R0 = 0.98, w = d < R0 ? Math.pow(1 - d / R0, 1.4) * mk : 0;
      hv.set(dx / (d + 0.05) * w * 0.42, dy / (d + 0.05) * w * 0.42, (PARTS[n].fr > 0 ? 0.85 : -0.4) * w);
      if (K === 1 || K === 2) hv.multiplyScalar(0.22); /* the concrete opens, the steel stays */
      let gs = 1;
      va.subVectors(hv, b.off); b.vel.addScaledVector(va, 46 * dt); b.vel.multiplyScalar(Math.pow(0.0035, dt)); b.off.addScaledVector(b.vel, dt);
      const kb = chaos;
      const br = K === 3 ? Math.sin(t * 0.9 + b.ph) : 0, sp = 1 - k + kb + fly * 0.7 + (GT.on ? (b.sp0 || 0) * 1.6 : 0);
      if (GT.on) { gs = gatePos(b, t, b.p); } else { b.p.lerpVectors(b.start, b.o, k); b.p.y += ly; } if (kb > 0) { va.copy(b.chaos).applyAxisAngle(YAX, t * 0.15 - brk0 * 0.15); va.y += Math.sin(t * 0.25 + n) * 0.4; if (va.y < 0.1) va.y = 0.1; b.p.lerp(va, kb); } b.p.add(b.off);
      if (fly > 0) { const e = fly * fly; b.p.x += (b.o.x * 1.1 + b.rot.x * 0.12) * e; b.p.y += (b.o.y - 1.7) * 0.8 * e; b.p.z += b.rot.z * 0.45 * e; }
      if (K === 3) { b.p.z += br * 0.03; b.p.y += Math.cos(t * 0.8 + b.ph * 3) * 0.045; }
      { const bs = (t - brk0) * 2.2 * kb; e3.set(b.rot.x * sp * 0.6 - b.off.y * 0.9 + br * 0.4 + b.spin.x * bs, b.rot.y * sp * 0.6 + b.off.x * 0.9 + (K === 3 ? t * 0.25 * (b.spin.y + 0.2) : 0) + b.spin.y * bs, b.rot.z * sp * 0.6 + b.spin.z * bs); }
      dummy.position.copy(b.p); const pt = PARTS[n]; dummy.quaternion.setFromEuler(e3).multiply(pt.q); if (!K) { const q = n * 12; dummy.position.toArray(chD, q); chD[q + 3] = pt.s.x * gs; dummy.quaternion.toArray(chD, q + 4); chD[q + 8] = b.h; } else { dummy.scale.copy(pt.s).multiplyScalar(Math.max(gs, 0.0001)); dummy.updateMatrix(); iS[K - 1].setMatrixAt(n - (K === 1 ? N0 : K === 2 ? N1 : N2), dummy.matrix); }
      let gh = 0; if (GT.on) { const sx = -3 + (GT.te - 3.7) * 5; gh = GT.te > 3.6 ? Math.exp(-5 * (b.o.x + b.o.y * 0.25 - 0.4 - sx) ** 2) * 1.2 : 0.08; }
      b.h += (Math.max(w, kb * 0.3, gh) - b.h) * (1 - Math.pow(0.01, dt)); ha[n] = b.h; if (w > 0.45 && !b.on) { b.on = 1; moved++; } else if (w < 0.1) b.on = 0;
    }
    refl.visible = refl.visible && !(GT.on && GT.te < 3); chT.needsUpdate = true; iS.forEach((q, n) => { q.instanceMatrix.needsUpdate = hT[n].needsUpdate = true; }); { const w = GT.on; chU.uPour.value = w ? (GT.te < 3.4 ? -1 : lerp(-0.05, 3.6, ss(3.4, T_END - 0.1, GT.te))) : 99; iC.castShadow = !w; iC.visible = refl.children[0].visible = !w || GT.te > 3.4; } if (moved && mouseV > 0.02) SND.play('stone', 130, 0.45);
  }
  glow.intensity = vis * (0.7 + brk * 1.2);

  /* particles */
  let op = 0, mix = 0, solid = 0, blob = 0, clip = 99, sw = 0;
  if (i === 0) { setPair('mono', 'disp'); mix = ss(0.12, 0.6, f); op = ss(0.05, 0.25, f) * 0.42; if (brk > 0) { op = Math.max(op, brk * 0.6); sw = brk; } if (GT.on && GT.te > 0) { op = 0.4 * ss(2.5, 3.1, GT.te) * (1 - ss(3.9, 4.8, GT.te)); sw = 1 - ss(2.6, 4, GT.te); } }
  else if (i === 1) { setPair('disp', 'bld'); const k = ss(0.3, 0.72, loc); mix = k; solid = ss(0.55, 0.95, k); op = 0.3 + 0.7 * k; if (f > 0) { op *= 1 - ss(0.35, 0.8, f); sw = ss(0.2, 0.8, f) * 0.9; } }
  else if (i === 2) { setPair('bld', 'grid'); solid = 0; sw = 0.5 * pulse; op = pulse * 0.9; if (f > 0) { mix = ss(0.3, 0.62, f); op = Math.max(op, ss(0.1, 0.4, f) * (1 - ss(0.45, 0.9, f) * 0.85)); } }
  else if (i === 3) { setPair('grid', 'disp'); mix = ss(0.2, 0.8, f); op = 0.15; }
  else if (i === 4) { setPair('disp', 'blob'); mix = ss(0.35, 0.6, f); blob = ss(0.5, 0.7, f); op = 0.13 + 0.65 * ss(0.45, 0.85, f); }
  else if (i === 5) { setPair('blob', 'mono'); blob = 1 - ss(0.3, 0.55, f); mix = ss(0.4, 0.9, f); op = 0.78 * (1 - ss(0.8, 1, f)); if (f < 0.01) op = 0.78; }
  else { setPair('mono', 'disp'); mix = 0; op = 0; if (brk > 0) { sw = brk; op = 0.5 - brk * 0.02; } }
  if (small && (i === 1)) op *= 1; if (small && i === 5) op *= 0.6;
  pU.uMix.value = mix; pU.uOp.value = op; pU.uSolid.value = solid; pU.uBlob.value = blob; pU.uClip.value = clip; pU.uThin.value = brk * 0.28; pU.uSwirl.value = sw + (solid || blob ? 0 : Math.min(Math.abs(sv) / 5000, 0.5)); points.visible = op > 0.01; points.material.depthWrite = solid > 0.5;
  pU.uBM.value.lerp(va.set(mouse.x * 1.1, mouse.y * 0.9, 0.45).multiplyScalar(mk * cl(0.35 + mouseV * 1.4)), 1 - Math.pow(0.12, dt));
  netU.uOp.value = i === 1 ? ss(0.4, 0.8, loc) * (1 - f) : i === 2 ? 0.8 * (1 - ss(0, 0.4, f)) : i === 5 ? 0.5 * (1 - f) : 0; S.userData.net.visible = netU.uOp.value > 0.01;

  OCC.visible = i === 1 && solid > 0.02 && f < 0.45; occM.opacity = solid * 0.93 * (1 - ss(0.12, 0.45, f)); occPl.constant = clip - 0.05;
  /* building */
  const bvis = (i === 1 && f > 0.25) || (i === 2 && f < 0.5); BLDG.visible = bvis && BP.length > 0;
  const bp = i === 2 ? cl(loc / 0.86) : 0, sf = bp * STG.length;
  if (BLDG.visible) {
    const base = i === 1 ? ss(0.3, 1, f) * 0.9 : 1, dv = Math.max(sf, base * 0.9);
    BP.forEach(p => { const st = p.stage + p.delay * 0.55, k = cl((dv - st) / 0.42); p.t += (k - p.t) * (1 - Math.pow(0.0008, dt)); const e = eo(p.t); p.obj.visible = p.t > 0.004; p.obj.position.y = p.y + (1 - e) * 2.0; p.mats.forEach(m => m.opacity = (m.userData.op ?? 1) * e); });
    const s = Math.min(STG.length - 1, Math.max(0, Math.floor(sf)));
    if (s !== stI) { if (stI >= 0 && i === 2) { pulse = 1; SND.play('stone', 100, 1); } stI = s; if (stEl) { $('.now', stEl).textContent = STG[s]; $('.pv b', stEl).textContent = STG[s - 1] || ''; $('.nx b', stEl).textContent = STG[s + 1] || ''; $('.pv', stEl).disabled = !s; $('.nx', stEl).disabled = s === STG.length - 1; $('.num', stEl).textContent = `${s + 1} / ${STG.length}`; } }
  }
  pulse *= Math.pow(0.09, dt); if (pulse < 0.01) pulse = 0;
  STAGE.visible = (i === 1 && loc > 0.3) || (i === 2 && f < 0.5) || (i === 5 && f > 0.5) || i === 6;
  if (STAGE.visible) { const lg = i > 4; STAGE.scale.set(lg ? 0.62 : 1, lg ? 0.55 : 1, lg ? 0.62 : 1); const r = i === 1 ? ss(0.3, 0.6, loc) : 1; STAGE.scale.multiplyScalar(0.6 + 0.4 * r);
    const sx = STAGE.scale.x; let hr = -1; gplane.constant = -0.15; if (mk > 0.05 && ray.ray.intersectPlane(gplane, hit)) hr = Math.hypot(hit.x, hit.z) / sx; gplane.constant = 0;
    RINGS.forEach((q, n) => { const on = n && hr > q.a - 0.08 && hr < q.b + 0.08 ? 1 : 0; q.hov += (on * mk - q.hov) * (1 - Math.pow(0.04, dt)); const amp = RM ? 0 : n ? 0.075 + n * 0.012 : 0.018; q.y = (Math.sin(t * (0.42 + n * 0.05) + q.ph) * 0.8 + (n ? 0.8 : 0.35)) * amp + q.hov * 0.2; /* rings never sink below the light under them */ q.m.position.y = q.y; q.lift.value = Math.max(0, q.y); q.m.rotation.y = n ? Math.sin(t * 0.05 + n) * 0.15 * (n % 2 ? 1 : -1) : 0; }); }
  BLDG.position.y = 0.3 + RINGS[0].y;
  refl.visible = refl.visible && i === 0;
  key.position.set(lerp(-6, -4.5, i === 2 ? loc : 0), 9, 8); R.shadowMap.enabled = i !== 3 && i !== 4;
  MIST.forEach((s, n) => { const a = s.userData.a + t * 0.012; s.position.set(Math.cos(a) * s.userData.r, 0.9 + Math.sin(t * 0.1 + n) * 0.3, Math.sin(a) * s.userData.r); s.visible = i !== 3; });
  placeTags(!tall && i === 2 && f < 0.12, bp);

  gallery(t, dt, i, f);

  WORDS.rotation.y = t * 0.012 + look.x * 0.05; const wo = i === 0 ? ss(0.6, 1, f) : i === 3 || i === 4 || i === 5 ? 0.3 : i === 6 ? 0.5 : 1; WORDS.visible = false; WORDS.children.forEach((s, n) => {  s.position.y = s.userData.y + Math.sin(t * 0.2 + n) * 0.25; });
  groundU.uFade.value = i === 3 || (i === 2 && f > 0.5) ? 0.55 : i === 4 ? 0.7 : 1; S.userData.globe.rotation.y = t * 0.02;

  if (GT.on && GT.te > 4) { const q = Math.exp(-(GT.te - 4) * 3.2); glow.intensity += q * 3; }
  postU.uCov.value = RM ? cov * 0.5 : cov; postU.uF.value = i === 1 ? 2 : f; postU.uCA.value += ((Math.min(Math.abs(sv) / 3400, 0.5) + brk * 0.32) - postU.uCA.value) * 0.1;
  document.body.style.setProperty('--cov', cov > 0.02 ? cov.toFixed(2) : 0);
  /* slower machines redraw the shadows every third frame; never leave an old one standing on the letters */
  if (!R.shadowMap.autoUpdate && (shN = (shN + 1) % 3) === 0) R.shadowMap.needsUpdate = true;
  if (!window.__norender && !(window.__film && Math.abs(ny - ysm) < 1 && Math.abs(sv) < 8)) render(); /* the film gets the graphics card to itself */
  /* keep it smooth on slow machines */
  if (ready && !window.__noadapt) { fT += dt; if (++fN === 50) { const a = fT / 50; fT = fN = 0; if (a > 0.03 && document.visibilityState === 'visible') { qLv++; if (qLv === 1) R.shadowMap.autoUpdate = false; else if (qLv === 2) { bloomOn = false; key.castShadow = false; } else if (qLv === 3) pGeo.setDrawRange(0, Math.round(NP * 0.5)); else if (DPR > DMIN) { DPR = Math.max(DMIN, DPR - 0.25); resize(); } } } }
}
addEventListener('resize', resize);
if (window.visualViewport) { let zt = 0, zs = 1; visualViewport.addEventListener('resize', () => { clearTimeout(zt); zt = setTimeout(() => { const z = visualViewport.scale || 1; if (Math.abs(z - zs) < 0.15) return; zs = z; const keep = DPR; DPR = z > 1.1 ? Math.min(DMAX * z, 3.2, 3200 / innerHeight) : Math.min(DMAX, qLv > 3 ? DMIN : DMAX); if (DPR !== keep) resize(); }, 220); }); } new ResizeObserver(() => measure()).observe($('main')); resize();

/* ---------------- loader ---------------- */
const preload = [...new Set(window.PROJ.flatMap(p => p.imgs.slice(0, 1)).concat(['portrait']))].filter(Boolean);
const ribbonImgs = GAL.map(g => g.n).filter(Boolean);
let loaded = 0; const total = preload.length + ribbonImgs.length, ribLoaded = [];
/* get the gallery ready while the counter runs, so it does not stop for a moment the first time it opens */
function warm() { try { PAN.forEach(p => [p.un.tM, p.un.tV].forEach(q => q && q.value && q.value.image && R.initTexture(q.value))); const a = RIB.visible, b = RIBM.visible; RIB.visible = RIBM.visible = true; R.compile(S, C); RIB.visible = a; RIBM.visible = b; } catch (_) {} }
function tick() { loaded++; const k = loaded / total; $('#ldn').textContent = String(Math.round(k * 100)).padStart(3, '0'); GT.load = k; if (loaded === total) { buildGallery(ribLoaded); warm(); $('#ld').classList.add('done'); } }
preload.forEach(n => { const im = new Image(); im.onload = im.onerror = tick; im.src = `img/${n}.webp`; });
ribbonImgs.forEach(n => { const im = new Image(); im.onload = () => { ribLoaded.push(im); tick(); }; im.onerror = tick; im.src = `img/${n}.webp`; });
$('#snd').addEventListener('click', () => audioSet(!SND.on));
window.__v2 = { step, render, points, B, NB, C, CELLS, enter, breakAt, GT, kitHit, TOP: () => TOP, HH: () => HH, PAN, RINGS, STAGE, snap: y => { scrollTo(0, y); ysm = y; }, get cur() { return cur; }, get brk() { return brkOn; }, letterHit };
const ptn = $('#ptn'); if (ptn) ptn.textContent = NP.toLocaleString('en') + ' pts';
if (!window.__manual) requestAnimationFrame(frame);
})();
