// The tiny pocket on your jeans — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import { stage, C, seg, ss, deg, PAL } from './harness.js';
const DUR = [3.59, 3.758, 6.489, 4.721, 6.108, 3.95, 5.296, 2.457];
const CHUNKS = [["You think that", "tiny jeans pocket", "is for coins.", "It isn't."], ["It's called", "a watch pocket,", "and it was made", "for a pocket watch."], ["In the late 1800s,", "farmers, miners", "and railroad workers", "carried them", "every day."], ["So the jeans", "they wore got", "a small pocket above", "the larger right", "front one."], ["In 1873,", "a patent added", "metal rivets", "to the corners", "of pockets."], ["Those rivets stop", "the seam ripping", "where the pocket", "takes the strain."], ["During the", "Second World War,", "the rivets on", "the watch pocket", "were removed", "to save metal."], ["The watches are gone,", "but the pocket stayed."]];
const h = stage({ DUR, CHUNKS, dwg: '020', title: 'NOT A COIN<br>POCKET' });
const { THREE, scene, mesh, S, END } = h;
const place = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const M = (geo, col, parent) => mesh(geo, 'c' + col, col, col, parent);
const BX = (w, hh, d, col, parent, x = 0, y = 0, z = 0) => place(M(new THREE.BoxGeometry(w, hh, d), col, parent), x, y, z);
const CYZ = (r, len, col, parent, x, y, z, sg = 28) => { const m = M(new THREE.CylinderGeometry(r, r, len, sg), col, parent); m.rotation.x = Math.PI / 2; return place(m, x, y, z); };
const POLY = (pts, depth, col, parent, z = 0) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) s.lineTo(...pts[i]); s.closePath(); return place(M(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), col, parent), 0, 0, z); };
const LINE = (x1, y1, x2, y2, th, col, parent, z) => { const L = Math.hypot(x2 - x1, y2 - y1); const m = BX(L, th, 1.6, col, parent, (x1 + x2) / 2, (y1 + y2) / 2, z); m.rotation.z = Math.atan2(y2 - y1, x2 - x1); return m; };

const DENIM = '#3E6C9A', DENIM2 = '#4D7FAF', DENIM3 = '#345B83', WAIST = '#2F5479', INK = '#25282D', SILVER = '#E3E8ED', PAPER = '#FBFAF5', DIAL = '#EDEBE2', COIN = '#C8B070';
const THREAD = PAL.trans, GOLD = PAL.power, RIV = PAL.accent;

// ============ JEANS (front view, facing +z; wearer's right pocket is on screen-left) ============
const jeans = new THREE.Group(); scene.add(jeans); const mainRiv = [];
POLY([[-160, 235], [160, 235], [172, -270], [40, -270], [6, -30], [-6, -30], [-40, -270], [-172, -270]], 8, DENIM, jeans, -4);
POLY([[-162, 270], [162, 270], [162, 232], [-162, 232]], 10, WAIST, jeans, -5);
for (const x of [-120, -40, 40, 120]) BX(16, 52, 5, WAIST, jeans, x, 252, 8);
CYZ(14, 4, SILVER, jeans, 0, 252, 9, 24);
// fly and pocket-bag scoops
LINE(0, 232, 0, -28, 2.6, THREAD, jeans, 5);
for (const k of [-1, 1]) {
  const sh = new THREE.Shape(); sh.moveTo(k * 160, 150); sh.quadraticCurveTo(k * 112, 100, k * 62, 118); sh.lineTo(k * 62, 142); sh.lineTo(k * 160, 172); sh.closePath();
  place(M(new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false }), DENIM3, jeans), 0, 0, 4);
  // approximate curve points for the stitched opening edge
  for (let i = 0; i < 10; i++) { const a = i / 10, b = (i + 1) / 10; const P = u => [k * ((1 - u) * (1 - u) * 160 + 2 * u * (1 - u) * 112 + u * u * 62), (1 - u) * (1 - u) * 150 + 2 * u * (1 - u) * 100 + u * u * 118]; const A = P(a), B = P(b); LINE(A[0], A[1], B[0], B[1], 2.6, THREAD, jeans, 8); }
  LINE(k * 160, 172, k * 62, 142, 2.6, THREAD, jeans, 8);
  LINE(k * 62, 142, k * 62, 118, 2.6, THREAD, jeans, 8);
  // main pocket rivets at the opening corners
  const r1 = CYZ(5.5, 4, RIV, jeans, k * 154, 154, 9.5, 14), r2 = CYZ(5.5, 4, RIV, jeans, k * 64, 120, 9.5, 14);
  if (k === -1) { mainRiv.push(r1, r2); }
}
// leg seams and hems
for (const [x1, x2] of [[-172, -164], [172, 164]]) LINE(x1, -262, x2 * 0.97 + (x2 > 0 ? -2 : 2), 150, 2.4, THREAD, jeans, 8);
for (const [a, b] of [[-172, -40], [40, 172]]) LINE(a, -250, b, -250, 2.4, THREAD, jeans, 8);
// ---- watch pocket (screen-left, above the main pocket) ----
const WPX = -100, WPY = 200;
const patchG = new THREE.Group(); patchG.position.set(WPX, WPY, 0); jeans.add(patchG);
POLY([[-27, -31], [27, -31], [27, 31], [-27, 31]], 3, DENIM2, patchG, 4.5);
LINE(-27, -31, 27, -31, 2.6, THREAD, patchG, 9); LINE(-27, -31, -27, 31, 2.6, THREAD, patchG, 9); LINE(27, -31, 27, 31, 2.6, THREAD, patchG, 9); LINE(-27, 31, 27, 31, 2.6, THREAD, patchG, 9);
const wpRiv = [CYZ(5.5, 4, RIV, patchG, -25, 29, 10.5, 14), CYZ(5.5, 4, RIV, patchG, 25, 29, 10.5, 14)];
const wpPocketBack = POLY([[-27, -31], [27, -31], [27, 31], [-27, 31]], 1.5, DENIM3, jeans, 3.2); wpPocketBack.position.set(WPX, WPY, 3.2);

