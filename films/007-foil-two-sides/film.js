// Why does foil have a shiny side and a dull side? Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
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
const DUR = [3.797, 2.221, 4.113, 3.026, 2.393, 3.007, 2.796, 3.68, 5.043, 3.319];
const TXT = ["Foil has a shiny side and a dull side. Which one is right?", "It comes down to how foil is made.", "Thick aluminum is rolled thinner and thinner between steel rollers.", "Near the end, it's so thin it could tear on its own.", "So two sheets go through the rollers together.", "The faces touching the polished steel come out shiny.", "The faces pressed against each other come out dull.", "Same metal. Foil makers say you can cook on either side.", "Except non-stick foil. Put food on the coated side, usually the dull one.", "Shiny or dull just shows which side met the steel."];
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
const grp = (parent = scene, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const bx = (w, h, d, g, col, x, y, z, parent = scene) => { const m = mesh(new THREE.BoxGeometry(w, h, d), g, col, col, parent); m.position.set(x, y, z); return m; };
const cyl = (r, h, g, col, x, y, z, parent = scene, n = 28) => { const m = mesh(new THREE.CylinderGeometry(r, r, h, n), g, col, col, parent); m.position.set(x, y, z); return m; };
const ball = (r, g, col, x, y, z, parent = scene) => { const m = mesh(new THREE.SphereGeometry(r, 24, 18), g, col, col, parent); m.position.set(x, y, z); return m; };
const cap = (a, b, r, g, col, parent = scene) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A); const m = mesh(new THREE.CapsuleGeometry(r, d.length(), 8, 18), g, col, col, parent); m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; };
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const C_ = { wall: '#D9D1C2', tile: '#CFC6B5', counter: '#B7AD9C', wood: '#C7AE85', steel: '#C3C9CD', inner: '#E6E2D8', frame: '#3A3F46', trim: '#7E8A91', ink: '#25282D', light: '#BFE6FF', btn: '#F1EEE6' };
const rbx = (w, h, d, r, g, col, x, y, z, parent) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 3, r), g, col, col, parent); m.position.set(x, y, z); return m; };

function tube(g, hex, r, parent = scene) { const m = mesh(new THREE.BufferGeometry(), g, hex, hex, parent); m.frustumCulled = false; return { m, set(fn, n = 160) { const pts = []; for (let i = 0; i <= n; i++) pts.push(new THREE.Vector3(...fn(i / n))); m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, r, 10); } }; }

