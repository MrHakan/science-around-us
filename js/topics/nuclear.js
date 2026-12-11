import { clamp, fmt, label, plot, TAU } from '../kit.js';

// Lab model: Stochastic radioactive decay of N independent nuclei. Over each simulated time
// step dt, every undecayed nucleus decays independently with exact probability
// p = 1 - exp(-ln(2) * dt / halfLife). Overlaid with the exact expectation curve
// N(t) = N0 * 2^(-t / halfLife) across a fixed 24-unit time window in each isotope's unit.

const LN2 = Math.LN2;
const T_WINDOW = 24; // fixed time span in the active isotope's unit (kyr, days, or Gyr)

const ISOTOPES = {
  c14: {
    label: 'Carbon-14',
    name: 'Carbon-14',
    daughterName: 'Nitrogen-14',
    parent: '¹⁴C',
    daughter: '¹⁴N',
    halfLife: 5.73,
    unitShort: 'kyr',
    formatTime(v) {
      return `${Math.round(v * 1000).toLocaleString('en-US')}\u2009yr`;
    },
    formatAxis(v) {
      return `${Math.round(v)}k yr`;
    },
    note: 'Beta decay · used in radiocarbon dating',
  },
  i131: {
    label: 'Iodine-131',
    name: 'Iodine-131',
    daughterName: 'Xenon-131',
    parent: '¹³¹I',
    daughter: '¹³¹Xe',
    halfLife: 8.0,
    unitShort: 'days',
    formatTime(v) {
      return fmt(v, 1, 'days');
    },
    formatAxis(v) {
      return `${Math.round(v)} d`;
    },
    note: 'Beta decay · used in medical thyroid treatment',
  },
  u238: {
    label: 'Uranium-238',
    name: 'Uranium-238',
    daughterName: 'Lead-206',
    parent: '²³⁸U',
    daughter: '²⁰⁶Pb',
    halfLife: 4.47,
    unitShort: 'billion yr',
    formatTime(v) {
      return fmt(v, 2, 'billion yr');
    },
    formatAxis(v) {
      return `${Math.round(v)}B yr`;
    },
    note: 'Alpha decay chain · dates ancient rocks',
  },
};

