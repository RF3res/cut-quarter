// Why coins have ridges — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import { stage, C, seg, ss, deg, PAL } from './harness.js';
const DUR = [3.816, 4.769, 4.712, 3.019, 8.557, 3.627, 5.077, 2.434];
const CHUNKS = [["You think the", "ridges on a coin", "are decoration.", "They're an alarm."], ["Old coins were", "made of real", "silver and gold,", "and their edges", "were smooth."], ["So thieves shaved", "a thin sliver", "off the edge,", "then spent", "the coin anyway."], ["Do that to", "enough coins,", "and the shavings", "add up."], ["In 1696,", "Isaac Newton joined", "the Royal Mint,", "as England recoined", "its silver with", "ridged edges."], ["Now a shaved edge", "broke the pattern,", "and anyone", "could see it."], ["Today's coins are", "cheap metal,", "but the ridges", "help you feel", "which coin is which."], ["The thieves are gone,", "but the alarm stayed."]];
const h = stage({ DUR, CHUNKS, dwg: '021', title: 'THE RIDGES<br>ARE AN ALARM' });
const { THREE, scene, mesh, S, END } = h;
const place = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const M = (geo, col, parent) => mesh(geo, 'c' + col, col, col, parent);
const BX = (w, hh, d, col, parent, x = 0, y = 0, z = 0) => place(M(new THREE.BoxGeometry(w, hh, d), col, parent), x, y, z);
const CYZ = (r, len, col, parent, x, y, z, sg = 28) => { const m = M(new THREE.CylinderGeometry(r, r, len, sg), col, parent); m.rotation.x = Math.PI / 2; return place(m, x, y, z); };
const P = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const EXT = (shape, depth, col, parent, z = 0) => place(M(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 24 }), col, parent), 0, 0, z);

const SIL = '#D5D8DC', SIL2 = '#B4BAC1', GLD = '#D9B24C', GLD2 = '#B58E33', COP = '#B87333', COP2 = '#8F5A2A', SKIN = '#E8B89A', TOOL = '#8A857C', WOOD = '#7A5A3A';
const RIDGE = PAL.accent, CTRL = PAL.reg, TRAY = PAL.trans;
const R = 120, T = 16, TAU = Math.PI * 2;

// --- geometry helpers (all in the XY plane, extruded along +z) ---
function ringShape(r, n, a0, a1, ri) { // reeded ring: teeth between radius r-3 and r, from angle a0 to a1
  const full = a1 - a0 >= TAU - 1e-6, d = TAU / n, N = Math.round((a1 - a0) / d), pts = [];
  for (let i = 0; i < N; i++) { const a = a0 + i * d; pts.push(P(r - 3, a), P(r, a + .2 * d), P(r, a + .8 * d)); }
  if (!full) { pts.push(P(r - 3, a1)); for (let a = a1; a >= a0 - 1e-6; a -= deg(6)) pts.push(P(ri, a)); }
  const s = new THREE.Shape(); s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) s.lineTo(...pts[i]); s.closePath();
  if (full) { const hole = new THREE.Path(); hole.absarc(0, 0, ri, 0, TAU, true); s.holes.push(hole); }
  return s;
}
function secShape(ro, ri, a0, a1) {
  const pts = []; for (let a = a0; a <= a1 + 1e-6; a += deg(3)) pts.push(P(ro, a)); for (let a = a1; a >= a0 - 1e-6; a -= deg(3)) pts.push(P(ri, a));
  const s = new THREE.Shape(); s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) s.lineTo(...pts[i]); s.closePath(); return s;
}
function flatRing(ro, ri) { const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, TAU, false); const hole = new THREE.Path(); hole.absarc(0, 0, ri, 0, TAU, true); s.holes.push(hole); return s; }
function starShape(ro, ri, k = 5) { const s = new THREE.Shape(); for (let i = 0; i < k * 2; i++) { const p = P(i % 2 ? ri : ro, Math.PI / 2 + i * Math.PI / k); i ? s.lineTo(...p) : s.moveTo(...p); } s.closePath(); return s; }
function relief(g, r, col) { // raised inner ring and star on both faces
  for (const side of [1, -1]) {
    const z = side > 0 ? T / 2 - 1 : -T / 2 - 1;
    EXT(flatRing(r - 12, r - 18), 2, col, g, z); EXT(starShape(r * 0.24, r * 0.10), 2, col, g, z);
  }
}
// reeded coin: silver body + red-orange ridged rim
function reededCoin(r = R, ridgeCol = RIDGE, bodyCol = SIL, bodyR = r - 3) {
  const g = new THREE.Group();
  CYZ(bodyR, T - 1, bodyCol, g, 0, 0, 0, 56);
  EXT(ringShape(r, 72, 0, TAU, r - 4), T, ridgeCol, g, -T / 2);
  relief(g, r, SIL2); return g;
}
// smooth coin built from 16 rim sectors so slivers can be clipped off
function smoothCoin(r, col, col2, missing = []) {
  const g = new THREE.Group(), sec = [];
  CYZ(r - 5, T - 0.5, col, g, 0, 0, 0, 56); relief(g, r - 4, col2);
  const NS = 16, da = TAU / NS;
  for (let i = 0; i < NS; i++) {
    const am = (i + .5) * da, c = P(r - 3, am), piv = new THREE.Group(); piv.position.set(c[0], c[1], 0); g.add(piv);
    const m = EXT(secShape(r, r - 7, i * da - deg(0.6), (i + 1) * da + deg(0.6)), T, col, piv, -T / 2); m.position.x = -c[0]; m.position.y = -c[1];
    piv.userData = { c, am, home: new THREE.Vector3(c[0], c[1], 0) }; if (missing.includes(i)) piv.visible = false; sec.push(piv);
  }
  return { g, sec };
}

