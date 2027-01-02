// Why pen caps have a hole — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import { stage, C, seg, ss, deg, PAL } from './harness.js';
const DUR = [4.053, 4.235, 2.513, 8.495, 1.901, 2.155, 5.688, 2.687, 2.553];
const CHUNKS = [["You think the hole", "in a pen cap", "lets the ink breathe.", "It's an airway."], ["A small cap", "is easy to swallow,", "and it can lodge", "in the windpipe."], ["A plain cap", "would seal that", "airway completely."], ["So the safety standard", "ISO 11540", "asks for caps", "with a vent,", "or caps too big", "to swallow."], ["Air can still", "squeeze through", "the hole."], ["That buys time", "until help arrives."], ["The standard", "dates from 1993,", "and it covers pens", "that children may use."], ["It isn't foolproof,", "but it leaves", "a path for air."], ["The hole isn't", "for the ink.", "It's for the air."]];
const h = stage({ DUR, CHUNKS, dwg: '022', title: 'THAT HOLE<br>IS AN AIRWAY' });
const { THREE, scene, mesh, S, END } = h;
const place = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const M = (geo, col, parent) => mesh(geo, 'c' + col, col, col, parent);
const TAU = Math.PI * 2;
const CAPC = '#3B6DB3', BARREL = '#E4EAEF', NAVY = '#2F5597', SKIN = '#E8B89A';
const HOLE = PAL.accent, CTRL = PAL.reg, AIR = PAL.power;

// hexagonal flat shape matching CylinderGeometry(6) corners (after rotation.x = -PI/2), with optional centre hole
function hexDisc(r, holeR) {
  const s = new THREE.Shape(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, p = [r * Math.sin(a), -r * Math.cos(a)]; k ? s.lineTo(...p) : s.moveTo(...p); } s.closePath();
  if (holeR) { const hp = new THREE.Path(); hp.absarc(0, 0, holeR, 0, TAU, true); s.holes.push(hp); }
  return s;
}
function ringShape(ro, ri) { const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, TAU, false); const hp = new THREE.Path(); hp.absarc(0, 0, ri, 0, TAU, true); s.holes.push(hp); return s; }
// pen cap: hex sleeve along Y, closed end at +Y/2. cut = front wedge removed for a see-inside view.
function makeCap(hole, cut) {
  const g = new THREE.Group(), R = 30, L = 100;
  const body = M(cut ? new THREE.CylinderGeometry(R, R, L, 4, 1, true, deg(60), deg(240)) : new THREE.CylinderGeometry(R, R, L, 6, 1, true), CAPC, g);
  const disc = M(new THREE.ExtrudeGeometry(hexDisc(R, hole ? 5.5 : 0), { depth: 4, bevelEnabled: false }), CAPC, g); disc.rotation.x = -Math.PI / 2; disc.position.y = L / 2 - 4;
  if (hole) {
    const lin = M(new THREE.CylinderGeometry(5.5, 5.5, 5, 16, 1, true), HOLE, g); lin.position.y = L / 2 - 2;
    const ring = M(new THREE.ExtrudeGeometry(ringShape(10, 5.5), { depth: 1.5, bevelEnabled: false, curveSegments: 16 }), HOLE, g); ring.rotation.x = -Math.PI / 2; ring.position.y = L / 2 + 0.2;
  }
  void body; return g;
}
// whole pen (ballpoint, hex barrel, blue cap with a vent hole): tip up, cap on. Returns { g, cap }
function makePen() {
  const g = new THREE.Group();
  const barrel = M(new THREE.CylinderGeometry(26, 26, 230, 6), BARREL, g); barrel.position.y = 115;
  const plug = M(new THREE.CylinderGeometry(27, 27, 14, 6), NAVY, g); plug.position.y = 7;
  const tip = M(new THREE.CylinderGeometry(4, 15, 34, 12), NAVY, g); tip.position.y = 247;
  const cap = makeCap(true, false); cap.position.y = 255; g.add(cap);
  void barrel; void plug; void tip; return { g, cap };
}

// ============ MAIN PEN (shot 0 and last shot: identical pose) ============
const main = new THREE.Group(); scene.add(main); const pen0 = makePen(); main.add(pen0.g); pen0.g.position.y = -170;
main.rotation.set(deg(40), deg(-28), deg(8));
// air dots streaming into the hole (last shot only)
const NAD = 12, airMain = []; for (let i = 0; i < NAD; i++) airMain.push(M(new THREE.SphereGeometry(6, 14, 10), AIR, pen0.g));

