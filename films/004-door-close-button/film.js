// Does the door-close button do anything? — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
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
const DUR = [4.612, 1.609, 5.134, 4.464, 3.402, 2.632, 3.431, 3.416, 2.393, 2.969];
const TXT = ["That door-close button in the elevator? In America, it often does nothing.", "Here's what's really behind it.", "Since 1990, a disability law has shaped how these doors behave.", "They must stay open at least three seconds, so wheelchair users can get in.", "Press close inside that window, and it can't cut it short.", "And some owners switch the button off completely.", "But firefighters turn a key, and everything changes.", "Now the doors close only while they hold that very button.", "The open button? That one does work.", "So keep pressing door-close. It might do nothing."];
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
const C_ = { wall: '#D9D1C2', floor: '#B7AD9C', steel: '#AFB9BF', frame: '#7E8A91', lam: '#C7AE85', carfl: '#8E8578', plate: '#98A2A8', btn: '#F1EEE6', ink: '#25282D', off: '#8F8B84' };

// ───────────── lobby (taken away in shot B) ─────────────
const lobby = grp(), wallG = grp(lobby);
bx(84, 190, 3, 'wall', C_.wall, -64, 95, 4, wallG); bx(84, 190, 3, 'wall', C_.wall, 64, 95, 4, wallG); bx(44, 108, 3, 'wall', C_.wall, 0, 136, 4, wallG);
for (const sx of [-1, 1]) bx(3.4, 85, 4, 'frame', C_.frame, sx * 23.7, 42.5, 4.6, wallG);
bx(50.8, 3.4, 4, 'frame', C_.frame, 0, 83.7, 4.6, wallG);
// floor indicator above the door
bx(22, 9, 2, 'ind', C_.ink, 0, 92.5, 6, wallG);
{ const tri = new THREE.Shape(); tri.moveTo(-2.2, -1.8); tri.lineTo(2.2, -1.8); tri.lineTo(0, 2.2); const m = mesh(new THREE.ShapeGeometry(tri), 'arrow', PAL.power, PAL.power, wallG); m.position.set(-5, 92.5, 7.2); }
const SEG = { '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', 'G': 'afedc' };
function digit(ch, x, y, z, s, g, col, parent, mirror = 1) { const P = { a: [0, 1, 1, .24], g: [0, 0, 1, .24], d: [0, -1, 1, .24], f: [-.5, .5, .24, 1], b: [.5, .5, .24, 1], e: [-.5, -.5, .24, 1], c: [.5, -.5, .24, 1] }; for (const k of SEG[ch]) { const [px, py, w, h] = P[k]; bx(w * s, h * s, .3, g, col, x + mirror * px * s, y + py * s, z, parent); } }
digit('3', 3.5, 92.5, 7.3, 2.6, 'lit', PAL.power, wallG);
// hall call buttons
bx(7, 15, 1.4, 'hall', C_.plate, 35, 45, 6, wallG); for (const [y, up] of [[48.5, 1], [41.5, -1]]) { const c = cyl(2.3, 1, 'hbtn', C_.btn, 35, y, 7.1, wallG); c.rotation.x = Math.PI / 2; const tri = new THREE.Shape(); tri.moveTo(-1.1, -.8 * up); tri.lineTo(1.1, -.8 * up); tri.lineTo(0, 1.1 * up); const m = mesh(new THREE.ShapeGeometry(tri), 'htri', C_.ink, C_.ink, wallG); m.position.set(35, y, 7.8); }
// potted plant
cyl(6, 13, 'pot', '#A9694B', -41, 6.5, 16, lobby); for (const [x, y, z, r] of [[-41, 20, 16, 7.5], [-46, 27, 15, 5.5], [-37, 28, 17, 6], [-42, 35, 16, 5]]) ball(r, 'leaf', '#6E9C63', x, y, z, lobby);
bx(220, 2, 90, 'lfloor', C_.floor, 0, -1.3, 50, lobby);
// hall doors (outer) ride with the lobby
const hallL = bx(22, 82, 1, 'hdoor', C_.steel, 11, 41, 1.8, lobby), hallR = bx(22, 82, 1, 'hdoor', C_.steel, -11, 41, 1.8, lobby);