// ============ MAIN COIN (shot 0 and last shot: identical pose) ============
const main = new THREE.Group(); scene.add(main); main.add(reededCoin()); main.rotation.set(deg(8), deg(-58), 0);

// ============ SMOOTH OLD COINS + CLIPPER (shots 1-2) ============
const X1 = 1500; const smoothG = new THREE.Group(); scene.add(smoothG); smoothG.position.set(X1, 0, 0);
const gold = smoothCoin(R, GLD, GLD2); gold.g.rotation.set(deg(8), deg(-24), 0); smoothG.add(gold.g);
const silver = smoothCoin(R, SIL, SIL2); silver.g.position.set(-125, 38, -60); silver.g.rotation.set(deg(8), deg(-24), 0); smoothG.add(silver.g);
const tool = new THREE.Group(); gold.g.add(tool);
BX(70, 6, 9, TOOL, tool, 35, -4, 12);
const jaw = new THREE.Group(); jaw.position.set(0, 0, 0); tool.add(jaw); BX(70, 6, 9, TOOL, jaw, 35, 4, 12);
{ const hl = CYZ(7, 70, WOOD, tool, 130, -22, 12, 14); hl.rotation.set(Math.PI / 2, 0, deg(-18)); hl.rotation.set(0, 0, 0); hl.rotation.x = Math.PI / 2; hl.rotation.z = deg(0); hl.visible = false;
  const h1 = BX(60, 9, 10, WOOD, tool, 98, -13, 12); h1.rotation.z = deg(-12); const h2 = BX(60, 9, 10, WOOD, jaw, 98, 13, 12); h2.rotation.z = deg(12); }
const CLIPS = [[0.9, 1], [2.1, 0], [3.3, 15]]; // [time after shot start, sector index]

