import { arrow, clamp, fmt, label, lerp, TAU } from '../kit.js';
import { bySymbol } from '../data/elements.js';

const SYMBOLS = ['H', 'Li', 'C', 'N', 'O', 'F', 'Na', 'Mg', 'Al', 'Si', 'S', 'Cl', 'K', 'Fe', 'Cu', 'Br'];
const POOL = SYMBOLS.map((s) => bySymbol(s));

const METAL_BLOCKS = new Set([
  'Alkali metal',
  'Alkaline earth metal',
  'Transition metal',
  'Post-transition metal',
]);

const EXAMPLES = {
  'Cl-Cl': { formula: 'Cl₂', note: 'Chlorine gas (~243 kJ/mol)' },
  'C-H': { formula: 'CH₄', note: 'Methane (~413 kJ/mol per C–H bond)' },
  'Cl-H': { formula: 'HCl', note: 'Hydrogen chloride (~431 kJ/mol)' },
  'H-O': { formula: 'H₂O', note: 'Water (~463 kJ/mol per O–H bond)' },
  'Cl-Na': { formula: 'NaCl', note: 'Table salt (ionic crystal)' },
  'H-H': { formula: 'H₂', note: 'Hydrogen gas (~436 kJ/mol)' },
  'O-O': { formula: 'O₂', note: 'Oxygen gas (double bond ~498 kJ/mol)' },
  'N-N': { formula: 'N₂', note: 'Nitrogen gas (triple bond ~945 kJ/mol)' },
  'C-O': { formula: 'CO₂', note: 'Carbon dioxide (C=O ~799 kJ/mol)' },
  'F-H': { formula: 'HF', note: 'Hydrogen fluoride (~565 kJ/mol)' },
  'F-Na': { formula: 'NaF', note: 'Sodium fluoride (ionic crystal)' },
  'Mg-O': { formula: 'MgO', note: 'Magnesium oxide (ceramic crystal)' },
  'O-Si': { formula: 'SiO₂', note: 'Quartz / sand (network covalent)' },
  'Br-K': { formula: 'KBr', note: 'Potassium bromide (ionic salt)' },
  'Fe-O': { formula: 'Fe₂O₃', note: 'Iron oxide (rust)' },
  'H-N': { formula: 'NH₃', note: 'Ammonia (~391 kJ/mol per N–H bond)' },
  'H-S': { formula: 'H₂S', note: 'Hydrogen sulfide' },
  'C-C': { formula: 'C–C', note: 'Diamond & organic chains (~347 kJ/mol)' },
  'Cu-Cu': { formula: 'Cu', note: 'Copper metal (electrical wire)' },
  'Fe-Fe': { formula: 'Fe', note: 'Iron metal (structural steel)' },
  'Al-Al': { formula: 'Al', note: 'Aluminium metal (foil & frames)' },
  'Na-Na': { formula: 'Na', note: 'Sodium metal (soft silvery solid)' },
};

function pairKey(a, b) {
  return [a.symbol, b.symbol].sort().join('-');
}

function classifyBond(a, b) {
  const bothMetals = METAL_BLOCKS.has(a.block) && METAL_BLOCKS.has(b.block);
  const enA = a.electronegativity;
  const enB = b.electronegativity;
  const dEN = Math.abs(enB - enA);
  const ionicPct = 100 * (1 - Math.exp(-0.25 * dEN * dEN));
  if (bothMetals) {
    return { kind: 'metallic', label: 'Metallic', dEN, ionicPct: 0, dir: 0 };
  }
  const dir = enB === enA ? 0 : enB > enA ? 1 : -1;
  if (dEN < 0.4) return { kind: 'nonpolar', label: 'Non-polar covalent', dEN, ionicPct, dir };
  if (dEN <= 1.8) return { kind: 'polar', label: 'Polar covalent', dEN, ionicPct, dir };
  return { kind: 'ionic', label: 'Mostly ionic', dEN, ionicPct, dir };
}

const REF_TICKS = [
  { label: 'Cl₂', d: 0.0 },
  { label: 'CH₄', d: 0.35 },
  { label: 'HCl', d: 0.96 },
  { label: 'H₂O', d: 1.24 },
  { label: 'NaCl', d: 2.23 },
];

