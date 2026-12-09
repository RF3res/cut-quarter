// Why are train wheels cones? — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeOutline } from './film-outline.js';
THREE.ColorManagement.enabled = false;   // colours are written exactly as their hex values

const W = innerWidth, H = innerHeight, PR = 1.5;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = u => u * u * (3 - 2 * u);
const eo = u => 1 - Math.pow(1 - u, 3);
const deg = d => d * Math.PI / 180;

const PAL = { paper: '#F3F0EA', neutral: '#DDD8CF', ink: '#25282D', grey: '#7A756D', power: '#E6B94F', trans: '#79B09F', reg: '#8A97D4', accent: '#E8472A', dark: '#B9B3A8' };

// ───────────── timeline (voice durations drive everything) ─────────────
const DUR = [2.157, 3.396, 3.902, 3.771, 3.796, 1.595, 6.234, 4.29, 4.41, 2.102];
const TXT = ["Why are train wheels shaped like cones?", "Take the cone away. Watch a flat wheel on a curve.", "Both wheels are fixed to one axle, so they always turn together.", "But the outer rail is longer. That wheel must travel further.", "A flat wheel can't. It drags, grinds, and fights the rail.", "Now add a gentle slope.", "The axle drifts outward, and the outer wheel rolls on a wider part. More distance, same turns.", "On straight track, the same slope centres it again. No steering needed.", "Next time you ride, feel that gentle sway. That's the cone at work.", "And that's why train wheels are cones."];
const S = []; { let t = 0.1; DUR.forEach(d => { S.push(t); t += d + 0.15; }); }
const END = S[9] + DUR[9] + 0.4;
window.DUR = END;

// ───────────── the machine ─────────────
const G = 7, R0 = 5, GAMMA = 0.3, RC = 150, SPEED = 9, S0 = 50, ARC = 1.4, S1 = S0 + RC * ARC;   // half gauge, wheel radius, slope, curve radius, speed, curve start, angle, curve end
const SLEEP = 0.8, RAILTOP = SLEEP + 1.6, YMAX = 1.0, YSTAR = R0 * (G / RC) / GAMMA;           // sideways drift limits (flange) and the cone's self-found offset
const pathP = s => s <= S0 ? [0, s] : (s <= S1 ? [RC * (1 - Math.cos((s - S0) / RC)), S0 + RC * Math.sin((s - S0) / RC)] : [RC * (1 - Math.cos(ARC)) + (s - S1) * Math.sin(ARC), S0 + RC * Math.sin(ARC) + (s - S1) * Math.cos(ARC)]);
const pathTh = s => s <= S0 ? 0 : (s <= S1 ? (s - S0) / RC : ARC);
const leftV = th => [-Math.cos(th), Math.sin(th)];

// state of the wheelset at time t
const T_ENTER = S0 / SPEED, T_EXIT = S1 / SPEED;
function gammaAt(t) {
  const out = ss(seg(t, S[1] + 0.5, S[1] + 1.7)), back = ss(seg(t, S[5] + 0.15, S[5] + 1.85));
  return GAMMA * (1 - out + back);
}
const T_FIX = S[5] + 0.85;
function lateralAt(t) {
  if (t < T_ENTER + 0.2) return 0;
  if (t < T_FIX) return YMAX * ss(seg(t, T_ENTER + 0.3, T_ENTER + 2.8));           // flat wheels: the axle runs out until the flange meets the rail
  if (t < T_EXIT) { const u = t - T_FIX; return YSTAR + (YMAX - YSTAR) * Math.exp(-u / 0.9) * Math.cos(2.3 * u); }   // with the slope: it finds its own offset
  const u = t - T_EXIT; return YSTAR * Math.exp(-u / 1.15) * Math.cos(2.1 * u);   // straight again: it centres itself
}
const skidAt = t => (t > T_ENTER + 1.6 && t < S[5] + 0.3) ? clamp(lateralAt(t) / YMAX) : 0;

// ───────────── renderer, camera, light ─────────────
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(PR); renderer.setSize(W, H);
renderer.setClearColor(new THREE.Color(PAL.paper), 1);
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, W / H, 1, 2400);
const LIGHT = new THREE.Vector3(-0.55, 1.0, 0.45).normalize();
const lightView = { value: new THREE.Vector3() };

