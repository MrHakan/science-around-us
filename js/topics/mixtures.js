import { clamp, lerp, fmt, label, plot, TAU } from '../kit.js';

// Lab model: dissolving sugar (sucrose) or table salt (NaCl) in 100 g of water.
// Real solubility data (grams per 100 g of water, 0–100 °C) interpolated smoothly.
// Total mass is strictly conserved: mass_total = 100 g water + mass_added.
// Visual particles represent dissolved solute in Brownian motion (speed scales with √T_K)
// and undissolved crystals sitting on the beaker floor when added > solubility(T).

const WATER_G = 100;

const SOLUTES = {
  sugar: {
    name: 'Sugar',
    spoon: 25,
    startAdded: 250,
    maxAdd: 550,
    yMax: 520,
    gramsPerDot: 3.5,
    // Textbook solubility of sucrose in g per 100 g water at 0, 20, 40, 60, 80, 100 °C
    pts: [[0, 179], [20, 204], [40, 238], [60, 287], [80, 362], [100, 487]],
  },
  salt: {
    name: 'Table salt',
    spoon: 10,
    startAdded: 45,
    maxAdd: 90,
    yMax: 75,
    gramsPerDot: 0.65,
    // Textbook solubility of NaCl in g per 100 g water at 0, 20, 40, 60, 80, 100 °C
    pts: [[0, 35.7], [20, 35.9], [40, 36.4], [60, 37.1], [80, 38.0], [100, 39.2]],
  },
};

function solubility(key, tempC) {
  const pts = SOLUTES[key].pts;
  const t = clamp(tempC, 0, 100);
  for (let i = 0; i < pts.length - 1; i++) {
    const [t0, s0] = pts[i];
    const [t1, s1] = pts[i + 1];
    if (t <= t1) return lerp(s0, s1, (t - t0) / (t1 - t0));
  }
  return pts[pts.length - 1][1];
}

