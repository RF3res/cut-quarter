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
const PAL = { paper: '#F3F0EA', neutral: '#DDD8CF', ink: '#25282D', grey: '#7A756D', power: '#E6B94F', trans: '#79B09F', reg: '#8A97D4', accent: '#E8472A', dark: '#B9B3A8', glass: '#D3E1E8', body: '#C4BEB3' };
const DUR = [4.319, 3.9, 4.46, 4.219, 4.449, 4.835, 3.645, 3.868, 1.951, 2.443];
const TXT = ["Those black dots on your windshield aren't decoration. Here's what they do.", "The black band is ceramic enamel, baked into the glass edge.", "Your windshield isn't held by rubber. It's glued on with polyurethane.", "Sunlight breaks that glue down, so the black band blocks the UV.", "It also gives the glue a rough surface to grip, and hides the glue line.", "But black absorbs heat. A solid edge runs hot while the centre stays cool.", "That uneven heating can bend the glass and distort your view.", "So the band fades into dots, and the heat spreads out smoothly.", "Smaller dots, gentler change.", "That's the hidden border on every windshield."];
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
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

// ───────────── the windshield: real outline (wider at the base, bent across), real body around it ─────────────
const WB = 60, WT = 48, HH = 22;
const Wy = y => WB + (WT - WB) * ((y + HH) / (2 * HH));
const zb = x => -0.0021 * x * x;
const PO = (s, v) => { const y = v * HH, c = Math.min(Math.abs(v), 1); return [s * Wy(y) * (1 - 0.07 * c * c * c * c), y]; };
const dEdge = (x, y) => Math.min(y + HH, HH - y, (Wy(y) - Math.abs(x)) * 0.985);
let WARP = 0;
const warpAt = (x, y) => { if (WARP <= 0) return 0; const d = Math.max(0, dEdge(x, y)); return -WARP * Math.exp(-d / 7) * (0.55 + 0.45 * Math.sin(0.19 * x + 0.9)) * (1 + 0.4 * Math.cos(0.5 * y)); };
const P2 = (x, y, off) => [x, y, zb(x) + off + warpAt(x, y)];

