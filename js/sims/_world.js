// The home page scene: a small island where every sign is a question about something you can see.
import { QUESTIONS } from '../questions.js';
import { href } from '../nav.js';
import { clamp } from '../kit.js';
import { house, tree, ship, sailboat, cloud, bird, person, plane, sun } from '../sim/props.js';
import { wobble } from '../sim/shapes.js';

// [question, short sign text, side of the sign]
const PINS = {
  ship: ['why-does-a-steel-ship-float', 'Why does steel float?', 'bottom'],
  volcano: ['why-do-volcanoes-erupt', 'Why do volcanoes erupt?', 'top'],
  storm: ['what-makes-lightning', 'What makes lightning?', 'top'],
  tree: ['how-does-water-climb-a-tall-tree', 'How does water climb a tree?', 'left'],
  sky: ['why-is-the-sky-blue', 'Why is the sky blue?', 'left'],
  plane: ['how-does-a-plane-stay-up', 'How does a plane stay up?', 'top'],
  birds: ['why-dont-birds-on-a-wire-get-shocked', 'Why don’t these birds get a shock?', 'right'],
  beach: ['why-do-waves-break-on-a-beach', 'Why do waves break?', 'bottom'],
};

export default {
  id: '_world',
  label: 'A small island with a volcano, a village, trees, a ship at sea, a storm cloud and a plane',
  mood: 'page',
  shadow: 9,
  camera: { zoom: [0.55, 1.3] },
  views: { home: { from: [9, 6.8, 17.6], at: [0, 0.05, 0], fov: 30 } },

  build(s) {
    const { THREE, c } = s, rand = s.rng(12);
    const root = s.add(s.group());
    // ----- land: a round island in a round piece of sea -----
    const peak = { x: -2.7, z: -1.7 };
    const land = (x, z) => {
      const r = Math.hypot(x * 0.86, z * 1.1), edge = 1 - r / 4.7 + 0.1 * wobble(x * 0.6, z * 0.6, 2);
      const v = Math.hypot(x - peak.x, z - peak.z), cone = Math.max(0, 2.75 - v * 1.45) * 1.05, crater = Math.max(0, 0.5 - v) * 2.1;
      return Math.max(-0.7, Math.min(0.34, edge * 1.6) + Math.max(0, wobble(x * 0.9, z * 0.9, 5)) * 0.16 * Math.max(0, Math.min(1, edge * 2)) + cone - crater);
    };
    const sand = s.tone('sand'), grass = s.tone('grass'), rock = s.tone('rock'), dark = s.tone('darkwood'), lava = s.tone('lava'), mixC = new THREE.Color();
    // Pull a square grid into a disc.
    const round = (m, k = 0.9) => { const q = m.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), f = (k * Math.max(Math.abs(x), Math.abs(z))) / (Math.hypot(x, z) || 1); q.setXYZ(i, x * f, 0, z * f); } };
    const isle = s.surface(s.low ? 70 : 120, s.low ? 70 : 120, 13, 13, 'white', { rough: 0.95 });
    round(isle, 1);
    isle.set(land);
    // The ground colours are painted pixel by pixel: corner colours would leave a jagged beach.
    const tint = (x, z, y) => {
      if (Math.hypot(x - peak.x, z - peak.z) < 0.34) return mixC.copy(lava);
      if (y > 1.7) return mixC.lerpColors(rock, dark, Math.min(1, (y - 1.7) * 0.8));
      if (y > 0.75) return mixC.lerpColors(grass, rock, Math.min(1, (y - 0.75) * 1.4));
      return mixC.lerpColors(sand, grass, clamp((y - 0.15) / 0.035, 0, 1));
    };
    isle.material.map = s.paint(400, 400, (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      for (let k = 0, q = 0; k < h; k++) for (let i = 0; i < w; i++, q += 4) {
        const u = (i + 0.5) / w - 0.5, v = (k + 0.5) / h - 0.5, f = (13 * Math.max(Math.abs(u), Math.abs(v))) / Math.hypot(u, v), x = u * f, z = v * f;
        tint(x, z, land(x, z)).convertLinearToSRGB();
        img.data[q] = mixC.r * 255; img.data[q + 1] = mixC.g * 255; img.data[q + 2] = mixC.b * 255; img.data[q + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    });
    root.add(isle);
    const N = s.low ? 60 : 110;
    const sea = s.surface(N, N, 17, 17, 'water', { opacity: 0.86, rough: 0.28, cast: false });
    round(sea);
    root.add(sea);
    root.add(s.cyl(7.65, 0.9, 'deep', { at: [0, -0.52, 0], seg: 96, top: 7.65, rough: 0.6 }), s.cyl(7.72, 0.14, 'wood', { at: [0, -1.02, 0], seg: 96 }));

    // ----- things on the land -----
    const put = (o, x, z, turn = 0, dy = 0) => { o.position.set(x, land(x, z) + dy, z); o.rotation.y = turn; root.add(o); return o; };
    put(house(s, { w: 0.8, h: 0.5, d: 0.6, wall: 'white' }), 1.5, -0.6, 0.35, -0.03);
    put(house(s, { w: 0.7, h: 0.46, d: 0.55, wall: 'sand', roof: 'teal' }), 2.5, -1.2, -0.3, -0.03);
    put(house(s, { w: 0.66, h: 0.44, d: 0.5, wall: 'white', roof: 'orange', lit: c.dark }), 0.7, -1.7, 0.6, -0.03);
    for (const [x, z, h, kind] of [[-0.6, 1.5, 1.25, 'round'], [-1.3, 2, 0.9, 'round'], [-0.2, 2.35, 0.8, 'round'], [0.6, 1.9, 0.65, 'round'], [-3.7, 0.7, 0.8, 'pine'], [-3.2, 1.1, 0.95, 'pine'], [-2.5, 1.45, 0.8, 'pine'], [-4, 0, 0.7, 'pine'], [0.2, -2.7, 0.8, 'pine'], [-0.5, -3, 0.95, 'pine'], [3.2, 0.3, 0.6, 'round'], [1.6, -2.5, 0.8, 'pine']]) put(tree(s, { h, kind, seed: x * 3 }), x, z, x, -0.03);
    put(person(s, { h: 0.42, shirt: 'red' }), 2, 1.35, 0.4); const walker = put(person(s, { h: 0.42, shirt: 'yellow' }), 1.2, 0.5, 1.2);
    // Lighthouse on the eastern point.
    const lx = 3.75, lz = 1, ly = Math.max(0.05, land(lx, lz));
    root.add(s.cyl(0.24, 1.25, 'white', { top: 0.16, at: [lx, ly + 0.6, lz] }), s.cyl(0.215, 0.2, 'red', { top: 0.2, at: [lx, ly + 0.55, lz] }), s.cyl(0.185, 0.2, 'red', { top: 0.172, at: [lx, ly + 0.95, lz] }), s.cyl(0.13, 0.2, 'yellow', { at: [lx, ly + 1.32, lz], glow: 0.8 }), s.cone(0.2, 0.2, 'red', { at: [lx, ly + 1.52, lz] }));
    // Power line with two birds.
    const poles = [[0.3, 0.3], [2.6, 0.35]].map(([x, z]) => { const y = land(x, z); root.add(s.cyl(0.03, 1.3, 'darkwood', { at: [x, y + 0.65, z], seg: 8 }), s.box(0.05, 0.05, 0.4, 'darkwood', { at: [x, y + 1.2, z] })); return [x, y + 1.24, z]; });
    const wire = (t) => [poles[0][0] + (poles[1][0] - poles[0][0]) * t, poles[0][1] - Math.sin(t * Math.PI) * 0.16, poles[0][2] + 0.17 + 0.05 * t];
    root.add(s.tube(Array.from({ length: 9 }, (_, i) => wire(i / 8)), 0.011, 'ink', { cast: false }));
    const perched = [0.45, 0.56].map((t, i) => { const b = bird(s, { size: 0.34, name: i ? 'blue' : 'ink' }); const [x, y, z] = wire(t); b.position.set(x, y + 0.05, z); b.rotation.y = i ? 2.7 : 0.5; b.rotation.z = 0.6; b.flap(1.35); root.add(b); return b; });

    // ----- sea and sky -----
    const boat = s.add(ship(s, { l: 2.9, hull: 'red' }), 0, 0, 0, root);
    const yacht = s.add(sailboat(s, { l: 1 }), -6.6, 0, -2.2, root); yacht.boom.rotation.y = 0.5;
    const sky = s.add(cloud(s, { size: 1.5, seed: 4 }), 3.4, 3.7, -2.4, root), sky2 = s.add(cloud(s, { size: 1, seed: 9 }), -0.4, 4.3, 0.2, root);
    const thunder = s.add(cloud(s, { size: 1.9, name: 'grey', seed: 2 }), 5, 2.9, 0, root); thunder.position.set(5.2, 2.7, -2);
    const bolt = s.extrude([[0, 0], [0.16, -0.5], [0.04, -0.5], [0.2, -1.15], [-0.14, -0.38], [0, -0.38], [-0.08, 0]], 0.03, 'yellow', { plain: true }); bolt.position.set(5.2, 2.35, -1.9); root.add(bolt);
    const jet = s.add(plane(s, { l: 1.1, trim: 'red' }), 0, 0, 0, root);
    const star = s.add(sun(s, { r: 0.42 }), -5.4, 4.7, -3, root); star.halo.material.opacity = 0.3;
    const smoke = s.many('ball', 26, 'grey', { r: 0.2, cast: false, rough: 1 }); root.add(smoke.mesh);
    const glow = s.glow('lava', 1.3, { opacity: 0.55 }); glow.position.set(peak.x, 2.35, peak.z); root.add(glow);
    const rain = s.many(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 4), 40, 'water', { cast: false }); root.add(rain.mesh);
    const drops = Array.from({ length: 40 }, () => [rand.range(-0.7, 0.7), rand(), rand.range(-0.35, 0.35)]);
    const puffs = Array.from({ length: 26 }, (_, i) => i / 26);

    // ----- signs -----
    const at = { ship: () => [boat.position.x, 0.1, boat.position.z + 0.3], volcano: [peak.x, 3, peak.z], storm: () => [5.2, 3.3, -2], tree: [-0.75, 1.15, 1.6], sky: () => [star.position.x - 0.5, star.position.y, star.position.z], plane: () => [jet.position.x, jet.position.y + 0.25, jet.position.z], birds: () => [wire(0.56)[0] + 0.1, wire(0.5)[1] + 0.1, wire(0.5)[2]], beach: [3.1, 0.15, 3.05] };
    const narrow = s.frame.clientWidth < 640;
    for (const [k, [slug, text, side]] of Object.entries(PINS)) {
      const q = QUESTIONS.find((x) => x.slug === slug);
      if (!q || (narrow && ['birds', 'plane', 'beach'].includes(k))) continue;
      s.pin(text, href(`questions/${slug}`), at[k], { side, field: q.field, priority: k === 'ship' ? 3 : 1 });
    }

    let clock = 0;
    return {
      update(dt, t) {
        const a = -0.5 + t * 0.045; // the ship circles the island
        boat.position.set(Math.cos(-a + 1.35) * 5.9, 0.03 + Math.sin(t * 1.1) * 0.03, Math.sin(-a + 1.35) * 5.9);
        boat.rotation.set(Math.sin(t * 0.9) * 0.03, a - 1.35 + Math.PI / 2 + 0.02, Math.sin(t * 1.3) * 0.03);
        yacht.position.y = 0.05 + Math.sin(t * 1.4 + 1) * 0.03; yacht.rotation.set(Math.sin(t) * 0.05 + 0.12, 0.5, Math.sin(t * 1.2) * 0.04);
        const b = t * 0.13; jet.position.set(Math.cos(b) * 6, 4.9, Math.sin(b) * 4.4); jet.rotation.set(0.25, -b - Math.PI / 2, 0, 'YXZ');
        sky.position.x = 3.1 + Math.sin(t * 0.1) * 0.5; sky2.position.x = 0.6 + Math.sin(t * 0.08 + 2) * 0.7;
        walker.walk(t * 4, 0.5); walker.position.set(1.4 + Math.sin(t * 0.25) * 0.5, land(1.4 + Math.sin(t * 0.25) * 0.5, 0.75), 0.75); walker.rotation.y = Math.cos(t * 0.25) > 0 ? Math.PI / 2 : -Math.PI / 2;
        perched[0].rotation.x = Math.sin(t * 2) * 0.06;
        const f = (t * 0.23) % 1; bolt.visible = f < 0.045 || (f > 0.065 && f < 0.08);
        glow.material.opacity = 0.45 + Math.sin(t * 2.2) * 0.12;
        for (let i = 0; i < 26; i++) { const u = (puffs[i] + t * 0.055) % 1; smoke.at(i, peak.x + u * u * 1.5 + Math.sin(i * 2.4 + t * 0.4) * 0.12 * (1 + u), 2.3 + u * 2.3, peak.z + Math.cos(i * 1.7) * 0.15 * (1 + u * 2), (0.35 + u * 1.5) * Math.min(1, (1 - u) * 4)); }
        smoke.done();
        for (let i = 0; i < 40; i++) { const [x, u, z] = drops[i]; rain.at(i, 5.2 + x, 2.3 - ((u + t * 0.9) % 1) * 2.2, -2 + z); }
        rain.done();
        if ((clock -= dt) > 0) return; clock = s.low ? 0.09 : 0.035;
        const p2 = sea.geometry.attributes.position;
        for (let i = 0; i < p2.count; i++) { const x = p2.getX(i), z = p2.getZ(i), r = Math.hypot(x, z); p2.setY(i, r > 7.5 ? -0.06 : 0.035 * Math.sin(r * 3.2 + t * 1.5 + Math.sin(x * 0.9)) + 0.02 * Math.sin(x * 2.3 - t)); }
        p2.needsUpdate = true; sea.geometry.computeVertexNormals();
      },
    };
  },
};
