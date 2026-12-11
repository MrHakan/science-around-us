import { clamp, fmt, label, plot, TAU } from '../kit.js';

// Lab model: Stochastic radioactive decay of N independent nuclei. Over each simulated time
// step dt, every undecayed nucleus decays independently with exact probability
// p = 1 - exp(-ln(2) * dt / halfLife). Overlaid with the exact expectation curve
// N(t) = N0 * 2^(-t / halfLife) across a fixed 24-unit time window in each isotope's unit.

const LN2 = Math.LN2;
const T_WINDOW = 24; // fixed time span in the active isotope's unit (kyr, days, or Gyr)

const ISOTOPES = {
  c14: {
    label: 'C-14',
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
    label: 'I-131',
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
    label: 'U-238',
    parent: '²³⁸U',
    daughter: '²⁰⁶Pb',
    halfLife: 4.47,
    unitShort: 'Gyr',
    formatTime(v) {
      return fmt(v, 2, 'Gyr');
    },
    formatAxis(v) {
      return `${Math.round(v)} Gyr`;
    },
    note: 'Alpha decay chain · dates ancient rocks',
  },
};

export default {
  id: 'nuclear',
  title: 'The atomic nucleus',
  field: 'physics',
  sections: [
    {
      title: 'A speck holding almost everything',
      body: `<p>Almost all of an atom is empty space occupied by electrons. Packed at the very centre sits the <span class="term">nucleus</span>: roughly one hundred-thousandth of the atom’s width, yet holding more than 99.9 % of its mass. If an atom were scaled up to the size of a football stadium, the nucleus would be about the size of a pea on the centre spot.</p>
      <p>The nucleus is built from positively charged protons and uncharged neutrons. Because protons repel one another electrically, a nucleus ought to fly apart at once. What binds it together is the <span class="term">strong nuclear force</span> — an attraction far stronger than electric repulsion, but acting only over tiny distances of a few femtometres (10<sup>−15</sup> m). Neutrons help supply extra strong-force attraction without adding electric repulsion, acting as a kind of nuclear glue.</p>`,
    },
    {
      title: 'Isotopes, random decay and half-life',
      body: `<p>The number of protons decides which element an atom is (carbon always has 6), while the number of neutrons can vary, giving different <span class="term">isotopes</span> of the same element. Carbon-12 (6 neutrons) is completely stable; carbon-14 (8 neutrons) is unstable and eventually transforms into nitrogen-14 by emitting an electron (beta decay). Other heavy nuclei shed a cluster of two protons and two neutrons (alpha decay) or release high-energy gamma photons.</p>
      <p>Quantum physics makes it impossible to predict when a single unstable nucleus will decay — it has no internal clock and does not age. Yet for a large crowd of nuclei, the average rate is rock-steady. In one <span class="term">half-life</span> (<em>t</em><sub>½</sub>), half of the remaining unstable nuclei decay; after two half-lives, a quarter remain; after three, an eighth. Iodine-131 has a half-life of about 8.0 days, carbon-14 about 5 730 years, and uranium-238 about 4.47 billion years.</p>`,
    },
    {
      title: 'Mass into energy: fission and fusion',
      body: `<p>Weigh a helium nucleus carefully and you find a surprise: it weighs slightly less than the two protons and two neutrons it is made from. That missing mass has not vanished — it was released as energy when the particles bound tightly together, following Einstein’s equation <em>E</em> = <em>mc</em><sup>2</sup>. Because the speed of light squared (<em>c</em><sup>2</sup>) is enormous, even a tiny loss of mass liberates a vast amount of energy.</p>
      <ul>
        <li><strong>Nuclear fusion</strong> joins light nuclei such as hydrogen into heavier ones like helium, releasing energy. Deep in the Sun’s core, fusion turns about 4 million tonnes of mass into radiant energy every second, powering sunlight and life on Earth.</li>
        <li><strong>Nuclear fission</strong> splits very heavy nuclei such as uranium-235 when struck by a neutron, producing lighter fragments, extra neutrons that sustain a chain reaction, and heat used to spin turbines in nuclear power stations.</li>
      </ul>`,
    },
    {
      title: 'How do we know?',
      body: `<p>In 1896, Henri Becquerel discovered that uranium salts fogged photographic plates wrapped in black paper, and Marie and Pierre Curie isolated the intensely radioactive elements polonium and radium. In 1902 and 1903, Ernest Rutherford and Frederick Soddy proved that radioactive decay actually turns one element into another at a constant fractional rate. In 1909 Hans Geiger and Ernest Marsden, working under Rutherford, fired alpha particles at ultra-thin gold foil; almost all passed straight through, but roughly one in several thousand bounced sharply back. In 1911 Rutherford explained the result: almost all of the atom’s mass sits in a tiny, dense nucleus at its centre. In the late 1940s, Willard Libby turned carbon-14’s slow decay into radiocarbon dating (he used a half-life of about 5 570 years; today’s measured value is 5 730), letting archaeologists measure the age of ancient wood, bone and cloth.</p>`,
    },
    {
      title: 'What the lab leaves out',
      body: `<p>The lab simulates at most 400 nuclei instead of the 10<sup>20</sup> or more found in a real sample, which is why you can see visible random jitter around the smooth exponential curve. It also models a single one-step decay to a stable daughter nucleus; real heavy elements such as uranium-238 pass through a whole chain of intermediate radioactive isotopes before ending at stable lead-206. Time is sped up by many orders of magnitude so you can watch days, millennia and billions of years unfold in seconds.</p>`,
    },
  ],
  everyday: [
    'Sunlight starts as nuclear fusion in the Sun’s core, converting hydrogen into helium and turning about 4 million tonnes of mass into energy every second.',
    'Archaeologists date ancient timber, textiles and fossils up to roughly 50 000 years old by measuring how much carbon-14 remains.',
    'Hospitals use short-lived isotopes such as iodine-131 (half-life 8.0 days) for medical imaging and targeted thyroid treatments.',
    'Traces of naturally radioactive potassium-40 sit inside bananas, soil and your own body, decaying harmlessly all the time.',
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
    'Watch the solid curve follow the dashed exponential: individual nuclei pop at random, yet the crowd stays close to the mathematical prediction.',
    'Slide “Sample size” down to 25 and reset: with few nuclei, random chance makes the curve jagged and staircase-like. Raise it to 400 to watch the law of large numbers smooth it out.',
    'Drag the half-life slider left and right to see the theoretical curve steepen or flatten immediately.',
    'Switch between C-14, I-131 and U-238 and click “+1 half-life” twice to verify that roughly a quarter of the nuclei remain.',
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
      label(ctx, `${iso.parent} → ${iso.daughter} · ${totalN} nuclei`, L.gridX, L.gridY - 7, { color: c.muted, size: 11, weight: 600 });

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
      label(ctx, 'Remaining nuclei vs time (dashed = exact law)', L.plotX, L.plotY - 8, { color: c.muted, size: 11 });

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
          label(ctx, `${k}t½`, xk, L.plotY + L.plotH - 5, { color: c.muted, size: 11, align: 'center', font: 'mono' });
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
      label: 'Isotope preset',
      options: [
        { value: 'c14', label: 'C-14' },
        { value: 'i131', label: 'I-131' },
        { value: 'u238', label: 'U-238' },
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
      hint: 'Each preset scales time to that isotope’s real half-life.',
      onInput: (v) => {
        halfLife = v;
        updateReadouts();
        draw();
      },
    });

    lab.slider({
      label: 'Sample size', min: 25, max: 400, step: 25, value: totalN, digits: 0,
      hint: 'Small samples look jagged; large samples hug the exponential curve.',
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
      { key: 'rem', label: 'Remaining' },
      { key: 'exp', label: 'Expected by formula' },
      { key: 'hl', label: 'Half-lives passed' },
    ]);

    lab.caption('Each dot is an unstable nucleus decaying at random. The solid curve counts survivors; the dashed curve is N₀ (½)^(t / t½).');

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