// soft cel + dye front (the library's material, trimmed: no section cuts in this film)
const VS = `varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(normalMatrix * normal); vec4 wp = modelMatrix * vec4(position, 1.); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
const FS = `
  uniform vec3 colA, colB, Ld, O; uniform float R;
  varying vec3 vN; varying vec3 vW;
  vec3 cel(vec3 col, float d){
    float lit = smoothstep(0.02, 0.30, d);
    float deep = smoothstep(-0.55, -0.05, d);
    vec3 shade = col * vec3(.80, .80, .86) * mix(.90, 1., deep);
    vec3 c = mix(shade, col, lit);
    return mix(c, min(col * 1.04 + .015, vec3(1.)), smoothstep(.85, .97, d) * .6);
  }
  void main(){
    float dd = distance(vW, O);
    float k = 1. - smoothstep(R - .5, R + .5, dd);
    float rim = smoothstep(R - 5., R - .4, dd) * k;
    vec3 col = mix(colA, colB, k);
    col = mix(col, min(colB * 1.10 + .10, vec3(1.)), rim * .55);
    vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
    gl_FragColor = vec4(cel(col, dot(n, Ld)), 1.);
  }`;
const dyeU = {};
function dye(g, hexB, hexA = PAL.neutral) { if (!dyeU[g]) dyeU[g] = { colA: { value: new THREE.Color(hexA) }, colB: { value: new THREE.Color(hexB || hexA) }, O: { value: new THREE.Vector3() }, R: { value: -1 } }; return dyeU[g]; }
const parts = [];
function mesh(geo, g, hexB, hexA, parent = scene) {
  const u = dye(g, hexB, hexA);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { ...u, Ld: lightView }, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide }));
  m.userData.nm = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });
  parent.add(m); parts.push(m); return m;
}

// ───────────── track: rails swept along the path, sleepers merged ─────────────
const P_LO = -460, P_HI = 760;
function sweep(prof, off, ds = 2) {
  const pos = [], rings = [];
  for (let s = P_LO; s <= P_HI + 1e-6; s += ds) {
    const p = pathP(s), l = leftV(pathTh(s)), ring = [];
    for (const [lat, h] of prof) ring.push([p[0] + l[0] * (off + lat), SLEEP + h, p[1] + l[1] * (off + lat)]);
    rings.push(ring);
  }
  const n = prof.length;
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) {
    const a = rings[i][j], b = rings[i][(j + 1) % n], c = rings[i + 1][j], d = rings[i + 1][(j + 1) % n];
    pos.push(...a, ...b, ...c, ...b, ...d, ...c);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
const RAIL = [[-1.3, 0], [1.3, 0], [1.3, .4], [.35, .4], [.35, 1.0], [.8, 1.0], [.8, 1.6], [-.8, 1.6], [-.8, 1.0], [-.35, 1.0], [-.35, .4], [-1.3, .4]];
mesh(sweep(RAIL, +G), 'railOut', PAL.accent, PAL.neutral);     // outer (left) rail: takes the accent when the film compares lengths
mesh(sweep(RAIL, -G), 'railIn', PAL.neutral, PAL.neutral);
{
  const boxes = [];
  for (let s = P_LO; s <= P_HI; s += 3.4) {
    const p = pathP(s), th = pathTh(s), b = new THREE.BoxGeometry(2 * G + 6.5, SLEEP, 1.2).toNonIndexed();
    const m = new THREE.Matrix4().makeRotationY(Math.PI + th); m.setPosition(p[0], SLEEP / 2, p[1]); b.applyMatrix4(m); boxes.push(b);
  }
  const g = mergeGeometries(boxes); g.computeVertexNormals(); mesh(g, 'sleep', PAL.dark, PAL.dark);
}
{ const gr = new THREE.PlaneGeometry(3000, 3000); gr.rotateX(-Math.PI / 2); gr.translate(60, -0.05, 100); mesh(gr, 'ground', PAL.paper, PAL.paper); }

// ───────────── two wheelsets (lead is the one we study; trail completes the wagon) + the wagon body ─────────────
const cylX = (r1, r2, h, n = 96) => { const g = new THREE.CylinderGeometry(r1, r2, h, n); g.rotateZ(-Math.PI / 2); return g; };   // axis along +x; r1 at +x end
const AXH = 3.4;
function makeSet() {
  const yaw = new THREE.Group(), roll = new THREE.Group(); scene.add(yaw); yaw.add(roll);
  mesh(cylX(0.7, 0.7, 2 * (G + AXH), 40), 'axle', PAL.trans, PAL.neutral, roll);
  for (const sx of [-1, 1]) { const j = mesh(new THREE.BoxGeometry(2.2, 2.6, 2.6), 'jbox', PAL.power, PAL.neutral, roll); j.position.x = sx * (G + AXH); }
  const spin = {}, treads = {}, flanges = {};
  for (const sx of [-1, 1]) {
    const sp = new THREE.Group(); sp.position.x = sx * G; roll.add(sp); spin[sx] = sp;
    const hub = mesh(cylX(1.5, 1.5, 3.6, 40), 'wheel', PAL.neutral, PAL.neutral, sp); hub.position.x = sx * 1.3;
    flanges[sx] = mesh(cylX(1, 1, 0.6, 96), 'flange', PAL.neutral, PAL.neutral, sp);
    treads[sx] = mesh(cylX(1, 1, 3.2, 96), 'tread', PAL.reg, PAL.neutral, sp);
    const m1 = mesh(new THREE.BoxGeometry(0.5, 0.5, 3.4), 'mark', PAL.dark, PAL.dark, sp); m1.position.set(sx * 1.55, 2.9, 0);
    const m2 = mesh(new THREE.BoxGeometry(0.5, 3.4, 0.5), 'mark', PAL.dark, PAL.dark, sp); m2.position.set(sx * 1.55, 0, 2.9);
  }
  return { yaw, roll, spin, treads, flanges };
}
const SET_S = [0, 82, 113, 195, 226, 308];               // each set's distance behind the lead set (two per car)
const SETS = SET_S.map(() => makeSet()), WB = 82;
let lastGam = -1;
function shapeTreads(gam) {
  if (Math.abs(gam - lastGam) < 1e-5) return; lastGam = gam;
  const rIn = R0 + gam * 1.8, rOut = R0 - gam * 1.4;
  for (const W_ of SETS) for (const sx of [-1, 1]) {
    W_.treads[sx].geometry.dispose(); const tg = cylX(sx > 0 ? rOut : rIn, sx > 0 ? rIn : rOut, 3.2); tg.translate(sx * (-0.2), 0, 0); W_.treads[sx].geometry = tg;
    W_.flanges[sx].geometry.dispose(); const fg = cylX(sx > 0 ? rIn + 0.25 : rIn + 0.5, sx > 0 ? rIn + 0.5 : rIn + 0.25, 0.6); fg.translate(sx * (-2.1), 0, 0); W_.flanges[sx].geometry = fg;
  }
}
// the train: three cars (nose · middle · tail) lofted from a rounded section; livery painted by a shader in the car's own coordinates
const TRAIN = new THREE.Group(); scene.add(TRAIN);
const CAR_L = 67, CAR_W = 24, CAR_H = 20, NOSE_L = 24, CAR_K = 1.65;   // drawn at CAR_K scale: real proportions against the wheels
const LVS = `varying vec3 vN; varying vec3 vL; void main(){ vN = normalize(normalMatrix * normal); vL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const LFS = `
  uniform vec3 Ld; uniform float uDir, uHalf, uLn, uH, uW;
  varying vec3 vN; varying vec3 vL;
  vec3 cel(vec3 col, float d){
    float lit = smoothstep(0.02, 0.30, d); float deep = smoothstep(-0.55, -0.05, d);
    vec3 shade = col * vec3(.80, .80, .86) * mix(.90, 1., deep); vec3 c = mix(shade, col, lit);
    return mix(c, min(col * 1.04 + .015, vec3(1.)), smoothstep(.85, .97, d) * .6);
  }
  void main(){
    vec3 white = vec3(.972,.968,.955), skirt = vec3(.40,.42,.46), blue = vec3(.19,.37,.70), red = vec3(.91,.28,.16), glass = vec3(.15,.19,.24), roof = vec3(.84,.85,.87), lamp = vec3(1.,.95,.80);
    float y = vL.y, ax = abs(vL.x);
    float u = uDir == 0. ? 0. : clamp((vL.z * uDir - uHalf) / uLn, 0., 1.);
    float top = uH * (1. - .80 * pow(u, 1.5));
    float wid = uW * .5 * (1. - .42 * pow(u, 2.4));
    vec3 c = white;
    if (y < 1.6) c = skirt;
    else if (y > 3.0 && y < 5.0) c = blue;
    else if (y > 5.6 && y < 6.3) c = red;
    if (u < .01) {
      if (y > uH - 1.0) c = roof;
      if (y > 9.6 && y < 14.4 && ax > uW * .5 - 1.5) {
        float zz = vL.z + 300.; float f = fract(zz / 6.4);
        float door = step(uHalf - 7.5, abs(vL.z)) * step(abs(vL.z), uHalf - 3.5);
        c = door > .5 ? white : (f < .2 ? white : glass);
      }
      float dz = abs(abs(vL.z) - (uHalf - 5.5));
      if (ax > uW * .5 - 1.5 && y > 2.2 && y < 15.4 && dz > 1.9 && dz < 2.3) c = glass;   // door seams
    } else {
      float yl = mix(.56, .40, u) * uH;
      if (y > yl) c = blue;
      if (u > .10 && u < .62 && y > yl + 1.1 && y < top - 1.3) c = glass;               // windscreen
      if (u > .70 && u < .84 && y > .20 * uH && y < .30 * uH && ax > .35 * wid) c = lamp;   // headlamps
    }
    vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
    gl_FragColor = vec4(cel(c, dot(n, Ld)), 1.);
  }`;
function carGeo(nose) {        // nose: +1 nose at +z, −1 nose at −z, 0 plain
  const K = 56, st = [], half = CAR_L / 2;
  const sec = u => { const sh = u > .86 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - .86) / .14, 2))) : 1;
    const top = CAR_H * (1 - .80 * Math.pow(u, 1.5)), bot = .10 * CAR_H * u * u, w = CAR_W / 2 * (1 - .42 * Math.pow(u, 2.4));
    return { w: w * sh + .001, cy: (top + bot) / 2, hh: (top - bot) / 2 * sh + .001, n: 4 - 1.6 * u }; };
  if (nose < 0) for (let i = 28; i >= 1; i--) st.push([-(half + NOSE_L * i / 28), sec(i / 28)]);
  st.push([-half, sec(0)]); for (let z = -half + 7; z < half; z += 7) st.push([z, sec(0)]); st.push([half, sec(0)]);
  if (nose > 0) for (let i = 1; i <= 28; i++) st.push([half + NOSE_L * i / 28, sec(i / 28)]);
  const pos = [], idx = [];
  const ring = ([z, q]) => { for (let k = 0; k < K; k++) { const th = 2 * Math.PI * k / K, c = Math.cos(th), s = Math.sin(th);
    pos.push(q.w * Math.sign(c) * Math.pow(Math.abs(c), 2 / q.n), q.cy + q.hh * Math.sign(s) * Math.pow(Math.abs(s), 2 / q.n), z); } };
  st.forEach(ring);
  for (let i = 0; i < st.length - 1; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K, c2 = a + K, d = b + K; idx.push(a, c2, b, b, c2, d); }
  const cap = (z, q, flip) => { const base = pos.length / 3; ring([z, q]); pos.push(0, q.cy, z); const ctr = base + K;
    for (let k = 0; k < K; k++) { const a = base + k, b = base + (k + 1) % K; flip ? idx.push(ctr, b, a) : idx.push(ctr, a, b); } };
  if (nose <= 0 && !(nose < 0)) {} 
  if (nose >= 0) cap(-half, sec(0), true);
  if (nose <= 0) cap(half, sec(0), false);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const CARS = [];
