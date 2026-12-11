import { clamp, lerp, label, arrow, TAU } from '../kit.js';

// Seven reactions from the brief, ordered from simplest to most involved.
// Each species stores its formula, display name, exact atom counts and pictogram type.
const REACTIONS = [
  {
    id: 'water',
    short: 'Water',
    name: 'Burning hydrogen',
    reactants: [
      { formula: 'H₂', atoms: { H: 2 }, kind: 'H2' },
      { formula: 'O₂', atoms: { O: 2 }, kind: 'O2' },
    ],
    products: [
      { formula: 'H₂O', atoms: { H: 2, O: 1 }, kind: 'H2O' },
    ],
    solution: [2, 1, 2],
  },
  {
    id: 'methane',
    short: 'Methane',
    name: 'Combustion of methane (natural gas)',
    reactants: [
      { formula: 'CH₄', atoms: { C: 1, H: 4 }, kind: 'CH4' },
      { formula: 'O₂', atoms: { O: 2 }, kind: 'O2' },
    ],
    products: [
      { formula: 'CO₂', atoms: { C: 1, O: 2 }, kind: 'CO2' },
      { formula: 'H₂O', atoms: { H: 2, O: 1 }, kind: 'H2O' },
    ],
    solution: [1, 2, 1, 2],
  },
  {
    id: 'ammonia',
    short: 'Ammonia',
    name: 'Haber process (making fertiliser)',
    reactants: [
      { formula: 'N₂', atoms: { N: 2 }, kind: 'N2' },
      { formula: 'H₂', atoms: { H: 2 }, kind: 'H2' },
    ],
    products: [
      { formula: 'NH₃', atoms: { N: 1, H: 3 }, kind: 'NH3' },
    ],
    solution: [1, 3, 2],
  },
  {
    id: 'rust',
    short: 'Rust',
    name: 'Rusting of iron',
    reactants: [
      { formula: 'Fe', atoms: { Fe: 1 }, kind: 'Fe' },
      { formula: 'O₂', atoms: { O: 2 }, kind: 'O2' },
    ],
    products: [
      { formula: 'Fe₂O₃', atoms: { Fe: 2, O: 3 }, kind: 'Fe2O3' },
    ],
    solution: [4, 3, 2],
  },
  {
    id: 'propane',
    short: 'Propane',
    name: 'Burning propane (camping gas)',
    reactants: [
      { formula: 'C₃H₈', atoms: { C: 3, H: 8 }, kind: 'C3H8' },
      { formula: 'O₂', atoms: { O: 2 }, kind: 'O2' },
    ],
    products: [
      { formula: 'CO₂', atoms: { C: 1, O: 2 }, kind: 'CO2' },
      { formula: 'H₂O', atoms: { H: 2, O: 1 }, kind: 'H2O' },
    ],
    solution: [1, 5, 3, 4],
  },
  {
    id: 'respiration',
    short: 'Respiration',
    name: 'Cellular respiration',
    reactants: [
      { formula: 'C₆H₁₂O₆', atoms: { C: 6, H: 12, O: 6 }, kind: 'C6H12O6' },
      { formula: 'O₂', atoms: { O: 2 }, kind: 'O2' },
    ],
    products: [
      { formula: 'CO₂', atoms: { C: 1, O: 2 }, kind: 'CO2' },
      { formula: 'H₂O', atoms: { H: 2, O: 1 }, kind: 'H2O' },
    ],
    solution: [1, 6, 6, 6],
  },
  {
    id: 'photosynthesis',
    short: 'Photosynthesis',
    name: 'Photosynthesis in plants',
    reactants: [
      { formula: 'CO₂', atoms: { C: 1, O: 2 }, kind: 'CO2' },
      { formula: 'H₂O', atoms: { H: 2, O: 1 }, kind: 'H2O' },
    ],
    products: [
      { formula: 'C₆H₁₂O₆', atoms: { C: 6, H: 12, O: 6 }, kind: 'C6H12O6' },
      { formula: 'O₂', atoms: { O: 2 }, kind: 'O2' },
    ],
    solution: [6, 6, 1, 6],
  },
];

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