// ============ WINDPIPE SCENE (shots 1, 2, 5) ============
const X1 = 1500; const tubeG = new THREE.Group(); scene.add(tubeG); tubeG.position.set(X1, 0, 0);
const tubeR = 42, tubeL = 340;
{ const t = M(new THREE.CylinderGeometry(tubeR, tubeR, tubeL, 28, 1, true, deg(50), deg(260)), SKIN, tubeG); t.rotation.z = Math.PI / 2; void t; }
const SCAP = 1.25;
function wCap(hole) { const w = new THREE.Group(); const c = makeCap(hole, true); c.scale.setScalar(SCAP); w.add(c); w.rotation.z = -Math.PI / 2; tubeG.add(w); return w; }
const capPlain = wCap(false), capVent = wCap(true);
const HALF = 50 * SCAP;
const NA = 18, airT = []; for (let i = 0; i < NA; i++) airT.push({ m: M(new THREE.SphereGeometry(5.5, 14, 10), AIR, tubeG), k: i / NA, oy: Math.cos(i * 2.4) * 30, oz: Math.sin(i * 2.4) * 30 });
// clock (shot 5)
const clock = new THREE.Group(); tubeG.add(clock); clock.position.set(70, 120, 10);
{ const ring = M(new THREE.ExtrudeGeometry(ringShape(60, 52), { depth: 8, bevelEnabled: false, curveSegments: 40 }), CTRL, clock); ring.position.z = -4;
  const face = M(new THREE.CylinderGeometry(52, 52, 4, 40), '#F8F6F1', clock); face.rotation.x = Math.PI / 2; face.position.z = -1;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const tk = M(new THREE.BoxGeometry(i % 3 ? 3 : 5, i % 3 ? 9 : 13, 3), CTRL, clock); tk.position.set(Math.sin(a) * 43, Math.cos(a) * 43, 4); tk.rotation.z = -a; } }
const hand = new THREE.Group(); clock.add(hand); { const b = M(new THREE.BoxGeometry(6, 40, 4), AIR, hand); b.position.y = 20; hand.position.z = 7; const hub = M(new THREE.SphereGeometry(7, 12, 10), AIR, hand); hub.position.z = 0; void hub; }

// ============ STANDARD (shots 3-4) ============
const X2 = -1500; const std = new THREE.Group(); scene.add(std); std.position.set(X2, 0, 0);
const capS = makeCap(true, false); capS.scale.setScalar(1.15); capS.rotation.set(deg(66), deg(-18), 0); std.add(capS);
const big = new THREE.Group(); std.add(big); const capBig = makeCap(false, false); capBig.scale.setScalar(2.0); capBig.rotation.set(deg(66), deg(-18), 0); big.add(capBig); big.position.set(85, -30, -30);
const capSm = makeCap(true, false); capSm.scale.setScalar(1.0); capSm.rotation.set(deg(66), deg(-18), 0); capSm.position.set(-100, -30, 40); std.add(capSm);
const gauge = new THREE.Group(); std.add(gauge); { const gr = M(new THREE.ExtrudeGeometry(ringShape(52, 46), { depth: 6, bevelEnabled: false, curveSegments: 40 }), CTRL, gauge); gr.position.z = -3; } gauge.position.set(-100, -30, 46);

// ============ PEN APART + 1993 (shot 6) ============
const X3 = 3000; const apart = new THREE.Group(); scene.add(apart); apart.position.set(X3, 0, 0);
const pen6 = makePen(); apart.add(pen6.g); pen6.g.position.y = -170; apart.scale.setScalar(0.7); apart.rotation.set(deg(24), deg(-30), deg(8));

// ============ CAMERAS ============
const F = C(0, 4, 1650, 0, 15, 0);
const SH = [
  [S[0], S[1], F, C(0, 4, 1560, 0, 15, 0)],
  [S[1], S[2], C(0, 6, 1650, X1, 20, 0), C(0, 6, 1580, X1 + 10, 20, 0)],
  [S[2], S[3], C(20, 6, 780, X1 + 40, 10, 0), C(20, 6, 720, X1 + 40, 10, 0)],
  [S[3], S[3] + 4.3, C(0, 8, 1000, X2, 30, 0), C(0, 8, 930, X2, 30, 0)],
  [S[3] + 4.3, S[4], C(0, 6, 1700, X2, -15, 0), C(0, 6, 1600, X2, -15, 0)],
  [S[4], S[6], C(-18, 10, 1650, X1, 50, 0), C(-18, 10, 1580, X1, 50, 0)],
  [S[6], S[7], C(0, 4, 1600, X3, 85, 0), C(0, 4, 1520, X3, 85, 0)],
  [S[7], END, C(0, 16, 1450, 0, 71, 0), F],
];
h.SH = SH;