[1, 0, -1].forEach((nose, k) => {
  const yawG = new THREE.Group(), rollG = new THREE.Group(); TRAIN.add(yawG); yawG.add(rollG); rollG.scale.setScalar(CAR_K);
  const m = new THREE.Mesh(carGeo(nose), new THREE.ShaderMaterial({ uniforms: { Ld: lightView, uDir: { value: nose }, uHalf: { value: CAR_L / 2 }, uLn: { value: NOSE_L }, uH: { value: CAR_H }, uW: { value: CAR_W } }, vertexShader: LVS, fragmentShader: LFS, side: THREE.DoubleSide }));
  m.userData.nm = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide }); rollG.add(m); parts.push(m);
  if (k < 2) { const gw = mesh(new THREE.BoxGeometry(CAR_W * .72, CAR_H * .78, 2.6), 'gang', PAL.ink, PAL.ink, rollG); gw.position.set(0, CAR_H * .42, -CAR_L / 2 - 1.2); }
  CARS.push({ yawG, rollG, front: k * 2, rear: k * 2 + 1 });
});
// contact marker (a small accent block where the outer wheel meets the rail)
const skidMark = mesh(new THREE.BoxGeometry(1.6, 1.0, 3.2), 'skid', PAL.accent, PAL.accent);

