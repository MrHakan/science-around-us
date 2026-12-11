import { clamp, fmt, label, arrow, plot, TAU } from '../kit.js';

// Lab model: an aquatic plant (pondweed) in an illuminated water chamber.
// Gross photosynthesis follows a Blackman-style limiting-factor model driven by
// light intensity, dissolved CO₂ concentration and an asymmetric enzyme temperature curve.
// Cellular respiration runs continuously; net O₂ release turns positive above the compensation point.

const RESP_RATE = 6.0; // constant baseline respiration in relative O₂ units/min (bubbles/min scale)
const P_MAX = 44.0;

function tempFactor(T) {
  // Asymmetric enzyme response peaking at 28 °C and dropping steeply above 36 °C (denaturation).
  const opt = 28;
  const sigma = T <= opt ? 12.5 : 6.2;
  return Math.exp(-((T - opt) * (T - opt)) / (2 * sigma * sigma));
}

function grossRate(light, co2, temp) {
  if (light <= 0 || co2 <= 0) return 0;
  const rLight = P_MAX * (light / (light + 16)) * 1.16;
  const rCo2 = P_MAX * (co2 / (co2 + 190)) * 1.19;
  return Math.min(rLight, rCo2) * tempFactor(temp);
}

function limitingFactor(light, co2, temp) {
  if (light <= 0.5) return 'Light (dark)';
  if (co2 <= 5) return 'CO₂ (none)';
  const tf = tempFactor(temp);
  if (tf < 0.58) return temp < 28 ? 'Temperature (cold)' : 'Temperature (heat)';
  const rLight = P_MAX * (light / (light + 16)) * 1.16;
  const rCo2 = P_MAX * (co2 / (co2 + 190)) * 1.19;
  if (Math.abs(rLight - rCo2) < 1.2) return 'Light and CO₂';
  return rLight < rCo2 ? 'Light' : 'CO₂';
}

function compensationLight(co2, temp) {
  // Solve grossRate(L, co2, temp) = RESP_RATE for L in [0, 100].
  const tf = tempFactor(temp);
  if (co2 <= 0 || tf <= 0) return null;
  const rCo2 = P_MAX * (co2 / (co2 + 190)) * 1.19;
  const needed = RESP_RATE / tf;
  if (needed >= rCo2) return null;
  const frac = needed / (P_MAX * 1.16);
  if (frac >= 1) return null;
  const L = (16 * frac) / (1 - frac);
  return L <= 100 ? L : null;
}

