import { clamp, label, arrow } from '../kit.js';

// Standard genetic code: 64 mRNA codons -> 20 amino acids + 3 stop signals.
const CODON_TABLE = {
  UUU: 'Phe', UUC: 'Phe', UUA: 'Leu', UUG: 'Leu',
  UCU: 'Ser', UCC: 'Ser', UCA: 'Ser', UCG: 'Ser',
  UAU: 'Tyr', UAC: 'Tyr', UAA: 'STOP', UAG: 'STOP',
  UGU: 'Cys', UGC: 'Cys', UGA: 'STOP', UGG: 'Trp',
  CUU: 'Leu', CUC: 'Leu', CUA: 'Leu', CUG: 'Leu',
  CCU: 'Pro', CCC: 'Pro', CCA: 'Pro', CCG: 'Pro',
  CAU: 'His', CAC: 'His', CAA: 'Gln', CAG: 'Gln',
  CGU: 'Arg', CGC: 'Arg', CGA: 'Arg', CGG: 'Arg',
  AUU: 'Ile', AUC: 'Ile', AUA: 'Ile', AUG: 'Met',
  ACU: 'Thr', ACC: 'Thr', ACA: 'Thr', ACG: 'Thr',
  AAU: 'Asn', AAC: 'Asn', AAA: 'Lys', AAG: 'Lys',
  AGU: 'Ser', AGC: 'Ser', AGA: 'Arg', AGG: 'Arg',
  GUU: 'Val', GUC: 'Val', GUA: 'Val', GUG: 'Val',
  GCU: 'Ala', GCC: 'Ala', GCA: 'Ala', GCG: 'Ala',
  GAU: 'Asp', GAC: 'Asp', GAA: 'Glu', GAG: 'Glu',
  GGU: 'Gly', GGC: 'Gly', GGA: 'Gly', GGG: 'Gly',
};

const COMP_DNA = { A: 'T', T: 'A', C: 'G', G: 'C' };
const NEXT_BASE = { A: 'T', T: 'C', C: 'G', G: 'A' };

// Original 24-base (8-codon) coding strand: starts with ATG (Met), ends with TAA (STOP).
// GCT (Ala) has 4-fold degeneracy at position 6; AAG (Lys) turns into TAG (STOP) at position 13.
const WILD_CODING = 'ATGGCTTTCGGTAAGTGCGACTAA';

function transcribe(coding) {
  return coding.replace(/T/g, 'U');
}

function complement(dna) {
  let out = '';
  for (let i = 0; i < dna.length; i++) out += COMP_DNA[dna[i]] || 'A';
  return out;
}

function translate(mrna) {
  const codons = [];
  const protein = [];
  let started = false;
  let stopped = false;
  let startCodon = -1;
  let stopCodon = -1;
  const n = Math.floor(mrna.length / 3);
  for (let i = 0; i < n; i++) {
    const seq = mrna.slice(i * 3, i * 3 + 3);
    const aa = CODON_TABLE[seq] || '???';
    let role = 'unused';
    if (!started) {
      if (seq === 'AUG') {
        started = true;
        startCodon = i;
        role = 'start';
        protein.push(aa);
      }
    } else if (!stopped) {
      if (aa === 'STOP') {
        stopped = true;
        stopCodon = i;
        role = 'stop';
      } else {
        role = 'coding';
        protein.push(aa);
      }
    }
    codons.push({ seq, aa, role, index: i });
  }
  return { codons, protein, started, stopped, startCodon, stopCodon };
}

function classifyMutation(coding, wildCoding) {
  if (coding === wildCoding) return 'Original sequence';
  const cur = translate(transcribe(coding));
  const ref = translate(transcribe(wildCoding));
  if (!cur.started) return 'Start codon lost (no protein)';
  const lenDiff = coding.length - wildCoding.length;
  if (lenDiff !== 0 && lenDiff % 3 !== 0) {
    const labelDiff = lenDiff > 0 ? `+${lenDiff}` : `${lenDiff}`;
    return `Frameshift (${labelDiff} base${Math.abs(lenDiff) === 1 ? '' : 's'})`;
  }
  if (cur.protein.join('-') === ref.protein.join('-')) return 'Silent (same protein)';
  if (cur.protein.length < ref.protein.length) return `Nonsense (early stop at ${cur.protein.length + 1})`;
  if (cur.protein.length > ref.protein.length) return 'Stop lost (protein lengthened)';
  let diffs = 0;
  for (let i = 0; i < cur.protein.length; i++) {
    if (cur.protein[i] !== ref.protein[i]) diffs++;
  }
  return `Missense (${diffs} amino acid${diffs === 1 ? '' : 's'} changed)`;
}

