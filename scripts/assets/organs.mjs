// The body models in assets/mesh, made small enough for the web from two open atlases:
//   · Human Reference Atlas 3D reference organs (HuBMAP, CC BY 4.0, https://humanatlas.io/3d-reference-library)
//   · BodyParts3D 4.0 (© The Database Center for Life Science, CC BY 4.0, https://dbarchive.biosciencedbc.jp/en/bodyparts3d/)
//
//   npm i --prefix /tmp/meshopt meshoptimizer@1.3.0
//   MESHOPT=/tmp/meshopt/node_modules/meshoptimizer node --use-env-proxy scripts/assets/organs.mjs [heart lungs …]
//
// Downloads are kept in $ORGAN_CACHE (default: the system's temporary folder). Writes assets/mesh/<organ>.bin
// (packed, see pack() below; js/sim/props/organs.js reads it) and assets/mesh/index.json.
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { sliceNet } from '../../js/sim/props/organs.js';
import { HRA, RECIPES } from './organ-recipes.mjs';

const from = process.env.MESHOPT ? pathToFileURL(`${process.env.MESHOPT}/index.js`).href : 'meshoptimizer';
const { MeshoptSimplifier, MeshoptEncoder } = await import(from);
await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready]);

const CACHE = process.env.ORGAN_CACHE || `${tmpdir()}/organ-sources`, OUT = new URL('../../assets/mesh/', import.meta.url);
const BP = 'https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/';
await mkdir(CACHE, { recursive: true });
await mkdir(OUT, { recursive: true });

async function get(url, name) {
  const path = `${CACHE}/${name}`;
  if (!(await access(path).then(() => true, () => false))) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    await writeFile(path, Buffer.from(await res.arrayBuffer()));
  }
  return readFile(path);
}

// ---------- reading ----------

/** One GLB: [{ path: 'heart/chamber/left_ventricle', P: mm, I }]. Only what these files use: no transforms, no compression. */
const glbs = new Map();
async function hra(key) {
  if (glbs.has(key)) return glbs.get(key);
  const [name, version, file] = HRA[key];
  const b = await get(`https://cdn.humanatlas.io/digital-objects/ref-organ/${name}/${version}/assets/${file}`, file);
  const size = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + size)), home = 20 + size + 8, KIND = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
  const read = (i, n) => {
    const a = j.accessors[i], v = j.bufferViews[a.bufferView], A = KIND[a.componentType], step = v.byteStride || n * A.BYTES_PER_ELEMENT, at = home + (v.byteOffset || 0) + (a.byteOffset || 0), out = new A(a.count * n);
    for (let k = 0; k < a.count; k++) out.set(new A(b.buffer.slice(b.byteOffset + at + k * step, b.byteOffset + at + k * step + n * A.BYTES_PER_ELEMENT)), k * n);
    return out;
  };
  const list = [];
  const walk = (i, path) => {
    const n = j.nodes[i], here = `${path}/${n.name}`;
    if (n.mesh !== undefined) for (const p of j.meshes[n.mesh].primitives) list.push({ path: here, P: Float64Array.from(read(p.attributes.POSITION, 3), (x) => x * 1000), I: Array.from(read(p.indices, 1)) });
    for (const c of n.children || []) walk(c, here);
  };
  for (const i of j.scenes[j.scene || 0].nodes) walk(i, '');
  glbs.set(key, list);
  return list;
}

/** BodyParts3D: the pieces of a named part, turned to y up and the face towards +z. */
let bones = null;
async function bodyParts(name) {
  bones ??= await (async () => {
    const zip = await get(`${BP}partof_BP3D_4.0_obj_99.zip`, 'partof.zip'), table = (await get(`${BP}partof_element_parts.txt`, 'partof_element_parts.txt')).toString().split('\n').slice(1), files = new Map(), of = new Map();
    let at = zip.readUInt32LE(zip.length - 22 + 16);
    for (let k = zip.readUInt16LE(zip.length - 22 + 10); k > 0; k--) {
      const n = zip.readUInt16LE(at + 28), file = zip.toString('latin1', at + 46, at + 46 + n), local = zip.readUInt32LE(at + 42), size = zip.readUInt32LE(at + 20), start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      files.set(file.split('/').pop().replace('.obj', ''), { packed: zip.readUInt16LE(at + 10) === 8, raw: () => zip.subarray(start, start + size) });
      at += 46 + n + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
    }
    for (const line of table) { const [, part, id] = line.trim().split('\t'); if (id) of.set(part, [...(of.get(part) || []), id]); }
    return { files, of };
  })();
  const ids = [...new Set(bones.of.get(name) || [])].filter((id) => bones.files.has(id)).sort();
  if (!ids.length) throw new Error(`BodyParts3D has no "${name}"`);
  return ids.map((id) => {
    const f = bones.files.get(id), P = [], I = [];
    for (const line of (f.packed ? inflateRawSync(f.raw()) : f.raw()).toString().split('\n')) {
      if (line.startsWith('v ')) { const [x, y, z] = line.slice(2).trim().split(/\s+/).map(Number); P.push(x, z, -y); }
      else if (line.startsWith('f ')) { const q = line.slice(2).trim().split(/\s+/).map((x) => parseInt(x, 10) - 1); for (let i = 1; i < q.length - 1; i++) I.push(q[0], q[i], q[i + 1]); }
    }
    return { path: name, P: Float64Array.from(P), I };
  });
}

