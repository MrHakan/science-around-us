import { clamp, lerp, fmt, label, plot, TAU } from '../kit.js';

// Lab model: Brønsted-Lowry acid-base chemistry at 25 °C (Kw = 1e-14).
// Mode 1 (pH scale): exact [H3O+] = 10^-pH and [OH-] = 10^-(14-pH), universal indicator colour,
// everyday benchmarks and an illustrative beaker of diffusing ions paired with a true log10 bar chart.
// Mode 2 (Titration): exact charge-balance titration of 25.0 mL of 0.10 M acid (strong HCl or weak
// acetic acid, Ka = 1.8e-5, pKa = 4.74) with 0.10 M NaOH, solved smoothly across all volumes.

const KW = 1e-14;
const KA_ACETIC = 1.8e-5; // acetic acid (vinegar), pKa ≈ 4.74
const VA = 25.0; // mL
const CA = 0.10; // mol/L
const CB = 0.10; // mol/L

const EVERYDAY = [
  { ph: 0.5, name: 'Battery acid', short: 'Battery' },
  { ph: 2.0, name: 'Lemon / stomach', short: 'Lemon' },
  { ph: 5.0, name: 'Coffee', short: 'Coffee' },
  { ph: 7.0, name: 'Pure water', short: 'Water' },
  { ph: 7.4, name: 'Blood', short: 'Blood' },
  { ph: 8.1, name: 'Seawater', short: 'Sea' },
  { ph: 8.3, name: 'Baking soda', short: 'Soda' },
  { ph: 12.5, name: 'Bleach', short: 'Bleach' },
];

// Universal indicator colour stops (matte field-guide tones)
const IND_STOPS = [
  [0.0, [186, 44, 44]],
  [2.0, [212, 72, 46]],
  [4.0, [224, 134, 42]],
  [6.0, [202, 180, 48]],
  [7.0, [62, 148, 84]],
  [8.5, [42, 142, 138]],
  [10.5, [52, 102, 180]],
  [12.5, [96, 68, 166]],
  [14.0, [118, 56, 154]],
];

function indicatorRGB(ph, alpha = 1) {
  const x = clamp(ph, 0, 14);
  for (let i = 0; i < IND_STOPS.length - 1; i++) {
    const [p0, c0] = IND_STOPS[i];
    const [p1, c1] = IND_STOPS[i + 1];
    if (x <= p1) {
      const t = (x - p0) / (p1 - p0 || 1);
      const r = Math.round(lerp(c0[0], c1[0], t));
      const g = Math.round(lerp(c0[1], c1[1], t));
      const b = Math.round(lerp(c0[2], c1[2], t));
      return `rgba(${r},${g},${b},${alpha})`;
    }
  }
  const last = IND_STOPS[IND_STOPS.length - 1][1];
  return `rgba(${last[0]},${last[1]},${last[2]},${alpha})`;
}

function indicatorName(ph) {
  if (ph < 2.5) return 'Red';
  if (ph < 4.5) return 'Orange';
  if (ph < 6.4) return 'Yellow';
  if (ph < 7.6) return 'Green';
  if (ph < 9.2) return 'Teal';
  if (ph < 11.2) return 'Blue';
  return 'Violet';
}

const SUP_DIGITS = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const toSup = (n) => String(n).replace(/[-0-9]/g, (ch) => SUP_DIGITS[ch] || ch);

function fmtConc(pVal) {
  const v = Math.pow(10, -clamp(pVal, 0, 14));
  let exp = Math.floor(Math.log10(v));
  let mant = v / Math.pow(10, exp);
  if (mant >= 9.95) { mant = 1.0; exp += 1; }
  return `${mant.toFixed(1)} × 10${toSup(exp)} M`;
}

/** Exact charge-balance pH for titrating 25 mL of 0.10 M strong or weak acid with 0.10 M NaOH. */
function titrationPH(vb, acidType) {
  const vTot = VA + Math.max(0, vb);
  const ca = (CA * VA) / vTot;
  const cb = (CB * Math.max(0, vb)) / vTot;
  if (acidType === 'strong') {
    const delta = ca - cb;
    const disc = Math.sqrt(delta * delta + 4 * KW);
    const h = delta >= 0 ? 0.5 * (delta + disc) : (2 * KW) / (-delta + disc);
    return clamp(-Math.log10(h), 0, 14);
  }
  // Weak monoprotic acid: g(pH) = [H+] + cb - Kw/[H+] - ca*Ka/([H+] + Ka) is strictly decreasing.
  let lo = 0, hi = 14;
  for (let i = 0; i < 46; i++) {
    const mid = 0.5 * (lo + hi);
    const h = Math.pow(10, -mid);
    const g = h + cb - KW / h - (ca * KA_ACETIC) / (h + KA_ACETIC);
    if (g > 0) lo = mid; else hi = mid;
  }
  return 0.5 * (lo + hi);
}

