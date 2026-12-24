// Why plane toilets are so loud — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import { stage, C, seg, ss, deg, PAL } from './harness.js';
const DUR = [3.984, 2.995, 3.326, 3.196, 4.56, 3.103, 4.441, 5.828, 2.708];
const CHUNKS = [["At cruising altitude,", "a plane toilet is", "flushed by the sky."], ["You'd think a loud", "pump does it.", "Up high, it doesn't."], ["The air outside", "is far thinner", "than the air", "in the cabin."], ["Press flush, and", "a valve opens", "to the holding tank."], ["That difference pushes", "everything down the pipe,", "and the roar is", "air rushing through."], ["On the ground,", "a vacuum pump", "stands in for", "the sky."], ["It uses far", "less water than", "a home toilet,", "so the plane", "carries less."], ["Patented in 1975,", "fitted on Boeing", "jets by 1982."], ["So that roar is", "just the sky", "doing the flushing."]];
const h = stage({ DUR, CHUNKS, dwg: '017', title: 'THE SKY FLUSHES<br>THE TOILET' });
const { THREE, scene, mesh, S, END } = h;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const place = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

const SKY = '#E4E9EC', WHITE = '#ECEAE5', STEEL = '#C9CDD2', BLUE = '#7FA3C0', NAVY = '#3E5A78', WALL = '#D9D3C8', WATER = '#8FB5C8';

// ============ AIRLINER ============
const plane = new THREE.Group(); scene.add(plane);
{
  const pts = [];
  const rOf = y => y > 140 ? 20 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 140) / 62, 2))) : y > -100 ? 20 : Math.max(2.5, 20 - 17.5 * (-100 - y) / 100);
  for (let y = -200; y <= 202; y += 6) pts.push(new THREE.Vector2(Math.max(0.01, rOf(y)), y));
  const fus = mesh(new THREE.LatheGeometry(pts, 48), 'fus', WHITE, WHITE, plane); fus.rotation.z = -Math.PI / 2;
  const band = []; for (let y = -90; y <= 130; y += 10) band.push(new THREE.Vector2(20.7, y));
  const bd = mesh(new THREE.LatheGeometry([new THREE.Vector2(20.8, -60), new THREE.Vector2(20.8, 130)], 48), 'band', BLUE, BLUE, plane); bd.rotation.z = -Math.PI / 2;
  for (let k = 0; k < 22; k++) for (const sz of [1, -1]) {
    const w = mesh(new THREE.BoxGeometry(5, 4.5, 1.2), 'win', '#56677A', '#56677A', plane); w.position.set(-85 + k * 8.5, 5, sz * 20.6);
  }
  const wing = (sz) => {
    const sh = new THREE.Shape(); const b = z => -z * sz;
    sh.moveTo(40, b(16)); sh.lineTo(-60, b(160)); sh.lineTo(-88, b(160)); sh.lineTo(-38, b(16)); sh.closePath();
    const m = mesh(new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false }), 'wing', '#CFCBC4', '#CFCBC4', plane); m.rotation.x = -Math.PI / 2; m.position.y = -9;
    const en = mesh(new THREE.CylinderGeometry(8, 7, 34, 24), 'eng', NAVY, NAVY, plane); en.rotation.z = Math.PI / 2; en.position.set(-6, -22, sz * 62);
  };
  wing(1); wing(-1);
  const tail = (sz) => {
    const sh = new THREE.Shape(); const b = z => -z * sz;
    sh.moveTo(-128, b(14)); sh.lineTo(-175, b(62)); sh.lineTo(-195, b(62)); sh.lineTo(-180, b(14)); sh.closePath();
    const m = mesh(new THREE.ExtrudeGeometry(sh, { depth: 2.5, bevelEnabled: false }), 'tailp', '#CFCBC4', '#CFCBC4', plane); m.rotation.x = -Math.PI / 2; m.position.y = 4;
  };
  tail(1); tail(-1);
  const fs = new THREE.Shape(); fs.moveTo(-120, 16); fs.lineTo(-178, 78); fs.lineTo(-200, 78); fs.lineTo(-190, 16); fs.closePath();
  const fin = mesh(new THREE.ExtrudeGeometry(fs, { depth: 3, bevelEnabled: false }), 'fin', NAVY, NAVY, plane); fin.position.z = -1.5;
  // lavatory marker on the fuselage (red-orange = the hidden detail)
  const mk = mesh(new THREE.TorusGeometry(7, 1.8, 10, 32), 'lavmark', PAL.accent, PAL.accent, plane); mk.position.set(-118, 4, 21.4);
}
// clouds
const cloudG = new THREE.Group(); scene.add(cloudG);
for (const [x, y, z, s] of [[-170, -95, -60, 1.2], [150, -120, -90, 1.5], [10, -150, 40, 1.8], [-40, -110, -150, 1.2]]) {
  for (let k = 0; k < 5; k++) { const b = mesh(new THREE.SphereGeometry(1, 18, 12), 'cloud', '#E6EBEE', '#E6EBEE', cloudG); b.scale.set(30 * s * (0.7 + 0.5 * rnd()), 14 * s, 18 * s); b.position.set(x + (k - 2) * 26 * s, y + (k % 2) * 5, z); }
}

