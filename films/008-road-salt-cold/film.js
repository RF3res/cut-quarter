// Why salt stops melting ice in the cold — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import * as THREE from 'three';
import { makeOutline } from './film-outline.js';
THREE.ColorManagement.enabled = false;
const W = innerWidth, H = innerHeight, PR = 1.5;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = u => u * u * (3 - 2 * u);
const deg = d => d * Math.PI / 180;
const PAL = { paper: '#F3F0EA', neutral: '#DDD8CF', ink: '#25282D', grey: '#7A756D', power: '#E6B94F', trans: '#79B09F', reg: '#8A97D4', accent: '#E8472A', dark: '#B9B3A8' };
const DUR = [3.054, 4.571, 3.801, 3.719, 3.275, 2.731, 4.994, 1.945, 4.271, 3.054];   // from voice/dur.json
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
const cylY = (r, h, n = 32) => new THREE.CylinderGeometry(r, r, h, n);
const setVis = (m, v) => { m.visible = v; return m; };

// ───────────── the road and its ice (sizes in scene units; the road top is y = 0) ─────────────
const ROAD = mesh(new THREE.BoxGeometry(150, 16, 210), 'road', '#B9B2A6', '#B9B2A6'); ROAD.position.set(0, -8, 0);
for (const x of [-70, 70]) { const m = mesh(new THREE.BoxGeometry(4, 0.8, 210), 'lane', PAL.paper, PAL.paper); m.position.set(x, 0.4, 0); }
for (let z = -90; z <= 90; z += 40) { const m = mesh(new THREE.BoxGeometry(6, 0.8, 20), 'dash', PAL.paper, PAL.paper); m.position.set(0, 0.4, z); }
const FILM = mesh(new THREE.BoxGeometry(128, 1.2, 168), 'film', PAL.accent, PAL.accent); FILM.position.set(0, 0.6, 0);
const ICE = mesh(new THREE.BoxGeometry(130, 6, 170), 'ice', '#CFE7EF', '#CFE7EF');

// salt on the ice (dry rock salt: real cube shape)
const SALT_POS = [[-38, 9.7, -30], [24, 9.7, 36], [50, 9.7, -52], [-52, 9.7, 50], [8, 9.7, -78], [-18, 9.7, 70]];
const SALTS = SALT_POS.map(p => { const m = mesh(new THREE.BoxGeometry(5, 5, 5), 'salt', '#8A97D4', '#8A97D4'); m.position.set(...p); return m; });
// one salt cube for the close-up that dissolves into the film
const MCUBE = mesh(new THREE.BoxGeometry(6, 6, 6), 'mcube', '#8A97D4', '#8A97D4');
// calcium chloride pellets (round)
const PELLETS = []; for (let i = 0; i < 14; i++) PELLETS.push(mesh(new THREE.SphereGeometry(2.4, 14, 10), 'pellet', PAL.trans, PAL.trans));
const pelletXZ = i => [((i * 37) % 19 - 9) * 5, (((i * 53) % 17) - 8) * 7.5];

// ───────────── thermometer (a real shape: glass tube and bulb), only in its own shots ─────────────
const TH = new THREE.Group(); TH.position.set(200, 0, 0); scene.add(TH);
const thTube = mesh(cylY(4.2, 1, 28), 'tglass', '#E3E6E8', '#E3E6E8', TH);   // the empty glass above the liquid
const thBulb = mesh(new THREE.SphereGeometry(9, 36, 24), 'tbulb', '#8A97D4', '#8A97D4', TH);
const thCol = mesh(cylY(4.0, 1, 28), 'tcol', '#8A97D4', '#8A97D4', TH);   // the liquid column
for (const T of [10, 0, -10]) { const k = mesh(new THREE.BoxGeometry(10, 1, 1.2), T === -10 ? 'tick10' : 'tick', T === -10 ? PAL.accent : PAL.grey, T === -10 ? PAL.accent : PAL.grey, TH); k.position.set(7, 60 + 3 * T, 0); }

