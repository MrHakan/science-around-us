// Building blocks every simulation gets on its `s` object: materials by name, simple shapes with
// shadows, instanced crowds, thick lines, arrows, height fields, glows and GPU particles.
import * as THREE from '../vendor/three.js';
import { SCANS, SURFACES, dress, rimmed } from './surfaces.js';
import { loftGeometry, sculpted } from './sculpt.js';

// Everyday materials, [light theme, dark theme]. Theme names (accent, hot, cold, good, bad, warn,
// ink, muted, faint, rule, paper, panel, physics, chemistry, biology, earth) work too, and any CSS colour.
export const PALETTE = {
  white: ['#fbfaf6', '#e9e5da'], bone: ['#efe6d2', '#d8ccb2'], black: ['#2b2a28', '#403f3c'], stone: ['#a9a297', '#8b857b'],
  steel: ['#9aa5ae', '#a9b5be'], iron: ['#6b7076', '#7b8188'], copper: ['#c57848', '#d98a57'], gold: ['#d9a93a', '#e3b64a'], zinc: ['#b9c4c9', '#bcc7cc'],
  wood: ['#b98a5a', '#a87b4e'], darkwood: ['#7d5a3c', '#75553a'], brick: ['#b5593f', '#b0573e'], concrete: ['#bdb8ad', '#8f8b82'], glass: ['#bcd8dd', '#a9cbd2'],
  water: ['#4d97b8', '#4b93b5'], deep: ['#1f5f84', '#1d587b'], ice: ['#cfe6ee', '#bcdbe6'], foam: ['#f3f9f9', '#dfeaea'], sky: ['#a9cfe6', '#5f8db0'],
  grass: ['#7fa55a', '#6d9150'], leaf: ['#4f8a4a', '#4e8a4c'], soil: ['#8a6b4c', '#7a5f45'], sand: ['#e2cd9f', '#cbb688'], rock: ['#8c857b', '#7d776e'], lava: ['#e0522a', '#f0642f'],
  skin: ['#e0ab86', '#d29c77'], blood: ['#b8352f', '#cc4a42'], muscle: ['#c4574e', '#c75f56'], fat: ['#f0d48a', '#e0c479'], nerve: ['#e6c65a', '#e6c65a'],
  red: ['#c9402c', '#e0604a'], orange: ['#e08a2e', '#ec9a45'], yellow: ['#ecc23f', '#f0ca52'], green: ['#4c9a5b', '#68b777'], teal: ['#2f8f8b', '#4aada8'],
  blue: ['#2f6fb3', '#6aa5e2'], violet: ['#7450a8', '#a888d6'], pink: ['#d9708c', '#e58ba3'], brown: ['#80573a', '#8f6646'], grey: ['#8d8a84', '#9b9890'],
  bark: ['#8a6a4d', '#7e6147'], planks: ['#b98a5a', '#a87b4e'], bricks: ['#b5644a', '#ad5f47'], tiles: ['#b5593f', '#b0573e'], plaster: ['#f2ede1', '#ded8c9'],
  sun: ['#ffc94d', '#ffd166'], night: ['#1d2742', '#1d2742'],
};

const UP = new THREE.Vector3(0, 1, 0);

