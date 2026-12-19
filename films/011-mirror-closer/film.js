// That mirror fools your eye — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import { stage, C, seg, ss, deg, PAL } from './harness.js';
const DUR = [3.547, 4.08, 4.275, 3.563, 3.984, 3.254, 3.016, 2.982, 3.637, 2.91];
const CHUNKS = [["Objects in your passenger", "mirror are closer", "than they look."], ["That mirror is convex,", "curved outwards like", "the back of a spoon."], ["A convex mirror shows", "a wider view,", "so more of the road", "fits in."], ["But everything in it", "is smaller, so cars", "look farther away."], ["Your brain judges distance", "partly from the size", "of the image."], ["A car that looks far", "away may actually", "be close."], ["So US rules require", "a warning on the mirror."], ["The warning says objects", "are closer than", "they appear."], ["Wider view, smaller image,", "and a warning.", "That's the trade."], ["Next time, check the mirror,", "then check your shoulder."]];
const h = stage({ DUR, CHUNKS, dwg: '011', title: 'THAT MIRROR<br>FOOLS YOUR EYE' });
const { THREE, scene, mesh, S, END } = h;

// a small car built from boxes and wheels; the car faces the camera in profile
function car(parent) {
  mesh(new THREE.BoxGeometry(120, 26, 54), 'cbody', PAL.accent, PAL.accent, parent).position.y = 20;
  mesh(new THREE.BoxGeometry(64, 22, 46), 'ccab', PAL.dark, PAL.dark, parent).position.set(-8, 40, 0);
  for (const x of [-36, 36]) for (const z of [-28, 28]) { const w = mesh(new THREE.CylinderGeometry(12, 12, 10, 24), 'cwheel', PAL.ink, PAL.ink, parent); w.rotation.x = Math.PI / 2; w.position.set(x, 12, z); }
  return parent;
}
const BASE_Y = -38, MIRROR_Y = 50;
const carG = new THREE.Group(); scene.add(carG); car(carG);

// the convex mirror: a shallow dome, drawn as a cage so the car inside stays visible
const domeG = new THREE.Group(); domeG.position.set(0, MIRROR_Y, 0); domeG.rotation.x = Math.PI / 2; scene.add(domeG);
domeG.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.SphereGeometry(50, 40, 24, 0, Math.PI * 2, 0, 1.2), 1), new THREE.LineBasicMaterial({ color: '#5B67A8' })));

// three small cars that fit inside the mirror (the wider view)
const smallG = new THREE.Group(); scene.add(smallG);
[-30, 0, 30].forEach(x => { const g = new THREE.Group(); g.position.set(x, MIRROR_Y, 0); g.scale.setScalar(0.2); smallG.add(g); car(g); });

const SH = [
  [S[0], S[1], C(-30, 8, 760, 0, 14, 0), C(-30, 8, 740, 0, 14, 0)],
  [S[1], S[2], C(-20, 10, 860, 0, 30, 0), C(-20, 10, 860, 0, 30, 0)],
  [S[2], S[3], C(-20, 10, 860, 0, 30, 0), C(-20, 10, 860, 0, 30, 0)],
  [S[3], S[4], C(-20, 10, 860, 0, 30, 0), C(-20, 10, 860, 0, 30, 0)],
  [S[4], S[5], C(0, 6, 660, 0, 40, 0), C(0, 6, 640, 0, 40, 0)],
  [S[5], S[6], C(0, 6, 640, 0, 40, 0), C(0, 6, 640, 0, 40, 0)],
  [S[6], S[7], C(-30, 8, 700, 0, 14, 0), C(-30, 8, 700, 0, 14, 0)],
  [S[7], S[8], C(-20, 10, 600, 0, 30, 0), C(-20, 10, 600, 0, 30, 0)],
  [S[8], S[9], C(-30, 8, 760, 0, 14, 0), C(-30, 8, 760, 0, 14, 0)],
  [S[9], END, C(-30, 8, 760, 0, 14, 0), C(-30, 8, 760, 0, 14, 0)],
];
h.SH = SH;

h.label(S[1] + 0.3, S[2] - 0.05, 'Convex mirror', "curves outward, like a spoon's back", '#5B67A8', () => [0, MIRROR_Y, 40], -470, 40, 420);
h.label(S[2] + 0.3, S[3] - 0.05, 'Wider view', 'more road fits in', '#5B67A8', () => [0, MIRROR_Y, 40], 60, -120, 380);
h.label(S[3] + 0.3, S[4] - 0.05, 'Smaller image', 'everything looks farther away', '#B5452A', () => [0, MIRROR_Y, 40], 40, 150, 440);
h.label(S[5] + 0.3, S[6] - 0.05, 'Looks far', 'may actually be close', '#8C7A3A', () => [0, MIRROR_Y, 40], -470, 60, 380);
h.label(S[6] + 0.3, S[7] - 0.05, 'US rule', 'warning required on the mirror', '#4A463F', () => [0, MIRROR_Y, 50], 40, 120, 440);
h.label(S[7] + 0.3, S[8] - 0.05, 'Warning', 'objects are closer than they appear', '#B5452A', () => [0, MIRROR_Y, 50], -470, 130, 440);

h.finish(t => {
  const e = ss(seg(t, S[1], S[1] + 0.6));
  domeG.scale.setScalar(Math.max(0.001, e));
  domeG.visible = t >= S[1] && t < S[9];
  smallG.visible = t >= S[2] && t < S[3];
  let y = BASE_Y, sc = 1;
  if (t >= S[3] && t < S[4]) { const u = ss(seg(t, S[3], S[4])); y = BASE_Y + (MIRROR_Y - BASE_Y) * u; sc = 1 - 0.7 * u; }
  else if (t >= S[4] && t < S[5]) { y = MIRROR_Y; sc = 0.3; }
  else if (t >= S[5] && t < S[6]) { y = MIRROR_Y; sc = 0.3 + 0.2 * ss(seg(t, S[5], S[6])); }
  else if (t >= S[6] && t < S[8]) { y = MIRROR_Y; sc = 0.5; }
  else if (t >= S[8] && t < S[9]) { const u = ss(seg(t, S[8], S[9])); y = MIRROR_Y + (BASE_Y - MIRROR_Y) * u; sc = 0.5 + 0.5 * u; }
  carG.position.set(0, y, 0); carG.scale.setScalar(sc);
  h.bigHTML = (t >= S[8] && t < S[9]) ? 'WIDER. SMALLER.<br>CLOSER.' : '';
});
