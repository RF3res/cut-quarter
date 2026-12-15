// Why is there a tiny hole in a plane window? Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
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
const DUR = [4.058, 2.803, 2.657, 2.198, 3.767, 4.741, 4.519, 3.704, 1.687, 1.799];
const TXT = ["There's a tiny hole in most plane windows. And it's meant to be there.", "A cabin window isn't one pane. It's three.", "The inner one you touch is just a scratch guard.", "The hole is drilled through the middle pane.", "In flight, the cabin is pressurised. Outside, the air is thin.", "The hole lets cabin pressure reach the gap between the middle and outer panes.", "So the outer pane carries the load, and the middle one stays as a backup.", "It also lets moisture escape, so the window stays clearer.", "Tiny hole. Two jobs.", "That's the hole in the plane window."];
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

// ───────────── the airliner (frame 0 and the last frame) ─────────────
const AC = { fus: '#E6E9EC', wing: '#CBD2D8', eng: '#AEB7BE', tail: '#2F5D8A', win: '#3A3F46', cloud: '#E7ECEF' };
const world = grp(), pl = grp(world);
const PROF = [[0.8, -50], [2.2, -44], [4.2, -34], [6, -22], [6.6, -10], [6.7, 10], [6.6, 26], [6, 38], [4.4, 45], [2, 49.2], [0, 50.5]];
const radAt = x => { for (let i = 0; i < PROF.length - 1; i++) { const [r0, x0] = PROF[i], [r1, x1] = PROF[i + 1]; if (x >= x0 && x <= x1) return r0 + (r1 - r0) * (x - x0) / (x1 - x0); } return 0; };
const upsweep = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (x < -24) p.setY(i, p.getY(i) + Math.pow((-24 - x) / 26, 2) * 3.2); } g.computeVertexNormals(); return g; };
{ const g = new THREE.LatheGeometry(PROF.map(([r, x]) => new THREE.Vector2(r, x)), 64); g.rotateZ(-Math.PI / 2); mesh(upsweep(g), 'fus', AC.fus, AC.fus, pl); }
{ const pts = []; for (let x = -50; x <= -33; x += 1.4) pts.push(new THREE.Vector2(radAt(x) + 0.08, x)); const g = new THREE.LatheGeometry(pts, 64); g.rotateZ(-Math.PI / 2); mesh(upsweep(g), 'rear', AC.tail, AC.tail, pl); }
const planform = (pts, depth, g, col, y0, flat = true) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); if (flat) geo.rotateX(-Math.PI / 2); const m = mesh(geo, g, col, col, pl); m.position.y = y0; return m; };
planform([[10, -3], [-14, -45], [-23, -45], [-11, -3]], 0.9, 'wingR', AC.wing, -3.6);
planform([[10, 3], [-14, 45], [-23, 45], [-11, 3]], 0.9, 'wingL', AC.wing, -3.6);
planform([[-38, -2], [-48, -17], [-53, -17], [-50, -2]], 0.7, 'stabR', AC.wing, 1.4);
planform([[-38, 2], [-48, 17], [-53, 17], [-50, 2]], 0.7, 'stabL', AC.wing, 1.4);
{ const m = planform([[-30, 5], [-44, 24], [-53, 24], [-52, 6]], 0.9, 'fin', AC.tail, 0, false); m.position.z = -0.45; }
for (const z of [-17, 17]) { const e = cyl(3.1, 11, 'eng', AC.eng, 4, -7.4, z, pl, 28); e.rotation.z = Math.PI / 2; const c = cyl(2.1, .5, 'engin', AC.win, 9.8, -7.4, z, pl, 24); c.rotation.z = Math.PI / 2; bx(6, 3.4, 1.4, 'pylon', AC.eng, 3, -4.3, z, pl); }
for (let x = -26; x <= 30; x += 3.5) { if (Math.abs(x - 6.5) < 1) continue; const w = mesh(new THREE.CircleGeometry(.7, 12), 'cw', AC.win, AC.win, pl); w.position.set(x, 2.2, radAt(x) + .07); }
const winMark = grp(pl, 6.5, 2.2, radAt(6.5) + .1);
{ const r = mesh(new THREE.TorusGeometry(1.5, .42, 8, 24), 'winring', PAL.accent, PAL.accent, winMark); const d = mesh(new THREE.CircleGeometry(1.2, 20), 'winhole', C_.frame, C_.frame, winMark); d.position.z = .02; }
{ const w = mesh(new THREE.PlaneGeometry(2.2, 1.0), 'cock', AC.win, AC.win, pl); w.position.set(43, 2.6, radAt(43) + .07); w.rotation.y = .22; }
pl.rotation.z = deg(30);
const clouds = [];
for (const [x, y, z, s] of [[-48, -34, -40, 1.1], [46, -44, -50, 1.4], [-20, -58, -45, 1.0]]) { const g = grp(world, x, y, z); [[0, 0, 0, 9], [10, -1, 1, 7], [-9, -1.5, -1, 6.5], [4, 3.5, 0, 6]].forEach(([dx, dy, dz, r]) => { const b = ball(r * s, 'cloud', AC.cloud, dx * s, dy * s, dz * s, g); b.scale.set(1, .62, .8); }); clouds.push([g, x]); }

