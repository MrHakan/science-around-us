// Real organs: small copies of open anatomical atlases (assets/mesh, made by scripts/assets/organs.mjs).
//
//   const heart = organ(s, 'heart', { size: 3, cut: 'z', parts: { aorta: 'red', cardiacVeins: false } });
//   s.add(heart, 0, 2, 0);  s.anchor('valve', heart.spot('mitralValve'));
//   const gut = organ(s, ['esophagus', 'stomach', 'liver', 'smallIntestine', 'largeIntestine'], { size: 5 });   each in its place in the body
//
// As in a mirror, the left side of the body is on the right of the picture (+x); +y is up, +z is the front.
import * as THREE from '../../vendor/three.js';

const HOME = new URL('../../../assets/mesh/', import.meta.url);

// ---------- colours ----------

// Tissue colours [light theme, dark theme]; blood with oxygen is red, without it blue, as in every atlas.
const TISSUE = {
  heart: ['#a2413a', '#b04e46'], atrium: ['#b45a50', '#bf665c'], artery: ['#bb3a33', '#cc4f47'], vein: ['#486c98', '#5d81ad'], valve: ['#ecd9c2', '#dccab4'],
  lungA: ['#d8958c', '#cf8c84'], lungB: ['#cf877f', '#c57e77'], lungC: ['#e0a39a', '#d79a92'], airway: ['#dcb7a2', '#d0ab97'], gristle: ['#e9e5d8', '#d6d1c2'], gristleB: ['#dcd9cc', '#c8c4b6'],
  cortex: ['#d9b1a2', '#cfa696'], cortexB: ['#d2a797', '#c79c8c'], white: ['#f0e8da', '#ddd4c4'], hindbrain: ['#c6917f', '#bd8877'], stem: ['#e2c9b0', '#d2b9a1'], core: ['#b98577', '#b07c6f'], coreB: ['#c9977b', '#bf8d72'], csf: ['#8fb9cb', '#7fabc0'],
  kidney: ['#9c463c', '#a9524a'], kidneyIn: ['#b8604f', '#bd6757'], pyramid: ['#83332f', '#93403b'], urine: ['#e6cd98', '#d6bd89'], duct: ['#e0b59b', '#d1a78e'],
  liver: ['#8b3e33', '#9a4b3f'], ligament: ['#ecdcc6', '#d8c9b4'], gall: ['#7c8f45', '#879a50'], stomach: ['#d18b7b', '#cb8576'], lining: ['#c46258', '#c96a60'], gut: ['#dd9f8d', '#d49787'], gutB: ['#d18f7f', '#c88778'], gutC: ['#c98374', '#c17c6e'], pancreas: ['#e2b483', '#d3a677'], spleen: ['#7a3440', '#8d434f'],
  bladder: ['#d8a08a', '#cd9681'], womb: ['#c67d74', '#c0776f'], ovary: ['#ecd3bf', '#dbc2ae'],
  sclera: ['#f2eee6', '#e0dbd1'], iris: ['#5e8a99', '#6a97a6'], pupil: ['#17110f', '#120d0c'], choroid: ['#7b3a30', '#87443a'], retina: ['#dc9675', '#d08c6c'], macula: ['#c08a2e', '#c69238'], ciliary: ['#9a6a5a', '#a37363'], nerve: ['#ecd9a4', '#dcc994'],
  bone: ['#e9dfca', '#d2c6ae'], tooth: ['#f7f3e8', '#e6e1d4'], gum: ['#d98c86', '#cd827c'], tongue: ['#cf7a74', '#c5726c'], muscle: ['#b4534a', '#bd5f56'], tendon: ['#f0e6d4', '#dbd1be'], disc: ['#c9d3d2', '#b1bcbc'], node: ['#cf9a84', '#c5907b'],
};
const WET = { rough: 0.42, flesh: 1 }, DULL = { rough: 0.55 }, BONE = { tex: 'bone', rough: 0.62 }, CLEAR = { opacity: 0.09, rough: 0.12 };

