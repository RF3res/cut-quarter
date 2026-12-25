// The New Year's ball is a ship's clock — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import { stage, C, seg, ss, deg, PAL } from './harness.js';
const DUR = [3.84, 3.842, 5.849, 3.652, 4.017, 4.734, 3.732, 3.802, 4.355];
const CHUNKS = [["The New Year's ball", "is not a decoration.", "It's a ship's clock."], ["It began as", "a signal for sailors,", "long before any party."], ["In 1833, Greenwich", "started using", "a time ball", "above the Thames."], ["At one o'clock exactly,", "it fell, and ships", "set their clocks."], ["Sailors watched", "for the drop,", "because the fall", "itself was the signal."], ["In 1907, a", "New York publisher", "wanted a show", "above his tower."], ["Fireworks got banned,", "so he borrowed", "the time ball instead."], ["That first ball", "was wood and iron,", "with 100 bulbs."], ["Today an atomic", "clock times it.", "The ball never", "stopped being a clock."]];
const h = stage({ DUR, CHUNKS, dwg: '018', title: 'THE BALL<br>IS A CLOCK' });
const { THREE, scene, mesh, S, END } = h;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const place = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const flat = g => { const n = g.toNonIndexed(); n.computeVertexNormals(); return n; };
const M = (geo, col, parent) => mesh(geo, 'c' + col, col, col, parent);
const BX = (w, hh, d, col, parent, x = 0, y = 0, z = 0) => place(M(new THREE.BoxGeometry(w, hh, d), col, parent), x, y, z);

const CREAM = '#D8CFBC', SLATE = '#56677A', STREET = '#B9B3A8', SILVER = '#E3E8ED', BRICK = '#B47A5E', ROOF = '#7A756D',
  GRASS = '#C5CDB4', WATER = '#A9C3CF', NAVY = '#3E5A78', SAIL = '#EFE8D6', WOOD = '#7A5E44', BRASS = '#D9B04F', DIAL = '#F6F2E7', INK = '#25282D';

// ============ TIMES SQUARE TOWER ============
const tower = new THREE.Group(); scene.add(tower);
const TOP = 296, LOW = 262;
BX(150, 4, 130, STREET, tower, 0, -2, 0);
BX(56, 170, 40, CREAM, tower, 0, 85, 0);
BX(44, 60, 32, CREAM, tower, 0, 200, 0);
BX(50, 5, 38, '#C4BBA6', tower, 0, 232.5, 0);
BX(22, 14, 18, CREAM, tower, 0, 242, 0);
for (let k = 0; k < 15; k++) { BX(48, 6, 1, SLATE, tower, 0, 16 + k * 10.5, 20.4); BX(1, 6, 32, SLATE, tower, 28.4, 16 + k * 10.5, 0); }
for (let k = 0; k < 5; k++) { BX(38, 6, 1, SLATE, tower, 0, 178 + k * 10, 16.4); BX(1, 6, 24, SLATE, tower, 22.4, 178 + k * 10, 0); }
BX(10, 14, 1, '#4A463F', tower, 0, 7, 20.4);
M(new THREE.CylinderGeometry(1.4, 1.4, 52, 12), '#7A756D', tower).position.set(0, 275, 0);
const ball = new THREE.Group(); tower.add(ball);
M(flat(new THREE.SphereGeometry(15, 14, 10)), SILVER, ball);
for (let k = 0; k < 18; k++) { const a = rnd() * 6.28, b = Math.acos(rnd() * 2 - 1); const d = M(new THREE.SphereGeometry(1.2, 8, 6), PAL.power, ball); d.position.set(14.6 * Math.sin(b) * Math.cos(a), 14.6 * Math.cos(b), 14.6 * Math.sin(b) * Math.sin(a)); }
ball.position.set(0, TOP, 0);

// ============ FIREWORKS ============
const fw = new THREE.Group(); scene.add(fw);
const bursts = [];
for (const [x, y, z, col] of [[-44, 250, 16, PAL.power], [44, 270, 10, PAL.accent], [-4, 316, 6, PAL.power]]) {
  const g = new THREE.Group(); g.position.set(x, y, z); fw.add(g);
  for (let k = 0; k < 12; k++) { const a = deg(k * 30); const c = M(new THREE.ConeGeometry(1.5, 11, 8), col, g); const dir = V(Math.cos(a), Math.sin(a), 0);
    c.position.copy(dir.clone().multiplyScalar(10)); c.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
    const t = M(new THREE.SphereGeometry(1.5, 8, 6), col, g); t.position.copy(dir.clone().multiplyScalar(19)); }
  bursts.push(g);
}
const cross = new THREE.Group(); scene.add(cross);
for (const s of [1, -1]) { const b = M(new THREE.BoxGeometry(80, 6, 4), PAL.accent, cross); b.rotation.z = deg(45 * s); }