export function attachShapes(s) {
  const { c } = s;
  /** Colour by name (palette, theme role or CSS colour). */
  const tone = (name) => new THREE.Color(Array.isArray(PALETTE[name]) ? PALETTE[name][c.dark ? 1 : 0] : c[name] || name);
  s.tone = tone;

  const cache = new Map();
  const fine = !s.low; // scans, soft edges and rounder balls; left out on slow machines and in most tests
  /**
   * Material by name. A name brings its surface along (js/sim/surfaces.js): 'wood' has a grain, 'steel'
   * shines. opts: opacity, rough, metal, glow (0–1), flat, side: 'double', plain (no lighting),
   * tex: a scan for any colour ('fabric', 'plaster', …) or false for none.
   */
  s.mat = (name = 'stone', opts = {}, grain = 'y') => {
    if (name?.isMaterial) return name;
    const own = (typeof name === 'string' && SURFACES[name]) || {};
    const look = opts.tex === false ? { ...own, tex: null } : typeof opts.tex === 'string' ? { ...(SCANS[opts.tex] || SURFACES[opts.tex] || { tex: opts.tex }), ...(opts.texSize ? { size: opts.texSize } : {}) } : own;
    const way = look.grain ? grain : '';
    const key = `${name?.isColor ? name.getHexString() : name}|${JSON.stringify(opts)}|${way}`;
    if (cache.has(key)) return cache.get(key);
    const { opacity = 1, rough = look.rough ?? 0.72, metal = look.metal ?? 0, glow = 0, flat = false, side, plain = false, vertexColors = false } = opts;
    const color = name?.isColor ? name.clone() : tone(name);
    const M = plain ? THREE.MeshBasicNodeMaterial : THREE.MeshStandardNodeMaterial;
    const m = new M({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 0.95, side: side === 'double' ? THREE.DoubleSide : side === 'back' ? THREE.BackSide : THREE.FrontSide, vertexColors });
    if (!plain) {
      m.roughness = rough; m.metalness = s.low ? metal * 0.25 : metal; m.flatShading = flat;
      if (glow) { m.emissive = color.clone(); m.emissiveIntensity = glow; }
      if (fine && look.tex && opacity >= 0.95 && !flat && !vertexColors) dress(m, look, way || 'y');
      else if (fine && look.rim && opacity < 0.95) rimmed(m, look.rim);
    }
    cache.set(key, m);
    return m;
  };

  const split = (opts = {}) => { const { cast = true, receive = true, at, rot, ...mat } = opts; return { cast, receive, at, rot, mat }; };
  /** Mesh from any geometry. opts: at, rot, cast, receive + material options. */
  s.mesh = (geometry, name, opts) => {
    const o = split(opts);
    const m = new THREE.Mesh(geometry, s.mat(name, o.mat, grainOf(geometry, name, o.mat)));
    m.castShadow = o.cast && !(o.mat.opacity < 0.6) && !o.mat.plain;
    m.receiveShadow = o.receive && !o.mat.plain;
    if (o.at) m.position.set(...o.at);
    if (o.rot) m.rotation.set(...o.rot);
    return m;
  };
  /** Add an object to the scene (or to `parent`) at a position. */
  s.add = (obj, x, y, z, parent = s.root) => { if (x !== undefined) obj.position.set(x, y ?? 0, z ?? 0); parent.add(obj); return obj; };
  s.group = (...children) => { const g = new THREE.Group(); if (children.length) g.add(...children); return g; };

  s.ball = (r, name, opts = {}) => { const n = opts.seg || (fine ? 48 : 32); return s.mesh(new THREE.SphereGeometry(r, n, Math.round(n / 2)), name, drop(opts, 'seg')); };
  // Real edges are never perfectly sharp: a tiny bevel catches the light. r: a larger radius, r: 0 for none.
  const softEdge = (small, opts) => (fine && opts.r === undefined && !(opts.opacity < 0.95) && !opts.plain && small > 0.03 ? Math.min(0.022, small * 0.08) : opts.r || 0);
  s.box = (w, h, d, name, opts = {}) => { const r = softEdge(Math.min(w, h, d), opts); return s.mesh(r ? roundedBox(w, h, d, r) : new THREE.BoxGeometry(w, h, d), name, drop(opts, 'r')); };
  s.cyl = (r, h, name, opts = {}) => {
    const top = opts.top ?? r, e = opts.open || opts.arc ? 0 : softEdge(Math.min(top * 2, r * 2, h), opts), n = opts.seg || (fine ? 56 : 40);
    const rest = drop(opts, 'top', 'seg', 'open', 'arc', 'r');
    if (!e) return s.mesh(new THREE.CylinderGeometry(top, r, h, n, 1, Boolean(opts.open), 0, opts.arc ?? Math.PI * 2), name, rest);
    return s.mesh(softCylinder(top, r, h, n, e), name, rest);
  };
  s.cone = (r, h, name, opts = {}) => s.mesh(new THREE.ConeGeometry(r, h, opts.seg || 32), name, drop(opts, 'seg'));
  s.capsule = (r, h, name, opts = {}) => s.mesh(new THREE.CapsuleGeometry(r, h, 6, opts.seg || 18), name, drop(opts, 'seg'));
  s.ring = (r, tube, name, opts = {}) => s.mesh(new THREE.TorusGeometry(r, tube, 14, opts.seg || 72, opts.arc ?? Math.PI * 2), name, drop(opts, 'seg', 'arc'));
  s.disc = (r, name, opts = {}) => s.mesh(new THREE.CircleGeometry(r, opts.seg || 64), name, { rot: [-Math.PI / 2, 0, 0], cast: false, ...drop(opts, 'seg') });
  s.plane = (w, d, name, opts = {}) => s.mesh(new THREE.PlaneGeometry(w, d), name, { rot: [-Math.PI / 2, 0, 0], cast: false, ...opts });
  /** Turned shape: profile [[radius, y], …] from bottom to top. arc < 2π leaves a cut-away. */
  s.lathe = (profile, name, opts = {}) => s.mesh(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), opts.seg || 48, opts.from || 0, opts.arc ?? Math.PI * 2), name, { side: 'double', ...drop(opts, 'seg', 'arc', 'from') });
  /** Flat outline [[x, y], …] pushed out to a depth (centred on z). */
  s.extrude = (outline, depth, name, opts = {}) => {
    const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
    const b = opts.bevel || 0;
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 20 });
    g.translate(0, 0, -depth / 2);
    return s.mesh(g, name, drop(opts, 'bevel'));
  };
  /** Smooth pipe through fixed points. */
  s.tube = (points, r, name, opts = {}) => s.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(vec), Boolean(opts.closed), 'catmullrom', opts.tension ?? 0.5), opts.seg || points.length * 10, r, 12, Boolean(opts.closed)), name, drop(opts, 'closed', 'seg', 'tension'));
  /** Blob: a sphere pushed in and out by smooth noise; for cells, rocks, clouds. */
  s.blob = (r, name, { bump = 0.12, seed = 1, seg = 5, squash = [1, 1, 1], ...opts } = {}) => {
    const g = new THREE.IcosahedronGeometry(r, seg);
    const pos = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = v.clone().normalize();
      const k = 1 + bump * wobble(n.x * 2.1 + seed, n.y * 2.1 - seed * 1.7, n.z * 2.1 + seed * 0.6);
      pos.setXYZ(i, v.x * k * squash[0], v.y * k * squash[1], v.z * k * squash[2]);
    }
    if (opts.flat) return s.mesh(g, name, opts);
    const m = mergeSmooth(g);
    return s.mesh(m, name, opts);
  };

  /** Smooth living shape out of balls and limbs that melt together: see js/sim/sculpt.js. */
  s.sculpt = (parts, name, { cell = 0.05, melt = 0.08, ...opts } = {}) => {
    const mixed = parts.some((p) => p.name && p.name !== name);
    const g = sculpted(parts, { cell: s.low ? cell * 1.5 : cell, melt, name }, mixed ? (n) => tone(n || name) : null, c.dark);
    return s.mesh(g, mixed ? '#ffffff' : name, mixed ? { rough: SURFACES[name]?.rough, ...opts, vertexColors: true } : opts);
  };
  /** Skin over rings [{ at: [x, y, z], r: 0.2 | [rx, ry], turn }]: hulls, horns, trunks, vessels. */
  s.loft = (rings, name, { seg, steps, closed, power, ...opts } = {}) => s.mesh(loftGeometry(rings, { seg, steps, closed, power }), name, opts);

  /**
   * Many copies of one shape (particles, molecules, trees…): .at(i, x, y, z, scale), .turn(i, x, y, z,
   * scale, quaternion), .tint(i, colour), then .done() once per change. shape: 'ball' | a geometry.
   */
  s.many = (shape, count, name, { r = 0.1, seg, ...opts } = {}) => {
    const g = shape === 'ball' ? new THREE.IcosahedronGeometry(r, fine ? Math.max(seg ?? 0, count > 3000 ? 1 : count > 1500 ? 2 : count > 500 ? 3 : count > 150 ? 5 : 7) : seg ?? (count > 1500 ? 1 : count > 400 ? 2 : 3)) : shape;
    const o = split(opts);
    const mesh = new THREE.InstancedMesh(g, s.mat('#ffffff', { rough: SURFACES[name]?.rough, metal: SURFACES[name]?.metal, ...o.mat, key: name }), count);
    const base = tone(name);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) base.toArray(col, i * 3);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(col, 3);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.castShadow = o.cast && !(o.mat.opacity < 0.6) && !o.mat.plain; mesh.receiveShadow = o.receive && !o.mat.plain;
    mesh.frustumCulled = false;
    const a = mesh.instanceMatrix.array;
    a.fill(0);
    for (let i = 0; i < count; i++) a[i * 16 + 15] = 1;
    const m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), tmp = new THREE.Color();
    const api = {
      mesh, count,
      at(i, x, y, z, k = 1) { const j = i * 16; a[j] = a[j + 5] = a[j + 10] = k; a[j + 1] = a[j + 2] = a[j + 4] = a[j + 6] = a[j + 8] = a[j + 9] = 0; a[j + 12] = x; a[j + 13] = y; a[j + 14] = z; return api; },
      turn(i, x, y, z, k, q) { m4.compose(v3.set(x, y, z), q, Array.isArray(k) ? s3.set(...k) : s3.setScalar(k)); m4.toArray(a, i * 16); return api; },
      tint(i, color) { (color?.isColor ? color : tmp.copy(tone(color))).toArray(col, i * 3); mesh.instanceColor.needsUpdate = true; return api; },
      show(n) { mesh.count = Math.max(0, Math.min(count, n)); return api; },
      hide(i) { return api.at(i, 0, -999, 0, 0); },
      done() { mesh.instanceMatrix.needsUpdate = true; return api; },
    };
    s.root.add(mesh);
    return api;
  };

  /** Thick line whose points may change every frame: .set(points). points: [[x,y,z]…] or Vector3s. */
  s.rope = (max, name, { r = 0.03, ...opts } = {}) => {
    const seg = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
    const bodies = s.many(seg, max, name, opts);
    const joints = s.many('ball', max + 1, name, { r: 1, seg: 1, ...opts });
    const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Quaternion();
    const g = {
      bodies, joints, r,
      set(points, radius = g.r) {
        const n = Math.min(points.length, max + 1);
        for (let i = 0; i < n; i++) {
          into(b, points[i]);
          joints.at(i, b.x, b.y, b.z, radius);
          if (i) {
            d.subVectors(b, a);
            const len = d.length() || 1e-6;
            q.setFromUnitVectors(UP, d.multiplyScalar(1 / len));
            bodies.turn(i - 1, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, [radius, len, radius], q);
          }
          a.copy(b);
        }
        bodies.show(Math.max(0, n - 1)); joints.show(n);
        bodies.done(); joints.done();
        return g;
      },
      tint(color) { for (let i = 0; i <= max; i++) { if (i < max) bodies.tint(i, color); joints.tint(i, color); } return g; },
      show(on) { bodies.mesh.visible = joints.mesh.visible = Boolean(on); return g; },
    };
    return g;
  };

  /** 3D arrow: .set(from, to) or .dir(from, vector, scale). Hidden when shorter than `min`. */
  s.arrow = (name = 'accent', { r = 0.045, head = 3.2, min = 0.02, ...opts } = {}) => {
    const g = new THREE.Group();
    const o = { rough: 0.6, cast: false, ...opts };
    const shaft = s.mesh(new THREE.CylinderGeometry(1, 1, 1, 14), name, o);
    const tip = s.mesh(new THREE.ConeGeometry(1, 1, 22), name, o);
    g.add(shaft, tip);
    s.root.add(g);
    const from = new THREE.Vector3(), to = new THREE.Vector3(), d = new THREE.Vector3();
    g.tip = to;
    g.set = (f, t) => {
      into(from, f); into(to, t);
      const len = d.subVectors(to, from).length();
      g.visible = len > min;
      if (!g.visible) return g;
      const hl = Math.min(len * 0.55, r * head * 2), k = Math.min(1, len / (r * head * 2.2));
      g.position.copy(from);
      g.quaternion.setFromUnitVectors(UP, d.divideScalar(len));
      shaft.scale.set(r * k, len - hl, r * k); shaft.position.y = (len - hl) / 2;
      tip.scale.set(r * head * 0.75 * k, hl, r * head * 0.75 * k); tip.position.y = len - hl / 2;
      return g;
    };
    g.dir = (f, v, k = 1) => { into(from, f); into(d, v); return g.set(from.clone(), from.clone().addScaledVector(d, k)); };
    return g;
  };

  /** Height field of nx × nz cells over w × d: .set((x, z) => y, (x, z, y) => colour?) */
  s.surface = (nx, nz, w, d, name, opts = {}) => {
    const g = new THREE.PlaneGeometry(w, d, nx, nz);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    const paint = Boolean(opts.paint);
    if (paint) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pos.count * 3).fill(1), 3));
    const mesh = s.mesh(g, paint ? '#ffffff' : name, { side: 'double', ...drop(opts, 'paint'), vertexColors: paint });
    s.root.add(mesh);
    mesh.set = (fn, color) => {
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i), y = fn(x, z);
        pos.setY(i, y);
        if (color && paint) color(x, z, y).toArray(g.attributes.color.array, i * 3);
      }
      pos.needsUpdate = true;
      if (paint && color) g.attributes.color.needsUpdate = true;
      g.computeVertexNormals();
      return mesh;
    };
    return mesh;
  };

  /** Soft round light (sun halo, flame, spark). .tone(colour), .scale, .material.opacity work as usual. */
  s.glow = (name, size = 1, { opacity = 0.8, add = true } = {}) => {
    if (!Number.isFinite(size)) throw new Error(`glow(colour, size): size is ${size}`);
    const { uv, float, smoothstep, length } = THREE.TSL;
    const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: add && (c.dark || s.spec.mood === 'night') ? THREE.AdditiveBlending : THREE.NormalBlending });
    m.color = tone(name);
    m.opacity = opacity;
    const fall = float(1).sub(smoothstep(0.0, 0.5, length(uv().sub(0.5))));
    m.opacityNode = fall.mul(fall).mul(THREE.TSL.materialOpacity);
    const sp = new THREE.Sprite(m);
    sp.scale.setScalar(size);
    return sp;
  };

  /**
   * GPU particles (compute shader on WebGPU, transform feedback on WebGL2). All functions get and
   * return TSL nodes: init({ i, pos, vel, rand }) and step({ i, pos, vel, dt, time, rand }) assign to
   * pos / vel; colour({ pos, vel, i, rand }) returns a vec3. rand(k) is a fixed random number 0–1 for
   * this particle. Returns { mesh, reset(), step(dt) }: call .step(dt) in update().
   */
  s.particles = (count, { size = 0.05, name = 'accent', opacity = 1, init, step, colour, sizeNode, add = false, soft = true }) => {
    const T = THREE.TSL;
    const pos = T.instancedArray(count, 'vec3'), vel = T.instancedArray(count, 'vec3');
    const dt = T.uniform(0), time = T.uniform(0);
    const args = () => {
      const i = T.instanceIndex;
      return { i, n: count, pos: pos.element(i), vel: vel.element(i), dt, time, rand: (k = 0) => T.hash(i.add(T.uint(k * 7919 + 13))) };
    };
    const initNode = T.Fn(() => { init(args()); })().compute(count);
    const stepNode = step ? T.Fn(() => { step(args()); })().compute(count) : null;
    const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
    m.positionNode = pos.toAttribute();
    const drawArgs = { pos: pos.toAttribute(), vel: vel.toAttribute(), i: T.instanceIndex, time, rand: (k = 0) => T.hash(T.instanceIndex.add(T.uint(k * 7919 + 13))) };
    m.colorNode = colour ? colour(drawArgs) : T.color(tone(name));
    m.scaleNode = sizeNode ? sizeNode(drawArgs) : T.float(size);
    const d = T.length(T.uv().sub(0.5));
    m.opacityNode = T.float(opacity).mul(soft ? T.smoothstep(0.5, 0.1, d) : T.step(d, 0.48));
    const mesh = new THREE.Sprite(m);
    mesh.count = count;
    mesh.frustumCulled = false;
    s.root.add(mesh);
    const api = {
      mesh, pos, vel, dt, time,
      reset() { s.renderer.compute(initNode); return api; },
      step(d2) { dt.value = d2; time.value += d2; if (stepNode && d2 > 0) s.renderer.compute(stepNode); return api; },
    };
    return api.reset();
  };

  /** Floor that only shows shadows (default) or a coloured disc. */
  s.ground = (y = 0, { size = 60, name, r } = {}) => {
    if (name) return s.add(s.disc(r || size, name, { rough: 0.95 }), 0, y, 0);
    const m = new THREE.ShadowNodeMaterial({ opacity: c.dark ? 0.45 : 0.2, transparent: true });
    m.color = new THREE.Color(c.dark ? '#000000' : '#3b2f1f');
    const g = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m);
    g.rotation.x = -Math.PI / 2;
    g.position.y = y;
    g.receiveShadow = true;
    s.root.add(g);
    return g;
  };

  /** Texture painted with 2D canvas calls: s.paint(w, h, (ctx, w, h) => …) → use as material.map. */
  s.paint = (w, h, fn) => {
    const el = document.createElement('canvas');
    el.width = w; el.height = h;
    fn(el.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(el);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  s.textured = (geometry, texture, { rough = 0.9, plain = false, opacity = 1, side, cast = true, receive = true } = {}) => {
    const M = plain ? THREE.MeshBasicNodeMaterial : THREE.MeshStandardNodeMaterial;
    const m = new M({ map: texture, transparent: opacity < 1, opacity, side: side === 'double' ? THREE.DoubleSide : THREE.FrontSide });
    if (!plain) m.roughness = rough;
    const mesh = new THREE.Mesh(geometry, m);
    mesh.castShadow = cast && !plain; mesh.receiveShadow = receive && !plain;
    return mesh;
  };
}

// ---------- helpers ----------

/** The longest side of a shape: the way the grain of its wood runs. */
function grainOf(g, name, mat) {
  if (!(SURFACES[name]?.grain || ['wood', 'darkwood', 'planks', 'bark'].includes(mat.tex)) || !g.attributes?.position) return 'y';
  g.computeBoundingBox();
  const { min, max } = g.boundingBox, x = max.x - min.x, y = max.y - min.y, z = max.z - min.z;
  return y >= x && y >= z ? 'y' : x >= z ? 'x' : 'z';
}

/** Cylinder with a small rounded edge at both ends, centred like THREE.CylinderGeometry. */
function softCylinder(top, base, h, seg, e) {
  const pts = [[0, -h / 2]], k = 4;
  for (let i = 0; i <= k; i++) { const a = (i / k) * Math.PI / 2; pts.push([base - e + Math.sin(a) * e, -h / 2 + e - Math.cos(a) * e]); }
  for (let i = 0; i <= k; i++) { const a = (i / k) * Math.PI / 2; pts.push([top - e + Math.cos(a) * e, h / 2 - e + Math.sin(a) * e]); }
  pts.push([0, h / 2]);
  return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(Math.max(0, x), y)), seg);
}

