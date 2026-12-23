// Seeing inside the body. X-ray: the thickness of bone and flesh along every ray from the tube to the plate, measured on
// real bone models, and the Beer–Lambert law with the absorption tables of NIST. CT: projections of a slice of the chest and
// their filtered back-projection. MRI: spins that tip, turn and relax (Bloch), and the greys of a real brain. Ultrasound: echoes
// of a cut through a womb, from the sound resistance of each layer, with resolution and loss set by the frequency.
import { fmt, clamp, plot, label } from '../kit.js';
import { organ, person, table } from '../sim/props.js';
import { fieldOf } from '../sim/sculpt.js';

// Share taken out per centimetre at these photon energies (keV): soft tissue, bone, gold (NIST tables × density).
const KEV = [20, 30, 40, 50, 60, 80, 100, 150], TISSUE = [0.87, 0.402, 0.285, 0.24, 0.217, 0.193, 0.179, 0.158], BONE = [7.68, 2.556, 1.278, 0.814, 0.604, 0.428, 0.356, 0.284], GOLD = [1520, 531, 250, 140, 87.4, 42, 99.5, 36];
const mu = (list, e) => { let i = 0; while (i < KEV.length - 2 && e > KEV[i + 1]) i++; const f = Math.log(e / KEV[i]) / Math.log(KEV[i + 1] / KEV[i]); return list[i] * (list[i + 1] / list[i]) ** f; };
// Relaxation times in ms at 1.5 tesla and relative number of hydrogen nuclei.
const MAT = { grey: { name: 'Grey matter', T1: 950, T2: 100, n: 0.82 }, white: { name: 'White matter', T1: 580, T2: 85, n: 0.7 }, fluid: { name: 'Fluid', T1: 4000, T2: 2000, n: 1 } };
const signal = (m, te, tr) => m.n * (1 - Math.exp(-tr / m.T1)) * Math.exp(-te / m.T2);
// A slice through the chest: ellipses [x, y, half width, half height, turn, absorption compared with water, added on top of what is below].
const SLICE = [[0, 0, 0.92, 0.66, 0, 1], [0, 0, 0.86, 0.6, 0, 0.04], [-0.44, 0.02, 0.32, 0.45, 0.12, -0.76], [0.45, -0.02, 0.3, 0.43, -0.12, -0.76], [0.1, 0.17, 0.24, 0.2, 0.5, 0.05], [0.02, -0.38, 0.13, 0.11, 0, 0.95], [0.02, -0.53, 0.045, 0.09, 0, 0.9], [0, 0.55, 0.1, 0.03, 0, 0.9], [-0.79, 0.02, 0.028, 0.15, 0, 0.95], [0.79, 0.02, 0.028, 0.15, 0, 0.95], [-0.63, 0.4, 0.03, 0.12, 0.85, 0.95], [0.63, 0.4, 0.03, 0.12, -0.85, 0.95], [-0.63, -0.38, 0.03, 0.13, -0.85, 0.95], [0.63, -0.38, 0.03, 0.13, 0.85, 0.95], [-0.1, -0.24, 0.05, 0.05, 0, 0.1], [-0.52, 0.18, 0.055, 0.05, 0, 0.8]];
const SOUND = 1540; // m/s in soft tissue