const A = ['artery', WET], V = ['vein', WET], B = ['bone', BONE], T = ['tooth', { rough: 0.25 }], sides = (list) => Object.fromEntries(['Left', 'Right'].flatMap((q) => Object.entries(list).map(([k, v]) => [k + q, v])));
/** Every organ and its parts: [colour, surface]. */
const ORGANS = {
  heart: { leftVentricle: ['heart'], rightVentricle: ['heart'], septum: ['heart'], leftAtrium: ['atrium'], rightAtrium: ['atrium'], mitralValve: ['valve'], tricuspidValve: ['valve'], aorticValve: ['valve'], pulmonaryValve: ['valve'], papillaryMuscles: ['atrium'], aorta: A, pulmonaryArtery: V, pulmonaryVeins: A, venaCava: V, coronaryArteries: A, cardiacVeins: V },
  lungs: { rightUpper: ['lungA'], rightMiddle: ['lungC'], rightLower: ['lungB'], leftUpper: ['lungA'], leftLower: ['lungB'], trachea: ['airway'], bronchi: ['airway'], cartilage: ['gristle'] },
  brain: { frontal: ['cortex'], motor: ['cortexB'], touch: ['cortex'], parietal: ['cortexB'], temporal: ['cortex'], occipital: ['cortex'], limbic: ['cortexB'], insula: ['cortexB'], cerebellum: ['hindbrain'], whiteMatter: ['white'], corpusCallosum: ['white'], brainStem: ['stem'], thalamus: ['core'], hypothalamus: ['coreB'], basalGanglia: ['core'], hippocampus: ['coreB'], amygdala: ['coreB'], ventricles: ['csf'], opticNerves: ['nerve'], olfactory: ['nerve'] },
  kidney: { capsule: ['kidney'], cortex: ['kidneyIn'], medulla: ['pyramid'], pelvis: ['urine'], ureter: ['duct'], artery: A, vein: V },
  eye: { sclera: ['sclera'], cornea: ['csf', CLEAR], iris: ['iris', DULL], pupil: ['pupil', DULL], lens: ['white', { opacity: 0.5, rough: 0.25 }], ciliaryBody: ['ciliary'], zonules: ['sclera'], choroid: ['choroid'], retina: ['retina'], macula: ['macula'], opticDisc: ['nerve'], vitreous: ['csf', { opacity: 0.1, rough: 0.05 }], opticNerve: ['nerve'], muscles: ['muscle', WET, 'off'] },
  liver: { liver: ['liver'], ligaments: ['ligament'], portalVein: V, hepaticArtery: A, hepaticVeins: V, gallbladder: ['gall'] },
  pancreas: { head: ['pancreas'], body: ['pancreas'], tail: ['pancreas'] },
  spleen: { spleen: ['spleen'], artery: A, vein: V },
  esophagus: { esophagus: ['gutB'] }, stomach: { stomach: ['stomach'], esophagus: ['gutB'] },
  smallIntestine: { duodenum: ['gutC'], jejunum: ['gut'], ileum: ['gutB'] },
  largeIntestine: { cecum: ['gutB'], appendix: ['gutC'], ascending: ['gutB'], transverse: ['gutB'], descending: ['gutB'], rectum: ['gutC'] },
  urinary: { kidneyLeft: ['kidney'], kidneyRight: ['kidney'], ureters: ['duct'], bladder: ['bladder'], aorta: A, venaCava: V }, bladder: { bladder: ['bladder'], neck: ['stomach'], ureters: ['duct'] },
  larynx: { thyroid: ['gristle'], cricoid: ['gristleB'], epiglottis: ['tendon'], arytenoids: ['gristleB'], vocalFolds: ['white'], trachea: ['airway'], cartilage: ['gristle'] },
  knee: { femur: B, cartilage: ['disc', { rough: 0.25 }], tibia: B, fibula: B, patella: B, meniscus: ['disc'], cruciates: ['tendon'], collaterals: ['tendon'], tendon: ['tendon'] },
  spinalCord: { cervical: ['nerve'], thoracic: ['nerve'], lumbar: ['nerve'], sacral: ['nerve'] }, vertebrae: { upper: B, lower: B, disc: ['disc'] },
  uterus: { uterus: ['womb'], cervix: ['stomach'], vagina: ['gut'], tubes: ['gutB'], ovaries: ['ovary'] },
  lymphNode: { capsule: ['node'], paracortex: ['ovary'], follicles: ['lungA'], medulla: ['stomach'], lymphVessels: ['duct'], bloodVessels: A },
  mouth: { upperTeeth: T, lowerTeeth: T, upperGum: ['gum'], lowerGum: ['gum'], tongue: ['tongue'], palate: ['lungC'], glands: ['pancreas', WET, 'off'] },
  skull: { cranium: B, face: B, jaw: B, upperTeeth: T, lowerTeeth: T },
  skeleton: { skull: B, jaw: B, spine: B, discs: ['disc'], ribs: B, ribCartilage: ['disc'], sternum: B, pelvis: B, ...sides({ clavicle: B, scapula: B, humerus: B, radius: B, ulna: B, hand: B, femur: B, patella: B, tibia: B, fibula: B, foot: B }) },
};
/** Slanting cuts with a name: the side taken away [x, y, z] and where, −1 … 1. */
const VIEWS = { heart: { chambers: [0.02, 0.79, 0.61, -0.18] } };
export const ORGAN_NAMES = Object.keys(ORGANS);
/** The parts of an organ, for example organParts('kidney') → ['capsule', 'cortex', 'medulla', …]. */
export const organParts = (name) => Object.keys(ORGANS[name] || {});