class Surf {   // a mesh whose vertices are stored as (x, y, offset) and re-posed every frame (warp)
  constructor(basePts, idx, g, hexB, hexA, parent) {
    this.b = basePts; this.geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(basePts.length * 3); this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.geo.setIndex(idx);
    this.m = mesh(this.geo, g, hexB, hexA, parent); this.m.frustumCulled = false; this.update();
  }
  update() { const p = this.pos; this.b.forEach((q, i) => { const r = P2(q[0], q[1], q[2]); p[i * 3] = r[0]; p[i * 3 + 1] = r[1]; p[i * 3 + 2] = r[2]; }); this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals(); }
}
const sqPt = (t, a, b) => { const k = Math.floor(t) % 4, u = t - Math.floor(t); return k === 0 ? [-a + 2 * a * u, -b] : k === 1 ? [a, -b + 2 * b * u] : k === 2 ? [a - 2 * a * u, b] : [-a, b - 2 * b * u]; };
function ringSurf(a1, b1, a2, b2, off, g, col, parent, N = 60, RW = 6) {   // band between two squares in (s,v), drawn through PO
  const pts = [], idx = []; const n = N * 4, R = RW + 1;
  for (let k = 0; k <= n; k++) { const t = k / N, p1 = sqPt(t >= 4 ? 3.9999 : t, a1, b1), p2 = sqPt(t >= 4 ? 3.9999 : t, a2, b2); const A = PO(p1[0], p1[1]), B = PO(p2[0], p2[1]); for (let r = 0; r < R; r++) { const f = r / RW; pts.push([A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, off]); } }
  for (let k = 0; k < n; k++) for (let r = 0; r < RW; r++) { const i = k * R + r; idx.push(i, i + 1, i + R, i + 1, i + R + 1, i + R); }
  return new Surf(pts, idx, g, col, col, parent);
}
// glass pane
const NSG = 64, NVG = 36, panePts = [], paneIdx = [];
for (let j = 0; j <= NVG; j++) for (let i = 0; i <= NSG; i++) { const p = PO(-1 + 2 * i / NSG, -1 + 2 * j / NVG); panePts.push([p[0], p[1], 0]); }
for (let j = 0; j < NVG; j++) for (let i = 0; i < NSG; i++) { const a = j * (NSG + 1) + i; paneIdx.push(a, a + 1, a + NSG + 1, a + 1, a + NSG + 2, a + NSG + 1); }
const pg = new THREE.Group(); scene.add(pg);
const pane = new Surf(panePts, paneIdx, 'glass', PAL.glass, PAL.glass, pg);
// the black ceramic band (solid) and the dots that fade out from it
const DS = 3.2, DD = 8.0;   // solid band width (world units, via param insets)
const insetA = d => 1 - d / 56, insetB = d => 1 - d / HH;
const bandN = ringSurf(1, 1, insetA(DS), insetB(DS), 0.45, 'band', PAL.ink, pg);
const bandW = ringSurf(1, 1, insetA(DS + DD), insetB(DS + DD), 0.5, 'bandW', PAL.accent, pg); bandW.m.visible = false;
const dotGroups = [[], [], []];
{ const sp = 2.25; for (let r = 0, y = -HH + 1; y < HH; r++, y += sp * 0.866) for (let x = -64 + (r % 2) * sp / 2; x < 64; x += sp) {
    if (Math.abs(x) > Wy(y)) continue; const d = dEdge(x, y); const e = d - DS; if (e < 0 || e > DD) continue;
    const rad = 1.05 * Math.pow(1 - e / DD, 1.1) + 0.1; dotGroups[e < 2.7 ? 0 : e < 5.4 ? 1 : 2].push([x, y, rad]); } }
const dotSurf = dotGroups.map((grp, gi) => { const pts = [], idx = []; grp.forEach(([cx, cy, r]) => { const c = pts.length; pts.push([cx, cy, 0.5]); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), 0.5]); } for (let k = 0; k < 10; k++) idx.push(c, c + 1 + k, c + 1 + (k + 1) % 10); }); return new Surf(pts, idx, 'dots' + gi, PAL.ink, PAL.ink, pg); });
const dLines = []; for (let i = 0; i < 9; i++) { const y0 = -17 + i * 4.25, pts = [], idx = []; for (let k = 0; k <= 70; k++) { const x = -1 + 2 * k / 70, xx = x * (Wy(y0) - 3); pts.push([xx, y0 - 0.28, 0.75], [xx, y0 + 0.28, 0.75]); } for (let k = 0; k < 70; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const sf = new Surf(pts, idx, 'dline', '#FBFAF6', '#FBFAF6', pg); sf.m.visible = false; dLines.push(sf); }
// the car around it: roof, pillars, hood, side mirrors
const carBody = ringSurf(1, 1, 1.42, 2.1, -0.9, 'body', PAL.body, scene, 60);
for (const sx of [-1, 1]) { const m = mesh(new THREE.SphereGeometry(1, 24, 16), 'mirror', PAL.body, PAL.body); m.scale.set(4.6, 7.4, 2.8); const y = -9, x = sx * (Wy(y) + 17); m.position.set(x, y, zb(x) + 3.5); const st = mesh(new THREE.CylinderGeometry(0.9, 0.9, 9, 12), 'mirror', PAL.body, PAL.body); st.rotation.z = Math.PI / 2; st.position.set(sx * (Wy(y) + 12.5), y - 1, zb(x) + 1.2); }
// the glue bead that holds the glass in
const glueLoop = []; for (let k = 0; k < 160; k++) { const t = k / 160 * 4, p = sqPt(t, 1.0, 1.0), q = PO(p[0], p[1]); glueLoop.push([q[0], q[1], zb(q[0]) - 1.0]); }
const glue = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(glueLoop.map(V3), true, 'centripetal'), 400, 1.7, 10, true), 'glue', PAL.reg, PAL.reg);

