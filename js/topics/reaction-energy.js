import { clamp, lerp, fmt, label, arrow, plot } from '../kit.js';

// Lab model: 2-D cellular thermal-combustion simulation on a 100 g sheet of dry wood/paper
// (~16 MJ/kg -> 1 600 kJ total chemical energy when fully burned).
// Each cell tracks remaining fuel in [0, 1] and temperature T (°C).
// Heat diffuses to neighbours and cools gently to room air (20 °C).
// A cell ignites when T exceeds an activation threshold T_ign (raised by fuel dampness)
// and oxygen is sufficient (> 10%). Combustion consumes fuel, releases heat proportional
// to Δfuel, and passes heat to neighbours so the fire front spreads across the sheet.

const COLS = 32;
const ROWS = 22;
const NCELLS = COLS * ROWS;
const TOTAL_ENERGY_KJ = 1600; // 100 g of dry wood at 16 MJ/kg
const AMBIENT_C = 20;

export default {
  id: 'reaction-energy',
  title: 'Fire and reaction energy',
  field: 'chemistry',
  simple: [
    'Every chemical reaction either releases heat into its surroundings or draws heat in from them.',
    'Breaking old chemical bonds always costs energy, while forming new bonds always gives energy back out.',
    'Fire needs fuel, oxygen and enough starting heat, and goes out as soon as you remove any one.',
  ],
  sections: [
    {
      title: 'Why some reactions warm your hands and others chill them',
      body: `<p>Tear open a pocket hand warmer on a winter walk and it turns warm within minutes. Inside, iron powder reacts quickly with oxygen from the air and gives out heat. Burning wood and digesting food release heat the same way.</p>
      <p>A reaction that releases heat to its surroundings is called <span class="term" data-def="A chemical reaction that releases heat energy into its surroundings, warming them up.">exothermic</span>. Other reactions run the opposite way and pull heat in, leaving the surroundings cooler. Mixing baking soda with vinegar feels slightly chilly, and green plants soak up sunlight to build sugar. A heat-absorbing reaction is called <span class="term" data-def="A chemical reaction that takes in energy from its surroundings, often making them cooler.">endothermic</span>.</p>`,
    },
    {
      title: 'Where the energy comes from',
      body: `<p>Every chemical reaction has two steps: breaking old bonds between atoms, and forming new ones. Pulling atoms apart always costs energy, like snapping two strong magnets apart. Letting atoms snap into new bonds releases energy.</p>
      <p>Whether a reaction heats up or cools down comes down to the balance between those two steps. If the new bonds are stronger than the old ones, more energy comes out than went in, and the extra escapes as heat. If the old bonds were stronger, the reaction must pull heat in from its surroundings to happen.</p>`,
    },
    {
      title: 'Why wood needs a match to start',
      body: `<p>A dry log sits in open air for years without bursting into flame, even though burning wood releases lots of energy. The atoms in wood and oxygen need a hard push to break their first bonds.</p>
      <p>That starting barrier is called <span class="term" data-def="The minimum starting energy needed to get a chemical reaction going.">activation energy</span>. Striking a match supplies the first push to a small spot. Once that spot starts burning, the heat it gives out warms the neighbouring wood over the hump, so the flame keeps itself going across the fuel.</p>`,
    },
    {
      title: 'The fire triangle and energy in fuel and food',
      body: `<p>Fire needs three ingredients at the same time: fuel, oxygen and heat. Firefighters call this the <span class="term" data-def="The three things every fire needs to keep burning: fuel, oxygen and heat.">fire triangle</span>. Take away any one side and the fire dies.</p>
      <ul>
        <li><strong>Remove heat</strong> — water cools burning wood below its ignition point.</li>
        <li><strong>Remove oxygen</strong> — a fire blanket or carbon dioxide extinguisher smothers the flames.</li>
        <li><strong>Remove fuel</strong> — shutting a gas valve starves the flame.</li>
      </ul>
      <p>Never pour water onto burning cooking oil or live electrical equipment. Water flashes instantly to steam under hot oil and throws flaming droplets outward, and water conducts electricity.</p>
      <p>Different fuels pack different amounts of chemical energy. Burning natural gas releases about 55 megajoules per kilogram, petrol about 46 megajoules per kilogram, and dry wood about 15 to 18 megajoules per kilogram. Food follows the same chemistry inside your cells: carbohydrates and protein provide about 17 kilojoules (4 kilocalories) per gram, while fat provides about 37 kilojoules (9 kilocalories) per gram.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Chemists measured the heat of reactions by burning known amounts of fuel or food inside sealed metal vessels surrounded by water, called calorimeters. Measuring how many degrees the water warmed revealed the exact energy released per gram.</p>
      <p>Comparing those measurements across hundreds of compounds showed that each kind of chemical bond carries a reliable average bond energy. Adding up the energy needed to break the starting bonds and subtracting the energy released by the new bonds predicts whether a reaction warms up or cools down.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>Real fire produces glowing gases, smoke, rising hot air (convection) and flame tongues that jump upward faster than heat conducts sideways. This lab models a flat sheet from above using heat conduction between neighbouring cells, a single ignition threshold and a uniform oxygen supply. The energy-profile diagram shows the general shape of exothermic and endothermic steps rather than one exact molecule’s reaction pathway.</p>`,
    },
  ],
  everyday: [
    'Pocket hand warmers stay hot for hours because iron powder reacts exothermically with oxygen from the air.',
    'Blowing gently on glowing campfire embers feeds extra oxygen and brings the flame back to life.',
    'Damp logs hiss and smoke before catching because heat must first evaporate the water inside the wood.',
    'Nutrition labels estimate the energy your body can release from fats, proteins and carbohydrates, using average values for each gram.',
  ],
  misconception: {
    wrong: 'Breaking chemical bonds releases energy.',
    right: 'Breaking bonds always costs energy. Breaking bonds always costs energy. Forming any new bond releases energy. A reaction gives out heat overall when its new bonds are stronger than the old ones.',
  },
  relation: {
    formula: 'Δ<i>H</i> ≈ (energy to break bonds) − (energy released forming bonds)',
    meaning: 'When ΔH is negative, stronger new bonds release net heat (exothermic). When ΔH is positive, the reaction absorbs net heat (endothermic).',
  },
  tryThis: [
    'Watch the lit patch spread across the dry sheet as heat from burning cells pushes neighbours over activation energy.',
    'Drag Oxygen supply below 12% and watch the flames die out while unburnt fuel still remains.',
    'Click Spray water to cool the hot edge below ignition temperature, breaking the heat side of the fire triangle.',
    'Raise Fuel dampness past 70% and click Strike match. Wet fuel soaks up heat and struggles to stay lit.',
  ],
  predict: {
    question: 'The fuel sheet is burning in normal air. You turn the oxygen supply down to 10 %. What happens to the fire?',
    options: ['It keeps burning just as fast', 'It burns slower until the fuel is used up', 'It goes out while fuel is still left'],
    answer: 2,
    check: 'Drag “Oxygen supply” down to 10 % and watch the flames, “Fire status” and “Fuel left”.',
    explain: 'Below about 12 % oxygen the flames die out while plenty of fuel remains. A fire needs fuel, oxygen and heat at the same time; take away any one side of the fire triangle and it stops.',
  },
  quiz: [
    {
      q: 'You mix baking soda with vinegar in a cup. It fizzes and the cup feels slightly cooler. What is going on?',
      options: ['The reaction takes heat in from its surroundings', 'The reaction gives off cold into the cup', 'The bubbles carry all of the heat away'],
      answer: 0,
      why: 'This reaction is endothermic: it draws heat in from the cup and your hand, so they cool down. Cold is not a substance that comes out; the feeling is heat leaving your hand.',
    },
    {
      q: 'A gas cooker flame gives out a lot of heat. Which step of the burning reaction actually releases that energy?',
      options: ['Breaking the bonds in the gas', 'Forming new bonds in the products', 'The spark that lit the gas'],
      answer: 1,
      why: 'Breaking bonds always costs energy. The heat comes out when atoms snap into new, stronger bonds, making carbon dioxide and water. The spark only gives the first push.',
    },
    {
      q: 'A dry log can lie in open air for years without catching fire. Why doesn’t it burn on its own?',
      options: ['The air holds too little oxygen to burn it', 'Wood stores no energy until a match adds some', 'It needs a push of heat to break its first bonds'],
      answer: 2,
      why: 'Burning wood releases lots of energy, but the first bonds need a starting push called activation energy. A match supplies it; then the fire’s own heat pushes the neighbouring wood over the hump.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 5 — Thermochemistry', url: 'https://openstax.org/books/chemistry-2e/pages/5-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 7 — Chemical Bonding and Molecular Geometry', url: 'https://openstax.org/books/chemistry-2e/pages/7-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 310, maxHeight: 520, label: 'Top-down sheet of fuel burning alongside an energy profile and heat-released graph' });
    const rand = lab.rng(73);

    const fuel = new Float32Array(NCELLS);
    const temp = new Float32Array(NCELLS);
    const nextTemp = new Float32Array(NCELLS);
    const burnRate = new Float32Array(NCELLS);
    // Slight natural grain variation across the sheet so the fire front looks organic
    const grain = Float32Array.from({ length: NCELLS }, () => rand.range(0.92, 1.08));

    let oxygenPct = 21;     // % O2 in air (normal air = 21%)
    let dampPct = 15;       // % moisture
    let profileMode = 'exo';
    let simTime = 0;
    let heatReleasedKJ = 0;
    let waterFlash = 0;
    let history = [[0, 0]];
    let histTimer = 0;
    const sheetRect = { x: 14, y: 40, w: 300, h: 220 };
    let matchU = 0.5; // last match spot on the sheet (0–1 across and down), for keyboard use
    let matchV = 0.5;

    function idx(c, r) { return r * COLS + c; }

    function ignTemp() {
      return 250 + dampPct * 3.1; // 250 °C (dry) up to 560 °C (soaked)
    }

    function heatSpot(col, row, peakC = 640) {
      for (let r = Math.max(0, row - 2); r <= Math.min(ROWS - 1, row + 2); r++) {
        for (let c = Math.max(0, col - 2); c <= Math.min(COLS - 1, col + 2); c++) {
          const d2 = (c - col) * (c - col) + (r - row) * (r - row);
          if (d2 <= 4.5) {
            const k = idx(c, r);
            temp[k] = Math.max(temp[k], peakC - d2 * 65);
          }
        }
      }
    }

    function resetSheet(autoLight = true) {
      fuel.fill(1);
      temp.fill(AMBIENT_C);
      burnRate.fill(0);
      simTime = 0;
      heatReleasedKJ = 0;
      history = [[0, 0]];
      histTimer = 0;
      waterFlash = 0;
      if (autoLight) {
        heatSpot(Math.floor(COLS * 0.28), Math.floor(ROWS * 0.5), 680);
        // Pre-step so the default view already shows an active, spreading fire front
        for (let s = 0; s < 32; s++) stepSim(0.06);
      }
      updateReadouts();
    }

    function stepSim(dt) {
      const Tign = ignTemp();
      const o2Factor = oxygenPct <= 11 ? 0 : clamp((oxygenPct - 11) / 10, 0, 1.8);
      const dampPenalty = 1 - (dampPct / 100) * 0.62;
      const diff = 2.4 * dt;
      const cool = (0.34 + (dampPct / 100) * 0.25) * dt;

      let stepEnergy = 0;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const k = idx(c, r);
          const T = temp[k];
          let sumN = 0, cnt = 0;
          if (c > 0) { sumN += temp[k - 1]; cnt++; }
          if (c < COLS - 1) { sumN += temp[k + 1]; cnt++; }
          if (r > 0) { sumN += temp[k - COLS]; cnt++; }
          if (r < ROWS - 1) { sumN += temp[k + COLS]; cnt++; }

          let Tn = T + diff * (sumN / cnt - T) - cool * (T - AMBIENT_C);

          let rate = 0;
          if (fuel[k] > 0.002 && T >= Tign && o2Factor > 0) {
            const drive = clamp((T - Tign) / 140 + 0.45, 0.2, 1.6);
            rate = 0.26 * o2Factor * dampPenalty * grain[k] * drive * (0.35 + 0.65 * fuel[k]);
            const dFuel = Math.min(fuel[k], rate * dt);
            fuel[k] -= dFuel;
            // Heat released raises local cell temperature (less net rise when moisture boils off)
            Tn += dFuel * (1180 * dampPenalty);
            stepEnergy += dFuel * (TOTAL_ENERGY_KJ / NCELLS);
          }
          burnRate[k] = rate;
          nextTemp[k] = clamp(Tn, AMBIENT_C, 920);
        }
      }
      temp.set(nextTemp);
      heatReleasedKJ += stepEnergy;
      simTime += dt;
      histTimer += dt;
      if (histTimer >= 0.25) {
        histTimer = 0;
        history.push([simTime, heatReleasedKJ]);
        if (history.length > 220) history.shift();
      }
      if (waterFlash > 0) waterFlash = Math.max(0, waterFlash - dt * 2.5);
    }

    const o2Slider = lab.slider({
      label: 'Oxygen supply',
      min: 0, max: 30, step: 1, value: oxygenPct, unit: '%', digits: 0,
      hint: 'Normal air is 21% oxygen. Below about 12% most flames go out.',
      onInput: (v) => { oxygenPct = v; updateReadouts(); },
    });

    const dampSlider = lab.slider({
      label: 'Fuel dampness',
      min: 0, max: 100, step: 1, value: dampPct, unit: '%', digits: 0,
      hint: 'Water in damp fuel raises the starting heat needed.',
      onInput: (v) => { dampPct = v; updateReadouts(); },
    });

    lab.choice({
      label: 'Energy diagram',
      options: [
        { value: 'exo', label: 'Exothermic (fire)' },
        { value: 'endo', label: 'Endothermic' },
      ],
      value: profileMode,
      onChange: (v) => { profileMode = v; draw(); },
    });

    lab.buttons([
      {
        label: 'Spray water',
        onClick: () => {
          for (let i = 0; i < NCELLS; i++) {
            temp[i] = AMBIENT_C + (temp[i] - AMBIENT_C) * 0.22;
          }
          waterFlash = 1;
          updateReadouts();
          draw();
        },
      },
      {
        label: 'Reset',
        onClick: () => {
          o2Slider.set(21);
          dampSlider.set(15);
          resetSheet(true);
          draw();
        },
      },
      {
        label: 'Strike match',
        kind: 'primary',
        onClick: () => {
          // Pick an unburnt spot if available, otherwise centre
          let bestC = Math.floor(COLS * 0.5), bestR = Math.floor(ROWS * 0.5), bestF = -1;
          for (let tries = 0; tries < 24; tries++) {
            const c = rand.int(3, COLS - 4), r = rand.int(3, ROWS - 4);
            const f = fuel[idx(c, r)];
            if (f > bestF) { bestF = f; bestC = c; bestR = r; }
          }
          heatSpot(bestC, bestR, 700);
          updateReadouts();
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'status', label: 'Fire status' },
      { key: 'peak', label: 'Peak temperature' },
      { key: 'fuel', label: 'Fuel left' },
      { key: 'heat', label: 'Heat released' },
    ]);

    lab.caption('Top-down view of a 100 g fuel sheet (click or drag on it to strike a match), with the reaction energy hump and total heat released on the right.');

    function metrics() {
      let peak = AMBIENT_C, fuelSum = 0, burningCells = 0;
      for (let i = 0; i < NCELLS; i++) {
        if (temp[i] > peak) peak = temp[i];
        fuelSum += fuel[i];
        if (burnRate[i] > 0.01) burningCells++;
      }
      const fuelPct = (fuelSum / NCELLS) * 100;
      let status = 'Burning';
      if (burningCells === 0) {
        if (fuelPct < 2) status = 'Out — no fuel left';
        else if (oxygenPct <= 11) status = 'Out — smothered (low O₂)';
        else status = 'Out — too cool';
      }
      return { peak, fuelPct, burningCells, status };
    }

    function updateReadouts() {
      const m = metrics();
      out.set('status', m.status);
      out.set('peak', fmt(m.peak, 0, '°C'));
      out.set('fuel', fmt(m.fuelPct, 0, '%'));
      out.set('heat', fmt(heatReleasedKJ, 0, 'kJ'));
    }

    // Click or drag directly on the sheet to apply match heat
    lab.drag(view, {
      hit(x, y) {
        if (x >= sheetRect.x && x <= sheetRect.x + sheetRect.w && y >= sheetRect.y && y <= sheetRect.y + sheetRect.h) {
          return 'match';
        }
        return null;
      },
      move(item, x, y) {
        if (item !== 'match') return;
        matchU = clamp((x - sheetRect.x) / sheetRect.w, 0, 1);
        matchV = clamp((y - sheetRect.y) / sheetRect.h, 0, 1);
        const c = clamp(Math.floor(((x - sheetRect.x) / sheetRect.w) * COLS), 0, COLS - 1);
        const r = clamp(Math.floor(((y - sheetRect.y) / sheetRect.h) * ROWS), 0, ROWS - 1);
        heatSpot(c, r, 700);
      },
      keys: () => [{
        item: 'match',
        x: sheetRect.x + matchU * sheetRect.w,
        y: sheetRect.y + matchV * sheetRect.h,
        label: 'match on the fuel sheet',
      }],
    });

    resetSheet(true);
    let frame = 0;
    lab.loop((dt) => {
      const rate = lab.reducedMotion ? 0.35 : 1.0;
      stepSim(dt * 1.45 * rate);
      draw();
      if (frame++ % 6 === 0) updateReadouts();
    });

    view.onResize = () => draw();

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const compact = w < 480;
      const pad = compact ? 10 : 14;
      const leftW = Math.round(w * (compact ? 0.52 : 0.55));
      const rightX = leftW + pad;
      const rightW = Math.max(110, w - rightX - pad);

      // --- LEFT: Fuel sheet + Fire Triangle pills ---
      const m = metrics();
      label(ctx, 'Fuel sheet (click to light)', pad, 20, { color: c.ink, size: compact ? 11.5 : 12.5, weight: 600 });

      // Fire triangle status strip (Fuel, Oxygen, Heat)
      const triY = 30;
      const pills = [
        { name: 'Fuel', ok: m.fuelPct > 2 },
        { name: 'Oxygen', ok: oxygenPct > 11 },
        { name: 'Heat', ok: m.peak >= ignTemp() },
      ];
      let px = pad;
      for (const p of pills) {
        const pw = compact ? 52 : 62;
        ctx.fillStyle = p.ok ? c.hot : c.rule;
        ctx.globalAlpha = p.ok ? (c.dark ? 0.28 : 0.16) : 0.45;
        ctx.fillRect(px, triY, pw, 18);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = p.ok ? c.hot : c.rule;
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, triY + 0.5, pw - 1, 17);
        label(ctx, p.name, px + pw / 2, triY + 13, {
          color: p.ok ? c.hot : c.muted, size: 11, align: 'center', weight: 600,
        });
        px += pw + 6;
      }

      const sx = pad;
      const sy = 56;
      const sw = Math.max(110, leftW - pad * 1.5);
      const sh = Math.max(130, h - sy - 26);
      Object.assign(sheetRect, { x: sx, y: sy, w: sw, h: sh });

      const cw = sw / COLS;
      const ch = sh / ROWS;
      const Tign = ignTemp();

      // Base sheet colours (adapt cleanly to light and dark themes)
      const dampMix = dampPct / 100;
      const unburntR = Math.round(lerp(c.dark ? 112 : 226, c.dark ? 78 : 168, dampMix));
      const unburntG = Math.round(lerp(c.dark ? 98 : 206, c.dark ? 90 : 178, dampMix));
      const unburntB = Math.round(lerp(c.dark ? 78 : 172, c.dark ? 108 : 196, dampMix));
      const ashR = c.dark ? 44 : 58;
      const ashG = c.dark ? 41 : 54;
      const ashB = c.dark ? 38 : 50;

      for (let r = 0; r < ROWS; r++) {
        for (let col = 0; col < COLS; col++) {
          const k = idx(col, r);
          const f = fuel[k];
          const T = temp[k];
          const rate = burnRate[k];

          let R = lerp(ashR, unburntR, f);
          let G = lerp(ashG, unburntG, f);
          let B = lerp(ashB, unburntB, f);

          // Pre-heating scorch & glowing flame front
          if (rate > 0.01) {
            const glow = clamp((T - Tign) / 360 + 0.35, 0.3, 1);
            R = lerp(225, 255, glow);
            G = lerp(95, 215, glow * glow);
            B = lerp(28, 70, glow * glow);
          } else if (T > AMBIENT_C + 35) {
            const warm = clamp((T - AMBIENT_C) / Math.max(120, Tign - AMBIENT_C), 0, 1);
            R = lerp(R, 215, warm * 0.72);
            G = lerp(G, 118, warm * 0.65);
            B = lerp(B, 42, warm * 0.5);
          }

          ctx.fillStyle = `rgb(${Math.round(R)},${Math.round(G)},${Math.round(B)})`;
          ctx.fillRect(sx + col * cw, sy + r * ch, Math.ceil(cw), Math.ceil(ch));
        }
      }

      // Brief blue mist when "Spray water" was clicked
      if (waterFlash > 0) {
        ctx.fillStyle = c.cold;
        ctx.globalAlpha = waterFlash * 0.25;
        ctx.fillRect(sx, sy, sw, sh);
        ctx.globalAlpha = 1;
      }

      // Clean frame around fuel sheet
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1.25;
      ctx.strokeRect(sx + 0.5, sy + 0.5, sw - 1, sh - 1);
      label(ctx, `Ignition heat: ${fmt(Tign, 0, '°C')}`, sx, sy + sh + 16, { color: c.muted, size: 11 });

      // --- TOP RIGHT: Reaction energy-profile inset ---
      const profY = 30;
      const profH = Math.round((h - 68) * 0.48);
      label(ctx, profileMode === 'exo' ? 'Energy profile: Exothermic' : 'Energy profile: Endothermic', rightX, 20, {
        color: c.ink, size: compact ? 11.5 : 12, weight: 600,
      });

      const isExo = profileMode === 'exo';
      const yReact = profY + profH * (isExo ? 0.52 : 0.78);
      const yProd = profY + profH * (isExo ? 0.84 : 0.44);
      const yPeak = profY + profH * 0.16;

      // Axes
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rightX + 0.5, profY);
      ctx.lineTo(rightX + 0.5, profY + profH);
      ctx.lineTo(rightX + rightW, profY + profH);
      ctx.stroke();

      // Smooth reaction curve: flat reactants -> activation hump -> flat products
      const x0 = rightX + 6;
      const x1 = rightX + rightW * 0.24;
      const xPeak = rightX + rightW * 0.48;
      const x2 = rightX + rightW * 0.74;
      const x3 = rightX + rightW - 6;

      ctx.strokeStyle = isExo ? c.hot : c.cold;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x0, yReact);
      ctx.lineTo(x1, yReact);
      ctx.bezierCurveTo(x1 + (xPeak - x1) * 0.45, yReact, xPeak - (xPeak - x1) * 0.45, yPeak, xPeak, yPeak);
      ctx.bezierCurveTo(xPeak + (x2 - xPeak) * 0.45, yPeak, x2 - (x2 - xPeak) * 0.45, yProd, x2, yProd);
      ctx.lineTo(x3, yProd);
      ctx.stroke();

      // Dashed reactant baseline to show activation barrier & net energy change
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(x1, yReact); ctx.lineTo(x2, yReact); ctx.stroke();
      ctx.setLineDash([]);

      // Activation energy arrow
      arrow(ctx, xPeak, yReact, xPeak, yPeak + 2, { color: c.warn, width: 1.5, head: 6 });
      label(ctx, 'Activation', xPeak + 5, (yReact + yPeak) / 2 + 2, { color: c.warn, size: 11, weight: 600 });

      // Net energy release / uptake arrow
      const dhX = rightX + rightW * 0.82;
      arrow(ctx, dhX, yReact, dhX, yProd, { color: isExo ? c.hot : c.cold, width: 1.8, head: 6 });
      label(ctx, isExo ? 'Heat out' : 'Heat in', dhX - 5, (yReact + yProd) / 2 + 4, {
        color: isExo ? c.hot : c.cold, size: 11, align: 'right', weight: 600,
      });

      label(ctx, 'Start', x0 + 2, yReact - 5, { color: c.muted, size: 11 });
      label(ctx, 'End', x3 - 2, yProd - 5, { color: c.muted, size: 11, align: 'right' });

      // --- BOTTOM RIGHT: Total heat released over time ---
      const chartY = profY + profH + 34;
      const chartH = Math.max(72, h - chartY - 26);
      label(ctx, 'Heat released over time (kJ)', rightX, chartY - 8, { color: c.ink, size: compact ? 11.5 : 12, weight: 600 });

      const tMax = Math.max(15, simTime);
      const yMax = Math.max(400, Math.ceil((heatReleasedKJ + 120) / 400) * 400);
      plot(ctx, {
        x: rightX, y: chartY, w: rightW, h: chartH,
        xmin: 0, xmax: tMax, ymin: 0, ymax: Math.min(1600, yMax),
        series: [{ data: history, color: c.accent, width: 2.2 }],
        xlabel: 'Time (s)',
        c, grid: 2,
      });
      label(ctx, `${Math.min(1600, yMax)} kJ`, rightX + 5, chartY + 12, { color: c.muted, size: 11 });
    }
  },
};
