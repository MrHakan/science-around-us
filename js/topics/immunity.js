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
  title: 'Immunity and epidemics',
  field: 'biology',
  simple: [
    'Tiny germs like bacteria and viruses can make you sick, and your immune system fights them with fast barriers and custom weapons.',
    'After meeting a germ — or a safe vaccine — your body keeps memory cells that stop it much faster next time.',
    'When enough people in a town are immune, each sick person infects fewer than one other, so the outbreak dies out and shields most people who are not protected.',
  ],
  sections: [
    {
      title: 'Bacteria and viruses work very differently',
      body: `<p>Most microbes living on and inside you are harmless or helpful, yet a small fraction cause disease. Two main kinds of germ work in very different ways.</p>
      <p><span class="term" data-def="Tiny, complete single-celled living things that feed and divide on their own.">Bacteria</span> are complete single cells that feed and divide on their own. Under ideal lab conditions, <em>E. coli</em> can divide about every 20 minutes. That rapid doubling turns one cell into millions in a single day.</p>
      <p><span class="term" data-def="A tiny package of genetic instructions inside a protein coat that must hijack a living cell to copy itself.">Viruses</span> are far smaller packages of genetic material inside a protein coat. They cannot reproduce alone. A virus must hijack a living host cell and turn it into a virus factory.</p>
      <p>That difference matters when you feel ill. Antibiotics attack parts that bacteria have and human cells lack, such as bacterial cell walls. Viruses do not have those parts, so antibiotics cannot cure a viral cold or flu. Overusing antibiotics also speeds up the evolution of drug-resistant bacteria.</p>`,
    },
    {
      title: 'Two layers of defence',
      body: `<p>A scraped knee gets red and warm within minutes, while a cold takes days to clear. That is because your immune system fights infections in two overlapping layers.</p>
      <p>The <span class="term" data-def="Your body’s fast, built-in first line of defence, including skin, mucus, fever and patrolling white blood cells.">innate immune system</span> acts within minutes. Skin and mucus block germs from entering, fever slows some pathogens, and white blood cells swallow intruders on sight. It responds the same way to every threat.</p>
      <p>If a germ gets past those walls, the <span class="term" data-def="The slower, custom-built branch of your immune system that targets a specific germ and remembers it afterward.">adaptive immune system</span> builds a custom response over several days. B cells make Y-shaped proteins called <span class="term" data-def="Y-shaped proteins made by B cells that latch onto a specific germ and flag it for destruction.">antibodies</span>. Antibodies latch onto specific shapes on the microbe and flag it for destruction. Meanwhile, T cells hunt down body cells already hijacked by viruses.</p>
      <p>Once the infection clears, long-lived <span class="term" data-def="Long-lived immune cells left behind after an infection or vaccine, ready to respond fast if the germ returns.">memory cells</span> remain behind. If the same germ returns years later, your body recognises it right away. It mounts a faster, stronger defence before you feel ill.</p>`,
    },
    {
      title: 'Vaccines and herd immunity',
      body: `<p>A <span class="term" data-def="A safe training dose — such as a weakened, killed or partial germ — that teaches your immune system to fight a disease.">vaccine</span> trains that immune memory safely. It uses a weakened, killed or partial piece of a pathogen, or genetic instructions to make one harmless surface protein. Your body builds antibodies and memory cells without risking full-blown disease.</p>
      <p>Vaccines also protect people who cannot be vaccinated. How contagious a germ is can be measured by how many people one sick person infects, on average, when everyone is at risk. Measles passes to about 12 to 18 people on average, while a milder infection might pass to about 2.</p>
      <p>When enough residents are immune, most people a sick person meets are already protected. Once each case causes fewer than one new case on average, chains of spread die out. That tipping point is the <span class="term" data-def="The share of a community that must be immune so an outbreak shrinks and dies out.">herd-immunity threshold</span>.</p>
      <p>The more contagious a germ is, the higher that bar sits. Measles needs about 92 to 95 percent immunity to stop outbreaks. A milder infection that passes to about 2 people needs about 50 percent.</p>`,
    },
    {
      title: 'The maths of spread',
      deeper: true,
      body: `<p>Epidemiologists measure how contagious a germ is with its <span class="term" data-def="The average number of people one infected person passes a germ to when nobody is immune.">basic reproduction number</span>, <em>R</em><sub>0</sub>. When a fraction <em>p</em> of the community is immune, effective spread falls to <em>R</em><sub>eff</sub> = <em>R</em><sub>0</sub>(1 − <em>p</em>). Outbreaks die out once <em>R</em><sub>eff</sub> &lt; 1, which sets the herd-immunity threshold at 1 − 1/<em>R</em><sub>0</sub>.</p>
      <p>Inside the lab, the curves solve an <em>SIR</em> model that tracks Susceptible (at risk), Infected (sick) and Recovered residents alongside Vaccinated people. The rapid doubling of bacteria in ideal lab conditions, described above, is an example of <em>exponential growth</em>, and some antibiotics also target bacterial ribosomes rather than cell walls.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1796 the English physician Edward Jenner tested the countryside observation that milkmaids who caught mild cowpox rarely got smallpox. Inoculating a young boy with cowpox fluid protected him against smallpox and launched vaccination.</p>
      <p>In the late 1800s Louis Pasteur and Robert Koch proved that specific microbes cause specific diseases. In 1927 William Kermack and Anderson McKendrick wrote down the SIR differential equations used in this lab to explain why epidemics peak and fade even while many people remain uninfected. Global vaccination campaigns led the World Health Organization to declare smallpox eradicated in 1980.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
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
    wrong: 'Every single person in a community has to be vaccinated before an outbreak can stop.',
    right: 'Outbreaks shrink once enough people are immune that each sick person passes the germ to fewer than one neighbour on average.',
  },
  relation: {
    formula: '<i>p</i><sub>c</sub> = 1 − <sup>1</sup>⁄<sub><i>R</i><sub>0</sub></sub>',
    meaning: 'The herd-immunity threshold p_c is the fraction of a population that must be immune so that effective spread R_eff = R₀(1 − p) drops below 1.',
  },
  tryThis: [
    'Click Reach herd immunity and watch the red infection wave flatten so most unvaccinated neighbours stay healthy.',
    'Click Reset, then slowly drag Vaccinated up past 67 %. The outbreak fades once you cross the threshold mark on the bar.',
    'Switch Disease preset to Measles. Notice how high the immunity bar jumps — about 93 % must be immune to halt spread.',
    'Drag left or right across the graph to step through the outbreak day by day.',
  ],
  predict: {
    question: 'A COVID-like germ reaches a town. How many people must be vaccinated before the outbreak fades on its own?',
    options: ['Every single person', 'About two in three people', 'About one in ten people'],
    answer: 1,
    check: 'Click “Reach herd immunity” and watch the red curve and the “Ever infected” readout.',
    explain: 'At about 68 % vaccinated, each case infects fewer than one other on average. The red wave stays flat, and most unvaccinated people never get sick.',
  },
  quiz: [
    {
      q: 'You have a cold caused by a virus. Will a course of antibiotics help you get better faster?',
      options: ['Yes, antibiotics kill all kinds of germs', 'No, they attack parts that viruses lack', 'Yes, if you start taking them early'],
      answer: 1,
      why: 'Antibiotics attack parts that bacteria have and human cells lack, such as cell walls. Viruses have no such parts, so antibiotics cannot cure a cold, and overuse breeds resistant bacteria.',
    },
    {
      q: 'Why does a germ you fought off years ago usually not make you ill a second time?',
      options: ['Memory cells recognise it and react fast', 'The germ has grown weaker over the years', 'Your skin now stops that germ getting in'],
      answer: 0,
      why: 'Long-lived memory cells stay behind after an infection. When the same germ returns, they recognise it and mount a fast, strong defence before you feel ill.',
    },
    {
      q: 'Measles spreads far more easily than a mild infection. How much of a town must be immune to stop measles outbreaks?',
      options: ['About half, as for a mild infection', 'Fewer people, since measles is rarer', 'About 92 to 95 in every 100 people'],
      answer: 2,
      why: 'The more people one case infects, the higher the bar. One measles case infects about 12 to 18 others, so about 92 to 95 percent must be immune.',
    },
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
      label: 'Spread per case', min: 0.8, max: 16, step: 0.2, value: r0, digits: 1,
      hint: 'Average people one sick person infects when nobody is immune (R₀).',
      onInput: (v) => { r0 = v; recompute(); },
    });

    const sVacc = lab.slider({
      label: 'Vaccinated', min: 0, max: 98, step: 1, value: vacc, unit: '%',
      hint: 'Already protected before the first case arrives.',
      onInput: (v) => { vacc = v; recompute(); },
    });

    const sRec = lab.slider({
      label: 'Recovery time', min: 2, max: 21, step: 1, value: recDays, unit: 'days',
      onInput: (v) => { recDays = v; recompute(); },
    });

    const preset = lab.choice({
      label: 'Disease preset',
      options: [
        { value: 'flu', label: 'Flu-like' },
        { value: 'covid', label: 'COVID-like' },
        { value: 'measles', label: 'Measles' },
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
        label: 'Reach herd immunity',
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
      { key: 'reff', label: 'Spread at start' },
      { key: 'hit', label: 'Immunity needed' },
      { key: 'peak', label: 'Peak sick at once' },
      { key: 'total', label: 'Ever infected' },
    ]);
    lab.caption('Left: 200 people in a town (blue at risk, red sick, green recovered, grey vaccinated). Right: how each group changes over 120 days. Drag the graph to pick any day.');

    function stateAt(d) {
      const idx = clamp(Math.round(d / DT), 0, model.series.length - 1);
      return model.series[idx];
    }

    function updateReadouts() {
      const reff = r0 * (1 - vacc / 100);
      const hit = r0 > 1 ? (1 - 1 / r0) * 100 : 0;
      out.set('reff', `${fmt(reff, 2)} ${reff < 1 ? '(fades)' : '(grows)'}`);
      out.set('hit', hit > 0 ? fmt(hit, 0, '%') : '0 % (does not grow)');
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
      // Keyboard: the day marker moves left and right along the graph.
      keys() {
        if (!plotBox) return [];
        const x = plotBox.x + (day / T_MAX) * plotBox.w;
        return [{ item: 'day', x, y: plotBox.y + plotBox.h / 2, label: `day marker, day ${Math.round(day)}` }];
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

      label(ctx, `Town of ${N_DOTS} people · Day ${Math.round(day)}`, x, y + 12, { color: c.muted, size: 11, weight: 600 });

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

      label(ctx, aboveHit ? 'Herd immunity reached' : `Need ${Math.round(hitPct)}% immune`, x, by + bh + 15, {
        color: aboveHit ? c.good : c.muted, size: 11, weight: 600,
      });
      label(ctx, `Vaccinated: ${vacc}%`, x + w, by + bh + 15, { color: c.ink, size: 11, align: 'right', font: 'mono' });
      ctx.restore();
    }

    function drawCurves(ctx, x, y, w, h, c) {
      const padL = 34;
      const padR = 10;
      const padT = 38;
      const padB = 28;
      const px = x + padL;
      const py = y + padT;
      const pw = Math.max(100, w - padL - padR);
      const ph = Math.max(90, h - padT - padB);
      plotBox = { x: px, y: py, w: pw, h: ph };

      label(ctx, 'Outbreak over time (% of town)', x + 4, y + 12, { color: c.muted, size: 11, weight: 600 });

      // Plain-word legend row above the plot so it never covers curves.
      const legItems = [
        { tag: 'At risk', col: c.cold, w: 56 },
        { tag: 'Sick', col: c.hot, w: 42 },
        { tag: 'Recovered', col: c.good, w: 72 },
      ];
      let lx = px;
      const ly = y + 29;
      for (const item of legItems) {
        ctx.fillStyle = item.col;
        ctx.fillRect(lx, ly - 7, 8, 8);
        label(ctx, item.tag, lx + 11, ly + 1, { color: c.muted, size: 11, weight: 600 });
        lx += item.w;
      }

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