// ============ PILE OF SHAVINGS (shot 3) ============
const X2 = -1500; const pile = new THREE.Group(); scene.add(pile); pile.position.set(X2, 0, 0);
const pc1 = smoothCoin(R, GLD, GLD2, [0, 1, 2]); pc1.g.scale.setScalar(0.62); pc1.g.position.set(-82, 78, 0); pc1.g.rotation.set(deg(6), deg(-24), 0); pile.add(pc1.g);
const pc2 = smoothCoin(R, GLD, GLD2, [9, 10, 11, 12]); pc2.g.scale.setScalar(0.62); pc2.g.position.set(82, 78, 0); pc2.g.rotation.set(deg(6), deg(-24), 0); pile.add(pc2.g);
BX(300, 10, 150, TRAY, pile, 0, -118, 10);
const heap = []; for (let i = 0; i < 14; i++) {
  const row = Math.floor(i / 5), col = i % 5; const a0 = (i * 37 % 8) * deg(20);
  const piece = new THREE.Group(); const m = EXT(secShape(60, 54.5, 0, deg(36)), 9, GLD, piece, -4.5); piece.add(m);
  piece.userData.fin = new THREE.Vector3(-80 + col * 40 + ((i * 17) % 5) - 2 + (row % 2) * 18, -105 + row * 11, 8 + (i % 3) * 12); piece.userData.rot = a0;
  pile.add(piece); heap.push(piece);
}

// ============ COLLAR DIE (shot 4) ============
const X3 = 3000; const die = new THREE.Group(); scene.add(die); die.position.set(X3, 0, 0);
{ // collar: grey-violet ring, ridged hole (grooves), axis vertical
  const outer = new THREE.Shape(); outer.absarc(0, 0, 200, 0, TAU, false);
  const hp = []; const n = 72, d = TAU / n; for (let i = 0; i < n; i++) { const a = i * d; hp.push(P(R + .5, a), P(R + 5, a + .2 * d), P(R + 5, a + .8 * d)); }
  const hole = new THREE.Path(); hole.moveTo(...hp[0]); for (let i = 1; i < hp.length; i++) hole.lineTo(...hp[i]); hole.closePath(); outer.holes.push(hole);
  const col = M(new THREE.ExtrudeGeometry(outer, { depth: 70, bevelEnabled: false, curveSegments: 40 }), CTRL, die); col.rotation.x = -Math.PI / 2; col.position.y = 0;
}
const blank = new THREE.Group(); die.add(blank); { const b = CYZ(R - 3, T, SIL, blank, 0, 0, 0, 56); void b; } blank.rotation.x = -Math.PI / 2;
const pressed = reededCoin(); pressed.rotation.x = -Math.PI / 2; die.add(pressed); pressed.visible = false;
const punch = M(new THREE.CylinderGeometry(112, 112, 80, 48), CTRL, die);

// ============ SHAVED RIDGED COIN (shot 5) ============
const X5 = -3000; const clipC = new THREE.Group(); scene.add(clipC); clipC.position.set(X5, 0, 0);
const cc = new THREE.Group(); clipC.add(cc); cc.rotation.set(deg(6), deg(-24), 0);
const CH = deg(36), dc = R - 13; const th = Math.acos(dc / (R - 3));
{ // body with a flat chord (the shaved spot), ridges only over the untouched arc
  const s = new THREE.Shape(); const rb = R - 3;
  const pa = P(rb, CH - th), pb = P(rb, CH + th); s.moveTo(...pb); s.absarc(0, 0, rb, CH + th, CH - th + TAU, false); s.lineTo(...pb); s.closePath();
  EXT(s, T - 1, SIL, cc, -(T - 1) / 2);
  const ang = Math.acos(dc / R); const a0 = CH + ang, a1 = CH - ang + TAU; const nn = 72; const sh = ringShape(R, nn, a0, a0 + Math.round((a1 - a0) / (TAU / nn)) * (TAU / nn), R - 4);
  EXT(sh, T, RIDGE, cc, -T / 2); void pa;
  const mid = P(dc, CH); const fl = BX(2 * R * Math.sin(ang) * 0.98, 5, T, '#F4F5F6', cc, mid[0], mid[1], 0); fl.rotation.z = CH + Math.PI / 2;
  relief(cc, R, SIL2);
}
const mark = new THREE.Group(); cc.add(mark); { const m = EXT(flatRing(30, 25), 3, '#B23A22', mark, T / 2 + 1); void m; } mark.position.set(...P(R - 6, CH), 0);

