// Why one dead bulb no longer kills the string — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import * as THREE from 'three';
import { makeOutline } from './film-outline.js';
THREE.ColorManagement.enabled = false;
const W = innerWidth, H = innerHeight, PR = 1.5;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = u => u * u * (3 - 2 * u);
const eo = u => 1 - Math.pow(1 - u, 3);
const deg = d => d * Math.PI / 180;
const PAL = { paper: '#F3F0EA', neutral: '#DDD8CF', ink: '#25282D', grey: '#7A756D', power: '#E6B94F', trans: '#79B09F', reg: '#8A97D4', accent: '#E8472A', dark: '#B9B3A8' };
const DUR = [4.49, 4.629, 3.824, 4.513, 4.104, 4.166, 3.465, 2.695, 3.989, 2.437];
const TXT = ["One dead bulb used to kill a whole string of lights. Why doesn't it now?", "The bulbs sit in one loop, one after another. Current has a single path.", "Break one filament, and the loop opens. Every bulb goes dark.", "So each bulb hides a tiny rescue wire, wrapped around its two posts.", "It has a thin coating, so while the filament works, current ignores it.", "When the filament snaps, the full line voltage lands on that coating.", "The coating breaks down, and the wire takes over the job.", "The loop closes again. The rest keep glowing.", "Each bulb left works a little harder, so swap the dead one soon.", "That's the hidden wire in your Christmas lights."];
const S = []; { let t = 0.1; DUR.forEach(d => { S.push(t); t += d + 0.1; }); }
const END = S[9] + DUR[9] + 0.35;
window.DUR = END;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(PR); renderer.setSize(W, H);
renderer.setClearColor(new THREE.Color(PAL.paper), 1);
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, W / H, 1, 3000);
const LIGHT = new THREE.Vector3(-0.45, 0.8, 0.9).normalize();
const lightView = { value: new THREE.Vector3() };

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

const setCol = (g, hex) => { const u = dyeU[g]; u.colA.value.set(hex); u.colB.value.set(hex); u.R.value = -1; };
const cylY = (r, h, n = 32) => new THREE.CylinderGeometry(r, r, h, n);
const tube = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), 240, r, 10, false);
const V = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]];

