import { clamp, fmt, label, arrow, TAU } from '../kit.js';

// Real molar masses (g/mol) and densities (g/cm³) at room temperature.
const SUBSTANCES = [
  { id: 'water',  name: 'Water',      formula: 'H₂O',         M: 18.02,  rho: 1.00,  kind: 'liquid', note: 'Just over a tablespoon per mole' },
  { id: 'carbon', name: 'Carbon',     formula: 'C',           M: 12.01,  rho: 2.26,  kind: 'solid',  note: 'Pencil lead (graphite)' },
  { id: 'iron',   name: 'Iron',       formula: 'Fe',          M: 55.85,  rho: 7.87,  kind: 'metal',  note: 'A couple of large nails per mole' },
  { id: 'salt',   name: 'Table salt', formula: 'NaCl',        M: 58.44,  rho: 2.16,  kind: 'powder', note: 'About ten level teaspoons per mole' },
  { id: 'gold',   name: 'Gold',       formula: 'Au',          M: 196.97, rho: 19.32, kind: 'metal',  note: 'Heavy atoms packed tightly' },
  { id: 'sugar',  name: 'Sugar',      formula: 'C₁₂H₂₂O₁₁',   M: 342.30, rho: 1.59,  kind: 'powder', note: 'Huge molecules, 45 atoms each' },
];

const NA = 6.02214076e23;
const M_H2 = 2.016;
const M_O2 = 31.998;
const M_H2O = 18.015;
const GAS_L_PER_MOL = 24; // room temperature and pressure

function fmtParticles(moles) {
  if (moles <= 0) return '0';
  const n = moles * NA;
  const exp = Math.floor(Math.log10(n));
  const mant = n / Math.pow(10, exp);
  const sup = String(exp).replace(/./g, (ch) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(ch)] ?? ch);
  return `${mant.toFixed(2)} × 10${sup}`;
}

