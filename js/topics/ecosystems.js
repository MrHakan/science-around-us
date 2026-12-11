import { clamp, fmt, label, arrow, plot, TAU } from '../kit.js';

// Lab model: Lotka–Volterra predator–prey dynamics (rabbits and foxes) solved with RK4,
// with a high soft carrying capacity so extreme slider combinations stay finite and smooth,
// paired with a 4-tier trophic energy pyramid illustrating the ~10 % transfer rule and matter cycling.

const T_MAX = 50; // years
const DT = 0.025;
const SAFETY_CAP = 500; // smooth cap only engages far above normal cycles to prevent runaway at extreme slider corners

function solveLV(alpha, beta, gamma, effPct, r0, f0) {
  // Fox conversion efficiency scales with trophic transfer efficiency.
  const delta = beta * 0.5 * (effPct / 10);
  const steps = Math.round(T_MAX / DT);
  const out = [];
  let R = clamp(r0, 2, 300);
  let F = clamp(f0, 2, 200);
  let maxR = R;
  let maxF = F;

  const deriv = (r, f) => {
    const cap = r > SAFETY_CAP * 0.75 ? Math.max(0, 1 - (r - SAFETY_CAP * 0.75) / (SAFETY_CAP * 0.25)) : 1;
    const dr = alpha * r * cap - beta * r * f;
    const df = delta * r * f - gamma * f;
    return [dr, df];
  };

  for (let k = 0; k <= steps; k++) {
    const t = k * DT;
    if (k % 2 === 0) out.push({ t, R, F });
    if (R > maxR) maxR = R;
    if (F > maxF) maxF = F;
    const [dr1, df1] = deriv(R, F);
    const [dr2, df2] = deriv(Math.max(0.2, R + 0.5 * DT * dr1), Math.max(0.2, F + 0.5 * DT * df1));
    const [dr3, df3] = deriv(Math.max(0.2, R + 0.5 * DT * dr2), Math.max(0.2, F + 0.5 * DT * df2));
    const [dr4, df4] = deriv(Math.max(0.2, R + DT * dr3), Math.max(0.2, F + DT * df3));
    R = clamp(R + (DT / 6) * (dr1 + 2 * dr2 + 2 * dr3 + dr4), 0.2, SAFETY_CAP);
    F = clamp(F + (DT / 6) * (df1 + 2 * df2 + 2 * df3 + df4), 0.2, SAFETY_CAP);
  }
  const rEq = Math.min(SAFETY_CAP, gamma / Math.max(delta, 1e-6));
  const fEq = Math.min(SAFETY_CAP, alpha / Math.max(beta, 1e-6));
  return { series: out, maxR, maxF, rEq, fEq };
}