// ============ LAVATORY (toilet in its cubicle) ============
const lav = new THREE.Group(); scene.add(lav);
{
  place(mesh(new THREE.BoxGeometry(200, 4, 160), 'floor', '#B9B3A8', '#B9B3A8', lav), 0, -2, 0);
  place(mesh(new THREE.BoxGeometry(170, 130, 4), 'wall', WALL, WALL, lav), 0, 63, -42);
  place(mesh(new THREE.BoxGeometry(4, 130, 100), 'wallL', '#CFC8BB', '#CFC8BB', lav), -85, 63, 8);
  place(mesh(new THREE.BoxGeometry(60, 40, 58), 'cab', STEEL, STEEL, lav), 0, 20, -10);
  place(mesh(new THREE.TorusGeometry(20, 3.6, 14, 40), 'seat', '#EFEDE8', '#EFEDE8', lav), 0, 41, -4).rotation.x = Math.PI / 2;
  place(mesh(new THREE.CylinderGeometry(17, 14, 3, 40), 'hole', '#7E838B', '#7E838B', lav), 0, 40.5, -4);
  const lid = mesh(new THREE.CylinderGeometry(22, 22, 3, 40), 'lid', '#EFEDE8', '#EFEDE8', lav); lid.rotation.x = Math.PI / 2; lid.position.set(0, 64, -34);
  place(mesh(new THREE.BoxGeometry(34, 16, 2), 'panel', '#9AA0A8', '#9AA0A8', lav), 0, 92, -39);
  const bt = mesh(new THREE.CylinderGeometry(5, 5, 3, 24), 'btnL', PAL.reg, PAL.reg, lav); bt.rotation.x = Math.PI / 2; bt.position.set(0, 92, -37.5);
}