/**
 * Living tissue is never one even colour: soft light and dark patches and a fine grain in the skin of the
 * organ. size: scene units of the whole organ. Kept per colour, so parts of the same colour share it.
 */
const skins = new WeakMap();
function flesh(s, base, tint, size) {
  if (!skins.has(s)) skins.set(s, new Map());
  const kept = skins.get(s), key = `${tint.getHexString()}|${size}|${base.roughness}`;
  if (kept.has(key)) return kept.get(key);
  const m = base.clone(); kept.set(key, m);
  const T = THREE.TSL, p = T.positionGeometry.div(size);
  const patch = T.mx_noise_float(p.mul(7)).mul(0.6).add(T.mx_noise_float(p.mul(23)).mul(0.4)).toVar(), grain = T.mx_noise_float(p.mul(90));
  m.colorNode = T.materialColor.mul(patch.mul(0.16).add(grain.mul(0.05)).add(1));
  m.roughnessNode = T.clamp(T.materialRoughness.add(patch.mul(0.12)).add(grain.mul(0.1)), 0.05, 1);
  m.normalNode = T.bumpMap(grain.mul(size * 0.0025));
  return m;
}

// ---------- the files ----------

let index = null;
const nets = new Map(), here = new Map();
const get = async (url, how) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r[how](); };
const contents = () => (index ??= get(new URL('index.json', HOME), 'json').catch((e) => { index = null; throw e; }));