// ============ GREENWICH OBSERVATORY ============
const gr = new THREE.Group(); scene.add(gr);
const MX = 40, GTOP = 126, GLOW = 96;
BX(900, 2, 700, '#E4DFD4', gr, 0, -1, 0);
BX(900, 2.4, 230, WATER, gr, 0, -0.4, 300);
M(new THREE.CylinderGeometry(78, 130, 30, 40), GRASS, gr).position.set(0, 15, 0);
BX(100, 34, 46, BRICK, gr, 0, 47, 0);
BX(106, 4, 52, ROOF, gr, 0, 66, 0);
for (let k = 0; k < 6; k++) { BX(9, 12, 1, SLATE, gr, -38 + k * 15, 50, 23.4); }
BX(12, 18, 1, '#4A463F', gr, 0, 39, 23.4);
M(new THREE.CylinderGeometry(15, 15, 54, 8), BRICK, gr).position.set(MX, 57, 0);
for (let k = 0; k < 3; k++) { const w = BX(8, 12, 1, SLATE, gr, MX - 8 + k * 8, 62, 13.8); }
M(new THREE.CylinderGeometry(3, 16, 7, 8), ROOF, gr).position.set(MX, 88.5, 0);
M(new THREE.CylinderGeometry(1.2, 1.2, 50, 12), '#4A463F', gr).position.set(MX, 112, 0);
M(new THREE.CylinderGeometry(3, 3, 2, 12), '#4A463F', gr).position.set(MX, 138, 0);
const gball = M(new THREE.SphereGeometry(8, 22, 16), PAL.accent, gr); gball.position.set(MX, GTOP, 0);

// ============ SHIP (1833 brig) ============
const ship = new THREE.Group(); scene.add(ship);
{
  const sh = new THREE.Shape(); sh.moveTo(-52, 6); sh.lineTo(-48, -6); sh.lineTo(-30, -11); sh.lineTo(34, -11); sh.lineTo(50, -2); sh.lineTo(60, 12); sh.lineTo(-52, 12); sh.closePath();
  const hull = M(new THREE.ExtrudeGeometry(sh, { depth: 22, bevelEnabled: false }), NAVY, ship); hull.position.z = -11;
  BX(112, 2.4, 22.4, SAIL, ship, 3, 8, 0);
  const bs = M(new THREE.CylinderGeometry(1.1, 1.1, 36, 8), WOOD, ship); bs.rotation.z = deg(-72); bs.position.set(72, 20, 0);
  for (const [x, hgt] of [[-28, 66], [2, 82], [30, 60]]) {
    M(new THREE.CylinderGeometry(1.3, 1.6, hgt, 10), WOOD, ship).position.set(x, 12 + hgt / 2, 0);
    for (const [yy, w, sz] of [[0.30, 40, 0.34], [0.66, 32, 0.28]]) {
      const y0 = 12 + hgt * yy; BX(1.6, hgt * sz, w, SAIL, ship, x + 2, y0 + hgt * sz * 0.5 - 4, 0);
      const yd = M(new THREE.CylinderGeometry(0.9, 0.9, w + 6, 8), WOOD, ship); yd.rotation.x = Math.PI / 2; yd.position.set(x + 2, y0 + hgt * sz - 4, 0);
    }
  }
}
// ============ CHRONOMETER ============
const chrono = new THREE.Group(); scene.add(chrono);
BX(84, 30, 84, WOOD, chrono, 0, 15, 0);
BX(88, 3, 88, '#5E4733', chrono, 0, 31.5, 0);
M(new THREE.CylinderGeometry(33, 33, 4, 48), BRASS, chrono).position.set(0, 35, 0);
M(new THREE.CylinderGeometry(28, 28, 3, 48), DIAL, chrono).position.set(0, 37.5, 0);
for (let k = 0; k < 12; k++) { const a = deg(k * 30); const tk = BX(2, 1.4, k % 3 === 0 ? 6 : 3.6, INK, chrono, Math.sin(a) * 23.5, 39.4, -Math.cos(a) * 23.5); tk.rotation.y = a; }
const minH = new THREE.Group(); chrono.add(minH); minH.position.set(0, 40.2, 0); BX(2.2, 1.2, 23, INK, minH, 0, 0, -11.5);
const hrH = new THREE.Group(); chrono.add(hrH); hrH.position.set(0, 40.9, 0); BX(3, 1.2, 15, PAL.accent, hrH, 0, 0, -7.5);
M(new THREE.CylinderGeometry(2.4, 2.4, 2, 14), INK, chrono).position.set(0, 41.4, 0);
const mini = new THREE.Group(); scene.add(mini);
M(new THREE.CylinderGeometry(1.4, 1.4, 92, 10), '#4A463F', mini).position.set(0, 46, 0);
BX(14, 4, 14, '#4A463F', mini, 0, 2, 0);
const mball = M(new THREE.SphereGeometry(8, 22, 16), PAL.accent, mini); const MTOP = 82, MLOW = 34;

