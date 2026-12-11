import { clamp, fmt, label } from '../kit.js';

// Lab model: ~100 atoms in 2-D interacting through a Lennard-Jones potential (attract when a
// little apart, repel hard when squeezed — exactly Feynman's sentence), with a weak downward
// gravity so the condensed phases settle, and a gentle thermostat that steers the average
// kinetic energy toward the chosen temperature. Reduced units: σ = ε = m = k_B = 1.

const N = 110;
const LX = 30, LY = 18;
const CUT = 2.5, CUT2 = CUT * CUT;
const G = 0.06;
const DT = 0.004;

export default {
  id: 'atoms',
  title: 'Everything is made of atoms',
  field: 'physics',
  simple: [
    'Everything around you — air, water, rock and your own body — is made of tiny particles called atoms.',
    'Atoms pull on each other when they are close, push apart when squeezed together, and never stop jiggling.',
    'How fast they jiggle is what we feel as temperature. It decides whether something is a solid, a liquid or a gas.',
  ],
  sections: [
    {
      title: 'Tiny particles that never stop moving',
      body: `<p>The physicist Richard Feynman was once asked which single sentence he would save if all of science were about to be lost. He chose this one: <em>all things are made of atoms — little particles that move around in perpetual motion, attracting each other when they are a little distance apart, but repelling upon being squeezed into one another.</em></p>
      <p>That sentence explains a lot. Atoms attract each other, so matter holds together. They repel when pushed too close, so your hand does not sink into a table. And they never stop moving.</p>
      <p>Often atoms are joined in small groups called <span class="term" data-def="A group of atoms held together. A water molecule is two hydrogen atoms joined to one oxygen atom.">molecules</span>. A water molecule, for example, is one oxygen atom with two hydrogen atoms. On this page, “particles” means atoms or molecules.</p>
      <p>The lab above is that sentence turned into a program. It has about a hundred particles, one rule for how they push and pull, and a dial for how fast they move.</p>`,
    },
    {
      title: 'How small is small?',
      body: `<p>Atoms are far too small to see, even with an ordinary microscope. A single atom is about a ten-millionth of a millimetre across. A human hair is several hundred thousand atoms wide.</p>
      <p>A single drop of water holds about 1 700 000 000 000 000 000 000 water molecules. That is more than the number of grains of sand on all the beaches on Earth, by most estimates.</p>
      <p>Because atoms are so small and so many, everyday things look smooth and solid. In fact they are made of countless separate particles.</p>`,
    },
    {
      title: 'Temperature is motion',
      body: `<p><span class="term" data-def="A measure of how fast, on average, the particles in something are moving.">Temperature</span> tells you how fast the particles in something are moving, on average. The molecules in the air around you fly at about 500 metres per second. They bump into each other billions of times every second.</p>
      <p>Heat something and its particles move faster. Cool it and they slow down. At the coldest possible temperature, called <span class="term" data-def="The lowest possible temperature, −273.15 °C, where particles move as little as nature allows.">absolute zero</span> (−273.15 °C), they would almost stop.</p>
      <p>This one idea explains many everyday things. A bike tyre gets firmer on a hot day, because faster molecules hit its walls harder. A smell spreads across a room, because the molecules drift and bounce through the air. Sugar dissolves faster in hot tea than in cold.</p>`,
    },
    {
      title: 'Solid, liquid, gas: a tug of war',
      body: `<p>Whether something is a solid, a liquid or a gas is a tug of war. On one side, attraction pulls the particles together. On the other side, their motion shakes them apart.</p>
      <ul>
        <li><strong>Solid</strong> — attraction wins. Particles stay in fixed places and only wobble. Often they line up in a neat repeating pattern called a <span class="term" data-def="A solid whose particles sit in a regular, repeating pattern, like salt or ice.">crystal</span>.</li>
        <li><strong>Liquid</strong> — a draw. Particles still touch, but they can slide past each other. A liquid keeps its volume but takes the shape of its container.</li>
        <li><strong>Gas</strong> — motion wins. Particles fly freely and spread out to fill any space.</li>
      </ul>
      <p>While ice melts, it stays at 0 °C, even though you keep heating it. The energy goes into pulling the particles out of the crystal, not into making them faster. The same thing explains why sweating cools you: when water <span class="term" data-def="Changes from a liquid into a gas.">evaporates</span> from your skin, the fastest molecules escape and carry energy away.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Atoms were an idea for over two thousand years before they were a fact. The turning point was <span class="term" data-def="The random jiggling of tiny grains floating in water or air, caused by molecules knocking into them.">Brownian motion</span>: pollen grains in water jitter randomly under a microscope. In 1905 Albert Einstein showed that the jitter is exactly what you would expect if invisible water molecules were constantly knocking the grains about, and predicted how far they should wander.</p>
      <p>Jean Perrin measured that wandering in 1908 and used it to count molecules. His numbers matched values found in completely different ways, and the remaining doubters gave in. Perrin won the 1926 Nobel Prize in Physics. Today, scanning tunnelling microscopes can image single atoms on a surface.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab is flat (two dimensions instead of three), uses a single idealised force law, exaggerates gravity so the phases settle quickly, and has only about a hundred particles instead of 10<sup>20</sup>. The temperatures are in simulation units, not degrees. Even so, it shows the real mechanism: the same rule produces a crystal, a liquid and a gas, depending only on how fast the particles move.</p>`,
    },
  ],
  everyday: [
    'The smell of coffee reaches you across a room — molecules drifting and colliding their way through the air.',
    'A puddle dries up on a cool day: the fastest molecules escape from the surface one by one.',
    'Butter softens on a warm counter as its molecules shake loose from their neighbours.',
    'A balloon left in a cold car shrinks, then plumps up again when it warms.',
  ],
  misconception: {
    wrong: 'Things expand when heated because their atoms get bigger.',
    right: 'The atoms stay the same size. They move faster, so on average they sit a little farther apart.',
  },
  relation: {
    formula: '⟨½<i>mv</i>²⟩ = <sup>3</sup>⁄<sub>2</sub> <i>k</i><sub>B</sub><i>T</i>',
    meaning: 'For a gas, the average kinetic energy of a particle is proportional to the absolute temperature T. k<sub>B</sub> is Boltzmann’s constant, 1.38 × 10⁻²³ J/K.',
  },
  tryThis: [
    'Drag the temperature down to about 0.2 and watch the atoms lock into a neat crystal.',
    'Raise it to around 0.5. The crystal melts into a puddle that still holds together.',
    'Push it past 1.2 and the liquid boils: atoms fly free and fill the box.',
    'Switch on “Colour by speed”. Even in the solid, some atoms are always faster than others.',
  ],
  predict: {
    question: 'The atoms are packed into a solid. You turn the temperature right up. What happens to the atoms themselves?',
    options: ['They swell up and get bigger', 'They move faster and spread out', 'They break into smaller pieces'],
    answer: 1,
    check: 'Press “Boil”, or drag the temperature past 1.2, and watch the size and the speed of the atoms.',
    explain: 'Every atom keeps exactly the same size. Heat only makes them move faster, so they shake loose from their neighbours and fill the box.',
  },
  quiz: [
    {
      q: 'A puddle dries up on a cool day, long before the water could ever boil. How is that possible?',
      options: ['The fastest molecules escape from the surface', 'The Sun breaks the water into hydrogen and oxygen', 'The ground soaks up all of the water'],
      answer: 0,
      why: 'Speeds vary: even in cool water, a few molecules at the surface move fast enough to break free. That is evaporation, and it happens at any temperature.',
    },
    {
      q: 'You cool the air in a sealed bottle from 20 °C to 0 °C. What happens to its molecules?',
      options: ['They stop moving completely', 'They shrink a little', 'They move more slowly on average'],
      answer: 2,
      why: 'Temperature measures how fast particles move. At 0 °C the air molecules still fly around at hundreds of metres per second, a little more slowly than before.',
    },
    {
      q: 'Why does a smell spread through a room even when the air seems perfectly still?',
      options: ['Your nose pulls the smell molecules toward it', 'Moving air molecules bump the smell molecules along', 'Smell molecules rise and then fall like dust'],
      answer: 1,
      why: 'Air molecules are always moving and colliding. They knock the smell molecules in random directions, and over time this spreads them through the room.',
    },
  ],
  sources: [
    { title: 'Feynman Lectures on Physics, Vol. I, ch. 1 — Atoms in Motion', url: 'https://www.feynmanlectures.caltech.edu/I_01.html' },
    { title: 'OpenStax Chemistry 2e, ch. 10 — Liquids and Solids', url: 'https://openstax.org/books/chemistry-2e/pages/10-introduction' },
    { title: 'OpenStax University Physics Vol. 2, ch. 2 — The Kinetic Theory of Gases', url: 'https://openstax.org/books/university-physics-volume-2/pages/2-introduction' },
    { title: 'Nobel Prize in Physics 1926 — Jean Baptiste Perrin', url: 'https://www.nobelprize.org/prizes/physics/1926/perrin/facts/' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, label: 'Atoms in a box: they form a solid, a liquid or a gas depending on temperature' });
    const rand = lab.rng(42);
    const x = new Float64Array(N), y = new Float64Array(N), vx = new Float64Array(N), vy = new Float64Array(N);
    const ax = new Float64Array(N), ay = new Float64Array(N);
    let target = 0.25;
    let bySpeed = false;
    let measuredT = target;

    function reset() {
      // Start as a triangular crystal sitting on the floor.
      const a = 1.12; // near the potential minimum 2^(1/6)
      const perRow = 15;
      for (let i = 0; i < N; i++) {
        const row = Math.floor(i / perRow), col = i % perRow;
        x[i] = LX / 2 - (perRow * a) / 2 + col * a + (row % 2 ? a / 2 : 0) + 0.5;
        y[i] = 0.6 + row * a * 0.866;
        const s = Math.sqrt(target);
        vx[i] = rand.gauss() * s; vy[i] = rand.gauss() * s;
      }
      forces();
    }

    function forces() {
      ax.fill(0); ay.fill(0);
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = x[i] - x[j], dy = y[i] - y[j];
          let r2 = dx * dx + dy * dy;
          if (r2 > CUT2) continue;
          r2 = Math.max(r2, 0.64);
          const inv2 = 1 / r2, inv6 = inv2 * inv2 * inv2;
          const f = 24 * inv2 * inv6 * (2 * inv6 - 1); // F/r for Lennard-Jones
          ax[i] += f * dx; ay[i] += f * dy; ax[j] -= f * dx; ay[j] -= f * dy;
        }
        ay[i] -= G;
      }
    }

    function step() {
      for (let i = 0; i < N; i++) {
        vx[i] += 0.5 * DT * ax[i]; vy[i] += 0.5 * DT * ay[i];
        x[i] += DT * vx[i]; y[i] += DT * vy[i];
        if (x[i] < 0.5) { x[i] = 0.5; vx[i] = Math.abs(vx[i]); }
        if (x[i] > LX - 0.5) { x[i] = LX - 0.5; vx[i] = -Math.abs(vx[i]); }
        if (y[i] < 0.5) { y[i] = 0.5; vy[i] = Math.abs(vy[i]); }
        if (y[i] > LY - 0.5) { y[i] = LY - 0.5; vy[i] = -Math.abs(vy[i]); }
      }
      forces();
      let ke = 0;
      for (let i = 0; i < N; i++) {
        vx[i] += 0.5 * DT * ax[i]; vy[i] += 0.5 * DT * ay[i];
        ke += vx[i] * vx[i] + vy[i] * vy[i];
      }
      // In 2-D, kinetic temperature T = <v²>/2 per particle.
      const T = ke / (2 * N);
      // Berendsen thermostat: nudges T toward the target without freezing the dynamics.
      const lambda = Math.sqrt(clamp(1 + (DT / 0.25) * (target / Math.max(T, 1e-6) - 1), 0.9, 1.1));
      for (let i = 0; i < N; i++) { vx[i] *= lambda; vy[i] *= lambda; }
      measuredT = measuredT * 0.995 + T * 0.005;
    }

    function phase() {
      // Average number of close neighbours: about 6 in the crystal, fewer in a liquid, ~0 in a gas.
      let close = 0;
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const dx = x[i] - x[j], dy = y[i] - y[j];
        if (dx * dx + dy * dy < 1.5 * 1.5) close += 2;
      }
      const coord = close / N;
      let state = 'Gas';
      if (coord > 4.6 && measuredT < 0.4) state = 'Solid (crystal)';
      else if (coord > 2.6) state = 'Liquid';
      else if (coord > 1.2) state = 'Liquid + vapour';
      return { coord, state };
    }

    const temp = lab.slider({
      label: 'Temperature', min: 0.05, max: 2, step: 0.01, value: target, digits: 2,
      hint: 'In simulation units: below about 0.4 the atoms form a solid; above about 1.2 they boil.',
      onInput: (v) => { target = v; },
    });
    lab.toggle({ label: 'Colour by speed', value: false, onChange: (v) => { bySpeed = v; } });
    lab.buttons([
      { label: 'Freeze', onClick: () => temp.set(0.08) },
      { label: 'Melt', onClick: () => temp.set(0.5) },
      { label: 'Boil', onClick: () => temp.set(1.5) },
      { label: 'Reset', onClick: () => { temp.set(0.25); reset(); } },
    ]);
    const out = lab.readouts([
      { key: 'state', label: 'Looks like' },
      { key: 't', label: 'Measured temperature' },
      { key: 'n', label: 'Neighbours per atom' },
    ]);
    lab.caption('Each dot is an atom. They attract when a little apart and repel when squeezed; the dial sets how hard they jiggle.');

    reset();
    let frame = 0;
    lab.loop(() => {
      for (let k = 0; k < 8; k++) step();
      draw();
      if (frame++ % 10 === 0) {
        const p = phase();
        out.set('state', p.state);
        out.set('t', fmt(measuredT, 2));
        out.set('n', fmt(p.coord, 1));
      }
    });

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const pad = 10;
      const s = Math.min((w - 2 * pad) / LX, (h - 2 * pad - 14) / LY);
      const ox = (w - LX * s) / 2, oy = pad + 14;
      // Box
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
      ctx.strokeRect(ox + 0.5, oy + 0.5, LX * s, LY * s);
      label(ctx, `${N} atoms in a box (seen from the side)`, ox, oy - 4, { color: c.muted, size: 11 });
      const r = 0.5 * s;
      for (let i = 0; i < N; i++) {
        const px = ox + x[i] * s, py = oy + (LY - y[i]) * s;
        if (bySpeed) {
          const sp = Math.hypot(vx[i], vy[i]) / Math.sqrt(2 * Math.max(target, 0.05));
          ctx.fillStyle = sp > 1.2 ? c.hot : sp < 0.6 ? c.cold : c.accent;
        } else ctx.fillStyle = c.accent;
        ctx.beginPath(); ctx.arc(px, py, r * 0.92, 0, Math.PI * 2); ctx.fill();
      }
      // Thermometer bar
      const tx = ox + LX * s - 8, ty = oy + 8, th = LY * s * 0.4;
      ctx.fillStyle = c.rule; ctx.fillRect(tx - 3, ty, 6, th);
      const fill = clamp(measuredT / 2, 0, 1) * th;
      ctx.fillStyle = c.hot; ctx.fillRect(tx - 3, ty + th - fill, 6, fill);
    }
  },
};