/** All parts of an organ as { P, N, I } in millimetres. The packing is described in scripts/assets/organs.mjs. */
export async function organNet(name) {
  if (!nets.has(name)) nets.set(name, (async () => {
    const [info, packed] = await Promise.all([contents().then((x) => x[name]), get(new URL(`${name}.bin`, HOME), 'blob')]);
    const b = new Uint8Array(await new Response(packed.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    const sizes = Object.values(info.parts), nv = sizes.reduce((a, p) => a + p[0], 0), ni = sizes.reduce((a, p) => a + p[1] * 3, 0), out = {};
    let v0 = 0, i0 = 0;
    for (const [part, [n, tris]] of Object.entries(info.parts)) {
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = new Uint32Array(tris * 3);
      for (let k = 0; k < 3; k++) for (let i = 0, q = 0, lo = nv * k * 2 + v0; i < n; i++) { const z = b[lo + i] | (b[lo + nv + i] << 8); q += z & 1 ? -(z + 1) / 2 : z / 2; P[i * 3 + k] = info.lo[k] + q * info.step; }
      for (let i = 0, a = 0, c = 0, at = nv * 6 + v0; i < n; i++) {
        a = (a + b[at + i]) & 255; c = (c + b[at + nv + i]) & 255;
        let x = a / 127.5 - 1, y = c / 127.5 - 1; const z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0);
        x += x >= 0 ? -t : t; y += y >= 0 ? -t : t;
        const l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l;
      }
      for (let i = 0, top = 0, at = nv * 8 + i0; i < I.length; i++) { const back = b[at + i] | (b[at + ni + i] << 8); I[i] = top - back; if (!back) top++; }
      out[part] = { P, N, I }; v0 += n; i0 += I.length;
    }
    here.set(name, { info, parts: out });
    return here.get(name);
  })());
  nets.get(name).catch(() => nets.delete(name));
  return nets.get(name);
}

// ---------- cutting open ----------

const AXES = { x: 0, y: 1, z: 2 };

/**
 * Cuts a net at a plane across an axis and keeps what lies below it (keep = −1) or above it (+1).
 * Returns the rest { P, N, I } and the cut face as a flat net of its own, `cap`, wherever the skin is closed.
 */
export function sliceNet(P, N, I, axis, at, keep = -1) {
  const k = AXES[axis] ?? axis, u = (k + 1) % 3, v = (k + 2) % 3, inside = (i) => (P[i * 3 + k] - at) * keep >= 0, P2 = [], N2 = [], I2 = [], id = new Map(), rim = new Map(), links = new Map();
  const old = (i) => { if (!id.has(i)) { id.set(i, P2.length / 3); for (let q = 0; q < 3; q++) { P2.push(P[i * 3 + q]); if (N) N2.push(N[i * 3 + q]); } } return id.get(i); };
  const edge = (a, b) => {
    const key = a < b ? a * 4294967 + b : b * 4294967 + a;
    if (!rim.has(key)) { const t = (at - P[a * 3 + k]) / (P[b * 3 + k] - P[a * 3 + k]); rim.set(key, P2.length / 3); for (let q = 0; q < 3; q++) { P2.push(q === k ? at : P[a * 3 + q] + (P[b * 3 + q] - P[a * 3 + q]) * t); if (N) N2.push(N[a * 3 + q] + (N[b * 3 + q] - N[a * 3 + q]) * t); } }
    return rim.get(key);
  };
  const link = (a, b) => { if (a === b) return; for (const [x, y] of [[a, b], [b, a]]) { const l = links.get(x); if (l) l.push(y); else links.set(x, [y]); } };
  for (let t = 0; t < I.length; t += 3) {
    const q = [I[t], I[t + 1], I[t + 2]], on = q.map(inside), n = on[0] + on[1] + on[2];
    if (n === 3) I2.push(old(q[0]), old(q[1]), old(q[2]));
    else if (n) {
      const j = n === 1 ? on.indexOf(true) : on.indexOf(false), a = q[j], b = q[(j + 1) % 3], c = q[(j + 2) % 3], ab = edge(a, b), ca = edge(c, a);
      if (n === 1) I2.push(old(a), ab, ca); else I2.push(ab, old(b), old(c), ab, old(c), ca);
      link(ab, ca);
    }
  }
  return { P: Float32Array.from(P2), N: N ? Float32Array.from(N2) : null, I: Uint32Array.from(I2), cap: face(P2, links, k, u, v, at, keep) };
}

/** Fills the outlines that a cut leaves: an outline inside another one is a hollow. */
function face(P, links, k, u, v, at, keep) {
  const seen = new Set(), chains = [];
  const go = (start) => { const line = [start]; seen.add(start); for (let here = start; ;) { const next = links.get(here).find((x) => !seen.has(x)); if (next === undefined) return line; seen.add(next); line.push(next); here = next; } };
  for (const [i, l] of links) if (l.length === 1 && !seen.has(i)) chains.push({ line: go(i), open: true });
  for (const i of links.keys()) if (!seen.has(i)) chains.push({ line: go(i), open: false });
  const loops = [];
  for (const { line, open } of chains) {
    const p = line.map((i) => new THREE.Vector2(P[i * 3 + u], P[i * 3 + v]));
    let long = 0; for (let i = 1; i < p.length; i++) long += p[i].distanceTo(p[i - 1]);
    if (p.length < 3 || (open && p[0].distanceTo(p.at(-1)) > long * 0.12)) continue; // an open skin: nothing to fill
    const area = THREE.ShapeUtils.area(p);
    if (Math.abs(area) > 1e-9) loops.push({ p, area: Math.abs(area) });
  }
  loops.sort((a, b) => b.area - a.area);
  const within = (q, p) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > q.y) !== (p[j].y > q.y) && q.x < ((p[j].x - p[i].x) * (q.y - p[i].y)) / (p[j].y - p[i].y) + p[i].x) on = !on; return on; };
  const out = [];
  loops.forEach((l, i) => { l.up = null; for (let j = i - 1; j >= 0; j--) if (within(l.p[0], loops[j].p)) { l.up = loops[j]; break; } l.deep = l.up ? l.up.deep + 1 : 0; if (l.deep % 2 === 0) out.push(Object.assign(l, { holes: [] })); else l.up.holes?.push(l); });
  const Q = [], J = [];
  for (const { p, holes } of out) {
    const outer = THREE.ShapeUtils.isClockWise(p) ? [...p].reverse() : p, inner = holes.map((h) => (THREE.ShapeUtils.isClockWise(h.p) ? h.p : [...h.p].reverse())), base = Q.length / 3;
    for (const q of [outer, ...inner].flat()) { const x = [0, 0, 0]; x[k] = at; x[u] = q.x; x[v] = q.y; Q.push(...x); }
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(outer, inner)) { if (keep < 0) J.push(base + a, base + b, base + c); else J.push(base + a, base + c, base + b); }
  }
  return { P: Float32Array.from(Q), I: Uint32Array.from(J), axis: k, keep };
}