export default {
  id: 'medical-imaging',
  label: 'An X-ray tube above a knee, thin rays through it, and the picture that they leave on a screen',
  shadow: 7,
  views: {
    home: { from: [0.6, 3.7, 11.2], at: [0.2, 2.1, 0] },
    limb: { from: [-1.7, 2.7, 6.2], at: [-1.95, 1.75, 0] },
    film: { from: [2.4, 2.8, 6.8], at: [2.35, 2.15, 0] },
    ct: { from: [0.4, 3.7, 11.4], at: [0.15, 1.95, 0] },
    slice: { from: [2.6, 2.8, 7], at: [2.5, 2.15, 0] },
    mri: { from: [0.3, 3.7, 12.2], at: [0.15, 2, 0] },
    spins: { from: [0.55, 3, 6.6], at: [0.45, 2.15, 0] },
    head: { from: [3.4, 2.9, 6.6], at: [3.05, 2.1, 0] },
    echo: { from: [0.2, 3.6, 11.4], at: [0.1, 1.95, 0] },
    womb: { from: [-1.6, 2.5, 7], at: [-1.85, 1.95, 0] },
    screen: { from: [2.6, 2.7, 6.6], at: [2.5, 2.15, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'xray', options: [{ value: 'xray', label: 'X-ray', view: 'home' }, { value: 'ct', label: 'CT scanner', view: 'ct' }, { value: 'mri', label: 'MRI', view: 'mri' }, { value: 'echo', label: 'Ultrasound', view: 'echo' }] },
    part: { label: 'Look at', value: 'knee', options: [{ value: 'knee', label: 'Knee' }, { value: 'chest', label: 'Chest' }, { value: 'hand', label: 'Hand with a ring' }], when: (p) => p.mode === 'xray' },
    kev: { label: 'Energy of the rays', min: 20, max: 150, step: 1, value: 60, unit: 'keV', when: (p) => p.mode === 'xray' },
    dose: { label: 'Rays for each dot of the picture', min: 20, max: 5000, step: 20, value: 4000, when: (p) => p.mode === 'xray' },
    turns: { label: 'Pictures from different sides', min: 4, max: 180, step: 1, value: 120, when: (p) => p.mode === 'ct' },
    sharp: { label: 'Sharpen each picture first', value: true, when: (p) => p.mode === 'ct' },
    te: { label: 'Wait before listening', min: 10, max: 200, step: 5, value: 100, unit: 'ms', when: (p) => p.mode === 'mri' },
    tr: { label: 'Wait before the next push', min: 200, max: 6000, step: 100, value: 4000, unit: 'ms', when: (p) => p.mode === 'mri' },
    field: { label: 'Big magnet on', value: true, when: (p) => p.mode === 'mri' },
    mhz: { label: 'Pitch of the sound', min: 1, max: 12, step: 0.5, value: 4, unit: 'million Hz', digits: 1, when: (p) => p.mode === 'echo' },
    gel: { label: 'Gel on the skin', value: true, when: (p) => p.mode === 'echo' },
  },
  actions: { shoot: { label: 'Take the X-ray', primary: true }, scan: 'Start the CT', push: 'Radio push', again: 'Start again' },
  readouts: { a: { xray: 'Picture of', ct: 'Picture of', mri: 'Magnet', echo: 'Sound' }, b: { xray: 'Rays', ct: 'Done so far', mri: 'Hydrogen', echo: 'Detail' }, c: { xray: 'Bone', ct: 'Dose', mri: 'Signal', echo: 'Echo' }, d: 'Result' },
  notes: {
    source: { title: 'X-ray tube', text: 'Electrons hit a metal disc in here, and X-rays fly out at the window below.' },
    limbNote: { title: 'Bone inside flesh', text: 'Bone holds calcium. Its atoms catch X-rays far better than those of water, carbon and oxygen.' },
    gantry: { title: 'Turning ring', text: 'Behind the cover the tube and the detectors race round, up to four times a second.' },
    spin: { title: 'Hydrogen nuclei', text: 'Each is a tiny magnet. Your body is full of them, mostly in water and fat.' },
    brainNote: { title: 'A real brain, cut open', text: 'Its greys are computed from the two waiting times.' },
    probe: { title: 'Probe', text: 'It clicks thousands of times a second and listens for the echoes in between.' },
    baby: { title: 'Child at 12 weeks', text: 'About as long as your thumb. It floats in water, which lets sound pass easily.' },
  },
  anchors: ['shadowSpot', 'plate', 'ray', 'ghost', 'sum', 'together', 'fluidSpot', 'magnetSpot', 'skullEcho', 'image', 'gelSpot'],
  chart: { height: 150, label: 'Absorption against energy, the scan data, the radio signal, or the echo' },

  build(s) {
    const { p } = s;
    s.ground(-0.13);
    const scenes = { xray: xray(s), ct: ct(s), mri: mri(s), echo: echo(s) };
    const run = (k, f) => () => { s.set('mode', k); scenes[k][f](); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, part: () => scenes.xray.start(), kev: () => scenes.xray.expose(), dose: () => scenes.xray.expose(), turns: () => scenes.ct.start(), sharp: () => scenes.ct.start(), te: () => scenes.mri.shade(), tr: () => scenes.mri.shade(), field: () => scenes.mri.shade() },
      act: { shoot: run('xray', 'shoot'), scan: run('ct', 'start'), push: run('mri', 'push'), again: () => scenes[p.mode].start() },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const dot = (ctx, x, y, col, r = 6) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };

/** Screen on a foot. px: size of the picture; .put(fn) paints it with an ImageData, .ctx for lines and shapes. */
function monitor(s, w, h, px, py) {
  const el = document.createElement('canvas'); el.width = px; el.height = py; const ctx = el.getContext('2d', { willReadFrequently: true }); ctx.fillStyle = '#0b0c0e'; ctx.fillRect(0, 0, px, py);
  const map = new s.THREE.CanvasTexture(el); map.colorSpace = s.THREE.SRGBColorSpace; const face = s.textured(new s.THREE.PlaneGeometry(w, h), map, { plain: true, cast: false, receive: false }); face.position.z = 0.062;
  const g = s.group(s.box(w + 0.16, h + 0.16, 0.12, 'black', { r: 0.035, rough: 0.4 }), face, s.box(w * 0.36, 0.05, 0.5, 'steel', { at: [0, -h / 2 - 0.5, 0.02], r: 0.02 }), s.box(0.16, 0.5, 0.07, 'steel', { at: [0, -h / 2 - 0.28, -0.05] }), s.ball(0.018, 'good', { at: [w / 2 - 0.05, -h / 2 - 0.045, 0.06], glow: 0.7 })); g.ctx = ctx; g.w = px; g.h = py; g.fresh = () => { map.needsUpdate = true; }; return g;
}

// ---------- 1. X-ray ----------

function xray(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(18), X = -2, PY = 0.62, SRC = new THREE.Vector3(X, 4.55, 0), GW = 150, GH = 180, W = 3.1, D = 2.6, V3 = THREE.Vector3;
  root.add(table(s, { w: 9.6, d: 4.2, h: 0.14, y: 0, name: 'wood' }));
  // Tube in its housing on a pillar with an arm; below it a table with the flat detector.
  const tube = s.group(s.capsule(0.27, 0.75, 'white', { rot: [0, 0, Math.PI / 2], rough: 0.35 }), s.cyl(0.2, 0.1, 'black', { at: [-0.6, 0, 0], rot: [0, 0, Math.PI / 2] }), s.box(0.44, 0.26, 0.4, '#d5d8d6', { at: [0, -0.31, 0], r: 0.04 }), s.box(0.26, 0.05, 0.24, 'black', { at: [0, -0.46, 0] })); tube.position.copy(SRC).add(new V3(0, 0.45, 0)); root.add(tube);
  root.add(s.box(0.22, 5.1, 0.22, 'zinc', { at: [X - 1.75, 2.5, -1.15], r: 0.03 }), s.box(0.6, 0.12, 0.6, 'iron', { at: [X - 1.75, 0.06, -1.15] }), s.box(0.14, 0.14, 1.25, 'zinc', { at: [X - 1.75, 5, -0.55] }), s.box(1.35, 0.14, 0.14, 'zinc', { at: [X - 1.1, 5, 0] }));
  root.add(s.box(W + 0.24, 0.12, D + 0.24, 'black', { at: [X, PY - 0.08, 0], r: 0.03, rough: 0.5 }), s.box(W, 0.02, D, '#4b5058', { at: [X, PY - 0.01, 0], r: 0, rough: 0.6 })); for (const x of [-1, 1]) for (const z of [-1, 1]) root.add(s.cyl(0.05, PY - 0.14, 'steel', { at: [X + x * 1.4, (PY - 0.14) / 2, z * 1.1] }));
  const scr = monitor(s, 2.3, 2.76, GW, GH); scr.position.set(2.45, 2.25, -0.1); scr.rotation.y = -0.1; root.add(scr); s.label('picture', () => root.visible && [2.45, 3.75, 0], { side: 'top', plain: true });
  // What lies on the detector: real bones, and flesh around them. unit: scene units per centimetre.
  const only = (...keep) => { const all = ['skull', 'jaw', 'spine', 'discs', 'ribs', 'ribCartilage', 'sternum', 'pelvis', ...['Left', 'Right'].flatMap((q) => ['clavicle', 'scapula', 'humerus', 'radius', 'ulna', 'hand', 'femur', 'patella', 'tibia', 'fibula', 'foot'].map((b) => b + q))]; return Object.fromEntries(all.map((k) => [k, keep.includes(k)])); };
  // Lying down, front up: the length of the body runs along x, its left side points to the reader.
  const DOWN = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(0, 0, 1), new V3(1, 0, 0), new V3(0, 1, 0))), lie = (g, y) => { g.quaternion.copy(DOWN); g.position.set(X, y, 0); root.add(g); return g; };
  const BODY = {
    knee: { size: 2.5, y: 1.42, name: 'Knee', make: () => organ(s, 'knee', { size: 2.5, parts: { meniscus: false, cruciates: false, collaterals: false, tendon: false } }), skin: (g, b) => { const x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2, w = (b.max.x - b.min.x) / 2; return [{ limb: [[x, b.max.y + 0.12, z - 0.02], [x, 0.15, z - 0.02]], r: [w * 1.36, w * 1.24] }, { limb: [[x, 0.15, z - 0.02], [x, b.min.y - 0.12, z - 0.1]], r: [w * 1.22, w * 1.12] }, { ball: [x, 0.18, b.max.z - 0.1], r: [w * 0.75, w * 0.8, w * 0.3] }, { ball: [x, b.max.y + 40.05, z], r: 40, cut: true, melt: 0.04 }, { ball: [x, b.min.y - 40.05, z], r: 40, cut: true, melt: 0.04 }]; } },
    chest: { size: 2.75, y: 1.5, name: 'Chest', make: () => organ(s, ['skeleton', 'lungs', 'heart'], { size: 2.75, parts: { ...Object.fromEntries(Object.entries(only('spine', 'ribs', 'sternum', 'clavicleLeft', 'clavicleRight', 'scapulaLeft', 'scapulaRight')).map(([k, v]) => [`skeleton.${k}`, v])), 'lungs.trachea': false, 'lungs.cartilage': false, 'lungs.bronchi': false } }), skin: (g, b) => { const h = b.max.y - b.min.y, w = b.max.x - b.min.x, z = (b.max.z + b.min.z) / 2; return [{ ball: [0, h * 0.12, z], r: [w * 0.5, h * 0.36, 0.52] }, { ball: [0, -h * 0.2, z], r: [w * 0.46, h * 0.36, 0.5] }, { limb: [[-w * 0.36, h * 0.3, z], [w * 0.36, h * 0.3, z]], r: 0.25 }, { limb: [[0, h * 0.3, z], [0, h * 0.5, z]], r: 0.24 }]; } },
    hand: { size: 2.2, y: 0.98, name: 'Hand', make: () => organ(s, 'skeleton', { size: 2.2, parts: only('handRight') }), skin: null },
  };
  const metal = s.ring(0.125, 0.026, 'gold', { seg: 40 }); metal.visible = false; root.add(metal);
  const shown = {}; let clock = 1, T = -1, maps = null, wanted = '', shot = 1, tone = [0, 3];
  /** Adds up how far each ray runs inside a closed skin: where it leaves minus where it enters. */
  function thick(mesh, out, unit) {
    const g = mesh.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count, v = [new V3(), new V3(), new V3()], q = [[], [], []]; mesh.updateWorldMatrix(true, false);
    const M = new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(mesh.matrixWorld);
    for (let t = 0; t < n; t += 3) {
      for (let k = 0; k < 3; k++) { v[k].fromBufferAttribute(P, I ? I.getX(t + k) : t + k).applyMatrix4(M); const f = (SRC.y - PY) / (SRC.y - v[k].y); q[k] = [((SRC.z + (v[k].z - SRC.z) * f) / D + 0.5) * GW, (0.5 - (SRC.x + (v[k].x - SRC.x) * f - X) / W) * GH, v[k].distanceTo(SRC)]; }
      const [a, b, c] = q, area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(area) < 1e-7) continue; const sg = area > 0 ? 1 : -1;
      const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)), x1 = Math.min(GW - 1, Math.floor(Math.max(a[0], b[0], c[0]) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.5)), y1 = Math.min(GH - 1, Math.floor(Math.max(a[1], b[1], c[1]) - 0.5));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area, w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area, w2 = 1 - w0 - w1; if (w0 < 0 || w1 < 0 || w2 < 0) continue; out[y * GW + x] += (sg * (w0 * a[2] + w1 * b[2] + w2 * c[2])) / unit; }
    }
    return out;
  }
  const clean = (m) => { const o = new Float32Array(m.length); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x, l = [m[i], x ? m[i - 1] : 0, x < GW - 1 ? m[i + 1] : 0, y ? m[i - GW] : 0, y < GH - 1 ? m[i + GW] : 0].map(Math.abs).sort((a, b) => a - b); o[i] = l[2]; } return o; }; // the middle of five: drops single wrong lines where bones touch
  function bring(key) {
    if (shown[key]) return shown[key]; const B = BODY[key], g = lie(B.make(), B.y); shown[key] = { g, ready: false, B };
    Promise.resolve(g.ready).then(() => {
      const o = shown[key]; g.updateWorldMatrix(true, true); const bones = Object.entries(g.parts).filter(([k, m]) => m.geometry.attributes.position.count > 5 && (key !== 'chest' || !k.includes('.') ) && !/lung|Upper|Middle|Lower|Ventricle|Atrium|septum|Valve|Muscles|aorta|pulmonary|vena|coronary|cardiac/i.test(k)).map(([, m]) => m), box = new THREE.Box3();
      for (const m of bones) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox); }
      let recipe; if (B.skin) recipe = B.skin(g, box); else { // hand: balls of flesh on spots spread evenly over the bones
        // It hangs half turned at the side of the body: lay it flat, its broad side down.
        let sx = 0, sz = 0, xx = 0, zz = 0, xz = 0, cnt = 0; for (const m of bones) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); sx += x; sz += z; xx += x * x; zz += z * z; xz += x * z; cnt++; } } sx /= cnt; sz /= cnt; const lean = 0.5 * Math.atan2(2 * (xz / cnt - sx * sz), xx / cnt - sx * sx - zz / cnt + sz * sz); g.quaternion.copy(DOWN).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), lean)).premultiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), Math.PI)); g.updateWorldMatrix(true, true); // fingers at the top of the picture
        const all = []; for (const m of bones) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i += 1) all.push([P.getX(i), P.getY(i), P.getZ(i)]); } const pick = [all[0]], far = all.map(() => 1e9); while (pick.length < 210) { let b = 0; all.forEach((q, i) => { const c = pick[pick.length - 1]; far[i] = Math.min(far[i], (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2); if (far[i] > far[b]) b = i; }); pick.push(all[b]); } recipe = pick.map((q) => ({ ball: q.map((x) => Number(x.toFixed(3))), r: 0.088 }));
        // The ring sits on the finger next to the little one.
        o.ring = true; }
      const flesh = s.sculpt(recipe, 'skin', { cell: key === 'hand' ? 0.05 : 0.075, melt: key === 'hand' ? 0.17 : 0.3, opacity: 0.24, cast: false, rough: 0.5 }); flesh.renderOrder = 4; g.add(flesh); o.flesh = flesh; o.bones = bones; o.lungs = key === 'chest' ? ['rightUpper', 'rightMiddle', 'rightLower', 'leftUpper', 'leftLower'].map((k) => g.parts[k]).filter(Boolean) : []; o.box = box;
      if (o.ring) { const at = g.localToWorld(new V3(0, box.min.y + (box.max.y - box.min.y) * 0.27, 0)); o.at = at; let near = 9, best = null; const P = new V3(); for (const m of bones) { const A = m.geometry.attributes.position; for (let i = 0; i < A.count; i++) { m.localToWorld(P.fromBufferAttribute(A, i)); const e = (P.x - at.x) ** 2 + (P.z - at.z) ** 2; if (e < near) { near = e; best = P.clone(); } } } o.at = best; }
      o.ready = true; if (wanted === key) measure(key); s.lab.redraw();
    });
    return shown[key];
  }
  function measure(key) {
    const o = shown[key]; if (!o?.ready) return; const unit = o.g.unit * 10, zero = () => new Float32Array(GW * GH); const vis = root.visible; root.visible = true; root.updateWorldMatrix(true, true);
    metal.visible = Boolean(o.ring); if (o.ring) { metal.position.copy(o.at); metal.rotation.set(0, Math.PI / 2, 0); metal.updateWorldMatrix(true, false); }
    const all = zero(); for (const m of o.bones) thick(m, all, unit); const bone = clean(all); // together, because the end of the thigh bone and its cartilage share one closed skin
    const lung = zero(); for (const m of o.lungs) { const one = clean(thick(m, zero(), unit)); for (let i = 0; i < one.length; i++) lung[i] += one[i]; }
    maps = { bone, lung, flesh: clean(thick(o.flesh, zero(), unit)), gold: o.ring ? thick(metal, zero(), unit).map(Math.abs) : zero(), noise: Float32Array.from({ length: GW * GH }, () => rand.gauss()) }; root.visible = vis; expose();
  }
  /** The picture: Beer and Lambert for every ray, then the grain that comes from counting single rays. */
  function expose() {
    if (!maps) return; const a = mu(TISSUE, p.kev), b = mu(BONE, p.kev) * 0.62, g = mu(GOLD, p.kev), N = p.dose, L = new Float32Array(GW * GH); let top = 0; // 0.62: most bone is a sponge, not solid
    for (let i = 0; i < L.length; i++) { const sum = Math.max(0, maps.flesh[i] - maps.bone[i] - maps.lung[i] * 0.72) * a + maps.bone[i] * b + maps.gold[i] * g, T1 = Math.exp(-sum), got = Math.max(0.35, N * T1 + Math.sqrt(N * T1) * maps.noise[i]); L[i] = -Math.log(got / N); if (maps.gold[i] < 0.01) top = Math.max(top, sum); }
    tone = [0, top * 0.98]; const img = scr.ctx.createImageData(GW, GH); for (let i = 0; i < L.length; i++) { const v = 255 * clamp(L[i] / tone[1], 0, 1) ** 1.25; img.data.set([v * 0.94 + 6, v * 0.97 + 6, Math.min(255, v + 10), 255], i * 4); } scr.ctx.putImageData(img, 0, 0);
    if (shot < 1) { scr.ctx.fillStyle = '#0b0c0e'; scr.ctx.fillRect(0, GH * shot, GW, GH); } scr.fresh();
  }
  const N = s.low ? 90 : 170, ray = s.many('ball', N, 'yellow', { r: 0.03, seg: 1, cast: false, plain: true }), line = s.many(new THREE.CylinderGeometry(0.006, 0.006, 1, 5), 26, 'yellow', { cast: false, opacity: 0.5 }), hit = s.many('ball', 40, 'orange', { r: 0.055, seg: 1, cast: false, plain: true }); root.add(ray.mesh, line.mesh, hit.mesh); const R = Array.from({ length: N }, () => ({ u: rand(), px: 0, py: 0, end: 1, ok: true })), H = Array.from({ length: 40 }, () => ({ k: 0, at: new V3() })), up = new V3(0, 1, 0), q = new THREE.Quaternion(), v = new V3(), end = new V3();
  const aim = (o) => { o.px = rand(); o.py = rand(); if (!maps) { o.end = 1; return; } const i = Math.min(GH - 1, Math.floor(o.py * GH)) * GW + Math.min(GW - 1, Math.floor(o.px * GW)), tb = maps.bone[i] * mu(BONE, p.kev) * 0.62 + maps.gold[i] * 60, tf = Math.max(0, maps.flesh[i] - maps.bone[i]) * mu(TISSUE, p.kev); o.ok = rand() < Math.exp(-tb - tf); o.end = o.ok ? 1 : (SRC.y - BODY[p.part].y + rand.range(-0.12, 0.16)) / (SRC.y - PY); }; const pos = (o, f, out) => out.set(SRC.x + (0.5 - o.py) * W * f, SRC.y + (PY - SRC.y) * f, SRC.z + (o.px - 0.5) * D * f);
  s.anchor('source', () => root.visible && [X + 0.45, 5.05, 0.25]); s.anchor('limbNote', () => root.visible && [X + 0.1, BODY[p.part].y + 0.3, 0.45]); s.anchor('plate', () => root.visible && [X + 1.2, PY + 0.02, 1.1]); s.anchor('ray', () => root.visible && [X + 0.28, 2.9, 0.3]); s.anchor('shadowSpot', () => root.visible && [2.4, p.part === 'knee' ? 2.95 : 2.35, 0.05]);
  return {
    root, expose,
    start() { wanted = p.part; for (const [k, o] of Object.entries(shown)) o.g.visible = k === p.part; metal.visible = false; maps = null; const o = bring(p.part); o.g.visible = true; shot = 1; if (o.ready) measure(p.part); },
    shoot() { shot = 0; T = 0; expose(); },
    chart(ctx, w, h, c) {
      const line2 = (l) => Array.from({ length: 66 }, (_, i) => [20 + i * 2, Math.min(3, mu(l, 20 + i * 2))]), { mx, my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 3, xmin: 20, xmax: 150, ymax: 3, series: [{ data: line2(BONE), color: c.hot, width: 2.8 }, { data: line2(TISSUE), color: c.cold, width: 2.8 }] }); label(ctx, 'taken out by each centimetre of bone', 130, 24, { color: c.hot, size: 12 }); label(ctx, 'and of flesh', 130, 40, { color: c.cold, size: 12 }); label(ctx, 'energy of the rays, 20 to 150 keV →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); dot(ctx, mx(p.kev), my(Math.min(3, mu(BONE, p.kev))), c.hot); dot(ctx, mx(p.kev), my(mu(TISSUE, p.kev)), c.cold); label(ctx, '3', 40, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 40, my(0) + 3, { color: c.muted, size: 11, align: 'right' });
    },
    update(dt) {
      if (wanted !== p.part || (!maps && shown[p.part]?.ready)) this.start(); if (shot < 1) { shot = Math.min(1, shot + dt * 0.45); expose(); } T += dt;
      R.forEach((o, i) => { o.u += dt * 0.85; if (o.u > o.end) { if (!o.ok && maps) { const h = H.find((x) => x.k <= 0); if (h) { h.k = 1; pos(o, o.end, h.at); } } o.u = rand() * 0.12; aim(o); } pos(o, o.u, v); ray.at(i, v.x, v.y, v.z, 1); }); ray.done();
      for (let i = 0; i < 26; i++) { const o = R[i], f = o.end; pos(o, 0.02, v); pos(o, f, end); const l = v.distanceTo(end); line.turn(i, (v.x + end.x) / 2, (v.y + end.y) / 2, (v.z + end.z) / 2, [1, l, 1], q.setFromUnitVectors(up, end.clone().sub(v).divideScalar(l))); } line.done(); H.forEach((o, i) => { if (o.k > 0) { o.k -= dt * 1.6; hit.at(i, o.at.x, o.at.y, o.at.z, o.k); } else hit.hide(i); }); hit.done();
      if ((clock += dt) < 0.2) return; clock = 0; const a = mu(TISSUE, p.kev), b = mu(BONE, p.kev) * 0.62, cm = p.part === 'chest' ? 20 : p.part === 'knee' ? 11 : 2, dose = p.part === 'chest' ? '0.014 mSv, like two days of natural radiation' : '0.001 mSv, like a few hours of natural radiation'; s.read('a', `${BODY[p.part].name}, rays of ${fmt(p.kev)} keV`); s.read('b', `Through ${cm} cm of flesh come ${fmt(Math.exp(-a * cm) * 100, Math.exp(-a * cm) < 0.1 ? 1 : 0)} of 100 rays. With 2 cm of bone in the way: ${fmt(Math.exp(-a * Math.max(0, cm - 2) - b * 2) * 100, 1)}`); s.read('c', `Takes out ${fmt(b / a, 1)} times as much as flesh, hard rim and spongy inside together`); s.read('d', p.dose < 200 ? 'Few rays: a grainy picture' : p.kev > 110 ? 'Little contrast: even bone lets most rays through' : p.kev < 32 ? 'Strong contrast, but most rays stay in the body' : `A usual picture gives ${dose}`);
    },
  };
}