export default {
  id: 'mole',
  title: 'Counting atoms: the mole',
  field: 'chemistry',
  simple: [
    'Atoms are far too small to count one by one, so chemists count them by weighing them in giant fixed batches.',
    'One batch, called a mole, always holds about six hundred thousand billion billion particles, no matter what substance you weigh.',
    'Because different atoms have different weights, one mole of water weighs about 18 grams while one mole of gold weighs about 197 grams.',
  ],
  sections: [
    {
      title: 'Counting by weighing',
      body: `<p>Imagine trying to count ten thousand rice grains by hand. You would lose track in minutes. A faster way is to weigh a hundred grains, find their weight, and then weigh out the pile you need.</p>
      <p>Chemists face a much bigger counting problem. A single drop of water holds billions of billions of molecules. Counting them one by one is impossible.</p>
      <p>So chemists bundle particles into a huge fixed group called a <span class="term" data-def="A fixed counting unit for particles: about 6 × 10²³ atoms, molecules or ions.">mole</span>. Just as a dozen always means twelve eggs, a mole always means the same vast number of particles.</p>`,
    },
    {
      title: 'How big is a mole?',
      body: `<p>One mole holds about 6 followed by 23 zeros of particles. That number is so large that everyday pictures struggle to hold it.</p>
      <p>A mole of seconds is about 19 million billion years. That is more than a million times the age of the universe.</p>
      <p>Yet atoms are so tiny that a mole of them fits easily in your hand. One mole of water weighs about 18 grams, which is a little more than a tablespoon. One mole of pencil-lead carbon weighs about 12 grams, and one mole of table salt weighs about 58 grams.</p>`,
    },
    {
      title: 'Same count, different weights',
      body: `<p>A dozen apples weighs far more than a dozen peas, even though both groups have twelve pieces. Moles work in the same way.</p>
      <p>Each kind of atom has its own mass, so one mole of each substance has its own <span class="term" data-def="The mass in grams of one mole of a substance.">molar mass</span>. A gold atom is about eleven times heavier than a water molecule. One mole of gold therefore weighs about 197 grams, while one mole of water weighs about 18 grams.</p>
      <p>Gases have a neat surprise. At room temperature and normal air pressure, one mole of almost any gas fills about 24 litres. That is roughly the size of a small backpack, whether the gas is light hydrogen or heavy oxygen.</p>`,
    },
    {
      title: 'Recipes in chemistry',
      body: `<p>When you make cheese sandwiches, you pair slices of bread with slices of cheese. If you run out of bread first, the extra cheese sits unused on the plate.</p>
      <p>Chemical reactions follow the same rule, counted in moles rather than slices. To make water, two moles of hydrogen gas react with one mole of oxygen gas to make two moles of water.</p>
      <p>Whichever ingredient runs out first is the <span class="term" data-def="The starting substance that runs out first in a reaction and stops more product from forming.">limiting reactant</span>. It decides how much product you get, while the extra amount of the other ingredient is left over untouched.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1811 the Italian scientist Amedeo Avogadro proposed that equal volumes of gases at the same temperature and pressure contain equal numbers of particles. Few chemists accepted the idea during his lifetime.</p>
      <p>Decades later, measurements of gas behaviour, electrical charge and Brownian motion all gave the same huge count per mole, named the <span class="term" data-def="The exact number of particles in one mole: 6.022 140 76 × 10²³.">Avogadro constant</span> in his honour. In 2019 international metrology bodies fixed the Avogadro constant as an exact number: 6.022 140 76 × 10<sup>23</sup> particles per mole.</p>
      <p>Because the scale was matched to atomic masses, a particle’s mass in atomic mass units equals the mass of one mole in grams. Carbon is 12.011 g/mol, hydrogen is 1.008 g/mol and oxygen is 15.999 g/mol, which gives water 18.02 g/mol.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The kitchen scale treats every sample as pure and uniform, and uses room-temperature densities without air bubbles or packing gaps in powders like sugar and salt. In the water recipe mode, the reaction runs completely to the end without showing the spark needed to start it or the heat released as the gases burn. Real gas volumes also vary slightly from 24 litres per mole depending on temperature and pressure (22.4 litres at 0 °C and 1 atmosphere).</p>`,
    },
  ],
  everyday: [
    'Just over a tablespoon of water (18 grams) holds one mole of water molecules.',
    'A level teaspoon of table salt (about 6 grams) holds about a tenth of a mole of salt: a tenth of a mole of sodium ions and a tenth of a mole of chloride ions.',
    'A bicycle pump pushing 24 litres of air at room temperature moves about one mole of gas molecules.',
    'Bakers and chemists both follow recipes by proportion: when one ingredient runs out, no more product can be made.',
  ],
  misconception: {
    wrong: 'A mole of anything weighs the same.',
    right: 'A mole is a count of particles, not a fixed weight. One mole of sugar weighs nearly twenty times as much as one mole of water, even though both contain the same number of molecules.',
  },
  relation: {
    formula: '<i>n</i> = <i>m</i> / <i>M</i> &nbsp;&nbsp;and&nbsp;&nbsp; <i>N</i> = <i>n</i> × <i>N</i><sub>A</sub>',
    meaning: 'The number of moles n equals the sample mass m (in grams) divided by the molar mass M (in grams per mole). The particle count N equals n times the Avogadro constant N<sub>A</sub> (6.022 140 76 × 10²³ mol⁻¹).',
  },
  tryThis: [
    'Switch between Water, Carbon, Iron, Salt, Gold and Sugar at 1.0 mol. Notice the particle count stays fixed while the scale weight changes dramatically.',
    'Compare Gold and Sugar at 1.0 mol: gold is much denser, so a tiny block weighs nearly 200 g.',
    'Drag the Amount slider up to 3.0 mol and watch the mass, volume and particle count all triple together.',
    'Switch to “Water recipe” and raise Oxygen past half of Hydrogen. Hydrogen runs out first and extra oxygen is left over.',
  ],
  predict: {
    question: 'The scale shows 1 mole of water weighing about 18 grams. You swap in 1 mole of gold. What will the scale show?',
    options: ['The same 18 grams, since a mole is a fixed amount', 'About eleven times more than the water', 'Less, because the gold block is so much smaller'],
    answer: 1,
    check: 'Keep Amount at 1.0 mol, switch Substance from Water to Gold, and read Mass on scale.',
    explain: 'A mole is a count of particles, not a weight. Each gold atom is about eleven times heavier than a water molecule, so the same count weighs about 197 grams instead of 18.',
  },
  quiz: [
    {
      q: 'Just over a tablespoon of water holds one mole of water molecules. Roughly how many molecules is that?',
      options: ['About 6 followed by 23 zeros', 'About eight billion, like people on Earth', 'About six hundred thousand'],
      answer: 0,
      why: 'One mole is about 6 × 10²³ particles: 6 followed by 23 zeros. Water molecules are so tiny that this vast number fits in about 18 grams of water.',
    },
    {
      q: 'At room temperature, one balloon holds a mole of hydrogen and another holds a mole of oxygen. How do their sizes compare?',
      options: ['The oxygen balloon is far bigger, as oxygen is heavier', 'The hydrogen balloon is bigger, as hydrogen is lighter', 'They are about the same size, roughly 24 litres each'],
      answer: 2,
      why: 'At room temperature and normal air pressure, one mole of almost any gas fills about 24 litres, whether it is light hydrogen or heavy oxygen. The number of particles sets the volume, not their weight.',
    },
    {
      q: 'A fuel cell in a bus combines 2 moles of hydrogen with every mole of oxygen. It gets 10 moles of hydrogen and 6 of oxygen. Which runs out first?',
      options: ['Oxygen, because there is less of it', 'Hydrogen, because it is needed twice over', 'Both run out at the same moment'],
      answer: 1,
      why: 'Ten moles of hydrogen need only 5 moles of oxygen. Hydrogen runs out first, so it is the limiting reactant, and 1 mole of oxygen is left over. The recipe ratio decides, not which pile is smaller.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 3 — Composition of Substances and Solutions', url: 'https://openstax.org/books/chemistry-2e/pages/3-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 4 — Stoichiometry of Chemical Reactions', url: 'https://openstax.org/books/chemistry-2e/pages/4-introduction' },
    { title: 'BIPM — SI base unit: mole', url: 'https://www.bipm.org/en/si-base-units/mole' },
    { title: 'NIST CODATA — Avogadro constant', url: 'https://physics.nist.gov/cgi-bin/cuu/Value?na' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 300, maxHeight: 520, label: 'Kitchen scale weighing moles of everyday substances, and a hydrogen-plus-oxygen water recipe' });

    let mode = 'scale';
    let subId = 'water';
    let moles = 1.0;
    let h2Mol = 4.0;
    let o2Mol = 3.0;

    const getSub = () => SUBSTANCES.find((s) => s.id === subId) || SUBSTANCES[0];

    const subChoice = lab.choice({
      label: 'Substance',
      options: SUBSTANCES.map((s) => ({ value: s.id, label: s.name })),
      value: subId,
      onChange: (v) => { subId = v; update(); },
    });

    const molSlider = lab.slider({
      label: 'Amount',
      min: 0.1, max: 5.0, step: 0.1, value: moles, unit: 'mol', digits: 1,
      hint: '1.0 mol = 6.02 × 10²³ particles.',
      onInput: (v) => { moles = v; update(); },
    });

    const h2Slider = lab.slider({
      label: 'Hydrogen gas (H₂)',
      min: 0, max: 10, step: 0.5, value: h2Mol, unit: 'mol', digits: 1,
      onInput: (v) => { h2Mol = v; update(); },
    });

    const o2Slider = lab.slider({
      label: 'Oxygen gas (O₂)',
      min: 0, max: 10, step: 0.5, value: o2Mol, unit: 'mol', digits: 1,
      onInput: (v) => { o2Mol = v; update(); },
    });

    lab.choice({
      label: 'Lab view',
      options: [
        { value: 'scale', label: 'Weigh a mole' },
        { value: 'recipe', label: 'Water recipe' },
      ],
      value: mode,
      onChange: (v) => { mode = v; syncMode(); update(); },
    });

    const scaleOut = lab.readouts([
      { key: 'mass', label: 'Mass on scale' },
      { key: 'count', label: 'Particles' },
      { key: 'vol', label: 'Volume' },
      { key: 'molar', label: 'Mass per mole' },
    ]);

    const recipeOut = lab.readouts([
      { key: 'water', label: 'Water made' },
      { key: 'left', label: 'Left over' },
      { key: 'limit', label: 'Runs out first' },
      { key: 'mass', label: 'Total mass (kept)' },
    ]);

    const cap = lab.caption('');

    function syncMode() {
      const isScale = mode === 'scale';
      subChoice.el.style.display = isScale ? '' : 'none';
      molSlider.el.style.display = isScale ? '' : 'none';
      scaleOut.el.style.display = isScale ? '' : 'none';
      h2Slider.el.style.display = isScale ? 'none' : '';
      o2Slider.el.style.display = isScale ? 'none' : '';
      recipeOut.el.style.display = isScale ? 'none' : '';
    }

    function update() {
      if (mode === 'scale') {
        const s = getSub();
        const mass = moles * s.M;
        const vol = mass / s.rho;
        scaleOut.set('mass', fmt(mass, 1, 'g'));
        scaleOut.set('count', fmtParticles(moles));
        scaleOut.set('vol', s.kind === 'liquid' ? fmt(vol, 1, 'mL') : fmt(vol, 1, 'cm³'));
        scaleOut.set('molar', fmt(s.M, 2, 'g/mol'));
        cap.set(`Weighing ${fmt(moles, 1, 'mol')} of ${s.name.toLowerCase()} (${s.formula}): ${s.note.toLowerCase()}. Every bar on the right shows the same particle count.`);
      } else {
        const water = Math.min(h2Mol, 2 * o2Mol);
        const h2Left = h2Mol - water;
        const o2Left = o2Mol - water / 2;
        const mWater = water * M_H2O;
        const mTotal = h2Mol * M_H2 + o2Mol * M_O2;
        let limitText = 'Exact match';
        if (h2Mol === 0 && o2Mol === 0) limitText = 'Add both gases';
        else if (h2Mol < 2 * o2Mol) limitText = 'Hydrogen (H₂)';
        else if (h2Mol > 2 * o2Mol) limitText = 'Oxygen (O₂)';
        let leftText = 'Nothing';
        if (h2Left > 1e-6) leftText = `${fmt(h2Left, 1, 'mol')} H₂`;
        else if (o2Left > 1e-6) leftText = `${fmt(o2Left, 1, 'mol')} O₂`;
        recipeOut.set('water', `${fmt(water, 1, 'mol')} (${fmt(mWater, 1, 'g')})`);
        recipeOut.set('left', leftText);
        recipeOut.set('limit', limitText);
        recipeOut.set('mass', fmt(mTotal, 1, 'g'));
        cap.set('Balanced recipe: 2 moles of hydrogen + 1 mole of oxygen make 2 moles of water. Whichever runs out first sets the yield.');
      }
      draw();
    }

    function drawScaleMode(ctx, w, h, c) {
      const s = getSub();
      const mass = moles * s.M;
      const vol = mass / s.rho; // cm³
      const compact = w < 460;

      // Split into left (kitchen scale) and right (mass comparison bars), or stacked on narrow screens.
      const leftW = compact ? w : Math.round(w * 0.52);
      const scaleH = compact ? Math.round(h * 0.56) : h;

      // --- Left panel: kitchen scale ---
      const cx = leftW / 2;
      const panY = scaleH * 0.64;
      const panW = Math.min(leftW * 0.66, 210);

      // Header on left
      label(ctx, `${s.name} (${s.formula})`, 14, 22, { color: c.ink, size: 14, weight: 600 });
      label(ctx, `${fmt(moles, 1, 'mol')} = ${fmtParticles(moles)} particles`, 14, 38, { color: c.muted, size: 11.5, font: 'mono' });

      // Scale base
      const baseW = panW * 0.9;
      const baseH = Math.min(62, scaleH * 0.25);
      const baseX = cx - baseW / 2;
      const baseY = panY + 14;

      // Stem between pan and base
      ctx.fillStyle = c.rule;
      ctx.fillRect(cx - 8, panY + 2, 16, 13);

      // Scale body
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1.5;
      roundRect(ctx, baseX, baseY, baseW, baseH, 8);
      ctx.fill();
      ctx.stroke();

      // Digital LCD window
      const lcdW = baseW * 0.72;
      const lcdH = Math.max(24, baseH * 0.54);
      const lcdX = cx - lcdW / 2;
      const lcdY = baseY + (baseH - lcdH) / 2;
      ctx.fillStyle = c.panel;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      roundRect(ctx, lcdX, lcdY, lcdW, lcdH, 4);
      ctx.fill();
      ctx.stroke();
      label(ctx, fmt(mass, 1, 'g'), cx, lcdY + lcdH / 2 + 1, {
        color: c.accent, size: compact ? 15 : 17, align: 'center', baseline: 'middle', weight: 700, font: 'mono',
      });

      // Pan plate
      ctx.fillStyle = c.muted;
      roundRect(ctx, cx - panW / 2, panY - 4, panW, 6, 3);
      ctx.fill();

      // Sample on the pan, sized by cube root of real volume (so gold is visibly tiny and sugar is huge!).
      // Max volume is 5 mol sugar ≈ 1076 cm³ (cube root ≈ 10.25 cm). Map cm -> px cleanly.
      const sideCm = Math.cbrt(vol);
      const maxVisual = Math.min(panW * 0.76, scaleH * 0.42);
      const pxPerCm = maxVisual / 10.6;
      const dim = clamp(sideCm * pxPerCm, 14, maxVisual);

      if (s.kind === 'liquid') {
        // Beaker holding water
        const bw = Math.max(44, dim * 1.12);
        const bh = Math.max(46, Math.min(scaleH * 0.42, dim * 1.25));
        const bx = cx - bw / 2;
        const by = panY - 4 - bh;
        const fillH = clamp(bh * 0.78, 8, bh - 6);
        ctx.fillStyle = c.cold;
        ctx.globalAlpha = 0.28;
        ctx.fillRect(bx + 2, panY - 4 - fillH, bw - 4, fillH);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = c.cold;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(bx + 2, panY - 4 - fillH);
        ctx.lineTo(bx + bw - 2, panY - 4 - fillH);
        ctx.stroke();
        // Glass walls
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx, panY - 4);
        ctx.lineTo(bx + bw, panY - 4);
        ctx.lineTo(bx + bw, by);
        ctx.stroke();
      } else if (s.kind === 'powder') {
        // Neat cone/heap of salt or sugar
        const hw = Math.min(panW * 0.86, Math.max(32, dim * 1.45));
        const hh = Math.min(scaleH * 0.40, Math.max(18, dim * 0.85));
        ctx.fillStyle = s.id === 'sugar' ? c.warn : c.muted;
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        ctx.moveTo(cx - hw / 2, panY - 4);
        ctx.quadraticCurveTo(cx, panY - 4 - hh * 1.55, cx + hw / 2, panY - 4);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      } else {
        // Solid / metal cube with clean isometric top & side face
        const d = dim * 0.28;
        const sx = cx - dim / 2 - d * 0.35;
        const sy = panY - 4 - dim;
        const fillCol = s.id === 'gold' ? c.warn : s.id === 'iron' ? c.cold : c.muted;
        ctx.fillStyle = fillCol;
        ctx.globalAlpha = s.id === 'gold' ? 0.55 : 0.35;
        ctx.fillRect(sx, sy, dim, dim);
        // Top face
        ctx.globalAlpha = s.id === 'gold' ? 0.72 : 0.48;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + d, sy - d);
        ctx.lineTo(sx + dim + d, sy - d);
        ctx.lineTo(sx + dim, sy);
        ctx.closePath();
        ctx.fill();
        // Side face
        ctx.globalAlpha = s.id === 'gold' ? 0.40 : 0.24;
        ctx.beginPath();
        ctx.moveTo(sx + dim, sy);
        ctx.lineTo(sx + dim + d, sy - d);
        ctx.lineTo(sx + dim + d, sy + dim - d);
        ctx.lineTo(sx + dim, sy + dim);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(sx, sy, dim, dim);
        ctx.beginPath();
        ctx.moveTo(sx, sy); ctx.lineTo(sx + d, sy - d); ctx.lineTo(sx + dim + d, sy - d); ctx.lineTo(sx + dim + d, sy + dim - d); ctx.lineTo(sx + dim, sy + dim);
        ctx.moveTo(sx + dim, sy); ctx.lineTo(sx + dim + d, sy - d);
        ctx.stroke();
      }

      // Volume tag under scale
      const volText = s.kind === 'liquid' ? fmt(vol, 1, 'mL') : fmt(vol, 1, 'cm³');
      label(ctx, `Volume: ${volText}  (${fmt(s.rho, 2, 'g/cm³')})`, cx, baseY + baseH + 16, {
        color: c.muted, size: 11, align: 'center', font: 'mono',
      });

      // --- Right panel (or bottom on narrow phone): mass of the same number of moles ---
      const rx = compact ? 14 : leftW + 10;
      const ry = compact ? scaleH + 14 : 22;
      const rw = compact ? w - 28 : w - leftW - 24;
      const rh = compact ? h - scaleH - 22 : h - 36;

      if (!compact) {
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(leftW + 0.5, 14);
        ctx.lineTo(leftW + 0.5, h - 14);
        ctx.stroke();
      } else {
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(14, scaleH + 2.5);
        ctx.lineTo(w - 14, scaleH + 2.5);
        ctx.stroke();
      }

      label(ctx, `Mass of ${fmt(moles, 1, 'mol')} of each`, rx, ry, { color: c.ink, size: 12.5, weight: 600 });
      label(ctx, 'Same particle count, different weights', rx, ry + 15, { color: c.muted, size: 11 });

      const maxM = 342.3 * moles;
      const listTop = ry + 30;
      const rowH = Math.max(20, (rh - 34) / SUBSTANCES.length);
      const nameW = compact ? 68 : 74;
      const valW = 60;
      const barMaxW = Math.max(40, rw - nameW - valW - 8);

      SUBSTANCES.forEach((item, i) => {
        const y0 = listTop + i * rowH;
        const cyRow = y0 + rowH * 0.45;
        const selected = item.id === s.id;
        const itemMass = item.M * moles;
        const bw = Math.max(4, (itemMass / maxM) * barMaxW);

        label(ctx, item.name, rx, cyRow, {
          color: selected ? c.accent : c.ink, size: 11.5, baseline: 'middle', weight: selected ? 700 : 500,
        });
        const bx = rx + nameW;
        const barH = Math.min(13, rowH * 0.54);
        ctx.fillStyle = c.rule;
        ctx.globalAlpha = 0.45;
        roundRect(ctx, bx, cyRow - barH / 2, barMaxW, barH, 3);
        ctx.fill();
        ctx.globalAlpha = selected ? 1 : 0.55;
        ctx.fillStyle = selected ? c.accent : c.muted;
        roundRect(ctx, bx, cyRow - barH / 2, bw, barH, 3);
        ctx.fill();
        ctx.globalAlpha = 1;
        label(ctx, fmt(itemMass, 0, 'g'), rx + rw, cyRow, {
          color: selected ? c.accent : c.muted, size: 11, align: 'right', baseline: 'middle', font: 'mono', weight: selected ? 700 : 500,
        });
      });
    }

    function drawRecipeMode(ctx, w, h, c) {
      const compact = w < 460;
      const water = Math.min(h2Mol, 2 * o2Mol);
      const h2Used = water;
      const o2Used = water / 2;
      const h2Left = h2Mol - h2Used;
      const o2Left = o2Mol - o2Used;
      const mH2In = h2Mol * M_H2;
      const mO2In = o2Mol * M_O2;
      const mWater = water * M_H2O;
      const mLeft = h2Left * M_H2 + o2Left * M_O2;
      const mTotal = mH2In + mO2In;

      // Top title
      label(ctx, 'Water recipe: 2 H₂ + O₂ → 2 H₂O', 14, 22, { color: c.ink, size: 14, weight: 600 });
      label(ctx, 'Two moles of hydrogen pair with one mole of oxygen', 14, 38, { color: c.muted, size: 11.5 });

      const topY = 52;
      const boxH = h - topY - 62;
      const pad = 14;
      const arrowW = compact ? 26 : 44;
      const leftBoxW = Math.round((w - 2 * pad - arrowW) * 0.48);
      const rightBoxW = w - 2 * pad - arrowW - leftBoxW;
      const leftX = pad;
      const rightX = pad + leftBoxW + arrowW;

      // Left box: starting gases
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      roundRect(ctx, leftX, topY, leftBoxW, boxH, 8);
      ctx.fill();
      ctx.stroke();

      // Right box: products + leftover
      ctx.fillStyle = c.paper;
      roundRect(ctx, rightX, topY, rightBoxW, boxH, 8);
      ctx.fill();
      ctx.stroke();

      // Reaction arrow between boxes
      arrow(ctx, leftX + leftBoxW + 6, topY + boxH / 2, rightX - 6, topY + boxH / 2, {
        color: c.accent, width: 2.5, head: 10,
      });

      // Helper to draw mole tokens (1 token = 0.5 mol)
      const drawGasSection = (x, y, bw, bh, title, total, used, color, pairMode) => {
        label(ctx, title, x + 10, y + 16, { color: c.ink, size: 11.5, weight: 600 });
        const volL = total * GAS_L_PER_MOL;
        label(ctx, `${fmt(total, 1, 'mol')} (${fmt(volL, 0, 'L')})`, x + bw - 10, y + 16, {
          color: c.muted, size: 11, align: 'right', font: 'mono',
        });
        const count = Math.round(total * 2); // each icon = 0.5 mol
        const usedCount = Math.round(used * 2);
        const cols = Math.min(10, Math.max(4, Math.floor((bw - 20) / (compact ? 18 : 22))));
        const cellW = (bw - 20) / cols;
        const cellH = Math.min(22, (bh - 28) / Math.max(1, Math.ceil(20 / cols)));
        for (let i = 0; i < count; i++) {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const px = x + 10 + (col + 0.5) * cellW;
          const py = y + 30 + (row + 0.5) * cellH;
          if (py > y + bh - 6) break;
          const isUsed = i < usedCount;
          ctx.save();
          ctx.globalAlpha = isUsed ? 1 : 0.35;
          const r = pairMode === 'H2' ? 4 : 5.5;
          ctx.fillStyle = color;
          ctx.beginPath(); ctx.arc(px - r * 0.65, py, r, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(px + r * 0.65, py, r, 0, TAU); ctx.fill();
          if (!isUsed) {
            ctx.strokeStyle = c.ink;
            ctx.lineWidth = 1;
            ctx.setLineDash([2, 2]);
            ctx.beginPath(); ctx.arc(px, py, r * 1.9, 0, TAU); ctx.stroke();
          }
          ctx.restore();
        }
      };

      const halfH = boxH / 2;
      drawGasSection(leftX, topY, leftBoxW, halfH, 'Hydrogen (H₂)', h2Mol, h2Used, c.cold, 'H2');
      ctx.strokeStyle = c.rule;
      ctx.beginPath();
      ctx.moveTo(leftX + 10, topY + halfH + 0.5);
      ctx.lineTo(leftX + leftBoxW - 10, topY + halfH + 0.5);
      ctx.stroke();
      drawGasSection(leftX, topY + halfH, leftBoxW, halfH, 'Oxygen (O₂)', o2Mol, o2Used, c.hot, 'O2');

      // Right box top: Water formed
      const prodH = Math.round(boxH * 0.62);
      label(ctx, 'Water formed (H₂O)', rightX + 10, topY + 16, { color: c.ink, size: 11.5, weight: 600 });
      label(ctx, `${fmt(water, 1, 'mol')} · ${fmt(mWater, 1, 'g')}`, rightX + rightBoxW - 10, topY + 16, {
        color: c.accent, size: 11, align: 'right', font: 'mono', weight: 600,
      });

      // Draw beaker with water fill proportional to moles (max 10 mol)
      const bkW = Math.min(rightBoxW * 0.48, 100);
      const bkH = Math.max(40, prodH - 36);
      const bkX = rightX + (rightBoxW - bkW) / 2;
      const bkY = topY + 26;
      const frac = clamp(water / 10, 0, 1);
      if (frac > 0) {
        const fh = frac * (bkH - 6);
        ctx.fillStyle = c.cold;
        ctx.globalAlpha = 0.32;
        ctx.fillRect(bkX + 2, bkY + bkH - fh, bkW - 4, fh);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = c.cold;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(bkX + 2, bkY + bkH - fh);
        ctx.lineTo(bkX + bkW - 2, bkY + bkH - fh);
        ctx.stroke();
      }
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bkX, bkY); ctx.lineTo(bkX, bkY + bkH); ctx.lineTo(bkX + bkW, bkY + bkH); ctx.lineTo(bkX + bkW, bkY);
      ctx.stroke();
      label(ctx, `${fmt(mWater, 0, 'mL')}`, bkX + bkW / 2, bkY + bkH / 2 + 2, {
        color: c.ink, size: 11.5, align: 'center', baseline: 'middle', font: 'mono',
      });

      // Right box bottom: Left over
      const remY = topY + prodH;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rightX + 10, remY + 0.5);
      ctx.lineTo(rightX + rightBoxW - 10, remY + 0.5);
      ctx.stroke();

      label(ctx, 'Left over (unreacted)', rightX + 10, remY + 16, { color: c.muted, size: 11.5, weight: 600 });
      if (h2Left > 1e-6) {
        label(ctx, `${fmt(h2Left, 1, 'mol')} H₂ (${fmt(h2Left * M_H2, 1, 'g')})`, rightX + 10, remY + 34, {
          color: c.cold, size: 12, font: 'mono', weight: 600,
        });
        label(ctx, 'Oxygen ran out first', rightX + 10, remY + 50, { color: c.muted, size: 11 });
      } else if (o2Left > 1e-6) {
        label(ctx, `${fmt(o2Left, 1, 'mol')} O₂ (${fmt(o2Left * M_O2, 1, 'g')})`, rightX + 10, remY + 34, {
          color: c.hot, size: 12, font: 'mono', weight: 600,
        });
        label(ctx, 'Hydrogen ran out first', rightX + 10, remY + 50, { color: c.muted, size: 11 });
      } else {
        label(ctx, water > 0 ? 'None — exact 2 : 1 match' : 'Add hydrogen and oxygen', rightX + 10, remY + 36, {
          color: water > 0 ? c.good : c.muted, size: 11.5, weight: 600,
        });
      }

      // Bottom mass-conservation strip
      const barY = h - 42;
      const barW = w - 2 * pad;
      label(ctx, `Mass conserved: ${fmt(mH2In, 1, 'g')} H₂ + ${fmt(mO2In, 1, 'g')} O₂ = ${fmt(mWater, 1, 'g')} water + ${fmt(mLeft, 1, 'g')} left over`, pad, barY - 6, {
        color: c.muted, size: 11, font: 'mono',
      });
      ctx.fillStyle = c.rule;
      roundRect(ctx, pad, barY, barW, 12, 4);
      ctx.fill();
      if (mTotal > 0) {
        const wFrac = mWater / mTotal;
        ctx.fillStyle = c.accent;
        roundRect(ctx, pad, barY, Math.max(4, barW * wFrac), 12, 4);
        ctx.fill();
        if (mLeft > 1e-6) {
          ctx.fillStyle = c.muted;
          ctx.globalAlpha = 0.55;
          roundRect(ctx, pad + barW * wFrac + 2, barY, Math.max(3, barW * (1 - wFrac) - 2), 12, 4);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
      label(ctx, 'Each pair of dots = 0.5 mol; dashed circles show extra gas left over.', pad, h - 10, {
        color: c.faint, size: 11,
      });
    }

    function roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      if (mode === 'scale') drawScaleMode(ctx, w, h, c);
      else drawRecipeMode(ctx, w, h, c);
    }

    view.onResize = () => draw();
    // Redraw if dark mode toggles.
    const mo = new MutationObserver(() => draw());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    lab.onDispose(() => mo.disconnect());

    syncMode();
    update();
  },
};