// ───────────── shots: each holds one idea; hard cuts between them ─────────────
const C = (az, el, d, ty, lead, lat = 0) => ({ az, el, d, ty, lead, lat });
const HERO = C(142, 8, 640, 28, -5);
const SH = [
  [0, S[1], HERO, C(139, 9, 590, 28, -5)],                                  // A  the whole wagon: the hook
  [S[1], S[2], C(28, 22, 122, 4, 0), C(22, 30, 116, 4, 2)],                 // B  the body lifts off; the cone flattens
  [S[2], S[3], C(74, 8, 64, 6, 0), C(62, 11, 58, 6, 0)],                    // C  low on the axle
  [S[3], S[4], C(0, 84, 185, 3, 12), C(4, 86, 168, 3, 14)],                 // D  overhead: two rail lengths
  [S[4], S[5], C(-42, 15, 50, 3, 0, 7), C(-30, 20, 44, 3, 0, 7)],           // E  close on the skidding contact
  [S[5], S[6], C(148, 10, 64, 5, 0), C(160, 10, 58, 5, 0)],                 // F1 the slope comes back
  [S[6], S[6] + 3.6, C(180, 7, 82, 5, 0), C(180, 9, 76, 5, 0)],             // F2 head-on: two radii
  [S[6] + 3.6, S[7], C(28, 56, 124, 3, 6), C(36, 50, 114, 3, 6)],           // F3 the numbers agree
  [S[7], S[8], C(8, 80, 150, 3, 4), C(10, 78, 138, 3, 4)],                // G  straight again: it centres
  [S[8], S[9], C(-140, 8, 660, 28, -25), C(-134, 10, 600, 28, -25)],           // H  the wagon lands, a gentle sway
  [S[9], END, C(148, 7, 710, 28, -5), HERO],                                // I  back to the first frame
];
const CK = ['az', 'el', 'd', 'ty', 'lead', 'lat'];
function camKey(t) {
  const sh = SH.find(x => t < x[1]) || SH[SH.length - 1], u = seg(t, sh[0], sh[1]), e = sh === SH[SH.length - 1] ? ss(u) : u * (2 - u) * 0.5 + u * 0.5;
  const o = {}; for (const f of CK) o[f] = sh[2][f] + (sh[3][f] - sh[2][f]) * e; return o;
}
const SHOT_T = SH.map(x => x[0]).slice(1);