// ───────────── the loop: a wreath of eight bulbs on one wire ─────────────
const RR = 62, NB = 8, A0 = -72, A1 = 252, BROKEN = 3;
const angK = k => A0 + (A1 - A0) * (k + 0.5) / NB;
const ringPt = a => [RR * Math.cos(deg(a)), RR * Math.sin(deg(a)), 0];
const wirePts = []; for (let a = A0; a <= A1 + 1e-6; a += 4) wirePts.push(ringPt(a));
const PLUG = [0, -RR - 13, 0];
mesh(tube(wirePts, 0.9), 'wire', PAL.trans, PAL.trans);
mesh(tube([ringPt(A0), [14, -RR - 4, 0], [11, -RR - 11, 0]], 0.9), 'wire', PAL.trans, PAL.trans);
mesh(tube([ringPt(A1), [-14, -RR - 4, 0], [-11, -RR - 11, 0]], 0.9), 'wire', PAL.trans, PAL.trans);
mesh(new THREE.BoxGeometry(30, 14, 7), 'plug', PAL.neutral, PAL.neutral).position.set(...PLUG);
for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(2.4, 9, 1.4), 'prong', PAL.dark, PAL.dark).position.set(sx * 7, PLUG[1] - 11, 0);
const BCOL = ['#D9473B', '#3E9B5E', '#3F74C4', '#E7B93A', '#D9473B', '#3E9B5E', '#3F74C4', '#E7B93A'];
const OFFCOL = '#CFCABF';
const bulbs = [];
for (let k = 0; k < NB; k++) {
  const a = angK(k), g = new THREE.Group(); g.position.set(...ringPt(a)); g.rotation.z = deg(a - 90); scene.add(g);
  const so = mesh(cylY(3.3, 7), 'sock' + k, PAL.neutral, PAL.neutral, g); so.position.y = 3.5;
  const gl = mesh(new THREE.SphereGeometry(5.4, 36, 24), 'bulb' + k, BCOL[k], BCOL[k], g); gl.scale.set(1, 1.55, 1); gl.position.y = 7 + 7;
  bulbs.push({ g, gl, k });
}
// current: yellow dots that travel the whole loop through the plug
const LOOP = [[11, -RR - 11, 0], [14, -RR - 4, 0], ...wirePts.slice(0, 1), ...wirePts, [-14, -RR - 4, 0], [-11, -RR - 11, 0], [11, -RR - 11, 0]];
const cum = [0]; for (let i = 1; i < LOOP.length; i++) { const d = V(LOOP[i - 1], LOOP[i]); cum.push(cum[i - 1] + Math.hypot(...d)); }
const LLEN = cum[cum.length - 1];
function loopAt(s) { s = ((s % LLEN) + LLEN) % LLEN; let i = 1; while (cum[i] < s) i++; const u = (s - cum[i - 1]) / (cum[i] - cum[i - 1]); return LOOP[i - 1].map((v, j) => v + (LOOP[i][j] - v) * u); }
const ND = 26, dots = [];
for (let i = 0; i < ND; i++) { const m = mesh(new THREE.SphereGeometry(1.9, 14, 10), 'dot', PAL.power, PAL.power); dots.push(m); }
// ───────────── the cutaway bulb (macro) ─────────────
const M = [700, 0, 0];
const mg = new THREE.Group(); mg.position.set(...M); scene.add(mg);
{ const gl = mesh(new THREE.SphereGeometry(14, 56, 36, Math.PI, Math.PI), 'mglass', '#E3E6E8', '#E3E6E8', mg); gl.scale.set(1, 1.4, 1); gl.position.y = 4; }
mesh(cylY(9, 14, 40), 'msock', PAL.neutral, PAL.neutral, mg).position.y = -23;
for (const sx of [-1, 1]) { const p = mesh(cylY(0.9, 34, 16), 'mpost', PAL.trans, PAL.trans, mg); p.position.set(sx * 4.6, -9, 0); }
for (const sx of [-1, 1]) { const w = mesh(cylY(0.9, 12, 16), 'mlead', PAL.trans, PAL.trans, mg); w.position.set(sx * 4.6, -36, 0); }
const FIL_Y = 8;
const filL = mesh(new THREE.BoxGeometry(4.6, 0.9, 0.9), 'filL', PAL.power, PAL.power, mg); filL.position.set(-2.3, FIL_Y, 0);
const filR = mesh(new THREE.BoxGeometry(4.6, 0.9, 0.9), 'filR', PAL.power, PAL.power, mg); filR.position.set(2.3, FIL_Y, 0);
for (let k = 0; k < 3; k++) { const t = mesh(new THREE.TorusGeometry(2.2, 0.5, 10, 28), 'coil', PAL.reg, PAL.reg, mg); t.rotation.x = Math.PI / 2; t.position.set(-4.6, -6 + k * 1.6, 0); }
mesh(new THREE.BoxGeometry(6.2, 0.7, 0.7), 'bar', PAL.reg, PAL.reg, mg).position.set(-1.8, -1.6, 0);
const coat = mesh(new THREE.BoxGeometry(1.5, 1.7, 1.7), 'coat', PAL.reg, PAL.reg, mg); coat.position.set(2.7, -1.6, 0);
const spark = mesh(new THREE.OctahedronGeometry(2.6, 0), 'spark', PAL.accent, PAL.accent, mg); spark.position.set(0, FIL_Y, 0);
const mdots = []; for (let i = 0; i < 14; i++) mdots.push(mesh(new THREE.SphereGeometry(0.75, 12, 8), 'mdot', PAL.power, PAL.power, mg));
const PATH_OK = [[-4.6, -40, 0], [-4.6, FIL_Y, 0], [4.6, FIL_Y, 0], [4.6, -40, 0]];
const PATH_SH = [[-4.6, -40, 0], [-4.6, -1.6, 0], [4.6, -1.6, 0], [4.6, -40, 0]];
function pathPt(P, u) { const L2 = []; let tot = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(...V(P[i - 1], P[i])); L2.push(l); tot += l; } let d = ((u % 1) + 1) % 1 * tot; for (let i = 0; i < L2.length; i++) { if (d <= L2[i]) { const f = d / L2[i]; return P[i].map((v, j) => v + (P[i + 1][j] - v) * f); } d -= L2[i]; } return P[P.length - 1]; }
const world = p => [M[0] + p[0], M[1] + p[1], M[2] + p[2]];

