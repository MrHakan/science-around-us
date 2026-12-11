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
  sections: [
    {
      title: 'The most useful sentence in science',
      body: `<p>Richard Feynman once asked what single sentence he would pass on if all scientific knowledge were about to be lost. His answer: <em>all things are made of atoms — little particles that move around in perpetual motion, attracting each other when they are a little distance apart, but repelling upon being squeezed into one another.</em></p>
      <p>That sentence hides a surprising amount. Atoms attract, so matter holds together. They repel when pushed close, so a table does not let your hand through. And they never stop moving, which is what we feel as heat. The lab above is nothing more than that sentence turned into code: about a hundred particles, one rule for how they push and pull, and a dial for how fast they jiggle.</p>`,
    },
    {
      title: 'How small is small?',
      body: `<p>A typical atom is about a tenth to a third of a nanometre across. A human hair is several hundred thousand atoms wide, and a single drop of water holds around 1.7 × 10<sup>21</sup> water molecules — more than the number of grains of sand on all Earth’s beaches, by most estimates. Atoms are so small that everyday objects behave like smooth, continuous stuff, even though they are mostly empty space with particles buzzing through it.</p>`,
    },
    {
      title: 'Temperature is motion',
      body: `<p>Temperature measures how fast, on average, the particles are moving. The nitrogen molecules in the air around you travel at about 500 metres per second at room temperature, colliding with one another billions of times a second. Heat something and you are making its particles move faster; cool it and they slow down. At absolute zero (−273.15 °C) that motion would be as small as quantum physics allows.</p>
      <p>This one idea explains a lot: why a bike tyre is firmer on a hot day (faster molecules hit the walls harder), why smells spread across a room, and why sugar dissolves faster in hot tea.</p>`,
    },
    {
      title: 'Solid, liquid, gas: a tug of war',
      body: `<p>Whether a substance is solid, liquid or gas comes down to a contest between <strong>attraction</strong>, which pulls particles together, and <strong>thermal motion</strong>, which shakes them apart.</p>
      <ul>
        <li><strong>Solid</strong> — motion is weak compared with attraction. Particles vibrate around fixed places, often in a neat repeating pattern called a crystal.</li>
        <li><strong>Liquid</strong> — particles still touch and attract, but they have enough energy to slide past one another. The liquid keeps its volume but takes the shape of its container.</li>
        <li><strong>Gas</strong> — motion wins. Particles fly freely and fill whatever space they are given.</li>
      </ul>
      <p>While ice melts, its temperature stays at 0 °C even though you keep heating it. The energy is going into breaking the attractions that hold the crystal together, not into making the particles move faster. That hidden energy is called <span class="term">latent heat</span>, and it is why sweating cools you: evaporating water carries energy away.</p>`,
    },
    {
      title: 'How do we know?',
      body: `<p>Atoms were an idea for over two thousand years before they were a fact. The turning point was <span class="term">Brownian motion</span>: pollen grains in water jitter randomly under a microscope. In 1905 Albert Einstein showed that the jitter is exactly what you would expect if invisible water molecules were constantly knocking the grains about, and predicted how far they should wander. Jean Perrin measured it, worked out the number of molecules in a given amount of matter, and won the 1926 Nobel Prize in Physics. Since the 1980s, scanning tunnelling microscopes have let us see and even move individual atoms.</p>`,
    },
    {
      title: 'What the lab leaves out',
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
    'Drag the temperature down slowly to about 0.2. Watch the atoms lock into a hexagonal crystal.',
    'Raise it to around 0.5. The crystal melts into a puddle that still holds together.',
    'Push it past 1.2 and the liquid boils: atoms fly free and fill the box.',
    'Switch on “Colour by speed”. Even in the solid, some atoms are always faster than others.',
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
      hint: 'Simulation units: 1.0 is the depth of the attraction between two atoms.',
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
      label(ctx, `${N} atoms · 2-D Lennard-Jones model`, ox, oy - 4, { color: c.muted, size: 11 });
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
