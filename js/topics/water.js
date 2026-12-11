import { arrow, clamp, fmt, label, lerp, plot, TAU } from '../kit.js';

// Verified hydride boiling points (°C) from docs/curriculum.md
const GROUP16 = [
  { period: 2, formula: 'H₂O', bp: 100, shape: 'Bent (104.5°), strong H-bonds' },
  { period: 3, formula: 'H₂S', bp: -60, shape: 'Bent (92°), weak dipole' },
  { period: 4, formula: 'H₂Se', bp: -41, shape: 'Bent (91°), heavier cloud' },
  { period: 5, formula: 'H₂Te', bp: -2, shape: 'Bent (90°), heaviest cloud' },
];

const GROUP14 = [
  { period: 2, formula: 'CH₄', bp: -161.5, shape: 'Tetrahedral (109.5°), non-polar' },
  { period: 3, formula: 'SiH₄', bp: -112, shape: 'Tetrahedral, non-polar' },
  { period: 4, formula: 'GeH₄', bp: -88, shape: 'Tetrahedral, non-polar' },
  { period: 5, formula: 'SnH₄', bp: -52, shape: 'Tetrahedral, non-polar' },
];

const HALF_BEND = (104.5 / 2) * (Math.PI / 180);

function realWaterDensity(tempC) {
  if (tempC < 0) return 0.917 + clamp(-tempC, 0, 40) * 0.00014;
  if (tempC >= 100) return 0.0006;
  // Smooth approximation matching real liquid water: 0.9998 at 0 °C, 1.0000 at 4 °C, 0.9982 at 20 °C, 0.9584 at 100 °C
  if (tempC <= 4) return 0.99984 + 0.00016 * (1 - ((4 - tempC) / 4) ** 2);
  const u = (tempC - 4) / 96;
  return 1.0 - 0.0416 * (u ** 1.75);
}

