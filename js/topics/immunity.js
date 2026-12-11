import { clamp, fmt, label, plot, TAU } from '../kit.js';

// Lab model: exact RK4 SIR epidemic simulation coupled to a 200-resident spatial town dot-grid.
// S + I + R + V = 1 at every step; herd-immunity threshold p_c = 1 - 1 / R₀.

const T_MAX = 120; // days
const DT = 0.25;
const COLS = 20;
const ROWS = 10;
const N_DOTS = COLS * ROWS;

function solveSIR(r0, vaccFrac, recDays) {
  const V = clamp(vaccFrac, 0, 0.99);
  const I0 = Math.min(0.015, Math.max(0.005, 1 - V));
  let S = Math.max(0, 1 - V - I0);
  let I = I0;
  let R = 0;

  const gamma = 1 / Math.max(1, recDays);
  const beta = r0 * gamma;
  const steps = Math.round(T_MAX / DT);
  const out = [];
  let peakI = I;
  let peakDay = 0;

  const deriv = (s, i) => {
    const inf = beta * s * i;
    const rec = gamma * i;
    return [-inf, inf - rec, rec];
  };

  for (let k = 0; k <= steps; k++) {
    const t = k * DT;
    out.push({ t, S, I, R, V });
    if (I > peakI) { peakI = I; peakDay = t; }
    const [ds1, di1, dr1] = deriv(S, I);
    const [ds2, di2, dr2] = deriv(S + 0.5 * DT * ds1, I + 0.5 * DT * di1);
    const [ds3, di3, dr3] = deriv(S + 0.5 * DT * ds2, I + 0.5 * DT * di2);
    const [ds4, di4, dr4] = deriv(S + DT * ds3, I + DT * di3);
    S = clamp(S + (DT / 6) * (ds1 + 2 * ds2 + 2 * ds3 + ds4), 0, 1);
    I = clamp(I + (DT / 6) * (di1 + 2 * di2 + 2 * di3 + di4), 0, 1);
    R = clamp(R + (DT / 6) * (dr1 + 2 * dr2 + 2 * dr3 + dr4), 0, 1);
  }
  const finalInfected = Math.max(0, 1 - V - S);
  return { series: out, peakI, peakDay, finalInfected };
}

