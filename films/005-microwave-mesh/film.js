// Why don't microwaves leak through the holes in the door? Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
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
const DUR = [4.593, 1.824, 4.197, 3.717, 4.054, 3.847, 3.926, 3.19, 2.264, 3.729];
const TXT = ["Your microwave door has holes in it. So why don't the microwaves get out?", "Look closely at that metal mesh.", "The microwaves inside are waves about twelve centimetres long.", "The holes in the mesh are only a millimetre or two across.", "To a wave that big, a hole that small looks like solid metal.", "So the waves bounce back into the oven and keep heating your food.", "Visible light has waves over a hundred thousand times shorter.", "To light, those same holes are wide open windows.", "One mesh. Two very different worlds.", "That's why you can watch your food, while the microwaves stay in."];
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

// ───────────── kitchen ─────────────
const kit = grp(), room = grp(kit);
bx(180, 2.4, 60, 'counter', C_.counter, 0, -1.2, 2, room);
bx(180, 70, 40, 'lower', C_.wood, 0, -37.5, -2, room);
for (const x of [-60, -20, 20, 60]) { bx(36, .8, .8, 'drawline', C_.trim, x, -16, 18.6, room); bx(12, 1.4, 1.4, 'knob', C_.trim, x, -9, 19, room); bx(.8, 50, .8, 'drawline', C_.trim, x + 20, -28, 18.4, room); }
bx(220, 190, 2, 'wall', C_.wall, 0, 95, -29, room);
for (let y = 9; y < 60; y += 10) bx(200, .35, .3, 'grout', C_.tile, 0, y, -27.8, room);
for (let r = 0; r < 6; r++) for (let x = -96 + (r % 2) * 9; x < 100; x += 18) bx(.35, 10, .3, 'grout', C_.tile, x, 4 + r * 10, -27.8, room);
for (const x of [-37, 0, 37]) { rbx(36, 40, 16, 1, 'upper', C_.wood, x, 84, -20, room); bx(1.4, 9, 1.4, 'knob', C_.trim, x + 13, 72, -11.4, room); }
cyl(4.6, 10, 'mug', '#4F8F7E', 34, 5, 12, room); { const h = mesh(new THREE.TorusGeometry(3, .9, 10, 24), 'mug', '#4F8F7E', '#4F8F7E', room); h.position.set(39, 5.4, 12); }
cyl(4.4, 12, 'jar', '#A9694B', -36, 6, -8, room); for (const [dx, a] of [[-2, .22], [0, -.06], [2.2, -.28]]) { cap([-36 + dx, 10, -8], [-36 + dx - a * 14, 24, -8], .55, 'spoon', C_.wood, room); ball(1.9, 'spoon', C_.wood, -36 + dx - a * 14, 25, -8, room).scale.set(1, 1.5, .5); }

