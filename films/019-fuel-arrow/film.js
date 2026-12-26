// The arrow by your fuel gauge — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import { stage, C, seg, ss, deg, PAL } from './harness.js';
const DUR = [4.198, 3.756, 4.117, 5.499, 3.693, 3.544, 5.343, 3.417];
const CHUNKS = [["That little arrow", "doesn't point", "at the pump.", "It points at", "your fuel door."], ["Check your gauge.", "The arrow shows", "which side", "the cap is on."], ["Cars put the filler", "on either side,", "and nothing else", "tells you which."], ["In 1986, a Ford", "designer named", "Jim Moylan", "pulled up on", "the wrong side."], ["So he wrote", "a memo asking", "for a small symbol", "on the dashboard."], ["It began as", "a little car with", "an oversized", "fuel door."], ["It became a", "simple arrow that", "other carmakers", "copied, though not", "every car has one."], ["One memo,", "one arrow,", "and you never", "guess the side again."]];
const h = stage({ DUR, CHUNKS, dwg: '019', title: 'ARROW FINDS<br>YOUR FUEL DOOR' });
const { THREE, scene, mesh, S, END } = h;
const place = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const M = (geo, col, parent) => mesh(geo, 'c' + col, col, col, parent);
const BX = (w, hh, d, col, parent, x = 0, y = 0, z = 0) => place(M(new THREE.BoxGeometry(w, hh, d), col, parent), x, y, z);
const CYZ = (r, len, col, parent, x, y, z, seg = 28) => { const m = M(new THREE.CylinderGeometry(r, r, len, seg), col, parent); m.rotation.x = Math.PI / 2; return place(m, x, y, z); };

const BLUE = '#3E6C9A', GLASS = '#A9C2D2', TIRE = '#2B2E33', LAMP = '#F2E3A3', TAIL = '#A8342B', SILVER = '#E3E8ED', INK = '#25282D',
  FLOOR = '#E6E1D5', PAPER = '#FBFAF5', HOUS = ['#3A3F46', '#4B4E5C', '#4A423A'], DIAL = '#EDEBE2', SLATE = '#56677A';

// ============ CAR (real side profile, front = +x, right-hand side = +z) ============
function makeCar(side, bodyCol = BLUE) {
  const root = new THREE.Group(), bodyG = new THREE.Group(), chassis = new THREE.Group(); root.add(bodyG, chassis);
  const low = new THREE.Shape(); low.moveTo(-222, 26); low.lineTo(222, 26); low.lineTo(228, 50); low.lineTo(216, 70); low.lineTo(132, 82); low.lineTo(-205, 90); low.lineTo(-226, 72); low.closePath();
  place(M(new THREE.ExtrudeGeometry(low, { depth: 78, bevelEnabled: false }), bodyCol, bodyG), 0, 0, -39);
  const cab = new THREE.Shape(); cab.moveTo(-130, 86); cab.lineTo(-76, 128); cab.lineTo(46, 128); cab.lineTo(112, 84); cab.closePath();
  place(M(new THREE.ExtrudeGeometry(cab, { depth: 64, bevelEnabled: false }), bodyCol, bodyG), 0, 0, -32);
  for (const pts of [[[-112, 90], [-72, 121], [-6, 121], [-6, 90]], [[4, 90], [4, 121], [42, 121], [94, 90]]]) {
    const w = new THREE.Shape(); w.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) w.lineTo(...pts[i]); w.closePath();
    place(M(new THREE.ExtrudeGeometry(w, { depth: 65.6, bevelEnabled: false }), GLASS, bodyG), 0, 0, -32.8);
  }
  for (const z of [-24, 24]) { BX(4, 10, 18, LAMP, bodyG, 227, 56, z); BX(4, 10, 20, TAIL, bodyG, -226, 66, z); }
  BX(8, 14, 72, '#8E959C', bodyG, 228, 33, 0); BX(8, 14, 72, '#8E959C', bodyG, -228, 33, 0);
  for (const z of [-41, 41]) BX(9, 6, 11, bodyCol, bodyG, 70, 100, z);
  CYZ(11.5, 3, '#B5452A', bodyG, -150, 72, side * 39.8, 24); CYZ(7.5, 3, SILVER, bodyG, -150, 72, side * 41.2, 24);
  const wheels = new THREE.Group(); root.add(wheels);
  for (const x of [-135, 138]) for (const z of [-40, 40]) { CYZ(30, 18, TIRE, wheels, x, 30, z, 32); CYZ(15, 19.4, SILVER, wheels, x, 30, z, 16); }
  // hidden detail: tank (yellow) and filler pipe (red-orange) on the side of the cap
  CYZ(20, 56, PAL.power, chassis, -135, 46, 0, 28);
  CYZ(5.5, 40, PAL.accent, chassis, -150, 56, side * 20, 12);
  const neck = M(new THREE.CylinderGeometry(4, 9, 8, 14), PAL.accent, chassis); neck.rotation.x = Math.PI / 2; place(neck, -150, 56, side * 40);
  return { root, bodyG };
}
const ground = new THREE.Group(); scene.add(ground); BX(760, 1.6, 620, FLOOR, ground, 0, -0.8, 0);
const carMain = makeCar(1), carA = makeCar(1), carB = makeCar(-1), carP = makeCar(-1);
scene.add(carMain.root, carA.root, carB.root, carP.root);
carA.root.position.set(0, 0, 95); carB.root.position.set(0, 0, -95);

