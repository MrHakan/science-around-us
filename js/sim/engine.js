// The 3D stage. One WebGPU renderer (WebGL2 where WebGPU is missing) is shared by the whole visit
// and moved from page to page. A simulation (js/sims/<id>.js) is a plain description — parameters,
// camera views, notes, readouts — plus a build(s) function that models the idea. The same
// description drives the lab's controls, the popup notes and the step-by-step question stories.
// The guide for writing one is docs/sims.md.
import * as THREE from '../vendor/three.js';
import { colors, clamp, fontFamily, prefersReducedMotion, rng } from '../kit.js';
import { attachShapes } from './shapes.js';
import { createOverlay } from './overlay.js';
import { shadedPipeline, studioRoom } from './studio.js';
import { onScan } from './surfaces.js';
import { tidyText } from './tidy.js';

export { THREE };
export const TSL = THREE.TSL;

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// ---------- the shared renderer ----------

let shared = null;
let tooSlow = false; // this device could not keep up with the soft shade
let pixelRatio = 0;
// Switches for tests and slow machines, kept in the browser: around-us:quality = 'low',
// around-us:renderer = 'webgl' (also ?renderer=webgl) or 'offscreen' (draw without showing).
const flag = (name, value) => { try { return localStorage.getItem(`around-us:${name}`) === value || new URLSearchParams(location.search).get(name) === value; } catch { return false; } };
const lowQuality = () => flag('quality', 'low');
const wantWebGL = () => flag('renderer', 'webgl');

function getRenderer() {
  shared ??= (async () => {
    const low = lowQuality();
    const renderer = new THREE.WebGPURenderer({ antialias: !low, forceWebGL: wantWebGL(), powerPreference: 'high-performance' });
    await renderer.init();
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.onDeviceLost = () => { shared = null; };
    pixelRatio = low ? 0.75 : Math.min(2, window.devicePixelRatio || 1);
    return renderer;
  })();
  shared.catch(() => { shared = null; });
  return shared;
}

// ---------- backgrounds ----------

// mood: [top, bottom] of the backdrop in the light and dark theme. 'night' always looks like night.
const MOODS = {
  paper: null, // the panel colour, so the scene sits on the page
  page: null, // the page colour (home)
  sky: { light: ['#8dbde0', '#eaf1ec'], dark: ['#16243a', '#46525c'] },
  sea: { light: ['#6fb0c4', '#174a66'], dark: ['#1f5468', '#07202f'] },
  night: { light: ['#070a14', '#141a2b'], dark: ['#070a14', '#141a2b'] },
  warm: { light: ['#f3dfc4', '#fbf3e6'], dark: ['#2c2118', '#1d1812'] },
  body: { light: ['#f2d9d0', '#fbeee8'], dark: ['#331d1c', '#1d1312'] },
};

function backdrop(scene, mood, c) {
  const pair = MOODS[mood]?.[c.dark ? 'dark' : 'light'];
  if (!pair) { scene.background = new THREE.Color(mood === 'page' ? c.paper : c.panel); return; }
  const { mix, color, screenUV, smoothstep } = TSL;
  scene.backgroundNode = mix(color(pair[0]), color(pair[1]), smoothstep(0, 1, screenUV.y));
}

// ---------- camera ----------

const toVec = (v) => (v?.isVector3 ? v.clone() : new THREE.Vector3(...(v || [0, 0, 0])));

/** Orbit camera. Views are { from: [x,y,z], at: [x,y,z], fov }; moves between them are eased. */
class Rig {
  constructor(camera, { under = false, zoom = [0.45, 2.2] } = {}) {
    Object.assign(this, { camera, under, zoom });
    this.now = { at: new THREE.Vector3(), r: 10, th: 0, ph: 1, fov: 32 };
    this.goal = null;
    this.spin = { th: 0, ph: 0 };
    this.aspect = 1.6;
    this.homeR = 10;
    this.wide = 1.5;
  }