// ============ POCKET WATCH ============
function makeWatch() {
  const g = new THREE.Group();
  CYZ(24, 8, GOLD, g, 0, 0, 0, 36); CYZ(20, 2, DIAL, g, 0, 0, 4.6, 36);
  for (let k = 0; k < 12; k++) { const a = deg(k * 30); BX(1.6, k % 3 === 0 ? 5 : 3, 1, INK, g, Math.sin(a) * 16.5, Math.cos(a) * 16.5, 5.8).rotation.z = -a; }
  BX(2, 13, 1, INK, g, 0, 6, 6); const mh = BX(1.6, 16, 1, INK, g, 5, 4, 6.4); mh.rotation.z = deg(-52);
  CYZ(2.4, 1.6, RIV, g, 0, 0, 6.6, 14);
  BX(7, 6, 6, GOLD, g, 0, 27, 0);
  const rg = M(new THREE.TorusGeometry(7, 1.8, 10, 24), GOLD, g); rg.position.set(0, 35, 0);
  for (let k = 0; k < 4; k++) { const l = M(new THREE.TorusGeometry(3.4, 1, 8, 14), PAL.dark, g); l.position.set(k * 3 - 4, 44 + k * 5, 0); l.rotation.y = k % 2 ? Math.PI / 2 : 0; }
  return g;
}
const wIn = makeWatch(); wIn.scale.setScalar(0.88); wIn.position.set(WPX, WPY - 6, 3); jeans.add(wIn);

// ============ OBJECTS FOR OTHER SHOTS ============
const WX = 1500; const watchBig = new THREE.Group(); scene.add(watchBig); watchBig.position.set(WX, 0, 0);
const wb = makeWatch(); wb.scale.setScalar(2.2); watchBig.add(wb);
const row = new THREE.Group(); scene.add(row); row.position.set(WX, -1600, 0);
const rowW = [-1, 0, 1].map(k => { const w = makeWatch(); w.scale.setScalar(1.05); w.position.set(k * 120, 0, 0); w.rotation.z = deg(k * 8); row.add(w); return w; });
const RX = -1500; const rivBig = new THREE.Group(); scene.add(rivBig); rivBig.position.set(RX, 0, 0);
{ const shank = CYZ(15, 62, RIV, rivBig, 0, 0, -20, 24); const head = CYZ(48, 18, RIV, rivBig, 0, 0, 20, 36); CYZ(36, 6, '#F08A68', rivBig, 0, 0, 30.5, 36);
  const base = CYZ(40, 10, '#C93D1F', rivBig, 0, 0, -52, 32);
  CYZ(15, 8, '#C93D1F', rivBig, 0, 0, 25, 6); CYZ(22, 3, '#F5B8A2', rivBig, 0, 0, 33.5, 24); void shank; void head; void base; }
const patent = new THREE.Group(); rivBig.add(patent); patent.position.set(120, -70, 0);