export default {
  id: 'reactions',
  title: 'Reactions rearrange atoms',
  field: 'chemistry',
  simple: [
    'In a chemical reaction, atoms break old links and join into new combinations, making new substances.',
    'No atom is ever created or lost, so the total mass before and after a reaction stays exactly the same.',
    'Burning fuel, rusting iron, baking bread and turning food into energy are all atoms swapping partners.',
  ],
  sections: [
    {
      title: 'Atoms change partners, never vanish',
      body: `<p>Strike a match, bake bread or leave an iron nail in the rain. What you end up with looks and acts completely differently from what you started with.</p>
      <p>In a <span class="term" data-def="A process where bonds between atoms break and the atoms join into new substances.">chemical reaction</span>, the links holding the starting substances break. Those starting substances are called <span class="term" data-def="The starting substances that enter a chemical reaction.">reactants</span>. Their atoms link up in new ways to form new substances called <span class="term" data-def="The new substances made by a chemical reaction.">products</span>.</p>
      <p>Melting ice is different. Each water molecule keeps its internal links and only loosens its grip on its neighbours. That is a physical change, not a chemical reaction.</p>
      <p>Through every chemical reaction, the atoms themselves survive unchanged. Every carbon, hydrogen, oxygen or iron atom that enters must come out on the other side. Nothing appears from nothing, and nothing vanishes.</p>`,
    },
    {
      title: 'Why the total weight stays the same',
      body: `<p>Because no atom is created or destroyed, the products always weigh the exact same amount as the reactants. Scientists call this the <span class="term" data-def="The rule that total mass never changes in a chemical reaction because every atom is kept.">law of conservation of mass</span>.</p>
      <p>Everyday life can hide this rule when invisible gases drift in or out. A campfire log turns into a light heap of ash only because most of its carbon and hydrogen floated away as carbon dioxide gas and water vapour.</p>
      <p>Rusting hides the rule in the opposite way. An iron beam grows heavier as it rusts because oxygen atoms from the air have bonded onto the metal.</p>`,
    },
    {
      title: 'Counting whole molecules, not changing them',
      body: `<p>A chemical equation is atom bookkeeping. The left side lists the reactants, the right side lists the products, and every kind of atom must match in number on both sides.</p>
      <p>To make the counts match, you only change how many whole molecules take part. The whole number placed in front of a molecule is a <span class="term" data-def="A whole number written in front of a chemical formula to show how many molecules take part.">coefficient</span>. Two hydrogen molecules plus one oxygen molecule make two water molecules: four hydrogens and two oxygens on each side.</p>
      <p>You may never change the small <span class="term" data-def="A small number inside a chemical formula showing how many atoms of each kind are built into one molecule.">subscript</span> numbers inside a formula. Adding a second oxygen atom inside a water molecule does not balance water — it turns drinking water into hydrogen peroxide, a harsh bleach.</p>
      <p>This same atom bookkeeping describes burning gas on a stove, iron turning to rust, making nitrogen fertiliser and the cycle of photosynthesis and breathing that powers living things.</p>`,
    },
    {
      title: 'Five key reactions written out',
      deeper: true,
      body: `<p>Writing H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O names the ingredients and the product, yet two oxygen atoms enter while only one appears on the right. Adjusting coefficients gives 2 H<sub>2</sub> + O<sub>2</sub> → 2 H<sub>2</sub>O. Changing the subscript to H<sub>2</sub>O<sub>2</sub> would instead produce hydrogen peroxide, a corrosive bleach.</p>
      <ul>
        <li><strong>Combustion</strong> — burning natural gas (CH<sub>4</sub> + 2 O<sub>2</sub> → CO<sub>2</sub> + 2 H<sub>2</sub>O) or propane (C<sub>3</sub>H<sub>8</sub> + 5 O<sub>2</sub> → 3 CO<sub>2</sub> + 4 H<sub>2</sub>O) in a stove rearranges fuel and oxygen into carbon dioxide and steam while releasing heat.</li>
        <li><strong>Rusting</strong> — iron slowly combines with oxygen (4 Fe + 3 O<sub>2</sub> → 2 Fe<sub>2</sub>O<sub>3</sub>, sped up by water and salt) into flaky iron oxide.</li>
        <li><strong>The Haber process</strong> — nitrogen from air and hydrogen react to make ammonia (N<sub>2</sub> + 3 H<sub>2</sub> → 2 NH<sub>3</sub>), the basis of modern nitrogen fertiliser.</li>
        <li><strong>Photosynthesis and respiration</strong> — plants assemble six CO<sub>2</sub> and six H<sub>2</sub>O molecules into one glucose sugar (C<sub>6</sub>H<sub>12</sub>O<sub>6</sub>) and six O<sub>2</sub>; animals and plants run the exact reverse equation to release usable energy.</li>
      </ul>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In the 1770s and 1780s, Antoine Lavoisier heated tin, mercury and phosphorus inside tightly sealed glass flasks and weighed the entire apparatus on precision balances before and after. Even when a shiny metal turned into a dull powder, the total weight stayed unchanged to the limits of his scales, overturning the older idea that burning released a weightless substance called phlogiston.</p>
      <p>Lavoisier published the principle in his 1789 <em>Traité Élémentaire de Chimie</em>. Fifteen years later, John Dalton showed that elements combine in simple whole-number mass ratios, turning atom bookkeeping into the modern chemical equation.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>A balanced equation records only the starting and ending inventory. It does not tell you how fast a reaction proceeds, whether it needs a spark or a catalyst to get going, whether it releases or absorbs heat, or whether it stops halfway in equilibrium. The molecule drawings are flat, simplified pictograms rather than true three-dimensional shapes, and rusting in the real world involves water to form hydrated iron oxides rather than dry Fe<sub>2</sub>O<sub>3</sub> alone.</p>`,
    },
  ],
  everyday: [
    'A candle seems to burn away to nothing, yet its wax plus oxygen from the air turns into an equal mass of carbon dioxide and water vapour — several times heavier than the wax alone.',
    'A wet iron skillet gains a tiny amount of weight as oxygen atoms from the air bond into rust.',
    'Baking soda and vinegar fizz because their atoms reshuffle into carbon dioxide gas, water and a dissolved salt.',
    'Every breath you exhale carries carbon atoms from your last meal, rearranged into carbon dioxide.',
  ],
  misconception: {
    wrong: 'Burning a log destroys matter, which is why only a small pile of ash is left behind.',
    right: 'No atoms are destroyed. If you trapped all the smoke, carbon dioxide and water vapour with the ash, their combined mass would equal the log plus the oxygen used from the air.',
  },
  relation: {
    formula: '∑ <i>m</i><sub>reactants</sub> = ∑ <i>m</i><sub>products</sub>',
    meaning: 'The total mass — and the count of every element’s atoms — before a reaction equals the total after it.',
  },
  tryThis: [
    'Start on Water: raise H₂O (product) to 2 to match oxygen, then raise H₂ to 2 to match hydrogen.',
    'Choose Rust and set Fe₂O₃ to 2 first to make oxygen even, then match iron and oxygen.',
    'Try Propane or Photosynthesis until a green check mark appears on every row of the atom count.',
    'Double every number in a balanced reaction: atoms still match, though chemists use the smallest whole numbers.',
  ],
  predict: {
    question: 'Hydrogen burns in oxygen to make water. Once the equation is balanced, how will the number of atoms after compare with before?',
    options: ['Fewer after, because burning destroys some', 'Exactly the same on both sides', 'More after, because new water has been made'],
    answer: 1,
    check: 'Choose Water and click “Show balanced”. Then compare “Atoms before” with “Atoms after”.',
    explain: '2 H₂ + O₂ → 2 H₂O: six atoms go in and six come out, four hydrogen and two oxygen on each side. Atoms only change partners, so none is created or destroyed and the mass stays the same.',
  },
  quiz: [
    {
      q: 'A campfire log burns down to a small heap of ash. Where did most of the log’s mass go?',
      options: ['It was destroyed by the heat of the fire', 'It became gases like carbon dioxide and water vapour', 'It sank into the ground below the fire'],
      answer: 1,
      why: 'Burning joins the log’s carbon and hydrogen with oxygen from the air, making carbon dioxide and water vapour that float away. Trap those gases with the ash and the total equals the log plus the oxygen used.',
    },
    {
      q: 'An iron gate rusts over many years. If you weighed all its metal and rust together, how would that compare with the new gate?',
      options: ['Heavier, because oxygen from the air has bonded on', 'Lighter, because rust eats the metal away', 'The same, because no atoms can ever be added'],
      answer: 0,
      why: 'Rust forms when oxygen atoms from the air bond onto the iron. Those extra atoms add mass, so metal plus rust weighs more than the iron alone. Mass is still conserved: the air lost exactly that much.',
    },
    {
      q: 'A student writes H₂ + O₂ → H₂O and sees one oxygen too few on the right. How should she balance it?',
      options: ['Change H₂O to H₂O₂ so both oxygens fit', 'Take one oxygen atom away from the left side', 'Put a 2 in front of H₂O and in front of H₂'],
      answer: 2,
      why: 'You may only change how many whole molecules take part. 2 H₂ + O₂ → 2 H₂O has four hydrogens and two oxygens on each side. Writing H₂O₂ would make hydrogen peroxide, a different substance.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 4 — Stoichiometry of Chemical Reactions', url: 'https://openstax.org/books/chemistry-2e/pages/4-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 2 — Atoms, Molecules, and Ions', url: 'https://openstax.org/books/chemistry-2e/pages/2-introduction' },
    { title: 'Nobel Prize in Chemistry 1918 — Fritz Haber', url: 'https://www.nobelprize.org/prizes/chemistry/1918/haber/facts/' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 11,
      minHeight: 330,
      maxHeight: 470,
      label: 'Balance chemical equations by adjusting molecule counts and watching atom tallies match on both sides',
    });

    let rxIndex = 0;
    let coeffs = [1, 1, 1, 1];
    let tilt = 0; // animated balance beam tilt (-1 left heavy, +1 right heavy, 0 balanced)
    const speciesBoxes = [];

    const currentRx = () => REACTIONS[rxIndex];
    const allSpecies = (rx) => [...rx.reactants, ...rx.products];

    function computeState() {
      const rx = currentRx();
      const left = {};
      const right = {};
      const elems = [];
      const addElem = (el) => { if (!elems.includes(el)) elems.push(el); };

      rx.reactants.forEach((sp, i) => {
        const n = coeffs[i];
        for (const [el, cnt] of Object.entries(sp.atoms)) {
          addElem(el);
          left[el] = (left[el] || 0) + cnt * n;
        }
      });
      rx.products.forEach((sp, j) => {
        const n = coeffs[rx.reactants.length + j];
        for (const [el, cnt] of Object.entries(sp.atoms)) {
          addElem(el);
          right[el] = (right[el] || 0) + cnt * n;
        }
      });

      const active = coeffs.slice(0, rx.reactants.length + rx.products.length);
      const divisor = active.reduce((a, b) => gcd(a, b));
      const balanced = elems.every((el) => (left[el] || 0) === (right[el] || 0));
      const simplified = balanced && divisor === 1;
      const leftTotal = Object.values(left).reduce((a, b) => a + b, 0);
      const rightTotal = Object.values(right).reduce((a, b) => a + b, 0);
      return { rx, elems, left, right, balanced, simplified, divisor, leftTotal, rightTotal };
    }

    // Side panel controls
    const picker = lab.choice({
      label: 'Reaction',
      options: REACTIONS.map((r, i) => ({ value: i, label: r.short })),
      value: 0,
      onChange: (idx) => {
        rxIndex = Number(idx);
        coeffs = [1, 1, 1, 1];
        syncControls();
      },
    });

    // Four coefficient sliders (4th hidden when a reaction has only 3 species).
    const sliders = [0, 1, 2, 3].map((idx) =>
      lab.slider({
        label: `Species ${idx + 1}`,
        min: 1,
        max: 8,
        step: 1,
        value: 1,
        digits: 0,
        onInput: (v) => {
          coeffs[idx] = Math.round(clamp(v, 1, 8));
          updateReadouts();
        },
      })
    );

    lab.buttons([
      {
        label: 'Reset to 1',
        onClick: () => {
          coeffs = [1, 1, 1, 1];
          syncControls();
        },
      },
      {
        label: 'Show balanced',
        kind: 'primary',
        onClick: () => {
          const rx = currentRx();
          rx.solution.forEach((val, i) => { coeffs[i] = val; });
          syncControls();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'status', label: 'Balance' },
      { key: 'reactants', label: 'Atoms before' },
      { key: 'products', label: 'Atoms after' },
      { key: 'context', label: 'Reaction' },
    ]);

    const cap = lab.caption('Change how many molecules sit on each side until every atom count matches. Tap any box to add one.');

    function syncControls() {
      const rx = currentRx();
      const list = allSpecies(rx);
      sliders.forEach((sl, i) => {
        if (i < list.length) {
          sl.el.hidden = false;
          const side = i < rx.reactants.length ? 'reactant' : 'product';
          sl.el.querySelector('label').textContent = `${list[i].formula} (${side})`;
          sl.value = coeffs[i];
        } else {
          sl.el.hidden = true;
          sl.value = 1;
        }
      });
      updateReadouts();
    }

    function updateReadouts() {
      const st = computeState();
      if (st.simplified) out.set('status', 'Balanced ✓');
      else if (st.balanced) out.set('status', `Balanced (divide by ${st.divisor})`);
      else out.set('status', 'Not balanced yet');
      out.set('reactants', `${st.leftTotal} atoms`);
      out.set('products', `${st.rightTotal} atoms`);
      out.set('context', st.rx.name);
      if (st.simplified) {
        cap.set(`Balanced: every atom on the left matches an atom on the right (${st.leftTotal} atoms on each side).`);
      } else if (st.balanced) {
        cap.set(`Atoms match, though every number can be divided by ${st.divisor} to get the smallest whole numbers.`);
      } else {
        cap.set('Change how many molecules sit on each side until every atom count matches. Tap any box to add one.');
      }
    }

    // Direct manipulation: tapping a species box increments its coefficient (1..8).
    lab.on(view.el, 'click', (e) => {
      const p = view.point(e);
      for (const box of speciesBoxes) {
        if (p.x >= box.x && p.x <= box.x + box.w && p.y >= box.y && p.y <= box.y + box.h) {
          const next = (coeffs[box.index] % 8) + 1;
          coeffs[box.index] = next;
          sliders[box.index].value = next;
          updateReadouts();
          break;
        }
      }
    });

    function atomStyle(el, c) {
      if (el === 'O') return { fill: c.hot, stroke: c.paper, text: c.paper };
      if (el === 'H') return { fill: c.cold, stroke: c.paper, text: c.paper };
      if (el === 'C') return { fill: c.ink, stroke: c.paper, text: c.paper };
      if (el === 'N') return { fill: c.physics, stroke: c.paper, text: c.paper };
      return { fill: c.warn, stroke: c.paper, text: c.paper }; // Fe
    }

    function drawAtom(ctx, x, y, r, el, c) {
      const st = atomStyle(el, c);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fillStyle = st.fill;
      ctx.fill();
      ctx.lineWidth = Math.max(1, r * 0.14);
      ctx.strokeStyle = st.stroke;
      ctx.stroke();
      if (r >= 6.5) {
        label(ctx, el, x, y + 0.5, {
          color: st.text,
          size: Math.max(8, Math.min(11, r * 1.05)),
          align: 'center',
          baseline: 'middle',
          weight: 700,
        });
      }
    }

    function drawBond(ctx, x1, y1, x2, y2, c, doubleBond = false) {
      ctx.save();
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.6;
      if (doubleBond) {
        const dx = x2 - x1, dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 1;
        const nx = (-dy / len) * 2.1, ny = (dx / len) * 2.1;
        ctx.beginPath();
        ctx.moveTo(x1 + nx, y1 + ny); ctx.lineTo(x2 + nx, y2 + ny);
        ctx.moveTo(x1 - nx, y1 - ny); ctx.lineTo(x2 - nx, y2 - ny);
        ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
      ctx.restore();
    }

    function drawMolecule(ctx, kind, cx, cy, scale, c) {
      const rO = 7.2 * scale;
      const rC = 7.4 * scale;
      const rH = 4.9 * scale;
      const rN = 7.2 * scale;
      const rFe = 8.4 * scale;

      if (kind === 'H2') {
        const d = 5.4 * scale;
        drawBond(ctx, cx - d, cy, cx + d, cy, c);
        drawAtom(ctx, cx - d, cy, rH, 'H', c);
        drawAtom(ctx, cx + d, cy, rH, 'H', c);
      } else if (kind === 'O2') {
        const d = 7.4 * scale;
        drawBond(ctx, cx - d, cy, cx + d, cy, c, true);
        drawAtom(ctx, cx - d, cy, rO, 'O', c);
        drawAtom(ctx, cx + d, cy, rO, 'O', c);
      } else if (kind === 'N2') {
        const d = 7.2 * scale;
        drawBond(ctx, cx - d, cy, cx + d, cy, c, true);
        drawAtom(ctx, cx - d, cy, rN, 'N', c);
        drawAtom(ctx, cx + d, cy, rN, 'N', c);
      } else if (kind === 'H2O') {
        const dx = 8.2 * scale, dy = 6.2 * scale;
        drawBond(ctx, cx, cy - 2 * scale, cx - dx, cy + dy, c);
        drawBond(ctx, cx, cy - 2 * scale, cx + dx, cy + dy, c);
        drawAtom(ctx, cx, cy - 2 * scale, rO, 'O', c);
        drawAtom(ctx, cx - dx, cy + dy, rH, 'H', c);
        drawAtom(ctx, cx + dx, cy + dy, rH, 'H', c);
      } else if (kind === 'CO2') {
        const d = 12.2 * scale;
        drawBond(ctx, cx - d, cy, cx + d, cy, c, true);
        drawAtom(ctx, cx - d, cy, rO, 'O', c);
        drawAtom(ctx, cx + d, cy, rO, 'O', c);
        drawAtom(ctx, cx, cy, rC, 'C', c);
      } else if (kind === 'CH4') {
        const d = 11.2 * scale;
        const pts = [[0, -d], [d, 0], [0, d], [-d, 0]];
        for (const [dx, dy] of pts) drawBond(ctx, cx, cy, cx + dx, cy + dy, c);
        drawAtom(ctx, cx, cy, rC, 'C', c);
        for (const [dx, dy] of pts) drawAtom(ctx, cx + dx, cy + dy, rH, 'H', c);
      } else if (kind === 'NH3') {
        const d = 10.5 * scale;
        const pts = [[-d * 0.9, d * 0.55], [0, d * 0.85], [d * 0.9, d * 0.55]];
        for (const [dx, dy] of pts) drawBond(ctx, cx, cy - 2 * scale, cx + dx, cy + dy, c);
        drawAtom(ctx, cx, cy - 2 * scale, rN, 'N', c);
        for (const [dx, dy] of pts) drawAtom(ctx, cx + dx, cy + dy, rH, 'H', c);
      } else if (kind === 'Fe') {
        drawAtom(ctx, cx, cy, rFe, 'Fe', c);
      } else if (kind === 'Fe2O3') {
        const dx = 10.5 * scale, dy = 7.5 * scale;
        drawBond(ctx, cx - dx, cy, cx, cy - dy, c);
        drawBond(ctx, cx + dx, cy, cx, cy - dy, c);
        drawBond(ctx, cx - dx, cy, cx - dx * 0.65, cy + dy, c);
        drawBond(ctx, cx + dx, cy, cx + dx * 0.65, cy + dy, c);
        drawAtom(ctx, cx, cy - dy, rO * 0.9, 'O', c);
        drawAtom(ctx, cx - dx * 0.65, cy + dy, rO * 0.9, 'O', c);
        drawAtom(ctx, cx + dx * 0.65, cy + dy, rO * 0.9, 'O', c);
        drawAtom(ctx, cx - dx, cy, rFe * 0.9, 'Fe', c);
        drawAtom(ctx, cx + dx, cy, rFe * 0.9, 'Fe', c);
      } else if (kind === 'C3H8') {
        const step = 10.5 * scale;
        const cPts = [[cx - step, cy + 2 * scale], [cx, cy - 2.5 * scale], [cx + step, cy + 2 * scale]];
        drawBond(ctx, cPts[0][0], cPts[0][1], cPts[1][0], cPts[1][1], c);
        drawBond(ctx, cPts[1][0], cPts[1][1], cPts[2][0], cPts[2][1], c);
        const hPts = [
          [cPts[0][0] - 8 * scale, cPts[0][1]], [cPts[0][0] - 3 * scale, cPts[0][1] - 8.5 * scale], [cPts[0][0] - 2 * scale, cPts[0][1] + 8.5 * scale],
          [cPts[1][0] - 3.5 * scale, cPts[1][1] - 9 * scale], [cPts[1][0] + 3.5 * scale, cPts[1][1] - 9 * scale],
          [cPts[2][0] + 8 * scale, cPts[2][1]], [cPts[2][0] + 3 * scale, cPts[2][1] - 8.5 * scale], [cPts[2][0] + 2 * scale, cPts[2][1] + 8.5 * scale],
        ];
        hPts.forEach(([hx, hy], idx) => {
          const parent = idx < 3 ? cPts[0] : idx < 5 ? cPts[1] : cPts[2];
          drawBond(ctx, parent[0], parent[1], hx, hy, c);
        });
        cPts.forEach(([px, py]) => drawAtom(ctx, px, py, rC * 0.82, 'C', c));
        hPts.forEach(([hx, hy]) => drawAtom(ctx, hx, hy, rH * 0.78, 'H', c));
      } else if (kind === 'C6H12O6') {
        // Neat hexagonal ring schematic (6 C ring + 6 O + 12 H markers around rim)
        const R = 13.5 * scale;
        const cPts = [];
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * TAU - Math.PI / 2;
          cPts.push([cx + Math.cos(ang) * R, cy + Math.sin(ang) * R]);
        }
        for (let k = 0; k < 6; k++) {
          const a = cPts[k], b = cPts[(k + 1) % 6];
          drawBond(ctx, a[0], a[1], b[0], b[1], c);
        }
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * TAU - Math.PI / 2;
          const ox = cx + Math.cos(ang) * (R + 8.5 * scale);
          const oy = cy + Math.sin(ang) * (R + 8.5 * scale);
          drawBond(ctx, cPts[k][0], cPts[k][1], ox, oy, c);
          drawAtom(ctx, ox, oy, rO * 0.62, 'O', c);
          // Two tiny H dots flanking each C/O position
          const h1x = cx + Math.cos(ang + 0.25) * (R + 13.5 * scale);
          const h1y = cy + Math.sin(ang + 0.25) * (R + 13.5 * scale);
          const h2x = cx + Math.cos(ang - 0.28) * (R - 5.8 * scale);
          const h2y = cy + Math.sin(ang - 0.28) * (R - 5.8 * scale);
          drawAtom(ctx, h1x, h1y, rH * 0.56, 'H', c);
          drawAtom(ctx, h2x, h2y, rH * 0.56, 'H', c);
        }
        cPts.forEach(([px, py]) => drawAtom(ctx, px, py, rC * 0.68, 'C', c));
      }
    }

    function drawSpeciesCard(ctx, sp, coeff, box, c, narrow) {
      ctx.save();
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1, 7);
      ctx.fill();
      ctx.stroke();

      // Header inside card: coefficient + formula
      label(ctx, `${coeff} ${sp.formula}`, box.x + box.w / 2, box.y + 16, {
        color: c.ink,
        size: narrow ? 12 : 13,
        align: 'center',
        weight: 600,
        font: 'mono',
      });

      // Arrange `coeff` molecules in a tidy grid inside the card body
      const padX = 6, topY = box.y + 24, availW = box.w - padX * 2, availH = box.h - 30;
      const cols = coeff === 1 ? 1 : coeff <= 4 ? 2 : coeff <= 6 ? (availW > availH * 1.1 ? 3 : 2) : (availW > availH * 1.2 ? 4 : 2);
      const rows = Math.ceil(coeff / cols);
      const cellW = availW / cols;
      const cellH = availH / rows;
      const baseFootprint = sp.kind === 'C6H12O6' ? 56 : sp.kind === 'C3H8' ? 44 : sp.kind === 'CO2' ? 38 : sp.kind === 'Fe2O3' ? 36 : 30;
      const scale = clamp(Math.min(cellW, cellH) / baseFootprint, 0.36, 1.08);

      for (let k = 0; k < coeff; k++) {
        const col = k % cols;
        const row = Math.floor(k / cols);
        const itemsInRow = row === rows - 1 ? coeff - row * cols : cols;
        const rowOffset = (cols - itemsInRow) * cellW * 0.5;
        const mx = box.x + padX + rowOffset + (col + 0.5) * cellW;
        const my = topY + (row + 0.5) * cellH;
        drawMolecule(ctx, sp.kind, mx, my, scale, c);
      }
      ctx.restore();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const st = computeState();
      const narrow = w < 440;
      const pad = narrow ? 10 : 16;

      // 1. Top equation header
      const eqLeft = st.rx.reactants.map((sp, i) => `${coeffs[i]} ${sp.formula}`).join('  +  ');
      const eqRight = st.rx.products.map((sp, j) => `${coeffs[st.rx.reactants.length + j]} ${sp.formula}`).join('  +  ');
      const eqStr = `${eqLeft}  →  ${eqRight}`;

      const badgeText = st.simplified ? 'Balanced ✓' : st.balanced ? `Balanced (÷${st.divisor})` : 'Unbalanced';
      const badgeColor = st.simplified ? c.good : st.balanced ? c.accent : c.warn;

      if (narrow) {
        label(ctx, eqStr, pad, 20, { color: c.ink, size: eqStr.length > 30 ? 12 : 13.5, weight: 600, font: 'mono' });
        label(ctx, badgeText, pad, 37, { color: badgeColor, size: 11.5, weight: 600 });
      } else {
        label(ctx, eqStr, pad, 26, { color: c.ink, size: eqStr.length > 34 ? 14 : 16, weight: 600, font: 'mono' });
        label(ctx, badgeText, w - pad, 26, { color: badgeColor, size: 13, align: 'right', weight: 600 });
      }

      const topRuleY = narrow ? 45 : 38;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, topRuleY + 0.5); ctx.lineTo(w - pad, topRuleY + 0.5); ctx.stroke();

      // 2. Molecule pictograms area
      const tallyH = 30 + st.elems.length * 26 + 8;
      const stageTop = topRuleY + 22;
      const stageH = Math.max(120, h - stageTop - tallyH - 12);
      const midGap = narrow ? 24 : 38;
      const sideW = (w - pad * 2 - midGap) / 2;

      label(ctx, narrow ? 'Reactants' : 'Reactants (before)', pad, stageTop - 6, { color: c.muted, size: 11, weight: 600 });
      label(ctx, narrow ? 'Products' : 'Products (after)', pad + sideW + midGap, stageTop - 6, { color: c.muted, size: 11, weight: 600 });

      speciesBoxes.length = 0;

      // Helper to lay out 1 or 2 species inside a half-panel
      const layoutSide = (species, startIndex, x0, sideWidth) => {
        const n = species.length;
        const gap = 8;
        if (n === 1) {
          const box = { x: x0, y: stageTop, w: sideWidth, h: stageH, index: startIndex };
          speciesBoxes.push(box);
          drawSpeciesCard(ctx, species[0], coeffs[startIndex], box, c, narrow);
        } else if (narrow) {
          // Stack vertically on very narrow screens so each card stays wide
          const cardH = (stageH - gap) / 2;
          species.forEach((sp, k) => {
            const box = { x: x0, y: stageTop + k * (cardH + gap), w: sideWidth, h: cardH, index: startIndex + k };
            speciesBoxes.push(box);
            drawSpeciesCard(ctx, sp, coeffs[startIndex + k], box, c, narrow);
          });
        } else {
          const cardW = (sideWidth - gap) / 2;
          species.forEach((sp, k) => {
            const box = { x: x0 + k * (cardW + gap), y: stageTop, w: cardW, h: stageH, index: startIndex + k };
            speciesBoxes.push(box);
            drawSpeciesCard(ctx, sp, coeffs[startIndex + k], box, c, narrow);
          });
        }
      };

      layoutSide(st.rx.reactants, 0, pad, sideW);
      layoutSide(st.rx.products, st.rx.reactants.length, pad + sideW + midGap, sideW);

      // Reaction arrow in the centre gap
      const ax1 = pad + sideW + 5;
      const ax2 = pad + sideW + midGap - 5;
      const ay = stageTop + stageH / 2;
      arrow(ctx, ax1, ay, ax2, ay, { color: st.balanced ? c.good : c.muted, width: 2, head: 7 });

      // 3. Bottom atom tally + mini balance beam
      const tallyY = stageTop + stageH + 14;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, tallyY - 4.5); ctx.lineTo(w - pad, tallyY - 4.5); ctx.stroke();

      label(ctx, 'Atom count on each side', pad, tallyY + 12, { color: c.muted, size: 11, weight: 600 });

      // Small animated balance indicator next to "Atom tally"
      const bx = w - pad - 44, by = tallyY + 9;
      ctx.save();
      ctx.strokeStyle = st.balanced ? c.good : c.muted;
      ctx.lineWidth = 1.6;
      const angle = tilt * 0.24;
      ctx.beginPath();
      ctx.moveTo(bx - 16 * Math.cos(angle), by - 16 * Math.sin(angle));
      ctx.lineTo(bx + 16 * Math.cos(angle), by + 16 * Math.sin(angle));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx, by); ctx.lineTo(bx - 4, by + 7); ctx.lineTo(bx + 4, by + 7); ctx.closePath();
      ctx.fillStyle = st.balanced ? c.good : c.muted;
      ctx.fill();
      ctx.restore();
      label(ctx, st.balanced ? 'even' : st.leftTotal > st.rightTotal ? 'left heavy' : 'right heavy', bx - 22, tallyY + 12, {
        color: st.balanced ? c.good : c.muted,
        size: 11,
        align: 'right',
      });

      const maxCount = Math.max(
        6,
        ...st.elems.map((el) => Math.max(st.left[el] || 0, st.right[el] || 0))
      );

      const leftZone = pad + (narrow ? 48 : 58);
      const rightZone = pad + (narrow ? 24 : 30);
      const midSpace = narrow ? 34 : 46;
      const centerX = leftZone + (w - leftZone - rightZone) / 2;
      const barMaxW = Math.max(28, (w - leftZone - rightZone - midSpace) / 2);

      st.elems.forEach((el, rowIdx) => {
        const ry = tallyY + 24 + rowIdx * 26;
        const lVal = st.left[el] || 0;
        const rVal = st.right[el] || 0;
        const ok = lVal === rVal;
        const elCol = atomStyle(el, c);

        // Element circle badge on the far left
        drawAtom(ctx, pad + 11, ry + 8, 9, el, c);

        // Left bar grows leftward from center - midSpace/2
        const lAnchor = centerX - midSpace / 2;
        const rAnchor = centerX + midSpace / 2;
        const lw = (lVal / maxCount) * barMaxW;
        const rw = (rVal / maxCount) * barMaxW;

        ctx.fillStyle = c.rule;
        ctx.globalAlpha = 0.35;
        ctx.fillRect(lAnchor - barMaxW, ry + 3, barMaxW, 10);
        ctx.fillRect(rAnchor, ry + 3, barMaxW, 10);
        ctx.globalAlpha = 1;

        ctx.fillStyle = ok ? c.good : elCol.fill;
        ctx.fillRect(lAnchor - lw, ry + 3, lw, 10);
        ctx.fillRect(rAnchor, ry + 3, rw, 10);

        // Exact numeric counts outside the bars
        label(ctx, String(lVal), lAnchor - barMaxW - 6, ry + 12, {
          color: c.ink,
          size: 12,
          align: 'right',
          font: 'mono',
          weight: 600,
        });
        label(ctx, String(rVal), rAnchor + barMaxW + 6, ry + 12, {
          color: c.ink,
          size: 12,
          align: 'left',
          font: 'mono',
          weight: 600,
        });

        // Middle comparison mark
        const mark = ok ? '= ✓' : lVal > rVal ? '>' : '<';
        label(ctx, mark, centerX, ry + 12, {
          color: ok ? c.good : c.warn,
          size: 12,
          align: 'center',
          weight: 700,
          font: 'mono',
        });
      });
    }

    syncControls();
    view.onResize = () => draw();
    lab.on(window, 'themechange', () => draw());

    lab.loop((dt) => {
      const st = computeState();
      const targetTilt = st.balanced ? 0 : clamp((st.rightTotal - st.leftTotal) / 10, -1, 1);
      if (lab.reducedMotion) tilt = targetTilt;
      else tilt = lerp(tilt, targetTilt, clamp(dt * 8, 0, 1));
      draw();
    });
  },
};