// ============ CUTAWAY BALL ============
const cb = new THREE.Group(); scene.add(cb);
M(flat(new THREE.SphereGeometry(30, 18, 12, Math.PI / 2, Math.PI * 1.5)), SILVER, cb);
{ const c1 = M(new THREE.CircleGeometry(30, 40, Math.PI / 2, Math.PI), '#C9A27A', cb);
  const c2 = M(new THREE.CircleGeometry(30, 40, -Math.PI / 2, Math.PI), '#C9A27A', cb); c2.rotation.y = -Math.PI / 2; }
for (const y of [0, 15, -15]) { const r = Math.sqrt(29 * 29 - y * y); const t = M(new THREE.TorusGeometry(r, 0.9, 8, 56), PAL.reg, cb); t.rotation.x = Math.PI / 2; t.position.y = y; }
for (let k = 0; k < 4; k++) { const t = M(new THREE.TorusGeometry(29, 0.9, 8, 56), PAL.reg, cb); t.rotation.y = deg(k * 45); }
const bulbs = [];
for (let k = 0; k < 100; k++) { const y = 1 - 2 * (k + 0.5) / 100, r = Math.sqrt(1 - y * y), a = k * 2.399963;
  const d = M(new THREE.SphereGeometry(1.7, 8, 6), PAL.power, cb); d.position.set(26.6 * r * Math.cos(a), 26.6 * y, 26.6 * r * Math.sin(a)); d.userData.k = k; bulbs.push(d); }

// ============ CAMERAS ============
const WIDE = C(-24, 5, 1520, 0, 192, 0);
const SH = [
  [S[0], S[1], WIDE, WIDE],
  [S[1], S[2], C(12, 8, 900, 0, 78, 140), C(12, 8, 900, 0, 78, 140)],
  [S[2], S[3], C(-20, 10, 640, 18, 86, 0), C(-20, 10, 640, 18, 86, 0)],
  [S[3], S[4], C(-14, 8, 360, 40, 128, 0), C(-14, 8, 360, 40, 128, 0)],
  [S[4], S[5], C(0, 34, 560, 0, 70, -26), C(0, 34, 560, 0, 70, -26)],
  [S[5], S[6], C(-18, 12, 900, 0, 258, 0), C(-18, 12, 900, 0, 258, 0)],
  [S[6], S[7], C(14, 8, 560, 0, 292, 0), C(14, 8, 560, 0, 292, 0)],
  [S[7], S[8], C(-45, 16, 480, 0, 23, 0), C(-45, 16, 480, 0, 23, 0)],
  [S[8], END, WIDE, WIDE],
];
h.SH = SH;

// ============ LABELS ============
h.label(S[0] + 1.0, S[1] - 0.05, 'Times Square ball', 'New Year\'s Eve', '#B5452A', () => [0, TOP, 0], 120, 150, 440);
h.label(S[1] + 0.3, S[2] - 0.05, 'Sailors', 'need exact time', '#3F6E85', () => [-28, 70, 235], -480, -170, 400);
h.label(S[2] + 0.4, S[3] - 0.05, 'Time ball', 'Greenwich, 1833', '#B5452A', () => [MX, GTOP, 0], 110, 90, 330);
h.label(S[3] + 0.2, S[3] + 1.4, 'Ball at the top', 'waiting', '#B5452A', () => [MX, GTOP, 0], -470, 160, 400);
h.label(S[3] + 2.0, S[4] - 0.05, 'It falls', 'at 1 pm exactly', '#B5452A', () => [MX, GLOW, 0], 130, 150, 400);
h.label(S[4] + 0.4, S[5] - 0.05, 'Ship\'s clock', 'set to the drop', '#8C7A3A', () => [0, 38, 0], 150, -330, 400);
h.label(S[5] + 0.3, S[6] - 0.05, 'One Times Square', 'newspaper tower, 1907', '#4A463F', () => [0, 200, 0], 120, 200, 440);
h.label(S[6] + 0.2, S[7] - 0.05, 'Fireworks', 'banned', '#B5452A', () => [-4, 316, 6], 330, -300, 380);
h.label(S[7] + 0.3, S[8] - 0.05, 'Wood + iron', 'shell and frame', '#5B67A8', () => [-21, -15, 21], -460, 330, 400);
h.label(S[8] + 0.2, S[8] + 2.2, 'Atomic clock', 'times the drop', '#3F6E85', () => [0, TOP, 0], -470, 110, 380);