// ---------- 2. CT ----------

function ct(s) {
  const { p, THREE } = s, root = s.add(s.group()), X = -2.15, Y = 1.95, G = 128, BINS = 150;
  root.add(s.box(9.8, 0.08, 4.4, '#cfd3d1', { at: [0, -0.06, 0], r: 0.02, rough: 0.5 }));
  // Scanner ring with a see-through front, the turning part inside, bed and patient.
  const shell = s.lathe([[0.98, 0.34], [0.9, 0.2], [0.88, 0], [0.9, -0.3], [1, -0.44], [1.72, -0.44], [1.86, -0.3], [1.88, 0], [1.86, 0.28], [1.74, 0.42]], 'white', { rough: 0.3, seg: 90 }), front = s.lathe([[0.98, 0.34], [1.35, 0.44], [1.74, 0.42]], 'white', { opacity: 0.2, seg: 90, cast: false }), gantry = s.group(shell, front); gantry.rotation.x = Math.PI / 2; gantry.position.set(X, Y, 0); root.add(gantry, s.box(3, 0.75, 0.86, 'white', { at: [X, 0.32, 0], r: 0.1, rough: 0.3 }), s.box(1.5, 0.05, 0.02, 'physics', { at: [X, 0.5, 0.44] }));
  const spin = s.group(s.ring(1.42, 0.05, 'steel', { seg: 90 }), s.box(0.5, 0.34, 0.4, 'copper', { at: [0, 1.36, 0], r: 0.05 }), s.box(0.16, 0.12, 0.2, 'black', { at: [0, 1.14, 0] }), s.mesh(new THREE.TorusGeometry(2.3, 0.09, 8, 40, 0.95).rotateZ(-Math.PI / 2 - 0.475).translate(0, 0.98, 0), 'physics')); for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + (i - 6) * 0.073; spin.add(s.box(0.14, 0.07, 0.24, 'zinc', { at: [Math.cos(a) * 2.24, 0.98 + Math.sin(a) * 2.24, 0], rot: [0, 0, a + Math.PI / 2] })); } spin.position.set(X, Y, 0.08); root.add(spin);
  const fan = new THREE.BufferGeometry(); { const P = [0, 1.1, 0]; for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + (i - 8) * 0.057; P.push(Math.cos(a) * 2.2, 0.98 + Math.sin(a) * 2.2, 0); } const I = []; for (let i = 1; i <= 16; i++) I.push(0, i, i + 1); fan.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); fan.setIndex(I); fan.computeVertexNormals(); } spin.add(s.mesh(fan, 'yellow', { side: 'double', opacity: 0.3, plain: true, cast: false }));
  const bed = s.group(s.box(0.95, 0.09, 4.1, '#3f4a58', { at: [0, 0, 0], r: 0.04, tex: 'leather' }), s.box(0.5, 0.95, 0.9, 'white', { at: [0, -0.52, 1.7], r: 0.06 })), guy = person(s, { h: 2.9, shirt: 'white', trousers: 'white', sleeves: 'long' }); guy.rotation.x = -Math.PI / 2; guy.position.set(0, 0.22, 1.95); guy.pose({ lArm: [0, 0, 0.1], rArm: [0, 0, -0.1] }); bed.add(guy); bed.position.set(X, Y - 0.62, 0.62); root.add(bed);
  const scr = monitor(s, 2.9, 2.18, G * 2, 192); scr.position.set(2.45, 2.2, -0.1); scr.rotation.y = -0.1; root.add(scr);
  // Projections of the ellipses are exact; the picture is summed up from them, one direction after the other.
  const project = (th) => { const out = new Float32Array(BINS), c = Math.cos(th), si = Math.sin(th); for (const [x, y, a, b, turn, m] of SLICE) { const t = th - turn, A2 = (a * Math.cos(t)) ** 2 + (b * Math.sin(t)) ** 2, s0 = x * c + y * si; for (let i = 0; i < BINS; i++) { const u = ((i + 0.5) / BINS) * 2.1 - 1.05 - s0; if (u * u < A2) out[i] += (2 * m * a * b * Math.sqrt(A2 - u * u)) / A2; } } return out; };
  const kernel = Float32Array.from({ length: BINS }, (_, n) => (n === 0 ? 0.25 : n % 2 ? -1 / (Math.PI * n) ** 2 : 0)), filter = (P) => { const out = new Float32Array(BINS); for (let i = 0; i < BINS; i++) { let v = 0; for (let j = 0; j < BINS; j++) v += P[j] * kernel[Math.abs(i - j)]; out[i] = v; } return out; };
  let sum = new Float32Array(G * G), done = 0, sino = [], clock = 1, goal = 0, slide = 0; const n = () => Math.round(p.turns), step = () => Math.PI / n();
  function add(k) {
    const th = k * step(), raw = project(th), P = p.sharp ? filter(raw) : raw, c = Math.cos(th), si = Math.sin(th); sino.push(raw); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const u = (((x + 0.5) / G) * 2.1 - 1.05) * c - (((y + 0.5) / G) * 2.1 - 1.05) * si, f = ((u + 1.05) / 2.1) * BINS - 0.5, i = Math.floor(f); if (i >= 0 && i < BINS - 1) sum[y * G + x] += P[i] + (P[i + 1] - P[i]) * (f - i); }
  }
  function paint() {
    const c = scr.ctx, k = done ? (p.sharp ? (Math.PI / done) * (BINS / 2.1) : 1 / done) : 0, img = c.createImageData(G, G), hi = p.sharp ? 2 : 1.35; c.fillStyle = '#0b0c0e'; c.fillRect(0, 0, scr.w, scr.h); for (let i = 0; i < G * G; i++) { const v = 255 * clamp(p.sharp ? (sum[i] * k + 0.15) / hi : (sum[i] * k) / hi, 0, 1); img.data.set([v, v, v, 255], i * 4); } c.putImageData(img, G - 8, 30);
    // Left: all measured shadows, one line for each direction.
    const h = 150, im2 = c.createImageData(BINS, Math.max(1, h)); for (let y = 0; y < h; y++) { const row = sino[Math.floor((y / h) * n())]; if (row) for (let x = 0; x < BINS; x++) { const v = 255 * clamp(row[x] / 1.9, 0, 1); im2.data.set([v, v * 0.92, v * 0.72, 255], (y * BINS + x) * 4); } } const off = paint.off ||= document.createElement('canvas'); off.width = BINS; off.height = h; off.getContext('2d').putImageData(im2, 0, 0); c.drawImage(off, 6, 22, 102, 150); c.fillStyle = '#9aa3ad'; c.fillRect(6, 22 + (done / n()) * 150, 102, 1); scr.fresh();
  }
  s.label('measured shadows', () => root.visible && [1.62, 3.45, 0], { side: 'top', plain: true }); s.label('computed slice', () => root.visible && [3.1, 3.45, 0], { side: 'top', plain: true });
  s.anchor('gantry', () => root.visible && [X + Math.cos(spin.rotation.z + 1.571) * 1.36, Y + Math.sin(spin.rotation.z + 1.571) * 1.36, 0.4]); s.anchor('sum', () => root.visible && [1.65, 2.3, 0]); s.anchor('ghost', () => root.visible && [3.05, 2.2, 0]);
  return {
    root,
    start() { sum = new Float32Array(G * G); sino = []; done = 0; goal = 0; slide = 0; paint(); },
    chart(ctx, w, h, c) { const row = sino[sino.length - 1]; plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 0, xmax: BINS, ymin: p.sharp ? -0.4 : 0, ymax: 2.1, series: row ? [{ data: Array.from(row), color: c.hot, width: 2.4 }, ...(p.sharp ? [{ data: Array.from(filter(row)).map((v) => v * 7), color: c.accent, width: 1.6 }] : [])] : [] }); label(ctx, 'shadow from this side', 54, 22, { color: c.hot, size: 12 }); if (p.sharp) label(ctx, 'the same, sharpened', 54, 38, { color: c.accent, size: 12 }); label(ctx, 'across the body →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); },
    update(dt) {
      slide += (1 - slide) * Math.min(1, dt * 1.2); bed.position.z = 0.62 + (1 - slide) * 1.1; const N = n(); if (done < N) { goal = Math.min(N, goal + (dt * N) / 7); let k = 0; while (done < goal && k < 5) { add(done); done += 1; k += 1; } if (k) paint(); } spin.rotation.z = done < N ? done * step() + 0 : spin.rotation.z + dt * 0.6;
      if ((clock += dt) < 0.2) return; clock = 0; s.read('a', 'One slice through the chest, seen from the feet'); s.read('b', `${done} of ${N} directions, one every ${fmt(180 / N, 1)}°`); s.read('c', '1 to 7 mSv: months to years of natural radiation'); s.read('d', done < N ? 'Adding up the shadows …' : N < 20 ? 'Too few sides: stripes everywhere' : !p.sharp ? 'Right places, but blurred' : 'Bones, lungs, heart and a spot in one lung');
    },
  };
}