// ============ CUTAWAY: bowl, valve, pipe, tank ============
const cut = new THREE.Group(); scene.add(cut);
const bowlPts = []; for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI / 2; bowlPts.push(new THREE.Vector2(Math.max(0.01, 6 + 20 * Math.sin(a)), 4 + 26 * (1 - Math.cos(a)))); }
mesh(new THREE.LatheGeometry(bowlPts, 48, 0, Math.PI * 1.5), 'bowl', '#EFEDE8', '#EFEDE8', cut);
const valveH = new THREE.Group(); valveH.position.set(7, 4, 0); cut.add(valveH);
{ const d = mesh(new THREE.CylinderGeometry(7, 7, 1.6, 28), 'valve', PAL.accent, PAL.accent, valveH); d.position.x = -7; }
const pathPts = [V(0, 3, 0), V(0, -16, 0), V(9, -26, 0), V(50, -26, 0), V(85, -26, 0), V(105, -26, 0)];
const curve = new THREE.CatmullRomCurve3(pathPts, false, 'catmullrom', 0.1);
mesh(new THREE.TubeGeometry(curve, 60, 3.4, 14, false), 'pipe', PAL.trans, PAL.trans, cut);
mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(160, -26, 0), V(190, -26, 0), V(206, -18, 0)]), 20, 3, 12, false), 'pipe2', '#8FA9A0', '#8FA9A0', cut);
{ const t = mesh(new THREE.CylinderGeometry(22, 22, 44, 40), 'tank', '#B9B3A8', '#B9B3A8', cut); t.rotation.z = Math.PI / 2; t.position.set(127, -26, 0);
  const cap = mesh(new THREE.SphereGeometry(22, 28, 16), 'tankc', '#B9B3A8', '#B9B3A8', cut); cap.position.set(149, -26, 0); }
// flush button + control line (violet)
const btn = mesh(new THREE.CylinderGeometry(5, 5, 4, 24), 'btnC', PAL.reg, PAL.reg, cut); btn.rotation.z = Math.PI / 2;
place(mesh(new THREE.BoxGeometry(4, 22, 22), 'panelC', '#9AA0A8', '#9AA0A8', cut), -52, 32, 0);
const ctl = new THREE.CatmullRomCurve3([V(-48, 32, 0), V(-40, 32, 0), V(-40, -2, 0), V(0, -2, 0)], false, 'catmullrom', 0.05);
mesh(new THREE.TubeGeometry(ctl, 30, 1.2, 8, false), 'ctlline', PAL.reg, PAL.reg, cut);
// flow arrows along pipe (yellow = energy from the pressure difference) and inside the bowl
const flow = []; for (let k = 0; k < 16; k++) { const a = mesh(new THREE.ConeGeometry(4.6, 12, 14), 'flow', PAL.power, PAL.power, cut); flow.push(a); }
const bowlArrows = []; for (let k = 0; k < 5; k++) { const a = mesh(new THREE.ConeGeometry(3.4, 9, 14), 'barrow', PAL.power, PAL.power, cut); a.rotation.z = Math.PI; bowlArrows.push(a); }

// ============ PUMP ============
const pump = new THREE.Group(); scene.add(pump);
const fan = new THREE.Group(); { place(mesh(new THREE.BoxGeometry(30, 36, 30), 'pbody', PAL.reg, PAL.reg, pump), 0, 0, 0);
  const mot = mesh(new THREE.CylinderGeometry(11, 11, 26, 28), 'pmot', '#6E78B8', '#6E78B8', pump); mot.rotation.z = Math.PI / 2; mot.position.set(26, 0, 0);
  pump.add(fan); fan.position.set(-17, 0, 0);
  for (let k = 0; k < 3; k++) { const b = mesh(new THREE.BoxGeometry(2, 22, 6), 'pblade', '#FFFFFF', '#FFFFFF', fan); b.rotation.x = deg(k * 60); }
}
const cross = new THREE.Group(); scene.add(cross);
for (const s of [1, -1]) { const b = mesh(new THREE.BoxGeometry(70, 8, 4), 'xmark', PAL.accent, PAL.accent, cross); b.rotation.z = deg(45 * s); }

// ============ CABIN CROSS-SECTION (pressure) ============
const sec = new THREE.Group(); scene.add(sec);
const ringG = mesh(new THREE.CylinderGeometry(40, 40, 6, 72, 1, true), 'skin', '#9AA0A8', '#9AA0A8', sec); ringG.rotation.x = Math.PI / 2;
place(mesh(new THREE.BoxGeometry(62, 2.4, 6), 'cfloor', '#CFCBC4', '#CFCBC4', sec), 0, -16, 0);
const dotsIn = [], dotsOut = [];
for (let k = 0; k < 110; k++) { let x, y; do { x = (rnd() - .5) * 74; y = (rnd() - .5) * 74; } while (x * x + y * y > 34 * 34 || y < -14);
  const d = mesh(new THREE.SphereGeometry(1.7, 10, 8), 'din', PAL.power, PAL.power, sec); Object.assign(d.userData, { x, y, p: rnd() * 6.28 }); dotsIn.push(d); }