export default {
  id: 'nuclear',
  title: 'The atomic nucleus',
  field: 'physics',
  simple: [
    'Every atom has a tiny, heavy core called the nucleus, packed with protons and neutrons.',
    'Some nuclei are unstable and break down at random, losing half of what is left every half-life.',
    'Joining or splitting nuclei turns a tiny bit of mass into huge energy, powering the Sun and nuclear power.',
  ],
  sections: [
    {
      title: 'A tiny, heavy core',
      body: `<p>Pick up a stone and feel its weight. Almost all of that weight sits in tiny specks at the centres of its atoms. Nearly the whole atom is empty space filled by electrons, while more than 99.9 percent of its mass sits in the central <span class="term" data-def="The tiny, dense core at the centre of an atom, made of protons and neutrons.">nucleus</span>.</p>
      <p>The nucleus is about one hundred-thousandth of the atom’s width. If you scaled an atom up to the size of a football stadium, the nucleus would be about the size of a pea on the centre spot.</p>
      <p>Inside sit positively charged protons and uncharged neutrons. Positive charges push each other apart, so a nucleus ought to fly to pieces at once. What holds it together is the <span class="term" data-def="The powerful, short-range pull that binds protons and neutrons together inside a nucleus.">strong nuclear force</span>. It beats electric push easily, but only works when particles are almost touching. Neutrons add extra strong-force pull without adding electric push, acting as glue.</p>`,
    },
    {
      title: 'Unstable atoms and half-life',
      body: `<p>Think of a huge pile of coins. Toss them all, remove every coin that lands heads, then toss the rest again. You can never tell which coin will go next, yet each round removes about half of those left. Unstable nuclei behave in a similar way.</p>
      <p>The number of protons decides which element an atom is — carbon always has 6. The number of neutrons can vary, making different <span class="term" data-def="Versions of the same element with the same number of protons but different numbers of neutrons.">isotopes</span> of the same element. Carbon-12 (6 neutrons) is completely stable. Carbon-14 (8 neutrons) is unstable and eventually turns into nitrogen-14.</p>
      <p>No one can predict when a single unstable nucleus will decay. It has no internal clock and does not age. In a big crowd, however, the average rate is rock-steady. In one <span class="term" data-def="The time it takes for half of the remaining unstable nuclei in a sample to decay.">half-life</span>, half of the remaining unstable nuclei decay. After two half-lives, a quarter remain; after three, an eighth.</p>
      <p>Different isotopes decay at wildly different speeds. Iodine-131 has a half-life of about 8.0 days. Carbon-14 has a half-life of about 5 730 years, and uranium-238 about 4.47 billion years.</p>`,
    },
    {
      title: 'Turning mass into energy',
      body: `<p>Step into sunlight and feel the warmth on your skin. That energy comes from nuclei changing deep inside the Sun. Weigh a helium nucleus carefully and you find a surprise: it weighs slightly less than the two protons and two neutrons that build it.</p>
      <p>That missing mass did not vanish. It was released as energy when those particles locked tightly together. Even a tiny loss of mass frees a vast amount of energy.</p>
      <ul>
        <li><strong><span class="term" data-def="Joining light nuclei, such as hydrogen, into heavier ones like helium, which releases energy.">Nuclear fusion</span></strong> joins light nuclei such as hydrogen into heavier ones like helium. Deep in the Sun’s core, fusion turns about 4 million tonnes of mass into radiant energy every second, powering sunlight and life on Earth.</li>
        <li><strong><span class="term" data-def="Splitting a very heavy nucleus, such as uranium-235, into lighter pieces when struck by a neutron.">Nuclear fission</span></strong> splits very heavy nuclei such as uranium-235 when a neutron strikes them. Splitting makes lighter fragments, extra neutrons that sustain a chain reaction, and heat used to spin turbines in nuclear power stations.</li>
      </ul>`,
    },
    {
      title: 'Decay types and E = mc²',
      deeper: true,
      body: `<p>The strong nuclear force reaches only a few femtometres (10<sup>−15</sup> m). When an unstable nucleus decays, it sheds particles or light to become steadier. Carbon-14 transforms into nitrogen-14 by emitting an electron (beta decay). Heavy nuclei can shed a cluster of two protons and two neutrons (alpha decay) or release high-energy gamma photons.</p>
      <p>The link between missing mass and released energy is Albert Einstein’s equation <em>E</em> = <em>mc</em><sup>2</sup>. Because the speed of light squared (<em>c</em><sup>2</sup>) is enormous, even a tiny loss of mass releases huge energy. Quantum physics explains why decay is strictly random, while the half-life <em>t</em><sub>½</sub> fixes the crowd’s average rate.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1896, Henri Becquerel discovered that uranium salts fogged photographic plates wrapped in black paper, and Marie and Pierre Curie isolated the intensely radioactive elements polonium and radium. In 1902 and 1903, Ernest Rutherford and Frederick Soddy proved that radioactive decay actually turns one element into another at a constant fractional rate.</p>
      <p>In 1909 Hans Geiger and Ernest Marsden, working under Rutherford, fired alpha particles at ultra-thin gold foil; almost all passed straight through, but roughly one in several thousand bounced sharply back. In 1911 Rutherford explained the result: almost all of the atom’s mass sits in a tiny, dense nucleus at its centre. In the late 1940s, Willard Libby turned carbon-14’s slow decay into radiocarbon dating (he used a half-life of about 5 570 years; today’s measured value is 5 730), letting archaeologists measure the age of ancient wood, bone and cloth.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab simulates at most 400 nuclei instead of the 10<sup>20</sup> or more found in a real sample, which is why you can see visible random jitter around the smooth exponential curve. It also models a single one-step decay to a stable daughter nucleus; real heavy elements such as uranium-238 pass through a whole chain of intermediate radioactive isotopes before ending at stable lead-206. Time is sped up by many orders of magnitude so you can watch days, millennia and billions of years unfold in seconds.</p>`,
    },
  ],
  everyday: [
    'Sunlight starts as nuclear fusion in the Sun’s core, turning about 4 million tonnes of mass into energy every second.',
    'Archaeologists date ancient wood, cloth and fossils up to about 50 000 years old by measuring how much carbon-14 remains.',
    'Hospitals use short-lived iodine-131 (half-life 8.0 days) for medical imaging and targeted thyroid treatments.',
    'Tiny traces of naturally radioactive potassium-40 sit in bananas, soil and your own body, decaying harmlessly all the time.',
  ],
  misconception: {
    wrong: 'After two half-lives, a radioactive sample has completely disappeared.',
    right: 'Each half-life cuts whatever is left in half: 50 % remains after one half-life, 25 % after two, 12.5 % after three, and so on.',
  },
  relation: {
    formula: '<i>N</i>(<i>t</i>) = <i>N</i><sub>0</sub> (½)<sup><i>t</i> / <i>t</i><sub>½</sub></sup>',
    meaning: 'The expected number of undecayed nuclei N(t) remaining from an initial sample N₀ after elapsed time t, where t½ is the isotope’s half-life.',
  },
  tryThis: [
    'Click “+1 half-life” once. About half the dots turn hollow and the solid line drops near the ½ mark.',
    'Click “+1 half-life” a second time. Roughly a quarter of the nuclei remain — it does not hit zero.',
    'Slide “Sample size” down to 25 and watch the curve turn jagged. Raise it to 400 to watch it hug the smooth dashed line.',
    'Drag the “Half-life” slider left and right to make the dashed curve steepen or flatten right away.',
    'Switch between Carbon-14, Iodine-131 and Uranium-238 to see the same half-life pattern across days, thousands of years and billions of years.',
  ],
  predict: {
    question: 'A sample of unstable nuclei waits for two half-lives. How much of the sample is still undecayed?',
    options: ['None: every nucleus has decayed', 'About a quarter of the nuclei', 'About half of the nuclei'],
    answer: 1,
    check: 'Click “+1 half-life” twice, then read “Still undecayed” next to “Half-lives passed”.',
    explain: 'Each half-life halves whatever is left: about 50 % after one and about 25 % after two. Chance moves the count a little, but the sample does not run out.',
  },
  quiz: [
    {
      q: 'You could watch one single carbon-14 nucleus. When would it decay?',
      options: ['Exactly 5 730 years from now', 'At a random moment no one can predict', 'Only once it has grown old enough'],
      answer: 1,
      why: 'A single unstable nucleus has no internal clock and does not age, so its moment of decay is random. Only the average rate of a big crowd is steady.',
    },
    {
      q: 'You pick up a stone. Where in its atoms does nearly all of its weight sit?',
      options: ['In the electrons around the edge', 'Spread evenly through each atom', 'In the tiny nucleus at the centre'],
      answer: 2,
      why: 'More than 99.9 percent of an atom’s mass sits in its nucleus, which is about one hundred-thousandth of the atom’s width. The rest is mostly empty space.',
    },
    {
      q: 'Sunlight warms your skin. Where does that energy first come from?',
      options: ['Hydrogen nuclei joining into helium', 'Gas burning with oxygen, like a fire', 'Heavy uranium nuclei splitting apart'],
      answer: 0,
      why: 'Deep in the Sun’s core, hydrogen nuclei fuse into helium. The helium weighs slightly less, and that missing mass is released as energy.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 3, ch. 10 — Nuclear Physics', url: 'https://openstax.org/books/university-physics-volume-3/pages/10-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 21 — Nuclear Chemistry', url: 'https://openstax.org/books/chemistry-2e/pages/21-introduction' },
    { title: 'NASA Science — The Sun', url: 'https://science.nasa.gov/sun/' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 320, maxHeight: 540, label: 'Grid of radioactive nuclei decaying randomly alongside a live remaining-count versus time graph' });

    let isoKey = 'c14';
    let halfLife = ISOTOPES[isoKey].halfLife;
    let totalN = 200;
    let simTime = 0;
    let playing = true;
    let seedCounter = 1;
    let rand = lab.rng(101);

    // Per-nucleus state: 0 = undecayed, >0 = decay timestamp for brief visual flash
    let state = new Uint8Array(totalN);
    let flash = new Float32Array(totalN);
    let remaining = totalN;
    let history = [[0, totalN]];

    function resetSample(keepSeed = false) {
      if (!keepSeed) seedCounter += 1;
      rand = lab.rng(100 + seedCounter * 37);
      state = new Uint8Array(totalN);
      flash = new Float32Array(totalN);
      remaining = totalN;
      simTime = 0;
      history = [[0, totalN]];
      playing = true;
      updatePauseLabel();
      updateReadouts();
    }

    function advanceSim(dtSim) {
      if (dtSim <= 0 || simTime >= T_WINDOW) return;
      const clampedDt = Math.min(dtSim, T_WINDOW - simTime);
      const p = 1 - Math.exp((-LN2 * clampedDt) / Math.max(halfLife, 0.1));
      for (let i = 0; i < totalN; i++) {
        if (state[i] === 0 && rand() < p) {
          state[i] = 1;
          flash[i] = 1.0;
          remaining -= 1;
        }
      }
      simTime += clampedDt;
      history.push([simTime, remaining]);
      if (history.length > 600) history.splice(1, 1);
      if (simTime >= T_WINDOW) {
        playing = false;
        updatePauseLabel();
      }
    }

    function stepOneHalfLife() {
      if (simTime >= T_WINDOW - 0.05) {
        resetSample();
      }
      const targetDt = Math.min(halfLife, T_WINDOW - simTime);
      const steps = 24;
      for (let k = 0; k < steps; k++) {
        advanceSim(targetDt / steps);
      }
      updateReadouts();
      draw();
    }

    function layout(w, h) {
      const stacked = w < 500;
      const pad = 12;
      if (stacked) {
        const gridX = pad, gridY = 24, gridW = w - 2 * pad, gridH = Math.round(h * 0.42);
        const plotX = pad + 34, plotY = gridY + gridH + 34;
        const plotW = w - plotX - pad - 4;
        const plotH = Math.max(84, h - plotY - 28);
        return { stacked, gridX, gridY, gridW, gridH, plotX, plotY, plotW, plotH };
      }
      const gridW = Math.round((w - 3 * pad) * 0.46);
      const gridX = pad, gridY = 26, gridH = h - gridY - 26;
      const plotX = gridX + gridW + 46;
      const plotY = 30;
      const plotW = Math.max(120, w - plotX - pad - 4);
      const plotH = h - plotY - 34;
      return { stacked, gridX, gridY, gridW, gridH, plotX, plotY, plotW, plotH };
    }

    function updateReadouts() {
      const iso = ISOTOPES[isoKey];
      const expected = totalN * Math.pow(0.5, simTime / Math.max(halfLife, 0.1));
      const pct = (remaining / totalN) * 100;
      const expPct = (expected / totalN) * 100;
      out.set('time', iso.formatTime(simTime));
      out.set('rem', `${remaining} / ${totalN} (${pct.toFixed(0)}%)`);
      out.set('exp', `${expected.toFixed(0)} (${expPct.toFixed(0)}%)`);
      out.set('hl', fmt(simTime / Math.max(halfLife, 0.1), 2));
    }

    function drawGrid(ctx, L, c) {
      const iso = ISOTOPES[isoKey];
      const titleText = L.gridW > 220
        ? `${iso.name} → ${iso.daughterName} · ${totalN} nuclei`
        : `${iso.parent} → ${iso.daughter} · ${totalN} nuclei`;
      label(ctx, titleText, L.gridX, L.gridY - 7, { color: c.muted, size: 11, weight: 600 });

      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(L.gridX + 0.5, L.gridY + 0.5, L.gridW - 1, L.gridH - 1);

      // Compute clean grid dimensions matching box aspect ratio (prefers exact squares like 20x20)
      const aspect = L.gridW / Math.max(1, L.gridH);
      const sqrtN = Math.round(Math.sqrt(totalN));
      let cols;
      if (sqrtN * sqrtN === totalN && aspect >= 0.75 && aspect <= 1.35) {
        cols = sqrtN;
      } else {
        cols = Math.max(5, Math.round(Math.sqrt(totalN * aspect)));
      }
      const rows = Math.max(1, Math.ceil(totalN / cols));
      const innerPad = 8;
      const cellW = (L.gridW - 2 * innerPad) / cols;
      const cellH = (L.gridH - 2 * innerPad) / rows;
      const r = clamp(Math.min(cellW, cellH) * 0.36, 2.6, 9);

      for (let i = 0; i < totalN; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cx = L.gridX + innerPad + (col + 0.5) * cellW;
        const cy = L.gridY + innerPad + (row + 0.5) * cellH;

        if (state[i] === 0) {
          ctx.fillStyle = c.accent;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, TAU);
          ctx.fill();
        } else {
          // Decayed daughter nucleus: subtle muted hollow ring
          ctx.strokeStyle = c.faint;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.78, 0, TAU);
          ctx.stroke();

          // Brief decay flash ripple
          if (flash[i] > 0.02 && !lab.reducedMotion) {
            ctx.save();
            ctx.strokeStyle = c.hot;
            ctx.globalAlpha = flash[i] * 0.85;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(cx, cy, r + (1 - flash[i]) * (r * 1.4 + 4), 0, TAU);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Legend beneath grid
      const ly = L.gridY + L.gridH + 15;
      ctx.fillStyle = c.accent;
      ctx.beginPath(); ctx.arc(L.gridX + 6, ly - 4, 4, 0, TAU); ctx.fill();
      label(ctx, `${iso.parent} undecayed`, L.gridX + 15, ly, { color: c.muted, size: 11 });

      const rx2 = L.gridX + Math.min(L.gridW * 0.56, 130);
      ctx.strokeStyle = c.faint;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(rx2, ly - 4, 3.5, 0, TAU); ctx.stroke();
      label(ctx, `${iso.daughter} decayed`, rx2 + 9, ly, { color: c.muted, size: 11 });
    }

    function drawChart(ctx, L, c) {
      const iso = ISOTOPES[isoKey];
      label(ctx, 'Undecayed nuclei vs time (dashed = average)', L.plotX, L.plotY - 8, { color: c.muted, size: 11 });

      // Theoretical exponential curve
      const theory = [];
      for (let i = 0; i <= 80; i++) {
        const t = (i / 80) * T_WINDOW;
        theory.push([t, totalN * Math.pow(0.5, t / Math.max(halfLife, 0.1))]);
      }

      const { mx, my } = plot(ctx, {
        x: L.plotX, y: L.plotY, w: L.plotW, h: L.plotH,
        xmin: 0, xmax: T_WINDOW,
        ymin: 0, ymax: totalN,
        xlabel: '',
        ylabel: '',
        grid: 4,
        c,
        series: [
          { data: theory, color: c.muted, width: 1.5, dash: [5, 4] },
          { data: history, color: c.accent, width: 2.3 },
        ],
      });

      // Half-life vertical reference markers (1 t½, 2 t½, 3 t½)
      const fracs = ['½', '¼', '⅛'];
      for (let k = 1; k <= 3; k++) {
        const tk = k * halfLife;
        if (tk > T_WINDOW * 0.96) break;
        const xk = mx(tk);
        const yk = my(totalN / Math.pow(2, k));
        ctx.save();
        ctx.strokeStyle = c.rule;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(xk, yk);
        ctx.lineTo(xk, L.plotY + L.plotH);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = c.muted;
        ctx.beginPath(); ctx.arc(xk, yk, 3, 0, TAU); ctx.fill();
        if (L.plotW > 180 || k <= 2) {
          label(ctx, k === 1 && L.plotW > 220 ? '1 half-life' : `${k}×`, xk, L.plotY + L.plotH - 5, { color: c.muted, size: 11, align: 'center', font: 'mono' });
          label(ctx, fracs[k - 1], xk + 4, yk - 4, { color: c.muted, size: 11, font: 'mono' });
        }
      }

      // Live head dot on simulated curve
      const lastPt = history[history.length - 1];
      if (lastPt) {
        ctx.fillStyle = c.accent;
        ctx.beginPath();
        ctx.arc(mx(lastPt[0]), my(lastPt[1]), 4, 0, TAU);
        ctx.fill();
      }

      // Y-axis numeric ticks
      label(ctx, `${totalN}`, L.plotX - 6, L.plotY + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      label(ctx, `${Math.round(totalN / 2)}`, L.plotX - 6, my(totalN / 2) + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      label(ctx, '0', L.plotX - 6, L.plotY + L.plotH + 3, { color: c.muted, size: 11, align: 'right', font: 'mono' });

      // X-axis ticks
      for (const txVal of [0, 8, 16, 24]) {
        const tx = mx(txVal);
        const align = txVal === 0 ? 'left' : txVal === 24 ? 'right' : 'center';
        label(ctx, txVal === 0 ? '0' : iso.formatAxis(txVal), tx, L.plotY + L.plotH + 16, { color: c.muted, size: 11, align, font: 'mono' });
      }
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const L = layout(w, h);
      drawGrid(ctx, L, c);
      drawChart(ctx, L, c);
    }

    // Controls
    lab.choice({
      label: 'Isotope',
      options: [
        { value: 'c14', label: 'Carbon-14' },
        { value: 'i131', label: 'Iodine-131' },
        { value: 'u238', label: 'Uranium-238' },
      ],
      value: isoKey,
      onChange: (v) => {
        isoKey = v;
        halfLife = ISOTOPES[v].halfLife;
        hlSlider.value = halfLife;
        resetSample();
        draw();
      },
    });

    const hlSlider = lab.slider({
      label: 'Half-life', min: 1.0, max: 10.0, step: 0.01, value: halfLife,
      format: (v) => ISOTOPES[isoKey].formatTime(v),
      hint: 'Time for half of the remaining nuclei to decay.',
      onInput: (v) => {
        halfLife = v;
        updateReadouts();
        draw();
      },
    });

    lab.slider({
      label: 'Sample size', min: 25, max: 400, step: 25, value: totalN, digits: 0, unit: 'nuclei',
      hint: 'Small samples look jagged; large samples follow the smooth dashed line.',
      onInput: (v) => {
        totalN = v;
        resetSample(true);
        draw();
      },
    });

    const btnEls = lab.buttons([
      {
        label: 'Pause',
        onClick: () => {
          if (simTime >= T_WINDOW) {
            resetSample();
          } else {
            playing = !playing;
          }
          updatePauseLabel();
          draw();
        },
      },
      {
        label: 'Reset',
        onClick: () => {
          resetSample();
          draw();
        },
      },
      {
        label: '+1 half-life', kind: 'primary',
        onClick: () => stepOneHalfLife(),
      },
    ]);

    function updatePauseLabel() {
      if (btnEls[0]) btnEls[0].textContent = playing ? 'Pause' : 'Play';
    }

    const out = lab.readouts([
      { key: 'time', label: 'Elapsed time' },
      { key: 'rem', label: 'Still undecayed' },
      { key: 'exp', label: 'Average expected' },
      { key: 'hl', label: 'Half-lives passed' },
    ]);

    lab.caption('Each dot is an unstable nucleus decaying at random. The solid line counts how many are left; the dashed line shows the average drop by half each half-life.');

    resetSample(true);
    view.onResize = () => draw();

    const SIM_RATE = 2.4; // time-units per real second
    lab.loop((dt) => {
      if (playing && simTime < T_WINDOW) {
        advanceSim(dt * SIM_RATE);
        updateReadouts();
      }
      // Fade decay ripples
      if (!lab.reducedMotion) {
        for (let i = 0; i < totalN; i++) {
          if (flash[i] > 0) flash[i] = Math.max(0, flash[i] - dt * 2.8);
        }
      }
      draw();
    });
  },
};