// ============ FRAME STATE ============
const tmp = new THREE.Vector3();
h.finish(t => {
  const i = S.findIndex((s, k) => t >= s && (k === S.length - 1 || t < S[k + 1]));
  const sh = i < 0 ? 0 : i;
  const u = (a, b) => ss(seg(t, a, b));
  tower.visible = sh === 0 || sh === 5 || sh === 6 || sh === 8;
  gr.visible = sh >= 1 && sh <= 3; ship.visible = sh === 1;
  chrono.visible = mini.visible = sh === 4; cb.visible = sh === 7;
  fw.visible = sh === 5 || sh === 6; cross.visible = sh === 6;
  h.bigHTML = '';
  // ball on the tower
  let by = TOP;
  if (sh === 6) by = TOP - 34 * (1 - u(S[6] + 2.3, S[6] + 3.4)) * (t > S[6] ? 1 : 0);   // (borrowed ball rises)
  if (sh === 8) { const k = t - S[8]; by = TOP - 34 * u(S[8] + 1.0, S[8] + 1.9) * (1 - u(S[8] + 2.4, S[8] + 3.6)); }
  ball.position.y = by; ball.visible = !(sh === 6 && t < S[6] + 2.3);
  ball.rotation.y = 0;
  // Greenwich ball: up to the top (shot 2), waits, falls (shot 3)
  let gy = GTOP;
  if (sh === 1) gy = GTOP;
  if (sh === 2) gy = GLOW + (GTOP - GLOW) * u(S[2] + 2.4, S[2] + 3.6) * 0.0 + (GTOP - GLOW) * 1.0;
  if (sh === 3) { const f = seg(t, S[3] + 1.5, S[3] + 2.1); gy = GTOP - (GTOP - GLOW) * f * f; }
  gball.position.y = gy;
  if (sh === 3 && t > S[3] + 1.5) h.bigHTML = '1:00 PM';
  if (sh === 2) h.bigHTML = '1833';
  // ship drifts
  if (sh === 1) { const k = t - S[1]; ship.position.set(-30 + 7 * k, 0, 235); ship.rotation.y = deg(-6); ship.position.y = 1.2 * Math.sin(k * 2.2); ship.rotation.z = deg(1.2) * Math.sin(k * 1.7); }
  // chronometer: minute hand sweeps, snaps to 12 as the ball falls
  if (sh === 4) {
    const k = t - S[4], fall = seg(t, S[4] + 1.5, S[4] + 2.0);
    mball.position.set(0, MTOP - (MTOP - MLOW) * fall * fall, 0);
    mini.position.set(0, 0, -66);
    const pre = deg(-64 + 24 * u(S[4], S[4] + 1.4));   // minute hand creeping toward 12
    const set = fall >= 1 ? 1 : 0;
    minH.rotation.y = set ? 0 : -pre;
    hrH.rotation.y = deg(30);
    if (set) h.bigHTML = 'SET';
  }
  // fireworks bursts
  if (sh === 5 || sh === 6) {
    const k = t - S[sh];
    bursts.forEach((b, n) => {
      const a = sh === 5 ? u(S[5] + 0.6 + n * 0.9, S[5] + 1.2 + n * 0.9) : 1 - u(S[6] + 1.8, S[6] + 2.2);
      b.visible = a > 0.01; b.scale.setScalar(Math.max(0.001, 0.4 + 0.8 * a)); b.rotation.z = n;
    });
    if (sh === 6) { const c = u(S[6] + 0.7, S[6] + 1.1); cross.visible = c > 0.01 && t < S[6] + 2.2; cross.scale.setScalar(Math.max(0.001, c)); cross.position.set(-4, 292, 40); }
  }
  // cutaway ball
  if (sh === 7) {
    const k = t - S[7]; cb.rotation.y = 0;
    bulbs.forEach(b => { b.visible = b.userData.k < 100 * Math.min(1, 0.25 + u(S[7] + 2.0, S[7] + 3.8) * 0.75); });
    h.bigHTML = k < 2.0 ? '1907 · 700 LB' : '100 BULBS';
  }
});