// ───────────── the three panes, face on (shot 1) ─────────────
const PX = 1200, pn = grp(scene, PX, 0, 0);
const paneGeo = (h, w, r, hole) => { const s = new THREE.Shape(), hw = w / 2, hh = h / 2; s.moveTo(-hw + r, -hh); s.lineTo(hw - r, -hh); s.absarc(hw - r, -hh + r, r, -Math.PI / 2, 0); s.lineTo(hw, hh - r); s.absarc(hw - r, hh - r, r, 0, Math.PI / 2); s.lineTo(-hw + r, hh); s.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI); s.lineTo(-hw, -hh + r); s.absarc(-hw + r, -hh + r, r, Math.PI, 1.5 * Math.PI);
  if (hole) { const p = new THREE.Path(); p.absarc(hole[0], hole[1], 2.2, 0, Math.PI * 2, true); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: 2, bevelEnabled: false, curveSegments: 16 }); g.rotateY(Math.PI / 2); g.translate(-1, 0, 0); return g; };
const GLASS = '#CFE3EC';
const pIn = mesh(paneGeo(46, 32, 12), 'pIn', GLASS, GLASS, pn), pMid = mesh(paneGeo(46, 32, 12, [0, -15]), 'pMid', GLASS, GLASS, pn), pOut = mesh(paneGeo(46, 32, 12), 'pOut', GLASS, GLASS, pn);
const mRing = mesh(new THREE.TorusGeometry(3.1, .8, 8, 24), 'mRing', PAL.accent, PAL.accent, pn); mRing.rotation.y = Math.PI / 2;

// ───────────── cross-section: cabin (left) | the three panes | outside (right) ─────────────
const SX = 600, sc = grp(scene, SX, 0, 0), XI = -9, XM = 0, XO = 9;
const secPane = (g, x, y0, y1) => bx(2, y1 - y0, 8, g, GLASS, x, (y0 + y1) / 2, 0, sc);
const sIn = secPane('sIn', XI, -9, 25), sMidU = secPane('sMid', XM, -14.5, 25), sMidL = secPane('sMid', XM, -25, -19.5), sOut = secPane('sOut', XO, -25, 25);
bx(26, 4, 8.4, 'ret', C_.frame, 0, 27, 0, sc); bx(17, 4, 8.4, 'ret', C_.frame, 4.5, -27, 0, sc);
bx(2.9, .8, 8.6, 'lip', PAL.accent, XM, -14.1, 0, sc); bx(2.9, .8, 8.6, 'lip', PAL.accent, XM, -19.9, 0, sc);
const fill = bx(7, 1, 6, 'fill', '#F4E3AE', 4.5, 0, 0, sc);
const air = []; { let k = 7; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 44; i++) { const b = ball(.62, 'air', PAL.power, -20 + rnd() * 9, -25 + rnd() * 50, (rnd() - .5) * 6, sc); air.push([b, b.position.clone(), rnd() * 6.28]); }
  for (let i = 0; i < 6; i++) { const b = ball(.62, 'airO', PAL.dark, 11.5 + rnd() * 8.5, -25 + rnd() * 50, (rnd() - .5) * 6, sc); air.push([b, b.position.clone(), rnd() * 6.28]); } }