/** Everything a recipe asks for: ['heart', /ventricle/], ['bp', 'stomach'] or [function that makes it by hand]. */
async function gather(wish) {
  if (Array.isArray(wish[0])) return (await Promise.all(wish.map(gather))).flat();
  const [src, what] = wish;
  if (typeof src === 'function') return [{ path: 'made here', ...src(what) }];
  const found = src === 'bp' ? (await Promise.all([].concat(what).map(bodyParts))).flat() : (await hra(src)).filter((n) => what.test(n.path));
  if (!found.length) throw new Error(`nothing in ${src} for ${what}`);
  return found;
}

const boxOf = (lists) => { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (const P of lists) for (let i = 0; i < P.length; i++) { const k = i % 3; if (P[i] < lo[k]) lo[k] = P[i]; if (P[i] > hi[k]) hi[k] = P[i]; } return { lo, hi }; };

// ---------- one net per group of parts ----------

/** Corners at the same place become one (0.004 mm), but every part keeps its own copy, so parts can be told apart; cut faces (flat) too, so their edge stays sharp. */
function weld(pieces) {
  const ids = new Map(), P = [], part = [], flat = [], I = [];
  for (const { P: Q, I: J, part: p, flat: f = 0 } of pieces) {
    const at = new Uint32Array(Q.length / 3);
    for (let i = 0; i < at.length; i++) {
      const key = `${p}|${f}|${Math.round(Q[i * 3] * 250)},${Math.round(Q[i * 3 + 1] * 250)},${Math.round(Q[i * 3 + 2] * 250)}`;
      if (!ids.has(key)) { ids.set(key, part.length); P.push(Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2]); part.push(p); flat.push(f); }
      at[i] = ids.get(key);
    }
    for (let i = 0; i < J.length; i += 3) { const [a, b, c] = [at[J[i]], at[J[i + 1]], at[J[i + 2]]]; if (a !== b && b !== c && a !== c) I.push(a, b, c); }
  }
  return { P: Float32Array.from(P), part, flat, I: Uint32Array.from(I) };
}

/** Smooth normals of the fine original; the few corners that stay keep them, which saves the look of the detail. */
function normals({ P, I, flat }) {
  const N = new Float32Array(P.length), sum = new Map(), key = (i) => `${flat[i]}|${Math.round(P[i * 3] * 250)},${Math.round(P[i * 3 + 1] * 250)},${Math.round(P[i * 3 + 2] * 250)}`;
  for (let t = 0; t < I.length; t += 3) {
    const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    for (const q of [a, b, c]) for (let k = 0; k < 3; k++) N[q + k] += n[k];
  }
  // Two parts that share a border get the same normal there, so the border does not show as a crease.
  for (let i = 0; i < P.length / 3; i++) { const k = key(i), s = sum.get(k) || [0, 0, 0]; for (let q = 0; q < 3; q++) s[q] += N[i * 3 + q]; sum.set(k, s); }
  for (let i = 0; i < P.length / 3; i++) { const s = sum.get(key(i)), l = Math.hypot(...s) || 1; for (let q = 0; q < 3; q++) N[i * 3 + q] = s[q] / l; }
  return N;
}

/**
 * Which corners can be seen from outside (or through an opening wider than two probes)? The others, such as
 * the walls deep between the folds of the brain, may get much coarser. Done on a net of about 110 cells.
 */