export default {
  id: 'immunity',
  title: 'Microbes, immunity and epidemics',
  field: 'biology',
  sections: [
    {
      title: 'Bacteria, viruses and rapid growth',
      body: `<p>Most of the microbes living on and inside you are harmless or helpful, but a small fraction cause disease. Two major groups work in very different ways. <span class="term">Bacteria</span> are complete, self-contained single cells that feed and divide on their own; under ideal laboratory conditions, <em>E. coli</em> can divide roughly every 20 minutes, turning one cell into millions in a single day through exponential growth. <span class="term">Viruses</span> are far smaller packages of genetic material inside a protein coat. They cannot reproduce alone — they must hijack a living host cell and turn it into a virus factory.</p>
      <p>That difference matters for medicine. Antibiotics target structures that bacteria have and human cells lack, such as bacterial cell walls or bacterial ribosomes. Because viruses do not have those structures, antibiotics cannot cure a viral cold or flu — and overusing antibiotics accelerates the evolution of drug-resistant bacteria.</p>`,
    },
    {
      title: 'Innate and adaptive defence',
      body: `<p>Your immune system fights infections in two overlapping layers. The <span class="term">innate immune system</span> acts within minutes: skin and mucus block entry, fever slows some pathogens, and white blood cells swallow intruders on sight. It responds the same way to every threat.</p>
      <p>If a pathogen gets past those walls, the <span class="term">adaptive immune system</span> builds a custom response over several days. B cells produce Y-shaped proteins called <span class="term">antibodies</span> that latch onto specific shapes on the microbe and flag it for destruction, while T cells hunt down body cells already hijacked by viruses. Once the infection clears, long-lived <span class="term">memory cells</span> remain behind. If the same germ returns years later, the adaptive system recognises it and mounts a faster, stronger defence before you feel ill.</p>`,
    },
    {
      title: 'Vaccines and herd immunity',
      body: `<p>A <span class="term">vaccine</span> trains that adaptive memory safely, using a weakened, killed or partial piece of a pathogen (or genetic instructions to make one harmless surface protein) so your body builds antibodies and memory cells without risking full-blown disease.</p>
      <p>Vaccines also protect people who cannot be vaccinated. Epidemiologists measure how contagious a germ is with its <span class="term">basic reproduction number</span>, <em>R</em><sub>0</sub>: the average number of people one infected person passes the germ to when everyone is susceptible. When enough residents are immune that each case causes fewer than one new case on average (<em>R</em><sub>eff</sub> &lt; 1), chains of transmission die out. That tipping point is the <span class="term">herd-immunity threshold</span>, equal to 1 − 1/<em>R</em><sub>0</sub>. Measles, with an <em>R</em><sub>0</sub> of about 12 to 18, needs roughly 92 to 95 percent immunity to stop outbreaks; a milder infection with <em>R</em><sub>0</sub> around 2 needs about 50 percent.</p>`,
    },
    {
      title: 'How do we know?',
      body: `<p>In 1796 the English physician Edward Jenner tested the countryside observation that milkmaids who caught mild cowpox rarely got smallpox; inoculating a young boy with cowpox fluid protected him against smallpox and launched vaccination. In the late 1800s Louis Pasteur and Robert Koch proved that specific microbes cause specific diseases. In 1927 William Kermack and Anderson McKendrick wrote down the SIR differential equations used in this lab to explain why epidemics peak and fade even while many people remain uninfected. Global vaccination campaigns led the World Health Organization to declare smallpox eradicated in 1980.</p>`,
    },
    {
      title: 'What the lab leaves out',
      body: `<p>The classic SIR model assumes every person in the town mixes evenly with everyone else, vaccines give complete sterilising immunity that never fades, and nobody changes behaviour or stays home when cases rise. Real epidemics also have an incubation period before people become contagious, vary across age groups, and often spread in bursts through crowded events.</p>`,
    },
  ],
  everyday: [
    'Doctors avoid prescribing antibiotics for viral colds because antibiotics only disrupt bacterial cells and encourage resistant strains.',
    'Swollen lymph nodes in your neck during a throat infection are packed with dividing immune cells preparing antibodies.',
    'A high childhood measles vaccination rate protects newborns who are still too young for their own shot.',
    'Washing hands with soap breaks apart the fatty outer envelope of many viruses and rinses microbes away.',
  ],
  misconception: {
    wrong: 'Herd immunity means every single person in a community has to be vaccinated before an outbreak can stop.',
    right: 'Outbreaks shrink once the immune fraction passes 1 − 1/R₀, because each infected person passes the germ to fewer than one susceptible neighbour on average.',
  },
  relation: {
    formula: '<i>p</i><sub>c</sub> = 1 − <sup>1</sup>⁄<sub><i>R</i><sub>0</sub></sub>',
    meaning: 'The herd-immunity threshold p_c is the fraction of a population that must be immune so that effective spread R_eff = R₀(1 − p) drops below 1.',
  },
  tryThis: [
    'Start at R₀ = 3.0 and 20 % vaccinated. Watch the orange infection wave sweep across the town and infect more than half the residents.',
    'Slowly drag Vaccinated up past 67 % (or click Hit herd immunity). The infection curve flattens and unvaccinated neighbours stay largely untouched.',
    'Switch the preset to Measles (R₀ = 15). Notice how high the herd-immunity bar jumps — roughly 93 % must be immune to halt spread.',
    'Drag along the SIR graph to scrub back and forth through the outbreak day by day.',
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 42 — The Immune System', url: 'https://openstax.org/books/biology-2e/pages/42-introduction' },
    { title: 'OpenStax Biology 2e, ch. 21 — Viruses', url: 'https://openstax.org/books/biology-2e/pages/21-introduction' },
    { title: 'OpenStax Biology 2e, ch. 22 — Prokaryotes: Bacteria and Archaea', url: 'https://openstax.org/books/biology-2e/pages/22-introduction' },
    { title: 'World Health Organization — Herd immunity, lockdowns and COVID-19', url: 'https://www.who.int/news-room/questions-and-answers/item/herd-immunity-lockdowns-and-covid-19' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 330,
      maxHeight: 540,
      label: 'SIR epidemic model with a 200-resident town grid, herd-immunity bar and susceptible-infected-recovered curves',
    });
    const rand = lab.rng(314);

    // Precompute deterministic town layout: each dot has a random vaccination threshold
    // and a spatial wave distance from two seed cases so outbreaks ripple naturally.
    const dots = [];
    for (let r = 0; r < ROWS; r++) {
      for (let col = 0; col < COLS; col++) {
        const jx = rand.range(-0.18, 0.18);
        const jy = rand.range(-0.18, 0.18);
        const d1 = Math.hypot(col - 5, r - 4.5);
        const d2 = Math.hypot(col - 14, r - 5.5);
        dots.push({
          gx: col + 0.5 + jx,
          gy: r + 0.5 + jy,
          vaccRank: rand(),
          waveKey: Math.min(d1, d2) + rand.range(0, 1.8),
        });
      }
    }

    let r0 = 3.0;
    let vacc = 20; // %
    let recDays = 7;
    let day = 26;
    let playing = true;
    let model = solveSIR(r0, vacc / 100, recDays);
    let plotBox = null;

    function recompute(jumpToDay = null) {
      model = solveSIR(r0, vacc / 100, recDays);
      if (jumpToDay !== null) day = jumpToDay;
      updateReadouts();
      draw();
    }

    const sR0 = lab.slider({
      label: 'Contagiousness (R₀)', min: 0.8, max: 16, step: 0.2, value: r0, digits: 1,
      hint: 'Average people one case infects if nobody is immune.',
      onInput: (v) => { r0 = v; recompute(); },
    });

    const sVacc = lab.slider({
      label: 'Vaccinated', min: 0, max: 98, step: 1, value: vacc, unit: '%',
      hint: 'Protected before the first case arrives.',
      onInput: (v) => { vacc = v; recompute(); },
    });

    const sRec = lab.slider({
      label: 'Recovery time', min: 2, max: 21, step: 1, value: recDays, unit: 'days',
      onInput: (v) => { recDays = v; recompute(); },
    });

    const preset = lab.choice({
      label: 'Pathogen preset',
      options: [
        { value: 'flu', label: 'Flu-like (1.8)' },
        { value: 'covid', label: 'COVID-like (3.0)' },
        { value: 'measles', label: 'Measles (15)' },
      ],
      value: 'covid',
      onChange: (v) => {
        if (v === 'flu') { sR0.set(1.8); sRec.set(5); }
        else if (v === 'covid') { sR0.set(3.0); sRec.set(7); }
        else { sR0.set(15.0); sRec.set(10); }
        day = 0;
        playing = true;
      },
    });

    lab.buttons([
      { label: 'Replay outbreak', kind: 'primary', onClick: () => { day = 0; playing = true; } },
      {
        label: 'Hit herd immunity',
        onClick: () => {
          const hit = r0 > 1 ? Math.min(98, Math.ceil((1 - 1 / r0) * 100) + 1) : 0;
          sVacc.set(hit);
          day = 0;
          playing = true;
        },
      },
      {
        label: 'Reset',
        onClick: () => {
          preset.value = 'covid';
          r0 = 3.0; vacc = 20; recDays = 7;
          sR0.value = r0; sVacc.value = vacc; sRec.value = recDays;
          playing = true;
          recompute(26);
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'reff', label: 'Effective R (start)' },
      { key: 'hit', label: 'Herd-immunity threshold' },
      { key: 'peak', label: 'Peak infected' },
      { key: 'total', label: 'Ever infected' },
    ]);
    lab.caption('Each dot is a resident: blue susceptible, red infected, green recovered, muted vaccinated. Drag across the graph to scrub days.');

    function stateAt(d) {
      const idx = clamp(Math.round(d / DT), 0, model.series.length - 1);
      return model.series[idx];
    }

    function updateReadouts() {
      const reff = r0 * (1 - vacc / 100);
      const hit = r0 > 1 ? (1 - 1 / r0) * 100 : 0;
      out.set('reff', `${fmt(reff, 2)} ${reff < 1 ? '(fades)' : '(grows)'}`);
      out.set('hit', hit > 0 ? fmt(hit, 0, '%') : '0 % (R₀ ≤ 1)');
      out.set('peak', `${fmt(model.peakI * 100, 0, '%')} (day ${Math.round(model.peakDay)})`);
      out.set('total', fmt(model.finalInfected * 100, 0, '% of town'));
    }

    // Drag along the SIR graph to scrub the current day.
    lab.drag(view, {
      hit(x, y) {
        if (!plotBox) return null;
        if (x >= plotBox.x - 10 && x <= plotBox.x + plotBox.w + 10 && y >= plotBox.y - 10 && y <= plotBox.y + plotBox.h + 10) {
          return 'day';
        }
        return null;
      },
      move(_item, x) {
        if (!plotBox) return;
        playing = false;
        day = clamp(((x - plotBox.x) / plotBox.w) * T_MAX, 0, T_MAX);
        draw();
      },
    });

    recompute(26);

    lab.loop((dt) => {
      if (playing && !lab.reducedMotion) {
        day += dt * 11;
        if (day >= T_MAX) day = T_MAX;
      }
      draw();
    });

    function drawTown(ctx, x, y, w, h, c) {
      const st = stateAt(day);
      const hitPct = r0 > 1 ? (1 - 1 / r0) * 100 : 0;
      const aboveHit = vacc >= hitPct;

      label(ctx, `Town of ${N_DOTS} · Day ${Math.round(day)}`, x, y + 12, { color: c.muted, size: 11, weight: 600 });

      // Herd immunity bar at bottom of town panel.
      const barH = 38;
      const gridY = y + 22;
      const gridH = Math.max(80, h - barH - 28);

      // Border frame for town.
      ctx.save();
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, gridY + 0.5, w, gridH);

      // Assign exact ODE counts to the 200 dots in deterministic wave order.
      const nV = Math.round(st.V * N_DOTS);
      const nR = Math.round(st.R * N_DOTS);
      const nI = Math.round(st.I * N_DOTS);

      // Partition vaccinated first by vaccRank, then sort remaining by spatial waveKey.
      const byVacc = dots.map((d, i) => ({ i, d })).sort((a, b) => a.d.vaccRank - b.d.vaccRank);
      const states = new Array(N_DOTS).fill('S');
      for (let k = 0; k < nV; k++) states[byVacc[k].i] = 'V';
      const unvacc = byVacc.slice(nV).sort((a, b) => a.d.waveKey - b.d.waveKey);
      for (let k = 0; k < unvacc.length; k++) {
        if (k < nR) states[unvacc[k].i] = 'R';
        else if (k < nR + nI) states[unvacc[k].i] = 'I';
        else states[unvacc[k].i] = 'S';
      }

      const cellW = w / COLS;
      const cellH = gridH / ROWS;
      const rad = clamp(Math.min(cellW, cellH) * 0.34, 2.6, 5.8);

      for (let i = 0; i < N_DOTS; i++) {
        const d = dots[i];
        const px = x + d.gx * cellW;
        const py = gridY + d.gy * cellH;
        const s = states[i];
        if (s === 'V') {
          ctx.fillStyle = c.faint;
          ctx.globalAlpha = 0.55;
        } else if (s === 'I') {
          ctx.fillStyle = c.hot;
          ctx.globalAlpha = 1;
        } else if (s === 'R') {
          ctx.fillStyle = c.good;
          ctx.globalAlpha = 0.85;
        } else {
          ctx.fillStyle = c.cold;
          ctx.globalAlpha = 0.85;
        }
        ctx.beginPath();
        ctx.arc(px, py, s === 'I' ? rad * 1.15 : rad, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Herd immunity meter bar below the town grid.
      const by = gridY + gridH + 14;
      const bh = 10;
      ctx.fillStyle = c.rule;
      ctx.fillRect(x, by, w, bh);
      ctx.fillStyle = aboveHit ? c.good : c.warn;
      ctx.fillRect(x, by, w * (vacc / 100), bh);

      // Threshold tick mark on the bar.
      const tx = x + w * (hitPct / 100);
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx, by - 4);
      ctx.lineTo(tx, by + bh + 4);
      ctx.stroke();

      label(ctx, aboveHit ? 'Herd immunity reached' : `Threshold: ${Math.round(hitPct)}%`, x, by + bh + 15, {
        color: aboveHit ? c.good : c.muted, size: 11, weight: 600,
      });
      label(ctx, `Vacc: ${vacc}%`, x + w, by + bh + 15, { color: c.ink, size: 11, align: 'right', font: 'mono' });
      ctx.restore();
    }

    function drawCurves(ctx, x, y, w, h, c) {
      const padL = 34;
      const padR = 10;
      const padT = 26;
      const padB = 28;
      const px = x + padL;
      const py = y + padT;
      const pw = Math.max(100, w - padL - padR);
      const ph = Math.max(90, h - padT - padB);
      plotBox = { x: px, y: py, w: pw, h: ph };

      label(ctx, 'SIR curves (% of population)', x + 4, y + 12, { color: c.muted, size: 11, weight: 600 });

      const sData = model.series.map((p) => [p.t, p.S * 100]);
      const iData = model.series.map((p) => [p.t, p.I * 100]);
      const rData = model.series.map((p) => [p.t, p.R * 100]);

      const { mx, my } = plot(ctx, {
        x: px, y: py, w: pw, h: ph,
        xmin: 0, xmax: T_MAX, ymin: 0, ymax: 100,
        xlabel: 'Days',
        ylabel: '% town',
        c, grid: 4,
        series: [
          { data: sData, color: c.cold, width: 2 },
          { data: rData, color: c.good, width: 2 },
          { data: iData, color: c.hot, width: 2.6 },
        ],
      });

      // Y ticks.
      for (const v of [0, 50, 100]) {
        label(ctx, `${v}`, px - 6, my(v) + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      }

      // Legend inside top-right corner of plot.
      const legItems = [
        { tag: 'S', col: c.cold },
        { tag: 'I', col: c.hot },
        { tag: 'R', col: c.good },
      ];
      let lx = px + pw - 96;
      const ly = py + 12;
      for (const item of legItems) {
        ctx.fillStyle = item.col;
        ctx.fillRect(lx, ly - 7, 8, 8);
        label(ctx, item.tag, lx + 11, ly + 1, { color: c.muted, size: 11, weight: 600 });
        lx += 30;
      }

      // Live day cursor line + dot on I(t).
      const st = stateAt(day);
      const cx = mx(day);
      ctx.save();
      ctx.strokeStyle = c.ink;
      ctx.globalAlpha = 0.35;
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, py);
      ctx.lineTo(cx, py + ph);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      ctx.fillStyle = c.hot;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, my(st.I * 100), 5, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const pad = 12;
      if (w >= 520) {
        const leftW = Math.round((w - pad * 3) * 0.48);
        drawTown(ctx, pad, pad, leftW, h - pad * 2, c);
        drawCurves(ctx, pad * 2 + leftW, pad, w - pad * 3 - leftW, h - pad * 2, c);
      } else {
        const topH = Math.round((h - pad * 3) * 0.48);
        drawTown(ctx, pad, pad, w - pad * 2, topH, c);
        drawCurves(ctx, pad, pad * 2 + topH, w - pad * 2, h - pad * 3 - topH, c);
      }
    }
  },
};