  static polar(view) {
    const at = toVec(view.at);
    const d = toVec(view.from).sub(at);
    const r = Math.max(0.01, d.length());
    return { at, r, th: Math.atan2(d.x, d.z), ph: Math.acos(clamp(d.y / r, -1, 1)), fov: view.fov || 32, tall: view.tall };
  }

  go(view, seconds = 1.5) {
    const to = Rig.polar(view);
    this.homeR = to.r;
    this.wide = to.tall ? 1 : 1.5;
    this.spin.th = this.spin.ph = 0;
    if (!(seconds > 0)) { this.now = { ...to, at: to.at.clone() }; this.goal = null; this.apply(); return; }
    const from = { ...this.now, at: this.now.at.clone() };
    let dth = (to.th - from.th) % (Math.PI * 2);
    if (dth > Math.PI) dth -= Math.PI * 2; else if (dth < -Math.PI) dth += Math.PI * 2;
    to.th = from.th + dth;
    this.goal = { from, to, t: 0, seconds };
  }

  orbit(dth, dph) {
    this.goal = null;
    this.now.th += dth;
    this.now.ph = clamp(this.now.ph + dph, 0.06, this.under ? Math.PI - 0.06 : 1.53);
  }

  dolly(k) {
    this.goal = null;
    this.now.r = clamp(this.now.r * k, this.homeR * this.zoom[0], this.homeR * this.zoom[1]);
  }

  get moving() { return Boolean(this.goal) || Math.abs(this.spin.th) + Math.abs(this.spin.ph) > 1e-4; }

  update(dt) {
    if (this.goal) {
      const g = this.goal;
      g.t = Math.min(1, g.t + dt / g.seconds);
      const k = ease(g.t);
      this.now.at.lerpVectors(g.from.at, g.to.at, k);
      this.now.r = g.from.r * (g.to.r / g.from.r) ** k;
      this.now.th = g.from.th + (g.to.th - g.from.th) * k;
      this.now.ph = g.from.ph + (g.to.ph - g.from.ph) * k;
      this.now.fov = g.from.fov + (g.to.fov - g.from.fov) * k;
      if (g.t >= 1) this.goal = null;
    } else if (this.moving) {
      const { th, ph } = this.spin;
      this.now.th += th * dt; this.now.ph = clamp(this.now.ph + ph * dt, 0.06, this.under ? Math.PI - 0.06 : 1.53);
      const f = Math.exp(-dt * 5);
      this.spin.th *= f; this.spin.ph *= f;
    }
    this.apply();
  }

  apply() {
    const { at, r, th, ph, fov } = this.now;
    // Narrow stages (phones) step back so the same width of the scene stays in view. A view of
    // something tall sets tall: true and keeps its size.
    const R = r * Math.max(1, this.wide / this.aspect);
    this.camera.position.set(at.x + R * Math.sin(ph) * Math.sin(th), at.y + R * Math.cos(ph), at.z + R * Math.sin(ph) * Math.cos(th));
    this.camera.lookAt(at);
    this.camera.near = Math.max(0.01, R / 200);
    this.camera.far = R * 60;
    this.camera.fov = fov;
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
  }
}

// ---------- the simulation stage ----------

const kindOf = (d) => (d.options ? 'choice' : typeof d.value === 'boolean' ? 'toggle' : 'range');

/**
 * Puts a simulation on the page. `lab` comes from kit.js (controls, loop, readouts, clean-up).
 * Returns { set, view, act, memos, speed, … } — what the question stories drive.
 */
