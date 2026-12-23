// Why soda bottles stand on five feet — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import { stage, C, seg, ss, deg, PAL } from './harness.js';
const DUR = [2.909, 3.5, 5.29, 3.072, 4.193, 2.576, 5.454, 3.904, 3.406];
const CHUNKS = [["The feet on", "a soda bottle", "are a workaround."], ["You'd think the feet", "are the design.", "The round bottom is."], ["Fizzy drinks push outward,", "and a hemisphere is", "the lightest, strongest", "base to hold that."], ["Its flaw: a round", "bottom can't stand", "on a table."], ["Early plastic bottles", "fixed that with", "a separate cup", "glued underneath."], ["That meant extra plastic", "and an extra part."], ["The one-piece answer", "was feet, often five,", "moulded hollow", "into the bottle itself."], ["The rounded dome", "stays between them,", "so it still holds", "the pressure."], ["The feet are the trick.", "The round bottom", "is the design."]];
const h = stage({ DUR, CHUNKS, dwg: '016', title: 'THOSE FEET ARE<br>A WORKAROUND' });
const { THREE, scene, mesh, S, END } = h;

const R = 46;          // dome radius (bottle radius)
const FOOT_R = 30, FOOT_N = 5;
const BODY = '#CFE2DF', LABEL = '#4F7F83', CAPC = '#4A463F', CUPC = '#3B3A38';

// ---- table
mesh(new THREE.BoxGeometry(900, 20, 700), 'table', PAL.dark, PAL.dark).position.set(0, -10, 0);

// ---- bottle (origin = centre of the dome, y up)
const bottle = new THREE.Group(); scene.add(bottle);
const full = new THREE.Group(); bottle.add(full);
const shortG = new THREE.Group(); bottle.add(shortG); shortG.visible = false;
{
  // short bottle: only the lower part, cut off like a technical section (used in close shots)
  const pts = [];
  for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + (Math.PI / 2) * i / 16; pts.push(new THREE.Vector2(Math.max(0.01, R * Math.cos(a)), R * Math.sin(a))); }
  pts.push(new THREE.Vector2(R, 78));
  mesh(new THREE.LatheGeometry(pts, 64), 'bodyS', BODY, BODY, shortG);
  mesh(new THREE.LatheGeometry([new THREE.Vector2(R + 0.8, 36), new THREE.Vector2(R + 0.8, 78)], 64), 'labelS', LABEL, LABEL, shortG);
}
{
  const pts = [];
  for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + (Math.PI / 2) * i / 16; pts.push(new THREE.Vector2(Math.max(0.01, R * Math.cos(a)), R * Math.sin(a))); }
  pts.push(new THREE.Vector2(R, 170));
  for (let i = 1; i <= 14; i++) { const u = i / 14; pts.push(new THREE.Vector2(15 + (R - 15) * (1 + Math.cos(Math.PI * u)) / 2, 170 + 52 * u)); }
  pts.push(new THREE.Vector2(15, 238));
  mesh(new THREE.LatheGeometry(pts, 64), 'body', BODY, BODY, full);
  const lab = []; lab.push(new THREE.Vector2(R + 0.8, 40)); lab.push(new THREE.Vector2(R + 0.8, 128));
  mesh(new THREE.LatheGeometry(lab, 64), 'label', LABEL, LABEL, full);
  const cap = mesh(new THREE.CylinderGeometry(17, 17, 22, 40), 'cap', CAPC, CAPC, full); cap.position.y = 240;
}
// five hollow feet (ellipsoids poking out of the dome)
const feet = [];
for (let k = 0; k < FOOT_N; k++) {
  const a = deg(36 + 72 * k);
  const f = mesh(new THREE.SphereGeometry(1, 32, 20), 'feet', PAL.accent, PAL.accent, bottle);
  f.userData.a = a; feet.push(f);
}
const placeFeet = (s, parent) => feet.forEach(f => {
  const a = f.userData.a, sc = Math.max(0.001, s);
  f.visible = s > 0.02;
  f.scale.set(17 * sc, 22 * sc, 15 * sc);
  f.position.set(FOOT_R * Math.cos(a), -10 + (-38 + 10) * s, -FOOT_R * Math.sin(a));
  f.rotation.y = a;
});

