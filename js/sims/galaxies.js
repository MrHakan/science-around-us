// A disc of stars moving in its own gravity. Two scenes: one spiral galaxy whose rotation reveals
// unseen mass, and two galaxies that meet. Stars are GPU particles: they feel the galaxies' smooth
// gravity (centre + disc + halo) but not each other, as in the classic Toomre & Toomre models.
import { fmt, clamp } from '../kit.js';
import { starfield } from '../sim/props.js';

const R = 4.2; // visible disc radius: 15 kpc, about 50,000 light years

// Circular speed (in units of 210 km/s: 230 km/s at the Sun) at radius r (scene units), without and with the dark halo.
const seen = (r) => 1.25 * r * r / (r * r + 1.1) ** 1.5 * 1.35 + 0.32 * r * r / (r * r + 0.02) ** 1.5;
const halo = (r) => (r * r) / (r * r + 3.2);
const speed = (r, dark) => Math.sqrt(Math.max(0, seen(r) + (dark ? 0.82 * halo(r) : 0)));

export default {
  id: 'galaxies',
  label: 'A spiral galaxy of thousands of stars turning slowly in the dark',
  mood: 'night',
  shadow: 0,
  camera: { under: true, zoom: [0.3, 2.5] },
  views: {
    home: { from: [0, 7.5, 10.5], at: [0, 0, 0] },
    top: { from: [0, 15, 0.6], at: [0, 0, 0] },
    edge: { from: [2, 1.1, 12], at: [0, 0, 0] },
    outer: { from: [5.6, 2.6, 6.4], at: [2.4, 0, 0.6] },
    pair: { from: [0, 8.5, 16.5], at: [0, 0, 0] },
    after: { from: [4, 6, 13], at: [0, 0, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'one', options: [{ value: 'one', label: 'One galaxy' }, { value: 'two', label: 'Two that meet', view: 'pair' }] },
    dark: { label: 'Dark matter', value: true, when: (p) => p.mode === 'one' },
    halo: { label: 'Make the dark matter visible', value: false, when: (p) => p.mode === 'one' },
    colour: { label: 'Colour by', value: 'star', options: [{ value: 'star', label: 'Star light' }, { value: 'shift', label: 'Doppler shift' }], when: (p) => p.mode === 'one' },
  },
  actions: { restart: 'Start again', sun: 'Find the Sun' },
  readouts: { a: 'Time', b: { one: 'Speed at the Sun’s distance', two: 'They' }, c: { one: 'Speed near the rim', two: 'Stars that crash' }, d: { one: 'One lap of the Sun', two: 'Distance' } },
  notes: {
    centre: { title: 'The centre', text: 'Old, reddish stars crowd here, around a black hole of about four million Suns.' },
    rim: { title: 'The rim', text: 'Stars out here should crawl if only the visible matter pulled on them. They do not.' },
  },
  anchors: ['sun', 'other', 'tail'],
  chart: { height: 150, label: 'Rotation speed of stars against distance from the centre' },

  build(s) {
    const { p, THREE, TSL } = s;
    const { vec3, float, sin, cos, sqrt, mix, uniform, select, length, dot, color } = TSL;
    s.scene.add(starfield(s, { n: s.low ? 400 : 1100, r: 70, size: 0.14 }));
    const N = s.low ? 9000 : 42000;
    // One time unit of the model is about 16.6 million years: 1 scene unit (3.57 kpc) at 210 km/s. One lap of the Sun (r = 2.3) takes 13.2 units.
    const two = uniform(0), dark = uniform(1), shift = uniform(0);
    const A = uniform(new THREE.Vector3()), B = uniform(new THREE.Vector3(40, 0, 0));
    const a = new THREE.Vector3(), b = new THREE.Vector3(), va = new THREE.Vector3(), vb = new THREE.Vector3();
    const tiltB = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.9, 0, 0.5));
    const tiltM = uniform(new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(tiltB)));
    const vB = uniform(new THREE.Vector3()), vA = uniform(new THREE.Vector3());

    const seenN = (r2) => float(1.6875).mul(r2).div(r2.add(1.1).pow(1.5)).add(float(0.32).mul(r2).div(r2.add(0.02).pow(1.5)));
    const v2 = (r2) => seenN(r2).add(dark.mul(0.82).mul(r2.div(r2.add(3.2))));
    // Pull towards a galaxy at d away: v²(r)/r along −d (softened, so nothing is flung out of the core).
    const pull = (d) => { const r2 = dot(d, d).add(0.05); return d.mul(v2(r2).div(r2)).negate(); };

    const motion = {
      init: ({ i, pos, vel, rand }) => {
        const second = two.mul(i.mod(2).toFloat());
        const bulge = rand(3).lessThan(0.16);
        // Exponential disc, denser towards the centre; arms come from where stars start.
        const u = rand(0), r = select(bulge, u.pow(1.6).mul(1.1).add(0.03), sqrt(u).mul(u.mul(0.35).add(0.65)).mul(R)).mul(mix(float(1), float(0.62), two));
        const arm = rand(1).mul(2).floor().mul(Math.PI);
        const loose = rand(2).sub(0.5);
        const phi = select(bulge, rand(1).mul(6.2832), arm.sub(r.add(0.25).log().mul(2.5)).add(loose.mul(loose).mul(loose).mul(9)).add(loose.mul(0.35)));
        const h = select(bulge, rand(4).sub(0.5).mul(float(1.1).sub(r).max(0.1)), rand(4).sub(0.5).mul(rand(5)).mul(0.28));
        const v = sqrt(v2(r.mul(r).add(0.05)).max(0));
        const q = vec3(cos(phi).mul(r), h, sin(phi).mul(r)).toVar();
        const w = vec3(sin(phi).mul(v).negate(), 0, cos(phi).mul(v)).add(vec3(rand(6).sub(0.5), rand(7).sub(0.5).mul(0.6), rand(8).sub(0.5)).mul(0.1)).toVar();
        pos.assign(select(second.greaterThan(0.5), tiltM.mul(q).add(B), q.add(A)));
        vel.assign(select(second.greaterThan(0.5), tiltM.mul(w).add(vB), w.add(vA)));
      },
      step: ({ pos, vel, dt }) => {
        const acc = pull(pos.sub(A)).add(pull(pos.sub(B)).mul(two));
        vel.addAssign(acc.mul(dt));
        pos.addAssign(vel.mul(dt));
      },
    };
    // Gas between the stars: faint blue light of the arms, warm light near the centre, and pink knots where stars are born.
    const gas = s.particles(s.low ? 500 : 3200, {
      ...motion,
      colour: ({ rand, vel }) => { const old = rand(3).lessThan(0.16), d = vel.z.mul(0.85).clamp(-1, 1), own = select(old, color('#7a5a3c'), select(rand(12).lessThan(0.045), color('#ff5f8a'), color('#7f9cff'))); return mix(own, select(d.greaterThan(0), mix(color('#c9c9d6'), color('#4f8dff'), d), mix(color('#c9c9d6'), color('#ff5a3c'), d.negate())), shift); },
      sizeNode: ({ rand }) => select(rand(12).lessThan(0.045).and(rand(3).greaterThan(0.16)), float(0.2), rand(13).mul(0.6).add(0.6)),
      add: true,
    });
    gas.mesh.material.opacityNode = TSL.smoothstep(0.5, 0, length(TSL.uv().sub(0.5))).pow(2.4).mul(s.low ? 0.12 : 0.036); // no edges, or single clouds show as discs
    const stars = s.particles(N, {
      ...motion,
      colour: ({ i, vel, rand }) => {
        const old = rand(3).lessThan(0.16);
        const star = mix(mix(color('#ffd9a8'), color('#ffb27a'), rand(9)), mix(color('#a9c6ff'), color('#fff3df'), rand(9)), select(old, float(0), float(1)));
        const tint = mix(star, mix(color('#bcd2ff'), color('#ffc9a0'), i.mod(2).toFloat()), two.mul(0.7));
        // Doppler: towards the viewer (+z in the edge view) blue, away red.
        const d = vel.z.mul(0.85).clamp(-1, 1);
        return mix(tint, select(d.greaterThan(0), mix(color('#e9e9ee'), color('#4f8dff'), d), mix(color('#e9e9ee'), color('#ff5a3c'), d.negate())), shift).mul(rand(10).mul(0.55).add(0.45));
      },
      sizeNode: ({ rand }) => rand(11).pow(6).mul(0.075).add(s.low ? 0.03 : 0.019),
      opacity: 0.85, add: true,
    });

    const glowA = s.glow('#ffe0b0', 2.2, { opacity: 0.5 }), glowB = s.glow('#ffd2a0', 1.6, { opacity: 0.45 });
    const cloud = s.group(s.glow('#6f5bd8', 17, { opacity: 0.42 }), s.glow('#8d7cf0', 9, { opacity: 0.3 })); // the dark halo
    s.add(glowA); s.add(glowB); s.add(cloud);
    const sunRing = s.ring(2.3, 0.012, '#ffd166', { rot: [Math.PI / 2, 0, 0], plain: true, opacity: 0.5 }), sun = s.ball(0.07, '#ffd166', { plain: true });
    s.add(sunRing); s.add(sun);
    const sunTag = s.label('you are here', () => sun.visible && p.mode === 'one' && sun, { side: 'right', tone: 'warn', priority: 2 });

    let t = 0, sunA = 0.9, marked = false, clock = 0, vMeasured = 1;
    const start = () => {
      t = 0; sunA = 0.9;
      two.value = p.mode === 'two' ? 1 : 0;
      if (p.mode === 'two') { a.set(-6.2, 0, -1.7); b.set(6.2, 0.4, 1.7); va.set(0.3, 0, -0.08); vb.set(-0.3, 0, 0.08); dark.value = 1; } else { a.set(0, 0, 0); b.set(60, 0, 0); va.set(0, 0, 0); vb.set(0, 0, 0); }
      A.value.copy(a); B.value.copy(b); vA.value.copy(va); vB.value.copy(vb);
      stars.reset(); gas.reset();
    };
    const d = new THREE.Vector3();
    const orbit = (dt) => { // the two centres: mutual pull, and friction through the halos that makes them merge
      d.subVectors(b, a);
      const r2 = d.lengthSq() + 0.5, g = (seen(Math.sqrt(r2)) + 0.82 * halo(Math.sqrt(r2))) / r2 * 0.5;
      const drag = 0.15 * Math.exp(-r2 / 7);
      va.addScaledVector(d, g * dt); vb.addScaledVector(d, -g * dt);
      d.subVectors(vb, va).multiplyScalar(drag * dt);
      va.add(d); vb.sub(d);
      a.addScaledVector(va, dt); b.addScaledVector(vb, dt);
    };
    s.anchor('centre', () => A.value); s.anchor('rim', () => p.mode === 'one' && [3.6, 0, 0.9]); s.anchor('sun', () => p.mode === 'one' && sun);
    s.anchor('other', () => p.mode === 'two' && B.value); s.anchor('tail', () => p.mode === 'two' && d.copy(a).add(b).multiplyScalar(0.5).add(new THREE.Vector3(-2.8, -0.45, 2.1)));
    return {
      on: {
        mode(v) { glowB.visible = v === 'two'; shift.value = v === 'one' && p.colour === 'shift' ? 1 : 0; start(); s.announce(v === 'two' ? 'Two galaxies approach each other.' : 'One galaxy.'); },
        // The visible matter alone cannot hold fast stars: they keep their speed and drift outwards.
        dark(v) { dark.value = v ? 1 : 0; },
        halo(v) { cloud.visible = v; },
        colour(v) { shift.value = v === 'shift' && p.mode === 'one' ? 1 : 0; },
      },
      act: { restart: start, sun() { marked = !marked; } },
      update(dt) {
        const k = p.mode === 'two' ? 1.1 : 0.55, h = Math.min(dt, 0.04) * k;
        if (p.mode === 'two') { for (let i = 0; i < 2; i++) orbit(h / 2); A.value.copy(a); B.value.copy(b); }
        t += h;
        stars.step(h); gas.step(h);
        glowA.position.copy(A.value); glowB.position.copy(B.value);
        cloud.visible = p.halo && p.mode === 'one' && p.dark;
        sun.visible = sunRing.visible = marked && p.mode === 'one'; sunTag.show(sun.visible);
        sunA += (h * speed(2.3, true)) / 2.3; sun.position.set(Math.cos(sunA) * 2.3, 0, Math.sin(sunA) * 2.3);
        vMeasured += (speed(3.9, p.dark) - vMeasured) * Math.min(1, dt * 2);
        if ((clock += dt) < 0.2) return; clock = 0;
        s.read('a', `${fmt(t * 16.6, 0)} million years`); // Without the halo the stars keep the speed they had: say how much the visible matter alone could hold.
        const pace = (r) => (`${fmt(speed(r, true) * 210, 0)} km/s${p.dark ? '' : `, but only ${fmt(speed(r, false) * 210, 0)} can be held`}`);
        if (p.mode === 'two') { const far = a.distanceTo(b) * 11.7, v = va.clone().sub(vb).dot(a.clone().sub(b)) / Math.max(0.1, a.distanceTo(b)) * 210, one = far < 2; s.read('b', one ? 'Have become one galaxy' : `${v < 0 ? 'Come closer' : 'Move apart'} at ${fmt(Math.abs(v), 0)} km/s`); s.read('c', 'Practically none'); s.read('d', one ? 'Merged' : `${fmt(far, 0)} thousand light years`); } else { s.read('b', pace(2.3)); s.read('c', pace(3.9)); s.read('d', p.dark ? 'About 230 million years' : 'None: its path leads outwards'); }
      },
      chart(ctx, w, h, c) {
        const X = (r) => 46 + (r / 5) * (w - 66), Y = (v) => h - 26 - (v / 1.35) * (h - 44);
        ctx.font = '12px Inter, system-ui, sans-serif'; ctx.fillStyle = c.muted; ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(X(0), Y(1.35)); ctx.lineTo(X(0), Y(0)); ctx.lineTo(X(5), Y(0)); ctx.stroke();
        ctx.fillText('speed', 6, 16); ctx.textAlign = 'right'; ctx.fillText('distance from the centre →', X(5), h - 8); ctx.textAlign = 'left';
        const line = (f, col, dash = []) => { ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = 1; i <= 80; i++) { const r = (i / 80) * 5; ctx[i === 1 ? 'moveTo' : 'lineTo'](X(r), Y(f(r))); } ctx.stroke(); ctx.setLineDash([]); };
        line((r) => speed(r, false), c.muted, [5, 5]); line((r) => speed(r, true), c.accent);
        ctx.fillStyle = c.accent; ctx.fillText('what we measure', X(3.1), Y(speed(3.1, true)) - 8); ctx.fillStyle = c.muted; ctx.fillText('pull of the visible matter only', X(2.6), Y(speed(3.4, false)) + 18);
      },
    };
  },
};
