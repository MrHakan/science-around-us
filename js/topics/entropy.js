import { clamp, fmt, label, plot, TAU } from '../kit.js';

// Lab model: 2-D hard-disc ideal gas in a box split into left and right chambers.
// In "Heat flow" mode, the dividing wall is a column of tethered heavy atoms that vibrate
// horizontally on springs and exchange momentum elastically with gas particles on both sides,
// conducting thermal energy from the hot side to the cold side while conserving total energy.
// In "Spreading out" mode, all particles start in the left chamber behind a removable partition;
// lifting the partition lets them expand into the empty right half.

const LX = 30;
const LY = 14;
const PARTICLE_R = 0.34;
const WALL_COUNT = 11;
const WALL_R = 0.42;
const WALL_MASS = 1.2;
const WALL_K = 42; // spring stiffness anchoring wall atoms to x = LX / 2
const SUB_DT = 0.004;

function logFact(n) {
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log(i);
  return s;
}

function logBinom(n, k) {
  if (k <= 0 || k >= n) return 0;
  return logFact(n) - logFact(k) - logFact(n - k);
}

const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function toSup(n) {
  return String(n).split('').map((ch) => SUPERSCRIPTS[Number(ch)] || ch).join('');
}

function formatOdds(n) {
  // Exact 2^n for small n, scientific notation with superscripts for larger n.
  if (n <= 20) {
    const val = Math.pow(2, n);
    return `1 in ${val.toLocaleString('en-US')}`;
  }
  const log10 = n * Math.LOG10E * Math.LN2;
  const exp = Math.floor(log10);
  const mant = Math.pow(10, log10 - exp);
  return `1 in ${mant.toFixed(1)} × 10${toSup(exp)}`;
}