// ---------- 3. MRI ----------

function mri(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(64), X = -3.05, Y = 1.75;
  root.add(s.box(10.4, 0.08, 4.4, '#cfd3d1', { at: [0, -0.06, 0], r: 0.02, rough: 0.5 }));
  // The scanner: a long tunnel with rounded lips, cut open at the front to show the coil in its cold tank.
  const cutR = { arc: Math.PI * 1.45, from: Math.PI * 1.08 }, hull = s.group(s.lathe([[0.72, 1.15], [0.8, 1.28], [1.05, 1.32], [1.4, 1.2], [1.5, 0.95], [1.5, -0.95], [1.4, -1.2], [1.05, -1.32], [0.8, -1.28], [0.72, -1.15], [0.72, 1.15]], 'white', { ...cutR, rough: 0.3, seg: 80 }), ...[-0.9, -0.55, -0.2, 0.2, 0.55, 0.9].map((y) => s.ring(1.18, 0.1, 'copper', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0], seg: 80 }))); for (const e of [0, 1]) { const a = cutR.from + e * cutR.arc, shape = new THREE.Shape([[0.74, -1.15], [1.05, -1.3], [1.4, -1.18], [1.48, -0.95], [1.48, 0.95], [1.4, 1.18], [1.05, 1.3], [0.74, 1.15]].map(([x, y]) => new THREE.Vector2(x, y))), m = s.mesh(new THREE.ShapeGeometry(shape), '#aebfca', { side: 'double', rough: 0.5 }); m.rotation.y = a - Math.PI / 2; hull.add(m); } hull.rotation.x = Math.PI / 2; hull.rotation.order = 'YXZ'; hull.rotation.y = 0.42; hull.position.set(X, Y, -0.25); root.add(hull);
  const base = s.box(2.2, 0.6, 1.9, 'white', { at: [X, 0.25, -0.25], r: 0.1, rot: [0, 0.42, 0], rough: 0.3 }), lie = s.group(s.box(0.8, 0.08, 3.6, '#3f4a58', { r: 0.03, tex: 'leather' })), guy = person(s, { h: 2.5, shirt: 'teal', trousers: 'white', sleeves: 'long' }); guy.rotation.x = -Math.PI / 2; guy.position.set(0, 0.16, 1.55); lie.add(guy); lie.position.set(X + 0.22, Y - 0.46, 0.35); lie.rotation.y = 0.42; root.add(base, lie);
  // A pinch of tissue: spins as small arrows, red ahead, blue behind.
  const C = [0.55, 2.1, 0], NX = 5, NY = 4, NZ = 3, N = NX * NY * NZ; for (const x of [-1, 1]) for (const y of [-1, 1]) root.add(s.cyl(0.011, 1.5, 'muted', { rot: [Math.PI / 2, 0, 0], at: [C[0] + x * 1.25, C[1] + y * 1.15, 0], cast: false, r: 0, seg: 8 })); for (const z of [-1, 1]) for (const k of [-1, 1]) root.add(s.cyl(0.011, 2.5, 'muted', { rot: [0, 0, Math.PI / 2], at: [C[0], C[1] + k * 1.15, z * 0.75], cast: false, r: 0, seg: 8 }), s.cyl(0.011, 2.3, 'muted', { at: [C[0] + k * 1.25, C[1], z * 0.75], cast: false, r: 0, seg: 8 })); for (const k of [-1, 1]) { const r = s.rope(1, 'muted', { r: 0.01, cast: false }); r.set([[X + 0.3, Y - 0.08, 0.1], [C[0] - 1.25, C[1] + k * 1.15, 0.75]]); root.add(r.bodies.mesh, r.joints.mesh); }
  const tip = THREE.mergeGeometries([new THREE.CylinderGeometry(0.03, 0.03, 0.14, 12).translate(0, 0.07, 0).toNonIndexed(), new THREE.ConeGeometry(0.075, 0.16, 16).translate(0, 0.2, 0).toNonIndexed()]), tail = new THREE.CylinderGeometry(0.03, 0.03, 0.18, 12).translate(0, -0.09, 0), heads = s.many(tip, N, 'red', { rough: 0.4 }), tails = s.many(tail, N, 'blue', { rough: 0.4 }), cores = s.many('ball', N, 'white', { r: 0.062, seg: 2 }); root.add(heads.mesh, tails.mesh, cores.mesh);
  // Every nucleus feels a slightly different field, so it turns a little faster or slower than the others.
  const S = Array.from({ length: N }, (_, i) => ({ at: [C[0] + ((i % NX) - 2) * 0.47, C[1] + ((Math.floor(i / NX) % NY) - 1.5) * 0.54, (Math.floor(i / 20) - 1) * 0.5], w: rand.gauss(), rnd: new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize(), tilt: Math.abs(rand.gauss()) * 0.13, ph0: rand() * 6.283 })), sumArrow = s.arrow('violet', { r: 0.06 }), field = s.arrow('physics', { r: 0.05 }); root.add(sumArrow, field); s.label('field of the big magnet', () => root.visible && field.visible && [C[0] - 1.5, C[1] + 1.15, 0.4], { side: 'top', plain: true }); s.label('all together', () => root.visible && sumArrow.visible && sumArrow.tip, { side: 'right', tone: 'violet' }); const waveIn = s.rope(60, 'warn', { r: 0.02, cast: false }); root.add(waveIn.bodies.mesh, waveIn.joints.mesh);
  // A real brain, cut open, whose greys follow the two waiting times.
  const brain = organ(s, 'brain', { size: 2.15, cut: 'z', at: 0.02 }); brain.position.set(3.45, 2.25, 0); brain.rotation.y = -0.12; root.add(brain, s.cyl(0.05, 0.9, 'steel', { at: [3.45, 0.75, -0.1] }), s.cyl(0.5, 0.08, 'black', { at: [3.45, 0.32, -0.1], seg: 48 }), s.box(1.4, 0.3, 0.9, 'white', { at: [3.45, 0.14, -0.1], r: 0.05 })); const KIND = { whiteMatter: 'white', corpusCallosum: 'white', brainStem: 'white', opticNerves: 'white', ventricles: 'fluid' }; let greyDone = false;
  const shade = () => { const all = Object.values(MAT).map((m) => signal(m, p.te, p.tr)), lo = Math.min(...all) * 0.6, hi = Math.max(...all), show = (k) => clamp((signal(MAT[k], p.te, p.tr) - lo) / (hi - lo), 0.03, 1) * (p.field ? 1 : 0.05); for (const [name, m] of Object.entries(brain.parts)) { const v = show(KIND[name] || 'grey'), c = new THREE.Color().setRGB(v, v, v, THREE.SRGBColorSpace); if (m.cap) { if (!m.cap.userData.plain) { m.cap.material = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: m.cap.material.polygonOffsetFactor, polygonOffsetUnits: m.cap.material.polygonOffsetUnits }); m.cap.userData.plain = true; } m.cap.material.color.copy(c); } } }; brain.ready?.then(() => { greyDone = true; shade(); s.lab.redraw(); });
  let ms = 0, tilt = 0, phase = 0, on = -1, auto = 0, clock = 1, data = [], mz = 1; const M = MAT.grey, U = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), q = new THREE.Quaternion(), sum = new THREE.Vector3();
  s.anchor('spin', () => root.visible && [S[22].at[0], S[22].at[1] + 0.05, 0.55]); s.anchor('together', () => root.visible && sumArrow.visible && sumArrow.tip); s.anchor('magnetSpot', () => root.visible && hull.localToWorld(new THREE.Vector3(1.18 * Math.sin(cutR.from + 0.02), 0.2, 1.18 * Math.cos(cutR.from + 0.02)))); s.anchor('brainNote', () => root.visible && [3.05, 2.6, 0.2]); s.anchor('fluidSpot', () => root.visible && [3.38, 2.42, 0.15]);
  return {
    root, shade() { if (greyDone) shade(); },
    start() { ms = 0; on = -1; tilt = 0; auto = 1.6; data = []; mz = 1; this.shade(); },
    push() { on = 0; ms = 0; data = []; if (!p.field) s.set('field', true); },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 0, xmax: 400, ymin: -1, ymax: 1.05, series: [{ data, color: c.violet || c.accent, width: 2 }] }); label(ctx, 'radio signal from the nuclei', 54, 22, { color: c.accent, size: 12 }); label(ctx, 'time after the push, 0 to 400 ms →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); ctx.strokeStyle = c.hot; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(mx(p.te), my(-1)); ctx.lineTo(mx(p.te), my(1)); ctx.stroke(); ctx.setLineDash([]); label(ctx, 'listen here', mx(p.te) + 6, my(-0.75), { color: c.hot, size: 11 });
      const T = Object.entries(MAT).map(([k, m]) => [m.name, signal(m, p.te, p.tr), k]); const tight = w < 520; T.forEach(([name, v], i) => { const x = w - (tight ? 96 : 210), y = (tight ? 72 : 26) + i * (tight ? 14 : 17); label(ctx, name, x, y + 4, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.accent; ctx.fillRect(x + 6, y - 4, (tight ? 80 : 150) * v, 8); });
    },
    update(dt, t) {
      const B = p.field; auto -= dt; if (on < 0 && auto < 0 && B) { on = 0; ms = 0; data = []; } field.set([C[0] - 1.5, C[1] - 1.1, 0.4], [C[0] - 1.5, C[1] + 1.1, 0.4]); field.visible = B; phase += dt * 5.2;
      // First 1.2 s: the radio wave tips them; then they turn together, drift apart and stand up again.
      let trans = 0; if (on >= 0) { on += dt; if (on < 1.2) tilt = (on / 1.2) * Math.PI / 2; else { ms += dt * (ms < 260 ? 42 : 300); trans = Math.exp(-ms / M.T2); mz = 1 - Math.exp(-ms / M.T1); if (ms > 2600) { on = -1; auto = 1.2; tilt = 0; } } } if (on < 0) mz = 1;
      sum.set(0, 0, 0); S.forEach((o, i) => {
        if (!B) d.copy(o.rnd).applyAxisAngle(U, Math.sin(t * 0.6 + o.ph0) * 0.6); else if (on < 0) d.set(Math.sin(o.tilt) * Math.cos(phase + o.ph0), Math.cos(o.tilt), Math.sin(o.tilt) * Math.sin(phase + o.ph0)); else { const a = on < 1.2 ? tilt : Math.acos(clamp(mz, 0, 1)), ph = phase + (on < 1.2 ? 0 : o.w * (ms / M.T2) * 1.35); d.set(Math.sin(a) * Math.cos(ph), Math.cos(a), Math.sin(a) * Math.sin(ph)); }
        sum.add(d); q.setFromUnitVectors(U, d); heads.turn(i, ...o.at, 1, q); tails.turn(i, ...o.at, 1, q); cores.at(i, ...o.at);
      }); heads.done(); tails.done(); cores.done(); sum.divideScalar(N); const show = B && sum.length() > 0.06; if (show) sumArrow.set([C[0], C[1] - 0.1, 0.95], [C[0] + sum.x * 1.25, C[1] - 0.1 + sum.y * 1.25, 0.95 + sum.z * 0.9]); sumArrow.visible = show;
      const sending = on >= 0 && on < 1.2; waveIn.show(sending); if (sending) waveIn.set(Array.from({ length: 61 }, (_, i) => [C[0] + 1.35 + (i / 60) * 0.55 - 1.4 * (1 - i / 60) * 0, C[1] - 0.9 + i * 0.03, 0.4 + Math.sin(i * 0.65 - t * 12) * 0.14])); if (on >= 1.2 && ms < 400) data.push([ms, trans * Math.cos(phase * 1.6)]); if (data.length > 900) data.shift();
      if ((clock += dt) < 0.15) return; clock = 0; s.read('a', B ? '1.5 tesla, thirty thousand times the field of the Earth' : 'Off: the nuclei point anywhere'); s.read('b', B ? 'Answers at 63.9 MHz, a radio wave' : 'No answer without a magnet'); s.read('c', B ? `Grey matter ${fmt(signal(MAT.grey, p.te, p.tr), 2)}, white ${fmt(signal(MAT.white, p.te, p.tr), 2)}, fluid ${fmt(signal(MAT.fluid, p.te, p.tr), 2)}` : 'None'); s.read('d', !B ? 'No order, no signal, no picture' : signal(MAT.fluid, p.te, p.tr) > signal(MAT.grey, p.te, p.tr) ? 'Fluid looks bright: good for finding swellings' : 'Fluid looks dark: good for seeing the shape');
    },
  };
}