export default {
  id: 'water',
  title: 'Molecules, polarity and water',
  field: 'chemistry',
  simple: [
    'A water molecule is bent like a boomerang, with a slightly negative side and a slightly positive side.',
    'Those opposite sides pull neighbouring molecules together into a shifting web of weak links called hydrogen bonds.',
    'That sticky web keeps water liquid at room temperature, calms coastal weather and makes frozen ice float.',
  ],
  sections: [
    {
      title: 'Why water is bent and lopsided',
      body: `<p>Watch raindrops cling to a window or ice cubes float in a glass. Both happen because of the shape of a single water molecule.</p>
      <p>Each water molecule has one oxygen atom joined to two hydrogen atoms. Instead of sitting in a straight line, the molecule bends at an angle of about 104.5 degrees, a little wider than the corner of a square.</p>
      <p>Oxygen pulls on the shared electrons much harder than hydrogen does. That uneven tug leaves the oxygen side slightly negative and the two hydrogen sides slightly positive.</p>
      <p>Because the molecule is bent, those pulls do not cancel out. Every water molecule ends up with two electrically opposite ends: a slightly negative oxygen end and a slightly positive hydrogen end. Chemists call a lopsided molecule like this a <span class="term" data-def="A molecule with a slightly positive end and a slightly negative end, because its atoms share electrons unevenly and its shape stops those pulls from cancelling.">polar molecule</span>.</p>`,
    },
    {
      title: 'Sticky links between neighbours',
      body: `<p>Because each water molecule is a polar molecule, neighbours attract one another. The slightly positive hydrogen of one molecule tugs on the slightly negative oxygen of the next. This electrical attraction is a <span class="term" data-def="A weak pull between a slightly positive hydrogen atom on one molecule and a slightly negative atom, such as oxygen, on a neighbour.">hydrogen bond</span>.</p>
      <p>One hydrogen bond is only about 5 to 10 percent as strong as the tight <span class="term" data-def="A strong chemical link formed when two atoms share electrons inside a molecule.">covalent bond</span> holding a water molecule together. Yet a glass of water holds trillions of hydrogen bonds that snap and reform every instant.</p>
      <p>That shifting web makes water far harder to boil than similar molecules. Water’s heavier chemical cousins all boil below freezing: hydrogen sulfide at −60 °C, hydrogen selenide at −41 °C and hydrogen telluride at about −2 °C. Without hydrogen bonds, water would boil near −80 °C and Earth’s oceans would be steam. Instead, water boils at 100 °C.</p>`,
    },
    {
      title: 'Why ice floats and salt dissolves',
      body: `<p>Hydrogen bonds give water four unusual traits that life depends on:</p>
      <ul>
        <li><strong>Ice floats</strong> — When water freezes, hydrogen bonds lock the molecules into open six-sided rings with empty space inside. Solid ice is about 8 percent less dense than liquid water. Ponds and polar seas therefore freeze from the top down instead of turning solid from the bottom up.</li>
        <li><strong>Oceans calm the climate</strong> — Warming water takes energy to speed molecules up and also to bend and break hydrogen bonds. This high <span class="term" data-def="The amount of heat needed to raise a substance’s temperature by one degree. Water’s hydrogen bonds let it soak up a lot of heat without warming fast.">heat capacity</span> lets oceans soak up summer heat and release it slowly in winter, moderating coastal climates.</li>
        <li><strong>Water beads into drops</strong> — Surface molecules have no neighbours above them, so they pull inward tightly. This <span class="term" data-def="The inward pull at a liquid’s surface that makes it act like a stretched skin.">surface tension</span> lets water form round drops and lets pond skaters walk across a stream.</li>
        <li><strong>Salt and sugar dissolve easily</strong> — Polar water molecules crowd around charged salt particles and polar sugar molecules, pulling them apart. Non-polar oils have no charged ends for water to grab, so oil stays separate.</li>
      </ul>`,
    },
    {
      title: 'Why water bends, and the boiling-point trend',
      deeper: true,
      body: `<p>In H<sub>2</sub>O, oxygen shares two electron pairs with hydrogen and also carries two unshared “lone pairs” of outer electrons. All four electron pairs repel one another — a rule called <span class="term" data-def="Valence-shell electron-pair repulsion: electron pairs around an atom push apart as far as possible, setting a molecule’s shape.">VSEPR</span> (valence-shell electron-pair repulsion) — pushing the two hydrogens to about 104.5°. Straight carbon dioxide (O=C=O) has no lone pairs on carbon, so its opposing pulls cancel out.</p>
      <p>Oxygen’s electronegativity is 3.44 versus hydrogen’s 2.20, giving oxygen a partial negative charge (δ−) and each hydrogen a partial positive charge (δ+). In bent water those pulls add up into an electric <span class="term" data-def="A pair of opposite electric charges separated by a small distance, such as the positive and negative ends of a polar molecule.">dipole</span>. That polarity lets water pull apart charged ions such as Na<sup>+</sup> and Cl<sup>−</sup> in table salt while excluding non-polar oils (“like dissolves like”).</p>
      <p>The boiling-point chart compares two periodic-table families. Group 14 hydrides (CH<sub>4</sub> at −161.5 °C, SiH<sub>4</sub> at −112 °C, GeH<sub>4</sub> at −88 °C, SnH<sub>4</sub> at −52 °C) are symmetric and non-polar, boiling higher as they get heavier. Group 16 hydrides follow the same trend from H<sub>2</sub>Te (−2 °C) down to H<sub>2</sub>Se (−41 °C) and H<sub>2</sub>S (−60 °C), predicting H<sub>2</sub>O near −80 °C rather than 100 °C.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1920 Wendell Latimer and Worth Rodebush proposed the hydrogen bond to explain why water, ammonia and hydrogen fluoride behave so differently from heavier cousins in the same columns of the periodic table. X-ray studies in the 1920s by William Henry Bragg and William Barnes revealed the open, tetrahedral arrangement of oxygen atoms in ice.</p>
      <p>In 1933 John Desmond Bernal and Ralph Fowler worked out how the hydrogens sit in that lattice and used X-ray patterns of liquid water to show that the liquid keeps a broken, constantly rearranging version of the same network. Today neutron scattering and ultrafast infrared lasers track individual hydrogen bonds in liquid water forming, stretching and snapping every few picoseconds.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The particle simulation lives in two flat dimensions, where frozen water forms a flat hexagonal ring lattice with up to three hydrogen bonds per interior molecule rather than three-dimensional ice’s tetrahedral four-neighbour network. Real molecules tumble and swap hydrogen bonds trillions of times a second rather than at slow, watchable speeds. The density readout reports real three-dimensional water values so the numbers stay accurate while the 2-D chamber illustrates the open-lattice expansion visually.</p>`,
    },
  ],
  everyday: [
    'Ice cubes float in a glass — and a frozen lake shelters fish underneath — because frozen water’s open rings are about 8 percent less dense than liquid water.',
    'A full water bottle left in a freezer can crack as the expanding ice pushes outward.',
    'Coastal cities have milder summers and winters than inland towns at the same latitude because oceans soak up and release huge amounts of heat.',
    'Salad dressing separates into oil and vinegar because polar water molecules stick together and squeeze non-polar oil out.',
  ],
  misconception: {
    wrong: 'Boiling water breaks the water molecules themselves into hydrogen and oxygen gas.',
    right: 'Boiling only breaks the weaker hydrogen bonds between neighbouring water molecules; each H₂O molecule stays intact as steam.',
  },
  relation: {
    formula: '<i>ρ</i><sub>ice</sub> ≈ 0.917 g/cm³ &nbsp;&lt;&nbsp; <i>ρ</i><sub>water (4 °C)</sub> ≈ 1.000 g/cm³',
    meaning: 'Liquid water reaches its highest density near 4 °C as the open ice lattice collapses into tighter packing; freezing expands the volume by about 9 percent.',
  },
  tryThis: [
    'Click “Ice (−10 °C)” and watch the water molecules lock into open six-sided rings while the level gauge rises.',
    'Click “Room (20 °C)”. The rings collapse into a denser, shifting crowd whose hydrogen bonds keep breaking and reforming.',
    'Click “Steam (110 °C)” or drag Temperature past 100 °C. Hydrogen bonds drop near zero as molecules fly freely.',
    'At 20 °C, check the boiling-point chart: water (H₂O) is the only one of the eight molecules that stays liquid.',
  ],
  predict: {
    question: 'You cool liquid water below 0 °C so it freezes into ice. What happens to the space the water takes up?',
    options: ['It shrinks, so the level drops', 'It grows, so the level rises', 'It stays the same, so the level holds'],
    answer: 1,
    check: 'Click “Ice (−10 °C)”, then watch the level gauge beside the molecules and the Water density readout.',
    explain: 'Hydrogen bonds lock the molecules into open six-sided rings with empty space inside. The ice takes up more room, so its density drops to about 0.92 g/cm³ and it floats on liquid water.',
  },
  quiz: [
    {
      q: 'Ice cubes bob at the top of a glass of water instead of sinking. Why?',
      options: ['Air bubbles trapped inside the ice hold it up', 'Its molecules lock into open rings with gaps', 'Solids always float on top of liquids'],
      answer: 1,
      why: 'When water freezes, hydrogen bonds hold the molecules in open six-sided rings with empty space inside. Ice is therefore less dense than liquid water, so it floats even when it has no bubbles.',
    },
    {
      q: 'A pan of water reaches a rolling boil and big bubbles rise. What is inside those bubbles?',
      options: ['Air that was dissolved in the water', 'Hydrogen and oxygen gas from split molecules', 'Whole water molecules that broke free as steam'],
      answer: 2,
      why: 'Boiling breaks only the weak hydrogen bonds between neighbouring molecules. Each H₂O molecule stays whole and escapes as steam. Splitting the molecules into hydrogen and oxygen needs far more energy than boiling does.',
    },
    {
      q: 'You shake oil and vinegar together for a salad, but they soon separate again. Why?',
      options: ['Water molecules cling together and leave the oil out', 'Oil molecules are too big to fit between water molecules', 'Oil and water push each other away like two magnets'],
      answer: 0,
      why: 'Vinegar is mostly water. Polar water molecules pull on each other through hydrogen bonds. Non-polar oil has no charged ends for water to grab, so the water holds together and the oil gathers in its own layer.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 10 — Liquids and solids', url: 'https://openstax.org/books/chemistry-2e/pages/10-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 7 — Chemical bonding and molecular geometry', url: 'https://openstax.org/books/chemistry-2e/pages/7-introduction' },
    { title: 'OpenStax Biology 2e, ch. 2 — Chemical foundation of life', url: 'https://openstax.org/books/biology-2e/pages/2-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 310,
      maxHeight: 540,
      label: 'Hydride boiling-point chart and interactive 2-D water molecule hydrogen-bonding simulation',
    });

    const rand = lab.rng(91);
    let tempC = 20;
    let viewMode = 'both';
    let showHBonds = true;
    let showDipoles = true;
    let selectedMol = 'H₂O';

    // Simulation world (normalised 2-D chamber coordinates: x in [0, WX], y in [0, WY], y=0 is bottom)
    const WX = 10.4;
    const WY = 9.0;
    const N = 24;

    // Build 24 exact regular honeycomb sites (6 staggered rows of 2 A-B pairs = 6 open hexagonal rings)
    // so every interior molecule has 3 neighbours at exact bond distance d = 1.44.
    const hx = new Float64Array(N);
    const hy = new Float64Array(N);
    const hTheta = new Float64Array(N);
    const deg = Math.PI / 180;
    const dHex = 1.44;
    const dyHex = dHex * Math.sqrt(3) * 0.5;
    {
      let idx = 0;
      for (let row = 0; row < 6; row++) {
        const rowShift = (row % 2) * 1.5 * dHex;
        for (let col = 0; col < 2; col++) {
          const ax = col * 3 * dHex + rowShift;
          const ay = row * dyHex;
          // Sublattice A: neighbours at 0°, 120°, 240°
          hx[idx] = ax;
          hy[idx] = ay;
          hTheta[idx] = 60 * deg;
          idx++;
          // Sublattice B: neighbours at 180°, 300°, 60°
          hx[idx] = ax + dHex;
          hy[idx] = ay;
          hTheta[idx] = 112.25 * deg;
          idx++;
        }
      }
      // Recenter lattice cleanly inside the chamber
      let minX = Infinity, maxX = -Infinity, minY = Infinity;
      for (let i = 0; i < N; i++) {
        if (hx[i] < minX) minX = hx[i];
        if (hx[i] > maxX) maxX = hx[i];
        if (hy[i] < minY) minY = hy[i];
      }
      const shiftX = WX * 0.5 - (minX + maxX) * 0.5;
      const shiftY = 0.85 - minY;
      for (let i = 0; i < N; i++) {
        hx[i] += shiftX;
        hy[i] += shiftY;
      }
    }

    const x = new Float64Array(N);
    const y = new Float64Array(N);
    const vx = new Float64Array(N);
    const vy = new Float64Array(N);
    const theta = new Float64Array(N);
    const omega = new Float64Array(N);
    let draggedIdx = -1;
    let avgHBonds = 0;
    let currentBonds = [];

    function initParticles() {
      for (let i = 0; i < N; i++) {
        x[i] = hx[i] + rand.range(-0.2, 0.2);
        y[i] = hy[i] * 0.88 + rand.range(-0.15, 0.15);
        theta[i] = hTheta[i] + rand.range(-0.6, 0.6);
        vx[i] = rand.gauss() * 0.4;
        vy[i] = rand.gauss() * 0.4;
        omega[i] = rand.gauss() * 0.8;
      }
    }

    function hPos(i, side) {
      const rOH = 0.44;
      const a = theta[i] + side * HALF_BEND;
      return { x: x[i] + Math.cos(a) * rOH, y: y[i] + Math.sin(a) * rOH };
    }

    function computeHBonds() {
      const bonds = [];
      const maxHO = 1.38;
      const maxHO2 = maxHO * maxHO;
      for (let i = 0; i < N; i++) {
        for (const side of [-1, 1]) {
          const h = hPos(i, side);
          const ohx = h.x - x[i], ohy = h.y - y[i];
          const ohLen = Math.hypot(ohx, ohy) || 1;
          let bestJ = -1;
          let bestD2 = maxHO2;
          for (let j = 0; j < N; j++) {
            if (j === i) continue;
            const dx = x[j] - h.x;
            const dy = y[j] - h.y;
            const d2 = dx * dx + dy * dy;
            if (d2 > bestD2 || d2 < 0.18) continue;
            // O_i - H_i must point roughly toward O_j (linear H-bond)
            const d = Math.sqrt(d2);
            const cosAlign = (ohx * dx + ohy * dy) / (ohLen * d);
            if (cosAlign < 0.62) continue;
            // Incoming vector should arrive toward O_j's lone-pair side (away from O_j's bisector)
            const inX = (h.x - x[j]) / d;
            const inY = (h.y - y[j]) / d;
            const bjX = Math.cos(theta[j]);
            const bjY = Math.sin(theta[j]);
            if (inX * bjX + inY * bjY > 0.55) continue;
            bestD2 = d2;
            bestJ = j;
          }
          if (bestJ >= 0) {
            bonds.push({ from: i, to: bestJ, hx: h.x, hy: h.y });
          }
        }
      }
      return bonds;
    }

    function stepSim(dt) {
      const frozen = tempC < 0;
      const gas = tempC >= 100;
      // Target liquid waterline height: ice ~7.0, cold liquid ~6.15 (~9-11% denser), warm liquid ~6.45, gas full box WY
      const ceiling = frozen ? 7.35 : gas ? WY - 0.55 : lerp(6.2, 6.65, clamp(tempC / 100, 0, 1));
      const targetSpeed = frozen
        ? 0.25 + clamp((tempC + 20) / 20, 0, 1) * 0.25
        : gas
          ? 2.8 + (tempC - 100) * 0.04
          : 0.75 + (tempC / 100) * 1.45;

      const fx = new Float64Array(N);
      const fy = new Float64Array(N);
      const torq = new Float64Array(N);

      // Pairwise O-O soft repulsion + dipole-guided attraction
      const rMin = 1.18;
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = x[i] - x[j];
          const dy = y[i] - y[j];
          const d2 = dx * dx + dy * dy;
          if (d2 > 5.2 || d2 < 1e-6) continue;
          const d = Math.sqrt(d2);
          const nx = dx / d, ny = dy / d;

          if (d < rMin) {
            const rep = 38 * (rMin - d);
            fx[i] += nx * rep; fy[i] += ny * rep;
            fx[j] -= nx * rep; fy[j] -= ny * rep;
          } else if (!frozen && !gas && d < 2.2) {
            // Weak cohesive pull in liquid phase (stronger near 0 °C, weaker near 100 °C)
            const coh = 2.6 * (1 - tempC / 125) * (1 - (d - rMin) / 1.05);
            fx[i] -= nx * coh; fy[i] -= ny * coh;
            fx[j] += nx * coh; fy[j] += ny * coh;
          }
        }
      }

      // Gentle dipole torque in liquid so H atoms prefer pointing toward nearby O atoms
      if (!frozen && !gas) {
        for (let i = 0; i < N; i++) {
          for (const side of [-1, 1]) {
            const h = hPos(i, side);
            const armX = h.x - x[i], armY = h.y - y[i];
            for (let j = 0; j < N; j++) {
              if (j === i) continue;
              const dx = x[j] - h.x, dy = y[j] - h.y;
              const d2 = dx * dx + dy * dy;
              if (d2 > 2.3 || d2 < 0.25) continue;
              const d = Math.sqrt(d2);
              const pull = 3.2 * (1 - tempC / 130) / d;
              const fxH = (dx / d) * pull, fyH = (dy / d) * pull;
              torq[i] += armX * fyH - armY * fxH;
            }
          }
        }
      }

      for (let i = 0; i < N; i++) {
        if (i === draggedIdx) {
          vx[i] = 0; vy[i] = 0; omega[i] = 0;
          continue;
        }
        if (frozen) {
          // Open hexagonal ice lattice restoring potential
          fx[i] += (hx[i] - x[i]) * 26;
          fy[i] += (hy[i] - y[i]) * 26;
          let dTh = ((hTheta[i] - theta[i] + Math.PI * 3) % TAU) - Math.PI;
          torq[i] += dTh * 24;
          // Small thermal jitter
          const jAmp = 1.8 + clamp((tempC + 20) / 20, 0, 1) * 2.2;
          fx[i] += rand.gauss() * jAmp;
          fy[i] += rand.gauss() * jAmp;
          torq[i] += rand.gauss() * jAmp * 0.6;
          vx[i] *= 0.88;
          vy[i] *= 0.88;
          omega[i] *= 0.85;
        } else {
          // Liquid or gas: gravity settles liquid below ceiling; gas fills box
          if (!gas) {
            fy[i] -= 1.8;
            if (y[i] > ceiling) fy[i] -= (y[i] - ceiling) * 18;
          }
          // Gentle random thermal kicks
          const kick = targetSpeed * 2.4;
          fx[i] += rand.gauss() * kick;
          fy[i] += rand.gauss() * kick;
          torq[i] += rand.gauss() * (gas ? 5.5 : 3.0);
        }

        vx[i] = clamp(vx[i] + fx[i] * dt, -6, 6);
        vy[i] = clamp(vy[i] + fy[i] * dt, -6, 6);
        omega[i] = clamp(omega[i] + torq[i] * dt, -7, 7);

        // Soft thermostat toward targetSpeed in liquid/gas
        if (!frozen) {
          const sp = Math.hypot(vx[i], vy[i]) + 1e-4;
          const damp = lerp(1, targetSpeed / sp, 0.08);
          vx[i] *= damp;
          vy[i] *= damp;
          omega[i] *= 0.94;
        }

        x[i] += vx[i] * dt;
        y[i] += vy[i] * dt;
        theta[i] = (theta[i] + omega[i] * dt) % TAU;

        if (x[i] < 0.65) { x[i] = 0.65; vx[i] = Math.abs(vx[i]); }
        if (x[i] > WX - 0.65) { x[i] = WX - 0.65; vx[i] = -Math.abs(vx[i]); }
        if (y[i] < 0.65) { y[i] = 0.65; vy[i] = Math.abs(vy[i]); }
        if (y[i] > WY - 0.65) { y[i] = WY - 0.65; vy[i] = -Math.abs(vy[i]); }
      }
    }

    const tempSlider = lab.slider({
      label: 'Temperature',
      min: -20,
      max: 120,
      step: 1,
      value: tempC,
      unit: '°C',
      digits: 0,
      hint: '0 °C melts ice; 100 °C boils water.',
      onInput: (v) => { tempC = v; syncReadouts(); draw(); },
    });

    lab.choice({
      label: 'View',
      value: viewMode,
      options: [
        { value: 'chart', label: 'Boiling points' },
        { value: 'sim', label: 'Molecules' },
        { value: 'both', label: 'Side by side' },
      ],
      onChange: (v) => { viewMode = v; draw(); },
    });

    lab.toggle({
      label: 'Show hydrogen bonds',
      value: showHBonds,
      onChange: (v) => { showHBonds = v; draw(); },
    });

    lab.toggle({
      label: 'Show + and − ends',
      value: showDipoles,
      onChange: (v) => { showDipoles = v; draw(); },
    });

    lab.buttons([
      { label: 'Ice (−10 °C)', onClick: () => tempSlider.set(-10) },
      { label: 'Densest (4 °C)', onClick: () => tempSlider.set(4) },
      { label: 'Room (20 °C)', kind: 'primary', onClick: () => tempSlider.set(20) },
      { label: 'Steam (110 °C)', onClick: () => tempSlider.set(110) },
    ]);

    const out = lab.readouts([
      { key: 'phase', label: 'State of water' },
      { key: 'density', label: 'Water density' },
      { key: 'hbonds', label: 'Hydrogen bonds / molecule' },
      { key: 'anomaly', label: 'Boiling point vs H₂S' },
    ]);

    const caption = lab.caption('');

    function syncReadouts() {
      const phase = tempC < 0 ? 'Ice (open rings)' : tempC >= 100 ? 'Steam (gas)' : 'Liquid water';
      const dens = realWaterDensity(tempC);
      out.set('phase', phase);
      out.set('density', tempC >= 100 ? '~0.0006 g/cm³' : `${fmt(dens, 3, 'g/cm³')}`);
      out.set('hbonds', `${fmt(avgHBonds, 1)} (2-D model)`);
      out.set('anomaly', '100 °C vs −60 °C (+160 °C)');

      if (tempC < 0) {
        caption.set('Below 0 °C: hydrogen bonds lock water into open six-sided rings, making ice about 8 % less dense than liquid water.');
      } else if (tempC >= 100) {
        caption.set('Above 100 °C: fast motion breaks the hydrogen bonds and intact water molecules fly apart as steam.');
      } else {
        caption.set(`At ${Math.round(tempC)} °C: water (H₂O) is the only molecule on the chart still liquid. Drag any molecule to break and reform its bonds.`);
      }
    }

    // Regions helper for responsive layout (side-by-side on wide screens, single pane on narrow screens)
    function regions() {
      const { w, h } = view;
      const effectiveMode = (viewMode === 'both' && w < 540) ? 'sim' : viewMode;
      const pad = 12;
      if (effectiveMode === 'both') {
        const splitX = Math.round(w * 0.47);
        return {
          mode: 'both',
          chart: { x: pad, y: pad, w: splitX - pad - 10, h: h - pad * 2 },
          sim: { x: splitX + 10, y: pad, w: w - splitX - pad - 10, h: h - pad * 2 },
        };
      }
      if (effectiveMode === 'chart') {
        return { mode: 'chart', chart: { x: pad, y: pad, w: w - pad * 2, h: h - pad * 2 }, sim: null };
      }
      return { mode: 'sim', chart: null, sim: { x: pad, y: pad, w: w - pad * 2, h: h - pad * 2 } };
    }

    function simBox(rect) {
      const topPad = 22;
      const rightPad = 42; // room for liquid level / density gauge
      const availW = rect.w - rightPad - 4;
      const availH = rect.h - topPad - 16;
      const s = Math.min(availW / WX, availH / WY);
      const bw = WX * s;
      const bh = WY * s;
      const ox = rect.x + (availW - bw) * 0.5;
      const oy = rect.y + topPad + (availH - bh) * 0.5;
      return { ox, oy, bw, bh, s };
    }

    function worldToScreen(wx, wy, box) {
      return { x: box.ox + wx * box.s, y: box.oy + (WY - wy) * box.s };
    }

    function screenToWorld(px, py, box) {
      return { x: (px - box.ox) / box.s, y: WY - (py - box.oy) / box.s };
    }

    // Store chart point screen positions for click selection
    let chartHits = [];

    lab.drag(view, {
      hit(px, py) {
        const reg = regions();
        if (reg.sim) {
          const box = simBox(reg.sim);
          let best = -1, bestD = 26;
          for (let i = 0; i < N; i++) {
            const p = worldToScreen(x[i], y[i], box);
            const d = Math.hypot(px - p.x, py - p.y);
            if (d < bestD) { bestD = d; best = i; }
          }
          if (best >= 0) {
            draggedIdx = best;
            return { type: 'mol', idx: best };
          }
        }
        if (reg.chart) {
          for (const h of chartHits) {
            if (Math.hypot(px - h.x, py - h.y) <= 22) {
              selectedMol = h.formula;
              draw();
              return { type: 'chart', formula: h.formula };
            }
          }
        }
        return null;
      },
      move(item, px, py) {
        if (item.type !== 'mol') return;
        const reg = regions();
        if (!reg.sim) return;
        const box = simBox(reg.sim);
        const wPos = screenToWorld(px, py, box);
        x[item.idx] = clamp(wPos.x, 0.7, WX - 0.7);
        y[item.idx] = clamp(wPos.y, 0.7, WY - 0.7);
        draw();
      },
      end() {
        draggedIdx = -1;
      },
      keys() {
        const reg = regions();
        if (!reg.sim) return [];
        const box = simBox(reg.sim);
        return Array.from({ length: N }, (_, i) => {
          const p = worldToScreen(x[i], y[i], box);
          return { item: { type: 'mol', idx: i }, x: p.x, y: p.y, label: `Water molecule ${i + 1}` };
        });
      },
    });

    function drawChart(ctx, c, rect) {
      chartHits = [];
      const padL = 44;
      const padR = 14;
      const padT = 40;
      const padB = 34;
      const px = rect.x + padL;
      const py = rect.y + padT;
      const pw = Math.max(80, rect.w - padL - padR);
      const ph = Math.max(100, rect.h - padT - padB);

      label(ctx, 'Boiling points: water breaks the trend', rect.x + 2, rect.y + 13, {
        color: c.ink, size: 12, weight: 600,
      });
      const selItem = [...GROUP16, ...GROUP14].find((d) => d.formula === selectedMol) || GROUP16[0];
      const selState = tempC >= selItem.bp ? 'gas' : (selItem.formula === 'H₂O' && tempC < 0 ? 'solid' : 'liquid/solid');
      label(ctx, `${selItem.formula}: ${selItem.bp} °C (${selState} at ${Math.round(tempC)} °C)`, rect.x + 2, rect.y + 28, {
        color: c.muted, size: 11,
      });

      const { mx, my } = plot(ctx, {
        x: px, y: py, w: pw, h: ph,
        xmin: 1.7, xmax: 5.3,
        ymin: -180, ymax: 125,
        grid: 5,
        c,
        series: [
          // Extrapolated Group 16 line without hydrogen bonding (H₂O would be around -80 °C)
          { data: [[2, -80], [3, -60]], color: c.muted, width: 1.5, dash: [4, 4] },
          // Group 14 non-polar hydrides
          { data: GROUP14.map((d) => [d.period, d.bp]), color: c.muted, width: 2 },
          // Group 16 hydrides (with H₂O jump!)
          { data: GROUP16.map((d) => [d.period, d.bp]), color: c.accent, width: 2.4 },
        ],
      });

      // Y-axis tick labels (°C)
      for (const t of [-150, -100, -50, 0, 50, 100]) {
        const yy = my(t);
        label(ctx, `${t}°`, px - 6, yy + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      }
      // X-axis periodic-table row labels
      for (const p of [2, 3, 4, 5]) {
        label(ctx, `Row ${p}`, mx(p), py + ph + 15, { color: c.muted, size: 11, align: 'center', font: 'mono' });
      }
      label(ctx, 'Periodic-table row (heavier →)', px + pw, py + ph + 28, { color: c.faint, size: 11, align: 'right' });

      // Live current temperature horizontal line
      const yT = my(clamp(tempC, -180, 125));
      ctx.save();
      ctx.strokeStyle = tempC < 0 ? c.cold : tempC >= 100 ? c.hot : c.good;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(px, yT);
      ctx.lineTo(px + pw, yT);
      ctx.stroke();
      ctx.restore();
      label(ctx, `Now: ${Math.round(tempC)} °C`, px + pw - 2, yT - 5, {
        color: tempC < 0 ? c.cold : tempC >= 100 ? c.hot : c.good, size: 11, align: 'right', font: 'mono', weight: 600,
      });

      // Highlight the ~180 °C hydrogen-bond jump at Period 2
      const x2 = mx(2);
      arrow(ctx, x2, my(-74), x2, my(92), { color: c.accent, width: 1.8, head: 7 });
      // Expected point without H-bonds
      ctx.beginPath();
      ctx.arc(x2, my(-80), 4, 0, TAU);
      ctx.fillStyle = c.panel;
      ctx.fill();
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      label(ctx, 'Expected (~−80 °C)', x2 + 8, my(-80) + 4, { color: c.muted, size: 11 });
      label(ctx, '+180 °C from H-bonds', mx(2.45), my(62), { color: c.accent, size: 11, weight: 600 });

      // Draw data points and labels
      for (const list of [GROUP14, GROUP16]) {
        const is16 = list === GROUP16;
        for (const d of list) {
          const sx = mx(d.period), sy = my(d.bp);
          const isSel = selectedMol === d.formula;
          ctx.beginPath();
          ctx.arc(sx, sy, isSel ? 6 : 4.5, 0, TAU);
          ctx.fillStyle = is16 ? c.accent : c.muted;
          ctx.fill();
          ctx.strokeStyle = isSel ? c.ink : c.panel;
          ctx.lineWidth = isSel ? 2 : 1.2;
          ctx.stroke();

          chartHits.push({ x: sx, y: sy, formula: d.formula });

          // Position text cleanly so labels never collide
          const dy = d.formula === 'H₂O' ? -10 : is16 ? -9 : 14;
          const dx = d.formula === 'H₂O' ? 6 : 0;
          label(ctx, d.formula, sx + dx, sy + dy, {
            color: is16 ? c.ink : c.muted, size: 11, align: d.formula === 'H₂O' ? 'left' : 'center', weight: d.formula === 'H₂O' ? 700 : 500, font: 'mono',
          });
        }
      }
    }

    function drawSim(ctx, c, rect) {
      const box = simBox(rect);
      const frozen = tempC < 0;
      const gas = tempC >= 100;

      label(ctx, frozen ? 'Ice · open six-sided rings' : gas ? 'Steam · bonds broken' : 'Liquid water · shifting bonds', box.ox, rect.y + 13, {
        color: c.ink, size: 12, weight: 600,
      });

      // Chamber box
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(box.ox + 0.5, box.oy + 0.5, box.bw, box.bh);

      // Subtle condensed-phase level indicator (shows ~9% volume rise on freezing!)
      if (!gas) {
        const levelY = frozen ? 7.35 : lerp(6.2, 6.65, clamp(tempC / 100, 0, 1));
        const sy = worldToScreen(0, levelY, box).y;
        ctx.save();
        ctx.strokeStyle = frozen ? c.cold : c.accent;
        ctx.globalAlpha = 0.45;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(box.ox, sy);
        ctx.lineTo(box.ox + box.bw, sy);
        ctx.stroke();
        ctx.restore();

        // Compact volume/density side gauge
        const gx = box.ox + box.bw + 10;
        const gTop = worldToScreen(0, 7.35, box).y;
        const gLiq = worldToScreen(0, 6.2, box).y;
        const gBot = box.oy + box.bh;
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = c.rule;
        ctx.fillRect(gx, gTop, 10, gBot - gTop);
        ctx.strokeRect(gx + 0.5, gTop + 0.5, 10, gBot - gTop);
        ctx.fillStyle = frozen ? c.cold : c.accent;
        ctx.globalAlpha = 0.65;
        ctx.fillRect(gx + 1, sy, 8, gBot - sy);
        ctx.globalAlpha = 1;
        label(ctx, 'Ice', gx + 14, gTop + 4, { color: frozen ? c.cold : c.faint, size: 11 });
        label(ctx, '4°C', gx + 14, gLiq + 4, { color: !frozen ? c.accent : c.faint, size: 11 });
      }

      // Draw dashed hydrogen bonds first (under molecules)
      if (showHBonds) {
        ctx.save();
        ctx.strokeStyle = c.cold;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([3, 3]);
        for (const b of currentBonds) {
          const p1 = worldToScreen(b.hx, b.hy, box);
          const p2 = worldToScreen(x[b.to], y[b.to], box);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw every V-shaped H₂O molecule (104.5° bend)
      const rO = clamp(box.s * 0.27, 6.5, 11.5);
      const rH = rO * 0.56;
      for (let i = 0; i < N; i++) {
        const pO = worldToScreen(x[i], y[i], box);
        const h1 = hPos(i, -1);
        const h2 = hPos(i, 1);
        const p1 = worldToScreen(h1.x, h1.y, box);
        const p2 = worldToScreen(h2.x, h2.y, box);

        // Covalent O-H sticks
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = Math.max(1.8, rO * 0.22);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(pO.x, pO.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        // Oxygen atom (slightly negative δ−)
        ctx.beginPath();
        ctx.arc(pO.x, pO.y, rO, 0, TAU);
        ctx.fillStyle = c.hot;
        ctx.fill();
        ctx.strokeStyle = i === draggedIdx ? c.ink : c.panel;
        ctx.lineWidth = i === draggedIdx ? 2 : 1;
        ctx.stroke();

        // Hydrogen atoms (slightly positive δ+)
        for (const pH of [p1, p2]) {
          ctx.beginPath();
          ctx.arc(pH.x, pH.y, rH, 0, TAU);
          ctx.fillStyle = c.paper;
          ctx.fill();
          ctx.strokeStyle = c.ink;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        if (showDipoles && rO >= 8) {
          label(ctx, '−', pO.x, pO.y + 0.5, { color: c.paper, size: 11, align: 'center', baseline: 'middle', weight: 700, font: 'mono' });
        }
      }

      // Tiny legend under chamber
      label(ctx, 'Red = oxygen (−) · White = hydrogen (+) · dashed = H-bond', box.ox, box.oy + box.bh + 13, {
        color: c.muted, size: 11,
      });
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const reg = regions();
      if (reg.mode === 'both') {
        const divX = reg.chart.x + reg.chart.w + 10;
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(divX + 0.5, 10);
        ctx.lineTo(divX + 0.5, h - 10);
        ctx.stroke();
      }
      if (reg.chart) drawChart(ctx, c, reg.chart);
      if (reg.sim) drawSim(ctx, c, reg.sim);
    }

    initParticles();
    // Run a brief warm-up so molecules start settled rather than overlapping
    for (let k = 0; k < 25; k++) stepSim(0.02);
    currentBonds = computeHBonds();
    avgHBonds = (currentBonds.length * 2) / N;
    syncReadouts();
    view.onResize = () => draw();

    let frame = 0;
    lab.loop((dt) => {
      const subSteps = lab.reducedMotion ? 1 : 3;
      const stepDt = Math.min(dt, 0.03) / subSteps;
      for (let k = 0; k < subSteps; k++) stepSim(stepDt);
      currentBonds = computeHBonds();
      // Each H-bond connects two molecules (donor + acceptor), so bonds touching an average molecule = 2 * count / N
      const instantAvg = (currentBonds.length * 2) / N;
      avgHBonds = avgHBonds * 0.9 + instantAvg * 0.1;
      draw();
      if (frame++ % 8 === 0) syncReadouts();
    });
  },
};