// ---- the separate base cup (old two-part bottle)
const cup = new THREE.Group(); scene.add(cup);
{
  const pts = [];
  for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + (Math.PI / 2) * i / 16 * 0.62; pts.push(new THREE.Vector2(Math.max(0.01, (R + 3) * Math.cos(a)), (R + 3) * Math.sin(a))); }
  mesh(new THREE.LatheGeometry(pts, 64), 'cup', CUPC, CUPC, cup);
  for (let k = 0; k < FOOT_N; k++) {
    const a = deg(36 + 72 * k);
    const f = mesh(new THREE.SphereGeometry(1, 28, 18), 'cup', CUPC, CUPC, cup);
    f.scale.set(17, 22, 15); f.position.set(FOOT_R * Math.cos(a), -38, -FOOT_R * Math.sin(a)); f.rotation.y = a;
  }
}

// ---- cutaways (a quarter taken out so the inside shows): round base, and base with feet
const mkCut = (withFeet) => {
  const g = new THREE.Group(); scene.add(g);
  const pts = [];
  for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + (Math.PI / 2) * i / 20; pts.push(new THREE.Vector2(Math.max(0.01, R * Math.cos(a)), R * Math.sin(a))); }
  pts.push(new THREE.Vector2(R, 52));
  mesh(new THREE.LatheGeometry(pts, 64, 0, Math.PI * 1.5), 'cutbody', BODY, BODY, g);
  if (withFeet) for (let k = 0; k < FOOT_N; k++) {
    const a = deg(36 + 72 * k), x = FOOT_R * Math.cos(a), z = -FOOT_R * Math.sin(a);
    if (x < 0 && z > 0) continue;   // the removed quarter
    const f = mesh(new THREE.SphereGeometry(1, 32, 20), 'cutfeet', PAL.accent, PAL.accent, g);
    f.scale.set(17, 22, 15); f.position.set(x, -38, z); f.rotation.y = a;
  }
  // pressure arrows pointing outward from inside
  const arrows = [];
  for (const lat of [-58, -26, 6]) for (let lon = 0; lon < 360; lon += 60) {
    const la = deg(lat), lo = deg(lon), d = new THREE.Vector3(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo));
    if (d.x < 0.05 && d.z > -0.05) continue;   // keep out of the removed quarter (x<0, z>0)
    const ar = mesh(new THREE.ConeGeometry(4, 13, 14), 'arrow', PAL.power, PAL.power, g);
    ar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); ar.userData.d = d; arrows.push(ar);
  }
  g.userData.arrows = arrows; g.visible = false; return g;
};
const cutRound = mkCut(false), cutPet = mkCut(true);
const spin = deg(0);

// ---- cameras
const W = C(-22, 12, 1560, 0, 186, 0);
const SH = [
  [S[0], S[1], W, W],
  [S[1], S[2], C(-14, 8, 900, 0, 88, 0), C(-14, 8, 900, 0, 88, 0)],
  [S[2], S[3], C(-40, 26, 860, 0, 78, 0), C(-40, 26, 860, 0, 78, 0)],
  [S[3], S[4], C(-6, 8, 1750, 120, 120, 0), C(-6, 8, 1750, 120, 120, 0)],
  [S[4], S[5], C(-16, 10, 1700, 0, 212, 0), C(-16, 10, 1700, 0, 212, 0)],
  [S[5], S[6], C(-16, 8, 1850, 0, 238, 0), C(-16, 8, 1850, 0, 238, 0)],
  [S[6], S[7], C(-14, 6, 900, 0, 88, 0), C(-14, 6, 900, 0, 88, 0)],
  [S[7], S[8], C(-40, 26, 860, 0, 78, 0), C(-40, 26, 860, 0, 78, 0)],
  [S[8], END, W, W],
];
h.SH = SH;