// ============ TOUCH (shot 6) ============
const X6 = 4500; const touch = new THREE.Group(); scene.add(touch); touch.position.set(X6, 0, 0);
const tA = reededCoin(); tA.scale.setScalar(0.78); tA.position.set(-108, 10, 0); tA.rotation.set(deg(8), deg(-52), 0); touch.add(tA);
const tB = smoothCoin(R, COP, COP2); tB.g.scale.setScalar(0.66); tB.g.position.set(82, 10, 0); tB.g.rotation.set(deg(8), deg(-52), 0); touch.add(tB.g);
const finger = new THREE.Group(); touch.add(finger);
{ const cyl = M(new THREE.CylinderGeometry(15, 15, 150, 20), SKIN, finger); cyl.position.y = -75; const tip = M(new THREE.SphereGeometry(15, 20, 16), SKIN, finger); void tip; }

// ============ CAMERAS ============
const SH = [
  [S[0], S[1], C(0, 4, 950, 0, 30, 0), C(0, 4, 880, 0, 30, 0)],
  [S[1], S[2], C(10, 4, 1050, X1 - 20, 20, 0), C(10, 4, 880, X1 + 30, 20, 0)],
  [S[2], S[3], C(0, 4, 1150, X1 + 70, 50, 0), C(0, 4, 1080, X1 + 80, 50, 0)],
  [S[3], S[4], C(0, 6, 1800, X2, 40, 0), C(0, 6, 1650, X2, 35, 0)],
  [S[4], S[4] + 4.3, C(28, 30, 1900, X3, 200, 0), C(28, 30, 1700, X3, 200, 0)],
  [S[4] + 4.3, S[5], C(28, 24, 1500, X3, 150, 0), C(28, 22, 1400, X3, 160, 0)],
  [S[5], S[6], C(0, 4, 1250, X5, 40, 0), C(0, 4, 1130, X5 + 20, 45, 0)],
  [S[6], S[7], C(0, 4, 1500, X6, 30, 0), C(0, 4, 1400, X6, 30, 0)],
  [S[7], END, C(0, 4, 880, 0, 30, 0), C(0, 4, 950, 0, 30, 0)],
];
h.SH = SH;

// ============ LABELS ============
h.label(S[0] + 1.3, S[1] - 0.05, 'Ridged edge', 'the rim of one coin', '#B5452A', () => [68, 60, 20], -300, 250, 400);
h.label(S[1] + 0.9, S[2] - 0.05, 'Smooth edge', 'silver and gold', '#B5452A', () => [X1 + 118, 10, 10], -330, 270, 400);
h.label(S[2] + 0.2, S[2] + 1.7, 'Thief with shears', 'clips the rim', '#4A463F', () => [X1 + 98, 40, 12], -330, 280, 400);
h.label(S[3] + 0.3, S[4] - 0.05, 'Shavings add up', 'the same gold metal', '#B5452A', () => [X2 - 20, -90, 10], -200, -320, 440);
h.label(S[4] + 0.2, S[4] + 4.2, 'Royal Mint, 1696', 'Newton joins as warden', '#B5452A', () => [X3, 150, 0], -340, -330, 480);
h.label(S[4] + 4.5, S[5] - 0.05, 'Ridged collar', 'stamps the rim', '#B5452A', () => [X3 + 100, 80, 20], -420, 250, 400);
h.label(S[5] + 0.4, S[6] - 0.05, 'Shaved spot', 'the pattern breaks', '#B5452A', () => [X5 + 96, 70, 10], -380, 250, 420);
h.label(S[6] + 0.5, S[7] - 0.05, 'Feel the rim', 'ridged vs smooth', '#B5452A', () => [X6 - 95, -80, 10], -80, 330, 400);

