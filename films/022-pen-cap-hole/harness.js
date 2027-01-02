// Shared stage for Cut Quarter films (Color-Coded Mechanism, vertical 1080x1920). A film imports stage() and supplies its scene and frame state.
import * as THREE from 'three';
import { makeOutline } from './film-outline.js';
THREE.ColorManagement.enabled = false;
export const W = innerWidth, H = innerHeight, PR = 1.5;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = u => u * u * (3 - 2 * u);
export const deg = d => d * Math.PI / 180;
export const PAL = { paper: '#F3F0EA', neutral: '#DDD8CF', ink: '#25282D', grey: '#7A756D', power: '#E6B94F', trans: '#79B09F', reg: '#8A97D4', accent: '#E8472A', dark: '#B9B3A8' };
export const C = (az, el, d, tx, ty, tz = 0) => ({ az, el, d, tx, ty, tz });

export function stage({ DUR, CHUNKS, title, dwg, stamp = "THAT'S WHY" }) {
  const S = []; { let t = 0.1; DUR.forEach(d => { S.push(t); t += d + 0.1; }); }
  const END = S[S.length - 1] + DUR[DUR.length - 1] + 0.35;
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(PR); renderer.setSize(W, H);
  renderer.setClearColor(new THREE.Color(PAL.paper), 1);
  document.getElementById('stage').appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, W / H, 1, 3000);
  const LIGHT = new THREE.Vector3(-0.45, 0.8, 0.9).normalize();
  const lightView = { value: new THREE.Vector3() };
  const VS = `varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(normalMatrix * normal); vec4 wp = modelMatrix * vec4(position, 1.); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
  const FS = `
    uniform vec3 colA, colB, Ld, O; uniform float R;
    varying vec3 vN; varying vec3 vW;
    vec3 cel(vec3 col, float d){
      float lit = smoothstep(0.02, 0.30, d);
      float deep = smoothstep(-0.55, -0.05, d);
      vec3 shade = col * vec3(.80, .80, .86) * mix(.90, 1., deep);
      vec3 c = mix(shade, col, lit);
      return mix(c, min(col * 1.04 + .015, vec3(1.)), smoothstep(.85, .97, d) * .6);
    }
    void main(){
      float dd = distance(vW, O);
      float k = 1. - smoothstep(R - .5, R + .5, dd);
      float rim = smoothstep(R - 5., R - .4, dd) * k;
      vec3 col = mix(colA, colB, k);
      col = mix(col, min(colB * 1.10 + .10, vec3(1.)), rim * .55);
      vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
      gl_FragColor = vec4(cel(col, dot(n, Ld)), 1.);
    }`;
  const dyeU = {};
  const dye = (g, hexB, hexA = PAL.neutral) => { if (!dyeU[g]) dyeU[g] = { colA: { value: new THREE.Color(hexA) }, colB: { value: new THREE.Color(hexB || hexA) }, O: { value: new THREE.Vector3() }, R: { value: -1 } }; return dyeU[g]; };
  const parts = [];
  const mesh = (geo, g, hexB, hexA = hexB, parent = scene) => {
    const u = dye(g, hexB, hexA);
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { ...u, Ld: lightView }, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide }));
    m.userData.nm = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });
    parent.add(m); parts.push(m); return m;
  };
  const setCol = (g, hex) => { const u = dyeU[g]; u.colA.value.set(hex); u.colB.value.set(hex); u.R.value = -1; };
  const cylY = (r, h, n = 32) => new THREE.CylinderGeometry(r, r, h, n);

  // overlay
  const ov = document.getElementById('ov'), svg = document.getElementById('lines');
  const mk = (css, html = '') => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;' + css; d.innerHTML = html; ov.appendChild(d); return d; };
  mk('left:70px;top:112px;width:940px;font-weight:700;font-size:90px;line-height:1.03;letter-spacing:-1px', title);
  const rule = mk('left:70px;top:372px;height:3px;background:#25282D;width:0');
  mk('left:70px;top:1796px;font-family:"Plex Mono";font-size:21px;letter-spacing:1px;color:#25282D;border:2px solid #25282D;padding:6px 12px', 'CUT QUARTER · DWG ' + dwg);
  const sub = mk('left:60px;width:900px;top:1368px;text-align:center;font-weight:800;font-size:76px;line-height:1.05;letter-spacing:.5px;color:#25282D;text-shadow:0 0 14px #F3F0EA,0 0 8px #F3F0EA,0 0 4px #F3F0EA');
  const stampEl = mk('left:630px;top:720px;white-space:nowrap;font-weight:900;font-size:42px;letter-spacing:3px;color:#E8472A;border:9px solid #E8472A;padding:6px 22px;opacity:0;transform-origin:50% 50%', stamp);
  const big = mk('left:70px;top:430px;width:940px;text-align:center;font-weight:800;font-size:96px;letter-spacing:-2px;color:#25282D;opacity:0');
  const LABELS = [];
  const label = (t0, t1, name, line, col, anchor, dx, dy, w = 430) => {
    const el = mk(`width:${w}px;opacity:0;background:rgba(243,240,234,.88);padding:8px 12px;box-sizing:border-box`, `<div style="font-weight:700;font-size:44px;line-height:1.05;color:${col}">${name}</div><div style="font-family:'Plex Mono';font-size:24px;letter-spacing:.5px;color:#4A463F;margin-top:4px">${line}</div>`);
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 9); dot.setAttribute('fill', col); svg.appendChild(dot);
    const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('stroke', col); ln.setAttribute('stroke-width', 3); svg.appendChild(ln);
    LABELS.push({ t0, t1, el, dot, ln, anchor, dx, dy, w });
  };
  const SUBS = []; CHUNKS.forEach((chunks, i) => {
    const tot = chunks.reduce((n, c) => n + c.split(' ').length, 0); let c = 0;
    chunks.forEach(ch => { const n = ch.split(' ').length; SUBS.push({ t: ch.replace(/[.,?]+$/, ''), a: S[i] + DUR[i] * c / tot, b: S[i] + DUR[i] * (c + n) / tot }); c += n; });
  });
  const scr = pt => { const v = new THREE.Vector3(pt[0], pt[1], pt[2]).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  const fade = (t, a, b, f = 0.25) => ss(seg(t, a, a + f)) * (1 - ss(seg(t, b - f, b)));

  const api = { S, END, THREE, scene, camera, lightView, parts, mesh, setCol, cylY, dye, PAL, label, SH: [], bigHTML: '', big };
  // camera: hard cuts between shots (SH rows: [tStart, tEnd, keyStart, keyEnd])
  const CK = ['az', 'el', 'd', 'tx', 'ty', 'tz'];
  api.camKey = t => {
    const SH = api.SH, sh = SH.find(x => t < x[1]) || SH[SH.length - 1], u = seg(t, sh[0], sh[1]), e = sh === SH[SH.length - 1] ? ss(u) : u * (2 - u) * 0.5 + u * 0.5;
    const o = {}; for (const f of CK) o[f] = sh[2][f] + (sh[3][f] - sh[2][f]) * e; return o;
  };
  api.SHOT_T = () => api.SH.map(x => x[0]).slice(1);
  api.setCamera = t => {
    const c = api.camKey(t), el = deg(c.el), az = deg(c.az);
    camera.position.set(c.tx + Math.sin(az) * c.d * Math.cos(el), c.ty + c.d * Math.sin(el), c.tz + Math.cos(az) * c.d * Math.cos(el));
    camera.up.set(0, 1, 0); camera.lookAt(c.tx, c.ty, c.tz); camera.setViewOffset(W, H, 0, 170, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    lightView.value.copy(LIGHT).transformDirection(camera.matrixWorldInverse);
  };
  let post = null;
  // update(t) sets the objects' state for time t and may set api.bigHTML. Call finish() after the scene is built.
  api.finish = update => {
    post = makeOutline(renderer, scene, camera, W * PR, H * PR, PAL, parts);
    api.update = update;
    window.render = t => api.frame(t);
    window.DUR = END; window.S = S; window.TEXTS = () => [];
    window.EV = SHOT_T_EV(api);
    api.frame(0);
    document.fonts.ready.then(() => { window.READY = true; });
  };
  api.frame = t => {
    api.update(t);
    api.setCamera(t);
    post.render();
    rule.style.width = (940 * ss(seg(t, 0.1, 1.0)) * (1 - ss(seg(t, END - 0.5, END)))) + 'px';
    for (const b of LABELS) {
      const a = fade(t, b.t0, b.t1, 0.1);
      b.el.style.opacity = a; b.dot.setAttribute('opacity', a); b.ln.setAttribute('opacity', a);
      if (a <= 0.001) continue;
      const [x, yy] = scr(b.anchor()); const bx = clamp(x + b.dx, 50, W - 50 - b.w), by = clamp(yy + b.dy, 420, 1180);
      b.el.style.left = bx + 'px'; b.el.style.top = by + 'px';
      b.dot.setAttribute('cx', x); b.dot.setAttribute('cy', yy);
      b.ln.setAttribute('x1', x); b.ln.setAttribute('y1', yy); b.ln.setAttribute('x2', bx + (x < bx + b.w / 2 ? 20 : b.w - 30)); b.ln.setAttribute('y2', by + (yy < by ? 10 : 60));
    }
    big.style.opacity = api.bigHTML ? 1 : 0; big.innerHTML = api.bigHTML;
    const sb = SUBS.find(x => t >= x.a && t < x.b);
    sub.textContent = sb ? sb.t.toUpperCase() : ''; sub.style.opacity = sb ? 1 : 0;
    const st = t < END - 0.45 ? ss(seg(t, S[S.length - 1] + 0.15, S[S.length - 1] + 0.35)) : 0;
    stampEl.style.opacity = st; stampEl.style.transform = `rotate(-9deg) scale(${1.5 - 0.5 * st})`;
  };
  return api;
}
function SHOT_T_EV(api) { return api.SHOT_T().map(t => ({ t: +t.toFixed(3), type: 'cut' })); }