const PATHP = [[-22, -17], [4.5, -17], [4.5, 19]]; const plen = [26.5, 36]; const PL = plen[0] + plen[1];
const pathAt = s => s <= plen[0] ? [-22 + s, -17] : [4.5, -17 + (s - plen[0])];
const trail = tube('trail', PAL.power, .55, sc);
const flow = []; for (let i = 0; i < 9; i++) flow.push(ball(.95, 'flow', PAL.power, 0, 0, 1, sc));
const moist = []; for (let i = 0; i < 12; i++) moist.push(ball(.85, 'moist', PAL.trans, 0, 0, 1, sc));
const arrows = []; for (const y of [-15, -4, 7, 18]) { const a = grp(sc, 0, y, 3.9); const sh = cyl(.45, 3.2, 'arr', '#C99A2E', 0, 0, 0, a); sh.rotation.z = Math.PI / 2; const hd = mesh(new THREE.ConeGeometry(1.2, 2.2, 14), 'arr', '#C99A2E', '#C99A2E', a); hd.rotation.z = -Math.PI / 2; hd.position.x = 2.4; arrows.push(a); }

// ───────────── shots: hard cuts ─────────────
const C = (az, el, d, tx, ty, tz = 0) => ({ az, el, d, tx, ty, tz });
const WIDE = C(-24, 20, 455, -9, 12, 0);
const TB = [0, S[1], S[3], S[5], S[6], S[7], S[8], END];
const SH = [
  [TB[0], TB[1], WIDE, C(-20, 18, 430, -9, 12, 0)],                                 // 0  whole plane: the hook
  [TB[1], TB[2], C(-26, 8, 270, PX, -9), C(-26, 8, 255, PX, -9)],                   // 1  three panes
  [TB[2], TB[3], C(0, 2, 125, SX, -12), C(0, 2, 195, SX, 0)],                     // 2  the hole, cabin | thin air
  [TB[3], TB[4], C(0, 0, 190, SX, -2), C(0, 0, 178, SX, -2)],                     // 3  pressure reaches the gap
  [TB[4], TB[5], C(8, 2, 190, SX + 3, 0), C(10, 3, 175, SX + 3, 0)],              // 4  outer carries the load
  [TB[5], TB[6], C(-6, 2, 180, SX, -3), C(0, 0, 190, SX, -3)],                    // 5  moisture leaves
  [TB[6], END, C(-14, 14, 600, -9, 12, 0), WIDE],                                   // 6  plane back, first frame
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
const title = mk('left:60px;top:100px;width:960px;font-weight:800;font-size:80px;line-height:1.05;letter-spacing:-1px', 'WHY IS THERE A HOLE<br>IN THIS WINDOW?');
const rule = mk('left:60px;top:296px;height:3px;background:#25282D;width:960px');
mk('left:60px;top:1796px;font-family:"Plex Mono";font-size:21px;letter-spacing:1px;color:#25282D;border:2px solid #25282D;padding:6px 12px;background:#F3F0EA', 'CUT QUARTER · DWG 006');
const detail = mk('left:770px;top:330px;width:230px;height:290px', `<svg width="230" height="290" viewBox="0 0 330 415"><rect x="40" y="10" width="250" height="340" rx="110" fill="#CFE3EC" stroke="#25282D" stroke-width="6"/><rect x="85" y="55" width="160" height="250" rx="70" fill="#F3F0EA" stroke="#25282D" stroke-width="4"/><circle cx="165" cy="268" r="17" fill="#E8472A" stroke="#25282D" stroke-width="4"/><rect x="0" y="362" width="330" height="50" fill="#F3F0EA"/><text x="165" y="397" text-anchor="middle" font-family="Plex Mono" font-size="30" fill="#25282D">DETAIL A · WINDOW</text></svg>`);
const stamp = mk('left:150px;top:1060px;font-weight:900;font-size:62px;letter-spacing:3px;color:#E8472A;border:9px solid #E8472A;padding:6px 22px;background:rgba(243,240,234,.92);opacity:0;transform-origin:50% 50%;white-space:nowrap', "THAT'S WHY");
const sub = mk('left:60px;width:900px;top:1290px;text-align:center;font-weight:800;font-size:72px;line-height:1.05;letter-spacing:.5px;color:#25282D;text-shadow:0 0 14px #F3F0EA,0 0 8px #F3F0EA,0 0 4px #F3F0EA,0 0 4px #F3F0EA');
const LABELS = [];
const L = (t0, t1, name, line, col, anchor, bxp, byp, w = 430) => {
  const el = mk(`width:${w}px;opacity:0;background:rgba(243,240,234,.94);padding:8px 14px;box-sizing:border-box`, `<div style="font-weight:700;font-size:44px;line-height:1.05;color:${col}">${name}</div><div style="font-family:'Plex Mono';font-size:24px;letter-spacing:.5px;color:#4A463F;margin-top:4px">${line}</div>`);
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 9); dot.setAttribute('fill', col); svg.appendChild(dot);
  const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('stroke', col); ln.setAttribute('stroke-width', 4); svg.appendChild(ln);
  LABELS.push({ t0, t1, el, dot, ln, anchor, bxp, byp, w });
};
const Y = '#A87F1E', R_ = PAL.accent, B_ = '#3F7FA8', G_ = '#3E7F6C';
const winW = () => { const v = new THREE.Vector3(); winMark.getWorldPosition(v); return [v.x, v.y, v.z]; };
L(TB[0] + 1.2, TB[1], 'Plane window', 'with a tiny hole', R_, winW, 60, 430, 460);
L(TB[1] + 1.5, TB[2], 'Outer pane', 'faces the sky', B_, () => [PX + 18, 22, 0], 715, 120, 320);
L(TB[1] + 1.5, TB[2], 'Middle pane', 'has the hole', R_, () => [PX, -15, 0], 385, 120, 320);
L(S[2] + 0.2, TB[2], 'Inner pane', 'scratch guard', G_, () => [PX - 18, 22, 0], 45, 120, 320);
L(TB[2] + 0.2, S[4], 'Hole', 'in the middle pane', R_, () => [SX, -17, 0], 90, 290, 400);
L(S[4] + 0.3, TB[3], 'Cabin', 'pressurised', Y, () => [SX - 17, 8, 0], 60, 290, 360);
L(S[4] + 0.3, TB[3], 'Outside', 'thin air', '#6F6A62', () => [SX + 17, 8, 0], 600, 290, 360);
L(TB[3] + 0.5, TB[4], 'Cabin pressure', 'flows through the hole', Y, () => [SX - 7, -17, 0], 60, 290, 520);
L(TB[3] + 2.0, TB[4], 'The gap', 'middle to outer pane', C_.ink, () => [SX + 4.5, 12, 0], 560, 290, 440);
L(TB[4] + 0.3, TB[5], 'Outer pane', 'carries the load', Y, () => [SX + 9, 14, 0], 570, 290, 440);
L(TB[4] + 2.0, TB[5], 'Middle pane', 'stays as a backup', '#5A68A8', () => [SX, 16, 0], 60, 290, 460);
L(TB[5] + 0.3, TB[6], 'Moisture', 'escapes through the hole', G_, () => [SX + 3, -17, 0], 80, 290, 520);
const note = mk('left:640px;top:1800px;font-family:"Plex Mono";font-size:22px;color:#4A463F;opacity:0', 'SCHEMATIC · NOT TO SCALE');
const scr = pt => { const v = new THREE.Vector3(pt[0], pt[1], pt[2]).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const fade = (t, a, b, f = 0.2) => ss(seg(t, a, a + f)) * (1 - ss(seg(t, b - 0.08, b)));
const GROUPS = [["There's a tiny hole", "in most plane windows.", "And it's meant", "to be there."], ["A cabin window", "isn't one pane.", "It's three."], ["The inner one", "you touch is", "just a scratch guard."], ["The hole is drilled", "through the middle pane."], ["In flight, the cabin", "is pressurised.", "Outside, the air", "is thin."], ["The hole lets", "cabin pressure reach", "the gap between", "the middle and", "outer panes."], ["So the outer pane", "carries the load,", "and the middle one", "stays as a backup."], ["It also lets", "moisture escape,", "so the window", "stays clearer."], ["Tiny hole.", "Two jobs."], ["That's the hole", "in the plane window."]];
const SUBS = []; GROUPS.forEach((gs, i) => { if (gs.join(' ') !== TXT[i]) throw new Error('subtitle mismatch ' + i); const tot = gs.join('').length; let c = 0; gs.forEach(g => { SUBS.push({ i, t: g.replace(/[.,?]+$/, ''), a: S[i] + DUR[i] * c / tot, b: S[i] + DUR[i] * (c + g.length) / tot }); c += g.length; }); });

// ───────────── one frame ─────────────
const tmpC = new THREE.Color();
function frame(t) {
  const last = t >= TB[6], tv = last ? t - END : t;          // tv < 0 at the end, 0 at the start: the loop matches
  const s = SH.findIndex(x => t < x[1]), shot = s < 0 ? 6 : s;
  world.visible = shot === 0 || shot === 6; pn.visible = shot === 1; sc.visible = shot >= 2 && shot <= 5;
  clouds.forEach(([g, x0], i) => g.position.x = x0 - tv * (1.4 + i * .3));
  // shot 1: three panes pull apart
  if (shot === 1) {
    const u = ss(seg(t, TB[1] + 0.15, TB[1] + 1.5)), d = 15.5 * u;
    pIn.position.x = -2.4 - d; pMid.position.x = 0; pOut.position.x = 2.4 + d; mRing.position.set(0.3, -15, 0);
    tmpC.set(GLASS).lerp(new THREE.Color(PAL.trans), ss(seg(t, S[2] + 0.2, S[2] + 0.7)) * (1 - ss(seg(t, TB[2] - 0.3, TB[2]))));
    dyeU.pIn.colA.value.copy(tmpC); dyeU.pIn.colB.value.copy(tmpC);
  }
  // cross-section
  if (sc.visible) {
    const set = (g, hex) => { const c = tmpC.set(hex); dyeU[g].colA.value.copy(c); dyeU[g].colB.value.copy(c); };
    air.forEach(([b, p, ph], i) => { const w = shot === 2 && i < 44; b.visible = shot === 2; b.position.set(p.x + .9 * Math.sin(t * 2.3 + ph), p.y + .9 * Math.cos(t * 1.9 + ph * 1.3), p.z); });
    // gap fill, pressure path
    const inD = shot === 3, pr = inD ? seg(t, TB[3] + 0.1, TB[3] + 2.4) : 0;
    const filled = shot === 3 ? ss(seg(t, TB[3] + 2.2, TB[3] + 3.9)) : shot === 4 ? 1 : 0;
    fill.visible = filled > 0; fill.scale.y = Math.max(.01, 50 * filled); fill.position.y = -25 + 25 * filled;
    trail.m.visible = inD; if (inD) { const sEnd = Math.max(1, PL * eo(pr)); trail.set(u => { const p = pathAt(sEnd * u); return [p[0], p[1], 0]; }, 120); }
    flow.forEach((b, i) => { b.visible = inD; if (!inD) return; const sp = (((t - TB[3]) * 11 + i * PL / 9) % PL); const lim = PL * eo(pr); b.visible = sp < lim && pr > 0; const p = pathAt(sp); b.position.set(p[0], p[1], 1); });
    const mo = shot === 5;
    moist.forEach((b, i) => { b.visible = mo; if (!mo) return; const u0 = seg(t, TB[5] + 0.1 + i * 0.12, TB[5] + 2.7 + i * 0.12); b.visible = u0 > 0 && u0 < 1; const sp = PL * (1 - u0); const p = pathAt(sp); const jit = i % 2 ? 0 : .0; b.position.set(sp > plen[0] ? 4.5 + (i % 3 - 1) * 1.6 : p[0], sp > plen[0] ? p[1] : -17 + (i % 3 - 1) * .5, 1); });
    arrows.forEach((a, i) => { a.visible = shot === 4; const k = shot === 4 ? ss(seg(t, TB[4] + 0.1 + i * 0.08, TB[4] + 0.6 + i * 0.08)) : 0; a.position.x = 3.6 + (shot === 4 ? 0.6 * Math.sin(t * 7 + i) : 0); a.scale.setScalar(Math.max(.01, k)); });
    // colour code of the panes
    set('sOut', shot === 4 ? '#F2D783' : GLASS); if (shot === 4) { const k = ss(seg(t, TB[4] + 2.0, TB[4] + 2.6)); tmpC.set(GLASS).lerp(new THREE.Color(PAL.reg), k); dyeU.sMid.colA.value.copy(tmpC); dyeU.sMid.colB.value.copy(tmpC); } else set('sMid', GLASS);
    if (shot === 4) { const k = ss(seg(t, TB[4] + 2.0, TB[4] + 2.6)); /* outer stays yellow */ }
  }
  // camera
  const c = camKey(last && t > END - 0.25 ? 0 : t), el = deg(c.el), az = deg(c.az);
  camera.position.set(c.tx + Math.sin(az) * c.d * Math.cos(el), c.ty + c.d * Math.sin(el), c.tz + Math.cos(az) * c.d * Math.cos(el));
  camera.up.set(0, 1, 0); camera.lookAt(c.tx, c.ty, c.tz); camera.setViewOffset(W, H, 0, 90, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  lightView.value.copy(LIGHT).transformDirection(camera.matrixWorldInverse);
  world.updateMatrixWorld(true);
  post.render();
  // overlay
  const bookend = t < TB[1] || (last && t >= S[9] - 0.2);
  title.style.opacity = rule.style.opacity = detail.style.opacity = bookend ? 1 : 0;
  note.style.opacity = shot >= 2 && shot <= 5 ? 1 : 0;
  for (const b of LABELS) {
    const a = fade(t, b.t0, b.t1); b.el.style.opacity = a; b.dot.setAttribute('opacity', a); b.ln.setAttribute('opacity', a);
    if (a <= 0.001) continue;
    const [x, y] = scr(b.anchor()); b.el.style.left = b.bxp + 'px'; b.el.style.top = b.byp + 'px';
    b.dot.setAttribute('cx', x); b.dot.setAttribute('cy', y); b.ln.setAttribute('x1', x); b.ln.setAttribute('y1', y);
    b.ln.setAttribute('x2', clamp(x, b.bxp + 30, b.bxp + b.w - 30)); b.ln.setAttribute('y2', y < b.byp ? b.byp : b.byp + 104);
  }
  const sb = t < 0.3 ? null : SUBS.find(x => t >= x.a && t < x.b);
  sub.innerHTML = sb ? (sc.visible || pn.visible ? `<span style="background:rgba(243,240,234,.95);padding:2px 16px;box-decoration-break:clone;-webkit-box-decoration-break:clone;line-height:1.3">${sb.t.toUpperCase()}</span>` : sb.t.toUpperCase()) : ''; sub.style.opacity = sb ? 1 : 0;
  const st = (t < END - 0.45) ? ss(seg(t, S[9] + 0.55, S[9] + 0.75)) : 0; stamp.style.opacity = st; stamp.style.transform = `rotate(-9deg) scale(${1.5 - 0.5 * st})`;
}
const post = makeOutline(renderer, scene, camera, W * PR, H * PR, PAL, parts);
window.render = t => frame(t);
window.TEXTS = () => [];
{ const ev = []; SHOT_T.forEach(t => ev.push({ t: +t.toFixed(3), type: 'cut' }));
  [['pane', TB[1] + 0.15], ['flow', TB[3] + 0.1], ['load', TB[4] + 0.1], ['backup', TB[4] + 2.0], ['moist', TB[5] + 0.1], ['stamp', S[9] + 0.55]].forEach(([type, t]) => ev.push({ t: +t.toFixed(3), type }));
  window.EV = ev; window.S = S; }
frame(0);
document.fonts.ready.then(() => { window.READY = true; });