// strain demo overlay (corner of main pocket at the fly side)
const P6 = [-64, 120];
const strain = new THREE.Group(); jeans.add(strain);
const crack = BX(1, 2.6, 2, '#B23A22', strain, P6[0], P6[1], 11);
const arrows = []; for (const sgn of [-1, 1]) { const t = new THREE.Shape(); t.moveTo(0, 0); t.lineTo(sgn * 22, 9); t.lineTo(sgn * 22, -9); t.closePath(); const m = place(M(new THREE.ExtrudeGeometry(t, { depth: 3, bevelEnabled: false }), RIV, strain), 0, 0, 11); arrows.push([m, sgn]); }

// falling rivets (shot 7)
const fall = [CYZ(5.5, 4, RIV, jeans, WPX - 25, WPY + 29, 12, 14), CYZ(5.5, 4, RIV, jeans, WPX + 25, WPY + 29, 12, 14)];
fall.forEach(f => { f.userData.p = f.position.clone(); });

// ============ CAMERAS ============
const WIDE = C(0, 4, 2650, 0, -10, 0);
const PK = (d, tx, ty, az = 0) => C(az, 2, d, tx, ty, 0);
const SH = [
  [S[0], S[1], C(0, 4, 2650, 0, -10, 0), C(0, 4, 2450, -10, 0, 0)],
  [S[1], S[2], PK(820, WPX, WPY + 95), PK(740, WPX, WPY + 90)],
  [S[2], S[2] + 3.2, C(0, 2, 780, WX, 24, 0), C(0, 2, 700, WX, 24, 0)],
  [S[2] + 3.2, S[3], C(0, 2, 1400, WX, -1600 + 30, 0), C(0, 2, 1300, WX, -1600 + 30, 0)],
  [S[3], S[4], PK(980, WPX + 10, WPY + 50), PK(900, WPX + 10, WPY + 50)],
  [S[4], S[4] + 2.6, C(35, 22, 640, RX, 20, 0), C(55, 22, 600, RX, 20, 0)],
  [S[4] + 2.6, S[5], PK(900, -110, 240), PK(820, -110, 240)],
  [S[5], S[6], PK(760, -64, 235), PK(680, -64, 235)],
  [S[6], S[7], PK(680, WPX, WPY + 90), PK(620, WPX, WPY + 90)],
  [S[7], END, C(0, 4, 2450, -10, 0, 0), C(0, 4, 2650, 0, -10, 0)],
];
h.SH = SH;

// ============ LABELS ============
h.label(S[0] + 1.5, S[1] - 0.05, 'Watch pocket', 'not a coin pocket', '#B5452A', () => [WPX, WPY, 12], 150, 260, 420);
h.label(S[1] + 1.6, S[2] - 0.05, 'Made for a watch', 'gold = pocket watch', '#B5452A', () => [WPX, WPY - 6, 8], 90, 200, 420);
h.label(S[2] + 0.4, S[2] + 3.15, 'Pocket watch', 'late 1800s', '#B5452A', () => [WX, 24, 8], -330, 300, 330);
h.label(S[2] + 3.4, S[3] - 0.05, 'Farmers, miners,', 'railroad workers', '#4A463F', () => [WX, -1600, 8], -240, -330, 470);
h.label(S[3] + 0.4, S[4] - 0.05, 'Small pocket', 'above the main one', '#B5452A', () => [WPX, WPY + 20, 12], 120, 360, 430);
h.label(S[4] + 0.3, S[4] + 2.55, 'Copper rivet', 'patent, 1873', '#B5452A', () => [RX, 0, 40], 40, 330, 400);
h.label(S[4] + 3.0, S[5] - 0.05, 'Rivets at corners', 'of the pockets', '#B5452A', () => [-64, 120, 10], 130, 290, 420);
h.label(S[5] + 0.3, S[6] - 0.05, 'Seam under strain', 'the rivet holds it', '#B5452A', () => [-64, 120, 10], 140, 280, 440);
h.label(S[6] + 1.6, S[7] - 0.05, 'WWII: rivets', 'removed to save metal', '#B5452A', () => [WPX, WPY + 29, 12], 120, 300, 440);