// ============ FRAME STATE ============
h.finish(t => {
  const si = S.findIndex((s, k) => t >= s && (k === S.length - 1 || t < S[k + 1]));
  const sh = si < 0 ? 0 : si;
  const u = (a, b) => ss(seg(t, a, b));
  main.visible = sh === 0 || sh === 7; smoothG.visible = sh === 1 || sh === 2; pile.visible = sh === 3; die.visible = sh === 4; clipC.visible = sh === 5; touch.visible = sh === 6;
  h.bigHTML = '';
  // --- shots 1-2: sectors home, clipper ---
  const clipT = t - S[2];
  gold.sec.forEach(p => { p.position.copy(p.userData.home); p.rotation.set(0, 0, 0); p.visible = true; p.scale.setScalar(1); });
  CLIPS.forEach(([ct, idx]) => {
    const p = gold.sec[idx], q = sh === 2 ? u(S[2] + ct + 0.1, S[2] + ct + 1.0) : (sh === 1 ? 0 : 1);
    if (sh === 2 && q > 0) { const dir = new THREE.Vector3(Math.cos(p.userData.am), Math.sin(p.userData.am), 0); p.position.copy(p.userData.home).addScaledVector(dir, 34 * q).add(new THREE.Vector3(0, -300 * q * q, 30 * q)); p.rotation.z = 4 * q; }
    if (sh === 2 && q >= 1) p.visible = false;
  });
  tool.visible = sh === 2;
  if (sh === 2) {
    let a0 = deg(40), k = 0; const arr = CLIPS.map(([ct, idx]) => [ct, (idx + .5) * TAU / 16]);
    for (let i = 0; i < arr.length; i++) if (clipT >= arr[i][0] - 0.45) k = i;
    const prev = k === 0 ? deg(22) : arr[k - 1][1]; const mv = k === 0 ? u(S[2] + 0.1, S[2] + 0.55) : u(S[2] + arr[k - 1][0] + 0.5, S[2] + arr[k][0] - 0.1);
    const ang = prev + (arr[k][1] - prev) * mv; a0 = ang;
    const rad = R - 12 + 60 * (1 - (k === 0 ? u(S[2] + 0.1, S[2] + 0.55) : 1)) + 14 * (1 - mv) * (k === 0 ? 0 : 1);
    tool.position.set(Math.cos(a0) * rad, Math.sin(a0) * rad, 0); tool.rotation.z = a0;
    tool.scale.setScalar(1); const dt = clipT - arr[k][0]; const close = dt > -0.15 && dt < 0.5 ? (dt < 0.05 ? u(S[2] + arr[k][0] - 0.15, S[2] + arr[k][0] + 0.05) : 1 - u(S[2] + arr[k][0] + 0.2, S[2] + arr[k][0] + 0.5)) : 0;
    jaw.rotation.z = deg(16) * (1 - close);
  }
  // --- shot 3: shavings fall into the tray ---
  heap.forEach((pc, i) => { const a = u(S[3] + 0.2 + i * 0.14, S[3] + 0.6 + i * 0.14); pc.visible = a > 0.001; const f = pc.userData.fin; pc.position.set(f.x, f.y + 260 * (1 - a), f.z); pc.rotation.z = pc.userData.rot + (1 - a) * 3; });
  // --- shot 4: collar die ---
  const pa = S[4] + 4.3; const down = u(pa, pa + 1.2), swap = t >= pa + 1.2, lift = u(pa + 1.7, pa + 2.4), up = u(pa + 2.2, pa + 3.3);
  const hov = 190 - 40 * u(S[4], S[4] + 4.3);
  let by = hov; if (t >= pa) by = 150 - 115 * down;
  blank.position.set(0, by, 0); blank.visible = !swap;
  pressed.position.set(0, 35 + 95 * up, 0); pressed.visible = swap && sh === 4;
  punch.position.set(0, swap ? 35 + 53 + 140 * lift : (t < pa ? 300 - 40 * u(S[4], S[4] + 4.3) : by + 53 + 40), 0);
  // --- shot 5: pulsing marker ---
  mark.scale.setScalar(1 + 0.12 * Math.sin((t - S[5]) * 6)); mark.visible = t > S[5] + 0.3;
  // --- shot 6: finger rubs the rim of the ridged coin ---
  { const fw = t - S[6]; const ph = u(S[6] + 0.3, S[6] + 1.1); const rub = Math.sin(fw * 5) * 0.5; const on = fw < 3.0;
    finger.rotation.z = deg(28);
    if (on) finger.position.set(-47 + 60 * (1 - ph) + 3 * rub, -52 + 14 * rub - 40 * (1 - ph), 34); else finger.position.set(98 + 60 * (1 - u(S[6] + 3.0, S[6] + 3.8)) + 3 * rub, -40 + 14 * rub, 34); }
});