// ───────────── the cross-section (macro) ─────────────
const M = [700, 0, 0];
const mg = new THREE.Group(); mg.position.set(...M); scene.add(mg);
const bx = (w, h, d, g, col, x, y, z = 0) => { const m = mesh(new THREE.BoxGeometry(w, h, d), g, col, col, mg); m.position.set(x, y, z); return m; };
bx(76, 6, 14, 'gl1', PAL.glass, -2, 6);       // outer glass
bx(76, 2.3, 14, 'inter', '#C3D6CD', -2, 1.85); // plastic layer between the two panes
bx(76, 6.3, 14, 'gl2', PAL.glass, -2, -1.4);  // inner glass
const frit1 = bx(34, 0.7, 14.6, 'fritU', PAL.ink, -23, 2.7); // band under the outer glass: blocks UV
const frit2 = bx(34, 0.7, 14.6, 'fritL', PAL.ink, -23, -4.9); // band under the inner glass: the gluing surface
const bumps = []; for (let i = 0; i < 17; i++) { const m = mesh(new THREE.SphereGeometry(0.55, 10, 8), 'bump', PAL.ink, PAL.ink, mg); m.position.set(-38.5 + i * 2.05, -5.45, 0); m.scale.set(1, 1, 8); bumps.push(m); }
const gl = mesh(new THREE.SphereGeometry(1, 36, 20), 'mglue', PAL.reg, PAL.reg, mg); gl.scale.set(17, 4.4, 6.8); gl.position.set(-23, -9.8, 0);
bx(40, 1.6, 14, 'flange', PAL.body, -23, -13.7);   // the car body flange
const rays = []; for (let i = 0; i < 10; i++) { const x0 = -36 + i * 6.8; for (let k = 0; k < 3; k++) { const m = mesh(new THREE.BoxGeometry(0.6, 4.5, 0.6), 'uv', PAL.power, PAL.power, mg); rays.push({ m, x: x0, k }); } }
const sun = mesh(new THREE.SphereGeometry(5, 20, 14), 'sun', PAL.power, PAL.power, mg); sun.position.set(-46, 30, -5);

// ───────────── timeline ─────────────
const T_LIFT = S[2] + 0.3, T_DROP = S[3] - 0.05;
const T_HIT = S[3] + 0.2, T_FRIT = S[3] + 2.2;
const T_GRIP = S[4] + 0.2, T_TOP = S[4] + 2.2;
const T_SOLID = S[5], T_BEND = S[6], T_DOTS = S[7] + 0.35, T_RESET = S[9];