// ============ LABELS ============
const W = (o, x, y, z) => { o.updateMatrixWorld(true); return o.localToWorld(new THREE.Vector3(x, y, z)).toArray(); };
h.label(S[0] + 1.3, S[1] - 0.05, 'Vent hole', 'the tiny hole in the cap', '#B5452A', () => W(pen0.cap, 0, 50, 0), 60, 120, 440);
h.label(S[1] + 0.8, S[2] - 0.05, 'Airway', 'the windpipe', '#4A463F', () => [X1 - 120, 35, -10], -330, -380, 400);
h.label(S[2] + 0.3, S[3] - 0.05, 'Sealed shut', 'no air gets past', '#B5452A', () => [X1 + 60, 0, 10], -300, 300, 400);
h.label(S[3] + 0.4, S[3] + 4.2, 'Vent hole', 'air can pass through', '#B5452A', () => W(capS, 0, 50, 0), -380, 330, 420);
h.label(S[3] + 4.5, S[4] - 0.05, 'Too big to swallow', 'no vent needed', '#4A463F', () => [X2 + 85, -30, 10], -200, 330, 480);
h.label(S[3] + 4.5, S[4] - 0.05, 'Airway size', 'the small cap fits', '#4A463F', () => [X2 - 100, 20, 46], -150, -330, 420);
h.label(S[4] + 0.2, S[5] + 0.6, 'Air gets through', 'via the vent hole', '#B5452A', () => [X1 + 70, 0, 0], -380, 300, 440);
h.label(S[5] + 0.3, S[6] - 0.05, 'Buys time', 'until help arrives', '#4A463F', () => [X1 + 70, 120, 10], -600, -40, 330);
h.label(S[6] + 0.4, S[7] - 0.05, 'ISO 11540', 'ventilated caps', '#B5452A', () => W(pen6.g, 0, 120, 0), 60, 0, 400);
h.label(S[7] + 0.3, S[7] + 2.4, 'A path for air', 'not foolproof', '#B5452A', () => W(pen0.cap, 0, 50, 0), -420, 200, 440);

// ============ FRAME STATE ============
h.finish(t => {
  const si = S.findIndex((s, k) => t >= s && (k === S.length - 1 || t < S[k + 1]));
  const sh = si < 0 ? 0 : si; // line index
  const u = (a, b) => ss(seg(t, a, b));
  const win = t >= S[1] && t < S[3] || (t >= S[4] && t < S[6]);
  main.visible = t < S[1] || t >= S[7]; tubeG.visible = win; std.visible = t >= S[3] && t < S[4]; apart.visible = t >= S[6] && t < S[7];
  h.bigHTML = '';
  // --- windpipe: cap slides in, lodges; later a vented cap with air passing ---
  const lodged = 0, ventPhase = t >= S[4];
  const slide = t < S[2] ? 1 - u(S[1] + 0.3, S[1] + 2.9) : 0;
  capPlain.visible = !ventPhase; capVent.visible = ventPhase;
  const cx = lodged + 300 * slide; capPlain.position.set(cx, 0, 0); capVent.position.set(0, 0, 0);
  const capX = ventPhase ? 0 : cx, face = capX + HALF, back = capX - HALF;
  const flow = t * 0.32;
  airT.forEach(a => {
    const p = (flow + a.k) % 1, xr = 200 - p * 400; let x = xr, y = 0, z = 0, s = 1;
    const on = t >= S[1] + 2.9 && t < S[3] || ventPhase; a.m.visible = on && win;
    if (!ventPhase) { x = Math.max(xr, face + 9 + (Math.floor(a.k * NA) % 4) * 9); const f = Math.min(1, (x - face) / 120); y = a.oy * (1 - 0.15) * Math.min(1, (200 - xr) / 90) * (f * 0.6 + 0.4); z = a.oz * Math.min(1, (200 - xr) / 90) * (f * 0.6 + 0.4); if (xr < face + 9) s = 0.9; }
    else if (xr > face) { const f = (xr - face) / (200 - face); y = a.oy * f; z = a.oz * f; }
    else if (xr > back) { s = 0.85; }
    else { const f = (back - xr) / (200 + back); y = a.oy * f * 0.8; z = a.oz * f * 0.8; }
    a.m.position.set(x, y, z); a.m.scale.setScalar(s * (1 - 0.9 * Math.pow(Math.abs(p - 0.5) * 2, 8)));
  });
  clock.visible = t >= S[5] - 0.05; const clockIn = u(S[5] - 0.05, S[5] + 0.35); clock.scale.setScalar(0.01 + clockIn); hand.rotation.z = -TAU * seg(t, S[5], S[6]) * 0.85;
  // --- standard: shot 3 vented cap + plaque text; shot 4 big cap vs airway gauge ---
  const s3 = t < S[3] + 4.3;
  capS.visible = s3; big.visible = !s3; capSm.visible = !s3; gauge.visible = !s3;
  capS.rotation.y = deg(-18) + 0.25 * Math.sin((t - S[3]) * 0.8);
  if (s3 && t > S[3] + 0.2) h.bigHTML = 'ISO 11540';
  // --- pen apart: cap lifts off, barrel stays ---
  const lift = u(S[6] + 0.3, S[6] + 1.6), back6 = u(S[7] - 1.0, S[7] - 0.15);
  pen6.cap.position.y = 255 + 80 * lift * (1 - back6);
  if (t >= S[6] + 0.4 && t < S[7]) h.bigHTML = '1993';
  // --- final: air dots streaming into the hole, then fade before the loop point ---
  const on8 = t >= S[7] && t < END - 1.0; const fin = 1 - u(END - 1.6, END - 1.0);
  airMain.forEach((m, i) => { const p = ((t * 0.55) + i / NAD) % 1; m.visible = on8; m.position.set(Math.cos(i * 2.4) * 22 * p, 255 + 50 + 110 * (1 - p), Math.sin(i * 2.4) * 22 * p); m.scale.setScalar(Math.max(0.01, fin * (1 - 0.7 * p))); if (p < 0.08) m.scale.setScalar(0.01); });
  void sh;
});