// ───────────── overlay: title, labels with leaders, slider, subtitles, stamp, title block ─────────────
const ov = document.getElementById('ov'), svg = document.getElementById('lines');
const mk = (css, html = '') => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;' + css; d.innerHTML = html; ov.appendChild(d); return d; };
const title = mk('left:70px;top:112px;width:940px;font-weight:700;font-size:94px;line-height:1.03;letter-spacing:-1px', 'WHY ARE TRAIN<br>WHEELS CONES?');
const rule = mk('left:70px;top:372px;height:3px;background:#25282D;width:0');
const block = mk('left:70px;top:1796px;font-family:"Plex Mono";font-size:21px;letter-spacing:1px;color:#25282D;border:2px solid #25282D;padding:6px 12px', 'CUT QUARTER · DWG 001');
const sub = mk('left:60px;width:900px;top:1368px;text-align:center;font-weight:800;font-size:76px;line-height:1.05;letter-spacing:.5px;color:#25282D;text-shadow:0 0 14px #F3F0EA,0 0 8px #F3F0EA,0 0 4px #F3F0EA');
const stamp = mk('left:520px;top:1190px;font-weight:900;font-size:62px;letter-spacing:3px;color:#E8472A;border:9px solid #E8472A;padding:6px 24px;opacity:0;transform-origin:50% 50%', "THAT'S WHY");
const slider = mk('left:70px;top:1262px;width:940px;height:96px;opacity:0',
  `<div style="font-family:'Plex Mono';font-size:22px;letter-spacing:1.5px;color:#7A756D">FIG. 2 · TREAD SLOPE (SHOWN EXAGGERATED)</div>
   <div style="position:absolute;left:0;top:44px;width:760px;height:6px;background:#DDD8CF;border-radius:3px"></div>
   <div id="fill" style="position:absolute;left:0;top:44px;height:6px;background:#8A97D4;border-radius:3px"></div>
   <div id="knob" style="position:absolute;top:30px;width:34px;height:34px;border-radius:17px;background:#E8472A"></div>
   <div id="val" style="position:absolute;left:790px;top:24px;font-weight:800;font-size:44px;font-family:Inter"></div>`);
const knob = slider.querySelector('#knob'), fill = slider.querySelector('#fill'), val = slider.querySelector('#val');
const big = mk('left:70px;top:430px;width:940px;text-align:center;font-weight:800;font-size:118px;letter-spacing:-2px;color:#E8472A;opacity:0');