for (let k = 0; k < 12; k++) { let x, y; do { x = (rnd() - .5) * 190; y = (rnd() - .5) * 190; } while (x * x + y * y < 52 * 52);
  const d = mesh(new THREE.SphereGeometry(1.7, 10, 8), 'dout', PAL.trans, PAL.trans, sec); Object.assign(d.userData, { x, y, p: rnd() * 6.28 }); dotsOut.push(d); }
const pushArrows = []; for (let k = 0; k < 8; k++) { const a = mesh(new THREE.ConeGeometry(3.6, 11, 12), 'push', PAL.accent, PAL.accent, sec); const an = deg(k * 45 + 22);
  a.userData.an = an; a.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(an), Math.sin(an), 0)); pushArrows.push(a); }

// ============ SCALE (water compared) ============
const scale = new THREE.Group(); scene.add(scale);
place(mesh(new THREE.CylinderGeometry(3, 3, 80, 16), 'stand', '#7A756D', '#7A756D', scale), 0, 40, 0);
place(mesh(new THREE.CylinderGeometry(18, 22, 4, 28), 'base', '#7A756D', '#7A756D', scale), 0, 2, 0);
const beam = mesh(new THREE.BoxGeometry(130, 3.6, 5), 'beam', '#4A463F', '#4A463F', scale); beam.position.y = 84;
const mkPan = (w, hgt, col) => { const g = new THREE.Group(); scale.add(g);
  place(mesh(new THREE.CylinderGeometry(w * 0.62, w * 0.62, 2.4, 28), 'pan' + col, '#4A463F', '#4A463F', g), 0, 0, 0);
  place(mesh(new THREE.CylinderGeometry(w * 0.5, w * 0.5, hgt, 28), 'cont' + col, WATER, WATER, g), 0, hgt / 2 + 1.2, 0);
  const l = mesh(new THREE.BoxGeometry(0.8, 26, 0.8), 'cord' + col, '#4A463F', '#4A463F', g); l.position.y = 13 + hgt * 0; return g; };
const panL = mkPan(40, 46, 'L'), panR = mkPan(14, 7, 'R');

// ============ PATENT SHEET ============
const sheet = new THREE.Group(); scene.add(sheet);
place(mesh(new THREE.BoxGeometry(96, 128, 1.6), 'sheet', '#FFFFFF', '#FFFFFF', sheet), 0, 64, 0);
for (let k = 0; k < 9; k++) place(mesh(new THREE.BoxGeometry(70 - (k % 3) * 12, 2.4, 0.8), 'line' + (k % 3), '#B9B3A8', '#B9B3A8', sheet), (k % 3) * -6, 110 - k * 7.5, 1.2);
place(mesh(new THREE.BoxGeometry(46, 30, 0.8), 'draw', '#E9EEF2', '#E9EEF2', sheet), 0, 40, 1.2);
place(mesh(new THREE.CylinderGeometry(9, 5, 4, 24), 'sbowl', PAL.accent, PAL.accent, sheet), -6, 40, 3).rotation.x = Math.PI / 2;

