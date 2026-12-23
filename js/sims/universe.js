// The universe, two scenes: an endless crowd of galaxies in growing space (standard expansion history, 68 km/s
// per megaparsec, 31 % matter), seen from any galaxy you like, and a night sky that fills with stars the
// longer light has had time to arrive. In the first scene 1 unit = 1 billion light-years today.
import { fmt, clamp } from '../kit.js';
import { person, telescope, tree, house } from '../sim/props.js';
import { wobble } from '../sim/shapes.js';

const H0 = 67.7, OM = 0.311, GYR = 977.8 / H0; // GYR: 1 / H0 in billion years
const K = Math.sqrt(1 - OM), size = (t) => ((OM / (1 - OM)) * Math.sinh((1.5 * K * t) / GYR) ** 2) ** (1 / 3); // how large space is; today = 1
const rate = (a) => H0 * Math.sqrt(OM / a ** 3 + 1 - OM); // km/s per megaparsec
const NOW = 13.8, NEAR = 0.33, SIDE = [42, 27, 24], HOMES = { us: [0, 0, 0], one: [2.9, 0.5, 1.2], two: [-3.1, -0.9, -1.4] };
const FACES = ['#ffe3b8', '#cfe0ff', '#ffd0a0', '#e7ecff', '#ffc7c0'];
// The sky scene: v is the slider, share() the part of the sky covered by stars. In the real universe a line of sight
// would meet a star after about 10^23 light-years, some 7 million million times farther than light has come so far.
const FILL = 5.6, part = (v) => (v < 0.02 ? 0 : 0.03 + 0.97 * ((v - 0.02) / 0.98) ** 1.6), share = (v) => 1 - Math.exp(-part(v) * FILL);
const manyTimes = (v) => (v < 0.02 ? '13.8 billion years (real)' : `${fmt(Math.max(1, part(v) * FILL * 7), 0)} million million times longer`);