const LABELS = [];   // {id, t0, t1, name, line, col, anchor:()=>[x,y,z], dx, dy, w}
const L = (id, t0, t1, name, line, col, anchor, dx, dy, w = 420) => {
  const el = mk(`width:${w}px;opacity:0;background:rgba(243,240,234,.88);padding:8px 12px;box-sizing:border-box`, `<div style="font-weight:700;font-size:44px;line-height:1.05;color:${col}">${name}</div><div style="font-family:'Plex Mono';font-size:24px;letter-spacing:.5px;color:#4A463F;margin-top:4px">${line}</div>`);
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 9); dot.setAttribute('fill', col); svg.appendChild(dot);
  const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('stroke', col); ln.setAttribute('stroke-width', 3); svg.appendChild(ln);
  LABELS.push({ id, t0, t1, el, dot, ln, anchor, dx, dy, w });
};
const dashed = [];
const DL = (a, b, col, t0, t1) => { const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('stroke', col); ln.setAttribute('stroke-width', 5); ln.setAttribute('stroke-dasharray', '14 10'); svg.appendChild(ln); dashed.push({ ln, a, b, t0, t1 }); };

// world points of the wheelset (set in frame())
const ST = { s: 0, th: 0, y: 0, p: [0, 0], l: [-1, 0], axH: RAILTOP + R0, gam: GAMMA };
const wp = (lat, h, along = 0) => { const hv = [Math.sin(ST.th), Math.cos(ST.th)]; return [ST.p[0] + ST.l[0] * lat + hv[0] * along, h, ST.p[1] + ST.l[1] * lat + hv[1] * along]; };
// (rail points sit on the path at the wheelset: contact at lateral ±G)
const outerContact = () => wp(G, RAILTOP), innerContact = () => wp(-G, RAILTOP);
const outerWheelCtr = () => wp(ST.y + G, ST.axH), innerWheelCtr = () => wp(ST.y - G, ST.axH);
const axleMid = () => wp(ST.y, ST.axH);
const treadPt = () => wp(ST.y + G - 0.2, ST.axH + R0 + ST.gam * 0.2);
const railAhead = (lat, ahead) => { const s2 = ST.s + ahead, p = pathP(s2), l = leftV(pathTh(s2)); return [p[0] + l[0] * lat, RAILTOP, p[1] + l[1] * lat]; };

L('slope', S[1] + 1.2, S[2] - 0.1, 'Tread slope', 'the control: a cone, not a cylinder', PAL.reg, treadPt, -440, 150, 470);
L('axle', S[2] + 0.4, S[3] - 0.1, 'One axle', 'both wheels turn the same angle', '#4F8C7A', axleMid, -180, -300, 420);
L('outer', S[3] + 0.5, S[4] - 0.1, 'Outer rail', '157 units per radian', PAL.accent, () => railAhead(G, 22), -440, 60, 400);
L('inner', S[3] + 1.2, S[4] - 0.1, 'Inner rail', '143 units per radian', PAL.grey, () => railAhead(-G, 22), 30, 220, 400);
L('skid', S[4] + 0.6, S[5] - 0.1, 'Skidding', 'the wheel turns less than the rail needs', PAL.accent, outerContact, -420, -330, 470);
L('rout', S[6] + 0.6, S[6] + 3.5, 'Larger radius', '5.23 on the outer wheel', PAL.accent, () => wp(ST.y + G + 1.2, ST.axH - 2.2), -450, 170, 440);
L('rin', S[6] + 1.2, S[6] + 3.5, 'Smaller radius', '4.77 on the inner wheel', PAL.grey, () => wp(ST.y - G - 1.2, ST.axH - 2.2), 40, 230, 440);
L('cen', S[7] + 0.6, S[8] - 0.1, 'Centres itself', 'the slope pushes it back', '#4F8C7A', axleMid, 40, -420, 470);
DL(outerWheelCtr, outerContact, PAL.accent, S[6] + 0.4, S[6] + 3.5);
DL(innerWheelCtr, innerContact, PAL.grey, S[6] + 0.4, S[6] + 3.5);

// subtitles: 2–4 word chunks
const SUBS = []; TXT.forEach((t, i) => {
  const w = t.split(/\s+/), groups = []; let cur = [];
  w.forEach(x => { cur.push(x); if (/[.,?]$/.test(x) || cur.length >= 4) { groups.push(cur); cur = []; } }); if (cur.length) groups.push(cur);
  let c = 0; groups.forEach(g => { SUBS.push({ i, t: g.join(' ').replace(/[.,?]+$/, ''), a: S[i] + DUR[i] * c / w.length, b: S[i] + DUR[i] * (c + g.length) / w.length }); c += g.length; });
});