// ───────────── the car ─────────────
const car = grp();
bx(70, 2.4, 56, 'cfloor', C_.carfl, 0, -1.2, -28.6, car);
const back = grp(car); bx(70, 100, 1.4, 'cback', C_.lam, 0, 50, -56, back); { const r = cyl(1.3, 58, 'rail', C_.steel, 0, 37, -52.5, back); r.rotation.z = Math.PI / 2; } bx(48, 40, .5, 'mirror', '#D7E3E8', 0, 66, -55, back);
const sides = [-1, 1].map(sx => bx(1.4, 100, 56, 'cside', C_.lam, sx * 35, 50, -28, car));
const roof = grp(car); bx(72, 3, 58, 'croof', C_.frame, 0, 101.5, -28, roof); for (const x of [-18, 18]) bx(16, .6, 26, 'lamp', '#FBF3D6', x, 99.6, -28, roof);
for (const sx of [-1, 1]) bx(13, 100, 1, 'cfront', C_.lam, sx * 28.5, 50, -1.8, car);
bx(44, 18, 1, 'cfront', C_.lam, 0, 91, -1.8, car);
const carL = bx(22, 82, 1, 'cdoor', C_.steel, 11, 41, -.4, car), carR = bx(22, 82, 1, 'cdoor', C_.steel, -11, 41, -.4, car);
const setDoors = o => { for (const [m, s] of [[carL, 1], [carR, -1], [hallL, 1], [hallR, -1]]) m.position.x = s * (11 + 21 * o); };

// button panel on the inside of the front wall (seen from inside: screen-right is -x)
const PX = -28.5, panel = grp(car);
bx(11.4, 46, .8, 'plate', C_.plate, PX, 45, -2.6, panel);
const disc = (x, y, r, g, col) => { const c = cyl(r, 1, g, col, x, y, -3.4, panel); c.rotation.x = Math.PI / 2; return c; };
[['5', 2.4, 62], ['6', -2.4, 62], ['3', 2.4, 56], ['4', -2.4, 56], ['1', 2.4, 50], ['2', -2.4, 50]].forEach(([n, dx, y]) => { disc(PX + dx, y, 2.1, 'fbtn', C_.btn); digit(n, PX + dx, y, -4.1, 1.45, 'fnum', C_.ink, panel, -1); });
function arrows(cx, cy, inward, g) { for (const s of [-1, 1]) { const tri = new THREE.Shape(); const tip = inward ? .25 : 1.75, base = inward ? 1.75 : .25; tri.moveTo(s * base, -.95); tri.lineTo(s * base, .95); tri.lineTo(s * tip, 0); const m = mesh(new THREE.ShapeGeometry(tri), g, C_.ink, C_.ink, panel); m.position.set(cx, cy, -4.05); } bx(.28, 2.4, .2, g, C_.ink, cx, cy, -4.05, panel); }
const openBtn = disc(PX + 2.6, 41.5, 2.5, 'open', C_.btn); arrows(PX + 2.6, 41.5, false, 'openS');
const closeBtn = disc(PX - 2.6, 41.5, 2.5, 'close', C_.btn); arrows(PX - 2.6, 41.5, true, 'closeS');
disc(PX, 30.5, 3, 'keyR', PAL.neutral); const keyG = grp(panel, PX, 30.5, -4.4); bx(.9, 3.4, 1, 'slot', C_.ink, 0, 0, 0, keyG); const keyBow = grp(keyG); cyl(.6, 3, 'key', PAL.power, 0, 0, -1.6, keyBow).rotation.x = Math.PI / 2; const bow = mesh(new THREE.TorusGeometry(1.7, .55, 10, 24), 'key', PAL.power, PAL.power, keyBow); bow.position.set(0, 0, -3.4); bow.rotation.y = Math.PI / 2;