export default {
  id: 'ecosystems',
  title: 'Ecosystems and energy flow',
  field: 'biology',
  simple: [
    'An ecosystem is a web of living things and their surroundings, powered by sunlight and linked by who eats whom.',
    'Matter like carbon and water cycles round and round, while energy flows one way and loses about 90 percent as heat at each feeding step.',
    'That energy loss explains why eagles are far scarcer than plants, and why beef takes far more farmland than beans.',
  ],
  sections: [
    {
      title: 'Energy flows one way; matter goes in circles',
      body: `<p>Picture a fallen leaf rotting into soil under an oak tree. Its carbon atoms may later build a blade of grass, a rabbit, or an apple you eat. Some carbon atoms in your food may have been part of a leaf a century ago — or even a dinosaur.</p>
      <p>Every ecosystem runs on two linked rules. Matter cycles round and round, while energy flows only one way.</p>
      <p>Sunlight enters through <span class="term" data-def="Living things — plants, algae and photosynthetic bacteria — that capture sunlight to build food.">producers</span>: plants, algae and photosynthetic bacteria that capture light to build organic molecules. <span class="term" data-def="Animals (herbivores and carnivores) that get energy by eating plants or other animals.">Consumers</span> eat those molecules. When organisms die, <span class="term" data-def="Fungi and soil bacteria that break dead remains back into carbon dioxide, water and minerals for producers to reuse.">decomposers</span> such as fungi and soil bacteria break their remains back into carbon dioxide, water and minerals that producers can reuse.</p>
      <p>Energy cannot make that return trip. At every step, cellular respiration releases most of that stored energy into the surroundings as low-grade heat. Once energy escapes as warmth, the ecosystem needs fresh sunlight to keep going.</p>`,
    },
    {
      title: 'Why predators are rare: the ten-percent rule',
      body: `<p>When a rabbit eats grass, only a small slice of the plant’s stored energy becomes new rabbit tissue. Most is burned for movement and warmth, and some passes undigested.</p>
      <p>On average across ecosystems, only about <strong>10 percent</strong> of the energy at one feeding step — a <span class="term" data-def="One feeding step in a food chain, such as plants, plant-eaters or top predators.">trophic level</span> — passes up to the next. Roughly 90 percent leaves as heat and waste.</p>
      <p>Stack the energy available at each level and you get a steep <span class="term" data-def="A stacked chart showing how much less energy is available at each higher feeding level.">energy pyramid</span>. Start with 10 000 units of plant energy. That supports about 1 000 units of herbivores, about 100 units of small carnivores, and only about 10 units of top predators.</p>
      <p>That sharp drop explains why ecosystems rarely have more than four or five trophic levels. It is also why large predators like eagles or tigers are always far scarcer than the plants beneath them.</p>`,
    },
    {
      title: 'Chasing waves and key players',
      body: `<p>Populations in a food web constantly pull on one another. Imagine a meadow shared by rabbits and foxes.</p>
      <p>When rabbits are abundant, foxes find plenty of food and raise more cubs. More foxes then eat rabbits faster than they can breed, so the rabbit population falls. With fewer rabbits to catch, foxes starve and decline. That gives the rabbits breathing room to bounce back, so both groups chase each other in delayed waves.</p>
      <p>Some organisms have an outsized effect on the whole web, far larger than their numbers suggest. Ecologists call them <span class="term" data-def="A species whose effect on an ecosystem is far larger than its population size would suggest.">keystone species</span>. Sea otters along the Pacific coast, for instance, eat sea urchins. Remove the otters, and urchins multiply and mow down entire underwater kelp forests.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>More than a century of Hudson’s Bay Company fur-trapping records from northern Canada revealed dramatic, roughly ten-year cycles in snowshoe hares followed closely by Canada lynx. In 1925 and 1926 Alfred Lotka and Vito Volterra independently wrote down the pair of coupled differential equations used in this lab, showing that simple birth, predation and death rates naturally produce self-sustaining cycles without any outside clock. In 1942 Raymond Lindeman quantified energy transfers in Cedar Bog Lake, Minnesota, laying the groundwork for modern trophic pyramids.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The Lotka–Volterra equations assume foxes eat only rabbits, rabbits never run out of grass (apart from a very high cap to keep the simulation stable), and winters, disease, hiding places and migration do not exist. Real ecosystems are tangled food webs rather than neat chains, and real trophic transfer efficiencies vary roughly from 5 to 20 percent depending on whether the animals are warm-blooded or cold-blooded.</p>`,
    },
  ],
  everyday: [
    'Producing a kilogram of beef takes far more farmland and plant calories than producing a kilogram of beans because energy is lost at each feeding step.',
    'Garden compost bins rely on decomposer fungi and bacteria to recycle fallen leaves back into soil nutrients.',
    'When wolves were reintroduced to Yellowstone in 1995, changes in elk grazing allowed riverbank willows and beavers to recover.',
    'A single oak tree supports thousands of caterpillars, dozens of songbirds, and only a fraction of a hawk’s hunting territory.',
  ],
  misconception: {
    wrong: 'Energy cycles through an ecosystem the same way carbon and water do.',
    right: 'Matter cycles endlessly through producers, consumers and decomposers, while energy enters as sunlight and leaves as heat — it never goes back to the Sun.',
  },
  relation: {
    formula: '<i>E</i><sub><i>n</i>+1</sub> ≈ 0.10 <i>E</i><sub><i>n</i></sub>',
    meaning: 'Each trophic level stores only about 10 % of the chemical energy captured by the level below it; the remaining ~90 % dissipates as heat and waste.',
  },
  tryThis: [
    'Watch the waves on the left: notice that each fox peak arrives after a rabbit peak.',
    'Click Big boom–bust (or drag the hollow dot farther from the cross on the right). Both populations swing in wider cycles.',
    'Switch View to Energy pyramid, then drag Energy passed up from 10 % to 20 %. Top-predator energy jumps from 10 kcal to 80 kcal.',
    'Switch back to Predator–prey, raise Fox hunting rate or lower Rabbit birth rate, and watch the balance cross shift.',
  ],
  predict: {
    question: 'Plants at the bottom of the pyramid capture 10 000 kcal of energy. Three feeding steps up, how much reaches the top predators?',
    options: ['Nearly all of it, passed up the chain', 'About a quarter, shared out between the levels', 'About 10 kcal, a tiny fraction'],
    answer: 2,
    check: 'Switch “View” to Energy pyramid and read “Top predator energy”.',
    explain: 'Only about 10 kcal reaches the top. At each step about 90 % leaves as heat, so 10 000 kcal becomes 1 000, then 100, then 10.',
  },
  quiz: [
    {
      q: 'Every autumn a forest floor fills with fallen leaves. What happens to the carbon in them?',
      options: ['Decomposers return it to soil and air for reuse', 'It is used up and gone for good', 'It turns into energy that trees take back up'],
      answer: 0,
      why: 'Fungi and soil bacteria break dead leaves into carbon dioxide, water and minerals that plants reuse. Matter cycles like this, while energy leaves as heat and never comes back.',
    },
    {
      q: 'Why does a kilogram of beef need far more farmland than a kilogram of beans?',
      options: ['Cows waste food by trampling it', 'Grass grows more slowly than beans', 'Most energy in a cow’s food is lost as heat'],
      answer: 2,
      why: 'Only about 10 percent of the energy in the plants a cow eats ends up as new cow. The rest is burned for movement and warmth, so beef needs many more plants.',
    },
    {
      q: 'Sea otters vanish from a stretch of Pacific coast. What tends to happen to the kelp forest there?',
      options: ['It grows thicker with fewer animals around', 'Sea urchins multiply and mow it down', 'Nothing changes, since otters do not eat kelp'],
      answer: 1,
      why: 'Otters eat sea urchins. Without otters, urchins multiply and graze the kelp away. A keystone species like the otter has an effect far larger than its numbers.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 46 — Ecosystems', url: 'https://openstax.org/books/biology-2e/pages/46-introduction' },
    { title: 'OpenStax Biology 2e, ch. 45 — Population and Community Ecology', url: 'https://openstax.org/books/biology-2e/pages/45-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 330,
      maxHeight: 540,
      label: 'Predator–prey population curves and phase portrait, switchable to a trophic energy pyramid',
    });

    let mode = 'lv'; // 'lv' | 'pyramid'
    let alpha = 0.80;
    let beta = 0.020;
    let gamma = 0.45;
    let effPct = 10;
    let rInit = 70;
    let fInit = 20;
    let simT = 0;
    let phaseBox = null;

    let model = solveLV(alpha, beta, gamma, effPct, rInit, fInit);

    function recompute() {
      model = solveLV(alpha, beta, gamma, effPct, rInit, fInit);
      updateReadouts();
      draw();
    }

    const vChoice = lab.choice({
      label: 'View',
      options: [
        { value: 'lv', label: 'Predator–prey' },
        { value: 'pyramid', label: 'Energy pyramid' },
      ],
      value: mode,
      onChange: (v) => { mode = v; syncCaption(); updateReadouts(); draw(); },
    });

    const sAlpha = lab.slider({
      label: 'Rabbit birth rate', min: 0.25, max: 1.4, step: 0.05, value: alpha, digits: 2,
      onInput: (v) => { alpha = v; recompute(); },
    });

    const sBeta = lab.slider({
      label: 'Fox hunting rate', min: 0.008, max: 0.040, step: 0.002, value: beta, digits: 3,
      onInput: (v) => { beta = v; recompute(); },
    });

    const sGamma = lab.slider({
      label: 'Fox death rate', min: 0.15, max: 1.0, step: 0.05, value: gamma, digits: 2,
      onInput: (v) => { gamma = v; recompute(); },
    });

    const sEff = lab.slider({
      label: 'Energy passed up', min: 5, max: 25, step: 1, value: effPct, unit: '%',
      hint: 'Share of energy reaching the next feeding level (about 10 % typical).',
      onInput: (v) => { effPct = v; recompute(); },
    });

    lab.buttons([
      {
        label: 'Big boom–bust',
        onClick: () => {
          rInit = 115; fInit = 10;
          mode = 'lv'; vChoice.value = 'lv';
          syncCaption();
          recompute();
        },
      },
      {
        label: 'Reset',
        onClick: () => {
          mode = 'lv'; vChoice.value = 'lv';
          alpha = 0.80; beta = 0.020; gamma = 0.45; effPct = 10;
          rInit = 70; fInit = 20; simT = 0;
          sAlpha.value = alpha; sBeta.value = beta; sGamma.value = gamma; sEff.value = effPct;
          syncCaption();
          recompute();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'curR', label: 'Rabbits (now / balance)' },
      { key: 'curF', label: 'Foxes (now / balance)' },
      { key: 'topE', label: 'Top predator energy' },
      { key: 'loss', label: 'Heat lost per step' },
    ]);
    const cap = lab.caption('');
    function syncCaption() {
      cap.set(mode === 'lv'
        ? 'Left: rabbits (green) and foxes (red) chase each other in delayed waves. Right: the same cycle as a loop around the balance cross — drag the hollow dot to change the start.'
        : 'Each bar shows energy left at that feeding level, starting from 10 000 kcal in plants. Most leaves as heat at every step, while matter cycles round.');
    }
    syncCaption();

    function stateAt(t) {
      const idx = clamp(Math.round((t % T_MAX) / (DT * 2)), 0, model.series.length - 1);
      return model.series[idx];
    }

    function updateReadouts() {
      const st = stateAt(simT);
      out.set('curR', `${Math.round(st.R)} / ${Math.round(model.rEq)}`);
      out.set('curF', `${Math.round(st.F)} / ${Math.round(model.fEq)}`);
      const f = effPct / 100;
      const top = 10000 * f * f * f;
      out.set('topE', `${fmt(top, top < 10 ? 1 : 0, 'kcal')}`);
      out.set('loss', fmt(100 - effPct, 0, '%'));
    }

    // Drag the initial state inside the phase portrait.
    lab.drag(view, {
      hit(x, y) {
        if (mode !== 'lv' || !phaseBox) return null;
        if (x >= phaseBox.x && x <= phaseBox.x + phaseBox.w && y >= phaseBox.y && y <= phaseBox.y + phaseBox.h) {
          return 'start';
        }
        return null;
      },
      move(_item, x, y) {
        if (!phaseBox) return;
        const rx = clamp((x - phaseBox.x) / phaseBox.w, 0.04, 0.96);
        const ry = clamp(1 - (y - phaseBox.y) / phaseBox.h, 0.04, 0.96);
        rInit = clamp(rx * phaseBox.maxR, 4, 260);
        fInit = clamp(ry * phaseBox.maxF, 4, 180);
        recompute();
      },
      keys: () => {
        if (mode !== 'lv' || !phaseBox) return [];
        return [{
          item: 'start',
          x: phaseBox.x + (rInit / phaseBox.maxR) * phaseBox.w,
          y: phaseBox.y + (1 - fInit / phaseBox.maxF) * phaseBox.h,
          label: 'hollow start dot (right: more rabbits, up: more foxes)',
        }];
      },
    });

    recompute();
    let frame = 0;
    lab.loop((dt) => {
      if (!lab.reducedMotion) simT = (simT + dt * 3.8) % T_MAX;
      draw();
      if (frame++ % 6 === 0) updateReadouts();
    });

    function drawLV(ctx, w, h, c) {
      const pad = 12;
      const wide = w >= 520;
      const st = stateAt(simT);

      const x1 = pad, y1 = pad;
      const w1 = wide ? Math.round((w - pad * 3) * 0.57) : w - pad * 2;
      const h1 = wide ? h - pad * 2 : Math.round((h - pad * 3) * 0.50);

      const x2 = wide ? pad * 2 + w1 : pad;
      const y2 = wide ? pad : pad * 2 + h1;
      const w2 = wide ? w - pad * 3 - w1 : w - pad * 2;
      const h2 = wide ? h - pad * 2 : h - pad * 3 - h1;

      // Left / Top: Population vs Time.
      const p1x = x1 + 36, p1y = y1 + 26;
      const p1w = Math.max(90, w1 - 46), p1h = Math.max(80, h1 - 54);
      const yMaxPop = Math.max(60, Math.ceil(Math.max(model.maxR, model.maxF) * 1.15 / 10) * 10);

      label(ctx, 'Rabbits and foxes over time', x1 + 4, y1 + 12, { color: c.muted, size: 11, weight: 600 });
      const rData = model.series.map((p) => [p.t, p.R]);
      const fData = model.series.map((p) => [p.t, p.F]);

      const m1 = plot(ctx, {
        x: p1x, y: p1y, w: p1w, h: p1h,
        xmin: 0, xmax: T_MAX, ymin: 0, ymax: yMaxPop,
        xlabel: 'Time (years)',
        ylabel: 'Animals',
        c, grid: 4,
        series: [
          { data: rData, color: c.accent, width: 2.3 },
          { data: fData, color: c.hot, width: 2.3 },
        ],
      });

      for (const v of [0, Math.round(yMaxPop / 2), yMaxPop]) {
        label(ctx, String(v), p1x - 6, m1.my(v) + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      }
      label(ctx, '— Foxes', p1x + p1w, p1y - 6, { color: c.hot, size: 11, align: 'right', weight: 600 });
      label(ctx, '— Rabbits', p1x + p1w - 58, p1y - 6, { color: c.accent, size: 11, align: 'right', weight: 600 });

      // Live vertical cursor & dots on population curves.
      const cx1 = m1.mx(st.t);
      ctx.save();
      ctx.strokeStyle = c.faint;
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx1, p1y);
      ctx.lineTo(cx1, p1y + p1h);
      ctx.stroke();
      ctx.setLineDash([]);
      for (const [val, col] of [[st.R, c.accent], [st.F, c.hot]]) {
        ctx.fillStyle = col;
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx1, m1.my(val), 4.5, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // Right / Bottom: Phase portrait (Foxes vs Rabbits).
      const p2x = x2 + 36, p2y = y2 + 26;
      const p2w = Math.max(90, w2 - 46), p2h = Math.max(80, h2 - 54);
      const maxR = Math.max(120, Math.ceil(Math.max(model.maxR, rInit) * 1.18 / 10) * 10);
      const maxF = Math.max(80, Math.ceil(Math.max(model.maxF, fInit) * 1.18 / 10) * 10);
      phaseBox = { x: p2x, y: p2y, w: p2w, h: p2h, maxR, maxF };

      label(ctx, 'Cycle loop (drag hollow dot)', x2 + 4, y2 + 12, { color: c.muted, size: 11, weight: 600 });
      const phaseData = model.series.map((p) => [p.R, p.F]);

      const m2 = plot(ctx, {
        x: p2x, y: p2y, w: p2w, h: p2h,
        xmin: 0, xmax: maxR, ymin: 0, ymax: maxF,
        xlabel: 'Rabbits',
        ylabel: 'Foxes',
        c, grid: 4,
        series: [{ data: phaseData, color: c.ink, width: 1.8 }],
      });

      for (const v of [0, Math.round(maxF / 2), maxF]) {
        label(ctx, String(v), p2x - 6, m2.my(v) + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      }

      // Equilibrium crosshair.
      const eqX = m2.mx(clamp(model.rEq, 0, maxR));
      const eqY = m2.my(clamp(model.fEq, 0, maxF));
      ctx.save();
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(eqX - 6, eqY); ctx.lineTo(eqX + 6, eqY);
      ctx.moveTo(eqX, eqY - 6); ctx.lineTo(eqX, eqY + 6);
      ctx.stroke();

      // Draggable initial point (hollow circle).
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(m2.mx(rInit), m2.my(fInit), 5.5, 0, TAU);
      ctx.fill();
      ctx.stroke();

      // Live orbiting state dot.
      ctx.fillStyle = c.hot;
      ctx.beginPath();
      ctx.arc(m2.mx(st.R), m2.my(st.F), 4.8, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    function drawPyramid(ctx, w, h, c) {
      phaseBox = null;
      const pad = 16;
      const wide = w >= 480;
      const f = effPct / 100;
      const lossPct = 100 - effPct;

      label(ctx, `Energy pyramid · ${effPct}% passed to next level`, pad, pad + 10, {
        color: c.muted, size: 11, weight: 600,
      });

      const levels = [
        { name: 'Producers (plants)', energy: 10000, col: c.accent },
        { name: 'Plant-eaters (rabbits)', energy: 10000 * f, col: c.good },
        { name: 'Predators (foxes)', energy: 10000 * f * f, col: c.warn },
        { name: 'Top predators (eagles)', energy: 10000 * f * f * f, col: c.hot },
      ];

      const pyrAreaW = wide ? (w - pad * 3) * 0.68 : w - pad * 2;
      const topY = pad + 26;
      const botY = h - pad - 34;
      const totalH = Math.max(120, botY - topY);
      const tierH = (totalH - 18) / 4;
      const cx = pad + pyrAreaW * (wide ? 0.46 : 0.40);
      const maxBarW = pyrAreaW * (wide ? 0.70 : 0.76);

      ctx.save();
      // Draw from bottom (producers, i=0) to top (eagles, i=3).
      for (let i = 0; i < 4; i++) {
        const lv = levels[i];
        const y = botY - (i + 1) * tierH - i * 5;
        // Visual width uses a square-root/power scale so 10 kcal stays clearly readable while showing steep drop.
        const widthFrac = i === 0 ? 1 : clamp(Math.pow(lv.energy / 10000, 0.32), 0.14, 0.92);
        const bw = maxBarW * widthFrac;
        const bx = cx - bw / 2;

        ctx.fillStyle = lv.col;
        ctx.globalAlpha = c.dark ? 0.28 : 0.20;
        ctx.fillRect(bx, y, bw, tierH);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = lv.col;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(bx + 0.5, y + 0.5, bw, tierH);

        const eText = lv.energy >= 100 ? `${Math.round(lv.energy).toLocaleString()} kcal`
          : `${fmt(lv.energy, lv.energy < 10 ? 1 : 0, 'kcal')}`;
        const inside = bw > 155;
        const labelX = inside ? cx : bx + bw + 10;
        const labelAlign = inside ? 'center' : 'left';
        label(ctx, `${lv.name}`, labelX, y + tierH * 0.44, {
          color: c.ink, size: 11, align: labelAlign, weight: 600,
        });
        label(ctx, eText, labelX, y + tierH * 0.80, {
          color: lv.col, size: 11, align: labelAlign, font: 'mono', weight: 600,
        });

        // Heat loss arrows escaping to the left so they never collide with right-side labels.
        if (wide && i < 3) {
          const ax1 = bx - 6;
          const ax2 = Math.max(pad + 6, ax1 - 30);
          if (ax1 - ax2 > 14) {
            arrow(ctx, ax1, y + tierH * 0.35, ax2, y + tierH * 0.15, { color: c.hot, width: 1.4, head: 5 });
            if (i === 1) {
              label(ctx, `${lossPct}% heat`, ax2 - 4, y + tierH * 0.28, { color: c.hot, size: 11, align: 'right', weight: 600 });
            }
          }
        }
      }

      // Sunlight input arrow at bottom left.
      arrow(ctx, pad + 6, botY + 18, cx - 50, botY + 4, { color: c.warn, width: 1.8, head: 6 });
      label(ctx, 'Sunlight in (one-way energy)', pad + 4, h - 8, { color: c.warn, size: 11, weight: 600 });

      // Right side panel (on wide screens): Matter cycles diagram + live equilibrium link.
      if (wide) {
        const mx = pad * 2 + pyrAreaW;
        const mw = w - mx - pad;
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.strokeRect(mx + 0.5, topY + 0.5, mw, totalH);

        label(ctx, 'Matter cycles', mx + mw / 2, topY + 18, { color: c.ink, size: 12, align: 'center', weight: 600 });
        label(ctx, 'Carbon, nitrogen & water', mx + mw / 2, topY + 34, { color: c.muted, size: 11, align: 'center' });

        const rx = mx + mw / 2;
        const ry = topY + totalH * 0.52;
        const rad = Math.min(mw * 0.32, totalH * 0.24);
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(rx, ry, rad, 0.25, TAU - 0.25);
        ctx.stroke();

        label(ctx, 'Producers', rx, ry - rad - 8, { color: c.accent, size: 11, align: 'center', weight: 600 });
        label(ctx, 'Consumers', rx, ry + 4, { color: c.ink, size: 11, align: 'center' });
        label(ctx, 'Decomposers', rx, ry + rad + 16, { color: c.muted, size: 11, align: 'center', weight: 600 });

        const balText = mw >= 185
          ? `Balance: ${Math.round(model.rEq)} rabbits, ${Math.round(model.fEq)} foxes`
          : `Balance: ${Math.round(model.rEq)} R, ${Math.round(model.fEq)} F`;
        label(ctx, balText, mx + mw / 2, topY + totalH - 10, {
          color: c.muted, size: 11, align: 'center', font: 'mono',
        });
      }
      ctx.restore();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      if (mode === 'lv') drawLV(ctx, w, h, c);
      else drawPyramid(ctx, w, h, c);
    }
  },
};
