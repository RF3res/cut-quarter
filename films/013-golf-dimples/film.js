// Why golf balls have dimples — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import { stage, C, seg, ss, deg, PAL } from './harness.js';
const DUR = [2.222, 3.769, 4.44, 4.365, 2.8, 3.696, 3.408, 2.243, 2.277, 2.127];
const CHUNKS = [["Golf balls have", "dimples for a reason."], ["A smooth ball flies", "noticeably shorter", "than a dimpled one."], ["As the ball moves,", "air clings to its", "surface and leaves", "a wake behind it."], ["The wake is a", "trail of low-pressure", "swirling air that", "drags the ball back."], ["Dimples trip the air", "into a thin", "turbulent layer."], ["That layer clings longer,", "so the wake", "behind the ball shrinks."], ["Less wake means less", "drag, so the ball", "flies farther."], ["The dimples are a", "cheap way to cut", "drag."], ["A little roughness,", "for a lot", "of distance."], ["That's why golf", "balls have dimples."]];
const h = stage({ DUR, CHUNKS, dwg: '013', title: 'WHY GOLF BALLS<br>HAVE DIMPLES' });
const { THREE, scene, mesh, S, END } = h;

// dimpled sphere: pull the surface in around evenly spread dimple centres (computed once)
function dimpled() {
  const g = new THREE.SphereGeometry(40, 96, 64); const p = g.attributes.position;
  const N = 320, cs = [];
  for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), th = i * 2.39996; cs.push(new THREE.Vector3(r * Math.cos(th), y, r * Math.sin(th))); }
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
    let best = 9; for (const c of cs) { const d = v.distanceTo(c); if (d < best) best = d; }
    const s = Math.min(1, Math.max(0, (0.12 - best) / 0.04)); const rr = 40 * (1 - 0.02 * s);
    p.setXYZ(i, v.x * rr, v.y * rr, v.z * rr);
  }
  g.computeVertexNormals(); return g;
}
const ballD = mesh(dimpled(), 'ballD', '#E6E2D9', '#E6E2D9'); // dimpled ball
const ballS = mesh(new THREE.SphereGeometry(40, 64, 48), 'ballS', PAL.dark, PAL.dark); // smooth ball, comparison only
ballS.position.x = -62;

// wake: a row of small swirl beads behind the ball
const wakeG = new THREE.Group(); scene.add(wakeG);
for (let i = 0; i < 12; i++) mesh(new THREE.SphereGeometry(5, 16, 12), 'bead', PAL.reg, PAL.reg, wakeG).position.set(-60 - 11 * i, Math.sin(i * 1.3) * 12, 0);

// the turbulent layer, drawn as a cage shell around the ball
const layer = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.SphereGeometry(45, 40, 24), 1), new THREE.LineBasicMaterial({ color: PAL.accent })); scene.add(layer);

const W = C(-20, 8, 1050, 0, 5, 0);
const SH = [
  [S[0], S[1], W, W],
  [S[1], S[2], W, W],
  [S[2], S[3], W, W],
  [S[3], S[4], C(-20, 6, 460, -90, 0, 0), C(-20, 6, 460, -90, 0, 0)],
  [S[4], S[5], C(0, 4, 380, 0, 0, 0), C(0, 4, 380, 0, 0, 0)],
  [S[5], S[6], C(-20, 8, 700, -40, 5, 0), C(-20, 8, 700, -40, 5, 0)],
  [S[6], S[7], W, W],
  [S[7], S[8], C(0, 4, 420, 0, 0, 0), C(0, 4, 420, 0, 0, 0)],
  [S[8], S[9], W, W],
  [S[9], END, W, W],
];
h.SH = SH;

h.label(S[1] + 0.3, S[2] - 0.05, 'Smooth ball', 'flies noticeably shorter', '#4A463F', () => [-62, 0, 40], -470, -190, 420);
h.label(S[1] + 0.3, S[2] - 0.05, 'Dimpled ball', 'flies farther', '#5B67A8', () => [62, 0, 40], 40, -190, 360);
h.label(S[3] + 0.3, S[4] - 0.05, 'Wake', 'low-pressure swirl drags it back', '#5B67A8', () => [-90, 0, 0], 60, 170, 440);
h.label(S[4] + 0.3, S[5] - 0.05, 'Turbulent layer', 'dimples trip the air', '#B5452A', () => [0, 0, 45], -470, -200, 420);
h.label(S[6] + 0.3, S[7] - 0.05, 'Less drag', 'the ball flies farther', '#8C7A3A', () => [0, 0, 40], -470, -190, 420);
h.label(S[8] + 0.3, S[9] - 0.05, 'Little roughness', 'a lot of distance', '#5B67A8', () => [0, 0, 40], -470, 150, 420);

h.finish(t => {
  const inS6 = t >= S[6] && t < S[7];
  ballD.rotation.y = 0.3 * Math.sin(2 * Math.PI * t / END);
  if (t >= S[1] && t < S[2]) { ballD.position.x = 62; ballD.visible = true; }
  else if (t >= S[2] && t < S[3]) { ballD.position.x = -120 + 120 * ss(seg(t, S[2], S[3])); ballD.visible = true; }
  else if (inS6) { const u = seg(t, S[6], S[7]); ballD.position.x = -120 + 240 * u; ballD.position.y = 50 * Math.sin(Math.PI * u); ballD.visible = true; }
  else { ballD.position.x = 0; ballD.position.y = 0; ballD.visible = true; }
  ballS.visible = t >= S[1] && t < S[2];
  wakeG.visible = t >= S[2] && t < S[6];
  wakeG.scale.x = t >= S[5] ? 1 - 0.6 * ss(seg(t, S[5], S[5] + 1.2)) : 1;
  layer.visible = t >= S[4] && t < S[5];
  h.bigHTML = '';
});