export default {
  id: 'cell-energy',
  title: 'Photosynthesis and respiration',
  field: 'biology',
  simple: [
    'Plants capture sunlight to build sugar from carbon dioxide and water, releasing the oxygen we breathe.',
    'Every living cell — in both plants and animals — breaks that sugar down to recharge tiny energy-carrying molecules that power life.',
    'Photosynthesis runs only as fast as its scarcest ingredient: light, carbon dioxide or a comfortable temperature.',
  ],
  sections: [
    {
      title: 'Two halves of one cycle',
      body: `<p>Step outside on a sunny day and take a deep breath. Almost all the energy in living things starts as sunlight, and nearly all the oxygen you breathe came from green life over billions of years.</p>
      <p>In <span class="term" data-def="The process by which plants, algae and some bacteria use sunlight to build sugar from carbon dioxide and water, releasing oxygen.">photosynthesis</span>, plants, algae and some bacteria use light to combine carbon dioxide from the air and water from the soil into sugar (glucose), releasing oxygen as a by-product. Inside plant cells, this happens in green rooms called <span class="term" data-def="Green compartments inside plant and algae cells where photosynthesis takes place.">chloroplasts</span>. Their pigment, <span class="term" data-def="The green pigment inside chloroplasts that absorbs mainly blue and red sunlight and reflects green.">chlorophyll</span>, absorbs mostly blue and red light and reflects green back to your eyes.</p>
      <p><span class="term" data-def="The process by which living cells break down sugar with oxygen to release usable energy, producing carbon dioxide and water.">Cellular respiration</span> runs the same trade in reverse. Plants, animals, fungi and many microbes break glucose down with oxygen, turning it back into carbon dioxide and water while releasing the stored energy. In complex cells, the main energy-releasing steps happen inside <span class="term" data-def="Power stations inside animal and plant cells that break down sugar with oxygen to recharge ATP.">mitochondria</span>.</p>`,
    },
    {
      title: 'The cell’s rechargeable battery',
      body: `<p>If a cell released all the energy in a sugar molecule at once, it would cook itself. Instead, respiration steps the energy down safely through a chain of enzyme-guided reactions and loads it onto a tiny carrier molecule called <span class="term" data-def="A small rechargeable carrier molecule (adenosine triphosphate) that delivers neat packets of energy for cell jobs.">ATP</span>.</p>
      <p>ATP works like a rechargeable battery. Releasing one piece from ATP powers a flexing muscle, a nerve signal or building a new protein. Respiration then recharges it again and again.</p>
      <p>With oxygen available (<span class="term" data-def="Respiration using oxygen, which extracts about 30 to 32 ATP molecules from each glucose molecule.">aerobic respiration</span>), one glucose molecule makes about 30 to 32 molecules of ATP. Without oxygen, cells fall back on <span class="term" data-def="Backup energy release without oxygen, yielding only 2 ATP per glucose plus lactic acid or alcohol.">fermentation</span>, which extracts only 2 ATP per glucose. That backup leaves lactic acid in hard-working human muscles, or alcohol and carbon dioxide in yeast.</p>`,
    },
    {
      title: 'What sets the speed',
      body: `<p>Photosynthesis needs three things at once: light, carbon dioxide and a workable temperature for its enzymes. Whichever one is in shortest supply sets the pace of the whole process. Biologists call it the <span class="term" data-def="Whichever needed ingredient (light, carbon dioxide or temperature) is in shortest supply and sets the speed of photosynthesis.">limiting factor</span>.</p>
      <p>Giving a shaded leaf extra carbon dioxide does nothing until you also turn up the light. In bright sunlight at normal outdoor carbon dioxide (about 420 parts per million), carbon dioxide often becomes the bottleneck instead.</p>
      <p>Temperature acts differently because protein enzymes drive the reactions. Warming from cold speeds reactions up, but above roughly 35 to 40 °C the enzymes lose their shape and activity drops steeply. Meanwhile, a plant respires day and night to stay alive, taking in oxygen in the dark. The light level where photosynthesis matches respiration — zero net gas exchange — is the <span class="term" data-def="The dim light level where a plant makes oxygen by photosynthesis at the exact same speed it uses oxygen by respiration.">compensation point</span>.</p>`,
    },
    {
      title: 'ATP and fermentation in detail',
      deeper: true,
      body: `<p>ATP stands for adenosine triphosphate. Removing one phosphate group from ATP releases a neat packet of energy to drive cell work, and respiration reattaches that phosphate group to recharge it.</p>
      <p>During fermentation without oxygen, human muscle cells convert glucose into lactic acid while harvesting 2 ATP per glucose. Yeast cells ferment sugar into ethanol and carbon dioxide — the gas that makes bread dough rise.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1771 Joseph Priestley noticed that a sprig of mint could restore air that a burning candle or a mouse had “injured” inside a sealed bell jar. Eight years later, in 1779, the Dutch physician Jan Ingenhousz showed that plants only purify air in sunlight, that only their green parts do it, and that in the dark they spoil air as animals do.</p>
      <p>In the 1950s Melvin Calvin and his colleagues traced radioactive carbon-14 through algae to map the steps that turn carbon dioxide into sugar. In 1961 Peter Mitchell proposed how membranes use a gradient of hydrogen ions to drive ATP synthesis. Both discoveries earned Nobel Prizes.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab keeps respiration fixed at one rate, whereas real plant respiration rises with temperature. It treats light as a single brightness value rather than separate wavelengths, and ignores water stress and the opening or closing of leaf pores (stomata).</p>
      <p>It also lumps the light reactions and the Calvin cycle into one smooth limiting-factor curve. Even so, it captures the real bottleneck logic and why a leaf flips from net oxygen consumer at night to net oxygen producer in the light.</p>`,
    },
  ],
  everyday: [
    'Greenhouse growers pump extra carbon dioxide into bright glasshouses so crops do not run short of carbon at midday.',
    'Houseplants on a dim north-facing shelf survive without growing much because they sit close to their compensation point.',
    'Your legs burn during an all-out sprint when muscles switch partly to fermentation faster than oxygen can arrive.',
    'Bread dough rises as yeast ferments sugar into bubbles of carbon dioxide.',
  ],
  misconception: {
    wrong: 'Plants do photosynthesis instead of respiration; only animals respire.',
    right: 'Plants do both. They use photosynthesis to make sugar in the light, and cellular respiration day and night to turn that sugar into ATP.',
  },
  relation: {
    formula: '6 CO<sub>2</sub> + 6 H<sub>2</sub>O + light ⇌ C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6 O<sub>2</sub>',
    meaning: 'Forward is photosynthesis (storing light energy in glucose); reverse is aerobic respiration (releasing about 30–32 ATP per glucose).',
  },
  tryThis: [
    'Click “Night” (or slide Light brightness to 0 %). Bubbles stop and net oxygen turns negative because the plant still respires.',
    'Click “Compensation”. Photosynthesis now matches respiration, so net oxygen exchange sits right at zero.',
    'Set Light to 90 % and Temperature to 25 °C, then raise carbon dioxide from 420 to 900 ppm. The flat plateau lifts as carbon dioxide stops limiting growth.',
    'Push Temperature past 38 °C. The plant’s enzymes lose shape and photosynthesis collapses even in bright light.',
  ],
  predict: {
    question: 'The pondweed is releasing oxygen bubbles in bright light. You switch the light off completely. What happens to its oxygen?',
    options: ['Everything pauses: it neither makes nor uses oxygen', 'It keeps using oxygen, so net oxygen turns negative', 'It keeps releasing oxygen it stored during the day'],
    answer: 1,
    check: 'Click “Night”, or slide Light brightness to 0 %, and read the Net oxygen readout.',
    explain: 'With no light, photosynthesis stops, but the plant still respires day and night. It keeps using oxygen, so net oxygen drops below zero and the bubbles stop.',
  },
  quiz: [
    {
      q: 'In the last seconds of an all-out sprint, your leg muscles start to burn. What is going on inside them?',
      options: ['They have used up every bit of their sugar', 'They switch partly to fermentation, as oxygen runs short', 'Their muscle fibres are tearing under the strain'],
      answer: 1,
      why: 'When oxygen cannot arrive fast enough, muscles fall back on fermentation. It releases only 2 ATP per glucose instead of about 30 to 32, and it leaves lactic acid behind.',
    },
    {
      q: 'A grower turns up the lamps in a sunny glasshouse, but the tomato plants grow no faster. What is the most likely reason?',
      options: ['The plants can only use real sunlight, not lamp light', 'The plants already hold all the sugar they can store', 'Another need, such as carbon dioxide, is now in short supply'],
      answer: 2,
      why: 'Photosynthesis runs only as fast as its scarcest ingredient. Once light is plentiful, carbon dioxide or temperature becomes the limiting factor, so extra light adds nothing. Growers often add carbon dioxide as well.',
    },
    {
      q: 'Why do most leaves look green to us?',
      options: ['Chlorophyll reflects green light and absorbs mostly blue and red', 'Chlorophyll absorbs green light, the colour plants use most', 'Leaves are full of green sap that carries water'],
      answer: 0,
      why: 'Chlorophyll in the chloroplasts absorbs mostly blue and red light to power photosynthesis. It reflects much of the green light, and that reflected light is what reaches your eyes.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 8 — Photosynthesis', url: 'https://openstax.org/books/biology-2e/pages/8-introduction' },
    { title: 'OpenStax Biology 2e, ch. 7 — Cellular Respiration', url: 'https://openstax.org/books/biology-2e/pages/7-introduction' },
    { title: 'OpenStax Biology 2e, ch. 6 — Metabolism', url: 'https://openstax.org/books/biology-2e/pages/6-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 310,
      maxHeight: 520,
      label: 'Pondweed in a sealed illuminated chamber beside a light-response graph showing photosynthesis, respiration and the compensation point',
    });
    const rand = lab.rng(108);

    let light = 75;
    let co2 = 420;
    let temp = 25;
    let bubbleAcc = 0;
    const bubbles = [];
    let plotBox = null;

    // Pre-populate a few rising bubbles so the first frame already looks alive.
    for (let i = 0; i < 7; i++) {
      bubbles.push({
        yFrac: 0.12 + i * 0.12,
        xOff: rand.range(-0.04, 0.04),
        r: rand.range(2.2, 4.0),
        speed: rand.range(0.18, 0.28),
        wobble: rand.range(0, TAU),
      });
    }

    const sLight = lab.slider({
      label: 'Light brightness', min: 0, max: 100, step: 1, value: light, unit: '%',
      hint: '0 % is total darkness; 100 % is bright summer sun.',
      onInput: (v) => { light = v; updateReadouts(); draw(); },
    });
    const sCo2 = lab.slider({
      label: 'Carbon dioxide (CO₂)', min: 0, max: 1000, step: 10, value: co2, unit: 'ppm',
      hint: 'Outdoor air has about 420 parts per million (ppm).',
      onInput: (v) => { co2 = v; updateReadouts(); draw(); },
    });
    const sTemp = lab.slider({
      label: 'Temperature', min: 5, max: 45, step: 1, value: temp, unit: '°C',
      hint: 'Enzymes peak near 28 °C and lose shape above 38 °C.',
      onInput: (v) => { temp = v; updateReadouts(); draw(); },
    });

    lab.buttons([
      { label: 'Night', onClick: () => { sLight.set(0); sCo2.set(420); sTemp.set(20); } },
      {
        label: 'Compensation',
        onClick: () => {
          sCo2.set(420);
          sTemp.set(25);
          const comp = compensationLight(420, 25);
          sLight.set(comp !== null ? Math.round(comp) : 4);
        },
      },
      { label: 'Sunny day', kind: 'primary', onClick: () => { sLight.set(75); sCo2.set(420); sTemp.set(25); } },
    ]);

    const out = lab.readouts([
      { key: 'gross', label: 'Oxygen made' },
      { key: 'resp', label: 'Oxygen used' },
      { key: 'net', label: 'Net oxygen' },
      { key: 'limit', label: 'Limiting factor' },
    ]);
    lab.caption('Left: pondweed releasing oxygen bubbles in water. Right: oxygen made vs light. Above the dashed red line the plant releases oxygen; below it the plant uses oxygen.');

    function updateReadouts() {
      const g = grossRate(light, co2, temp);
      const net = g - RESP_RATE;
      out.set('gross', fmt(g, 1, 'O₂/min'));
      out.set('resp', fmt(RESP_RATE, 1, 'O₂/min'));
      const sign = net > 0.05 ? '+' : '';
      out.set('net', `${sign}${fmt(net, 1, 'O₂/min')}`);
      out.set('limit', limitingFactor(light, co2, temp));
    }

    // Drag directly on the rate-vs-light graph to adjust light intensity.
    lab.drag(view, {
      hit(x, y) {
        if (!plotBox) return null;
        if (x >= plotBox.x - 16 && x <= plotBox.x + plotBox.w + 16 && y >= plotBox.y - 16 && y <= plotBox.y + plotBox.h + 16) {
          return 'light';
        }
        return null;
      },
      move(_item, x) {
        if (!plotBox) return;
        const frac = clamp((x - plotBox.x) / plotBox.w, 0, 1);
        sLight.set(Math.round(frac * 100));
      },
      // Keyboard: the handle dot on the graph (same mapping as drawGraph, y axis 0–48).
      keys() {
        if (!plotBox) return [];
        const g = clamp(grossRate(light, co2, temp) / 48, 0, 1);
        return [{ item: 'light', x: plotBox.x + (light / 100) * plotBox.w, y: plotBox.y + plotBox.h * (1 - g), label: 'Light level on the graph' }];
      },
    });

    updateReadouts();

    lab.loop((dt, t) => {
      const g = grossRate(light, co2, temp);
      const net = g - RESP_RATE;
      const ratePerSec = Math.max(0, net) / 3.5; // visual bubble spawn rate
      if (!lab.reducedMotion) {
        bubbleAcc += dt * ratePerSec;
        while (bubbleAcc >= 1 && bubbles.length < 48) {
          bubbleAcc -= 1;
          bubbles.push({
            yFrac: 0.72,
            xOff: rand.range(-0.04, 0.04),
            r: rand.range(2.2, 4.0),
            speed: rand.range(0.20, 0.30),
            wobble: rand.range(0, TAU),
          });
        }
        for (let i = bubbles.length - 1; i >= 0; i--) {
          const b = bubbles[i];
          b.yFrac -= b.speed * dt;
          if (b.yFrac < 0.08) bubbles.splice(i, 1);
        }
      }
      draw(t);
    });

    function drawChamber(ctx, x, y, w, h, c, t) {
      const g = grossRate(light, co2, temp);
      const net = g - RESP_RATE;

      label(ctx, 'Pondweed in water', x, y + 12, { color: c.muted, size: 11, weight: 600 });

      const jarX = x + 6;
      const jarY = y + 22;
      const jarW = w - 12;
      const jarH = h - 44;

      // Subtle water fill tinted by light intensity.
      ctx.save();
      ctx.fillStyle = c.dark ? 'rgba(116,173,232,0.08)' : 'rgba(47,111,179,0.06)';
      ctx.fillRect(jarX, jarY + jarH * 0.1, jarW, jarH * 0.9);

      // Light beam rays entering from top-left if light > 0.
      if (light > 0) {
        const alpha = (0.06 + 0.22 * (light / 100)) * (c.dark ? 1.15 : 1);
        ctx.fillStyle = c.dark ? `rgba(224,176,86,${alpha})` : `rgba(218,162,48,${alpha})`;
        ctx.beginPath();
        ctx.moveTo(jarX + 4, jarY);
        ctx.lineTo(jarX + jarW * 0.65, jarY);
        ctx.lineTo(jarX + jarW * 0.95, jarY + jarH);
        ctx.lineTo(jarX + jarW * 0.12, jarY + jarH);
        ctx.closePath();
        ctx.fill();
      }

      // Water meniscus line.
      ctx.strokeStyle = c.cold;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(jarX, jarY + jarH * 0.1);
      ctx.lineTo(jarX + jarW, jarY + jarH * 0.1);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Pondweed stem and paired leaves.
      const cx = jarX + jarW * 0.5;
      const compactJar = jarH < 140;
      const stemBot = jarY + jarH - 6;
      const stemTop = jarY + jarH * (compactJar ? 0.34 : 0.46);
      const heatStress = temp > 36 ? clamp((temp - 36) / 9, 0, 1) : 0;
      const leafColor = heatStress > 0.5 ? c.warn : c.accent;

      ctx.strokeStyle = leafColor;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, stemBot);
      ctx.quadraticCurveTo(cx - 5, (stemBot + stemTop) * 0.5, cx, stemTop);
      ctx.stroke();

      const pairs = compactJar ? 4 : 5;
      const leafRy = clamp(jarH * 0.024, 2.4, 4.2);
      for (let i = 0; i < pairs; i++) {
        const f = (i + 0.55) / pairs;
        const ly = stemBot - f * (stemBot - stemTop);
        const leafLen = Math.min(jarW * 0.20, 26) * (1.05 - 0.32 * f);
        for (const dir of [-1, 1]) {
          ctx.fillStyle = leafColor;
          ctx.globalAlpha = 0.78 - 0.25 * heatStress;
          ctx.beginPath();
          ctx.ellipse(cx + dir * leafLen * 0.65, ly - 1.5, leafLen * 0.62, leafRy, dir * -0.22, 0, TAU);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // Rising O₂ bubbles when net > 0.
      if (net > 0.1) {
        ctx.strokeStyle = c.cold;
        ctx.fillStyle = c.paper;
        ctx.lineWidth = 1.3;
        for (const b of bubbles) {
          const bx = cx + b.xOff * jarW + Math.sin(t * 3 + b.wobble) * 3;
          const by = jarY + b.yFrac * jarH;
          if (by < jarY + jarH * 0.11) continue;
          ctx.beginPath();
          ctx.arc(bx, by, b.r, 0, TAU);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Gas exchange indicator arrows inside chamber sides.
      const arrowY = jarY + jarH * (compactJar ? 0.58 : 0.66);
      const leafClear = Math.min(jarW * 0.22, 28) + 8;
      if (net > 0.4) {
        arrow(ctx, jarX + 8, arrowY, cx - leafClear, arrowY, { color: c.muted, width: 1.6, head: 6 });
        label(ctx, 'CO₂ in', jarX + 8, arrowY - 6, { color: c.muted, size: 11 });
        arrow(ctx, cx + leafClear, arrowY, jarX + jarW - 8, arrowY, { color: c.accent, width: 1.8, head: 6 });
        label(ctx, 'O₂ out', jarX + jarW - 8, arrowY - 6, { color: c.accent, size: 11, align: 'right', weight: 600 });
      } else if (net < -0.4) {
        arrow(ctx, jarX + 8, arrowY, cx - leafClear, arrowY, { color: c.hot, width: 1.6, head: 6 });
        label(ctx, 'O₂ in', jarX + 8, arrowY - 6, { color: c.hot, size: 11, weight: 600 });
        arrow(ctx, cx + leafClear, arrowY, jarX + jarW - 8, arrowY, { color: c.muted, width: 1.6, head: 6 });
        label(ctx, 'CO₂ out', jarX + jarW - 8, arrowY - 6, { color: c.muted, size: 11, align: 'right' });
      } else {
        label(ctx, 'Net gas = 0', cx, jarY + jarH * 0.24, { color: c.warn, size: 11, align: 'center', weight: 600 });
      }

      // Glass chamber frame.
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(jarX + 0.5, jarY + 0.5, jarW, jarH);

      // Sun / darkness badge at bottom.
      const stateText = net > 0.4 ? 'Releasing oxygen (making sugar)'
        : net < -0.4 ? 'Using oxygen (respiring only)'
        : 'Break-even (compensation point)';
      label(ctx, stateText, x + w * 0.5, y + h - 6, {
        color: net > 0.4 ? c.accent : net < -0.4 ? c.hot : c.warn,
        size: 11, align: 'center', weight: 600,
      });
      ctx.restore();
    }

    function drawGraph(ctx, x, y, w, h, c) {
      const padL = 34;
      const padR = 12;
      const padT = 26;
      const padB = 28;
      const pw = Math.max(80, w - padL - padR);
      const ph = Math.max(80, h - padT - padB);
      const px = x + padL;
      const py = y + padT;
      plotBox = { x: px, y: py, w: pw, h: ph };

      label(ctx, 'Oxygen rate vs light (drag to adjust)', x + 4, y + 12, { color: c.muted, size: 11, weight: 600 });

      // Build gross photosynthesis curve across light 0..100.
      const curve = [];
      for (let L = 0; L <= 100; L += 2) {
        curve.push([L, grossRate(L, co2, temp)]);
      }
      const respLine = [[0, RESP_RATE], [100, RESP_RATE]];
      const ymax = 48;

      const { mx, my } = plot(ctx, {
        x: px, y: py, w: pw, h: ph,
        xmin: 0, xmax: 100, ymin: 0, ymax,
        xlabel: 'Light brightness (%)',
        ylabel: 'Oxygen rate (O₂/min)',
        c, grid: 4,
        series: [
          { data: respLine, color: c.hot, width: 1.5, dash: [5, 4] },
          { data: curve, color: c.accent, width: 2.4 },
        ],
      });

      // Y-axis tick labels.
      for (const v of [0, 24, 48]) {
        label(ctx, String(v), px - 6, my(v) + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      }

      // Label the respiration line.
      label(ctx, 'Respiration', px + pw - 4, my(RESP_RATE) - 5, { color: c.hot, size: 11, align: 'right' });

      // Compensation point marker if it exists.
      const compL = compensationLight(co2, temp);
      if (compL !== null) {
        const cx = mx(compL);
        const cy = my(RESP_RATE);
        ctx.save();
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = c.warn;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        const alignComp = compL > 68 ? 'right' : 'left';
        const dx = compL > 68 ? -8 : 8;
        label(ctx, `Comp. ${Math.round(compL)}%`, cx + dx, Math.min(py + ph - 4, cy + 12), { color: c.warn, size: 11, align: alignComp, weight: 600 });
      }

      // Current operating point and net exchange vertical segment.
      const curG = grossRate(light, co2, temp);
      const ox = mx(light);
      const oyG = my(curG);
      const oyR = my(RESP_RATE);

      ctx.save();
      ctx.strokeStyle = curG >= RESP_RATE ? c.accent : c.hot;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(ox, oyR);
      ctx.lineTo(ox, oyG);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Draggable handle dot.
      ctx.fillStyle = c.accent;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox, oyG, 6, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function draw(t = 0) {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const pad = 12;
      if (w >= 500) {
        const split = Math.round((w - pad * 3) * 0.42);
        drawChamber(ctx, pad, pad, split, h - pad * 2, c, t);
        drawGraph(ctx, pad * 2 + split, pad, w - pad * 3 - split, h - pad * 2, c);
      } else {
        const topH = Math.round((h - pad * 3) * 0.44);
        drawChamber(ctx, pad, pad, w - pad * 2, topH, c, t);
        drawGraph(ctx, pad, pad * 2 + topH, w - pad * 2, h - pad * 3 - topH, c);
      }
    }

    draw(0);
  },
};