const scr = pt => { const v = new THREE.Vector3(pt[0], pt[1], pt[2]).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const fade = (t, a, b, f = 0.25) => ss(seg(t, a, a + f)) * (1 - ss(seg(t, b - f, b)));

// ───────────── one frame ─────────────
function placeSet(W_, t, sAt, y, gam) {
  const th = pathTh(sAt), p = pathP(sAt), l = leftV(th);
  const rOut = R0 + gam * y, rIn = R0 - gam * y, ax = RAILTOP + (rOut + rIn) / 2;
  W_.yaw.position.set(p[0] + l[0] * y, ax, p[1] + l[1] * y); W_.yaw.rotation.y = Math.PI + th;
  W_.roll.rotation.z = Math.asin(clamp((rOut - rIn) / (2 * G), -.3, .3));
  for (const sx of [-1, 1]) W_.spin[sx].rotation.x = -sAt / R0;
  return { th, p, l, ax };
}
function frame(t) {
  const tv = t >= S[9] ? t - END : t;   // last shot: the train approaches again, so the final frame meets frame 0 exactly
  const s = SPEED * tv, y = lateralAt(tv), gam = gammaAt(tv);
  shapeTreads(gam);
  const A = placeSet(SETS[0], t, s, y, gam);
  for (let i = 1; i < SETS.length; i++) placeSet(SETS[i], t, s - SET_S[i], lateralAt(tv - SET_S[i] / SPEED), gam);
  Object.assign(ST, { s, th: A.th, p: A.p, l: A.l, y, gam, axH: A.ax });
  // the train: each car sits on its two sets; lifts away in shot B, lands in shot H with a small settle, sways after
  {
    const up = ss(seg(t, S[1] + 0.25, S[1] + 1.35)) * (t < S[8] ? 1 : 0), dn = t >= S[8] ? 1 - eo(seg(t, S[8] + 0.05, S[8] + 0.8)) : 0;
    const bounce = t > S[8] + 0.8 ? 0.5 * Math.exp(-(t - S[8] - 0.8) * 7) * Math.sin((t - S[8] - 0.8) * 30) : 0;
    const lift = 420 * Math.pow(Math.max(up, dn), 1.6) + bounce;
    TRAIN.visible = lift < 360;
    const sway = t > S[8] ? deg(1.2) * Math.sin((t - S[8]) * 2 * Math.PI * 0.6) * Math.exp(-(t - S[8]) * 0.35) * clamp((t - S[8] - 0.7) / 0.6) * (1 - ss(seg(t, S[9], END - 0.3))) : 0;
    for (const c of CARS) {
      const a = SETS[c.front].yaw.position, b = SETS[c.rear].yaw.position;
      c.yawG.position.set((a.x + b.x) / 2, RAILTOP + 2 * R0 + 1.4 + lift, (a.z + b.z) / 2); c.yawG.rotation.y = Math.atan2(a.x - b.x, a.z - b.z);
      c.rollG.rotation.z = sway;
    }
  }
  const sk = skidAt(t);
  { const c = outerContact(); skidMark.position.set(c[0], RAILTOP + 0.45, c[2]); skidMark.rotation.y = Math.PI + A.th; skidMark.visible = sk > 0.05 && t > S[4] && t < S[5]; skidMark.scale.setScalar(.6 + .4 * Math.abs(Math.sin(t * 38)) * sk + .2); }
  // dye fronts; the last shot cuts the colour back to neutral so the loop meets frame 0
  const reset = t >= S[9];
  const front = (g, o, t0, dur, rmax) => { const u = dyeU[g]; u.O.value.set(o[0], o[1], o[2]); u.R.value = (t < t0 || reset) ? -1 : (t >= t0 + dur ? 1e4 : rmax * eo(seg(t, t0, t0 + dur)) + .05); };
  front('tread', treadPt(), -2, 0.5, 1e4); dyeU.tread.R.value = 1e4;
  front('jbox', axleMid(), -2, 0.5, 1e4); dyeU.jbox.R.value = 1e4;
  front('axle', axleMid(), S[2] + 0.3, 1.0, 22);
  front('railOut', outerContact(), S[3] + 0.4, 1.6, 120);
  dyeU.skid.R.value = 1e4;
  // camera
  const c = camKey(t), el = deg(c.el), psi = A.th + deg(c.az), th = A.th, l = A.l, p = A.p;
  const tgt = [p[0] + Math.sin(th) * c.lead + l[0] * (y + c.lat), c.ty + 2.4, p[1] + Math.cos(th) * c.lead + l[1] * (y + c.lat)];
  camera.position.set(tgt[0] - Math.sin(psi) * c.d * Math.cos(el), tgt[1] + c.d * Math.sin(el), tgt[2] - Math.cos(psi) * c.d * Math.cos(el));
  camera.up.set(0, 1, 0); if (c.el > 80) camera.up.set(Math.sin(th), 0, Math.cos(th));
  camera.lookAt(tgt[0], tgt[1], tgt[2]); camera.setViewOffset(W, H, 0, 170, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  lightView.value.copy(LIGHT).transformDirection(camera.matrixWorldInverse);
  post.render();
  // overlay
  rule.style.width = (940 * ss(seg(t, 0.1, 1.0)) * (1 - ss(seg(t, END - 0.5, END)))) + 'px';
  for (const b of LABELS) {
    const a = fade(t, b.t0, b.t1, 0.1);
    b.el.style.opacity = a; b.dot.setAttribute('opacity', a); b.ln.setAttribute('opacity', a);
    if (a <= 0.001) continue;
    const [x, yy] = scr(b.anchor()); const bx = clamp(x + b.dx, 50, W - 50 - b.w), by = clamp(yy + b.dy, 420, 1180);
    b.el.style.left = bx + 'px'; b.el.style.top = by + 'px';
    b.dot.setAttribute('cx', x); b.dot.setAttribute('cy', yy);
    b.ln.setAttribute('x1', x); b.ln.setAttribute('y1', yy); b.ln.setAttribute('x2', bx + (x < bx + b.w / 2 ? 20 : b.w - 30)); b.ln.setAttribute('y2', by + (yy < by ? 10 : 60));
  }
  for (const d of dashed) { const a = fade(t, d.t0, d.t1, 0.1); d.ln.setAttribute('opacity', a); if (a > .001) { const A2 = scr(d.a()), B2 = scr(d.b()); d.ln.setAttribute('x1', A2[0]); d.ln.setAttribute('y1', A2[1]); d.ln.setAttribute('x2', B2[0]); d.ln.setAttribute('y2', B2[1]); } }
  const sa = (t >= S[1] + 0.9 && t < S[2]) || (t >= S[5] && t < S[6] + 3.6) ? 1 : 0; slider.style.opacity = sa;
  const gk = gam / GAMMA; knob.style.left = (760 * gk - 17) + 'px'; fill.style.width = (760 * gk) + 'px'; val.textContent = gam.toFixed(2);
  const ba = (t >= S[6] + 3.8 && t < S[7]) ? 1 : 0; big.style.opacity = ba; big.innerHTML = ba ? `1.10 = 1.10<div style="font-size:30px;font-weight:600;color:#4A463F;letter-spacing:0;margin-top:-4px;font-family:'Plex Mono'">RADIUS RATIO = RAIL RATIO</div>` : '';
  const sb = t < S[1] - 0.1 ? null : SUBS.find(x => t >= x.a && t < x.b);
  sub.textContent = sb ? sb.t.toUpperCase() : ''; sub.style.opacity = sb ? 1 : 0;
  const st = t < END - 0.45 ? ss(seg(t, S[9] + 0.15, S[9] + 0.35)) : 0; stamp.style.opacity = st; stamp.style.transform = `rotate(-9deg) scale(${1.5 - 0.5 * st})`;
}

const post = makeOutline(renderer, scene, camera, W * PR, H * PR, PAL, parts);
window.render = t => frame(t);
window.TEXTS = () => [];
// sound events for the mixer
{ const ev = [];
  for (let s = 0; s < SPEED * END; s += 12) ev.push({ t: +(s / SPEED).toFixed(3), type: 'joint' });
  SHOT_T.forEach(t => ev.push({ t: +t.toFixed(3), type: 'cut' }));
  ev.push({ t: +(S[1] + 0.25).toFixed(3), type: 'lift' }, { t: +(S[8] + 0.72).toFixed(3), type: 'land' });
  ev.push({ t: +(T_ENTER + 1.6).toFixed(3), type: 'grind', t1: +(S[5] + 0.2).toFixed(3) }, { t: +(T_FIX + 2.2).toFixed(3), type: 'settle' }, { t: +(S[9] + 0.15).toFixed(3), type: 'stamp' });
  window.EV = ev; window.S = S; }
frame(0);
document.fonts.ready.then(() => { window.READY = true; });