// labels (anchor in world coordinates)
const bpos = new THREE.Vector3();
h.label(S[1] + 0.3, S[1] + 1.9, 'Feet', 'five hollow lobes', '#B5452A', () => [0, 6, 46], -470, 110, 400);
h.label(S[1] + 2.2, S[2] - 0.05, 'Round bottom', 'the real base shape', '#5B67A8', () => [0, 4, 46], -470, 110, 420);
h.label(S[2] + 0.4, S[3] - 0.05, 'Hemisphere', 'lightest, strongest base', '#8C7A3A', () => [-30, 14, 34], -470, -250, 440);
h.label(S[3] + 0.3, S[4] - 0.05, "Can't stand", 'it rolls and tips', '#B5452A', () => [55, 46, 46], 40, -480, 380);
h.label(S[4] + 1.3, S[5] - 0.05, 'Glued-on cup', 'a second part', '#4A463F', () => [0, 70, 46], -460, 120, 400);
h.label(S[5] + 0.3, S[6] - 0.05, 'Two parts', 'extra plastic, extra step', '#4A463F', () => [0, 20, 46], 80, 300, 400);
h.label(S[6] + 1.2, S[7] - 0.05, 'Hollow feet', 'moulded into the bottle', '#B5452A', () => [0, 6, 46], -470, 110, 420);
h.label(S[7] + 0.4, S[8] - 0.05, 'Dome stays', 'between the feet', '#5B67A8', () => [-10, 30, 24], -470, -260, 400);

h.finish(t => {
  const d = (i) => DUR[i];
  let x = 0, yc = 60, tilt = 0, feetS = 1, showBottle = true, cupOn = false, cupY = 0, cutR = false, cutP = false, bx = 0;
  const i = S.findIndex((s, k) => t >= s && (k === S.length - 1 || t < S[k + 1]));
  const u = (a, b) => ss(seg(t, a, b));
  if (t < S[0]) { /* frame 0 pose = wide shot */ }
  else if (i === 0) { /* wide */ }
  else if (i === 1) { feetS = 1 - u(S[1] + 2.0, S[1] + 2.9); }
  else if (i === 2) { showBottle = false; cutR = true; }
  else if (i === 3) {
    feetS = 0; const q = seg(t, S[3] + 0.5, S[3] + d(3) - 0.35);
    const wob = t < S[3] + 0.5 ? deg(3.5) * Math.sin((t - S[3]) * 14) * (t - S[3]) / 0.5 : 0;
    tilt = wob + deg(84) * Math.pow(ss(q), 1.6); bx = R * tilt;
  }
  else if (i === 4) {
    feetS = 0; const lift = u(S[4], S[4] + 0.5); const att = u(S[4] + 0.9, S[4] + 2.0), drop = u(S[4] + 2.3, S[4] + 3.0);
    yc = 46 + 90 * lift - 76 * drop; cupOn = true; cupY = -120 * (1 - att);   // cup rises into the bottle then both settle on the table
    if (drop > 0) yc = 46 + 90 - 76 * drop + 0;
  }
  else if (i === 5) {
    feetS = 0; const sep = u(S[5] + 0.2, S[5] + 1.1);
    yc = 124 + 26 * sep; cupOn = true; cupY = -50 - 34 * sep; bx = 0;
  }
  else if (i === 6) { feetS = u(S[6] + 0.5, S[6] + 2.2); }
  else if (i === 7) { showBottle = false; cutP = true; }
  else { /* last wide, same as frame 0 */ }
  if (i === 6 || i === 1 || i === 3 || i === 2 || i === 0 || i >= 8) { if (!(i === 4 || i === 5)) yc = 46 + 14 * feetS; }

  full.visible = !(i === 1 || i === 6); shortG.visible = (i === 1 || i === 6);
  bottle.visible = showBottle;
  bottle.position.set(bx, yc, 0); bottle.rotation.set(0, deg(0), -tilt);
  placeFeet(feetS);
  cup.visible = cupOn && showBottle;
  cup.position.set(0, yc + cupY, 0);
  cutRound.visible = cutR; cutRound.position.set(0, 46, 0); cutRound.rotation.y = 0;
  cutPet.visible = cutP; cutPet.position.set(0, 60, 0);
  for (const g of [cutRound, cutPet]) if (g.visible) {
    const k = 0.5 + 0.5 * Math.sin((t - S[2]) * 6);
    g.userData.arrows.forEach(ar => { const r = 22 + 8 * k; ar.position.copy(ar.userData.d).multiplyScalar(r); });
  }
  h.bigHTML = '';
});