function seen(P, I, probe) {
  const { lo, hi } = boxOf([P]), c = Math.max(...lo.map((x, k) => hi[k] - x)) / 110, r = Math.max(1, Math.round(probe / c)), o = lo.map((x) => x - (r + 3) * c), n = lo.map((x, k) => Math.ceil((hi[k] - o[k]) / c) + r + 4), at = (x, y, z) => x + n[0] * (y + n[1] * z);
  const cell = (x, y, z) => at(Math.floor((x - o[0]) / c), Math.floor((y - o[1]) / c), Math.floor((z - o[2]) / c)), full = new Uint8Array(n[0] * n[1] * n[2]);
  for (let t = 0; t < I.length; t += 3) {
    const q = [0, 1, 2].map((k) => [P[I[t + k] * 3], P[I[t + k] * 3 + 1], P[I[t + k] * 3 + 2]]), m = Math.ceil(Math.max(Math.hypot(...q[0].map((x, k) => x - q[1][k])), Math.hypot(...q[0].map((x, k) => x - q[2][k]))) / (c * 0.6)) + 1;
    for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) full[cell(...q[0].map((x, k) => x + ((q[1][k] - x) * i + (q[2][k] - x) * j) / m))] = 1;
  }
  const grow = (field, R) => { const ball = [], out = new Uint8Array(field.length), h = Math.ceil(R); for (let z = -h; z <= h; z++) for (let y = -h; y <= h; y++) for (let x = -h; x <= h; x++) if (x * x + y * y + z * z <= R * R) ball.push([x, y, z]); for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) if (field[at(x, y, z)]) for (const [a, b, d] of ball) { const X = x + a, Y = y + b, Z = z + d; if (X >= 0 && Y >= 0 && Z >= 0 && X < n[0] && Y < n[1] && Z < n[2]) out[at(X, Y, Z)] = 1; } return out; };
  const wall = grow(full, r), open = new Uint8Array(full.length), todo = [0]; open[0] = 1;
  while (todo.length) { const i = todo.pop(); for (const d of [1, -1, n[0], -n[0], n[0] * n[1], -n[0] * n[1]]) { const j = i + d; if (j >= 0 && j < open.length && !open[j] && !wall[j]) { open[j] = 1; todo.push(j); } } }
  const lit = grow(open, r + 1.6);
  return (i) => lit[cell(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])];
}

async function group({ parts, tris, normal = 0.4, error = 0.05, probe, flags = [] }, names, shift) {
  const pieces = [];
  for (const [name, wish] of Object.entries(parts)) {
    names.push(name);
    const { get: wishes, clip = [], grow, move } = Array.isArray(wish) ? { get: Array.isArray(wish[0]) ? wish : [wish] } : { ...wish, get: Array.isArray(wish.get[0]) ? wish.get : [wish.get] };
    const mine = [];
    for (const w of wishes) for (const piece of await gather(w)) {
      let { P, I } = piece;
      if (w[0] === 'bp' && shift) P = P.map((x, i) => x * shift.k + shift.t[i % 3]);
      if (move) P = P.map((x, i) => x * (move.k || 1) + (move.t?.[i % 3] || 0) + (move.about ? move.about[i % 3] * (1 - move.k) : 0));
      for (const [axis, at, keep] of clip) { const net = weld([{ P, I, part: 0 }]), cut = sliceNet(net.P, null, net.I, axis, at, keep); P = cut.P; I = cut.I; if (cut.cap.I.length) mine.push({ P: cut.cap.P, I: cut.cap.I, part: names.length - 1, flat: mine.length + 1 }); }
      if (I.length) mine.push({ P, I, part: names.length - 1 });
    }
    if (grow) { // a little thicker or thinner, so that nested skins do not cut through each other when they get coarser
      const net = weld(mine), N = normals(net);
      pieces.push({ P: net.P.map((x, i) => x + N[i] * grow), I: net.I, part: names.length - 1 });
    } else pieces.push(...mine);
  }
  const net = weld(pieces), N = normals(net);
  let I = net.I;
  const see = probe ? seen(net.P, I, probe) : () => 1, look = N.map((x, i) => (see(Math.floor(i / 3)) ? x : x * 0.15));
  if (tris && I.length / 3 > tris) [I] = MeshoptSimplifier.simplifyWithAttributes(I, net.P, 3, look, 3, [normal, normal, normal], null, tris * 3, error, flags);
  return { ...net, N, I };
}

// ---------- packing ----------

const zig = (d) => (d < 0 ? -2 * d - 1 : 2 * d);
/** Unit vector as two bytes (octahedron). */
const oct = (x, y, z) => { const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let a = x / l, b = y / l; if (z < 0) [a, b] = [(1 - Math.abs(b)) * (a < 0 ? -1 : 1), (1 - Math.abs(a)) * (b < 0 ? -1 : 1)]; return [Math.round((a + 1) * 127.5), Math.round((b + 1) * 127.5)]; };

/**
 * All parts one after the other in one deflated block of byte planes: for every number of a corner the
 * difference to the corner before (low bytes, then high bytes), for every corner of a triangle how far
 * back it lies from the newest one. That is about 5 bytes a triangle.
 */