// ---------- 4. ultrasound ---------- (1 unit = 3 cm)

function echo(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(20), X = -1.95, O = [X, 2.05], PROBE = [X, 3.62], W = 200, H = 170, BEAMS = 72, DEEP = 3.35, FAN = 0.66; // O: middle of the womb; fan: half its angle
  root.add(table(s, { w: 9.8, d: 4, h: 0.14, y: 0, name: 'wood' }));
  // The child, curled up, in clay: the same recipe gives the model and the echoes.
  const child = [{ ball: [-0.62, 0.2, 0], r: [0.42, 0.36, 0.35] }, { ball: [-0.33, 0.0, 0.0], r: [0.17, 0.16, 0.16] }, { ball: [-0.4, 0.42, 0], r: [0.06, 0.05, 0.055], melt: 0.05 }, { limb: [[-0.24, -0.1, 0], [0.42, -0.3, 0]], r: [0.27, 0.31] }, { ball: [0.12, -0.14, 0], r: [0.3, 0.27, 0.28] }, { limb: [[0.5, -0.24, 0.12], [0.62, 0.22, 0.16]], r: [0.15, 0.1] }, { limb: [[0.62, 0.22, 0.16], [0.95, -0.02, 0.14]], r: [0.09, 0.06] }, { limb: [[0.95, -0.02, 0.14], [1.04, 0.1, 0.14]], r: [0.06, 0.045] }, { limb: [[0.52, -0.28, -0.12], [0.78, 0.1, -0.16]], r: [0.15, 0.1] }, { limb: [[0.78, 0.1, -0.16], [1.02, -0.22, -0.14]], r: [0.09, 0.055] }, { limb: [[-0.08, 0.04, 0.18], [0.12, 0.3, 0.24]], r: [0.09, 0.065] }, { limb: [[0.12, 0.3, 0.24], [-0.14, 0.42, 0.18]], r: [0.06, 0.05] }, { ball: [-0.19, 0.44, 0.16], r: 0.062 }, { limb: [[-0.08, 0.04, -0.18], [0.16, 0.26, -0.2]], r: [0.085, 0.06] }];
  const baby = s.sculpt(child, 'skin', { cell: 0.045, melt: 0.13, rough: 0.5 }), POS = [O[0] + 0.02, O[1] - 0.18]; baby.position.set(POS[0], POS[1], 0.02); root.add(baby); const cord = s.tube([[POS[0] + 0.22, POS[1] + 0.02, 0.24], [POS[0] + 0.42, POS[1] + 0.42, 0.3], [POS[0] + 0.12, POS[1] + 0.7, 0.18], [POS[0] + 0.5, POS[1] + 0.82, 0.05], [POS[0] + 0.95, POS[1] + 0.68, -0.05]], 0.05, 'pink'); root.add(cord);
  // Layers of the belly as cut half-shells behind the child: skin, fat, muscle, wall of the womb, water.
  const EL = { skin: [2.02, 1.5, 0.06], fat: [1.95, 1.43, 0], muscle: [1.72, 1.24, -0.02], womb: [1.6, 1.13, -0.04], water: [1.42, 0.97, -0.05] }, oval = (a, b, n = 72) => Array.from({ length: n }, (_, i) => { const t = (i / n) * 6.2832; return [Math.cos(t) * a, Math.sin(t) * b * (Math.sin(t) > 0 ? 1 : 0.92)]; }), slab = (key, inner, name, opt) => { const [a, b] = EL[key], shape = new THREE.Shape(oval(a, b).map(([x, y]) => new THREE.Vector2(x, y))); if (inner) { const [c, d] = EL[inner]; shape.holes.push(new THREE.Path(oval(c, d).map(([x, y]) => new THREE.Vector2(x, y)))); } const m = s.mesh(new THREE.ExtrudeGeometry(shape, { depth: 1.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, -1.05), name, opt); m.position.set(O[0], O[1], 0); root.add(m); return m; };
  slab('skin', 'fat', 'skin', { rough: 0.5 }); slab('fat', 'muscle', 'fat', {}); slab('muscle', 'womb', 'muscle', {}); slab('womb', 'water', '#d98f92', {}); const back = s.mesh(new THREE.ShapeGeometry(new THREE.Shape(oval(EL.water[0], EL.water[1]).map(([x, y]) => new THREE.Vector2(x, y)))), '#e6b9b4', { rough: 0.6 }); back.position.set(O[0], O[1], -1); root.add(back); const juice = s.mesh(new THREE.ExtrudeGeometry(new THREE.Shape(oval(EL.water[0], EL.water[1]).map(([x, y]) => new THREE.Vector2(x, y))), { depth: 1, bevelEnabled: false }).translate(0, 0, -1), 'water', { opacity: 0.2, cast: false }); juice.position.set(O[0], O[1], 0); juice.renderOrder = 3; root.add(juice);
  root.add(s.box(2.6, 0.5, 1.3, 'darkwood', { at: [O[0], 0.22, -0.5], r: 0.05 }), s.box(2.2, 0.16, 1.1, 'darkwood', { at: [O[0], 0.52, -0.5], r: 0.04 }));
  // Probe with its cable and a dab of gel.
  const wand = s.group(s.loft([{ at: [0, 0, 0], r: [0.44, 0.16] }, { at: [0, 0.16, 0], r: [0.43, 0.17] }, { at: [0, 0.42, 0], r: [0.24, 0.15] }, { at: [0, 0.95, 0], r: [0.17, 0.14] }, { at: [0, 1.18, 0], r: [0.08, 0.08] }], 'white', { power: 2.6, rough: 0.35 }), s.loft([{ at: [0, -0.05, 0], r: [0.4, 0.13] }, { at: [0, 0.02, 0], r: [0.44, 0.16] }], '#3f4a58', { power: 2.6 }), s.tube([[0, 1.15, 0], [0.05, 1.5, 0.05], [0.6, 1.65, -0.2], [0.9, 0.9, -1.2]], 0.035, 'black')); wand.position.set(PROBE[0], PROBE[1], -0.35); root.add(wand); const gel = s.sculpt([{ ball: [0, 0, 0], r: [0.5, 0.07, 0.24] }, { ball: [0.36, -0.02, 0.1], r: [0.18, 0.06, 0.14] }], 'sky', { cell: 0.035, opacity: 0.7, rough: 0.1 }); gel.position.set(PROBE[0], PROBE[1] - 0.06, -0.33); root.add(gel);
  const scr = monitor(s, 2.95, 2.5, W, H); scr.position.set(2.5, 2.2, -0.1); scr.rotation.y = -0.1; root.add(scr);
  // Clicks of sound: arcs that run down; at every border a part comes back.
  const down = Array.from({ length: 3 }, () => s.ring(1, 0.012, 'physics', { arc: FAN * 2, cast: false, seg: 40 })), upw = Array.from({ length: 4 }, () => s.ring(1, 0.01, 'hot', { arc: 0.7, cast: false, seg: 24 })); [...down, ...upw].forEach((m) => { m.material = m.material.clone(); m.material.transparent = true; root.add(m); }); const beamLine = s.rope(1, 'physics', { r: 0.008, cast: false }); root.add(beamLine.bodies.mesh, beamLine.joints.mesh);
  // ----- what sound meets: resistance (10⁶ rayl) and loss (dB per cm and MHz) -----
  const Z = { air: 0.0004, gel: 1.5, skin: 1.62, fat: 1.38, muscle: 1.7, womb: 1.66, water: 1.52, body: 1.63, bone: 5.2 }, LOSS = { skin: 0.6, fat: 0.55, muscle: 0.7, womb: 0.6, water: 0.01, body: 0.5, bone: 6 }, GRAIN = { skin: 0.3, fat: 0.16, muscle: 0.2, womb: 0.26, water: 0, body: 0.17, bone: 0.05 }, clay = fieldOf(child, 0.13), skull = fieldOf([{ ball: [-0.62, 0.2, 0], r: [0.385, 0.325, 0.32] }]), spine = fieldOf([{ limb: [[-0.3, -0.24, 0], [0.42, -0.5, 0]], r: 0.035 }]), thigh = fieldOf([{ limb: [[0.52, -0.2, 0.05], [0.61, 0.17, 0.05]], r: 0.03 }]);
  const inOval = (key, x, y) => { const [a, b] = EL[key], k = y > 0 ? 1 : 0.92; return (x / a) ** 2 + (y / (b * k)) ** 2 < 1; };
  const what = (wx, wy, kick) => { const x = wx - O[0], y = wy - O[1]; if (!inOval('skin', x, y)) return 'air'; if (!inOval('fat', x, y)) return 'skin'; if (!inOval('muscle', x, y)) return 'fat'; if (!inOval('womb', x, y)) return 'muscle'; if (!inOval('water', x, y)) return 'womb'; const bx = wx - POS[0], by = wy - POS[1] - kick, d = clay(bx, by, 0); if (d > 0) return 'water'; const k = skull(bx, by, 0); if (Math.abs(k) < 0.028 || spine(bx, by, 0) < 0 || thigh(bx, by, 0) < 0) return 'bone'; return 'body'; };
  const DEPTHS = 190, field = Array.from({ length: BEAMS }, () => new Float32Array(DEPTHS)), grain = Float32Array.from({ length: BEAMS * DEPTHS }, () => Math.abs(rand.gauss())); let beam = 0, clock = 1, kick = 0, last = new Float32Array(DEPTHS), phase = 0, lastKey = '';
  /** One line of the picture: the click runs down, loses strength, and every change of resistance sends back a part. */
  function listen(b) {
    const a = ((b + 0.5) / BEAMS - 0.5) * 2 * FAN, dx = Math.sin(a), dy = -Math.cos(a), out = field[b]; let amp = p.gel ? 1 : 0.0006, prev = p.gel ? 'gel' : 'skin', dB = 0; const cm = (DEEP / DEPTHS) * 3;
    for (let i = 0; i < DEPTHS; i++) {
      const r = 0.02 + (i / DEPTHS) * DEEP, m = what(PROBE[0] + dx * (r + 0.02), PROBE[1] - 0.09 + dy * (r + 0.02), kick); if (m === 'air') { out[i] = i < 4 ? amp * 0.4 : 0; if (i > 6) { for (let j = i; j < DEPTHS; j++) out[j] = 0; break; } continue; }
      dB += 2 * LOSS[m] * p.mhz * cm; const left = amp * 10 ** (-dB / 20), R = ((Z[m] - Z[prev]) / (Z[m] + Z[prev])) ** 2; let e = GRAIN[m] * grain[b * DEPTHS + i] * 0.11 * left; if (m !== prev) { e += Math.sqrt(R) * left * 0.9; amp *= 1 - Math.sqrt(R) * 0.75; } out[i] = e; prev = m;
    }
    // Long waves blur: along the beam by the length of the click, across it by wavelength × depth ÷ width of the probe.
    return out;
  }
  // Where every dot of the screen lies in the fan: line of sight, depth and distance (worked out once).
  const map = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const ux = ((x + 0.5) / W - 0.5) * 3.9, uy = ((y + 0.5) / H) * (DEEP + 0.12) - 0.06, r = Math.hypot(ux, uy), a = Math.atan2(ux, uy); if (Math.abs(a) < FAN && r < DEEP && r > 0.02) map.push([(y * W + x) * 4, (a / (2 * FAN) + 0.5) * BEAMS - 0.5, Math.floor((r / DEEP) * DEPTHS), r]); }
  const img = scr.ctx.createImageData(W, H); for (let i = 0; i < W * H; i++) img.data.set([8, 9, 11, 255], i * 4); let half = 0;
  function paint(all = false) { // every second dot at a time, so that no single frame has much to do
    const lam = SOUND / (p.mhz * 1e6) * 100 / 3, long = Math.min(4, Math.round((lam * 1.5) / (DEEP / DEPTHS))), top = Math.sqrt(long + 1); half = 1 - half; // lam: wavelength in units
    for (let q = all ? 0 : half; q < map.length; q += all ? 1 : 2) {
      const [at, f, i, r] = map[q], wide = Math.min(5, ((lam * r) / 0.75 / (r * 2 * FAN + 0.02)) * BEAMS * 0.9 + 0.35), n = Math.ceil(wide); let v = 0, w = 0;
      for (let j = -n; j <= n; j++) { const b = Math.round(f + j); if (b < 0 || b >= BEAMS) continue; const g = Math.exp(-((b - f) ** 2) / (0.6 * wide * wide)), F = field[b]; let e = 0; for (let k = -(long >> 1); k <= long >> 1; k++) e += F[clamp(i + k, 0, DEPTHS - 1)]; v += (g * e) / top; w += g; }
      v = clamp((20 * Math.log10((w ? v / w : 0) + 1e-6) + 62 + r * 3.6) / 54, 0, 1) * 0.94 + 0.05; // later echoes are amplified, as in every real machine
      img.data[at] = v * 245 + 8; img.data[at + 1] = v * 240 + 9; img.data[at + 2] = v * 224 + 11;
    }
    scr.ctx.putImageData(img, 0, 0); scr.fresh();
  }
  const px = (ux, uy) => { const local = new THREE.Vector3((ux / 3.9) * 2.95, 1.25 - ((uy + 0.06) / (DEEP + 0.12)) * 2.5, 0.1); return scr.localToWorld(local); };
  s.anchor('probe', () => root.visible && [PROBE[0] + 0.12, PROBE[1] + 0.55, -0.2]); s.anchor('baby', () => root.visible && [POS[0] - 0.55, POS[1] + 0.3, 0.32]); s.anchor('gelSpot', () => root.visible && [PROBE[0] - 0.4, PROBE[1] - 0.05, -0.1]); s.anchor('skullEcho', () => root.visible && px(POS[0] - 0.62 - PROBE[0], PROBE[1] - 0.09 - (POS[1] + 0.52 + kick))); s.anchor('image', () => root.visible && px(0.25, 2)); s.label('echoes on the screen', () => root.visible && [2.5, 3.6, 0], { side: 'top', plain: true });
  return {
    root,
    start() { for (let b = 0; b < BEAMS; b++) listen(b); paint(true); },
    chart(ctx, w, h, c) {
      const row = Array.from(last).map((v, i) => [(i / DEPTHS) * DEEP * 3, clamp((20 * Math.log10(v + 1e-6) + 70) / 70, 0, 1)]), { mx } = plot(ctx, { x: 46, y: 12, w: w - 64, h: h - 38, c, grid: 2, xmin: 0, xmax: DEEP * 3, ymax: 1.05, series: [{ data: row, color: c.accent, width: 1.8 }] }); label(ctx, 'echo along the middle line', 54, 22, { color: c.accent, size: 12 }); const tight = w < 520; label(ctx, tight ? 'depth →' : 'depth, 0 to 10 cm →', w - 18, h - 8, { color: c.muted, size: 11, align: 'right' }); for (const cm of tight ? [2, 5] : [2, 4, 6]) label(ctx, `${cm} cm: ${fmt((2 * cm * 1e4) / SOUND)} µs`, mx(cm), h - 8, { color: c.muted, size: 11, align: 'center' });
    },
    update(dt, t) {
      phase += dt; kick = 0.035 * Math.sin(t * 1.4) + 0.03 * Math.max(0, Math.sin(t * 0.6)) ** 8; baby.position.y = POS[1] + kick; cord.position.y = kick * 0.6; gel.visible = p.gel; wand.position.y = PROBE[1] + (p.gel ? 0 : 0.03);
      const n = 6; for (let i = 0; i < n; i++) { listen(beam); if (beam === BEAMS >> 1) last = Float32Array.from(field[beam]); beam = (beam + 1) % BEAMS; } const key = `${p.mhz}|${p.gel}`; if (beam < n || key !== lastKey) { lastKey = key; paint(); }
      const a = ((beam + 0.5) / BEAMS - 0.5) * 2 * FAN; beamLine.set([[PROBE[0], PROBE[1] - 0.09, 0.42], [PROBE[0] + Math.sin(a) * DEEP * 0.92, PROBE[1] - 0.09 - Math.cos(a) * DEEP * 0.92, 0.42]]);
      const f0 = (phase * 0.42) % 1; down.forEach((m, i) => { const r = f0 * DEEP * 0.95 - i * (0.05 + 0.32 / p.mhz); m.visible = r > 0.12 && r < 2.6 && p.gel; if (!m.visible) return; m.scale.setScalar(r); m.position.set(PROBE[0], PROBE[1] - 0.09, 0.45); m.rotation.z = -Math.PI / 2 - FAN; m.material.opacity = 0.85 * (1 - f0 * 0.75); });
      // Echoes start where the click crosses a border.
      const HIT = [[1.06, 0], [1.98, -0.62], [2.55, 0.3], [2.9, -0.1]]; upw.forEach((m, i) => { const [depth, x] = HIT[i], since = f0 * DEEP * 0.95 - depth; m.visible = since > 0.03 && since < 1.3 && p.gel; if (!m.visible) return; m.scale.setScalar(0.12 + since); m.position.set(PROBE[0] + x, PROBE[1] - 0.09 - depth + 0.05, 0.46); m.rotation.z = Math.PI / 2 - 0.35 - x * 0.25; m.material.opacity = 0.8 * (1 - since / 1.3); });
      if ((clock += dt) < 0.2) return; clock = 0; const mm = SOUND / (p.mhz * 1e6) * 1000; s.read('a', `${fmt(p.mhz, 1)} million Hz, ${fmt(p.mhz * 1e6 / 20000)} times higher than we can hear`); s.read('b', `Waves of ${fmt(mm, 2)} mm: smaller things blur`); s.read('c', `From 6 cm deep: back after ${fmt((0.12 / SOUND) * 1e6)} millionths of a second`); s.read('d', !p.gel ? 'Air under the probe throws 99.9 % back: no picture' : p.mhz > 8 ? 'Fine detail near the skin, darkness further down' : p.mhz < 2.5 ? 'Reaches deep, but blurred' : 'Head, back and legs can be measured');
    },
  };
}
