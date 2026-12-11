import { clamp, fmt, label, arrow, fontFamily } from '../kit.js';

// Lab model: a light, stiff plank 8 m long resting on a pivot (fulcrum). Each load's turning
// effect (moment) about the pivot is its weight m·g (g = 9.8 m/s²) times its distance from the
// pivot along the level plank. The plank turns toward the side with the bigger total turning
// effect until its end touches the ground; within 2 % the two sides count as balanced and the
// plank settles level. Loads and the pivot can be dragged (or moved with the arrow keys).

const G = 9.8;
const HALF = 4;          // half the plank length, m
const PIVOT_H = 0.7;     // height of the pivot's top above the ground, m
const PIVOT_MAX = 2.5;   // the pivot may move this far from the plank's middle, m
const SNAP = 0.05;       // positions snap to 5 cm
const TOL = 0.02;        // "balanced" within 2 %
const DEFAULTS = { mA: 30, xA: -3, mB: 60, xB: 1, p: 0 };

const snap = (v) => Math.round(v / SNAP) * SNAP;

// Canvas text with a paper-coloured halo, readable on top of lines and the ground.
function tag(ctx, c, text, x, y, { color, size = 11, align = 'center', weight = 600, font = 'mono' } = {}) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${fontFamily(font)}`;
  ctx.textAlign = align;
  ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = c.paper;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
  ctx.restore();
}

export default {
  id: 'levers',
  title: 'Levers and turning forces',
  field: 'physics',
  simple: [
    'A lever is a stiff bar that turns around a fixed point called a pivot. A seesaw, a spanner and a door are all levers.',
    'What turns a lever is the push times its distance from the pivot. So a small push far out can beat a big push close in.',
    'Levers trade force for distance: the end you push moves further than the load. Scissors, wheelbarrows and your own arm work this way.',
  ],
  sections: [
    {
      title: 'Why a long handle helps',
      body: `<p>Try opening a door by pushing right next to the hinges. It is surprisingly hard. Push the same door near the handle and it swings open easily.</p>
      <p>A door is a <span class="term" data-def="A stiff bar or object that turns around a fixed point.">lever</span>. It turns around a fixed line, the hinges, which is its <span class="term" data-def="The fixed point a lever turns around. It is also called the fulcrum.">pivot</span>. What turns it is not your push alone. It is your push multiplied by how far from the pivot you push. This is the push’s <span class="term" data-def="Force times its distance from the pivot, measured in newton-metres. Scientists call it the moment or torque.">turning effect</span>.</p>
      <p>So the same push gives twice the turning effect when it is twice as far out. That is why door handles sit far from the hinges. It is also why a long spanner undoes a nut that a short one cannot move.</p>`,
    },
    {
      title: 'Balancing a seesaw',
      body: `<p>On a seesaw, each person’s weight pulls their side down. Each side’s turning effect is that weight times the distance from the pivot. The side with the bigger turning effect goes down.</p>
      <p>So a light child can beat a heavy adult. A 30 kg child sitting 2 m from the pivot balances a 60 kg adult sitting 1 m away on the other side. Half the weight at twice the distance gives the same turning effect.</p>
      <p>A seesaw balances when the turning effects on its two sides are equal. If several people sit on one side, add up their turning effects. The same rule works for any lever, from a crane to a pair of kitchen scales.</p>`,
    },
    {
      title: 'Trading force for distance',
      body: `<p>A crowbar lets you lift a stone far too heavy to lift by hand. You put the pivot close to the stone and push down on the far end. Your small push, far out, makes a big turning effect.</p>
      <p>There is a catch. When the bar turns, your end moves much further than the stone’s end. If your hand is five times further from the pivot, it moves five times as far. You never get <span class="term" data-def="What it takes to make something move or change. For a lever, the push times the distance it moves.">energy</span> for free. A lever lets you push more gently, but for longer.</p>
      <p>Your forearm works the other way round. Its muscle pulls close to the elbow, so it must pull much harder than the weight in your hand. In return, a short pull of the muscle swings your hand a long way, fast.</p>`,
    },
    {
      title: 'Levers in disguise',
      body: `<p>Many tools are levers in disguise. A steering wheel or a screwdriver handle is a lever that keeps on turning. Gears pass a turning effect from one wheel to the next. Pulleys trade force for distance in the same way.</p>
      <p>Ships use the same idea. A ship’s weight pulls down through one point, and the water pushes up through another. When the ship leans, those two forces make a turning effect that brings it back upright. The page on ship stability shows how.</p>`,
    },
    {
      title: 'The maths',
      deeper: true,
      body: `<p>The moment of a force about a pivot is <i>M</i> = <i>F</i> × <i>d</i>, where <i>d</i> is the perpendicular distance from the pivot to the line of the force. It is measured in newton-metres (N·m). A mass <i>m</i> pulls down with <i>F</i> = <i>mg</i>, with <i>g</i> ≈ 9.8 m/s². In the seesaw example, 30 kg × 9.8 m/s² × 2 m = 588 N·m, and 60 kg × 9.8 m/s² × 1 m = 588 N·m.</p>
      <p>A lever at rest obeys two rules. The forces add up to zero, so the pivot pushes up with the total weight. And the clockwise moments add up to the anticlockwise ones. The mechanical advantage is the load force divided by the effort force; for a lever it equals the effort’s distance from the pivot divided by the load’s.</p>
      <p>OpenStax works out a wheelbarrow: a 45.0 kg load 7.50 cm from the axle and hands 1.02 m away need an upward lift of only 32.4 N, a mechanical advantage of 13.6. Without friction, the work in equals the work out: effort × distance moved = load × distance moved.</p>`,
    },
    {
      title: 'Three kinds of lever',
      deeper: true,
      body: `<p>Levers are sorted by what sits in the middle. In a first-class lever the pivot is in the middle: a seesaw, a crowbar, scissors, pliers. In a second-class lever the load is in the middle, as in a wheelbarrow, whose pivot is the wheel’s axle. These always need less force than the load.</p>
      <p>In a third-class lever the effort is in the middle: your forearm, tweezers, a shovel held at the end of its handle. These need more force than the load, but move it further and faster.</p>
      <p>In an OpenStax example, the biceps pulls 4.00 cm from the elbow while the hand holds a book 38.0 cm away. To hold the book and the forearm, together 63.7 N, the muscle must pull about 470 N, more than seven times as much.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The plank is weightless and perfectly stiff, and the pivot has no friction. A real plank’s own weight adds a turning effect whenever the pivot is not at its middle. Each weight acts at the middle of its box. The lab quotes turning effects for the level plank: when it tilts, both sides shrink by the same factor, so the result does not change. The plank swings at a set pace instead of speeding up as a real one would, and within 2 % the two sides count as balanced and the plank settles level. A real balanced seesaw would stay at whatever tilt it had.</p>`,
    },
  ],
  everyday: [
    'Door handles sit on the side far from the hinges, so a gentle push opens the door.',
    'A long wheel brace frees a stuck wheel nut that a short spanner cannot move.',
    'Scissors cut thick card best close to the pivot, where the blades squeeze hardest.',
    'A wheelbarrow lets you lift a load many times heavier than you could carry in your arms.',
    'Oars, bottle openers and nail clippers are all levers.',
  ],
  misconception: {
    wrong: 'On a seesaw, the heavier side always goes down.',
    right: 'What counts is weight times distance from the pivot. A light child sitting far out can lift a heavy adult sitting close in.',
  },
  relation: {
    formula: '<i>M</i> = <i>F</i> × <i>d</i> &nbsp;·&nbsp; balance: Σ<i>M</i><sub>clockwise</sub> = Σ<i>M</i><sub>anticlockwise</sub>',
    meaning: 'The moment (turning effect) M, in newton-metres, is the force F times its perpendicular distance d from the pivot. A lever balances when the clockwise moments add up to the anticlockwise moments.',
  },
  tryThis: [
    'Drag weight A toward the pivot. At 2 m the result says “Balanced”: 30 kg at 2 m matches 60 kg at 1 m.',
    'Raise the mass of B to 120 kg. Now drag A out to the end of the plank, 4 m out. The two sides balance again.',
    'Press “Crowbar set-up”. A 20 kg push balances a 100 kg stone, and the movement readout shows its end moves five times as far.',
    'Drag the pivot (the triangle) left and right. The closer a weight sits to the pivot, the less it counts.',
  ],
  predict: {
    question: 'Weight A (30 kg) sits 3 m left of the pivot. Weight B (60 kg) sits 1 m to the right. Where must A sit to balance B?',
    options: ['1 m from the pivot, like B', '2 m from the pivot', 'Nowhere: B is heavier'],
    answer: 1,
    check: 'Drag weight A toward the pivot and watch the Result readout.',
    explain: 'Balance means equal turning effects. B gives 60 kg times 1 m. A matches that at 2 m, because 30 kg times 2 m is the same. Half the weight needs twice the distance.',
  },
  quiz: [
    {
      q: 'A wheel nut is stuck tight. Which change helps you most to undo it?',
      options: ['Use a spanner with a longer handle', 'Grip the spanner closer to the nut', 'Turn the spanner faster and harder'],
      answer: 0,
      why: 'The turning effect is your push times its distance from the nut. A longer handle lets the same push turn harder. Gripping closer to the nut makes it weaker.',
    },
    {
      q: 'A 60 kg parent sits 1 m from a seesaw’s pivot. Where must their 20 kg child sit to balance them?',
      options: ['1 m from the pivot', '2 m from the pivot', '3 m from the pivot', 'Nowhere: the parent is heavier'],
      answer: 2,
      why: 'The parent’s side has 60 kg times 1 m. The child has a third of the weight, so needs three times the distance: 20 kg times 3 m matches it.',
    },
    {
      q: 'A crowbar lets you raise a heavy stone with a small push. What is the price you pay?',
      options: ['Nothing: the bar adds energy of its own', 'Your hand moves much further than the stone rises', 'The stone rises faster than your hand moves'],
      answer: 1,
      why: 'A lever never creates energy. Your small push acts over a long distance, while the big force on the stone acts over a short one.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 1, 12.1 — Conditions for Static Equilibrium', url: 'https://openstax.org/books/university-physics-volume-1/pages/12-1-conditions-for-static-equilibrium' },
    { title: 'OpenStax College Physics 2e, 9.5 — Simple Machines', url: 'https://openstax.org/books/college-physics-2e/pages/9-5-simple-machines' },
    { title: 'OpenStax College Physics 2e, 9.6 — Forces and Torques in Muscles and Joints', url: 'https://openstax.org/books/college-physics-2e/pages/9-6-forces-and-torques-in-muscles-and-joints' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 9, minHeight: 300, maxHeight: 470,
      label: 'A seesaw seen from the side: a plank on a pivot with two weights, A and B',
    });
    const st = { ...DEFAULTS, tilt: 0 };

    // Turning effects about the pivot, measured along the level plank.
    function moments() {
      const loads = [{ m: st.mA, x: st.xA }, { m: st.mB, x: st.xB }];
      let left = 0, right = 0;
      for (const { m, x } of loads) {
        const d = x - st.p;
        if (d < 0) left += m * G * -d; else right += m * G * d;
      }
      const big = Math.max(left, right);
      const balanced = big === 0 || Math.abs(left - right) <= TOL * big;
      return { left, right, balanced, side: balanced ? 0 : right > left ? 1 : -1 };
    }

    // Tilt (radians, + = right end down) at which the lower end touches the ground.
    const stopAngle = (side) => Math.asin(clamp(PIVOT_H / (side > 0 ? HALF - st.p : HALF + st.p), 0, 1));

    const sA = lab.slider({ label: 'Mass of weight A', min: 5, max: 120, step: 1, value: st.mA, unit: 'kg', onInput: (v) => { st.mA = v; } });
    const sB = lab.slider({ label: 'Mass of weight B', min: 5, max: 120, step: 1, value: st.mB, unit: 'kg', onInput: (v) => { st.mB = v; } });
    const setAll = (o) => {
      Object.assign(st, o);
      sA.value = st.mA; sB.value = st.mB;
      lab.announce(`A ${st.mA} kg, B ${st.mB} kg`);
    };
    lab.buttons([
      { label: 'Crowbar set-up', onClick: () => setAll({ mA: 20, xA: -4, mB: 100, xB: 3.8, p: 2.5 }) },
      { label: 'Reset', onClick: () => setAll({ ...DEFAULTS }) },
    ]);
    const out = lab.readouts([
      { key: 'l', label: 'Turning effect, left' },
      { key: 'r', label: 'Turning effect, right' },
      { key: 'res', label: 'Result' },
      { key: 'mv', label: 'Movement' },
    ]);
    lab.caption('A seesaw seen from the side. Drag the weights A and B, or the pivot (the triangle). The plank tips toward the side with the bigger turning effect: weight × distance from the pivot.');

    // ---- geometry: plank coordinates (m from the plank's middle) → canvas px ----
    function geo() {
      const { w, h } = view;
      const s = Math.min((w - 40) / (2 * HALF + 1), (h - 60) / 5.2);
      const x0 = w / 2;                    // plank middle when level
      const ground = h - 34;
      const px = x0 + st.p * s;            // pivot top
      const py = ground - PIVOT_H * s;
      const cos = Math.cos(st.tilt), sin = Math.sin(st.tilt);
      // point on the plank's top surface at plank coordinate u, raised by `up` px
      const at = (u, up = 0) => ({ x: px + (u - st.p) * s * cos + up * sin, y: py + (u - st.p) * s * sin - up * cos });
      return { s, x0, ground, px, py, cos, sin, at };
    }
    const boxSize = (g, m) => clamp(g.s * (0.42 + 0.0035 * m), 42, 72);
    const loadCentre = (g, m, x) => g.at(x, 5 + boxSize(g, m) / 2);

    lab.drag(view, {
      hit(x, y) {
        const g = geo();
        for (const [item, m, u] of [['A', st.mA, st.xA], ['B', st.mB, st.xB]]) {
          const c = loadCentre(g, m, u);
          if (Math.hypot(x - c.x, y - c.y) <= Math.max(22, boxSize(g, m) / 2 + 6)) return item;
        }
        if (Math.abs(x - g.px) <= 24 && y >= g.py - 14 && y <= g.ground + 12) return 'pivot';
        return null;
      },
      move(item, x, y) {
        const g = geo();
        if (item === 'pivot') {
          st.p = clamp(snap((x - g.x0) / g.s), -PIVOT_MAX, PIVOT_MAX);
        } else {
          // project the pointer onto the (possibly tilted) plank
          const u = clamp(snap(st.p + ((x - g.px) * g.cos + (y - g.py) * g.sin) / g.s), -HALF, HALF);
          if (item === 'A') st.xA = u; else st.xB = u;
        }
      },
      keys() {
        const g = geo();
        const a = loadCentre(g, st.mA, st.xA), b = loadCentre(g, st.mB, st.xB);
        return [
          { item: 'A', x: a.x, y: a.y, label: 'weight A (left and right arrows)' },
          { item: 'B', x: b.x, y: b.y, label: 'weight B (left and right arrows)' },
          { item: 'pivot', x: g.px, y: (g.py + g.ground) / 2, label: 'pivot (left and right arrows)' },
        ];
      },
    });

    function updateReadouts(mo) {
      out.set('l', fmt(mo.left, 0, 'N·m'));
      out.set('r', fmt(mo.right, 0, 'N·m'));
      out.set('res', mo.balanced ? 'Balanced' : mo.side > 0 ? 'Right side goes down' : 'Left side goes down');
      const dA = Math.abs(st.xA - st.p), dB = Math.abs(st.xB - st.p);
      if (dA < 0.01 || dB < 0.01) out.set('mv', 'one weight is on the pivot');
      else if (dA >= dB) out.set('mv', `A moves ${fmt(dA / dB, 1)}× as far as B`);
      else out.set('mv', `B moves ${fmt(dB / dA, 1)}× as far as A`);
    }

    lab.loop((dt) => {
      const mo = moments();
      const target = mo.side === 0 ? 0 : mo.side * stopAngle(mo.side);
      const speed = 0.9; // rad/s, a set pace
      if (lab.paused || lab.reducedMotion) st.tilt = target;
      else st.tilt += clamp(target - st.tilt, -speed * dt, speed * dt);
      draw(mo);
      updateReadouts(mo);
    });

    function draw(mo) {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const g = geo();
      const small = w < 480;

      // Ground
      ctx.fillStyle = c.rule;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(0, g.ground, w, h - g.ground);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, g.ground + 0.5); ctx.lineTo(w, g.ground + 0.5); ctx.stroke();

      // Pivot (fulcrum)
      const hb = Math.max(14, 0.32 * g.s);
      ctx.fillStyle = c.muted;
      ctx.beginPath(); ctx.moveTo(g.px, g.py); ctx.lineTo(g.px + hb, g.ground); ctx.lineTo(g.px - hb, g.ground); ctx.closePath(); ctx.fill();
      label(ctx, 'pivot', g.px, g.ground + 16, { color: c.muted, size: 11, align: 'center' });

      // Plank
      const e1 = g.at(-HALF), e2 = g.at(HALF);
      ctx.strokeStyle = c.ink; ctx.lineWidth = 7; ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.moveTo(e1.x, e1.y - 3.5 * g.cos); ctx.lineTo(e2.x, e2.y - 3.5 * g.cos); ctx.stroke();
      // metre ticks measured from the pivot
      ctx.strokeStyle = c.paper; ctx.lineWidth = 1;
      for (let u = Math.ceil(-HALF - st.p); u <= HALF - st.p; u++) {
        if (u === 0) continue;
        const t = g.at(st.p + u);
        ctx.beginPath(); ctx.moveTo(t.x, t.y - 1); ctx.lineTo(t.x - 5 * g.sin, t.y - 6 * g.cos); ctx.stroke();
      }

      // Distance markers below the plank, from the pivot to each weight
      const dims = [['A', st.xA, c.accent], ['B', st.xB, c.earth]];
      dims.forEach(([, u, col], k) => {
        const d = u - st.p;
        if (Math.abs(d) < 0.01) return;
        const drop = 9 + k * 7;
        const a = g.at(st.p, -drop), b = g.at(u, -drop);
        ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(b.x, b.y - 4); ctx.lineTo(b.x, b.y + 4); ctx.stroke();
        // the distance is written under the weight, away from the pivot
        const end = g.at(u, -drop - 13);
        tag(ctx, c, fmt(Math.abs(d), 2, 'm'), end.x, end.y, { color: col });
      });

      // Weights, with their weight arrows
      for (const [name, m, u, col] of [['A', st.mA, st.xA, c.accent], ['B', st.mB, st.xB, c.earth]]) {
        const size = boxSize(g, m);
        const cen = loadCentre(g, m, u);
        ctx.save();
        ctx.translate(cen.x, cen.y);
        ctx.rotate(st.tilt);
        ctx.fillStyle = col;
        ctx.fillRect(-size / 2, -size / 2, size, size);
        ctx.strokeStyle = c.ink; ctx.lineWidth = 1;
        ctx.strokeRect(-size / 2 + 0.5, -size / 2 + 0.5, size - 1, size - 1);
        ctx.restore();
        label(ctx, name, cen.x, cen.y - 2, { color: c.paper, size: 12, align: 'center', weight: 700 });
        label(ctx, `${m} kg`, cen.x, cen.y + 11, { color: c.paper, size: 11, align: 'center', weight: 600 });
        const len = clamp(g.s * (0.25 + 0.006 * m), 14, 80);
        const top = cen.y - size / 2 - 6;
        arrow(ctx, cen.x, top - len, cen.x, top, { color: col, width: 2.2, head: 7 });
        const flip = cen.x > w - 70; // keep the label on the canvas near the right edge
        tag(ctx, c, fmt(m * G, 0, 'N'), cen.x + (flip ? -7 : 7), top - len + 10, { color: col, align: flip ? 'right' : 'left' });
      }

      // Status
      label(ctx, `Plank ${2 * HALF} m long · weight = mass × 9.8 N/kg`, 12, 18, { color: c.muted, size: 11 });
      const status = mo.balanced ? 'Balanced' : mo.side > 0 ? 'Right side goes down' : 'Left side goes down';
      label(ctx, status, w - 12, small ? 34 : 18, { color: mo.balanced ? c.good : c.ink, size: 13, align: 'right', weight: 700 });
      if (!small) {
        label(ctx, `left ${fmt(mo.left, 0)} N·m  ·  right ${fmt(mo.right, 0)} N·m`, w - 12, 34, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      }
    }
  },
};