// ───────────── the hand (finger tip at the origin of its group) ─────────────
const hand = grp();
cap([0, 0, -.6], [-4.6, -2.6, -2.6], 1.05, 'skin', '#C98F6C', hand);
cap([-6, -4.2, -3.4], [-9, -7.6, -4.6], 2.7, 'skin', '#C98F6C', hand);
for (const k of [0, 1, 2]) cap([-6.2 - k * 1.25, -2.6 - k * 1.7, -3.2], [-3.6 - k * 1.1, -4.6 - k * 1.7, -2.4], 1.0, 'skin', '#C98F6C', hand);
cap([-4.4, -7.4, -4], [-1.8, -4.2, -2.2], 1.05, 'skin', '#C98F6C', hand);
cap([-10.6, -10, -5.2], [-22, -24, -8], 3.3, 'sleeve', '#3F4A5C', hand);
const stripe = mesh(new THREE.TorusGeometry(3.45, .55, 10, 28), 'stripe', PAL.power, PAL.power, hand); stripe.position.set(-12, -11.7, -5.6); stripe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-11.4, -14, -2.8).normalize());
// the sleeve goes down and toward screen-right (-x)

// ───────────── the shaft: rails, cables, motor, counterweight, controller ─────────────
const shaft = grp();
for (const sx of [-1, 1]) bx(2.2, 290, 2.2, 'guide', C_.frame, sx * 39, 105, -30, shaft);
for (let y = -20; y <= 240; y += 52) for (const sx of [-1, 1]) bx(8, 1.6, 2.2, 'guide', C_.frame, sx * 43, y, -30, shaft);
for (const x of [-4, 0, 4]) cyl(.55, 86, 'cable', PAL.trans, x, 145, -28, shaft, 10);
bx(16, 5, 10, 'yoke', C_.frame, 0, 105, -28, shaft);
const wheel = grp(shaft, -12, 188, -28); { const w = mesh(new THREE.TorusGeometry(14, 2.4, 14, 48), 'sheave', PAL.trans, PAL.trans, wheel); for (let k = 0; k < 4; k++) bx(26, 2, 2, 'sheave', PAL.trans, 0, 0, 0, wheel).rotation.z = k * Math.PI / 4; cyl(3.4, 6, 'hub', C_.ink, 0, 0, 0, wheel).rotation.x = Math.PI / 2; }
cyl(9, 16, 'motor', PAL.trans, -12, 188, -40, shaft).rotation.x = Math.PI / 2;
bx(96, 3, 34, 'beam', C_.frame, 0, 170, -38, shaft);
for (const x of [-27, -25]) cyl(.55, 130, 'cable', PAL.trans, x, 125, -60, shaft, 10);
const cw = grp(shaft, -48, 50, -44); for (let k = 0; k < 7; k++) bx(12, 6, 10, 'cw', '#6E6A64', 0, k * 6.6, 0, cw); cyl(.55, 100, 'cable', PAL.trans, 0, 92, 0, cw, 10);
// controller cabinet with the door-close setting switch
const CT = [34, 192, -20], ctl = grp(shaft, ...CT);
bx(30, 36, 8, 'cab', PAL.reg, 0, 0, -5, ctl); bx(25, 31, 1, 'cabface', '#E4E1DA', 0, 0, -.6, ctl);
for (let k = 0; k < 4; k++) { bx(7, 3, 1, 'chip', C_.ink, -6, 10 - k * 6, .4, ctl); ball(.9, 'led' + k, PAL.power, 1, 10 - k * 6, .6, ctl); }
bx(7, 13, 1.4, 'swbase', C_.frame, 7.5, -4, .6, ctl); const lever = grp(ctl, 7.5, -4, 1.4); cap([0, 0, 0], [0, 4.6, 2.6], 1.25, 'lever', C_.ink, lever);
const wireD = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[7.5, -12, 0], [6, -20, 0], [-6, -24, -2], [-10, -44, -4]].map(p => new THREE.Vector3(...p))), 80, .8, 10), 'wireD', PAL.reg, PAL.reg, ctl);

