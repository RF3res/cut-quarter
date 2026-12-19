// What the coloured square on toothpaste really does — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import { stage, C, seg, ss, deg, PAL } from './harness.js';
const DUR = [3.649, 4.744, 1.446, 3.443, 3.033, 2.977, 2.552, 3.012, 3.494, 2.687];
const CHUNKS = [["Those coloured squares on", "toothpaste tubes", "aren't what you think."], ["A popular story says", "each colour means", "natural or chemical", "ingredients."], ["That story isn't true."], ["The square is a", "registration mark,", "printed on the tube."], ["A light sensor on", "the filling and", "sealing machine reads it."], ["It tells the machine", "where each tube", "starts and ends."], ["So the printing", "lines up with the", "crimp and the cut."], ["The colour is about", "the machine's sensor,", "not the paste."], ["Without it, the seal", "could land on the", "wrong spot", "of the print."], ["So the square", "you ignore is", "the machine's map."]];
const h = stage({ DUR, CHUNKS, dwg: '012', title: 'WHAT THE SQUARE<br>ON A TUBE IS' });
const { THREE, scene, mesh, S, END } = h;

const MARK_Y = -72, JAW_Y = -80, SENS = [-70, -72, 80], TARGET = [-2, -72, 33];
const tubeG = new THREE.Group(); scene.add(tubeG);
mesh(new THREE.CylinderGeometry(30, 30, 200, 40), 'tubeBody', PAL.reg, PAL.reg, tubeG);
mesh(new THREE.BoxGeometry(64, 16, 22), 'crimp', PAL.grey, PAL.grey, tubeG).position.set(0, -92, 0);
mesh(new THREE.BoxGeometry(14, 14, 2), 'mark', PAL.ink, PAL.ink, tubeG).position.set(0, MARK_Y, 31);

// light sensor and its beam aimed at the mark
const sensor = mesh(new THREE.BoxGeometry(22, 22, 22), 'sensor', '#5B67A8', '#5B67A8'); sensor.position.set(...SENS);
const dx = TARGET[0] - SENS[0], dz = TARGET[2] - SENS[2], L = Math.hypot(dx, dz);
const beam = mesh(new THREE.BoxGeometry(L, 2.5, 2.5), 'beam', PAL.accent, PAL.accent);
beam.position.set((SENS[0] + TARGET[0]) / 2, MARK_Y, (SENS[2] + TARGET[2]) / 2); beam.rotation.y = Math.atan2(-dz, dx);

// jaws that crimp and cut the tube
const jawF = mesh(new THREE.BoxGeometry(50, 30, 12), 'jaw', PAL.dark, PAL.dark);
const jawB = mesh(new THREE.BoxGeometry(50, 30, 12), 'jaw', PAL.dark, PAL.dark);

const W = C(-20, 8, 1050, 0, 5, 0);
const SH = [
  [S[0], S[1], W, W],
  [S[1], S[2], W, W],
  [S[2], S[3], W, W],
  [S[3], S[4], C(0, 4, 380, 0, -72, 0), C(0, 4, 380, 0, -72, 0)],
  [S[4], S[5], C(-40, 6, 560, -40, -60, 0), C(-40, 6, 560, -40, -60, 0)],
  [S[5], S[6], C(0, 4, 520, 0, -60, 0), C(0, 4, 520, 0, -60, 0)],
  [S[6], S[7], C(0, 4, 640, 0, -80, 0), C(0, 4, 640, 0, -80, 0)],
  [S[7], S[8], C(-40, 6, 560, -40, -60, 0), C(-40, 6, 560, -40, -60, 0)],
  [S[8], S[9], C(0, 4, 640, 0, -60, 0), C(0, 4, 640, 0, -60, 0)],
  [S[9], END, W, W],
];
h.SH = SH;

h.label(S[1] + 0.3, S[2] - 0.05, 'Popular story', 'colours mean ingredients', '#8C7A3A', () => [0, MARK_Y, 31], -470, -120, 420);
h.label(S[2] + 0.3, S[3] - 0.05, 'Myth', 'not what the square means', '#B5452A', () => [0, MARK_Y, 31], 60, 120, 400);
h.label(S[3] + 0.3, S[4] - 0.05, 'Registration mark', 'printed on the tube', '#4A463F', () => [0, MARK_Y, 31], 60, -160, 440);
h.label(S[4] + 0.3, S[5] - 0.05, 'Light sensor', 'reads the square', '#5B67A8', () => SENS, 40, -190, 380);
h.label(S[6] + 0.3, S[7] - 0.05, 'Crimp and cut', 'lined up with the print', '#4A463F', () => [0, JAW_Y, 40], -470, 120, 440);
h.label(S[7] + 0.3, S[8] - 0.05, 'Machine sensor', 'not the paste', '#5B67A8', () => SENS, 40, -190, 380);
h.label(S[8] + 0.3, S[9] - 0.05, 'Wrong spot', 'seal lands off the print', '#B5452A', () => [0, -48, 40], -470, 140, 440);

h.finish(t => {
  // the tube slides up past the beam in section 5 (mark crosses beam height), otherwise rests at 0
  let y = 0;
  if (t >= S[5] && t < S[6]) y = 30 - 60 * seg(t, S[5], S[6]);
  tubeG.position.y = y;
  beam.visible = (t >= S[4] && t < S[5]) || (t >= S[7] && t < S[8]);
  const inS6 = t >= S[6] && t < S[7], inS8 = t >= S[8] && t < S[9];
  jawF.visible = jawB.visible = inS6 || inS8;
  if (inS6) { const z = 72 - 32 * ss(seg(t, S[6] + 0.3, S[6] + 1.5)); jawF.position.set(0, JAW_Y, z); jawB.position.set(0, JAW_Y, -z); }
  if (inS8) { const z = 72 - 32 * ss(seg(t, S[8] + 0.2, S[8] + 1.2)); jawF.position.set(0, -48, z); jawB.position.set(0, -48, -z); }
  h.bigHTML = '';
});
