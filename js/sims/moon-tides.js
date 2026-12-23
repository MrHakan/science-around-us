// Earth and Moon, three scenes: sunlight on the Moon as it goes round (phases), the sea stretched by
// the Moon and the Sun (tides), and how Earth’s pull brought the Moon’s spin into step with its orbit.
// The Moon has its true size beside the Earth in the tides only (elsewhere it is drawn larger), distances are
// far too small, and the tide is about three million times too high.
import { fmt, clamp } from '../kit.js';
import { globe, moon, sailboat, starfield } from '../sim/props.js';

const TAU = Math.PI * 2, MONTH = 29.53, SUN = 0.46; // the Sun raises 46 % of the Moon’s tide
const PHASES = ['New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full Moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
const phaseName = (age) => { const q = age / MONTH, near = (v) => Math.min(Math.abs(q - v), Math.abs(q - v - 1), Math.abs(q - v + 1)) < 0.034; return near(0) ? PHASES[0] : near(0.25) ? PHASES[2] : near(0.5) ? PHASES[4] : near(0.75) ? PHASES[6] : PHASES[1 + 2 * Math.floor(q * 4)]; };
const ang = (age) => (age / MONTH) * TAU; // angle between Sun and Moon as seen from Earth
/** Height of the tide (Moon alone = 1) at an angle from the Sun’s direction, in the plane of the orbit. */
const tide = (a, age, sun) => 1.5 * Math.cos(a - ang(age)) ** 2 - 0.5 + (sun ? SUN * (1.5 * Math.cos(a) ** 2 - 0.5) : 0);

export default {
  id: 'moon-tides',
  label: 'The Moon circling the Earth in sunlight, and a large picture of the Moon as seen from Earth',
  mood: 'night',
  shadow: 0,
  camera: { under: true },
  views: {
    home: { from: [0, 6.5, 10.1], at: [0, 0.78, 0] },
    seen: { from: [-2, 4.2, 9.2], at: [-1.7, 1.3, 0] },
    tides: { from: [0.6, 7.6, 7.2], at: [0.4, 0.1, 0] },
    above: { from: [0.3, 11, 4.2], at: [0.3, 0, -0.1] },
    over: { from: [-0.6, 10.6, 6.4], at: [-0.6, 0.5, 0] },
    coast: { from: [2.2, 5.4, 5.8], at: [0.2, 0.25, 0] },
    turn: { from: [0, 5.6, 9.8], at: [-0.2, 0.85, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'phases', options: [{ value: 'phases', label: 'Phases' }, { value: 'tides', label: 'Tides' }, { value: 'turn', label: 'The Moon’s spin' }] },
    age: { label: 'Days since new Moon', min: 0, max: 29.5, step: 0.1, value: 4.5, digits: 1, when: (p) => p.mode !== 'turn' },
    pull: { label: 'Show the Moon’s pull', value: true, when: (p) => p.mode === 'tides' },
    sun: { label: 'The Sun pulls too', value: true, when: (p) => p.mode === 'tides' },
    grip: { label: 'Earth grips the Moon', value: true, when: (p) => p.mode === 'turn' },
    run: { label: 'Let time run', value: true },
  },
  actions: { fresh: 'New Moon', half: 'Half Moon', full: 'Full Moon', fast: 'Spin the Moon up', still: 'Stop its spin', reset: 'Reset' },
  readouts: { a: { phases: 'Phase', tides: 'Phase', turn: 'The Moon turns' }, b: { phases: 'Lit part you can see', tides: 'Lit part you can see', turn: 'In step' }, c: { phases: 'Tides now', tides: 'Tides now', turn: 'From Earth we see' }, d: { phases: 'The Moon’s spin', tides: 'The Moon’s spin', turn: 'Two weeks later' } },
  notes: {
    moon: { title: 'The Moon', text: 'Half of it is always lit: the half that faces the Sun. Nothing covers the rest; it is night there.' },
    seen: { title: 'What you see', text: 'The Moon as it looks from the northern half of the Earth. From the southern half it is upside down.' },
    harbour: { title: 'A harbour', text: 'It turns with the Earth and passes through both bulges every day. The boat rides up and down with the sea.' },
    flag: { title: 'A flag on the near side', text: 'It marks one fixed spot on the Moon. While the Moon is in step with its orbit, the flag always points at us.' },
  },
  anchors: ['near', 'far', 'low', 'body'],
  chart: { height: 120, label: 'The phases, the tides or the Moon’s spin over time' },

  build(s) {
    const { p, THREE, TSL } = s, V = (...a) => new THREE.Vector3(...a);
    s.scene.add(starfield(s, { n: s.low ? 300 : 700, r: 60, size: 0.12 }));
    s.key.position.set(10, 0, 0); s.key.intensity = 3.4; s.hemi.intensity = 0.24;
    const beams = s.group(); s.add(beams);
    for (const z of [-2.2, -0.75, 0.75, 2.2]) { const a = s.arrow('sun', { r: 0.03, plain: true }); beams.add(a); a.set([5.7, 0, z], [4.6, 0, z]); }
    s.label('sunlight', () => beams.visible && [5.1, 0.15, -2.2], { side: 'top', plain: true });
    const earth = globe(s, { r: 1, real: true, light: [1000, 0, 0] }); s.add(earth);
    const D = 3.1, orbit = s.ring(D, 0.008, 'faint', { rot: [Math.PI / 2, 0, 0], plain: true, seg: 120 }); s.add(orbit);
    const luna = s.group(moon(s, { r: 1 })); s.add(luna);
    // A flag planted in the middle of the side we know.
    const cloth = new THREE.PlaneGeometry(0.3, 0.2, 14, 1); { const q = cloth.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, 0.022 * Math.sin((q.getX(i) + 0.15) * 21) * (0.4 + q.getX(i) + 0.15)); cloth.computeVertexNormals(); }
    const flag = s.group(s.cyl(0.055, 0.03, 'grey', { at: [0, 0.99, 0] }), s.cyl(0.016, 0.52, 'white', { at: [0, 1.24, 0] }), s.ball(0.028, 'gold', { at: [0, 1.51, 0] }), s.mesh(cloth, 'red', { at: [0.165, 1.39, 0], side: 'double', glow: 0.35 })); flag.rotation.x = Math.PI / 2; luna.add(flag);
    const gaze = s.cyl(0.012, 1, 'white', { plain: true, opacity: 0.45, rot: [Math.PI / 2, 0, 0] }), line = s.group(gaze); s.add(line);

    // ----- the Moon as seen from Earth: lit by the true angle, whatever the reader’s camera does -----
    const big = moon(s, { r: 0.95 }), light = TSL.uniform(V(1, 0, 0)), lamp = TSL.uniform(0);
    const m = new THREE.MeshBasicNodeMaterial(); m.map = big.material.map;
    const rough = big.material.normalNode, facing = (rough ? TSL.mix(TSL.normalView, rough, 0.6).normalize() : TSL.normalView).dot(light), lit = TSL.smoothstep(-0.03, rough ? 0.16 : 0.08, facing).mul(facing.max(0).mul(0.3).add(0.75)); // hills throw light and shade along the border of day and night
    m.colorNode = TSL.texture(m.map, TSL.uv()).rgb.mul(TSL.mix(lit.max(0.07), TSL.float(0.95), lamp));
    big.material = m; big.position.set(-3.5, 2.95, -0.4); s.add(big);
    const dot = s.ball(0.07, 'red', { plain: true }); big.add(dot); dot.position.set(0, 0, 0.96);
    const halo = s.glow('#cfd6ea', 3.4, { opacity: 0.16 }); halo.position.copy(big.position); s.add(halo);
    const tag = s.label('', () => big.visible && [big.position.x, big.position.y - 1, big.position.z], { side: 'bottom', plain: true });

    // ----- the sea, stretched -----
    const seaGeo = new THREE.SphereGeometry(1, 56, 28), unit = seaGeo.attributes.position.array.slice();
    const sea = s.mesh(seaGeo, 'water', { opacity: 0.42, rough: 0.3 }); s.add(sea);
    if (!s.low) { sea.material = sea.material.clone(); const edge = TSL.float(1).sub(TSL.abs(TSL.dot(TSL.normalView, TSL.positionViewDirection))); sea.material.opacityNode = TSL.mix(0.2, 0.86, edge.pow(1.7)); } // clear in the middle, deeper towards the rim
    const RE = 1.4, LEVEL = 1.63, RISE = 0.24;
    const harbour = s.group(); s.add(harbour);
    // A pole with red and white bands shows how high the water stands; a small light is on top.
    const post = s.group(...Array.from({ length: 7 }, (_, i) => s.cyl(0.04, 0.1, i % 2 ? 'white' : 'red', { at: [0, i * 0.1 - 0.34, 0], r: 0, seg: 20, glow: 0.25 })), s.cyl(0.075, 0.025, 'steel', { at: [0, 0.32, 0], seg: 24 }), s.cyl(0.045, 0.07, 'sun', { at: [0, 0.365, 0], glow: 0.9, seg: 20 }), s.cone(0.068, 0.06, 'red', { at: [0, 0.43, 0], glow: 0.25 }));
    const boat = sailboat(s, { l: 0.5 }); boat.trim(0.35); harbour.add(post, boat); post.rotation.z = -Math.PI / 2; boat.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0))); // its mast points away from the Earth
    const pulls = [1, 0, -1].map((k) => { const a = s.arrow('orange', { r: 0.045, plain: true }); return { a, k }; });
    const pullTag = s.label('the Moon’s pull', () => { const e = ang(p.age), k = -RE * 1.05 - 0.8; return pulls[1].a.visible && [Math.cos(e) * k, 1.95, -Math.sin(e) * k]; }, { side: 'center', plain: true }); // behind the smallest arrow

    let phi = 0.9, theta = 0.9, om = 1, clock = 0, log = [], since = 0, ownStep = false;
    const N = 0.72; // orbit, radians per second of model time
    const at = V(), eye = V(), side = V();
    const place = () => { const a = p.mode === 'turn' ? phi : ang(p.age), d = p.mode === 'tides' ? 3.9 : D; return at.set(Math.cos(a) * d, 0, -Math.sin(a) * d); };
    const face = () => Math.atan2(-luna.position.x, -luna.position.z); // turn that points the flag at Earth
    const draw = () => {
      luna.position.copy(place());
      const turn = p.mode === 'turn', off = turn ? theta - phi : 0;
      luna.rotation.y = face() + off; big.lookAt(s.camera.position); big.rotateY(off);
      line.position.copy(luna.position).multiplyScalar(0.5); line.rotation.y = face(); gaze.scale.y = luna.position.length();
      const e = ang(p.age); eye.copy(big.position).applyMatrix4(s.camera.matrixWorldInverse).normalize(); side.set(-eye.z, 0, eye.x).normalize(); light.value.copy(side).multiplyScalar(Math.sin(e)).addScaledVector(eye, Math.cos(e)); // sunlight from the side, or from behind the Moon
      if (p.mode === 'tides') {
        const q = seaGeo.attributes.position, mx = Math.cos(e), mz = -Math.sin(e);
        for (let i = 0; i < q.count; i++) { const x = unit[i * 3], y = unit[i * 3 + 1], z = unit[i * 3 + 2], c1 = x * mx + z * mz, h = LEVEL + RISE * (1.5 * c1 * c1 - 0.5 + (p.sun ? SUN * (1.5 * x * x - 0.5) : 0)); q.setXYZ(i, x * h, y * h, z * h); }
        q.needsUpdate = true; seaGeo.computeVertexNormals();
        // Three equal pieces of Earth, three different pulls. The differences are exaggerated.
        for (const { a, k } of pulls) { const x = mx * RE * 1.05 * k, z = mz * RE * 1.05 * k, l = 0.95 + 0.42 * k; a.set([x, 1.95, z], [x + mx * l, 1.95, z + mz * l]); a.visible = p.pull; }
        const w = spinOf(p.age); harbour.position.set(Math.cos(w), 0, -Math.sin(w)).multiplyScalar(RE + 0.33); harbour.rotation.set(0, w, 0);
        boat.position.set(LEVEL - RE - 0.33 + RISE * tide(w, p.age, p.sun) + 0.02, 0, 0.36);
        earth.rotation.y = w;
      }
    };
    const spinOf = (age) => age * TAU; // one turn of Earth per day, measured from the Sun
    const show = () => {
      const m2 = p.mode, t = m2 === 'tides', turn = m2 === 'turn';
      earth.scale.setScalar(t ? RE : 0.8); luna.scale.setScalar(t ? 0.38 : turn ? 0.62 : 0.36); if (turn) luna.scale.z = 0.72; // stretched towards Earth
      orbit.scale.setScalar(t ? 3.9 / D : 1); sea.visible = harbour.visible = t; for (const x of [earth.clouds, earth.air]) if (x) x.visible = !t; big.visible = halo.visible = !t; flag.visible = dot.visible = turn;
      lamp.value = turn ? 1 : 0; s.hemi.intensity = turn ? 0.9 : t ? 0.7 : 0.1; s.scene.environmentIntensity = turn || t ? 0.16 : 0.04; beams.visible = !turn; line.visible = !t;
      for (const { a } of pulls) a.visible = t && p.pull; pullTag.show(t && p.pull); if (turn) { log = []; since = 0; }
      draw();
    };
    s.anchor('moon', () => p.mode === 'phases' && luna.position.clone().add(V(0, luna.scale.y * 0.7, 0))); s.anchor('seen', () => big.visible && [big.position.x + 0.45, big.position.y + 0.2, big.position.z + 0.8]);
    s.anchor('body', () => p.mode === 'turn' && luna.position.clone().add(V(0, 0.45, 0)));
    const seaAt = (a) => () => p.mode === 'tides' && [Math.cos(ang(p.age) + a) * 1.75, 0.2, -Math.sin(ang(p.age) + a) * 1.75];
    s.anchor('near', seaAt(0)); s.anchor('far', seaAt(Math.PI)); s.anchor('low', seaAt(-Math.PI / 2)); s.anchor('harbour', () => harbour.visible && harbour.getWorldPosition(V()).multiplyScalar(1.12));
    s.anchor('flag', () => p.mode === 'turn' && luna.localToWorld(V(0, 0.2, 1.35)));
    const day = (d) => () => { if (p.mode === 'turn') s.set('mode', 'phases'); s.set('run', false); s.set('age', d); };
    const whirl = (v) => () => { s.set('mode', 'turn'); s.set('run', true); om = v; theta = phi; log = []; since = 0; };
    return {
      on: { mode: show, age: draw, sun: draw, pull: draw },
      act: { fresh: day(0), half: day(MONTH / 4), full: day(MONTH / 2), fast: whirl(4), still: whirl(0), reset() { s.set('age', 4.5); s.set('sun', true); s.set('pull', true); s.set('grip', true); s.set('run', true); om = 1; theta = phi; log = []; since = 0; show(); } },
      update(dt) {
        if (p.run && p.mode !== 'turn') s.set('age', (p.age + dt / (p.mode === 'tides' ? 7 : 1.1)) % MONTH);
        if (p.run && p.mode === 'turn') {
          for (let i = 0; i < 4; i++) {
            const h = dt / 4; phi += N * h;
            // Earth pulls the stretched Moon’s long axis into line, and the flexing rock eats up the extra spin.
            if (p.grip) om += (-0.35 * Math.sin(2 * (theta - phi)) - 0.26 * N * (om - 1)) * (h / N);
            theta += om * N * h;
          }
          since += dt; if (log.length < 900 && (!log.length || since - log[log.length - 1][0] > 0.1)) log.push([since, om]);
          if (since > 40) { since = 0; log = []; }
        }
        draw();
        if ((clock += dt) < 0.12 && dt > 0) return; clock = 0;
        const e = ang(p.age), turn = p.mode === 'turn', b = tide(ang(p.age), p.age, p.sun) - tide(ang(p.age) + Math.PI / 2, p.age, p.sun);
        s.read('a', turn ? `${fmt(om, 1)} times per orbit` : phaseName(p.age)); s.read('b', turn ? (Math.abs(om - 1) < 0.15 ? 'Yes: one turn for one orbit' : om < 1 ? 'No: too slow' : 'No: too fast') : `${fmt(50 - 50 * Math.cos(e), 0)} %`);
        s.read('c', turn ? (Math.abs(om - 1) < 0.15 ? 'Always the same side' : 'One side after the other') : !p.sun ? 'Moon only: always the same' : b > 1.9 ? 'Spring tide: a large range' : b < 1.1 ? 'Neap tide: a small range' : 'In between');
        s.read('d', turn ? (Math.abs(om - 1) < 0.15 ? 'The flag still points at us' : 'The flag points elsewhere') : '1 turn per orbit'); tag.set(turn ? 'the side you see' : phaseName(p.age));
      },
      chart(ctx, w, h, c) {
        ctx.font = '12px Inter, system-ui, sans-serif'; ctx.fillStyle = c.muted; ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
        const X = (d) => 24 + (d / MONTH) * (w - 48);
        if (p.mode === 'phases') {
          const r = Math.min(16, w / 34);
          for (let i = 0; i <= 12; i++) {
            const e = (i / 12) * TAU, x = X((i / 12) * MONTH), y = 44, k = Math.cos(e);
            ctx.fillStyle = '#23252e'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
            // Lit part: half a disc plus or minus half an ellipse.
            const side = Math.sin(e) >= 0 ? 1 : -1; ctx.fillStyle = '#d9d4c4'; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, side < 0); ctx.ellipse(x, y, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, side > 0 ? k > 0 : k < 0); ctx.fill();
          }
          ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(p.age), 44, r + 5, 0, 7); ctx.stroke();
          ctx.fillStyle = c.muted; ctx.textAlign = 'center'; for (const d of [0, 7.4, 14.8, 22.1, 29.5]) ctx.fillText(d ? `day ${Math.round(d)}` : 'new', clamp(X(d), 24, w - 24), h - 22); ctx.textAlign = 'left'; return;
        }
        if (p.mode === 'tides') {
          const Y = (v) => h / 2 + 4 - (v - 0.35) * 26;
          ctx.strokeStyle = c.cold; ctx.lineWidth = 1.4; ctx.beginPath(); for (let i = 0; i <= 1400; i++) { const d = (i / 1400) * MONTH; ctx[i ? 'lineTo' : 'moveTo'](X(d), Y(tide(spinOf(d), d, p.sun))); } ctx.stroke();
          ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(X(p.age), Y(tide(spinOf(p.age), p.age, p.sun)), 5.5, 0, 7); ctx.fill();
          ctx.fillStyle = c.muted; ctx.fillText('height of the sea at the red harbour, day by day through a month', 24, 14); ctx.textAlign = 'center'; for (const [d, n] of [[0.6, 'new'], [7.4, 'half'], [14.8, 'full'], [22.1, 'half'], [28.9, 'new']]) ctx.fillText(n, X(d), h - 4); ctx.textAlign = 'left'; return;
        }
        const Y = (v) => h - 20 - ((clamp(v, -0.6, 4.2) + 0.6) / 4.8) * (h - 40), T = (t) => 24 + (t / 40) * (w - 48);
        ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(24, Y(1)); ctx.lineTo(w - 24, Y(1)); ctx.stroke(); ctx.setLineDash([]); ctx.textAlign = 'right'; ctx.fillText('one turn per orbit', w - 24, Y(1) - 6); ctx.textAlign = 'left'; ctx.fillText('how fast the Moon spins, over time', 24, 14);
        ctx.strokeStyle = c.accent; ctx.lineWidth = 2.2; ctx.beginPath(); log.forEach(([t, v], i) => ctx[i ? 'lineTo' : 'moveTo'](T(t), Y(v))); ctx.stroke();
      },
    };
  },
};
