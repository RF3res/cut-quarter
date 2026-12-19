// Why manhole covers are round — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import { stage, C, seg, ss, deg, PAL } from './harness.js';
const DUR = [3.641, 2.687, 6.082, 2.679, 2.976, 3.762, 3.884, 3.275, 2.366, 2.29];
const CHUNKS = [["Manhole covers are", "round for a", "simple geometry reason."], ["A round lid can't fall", "through its own", "round hole."], ["A square lid is wider", "corner to corner,", "so turning it can", "wedge on the edge."], ["A circle has the same", "width in every", "direction."], ["So it can't slip into", "the hole, whatever", "its angle."], ["Round lids also roll,", "so workers can move", "them easily."], ["Heavy square lids would", "need precise alignment", "to sit safely."], ["A round hole is also", "simpler to make", "in the road."], ["Circles have no corners", "to chip or wear."], ["That's why the manhole", "cover is round."]];
const h = stage({ DUR, CHUNKS, dwg: '015', title: 'WHY MANHOLE<br>COVERS ARE ROUND' });
const { THREE, scene, mesh, S, END } = h;

// road slab with the opening, seen at a low angle
const TOP = 0;
mesh(new THREE.BoxGeometry(320, 40, 320), 'road', PAL.dark, PAL.dark).position.set(0, -20, 0);
const roundHole = mesh(new THREE.CircleGeometry(48, 48), 'hole', PAL.ink, PAL.ink); roundHole.rotation.x = -Math.PI / 2; roundHole.position.set(0, 0.6, 0);
const squareHole = mesh(new THREE.PlaneGeometry(96, 96), 'hole', PAL.ink, PAL.ink); squareHole.rotation.x = -Math.PI / 2; squareHole.position.set(0, 0.6, 0);

// the round lid (cylinder) and the square lid (box), sitting on the hole rim
const roundLid = new THREE.Group(); scene.add(roundLid);
mesh(new THREE.CylinderGeometry(54, 54, 10, 48), 'lidR', PAL.grey, PAL.grey, roundLid).position.set(0, 5, 0);
const sqLid = new THREE.Group(); scene.add(sqLid);
mesh(new THREE.BoxGeometry(96, 10, 96), 'lidS', PAL.grey, PAL.grey, sqLid).position.set(0, 5, 0);

// rolling round lid: a second round lid rolling across the road
const roller = new THREE.Group(); scene.add(roller);
mesh(new THREE.CylinderGeometry(54, 54, 10, 48), 'lidRoll', PAL.grey, PAL.grey, roller).rotation.x = Math.PI / 2;

// wedge: the square lid tipped on one corner against the hole edge
const WEDGE_Y = 22;

const W = C(-22, 22, 1250, 0, 80, 0);
const SH = [
  [S[0], S[1], W, W],
  [S[1], S[2], C(0, 22, 900, 0, 40, 0), C(0, 22, 900, 0, 40, 0)],
  [S[2], S[3], C(-20, 22, 980, 0, 40, 0), C(-20, 22, 980, 0, 40, 0)],
  [S[3], S[4], C(0, 26, 900, 0, 40, 0), C(0, 26, 900, 0, 40, 0)],
  [S[4], S[5], C(0, 26, 900, 0, 40, 0), C(0, 26, 900, 0, 40, 0)],
  [S[5], S[6], C(-30, 20, 1100, 0, 60, 0), C(-30, 20, 1100, 0, 60, 0)],
  [S[6], S[7], C(-20, 22, 980, 0, 40, 0), C(-20, 22, 980, 0, 40, 0)],
  [S[7], S[8], W, W],
  [S[8], S[9], C(0, 22, 900, 0, 40, 0), C(0, 22, 900, 0, 40, 0)],
  [S[9], END, W, W],
];
h.SH = SH;

h.label(S[1] + 0.3, S[2] - 0.05, 'Round lid', 'cannot fall through its hole', '#5B67A8', () => [0, 5, 0], -470, -190, 420);
h.label(S[2] + 0.3, S[3] - 0.05, 'Square lid', 'corners catch on the edge', '#B5452A', () => [0, WEDGE_Y, 0], 60, -190, 420);
h.label(S[3] + 0.3, S[4] - 0.05, 'Same width', 'in every direction', '#5B67A8', () => [0, 5, 0], -470, -190, 400);
h.label(S[5] + 0.3, S[6] - 0.05, 'Rolls', 'easy to move', '#8C7A3A', () => [0, 5, 0], -470, -190, 380);
h.label(S[6] + 0.3, S[7] - 0.05, 'Alignment', 'square lid needs care', '#4A463F', () => [0, 5, 0], 60, -190, 420);

h.finish(t => {
  const squareOn = t < S[1] || (t >= S[2] && t < S[3]) || (t >= S[6] && t < S[7]);
  // round lid sits on the hole in shots 1-5 and 9-10
  roundLid.visible = !((t >= S[5] && t < S[6])) && !(t >= S[7] && t < S[8] && false);
  roundHole.visible = true; squareHole.visible = false;
  // square lid: sits square-on, then tips its corner onto the hole edge (section 3)
  sqLid.visible = !(t >= S[1] && t < S[2]);
  if (t >= S[2] && t < S[3]) { sqLid.rotation.y = deg(45) * ss(seg(t, S[2], S[2] + 0.8)); sqLid.position.set(0, WEDGE_Y, 0); }
  else { sqLid.rotation.y = 0; sqLid.position.set(0, 0, 0); }
  // rolling round lid (section 6)
  roller.visible = t >= S[5] && t < S[6];
  roller.position.set(-160 + 320 * seg(t, S[5], S[6]), 5, 90); roller.rotation.z = -deg(360) * seg(t, S[5], S[6]) * 2;
  h.bigHTML = '';
});