export async function mountSim(lab, spec, { aspect = 16 / 10, minHeight = 300, maxHeight = 620, spots = true, view: firstView = 'home' } = {}) {
  let alive = true;
  lab.onDispose(() => { alive = false; });
  const renderer = await getRenderer();
  if (!alive) return null;

  const { stage } = lab;
  const calm = prefersReducedMotion();
  const frame = lab.element('div', 'sim');
  const canvas = renderer.domElement;
  canvas.className = 'sim-canvas';
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', `${spec.label}. 3D scene: arrow keys turn the view, plus and minus zoom, zero resets it.`);
  frame.append(canvas);
  frame.classList.toggle('on-dark', spec.mood === 'night' || spec.mood === 'sea');

  const camera = new THREE.PerspectiveCamera(32, 1.6, 0.1, 500);
  const rig = new Rig(camera, spec.camera);
  const overlay = createOverlay(frame, { lab, calm });

  // ----- parameters: one store for the controls, the stories and the model -----
  const p = {};
  const defs = spec.params || {};
  for (const [k, d] of Object.entries(defs)) p[k] = d.value;
  const widgets = {};
  const tweens = new Map();
  let live = null; // what build() returned
  let out = null; // the readouts under the scene
  // What each view (value of `mode`) read last. A model that only reads when something changes would otherwise
  // leave the numbers of the view before under the new one.
  let told = {}, shown;
  // A control that the current view hides belongs to another view, and so do the numbers its handler reads.
  let owners = null;
  const read = (key, text) => {
    for (const m of owners || [p.mode]) (told[m] ??= {})[key] = text;
    if (!owners) out?.set(key, text);
  };
  const handle = (k) => {
    const hidden = defs[k].when && !defs[k].when(p), before = owners;
    const views = hidden && defs.mode?.options ? defs.mode.options.map((o) => o.value ?? o).filter((m) => defs[k].when({ ...p, mode: m })) : [];
    owners = views.length ? views : null;
    try { live?.on?.[k]?.(p[k]); } finally { owners = before; }
  };
  const syncVisible = () => {
    for (const [k, d] of Object.entries(defs)) if (d.when && widgets[k]) widgets[k].el.hidden = !d.when(p);
    if (!out || p.mode === shown) return;
    shown = p.mode;
    for (const [k, l] of Object.entries(spec.readouts)) { out.name(k, labelOf(l)); out.set(k, told[shown]?.[k] ?? '—'); }
  };
  const assign = (k, v) => {
    if (!(k in defs)) throw new Error(`${spec.id}: unknown parameter "${k}"`);
    if (kindOf(defs[k]) === 'range') v = clamp(Number(v), defs[k].min, defs[k].max);
    if (p[k] === v) return;
    p[k] = v;
    if (widgets[k]) widgets[k].value = v;
    handle(k);
    syncVisible();
    invalidate();
  };
  // A choice that switches scenes brings its camera along: the option's `view`, or the view named like it.
  const lookAt = (k) => {
    const d = defs[k], o = d.options.find((x) => (x.value ?? x) === p[k]);
    const name = o?.view ?? (spec.views[p[k]] ? p[k] : k === 'mode' && p[k] === d.value ? 'home' : null);
    if (name) view(name);
  };
  for (const [k, d] of Object.entries(defs)) {
    const kind = kindOf(d);
    const user = (v) => { tweens.delete(k); if (p[k] === v) return; p[k] = v; handle(k); syncVisible(); invalidate(); };
    if (kind === 'choice') {
      const options = d.options.map((o) => (typeof o === 'object' ? o : { value: o, label: String(o) }));
      widgets[k] = lab.choice({ label: d.label, options, value: d.value, onChange: (v) => { user(v); lookAt(k); } });
    } else if (kind === 'toggle') widgets[k] = lab.toggle({ label: d.label, value: d.value, onChange: user });
    else widgets[k] = lab.slider({ ...d, onInput: user });
  }
  const actions = Object.entries(spec.actions || {});
  const act = (name) => {
    if (!live?.act?.[name]) throw new Error(`${spec.id}: unknown action "${name}"`);
    live.act[name]();
    invalidate();
  };
  const press = (name) => { const before = { ...p }; act(name); Object.keys(defs).filter((k) => defs[k].options && p[k] !== before[k]).forEach(lookAt); };
  if (actions.length) lab.buttons(actions.map(([name, a]) => ({ label: a.label ?? a, kind: a.primary ? 'primary' : undefined, onClick: () => press(name) })));
  // A label is a text, or one text for each value of `mode`: { loop: 'Heart', skin: 'Vein' }.
  const labelOf = (label) => (typeof label === 'string' ? label : label[p.mode]);
  out = spec.readouts ? lab.readouts(Object.entries(spec.readouts).map(([key, label]) => ({ key, label: labelOf(label) }))) : null;

  // ----- optional 2D chart strip under the scene -----
  let chart = null;
  if (spec.chart) {
    const host = lab.element('div', 'sim-chart');
    chart = lab.canvas({ host, aspect: 100, minHeight: spec.chart.height || 130, maxHeight: spec.chart.height || 130, label: spec.chart.label || 'Chart' });
  }
  if (spec.caption) lab.caption(spec.caption);

  let currentView = firstView;
  let spotsOn = spots;
  let memoList = [];
  const aimMemo = (m) => { if (!anchors[m.at]) throw new Error(`${spec.id}: unknown anchor "${m.at}"`); return { ...m, target: anchors[m.at] }; };

  // ----- building and rebuilding (a theme change rebuilds with the current parameters) -----
  // Soft shade in corners: not at low quality, not for space scenes, and the first thing a slow device drops.
  let shaded = null, shadeOn = !lowQuality() && spec.shade !== 0 && spec.shadow !== 0 && !spec.heavy && !tooSlow;
  const paintChart = () => { if (!chart) return; chart.clear(); if (live.chart) tidyText(chart.ctx, chart.w, chart.h, () => live.chart(chart.ctx, chart.w, chart.h, chartColors)); };
  let scene, s, anchors, picks, chartColors, elapsed = 0, speed = 1, dirty = true;
  const place = new THREE.Vector3();
  const resolve = (target, into = new THREE.Vector3()) => {
    const v = typeof target === 'function' ? target() : target;
    if (!v) return null;
    if (v.isObject3D) return v.getWorldPosition(into);
    if (v.isVector3) return into.copy(v);
    return into.set(v[0], v[1], v[2]);
  };
  const dispose = () => {
    live?.dispose?.();
    shaded?.dispose(); shaded = null;
    scene?.traverse((o) => {
      o.geometry?.dispose?.();
      for (const m of [].concat(o.material || [])) { m.map?.dispose?.(); m.dispose?.(); }
      if (o.isInstancedMesh) o.dispose();
      o.shadow?.dispose?.();
    });
    overlay.clear();
    live = null;
  };
  const build = () => {
    dispose();
    scene = new THREE.Scene();
    const c = colors(lab.field, frame);
    chartColors = { ...colors(lab.field, stage), sans: fontFamily('ui') };
    backdrop(scene, spec.mood || 'paper', c);
    const night = spec.mood === 'night';
    // A soft room shines on everything (reflections in metal and glass); the sky light gives way to it.
    const soft = !lowQuality();
    if (soft) { scene.environment = studioRoom(renderer); scene.environmentIntensity = night ? 0.16 : c.dark ? 0.4 : 0.5; }
    const hemi = new THREE.HemisphereLight('#ffffff', c.dark || night ? '#3a3f55' : '#c9b89a', (night ? 0.5 : c.dark ? 1.25 : 1.75) * (soft ? 0.5 : 1));
    const key = new THREE.DirectionalLight(c.dark && !night ? '#ffe9cf' : '#fff6e8', night ? 2.8 : c.dark ? 1.9 : 2.1);
    const reach = spec.shadow ?? 6;
    key.position.set(0.55, 1, 0.65).normalize().multiplyScalar(reach * 3 || 10);
    if (reach) {
      key.castShadow = true;
      key.shadow.mapSize.setScalar(lowQuality() ? 512 : 2048);
      Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: reach * 6 });
      key.shadow.normalBias = reach * 0.004;
      key.shadow.radius = 3;
    }
    scene.add(hemi, key, key.target);
    anchors = {};
    picks = [];
    s = {
      THREE, TSL, scene, camera, renderer, lab, c, p, calm, hemi, key, spec, frame,
      root: scene,
      rng, low: lowQuality(),
    get speed() { return speed; },
      set: assign,
      /** Name a place that notes, memos and stories can point at. */
      anchor(name, target) {
        if (name in anchors) console.error(`${spec.id}: anchor "${name}" is defined twice; the first one is lost`);
        anchors[name] = target; return target;
      },
      /** A text tag that follows a 3D point. */
      label: (text, target, opts) => overlay.label(text, target, opts),
      keepClear: (a, b) => overlay.keepClear(a, b),
      /** A tag that is a link to another page of the site. */
      pin: (text, url, target, opts) => overlay.pin(text, url, target, opts),
      read,
      announce: (text) => lab.announce(text),
      /** Let the reader drag an object: plane is 'xy' | 'xz' | 'yz' | 'view'; onMove gets a Vector3. */
      drag(object, { plane = 'view', onMove, onEnd } = {}) { picks.push({ object, plane, onMove, onEnd }); return object; },
      onClick(object, fn) { picks.push({ object, click: fn }); return object; },
      resolve,
    };
    attachShapes(s);
    told = {};
    live = spec.build(s) || {};
    for (const k of Object.keys(defs)) handle(k);
    for (const [name, note] of Object.entries(spec.notes || {})) if (anchors[name]) overlay.spot(name, note, anchors[name]);
    overlay.showSpots(spotsOn);
    if (memoList.length) overlay.memos(memoList.map(aimMemo));
    dirty = true;
  };

  // ----- pointer, wheel and keyboard -----
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const aim = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  };
  const hitPick = () => {
    let best = null, near = Infinity;
    for (const pick of picks) {
      if (pick.object.visible === false) continue;
      const h = ray.intersectObject(pick.object, true)[0];
      if (h && h.distance < near) { near = h.distance; best = { pick, point: h.point.clone() }; }
    }
    return best;
  };
  const plane = new THREE.Plane();
  const normals = { xy: [0, 0, 1], xz: [0, 1, 0], yz: [1, 0, 0] };
  const pointers = new Map();
  let grab = null, travel = 0, pinch = 0;
  lab.on(canvas, 'pointerdown', (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    travel = 0;
    aim(e);
    const h = pointers.size === 1 ? hitPick() : null;
    grab = null;
    if (h?.pick.onMove) {
      const n = normals[h.pick.plane] ? new THREE.Vector3(...normals[h.pick.plane]) : camera.getWorldDirection(new THREE.Vector3());
      plane.setFromNormalAndCoplanarPoint(n, h.point);
      grab = { ...h, offset: h.pick.object.getWorldPosition(new THREE.Vector3()).sub(h.point) };
      e.preventDefault();
    } else if (h) grab = h;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('grabbing');
  });
  lab.on(canvas, 'pointermove', (e) => {
    const last = pointers.get(e.pointerId);
    aim(e);
    if (!last) { canvas.classList.toggle('over-item', Boolean(picks?.length && hitPick())); return; }
    const dx = e.clientX - last.x, dy = e.clientY - last.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    travel += Math.abs(dx) + Math.abs(dy);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) rig.dolly(clamp(pinch / d, 0.8, 1.25));
      pinch = d;
    } else if (grab?.pick.onMove) {
      if (ray.ray.intersectPlane(plane, place)) grab.pick.onMove(place.clone().add(grab.offset));
    } else {
      rig.orbit(-dx * 0.0075, -dy * 0.006);
      rig.spin.th = -dx * 0.12; rig.spin.ph = -dy * 0.06;
    }
    invalidate();
  });
  const release = (e) => {
    if (!pointers.delete(e.pointerId)) return;
    pinch = 0;
    if (e.type === 'pointerup' && travel < 6 && grab?.pick.click) { grab.pick.click(grab.point); }
    if (grab?.pick.onMove) grab.pick.onEnd?.();
    grab = null;
    if (calm || travel < 6) rig.spin.th = rig.spin.ph = 0;
    canvas.classList.remove('grabbing');
    invalidate();
  };
  lab.on(canvas, 'pointerup', release);
  lab.on(canvas, 'pointercancel', release);
  // Plain scrolling keeps scrolling the page; Ctrl/⌘ + wheel (and trackpad pinch) zooms the scene.
  lab.on(canvas, 'wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); rig.dolly(Math.exp(clamp(e.deltaY, -60, 60) * 0.006)); invalidate(); }, { passive: false });
  lab.on(canvas, 'keydown', (e) => {
    const k = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.09], ArrowDown: [0, 0.09] }[e.key];
    if (k) rig.orbit(...k);
    else if (e.key === '+' || e.key === '=') rig.dolly(0.88);
    else if (e.key === '-') rig.dolly(1.14);
    else if (e.key === '0') view(currentView);
    else return;
    e.preventDefault();
    invalidate();
  });
  overlay.tools([
    { label: 'Zoom in', icon: '+', fn: () => { rig.dolly(0.8); invalidate(); } },
    { label: 'Zoom out', icon: '−', fn: () => { rig.dolly(1.25); invalidate(); } },
    { label: 'Reset the view', icon: '⟲', fn: () => view(currentView) },
  ]);

  // ----- size -----
  const size = { w: 0, h: 0 };
  // Models that compute every pixel (spec.heavy) may go coarser than the others on slow devices.
  let coarse = spec.heavy && lowQuality() ? 0.6 : 1;
  const ratio = () => pixelRatio * coarse;
  const fit = () => {
    const w = Math.max(240, frame.clientWidth || stage.clientWidth || 600);
    const fixed = Number(getComputedStyle(frame).getPropertyValue('--sim-height')); // set by the style of the share pictures
    const h = fixed || Math.round(clamp(w / (typeof aspect === 'function' ? aspect(w) : aspect), minHeight, maxHeight));
    if (w === size.w && h === size.h) return;
    Object.assign(size, { w, h });
    frame.style.height = `${h}px`;
    renderer.setPixelRatio(ratio());
    renderer.setSize(w, h, false);
    rig.aspect = w / h;
    rig.apply();
    invalidate();
  };
  const ro = new ResizeObserver(fit);
  ro.observe(frame);
  lab.onDispose(() => ro.disconnect());

  // ----- frames -----
  let frames = 0, slow = 0, lastNow = 0;
  const offscreen = flag('renderer', 'offscreen') ? new THREE.RenderTarget(400, 250) : null;
  const draw = (dt = 1 / 60) => {
    overlay.update({ camera, w: size.w, h: size.h, resolve, dt });
    renderer.setRenderTarget(offscreen);
    if (shadeOn && !offscreen) { shaded ??= shadedPipeline(renderer, scene, camera, { reach: (spec.shade ?? (spec.shadow || 6) * 0.07) }); shaded.render(); }
    else renderer.render(scene, camera);
    frames += 1;
  };
  const step = (dt) => {
    if (!live) return;
    for (const [k, w] of tweens) {
      w.t = Math.min(1, w.t + dt / w.seconds);
      assign(k, w.from + (w.to - w.from) * ease(w.t));
      if (w.t >= 1) tweens.delete(k);
    }
    const sdt = dt * speed;
    elapsed += sdt;
    live.update?.(sdt, elapsed);
    rig.update(dt);
    draw(dt);
    if (frames % 3 === 0 || dirty) paintChart();
    dirty = false;
  };
  // Device too slow for the current resolution? Lower it a notch.
  const pace = () => {
    const now = performance.now();
    const gap = now - lastNow;
    lastNow = now;
    if (gap > 1500) return; // the tab was asleep
    slow = gap > 90 ? slow + 4 : gap > 36 ? slow + 1 : Math.max(0, slow - 2); // very slow: react within a second
    if (slow <= 24) return;
    slow = 0;
    if (shadeOn) { shadeOn = false; tooSlow = true; shaded?.dispose(); shaded = null; return; }
    if (pixelRatio > 0.75) pixelRatio = Math.max(0.75, pixelRatio - (gap > 90 ? 0.5 : 0.25));
    else if (spec.heavy && coarse > 0.5) coarse = Math.max(0.5, coarse - 0.2);
    else return;
    size.w = 0; fit();
  };
  let raf = 0;
  /** Draw soon even while the lab is paused (camera moves, control changes). */
  function invalidate() {
    dirty = true;
    if (raf || !alive) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (!alive || !live || !lab.paused) return;
      rig.update(1 / 60);
      draw();
      if (rig.moving || overlay.pending) invalidate();
    });
  }
  lab.onDispose(() => cancelAnimationFrame(raf));
  lab.onDispose(onScan(invalidate)); // a material scan has arrived

  function view(name, seconds) {
    const v = typeof name === 'string' ? spec.views[name] : name;
    if (!v) throw new Error(`${spec.id}: unknown view "${name}"`);
    currentView = name;
    rig.go(v, seconds ?? (calm || lab.paused ? 0 : 1.5));
    invalidate();
  }

  build();
  fit();
  view(firstView, 0);
  syncVisible();
  try { await renderer.compileAsync(scene, camera); } catch { /* compiled on first draw instead */ }
  if (!alive) return null;
  lab.on(window, 'themechange', () => { build(); fit(); invalidate(); });
  lab.onDispose(() => { dispose(); overlay.dispose(); if (canvas.parentElement === frame) canvas.remove(); });
  lab.loop((dt) => { pace(); step(dt); });
  frame.classList.add('ready');

  const api = {
    spec, lab, frame, p, overlay, calm,
    set(values, { seconds = 1.4 } = {}) {
      for (const [k, v] of Object.entries(values)) {
        if (!(k in defs)) throw new Error(`${spec.id}: unknown parameter "${k}"`);
        if (kindOf(defs[k]) === 'range' && seconds > 0 && !calm && !lab.paused) tweens.set(k, { from: p[k], to: clamp(v, defs[k].min, defs[k].max), t: 0, seconds });
        else { tweens.delete(k); assign(k, v); }
      }
      if (lab.paused) lab.redraw();
    },
    /** Back to the starting state (and camera). */
    reset({ camera = true } = {}) { tweens.clear(); for (const [k, d] of Object.entries(defs)) { p[k] = d.value; if (widgets[k]) widgets[k].value = d.value; } speed = 1; build(); syncVisible(); if (camera) view(firstView, 0); invalidate(); },
    view, act,
    get currentView() { return currentView; },
    get speed() { return speed; },
    set speed(v) { speed = v; },
    /** Show popup memos: [{ at: anchor name, title, text }]. */
    memos(list) { memoList = list; overlay.memos(list.map(aimMemo)); invalidate(); },
    spots(on) { spotsOn = on; overlay.showSpots(on); invalidate(); },
    get anchors() { return Object.keys(anchors); },
    get frames() { return frames; },
    get backend() { return renderer.backend.isWebGPUBackend ? 'webgpu' : 'webgl2'; },
    /** Test helpers: move model time on without drawing, draw once, read the picture back. */
    advance(dt) {
      for (const [k, w] of tweens) { w.t = Math.min(1, w.t + dt / w.seconds); assign(k, w.from + (w.to - w.from) * ease(w.t)); if (w.t >= 1) tweens.delete(k); }
      elapsed += dt * speed; live.update?.(dt * speed, elapsed); rig.update(dt); overlay.update({ camera, w: size.w, h: size.h, resolve, dt });
    },
    draw() { draw(0); paintChart(); },
    snapshot: (w, h) => snapshot(renderer, scene, camera, w, h),
    renderer,
    get scene() { return scene; },
    camera,
  };
  window.__SIM__ = api; // used by the browser tests
  lab.onDispose(() => { if (window.__SIM__ === api) window.__SIM__ = null; });
  return api;
}

/** Draws into an off-screen target and returns a data URL (headless WebGPU cannot present canvases). */
async function snapshot(renderer, scene, camera, w, h) {
  const target = new THREE.RenderTarget(w, h);
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  const px = await renderer.readRenderTargetPixelsAsync(target, 0, 0, w, h);
  const el = document.createElement('canvas');
  el.width = w; el.height = h;
  const ctx = el.getContext('2d'), img = ctx.createImageData(w, h), row = px.length / h;
  const srgb = (v) => { const x = v / 255; return 255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w * 4; x++) img.data[y * w * 4 + x] = x % 4 === 3 ? 255 : srgb(px[y * row + x]);
  ctx.putImageData(img, 0, 0);
  target.dispose();
  return el.toDataURL('image/jpeg', 0.85);
}