// ============ FUEL GAUGE ============
function makeGauge(housCol) {
  const g = new THREE.Group();
  BX(190, 112, 22, housCol, g, 0, 0, 0);
  CYZ(40, 3, DIAL, g, -46, 0, 11.5, 40);
  for (let k = 0; k < 7; k++) { const a = deg(150 - k * 20); const t = BX(2, k === 0 || k === 6 ? 9 : 6, 1.2, k === 0 ? PAL.accent : INK, g, -46 + Math.cos(a) * 32, Math.sin(a) * 32, 13.4); t.rotation.z = a - Math.PI / 2; }
  const needle = new THREE.Group(); needle.position.set(-46, 0, 14.4); g.add(needle); BX(30, 2.2, 1.4, PAL.accent, needle, 15, 0, 0); CYZ(3.6, 2, INK, needle, 0, 0, 0.4, 14);
  BX(15, 26, 3, '#EDEBE2', g, 22, -4, 12.6); BX(15, 5, 3, '#EDEBE2', g, 22, 12, 12.6); BX(9, 8, 3.4, housCol, g, 22, 6, 12.7);
  BX(3, 16, 3, '#EDEBE2', g, 33, 0, 12.6); BX(9, 3, 3, '#EDEBE2', g, 37, 9, 12.6);
  const ar = new THREE.Group(); ar.position.set(70, -2, 12.6); g.add(ar);
  const tri = new THREE.Shape(); tri.moveTo(-13, -11); tri.lineTo(13, 0); tri.lineTo(-13, 11); tri.closePath();
  place(M(new THREE.ExtrudeGeometry(tri, { depth: 3, bevelEnabled: false }), PAL.accent, ar), 0, 0, 0);
  return { g, ar, needle };
}
const GX = 1500;
const g1 = makeGauge(HOUS[0]); g1.g.position.set(GX, 0, 0); scene.add(g1.g);
const row = [makeGauge(HOUS[0]), makeGauge(HOUS[1]), makeGauge(HOUS[2])];
row.forEach((r, k) => { r.g.scale.setScalar(0.8); r.g.position.set(GX, 125 - k * 125, 0); scene.add(r.g); });
row[1].ar.scale.x = -1;
row[0].needle.rotation.z = deg(-20); row[1].needle.rotation.z = deg(-40); row[2].needle.rotation.z = deg(-10);
g1.g.position.set(GX, 0, 0);
g1.ar.position.x = 70;

// ============ PUMP ============
const pump = new THREE.Group(); scene.add(pump); pump.position.set(-110, 0, 150);
BX(40, 4, 40, '#CFC9BC', pump, 0, 2, 0); BX(26, 100, 22, '#E8E4DA', pump, 0, 54, 0); BX(30, 14, 26, SLATE, pump, 0, 108, 0);
BX(18, 14, 1.4, INK, pump, 0, 86, 11.8); BX(6, 12, 6, '#7A756D', pump, 14, 60, 6);
{ const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-104, 62, 156), new THREE.Vector3(-122, 26, 132), new THREE.Vector3(-146, 40, 92), new THREE.Vector3(-152, 66, 52)]);
  M(new THREE.TubeGeometry(curve, 36, 2.8, 8, false), INK, pump).position.set(110, 0, -150); }
BX(16, 5, 5, '#7A756D', pump, -42, 70, -98).rotation.z = deg(-12);