// ============ FRAME STATE ============
h.finish(t => {
  const si = S.findIndex((s, k) => t >= s && (k === S.length - 1 || t < S[k + 1]));
  const sh = si < 0 ? 0 : si;
  const u = (a, b) => ss(seg(t, a, b));
  const showJeans = sh === 0 || sh === 1 || sh === 3 || sh === 6 || sh === 7 || sh === 5 && t >= S[4] + 2.6 || sh === 4 && t >= S[4] + 2.6 || sh === 7 || sh === 6;
  const j = sh === 0 || sh === 1 || sh === 3 || (sh === 4 && t >= S[4] + 2.6) || sh === 5 || sh === 6 || sh === 7;
  jeans.visible = j; void showJeans;
  watchBig.visible = sh === 2 && t < S[2] + 3.2;
  row.position.y = (sh === 2 && t >= S[2] + 3.2) ? 0 : -1600; row.visible = row.position.y === 0;
  row.position.x = WX; row.position.y = row.visible ? -1600 : -1600; row.position.y = -1600; row.visible = sh === 2 && t >= S[2] + 3.2;
  rivBig.visible = sh === 4 && t < S[4] + 2.6;
  h.bigHTML = '';
  // jeans defaults
  patchG.position.set(WPX, WPY, 0); patchG.visible = true; wIn.visible = true; wIn.position.set(WPX, WPY - 6, 3);
  wpRiv.forEach(r => { r.visible = true; r.scale.setScalar(1); });
  strain.visible = false; fall.forEach(f => { f.visible = false; });
  mainRiv.forEach(r => { r.visible = true; r.scale.setScalar(1); r.position.z = 9.5; });
  patchG.rotation.set(0, 0, 0);
  wIn.visible = false;
  if (sh === 1) {
    const lift = u(S[1] + 0.7, S[1] + 1.5);
    patchG.position.z = 22 * lift; patchG.position.y = WPY + 62 * lift; patchG.rotation.x = deg(-30) * lift;
    wIn.visible = true; wIn.position.z = 3 + 6 * lift; wIn.rotation.y = deg(15 * Math.sin(t * 2.2));
  }
  if (sh === 3) {
    // the watch drops into the small pocket, the flap closes
    const dropU = u(S[3] + 0.3, S[3] + 1.9), shut = u(S[3] + 1.9, S[3] + 2.6);
    patchG.position.z = 22 * (1 - shut); patchG.position.y = WPY + 62 * (1 - shut); patchG.rotation.x = deg(-30) * (1 - shut);
    wIn.visible = shut < 0.99; wIn.position.set(WPX, WPY + 90 - 96 * dropU, 3 + 6 * (1 - shut));
  }
  if (sh === 4 && t >= S[4] + 2.6) {
    mainRiv.forEach((r, k) => { const a = u(S[4] + 3.0 + k * 0.5, S[4] + 3.4 + k * 0.5); r.scale.setScalar(Math.max(0.001, a)); r.position.z = 9.5 + 40 * (1 - a); });
    wpRiv.forEach((r, k) => { const a = u(S[4] + 4.2 + k * 0.4, S[4] + 4.6 + k * 0.4); r.scale.setScalar(Math.max(0.001, a)); });
  }
  if (sh === 5) {
    strain.visible = true; const pull = u(S[5] + 0.2, S[5] + 0.9), riv = u(S[5] + 1.6, S[5] + 2.0);
    const cl = 62 * pull * (1 - ss(seg(t, S[5] + 2.0, S[5] + 2.8)) * 0.85); crack.scale.x = Math.max(0.001, cl); crack.position.set(P6[0] + 2 + cl / 2 * 0.7, P6[1] - cl / 2 * 0.7, 11); crack.rotation.z = deg(-45);
    arrows.forEach(([m, sg]) => { m.position.set(P6[0] + sg * (20 + 16 * pull) + 4, P6[1] - 6, 11); m.visible = riv < 0.5; });
    const r0 = mainRiv[1]; r0.visible = true; r0.scale.setScalar(Math.max(0.001, riv)); r0.position.z = 9.5 + 40 * (1 - riv);
  }
  if (sh === 6) {
    wpRiv.forEach(r => { r.visible = false; });
    fall.forEach((f, k) => { const a = u(S[6] + 1.4 + k * 0.3, S[6] + 2.8 + k * 0.3); f.visible = a > 0 && a < 1; f.position.set(f.userData.p.x + (k ? 14 : -14) * a, f.userData.p.y - 150 * a * a, 12 + 20 * a); f.rotation.z = a * 6; });
    wIn.visible = false;
  }
  if (sh === 7) { wpRiv.forEach(r => { r.visible = true; }); wIn.visible = false; }
  if (sh === 0) { wIn.visible = false; }
});