// ───────────── the oven ─────────────
const oven = grp(kit);
for (const x of [-22, 22]) for (const z of [-13, 13]) cyl(1.6, 1.6, 'foot', C_.ink, x, .8, z, oven);
bx(37, 3.6, 36, 'body', C_.steel, -7.5, 3.3, 0, oven);
const top = bx(37, 3, 36, 'body', C_.steel, -7.5, 30, 0, oven);
const lwall = bx(1.6, 23.4, 36, 'body', C_.steel, -25.2, 16.8, 0, oven);
bx(1.6, 23.4, 34, 'liner', C_.inner, 10.2, 16.8, -1, oven);
bx(34, 23.4, 1.6, 'liner', C_.inner, -7.5, 16.8, -16.4, oven);
bx(34, .5, 32, 'liner', C_.inner, -7.5, 5.2, 0, oven);
bx(15, 30, 38.2, 'body', C_.steel, 18.5, 16.5, 1.1, oven);
for (let k = 0; k < 5; k++) bx(.4, 1, 14, 'vent', C_.trim, 26.05, 9 + k * 2.4, -5, oven);
// control panel
bx(12.4, 27, .6, 'panel', C_.frame, 18.5, 16.5, 20.4, oven);
bx(10, 4.6, .3, 'disp', C_.ink, 18.5, 26, 20.8, oven);
const SEG = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd' };
function digit(ch, x, y, z, s) { const P = { a: [0, 1, 1, .24], g: [0, 0, 1, .24], d: [0, -1, 1, .24], f: [-.5, .5, .24, 1], b: [.5, .5, .24, 1], e: [-.5, -.5, .24, 1], c: [.5, -.5, .24, 1] }; for (const k of SEG[ch]) { const [px, py, w, h] = P[k]; bx(w * s, h * s, .15, 'lcd', PAL.trans, x + px * s, y + py * s, z, oven); } }
digit('0', 15.6, 26, 21.05, 1.4); digit('3', 19.2, 26, 21.05, 1.4); digit('0', 21.6, 26, 21.05, 1.4); bx(.35, .35, .15, 'lcd', PAL.trans, 17.5, 26.5, 21.05, oven); bx(.35, .35, .15, 'lcd', PAL.trans, 17.5, 25.5, 21.05, oven);
for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) rbx(2.7, 2.2, .7, .3, 'key', C_.btn, 15.1 + c * 3.4, 20.6 - r * 3.1, 20.9, oven);
rbx(9.4, 3.2, .9, .5, 'startk', PAL.trans, 18.5, 6, 20.9, oven);
// turntable and bowl
const table = grp(oven, -7.5, 6, 0);
cyl(13.5, .8, 'glass', '#B7D2D6', 0, 0, 0, table, 56);
{ const pts = [[0, 0], [5, 0], [7.6, 2.4], [8.4, 5.2], [7.8, 5.4], [7, 3], [4.6, 1.2], [0, 1.2]].map(p => new THREE.Vector2(...p)); const m = mesh(new THREE.LatheGeometry(pts, 48), 'bowl', '#6F86B5', '#6F86B5', table); m.position.y = .5; }
for (const [x, y, z, r, c] of [[0, 3.4, 0, 3.4, '#D9933F'], [-3.6, 3.8, 1.4, 2.3, '#C9612F'], [3.4, 3.8, -.8, 2.5, '#D9933F'], [1, 5.6, 2.4, 1.6, '#6E9C63'], [-1.4, 6, -2, 1.5, '#6E9C63'], [2.2, 5.8, -2.6, 1.3, '#C9612F']]) ball(r, 'food' + c, c, x, y, z, table);
// door: frame, handle and the screen with holes
const door = grp(oven);
rbx(37, 4.8, 2.4, .6, 'door', C_.frame, -7.5, 29.1, 19.3, door); rbx(37, 6, 2.4, .6, 'door', C_.frame, -7.5, 4.5, 19.3, door);
rbx(4.6, 20, 2.4, .6, 'door', C_.frame, -23.7, 17, 19.3, door); rbx(5.4, 20, 2.4, .6, 'door', C_.frame, 8.3, 17, 19.3, door);
cap([8.4, 8, 22.8], [8.4, 26, 22.8], 1.05, 'handle', C_.steel, door); for (const y of [9, 25]) bx(1.4, 1.4, 3, 'handle', C_.steel, 8.4, y, 21.4, door);
const holeU = { col: { value: new THREE.Color('#2E3238') } };
const screen = new THREE.Mesh(new THREE.PlaneGeometry(28, 20), new THREE.ShaderMaterial({ uniforms: holeU, side: THREE.DoubleSide,
  vertexShader: `varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `uniform vec3 col; varying vec2 p;
    void main(){ float P = 1.25, R = .47; vec2 q = p / vec2(P, P * .866); float row = floor(q.y + .5); q.x -= mod(row, 2.) * .5;
      vec2 c = vec2((fract(q.x + .5) - .5) * P, (q.y - row) * P * .866); float d = length(c); float w = fwidth(d);
      float a = smoothstep(R - w, R + w, d); gl_FragColor = vec4(col, max(a, .1)); }`, transparent: true }));
screen.position.set(-8, 17, 19.8); screen.layers.set(1); door.add(screen);

// ───────────── microwaves inside the oven ─────────────
function tube(g, hex, r, parent = scene) { const m = mesh(new THREE.BufferGeometry(), g, hex, hex, parent); m.frustumCulled = false; return { m, set(fn, n = 160) { const pts = []; for (let i = 0; i <= n; i++) pts.push(new THREE.Vector3(...fn(i / n))); m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, r, 10); } }; }
const LAM = 13;
const wx = tube('mw', PAL.power, .85, oven);       // across the cavity (front cutaway)
const wz = tube('mw', PAL.power, .85, oven);       // back → door (side cutaway)
const wzr = tube('mwr', '#F4D98F', .6, oven);      // reflection
const head3 = (g, hex, parent, s = 1) => mesh(new THREE.ConeGeometry(1.8 * s, 3.6 * s, 20), g, hex, hex, parent);
const hz = head3('mw', PAL.power, oven), hzr = head3('mwr', '#F4D98F', oven);
const ruler = grp(oven); bx(LAM, .5, .5, 'ruler', C_.ink, 0, 0, 0, ruler); for (const s of [-1, 1]) bx(.5, 3, .5, 'ruler', C_.ink, s * LAM / 2, 0, 0, ruler); ruler.position.set(-7.5, 24.6, 8);

// ───────────── macro: the screen, front on ─────────────
const MX = 600, mac = grp(scene, MX, 0, 0);
const HP = 9, HR = 3.1, holes = [];
{ const s = new THREE.Shape(); s.moveTo(-58, -100); s.lineTo(58, -100); s.lineTo(58, 100); s.lineTo(-58, 100);
  for (let r = -12; r <= 12; r++) for (let c = -6; c <= 6; c++) { const x = c * HP + (Math.abs(r) % 2) * HP / 2, y = r * HP * .866; if (Math.abs(x) > 54) continue; holes.push([x, y]); const h = new THREE.Path(); h.absarc(x, y, HR, 0, Math.PI * 2, true); s.holes.push(h); }
  const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false, curveSegments: 14 }), 'plate', PAL.accent, PAL.accent, mac); m.position.z = -1.6; }
const plugs = holes.map(([x, y]) => { const c = mesh(new THREE.CircleGeometry(HR + .12, 24), 'plug', PAL.accent, PAL.accent, mac); c.position.set(x, y, .01); return c; });
const dim = grp(mac); { const [x, y] = [0, 0]; bx(HR * 2, .45, .4, 'dim', C_.ink, x, y, 1, dim); for (const s of [-1, 1]) bx(.45, 3.2, .4, 'dim', C_.ink, x + s * HR, y, 1, dim); }
const bigW = tube('bigw', PAL.power, 1.7, mac);

// ───────────── cross-section: inside (left) | screen | outside (right) ─────────────
const XX = 1200, xs = grp(scene, XX, 0, 0);
const wallX = grp(xs); for (let y = -44; y <= 58; y += 2.1) bx(1.5, 1.45, 8, 'slat', PAL.accent, 0, y, 0, wallX);
const eye = grp(xs, 25, 4, 0);
ball(7, 'eyeW', '#F6F3EC', 0, 0, 0, eye); ball(3.5, 'iris', PAL.trans, -4.7, 0, 0, eye); ball(1.9, 'pupil', C_.ink, -7, 0, 0, eye);
{ const lid = (s, g) => { const c = new THREE.CatmullRomCurve3([[-7.6, 0, 3], [-3, s * 7.6, 3], [3, s * 8, 3], [8.6, 0, 3]].map(p => new THREE.Vector3(...p))); mesh(new THREE.TubeGeometry(c, 40, .7, 8), g, '#C98F6C', '#C98F6C', eye); }; lid(1, 'lid'); lid(-1, 'lid'); }
const dish = grp(xs, -16, -6, 0);
{ const pts = [[0, 0], [5, 0], [7.6, 2.4], [8.4, 5.2], [7.8, 5.4], [7, 3], [4.6, 1.2], [0, 1.2]].map(p => new THREE.Vector2(...p)); mesh(new THREE.LatheGeometry(pts, 48), 'bowl', '#6F86B5', '#6F86B5', dish); }
for (const [x, y, z, r, c] of [[0, 3.4, 0, 3.4, '#D9933F'], [-3.6, 3.8, 1.4, 2.3, '#C9612F'], [3.4, 3.8, -.8, 2.5, '#D9933F'], [1, 5.6, 2.4, 1.6, '#6E9C63'], [-1.4, 6, -2, 1.5, '#6E9C63']]) ball(r, 'food' + c, c, x, y, z, dish);
const sIn = tube('smw', PAL.power, 1.0, xs), sBack = tube('smwr', '#F4D98F', .7, xs);
const shIn = head3('smw', PAL.power, xs), shBack = head3('smwr', '#F4D98F', xs);
const lt = [0, 1, 2].map(k => tube('light', C_.light, .42, xs));
const ltH = [0, 1, 2].map(k => { const m = head3('light', C_.light, xs, .65); m.rotation.z = -Math.PI / 2; return m; });
const cmpBig = tube('cbig', PAL.power, 1.3, xs), cmpTiny = tube('ctiny', C_.light, .5, xs);

// ───────────── shots: hard cuts ─────────────
const C = (az, el, d, tx, ty, tz = 0) => ({ az, el, d, tx, ty, tz });
const WIDE = C(-13, 10, 300, 0, 17, 0);
const TB = [0, S[1], S[2], S[3], S[4], S[5], S[6], S[7], S[8], S[9], END];
const SH = [
  [TB[0], TB[1], WIDE, C(-11, 9, 272, 0, 17, 0)],                               // A  the whole oven: the hook
  [TB[1], TB[2], C(-30, 8, 300, -8, 18, 24), C(-18, 6, 215, -8, 17, 34)],       // B  the door comes off
  [TB[2], TB[3], C(-6, 13, 215, -7.5, 18, 0), C(-2, 11, 196, -7.5, 18, 0)],     // C  12 cm waves
  [TB[3], TB[4], C(0, 0, 215, MX, -2), C(0, 0, 150, MX, -2)],                   // D  the holes
  [TB[4], TB[5], C(-16, 4, 280, MX, 0), C(-6, 2, 250, MX, 0)],                  // E  looks solid
  [TB[5], TB[6], C(-90, 7, 215, -7.5, 18, 2), C(-84, 6, 198, -7.5, 18, 2)],     // F  bounces back to the food
  [TB[6], TB[7], C(0, 0, 290, XX, 6), C(0, 0, 275, XX, 6)],                     // G  light is far shorter
  [TB[7], TB[8], C(0, 0, 265, XX + 4, 4), C(0, 0, 238, XX + 5, 4)],             // H  light walks through
  [TB[8], TB[9], C(12, 5, 290, XX, 3), C(5, 3, 278, XX, 3)],                    // I  one screen, two worlds
  [TB[9], END, C(-20, 12, 330, -2, 18, 6), WIDE],                               // J  door back, first frame
];
const CK = ['az', 'el', 'd', 'tx', 'ty', 'tz'];
function camKey(t) {
  const sh = SH.find(x => t < x[1]) || SH[SH.length - 1], u = seg(t, sh[0], sh[1]), e = sh === SH[SH.length - 1] ? ss(seg(t, sh[0], sh[1] - 0.25)) : u * (2 - u) * 0.5 + u * 0.5;
  const o = {}; for (const f of CK) o[f] = sh[2][f] + (sh[3][f] - sh[2][f]) * e; return o;
}
const SHOT_T = SH.map(x => x[0]).slice(1);

// ───────────── overlay ─────────────
const ov = document.getElementById('ov'), svg = document.getElementById('lines');
const mk = (css, html = '') => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;' + css; d.innerHTML = html; ov.appendChild(d); return d; };
const title = mk('left:60px;top:100px;width:960px;font-weight:800;font-size:92px;line-height:1.03;letter-spacing:-1px', 'HOLES IN YOUR<br>MICROWAVE DOOR?');
const rule = mk('left:60px;top:316px;height:3px;background:#25282D;width:960px');
mk('left:60px;top:1796px;font-family:"Plex Mono";font-size:21px;letter-spacing:1px;color:#25282D;border:2px solid #25282D;padding:6px 12px;background:#F3F0EA', 'CUT QUARTER · DWG 005');
let dots = ''; for (let r = -6; r <= 6; r++) for (let c = -6; c <= 6; c++) { const x = 180 + c * 36 + (Math.abs(r) % 2) * 18, y = 180 + r * 31; if (Math.hypot(x - 180, y - 180) < 134) dots += `<circle cx="${x}" cy="${y}" r="12" fill="#F3F0EA"/>`; }
const detail = mk('left:760px;top:350px;width:240px;height:267px', `<svg width="240" height="267" viewBox="0 0 360 400"><circle cx="180" cy="180" r="160" fill="#E8472A" stroke="#25282D" stroke-width="6"/>${dots}<rect x="0" y="352" width="360" height="46" fill="#F3F0EA"/><text x="180" y="385" text-anchor="middle" font-family="Plex Mono" font-size="30" fill="#25282D">DETAIL A · DOOR</text></svg>`);
const stamp = mk('left:90px;top:1150px;font-weight:900;font-size:62px;letter-spacing:3px;color:#E8472A;border:9px solid #E8472A;padding:6px 22px;background:rgba(243,240,234,.92);opacity:0;transform-origin:50% 50%;white-space:nowrap', "THAT'S WHY");
const big = mk('left:60px;top:130px;width:960px;text-align:center;font-weight:800;font-size:132px;line-height:1;letter-spacing:-2px;color:#25282D;opacity:0');
const sub = mk('left:60px;width:900px;top:1368px;text-align:center;font-weight:800;font-size:76px;line-height:1.05;letter-spacing:.5px;color:#25282D;text-shadow:0 0 14px #F3F0EA,0 0 8px #F3F0EA,0 0 4px #F3F0EA,0 0 4px #F3F0EA');
const LABELS = [];
const L = (t0, t1, name, line, col, anchor, bxp, byp, w = 430) => {
  const el = mk(`width:${w}px;opacity:0;background:rgba(243,240,234,.94);padding:8px 14px;box-sizing:border-box`, `<div style="font-weight:700;font-size:44px;line-height:1.05;color:${col}">${name}</div><div style="font-family:'Plex Mono';font-size:24px;letter-spacing:.5px;color:#4A463F;margin-top:4px">${line}</div>`);
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 9); dot.setAttribute('fill', col); svg.appendChild(dot);
  const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('stroke', col); ln.setAttribute('stroke-width', 4); svg.appendChild(ln);
  LABELS.push({ t0, t1, el, dot, ln, anchor, bxp, byp, w });
};
const Y = '#A87F1E', R_ = PAL.accent, B_ = '#3F7FA8';
L(TB[1] + 0.25, TB[2], 'Metal mesh', 'inside the window', R_, () => [-8, 17 + door.position.y, 19.8 + door.position.z], 90, 330, 420);
L(TB[2] + 0.3, TB[3], 'Microwaves', 'invisible · drawn in yellow', Y, () => [-14, 17, 0], 80, 1160, 560);
L(TB[2] + 1.6, TB[3], 'About 12 cm', 'one wave · about 5 in', C_.ink, () => [-7.5, 24.6, 8], 560, 330, 440);
L(TB[3] + 0.9, TB[4], 'About 1 mm', 'each hole', C_.ink, () => [MX, 0, 1], 560, 330, 420);
L(TB[4] + 1.9, TB[5], 'To a microwave', 'this is a solid sheet', Y, () => [MX - 8, 24, 0], 90, 300, 520);
L(TB[5] + 0.4, TB[6], 'Bounces back', 'off the screen', Y, () => [-7.5, 17, 16], 540, 330, 460);
L(TB[5] + 1.6, TB[6], 'Your food', 'keeps heating', C_.ink, () => [-7.5, 11, 0], 90, 1180, 380);
L(TB[6] + 0.4, TB[7], 'Microwave', 'about 12 cm', Y, () => [XX - 12, 17, 0], 90, 760, 380);
L(TB[6] + 1.4, TB[7], 'Visible light', 'about 0.0005 mm', B_, () => [XX - 6, -10, 0], 90, 1180, 440);
L(TB[7] + 0.4, TB[8], 'Light', 'passes straight through', B_, () => [XX + 9, 11, 0], 440, 330, 560);
L(TB[8] + 0.2, TB[9], 'Microwaves', 'stay in', Y, () => [XX - 15, 16, 0], 70, 420, 360);
L(TB[8] + 0.5, TB[9], 'Light', 'gets out', B_, () => [XX + 11, 11, 0], 640, 420, 320);
const note = mk('left:640px;top:1800px;font-family:"Plex Mono";font-size:22px;color:#4A463F;opacity:0', 'WAVES NOT TO SCALE');
const scr = pt => { const v = new THREE.Vector3(pt[0], pt[1], pt[2]).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const fade = (t, a, b, f = 0.2) => ss(seg(t, a, a + f)) * (1 - ss(seg(t, b - 0.08, b)));
const GROUPS = [["Your microwave door", "has holes in it.", "So why don't", "the microwaves get out?"], ["Look closely", "at that metal mesh."], ["The microwaves inside", "are waves about", "twelve centimetres long."], ["The holes in the mesh", "are only a millimetre", "or two across."], ["To a wave that big,", "a hole that small", "looks like solid metal."], ["So the waves", "bounce back", "into the oven", "and keep heating your food."], ["Visible light", "has waves over", "a hundred thousand", "times shorter."], ["To light,", "those same holes", "are wide open windows."], ["One mesh.", "Two very different worlds."], ["That's why", "you can watch your food,", "while the microwaves", "stay in."]];
const SUBS = []; GROUPS.forEach((gs, i) => { if (gs.join(' ') !== TXT[i]) throw new Error('subtitle mismatch ' + i); const tot = gs.join('').length; let c = 0; gs.forEach(g => { SUBS.push({ i, t: g.replace(/[.,?]+$/, ''), a: S[i] + DUR[i] * c / tot, b: S[i] + DUR[i] * (c + g.length) / tot }); c += g.length; }); });

// ───────────── one frame ─────────────
const sine = (x, lam, ph) => Math.sin(2 * Math.PI * x / lam - ph);
function frame(t) {
  const last = t >= TB[9], tv = last ? t - END : t;          // tv < 0 at the end, 0 at the start: the loop matches
  const s = SH.findIndex(x => t < x[1]), shot = s < 0 ? 9 : s;
  kit.visible = [0, 1, 2, 5, 9].includes(shot); mac.visible = shot === 3 || shot === 4; xs.visible = shot >= 6 && shot <= 8;
  // door
  let dy = 0, dz = 0;
  if (shot === 1) { const u = ss(seg(t, TB[1] + 0.05, TB[1] + 1.1)); dz = 26 * u; dy = 2 * u; }
  if (shot === 9) { const u = 1 - ss(seg(t, TB[9] + 0.3, TB[9] + 1.6)); dz = 26 * u; dy = 2 * u; }
  door.position.set(0, dy, dz); door.visible = shot !== 2;
  top.visible = !(shot === 2 || shot === 5); lwall.visible = !(shot === 2 || shot === 5);
  room.visible = !(shot === 2 || shot === 5);
  table.rotation.y = tv * 0.9;
  // the screen is dyed red-orange while it is being pointed at
  holeU.col.value.set('#2E3238').lerp(new THREE.Color(PAL.accent), shot === 1 ? ss(seg(t, TB[1] + 0.2, TB[1] + 0.8)) : shot === 5 ? 1 : shot === 9 ? 1 - ss(seg(t, TB[9] + 1.6, TB[9] + 2.4)) : 0);
  // waves in the oven
  wx.m.visible = ruler.visible = shot === 2; wz.m.visible = wzr.m.visible = hz.visible = hzr.visible = shot === 5;
  if (shot === 2) { const ph = (t - TB[2]) * 5; wx.set(u => [-24 + 33 * u, 17 + 5.4 * sine(33 * u, LAM, ph), 0]); }
  if (shot === 5) { const ph = (t - TB[5]) * 6, a = -15, b = 17.5, u1 = ss(seg(t, TB[5], TB[5] + 1.0)), u2 = seg(t, TB[5] + 1.0, TB[5] + 1.9);
    const z1 = a + (b - a) * Math.max(u1, .06); wz.set(u => { const z = a + (z1 - a) * u; return [-7.5, 21.5 + 3.4 * sine(z - a, LAM, ph), z]; });
    hz.visible = u1 < 1; hz.position.set(-7.5, 21.5 + 3.4 * sine(z1 - a, LAM, ph), z1 + 1.2); hz.rotation.x = Math.PI / 2;
    const z2 = b - 25 * Math.max(u2, .02); wzr.m.visible = u2 > 0; hzr.visible = u2 > 0; wzr.set(u => { const z = b + (z2 - b) * u; return [-7.5, 16.5 + 3 * sine(b - z, LAM, ph), z]; });
    hzr.position.set(-7.5, 16.5 + 3 * sine(b - z2, LAM, ph), z2 - 1.2); hzr.rotation.x = -Math.PI / 2; }
  // macro screen
  dim.visible = shot === 3 && t > TB[3] + 0.9;
  plugs.forEach((p, i) => { const [x, y] = holes[i]; const u = shot === 4 ? ss(seg(t, TB[4] + 1.0 + (y + 90) / 180 * 0.9, TB[4] + 1.35 + (y + 90) / 180 * 0.9)) : 0; p.visible = u > 0; p.scale.setScalar(Math.max(u, .001)); });
  bigW.m.visible = shot === 4;
  if (bigW.m.visible) { const ph = (t - TB[4]) * 6; bigW.set(u => [-42 + 84 * u, -6 + 15 * sine(84 * u, 60, ph), 14]); }
  // cross-section
  if (xs.visible) {
    const ph = (t - TB[6]) * 6, g = shot === 6;
    wallX.visible = eye.visible = dish.visible = !g;
    cmpBig.m.visible = cmpTiny.m.visible = g;
    if (g) { cmpBig.set(u => [-24 + 48 * u, 24 + 8 * sine(48 * u, 24, ph), 0]); cmpTiny.set(u => [-24 + 48 * u, -10 + 1.3 * sine(48 * u, 1.9, ph * 2), 0], 400); }
    sIn.m.visible = sBack.m.visible = shIn.visible = shBack.visible = shot === 8;
    if (shot === 8) {
      sIn.set(u => [-29 + 25 * u, 20 + 4 * sine(25 * u, 16, ph), 0]); shIn.position.set(-2.8, 20 + 4 * sine(25, 16, ph), 0); shIn.rotation.z = -Math.PI / 2;
      sBack.set(u => [-2 - 24 * u, 11 + 3 * sine(24 * u, 16, ph), 0]); shBack.position.set(-27.5, 11 + 3 * sine(24, 16, ph), 0); shBack.rotation.z = Math.PI / 2;
    }
    const tL = shot === 7 ? TB[7] : -10, grow = ss(seg(t, tL, tL + 1.3));
    lt.forEach((w, k) => {
      w.m.visible = ltH[k].visible = !g;
      if (g) return;
      // three rays leave the food, thread one gap each and meet the front of the eye
      const gy = -44 + 2.1 * (20 + k * 2), x0 = -13, x1 = 16.4, y0 = -1, y1 = 4 + (k - 1) * 2.4, xe = x0 + (x1 - x0) * Math.max(grow, .05);
      const yy = x => x < 0 ? y0 + (gy - y0) * (x - x0) / -x0 : gy + (y1 - gy) * x / x1;
      const f = x => [x, yy(x) + 0.55 * sine(x - x0, 2.2, ph * 2 + k) * clamp(Math.abs(x) / 3), 0];
      w.set(u => f(x0 + (xe - x0) * u), 220);
      const p = f(xe); ltH[k].position.set(p[0], p[1], p[2]); ltH[k].visible = grow < 1;
    });
  }
  // camera
  const c = camKey(last && t > END - 0.25 ? 0 : t), el = deg(c.el), az = deg(c.az);
  camera.position.set(c.tx + Math.sin(az) * c.d * Math.cos(el), c.ty + c.d * Math.sin(el), c.tz + Math.cos(az) * c.d * Math.cos(el));
  camera.up.set(0, 1, 0); camera.lookAt(c.tx, c.ty, c.tz); camera.setViewOffset(W, H, 0, 90, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  lightView.value.copy(LIGHT).transformDirection(camera.matrixWorldInverse);
  post.render();
  // overlay
  const bookend = t < TB[1] || (last && t >= TB[9] + 1.6);
  title.style.opacity = rule.style.opacity = detail.style.opacity = bookend ? 1 : 0;
  note.style.opacity = shot >= 6 && shot <= 8 ? 1 : 0;
  for (const b of LABELS) {
    const a = fade(t, b.t0, b.t1); b.el.style.opacity = a; b.dot.setAttribute('opacity', a); b.ln.setAttribute('opacity', a);
    if (a <= 0.001) continue;
    const [x, y] = scr(b.anchor()); b.el.style.left = b.bxp + 'px'; b.el.style.top = b.byp + 'px';
    b.dot.setAttribute('cx', x); b.dot.setAttribute('cy', y); b.ln.setAttribute('x1', x); b.ln.setAttribute('y1', y);
    b.ln.setAttribute('x2', clamp(x, b.bxp + 30, b.bxp + b.w - 30)); b.ln.setAttribute('y2', y < b.byp ? b.byp : b.byp + 104);
  }
  const g = t >= TB[6] + 1.6 && t < TB[7]; big.style.opacity = g ? 1 : 0;
  big.innerHTML = g ? `100,000×<div style="font-size:34px;font-weight:600;color:#4A463F;letter-spacing:0;margin-top:8px;font-family:'Plex Mono'">SHORTER WAVES, AT LEAST</div>` : '';
  const sb = t < 0.3 ? null : SUBS.find(x => t >= x.a && t < x.b);
  sub.innerHTML = sb ? (mac.visible || xs.visible ? `<span style="background:rgba(243,240,234,.95);padding:2px 16px;box-decoration-break:clone;-webkit-box-decoration-break:clone;line-height:1.3">${sb.t.toUpperCase()}</span>` : sb.t.toUpperCase()) : ''; sub.style.opacity = sb ? 1 : 0;
  const st = (t < END - 0.45) ? ss(seg(t, TB[9] + 1.75, TB[9] + 1.95)) : 0; stamp.style.opacity = st; stamp.style.transform = `rotate(-9deg) scale(${1.5 - 0.5 * st})`;
}
const post = makeOutline(renderer, scene, camera, W * PR, H * PR, PAL, parts);
window.render = t => frame(t);
window.TEXTS = () => [];
{ const ev = []; SHOT_T.forEach(t => ev.push({ t: +t.toFixed(3), type: 'cut' }));
  [['door', TB[1] + 0.05], ['solid', TB[4] + 1.0], ['bounce', TB[5] + 1.0], ['door', TB[9] + 0.3], ['shut', TB[9] + 1.6], ['stamp', TB[9] + 1.75]].forEach(([type, t]) => ev.push({ t: +t.toFixed(3), type }));
  window.EV = ev; window.S = S; }
frame(0);
document.fonts.ready.then(() => { window.READY = true; });