// ───────────── timeline of the story ─────────────
const T_SNAP = S[2] + 1.15, T_SNAP2 = S[5] + 1.35, T_BREAK = S[6] + 0.8, T_RELIT = S[7] + 0.15;
const flick = (t, a) => (t < a ? 1 : (Math.floor((t - a) * 22) % 2 === 0 && t - a < 0.2 ? 1 : 0));

// ───────────── shots: hard cuts ─────────────
const C = (az, el, d, tx, ty, tz = 0) => ({ az, el, d, tx, ty, tz });
const WIDE = C(0, 0, 930, 0, 10), MAC = (az, el, d, y = 0) => C(az, el, d, M[0], y, 0);
const SH = [
  [0, S[1], WIDE, C(0, 0, 880, 0, 10)],                       // A  the whole string: the hook
  [S[1], S[2], C(-8, 4, 420, -28, 52), C(-4, 5, 360, -28, 52)],    // B  one loop, one path
  [S[2], S[3], C(6, 0, 780, 0, 8), C(4, 0, 700, 0, 8)],            // C  a filament breaks: everything goes dark
  [S[3], S[4], MAC(28, 8, 200, 4), MAC(12, 6, 170, 4)],            // D  inside one bulb: the hidden wire
  [S[4], S[5], MAC(-6, 4, 135, 4), MAC(2, 4, 115, 3)],              // E  current ignores the coating
  [S[5], S[6], MAC(-14, 10, 105, 11), MAC(-6, 8, 90, 11)],            // F  the filament snaps
  [S[6], S[7], MAC(24, 6, 100, 3), MAC(12, 6, 85, 3)],            // G  the coating gives way
  [S[7], S[8], C(-8, 0, 800, 0, 8), C(-3, 0, 720, 0, 8)],          // H  the loop closes again
  [S[8], S[9], C(10, 6, 480, 0, 36), C(4, 4, 430, 0, 36)],         // I  the rest work a little harder
  [S[9], END, C(0, 0, 900, 0, 10), WIDE],                         // J  back to the first frame
];
const CK = ['az', 'el', 'd', 'tx', 'ty', 'tz'];
function camKey(t) {
  const sh = SH.find(x => t < x[1]) || SH[SH.length - 1], u = seg(t, sh[0], sh[1]), e = sh === SH[SH.length - 1] ? ss(u) : u * (2 - u) * 0.5 + u * 0.5;
  const o = {}; for (const f of CK) o[f] = sh[2][f] + (sh[3][f] - sh[2][f]) * e; return o;
}
const SHOT_T = SH.map(x => x[0]).slice(1);