// ───────────── wheelchair and rider (faces -z, rolls into the car) ─────────────
const chair = grp(); const wheels = [];
for (const sx of [-1, 1]) { const w = grp(chair, sx * 9.5, 10.5, 2); w.rotation.y = Math.PI / 2; const spin = grp(w); mesh(new THREE.TorusGeometry(10, 1.1, 10, 44), 'tyre', C_.ink, C_.ink, spin); mesh(new THREE.TorusGeometry(8.2, .45, 8, 40), 'hrim', C_.steel, C_.steel, spin).position.z = sx * 1.2; for (let k = 0; k < 4; k++) bx(19, .45, .45, 'spoke', C_.frame, 0, 0, 0, spin).rotation.z = k * Math.PI / 4; cyl(1.4, 2.6, 'hubc', C_.frame, 0, 0, 0, spin).rotation.x = Math.PI / 2; wheels.push(spin);
  const c = mesh(new THREE.TorusGeometry(2.6, .9, 8, 24), 'tyre', C_.ink, C_.ink, chair); c.position.set(sx * 7, 3.4, -13); c.rotation.y = Math.PI / 2;
  cap([sx * 7, 5.5, -13], [sx * 7, 17, -10], .7, 'cframe', '#3D6FA8', chair); cap([sx * 7.6, 17, -10], [sx * 7.6, 17, 9], .7, 'cframe', '#3D6FA8', chair); cap([sx * 7.6, 17, 8], [sx * 7.6, 39, 11], .7, 'cframe', '#3D6FA8', chair); cap([sx * 7, 9, -16], [sx * 7, 17, -10], .6, 'cframe', '#3D6FA8', chair);
  cap([sx * 3.6, 22, 5], [sx * 4, 23, -9], 3, 'trou', '#4A5268', chair); cap([sx * 4, 22, -10], [sx * 4.4, 9, -15], 2.2, 'trou', '#4A5268', chair); cap([sx * 4.4, 7, -15], [sx * 4.4, 7, -18.5], 1.8, 'shoe', C_.ink, chair);
  cap([sx * 7.6, 39, 5], [sx * 10, 30, 3], 1.9, 'top', '#4F8F7E', chair); cap([sx * 10, 30, 3], [sx * 9.6, 23, -2], 1.6, 'skin', '#C98F6C', chair); }
bx(15, 1.8, 17, 'seat', C_.ink, 0, 18, 0, chair); bx(15, 16, 1.6, 'seat', C_.ink, 0, 30, 10, chair); bx(13, 1.2, 5, 'seat', C_.ink, 0, 7, -17, chair);
cap([0, 26, 6], [0, 39, 6], 6, 'top', '#4F8F7E', chair); ball(5.6, 'skin', '#C98F6C', 0, 52, 5, chair); { const h = mesh(new THREE.SphereGeometry(6, 24, 14, 0, Math.PI * 2, 0, Math.PI * .55), 'hair', '#4A3628', '#4A3628', chair); h.position.set(0, 52.6, 5.6); h.rotation.x = .35; }

// ───────────── shots: hard cuts ─────────────
const C = (az, el, d, tx, ty, tz = 0) => ({ az, el, d, tx, ty, tz });
const WIDE = C(-7, 4, 470, 0, 56, 0);
const TB = [S[0], S[1], S[2] + 2.0, S[3], S[4], S[5], S[6], S[7], S[8], S[9], END]; TB[0] = 0;
const SH = [
  [TB[0], TB[1], WIDE, C(-6, 4, 455, 0, 56, 0)],                          // A  the lobby: the hook
  [TB[1], TB[2], C(-20, 6, 900, -2, 98, -25), C(-10, 5, 1010, -2, 108, -25)], // B  wall lifts away: the whole lift in its shaft
  [TB[2], TB[3], C(30, 8, 540, 0, 55, 20), C(24, 7, 500, 0, 56, 15)],       // C  since 1990
  [TB[3], TB[4], C(-36, 10, 500, 0, 58, 14), C(-28, 9, 465, 0, 60, 8)],     // D  three seconds to get in
  [TB[4], TB[5], C(180 - 16, 4, 240, -22, 43, -3), C(180 - 11, 3, 205, -25, 42, -3)],   // E  press close: nothing
  [TB[5], TB[6], C(8, 4, 320, 33, 182, -20), C(3, 3, 275, 34, 185, -20)],   // F  switched off in the controller
  [TB[6], TB[7], C(180 - 22, 6, 200, -27, 35, -3), C(180 - 14, 5, 170, -28, 34, -3)],  // G  the fire key
  [TB[7], TB[8], C(180 - 5, 4, 460, -7, 46, 0), C(180 - 3, 4, 430, -9, 46, 0)],        // H  hold to close
  [TB[8], TB[9], C(180 - 12, 5, 330, -15, 45, 0), C(180 - 8, 4, 300, -17, 45, 0)],    // I  the open button
  [TB[9], END, C(-8, 4, 492, 0, 56, 0), WIDE],                             // J  back to the first frame
];
const CK = ['az', 'el', 'd', 'tx', 'ty', 'tz'];
function camKey(t) {
  const sh = SH.find(x => t < x[1]) || SH[SH.length - 1], u = seg(t, sh[0], sh[1]), e = sh === SH[SH.length - 1] ? ss(u) : u * (2 - u) * 0.5 + u * 0.5;
  const o = {}; for (const f of CK) o[f] = sh[2][f] + (sh[3][f] - sh[2][f]) * e; return o;
}
const SHOT_T = SH.map(x => x[0]).slice(1);