export default {
  id: 'bonding',
  title: 'Chemical bonds',
  field: 'chemistry',
  sections: [
    {
      title: 'Why atoms join at all',
      body: `<p>Isolated atoms rarely stay alone for long. Except for the noble gases on the right edge of the periodic table, most atoms have partly filled outer electron shells. By sharing or handing over outer electrons, two atoms can settle into a lower-energy arrangement where their outer shells are full.</p>
      <p>The electric attraction between negative electrons and positive nuclei holds the joined atoms together. Pulling a bond apart again requires putting energy back in — that cost is called the <span class="term">bond energy</span>. Strong bonds such as the triple bond in nitrogen gas (N<sub>2</sub>, about 945 kJ/mol) make air remarkably unreactive at room temperature, while weaker bonds break and rearrange easily.</p>`,
    },
    {
      title: 'A tug of war over electrons',
      body: `<p>When two non-metal or metal–non-metal atoms meet, how equally they share electrons depends on their <span class="term">electronegativity</span> (χ) — a number measuring how hard each atom pulls on bonding electrons. The difference Δχ places every bond along a smooth continuum rather than inside rigid boxes:</p>
      <ul>
        <li><strong>Non-polar covalent (Δχ below about 0.4)</strong> — the two atoms pull almost equally, so the electron cloud sits symmetrically between them (as in Cl<sub>2</sub> or the C–H bonds of methane, CH<sub>4</sub>).</li>
        <li><strong>Polar covalent (Δχ about 0.4 to 1.8)</strong> — the stronger atom hogs the electron cloud, leaving it slightly negative (δ−) and its partner slightly positive (δ+), as in HCl and water (H<sub>2</sub>O).</li>
        <li><strong>Mostly ionic (Δχ above about 1.8)</strong> — the pull is so one-sided that an electron effectively transfers across, leaving a positive ion and a negative ion locked together by electrostatic attraction (as in table salt, NaCl).</li>
      </ul>
      <p>Even a classic salt like NaCl is not 100 percent ionic in an isolated pair; the continuum reminds us that sharing and transfer are two ends of one electric mechanism.</p>`,
    },
    {
      title: 'Metals and the sea of electrons',
      body: `<p>When metal atoms bond with other metal atoms, neither holds its outer electrons tightly. Instead of belonging to any single pair of atoms, those outer electrons detach and roam freely as a shared “sea” surrounding a regular grid of positive metal cores. This is <span class="term">metallic bonding</span>.</p>
      <p>Because the electrons are free to drift, metals conduct electricity and heat easily. And because the bonding is non-directional, layers of metal atoms can slide past one another under a hammer without breaking the attraction — which is why copper bends into wire while a salt crystal shatters if struck.</p>`,
    },
    {
      title: 'How do we know?',
      body: `<p>In 1916 Gilbert N. Lewis proposed that non-metal atoms bond by sharing pairs of outer electrons. In 1932 Linus Pauling built the electronegativity scale from measured bond energies and showed that covalent and ionic bonds form one continuous spectrum — work that earned him the 1954 Nobel Prize in Chemistry.</p>
      <p>Simple tests confirm the differences: melted salt or salty water conducts electricity because its ions are free to move, whereas pure sugar water does not because covalent sugar molecules stay electrically neutral. X-ray diffraction maps the electron clouds directly inside crystals, showing dense bridges in covalent bonds and separated spheres in salts.</p>`,
    },
    {
      title: 'What the lab leaves out',
      body: `<p>For covalent and ionic pairs, the lab draws just two isolated atoms connected by a single bond. Real compounds form three-dimensional molecules (such as tetrahedral methane) or vast lattices containing trillions of alternating ions (a single grain of salt is a huge Na<sup>+</sup>/Cl<sup>−</sup> checkerboard, not isolated NaCl pairs). Some atoms also share two or three pairs of electrons in double or triple bonds, and real electron clouds are quantum orbitals rather than moving dots.</p>`,
    },
  ],
  everyday: [
    'Table salt (NaCl) forms hard, brittle cubes that melt only at 801 °C because strong ionic attractions lock every ion to six neighbours.',
    'Copper wiring conducts electricity across your home because its delocalised sea of electrons drifts effortlessly under a voltage.',
    'Oil does not mix with water because oil’s C–H bonds (Δχ = 0.35) are nearly non-polar, whereas water’s O–H bonds (Δχ = 1.24) are strongly polar.',
    'Nitrogen makes up about 78 percent of air yet barely reacts with your lungs because its two atoms share three pairs of electrons tightly.',
  ],
  misconception: {
    wrong: 'Every chemical bond is either purely covalent or purely ionic, with a sharp wall between them.',
    right: 'Covalent and ionic are ends of a continuous scale set by electronegativity difference; most bonds between different elements are partly polar.',
  },
  relation: {
    formula: 'Δ<i>χ</i> = |<i>χ</i><sub>B</sub> − <i>χ</i><sub>A</sub>|',
    meaning: 'The electronegativity difference Δχ between two bonded atoms predicts where the bond sits on the continuum: non-polar covalent (&lt; ~0.4), polar covalent (~0.4–1.8) or mostly ionic (&gt; ~1.8).',
  },
  tryThis: [
    'Click Cl₂, CH₄, HCl, H₂O and NaCl in order. Watch the electron cloud bulge gradually toward the more electronegative atom until it transfers across.',
    'Select Cu–Cu (or any two metals such as Fe and Al) to switch into the metallic electron-sea view.',
    'Drag the right-hand atom away from its partner to stretch the bond, then release it and watch the pair settle back.',
    'Pick sodium (Na) and fluorine (F) for the largest electronegativity gap in the lab (Δχ = 3.05, about 90 percent ionic character).',
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 7 — Chemical bonding and molecular geometry', url: 'https://openstax.org/books/chemistry-2e/pages/7-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 6 — Electronic structure and periodic properties', url: 'https://openstax.org/books/chemistry-2e/pages/6-introduction' },
    { title: 'PubChem Periodic Table of Elements', url: 'https://pubchem.ncbi.nlm.nih.gov/periodic-table/' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 300,
      maxHeight: 540,
      label: 'Interactive chemical bond explorer showing electron cloud shift and electronegativity continuum',
    });

    const rand = lab.rng(17);
    let idxA = SYMBOLS.indexOf('H');
    let idxB = SYMBOLS.indexOf('O');
    let showDipole = true;
    let stretch = 0; // -0.25 (compressed) to +0.85 (pulled apart), springs back to 0 when released
    let dragging = false;
    let phase = 0;

    // Drifting electrons for the metallic sea view
    const seaElectrons = Array.from({ length: 28 }, () => ({
      x: rand.range(0.08, 0.92),
      y: rand.range(0.12, 0.88),
      vx: rand.range(-0.18, 0.24),
      vy: rand.range(-0.14, 0.14),
    }));

    const sliderA = lab.slider({
      label: 'Atom A',
      min: 0,
      max: POOL.length - 1,
      step: 1,
      value: idxA,
      format: (i) => {
        const e = POOL[Math.round(i)];
        return `${e.symbol} · ${e.name} (χ ${fmt(e.electronegativity, 2)})`;
      },
      onInput: (v) => { idxA = Math.round(v); stretch = 0; syncReadouts(); draw(); },
    });

    const sliderB = lab.slider({
      label: 'Atom B',
      min: 0,
      max: POOL.length - 1,
      step: 1,
      value: idxB,
      format: (i) => {
        const e = POOL[Math.round(i)];
        return `${e.symbol} · ${e.name} (χ ${fmt(e.electronegativity, 2)})`;
      },
      onInput: (v) => { idxB = Math.round(v); stretch = 0; syncReadouts(); draw(); },
    });

    lab.toggle({
      label: 'Show partial charges & dipole',
      value: showDipole,
      onChange: (v) => { showDipole = v; draw(); },
    });

    function setPair(symA, symB) {
      sliderA.set(SYMBOLS.indexOf(symA));
      sliderB.set(SYMBOLS.indexOf(symB));
    }

    lab.buttons([
      { label: 'Cl₂', onClick: () => setPair('Cl', 'Cl') },
      { label: 'CH₄', onClick: () => setPair('C', 'H') },
      { label: 'HCl', onClick: () => setPair('H', 'Cl') },
      { label: 'NaCl', onClick: () => setPair('Na', 'Cl') },
      { label: 'Cu metal', onClick: () => setPair('Cu', 'Cu') },
      { label: 'H₂O', kind: 'primary', onClick: () => setPair('H', 'O') },
    ]);

    const out = lab.readouts([
      { key: 'pair', label: 'Bond pair' },
      { key: 'en', label: 'Electronegativity (χ)' },
      { key: 'diff', label: 'Difference Δχ' },
      { key: 'type', label: 'Predicted bond' },
      { key: 'ionic', label: 'Ionic character' },
      { key: 'example', label: 'Example' },
    ]);

    const caption = lab.caption('');

    function syncReadouts() {
      const a = POOL[idxA], b = POOL[idxB];
      const info = classifyBond(a, b);
      const ex = EXAMPLES[pairKey(a, b)];
      out.set('pair', `${a.symbol} — ${b.symbol}`);
      out.set('en', `${fmt(a.electronegativity, 2)} vs ${fmt(b.electronegativity, 2)}`);
      out.set('diff', fmt(info.dEN, 2));
      out.set('type', info.label);
      out.set('ionic', info.kind === 'metallic' ? 'Delocalised sea' : `about ${Math.round(info.ionicPct)} %`);
      out.set('example', ex ? `${ex.formula} — ${ex.note}` : (info.kind === 'metallic' ? 'Metal alloy lattice' : 'General pair'));

      if (info.kind === 'metallic') {
        caption.set(`${a.name} and ${b.name} are both metals: outer electrons detach into a shared sea around positive metal cores.`);
      } else if (info.kind === 'nonpolar') {
        caption.set(`Δχ = ${fmt(info.dEN, 2)}: both atoms pull almost equally, sharing the electron cloud symmetrically.`);
      } else if (info.kind === 'polar') {
        const puller = info.dir > 0 ? b.name : a.name;
        caption.set(`Δχ = ${fmt(info.dEN, 2)}: ${puller} pulls the shared electron cloud closer, creating partial charges (δ+ / δ−).`);
      } else {
        const taker = info.dir > 0 ? b.symbol : a.symbol;
        const giver = info.dir > 0 ? a.symbol : b.symbol;
        caption.set(`Δχ = ${fmt(info.dEN, 2)}: ${taker} pulls an electron almost completely from ${giver}, forming attracting ions.`);
      }
    }

    function atomCenters() {
      const { w, h } = view;
      const stageH = h * 0.63;
      const cy = stageH * 0.54;
      const baseHalf = clamp(w * 0.145, 48, 108);
      const half = baseHalf * (1 + stretch);
      return {
        ax: w * 0.5 - half,
        bx: w * 0.5 + half,
        cy,
        baseHalf,
        stageH,
      };
    }

    lab.drag(view, {
      hit(x, y) {
        const a = POOL[idxA], b = POOL[idxB];
        if (classifyBond(a, b).kind === 'metallic') return null;
        const pos = atomCenters();
        if (Math.hypot(x - pos.bx, y - pos.cy) <= 44) return { side: 'B' };
        if (Math.hypot(x - pos.ax, y - pos.cy) <= 44) return { side: 'A' };
        return null;
      },
      move(item, x) {
        dragging = true;
        const pos = atomCenters();
        const halfWanted = item.side === 'B' ? x - view.w * 0.5 : view.w * 0.5 - x;
        stretch = clamp(halfWanted / pos.baseHalf - 1, -0.25, 0.85);
        draw();
      },
      end() {
        dragging = false;
      },
    });

    function drawMetallic(ctx, c, a, b, w, stageH) {
      const padX = clamp(w * 0.12, 22, 76);
      const padY = 26;
      const boxW = w - padX * 2;
      const boxH = stageH - padY - 26;

      // Soft sea background
      ctx.save();
      ctx.fillStyle = c.cold;
      ctx.globalAlpha = c.dark ? 0.16 : 0.12;
      ctx.beginPath();
      ctx.roundRect(padX, padY, boxW, boxH, 12);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(padX + 0.5, padY + 0.5, boxW, boxH, 12);
      ctx.stroke();

      label(ctx, 'Metallic lattice · delocalised electron sea', padX + 10, padY - 7, { color: c.muted, size: 11 });

      // Regular 5x3 grid of positive metal cores
      const cols = w < 440 ? 4 : 5;
      const rows = 3;
      const coreR = clamp(Math.min(boxW / (cols * 3.1), boxH / (rows * 3.0)), 11, 17);
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const cx = padX + ((col + 0.5) / cols) * boxW;
          const cy = padY + ((r + 0.5) / rows) * boxH;
          const sym = (r + col) % 2 === 0 ? a.symbol : b.symbol;
          ctx.beginPath();
          ctx.arc(cx, cy, coreR, 0, TAU);
          ctx.fillStyle = c.paper;
          ctx.fill();
          ctx.strokeStyle = c.accent;
          ctx.lineWidth = 1.6;
          ctx.stroke();
          label(ctx, `${sym}+`, cx, cy + 0.5, { color: c.ink, size: 11, align: 'center', baseline: 'middle', weight: 700, font: 'mono' });
        }
      }

      // Drifting valence electrons
      for (const e of seaElectrons) {
        const ex = padX + e.x * boxW;
        const ey = padY + e.y * boxH;
        ctx.beginPath();
        ctx.arc(ex, ey, 4, 0, TAU);
        ctx.fillStyle = c.cold;
        ctx.fill();
      }

      label(ctx, 'Outer electrons roam freely — carrying current and letting layers bend without snapping', w / 2, stageH - 8, {
        color: c.muted, size: 11, align: 'center',
      });
    }

    function drawPair(ctx, c, a, b, info, w, stageH) {
      const pos = atomCenters();
      const { ax, bx, cy } = pos;
      const compact = w < 440;
      const overlap = clamp(1 - stretch * 1.1, 0, 1);

      // Shift factor: -1 means strongly toward A, +1 means strongly toward B
      const shiftMag = clamp(info.dEN / 2.2, 0, 1);
      const shift = info.dir * shiftMag * overlap;

      const baseR = clamp(w * 0.088, 30, 56);
      // Ionic transfer shrinks cation and swells anion
      const rA = baseR * (1 - shift * 0.34);
      const rB = baseR * (1 + shift * 0.34);

      if (info.kind === 'ionic' && overlap > 0.2) {
        // Draw dashed electrostatic attraction lines between cation and anion
        ctx.save();
        ctx.strokeStyle = c.muted;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        for (const dy of [-12, 0, 12]) {
          ctx.beginPath();
          ctx.moveTo(ax + rA * 0.85, cy + dy);
          ctx.lineTo(bx - rB * 0.85, cy + dy);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Layered field-guide electron-density contours
      const layers = [1.38, 1.15, 0.92];
      layers.forEach((scale, idx) => {
        ctx.save();
        ctx.fillStyle = c.cold;
        ctx.strokeStyle = c.cold;
        ctx.globalAlpha = (c.dark ? 0.14 : 0.11) + idx * 0.05;
        ctx.lineWidth = 1;

        if (info.kind === 'ionic' || overlap < 0.35) {
          // Two separated spherical clouds (bigger on anion, smaller on cation)
          ctx.beginPath();
          ctx.arc(ax, cy, rA * scale * 0.85, 0, TAU);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(bx, cy, rB * scale * 0.85, 0, TAU);
          ctx.fill();
          ctx.stroke();
        } else {
          // Continuous asymmetric dumbbell/oval contour around both nuclei
          const steps = 64;
          ctx.beginPath();
          for (let i = 0; i <= steps; i++) {
            const ang = (i / steps) * TAU;
            const ca = Math.cos(ang), sa = Math.sin(ang);
            // Smoothly blend radius from left lobe (rA) to right lobe (rB) with pinched waist
            const t = (ca + 1) * 0.5;
            const localR = lerp(rA, rB, t) * scale;
            const waist = 1 - 0.16 * (1 - Math.abs(ca)) * (1 - shiftMag * 0.4);
            const span = (bx - ax) * 0.5;
            const cxShift = shift * span * 0.24;
            const px = (ax + bx) * 0.5 + cxShift + ca * (span + localR * 0.72);
            const py = cy + sa * localR * waist;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      });

      // Bonding electron pair dots (shifted toward the more electronegative atom)
      if (overlap > 0.15) {
        const midX = (ax + bx) * 0.5;
        const span = (bx - ax) * 0.5;
        for (let k = 0; k < 2; k++) {
          const p = phase + k * Math.PI;
          let ex, ey;
          if (info.kind === 'ionic') {
            // Transferred pair orbits the anion
            const anionX = info.dir >= 0 ? bx : ax;
            const anionR = (info.dir >= 0 ? rB : rA) * 0.65;
            ex = anionX + Math.cos(p) * anionR;
            ey = cy + Math.sin(p) * anionR;
          } else {
            // Shared pair orbits between the two nuclei, biased toward the puller
            const bias = shift * span * 0.72;
            const rx = Math.max(12, span * (0.68 - Math.abs(shift) * 0.28));
            const ry = baseR * 0.42;
            ex = midX + bias + Math.cos(p) * rx;
            ey = cy + Math.sin(p * 2) * ry * 0.65;
          }
          ctx.beginPath();
          ctx.arc(ex, ey, 4.5, 0, TAU);
          ctx.fillStyle = c.cold;
          ctx.fill();
          ctx.strokeStyle = c.panel;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      // Draw nuclei A and B
      const nucR = compact ? 15 : 18;
      for (const [nx, el] of [[ax, a], [bx, b]]) {
        ctx.beginPath();
        ctx.arc(nx, cy, nucR, 0, TAU);
        ctx.fillStyle = c.paper;
        ctx.fill();
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        label(ctx, el.symbol, nx, cy + 0.5, {
          color: c.ink, size: compact ? 13 : 15, align: 'center', baseline: 'middle', font: 'serif', weight: 700,
        });
        label(ctx, `χ = ${fmt(el.electronegativity, 2)}`, nx, cy + Math.max(rA, rB) + 28, {
          color: c.muted, size: 11, align: 'center', font: 'mono',
        });
      }

      // Partial charges / formal ion charges and dipole arrow
      if (showDipole && info.dir !== 0 && overlap > 0.2) {
        const yCharge = cy - Math.max(rA, rB) - 18;
        const posSym = info.kind === 'ionic' ? '+' : 'δ+';
        const negSym = info.kind === 'ionic' ? '−' : 'δ−';
        const leftLbl = info.dir > 0 ? posSym : negSym;
        const rightLbl = info.dir > 0 ? negSym : posSym;
        const leftCol = info.dir > 0 ? c.hot : c.cold;
        const rightCol = info.dir > 0 ? c.cold : c.hot;

        label(ctx, leftLbl, ax, yCharge, { color: leftCol, size: 14, align: 'center', weight: 700, font: 'mono' });
        label(ctx, rightLbl, bx, yCharge, { color: rightCol, size: 14, align: 'center', weight: 700, font: 'mono' });

        // Dipole arrow pointing from positive end toward negative end
        const fromX = info.dir > 0 ? ax + 22 : bx - 22;
        const toX = info.dir > 0 ? bx - 22 : ax + 22;
        if (Math.abs(toX - fromX) > 24) {
          arrow(ctx, fromX, yCharge - 4, toX, yCharge - 4, { color: c.accent, width: 1.8, head: 7 });
          // Plus cross-tick at the tail of dipole arrow
          const tickX = fromX + (toX > fromX ? 8 : -8);
          ctx.strokeStyle = c.accent;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(tickX, yCharge - 9);
          ctx.lineTo(tickX, yCharge + 1);
          ctx.stroke();
        }
      } else if (showDipole && info.dir === 0) {
        label(ctx, 'Equal pull — no dipole', (ax + bx) * 0.5, cy - baseR - 20, {
          color: c.muted, size: 11, align: 'center',
        });
      }

      // Subtle drag hint
      label(ctx, stretch > 0.45 ? 'Bond stretched — atoms separate' : 'Drag either atom sideways to stretch the bond', w / 2, stageH - 8, {
        color: c.faint, size: 11, align: 'center',
      });
    }

    function drawContinuum(ctx, c, info, w, h) {
      const yTop = Math.round(h * 0.64);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, yTop + 0.5);
      ctx.lineTo(w, yTop + 0.5);
      ctx.stroke();

      const pad = clamp(w * 0.06, 16, 36);
      const barW = w - pad * 2;
      const barH = 14;
      const barY = yTop + 48;
      const maxD = 3.2;
      const mapX = (d) => pad + clamp(d / maxD, 0, 1) * barW;

      label(ctx, 'Electronegativity difference Δχ (a continuum, not hard walls)', pad, yTop + 18, {
        color: c.muted, size: 11, weight: 600,
      });

      // Smooth continuum bar (non-polar -> polar -> ionic)
      const grad = ctx.createLinearGradient(pad, 0, pad + barW, 0);
      if (c.dark) {
        grad.addColorStop(0, '#3a5948');
        grad.addColorStop(0.18, '#3f5a75');
        grad.addColorStop(0.56, '#8a6235');
        grad.addColorStop(1, '#9e4432');
      } else {
        grad.addColorStop(0, '#c6decb');
        grad.addColorStop(0.18, '#b8cfe6');
        grad.addColorStop(0.56, '#ebc496');
        grad.addColorStop(1, '#e09b88');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(pad, barY, barW, barH, 7);
      ctx.fill();
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Soft dashed guidelines at ~0.4 and ~1.8
      for (const mark of [0.4, 1.8]) {
        const mx = mapX(mark);
        ctx.save();
        ctx.strokeStyle = c.ink;
        ctx.globalAlpha = 0.4;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(mx, barY - 2);
        ctx.lineTo(mx, barY + barH + 2);
        ctx.stroke();
        ctx.restore();
      }

      // Zone labels below bar
      const compact = w < 440;
      label(ctx, compact ? 'Non-polar' : 'Non-polar (< 0.4)', pad, barY + barH + 15, { color: c.muted, size: 11 });
      label(ctx, compact ? 'Polar' : 'Polar covalent (~0.4–1.8)', mapX(1.1), barY + barH + 15, { color: c.muted, size: 11, align: 'center' });
      label(ctx, compact ? 'Ionic' : 'Mostly ionic (> 1.8)', pad + barW, barY + barH + 15, { color: c.muted, size: 11, align: 'right' });

      // Reference ticks along bottom
      const refY = barY + barH + 34;
      if (refY < h - 6) {
        for (const t of REF_TICKS) {
          const rx = mapX(t.d);
          ctx.strokeStyle = c.faint;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(rx, barY + barH + 21);
          ctx.lineTo(rx, barY + barH + 25);
          ctx.stroke();
          label(ctx, t.label, rx, refY, { color: c.faint, size: 11, align: t.d === 0 ? 'left' : 'center', font: 'mono' });
        }
      }

      // Current pair marker pin (when not metallic)
      if (info.kind !== 'metallic') {
        const mx = mapX(info.dEN);
        ctx.fillStyle = c.ink;
        ctx.beginPath();
        ctx.moveTo(mx, barY - 1);
        ctx.lineTo(mx - 6, barY - 10);
        ctx.lineTo(mx + 6, barY - 10);
        ctx.closePath();
        ctx.fill();
        label(ctx, fmt(info.dEN, 2), clamp(mx, pad + 18, pad + barW - 18), barY - 13, {
          color: c.ink, size: 11, align: 'center', weight: 700, font: 'mono',
        });
      } else {
        label(ctx, 'Both elements are metals — metallic bonding sits off the covalent–ionic axis', pad + barW / 2, barY - 6, {
          color: c.accent, size: 11, align: 'center', weight: 600,
        });
      }
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const a = POOL[idxA], b = POOL[idxB];
      const info = classifyBond(a, b);
      const stageH = Math.round(h * 0.64);

      if (info.kind === 'metallic') {
        drawMetallic(ctx, c, a, b, w, stageH);
      } else {
        drawPair(ctx, c, a, b, info, w, stageH);
      }
      drawContinuum(ctx, c, info, w, h);
    }

    syncReadouts();
    view.onResize = () => draw();

    lab.loop((dt) => {
      if (!dragging && Math.abs(stretch) > 0.001) {
        stretch *= Math.exp(-dt * 8);
        if (Math.abs(stretch) < 0.002) stretch = 0;
      }
      if (!lab.reducedMotion) {
        phase = (phase + dt * 2.1) % TAU;
        for (const e of seaElectrons) {
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          if (e.x < 0.04) { e.x = 0.04; e.vx = Math.abs(e.vx); }
          if (e.x > 0.96) { e.x = 0.96; e.vx = -Math.abs(e.vx); }
          if (e.y < 0.08) { e.y = 0.08; e.vy = Math.abs(e.vy); }
          if (e.y > 0.92) { e.y = 0.92; e.vy = -Math.abs(e.vy); }
        }
      }
      draw();
    });
  },
};
