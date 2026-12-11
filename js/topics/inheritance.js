import { fmt, label } from '../kit.js';

// Genetic modes: 1-gene pea colour (3:1), ABO blood types (co-dominance), 2-gene peas (9:3:3:1).
const MODES = {
  single: {
    name: 'Pea seed colour (1 gene)',
    parents: [
      { value: 'YY', label: 'YY (yellow)', gametes: ['Y', 'Y'] },
      { value: 'Yy', label: 'Yy (yellow)', gametes: ['Y', 'y'] },
      { value: 'yy', label: 'yy (green)', gametes: ['y', 'y'] },
    ],
    defaultP1: 'Yy',
    defaultP2: 'Yy',
    combine(g1, g2) {
      return g1 === 'Y' || g2 === 'Y' ? (g1 === g2 ? 'YY' : 'Yy') : 'yy';
    },
    phenotype(geno) {
      return geno.includes('Y') ? 'Yellow' : 'Green';
    },
    phenotypes: [
      { key: 'Yellow', label: 'Yellow seed', colorKey: 'warn' },
      { key: 'Green', label: 'Green seed', colorKey: 'accent' },
    ],
  },
  abo: {
    name: 'ABO blood type (co-dominance)',
    parents: [
      { value: 'Ai', label: 'Iᴬi (A)', gametes: ['Iᴬ', 'i'] },
      { value: 'Bi', label: 'Iᴮi (B)', gametes: ['Iᴮ', 'i'] },
      { value: 'AB', label: 'IᴬIᴮ (AB)', gametes: ['Iᴬ', 'Iᴮ'] },
      { value: 'ii', label: 'ii (O)', gametes: ['i', 'i'] },
    ],
    defaultP1: 'Ai',
    defaultP2: 'Bi',
    combine(g1, g2) {
      const order = { 'Iᴬ': 0, 'Iᴮ': 1, i: 2 };
      const pair = [g1, g2].sort((a, b) => order[a] - order[b]);
      return pair[0] + pair[1];
    },
    phenotype(geno) {
      const hasA = geno.includes('Iᴬ');
      const hasB = geno.includes('Iᴮ');
      if (hasA && hasB) return 'Type AB';
      if (hasA) return 'Type A';
      if (hasB) return 'Type B';
      return 'Type O';
    },
    phenotypes: [
      { key: 'Type A', label: 'Type A', colorKey: 'hot' },
      { key: 'Type B', label: 'Type B', colorKey: 'cold' },
      { key: 'Type AB', label: 'Type AB', colorKey: 'warn' },
      { key: 'Type O', label: 'Type O', colorKey: 'accent' },
    ],
  },
  dihybrid: {
    name: 'Pea colour & shape (2 genes)',
    parents: [
      { value: 'rryy', label: 'rryy', gametes: ['ry', 'ry', 'ry', 'ry'] },
      { value: 'Rryy', label: 'Rryy', gametes: ['Ry', 'Ry', 'ry', 'ry'] },
      { value: 'rrYy', label: 'rrYy', gametes: ['rY', 'ry', 'rY', 'ry'] },
      { value: 'RrYy', label: 'RrYy', gametes: ['RY', 'Ry', 'rY', 'ry'] },
    ],
    defaultP1: 'RrYy',
    defaultP2: 'RrYy',
    combine(g1, g2) {
      const r = [g1[0], g2[0]].sort().join('');
      const y = [g1[1], g2[1]].sort().join('');
      return r + y;
    },
    phenotype(geno) {
      const round = geno.includes('R');
      const yellow = geno.includes('Y');
      if (round && yellow) return 'Round yellow';
      if (round && !yellow) return 'Round green';
      if (!round && yellow) return 'Wrinkled yellow';
      return 'Wrinkled green';
    },
    phenotypes: [
      { key: 'Round yellow', label: 'Round yellow', colorKey: 'warn' },
      { key: 'Round green', label: 'Round green', colorKey: 'accent' },
      { key: 'Wrinkled yellow', label: 'Wrinkled yellow', colorKey: 'hot' },
      { key: 'Wrinkled green', label: 'Wrinkled green', colorKey: 'cold' },
    ],
  },
};