// ───────────── story moments ─────────────
const T_PRESS = TB[4] + 0.75, T_OFF = TB[5] + 1.05, T_KEY = TB[6] + 0.95, T_HOLD = TB[7] + 0.55, T_REL = TB[7] + 2.45, T_OPEN = TB[8] + 0.7;

// ───────────── overlay ─────────────
const ov = document.getElementById('ov'), svg = document.getElementById('lines');
const mk = (css, html = '') => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;' + css; d.innerHTML = html; ov.appendChild(d); return d; };
const title = mk('left:60px;top:100px;width:960px;font-weight:800;font-size:92px;line-height:1.03;letter-spacing:-1px', 'DOES THIS BUTTON<br>DO ANYTHING?');
const rule = mk('left:60px;top:316px;height:3px;background:#25282D;width:0');
const block = mk('left:60px;top:1796px;font-family:"Plex Mono";font-size:21px;letter-spacing:1px;color:#25282D;border:2px solid #25282D;padding:6px 12px;background:#F3F0EA', 'CUT QUARTER · DWG 004');
// detail view of the button (a drawing bubble) for the first and last shot
const detail = mk('left:750px;top:1045px;width:270px;height:295px', `<svg width="270" height="300" viewBox="0 0 360 400"><circle cx="180" cy="180" r="160" fill="#F3F0EA" stroke="#25282D" stroke-width="5"/><circle cx="180" cy="180" r="104" fill="#F1EEE6" stroke="#E8472A" stroke-width="14"/><path d="M112 135 L166 180 L112 225 Z M248 135 L194 180 L248 225 Z" fill="#25282D"/><rect x="176" y="126" width="8" height="108" fill="#25282D"/><text x="180" y="384" text-anchor="middle" font-family="Plex Mono" font-size="28" fill="#25282D">DETAIL A · DOOR CLOSE</text></svg>`);
const stamp = mk('left:90px;top:1110px;font-weight:900;font-size:62px;letter-spacing:3px;color:#E8472A;border:9px solid #E8472A;padding:6px 22px;background:rgba(243,240,234,.9);opacity:0;transform-origin:50% 50%;white-space:nowrap', "THAT'S WHY");
const big = mk('left:60px;top:120px;width:960px;text-align:center;font-weight:800;font-size:150px;line-height:1;letter-spacing:-2px;color:#25282D;opacity:0');
const ring = mk('left:410px;top:56px;width:260px;height:260px;opacity:0');
const sub = mk('left:60px;width:900px;top:1368px;text-align:center;font-weight:800;font-size:76px;line-height:1.05;letter-spacing:.5px;color:#25282D;text-shadow:0 0 14px #F3F0EA,0 0 8px #F3F0EA,0 0 4px #F3F0EA,0 0 4px #F3F0EA');
const LABELS = [];
const L = (t0, t1, name, line, col, anchor, bxp, byp, w = 430) => {
  const el = mk(`width:${w}px;opacity:0;background:rgba(243,240,234,.94);padding:8px 14px;box-sizing:border-box`, `<div style="font-weight:700;font-size:44px;line-height:1.05;color:${col}">${name}</div><div style="font-family:'Plex Mono';font-size:24px;letter-spacing:.5px;color:#4A463F;margin-top:4px">${line}</div>`);
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 9); dot.setAttribute('fill', col); svg.appendChild(dot);
  const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('stroke', col); ln.setAttribute('stroke-width', 4); svg.appendChild(ln);
  LABELS.push({ t0, t1, el, dot, ln, anchor, bxp, byp, w });
};
L(TB[1] + 0.7, TB[2], 'Controller', 'it runs the doors', '#6573B8', () => [34, 184, -20], 620, 560, 420);
L(TB[1] + 1.2, TB[2], 'The car', 'what you stand in', '#25282D', () => [22, 62, 0], 710, 960, 340);
L(TB[5] + 0.15, T_OFF, 'Door close: ON', 'a setting in the controller', '#6573B8', () => [41.5, 188, -18], 90, 1150, 520);
L(T_OFF, TB[6], 'Door close: OFF', "the owner's choice", '#25282D', () => [41.5, 188, -18], 90, 1150, 520);
L(TB[6] + 0.3, TB[7], 'Fire service', "a firefighter's key", '#B8902E', () => [PX, 30.5, -4], 80, 1150, 440);
L(T_HOLD + 0.2, T_REL, 'Holding', 'the doors close', '#B8902E', () => [PX - 2.6, 41.5, -4], 560, 330, 400);
L(T_REL, TB[8], 'Let go', 'they open again', PAL.accent, () => [PX - 2.6, 41.5, -4], 560, 330, 400);
L(T_OPEN, TB[9], 'Door open', 'this one responds', '#B8902E', () => [PX + 2.6, 41.5, -4], 80, 330, 420);
const scr = pt => { const v = new THREE.Vector3(pt[0], pt[1], pt[2]).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const fade = (t, a, b, f = 0.2) => ss(seg(t, a, a + f)) * (1 - ss(seg(t, b - 0.08, b)));
const GROUPS = [["That door-close button", "in the elevator?", "In America,", "it often does nothing."], ["Here's what's", "really behind it."], ["Since 1990,", "a disability law", "has shaped how", "these doors behave."], ["They must stay open", "at least three seconds,", "so wheelchair users", "can get in."], ["Press close", "inside that window,", "and it can't", "cut it short."], ["And some owners", "switch the button", "off completely."], ["But firefighters", "turn a key,", "and everything changes."], ["Now the doors", "close only while", "they hold", "that very button."], ["The open button?", "That one does work."], ["So keep pressing", "door-close.", "It might do nothing."]];
const SUBS = []; GROUPS.forEach((gs, i) => { if (gs.join(' ') !== TXT[i]) throw new Error('subtitle mismatch ' + i); const tot = gs.join('').length; let c = 0; gs.forEach(g => { SUBS.push({ i, t: g.replace(/[.,?]+$/, ''), a: S[i] + DUR[i] * c / tot, b: S[i] + DUR[i] * (c + g.length) / tot }); c += g.length; }); });
// ───────────── one frame ─────────────
function frame(t) {
  const last = t >= TB[9], tv = last ? t - END : t;
  const inB = t >= TB[1] && t < TB[2];
  // doors
  let o = 0.55;
  if (t >= TB[1] && t < TB[2]) o = 0;
  else if (t >= TB[2] && t < TB[4]) o = 1;
  else if (t >= TB[4] && t < TB[5]) o = 1;
  else if (t >= TB[5] && t < TB[7]) o = 1;
  else if (t >= TB[7] && t < TB[8]) o = t < T_REL ? 1 - 0.82 * seg(t, T_HOLD, T_REL) : 0.18 + 0.82 * ss(seg(t, T_REL, T_REL + 0.6));
  else if (t >= TB[8] && t < TB[9]) o = 0.05 + 0.95 * ss(seg(t, T_OPEN, T_OPEN + 1.0));
  setDoors(o);
  // lobby: removed for the shaft and for every view from inside
  const inside = t >= TB[4] && t < TB[9];
  const lift = inB ? ss(seg(t, TB[1] + 0.02, TB[1] + 0.55)) : 0;
  lobby.visible = !inside || t >= TB[7]; wallG.visible = !inside; lobby.position.y = lift * 260; if (lift >= 1) lobby.visible = false;
  back.visible = !inside; roof.visible = !inside; sides[0].visible = !inside || (t >= TB[6] && t < TB[7]);
  shaft.visible = inB || (t >= TB[5] && t < TB[6]);
  car.visible = !(t >= TB[5] && t < TB[6]);
  wheel.rotation.z = t * 1.4;
  // wheelchair: waits, then rolls in
  chair.visible = t >= TB[2] && t < TB[4];
  const cz = t < TB[3] ? 62 - 26 * ss(seg(t, TB[2], TB[3])) : 36 - 62 * ss(seg(t, TB[3] + 0.2, TB[4] - 0.5));
  chair.position.set(0, 0, cz); for (const w of wheels) w.rotation.z = (cz - 62) / 10;
  // hand
  let hv = false, target = null, push = 0;
  if (t >= TB[4] && t < TB[5]) { hv = true; target = closeBtn.position; push = ss(seg(t, T_PRESS - 0.35, T_PRESS)) - 0.55 * ss(seg(t, T_PRESS + 0.25, T_PRESS + 0.45)) + 0.55 * ss(seg(t, T_PRESS + 0.6, T_PRESS + 0.75)) - 0.55 * ss(seg(t, T_PRESS + 0.95, T_PRESS + 1.15)) + 0.55 * ss(seg(t, T_PRESS + 1.3, T_PRESS + 1.45)); }
  else if (t >= TB[7] && t < TB[8]) { hv = true; target = closeBtn.position; push = ss(seg(t, T_HOLD - 0.35, T_HOLD)) - ss(seg(t, T_REL, T_REL + 0.35)); }
  else if (t >= TB[8] && t < TB[9]) { hv = true; target = openBtn.position; push = ss(seg(t, T_OPEN - 0.45, T_OPEN)); }
  hand.visible = hv; if (hv) hand.position.set(target.x - 3 * (1 - push), target.y - 4.5 * (1 - push), -4.3 - 5 * (1 - push));
  const pressing = hv && push > 0.93;
  // buttons
  const fire = t >= T_KEY && t < TB[8], off = t >= T_OFF && t < TB[6];
  setCol('close', fire ? PAL.accent : (pressing && target === closeBtn.position ? PAL.power : C_.btn));
  setCol('open', pressing && target === openBtn.position ? PAL.power : C_.btn);
  setCol('plate', C_.plate); setCol('keyR', fire ? PAL.accent : PAL.neutral);
  keyG.rotation.z = -Math.PI / 2 * ss(seg(t, T_KEY - 0.35, T_KEY)) * (last || t >= TB[8] ? 0 : 1);
  keyBow.visible = t >= TB[6] && t < TB[8]; keyBow.position.z = -5 * (1 - ss(seg(t, TB[6] + 0.1, TB[6] + 0.55)));
  // controller
  lever.rotation.x = 2.1 * ss(seg(t, T_OFF - 0.2, T_OFF)) * (t < TB[6] ? 1 : 0); setCol('wireD', off ? C_.off : PAL.reg);
  for (let k = 0; k < 4; k++) setCol('led' + k, (k === 2 && off) ? C_.off : (Math.floor(t * 3 + k) % 3 ? PAL.power : '#C9C4B8'));
  // camera
  const c = camKey(t), el = deg(c.el), az = deg(c.az);
  camera.position.set(c.tx + Math.sin(az) * c.d * Math.cos(el), c.ty + c.d * Math.sin(el), c.tz + Math.cos(az) * c.d * Math.cos(el));
  camera.up.set(0, 1, 0); camera.lookAt(c.tx, c.ty, c.tz); camera.setViewOffset(W, H, 0, 140, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  lightView.value.copy(LIGHT).transformDirection(camera.matrixWorldInverse);
  post.render();
  // overlay
  const bookend = t < TB[1] || last;
  title.style.opacity = bookend ? 1 : 0; rule.style.opacity = bookend ? 1 : 0; rule.style.width = '960px';
  detail.style.opacity = bookend ? 1 : 0;
  for (const b of LABELS) {
    const a = fade(t, b.t0, b.t1); b.el.style.opacity = a; b.dot.setAttribute('opacity', a); b.ln.setAttribute('opacity', a);
    if (a <= 0.001) continue;
    const [x, y] = scr(b.anchor()); b.el.style.left = b.bxp + 'px'; b.el.style.top = b.byp + 'px';
    b.dot.setAttribute('cx', x); b.dot.setAttribute('cy', y); b.ln.setAttribute('x1', x); b.ln.setAttribute('y1', y);
    b.ln.setAttribute('x2', clamp(x, b.bxp + 30, b.bxp + b.w - 30)); b.ln.setAttribute('y2', y < b.byp ? b.byp : b.byp + 104);
  }
  // 1990
  const y90 = t >= TB[2] && t < TB[3]; big.style.opacity = y90 ? 1 : 0;
  big.innerHTML = y90 ? `1990<div style="font-size:30px;font-weight:600;color:#4A463F;letter-spacing:0;margin-top:8px;font-family:'Plex Mono'">AMERICANS WITH DISABILITIES ACT</div>` : '';
  // the three-second minimum (control colour)
  let rem = null;
  if (t >= TB[3] + 0.45 && t < TB[4]) rem = 3 - (t - TB[3] - 0.45);
  else if (t >= TB[4] && t < TB[5]) rem = 3 - (t - TB[4] - 0.1);
  if (rem !== null && rem <= 0) rem = null;
  ring.style.opacity = rem === null ? 0 : 1; ring.style.left = (t >= TB[4] ? 90 : 410) + 'px';
  if (rem !== null) { const r = clamp(rem, 0, 3), len = 2 * Math.PI * 105; ring.innerHTML = `<svg width="260" height="300"><circle cx="130" cy="130" r="105" fill="#F3F0EA" stroke="#DDD8CF" stroke-width="22"/><circle cx="130" cy="130" r="105" fill="none" stroke="#8A97D4" stroke-width="22" stroke-dasharray="${len * r / 3} ${len}" transform="rotate(-90 130 130)"/><text x="130" y="160" text-anchor="middle" font-family="Inter" font-weight="800" font-size="92" fill="#25282D">${Math.ceil(r - 0.001)}s</text><text x="130" y="274" text-anchor="middle" font-family="Plex Mono" font-size="25" fill="#25282D">MINIMUM HOLD</text></svg>`; }
  const sb = t < S[1] - 0.1 ? null : SUBS.find(x => t >= x.a && t < x.b);
  sub.textContent = sb ? sb.t.toUpperCase() : ''; sub.style.opacity = sb ? 1 : 0;
  const st = (t < END - 0.45) ? ss(seg(t, TB[9] + 1.2, TB[9] + 1.4)) : 0; stamp.style.opacity = st; stamp.style.transform = `rotate(-9deg) scale(${1.5 - 0.5 * st})`;
}
const post = makeOutline(renderer, scene, camera, W * PR, H * PR, PAL, parts);
window.render = t => frame(t);
window.TEXTS = () => [];
{ const ev = []; SHOT_T.forEach(t => ev.push({ t: +t.toFixed(3), type: 'cut' }));
  [['press', T_PRESS], ['press', T_PRESS + 0.7], ['press', T_PRESS + 1.4], ['switch', T_OFF], ['key', T_KEY], ['hold', T_HOLD], ['release', T_REL], ['press', T_OPEN], ['ding', TB[8] + 1.75], ['stamp', TB[9] + 1.2]].forEach(([type, t]) => ev.push({ t: +t.toFixed(3), type }));
  for (let k = 0; k < 3; k++) ev.push({ t: +(TB[3] + 0.45 + k).toFixed(3), type: 'tick' });
  window.EV = ev; window.S = S; }
frame(0);
document.fonts.ready.then(() => { window.READY = true; });