export default {
  id: 'universe',
  label: 'Galaxies in every direction, all moving away from each other, with arrows that are longer for farther galaxies',
  mood: 'night',
  shadow: 0,
  camera: { under: true, zoom: [0.3, 2] },
  views: {
    home: { from: [0, 3.4, 11], at: [0, 0, 0] },
    middle: { from: [0, 1.6, 6], at: [0, 0, 0] },
    sky: { from: [0, 0.5, 10], at: [0, 1.75, 0] },
    look: { from: [-0.6, 0.6, 6.4], at: [-0.2, 1.9, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'space', options: [{ value: 'space', label: 'Growing space', view: 'home' }, { value: 'sky', label: 'The dark sky' }] },
    age: { label: 'Age of the universe', min: 0.02, max: 30, step: 0.02, value: NOW, unit: 'billion years', digits: 1, when: (p) => p.mode === 'space' },
    home: { label: 'You stand on', value: 'us', options: [{ value: 'us', label: 'The Milky Way' }, { value: 'one', label: 'Galaxy A' }, { value: 'two', label: 'Galaxy B' }], when: (p) => p.mode === 'space' },
    arrows: { label: 'Show how fast they move away', value: true, when: (p) => p.mode === 'space' },
    wave: { label: 'Show a light wave', value: false, when: (p) => p.mode === 'space' },
    time: { label: 'Light has been travelling for', min: 0, max: 1, step: 0.005, value: 0, format: manyTimes, when: (p) => p.mode === 'sky' },
    radio: { label: 'See microwaves', value: false, when: (p) => p.mode === 'sky' },
  },
  actions: { play: { label: 'Play from the start', primary: true }, today: 'Today', reset: 'Reset' },
  readouts: { a: { space: 'Now', sky: 'The sky' }, b: { space: 'Distances', sky: 'Bright part' }, c: { space: 'Speed', sky: 'The light' }, d: { space: 'You see', sky: 'In numbers' } },
  notes: {
    you: { title: 'You are here', text: 'Click any other galaxy to stand there instead. The picture stays the same: everything moves away from you.' },
    farther: { title: 'A far galaxy', text: 'Twice as far away means twice as fast, because twice as much growing space lies in between.' },
    gap: { title: 'The dark between the stars', text: 'In this direction, too, there are stars. But their light has not had enough time to reach you.' },
    walker: { title: 'You, looking up', text: 'Along each line of sight you look back in time. The farther you look, the longer ago it was.' },
  },
  anchors: ['us', 'one', 'two', 'edge', 'wave', 'glow', 'full'],
  chart: { height: 128, label: 'Speed against distance for every galaxy, or a map of the stars whose light has arrived' },

  build(s) {
    const { p, THREE, TSL } = s, V = (...a) => new THREE.Vector3(...a), rand = s.rng(21);
    const hot = TSL.uniform(0), young = TSL.uniform(0), lit = TSL.uniform(1), cold = TSL.mix(TSL.color('#050710'), TSL.color('#10162a'), TSL.screenUV.y);
    s.scene.backgroundNode = TSL.mix(cold, TSL.mix(TSL.color('#ff9a4a'), TSL.color('#b5441c'), TSL.screenUV.y), hot);
    s.key.intensity = 1.4; s.hemi.intensity = 1.1;

    // ----- 1. growing space: galaxies sit at fixed places in it; the picture is always centred on your home -----
    const space = s.add(s.group()), N = s.low ? 3000 : 5400, V0 = 6.6;
    // A galaxy is a thin lens of light: two in three show spiral arms, the others are smooth.
    const flat = new THREE.SphereGeometry(1.9, 14, 6); flat.scale(1, 0.09, 1);
    const discs = s.many(flat, N, 'white', { plain: true }), cores = s.many('ball', N, 'white', { r: 0.2, plain: true, seg: 8 }); space.add(discs.mesh, cores.mesh);
    { const T = TSL, m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), q = T.positionGeometry.xz.div(1.9), r = T.length(q), lot = T.hash(T.instanceIndex), arms = T.cos(T.atan(q.y, q.x).mul(2).add(T.log(r.add(0.06)).mul(4.6)).add(lot.mul(40))).mul(0.5).add(0.5).pow(1.6);
      const light = T.exp(r.mul(-3.4)).mul(1.5), spiral = T.exp(r.mul(-2.1)).mul(1.35).mul(T.mix(1, arms.mul(1.25).add(0.12), T.smoothstep(0.1, 0.32, r))); m.opacityNode = T.mix(T.select(lot.lessThan(0.34).and(T.instanceIndex.greaterThan(2)), light, spiral), light, young).mul(T.smoothstep(1, 0.72, r)).mul(lit).clamp(0, 1); m.colorNode = T.mix(T.vec3(1.1, 1.04, 0.92), T.vec3(0.9, 0.98, 1.1), T.smoothstep(0.1, 0.6, r)); discs.mesh.material = m; }
    const facing = [[1.05, 0, 0.35], [0.8, 0, -0.5], [1.2, 0, 0.6]], spots = Array.from({ length: N }, (_, i) => { const fixed = Object.values(HOMES)[i]; return { x: fixed ? V(...fixed) : V(...SIDE.map((w) => rand.range(-w / 2, w / 2))), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6)), k: rand.range(0.75, 1.3), c: i < 3 ? ['#ffd76a', '#ff9d6b', '#7fb8ff'][i] : rand.pick(FACES) }; });
    facing.forEach((e, i) => spots[i].q.setFromEuler(new THREE.Euler(...e))); // the three homes show their arms
    spots.forEach((g, i) => { discs.tint(i, g.c); cores.tint(i, '#fff6e2'); });
    const ARROWS = 80, pointers = Array.from({ length: ARROWS }, () => { const a = s.arrow('violet', { r: 0.016, plain: true }); space.add(a); return a; });
    const ribbon = s.rope(180, 'white', { r: 0.025, plain: true }); space.add(ribbon.bodies.mesh, ribbon.joints.mesh); const waveColour = new THREE.Color();
    ribbon.bodies.mesh.material = ribbon.bodies.mesh.material.clone(); ribbon.joints.mesh.material = ribbon.bodies.mesh.material;
    const ringMark = s.ring(0.3, 0.014, 'yellow', { plain: true }); space.add(ringMark);
    s.label('you', () => space.visible && [0, 0.3, 0], { side: 'top', tone: 'warn' });
    let here = V(), shown = [], a = 1, custom = null, d = V(), target = null;
    const wrap = (v, k) => v - SIDE[k] * Math.round(v / SIDE[k]);
    const rim = (x, y, z) => ((x / 6.6) ** 4 + (y / 4.2) ** 4 + (z / 3.7) ** 4) ** 0.25; // 1 at the border of the cut-out piece of space that is drawn
    const place = () => {
      a = size(p.age); const g = Math.max(a, NEAR), early = clamp((0.03 - a) / 0.01, 0, 1); hot.value = space.visible ? early : 0; lit.value = Math.max(early, 0.2 + 0.8 * clamp((p.age - 0.22) / 0.1, 0, 1)); /* the glow is over at 0.1 billion years, galaxies light up near 0.3 */ young.value = clamp((0.2 - a) / 0.12, 0, 1); shown = []; // below NEAR the crowd only gets hotter; more of space moves into view than can be drawn
      const s0 = 0.15 * clamp(g, 0.45, 1) * (1 - early * 0.4); let n = 0;
      spots.forEach((o, i) => { d.set(wrap(o.x.x - here.x, 0), wrap(o.x.y - here.y, 1), wrap(o.x.z - here.z, 2)); const r = d.length() * g, e = rim(d.x * g, d.y * g, d.z * g); if (e > 1) { discs.hide(i); cores.hide(i); return; } d.multiplyScalar(g); const f = clamp((1 - e) / 0.12, 0, 1), q = s0 * o.k * f * (r < 0.05 ? 1.5 : 1); discs.turn(i, d.x, d.y, d.z, q, o.q); cores.at(i, d.x, d.y, d.z, q * lit.value); if (r > 0.05) shown.push([i, r, d.x, d.y, d.z, e]); n++; }); discs.done(); cores.done();
      const h = rate(a) / H0; shown.sort((x, y) => x[1] - y[1]); const step = Math.max(1, shown.length / ARROWS); pointers.forEach((m, k) => { const o = p.arrows && a > 0.2 && shown[Math.floor(k * step)]; m.visible = Boolean(o && o[1] > 0.5 && o[5] < 0.9); if (m.visible) { const l = 1 + 0.21 * h; m.set([o[2] * 1.03, o[3] * 1.03, o[4] * 1.03], [o[2] * l, o[3] * l, o[4] * l]); } });
      // A light wave on its way: it is stretched with the space it travels through.
      const on = p.wave && a > 0.12; ribbon.show(on); if (on) { const l = 0.3 * a, L = 3.4, pts = Array.from({ length: 181 }, (_, i) => { const x = -L + (i / 180) * (L - 0.32); return [x, Math.sin((x / l) * Math.PI * 2) * 0.16 - 0.9 * (x / L) * -0.35, 1.1 * (x / -L)]; }); ribbon.set(pts); const u = clamp((a - 0.35) / 1.1, 0, 1); waveColour.setHSL(0.72 * (1 - u), 0.85, 0.62); ribbon.bodies.mesh.material.color.copy(waveColour); }
      ringMark.visible = a > 0.1; s.read('a', p.age < 0.07 ? 'The beginning: hot, dense gas everywhere' : p.age < 0.25 ? 'Dark, cooling gas, no galaxies known yet' : `${fmt(p.age, 1)} billion years after the start`); s.read('b', `${fmt(a * 100, a < 0.1 ? 1 : 0)} % of today’s distances`);
      s.read('c', `${fmt(rate(a) / 3.262, 0)} km/s for each million light-years`); s.read('d', p.wave ? `A light wave of ${fmt((a / size(NOW)) * 550, 0)} nm (today 550)` : p.age < 0.25 ? `The gas of ${n - 1} later galaxies` : `${n - 1} galaxies in this part of space`);
    };
    const settle = (v) => { here.set(...HOMES[v]); custom = null; place(); };
    s.onClick(discs.mesh, (pt) => { const q = pt?.point ?? pt; if (!q?.isVector3) return; space.worldToLocal(q); const o = shown.reduce((x, y) => (Math.hypot(x[2] - q.x, x[3] - q.y, x[4] - q.z) < Math.hypot(y[2] - q.x, y[3] - q.y, y[4] - q.z) ? x : y)); custom = o[0]; here.copy(spots[custom].x); place(); s.lab.redraw(); });

    // ----- 2. the night sky: every star that shines at us covers a small patch -----
    const night = s.add(s.group()), W = 2048, H = 1024, MAX = s.low ? 10000 : 20000; let ink = null;
    // Star i lies farther than star i − 1; its patch shrinks with distance, so equal shells cover equal areas.
    const stars = Array.from({ length: MAX }, (_, i) => { return { x: rand() * W, y: rand() * H, r: 0, c: rand.pick(['#fff6df', '#fff1cc', '#ffffff', '#ffe9c4']) }; });
    const FEW = 420, AREA = W * H, per = (FILL / MAX) * AREA; stars.forEach((o, i) => { const big = i < FEW ? 1.1 + rand() ** 5 * 3 : 0; o.r = big || Math.sqrt(per / Math.PI) * rand.range(0.8, 1.2); });
    const tex = s.paint(W, H, (ctx) => { ink = ctx; ctx.fillStyle = '#070b18'; ctx.fillRect(0, 0, W, H); }), dome = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 24, 72, 1, true), new THREE.MeshBasicNodeMaterial({ map: tex, side: THREE.BackSide })); tex.wrapS = THREE.RepeatWrapping; tex.repeat.x = 2; dome.rotation.y = Math.PI / 2; dome.position.y = 11; night.add(dome);
    const land = (x, z) => { const far = clamp((Math.hypot(x, z) - 4.5) / 9, 0, 1); return -0.47 + 0.03 * wobble(x * 0.8, 1, z * 0.8) + far * far * (0.75 + 0.75 * wobble(x * 0.28, 2, z * 0.28) + 0.2 * wobble(x * 0.9, 1, z * 0.9)); };
    const meadow = s.surface(s.low ? 40 : 90, s.low ? 40 : 90, 30, 30, '#42603f', { rough: 1, tex: 'grass', texSize: 1.6 }); meadow.set(land); night.add(meadow);
    for (const [x, z, h, kind, seed] of [[5.6, -3.4, 1.5, 'round', 2], [6.6, -2.6, 1.9, 'round', 3], [-6.4, -3.2, 1.7, 'pine', 1], [-5.6, -4.2, 1.3, 'pine', 2], [-7.6, -4.4, 1.9, 'pine', 3], [1.2, -8, 1.2, 'pine', 2], [2, -8.4, 1.5, 'pine', 1]]) { const t = tree(s, { h, kind, seed }); t.position.set(x, land(x, z) - 0.03, z); night.add(t); }
    const tube = telescope(s, { h: 0.85 }); tube.position.set(0.1, land(0.1, 1.15), 1.15); tube.rotation.y = 1.9; night.add(tube);
    const man = person(s, { h: 1.05, shirt: 'accent' }); man.position.set(-0.7, -0.47, 1.4); man.rotation.y = Math.PI - 0.5; man.joints.head.rotation.x = -0.55; const oak = tree(s, { h: 1.9 }); oak.position.set(2.7, -0.47, 0.5); const hut = house(s, { w: 1.1, h: 0.62, d: 0.8, lit: true }); hut.position.set(-3.1, -0.47, 0.2); night.add(man, oak, hut);
    let painted = -1, wasRadio = null; const need = () => Math.max(FEW, Math.round(part(p.time) * MAX));
    const paintSky = () => {
      const n = need(); if (!ink || (n === painted && wasRadio === p.radio)) return;
      if (p.radio) { // the afterglow: the same in all directions; differences are exaggerated 10,000 times
        ink.fillStyle = '#e8a04c'; ink.fillRect(0, 0, W, H); const r2 = s.rng(4); for (let i = 0; i < 2600; i++) { const x = 26 + r2() * (W - 52), y = r2() * H, r = 5 + r2() ** 2 * 26, g = ink.createRadialGradient(x, y, 0, x, y, r), c = r2() < 0.5 ? '214,92,40' : '250,214,140'; g.addColorStop(0, `rgba(${c},.5)`); g.addColorStop(1, `rgba(${c},0)`); ink.fillStyle = g; ink.fillRect(x - r, y - r, 2 * r, 2 * r); }
      } else { const from = wasRadio || n < painted || painted < 0 ? 0 : painted; if (!from) { ink.fillStyle = '#070b18'; ink.fillRect(0, 0, W, H); } for (let i = from; i < n; i++) { const o = stars[i]; ink.fillStyle = o.c; for (const x of o.x < 24 ? [o.x, o.x + W] : o.x > W - 24 ? [o.x, o.x - W] : [o.x]) { ink.beginPath(); ink.arc(x, o.y, o.r, 0, 7); ink.fill(); } } }
      painted = n; wasRadio = p.radio; tex.needsUpdate = true; const f = p.radio ? 0 : share(p.time); s.hemi.intensity = p.mode === 'sky' ? 0.35 + 2.6 * f : 1.1; s.key.intensity = p.mode === 'sky' ? 0.35 + 2 * f : 1.4;
      s.read('a', p.radio ? 'The glow of the hot beginning' : f < 0.25 ? 'A dark night' : f < 0.8 ? 'The sky fills with stars' : 'Day and night bright as the Sun'); s.read('b', p.radio ? '100 % of the sky' : p.time < 0.02 ? 'Stars cover far less than a billionth' : `Stars cover ${fmt(f * 100, 0)} % of the sky`); s.read('c', p.radio ? 'Waves of about 1 to 2 mm' : `Has travelled ${manyTimes(p.time).replace(' (real)', '')}`); s.read('d', p.radio ? '2.7 degrees above absolute zero' : 'The universe is 13.8 billion years old');
    };

    const on = (g, f) => () => g.visible && f(), find = (key) => on(space, () => { const q = HOMES[key], x = wrap(q[0] - here.x, 0) * Math.max(a, NEAR), y = wrap(q[1] - here.y, 1) * Math.max(a, NEAR), z = wrap(q[2] - here.z, 2) * Math.max(a, NEAR); return rim(x, y, z) < 0.95 && [x, y, z]; });
    s.anchor('you', on(space, () => [0, 0, 0.2])); s.anchor('us', find('us')); s.anchor('one', find('one')); s.anchor('two', find('two')); s.anchor('edge', on(space, () => [2.1, 1.15, 0.4])); s.anchor('wave', on(space, () => p.wave && a > 0.12 && [-2, -0.05, 0.65]));
    s.anchor('farther', on(space, () => { if (!target || !shown.includes(target)) target = shown.find((o) => o[1] > 2.6 && o[2] > 0.8 && o[4] > -1 && Math.abs(o[3]) < 1.8) ?? null; return target && a > 0.2 && [target[2], target[3], target[4]]; }));
    s.anchor('gap', on(night, () => !p.radio && p.time < 0.3 && [2.6, 5.4, -13])); s.anchor('walker', on(night, () => [-0.7, 0.45, 1.5])); s.anchor('glow', on(night, () => p.radio && [2.6, 5.4, -13])); s.anchor('full', on(night, () => !p.radio && p.time > 0.5 && [2.6, 5.4, -13]));
    const show = () => { space.visible = p.mode === 'space'; night.visible = p.mode === 'sky'; playing = false; if (space.visible) { s.hemi.intensity = 1.1; s.key.intensity = 1.4; place(); } else { hot.value = 0; painted = -1; paintSky(); } };
    let playing = false, clock = 0;
    return {
      on: { mode: show, age: () => space.visible && place(), home: settle, arrows: () => space.visible && place(), wave: () => space.visible && place(), time: () => night.visible && paintSky(), radio: () => night.visible && paintSky() },
      act: { play() { s.set('mode', 'space'); s.set('age', 0.02); playing = true; }, today() { s.set('mode', 'space'); s.set('age', NOW); playing = false; }, reset() { s.set('age', NOW); s.set('home', 'us'); s.set('arrows', true); s.set('wave', false); s.set('time', 0); s.set('radio', false); settle('us'); show(); } },
      update(dt) {
        if (playing && space.visible) { const v = p.age + dt * (p.age < 0.1 ? 0.03 : p.age < 0.6 ? 0.18 : 1.5); s.set('age', Math.min(v, NOW)); if (v >= NOW) playing = false; }
        if ((clock += dt) > 0.15) { clock = 0; s.lab.redraw(); }
      },
      chart(ctx, w, h, c) {
        ctx.font = `11px ${c.sans}`; const L = 16, R = w - 14, text = (t, x, y, k = 'left', col = c.muted) => { ctx.fillStyle = col; ctx.textAlign = k; ctx.fillText(t, x, y); };
        if (p.mode === 'space') {
          const y0 = h - 18, X = (r) => L + (r / V0) * (R - L), hub = rate(a) / 3.262, top = Math.max(24, hub * 1.08) * V0 * 1000, Y = (v) => y0 - clamp(v / top, 0, 1) * (y0 - 20); text(`speed ↑ (top: ${fmt(top / 299792, 1)} × light speed)`, L + 4, 12); text('distance from you →', R, h - 4, 'right'); ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, 16); ctx.lineTo(L, y0); ctx.lineTo(R, y0); ctx.stroke();
          ctx.strokeStyle = c.accent; ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.moveTo(L, y0); ctx.lineTo(X(V0), Y(hub * V0 * 1000)); ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = c.accent; const st = Math.max(1, Math.floor(shown.length / 90)); shown.forEach((o, i) => { if (i % st || o[1] > V0) return; ctx.beginPath(); ctx.arc(X(o[1]), Y(hub * o[1] * 1000), 2.6, 0, 7); ctx.fill(); }); text(a < NEAR ? 'when space was young, it grew much faster' : 'one straight line, wherever you stand', R, 12, 'right'); return;
        }
        // A map from above: only light from inside the circle has arrived.
        const cx = w / 2, cy = h / 2 + 2, reach = 10 + (Math.max(w, 300) / 2) * p.time ** 0.8 * 1.05, r3 = s.rng(8); ctx.fillStyle = '#0b1020'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,240,200,.13)'; ctx.beginPath(); ctx.arc(cx, cy, reach, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 1; ctx.stroke();
        for (let i = 0; i < 420; i++) { const x = r3() * w, y = r3() * h, ok = Math.hypot(x - cx, y - cy) < reach; ctx.fillStyle = ok ? '#fff3cf' : '#49506b'; ctx.beginPath(); ctx.arc(x, y, ok ? 1.9 : 1.3, 0, 7); ctx.fill(); } ctx.fillStyle = '#7fb8ff'; ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, 7); ctx.fill(); text('map from above: only light from inside the circle has reached you', 10, 14, 'left', '#dfe4f2');
      },
    };
  },
};
