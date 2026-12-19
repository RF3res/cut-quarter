// What the rods on a plane's wing are for — Color-Coded Mechanism, vertical 1080x1920. window.render(t) is a pure function of t.
import { stage, C, seg, ss, deg, PAL } from './harness.js';
const DUR = [3.638, 3.469, 3.892, 3.315, 4.254, 3.622, 3.385, 2.674, 4.418, 2.712];
const CHUNKS = [["Those little metal rods", "on a plane's wings", "aren't antennas."], ["They're static dischargers,", "also called static wicks."], ["In flight, the plane", "rubs through air", "and builds up", "static charge."], ["Rain, ice and dust", "particles add to", "the charge too."], ["The charge needs", "a way out, or it", "jumps off in", "unwanted ways."], ["Radios would pick up", "crackles and noise", "from the discharge."], ["The wick bleeds the", "charge off gradually", "from its sharp tip."], ["That gives a steady,", "controlled path into", "the air."], ["Less crackle on the", "radios, and clearer", "talk with air", "traffic control."], ["So the rods are", "there to keep the", "radio clear."]];
const h = stage({ DUR, CHUNKS, dwg: '014', title: 'WHAT ARE THOSE<br>WING RODS?' });
const { THREE, scene, mesh, S, END } = h;

// wing (from the side, slightly above), wick rods on its trailing edge
const WING_Y = 0, EDGE_Z = -30, WICK_X = [-90, -40, 10, 60];
mesh(new THREE.BoxGeometry(260, 10, 60), 'wing', PAL.dark, PAL.dark);
const wicks = WICK_X.map(x => { const r = mesh(new THREE.CylinderGeometry(2.5, 2.5, 34, 12), 'wick', PAL.ink, PAL.ink); r.rotation.x = Math.PI / 2; r.position.set(x, WING_Y, EDGE_Z - 17); return r; });
const TIP_Z = EDGE_Z - 34;

// charge particles spread over the wing; they build up in flight
const chargeMeshes = [];
for (let i = 0; i < 24; i++) { const x = -120 + ((i * 47) % 240), z = -26 + ((i * 29) % 52); const m = mesh(new THREE.SphereGeometry(3.5, 12, 10), 'charge', PAL.accent, PAL.accent); m.position.set(x, 10 + (i % 3) * 5, z); chargeMeshes.push(m); }

// the radio, its crackle marks, and a jagged spark from the wing to it
const RADIO = [150, -60, 0];
mesh(new THREE.BoxGeometry(60, 50, 30), 'radio', PAL.grey, PAL.grey).position.set(...RADIO);
mesh(new THREE.BoxGeometry(3, 40, 3), 'antenna', PAL.grey, PAL.grey).position.set(RADIO[0] + 12, RADIO[1] + 45, 0);
const crackle = [0, 1, 2].map(i => { const m = mesh(new THREE.BoxGeometry(6, 16, 6), 'crackle', PAL.accent, PAL.accent); m.position.set(115 + i * 12, -60 + (i % 2) * 14, 20); return m; });
const sparkPts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; sparkPts.push(new THREE.Vector3(30 + 90 * u, 14 + (i % 2 ? 22 : -10) * Math.sin(i * 2.1), -10 + 20 * Math.sin(i * 1.7) * (i % 2 ? 1 : 0.4) - 60 * u * 0.3 + 40 * (1 - u) * 0 - 0)); sparkPts[i].y = 14 + (i % 2 ? 26 : -8) * (0.5 + 0.5 * Math.sin(i * 2.3)) - 40 * u; }
const spark = new THREE.Line(new THREE.BufferGeometry().setFromPoints(sparkPts), new THREE.LineBasicMaterial({ color: '#E8472A' })); scene.add(spark);
spark.position.set(RADIO[0] - 150 + 0, RADIO[1] + 0, 0);

// bleed dots drifting off each wick tip, steadily
const bleed = [];
WICK_X.forEach((x, k) => { for (let j = 0; j < 3; j++) bleed.push({ x, k, j, m: mesh(new THREE.SphereGeometry(2.6, 10, 8), 'bleed', PAL.accent, PAL.accent) }); });

const SENS_NEAR = C(0, 30, 420, 10, 0, -45);
const W = C(-10, 28, 1150, 0, -10, 0);
const SH = [
  [S[0], S[1], W, W],
  [S[1], S[2], SENS_NEAR, SENS_NEAR],
  [S[2], S[3], W, W],
  [S[3], S[4], W, W],
  [S[4], S[5], C(20, 20, 800, 70, -30, -10), C(20, 20, 800, 70, -30, -10)],
  [S[5], S[6], C(40, 10, 600, 120, -50, 0), C(40, 10, 600, 120, -50, 0)],
  [S[6], S[7], SENS_NEAR, SENS_NEAR],
  [S[7], S[8], SENS_NEAR, SENS_NEAR],
  [S[8], S[9], C(40, 10, 600, 120, -50, 0), C(40, 10, 600, 120, -50, 0)],
  [S[9], END, W, W],
];
h.SH = SH;

h.label(S[1] + 0.3, S[2] - 0.05, 'Static dischargers', 'the rods are called wicks', '#4A463F', () => [10, 0, EDGE_Z - 17], -470, -190, 440);
h.label(S[3] + 0.3, S[4] - 0.05, 'Static charge', 'builds up in flight', '#B5452A', () => [-40, 10, 0], -470, 170, 400);
h.label(S[4] + 0.3, S[5] - 0.05, 'Unwanted jump', 'a spark to the radio', '#B5452A', () => [80, 0, 0], -470, -180, 400);
h.label(S[6] + 0.3, S[7] - 0.05, 'Sharp tip', 'bleeds charge off gradually', '#8C7A3A', () => [10, 0, TIP_Z], -470, 130, 440);
h.label(S[7] + 0.3, S[8] - 0.05, 'Steady path', 'controlled, into the air', '#8C7A3A', () => [10, 0, TIP_Z], 40, -190, 420);
h.label(S[8] + 0.3, S[9] - 0.05, 'Clear radio', 'less crackle, clearer talk', '#5B67A8', () => [RADIO[0], RADIO[1], 0], -470, 170, 420);

h.finish(t => {
  // charge builds through flight (sections 2-4), then bleeds away at the wick tips (sections 6-7)
  const n = t < S[2] ? 0 : t < S[4] ? Math.round(24 * ss(seg(t, S[2], S[3] + 0.4))) : t < S[5] ? 24 : 0;
  chargeMeshes.forEach((m, i) => { m.visible = i < n; });
  // spark: flickers in sections 4-5 only
  const flick = Math.floor(t * 8) % 2 === 0;
  spark.visible = (t >= S[4] && t < S[5] && flick);
  crackle.forEach(c => c.visible = (t >= S[4] && t < S[5] && flick) || (t >= S[5] && t < S[6] && !flick));
  bleed.forEach(({ x, j, m }) => {
    const on = t >= S[6] && t < S[8];
    m.visible = on;
    if (on) { const f = ((t - S[6]) * 0.35 + j / 3) % 1; m.position.set(x, 0, TIP_Z - 60 * f); }
  });
  h.bigHTML = '';
});