function gcd(a, b) {
  let x = Math.abs(a), y = Math.abs(b);
  while (y) { const t = y; y = x % y; x = t; }
  return x || 1;
}

export default {
  id: 'inheritance',
  title: 'Genes and inheritance',
  field: 'biology',
  simple: [
    'You inherit two copies of almost every gene — one from each parent — and each gene can come in different versions.',
    'Some versions mask others, and each child gets a fresh random mix from both parents.',
    'These rules explain why family traits can skip a generation, how blood types pass down, and how plant breeders create new varieties.',
  ],
  sections: [
    {
      title: 'Why children resemble both parents',
      body: `<p>You might have your mother’s nose and your father’s curls, or a trait that skipped your parents completely. That happens because most cells in animals and plants carry two copies of every chromosome — one from each parent.</p>
      <p>Each gene can come in different versions called <span class="term" data-def="One version of a gene, such as the yellow or green seed version in garden peas.">alleles</span>. In garden peas, for example, one allele makes yellow seeds and another makes green seeds.</p>
      <p>The pair of alleles an organism carries is its <span class="term" data-def="The pair of gene versions an organism carries, even if one is hidden.">genotype</span>. The trait that actually shows up is its <span class="term" data-def="The visible trait that shows up, such as yellow seeds or type A blood.">phenotype</span>. Two plants can look identical while carrying different hidden alleles.</p>`,
    },
    {
      title: 'Hidden traits and the Punnett square',
      body: `<p>When a pea plant carries one yellow allele and one green allele, its seeds are yellow. The yellow allele is <span class="term" data-def="A gene version that shows up in the trait even when only one copy is present.">dominant</span>, while the green allele is <span class="term" data-def="A gene version that is masked by a dominant one and only shows up when both copies match.">recessive</span>. The recessive allele is not erased. It is only masked, and it can pass unchanged to the next generation.</p>
      <p>When parents make egg or pollen cells — called <span class="term" data-def="An egg, sperm or pollen cell that carries one random copy of each gene.">gametes</span> — each gamete gets only one allele from each pair at random. A <span class="term" data-def="A grid that lists every equally likely combination of alleles a child could inherit from two parents.">Punnett square</span> lists every equally likely combination.</p>
      <p>Cross two yellow pea plants that each carry a hidden green allele. Three of the four boxes give yellow seeds and one gives green — a 3 : 1 ratio. Look in the lab above to see that four-box grid in action.</p>`,
    },
    {
      title: 'Chance resets with every child',
      body: `<p>A Punnett square gives probabilities, not quotas. Each fertilisation is an independent draw from the parents’ alleles, much like flipping coins.</p>
      <p>With only four or ten offspring, random chance often pulls the counts far from 3 : 1. Over a hundred or a thousand offspring, random swings average out and the observed bars settle tightly onto the expected ratios.</p>`,
    },
    {
      title: 'Beyond simple dominant and recessive',
      body: `<p>Not every gene has one allele that hides the other. Human ABO blood types use three alleles: A, B and O. Both A and B are dominant over O, but they are <span class="term" data-def="When two different gene versions both show up side by side instead of one hiding the other.">co-dominant</span> with each other. Someone who inherits both puts both sugar markers on their red blood cells and has type AB blood.</p>
      <p>Even more commonly, traits such as height, skin tone and blood pressure are <span class="term" data-def="Shaped by many genes working together alongside environment, rather than a single gene.">polygenic</span>. Dozens or thousands of genes act together alongside nutrition and environment, producing smooth variation rather than a few neat categories.</p>`,
    },
    {
      title: 'Genotype symbols and two-gene crosses',
      deeper: true,
      body: `<p>Geneticists write a dominant allele with a capital letter (<em>Y</em>) and a recessive allele with a lowercase letter (<em>y</em>). An individual with two matching alleles (<em>YY</em> or <em>yy</em>) is <span class="term" data-def="Carrying two matching versions of a gene, such as YY or yy.">homozygous</span>; one with two different alleles (<em>Yy</em>) is <span class="term" data-def="Carrying two different versions of a gene, such as Yy.">heterozygous</span>.</p>
      <p>Crossing two <em>Yy</em> parents gives genotypes <em>YY</em>, <em>Yy</em>, <em>Yy</em> and <em>yy</em> — a 3 : 1 ratio of yellow to green phenotypes. Tracking two independent genes at once (<em>RrYy</em> × <em>RrYy</em>) produces 16 squares and the classic 9 : 3 : 3 : 1 ratio. Over many offspring, the law of large numbers brings observed counts tightly onto these expected ratios.</p>
      <p>In standard blood-group notation, the three ABO alleles are written I<sup>A</sup>, I<sup>B</sup> and i. A person with genotype I<sup>A</sup>I<sup>B</sup> produces both sugar markers and has type AB blood, while type O (ii) carries neither.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Between 1856 and 1863, Gregor Mendel bred about 28,000 pea plants in a monastery garden in Brno and published his findings in 1866. By counting thousands of seeds across generations, he showed that traits are passed on as discrete particles rather than blended fluids — long before anyone knew what chromosomes or DNA did. His work was overlooked until 1900, when Hugo de Vries, Carl Correns and Erich von Tschermak independently rediscovered his ratios, and Reginald Punnett soon introduced the square grid still used today.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>Genes located close together on the same chromosome tend to travel as a linked package rather than sorting independently, unless chromosome segments swap during meiosis. The model also leaves out sex-linked genes on the X and Y chromosomes, incomplete dominance (where heterozygotes show an intermediate blend), new mutations, and the environment’s role in shaping how genes are expressed.</p>`,
    },
  ],
  everyday: [
    'Two brown-eyed parents can have a blue-eyed child if both carry a hidden recessive allele.',
    'Blood banks match ABO types because the I<sup>A</sup> and I<sup>B</sup> alleles put different sugar markers on red blood cells while type O (ii) carries neither.',
    'Red-green colour blindness is much more common in men because the gene sits on the X chromosome, where men have only one copy.',
    'Plant breeders cross varieties to combine traits such as disease resistance and yield using the same rules Mendel found in peas.',
  ],
  misconception: {
    wrong: 'If two carrier parents have a 1-in-4 chance of a recessive trait and their first child has it, their next three children cannot inherit it.',
    right: 'Each child is an independent draw from the parents’ alleles. The chance stays 1 in 4 every time, regardless of earlier children.',
  },
  relation: {
    formula: '<i>P</i>(<i>A</i> and <i>B</i>) = <i>P</i>(<i>A</i>) × <i>P</i>(<i>B</i>)',
    meaning: 'For independent alleles, the probability of inheriting one specific allele from each parent is the product of their individual chances — giving ½ × ½ = ¼ for each box of a 2 × 2 square.',
  },
  tryThis: [
    'Click “1 offspring” a few times, then “10 offspring”. Notice how small groups wander far from the expected 3 : 1 ratio.',
    'Click “100 offspring” twice and watch the solid bars settle onto the hollow expected outlines.',
    'Switch Trait to “ABO blood”. Two parents with types A and B can have children with all four blood types: A, B, AB and O.',
    'Switch to “2 pea genes” to see the 16-box grid and watch the 9 : 3 : 3 : 1 ratio appear as you add offspring.',
  ],
  predict: {
    question: 'Two yellow pea plants that each carry a hidden green allele have just 10 offspring. Will exactly 3 in every 4 be yellow?',
    options: ['Yes, exactly 3 : 1 every time', 'Probably not: small groups wander', 'No, it will be nearer 1 : 1'],
    answer: 1,
    check: 'Click “Clear”, then “10 offspring”. Compare the solid bars with the hollow expected outlines.',
    explain: 'A 3 : 1 ratio is a chance for each offspring, not a quota. With only ten, the counts often wander far from it; with hundreds, they settle close to it.',
  },
  quiz: [
    {
      q: 'Two pea plants with yellow seeds produce some offspring with green seeds. How is that possible?',
      options: ['Both parents carry a hidden green allele', 'The yellow colour faded as it passed down', 'The green seeds grew a brand-new gene'],
      answer: 0,
      why: 'Yellow is dominant, so a plant with one yellow and one green allele looks yellow. An offspring that gets the green allele from both parents has green seeds.',
    },
    {
      q: 'Two carrier parents have a 1-in-4 chance of a child with a recessive trait. Their first child has it. What is the chance for their next child?',
      options: ['Zero, because the 1 in 4 is used up', 'Still 1 in 4, the same as before', 'Higher, because it runs in the family'],
      answer: 1,
      why: 'Each child is an independent draw from the parents’ alleles, like a fresh coin toss. Earlier children do not change the odds, so the chance stays 1 in 4.',
    },
    {
      q: 'One parent has type A blood and the other has type B. Could their child have type O blood?',
      options: ['No, type O needs a type O parent', 'No, the child must be A, B or AB', 'Yes, if both parents carry an O allele'],
      answer: 2,
      why: 'A type A parent can carry a hidden O allele, and so can a type B parent. A child who inherits an O allele from each parent has type O blood.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 12 — Mendel’s Experiments and Heredity', url: 'https://openstax.org/books/biology-2e/pages/12-introduction' },
    { title: 'OpenStax Biology 2e, ch. 10 — Cell Reproduction', url: 'https://openstax.org/books/biology-2e/pages/10-introduction' },
    { title: 'OpenStax Biology 2e, ch. 14 — DNA Structure and Function', url: 'https://openstax.org/books/biology-2e/pages/14-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 380,
      maxHeight: 540,
      label: 'Punnett square and expected versus observed offspring chart',
    });

    const rand = lab.rng(1866);
    let modeKey = 'single';
    let p1Val = MODES.single.defaultP1;
    let p2Val = MODES.single.defaultP2;
    let counts = {};
    let total = 0;
    let selectedPheno = null;
    let flashCell = null; // { r, col, age }
    let cellBoxes = [];

    function currentMode() { return MODES[modeKey]; }
    function parentObj(val) {
      const m = currentMode();
      return m.parents.find((p) => p.value === val) || m.parents[0];
    }

    function gridData() {
      const m = currentMode();
      const g1 = parentObj(p1Val).gametes;
      const g2 = parentObj(p2Val).gametes;
      const cells = [];
      const expCounts = {};
      for (const ph of m.phenotypes) expCounts[ph.key] = 0;
      for (let r = 0; r < g2.length; r++) {
        const row = [];
        for (let col = 0; col < g1.length; col++) {
          const geno = m.combine(g1[col], g2[r]);
          const pheno = m.phenotype(geno);
          expCounts[pheno] = (expCounts[pheno] || 0) + 1;
          row.push({ geno, pheno, r, col });
        }
        cells.push(row);
      }
      const nCells = g1.length * g2.length;
      return { g1, g2, cells, expCounts, nCells };
    }

    function resetCounts() {
      counts = {};
      for (const ph of currentMode().phenotypes) counts[ph.key] = 0;
      total = 0;
      flashCell = null;
    }

    function sampleOffspring(n) {
      const { g1, g2, cells } = gridData();
      let lastR = 0, lastC = 0;
      for (let i = 0; i < n; i++) {
        const col = rand.int(0, g1.length - 1);
        const r = rand.int(0, g2.length - 1);
        const pheno = cells[r][col].pheno;
        counts[pheno] = (counts[pheno] || 0) + 1;
        total++;
        lastR = r;
        lastC = col;
      }
      flashCell = { r: lastR, col: lastC, age: 0 };
      updateReadouts();
      draw();
    }

    // Dynamic parent selector helper: re-renders buttons inside a single .seg container
    function makeParentChoice(title, onPick) {
      const wrap = lab.element('div', 'ctl ctl-choice', { host: lab.controls });
      const legend = document.createElement('div');
      legend.className = 'ctl-label';
      legend.textContent = title;
      const group = document.createElement('div');
      group.className = 'seg';
      group.setAttribute('role', 'radiogroup');
      group.setAttribute('aria-label', title);
      wrap.append(legend, group);
      let current = '';
      let buttons = [];
      return {
        setOptions(options, initial) {
          group.innerHTML = '';
          current = initial;
          buttons = options.map((o) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'seg-btn';
            b.textContent = o.label;
            b.dataset.value = o.value;
            b.setAttribute('role', 'radio');
            b.setAttribute('aria-checked', String(o.value === initial));
            b.addEventListener('click', () => {
              current = o.value;
              buttons.forEach((btn) => btn.setAttribute('aria-checked', String(btn.dataset.value === current)));
              onPick(o.value);
            });
            group.append(b);
            return b;
          });
        },
      };
    }

    lab.choice({
      label: 'Trait',
      options: [
        { value: 'single', label: 'Pea colour' },
        { value: 'abo', label: 'ABO blood' },
        { value: 'dihybrid', label: '2 pea genes' },
      ],
      value: modeKey,
      onChange: (v) => {
        modeKey = v;
        const m = currentMode();
        p1Val = m.defaultP1;
        p2Val = m.defaultP2;
        selectedPheno = null;
        p1Ctl.setOptions(m.parents, p1Val);
        p2Ctl.setOptions(m.parents, p2Val);
        resetCounts();
        sampleOffspring(20);
      },
    });

    const p1Ctl = makeParentChoice('Parent 1 (top)', (v) => {
      p1Val = v;
      selectedPheno = null;
      resetCounts();
      sampleOffspring(20);
    });
    const p2Ctl = makeParentChoice('Parent 2 (side)', (v) => {
      p2Val = v;
      selectedPheno = null;
      resetCounts();
      sampleOffspring(20);
    });

    p1Ctl.setOptions(MODES.single.parents, p1Val);
    p2Ctl.setOptions(MODES.single.parents, p2Val);

    lab.buttons([
      { label: 'Clear', onClick: () => { resetCounts(); updateReadouts(); draw(); } },
      { label: '1 offspring', onClick: () => sampleOffspring(1) },
      { label: '10 offspring', onClick: () => sampleOffspring(10) },
      { label: '100 offspring', kind: 'primary', onClick: () => sampleOffspring(100) },
    ]);

    const out = lab.readouts([
      { key: 'cross', label: 'Parents crossed' },
      { key: 'ratio', label: 'Expected ratio' },
      { key: 'n', label: 'Simulated offspring' },
      { key: 'err', label: 'Biggest gap' },
    ]);

    const cap = lab.caption('Click any cell in the Punnett square to highlight all combinations that produce that phenotype.');

    function updateReadouts() {
      const m = currentMode();
      const { expCounts, nCells } = gridData();
      const p1Lab = parentObj(p1Val).label.split(' ')[0];
      const p2Lab = parentObj(p2Val).label.split(' ')[0];
      out.set('cross', `${p1Lab} × ${p2Lab}`);

      const nonZero = m.phenotypes.map((p) => expCounts[p.key]).filter((v) => v > 0);
      const d = nonZero.reduce((a, b) => gcd(a, b), nonZero[0] || 1);
      out.set('ratio', nonZero.map((v) => v / d).join(' : '));
      out.set('n', String(total));

      if (total > 0) {
        let maxDiff = 0;
        for (const ph of m.phenotypes) {
          const expP = (expCounts[ph.key] / nCells) * 100;
          const obsP = ((counts[ph.key] || 0) / total) * 100;
          maxDiff = Math.max(maxDiff, Math.abs(expP - obsP));
        }
        out.set('err', fmt(maxDiff, 1, '%'));
      } else {
        out.set('err', '—');
      }

      if (selectedPheno) {
        const exp = expCounts[selectedPheno] || 0;
        cap.set(`${selectedPheno}: ${exp} of ${nCells} squares (${fmt((exp / nCells) * 100, 1, '%')} expected per child). Click again to clear highlight.`);
      } else {
        cap.set('Hollow bars show expected percentages from the Punnett square; solid bars show random simulated offspring.');
      }
    }

    lab.on(view.el, 'pointerdown', (e) => {
      const p = view.point(e);
      for (const box of cellBoxes) {
        if (p.x >= box.x && p.x <= box.x + box.w && p.y >= box.y && p.y <= box.y + box.h) {
          selectedPheno = selectedPheno === box.pheno ? null : box.pheno;
          updateReadouts();
          draw();
          return;
        }
      }
    });

    function drawPeaOrIcon(ctx, x, y, r, pheno, color, c) {
      ctx.save();
      ctx.fillStyle = color;
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (pheno.startsWith('Wrinkled')) {
        const spikes = 10;
        for (let i = 0; i < spikes; i++) {
          const a = (i / spikes) * Math.PI * 2;
          const rad = i % 2 === 0 ? r : r * 0.72;
          const px = x + Math.cos(a) * rad;
          const py = y + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else {
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      cellBoxes = [];

      const m = currentMode();
      const { g1, g2, cells, expCounts, nCells } = gridData();
      const dim = g1.length; // 2 or 4
      const phenoColor = (key) => {
        const ph = m.phenotypes.find((p) => p.key === key);
        return ph ? c[ph.colorKey] : c.accent;
      };

      const stacked = w < 540;
      const pad = 14;

      // Layout regions: Punnett square + Expected vs Observed bars
      let sqX, sqY, sqSize, chX, chY, chW, chH;
      if (!stacked) {
        sqSize = Math.min(h - 68, w * 0.48 - 36);
        sqX = pad + 34;
        sqY = 48;
        chX = sqX + sqSize + 34;
        chY = 48;
        chW = w - chX - pad;
        chH = h - 68;
      } else {
        sqSize = Math.min(w - 64, h * 0.50 - 30);
        sqX = (w - sqSize) / 2 + 12;
        sqY = 42;
        chX = pad;
        chY = sqY + sqSize + 28;
        chW = w - 2 * pad;
        chH = h - chY - 12;
      }

      // Titles
      label(ctx, `Punnett square · ${m.name}`, sqX - 24, 20, { color: c.muted, size: 12, weight: 600 });
      if (!stacked) {
        label(ctx, `Expected vs simulated (${total} offspring)`, chX, 20, { color: c.muted, size: 12, weight: 600 });
      } else {
        label(ctx, `Expected vs simulated (${total} offspring)`, chX, chY - 8, { color: c.muted, size: 11, weight: 600 });
      }

      // Draw Punnett square
      const cell = sqSize / dim;
      for (let col = 0; col < dim; col++) {
        label(ctx, g1[col], sqX + (col + 0.5) * cell, sqY - 8, {
          color: c.ink, size: dim === 4 ? 11 : 13, align: 'center', weight: 700, font: 'mono',
        });
      }
      for (let r = 0; r < dim; r++) {
        label(ctx, g2[r], sqX - 8, sqY + (r + 0.5) * cell + 4, {
          color: c.ink, size: dim === 4 ? 11 : 13, align: 'right', weight: 700, font: 'mono',
        });
      }

      for (let r = 0; r < dim; r++) {
        for (let col = 0; col < dim; col++) {
          const item = cells[r][col];
          const x = sqX + col * cell;
          const y = sqY + r * cell;
          const colr = phenoColor(item.pheno);
          const dimmed = selectedPheno && selectedPheno !== item.pheno;
          const isFlash = flashCell && flashCell.r === r && flashCell.col === col && flashCell.age < 0.45;

          cellBoxes.push({ x, y, w: cell, h: cell, pheno: item.pheno });

          ctx.save();
          ctx.fillStyle = colr;
          ctx.globalAlpha = dimmed ? 0.06 : isFlash ? 0.34 : 0.16;
          ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
          ctx.restore();

          ctx.strokeStyle = selectedPheno === item.pheno ? colr : c.rule;
          ctx.lineWidth = selectedPheno === item.pheno ? 2 : 1;
          ctx.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1);

          const cx = x + cell / 2;
          const cy = y + cell / 2;
          const showIcon = cell >= 42;
          if (showIcon) {
            drawPeaOrIcon(ctx, cx, cy - (dim === 4 ? 9 : 13), dim === 4 ? 5.5 : 9, item.pheno, colr, c);
            label(ctx, item.geno, cx, cy + (dim === 4 ? 11 : 12), {
              color: dimmed ? c.faint : c.ink,
              size: dim === 4 ? 11 : 14,
              align: 'center',
              weight: 700,
              font: 'mono',
            });
            if (dim === 2 && cell >= 76) {
              label(ctx, item.pheno, cx, cy + 28, {
                color: dimmed ? c.faint : c.muted, size: 11, align: 'center',
              });
            }
          } else {
            label(ctx, item.geno, cx, cy + 4, {
              color: dimmed ? c.faint : c.ink, size: 11, align: 'center', weight: 700, font: 'mono',
            });
          }
        }
      }

      // Draw Expected vs Observed horizontal bar chart
      const phs = m.phenotypes;
      const rowGap = Math.min(stacked ? 30 : 54, Math.max(24, (chH - 22) / phs.length));
      const barH = stacked ? 7 : 11;
      const barWMax = Math.max(80, chW - 8);

      // Legend at top of chart
      if (!stacked) {
        ctx.strokeStyle = c.muted;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(chX + 0.5, chY - 4, 14, 8);
        label(ctx, 'Expected %', chX + 20, chY + 4, { color: c.muted, size: 11 });
        ctx.fillStyle = c.accent;
        ctx.fillRect(chX + 96, chY - 4, 14, 8);
        label(ctx, 'Simulated %', chX + 116, chY + 4, { color: c.muted, size: 11 });
      }

      const startY = stacked ? chY + 4 : chY + 24;
      for (let i = 0; i < phs.length; i++) {
        const ph = phs[i];
        const y0 = startY + i * rowGap;
        const colr = c[ph.colorKey];
        const expFrac = expCounts[ph.key] / nCells;
        const obsCount = counts[ph.key] || 0;
        const obsFrac = total > 0 ? obsCount / total : 0;
        const dimmed = selectedPheno && selectedPheno !== ph.key;

        // Phenotype name + counts
        drawPeaOrIcon(ctx, chX + 6, y0 + 5, 5, ph.key, colr, c);
        label(ctx, ph.label, chX + 16, y0 + 9, {
          color: dimmed ? c.faint : c.ink, size: 12, weight: 600,
        });
        const statText = total > 0
          ? `exp ${fmt(expFrac * 100, 0, '%')} · got ${fmt(obsFrac * 100, 0, '%')} (${obsCount})`
          : `exp ${fmt(expFrac * 100, 0, '%')} · got —`;
        label(ctx, statText, chX + barWMax, y0 + 9, {
          color: c.muted, size: 11, align: 'right', font: 'mono',
        });

        const by = y0 + 14;
        // Background track
        ctx.fillStyle = c.rule;
        ctx.globalAlpha = 0.35;
        ctx.fillRect(chX, by, barWMax, barH);
        ctx.globalAlpha = 1;

        // Observed solid bar
        if (total > 0 && obsFrac > 0) {
          ctx.fillStyle = colr;
          ctx.globalAlpha = dimmed ? 0.25 : 0.85;
          ctx.fillRect(chX, by, Math.max(2, obsFrac * barWMax), barH);
          ctx.globalAlpha = 1;
        }

        // Expected marker outline + vertical tick
        const expW = expFrac * barWMax;
        if (expW > 0) {
          ctx.strokeStyle = c.ink;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(chX + 0.5, by + 0.5, Math.max(1, expW - 1), barH - 1);
        }
      }

      // Scale ticks along bottom of bars
      const axisY = startY + phs.length * rowGap + 2;
      if (axisY + 12 < h) {
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(chX, axisY);
        ctx.lineTo(chX + barWMax, axisY);
        ctx.stroke();
        for (const pct of [0, 25, 50, 75, 100]) {
          const tx = chX + (pct / 100) * barWMax;
          label(ctx, `${pct}%`, tx, axisY + 12, {
            color: c.faint, size: 11, align: pct === 0 ? 'left' : pct === 100 ? 'right' : 'center', font: 'mono',
          });
        }
      }
    }

    view.onResize = () => draw();
    resetCounts();
    sampleOffspring(20);

    lab.loop((dt) => {
      if (flashCell && flashCell.age < 0.5) {
        flashCell.age += dt;
        draw();
      }
    });
  },
};