export default {
  id: 'mixtures',
  title: 'Mixtures and solutions',
  field: 'chemistry',
  simple: [
    'A mixture combines two or more substances whose particles mingle without joining into new substances.',
    'In a solution, a liquid pulls a solid apart particle by particle until it spreads evenly and disappears from sight.',
    'You meet mixtures every day in sweet tea, seawater, air, metal alloys and soapy dishwater.',
  ],
  sections: [
    {
      title: 'Where does the sugar go?',
      body: `<p>Stir a spoonful of sugar into hot tea and the white grains vanish. Yet the tea tastes sweet, and a kitchen scale shows the cup got heavier by the exact weight of the sugar.</p>
      <p>Dissolve 10 grams of sugar in 200 grams of water and you get 210 grams of sweet water. Nothing vanished. Water molecules bumped into the sugar crystals, pulled single molecules loose, and surrounded them.</p>
      <p>A clear, even blend like sweet tea is a <span class="term" data-def="A mixture where one substance is spread evenly, particle by particle, through another.">solution</span>. The substance that dissolves is the <span class="term" data-def="The substance that breaks apart and dissolves inside a liquid.">solute</span>, and the liquid that does the dissolving is the <span class="term" data-def="The liquid that dissolves another substance to make a solution.">solvent</span>.</p>`,
    },
    {
      title: 'Why oil and water stay apart',
      body: `<p>Not everything dissolves in water. Shake oil and water in a jar, set it down, and they separate into two layers within minutes.</p>
      <p>Water molecules have slightly positive and negative ends, so they pull strongly on other charged or lopsided particles like salt and sugar. Oil molecules are balanced and uncharged. Water molecules cling to each other instead, pushing oil out of the way. Chemists sum this up as “like dissolves like”.</p>
      <p>Soap solves that problem in your sink. Each soap molecule has a water-loving head and an oil-loving tail. Its tails grab onto grease while its heads face the water, carrying the dirt down the drain.</p>`,
    },
    {
      title: 'How much can dissolve?',
      body: `<p>Keep adding sugar to cold water and eventually extra crystals sit stubbornly on the bottom. The water has reached its limit and is now a <span class="term" data-def="A solution holding the maximum amount of dissolved solute at that temperature.">saturated</span> solution.</p>
      <p>Temperature changes that limit dramatically for some solids and barely at all for others. At 20 °C, 100 grams of water holds about 200 grams of sugar, rising to about 490 grams at 100 °C. Table salt barely budges: about 36 grams at 20 °C and about 39 grams at 100 °C.</p>
      <p>Gases behave in the opposite way. Warm water holds less dissolved gas than cold water. That is why a warm fizzy drink goes flat quickly and why hot summer rivers can leave fish short of oxygen.</p>`,
    },
    {
      title: 'Mixtures all around you, and how to separate them',
      body: `<p>Pure substances contain only one kind of particle, such as distilled water or pure gold. Almost everything else is a <span class="term" data-def="Two or more substances mingled together without forming new chemical bonds.">mixture</span>. Air is about 78 percent nitrogen, 21 percent oxygen, 0.9 percent argon and about 0.04 percent carbon dioxide. Seawater is about 3.5 percent salt, or 35 grams per kilogram. Even solid metals like brass and steel are mixtures called <span class="term" data-def="A solid mixture made by blending two or more metals, or a metal with carbon.">alloys</span>.</p>
      <p>Because the particles in a mixture stay separate, physical tricks can split them back apart:</p>
      <ul>
        <li><strong>Filtering</strong> traps solid grains like sand or coffee grounds in fine paper while water passes through.</li>
        <li><strong>Evaporating</strong> leaves dissolved salt behind as water turns to vapour.</li>
        <li><strong>Distilling</strong> boils water and cools the steam back into fresh water, a method ships use to make drinking water from the sea.</li>
        <li><strong>Chromatography</strong> lets water creep up paper and separate the different dyes hidden inside black ink.</li>
      </ul>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Careful weighing showed that dissolving a solid never destroys mass: the weight of the final solution always equals the water plus everything stirred into it. Evaporating that solution gave back the exact same mass of dry crystals, proving the solute never turned into a new substance.</p>
      <p>Measuring how much salt or sugar dissolves at each degree from freezing to boiling produced solubility tables still used in kitchens and factories today. Later, understanding the electrical pull between water molecules explained why salts and sugars dissolve easily while oils stay separate.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>In a real beaker, dissolving takes time and stirring; here the solution settles toward its equilibrium limit within a second or two so you can see the effect of temperature right away. Water molecules are drawn as a smooth liquid background rather than billions of individual colliding particles, and the small volume expansion when hundreds of grams of sugar dissolve is shown gently rather than calculated to the exact millilitre.</p>`,
    },
  ],
  everyday: [
    'Hot tea dissolves far more sugar than iced tea before crystals start collecting at the bottom.',
    'A warm bottle of sparkling water goes flat faster than a chilled one because gases dissolve less well in warm water.',
    'Soap lifts cooking oil off plates because one end of each soap molecule binds grease while the other binds water.',
    'Sea salt is harvested by letting sunlight evaporate shallow ponds of seawater until salt crystals remain.',
  ],
  misconception: {
    wrong: 'When sugar dissolves in water, it disappears and is gone.',
    right: 'The sugar is still there, broken into separate molecules spread between water molecules. Its taste and full mass stay in the cup.',
  },
  relation: {
    formula: '<i>c</i> = <i>m</i> / <i>V</i>',
    meaning: 'Concentration c equals the mass of dissolved solute m divided by the volume of solution V (for example, grams per litre).',
  },
  tryThis: [
    'Raise the Water temperature slider from 20 °C to 60 °C. Watch the sugar crystals on the bottom shrink as they dissolve.',
    'Cool the water back down to 10 °C. Extra sugar leaves the liquid and piles up as crystals again.',
    'Click Add spoonful several times and check Total mass. It rises by the exact weight added, whether dissolved or not.',
    'Switch Substance to Table salt and drag Water temperature from 0 °C to 100 °C. Salt’s limit barely moves.',
  ],
  predict: {
    question: 'The beaker holds 100 g of water. You stir in a 25 g spoonful of sugar and it all dissolves. What does the scale read?',
    options: ['100 g, since the sugar has disappeared', '125 g, the water plus the sugar', 'A little under 125 g, as some sugar is lost'],
    answer: 1,
    check: 'With Substance on Sugar, click “Empty”, then “Add spoonful (+25 g)” once, and read “Total mass (scale)”.',
    explain: 'The scale reads 125 g. The sugar breaks into single molecules spread between the water molecules, so you cannot see it, but all of its mass is still there.',
  },
  quiz: [
    {
      q: 'You shake a jar of oil and water hard, then set it down. Within minutes they separate into two layers. Why?',
      options: ['Oil is too thick to spread through water', 'Water molecules cling together and push the oil out', 'The jar was not shaken hard enough'],
      answer: 1,
      why: 'Water molecules have slightly charged ends and pull strongly on each other. Balanced, uncharged oil molecules cannot join in, so the water squeezes them into their own layer.',
    },
    {
      q: 'An open bottle of sparkling water goes flat faster on a warm table than in the fridge. Why?',
      options: ['Warm water holds less dissolved gas', 'Heat burns up the gas in the drink', 'The bottle leaks more when it is warm'],
      answer: 0,
      why: 'Gases dissolve less well in warm water than in cold. As the drink warms, gas comes out of the water as bubbles and escapes, leaving it flat.',
    },
    {
      q: 'A ship at sea needs fresh drinking water. How can the crew get it from seawater?',
      options: ['Pour it through fine filter paper', 'Let it stand until the salt sinks', 'Boil it and cool the steam back into water'],
      answer: 2,
      why: 'Dissolved salt is spread out as single particles, so it slips through filters and never settles. Boiling sends off pure water as steam, which cools back into fresh water.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 11 — Solutions and Colloids', url: 'https://openstax.org/books/chemistry-2e/pages/11-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 3 — Composition of Substances and Solutions', url: 'https://openstax.org/books/chemistry-2e/pages/3-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 310, maxHeight: 520, label: 'Beaker of water with dissolving particles on a scale alongside a solubility curve' });
    const rand = lab.rng(109);

    let soluteKey = 'sugar';
    let tempC = 20;
    let addedG = SOLUTES[soluteKey].startAdded;
    let shownDissolvedG = Math.min(addedG, solubility(soluteKey, tempC));

    // Pool of animated solute particles in normalised beaker coordinates [0, 1] x [0, 1]
    const MAX_DOTS = 150;
    const dots = Array.from({ length: MAX_DOTS }, () => ({
      x: rand.range(0.08, 0.92),
      y: rand.range(0.08, 0.88),
      vx: rand.gauss() * 0.14,
      vy: rand.gauss() * 0.14,
    }));

    const subChoice = lab.choice({
      label: 'Substance',
      options: [
        { value: 'sugar', label: 'Sugar' },
        { value: 'salt', label: 'Table salt' },
      ],
      value: soluteKey,
      onChange: (v) => {
        soluteKey = v;
        addedG = SOLUTES[v].startAdded;
        shownDissolvedG = Math.min(addedG, solubility(soluteKey, tempC));
        syncButtons();
        updateReadouts();
        draw();
      },
    });

    const tempSlider = lab.slider({
      label: 'Water temperature',
      min: 0, max: 100, step: 1, value: tempC, unit: '°C', digits: 0,
      onInput: (v) => { tempC = v; updateReadouts(); },
    });

    const [addBtn] = lab.buttons([
      {
        label: 'Add spoonful (+25 g)',
        kind: 'primary',
        onClick: () => {
          const s = SOLUTES[soluteKey];
          addedG = Math.min(s.maxAdd, addedG + s.spoon);
          updateReadouts();
        },
      },
      {
        label: 'Empty',
        onClick: () => {
          addedG = 0;
          shownDissolvedG = 0;
          updateReadouts();
        },
      },
      {
        label: 'Reset',
        onClick: () => {
          tempSlider.set(20);
          addedG = SOLUTES[soluteKey].startAdded;
          shownDissolvedG = Math.min(addedG, solubility(soluteKey, tempC));
          updateReadouts();
        },
      },
    ]);

    function syncButtons() {
      addBtn.textContent = `Add spoonful (+${SOLUTES[soluteKey].spoon} g)`;
    }

    const out = lab.readouts([
      { key: 'state', label: 'Solution state' },
      { key: 'diss', label: 'Dissolved' },
      { key: 'undiss', label: 'Undissolved crystals' },
      { key: 'mass', label: 'Total mass (scale)' },
    ]);

    lab.caption('100 g of water on a scale (left) and the solubility curve (right). Particles break off crystals until the water is saturated; total mass stays conserved.');

    function updateReadouts() {
      const limit = solubility(soluteKey, tempC);
      const diss = Math.min(addedG, limit);
      const undiss = Math.max(0, addedG - limit);
      const saturated = addedG >= limit - 0.05;
      out.set('state', addedG <= 0 ? 'Pure water' : saturated ? 'Saturated (at limit)' : 'Unsaturated (all dissolved)');
      out.set('diss', fmt(diss, 1, 'g'));
      out.set('undiss', fmt(undiss, 1, 'g'));
      out.set('mass', `${fmt(WATER_G + addedG, 0, 'g')} (100 g + ${fmt(addedG, 0, 'g')})`);
    }

    syncButtons();
    updateReadouts();

    lab.loop((dt) => {
      const limit = solubility(soluteKey, tempC);
      const targetDiss = Math.min(addedG, limit);
      // Smoothly dissolve or crystallise so the reader sees particles leave or join the pile
      shownDissolvedG = lerp(shownDissolvedG, targetDiss, clamp(dt * 4.5, 0, 1));
      if (Math.abs(shownDissolvedG - targetDiss) < 0.05) shownDissolvedG = targetDiss;

      // Brownian drift speed increases with temperature
      const speedScale = (0.55 + (tempC / 100) * 1.15) * (lab.reducedMotion ? 0.25 : 1);
      for (let i = 0; i < MAX_DOTS; i++) {
        const d = dots[i];
        d.vx = clamp(d.vx + rand.gauss() * dt * 0.45, -0.45, 0.45);
        d.vy = clamp(d.vy + rand.gauss() * dt * 0.45, -0.45, 0.45);
        d.x += d.vx * speedScale * dt;
        d.y += d.vy * speedScale * dt;
        if (d.x < 0.06) { d.x = 0.06; d.vx = Math.abs(d.vx); }
        if (d.x > 0.94) { d.x = 0.94; d.vx = -Math.abs(d.vx); }
        if (d.y < 0.07) { d.y = 0.07; d.vy = Math.abs(d.vy); }
        if (d.y > 0.88) { d.y = 0.88; d.vy = -Math.abs(d.vy); }
      }
      draw();
    });

    view.onResize = () => draw();

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const s = SOLUTES[soluteKey];
      const limit = solubility(soluteKey, tempC);
      const diss = shownDissolvedG;
      const undiss = Math.max(0, addedG - diss);
      const compact = w < 460;

      // Two side-by-side panels: Beaker + scale (left ~44%), Solubility chart (right ~56%)
      const leftW = Math.round(w * (compact ? 0.44 : 0.42));
      const pad = compact ? 10 : 16;

      // --- LEFT: Beaker on a kitchen scale ---
      const scaleH = 34;
      const scaleY = h - scaleH - 12;
      const beakerW = clamp(leftW - pad * 2 - 10, 96, 178);
      const beakerX = Math.round((leftW - beakerW) / 2);
      const beakerTop = 36;
      const beakerBot = scaleY - 6;
      const beakerH = Math.max(110, beakerBot - beakerTop);

      label(ctx, `${s.name} in 100 g water`, leftW / 2, 20, { color: c.ink, size: compact ? 11.5 : 12.5, align: 'center', weight: 600 });

      // Water level rises slightly as solute is added
      const levelFrac = clamp(0.66 + (addedG / s.maxAdd) * 0.16, 0.66, 0.84);
      const waterH = beakerH * levelFrac;
      const waterY = beakerBot - waterH;

      // Subtle temperature-tinted water
      const warmFrac = tempC / 100;
      const rCol = Math.round(lerp(c.dark ? 70 : 120, c.dark ? 150 : 210, warmFrac));
      const gCol = Math.round(lerp(c.dark ? 130 : 175, c.dark ? 115 : 165, warmFrac));
      const bCol = Math.round(lerp(c.dark ? 205 : 230, c.dark ? 135 : 165, warmFrac));
      ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${c.dark ? 0.24 : 0.28})`;
      ctx.fillRect(beakerX + 2, waterY, beakerW - 4, waterH - 2);

      // Meniscus line
      ctx.strokeStyle = c.cold;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(beakerX + 2, waterY);
      ctx.quadraticCurveTo(beakerX + beakerW / 2, waterY + 4, beakerX + beakerW - 2, waterY);
      ctx.stroke();

      // Undissolved crystal mound at bottom of beaker
      const moundH = undiss > 0.2 ? clamp(Math.sqrt(undiss / s.maxAdd) * waterH * 0.36, 6, waterH * 0.34) : 0;
      if (moundH > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(beakerX + 5, beakerBot - 2);
        ctx.quadraticCurveTo(beakerX + beakerW * 0.5, beakerBot - 2 - moundH * 1.9, beakerX + beakerW - 5, beakerBot - 2);
        ctx.closePath();
        ctx.fillStyle = c.accent;
        ctx.globalAlpha = 0.25;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Draw crisp crystalline grains inside the mound
        const grainCount = Math.min(70, Math.ceil((undiss / s.gramsPerDot) * 0.9));
        ctx.fillStyle = c.accent;
        for (let i = 0; i < grainCount; i++) {
          const frac = ((i * 37) % 100) / 100;
          const gx = beakerX + 10 + frac * (beakerW - 20);
          const arch = 4 * frac * (1 - frac); // 0 at edges, 1 at middle
          const maxGy = moundH * 1.15 * arch;
          const gy = beakerBot - 4 - (((i * 53) % 100) / 100) * Math.max(2, maxGy);
          const sz = soluteKey === 'salt' ? 3.4 : 3.2;
          ctx.fillRect(gx - sz / 2, gy - sz / 2, sz, sz);
        }
        ctx.restore();
      }

      // Dissolved solute particles drifting in the water
      const activeDots = clamp(Math.round(diss / s.gramsPerDot), 0, MAX_DOTS);
      ctx.fillStyle = c.accent;
      for (let i = 0; i < activeDots; i++) {
        const d = dots[i];
        const px = beakerX + 6 + d.x * (beakerW - 12);
        const py = waterY + 6 + d.y * Math.max(12, waterH - moundH - 12);
        if (soluteKey === 'salt') {
          ctx.fillRect(px - 2, py - 2, 4, 4);
        } else {
          ctx.beginPath();
          ctx.arc(px, py, 2.3, 0, TAU);
          ctx.fill();
        }
      }

      // Beaker walls (glass U-shape with subtle tick marks)
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(beakerX, beakerTop);
      ctx.lineTo(beakerX, beakerBot);
      ctx.lineTo(beakerX + beakerW, beakerBot);
      ctx.lineTo(beakerX + beakerW, beakerTop);
      ctx.stroke();

      // Temperature badge inside upper beaker
      label(ctx, `${fmt(tempC, 0, '°C')}`, beakerX + beakerW - 6, beakerTop + 14, {
        color: tempC >= 60 ? c.hot : c.cold, size: 11.5, align: 'right', weight: 600,
      });

      // Crystal pile label if present
      if (undiss > 0.5) {
        label(ctx, `${fmt(undiss, 0, 'g')} crystals`, beakerX + beakerW / 2, beakerBot - moundH - 6, {
          color: c.ink, size: 11, align: 'center', weight: 600,
        });
      }

      // Kitchen scale under beaker
      const scaleW = Math.min(leftW - pad, beakerW + 26);
      const scaleX = Math.round((leftW - scaleW) / 2);
      ctx.fillStyle = c.panel;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1.4;
      ctx.fillRect(scaleX, scaleY, scaleW, scaleH);
      ctx.strokeRect(scaleX + 0.5, scaleY + 0.5, scaleW - 1, scaleH - 1);
      // Scale pan top bar
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(beakerX - 6, scaleY - 2); ctx.lineTo(beakerX + beakerW + 6, scaleY - 2); ctx.stroke();
      label(ctx, `Scale: ${fmt(WATER_G + addedG, 0, 'g')}`, scaleX + scaleW / 2, scaleY + 21, {
        color: c.ink, size: compact ? 11.5 : 12.5, align: 'center', weight: 700, font: 'mono',
      });

      // --- RIGHT: Solubility curve ---
      const chartX = leftW + (compact ? 26 : 38);
      const chartW = Math.max(110, w - chartX - pad);
      const chartY = 38;
      const chartH = Math.max(120, h - chartY - 40);

      label(ctx, 'Solubility curve (per 100 g water)', chartX, 20, { color: c.ink, size: compact ? 11.5 : 12.5, weight: 600 });

      const curvePts = [];
      const saltRefPts = [];
      for (let t = 0; t <= 100; t += 4) {
        curvePts.push([t, solubility(soluteKey, t)]);
        if (soluteKey === 'sugar') saltRefPts.push([t, solubility('salt', t)]);
      }

      const series = [{ data: curvePts, color: c.accent, width: 2.4 }];
      if (soluteKey === 'sugar') {
        series.push({ data: saltRefPts, color: c.muted, width: 1.4, dash: [4, 4] });
      }

      const { mx, my } = plot(ctx, {
        x: chartX, y: chartY, w: chartW, h: chartH,
        xmin: 0, xmax: 100, ymin: 0, ymax: s.yMax,
        series,
        xlabel: 'Temperature (°C)',
        c, grid: 4,
      });

      // Y-axis numeric ticks
      const ySteps = 4;
      for (let i = 0; i <= ySteps; i++) {
        const val = Math.round((s.yMax * i) / ySteps);
        const ty = my(val);
        label(ctx, `${val}`, chartX - 6, ty + 4, { color: c.muted, size: 11, align: 'right' });
      }
      label(ctx, 'g', chartX - 6, chartY - 4, { color: c.muted, size: 11, align: 'right' });

      // X-axis numeric ticks (0, 50, 100)
      for (const txVal of [0, 50, 100]) {
        label(ctx, `${txVal}`, mx(txVal), chartY + chartH + 14, {
          color: c.muted, size: 11, align: txVal === 0 ? 'left' : txVal === 100 ? 'right' : 'center',
        });
      }

      // Comparison label
      if (soluteKey === 'sugar') {
        label(ctx, 'Salt (~36–39 g)', mx(96), my(39) - 6, { color: c.muted, size: 11, align: 'right' });
      } else {
        label(ctx, 'Sugar is much higher (179–487 g)', chartX + 6, chartY + 14, { color: c.muted, size: 11 });
      }

      // Current state marker: vertical drop showing dissolved vs undissolved
      const pxNow = mx(tempC);
      const pyLimit = my(limit);
      const pyAdded = my(clamp(addedG, 0, s.yMax));

      // Vertical guide line at current temperature
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(pxNow, chartY + chartH); ctx.lineTo(pxNow, Math.min(pyLimit, pyAdded)); ctx.stroke();
      ctx.setLineDash([]);

      if (addedG > limit) {
        // Highlight excess undissolved portion above curve
        ctx.strokeStyle = c.hot;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(pxNow, pyLimit); ctx.lineTo(pxNow, pyAdded); ctx.stroke();
      }

      // Dot on limit curve
      ctx.fillStyle = c.panel;
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(pxNow, pyLimit, 4.5, 0, TAU); ctx.fill(); ctx.stroke();

      // Dot at actual added amount
      ctx.fillStyle = addedG > limit ? c.hot : c.good;
      ctx.beginPath(); ctx.arc(pxNow, pyAdded, 5.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Clear annotation near current point
      const tag = addedG > limit ? 'Saturated + crystals' : addedG === 0 ? 'No solute' : 'All dissolved';
      const alignRight = tempC > 55;
      const tagX = clamp(pxNow + (alignRight ? -9 : 9), chartX + 6, chartX + chartW - 6);
      const tagY = clamp(pyAdded - 6, chartY + 26, chartY + chartH - 8);
      label(ctx, tag, tagX, tagY, {
        color: addedG > limit ? c.hot : c.good,
        size: 11, align: alignRight ? 'right' : 'left', weight: 600,
      });
    }
  },
};