export default {
  id: 'acids-bases',
  title: 'Acids, bases and pH',
  field: 'chemistry',
  simple: [
    'Acids give away tiny hydrogen ions in water, while bases take them up.',
    'The pH scale runs from 0 to 14 with pure water at 7, and every single step means ten times more or fewer hydrogen ions.',
    'From lemon juice and stomach acid to blood, soap and seawater, small pH shifts can make a huge difference.',
  ],
  sections: [
    {
      title: 'Proton givers and proton takers',
      body: `<p>Sour lemon juice and slippery soap feel like opposites. Inside the water, they really are chemical opposites.</p>
      <p>An <span class="term" data-def="A substance that gives away hydrogen ions (single bare protons) when dissolved in water.">acid</span> is a substance that donates a hydrogen ion — a single bare proton. A <span class="term" data-def="A substance that accepts hydrogen ions, taking them away from acids or from water.">base</span> is a substance that accepts it.</p>
      <p>In water, a loose proton never floats alone for long. It quickly sticks onto a water molecule. Dissolving an acid boosts the number of these extra-proton water ions. Dissolving a base pulls protons off water molecules instead, leaving behind extra oxygen-hydrogen partners.</p>
      <p>Even pure water holds a tiny, equal trace of both kinds because water molecules occasionally swap protons with one another. Push one kind up, and the other drops in lockstep.</p>`,
    },
    {
      title: 'Each pH step is ten times',
      body: `<p>Hydrogen-ion levels stretch across fourteen powers of ten from strong acid to strong base. To keep those huge swings readable, scientists use the <span class="term" data-def="A 0-to-14 scale measuring how acidic or basic a water solution is; each whole unit is a tenfold change in hydrogen ions.">pH</span> scale.</p>
      <p>Pure water sits at 7, which is neutral. Acids sit below 7, and bases sit above 7.</p>
      <p>Every whole step on the scale is a factor of ten. Lemon juice at pH 2 has ten times more hydrogen ions than vinegar at pH 3. It has 100 000 times more than pure water at pH 7.</p>
      <p>Everyday liquids span almost the whole scale. Car battery acid sits around 0 to 1, stomach acid at 1.5 to 3.5, lemon juice near 2 and black coffee around 5. Human blood is held tightly between 7.35 and 7.45, surface seawater sits near 8.1, baking soda solution around 8.3 and household bleach near 12.5.</p>`,
    },
    {
      title: 'Cancelling out and reading colour',
      body: `<p>Mix an acid with a base and they undergo <span class="term" data-def="A reaction between an acid and a base that cancels their acidity and makes water and a salt.">neutralisation</span>. The acid ions and base ions combine back into plain water, leaving behind a dissolved salt.</p>
      <p>In a <span class="term" data-def="Slowly adding a measured base drop by drop to an acid (or vice versa) to find the exact point where they cancel out.">titration</span>, adding a measured base drop by drop barely nudges the pH at first. Right as the last drops of acid are used up, the pH leaps sharply upward.</p>
      <p>Colour-changing dyes called <span class="term" data-def="A dye that changes colour at different pH values, letting you see acidity by eye.">indicators</span> let you watch that jump by eye. Their molecules absorb different colours of light when they hold a proton versus when they let it go.</p>`,
    },
    {
      title: 'Why a 0.1 pH drop matters in the oceans',
      body: `<p>Because each step on the pH scale multiplies by ten, a small-looking shift hides a big chemical change. Since the start of the industrial revolution, Earth’s oceans have absorbed a substantial share of the carbon dioxide released by burning fossil fuels.</p>
      <p>Dissolved carbon dioxide reacts with water to form carbonic acid. That has lowered average surface seawater pH from about 8.2 to about 8.1.</p>
      <p>A drop of 0.1 looks tiny on paper, yet surface seawater already holds roughly 30 percent more hydrogen ions than it did two centuries ago. Those extra protons bind to carbonate ions that corals, oysters and microscopic plankton need to build calcium carbonate shells.</p>`,
    },
    {
      title: 'The ions and the log scale',
      deeper: true,
      body: `<p>Under the <span class="term" data-def="The 1923 definition describing acids as proton (H⁺) donors and bases as proton acceptors.">Brønsted–Lowry</span> definition, a bare proton (H<sup>+</sup>) in water attaches to H<sub>2</sub>O to form a <span class="term" data-def="A water molecule holding an extra proton (H₃O⁺), increased whenever an acid dissolves in water.">hydronium ion</span> (H<sub>3</sub>O<sup>+</sup>), while a base removes a proton from water to leave a <span class="term" data-def="A negatively charged oxygen-hydrogen ion (OH⁻) left behind when water loses a proton.">hydroxide ion</span> (OH<sup>−</sup>).</p>
      <p>Pure water self-ionises via 2 H<sub>2</sub>O ⇌ H<sub>3</sub>O<sup>+</sup> + OH<sup>−</sup>. At 25 °C, <em>K</em><sub>w</sub> = [H<sub>3</sub>O<sup>+</sup>][OH<sup>−</sup>] = 10<sup>−14</sup>, so pure water holds 10<sup>−7</sup> moles per litre of each ion. Because pH = −log<sub>10</sub>[H<sub>3</sub>O<sup>+</sup>], a 0.1 drop multiplies [H<sub>3</sub>O<sup>+</sup>] by 10<sup>0.1</sup> ≈ 1.26 — roughly 30 % more hydrogen ions. Indicators are weak acids whose protonated and deprotonated forms absorb different wavelengths of light.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Danish chemist Søren Sørensen introduced the pH scale in 1909 at the Carlsberg Laboratory in Copenhagen while working out how acidity controls enzymes during brewing. In 1923, Johannes Brønsted and Thomas Lowry independently defined acids as proton donors and bases as proton acceptors.</p>
      <p>In 1934, Arnold Beckman built the first practical glass-electrode pH meter for a colleague testing lemon juice, replacing slow indicator strips with an electrical voltage directly proportional to pH. Today, open-ocean monitoring stations measure both dissolved CO<sub>2</sub> and pH year after year, directly tracking ocean acidification in real time.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>No screen can draw 10<sup>14</sup> ions to scale, so the beaker shows an illustrative balance of H<sub>3</sub>O<sup>+</sup> and OH<sup>−</sup> particles while the bar chart beside it displays the exact powers of ten. The titration model assumes ideal dilute solutions at 25 °C, ignores carbon dioxide dissolving from room air, and covers only monoprotic acids (one H<sup>+</sup> per molecule) rather than multi-step acids such as citric or sulfuric acid.</p>`,
    },
  ],
  everyday: [
    'Antacid tablets contain mild bases, such as calcium carbonate, that neutralise excess stomach acid.',
    'Red cabbage juice is a natural indicator: it turns pink in vinegar, purple in water and blue-green in baking soda.',
    'Baking soda reacts with acidic buttermilk or lemon juice to release carbon dioxide bubbles that make pancakes rise.',
    'Even a 0.1 drop in ocean pH means about 30 percent more hydrogen ions because every unit on the pH scale is a factor of ten.',
  ],
  misconception: {
    wrong: 'A solution at pH 3 is only slightly more acidic than one at pH 5, and basic solutions contain no hydrogen ions at all.',
    right: 'Because every pH step is tenfold, pH 3 has 100 times more hydrogen ions than pH 5. And water’s balance means even strong bases still hold a tiny trace of hydrogen ions.',
  },
  relation: {
    formula: 'pH = −log<sub>10</sub>[H<sub>3</sub>O<sup>+</sup>], &ensp; [H<sub>3</sub>O<sup>+</sup>][OH<sup>−</sup>] = 10<sup>−14</sup>',
    meaning: 'Brackets denote concentration in moles per litre (M). At 25 °C, pH + pOH always equals 14.',
  },
  tryThis: [
    'Click “Lemon (2)” or drag the pH pointer from 7 to 2. Watch acid ions jump five powers of ten while base ions drop five.',
    'Click “Seawater (8.1)” and see how close pure water (7), blood (7.4) and seawater sit near the middle.',
    'Switch to “Titration” and drag “Base added” from 0 to 50 mL to watch pH leap steeply across 25.0 mL.',
    'Compare “Strong (HCl)” with “Weak (vinegar)” to see the flat buffer zone near pH 4.74 and the match point at pH 8.7.',
  ],
  predict: {
    question: 'A solution goes from pH 5 to pH 3. How many acid ions does it hold now, compared with before?',
    options: ['Only slightly more', 'About twice as many', 'About 100 times as many'],
    answer: 2,
    check: 'Move the “pH (scale mode)” slider from 5 to 3 and watch the “Acid ions (H₃O⁺)” readout.',
    explain: 'The readout jumps from 1.0 × 10⁻⁵ M to 1.0 × 10⁻³ M, which is 100 times more. Each pH step is a factor of ten, so two steps make ten times ten.',
  },
  quiz: [
    {
      q: 'Heartburn happens when stomach acid creeps up into your throat. Why does swallowing an antacid tablet help?',
      options: ['It adds acid to balance things out', 'It holds a base that cancels some acid', 'It dilutes the acid with extra water'],
      answer: 1,
      why: 'Antacids contain mild bases such as calcium carbonate. A base takes up hydrogen ions from the acid, so much of the acid is turned into water and a salt, and the pH rises.',
    },
    {
      q: 'Surface seawater has gone from about pH 8.2 to about pH 8.1. What does that small-looking change mean?',
      options: ['About 30 percent more hydrogen ions', 'About 1 percent more hydrogen ions', 'The ocean has turned into an acid'],
      answer: 0,
      why: 'Each pH step is a factor of ten, so even a 0.1 drop adds about 30 percent more hydrogen ions. Seawater is still above 7, so it is still basic, just less so than before.',
    },
    {
      q: 'Household bleach has a pH of about 12.5. Does it hold any hydrogen ions at all?',
      options: ['None at all, since it is a base', 'About the same as pure water', 'A tiny trace, far fewer than water'],
      answer: 2,
      why: 'Water molecules keep swapping a few protons, so every water solution holds some hydrogen ions. A strong base pushes their number far below that of pure water, but never down to zero.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 14 — Acid-Base Equilibria', url: 'https://openstax.org/books/chemistry-2e/pages/14-introduction' },
    { title: 'NOAA — What is Ocean Acidification?', url: 'https://oceanservice.noaa.gov/facts/acidification.html' },
    { title: 'OpenStax Biology 2e, ch. 2 — The Chemical Foundation of Life', url: 'https://openstax.org/books/biology-2e/pages/2-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 340,
      maxHeight: 470,
      label: 'Interactive pH scale with universal indicator, ion balance beaker and acid-base titration curve',
    });

    const rand = lab.rng(311);
    let mode = 'scale'; // 'scale' | 'titration'
    let pH = 7.0;
    let baseVol = 0; // mL of 0.10 M NaOH added to 25 mL of 0.10 M acid
    let acidType = 'strong'; // 'strong' | 'weak'
    let dropAnim = 0; // droplet animation timer when adding base

    // Geometry hit boxes updated on every draw for pointer dragging
    let rulerRect = { x: 0, y: 0, w: 1, h: 1 };
    let plotRect = { x: 0, y: 0, w: 1, h: 1 };

    // Diffusing ions inside the beaker (normalised coordinates 0..1)
    const IONS = 36;
    const ions = Array.from({ length: IONS }, () => ({
      x: rand.range(0.08, 0.92),
      y: rand.range(0.10, 0.90),
      vx: rand.range(-0.18, 0.18),
      vy: rand.range(-0.18, 0.18),
    }));

    const activePH = () => (mode === 'scale' ? pH : titrationPH(baseVol, acidType));

    // Controls (all remain visible so every control is always directly accessible)
    const modeChoice = lab.choice({
      label: 'Mode',
      options: [
        { value: 'scale', label: 'pH scale' },
        { value: 'titration', label: 'Titration' },
      ],
      value: mode,
      onChange: (v) => {
        mode = v;
        updateReadouts();
      },
    });

    const phSlider = lab.slider({
      label: 'pH (scale mode)',
      min: 0,
      max: 14,
      step: 0.1,
      value: pH,
      digits: 1,
      onInput: (v) => {
        pH = clamp(v, 0, 14);
        if (mode !== 'scale') { mode = 'scale'; modeChoice.value = 'scale'; }
        updateReadouts();
      },
    });

    const baseSlider = lab.slider({
      label: 'Base added (NaOH)',
      min: 0,
      max: 50,
      step: 0.5,
      value: baseVol,
      digits: 1,
      unit: 'mL',
      hint: 'Adding 0.10 M base to 25.0 mL of 0.10 M acid.',
      onInput: (v) => {
        if (v > baseVol) dropAnim = 1;
        baseVol = clamp(v, 0, 50);
        if (mode !== 'titration') { mode = 'titration'; modeChoice.value = 'titration'; }
        updateReadouts();
      },
    });

    const acidChoice = lab.choice({
      label: 'Titration acid',
      options: [
        { value: 'strong', label: 'Strong (HCl)' },
        { value: 'weak', label: 'Weak (vinegar)' },
      ],
      value: acidType,
      onChange: (v) => {
        acidType = v;
        if (mode !== 'titration') { mode = 'titration'; modeChoice.value = 'titration'; }
        updateReadouts();
      },
    });
    void acidChoice;

    lab.buttons([
      {
        label: '+1 mL base',
        kind: 'primary',
        onClick: () => {
          mode = 'titration';
          modeChoice.value = 'titration';
          const next = baseVol >= 49.5 ? 0 : Math.min(50, Math.round((baseVol + 1) * 2) / 2);
          baseVol = next;
          baseSlider.value = next;
          dropAnim = 1;
          updateReadouts();
        },
      },
      {
        label: 'Lemon (2)',
        onClick: () => {
          mode = 'scale';
          modeChoice.value = 'scale';
          pH = 2.0;
          phSlider.value = 2.0;
          updateReadouts();
        },
      },
      {
        label: 'Water (7)',
        onClick: () => {
          mode = 'scale';
          modeChoice.value = 'scale';
          pH = 7.0;
          phSlider.value = 7.0;
          updateReadouts();
        },
      },
      {
        label: 'Seawater (8.1)',
        onClick: () => {
          mode = 'scale';
          modeChoice.value = 'scale';
          pH = 8.1;
          phSlider.value = 8.1;
          updateReadouts();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'ph', label: 'pH' },
      { key: 'h', label: 'Acid ions (H₃O⁺)' },
      { key: 'oh', label: 'Base ions (OH⁻)' },
      { key: 'ind', label: 'Dye colour / match' },
    ]);

    const cap = lab.caption('Drag along the colour scale or move the pH slider. Every pH step multiplies hydrogen ions by ten.');

    function closestEveryday(val) {
      let best = EVERYDAY[0], dist = 99;
      for (const item of EVERYDAY) {
        const d = Math.abs(item.ph - val);
        if (d < dist) { dist = d; best = item; }
      }
      return dist <= 0.7 ? best.name : null;
    }

    function updateReadouts() {
      const cur = activePH();
      const nature = cur < 6.8 ? 'acidic' : cur > 7.2 ? 'basic' : 'neutral';
      out.set('ph', `${fmt(cur, 2)} (${nature})`);
      out.set('h', fmtConc(cur));
      out.set('oh', fmtConc(14 - cur));

      if (mode === 'scale') {
        const near = closestEveryday(cur);
        out.set('ind', near ? `${indicatorName(cur)} · ${near}` : indicatorName(cur));
        cap.set('Drag along the colour scale or adjust the pH slider. The beaker shows the balance of ions; the bars show exact powers of ten.');
      } else {
        let note = indicatorName(cur);
        if (Math.abs(baseVol - 25) <= 0.5) note += ' · match point';
        else if (acidType === 'weak' && baseVol >= 5 && baseVol <= 20) note += ' · buffer zone';
        else if (baseVol < 25) note += ' · excess acid';
        else note += ' · excess base';
        out.set('ind', note);
        cap.set('Adding 0.10 M base drop by drop to 25.0 mL of 0.10 M acid. Drag across the curve to watch the sudden jump at 25 mL.');
      }
    }

    // Pointer dragging on the pH ruler (scale mode) or titration curve (titration mode)
    lab.drag(view, {
      hit(x, y) {
        if (mode === 'scale') {
          if (x >= rulerRect.x - 16 && x <= rulerRect.x + rulerRect.w + 16 && y >= rulerRect.y - 24 && y <= rulerRect.y + rulerRect.h + 24) {
            return 'ruler';
          }
        } else {
          if (x >= plotRect.x - 14 && x <= plotRect.x + plotRect.w + 14 && y >= plotRect.y - 16 && y <= plotRect.y + plotRect.h + 16) {
            return 'curve';
          }
        }
        return null;
      },
      move(item, x) {
        if (item === 'ruler') {
          const val = clamp(((x - rulerRect.x) / rulerRect.w) * 14, 0, 14);
          pH = Math.round(val * 10) / 10;
          phSlider.value = pH;
          updateReadouts();
        } else if (item === 'curve') {
          const val = clamp(((x - plotRect.x) / plotRect.w) * 50, 0, 50);
          baseVol = Math.round(val * 2) / 2;
          baseSlider.value = baseVol;
          updateReadouts();
        }
      },
      // Keyboard: the pH pointer on the colour scale, or the current point on the titration curve.
      keys() {
        if (mode === 'scale') {
          return [{ item: 'ruler', x: rulerRect.x + (pH / 14) * rulerRect.w, y: rulerRect.y + rulerRect.h / 2, label: `pH pointer at ${fmt(pH, 1)} (left and right change the pH)` }];
        }
        const cur = titrationPH(baseVol, acidType);
        return [{
          item: 'curve',
          x: plotRect.x + (baseVol / 50) * plotRect.w,
          y: plotRect.y + plotRect.h - (cur / 14) * plotRect.h,
          label: `Titration point at ${fmt(baseVol, 1, 'mL')} of base (left and right change the amount)`,
        }];
      },
    });

    function drawScaleMode(ctx, w, h, c) {
      const narrow = w < 460;
      const pad = narrow ? 12 : 18;
      const cur = pH;

      // 1. Top: Universal indicator pH ruler (0 to 14)
      label(ctx, 'Indicator colour scale · pH 0 to 14 (drag pointer)', pad, 20, { color: c.muted, size: 11, weight: 600 });
      const barX = pad + 4;
      const barY = 30;
      const barW = w - (pad + 4) * 2;
      const barH = 20;
      rulerRect = { x: barX, y: barY, w: barW, h: barH };

      // Smooth universal indicator spectrum bar (physically meaningful indicator colour)
      const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      for (const [stopPH] of IND_STOPS) grad.addColorStop(stopPH / 14, indicatorRGB(stopPH, 0.92));
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 5);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Tick numbers 0..14
      const tickStep = narrow ? 2 : 1;
      for (let v = 0; v <= 14; v += tickStep) {
        const tx = barX + (v / 14) * barW;
        ctx.strokeStyle = c.muted;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(tx, barY + barH); ctx.lineTo(tx, barY + barH + 4); ctx.stroke();
        label(ctx, String(v), tx, barY + barH + 15, { color: c.muted, size: 11, align: 'center', font: 'mono' });
      }

      // Everyday reference pins on two tidy staggered rows with explicit spacing so labels never collide
      const pins = narrow
        ? [
            { ph: 0.5, text: 'Battery', row: 0, align: 'left' },
            { ph: 2.0, text: 'Lemon', row: 1, align: 'center' },
            { ph: 5.0, text: 'Coffee', row: 0, align: 'center' },
            { ph: 7.0, text: 'Water', row: 1, align: 'right' },
            { ph: 8.1, text: 'Seawater', row: 0, align: 'left' },
            { ph: 12.5, text: 'Bleach', row: 1, align: 'right' },
          ]
        : [
            { ph: 0.5, text: 'Battery acid', row: 0, align: 'left' },
            { ph: 2.0, text: 'Lemon / stomach', row: 1, align: 'center' },
            { ph: 5.0, text: 'Coffee', row: 0, align: 'center' },
            { ph: 7.0, text: 'Pure water', row: 1, align: 'right' },
            { ph: 7.4, text: 'Blood', row: 0, align: 'center' },
            { ph: 8.1, text: 'Seawater', row: 1, align: 'left' },
            { ph: 12.5, text: 'Bleach', row: 0, align: 'right' },
          ];

      for (const item of pins) {
        const ix = barX + (item.ph / 14) * barW;
        const py = barY + barH + 30 + item.row * 16;
        const active = Math.abs(item.ph - cur) <= 0.45;
        ctx.strokeStyle = active ? c.ink : c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(ix, barY + barH + 17); ctx.lineTo(ix, py - 9); ctx.stroke();
        const tx = item.align === 'right' ? ix - 3 : item.align === 'left' ? ix + 3 : ix;
        label(ctx, item.text, tx, py, {
          color: active ? c.ink : c.muted,
          size: 11,
          align: item.align,
          weight: active ? 700 : 500,
        });
      }

      // Draggable pH pointer needle
      const px = barX + (cur / 14) * barW;
      ctx.save();
      ctx.fillStyle = c.ink;
      ctx.beginPath();
      ctx.moveTo(px, barY - 2);
      ctx.lineTo(px - 6, barY - 10);
      ctx.lineTo(px + 6, barY - 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px, barY - 2); ctx.lineTo(px, barY + barH + 2); ctx.stroke();
      ctx.restore();

      // 2. Bottom area: Beaker (left) + True log10 concentration bars (right)
      const lowerTop = barY + barH + 64;
      const lowerH = Math.max(130, h - lowerTop - 16);
      const gap = narrow ? 14 : 24;
      const beakerW = Math.round((w - pad * 2 - gap) * (narrow ? 0.46 : 0.44));
      const chartX = pad + beakerW + gap;
      const chartW = w - chartX - pad;

      // Beaker
      const bx = pad + 8;
      const bw = beakerW - 16;
      const by = lowerTop + 14;
      const bh = lowerH - 32;
      const liqTop = by + bh * 0.16;
      const liqH = bh - (liqTop - by);

      label(ctx, 'Beaker + colour dye', pad, lowerTop + 4, { color: c.muted, size: 11, weight: 600 });

      // Solution fill tinted with universal indicator
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(bx + 2, liqTop, bw - 4, liqH - 2, [0, 0, 8, 8]);
      ctx.fillStyle = indicatorRGB(cur, c.dark ? 0.28 : 0.22);
      ctx.fill();
      ctx.restore();

      // Ion count split: smooth sigmoid mapping so pH 7 is 18:18, pH 5 is ~30:6, pH <= 3 is 35:1
      const fracH = 1 / (1 + Math.exp((cur - 7) * 0.85));
      const numH = clamp(Math.round(IONS * fracH), cur <= 13.5 ? 1 : 0, cur >= 0.5 ? IONS - 1 : IONS);

      ions.forEach((ion, idx) => {
        const isH = idx < numH;
        const ix = bx + 6 + ion.x * (bw - 12);
        const iy = liqTop + 8 + ion.y * (liqH - 16);
        ctx.beginPath();
        ctx.arc(ix, iy, narrow ? 4 : 4.6, 0, TAU);
        ctx.fillStyle = isH ? c.hot : c.cold;
        ctx.fill();
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Beaker glass walls (open top, subtle rounded bottom)
      ctx.save();
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx - 4, by);
      ctx.lineTo(bx, by + 4);
      ctx.lineTo(bx, by + bh - 8);
      ctx.quadraticCurveTo(bx, by + bh, bx + 8, by + bh);
      ctx.lineTo(bx + bw - 8, by + bh);
      ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw, by + bh - 8);
      ctx.lineTo(bx + bw, by + 4);
      ctx.lineTo(bx + bw + 4, by);
      ctx.stroke();
      ctx.restore();

      // Legend under beaker
      const legY = by + bh + 15;
      ctx.beginPath(); ctx.arc(bx + 4, legY - 3, 3.8, 0, TAU); ctx.fillStyle = c.hot; ctx.fill();
      label(ctx, narrow ? 'H₃O⁺' : 'Acid (H₃O⁺)', bx + 12, legY, { color: c.muted, size: 11 });
      const midLx = bx + (narrow ? 56 : 92);
      ctx.beginPath(); ctx.arc(midLx, legY - 3, 3.8, 0, TAU); ctx.fillStyle = c.cold; ctx.fill();
      label(ctx, narrow ? 'OH⁻' : 'Base (OH⁻)', midLx + 8, legY, { color: c.muted, size: 11 });

      // Right: Logarithmic concentration bars (exact 10^-14 to 10^0 M)
      label(ctx, narrow ? 'Real level (powers of 10)' : 'Real concentration (powers of 10, mol/L)', chartX, lowerTop + 4, { color: c.muted, size: 11, weight: 600 });

      const logLeft = chartX + 42;
      const logRight = chartX + chartW - 8;
      const logW = Math.max(40, logRight - logLeft);
      const logTop = lowerTop + 18;
      const logH = bh - 4;

      // Grid lines at 10^0, 10^-7, 10^-14
      for (const exp of [0, -7, -14]) {
        const yPos = logTop + ((-exp) / 14) * logH;
        ctx.strokeStyle = exp === -7 ? c.muted : c.rule;
        ctx.lineWidth = 1;
        ctx.setLineDash(exp === -7 ? [3, 3] : []);
        ctx.beginPath(); ctx.moveTo(logLeft, yPos + 0.5); ctx.lineTo(logRight, yPos + 0.5); ctx.stroke();
        ctx.setLineDash([]);
        label(ctx, `10${toSup(exp)}`, logLeft - 6, yPos + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      }

      // Two vertical bars from 10^-14 up to [H3O+] and [OH-]
      const barGap = Math.max(12, logW * 0.16);
      const colW = clamp((logW - barGap * 3) / 2, 22, 54);
      const hX = logLeft + logW * 0.5 - barGap * 0.5 - colW;
      const ohX = logLeft + logW * 0.5 + barGap * 0.5;

      const hFrac = clamp((14 - cur) / 14, 0, 1);
      const ohFrac = clamp(cur / 14, 0, 1);
      const hBarH = Math.max(2, hFrac * logH);
      const ohBarH = Math.max(2, ohFrac * logH);

      ctx.fillStyle = c.hot;
      ctx.fillRect(hX, logTop + logH - hBarH, colW, hBarH);
      ctx.fillStyle = c.cold;
      ctx.fillRect(ohX, logTop + logH - ohBarH, colW, ohBarH);

      // Bar labels
      label(ctx, narrow ? 'H₃O⁺' : 'Acid H₃O⁺', hX + colW / 2, logTop + logH + 15, { color: c.hot, size: 11, align: 'center', weight: 600 });
      label(ctx, narrow ? 'OH⁻' : 'Base OH⁻', ohX + colW / 2, logTop + logH + 15, { color: c.cold, size: 11, align: 'center', weight: 600 });
    }

    function drawTitrationMode(ctx, w, h, c) {
      const narrow = w < 480;
      const pad = narrow ? 12 : 18;
      const curPH = titrationPH(baseVol, acidType);

      // Left: Burette + Erlenmeyer flask; Right: Titration curve
      const gap = narrow ? 12 : 22;
      const leftW = Math.round((w - pad * 2 - gap) * (narrow ? 0.34 : 0.32));
      const rightX = pad + leftW + gap;
      const rightW = w - rightX - pad;

      // 1. Burette and flask
      const cx = pad + leftW / 2;
      label(ctx, 'Base (NaOH)', cx, 20, { color: c.muted, size: 11, align: 'center', weight: 600 });

      // Burette tube
      const burTop = 28;
      const burH = Math.round(h * 0.30);
      const burW = 14;
      const remainFrac = 1 - baseVol / 50;
      ctx.fillStyle = c.cold;
      ctx.globalAlpha = 0.25;
      ctx.fillRect(cx - burW / 2 + 1, burTop + burH * (1 - remainFrac), burW - 2, burH * remainFrac);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(cx - burW / 2, burTop, burW, burH);
      // Tapered tip
      ctx.beginPath();
      ctx.moveTo(cx - burW / 2, burTop + burH);
      ctx.lineTo(cx - 2.5, burTop + burH + 16);
      ctx.lineTo(cx + 2.5, burTop + burH + 16);
      ctx.lineTo(cx + burW / 2, burTop + burH);
      ctx.stroke();

      // Falling drop when base is added
      const flaskTop = burTop + burH + 34;
      const flaskH = Math.min(130, h - flaskTop - 36);
      if (dropAnim > 0) {
        const dropY = lerp(burTop + burH + 18, flaskTop + flaskH * 0.45, 1 - dropAnim);
        ctx.beginPath();
        ctx.arc(cx, dropY, 3, 0, TAU);
        ctx.fillStyle = c.cold;
        ctx.fill();
      }

      // Conical flask
      const neckW = 20;
      const baseHalf = clamp(leftW * 0.42, 26, 56);
      const neckH = flaskH * 0.28;
      const fillFrac = clamp(0.38 + (baseVol / 50) * 0.36, 0.38, 0.78);
      const liqY = flaskTop + flaskH - flaskH * fillFrac;
      const slopeFrac = clamp((liqY - (flaskTop + neckH)) / (flaskH - neckH), 0, 1);
      const liqHalf = lerp(neckW / 2, baseHalf, slopeFrac);

      // Liquid inside flask tinted with universal indicator
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - liqHalf + 1.5, liqY);
      ctx.lineTo(cx - baseHalf + 2, flaskTop + flaskH - 2);
      ctx.lineTo(cx + baseHalf - 2, flaskTop + flaskH - 2);
      ctx.lineTo(cx + liqHalf - 1.5, liqY);
      ctx.closePath();
      ctx.fillStyle = indicatorRGB(curPH, c.dark ? 0.55 : 0.48);
      ctx.fill();
      ctx.restore();

      // Flask outline
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - neckW / 2 - 3, flaskTop);
      ctx.lineTo(cx - neckW / 2, flaskTop + 4);
      ctx.lineTo(cx - neckW / 2, flaskTop + neckH);
      ctx.lineTo(cx - baseHalf, flaskTop + flaskH);
      ctx.lineTo(cx + baseHalf, flaskTop + flaskH);
      ctx.lineTo(cx + neckW / 2, flaskTop + neckH);
      ctx.lineTo(cx + neckW / 2, flaskTop + 4);
      ctx.lineTo(cx + neckW / 2 + 3, flaskTop);
      ctx.stroke();

      label(ctx, `pH ${fmt(curPH, 2)}`, cx, flaskTop + flaskH + 17, {
        color: c.ink,
        size: 12.5,
        align: 'center',
        font: 'mono',
        weight: 700,
      });
      label(ctx, acidType === 'strong' ? '25 mL strong acid' : '25 mL vinegar', cx, flaskTop + flaskH + 32, {
        color: c.muted,
        size: 11,
        align: 'center',
      });

      // 2. Titration curve plot
      const pX = rightX + 26;
      const pY = 30;
      const pW = rightW - 34;
      const pH = h - 68;
      plotRect = { x: pX, y: pY, w: pW, h: pH };

      label(ctx, `pH curve · ${acidType === 'strong' ? 'Strong acid (HCl)' : 'Weak acid (vinegar)'}`, pX, 20, {
        color: c.muted,
        size: 11,
        weight: 600,
      });

      const fullCurve = [];
      const tracedCurve = [];
      for (let i = 0; i <= 100; i++) {
        const v = (50 * i) / 100;
        const yVal = titrationPH(v, acidType);
        fullCurve.push([v, yVal]);
        if (v <= baseVol + 1e-6) tracedCurve.push([v, yVal]);
      }
      if (!tracedCurve.length || tracedCurve[tracedCurve.length - 1][0] < baseVol) {
        tracedCurve.push([baseVol, curPH]);
      }

      const { mx, my } = plot(ctx, {
        x: pX, y: pY, w: pW, h: pH,
        xmin: 0, xmax: 50, ymin: 0, ymax: 14,
        series: [
          { data: fullCurve, color: c.faint, width: 1.4, dash: [4, 4] },
          { data: tracedCurve, color: c.accent, width: 2.4 },
        ],
        xlabel: 'Base added (mL)',
        c,
        grid: 7,
      });

      // Y-axis pH labels (0, 7, 14) and X-axis volume labels (0, 25, 50)
      for (const yTick of [0, 7, 14]) {
        label(ctx, String(yTick), pX - 6, my(yTick) + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      }
      for (const xTick of [0, 25, 50]) {
        label(ctx, String(xTick), mx(xTick), pY + pH + 14, { color: c.muted, size: 11, align: 'center', font: 'mono' });
      }

      // Equivalence point guide at 25 mL
      const eqPH = titrationPH(25, acidType);
      const eqX = mx(25);
      const eqY = my(eqPH);
      ctx.save();
      ctx.strokeStyle = c.good;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(eqX, pY); ctx.lineTo(eqX, pY + pH); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(eqX, eqY, 4, 0, TAU);
      ctx.fillStyle = c.good;
      ctx.fill();
      label(ctx, `match pH ${fmt(eqPH, 1)}`, eqX + 6, eqY + 4, { color: c.good, size: 11, weight: 600 });

      // Half-equivalence buffer marker for weak acid
      if (acidType === 'weak') {
        const bx = mx(12.5), by = my(4.74);
        ctx.beginPath();
        ctx.arc(bx, by, 3.5, 0, TAU);
        ctx.fillStyle = c.muted;
        ctx.fill();
        label(ctx, 'buffer zone', bx, by - 8, { color: c.muted, size: 11, align: 'center' });
      }

      // Current point dot coloured with universal indicator
      const curX = mx(baseVol);
      const curY = my(curPH);
      ctx.beginPath();
      ctx.arc(curX, curY, 6, 0, TAU);
      ctx.fillStyle = indicatorRGB(curPH, 1);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = c.paper;
      ctx.stroke();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      if (mode === 'scale') drawScaleMode(ctx, w, h, c);
      else drawTitrationMode(ctx, w, h, c);
    }

    updateReadouts();
    view.onResize = () => draw();
    lab.on(window, 'themechange', () => draw());

    lab.loop((dt) => {
      const sp = lab.reducedMotion ? 0.15 : 1;
      for (const ion of ions) {
        ion.x += ion.vx * dt * sp;
        ion.y += ion.vy * dt * sp;
        if (ion.x < 0.06) { ion.x = 0.06; ion.vx = Math.abs(ion.vx); }
        else if (ion.x > 0.94) { ion.x = 0.94; ion.vx = -Math.abs(ion.vx); }
        if (ion.y < 0.08) { ion.y = 0.08; ion.vy = Math.abs(ion.vy); }
        else if (ion.y > 0.92) { ion.y = 0.92; ion.vy = -Math.abs(ion.vy); }
      }
      if (dropAnim > 0) dropAnim = Math.max(0, dropAnim - dt * 3.5);
      draw();
    });
  },
};