export default {
  id: 'dna-protein',
  title: 'DNA, RNA and protein',
  field: 'biology',
  sections: [
    {
      title: 'A four-letter recipe',
      body: `<p>Every cell in your body carries the same instruction manual, written in <span class="term">DNA</span> (deoxyribonucleic acid). DNA is a twisted ladder — a double helix — whose rungs are pairs of four chemical units called <span class="term">bases</span>: adenine (A), thymine (T), cytosine (C) and guanine (G).</p>
      <p>The pairing rules are strict: A always pairs with T, and C always pairs with G. Because each strand determines the exact sequence of its partner, a cell can unzip the ladder and build two identical copies whenever it divides. The human genome holds about 3.1 billion base pairs, including roughly 20,000 protein-coding <span class="term">genes</span>.</p>`,
    },
    {
      title: 'Transcription: copying a gene into mRNA',
      body: `<p>In cells with a nucleus, DNA stays inside the nucleus like a reference book that never leaves the library. When a cell needs a protein, an enzyme unzips the relevant gene and builds a single-stranded working copy called <span class="term">messenger RNA</span> (<span class="term">mRNA</span>). This step is <span class="term">transcription</span>.</p>
      <p>The enzyme reads the DNA <span class="term">template strand</span> (3′ to 5′) and pairs each DNA base with its RNA partner. RNA uses uracil (U) instead of thymine (T), so an A on the template pairs with U on the mRNA. As a result, the mRNA sequence matches the opposite DNA <span class="term">coding strand</span>, with U in place of every T.</p>`,
    },
    {
      title: 'Translation: reading three letters at a time',
      body: `<p>The mRNA leaves the nucleus and threads through a molecular machine called a <span class="term">ribosome</span>. The ribosome reads the message in non-overlapping triplets called <span class="term">codons</span> — a process called <span class="term">translation</span>. Four letters taken three at a time give 4<sup>3</sup> = 64 possible codons, which map to the 20 standard amino acids plus three stop signals.</p>
      <p>Translation starts at the <span class="term">start codon</span> AUG (which also places methionine as the first amino acid) and halts at any of the three <span class="term">stop codons</span> (UAA, UAG or UGA). Because 61 coding codons share only 20 amino acids, most amino acids have several codons, often differing only in the third letter.</p>`,
    },
    {
      title: 'Mutations: small typos, different outcomes',
      body: `<p>Copying billions of letters occasionally produces a typo, or <span class="term">mutation</span>. What happens to the protein depends on which letter changes and how:</p>
      <ul>
        <li><strong>Silent mutation</strong> — a base changes, but the new codon still specifies the same amino acid.</li>
        <li><strong>Missense mutation</strong> — a base changes one amino acid to another, which may have little effect or may alter how the protein works.</li>
        <li><strong>Nonsense mutation</strong> — a coding codon turns into a stop codon, cutting the protein short.</li>
        <li><strong>Frameshift mutation</strong> — inserting or deleting one or two bases shifts every downstream triplet out of alignment, scrambling the rest of the chain.</li>
      </ul>`,
    },
    {
      title: 'How do we know?',
      body: `<p>In 1953 James Watson and Francis Crick worked out the double-helix structure of DNA, drawing on X-ray diffraction measurements made by Rosalind Franklin and Maurice Wilkins. Crick, Watson and Wilkins shared the 1962 Nobel Prize in Physiology or Medicine (Franklin had died in 1958). Base pairing immediately suggested how DNA copies itself, but the dictionary linking bases to amino acids was still unknown.</p>
      <p>During the 1960s Marshall Nirenberg, Har Gobind Khorana and colleagues cracked the code by feeding synthetic mRNA strings into cell extracts and checking which amino acids linked together. A string of pure UUU produced a chain of pure phenylalanine, unlocking the first entry in a table shared, with rare minor variations, by every living organism on Earth.</p>`,
    },
    {
      title: 'What the lab leaves out',
      body: `<p>Real genes in plants and animals are interrupted by non-coding stretches called <span class="term">introns</span> that are snipped out before the mRNA reaches a ribosome. The lab also omits transfer RNA (tRNA) adaptors that deliver each amino acid, regulatory switches that control how much protein a cell makes, and the crucial folding step that turns a flat chain of amino acids into a working three-dimensional protein.</p>`,
    },
  ],
  everyday: [
    'Sickle-cell trait traces back to a single letter change in the haemoglobin gene, swapping one amino acid out of 146.',
    'mRNA vaccines carry a temporary mRNA recipe that your own ribosomes translate into a harmless viral surface protein to train your immune system.',
    'Adult lactose tolerance persists because a regulatory DNA change keeps the lactase enzyme gene switched on after infancy.',
    'Ultraviolet light from the Sun can damage DNA bases in skin cells; repair enzymes fix most errors before they become permanent mutations.',
  ],
  misconception: {
    wrong: 'Every single-letter change in DNA alters the protein and harms the organism.',
    right: 'Many single-letter changes are silent because the genetic code has built-in redundancy, and even amino-acid swaps are often harmless.',
  },
  relation: {
    formula: '4<sup>3</sup> = 64 codons → 20 amino acids + 3 stop signals',
    meaning: 'Reading four bases three at a time creates 64 triplets — enough to code all 20 amino acids with backup codons left over.',
  },
  tryThis: [
    'Click base 6 (the T at the end of GCT) to change it to C, A or G. The mRNA codon changes, yet the amino acid stays Ala — a silent mutation.',
    'Click base 13 (the first A of AAG) until it becomes T. The codon turns into UAG (STOP), cutting the chain short — a nonsense mutation.',
    'Click “Reset”, click a base near the start to place the cursor, then click “Insert base”. Every downstream codon shifts out of frame.',
    'Switch “Top DNA strand” to Template (3′→5′) to see how mRNA pairs with the template and therefore mirrors the coding strand.',
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 14 — DNA Structure and Function', url: 'https://openstax.org/books/biology-2e/pages/14-introduction' },
    { title: 'OpenStax Biology 2e, ch. 15 — Genes and Proteins', url: 'https://openstax.org/books/biology-2e/pages/15-introduction' },
    { title: 'NHGRI Talking Glossary of Genetic Terms — Codon', url: 'https://www.genome.gov/genetics-glossary/Codon' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 375,
      maxHeight: 520,
      label: 'Interactive DNA transcription to mRNA and translation into an amino-acid chain',
    });

    let coding = WILD_CODING;
    let topStrand = 'coding'; // 'coding' | 'template'
    let showCompare = true;
    let cursor = 5; // 0-based index selected for insert/delete
    let boxes = []; // clickable base hitboxes updated each draw
    let scanPhase = 0;

    const wildResult = translate(transcribe(WILD_CODING));

    lab.choice({
      label: 'Top DNA strand',
      options: [
        { value: 'coding', label: 'Coding (5′→3′)' },
        { value: 'template', label: 'Template (3′→5′)' },
      ],
      value: topStrand,
      onChange: (v) => { topStrand = v; updateUI(); draw(); },
    });

    lab.toggle({
      label: 'Highlight changes vs original',
      value: showCompare,
      onChange: (v) => { showCompare = v; draw(); },
    });

    lab.buttons([
      {
        label: 'Insert base',
        onClick: () => {
          if (coding.length >= 27) return;
          const idx = clamp(cursor, 0, coding.length);
          coding = coding.slice(0, idx) + 'A' + coding.slice(idx);
          cursor = clamp(idx, 0, coding.length - 1);
          updateUI();
          draw();
        },
      },
      {
        label: 'Delete base',
        onClick: () => {
          if (coding.length <= 6) return;
          const idx = clamp(cursor, 0, coding.length - 1);
          coding = coding.slice(0, idx) + coding.slice(idx + 1);
          cursor = clamp(idx, 0, coding.length - 1);
          updateUI();
          draw();
        },
      },
      {
        label: 'Reset',
        onClick: () => {
          coding = WILD_CODING;
          cursor = 5;
          updateUI();
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'len', label: 'Length' },
      { key: 'prot', label: 'Protein chain' },
      { key: 'eff', label: 'Mutation effect' },
    ]);

    const cap = lab.caption('Click any base on the top DNA strand to mutate it and place the cursor for Insert or Delete.');

    function updateUI() {
      const mrna = transcribe(coding);
      const res = translate(mrna);
      const nCodons = Math.floor(coding.length / 3);
      const rem = coding.length % 3;
      out.set('len', rem ? `${coding.length} bases (${nCodons} codons + ${rem})` : `${coding.length} bases (${nCodons} codons)`);
      out.set('prot', res.protein.length ? `${res.protein.join('–')} (${res.protein.length} aa)` : 'None (no start codon)');
      out.set('eff', classifyMutation(coding, WILD_CODING));
      cap.set(`Selected base #${cursor + 1} (${topStrand === 'coding' ? coding[cursor] : complement(coding)[cursor]}). Click any top DNA base to cycle A→T→C→G.`);
    }

    // Direct canvas click / tap to mutate base
    lab.on(view.el, 'pointerdown', (e) => {
      const p = view.point(e);
      for (const b of boxes) {
        if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
          cursor = b.i;
          const curBase = coding[b.i];
          const next = NEXT_BASE[curBase] || 'A';
          coding = coding.slice(0, b.i) + next + coding.slice(b.i + 1);
          updateUI();
          draw();
          return;
        }
      }
    });

    lab.on(view.el, 'pointermove', (e) => {
      const p = view.point(e);
      let over = false;
      for (const b of boxes) {
        if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
          over = true;
          break;
        }
      }
      view.el.style.cursor = over ? 'pointer' : '';
    });

    function baseColor(base, c) {
      if (base === 'A') return c.accent;
      if (base === 'T' || base === 'U') return c.hot;
      if (base === 'C') return c.cold;
      return c.warn;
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

    function drawSegment(ctx, c, segStart, segEnd, x0, yTop, availW, compact, mrna, res, comp) {
      const count = segEnd - segStart;
      if (count <= 0) return;
      const topSeq = topStrand === 'coding' ? coding : comp;
      const botSeq = topStrand === 'coding' ? comp : coding;

      // Extra tiny gap after every 3rd base (codon boundary)
      const codonGaps = Math.floor((count - 1) / 3);
      const gapPx = availW < 360 ? 4 : 7;
      const cellW = Math.min(34, (availW - codonGaps * gapPx) / count);
      const totalW = count * cellW + codonGaps * gapPx;
      const startX = x0 + (availW - totalW) / 2;

      const xOf = (localIdx) => startX + localIdx * cellW + Math.floor(localIdx / 3) * gapPx;

      const boxH = compact ? 20 : 24;
      const botBoxH = compact ? 18 : 20;
      const yDNA1 = yTop + (compact ? 14 : 16);
      const yDNA2 = yDNA1 + boxH + (compact ? 9 : 14);
      const yMRNA = yDNA2 + botBoxH + (compact ? 18 : 26);
      const yAA = yMRNA + boxH + (compact ? 18 : 30);
      const pillH = compact ? 22 : 26;
      const fontSize = cellW < 20 ? 11 : compact ? 12 : 13;

      // Subtle section labels on desktop or compact above
      const showSideLabels = x0 > 56;
      if (showSideLabels) {
        label(ctx, topStrand === 'coding' ? 'DNA 5′' : 'DNA 3′', startX - 8, yDNA1 + boxH * 0.65, { color: c.ink, size: 11, align: 'right', weight: 600 });
        label(ctx, topStrand === 'coding' ? 'DNA 3′' : 'DNA 5′', startX - 8, yDNA2 + botBoxH * 0.7, { color: c.muted, size: 11, align: 'right' });
        label(ctx, 'mRNA 5′', startX - 8, yMRNA + boxH * 0.65, { color: c.ink, size: 11, align: 'right', weight: 600 });
        label(ctx, 'Protein', startX - 8, yAA + pillH * 0.65, { color: c.accent, size: 11, align: 'right', weight: 600 });
      } else if (segStart === 0) {
        label(ctx, topStrand === 'coding' ? 'DNA 5′→3′ / 3′→5′  →  mRNA  →  Protein' : 'DNA 3′→5′ / 5′→3′  →  mRNA  →  Protein', startX, yDNA1 - 11, { color: c.muted, size: 11 });
      }

      // Draw bases
      for (let i = segStart; i < segEnd; i++) {
        const li = i - segStart;
        const bx = xOf(li);
        const bw = cellW - 2;
        const bTop = topSeq[i];
        const bBot = botSeq[i];
        const bRNA = mrna[i];
        const isSel = i === cursor;
        const isMutated = showCompare && (i >= WILD_CODING.length || coding[i] !== WILD_CODING[i]);

        // Hitbox with generous vertical padding for touch
        boxes.push({ i, x: bx - 1, y: yDNA1 - 5, w: bw + 2, h: boxH + 10 });

        // Top DNA base (clickable)
        ctx.save();
        roundRect(ctx, bx, yDNA1, bw, boxH, 4);
        ctx.fillStyle = isSel ? c.panel : c.paper;
        ctx.fill();
        ctx.strokeStyle = isSel ? c.ink : isMutated ? c.warn : c.rule;
        ctx.lineWidth = isSel ? 2 : isMutated ? 1.5 : 1;
        ctx.stroke();
        ctx.restore();

        label(ctx, bTop, bx + bw / 2, yDNA1 + boxH / 2 + 1, {
          color: baseColor(bTop, c), size: fontSize, align: 'center', baseline: 'middle', weight: 700, font: 'mono',
        });

        // Base-pair tick between DNA strands
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx + bw / 2, yDNA1 + boxH + 1);
        ctx.lineTo(bx + bw / 2, yDNA2 - 1);
        ctx.stroke();

        // Bottom DNA strand (complementary)
        ctx.save();
        roundRect(ctx, bx, yDNA2, bw, botBoxH, 3);
        ctx.fillStyle = c.panel;
        ctx.fill();
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.restore();
        label(ctx, bBot, bx + bw / 2, yDNA2 + botBoxH / 2 + 1, {
          color: c.muted, size: Math.max(11, fontSize - 1), align: 'center', baseline: 'middle', weight: 500, font: 'mono',
        });

        // mRNA base
        ctx.save();
        roundRect(ctx, bx, yMRNA, bw, boxH, 4);
        ctx.fillStyle = c.paper;
        ctx.fill();
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
        label(ctx, bRNA, bx + bw / 2, yMRNA + boxH / 2 + 1, {
          color: baseColor(bRNA, c), size: fontSize, align: 'center', baseline: 'middle', weight: 700, font: 'mono',
        });

        // Cursor triangle above selected base
        if (isSel) {
          ctx.fillStyle = c.ink;
          ctx.beginPath();
          ctx.moveTo(bx + bw / 2, yDNA1 - 2);
          ctx.lineTo(bx + bw / 2 - 4, yDNA1 - 8);
          ctx.lineTo(bx + bw / 2 + 4, yDNA1 - 8);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Draw codon brackets and amino-acid pills for complete triplets in this segment
      const firstCodon = Math.floor(segStart / 3);
      const lastCodon = Math.floor(segEnd / 3) - 1;

      // Ribosome scanning highlight index
      const activeCodons = res.codons.filter((cd) => cd.role !== 'unused');
      const scanIdx = activeCodons.length ? activeCodons[Math.floor(scanPhase) % activeCodons.length].index : -1;

      // Connector line between amino acids
      let prevCenter = null;
      for (let ci = firstCodon; ci <= lastCodon; ci++) {
        const cd = res.codons[ci];
        if (!cd) continue;
        const localStart = ci * 3 - segStart;
        const x1 = xOf(localStart);
        const x2 = xOf(localStart + 2) + cellW - 2;
        const cx = (x1 + x2) / 2;
        const cw = x2 - x1;

        // Transcription arrow every codon
        arrow(ctx, cx, yDNA2 + botBoxH + 2, cx, yMRNA - 3, { color: c.faint, width: 1.2, head: 5 });

        // Highlight start / stop codon outline around the 3 mRNA bases
        if (cd.role === 'start' || cd.role === 'stop') {
          ctx.save();
          roundRect(ctx, x1 - 2, yMRNA - 2, cw + 4, boxH + 4, 6);
          ctx.strokeStyle = cd.role === 'start' ? c.good : c.bad;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
        }

        // Subtle ribosome scanning bracket
        if (!lab.reducedMotion && ci === scanIdx) {
          ctx.save();
          roundRect(ctx, x1 - 3, yMRNA - 4, cw + 6, boxH + 8, 7);
          ctx.strokeStyle = c.accent;
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.stroke();
          ctx.restore();
        }

        // Translation arrow
        if (cd.role !== 'unused') {
          arrow(ctx, cx, yMRNA + boxH + 2, cx, yAA - 3, { color: cd.role === 'stop' ? c.bad : c.faint, width: 1.2, head: 5 });
        }

        // Amino acid pill
        const refCodon = wildResult.codons[ci];
        const changedAA = showCompare && cd.role !== 'unused' && (!refCodon || refCodon.aa !== cd.aa || refCodon.role !== cd.role);

        if (cd.role === 'start' || cd.role === 'coding') {
          if (prevCenter !== null) {
            ctx.strokeStyle = c.accent;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(prevCenter, yAA + pillH / 2);
            ctx.lineTo(x1 + 2, yAA + pillH / 2);
            ctx.stroke();
          }
          ctx.save();
          roundRect(ctx, x1 + 1, yAA, cw - 2, pillH, 12);
          ctx.fillStyle = changedAA ? c.warn : cd.role === 'start' ? c.good : c.accent;
          ctx.fill();
          ctx.restore();
          label(ctx, cd.aa, cx, yAA + pillH / 2 + 1, {
            color: c.paper, size: compact ? 11 : 12, align: 'center', baseline: 'middle', weight: 700, font: 'ui',
          });
          if (cd.role === 'start') {
            label(ctx, 'START', cx, yAA + pillH + 11, { color: c.good, size: 11, align: 'center', weight: 600 });
          } else if (changedAA && refCodon && refCodon.role !== 'unused') {
            label(ctx, `was ${refCodon.aa}`, cx, yAA + pillH + 11, { color: c.warn, size: 11, align: 'center' });
          }
          prevCenter = x2 - 1;
        } else if (cd.role === 'stop') {
          ctx.save();
          roundRect(ctx, x1 + 1, yAA, cw - 2, pillH, 6);
          ctx.fillStyle = c.panel;
          ctx.fill();
          ctx.strokeStyle = c.bad;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
          label(ctx, 'STOP', cx, yAA + pillH / 2 + 1, {
            color: c.bad, size: 11, align: 'center', baseline: 'middle', weight: 700, font: 'ui',
          });
          prevCenter = null;
        } else {
          // Untranslated (after stop or before start)
          ctx.save();
          roundRect(ctx, x1 + 1, yAA, cw - 2, pillH, 6);
          ctx.strokeStyle = c.rule;
          ctx.setLineDash([3, 3]);
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
          label(ctx, '—', cx, yAA + pillH / 2 + 1, {
            color: c.faint, size: 12, align: 'center', baseline: 'middle',
          });
          prevCenter = null;
        }
      }
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      boxes = [];

      const mrna = transcribe(coding);
      const comp = complement(coding);
      const res = translate(mrna);

      // Header bar
      label(ctx, w < 440 ? 'Click any top DNA base to mutate' : 'DNA → mRNA → Protein (click any top DNA base to mutate)', 14, 20, { color: c.muted, size: 12 });

      // Legend on wide screens
      if (w >= 540) {
        const lx = w - 14;
        label(ctx, 'Start (AUG)  ·  Stop (UAA/UAG/UGA)', lx, 20, { color: c.muted, size: 11, align: 'right' });
      }

      const wrap = w < 560 && coding.length > 12;
      if (!wrap) {
        const leftPad = w >= 620 ? 74 : 16;
        const availW = w - leftPad - 16;
        const yTop = Math.max(38, (h - 175) / 2);
        drawSegment(ctx, c, 0, coding.length, leftPad, yTop, availW, false, mrna, res, comp);

        const eff = classifyMutation(coding, WILD_CODING);
        const effCol = eff === 'Original sequence' ? c.muted : eff.startsWith('Silent') ? c.good : c.warn;
        label(ctx, `Effect: ${eff}`, w / 2, h - 18, { color: effCol, size: 13, align: 'center', weight: 600 });
      } else {
        // Two compact rows (codons 1-4 on top, codons 5-9 below) with clean spacing on 360px phone
        const split = 12;
        const availW = w - 20;
        const row1Y = 38;
        const row2Y = Math.max(198, Math.round((h - 24) / 2) + 18);
        drawSegment(ctx, c, 0, Math.min(split, coding.length), 10, row1Y, availW, true, mrna, res, comp);
        if (coding.length > split) {
          drawSegment(ctx, c, split, coding.length, 10, row2Y, availW, true, mrna, res, comp);
        }
        const eff = classifyMutation(coding, WILD_CODING);
        const effCol = eff === 'Original sequence' ? c.muted : eff.startsWith('Silent') ? c.good : c.warn;
        label(ctx, `Effect: ${eff}`, w / 2, h - 10, { color: effCol, size: 12, align: 'center', weight: 600 });
      }
    }

    view.onResize = () => draw();
    updateUI();
    draw();

    // Gentle ribosome scan animation (redraws at ~2 Hz to keep it calm and readable)
    let accum = 0;
    lab.loop((dt) => {
      if (lab.reducedMotion) return;
      accum += dt;
      if (accum >= 0.65) {
        accum = 0;
        scanPhase += 1;
        draw();
      }
    });
  },
};