// ============ CAMERAS ============
const WIDE = C(-34, 9, 1640, -16, 4, 0);
const SH = [
  [S[0], S[1], WIDE, WIDE],
  [S[1], S[2], C(-22, 14, 1000, 36, 54, 0), C(-22, 14, 1000, 36, 54, 0)],
  [S[2], S[3], C(0, 0, 900, 0, 0, 0), C(0, 0, 900, 0, 0, 0)],
  [S[3], S[4], C(-22, 12, 540, -14, 8, 0), C(-22, 12, 540, -14, 8, 0)],
  [S[4], S[5], C(-8, 10, 1180, 62, -6, 0), C(-8, 10, 1180, 62, -6, 0)],
  [S[5], S[6], C(-18, 12, 800, 170, -14, 0), C(-18, 12, 800, 170, -14, 0)],
  [S[6], S[7], C(-12, 10, 980, 0, 44, 0), C(-12, 10, 980, 0, 44, 0)],
  [S[7], S[8], C(-12, 8, 900, 25, 58, 0), C(-12, 8, 900, 25, 58, 0)],
  [S[8], END, WIDE, WIDE],
];
h.SH = SH;

// ============ LABELS ============
h.label(S[0] + 0.9, S[1] - 0.05, 'Lavatory', 'in the rear fuselage', '#B5452A', () => [-118, 4, 22], 40, -330, 400);
h.label(S[1] + 0.5, S[2] - 0.05, 'Flush', 'by the sky, not a pump', '#5B67A8', () => [0, 92, -37], 300, 90, 420);
h.label(S[2] + 0.2, S[2] + 1.6, 'Cabin air', 'dense, high pressure', '#8C7A3A', () => [-10, 8, 0], -470, -330, 400);
h.label(S[2] + 1.8, S[3] - 0.05, 'Outside air', 'far thinner', '#3F7566', () => [60, 60, 0], -350, -330, 380);
h.label(S[3] + 0.3, S[3] + 1.5, 'Flush button', 'control', '#5B67A8', () => [-52, 32, 0], 90, 330, 380);
h.label(S[3] + 1.6, S[4] - 0.05, 'Valve opens', 'bowl to tank', '#B5452A', () => [0, 4, 0], -400, 230, 400);
h.label(S[4] + 0.2, S[4] + 2.2, 'Pressure difference', 'pushes it through', '#8C7A3A', () => [50, -26, 0], -300, -360, 480);
h.label(S[4] + 2.4, S[5] - 0.05, 'Holding tank', 'in the rear', '#4A463F', () => [135, -26, 0], -330, -330, 380);
h.label(S[5] + 0.2, S[6] - 0.05, 'Vacuum pump', 'only on the ground', '#5B67A8', () => [228, 12, 0], -330, -250, 400);
h.label(S[6] + 0.2, S[6] + 2.2, 'Home toilet', 'lots of water', '#3F6E85', () => [-40, 35, 0], -470, -340, 420);
h.label(S[6] + 2.3, S[7] - 0.05, 'Plane toilet', 'far less water', '#3F6E85', () => [40, 15, 0], -80, -360, 420);