// ---------- the model ----------

const bulk = (r) => r.hi.reduce((a, x, i) => a * (x - r.lo[i]), 1);
const none = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(9).fill(0.577), 3)); return g; };
const solid = (P, N, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(P.length / 3 < 65536 ? Uint16Array.from(I) : I, 1)); return g; };

/**
 * An organ from the atlas, centred on the origin, its longest side `size` long. name: one of ORGAN_NAMES,
 * or a list of them: then each keeps its place in the body. It is empty until its file has come (.ready).
 *   parts: { partName: colour | false }   other colours, or leave a part out
 *   cut: 'z'       open it: 'z' takes the front away, 'x' its left half, 'y' the top; '-z', '-x', '-y' the other side;
 *                  [x, y, z] whatever lies in that direction; 'chambers' (heart) shows all four chambers
 *   at: 0          where to cut, −1 … 1 across the organ (0 = the middle) · whole: ['aorta'] parts that are not cut
 *   opacity: 1     for all parts
 * .parts[name] = mesh (there at once; mesh.cap is its cut face) · .spot(name, [x, y, z]) = a place for s.anchor or
 * s.label, from −1 to 1 within the part · .open(cut, at) cuts again, .open(null) closes it.
 */
export function organ(s, name = 'heart', { size = 2, parts = {}, cut = null, at = 0, whole = [], opacity } = {}) {
  const g = new THREE.Group(), many = Array.isArray(name), names = [].concat(name), rows = [];
  g.parts = {};
  for (const n of names) {
    if (!ORGANS[n]) throw new Error(`organ: no "${n}"; there are ${ORGAN_NAMES.join(', ')}`);
    for (const [part, [colour, look = WET, off]] of Object.entries(ORGANS[n])) {
      const wish = (many ? parts[`${n}.${part}`] ?? parts[n] : parts[part]) ?? !off;
      if (wish === false) continue;
      const tint = wish !== true ? s.tone(wish) : new THREE.Color(TISSUE[colour][s.c.dark ? 1 : 0]);
      const { flesh: living, ...skin } = look, see = opacity === undefined ? {} : { opacity: Math.min(opacity, look.opacity ?? 1) }, m = s.mesh(none(), tint, { side: 'double', ...skin, ...see });
      if (living && !s.low && !m.material.transparent) m.material = flesh(s, m.material, tint, size);
      m.material.shadowSide = THREE.BackSide; if (m.material.transparent) m.receiveShadow = false;
      m.cap = null; // the cut face, made when it is first needed
      const cutFace = () => {
        m.cap = s.mesh(none(), tint.clone().lerp(new THREE.Color('#fff'), 0.05), { side: 'double', ...skin, rough: 0.6, ...see });
        m.cap.material = m.cap.material.clone(); Object.assign(m.cap.material, { polygonOffset: true, polygonOffsetFactor: -r.rank * 0.5, polygonOffsetUnits: -r.rank * 4 }); m.add(m.cap); // cut faces of parts inside each other share one plane: smaller parts lie on top
      };
      m.name = part; g.add(m);
      g.parts[part] ??= m; if (many) g.parts[`${n}.${part}`] = m;
      const r = { n, part, m, cutFace, whole: whole.includes(part), rank: 0 }; rows.push(r);
    }
  }
  let ready = false, now = { cut, at };
  const turn = new THREE.Quaternion(), back = new THREE.Quaternion(), v = new THREE.Vector3(), spun = (A, q) => { const B = new Float32Array(A.length); for (let i = 0; i < A.length; i += 3) v.fromArray(A, i).applyQuaternion(q).toArray(B, i); return B; };
  const fill = () => {
    let c = now.cut;
    if (typeof c === 'string' && VIEWS[name]?.[c]) c = VIEWS[name][c];
    // A slanting cut turns the organ until the plane lies flat, cuts and turns the pieces back.
    const slant = Array.isArray(c), axis = slant ? 'z' : c?.at(-1), k = AXES[axis], keep = !slant && c?.startsWith('-') ? 1 : -1;
    if (slant) { turn.setFromUnitVectors(v.fromArray(c).normalize().clone(), new THREE.Vector3(0, 0, 1)); back.copy(turn).invert(); }
    let half = 0; if (c) for (const r of rows) half = slant ? size / 2 : Math.max(half, Math.abs(r.lo[k]), Math.abs(r.hi[k]));
    for (const r of rows) {
      const { P, N, I } = r.net; let out = r.net, cap = null;
      if (c && !r.whole) { out = sliceNet(slant ? spun(P, turn) : P, slant ? spun(N, turn) : N, I, axis, ((slant ? c[3] : 0) || now.at) * half, keep); cap = out.cap; if (slant) { out.P = spun(out.P, back); out.N = spun(out.N, back); cap.P = spun(cap.P, back); } }
      r.m.geometry.dispose(); r.m.geometry = out.I.length ? solid(out.P, out.N, out.I) : none();
      const face = Boolean(cap?.I.length) && !(r.m.material.opacity < 0.4);
      if (face && !r.m.cap) r.cutFace();
      if (r.m.cap) { r.m.cap.visible = face; r.m.cap.geometry.dispose(); }
      if (face) { v.set(0, 0, 0).setComponent(k, -keep); if (slant) v.applyQuaternion(back); const M = new Float32Array(cap.P.length); for (let i = 0; i < M.length; i += 3) v.toArray(M, i); r.m.cap.geometry = solid(cap.P, M, cap.I); }
    }
    s.lab.redraw();
  };
  g.open = (c, x = 0) => { now = { cut: c || null, at: x }; if (ready) fill(); return g; };
  g.spot = (part, [x, y, z] = [0, 0, 0]) => { const r = rows.find((q) => q.m === g.parts[part]); if (!r) throw new Error(`${name}: no part "${part}"`); const v = new THREE.Vector3(); return () => (ready && r.m.visible && g.visible ? r.m.localToWorld(v.set(...[x, y, z].map((q, i) => (r.lo[i] + r.hi[i]) / 2 + (q * (r.hi[i] - r.lo[i])) / 2))) : null); };
  const arrive = (all) => {
    const nets = Object.fromEntries(names.map((n, i) => [n, all[i]])), lo = [Infinity, Infinity, Infinity], hi = lo.map((x) => -x);
    for (const r of rows) {
      const { info } = nets[r.n], [, , a, b] = info.parts[r.part], [k, ...t] = many ? info.body : [1, 0, 0, 0];
      r.k = k; r.t = t;
      for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], a[i] * k + t[i]); hi[i] = Math.max(hi[i], b[i] * k + t[i]); }
    }
    const f = size / Math.max(...lo.map((x, i) => hi[i] - x)), mid = lo.map((x, i) => (x + hi[i]) / 2);
    for (const r of rows) {
      const { P, N, I } = nets[r.n].parts[r.part], Q = new Float32Array(P.length);
      r.lo = [Infinity, Infinity, Infinity]; r.hi = r.lo.map((x) => -x);
      for (let i = 0; i < P.length; i++) { const c = i % 3, x = (P[i] * r.k + r.t[c] - mid[c]) * f; Q[i] = x; if (x < r.lo[c]) r.lo[c] = x; if (x > r.hi[c]) r.hi[c] = x; }
      r.net = { P: Q, N, I };
    }
    g.unit = f; // scene units per millimetre of the real organ
    [...rows].sort((a, b) => bulk(b) - bulk(a)).forEach((r, i) => { r.rank = i; });
    ready = true; fill();
    return g;
  };
  // Files that are already here (another theme, another scene) fill the model at once.
  if (names.every((n) => here.has(n))) g.ready = Promise.resolve(arrive(names.map((n) => here.get(n))));
  else g.ready = Promise.all(names.map(organNet)).then(arrive, () => { g.add(standIn(s, names, size)); s.lab.redraw(); return g; });
  return g;
}