export const vec = (v) => (v.isVector3 ? v : new THREE.Vector3(v[0], v[1], v[2]));
const into = (out, v) => (v.isVector3 ? out.copy(v) : v.isObject3D ? v.getWorldPosition(out) : out.set(v[0], v[1], v[2]));
const drop = (o, ...keys) => { const r = { ...o }; for (const k of keys) delete r[k]; return r; };

/** Smooth, cheap 3D noise in about −1…1. */
export function wobble(x, y, z) {
  return (Math.sin(x * 1.7 + Math.sin(y * 1.3 + z)) + Math.sin(y * 1.9 + Math.sin(z * 1.1 - x * 0.7)) + Math.sin(z * 1.5 + Math.sin(x * 1.6 + y * 0.4))) / 3;
}

function roundedBox(w, h, d, r) {
  const k = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const g = new THREE.BoxGeometry(w, h, d, 6, 6, 6);
  const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), q = new THREE.Vector3();
  const half = [w / 2 - k, h / 2 - k, d / 2 - k];
  // Spread the outer rows of vertices over the rounded edge, keep the inner ones on the flat face.
  const map = (x, full, inner) => { const t = (x / full) * 2; const a = Math.abs(t); return Math.sign(t) * (a > 0.6 ? inner + ((a - 2 / 3) / (1 / 3)) * k : (a / (2 / 3)) * inner); };
  for (let i = 0; i < p.count; i++) {
    v.set(map(p.getX(i), w, half[0]), map(p.getY(i), h, half[1]), map(p.getZ(i), d, half[2]));
    q.set(Math.max(-half[0], Math.min(half[0], v.x)), Math.max(-half[1], Math.min(half[1], v.y)), Math.max(-half[2], Math.min(half[2], v.z)));
    v.sub(q);
    if (v.lengthSq() < 1e-12) v.set(n.getX(i), n.getY(i), n.getZ(i));
    v.normalize();
    p.setXYZ(i, q.x + v.x * k, q.y + v.y * k, q.z + v.z * k);
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

// Icosahedron triangles do not share vertices; welding them gives smooth shading after displacement.
function mergeSmooth(g) {
  const p = g.attributes.position;
  const map = new Map(), verts = [], index = [];
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
    if (!map.has(key)) { map.set(key, verts.length / 3); verts.push(p.getX(i), p.getY(i), p.getZ(i)); }
    index.push(map.get(key));
  }
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  m.setIndex(index);
  m.computeVertexNormals();
  return m;
}