// ============ FRAME STATE ============
const tmp = new THREE.Vector3(), tan = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
h.finish(t => {
  const i = S.findIndex((s, k) => t >= s && (k === S.length - 1 || t < S[k + 1]));
  const u = (a, b) => ss(seg(t, a, b));
  const sh = i < 0 ? 0 : i;
  const showPlane = sh === 0 || sh === 8 || sh === 7;
  plane.visible = showPlane; cloudG.visible = sh === 0 || sh === 8;
  lav.visible = sh === 1; cross.visible = false; sec.visible = sh === 2; cut.visible = sh >= 3 && sh <= 5;
  pump.visible = sh === 1 || sh === 5; scale.visible = sh === 6; sheet.visible = sh === 7;
  // plane
  plane.position.set(0, 0, 0); plane.rotation.set(0, 0, 0); plane.scale.setScalar(1);
  const bob = sh === 0 || sh === 8 ? 0 : 0;   // frame 0 and last frame share one pose
  plane.rotation.z = bob;
  if (sh === 7) { const s = 0.22; plane.scale.setScalar(s); plane.position.set(62, 14, -20); plane.visible = t > S[7] + 3.3; plane.rotation.y = deg(0); }
  // lavatory + pump + cross
  if (sh === 1) {
    pump.position.set(100, 18, -4); fan.rotation.x = t * 14 * (1 - u(S[1] + 1.4, S[1] + 2.2));
    cross.visible = true; const k = u(S[1] + 1.4, S[1] + 2.1); cross.scale.setScalar(Math.max(0.001, k)); cross.position.set(100, 18, 22);
    const btn0 = scene.getObjectByName; // (noop)
  }
  // cross-section dots
  if (sh === 2) {
    const k = t - S[2];
    dotsIn.forEach(d => { const q = d.userData; d.position.set(q.x + 2.4 * Math.sin(k * 6 + q.p), q.y + 2.4 * Math.cos(k * 5 + q.p * 1.3), 0); });
    dotsOut.forEach(d => { const q = d.userData; d.position.set(q.x + 4 * Math.sin(k * 3 + q.p), q.y + 4 * Math.cos(k * 2.4 + q.p), 0); });
    const pa = u(S[2] + 0.2, S[2] + 0.9);
    pushArrows.forEach(a => { const an = a.userData.an, r = 47 - 4 * Math.sin(k * 7) * 0; a.position.set(Math.cos(an) * (41 + 8 * pa), Math.sin(an) * (41 + 8 * pa), 0); a.visible = pa > 0.01 && k < 1.9; });
  }
  // cutaway shots
  if (sh >= 3 && sh <= 5) {
    const press = sh === 3 ? u(S[3] + 0.5, S[3] + 0.8) : 1;
    btn.position.set(-49 + 2.5 * press, 32, 0);
    const open = sh === 3 ? u(S[3] + 0.9, S[3] + 1.4) : 1;
    valveH.rotation.z = deg(82) * open;
    bowlArrows.forEach((a, k) => { a.visible = open > 0.4 && sh >= 3; const p = ((t * 1.8 + k * 0.2) % 1); a.position.set(-12 + k * 6, 26 - 24 * p, ((k % 2) - 0.5) * 6); a.visible = open > 0.4 && sh !== 5; });
    const speed = sh === 3 ? 0 : sh === 4 ? 1.1 : 0.0;
    flow.forEach((a, k) => {
      a.visible = sh === 4 && open > 0.9 && (t > S[4] + 0.25);
      const p = (((t - S[4]) * 1.2 + k / flow.length) % 1 + 1) % 1;
      curve.getPointAt(p, tmp); curve.getTangentAt(p, tan);
      a.position.copy(tmp); a.quaternion.setFromUnitVectors(UP, tan);
    });
    // in the pump shot the same pipe shows a slower flow
    if (sh === 5) { pump.position.set(228, -18, 0); fan.rotation.x = t * 16;
      flow.forEach((a, k) => { a.visible = true; const p = ((t - S[5]) * 0.6 + k / flow.length) % 1; curve.getPointAt(p, tmp); curve.getTangentAt(p, tan); a.position.copy(tmp); a.quaternion.setFromUnitVectors(UP, tan); }); }
    cut.rotation.y = 0;
  }
  // scale
  if (sh === 6) {
    const tilt = deg(14) * u(S[6] + 0.2, S[6] + 1.0);
    beam.rotation.z = tilt;
    const ex = 65 * Math.cos(tilt), ey = 84 + 65 * Math.sin(tilt);
    panL.position.set(-ex, 84 - 65 * Math.sin(tilt) - 26, 0); panR.position.set(ex, ey - 26, 0);
  }
  // patent sheet: leans in, then the plane year
  if (sh === 7) { sheet.position.set(-18, 0, 0); sheet.rotation.set(0, deg(-14), 0); }
  h.bigHTML = '';
  if (sh === 7) { const a = t < S[7] + 3.0; h.bigHTML = a ? '1975 · PATENT' : '1982 · BOEING'; }
});
