// Why a jet engine has a spiral on its spinner — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import { stage, C, seg, ss, deg, PAL } from './harness.js';
const DUR = [4.062, 2.192, 3.834, 3.722, 3.161, 4.019, 2.436, 3.382, 4.037, 2.169];
const CHUNKS = [["That spiral on a jet", "engine isn't decoration.", "It's a warning."], ["Look at the cone", "in the middle of the fan."], ["When the engine starts,", "the blades blur", "until they're hard to see."], ["The spiral is painted", "on the spinner,", "so it turns with the fan."], ["Turning, it becomes", "a moving swirl", "that's easy to spot."], ["One glance tells", "ground crew:", "this engine is running.", "Stay clear."], ["Some think it", "scares birds.", "That's a myth."], ["Its real job is", "keeping people safe", "near the engine."], ["The blades are", "too fast to see,", "so the spiral does", "the signalling."], ["That's why there's", "a spiral on the engine."]];
const h = stage({ DUR, CHUNKS, dwg: '009', title: 'WHY IS THERE<br>A SPIRAL HERE?' });
const { THREE, scene, mesh, cylY, S, END } = h;

// the engine: a nacelle ring along z, centred at y = 50
const ENG_Y = 50;
const nac = mesh(new THREE.CylinderGeometry(40, 40, 120, 48, 1, true), 'nacelle', '#D9D4CA', '#D9D4CA');
nac.rotation.x = Math.PI / 2; nac.position.set(0, ENG_Y, 0);
const inlet = mesh(new THREE.TorusGeometry(40, 2.4, 12, 64), 'lip', PAL.reg, PAL.reg); inlet.position.set(0, ENG_Y, 60);
// spinner group: cone + spiral, spins about z
const spinG = new THREE.Group(); spinG.position.set(0, ENG_Y, 0); scene.add(spinG);
const cone = mesh(new THREE.ConeGeometry(14, 30, 48), 'cone', PAL.reg, PAL.reg, spinG); cone.rotation.x = Math.PI / 2; cone.position.set(0, 0, 70);
const helix = []; for (let i = 0; i <= 120; i++) { const s = i / 120, r = 14 * (1 - s) + 0.9, th = 3 * 2 * Math.PI * s; helix.push(new THREE.Vector3(r * Math.cos(th), r * Math.sin(th), 55 + 30 * s)); }
const spiral = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix, false, 'centripetal'), 240, 1.4, 8, false), 'spiral', PAL.accent, PAL.accent, spinG);
// fan: blades (visible at rest) and a grey disc (the blur while it spins)
const fanG = new THREE.Group(); fanG.position.set(0, ENG_Y, 45); scene.add(fanG);
const blades = [];
for (let i = 0; i < 16; i++) { const b = mesh(new THREE.BoxGeometry(30, 3, 2.5), 'blade', '#C9C4BA', '#C9C4BA', fanG); b.position.set(16, 0, 0); b.rotation.z = i * Math.PI * 2 / 16; blades.push(b); }
// blades are placed in the fan plane with a hub; rotate each around the centre
blades.forEach(b => { const a = b.rotation.z; b.rotation.z = 0; const g = new THREE.Group(); g.rotation.z = a; fanG.remove(b); g.add(b); fanG.add(g); });
const disc = mesh(cylY(38, 0.6, 48), 'disc', '#B8B2A6', '#B8B2A6', fanG); disc.rotation.x = Math.PI / 2;
const hub = mesh(new THREE.SphereGeometry(5, 24, 16), 'hub', PAL.grey, PAL.grey, fanG);
// ground and the ground crew figure
mesh(new THREE.BoxGeometry(520, 20, 420), 'ground', '#B9B2A6', '#B9B2A6').position.set(0, -10, 0);
const crew = new THREE.Group(); scene.add(crew);
mesh(cylY(6, 26, 20), 'crew', PAL.trans, PAL.trans, crew).position.set(0, 13, 0);
mesh(new THREE.SphereGeometry(7, 20, 14), 'crewhead', PAL.trans, PAL.trans, crew).position.set(0, 32, 0);
const CREW_Z = 40;

const SH = [
  [S[0], S[1], C(-30, 18, 520, 0, 50, 0), C(-22, 16, 500, 0, 50, 0)],
  [S[1], S[2], C(10, 6, 150, 0, 50, 70), C(6, 6, 140, 0, 50, 70)],
  [S[2], S[3], C(80, 10, 260, 0, 50, 40), C(70, 10, 250, 0, 50, 40)],
  [S[3], S[4], C(-15, 8, 100, 0, 50, 75), C(-10, 8, 95, 0, 50, 75)],
  [S[4], S[5], C(0, 0, 130, 0, 50, 80), C(0, 0, 120, 0, 50, 80)],
  [S[5], S[6], C(-50, 10, 330, -60, 40, 20), C(-40, 10, 320, -80, 40, 20)],
  [S[6], S[7], C(60, 20, 300, -60, 50, 20), C(50, 20, 290, -60, 50, 20)],
  [S[7], S[8], C(70, 14, 420, 0, 50, 0), C(80, 14, 430, 0, 50, 0)],
  [S[8], S[9], C(-10, 4, 160, 0, 50, 40), C(-8, 4, 150, 0, 50, 40)],
  [S[9], END, C(-30, 18, 520, 0, 50, 0), C(-30, 18, 520, 0, 50, 0)],
];
h.SH = SH;
// spin windows: the spinner turns in sections 2, 3, 4 and 8 (phase is 0 at the start and the end)
const SPIN = [[2, 2.2], [3, 1.6], [4, 0.9], [8, 2.6]];
const spinPhase = t => { for (const [k, w] of SPIN) { const a = S[k], b = k === 9 ? END : S[k + 1]; if (t >= a && t < b) return w * 2 * Math.PI * (t - a) * 1.0; } return 0; };
const spinning = t => SPIN.some(([k]) => t >= S[k] && t < S[k + 1]);
const crewVis = t => t >= S[5] && t < S[7];

h.label(S[1] + 0.3, S[2] - 0.05, 'Spinner', 'the cone in front of the fan', '#5B67A8', () => [0, ENG_Y, 84], -470, -160, 400);
h.label(S[3] + 0.3, S[4] - 0.05, 'Warning spiral', 'painted on, turns with the fan', '#B5452A', () => [0, ENG_Y, 84], -470, 120, 440);

h.finish(t => {
  const ph = spinPhase(t);
  spinG.rotation.z = ph; fanG.rotation.z = ph;
  const sp = spinning(t);
  disc.visible = sp && (t < S[3] || t >= S[8]); blades.forEach(b => b.visible = !disc.visible);
  crew.visible = crewVis(t);
  crew.position.set(-100 - 40 * seg(t, S[5], S[6]), 0, CREW_Z * 0);
  h.bigHTML = '';
});