export default {
  id: 'entropy',
  title: 'Heat flows and disorder grows',
  field: 'physics',
  simple: [
    'Heat always spreads from warm things to cooler ones on its own, and never gathers back into a hot spot by itself.',
    'This happens because there are vastly more ways for particles and energy to spread out evenly than to stay bunched up.',
    'It explains why coffee cools, ice melts, engines always waste some heat, and everyday time runs in one direction.',
  ],
  sections: [
    {
      title: 'Why heat only goes one way',
      body: `<p>Leave a mug of hot coffee on a table and it cools to room temperature. Drop an ice cube into water and it melts. Neither ever runs backwards on its own. A lukewarm mug never steals warmth from the room to boil itself, even though energy conservation alone would allow it.</p>
      <p>That one-way rule is the <span class="term" data-def="The rule of physics that heat spreads from hot to cold on its own and total entropy never drops in an isolated system.">second law of thermodynamics</span>. In any isolated system, heat spreads from warmer places to cooler ones. A quantity called <span class="term" data-def="A measure of how many microscopic arrangements of particles look the same from the outside.">entropy</span> climbs until everything reaches a steady balance called <span class="term" data-def="The steady state when two touching objects reach the same temperature and no net heat flows between them.">thermal equilibrium</span>.</p>`,
    },
    {
      title: 'Why spreading out wins by sheer numbers',
      body: `<p>People often call entropy “disorder”, but a clearer picture is counting arrangements. Imagine gas molecules bouncing inside a box split into a left half and a right half.</p>
      <p>With 10 particles, there is only 1 arrangement where all 10 sit on the left out of 1 024 equally likely ways. With 60 particles, the chance of finding all of them on the left drops to 1 in about 1.2 × 10<sup>18</sup> — over a billion billion. A real room holds roughly 10<sup>27</sup> air molecules, so evenly spread arrangements outnumber the crowded one by a margin too huge to write down.</p>
      <p>Heat flows for the same reason. Fast molecules on the hot side strike the dividing wall and make its atoms jiggle harder, which kicks slower molecules on the cold side. Sharing energy broadly across all molecules can happen in vastly more ways than hoarding it on one side, so the two temperatures meet.</p>`,
    },
    {
      title: 'Why engines always waste some heat',
      body: `<p>Because heat flows naturally from hot to cold, you can tap that flow to do useful work. That is how a power station spins a turbine or a car engine pushes a piston.</p>
      <p>Yet no engine working between a hot source and a cold sink can turn all incoming heat into work. Some heat must always leave into cooler surroundings so total entropy does not decrease. Power plants need cooling towers and cars need radiators because some waste heat is a tax charged by the second law, not just poor engineering.</p>`,
    },
    {
      title: 'The arrow of time',
      body: `<p>Every single collision between two atoms works equally well played backwards or forwards. Yet the everyday world has a clear <span class="term" data-def="The one-way direction of everyday events, from neat and concentrated toward mixed and spread out.">arrow of time</span>: smoke disperses, eggs scramble, perfume fills a room and people grow older.</p>
      <p>That one-way direction comes from probability and from our universe starting in a remarkably low-entropy state. The second law draws the line between what can happen on its own and what needs work from outside.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>The second law grew out of efforts to get more work from steam engines. In 1824, French engineer Sadi Carnot showed that the best possible efficiency of an ideal, friction-free engine depends only on the temperatures of its hot and cold sides. In the 1850s, Lord Kelvin and Rudolf Clausius turned this into the limit 1 − <em>T</em><sub>cold</sub> / <em>T</em><sub>hot</sub> (with temperatures in kelvin). In 1854, Clausius also stated that heat cannot flow spontaneously from cold to hot, and coined “entropy” in 1865. In the 1870s, Ludwig Boltzmann linked entropy to atomic motion with <em>S</em> = <em>k</em><sub>B</sub> ln <em>W</em>, carved on his gravestone in Vienna.</p>
      <p>In a famous 1959 lecture, physicist and novelist C. P. Snow said asking an educated person to describe the second law was like asking if they had ever read Shakespeare. Every heat engine, fridge and chemical reaction obeys it. In recent decades, experiments using laser traps on single microscopic beads have even seen brief, tiny dips in entropy — at the exact rare rates Boltzmann’s statistics predict.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The simulation models gas as flat hard discs in two dimensions, with at most 100 particles instead of the roughly 10<sup>23</sup> molecules in a real container. With so few particles, random fluctuations around equilibrium stay clearly visible. Real molecules also rotate, vibrate and attract one another, and a real box slowly exchanges heat with the room outside, whereas this box is completely insulated from its surroundings.</p>`,
    },
  ],
  everyday: [
    'A hot pan left on a stove cools while warming the air around it until both reach the same temperature.',
    'A drop of food colouring in still water spreads into an even tint and never gathers back into a neat drop.',
    'A fridge cools food inside only by using electricity to pump even more heat out through the warm coils at the back.',
    'Opening a perfume bottle lets scent molecules wander across the room through random collisions alone.',
  ],
  misconception: {
    wrong: 'Living things build ordered bodies and cells, so life violates the second law of thermodynamics.',
    right: 'Living things are not isolated systems. They take in concentrated energy from sunlight or food and release more entropy as heat and waste into their surroundings, so total entropy still rises.',
  },
  relation: {
    formula: '<i>S</i> = <i>k</i><sub>B</sub> ln <i>W</i>',
    meaning: 'Boltzmann’s entropy formula: entropy S grows with the logarithm of W, the number of microscopic particle arrangements that match the same large-scale state. k<sub>B</sub> is Boltzmann’s constant, 1.38 × 10⁻²³ J/K.',
  },
  tryThis: [
    'Watch the red hot particles hit the vibrating middle wall until both temperature lines meet in the graph below.',
    'Switch to “Spreading out” and lower “Number of particles” to 10. Notice how the left and right counts wobble around 5 / 5.',
    'Raise “Number of particles” to 80 and click “Wait for return”. Check the odds readout to see why the gas stays mixed.',
    'In “Spreading out”, drag the centre gate down to trap whatever particles happen to be on each side.',
  ],
  predict: {
    question: 'In “Heat flow”, a wall stops the hot particles on the left from ever reaching the cold side. What will happen to the two temperatures?',
    options: ['They stay apart, because no particle can cross', 'They meet in the middle, as the wall passes energy on', 'The hot side cools, but the cold side stays cold'],
    answer: 1,
    check: 'Press “Reset” in “Heat flow” and watch the red and blue temperature lines in the graph below the box.',
    explain: 'Fast particles make the wall atoms jiggle harder, and the wall kicks the slow particles on the other side. No particle crosses, yet energy flows from hot to cold until both lines meet at the dashed equilibrium line.',
  },
  quiz: [
    {
      q: 'You put an ice-cold can of soda on a warm kitchen table. Which way does energy move between them?',
      options: ['Cold flows out of the can into the table', 'Heat flows from the table into the can', 'Cold and heat both flow and meet in the middle'],
      answer: 1,
      why: 'Heat always spreads on its own from warmer things to cooler ones. Cold is not something that flows: the can warms up because it takes in heat from the table and the air.',
    },
    {
      q: 'Could engineers one day build a car engine that turns all of its fuel’s heat into motion?',
      options: ['Yes, once friction is completely removed', 'Yes, with better fuels and materials', 'No, some heat must always be dumped as waste'],
      answer: 2,
      why: 'Any engine driven by heat must let some heat flow out into cooler surroundings, so total entropy does not fall. That waste is a rule of nature, not poor engineering, which is why cars need radiators.',
    },
    {
      q: 'Perfume from an open bottle spreads through a closed room. Why does the scent never gather back into the bottle?',
      options: ['Spread-out arrangements vastly outnumber the gathered one', 'The perfume molecules get used up by the air', 'Air pressure keeps the molecules away from the bottle'],
      answer: 0,
      why: 'The molecules keep moving at random. There are vastly more ways for them to be spread through the room than packed into the bottle, so a return is too unlikely to ever happen.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 2, ch. 4 — The Second Law of Thermodynamics', url: 'https://openstax.org/books/university-physics-volume-2/pages/4-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 16 — Thermodynamics', url: 'https://openstax.org/books/chemistry-2e/pages/16-introduction' },
    { title: 'Feynman Lectures on Physics, Vol. I, ch. 44 — The Laws of Thermodynamics', url: 'https://www.feynmanlectures.caltech.edu/I_44.html' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 11,
      minHeight: 300,
      maxHeight: 540,
      label: 'Two-chamber gas simulation showing heat conduction across a vibrating wall and gas spreading into an empty chamber',
    });

    const rand = lab.rng(17);
    let mode = 'heat'; // 'heat' | 'spread'
    let count = 60;
    let hotTemp = 3.2; // left temperature in heat mode; overall speed scale in spread mode
    const coldTemp = 0.5;
    let gateOpen = true; // in spread mode, partition lifts open (draggable)
    let gateFrac = 1; // 0 = closed wall, 1 = fully open in spread mode
    let simTime = 0;
    let statusNote = '';

    // Particle arrays (max 100)
    const MAX_N = 100;
    const x = new Float64Array(MAX_N);
    const y = new Float64Array(MAX_N);
    const vx = new Float64Array(MAX_N);
    const vy = new Float64Array(MAX_N);

    // Tethered wall atoms at x = LX/2 for conducting heat
    const wx = new Float64Array(WALL_COUNT);
    const wy = new Float64Array(WALL_COUNT);
    const wvx = new Float64Array(WALL_COUNT);

    // Time-series history for the live chart
    let history = [];
    let tL0 = hotTemp;
    let tR0 = coldTemp;
    let lastSample = 0;

    // Layout metrics shared with pointer hit-testing
    let layout = { ox: 0, oy: 0, s: 1, bw: 100, bh: 100 };

    function sampleSpeeds(n, startIdx, temp) {
      const sigma = Math.sqrt(Math.max(temp, 0.05));
      for (let i = startIdx; i < startIdx + n; i++) {
        vx[i] = rand.gauss() * sigma;
        vy[i] = rand.gauss() * sigma;
      }
      // Remove bulk drift and normalize exact kinetic temperature = <v^2>/2
      let mvx = 0, mvy = 0;
      for (let i = startIdx; i < startIdx + n; i++) { mvx += vx[i]; mvy += vy[i]; }
      mvx /= n; mvy /= n;
      let ke = 0;
      for (let i = startIdx; i < startIdx + n; i++) {
        vx[i] -= mvx; vy[i] -= mvy;
        ke += vx[i] * vx[i] + vy[i] * vy[i];
      }
      const curT = ke / (2 * n);
      const scale = curT > 1e-6 ? Math.sqrt(temp / curT) : 1;
      for (let i = startIdx; i < startIdx + n; i++) { vx[i] *= scale; vy[i] *= scale; }
    }

    function placeInBox(startIdx, n, xmin, xmax) {
      const cols = Math.max(2, Math.ceil(Math.sqrt(n * (xmax - xmin) / (LY - 1.2))));
      const rows = Math.ceil(n / cols);
      const dx = (xmax - xmin) / cols;
      const dy = (LY - 1.2) / Math.max(1, rows);
      for (let k = 0; k < n; k++) {
        const i = startIdx + k;
        const c = k % cols;
        const r = Math.floor(k / cols);
        x[i] = clamp(xmin + (c + 0.5) * dx + rand.range(-0.18, 0.18) * Math.min(dx, 0.8), xmin + PARTICLE_R, xmax - PARTICLE_R);
        y[i] = clamp(0.6 + (r + 0.5) * dy + rand.range(-0.18, 0.18) * Math.min(dy, 0.8), PARTICLE_R + 0.1, LY - PARTICLE_R - 0.1);
      }
    }

    function reset() {
      simTime = 0;
      lastSample = 0;
      history = [];
      statusNote = '';
      const mid = LX / 2;

      for (let w = 0; w < WALL_COUNT; w++) {
        wx[w] = mid;
        wy[w] = ((w + 0.5) / WALL_COUNT) * LY;
        wvx[w] = 0;
      }

      if (mode === 'heat') {
        const nL = Math.floor(count / 2);
        const nR = count - nL;
        placeInBox(0, nL, 0.5, mid - WALL_R - PARTICLE_R - 0.3);
        placeInBox(nL, nR, mid + WALL_R + PARTICLE_R + 0.3, LX - 0.5);
        sampleSpeeds(nL, 0, hotTemp);
        sampleSpeeds(nR, nL, coldTemp);
        tL0 = hotTemp;
        tR0 = coldTemp;
      } else {
        gateOpen = true;
        gateFrac = 1;
        placeInBox(0, count, 0.5, mid - PARTICLE_R - 0.4);
        sampleSpeeds(count, 0, hotTemp * 0.55 + 0.5);
        tL0 = hotTemp * 0.55 + 0.5;
        tR0 = tL0;
      }
      recordSample();
    }

    function measure() {
      const mid = LX / 2;
      let nL = 0, nR = 0, keL = 0, keR = 0;
      for (let i = 0; i < count; i++) {
        const v2 = vx[i] * vx[i] + vy[i] * vy[i];
        if (x[i] < mid) { nL++; keL += v2; }
        else { nR++; keR += v2; }
      }
      const tL = nL > 0 ? keL / (2 * nL) : 0;
      const tR = nR > 0 ? keR / (2 * nR) : 0;
      return { nL, nR, tL, tR };
    }

    function recordSample() {
      const m = measure();
      history.push({ t: simTime, tL: m.tL, tR: m.tR, fracL: m.nL / count });
      if (history.length > 260) history.shift();
    }

    function substep() {
      const mid = LX / 2;
      const dt = SUB_DT;

      // Update wall atoms in heat-flow mode (harmonic oscillators along x = mid)
      if (mode === 'heat') {
        for (let w = 0; w < WALL_COUNT; w++) {
          const acc = -WALL_K * (wx[w] - mid) / WALL_MASS;
          wvx[w] += 0.5 * dt * acc;
          wx[w] += dt * wvx[w];
          // Keep wall atom near centre so particles cannot sneak past
          const lim = 0.55;
          if (wx[w] < mid - lim) { wx[w] = mid - lim; wvx[w] = Math.abs(wvx[w]); }
          if (wx[w] > mid + lim) { wx[w] = mid + lim; wvx[w] = -Math.abs(wvx[w]); }
          const acc2 = -WALL_K * (wx[w] - mid) / WALL_MASS;
          wvx[w] += 0.5 * dt * acc2;
        }
      }

      // Advance gas particles + outer walls + dividing partition
      const gateBottom = gateFrac * LY; // in spread mode, barrier spans y in [gateBottom, LY]
      for (let i = 0; i < count; i++) {
        const prevX = x[i];
        x[i] += vx[i] * dt;
        y[i] += vy[i] * dt;

        // Outer box walls
        if (x[i] < PARTICLE_R) { x[i] = PARTICLE_R; vx[i] = Math.abs(vx[i]); }
        else if (x[i] > LX - PARTICLE_R) { x[i] = LX - PARTICLE_R; vx[i] = -Math.abs(vx[i]); }
        if (y[i] < PARTICLE_R) { y[i] = PARTICLE_R; vy[i] = Math.abs(vy[i]); }
        else if (y[i] > LY - PARTICLE_R) { y[i] = LY - PARTICLE_R; vy[i] = -Math.abs(vy[i]); }

        if (mode === 'heat') {
          // Elastic collisions with tethered wall atoms
          for (let w = 0; w < WALL_COUNT; w++) {
            const dx = x[i] - wx[w];
            const dy = y[i] - wy[w];
            const minD = PARTICLE_R + WALL_R;
            const d2 = dx * dx + dy * dy;
            if (d2 < minD * minD && d2 > 1e-9) {
              const d = Math.sqrt(d2);
              const nx = dx / d;
              const ny = dy / d;
              // Relative velocity along normal (wall moves horizontally only)
              const rvn = (vx[i] - wvx[w]) * nx + vy[i] * ny;
              if (rvn < 0) {
                // Impulse with 1D constrained wall atom: effective inverse mass along normal is 1 + nx^2 / M
                const j = -2 * rvn / (1 + (nx * nx) / WALL_MASS);
                vx[i] += j * nx;
                vy[i] += j * ny;
                wvx[w] -= (j * nx) / WALL_MASS;
              }
              const overlap = minD - d;
              x[i] += nx * overlap * 0.85;
              y[i] += ny * overlap * 0.85;
            }
          }
          // Hard dividing plane backup so particles never cross chambers in heat mode
          const wallEdge = 0.25;
          if (prevX < mid && x[i] > mid - wallEdge - PARTICLE_R) {
            x[i] = mid - wallEdge - PARTICLE_R;
            // Also exchange a tiny bit of momentum with the nearest wall atom on straight hits
            const wi = clamp(Math.floor((y[i] / LY) * WALL_COUNT), 0, WALL_COUNT - 1);
            const rvx = vx[i] - wvx[wi];
            if (rvx > 0) {
              const j = -2 * rvx / (1 + 1 / WALL_MASS);
              vx[i] += j;
              wvx[wi] -= j / WALL_MASS;
            } else {
              vx[i] = -Math.abs(vx[i]);
            }
          } else if (prevX >= mid && x[i] < mid + wallEdge + PARTICLE_R) {
            x[i] = mid + wallEdge + PARTICLE_R;
            const wi = clamp(Math.floor((y[i] / LY) * WALL_COUNT), 0, WALL_COUNT - 1);
            const rvx = vx[i] - wvx[wi];
            if (rvx < 0) {
              const j = -2 * rvx / (1 + 1 / WALL_MASS);
              vx[i] += j;
              wvx[wi] -= j / WALL_MASS;
            } else {
              vx[i] = Math.abs(vx[i]);
            }
          }
        } else if (gateFrac < 0.99) {
          // Solid gate in y >= gateBottom
          if (y[i] >= gateBottom - PARTICLE_R * 0.4) {
            const halfThick = 0.18;
            if (prevX < mid && x[i] > mid - halfThick - PARTICLE_R) {
              x[i] = mid - halfThick - PARTICLE_R;
              vx[i] = -Math.abs(vx[i]);
            } else if (prevX >= mid && x[i] < mid + halfThick + PARTICLE_R) {
              x[i] = mid + halfThick + PARTICLE_R;
              vx[i] = Math.abs(vx[i]);
            }
          }
        }
      }

      // Pairwise elastic gas collisions (conserves momentum & kinetic energy)
      const minD = PARTICLE_R * 2;
      const minD2 = minD * minD;
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const dx = x[j] - x[i];
          if (Math.abs(dx) >= minD) continue;
          const dy = y[j] - y[i];
          if (Math.abs(dy) >= minD) continue;
          const d2 = dx * dx + dy * dy;
          if (d2 < minD2 && d2 > 1e-9) {
            const d = Math.sqrt(d2);
            const nx = dx / d;
            const ny = dy / d;
            const rvn = (vx[j] - vx[i]) * nx + (vy[j] - vy[i]) * ny;
            if (rvn < 0) {
              vx[i] += rvn * nx;
              vy[i] += rvn * ny;
              vx[j] -= rvn * nx;
              vy[j] -= rvn * ny;
            }
            const overlap = (minD - d) * 0.5;
            x[i] -= nx * overlap;
            y[i] -= ny * overlap;
            x[j] += nx * overlap;
            y[j] += ny * overlap;
          }
        }
      }

      simTime += dt;
    }

    // Controls
    lab.choice({
      label: 'Experiment',
      options: [
        { value: 'spread', label: 'Spreading out' },
        { value: 'heat', label: 'Heat flow' },
      ],
      value: mode,
      onChange: (v) => {
        mode = v;
        reset();
        updateReadouts();
        draw();
      },
    });

    lab.slider({
      label: 'Number of particles',
      min: 10,
      max: 100,
      step: 2,
      value: count,
      digits: 0,
      hint: 'More particles make spontaneous un-mixing vastly rarer.',
      onInput: (v) => {
        count = Math.round(v);
        reset();
        updateReadouts();
        draw();
      },
    });

    lab.slider({
      label: 'Hot side temperature',
      min: 1.0,
      max: 5.0,
      step: 0.1,
      value: hotTemp,
      digits: 1,
      hint: 'Sets how hot the left side starts (or gas speed when spreading).',
      onInput: (v) => {
        hotTemp = v;
        reset();
        updateReadouts();
        draw();
      },
    });

    lab.buttons([
      {
        label: 'Wait for return',
        onClick: () => {
          // Run a fast burst of simulation steps to check whether particles spontaneously return
          if (mode === 'spread' && gateFrac < 0.5) {
            gateFrac = 1;
            gateOpen = true;
          }
          let returned = false;
          for (let step = 0; step < 360; step++) {
            substep();
            if (step % 18 === 0) recordSample();
            if (mode === 'spread') {
              const m = measure();
              if (m.nL === count) { returned = true; break; }
            }
          }
          if (returned) {
            statusNote = `All ${count} particles happened to land on the left — only likely when N is tiny.`;
          } else if (mode === 'spread') {
            statusNote = `Fast-forwarded: still mixed. Odds of all ${count} returning at once: ${formatOdds(count)}.`;
          } else {
            statusNote = `Fast-forwarded: temperatures stay balanced. Spontaneous un-mixing odds: ${formatOdds(count)}.`;
          }
          updateReadouts();
          draw();
        },
      },
      {
        label: 'Reset',
        kind: 'primary',
        onClick: () => {
          reset();
          updateReadouts();
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'split', label: 'Left / right particles' },
      { key: 'temps', label: 'Left / right temp (sim units)' },
      { key: 'entropy', label: 'Entropy (sim units)' },
      { key: 'odds', label: 'Odds all return to left' },
    ]);

    const cap = lab.caption('');

    // Drag the centre gate up/down in Spreading out mode
    lab.drag(view, {
      hit(px, py) {
        if (mode !== 'spread') return null;
        const gateX = layout.ox + (LX / 2) * layout.s;
        if (Math.abs(px - gateX) <= 24 && py >= layout.oy - 8 && py <= layout.oy + layout.bh + 8) {
          return 'gate';
        }
        return null;
      },
      move(_item, _px, py) {
        // y in canvas: top = oy (LY in sim), bottom = oy + bh (0 in sim)
        const fracFromBottom = clamp((layout.oy + layout.bh - py) / layout.bh, 0, 1);
        gateFrac = fracFromBottom;
        gateOpen = gateFrac > 0.5;
        draw();
      },
      // The gate only exists in Spreading out mode; it moves up and down along the centre line.
      keys: () => (mode === 'spread'
        ? [{ item: 'gate', x: layout.ox + (LX / 2) * layout.s, y: layout.oy + (1 - gateFrac) * layout.bh, label: 'centre gate' }]
        : []),
    });

    function updateReadouts() {
      const m = measure();
      out.set('split', `${m.nL} / ${m.nR}`);
      const tLStr = m.nL > 0 ? fmt(m.tL, 2) : '—';
      const tRStr = m.nR > 0 ? fmt(m.tR, 2) : '—';
      out.set('temps', `${tLStr} / ${tRStr}`);
      if (mode === 'spread') {
        const sMix = logBinom(count, m.nL);
        const sMax = logBinom(count, Math.floor(count / 2));
        out.set('entropy', `${fmt(sMix, 1)} (max ${fmt(sMax, 1)})`);
      } else {
        // Thermal entropy change relative to initial state: ΔS/k_B = nL ln(T_L/T_L0) + nR ln(T_R/T_R0)
        const dS = m.nL * Math.log(Math.max(m.tL, 0.05) / tL0) + m.nR * Math.log(Math.max(m.tR, 0.05) / tR0);
        const tEq = (tL0 + tR0) / 2;
        const dSMax = m.nL * Math.log(tEq / tL0) + m.nR * Math.log(tEq / tR0);
        out.set('entropy', `+${fmt(Math.max(0, dS), 1)} (eq +${fmt(dSMax, 1)})`);
      }
      out.set('odds', formatOdds(count));
      if (statusNote) {
        cap.set(statusNote);
      } else if (mode === 'heat') {
        cap.set('Red dots are fast (hot) and blue dots are slow (cold). The vibrating centre wall passes heat across without letting particles through.');
      } else {
        cap.set('All particles start on the left and spread into the empty half. Drag the centre gate up or down to close or reopen it.');
      }
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const compact = w < 440;
      const padX = compact ? 12 : 18;
      const topY = 22;
      const chartH = Math.max(82, Math.min(118, Math.round(h * 0.28)));
      const gap = 26;
      const availH = Math.max(120, h - topY - chartH - gap - 22);
      const s = Math.min((w - 2 * padX) / LX, availH / LY);
      const bw = LX * s;
      const bh = LY * s;
      const ox = (w - bw) / 2;
      const oy = topY;
      layout = { ox, oy, s, bw, bh };

      // Chamber background tint
      ctx.save();
      ctx.fillStyle = c.paper;
      ctx.fillRect(ox, oy, bw, bh);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1.25;
      ctx.strokeRect(ox + 0.5, oy + 0.5, bw, bh);

      // Chamber headers
      const midX = ox + bw / 2;
      if (mode === 'heat') {
        label(ctx, 'Hot chamber (left)', ox + 4, oy - 6, { color: c.hot, size: 11, weight: 600 });
        label(ctx, 'Cold chamber (right)', ox + bw - 4, oy - 6, { color: c.cold, size: 11, weight: 600, align: 'right' });
      } else {
        label(ctx, 'Left half', ox + 4, oy - 6, { color: c.accent, size: 11, weight: 600 });
        label(ctx, 'Right half', ox + bw - 4, oy - 6, { color: c.muted, size: 11, weight: 600, align: 'right' });
      }

      // Dividing wall
      if (mode === 'heat') {
        ctx.strokeStyle = c.rule;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(midX, oy);
        ctx.lineTo(midX, oy + bh);
        ctx.stroke();
        ctx.setLineDash([]);
        // Tethered wall atoms
        for (let wIdx = 0; wIdx < WALL_COUNT; wIdx++) {
          const px = ox + wx[wIdx] * s;
          const py = oy + (LY - wy[wIdx]) * s;
          // Spring line to centre
          ctx.strokeStyle = c.faint;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(midX, py);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.fillStyle = c.muted;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(3, WALL_R * s * 0.88), 0, TAU);
          ctx.fill();
        }
      } else {
        // Dotted midline
        ctx.strokeStyle = c.rule;
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(midX, oy);
        ctx.lineTo(midX, oy + bh);
        ctx.stroke();
        ctx.setLineDash([]);
        // Movable partition gate spanning from top down to gateY
        const gateY = oy + (1 - gateFrac) * bh;
        if (gateFrac < 0.99) {
          ctx.fillStyle = c.muted;
          ctx.fillRect(midX - 2.5, oy, 5, gateY - oy);
        }
        // Drag handle at bottom tip of gate
        ctx.fillStyle = c.panel;
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(midX, clamp(gateY, oy + 7, oy + bh - 7), 6.5, 0, TAU);
        ctx.fill();
        ctx.stroke();
        if (!compact) {
          label(ctx, gateFrac > 0.85 ? 'drag gate' : 'gate', midX + 10, clamp(gateY, oy + 12, oy + bh - 6), { color: c.muted, size: 11, baseline: 'middle' });
        }
      }

      // Draw gas particles coloured by kinetic speed
      const pr = Math.max(2.6, PARTICLE_R * s * 0.94);
      const midSpeed = Math.sqrt(hotTemp + coldTemp); // reference speed between hot and cold
      for (let i = 0; i < count; i++) {
        const px = ox + x[i] * s;
        const py = oy + (LY - y[i]) * s;
        if (mode === 'heat') {
          const sp = Math.hypot(vx[i], vy[i]) / Math.max(midSpeed, 0.5);
          ctx.fillStyle = sp > 1.05 ? c.hot : sp < 0.65 ? c.cold : c.warn;
        } else {
          ctx.fillStyle = x[i] < LX / 2 ? c.accent : c.cold;
        }
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, TAU);
        ctx.fill();
      }

      // Lower live plot
      const py0 = oy + bh + gap;
      const chartX = ox + 6;
      const chartW = bw - 12;
      const tMax = Math.max(8, history.length ? history[history.length - 1].t : 8);
      const tMin = history.length ? history[0].t : 0;

      if (mode === 'heat') {
        const yMax = Math.max(hotTemp * 1.32, 2.6);
        const tEq = (tL0 + tR0) / 2;
        plot(ctx, {
          x: chartX,
          y: py0,
          w: chartW,
          h: chartH,
          xmin: tMin,
          xmax: Math.max(tMin + 6, tMax),
          ymin: 0,
          ymax: yMax,
          xlabel: 'Time',
          ylabel: 'Temperature (sim units)',
          c,
          grid: 3,
          series: [
            { data: [[tMin, tEq], [Math.max(tMin + 6, tMax), tEq]], color: c.faint, width: 1, dash: [4, 4] },
            { data: history.map((d) => [d.t, d.tL]), color: c.hot, width: 2 },
            { data: history.map((d) => [d.t, d.tR]), color: c.cold, width: 2 },
          ],
        });
        label(ctx, 'equilibrium', chartX + chartW - 4, py0 + chartH * (1 - tEq / yMax) - 4, { color: c.muted, size: 11, align: 'right' });
      } else {
        plot(ctx, {
          x: chartX,
          y: py0,
          w: chartW,
          h: chartH,
          xmin: tMin,
          xmax: Math.max(tMin + 6, tMax),
          ymin: 0,
          ymax: 120,
          xlabel: 'Time',
          ylabel: '% particles in left half',
          c,
          grid: 4,
          series: [
            { data: [[tMin, 50], [Math.max(tMin + 6, tMax), 50]], color: c.faint, width: 1, dash: [4, 4] },
            { data: history.map((d) => [d.t, d.fracL * 100]), color: c.accent, width: 2 },
          ],
        });
        label(ctx, '50 % (balanced)', chartX + chartW - 4, py0 + chartH * (1 - 50 / 120) - 4, { color: c.muted, size: 11, align: 'right' });
      }
      ctx.restore();
    }

    reset();
    updateReadouts();

    let frame = 0;
    lab.loop((dt) => {
      const steps = lab.reducedMotion ? 4 : clamp(Math.round((dt * 2.5) / SUB_DT), 6, 20);
      for (let k = 0; k < steps; k++) substep();
      if (simTime - lastSample >= 0.06) {
        recordSample();
        lastSample = simTime;
      }
      draw();
      if (frame++ % 4 === 0) updateReadouts();
    });
  },
};