// DWG 007: why foil has a shiny side and a dull side
const shape = (pts, depth, g, col, parent, z = 0) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); geo.translate(0, 0, z - depth / 2); return mesh(geo, g, col, col, parent); };
// ribbon: path of [y,z] points, width along x, offset along the path normal
function ribbonGeo(path, width, off) {
  const n = path.length, pos = [], idx = [];
  for (let i = 0; i < n; i++) {
    const [y0, z0] = path[Math.max(0, i - 1)], [y1, z1] = path[Math.min(n - 1, i + 1)];
    let ty = y1 - y0, tz = z1 - z0; const l = Math.hypot(ty, tz) || 1; ty /= l; tz /= l;
    const y = path[i][0] + tz * off, z = path[i][1] - ty * off;
    pos.push(-width / 2, y, z, width / 2, y, z);
    if (i < n - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const AL = '#DCE3E9', SHINY = '#E9F0F6', DULL = '#9BA2A9', WOOD = '#B89468', STEEL = '#C3C9CD';

// ───────────── the kitchen: roll of foil (frame 0 and the last frame) ─────────────
const K = grp();
bx(84, 4, 62, 'counter', WOOD, 0, -20, -4, K);
bx(84, 14, 2, 'cab', '#8E735A', 0, -29, 26, K);
for (const x of [-21, 21]) bx(12, 1.2, 1.2, 'knob', STEEL, x, -26, 27.4, K);
bx(150, 110, 2, 'wall', '#D9D1C2', 0, 32, -36, K);
for (let y = -12; y <= 80; y += 11) bx(150, .5, .3, 'grout', '#C3B9A7', 0, y, -34.9, K);
for (let x = -70; x <= 70; x += 14) bx(.5, 110, .3, 'grout', '#C3B9A7', x, 32, -34.9, K);
const roll = grp(K, 0, -10, -11);
{ const b = cyl(8, 30, 'rollb', AL, 0, 0, 0, roll, 48); b.rotation.z = Math.PI / 2; const c = cyl(2.7, 33, 'core', '#A97F4E', 0, 0, 0, roll, 24); c.rotation.z = Math.PI / 2;
  for (const x of [-16.55, 16.55]) { const h = mesh(new THREE.CircleGeometry(1.7, 20), 'hole', '#4A3A28', '#4A3A28', roll); h.position.x = x; h.rotation.y = Math.PI / 2; }
  for (const x of [-15.1, 15.1]) for (const r of [4.3, 6.1]) { const q = mesh(new THREE.TorusGeometry(r, .16, 6, 40), 'wind', DULL, DULL, roll); q.position.x = x; q.rotation.y = Math.PI / 2; } }
// sheet off the roll, flat on the counter, far end folded back to show the other face  [y,z]
const path = [];
for (let a = 0; a <= 105; a += 7.5) path.push([-10 + 8.2 * Math.cos(deg(a)), -11 + 8.2 * Math.sin(deg(a))]);
path.push([-15.6, -1.9], [-17.3, -.3], [-17.6, 2]);
for (let z = 4; z <= 17; z += 1.5) path.push([-17.6, z]);
for (let a = 0; a <= 180; a += 12) path.push([-15.6 - 2 * Math.cos(deg(a)), 18 + 2 * Math.sin(deg(a))]);
for (let i = 1; i <= 5; i++) path.push([-13.6 + .9 * Math.sin(i / 8 * 1.6), 18 - i * 1.35]);
{ mesh(ribbonGeo(path, 27, .13), 'shinyS', SHINY, SHINY, K); mesh(ribbonGeo(path, 27, -.13), 'dullS', DULL, DULL, K); }
// the carton it came from (plain, no brand)
{ const c = grp(K, 3, -13, -27); bx(40, 11, 9, 'carton', '#4F6F8C', 0, 0.5, 0, c); bx(40.2, 3, 9.2, 'band', '#E6B94F', 0, 1, 0, c);
  for (let x = -19; x <= 19; x += 1.9) { const tooth = mesh(new THREE.ConeGeometry(.8, 1.4, 4), 'teeth', STEEL, STEEL, c); tooth.position.set(x, 6.6, 4.2); } }

// ───────────── the rolling mill ─────────────
const MX = 600, M = grp(scene, MX, 0, 0);
const rollers = [];
function roller(r, len, g, col, x, y, parent) { const gr = grp(parent, x, y, 0); const c = cyl(r, len, g, col, 0, 0, 0, gr, 40); c.rotation.x = Math.PI / 2;
  const spin = grp(gr, 0, 0, len / 2 + .25); for (let k = 0; k < 3; k++) { const p = ball(r * .11, g + 'dot', '#3A3F46', r * .66 * Math.cos(k * 2.1), r * .66 * Math.sin(k * 2.1), 0, spin); p.scale.z = .4; }
  const hub = cyl(r * .25, 1.4, g + 'hub', '#3A3F46', 0, 0, len / 2, gr, 20); hub.rotation.x = Math.PI / 2; rollers.push([spin, r, parent]); return gr; }
bx(5, 80, 4, 'frame', '#7E8A91', -13, 0, -17, M); bx(5, 80, 4, 'frame', '#7E8A91', 13, 0, -17, M); bx(34, 6, 6, 'frame', '#7E8A91', 0, 40, -16, M); bx(40, 6, 14, 'frame', '#7E8A91', 0, -40, -14, M);
roller(7.5, 24, 'work', PAL.trans, 0, 8.6, M); roller(7.5, 24, 'work', PAL.trans, 0, -8.6, M);
roller(11.5, 21, 'back', '#AEB7BE', 0, 27, M); roller(11.5, 21, 'back', '#AEB7BE', 0, -27, M);
bx(36, 3.6, 20, 'thick', AL, -18, 0, 0, M); bx(36, .8, 20, 'thin', SHINY, 18, 0, 0, M);
for (const [x, r] of [[-38, 10], [38, 8]]) { const c = cyl(r, 20, 'coil', AL, x, -r + 1.2, 0, M, 36); c.rotation.x = Math.PI / 2; for (const q of [.45, .7]) { const t = mesh(new THREE.TorusGeometry(r * q, .2, 6, 40), 'wind', DULL, DULL, M); t.position.set(x, -r + 1.2, 10.1); } const h = cyl(r * .2, 23, 'core', '#3A3F46', x, -r + 1.2, 0, M, 16); h.rotation.x = Math.PI / 2; }
const marksA = [], marksB = []; for (let i = 0; i < 6; i++) { marksA.push(bx(.5, .2, 19, 'mk', DULL, 0, 1.9, 0, M)); marksB.push(bx(.5, .12, 19, 'mk', DULL, 0, .5, 0, M)); }

// ───────────── one thin sheet on its own: it tears ─────────────
const TX = 1200, T = grp(scene, TX, 0, 0);
const JAG = [[0, 17], [-2, 12], [1.6, 8], [-1.2, 3], [2, -2], [-1.6, -7], [1, -12], [-.5, -17]];
const halfL = grp(T), halfR = grp(T);
shape([[-17, -17], [-17, 17], ...JAG], .5, 'tL', SHINY, halfL); shape([...JAG.slice().reverse(), [17, 17], [17, -17]], .5, 'tR', SHINY, halfR);
for (const [h, g] of [[halfL, 'grL'], [halfR, 'grR']]) { const x = g === 'grL' ? -18.4 : 18.4; cyl(2.4, 40, g, STEEL, x, 0, 0, h, 24); }
const edgeL = tube('crack', PAL.accent, .38, halfL), edgeR = tube('crack', PAL.accent, .38, halfR);
const jagAt = u => { const k = Math.min(JAG.length - 2, Math.floor(u * (JAG.length - 1))), f = u * (JAG.length - 1) - k; return [JAG[k][0] + (JAG[k + 1][0] - JAG[k][0]) * f, JAG[k][1] + (JAG[k + 1][1] - JAG[k][1]) * f, .5]; };
const pulls = []; for (const s of [-1, 1]) { const a = grp(T, s * 9, -22, 0); const sh = cyl(.6, 7, 'parr', '#C99A2E', 0, 0, 0, a); sh.rotation.z = Math.PI / 2; const hd = mesh(new THREE.ConeGeometry(1.7, 3, 14), 'parr', '#C99A2E', '#C99A2E', a); hd.rotation.z = -s * Math.PI / 2; hd.position.x = s * 4.8; pulls.push([a, s]); }

// ───────────── two sheets through the rollers (side view) ─────────────
const NX = 1800, N = grp(scene, NX, 0, 0);
roller(12.5, 9, 'nTop', STEEL, 0, 14.6, N); roller(12.5, 9, 'nBot', STEEL, 0, -14.6, N);
for (const s of [1, -1]) { const c = cyl(5, 9, 'nCoil', AL, -26, s * 12, 0, N, 32); c.rotation.x = Math.PI / 2; const h = cyl(1.4, 11, 'core', '#3A3F46', -26, s * 12, 0, N, 14); h.rotation.x = Math.PI / 2; }
const layerPts = s => { const p = []; for (let i = 0; i <= 30; i++) { const u = i / 30, x = -26 + 26 * u; const y = s * (7 - (7 - 1.05) * ss(u)); p.push([x, y]); } return p; };
const band = (pts, o0, o1, g, col, parent) => { const up = [], dn = []; pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; const nx = -ty / l, ny = tx / l; up.push([q[0] + nx * o1, q[1] + ny * o1]); dn.push([q[0] + nx * o0, q[1] + ny * o0]); }); return shape([...up, ...dn.reverse()], 7, g, col, parent); };
for (const s of [1, -1]) band(layerPts(s), -1.05, 1.05, 'inL', AL, N);
const post_ = []; for (const s of [1, -1]) { const o = band([[0, s * 1.05], [1, s * 1.05]], 0, 1.05, s > 0 ? 'outU' : 'outD', AL, N), i = band([[0, s * 1.05], [1, s * 1.05]], -1.05, 0, s > 0 ? 'inU' : 'inD', AL, N); post_.push([o, i, s]); }

// ───────────── the two sheets opened like a book ─────────────
const OX = 2400, O = grp(scene, OX, 0, 0);
const face = (w, h, g, col, x, z, parent) => { const m = mesh(new THREE.PlaneGeometry(w, h), g, col, col, parent); m.position.set(x, 0, z); return m; };
const backP = grp(O, 0, 0, -.5), frontP = grp(O, 0, 0, .5);
face(20, 30, 'bIn', PAL.reg, 10, .25, backP); face(20, 30, 'bOut', '#F2D783', 10, -.25, backP);
face(20, 30, 'fOut', '#F2D783', 10, .25, frontP); face(20, 30, 'fIn', PAL.reg, 10, -.25, frontP);
for (const x of [5, 8, 15]) face(.7, 26, 'glint2', '#FFF6D8', x, .32, frontP);
cyl(.8, 32, 'spine', '#7E8A91', 0, 0, 0, O, 16);

// ───────────── cooking on either side ─────────────
const CX = 3000, F = grp(scene, CX, 0, 0);
bx(80, 4, 60, 'counterF', WOOD, 0, -3, 0, F);
const tray = (g, col, x, parent, w = 21, d = 27) => { bx(w, .4, d, g, col, x, -.7, 0, parent); for (const s of [-1, 1]) { bx(1.2, 1.3, d, g, col, x + s * w / 2, -.2, 0, parent).rotation.z = -s * .35; bx(w, 1.3, 1.2, g, col, x, -.2, s * d / 2, parent).rotation.x = s * .35; } };
tray('shT', SHINY, -12.5, F); tray('duT', DULL, 12.5, F);
for (const x of [-12.5, 12.5]) {
  for (const [dx, dz, r] of [[-4, -5, 3.3], [3.5, -2, 2.9], [-2, 5, 3.1]]) { const p = ball(r, 'potato', '#D9A45F', x + dx, r * .55, dz, F); p.scale.set(1.25, .75, .95); }
  for (const [dx, dz, ry] of [[4, 6, .5], [3, 10, -.3], [-6, 1.5, 1.4]]) cap([x + dx - 2.6 * Math.cos(ry), .6, dz - 2.6 * Math.sin(ry)], [x + dx + 2.6 * Math.cos(ry), .6, dz + 2.6 * Math.sin(ry)], .9, 'carrot', '#E07B39', F);
}
const ticks = []; for (const x of [-12.5, 12.5]) { const g = grp(F, x, 11, -9); cap([-3, 0, 0], [-1, -2.4, 0], .8, 'tick', '#3E9A74', g); cap([-1, -2.4, 0], [3.8, 3, 0], .8, 'tick', '#3E9A74', g); ticks.push(g); }

// ───────────── non-stick foil ─────────────
const GX = 3600, G = grp(scene, GX, 0, 0);
bx(80, 4, 62, 'counterG', WOOD, 0, -3, 0, G);
bx(32, .4, 36, 'coat', DULL, 0, -.7, 0, G);
for (const s of [-1, 1]) bx(32, .25, 1.6, 'coatEdge', SHINY, 0, -.35 + .2, s * 18.2, G);
const cookies = []; for (const [x, z] of [[-8, -9], [7, -10], [-7, 3], [-2, 13], [8, 4]]) { const g = grp(G, x, .5, z); cyl(3.9, 1.5, 'cookie', '#D69A55', 0, 0, 0, g, 24); for (const [a, b] of [[-1.4, -.6], [1.2, .4], [-.2, 1.7], [.6, -1.8]]) { const c = ball(.55, 'choc', '#5B3A28', a, .8, b, g); c.scale.y = .6; } cookies.push(g); }
const spat = grp(G); bx(8, .35, 7.5, 'spat', STEEL, 0, 0, 0, spat); cap([3.5, .2, 0], [9, 3, 0], .5, 'spat', STEEL, spat); cap([9, 3, 0], [17, 6, 0], 1.2, 'handle', '#3A3F46', spat);

// ───────────── shots: hard cuts ─────────────
const C = (az, el, d, tx, ty, tz = 0) => ({ az, el, d, tx, ty, tz });
const WIDE = C(-22, 27, 232, 0, -11, -2);
const TB = [0, S[1], S[2], S[3], S[4], S[6], S[7], S[8], S[9], END];
const SH = [
  [TB[0], TB[1], WIDE, C(-18, 27, 218, 0, -11, -2)],                  // 0 roll in the kitchen: the hook
  [TB[1], TB[2], C(34, 20, 190, 0, -11, -6), C(26, 24, 165, 0, -10, -4)], // 1 close on the roll
  [TB[2], TB[3], C(-24, 14, 455, MX, -2), C(-12, 10, 390, MX, -2)],   // 2 rolling mill
  [TB[3], TB[4], C(0, 4, 225, TX, -2), C(0, 4, 245, TX, -2)],         // 3 one sheet tears
  [TB[4], TB[5], C(0, 0, 285, NX - 3, 0), C(0, 0, 262, NX - 1, 0)],   // 4 two sheets, shiny faces
  [TB[5], TB[6], C(0, 8, 195, OX + 9, 0), C(0, 8, 232, OX, 0)],       // 5 dull inner faces
  [TB[6], TB[7], C(-6, 46, 265, CX, 1), C(4, 44, 245, CX, 1)],        // 6 either side
  [TB[7], TB[8], C(-16, 46, 240, GX, 0), C(-6, 40, 215, GX, 0)],      // 7 non-stick
  [TB[8], END, C(16, 34, 290, 0, -10, -2), WIDE],                     // 8 back to frame 0
];
const LAST = SH.length - 1;
const CK = ['az', 'el', 'd', 'tx', 'ty', 'tz'];
function camKey(t) {
  const sh = SH.find(x => t < x[1]) || SH[LAST], u = seg(t, sh[0], sh[1]), e = sh === SH[LAST] ? ss(seg(t, sh[0], sh[1] - 0.25)) : u * (2 - u) * 0.5 + u * 0.5;
  const o = {}; for (const f of CK) o[f] = sh[2][f] + (sh[3][f] - sh[2][f]) * e; return o;
}
const SHOT_T = SH.map(x => x[0]).slice(1);

// ───────────── overlay ─────────────
const ov = document.getElementById('ov'), svg = document.getElementById('lines');
const mk = (css, html = '') => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;' + css; d.innerHTML = html; ov.appendChild(d); return d; };
const title = mk('left:60px;top:100px;width:960px;font-weight:800;font-size:88px;line-height:1.05;letter-spacing:-1px;text-shadow:0 0 12px #F3F0EA,0 0 6px #F3F0EA,0 0 3px #F3F0EA', 'SHINY SIDE OR<br>DULL SIDE?');
const rule = mk('left:60px;top:312px;height:4px;background:#25282D;width:960px');
mk('left:60px;top:1480px;font-family:"Plex Mono";font-size:21px;letter-spacing:1px;color:#25282D;border:2px solid #25282D;padding:6px 12px;background:#F3F0EA', 'CUT QUARTER · DWG 007');
const stamp = mk('left:480px;top:1150px;font-weight:900;font-size:56px;letter-spacing:3px;color:#E8472A;border:9px solid #E8472A;padding:6px 20px;background:rgba(243,240,234,.94);opacity:0;transform-origin:50% 50%;white-space:nowrap', "THAT'S WHY");
const sub = mk('left:60px;width:900px;top:1290px;text-align:center;font-weight:800;font-size:68px;line-height:1.05;letter-spacing:.5px;color:#25282D');
const LABELS = [];
const L = (t0, t1, name, line, col, anchor, bxp, byp, w = 430, hold = false) => {
  const el = mk(`width:${w}px;opacity:0;background:rgba(243,240,234,.95);padding:8px 14px;box-sizing:border-box`, `<div style="font-weight:700;font-size:44px;line-height:1.05;color:${col}">${name}</div><div style="font-family:'Plex Mono';font-size:24px;letter-spacing:.5px;color:#4A463F;margin-top:4px">${line}</div>`);
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 9); dot.setAttribute('fill', col); svg.appendChild(dot);
  const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('stroke', col); ln.setAttribute('stroke-width', 4); svg.appendChild(ln);
  LABELS.push({ t0, t1, el, dot, ln, anchor, bxp, byp, w, hold });
};
const Y = '#8F6A14', R_ = PAL.accent, B_ = '#3F5A8A', G_ = '#2F6E5A';
const at = (x, y, z) => () => [x, y, z];
// frame-0 labels (held through the loop)
L(0, TB[1], 'Shiny', 'top of the sheet', Y, at(-7, -9, -2.9), 60, 370, 330, true);
L(0, TB[1], 'Dull', 'underside, folded up', B_, at(7, -13, 14), 690, 370, 330, true);
L(TB[1] + 0.2, TB[2], 'Foil', 'one long thin sheet', C_.ink, at(0, -3, -8), 60, 360, 400);
L(TB[2] + 0.3, TB[3], 'Thick in', 'aluminum strip', C_.ink, at(MX - 26, 2, 8), 60, 360, 380);
L(TB[2] + 1.3, TB[3], 'Steel rollers', 'squeeze it flat', G_, at(MX, 8.6, 12), 340, 210, 400);
L(TB[2] + 2.3, TB[3], 'Thinner out', 'and longer', Y, at(MX + 24, .5, 8), 640, 360, 380);
L(TB[3] + 0.25, TB[4], 'One layer', 'too thin on its own', C_.ink, at(TX - 9, 14, 0), 60, 360, 420);
L(TB[3] + 1.6, TB[4], 'Tear', 'it would split', R_, at(TX + 1, 8, 0), 620, 360, 360);
L(TB[4] + 0.3, TB[5], 'Two sheets', 'rolled together', C_.ink, at(NX - 17, 5, 3), 60, 360, 390);
L(S[5] + 0.3, TB[5], 'Shiny faces', 'touch polished steel', Y, at(NX + 11, 1.9, 3.5), 590, 360, 430);
L(TB[5] + 1.0, TB[6], 'Inner faces', 'touched each other: dull', B_, () => [OX - 9, 9, 2], 60, 360, 480);
L(TB[6] + 0.3, TB[7], 'Shiny up', 'fine', Y, at(CX - 17, 0, -12), 60, 360, 320);
L(TB[6] + 0.9, TB[7], 'Dull up', 'also fine', B_, at(CX + 17, 0, -12), 700, 360, 320);
L(TB[7] + 1.4, TB[8], 'Non-stick coating', 'food goes on this side', R_, at(GX - 11, 0, -14), 60, 360, 520);
const scr = pt => { const v = new THREE.Vector3(pt[0], pt[1], pt[2]).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const fade = (t, a, b, f = 0.2) => ss(seg(t, a, a + f)) * (1 - ss(seg(t, b - 0.08, b)));
const GROUPS = [["Foil has a shiny side", "and a dull side.", "Which one is right?"], ["It comes down to", "how foil is made."], ["Thick aluminum", "is rolled thinner", "and thinner between", "steel rollers."], ["Near the end,", "it's so thin", "it could tear", "on its own."], ["So two sheets go", "through the rollers", "together."], ["The faces touching", "the polished steel", "come out shiny."], ["The faces pressed", "against each other", "come out dull."], ["Same metal.", "Foil makers say", "you can cook", "on either side."], ["Except non-stick foil.", "Put food on", "the coated side,", "usually the dull one."], ["Shiny or dull", "just shows which", "side met the steel."]];
const SUBS = []; GROUPS.forEach((gs, i) => { if (gs.join(' ') !== TXT[i]) throw new Error('subtitle mismatch ' + i); const tot = gs.join('').length; let c = 0; gs.forEach(g => { SUBS.push({ i, t: g.replace(/[.,?:]+$/, ''), a: S[i] + DUR[i] * c / tot, b: S[i] + DUR[i] * (c + g.length) / tot }); c += g.length; }); });

// ───────────── one frame ─────────────
const tmpC = new THREE.Color();
function frame(t) {
  const last = t >= TB[LAST];
  const s = SH.findIndex(x => t < x[1]), shot = s < 0 ? LAST : s;
  K.visible = shot === 0 || shot === 1 || shot === LAST; M.visible = shot === 2; T.visible = shot === 3; N.visible = shot === 4; O.visible = shot === 5; F.visible = shot === 6; G.visible = shot === 7;
  // roller spin
  rollers.forEach(([g, r, p]) => { const top = g.parent.position.y > 0; g.rotation.z = (top ? -1 : 1) * t * 16 / r; });
  if (M.visible) { marksA.forEach((m, i) => { m.position.x = -28 + ((t * 6 + i * 4) % 20); }); marksB.forEach((m, i) => { m.position.x = 8 + ((t * 16 + i * 4) % 22); }); }
  // tear
  if (T.visible) {
    const crack = ss(seg(t, TB[3] + 0.9, TB[3] + 1.7)), open = eo(seg(t, TB[3] + 1.7, TB[3] + 2.5));
    halfL.position.x = -4.2 * open; halfR.position.x = 4.2 * open; halfL.rotation.z = .03 * open; halfR.rotation.z = -.03 * open;
    for (const e of [edgeL, edgeR]) { e.m.visible = crack > 0.02; if (crack > 0.02) e.set(u => jagAt(u * crack), 40); }
    pulls.forEach(([a, s]) => { a.position.x = s * (9 + 4 * open + .7 * Math.sin(t * 8)); });
  }
  // two sheets through the rollers: the faces take their colour as they leave
  if (N.visible) {
    const len = 6 + 24 * ss(seg(t, TB[4] + 0.3, S[5] + 0.4));
    post_.forEach(([o, i, s]) => { for (const m of [o, i]) { m.scale.x = len; } });
    const k = ss(seg(t, S[5] + 0.1, S[5] + 0.7));
    for (const [g, hex] of [['outU', '#E6B94F'], ['outD', '#E6B94F'], ['inU', PAL.reg], ['inD', PAL.reg]]) { tmpC.set(AL).lerp(new THREE.Color(hex), k); dyeU[g].colA.value.copy(tmpC); dyeU[g].colB.value.copy(tmpC); }
  }
  // book
  if (O.visible) frontP.rotation.y = -Math.PI * ss(seg(t, TB[5] + 0.25, TB[5] + 1.6));
  // cooking ticks
  if (F.visible) ticks.forEach((g, i) => { const k = eo(seg(t, TB[6] + 1.6 + i * 0.5, TB[6] + 2.0 + i * 0.5)); g.visible = k > 0; g.scale.setScalar(Math.max(.01, k)); });
  // non-stick: the coating spreads as a front, then one cookie lifts off
  if (G.visible) {
    const u = dyeU.coat; u.colA.value.set(DULL); u.colB.value.set('#EE8C72'); u.O.value.set(GX, -.5, 0); u.R.value = 30 * ss(seg(t, TB[7] + 0.9, TB[7] + 2.4)) - .6;
    const inn = ss(seg(t, TB[7] + 2.4, TB[7] + 3.2)), up = ss(seg(t, TB[7] + 3.3, TB[7] + 4.2));
    spat.position.set(8 + 14 * (1 - inn), .1 + 7 * up, 4); spat.visible = inn > 0;
    cookies[4].position.set(8, .5 + 7 * up, 4);
  }
  // camera
  const c = camKey(last && t > END - 0.25 ? 0 : t), el = deg(c.el), az = deg(c.az);
  camera.position.set(c.tx + Math.sin(az) * c.d * Math.cos(el), c.ty + c.d * Math.sin(el), c.tz + Math.cos(az) * c.d * Math.cos(el));
  camera.up.set(0, 1, 0); camera.lookAt(c.tx, c.ty, c.tz); camera.setViewOffset(W, H, 0, 90, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  lightView.value.copy(LIGHT).transformDirection(camera.matrixWorldInverse);
  scene.updateMatrixWorld(true);
  post.render();
  // overlay
  const tEnd = last && t >= S[9] + 1.6;                // the loop: title and frame-0 labels return
  const bookend = t < TB[1] || tEnd;
  title.style.opacity = rule.style.opacity = bookend ? 1 : 0;
  for (const b of LABELS) {
    const a = b.hold ? (bookend ? 1 : 0) : fade(t, b.t0, b.t1); b.el.style.opacity = a; b.dot.setAttribute('opacity', a); b.ln.setAttribute('opacity', a);
    if (a <= 0.001) continue;
    const [x, y] = scr(b.anchor()); b.el.style.left = b.bxp + 'px'; b.el.style.top = b.byp + 'px';
    b.dot.setAttribute('cx', x); b.dot.setAttribute('cy', y); b.ln.setAttribute('x1', x); b.ln.setAttribute('y1', y);
    b.ln.setAttribute('x2', clamp(x, b.bxp + 30, b.bxp + b.w - 30)); b.ln.setAttribute('y2', y < b.byp ? b.byp : b.byp + 100);
  }
  const sb = t < 0.3 || t > END - 0.3 ? null : SUBS.find(x => t >= x.a && t < x.b);
  sub.innerHTML = sb ? `<span style="background:rgba(243,240,234,.95);padding:2px 16px;box-decoration-break:clone;-webkit-box-decoration-break:clone;line-height:1.3">${sb.t.toUpperCase()}</span>` : ''; sub.style.opacity = sb ? 1 : 0;
  const st = (t < END - 0.45) ? ss(seg(t, S[9] + 0.7, S[9] + 0.9)) : 0; stamp.style.opacity = st; stamp.style.transform = `rotate(-9deg) scale(${1.5 - 0.5 * st})`;
}
const post = makeOutline(renderer, scene, camera, W * PR, H * PR, PAL, parts);
window.render = t => frame(t);
window.TEXTS = () => [];
{ const ev = []; SHOT_T.forEach(t => ev.push({ t: +t.toFixed(3), type: 'cut' }));
  [['roll', TB[2] + 0.1], ['tear', TB[3] + 1.7], ['shine', S[5] + 0.1], ['open', TB[5] + 0.25], ['tick', TB[6] + 1.6], ['tick', TB[6] + 2.1], ['coat', TB[7] + 0.9], ['lift', TB[7] + 3.3], ['stamp', S[9] + 0.7]].forEach(([type, t]) => ev.push({ t: +t.toFixed(3), type }));
  window.EV = ev; window.S = S; }
frame(0);
document.fonts.ready.then(() => { window.READY = true; });