// ───────────── overlay ─────────────
const ov = document.getElementById('ov'), svg = document.getElementById('lines');
const mk = (css, html = '') => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;' + css; d.innerHTML = html; ov.appendChild(d); return d; };
const title = mk('left:70px;top:112px;width:940px;font-weight:700;font-size:90px;line-height:1.03;letter-spacing:-1px', 'WHY DOES SALT<br>STOP WORKING?');
const rule = mk('left:70px;top:372px;height:3px;background:#25282D;width:0');
const block = mk('left:70px;top:1796px;font-family:"Plex Mono";font-size:21px;letter-spacing:1px;color:#25282D;border:2px solid #25282D;padding:6px 12px', 'CUT QUARTER · DWG 008');
const sub = mk('left:60px;width:900px;top:1368px;text-align:center;font-weight:800;font-size:76px;line-height:1.05;letter-spacing:.5px;color:#25282D;text-shadow:0 0 14px #F3F0EA,0 0 8px #F3F0EA,0 0 4px #F3F0EA');
const stamp = mk('left:400px;top:1190px;font-weight:900;font-size:60px;letter-spacing:3px;color:#E8472A;border:9px solid #E8472A;padding:6px 22px;opacity:0;transform-origin:50% 50%', "THAT'S WHY");
const big = mk('left:70px;top:430px;width:940px;text-align:center;font-weight:800;font-size:96px;letter-spacing:-2px;color:#25282D;opacity:0');
const LABELS = [];
const L = (t0, t1, name, line, col, anchor, dx, dy, w = 430) => {
  const el = mk(`width:${w}px;opacity:0;background:rgba(243,240,234,.88);padding:8px 12px;box-sizing:border-box`, `<div style="font-weight:700;font-size:44px;line-height:1.05;color:${col}">${name}</div><div style="font-family:'Plex Mono';font-size:24px;letter-spacing:.5px;color:#4A463F;margin-top:4px">${line}</div>`);
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 9); dot.setAttribute('fill', col); svg.appendChild(dot);
  const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('stroke', col); ln.setAttribute('stroke-width', 3); svg.appendChild(ln);
  LABELS.push({ t0, t1, el, dot, ln, anchor, dx, dy, w });
};
L(S[2] + 0.9, S[3] - 0.05, 'Thin water film', 'between the ice and the road', '#B5452A', () => [0, 1, 0], -250, -200, 440);
L(S[3] + 0.4, S[4] - 0.1, 'Salt ions', 'dissolve into the film', '#5B67A8', () => [0, 6, 0], -470, 120, 380);
L(S[6] + 1.0, S[7] - 0.1, 'Dry rock salt', 'sits on the ice and barely melts', '#5B67A8', () => [-38, 12, -30], 40, -230, 440);
L(S[8] + 0.9, S[9] - 0.1, 'Calcium chloride', 'pulls in water and melts faster', '#4F8A74', () => [0, 9, 0], -470, -260, 440);
const scr = pt => { const v = new THREE.Vector3(pt[0], pt[1], pt[2]).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const fade = (t, a, b, f = 0.25) => ss(seg(t, a, a + f)) * (1 - ss(seg(t, b - f, b)));
const CHUNKS = [["Salt melts ice.", "Until it gets", "really cold."], ["Then it barely works.", "Salt doesn't heat the ice.", "It changes the rules."], ["Ice keeps melting", "and refreezing", "under a thin film", "of water."], ["Salt dissolves", "into that film,", "lowering its", "freezing point."], ["So the ice turns", "to slush,", "while the film", "stays liquid."], ["But the colder", "it gets,", "the slower salt works."], ["Road agencies advise", "against dry rock salt", "below fifteen Fahrenheit."], ["That's about", "minus ten Celsius."], ["So some roads switch", "to calcium chloride,", "which works far colder."], ["Salt melts ice.", "Until it gets", "really cold."]];
const SUBS = []; CHUNKS.forEach((chunks, i) => {
  const tot = chunks.reduce((n, c) => n + c.split(' ').length, 0); let c = 0;
  chunks.forEach(ch => { const n = ch.split(' ').length; SUBS.push({ t: ch.replace(/[.,?]+$/, ''), a: S[i] + DUR[i] * c / tot, b: S[i] + DUR[i] * (c + n) / tot }); c += n; });
});

// ───────────── camera: hard cuts between shots ─────────────
const C = (az, el, d, tx, ty, tz = 0) => ({ az, el, d, tx, ty, tz });
const WIDE = C(-18, 30, 1000, 0, 0, 0);
const SH = [
  [0, S[1], WIDE, C(-12, 28, 880, 0, 0, 0)],                          // A1 the whole road, ice intact: the hook
  [S[1], S[2], C(24, 16, 330, -14, 6, -10), C(20, 14, 300, -18, 6, -14)], // A2 closer, ice corner
  [S[2], S[3], C(-6, 40, 200, 0, 1, 0), C(4, 34, 190, 0, 1, 0)],          // B  macro: the ice slides off, the film shows
  [S[3], S[4], C(12, 22, 80, 0, 3, 0), C(-6, 26, 74, 0, 3, 0)],          // C  macro: a salt cube falls on the film
  [S[4], S[5], C(-8, 30, 190, 0, 4, 0), C(-4, 30, 170, 0, 3, 0)],        // D  the ice returns and turns to slush
  [S[5], S[6], C(-10, 4, 580, 200, 85, 0), C(-10, 4, 560, 200, 85, 0)],  // E  thermometer: the column falls
  [S[6], S[7], C(-22, 34, 860, 0, 0, 0), C(-16, 30, 840, 0, 0, 0)],      // F  wide: dry salt sits on the ice
  [S[7], S[8], C(-10, 4, 580, 200, 85, 0), C(-10, 4, 560, 200, 85, 0)],    // G  thermometer at minus ten
  [S[8], S[9], C(14, 30, 560, 0, 4, 0), C(8, 26, 520, 0, 4, 0)],         // H  calcium pellets melt the ice
  [S[9], END, C(-18, 30, 1000, 0, 0, 0), WIDE],                           // I  back to the first frame
];
const CK = ['az', 'el', 'd', 'tx', 'ty', 'tz'];
function camKey(t) {
  const sh = SH.find(x => t < x[1]) || SH[SH.length - 1], u = seg(t, sh[0], sh[1]), e = sh === SH[SH.length - 1] ? ss(u) : u * (2 - u) * 0.5 + u * 0.5;
  const o = {}; for (const f of CK) o[f] = sh[2][f] + (sh[3][f] - sh[2][f]) * e; return o;
}
const SHOT_T = SH.map(x => x[0]).slice(1);

// ───────────── one frame ─────────────
function frame(t) {
  // the ice: intact at the start and end; slides off (B); returns and melts to slush (D); off for the thermometer (E);
  // back for the dry-salt wide shot (F); off for the minus-ten shot (G); melted by pellets (H); rebuilt at the end (I)
  let ix = 0, sy = 1, iv = true;
  if (t >= S[2] + 0.3 && t < S[2] + 1.6) ix = 130 * ss(seg(t, S[2] + 0.3, S[2] + 1.6));
  if (t >= S[2] + 1.6 && t < S[4]) iv = false;
  if (t >= S[4] && t < S[4] + 0.6) ix = 130 * (1 - ss(seg(t, S[4], S[4] + 0.6)));
  if (t >= S[4] + 0.6 && t < S[5]) sy = 1 - 0.55 * ss(seg(t, S[4] + 0.6, S[5]));
  if (t >= S[5] && t < S[6]) iv = false;
  if (t >= S[7] && t < S[8]) iv = false;
  if (t >= S[8] && t < S[9]) sy = 1 - 0.9 * ss(seg(t, S[8] + 0.5, S[9] - 0.1));
  if (t >= S[9]) sy = 0.1 + 0.9 * ss(seg(t, S[9], S[9] + 1.2));
  ICE.visible = iv; ICE.position.set(ix, 1.2 + 3 * sy, 0); ICE.scale.set(1, sy, 1);
  FILM.visible = t >= S[2] + 0.9 && t < S[5];
  // salt on the ice only in the dry-salt shot; the close-up cube only in its shot
  for (const m of SALTS) m.visible = t >= S[6] && t < S[7];
  MCUBE.visible = t >= S[3] && t < S[4];
  if (MCUBE.visible) {
    const land = 1.2 + 3, drop = 1 - ss(seg(t, S[3] + 0.1, S[3] + 1.2));
    const dis = 1 - ss(seg(t, S[3] + 1.3, S[3] + 3.4));
    MCUBE.position.set(0, land + 56 * drop, 0); MCUBE.scale.setScalar(Math.max(0.02, dis));
  }
  // pellets fall onto the ice in H and sink into the road when the ice is rebuilt
  const pv = t >= S[8] + 0.2 && t < S[9] + 0.6;
  PELLETS.forEach((m, i) => {
    m.visible = pv; if (!pv) return;
    const [x, z] = pelletXZ(i), top = 1.2 + 6 * sy, fall = 1 - ss(seg(t, S[8] + 0.2 + i * 0.04, S[8] + 1.2 + i * 0.04));
    m.position.set(x, top + 2.4 + 30 * fall, z);
    m.scale.setScalar(1 - ss(seg(t, S[9], S[9] + 0.6)));
  });
  // thermometer: column top = 60 + 3 * T (T in degrees C): falls from +2 to -10, then holds at -10
  TH.visible = (t >= S[5] && t < S[6]) || (t >= S[7] && t < S[8]);
  const T = t < S[6] ? 2 - 12 * ss(seg(t, S[5] + 0.3, S[6] - 0.2)) : -10;
  const hgt = 60 + 3 * T; thCol.scale.y = hgt; thCol.position.y = hgt / 2; thTube.scale.y = 130 - hgt; thTube.position.y = hgt + (130 - hgt) / 2;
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
  // the thermometer's reading, in the minus-ten shot only
  const bg = t >= S[7] + 0.2 && t < S[8] - 0.1 ? 1 : 0; big.style.opacity = bg;
  big.innerHTML = bg ? '<span style="color:#25282D">−10 °C · 15 °F</span>' : '';
  const sb = SUBS.find(x => t >= x.a && t < x.b);
  sub.textContent = sb ? sb.t.toUpperCase() : ''; sub.style.opacity = sb ? 1 : 0;
  const st = t < END - 0.45 ? ss(seg(t, S[9] + 0.15, S[9] + 0.35)) : 0; stamp.style.opacity = st; stamp.style.transform = `rotate(-9deg) scale(${1.5 - 0.5 * st})`;
}
const post = makeOutline(renderer, scene, camera, W * PR, H * PR, PAL, parts);
window.render = t => frame(t);
window.TEXTS = () => [];
{ const ev = []; SHOT_T.forEach(t => ev.push({ t: +t.toFixed(3), type: 'cut' }));
  ev.push({ t: +(S[3] + 1.2).toFixed(3), type: 'drop' }, { t: +(S[8] + 0.2).toFixed(3), type: 'pellets' }, { t: +(S[9] + 0.15).toFixed(3), type: 'stamp' });
  window.EV = ev; window.S = S; }
frame(0);
document.fonts.ready.then(() => { window.READY = true; });