// ============ MEMO / SKETCH ============
const PX = -1500; const paperG = new THREE.Group(); scene.add(paperG); paperG.position.set(PX, 0, 0);
BX(150, 200, 2, PAPER, paperG, 0, 0, 0); BX(150, 200, 0.6, '#E5E0D2', paperG, 0, 0, -1.2);
const memoLines = new THREE.Group(); paperG.add(memoLines);
BX(54, 9, 1, INK, memoLines, -32, 80, 1.4); BX(34, 3, 1, '#7A756D', memoLines, -42, 62, 1.4);
for (let k = 0; k < 8; k++) BX(k % 4 === 3 ? 66 : 112, 3, 1, '#4A463F', memoLines, k % 4 === 3 ? -40 : 0, 40 - k * 14, 1.4);
BX(34, 12, 1.2, PAL.accent, memoLines, 0, -78, 1.4);
const sketch = new THREE.Group(); paperG.add(sketch);
{ const sc = makeCar(1, '#C9D6E0'); sc.root.scale.setScalar(0.3); sc.root.position.set(0, -6, 4); sketch.add(sc.root);
  CYZ(5.5, 1.2, PAL.accent, sketch, -46 * 1.0, 6, 14.8, 24); // oversized fuel door (flat disc on the drawing)
}

// ============ CAMERAS ============
const WIDE = C(30, 13, 2050, 0, 40, 0);
const SH = [
  [S[0], S[1], WIDE, WIDE],
  [S[1], S[2], C(0, 4, 1050, GX + 6, 0, 0), C(0, 4, 980, GX + 6, 0, 0)],
  [S[2], S[3], C(-90, 42, 3000, 0, 70, 0), C(-90, 42, 2900, 0, 70, 0)],
  [S[3], S[4], C(40, 30, 1900, -110, 50, 20), C(40, 30, 1800, -110, 50, 20)],
  [S[4], S[5], C(0, 3, 1120, PX, 24, 0), C(0, 3, 1060, PX, 24, 0)],
  [S[5], S[6], C(0, 3, 1120, PX, 24, 0), C(0, 3, 1060, PX, 24, 0)],
  [S[6], S[7], C(0, 3, 1650, GX, 30, 0), C(0, 3, 1650, GX, 30, 0)],
  [S[7], END, WIDE, WIDE],
];
h.SH = SH;

// ============ LABELS ============
h.label(S[0] + 1.6, S[1] - 0.05, 'Fuel door', 'right side here', '#B5452A', () => [-150, 72, 40], -470, -250, 400);
h.label(S[1] + 0.3, S[2] - 0.05, 'Arrow', 'points to the cap side', '#B5452A', () => [GX + 70, -2, 13], -430, 200, 460);
h.label(S[2] + 0.5, S[3] - 0.05, 'Cap on the right', 'tank, pipe, door', '#B5452A', () => [-150, 56, 135], -140, 330, 380);
h.label(S[2] + 0.5, S[3] - 0.05, 'Cap on the left', 'other car', '#3F6E85', () => [-150, 56, -135], -300, 330, 380);
h.label(S[3] + 0.6, S[4] - 0.05, 'Cap on the far side', 'hose will not reach', '#B5452A', () => [-150, 72, -40], 130, -300, 440);
h.label(S[4] + 0.3, S[5] - 0.05, 'Ford designer', 'Jim Moylan, 1986', '#4A463F', () => [PX + 40, 80, 2], 60, 240, 440);
h.label(S[5] + 0.3, S[6] - 0.05, 'Oversized door', 'first sketch idea', '#B5452A', () => [PX - 14, 2, 15], 80, -230, 420);
h.label(S[6] + 3.5, S[7] - 0.05, 'No arrow', 'on some cars', '#B5452A', () => [GX, -125, 12], 40, -250, 380);

// ============ FRAME STATE ============
h.finish(t => {
  const i = S.findIndex((s, k) => t >= s && (k === S.length - 1 || t < S[k + 1]));
  const sh = i < 0 ? 0 : i;
  const u = (a, b) => ss(seg(t, a, b));
  ground.visible = sh === 0 || sh === 2 || sh === 3 || sh === 7;
  carMain.root.visible = sh === 0 || sh === 7;
  carA.root.visible = carB.root.visible = sh === 2;
  carP.root.visible = pump.visible = sh === 3;
  g1.g.visible = sh === 1; row.forEach(r => { r.g.visible = sh === 6; });
  paperG.visible = sh === 4 || sh === 5;
  memoLines.visible = sh === 4; sketch.visible = sh === 5;
  h.bigHTML = '';
  carMain.bodyG.position.y = 0;
  if (sh === 2) { const lift = 130 * u(S[2] + 0.4, S[2] + 1.5); carA.bodyG.position.y = lift; carB.bodyG.position.y = lift; }
  if (sh === 1) g1.needle.rotation.z = deg(-50 + 40 * u(S[1], S[1] + 1.6));
  if (sh === 6) row[2].ar.visible = t < S[6] + 3.5; else row[2].ar.visible = true;
});