// ---------- without a network ----------

// Plain clay shapes in a box of about 1: shown when a file cannot be loaded.
const CLAY = {
  heart: ['heart', [{ ball: [0.02, -0.05, 0], r: [0.3, 0.33, 0.26], turn: [0, 0, 0.5] }, { limb: [[0.08, -0.2, 0.04], [0.2, -0.4, 0.06]], r: [0.2, 0.06] }, { ball: [-0.2, 0.14, 0], r: 0.17 }, { limb: [[-0.02, 0.15, 0], [0.02, 0.46, -0.02]], r: 0.08 }, { limb: [[0.02, 0.46, -0.02], [0.2, 0.4, -0.08]], r: [0.08, 0.05] }]],
  lungs: ['lungA', [{ ball: [-0.24, -0.05, 0], r: [0.18, 0.4, 0.2] }, { ball: [0.24, -0.05, 0], r: [0.17, 0.4, 0.2] }, { limb: [[0, 0.5, 0], [0, 0.15, 0]], r: 0.045, melt: 0.02 }]],
  brain: ['cortex', [{ ball: [0, 0.08, 0.02], r: [0.38, 0.32, 0.47] }, { ball: [0, -0.2, -0.28], r: [0.26, 0.15, 0.16] }, { limb: [[0, -0.12, -0.08], [0, -0.42, -0.14]], r: [0.1, 0.06] }]],
  kidney: ['kidney', [{ ball: [0.04, 0, 0], r: [0.26, 0.46, 0.2] }, { ball: [-0.26, 0, 0], r: 0.16, cut: true }]], eye: ['sclera', [{ ball: [0, 0, 0], r: 0.46 }, { ball: [0, 0, 0.3], r: 0.24 }]],
  liver: ['liver', [{ ball: [-0.2, 0, 0], r: [0.32, 0.3, 0.26] }, { limb: [[-0.1, 0.08, 0.04], [0.42, 0.12, 0.08]], r: [0.2, 0.08] }]], stomach: ['stomach', [{ limb: [[0.14, 0.46, 0], [0.16, 0.2, 0]], r: 0.06 }, { ball: [0.18, 0.14, 0], r: [0.22, 0.28, 0.2] }, { limb: [[0.14, -0.08, 0], [-0.3, -0.24, 0]], r: [0.18, 0.07] }]],
  skull: ['bone', [{ ball: [0, 0.14, -0.08], r: [0.32, 0.34, 0.4] }, { ball: [0, -0.2, 0.16], r: [0.2, 0.24, 0.2] }, { ball: [-0.12, -0.02, 0.36], r: 0.09, cut: true }, { ball: [0.12, -0.02, 0.36], r: 0.09, cut: true }]],
};
function standIn(s, names, size) {
  const [colour, clay] = CLAY[names.find((n) => CLAY[n])] || ['gutB', [{ ball: [0, 0, 0], r: [0.34, 0.46, 0.26] }]];
  const m = s.sculpt(clay, new THREE.Color(TISSUE[colour][s.c.dark ? 1 : 0]), { cell: 0.035, melt: 0.09, rough: 0.45 }); m.scale.setScalar(size);
  return m;
}
