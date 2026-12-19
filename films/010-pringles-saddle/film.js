// Why are Pringles saddle-shaped? — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import { stage, C, seg, ss, deg, PAL } from './harness.js';
const DUR = [1.944, 5.1, 1.916, 3.975, 3.278, 3.564, 3.355, 2.68, 2.955, 3.039];
const CHUNKS = [["Why are Pringles", "shaped like a saddle?"], ["It's a hyperbolic", "paraboloid, a surface", "that curves up one way", "and down the other."], ["That shape is strong", "for its thickness."], ["A flat chip snaps easily,", "but a curved one", "spreads the load."], ["It also stacks neatly", "in a tube,", "layer over layer."], ["Each chip nests into", "the one below,", "so the stack stays tight."], ["A flat crisp would slide", "around, or crack", "in the tube."], ["So the shape protects", "the chip and fits the tube."], ["Sliding and cracking", "are the problems", "it solves."], ["Why are Pringles", "shaped like a saddle?", "Now you know."]];
const h = stage({ DUR, CHUNKS, dwg: '010', title: 'WHY ARE PRINGLES<br>SADDLE-SHAPED?' });
const { THREE, scene, mesh, cylY, S, END } = h;

// geometry: a 110 square; the saddle lifts corners and drops the other pair (z = k(x^2 - y^2))
const saddleGeo = k => { const g = new THREE.PlaneGeometry(110, 110, 40, 40); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, k * (x * x - y * y) / 3025); } g.computeVertexNormals(); return g; };
const SAD = saddleGeo(28), SADS = saddleGeo(9);
const FLAT = new THREE.PlaneGeometry(110, 110, 1, 1);
const CHIP = '#E6B94F', FLATC = '#E9D9A0';

// hero saddle (spins gently; rest pose at t = 0 and t = END)
const heroG = new THREE.Group(); scene.add(heroG);
mesh(SAD, 'saddle', CHIP, CHIP, heroG);

// flat chip, upright, then split in two
const flatUpG = new THREE.Group(); flatUpG.position.y = -65; scene.add(flatUpG);
mesh(FLAT, 'flat', FLATC, FLATC, flatUpG);
const splitG = new THREE.Group(); splitG.position.y = -65; scene.add(splitG);
const halfA = mesh(new THREE.PlaneGeometry(55, 110, 1, 1), 'halfA', FLATC, FLATC, splitG);
const halfB = mesh(new THREE.PlaneGeometry(55, 110, 1, 1), 'halfB', FLATC, FLATC, splitG);

// the tube (open at both ends) and the stacked chips inside it
const tube = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(44, 44, 200, 32, 1, true), 1), new THREE.LineBasicMaterial({ color: '#5B67A8' })); tube.position.y = 60; scene.add(tube);
const chips = [0, 1, 2, 3].map(i => {
  const grp = new THREE.Group(); scene.add(grp);
  const c = mesh(SADS, 'chip', CHIP, CHIP, grp); c.rotation.set(-Math.PI / 2, 0, i * 0.7); c.scale.setScalar(0.52);
  return { grp, i, target: -18 + i * 12 };
});

// a flat chip lying in the tube bottom, which slides out
const lieG = new THREE.Group(); lieG.position.y = -28; scene.add(lieG);
const lie = mesh(FLAT, 'flat', FLATC, FLATC, lieG); lie.rotation.x = -Math.PI / 2; lie.scale.setScalar(0.52);

// camera keys: the opening (WIDE) key is also the last shot's key, so the loop is seamless
const SH = [
  [S[0], S[1], C(-25, 20, 640, 0, 0, 0), C(-25, 20, 600, 0, 0, 0)],
  [S[1], S[2], C(20, 12, 640, 0, 0, 0), C(20, 12, 620, 0, 0, 0)],
  [S[2], S[3], C(0, 6, 1200, 0, 20, 0), C(0, 6, 1200, 0, 20, 0)],
  [S[3], S[4], C(0, 6, 1200, 0, 20, 0), C(0, 6, 1200, 0, 20, 0)],
  [S[4], S[5], C(10, 32, 1000, 0, 75, 0), C(10, 32, 1000, 0, 75, 0)],
  [S[5], S[6], C(20, 35, 420, 0, 25, 0), C(20, 35, 400, 0, 25, 0)],
  [S[6], S[7], C(10, 32, 900, 0, 40, 0), C(10, 32, 900, 0, 40, 0)],
  [S[7], S[8], C(10, 32, 1000, 0, 75, 0), C(10, 32, 1000, 0, 75, 0)],
  [S[8], S[9], C(-25, 20, 600, 0, 0, 0), C(-25, 20, 640, 0, 0, 0)],
  [S[9], END, C(-25, 20, 640, 0, 0, 0), C(-25, 20, 640, 0, 0, 0)],
];
h.SH = SH;

h.label(S[1] + 0.3, S[2] - 0.05, 'Saddle shape', 'hyperbolic paraboloid', '#5B67A8', () => [0, 0, 0], -470, 150, 400);
h.label(S[2] + 0.3, S[3] - 0.05, 'Flat chip', 'no curve to spread load', '#8C7A3A', () => [0, -65, 0], -470, 40, 400);
h.label(S[6] + 0.3, S[7] - 0.05, 'Flat crisp', 'slides out of the tube', '#B5452A', () => [0, 60, 0], -470, -160, 400);

h.finish(t => {
  heroG.rotation.y = 0.35 * Math.sin(2 * Math.PI * t / END);
  heroG.visible = t < S[4] || t >= S[8];
  heroG.position.y = (t >= S[2] && t < S[4]) ? 65 : 0;
  flatUpG.visible = t >= S[2] && t < S[3];
  splitG.visible = t >= S[3] && t < S[4];
  const off = 18 * seg(t, S[3] + 0.8, S[3] + 1.5);
  halfA.position.x = -27.5 - off; halfB.position.x = 27.5 + off;
  tube.visible = t >= S[4] && t < S[8];
  const stackVis = (t >= S[4] && t < S[6]) || (t >= S[7] && t < S[8]);
  chips.forEach(({ grp, i, target }) => {
    const a = S[4] + i * 0.6;
    grp.visible = stackVis && t >= a;
    grp.position.y = 260 + (target - 260) * ss(seg(t, a, a + 0.7));
  });
  lieG.visible = t >= S[6] && t < S[7];
  lieG.position.x = 60 * seg(t, S[6] + 0.2, S[6] + 2.4);
  h.bigHTML = '';
});