function pack(list, box) {
  const step = Math.max(...[0, 1, 2].map((k) => box.hi[k] - box.lo[k])) / 4095, planes = Array.from({ length: 10 }, () => []), parts = {};
  for (const { name, P, N, I } of list) {
    const J = Uint32Array.from(I), [order, nv] = MeshoptEncoder.reorderMesh(J, true, true), Q = new Int32Array(nv * 3), O = new Int32Array(nv * 2);
    for (let i = 0; i < order.length; i++) { const o = order[i]; if (o === 0xffffffff) continue; for (let k = 0; k < 3; k++) Q[o * 3 + k] = Math.round((P[i * 3 + k] - box.lo[k]) / step); O.set(oct(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]), o * 2); }
    for (let k = 0; k < 3; k++) for (let i = 0, last = 0; i < nv; i++) { const z = zig(Q[i * 3 + k] - last); last = Q[i * 3 + k]; planes[k * 2].push(z & 255); planes[k * 2 + 1].push(z >> 8); }
    for (let k = 0; k < 2; k++) for (let i = 0, last = 0; i < nv; i++) { planes[6 + k].push((O[i * 2 + k] - last) & 255); last = O[i * 2 + k]; }
    let top = 0;
    for (const i of J) { const back = top - i; planes[8].push(back & 255); planes[9].push(back >> 8); if (!back) top++; }
    const b = boxOf([Float64Array.from(Q, (q, i) => q * step + box.lo[i % 3])]), r = (x) => Math.round(x * 10) / 10;
    parts[name] = [nv, J.length / 3, b.lo.map(r), b.hi.map(r)];
  }
  return { bytes: deflateRawSync(Buffer.concat(planes.map((p) => Buffer.from(p))), { level: 9 }), parts, step };
}

// ---------- all organs ----------

const index = JSON.parse(await readFile(new URL('index.json', OUT), 'utf8').catch(() => '{}'));
for (const [organ, recipe] of Object.entries(RECIPES)) {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(organ)) continue;
  // Where the organ sits in the body: the box of the same organ in BodyParts3D, whose parts all fit together.
  let body = { k: 1, t: [0, 0, 0] }, shift = null;
  if (recipe.fit) {
    const [mine, theirs] = await Promise.all(recipe.fit.map((w) => gather(w))), a = boxOf(mine.map((x) => x.P)), b = boxOf(theirs.map((x) => x.P)), size = (x) => [0, 1, 2].map((k) => x.hi[k] - x.lo[k]), sa = size(a), sb = size(b);
    const k = Math.cbrt((sb[0] * sb[1] * sb[2]) / (sa[0] * sa[1] * sa[2]));
    body = { k, t: [0, 1, 2].map((i) => (b.lo[i] + b.hi[i]) / 2 - ((a.lo[i] + a.hi[i]) / 2) * k) };
    shift = { k: 1 / k, t: body.t.map((x) => -x / k) }; // BodyParts3D pieces that join a Reference Atlas organ
    if (recipe.nudge) body.t = body.t.map((x, i) => x + recipe.nudge[i]);
  }
  const names = [], list = [];
  for (const g of recipe.groups) {
    const first = names.length, net = await group(g, names, shift);
    for (let p = first; p < names.length; p++) { const I = []; for (let t = 0; t < net.I.length; t += 3) if (net.part[net.I[t]] === p) I.push(net.I[t], net.I[t + 1], net.I[t + 2]); list.push({ name: names[p], P: net.P, N: net.N, I }); }
  }
  const used = list.map(({ P, I }) => { const q = new Float32Array(I.length * 3); I.forEach((i, k) => q.set([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], k * 3)); return q; });
  const box = boxOf(used), { bytes, parts, step } = pack(list, box), r = (x) => Number(x.toPrecision(7));
  await writeFile(new URL(`${organ}.bin`, OUT), bytes);
  index[organ] = { step: r(step), lo: box.lo.map(r), hi: box.hi.map(r), body: [r(body.k), ...body.t.map(r)], parts };
  const tris = Object.values(parts).reduce((a, p) => a + p[1], 0);
  console.log(`${organ.padEnd(15)} ${String(tris).padStart(6)} triangles ${(bytes.length / 1024).toFixed(1).padStart(6)} kB  ${Object.entries(parts).map(([n, p]) => `${n} ${p[1]}`).join(' · ')}`);
}
const sorted = Object.fromEntries(Object.keys(RECIPES).filter((k) => index[k]).map((k) => [k, index[k]]));
await writeFile(new URL('index.json', OUT), `{\n${Object.entries(sorted).map(([k, v]) => `"${k}":${JSON.stringify(v)}`).join(',\n')}\n}\n`);