const C = (az, el, d, tx, ty, tz = 0) => ({ az, el, d, tx, ty, tz });
const WIDE = C(-9, 5, 520, 0, 8), MAC = (az, el, d, x, y) => C(az, el, d, M[0] + x, y, 0);
const SH = [
  [0, S[1], WIDE, C(-8, 5, 505, 0, 8)],                                // A  the whole windshield: the hook
  [S[1], S[2], C(-14, 3, 235, -30, 8), C(-6, 3, 215, 4, 13)],           // B  the black band, close
  [S[2], S[3], C(-22, 12, 690, 0, 8), C(-12, 9, 640, 0, 6)],            // C  the glass lifts off, the glue is underneath
  [S[3], S[4], MAC(0, 2, 400, -3, 6), MAC(0, 1, 360, -6, 4)],          // D  sunlight on the glue
  [S[4], S[5], MAC(0, 0, 230, -22, -3), MAC(0, 40, 250, -22, -2)],      // E  grip, then hidden from outside
  [S[5], S[6], C(-9, 5, 500, 0, 4), C(-6, 4, 470, 0, 4)],             // F  solid edge runs hot
  [S[6], S[7], C(-26, 12, 330, -22, 4), C(-16, 8, 300, -30, 6)],         // G  the glass bends
  [S[7], S[8], C(-9, 5, 500, 0, 4), C(-6, 4, 470, 0, 4)],             // H  dots spread the heat
  [S[8], S[9], C(-6, 4, 150, 0, -17), C(4, 4, 130, 30, -15)],           // I  smaller dots
  [S[9], END, C(-8, 5, 505, 0, 8), WIDE],                              // J  back to the first frame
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
const title = mk('left:70px;top:112px;width:940px;font-weight:700;font-size:90px;line-height:1.03;letter-spacing:-1px', 'BLACK DOTS ON<br>YOUR WINDSHIELD?');
const rule = mk('left:70px;top:372px;height:3px;background:#25282D;width:0');
const block = mk('left:70px;top:1796px;font-family:"Plex Mono";font-size:21px;letter-spacing:1px;color:#25282D;border:2px solid #25282D;padding:6px 12px', 'CUT QUARTER · DWG 003');
const sub = mk('left:60px;width:900px;top:1368px;text-align:center;font-weight:800;font-size:76px;line-height:1.05;letter-spacing:.5px;color:#25282D;text-shadow:0 0 14px #F3F0EA,0 0 8px #F3F0EA,0 0 4px #F3F0EA');
const stamp = mk('left:420px;top:1180px;font-weight:900;font-size:56px;letter-spacing:3px;color:#E8472A;border:9px solid #E8472A;padding:6px 22px;opacity:0;transform-origin:50% 50%', 'HIDDEN BORDER');
const gbox = mk('left:70px;top:420px;width:470px;height:210px;opacity:0;background:rgba(243,240,234,.9);border:2px solid #25282D;box-sizing:border-box');
gbox.innerHTML = '<svg width="470" height="210" viewBox="0 0 470 210"><text x="16" y="30" font-family="Plex Mono" font-size="20" fill="#25282D">HEAT ACROSS THE GLASS</text><line x1="40" y1="170" x2="440" y2="170" stroke="#25282D" stroke-width="2"/><line x1="40" y1="170" x2="40" y2="48" stroke="#25282D" stroke-width="2"/><text x="40" y="196" font-family="Plex Mono" font-size="17" fill="#4A463F">EDGE</text><text x="372" y="196" font-family="Plex Mono" font-size="17" fill="#4A463F">CENTRE</text><path id="gcurve" d="" fill="none" stroke="#E8472A" stroke-width="6" stroke-linejoin="round"/></svg>';
const gcurve = gbox.querySelector('#gcurve');
const LABELS = [];
const L = (t0, t1, name, line, col, anchor, dx, dy, w = 430) => {
  const el = mk(`width:${w}px;opacity:0;background:rgba(243,240,234,.88);padding:8px 12px;box-sizing:border-box`, `<div style="font-weight:700;font-size:44px;line-height:1.05;color:${col}">${name}</div><div style="font-family:'Plex Mono';font-size:24px;letter-spacing:.5px;color:#4A463F;margin-top:4px">${line}</div>`);
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 9); dot.setAttribute('fill', col); svg.appendChild(dot);
  const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('stroke', col); ln.setAttribute('stroke-width', 3); svg.appendChild(ln);
  LABELS.push({ t0, t1, el, dot, ln, anchor, dx, dy, w });
};
const mw = (x, y) => [M[0] + x, y, 0];
L(S[1] + 0.5, S[2] - 0.1, 'Ceramic frit', 'enamel baked into the glass', '#25282D', () => [-33 * 0.0 - 28, 15.5, zb(-28) + 0.5], 20, 190, 440);
L(S[2] + 2.0, S[3] - 0.1, 'Polyurethane', 'the glue that holds it in', '#6573B8', () => [-30, -8.5, zb(-30) - 1], 40, 200, 440);
L(S[3] + 2.3, S[4] - 0.1, 'Frit blocks UV', 'glue stays safe', '#B8902E', () => mw(-23, 2.7), 60, -330, 440);
L(S[4] + 0.1, S[4] + 2.1, 'Rough grip', 'glue bites into the band', '#6573B8', () => mw(-23, -5.6), 40, -330, 440);
L(S[4] + 2.3, S[5] - 0.1, 'Glue hidden', 'from outside', '#25282D', () => mw(-23, 3), 40, 230, 420);
L(S[5] + 0.4, S[6] - 0.1, 'Hot edge', 'cool centre', PAL.accent, () => [-48, -6, zb(-48) + 0.6], 20, 230, 420);
L(S[6] + 0.4, S[7] - 0.1, 'Glass bends', 'and distorts the view', PAL.accent, () => [-46, 9, zb(-46) - 2], 60, 250, 440);
L(S[7] + 1.2, S[8] - 0.1, 'Smooth gradient', 'no hot edge', '#B8902E', () => [-37, -8, zb(-37) + 0.6], 30, 230, 440);
L(S[8] + 0.2, S[9] - 0.1, 'Smaller dots', 'less heat, softer change', '#25282D', () => [-5, -16.4, zb(-5) + 0.6], 40, -230, 440);
const scr = pt => { const v = new THREE.Vector3(pt[0], pt[1], pt[2]).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const fade = (t, a, b, f = 0.25) => ss(seg(t, a, a + f)) * (1 - ss(seg(t, b - f, b)));
const SUBS = []; TXT.forEach((t, i) => {
  const w = t.split(/\s+/), groups = []; let cur = [];
  w.forEach(x => { cur.push(x); if (/[.,?]$/.test(x) || cur.length >= 4) { groups.push(cur); cur = []; } }); if (cur.length) groups.push(cur);
  let c = 0; groups.forEach(g => { SUBS.push({ i, t: g.join(' ').replace(/[.,?]+$/, ''), a: S[i] + DUR[i] * c / w.length, b: S[i] + DUR[i] * (c + g.length) / w.length }); c += g.length; });
});
const HOT = [PAL.accent, '#EE8A4C', '#F0C46A'];

// ───────────── one frame ─────────────
function frame(t) {
  // windshield: lifts off in shot C, back in place by the time we look at it again
  const lift = ss(seg(t, T_LIFT, T_LIFT + 1.5)) * (t < T_DROP ? 1 : 0);
  pg.position.set(0, 34 * lift, 30 * lift); pg.rotation.x = -0.35 * lift;
  const jlift = t >= S[9] ? 0 : 0;
  // heat story
  const solid = t >= T_SOLID && t < T_DOTS && t < S[7] + 0.35 && !(t >= S[7] + 0.35);
  const hotSolid = t >= T_SOLID && t < T_DOTS;
  const smooth = t >= T_DOTS && t < T_RESET;
  bandW.m.visible = hotSolid; bandN.m.visible = !hotSolid;
  setCol('band', smooth ? PAL.accent : PAL.ink);
  dotSurf.forEach((d, gi) => { d.m.visible = !hotSolid; setCol('dots' + gi, smooth ? HOT[gi] : PAL.ink); });
  WARP = (t >= T_BEND && t < S[7]) ? 4.6 * ss(seg(t, T_BEND, T_BEND + 1.0)) * (1 - ss(seg(t, S[7] - 0.4, S[7] - 0.05))) : 0;
  const needWarp = WARP > 0 || t < 0 || (frame.lastW || 0) > 0; frame.lastW = WARP;
  dLines.forEach(l => l.m.visible = t >= T_BEND - 0.3 && t < S[7]);
  if (needWarp || dLines[0].m.visible) { pane.update(); dLines.forEach(l => l.update()); bandN.update(); bandW.update(); dotSurf.forEach(d => d.update()); }
  // cross-section: sunlight
  const hasFrit = t >= T_FRIT && t < S[4] + 99;
  const fx = ss(seg(t, T_FRIT, T_FRIT + 0.5));
  frit1.visible = frit2.visible = fx > 0; bumps.forEach(b => b.visible = fx > 0);
  frit1.position.x = -23 - (1 - fx) * 40; frit2.position.x = -23 - (1 - fx) * 40; bumps.forEach((b, i) => b.position.x = -38.5 + i * 2.05 - (1 - fx) * 40);
  const bursting = t >= T_HIT && t < T_FRIT;
  setCol('mglue', bursting ? (Math.floor(t * 12) % 2 ? PAL.accent : '#B7503A') : PAL.reg);
  for (const r of rays) {
    const x = r.x, under = x < -6 && x > -41, stop = (under && fx > 0.99) ? 3.2 : (under ? -7.0 : -17), ph = (t * 14 + r.k * 14.7 + x) % 44;
    const y = 30 - ph; r.m.visible = t >= S[3] && t < S[5] && y > stop && y < 30; r.m.position.set(x, Math.max(y, stop + 2.25), 8.2);
    r.m.scale.y = y - 2.25 < stop ? Math.max(0.05, (y + 2.25 - stop) / 4.5) : 1; if (y - 2.25 < stop) r.m.position.set(x, (y + 2.25 + stop) / 2, 8.2);
  }
  sun.visible = t >= S[3] && t < S[4];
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
    const an = b.anchor(), isLift = (t < T_DROP && an[2] < 0 && b.t0 >= S[2]); const wp = new THREE.Vector3(an[0], an[1], an[2]); if (isLift && false) wp.add(new THREE.Vector3(0, 0, 0));
    const [x, yy] = scr([wp.x, wp.y, wp.z]); const bx2 = clamp(x + b.dx, 50, W - 50 - b.w), by = clamp(yy + b.dy, 420, 1180);
    b.el.style.left = bx2 + 'px'; b.el.style.top = by + 'px';
    b.dot.setAttribute('cx', x); b.dot.setAttribute('cy', yy);
    b.ln.setAttribute('x1', x); b.ln.setAttribute('y1', yy); b.ln.setAttribute('x2', bx2 + (x < bx2 + b.w / 2 ? 20 : b.w - 30)); b.ln.setAttribute('y2', by + (yy < by ? 10 : 60));
  }
  // heat-profile inset
  const ga = ss(seg(t, S[5] + 0.2, S[5] + 0.6)) * (1 - ss(seg(t, S[8] - 0.35, S[8] - 0.05))); gbox.style.opacity = ga;
  if (ga > 0) { const k = 70 - 62 * ss(seg(t, S[7] + 0.35, S[7] + 1.6)); let d = ''; for (let i = 0; i <= 40; i++) { const x = i / 40, yv = 1 / (1 + Math.exp((x - 0.35) * (t < S[7] + 0.35 ? 70 : k))); d += (i ? 'L' : 'M') + (40 + 400 * x).toFixed(1) + ' ' + (170 - 112 * (1 - yv) + 0).toFixed(1); } gcurve.setAttribute('d', d); }
  const sb = t < S[1] - 0.1 ? null : SUBS.find(x => t >= x.a && t < x.b);
  sub.innerHTML = sb ? '<span style="background:rgba(243,240,234,.93);padding:4px 16px;box-decoration-break:clone;-webkit-box-decoration-break:clone">' + sb.t.toUpperCase() + '</span>' : ''; sub.style.opacity = sb ? 1 : 0;
  const st = t < END - 0.45 ? ss(seg(t, S[9] + 0.15, S[9] + 0.35)) : 0; stamp.style.opacity = st; stamp.style.transform = `rotate(-9deg) scale(${1.5 - 0.5 * st})`;
}
const post = makeOutline(renderer, scene, camera, W * PR, H * PR, PAL, parts);
window.render = t => frame(t);
window.TEXTS = () => [];
frame(0);
document.fonts.ready.then(() => { window.READY = true; });