// ───────────── overlay ─────────────
const ov = document.getElementById('ov'), svg = document.getElementById('lines');
const mk = (css, html = '') => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;' + css; d.innerHTML = html; ov.appendChild(d); return d; };
const title = mk('left:70px;top:112px;width:940px;font-weight:700;font-size:90px;line-height:1.03;letter-spacing:-1px', 'ONE DEAD BULB,<br>LIGHTS STILL ON?');
const rule = mk('left:70px;top:372px;height:3px;background:#25282D;width:0');
const block = mk('left:70px;top:1796px;font-family:"Plex Mono";font-size:21px;letter-spacing:1px;color:#25282D;border:2px solid #25282D;padding:6px 12px', 'CUT QUARTER · DWG 002');
const sub = mk('left:60px;width:900px;top:1368px;text-align:center;font-weight:800;font-size:76px;line-height:1.05;letter-spacing:.5px;color:#25282D;text-shadow:0 0 14px #F3F0EA,0 0 8px #F3F0EA,0 0 4px #F3F0EA');
const stamp = mk('left:470px;top:1190px;font-weight:900;font-size:60px;letter-spacing:3px;color:#E8472A;border:9px solid #E8472A;padding:6px 22px;opacity:0;transform-origin:50% 50%', 'HIDDEN WIRE');
const big = mk('left:70px;top:430px;width:940px;text-align:center;font-weight:800;font-size:112px;letter-spacing:-2px;color:#25282D;opacity:0');
const LABELS = [];
const L = (t0, t1, name, line, col, anchor, dx, dy, w = 430) => {
  const el = mk(`width:${w}px;opacity:0;background:rgba(243,240,234,.88);padding:8px 12px;box-sizing:border-box`, `<div style="font-weight:700;font-size:44px;line-height:1.05;color:${col}">${name}</div><div style="font-family:'Plex Mono';font-size:24px;letter-spacing:.5px;color:#4A463F;margin-top:4px">${line}</div>`);
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 9); dot.setAttribute('fill', col); svg.appendChild(dot);
  const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('stroke', col); ln.setAttribute('stroke-width', 3); svg.appendChild(ln);
  LABELS.push({ t0, t1, el, dot, ln, anchor, dx, dy, w });
};
L(S[1] + 0.5, S[2] - 0.1, 'One loop', 'one path for the current', '#B8902E', () => [-RR * .75, RR * .7, 0], -10, -240, 420);
L(S[3] + 0.5, S[4] - 0.1, 'Filament', 'the part that glows', '#B8902E', () => world([0, FIL_Y, 0]), -470, -250, 420);
L(S[3] + 1.6, S[4] - 0.1, 'Rescue wire', 'coiled round one post', '#6573B8', () => world([-4.6, -4.5, 0]), -470, 120, 440);
L(S[4] + 0.6, S[5] - 0.1, 'Thin coating', 'blocks the current', '#6573B8', () => world([2.7, -1.6, 0]), 30, 230, 400);
L(S[5] + 0.2, S[6] - 0.1, 'Snapped', 'the filament is open', PAL.accent, () => world([0, FIL_Y, 0]), -460, -250, 430);
L(S[6] + 1.6, S[7] - 0.1, 'Conducting', 'the wire carries it now', '#B8902E', () => world([2.7, -1.6, 0]), 30, 230, 440);
const scr = pt => { const v = new THREE.Vector3(pt[0], pt[1], pt[2]).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const fade = (t, a, b, f = 0.25) => ss(seg(t, a, a + f)) * (1 - ss(seg(t, b - f, b)));
const SUBS = []; TXT.forEach((t, i) => {
  const w = t.split(/\s+/), groups = []; let cur = [];
  w.forEach(x => { cur.push(x); if (/[.,?]$/.test(x) || cur.length >= 4) { groups.push(cur); cur = []; } }); if (cur.length) groups.push(cur);
  let c = 0; groups.forEach(g => { SUBS.push({ i, t: g.join(' ').replace(/[.,?]+$/, ''), a: S[i] + DUR[i] * c / w.length, b: S[i] + DUR[i] * (c + g.length) / w.length }); c += g.length; });
});

// ───────────── one frame ─────────────
function frame(t) {
  const tv = t >= S[9] ? t - END : t;                 // last shot: the state of frame 0 again
  const open1 = tv >= T_SNAP && tv < T_RELIT;         // loop open: everything dark
  const dead = tv >= T_SNAP;                          // the broken bulb stays dark until the loop returns to its first state
  const hard = tv >= T_RELIT && tv < S[9];            // the rest work a little harder
  for (const b of bulbs) {
    let on = b.k === BROKEN ? !dead : !open1;
    if (b.k !== BROKEN && tv >= T_SNAP - 0.12 && tv < T_SNAP && true) on = flick(tv, T_SNAP - 0.12) > 0;
    setCol('bulb' + b.k, on ? BCOL[b.k] : OFFCOL);
    const push = (b.k !== BROKEN && hard) ? 1 + 0.07 * ss(seg(tv, T_RELIT, T_RELIT + 0.5)) * (0.7 + 0.3 * Math.sin(t * 9)) : 1;
    b.gl.scale.set(push, 1.55 * push, push);
  }
  const flow = !open1;
  for (let i = 0; i < ND; i++) { const m = dots[i]; m.visible = flow; if (flow) { const p = loopAt(i * LLEN / ND + tv * 70 * (hard ? 1.1 : 1)); m.position.set(...p); } }
  // macro bulb: intact → snapped → shunt takes over
  const snapped = t >= T_SNAP2 && t < S[9], conduct = t >= T_BREAK + 0.45 && t < S[9];
  filL.visible = filR.visible = true;
  const gap = snapped ? 0.5 * ss(seg(t, T_SNAP2, T_SNAP2 + 0.2)) : 0;
  filL.position.set(-2.3 - gap * 0.9, FIL_Y - gap * 0.7, 0); filR.position.set(2.3 + gap * 0.9, FIL_Y - gap * 0.7, 0);
  filL.rotation.z = -gap * 1.1; filR.rotation.z = gap * 1.1;
  setCol('filL', snapped ? '#9A7C3A' : PAL.power); setCol('filR', snapped ? '#9A7C3A' : PAL.power);
  spark.visible = (t > T_SNAP2 && t < T_SNAP2 + 0.28) || (t > T_BREAK && t < T_BREAK + 0.4); spark.position.y = (t < T_BREAK ? FIL_Y : -1.6); spark.rotation.set(t * 11, t * 7, 0);
  spark.scale.setScalar(spark.visible ? 1 + 0.6 * Math.sin(Math.max(0, (t < T_BREAK ? t - T_SNAP2 : t - T_BREAK)) * 14) : 1);
  setCol('coat', conduct ? PAL.power : (t >= T_BREAK ? PAL.accent : PAL.reg));
  const mflow = (t >= S[3] && t < T_SNAP2 && t < S[9]) || conduct;   // current runs while the filament is whole, then through the wire
  const P = conduct ? PATH_SH : PATH_OK;
  for (let i = 0; i < mdots.length; i++) { const m = mdots[i]; m.visible = mflow && t >= S[3]; if (m.visible) m.position.set(...pathPt(P, i / mdots.length + t * 0.55)); }
  // camera
  const c = camKey(t), el = deg(c.el), az = deg(c.az);
  camera.position.set(c.tx + Math.sin(az) * c.d * Math.cos(el), c.ty + c.d * Math.sin(el), c.tz + Math.cos(az) * c.d * Math.cos(el));
  camera.up.set(0, 1, 0); camera.lookAt(c.tx, c.ty, c.tz); camera.setViewOffset(W, H, 0, 170, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  lightView.value.copy(LIGHT).transformDirection(camera.matrixWorldInverse);
  post.render();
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
  // voltage read-out: about 2.5 V on the filament, then the full line voltage on the coating
  const ba = (t >= S[5] + 0.1 && t < S[6] - 0.1) ? 1 : 0; big.style.opacity = ba;
  const after = t >= T_SNAP2 + 0.35;
  big.innerHTML = ba ? `<span style="color:${after ? '#E8472A' : '#25282D'}">${after ? 'FULL LINE VOLTAGE' : '≈ 2.5 V'}</span><div style="font-size:30px;font-weight:600;color:#4A463F;letter-spacing:0;margin-top:2px;font-family:'Plex Mono'">${after ? 'NOW ACROSS THE COATING' : 'ACROSS EACH BULB'}</div>` : '';
  big.style.fontSize = after ? '66px' : '96px';
  const sb = t < S[1] - 0.1 ? null : SUBS.find(x => t >= x.a && t < x.b);
  sub.textContent = sb ? sb.t.toUpperCase() : ''; sub.style.opacity = sb ? 1 : 0;
  const st = t < END - 0.45 ? ss(seg(t, S[9] + 0.15, S[9] + 0.35)) : 0; stamp.style.opacity = st; stamp.style.transform = `rotate(-9deg) scale(${1.5 - 0.5 * st})`;
}
const post = makeOutline(renderer, scene, camera, W * PR, H * PR, PAL, parts);
window.render = t => frame(t);
window.TEXTS = () => [];
{ const ev = []; SHOT_T.forEach(t => ev.push({ t: +t.toFixed(3), type: 'cut' }));
  ev.push({ t: +T_SNAP.toFixed(3), type: 'snap' }, { t: +T_SNAP2.toFixed(3), type: 'snap' }, { t: +T_BREAK.toFixed(3), type: 'zap' }, { t: +T_RELIT.toFixed(3), type: 'relit' }, { t: +(S[9] + 0.15).toFixed(3), type: 'stamp' });
  window.EV = ev; window.S = S; }
frame(0);
document.fonts.ready.then(() => { window.READY = true; });
