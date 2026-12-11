import { clamp, lerp, label, TAU } from '../kit.js';

// Lab model:
// 1) One cell: 2 pairs of colour-coded chromosomes (2n = 4: long red/blue, short amber/green)
//    stepping smoothly through Mitosis (1 -> 2 identical cells) or Meiosis (1 -> 4 unique cells
//    with half the chromosomes and crossed-over tips).
// 2) Tissue: a 14-column epithelial sheet on a basement membrane. Healthy cells divide only to
//    close a gap and stop when crowded; raising "Brake damage" breaks checkpoints so mutated
//    cells keep dividing and pile up into a disordered lump (tumour).

const MITOSIS_STAGES = [
  'Start',
  'Copy DNA',
  'Line up',
  'Pull apart',
  '2 identical cells',
];

const MEIOSIS_STAGES = [
  'Start',
  'Copy DNA',
  'Pair & swap',
  'Split pairs',
  '2 cells',
  'Pull copies',
  '4 unique cells',
];

const COLS = 14;
const MAX_ROWS = 6;

function ease(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function drawChromatid(ctx, x, y, len, angle, color, tipColor, width = 5) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(0, -len / 2);
  ctx.lineTo(0, len / 2);
  ctx.stroke();

  if (tipColor && tipColor !== color) {
    ctx.strokeStyle = tipColor;
    ctx.beginPath();
    ctx.moveTo(0, len * 0.14);
    ctx.lineTo(0, len / 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawChromosome(ctx, x, y, len, duplicated, color, tipA, tipB, openFrac = 1, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (!duplicated) {
    drawChromatid(ctx, 0, 0, len, 0, color, tipA, 4.8);
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, TAU);
    ctx.fill();
  } else {
    const spread = 0.24 * openFrac;
    drawChromatid(ctx, -1.2 * openFrac, 0, len, -spread, color, tipA, 4.6);
    drawChromatid(ctx, 1.2 * openFrac, 0, len, spread, color, tipB, 4.6);
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawPinchingCell(ctx, cx, cy, rx, ry, pinch, c, fillTint) {
  // Smooth outline that morphs from one oval (pinch=0) into a figure-8 waist (pinch<1).
  ctx.save();
  ctx.beginPath();
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * TAU;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const waist = 1 - pinch * 0.72 * Math.exp(-cosA * cosA * 10);
    const x = cx + cosA * rx;
    const y = cy + sinA * ry * waist;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fillTint || c.panel;
  ctx.fill();
  ctx.strokeStyle = c.accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export default {
  id: 'cell-division',
  title: 'Cell division and growth',
  field: 'biology',
  simple: [
    'Every new cell in your body comes from an existing cell copying its DNA and splitting in two.',
    'Ordinary division makes identical cells for growth and repair, while a special division makes eggs and sperm with half the DNA.',
    'Built-in brakes stop damaged cells from dividing; when mutations break those brakes, cells can pile up into a tumour.',
  ],
  sections: [
    {
      title: 'How one cell becomes two',
      body: `<p>Scrape your knee and within a week smooth new skin closes the cut. New cells never appear out of thin air — every new cell comes from an existing cell splitting in two.</p>
      <p>Before it splits, a cell must give each new cell a full set of instructions. Before mitosis begins, the cell copies all its DNA. During <span class="term" data-def="Ordinary cell division that shares a cell's already-copied DNA equally, splitting it into two genetically identical cells for growth and repair.">mitosis</span>, it packs the copies into tight bundles called <span class="term" data-def="A tightly packed strand of DNA and protein inside a cell. Human body cells have 46 chromosomes in 23 pairs.">chromosomes</span>. The copies line up across the middle, tiny fibres pull the matching halves to opposite sides, and the cell pinches into two identical cells.</p>
      <p>You began life as one fertilised egg and grew by repeated division into roughly 30 to 40 trillion cells. Even in adulthood, your body still makes billions of new cells every day, mostly replacing blood cells and the lining of your gut.</p>`,
    },
    {
      title: 'Making eggs and sperm with a fresh mix',
      body: `<p>Brothers and sisters share the same parents, yet each child is a fresh combination of traits. That variety begins with a special kind of cell division.</p>
      <p>Every human body cell carries 46 chromosomes arranged in 23 pairs — one of each pair from your mother and one from your father. If an egg and a sperm each carried all 46, a fertilised egg would end up with 92. Instead, <span class="term" data-def="A two-step cell division that produces eggs or sperm with half the usual chromosomes, shuffled into new combinations.">meiosis</span> divides the cell twice after copying its DNA only once, making four cells with 23 chromosomes each.</p>
      <p>Before the pairs separate, matching chromosomes cosy up and swap small sections of DNA. When the pairs split at random, every egg or sperm ends up with its own unique mix.</p>`,
    },
    {
      title: 'Brakes that keep division under control',
      body: `<p>When a cut finishes healing, the skin cells stop multiplying instead of growing into a mound. Healthy cells divide only when chemical signals tell them there is space and a need.</p>
      <p>Along the way, the cell pauses at built-in <span class="term" data-def="Control points in the cell cycle that halt division if DNA is damaged or copied wrongly.">checkpoints</span> to inspect its DNA. If something is broken, the cell stops to repair the damage or shuts itself down cleanly.</p>
      <p><span class="term" data-def="A disease in which cells divide out of control after DNA mutations break their normal growth brakes and controls.">Cancer</span> starts when DNA errors — called mutations — break those brakes and jam the growth signals on. Damaged cells keep dividing even when crowded, piling up into a lump called a <span class="term" data-def="An abnormal mass of cells formed when cells divide faster than normal and fail to stop.">tumour</span>.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1855 the German physician Rudolf Virchow summed up years of microscope studies in a short rule: every cell arises from another cell. By 1882 the biologist Walther Flemming had stained dividing salamander cells with dyes, sketched chromosomes lining up and pulling apart, and named the process mitosis.</p>
      <p>A century later, scientists wanted to know what tells a cell when to divide and when to wait. Working with yeast and sea-urchin eggs, Leland Hartwell, Tim Hunt and Paul Nurse discovered the key checkpoint genes and timer proteins that drive and brake the cell cycle. They shared the 2001 Nobel Prize in Physiology or Medicine.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>Human body cells juggle 46 chromosomes; the lab shows only 4 (two pairs) so you can trace every strand by eye. Real DNA copying takes hours and checks billions of letters with proof-reading enzymes, and chromosome swapping in meiosis exchanges many segments rather than one neat tip.</p>
      <p>In the tissue view, real tumours usually require several separate mutations gathered over years. Real cancer cells also coax nearby blood vessels to feed them and learn to slip past the immune system.</p>`,
    },
  ],
  everyday: [
    'A grazed elbow or paper cut heals because nearby skin cells divide by mitosis until the gap closes.',
    'Your red blood cells wear out after a few months, so your bone marrow makes billions of fresh ones every day.',
    'A growing plant shoot lengthens as cells near its tip copy their DNA and split again and again.',
    'Sunscreen protects skin DNA from ultraviolet damage that can break cell-cycle checkpoints over time.',
  ],
  misconception: {
    wrong: 'Adults stop making new cells once they finish growing taller.',
    right: 'Your body replaces billions of worn-out cells every day throughout life, especially in your blood, skin and gut lining.',
  },
  relation: {
    formula: 'Cells = 2<sup><i>n</i></sup>',
    meaning: 'Starting from one cell, n rounds of mitosis produce 2ⁿ cells if every cell divides. Ten rounds yield 1 024 cells; 45 rounds exceed 30 trillion.',
  },
  tryThis: [
    'Watch Mitosis play from Start to 2 identical cells. Notice both new cells hold the exact same four chromosomes as the starting cell.',
    'Switch Mode to Meiosis and step through to 4 unique cells. Each cell gets only two chromosomes, with swapped colour tips.',
    'Switch Mode to Tissue and click Make a wound with Brake damage at 0 %. Watch healthy cells fill the gap and stop.',
    'Raise Brake damage past 50 % in Tissue mode. Mutated cells ignore crowding and pile up above the single layer.',
  ],
  predict: {
    question: 'A cell with four chromosomes divides by mitosis into two cells. How many chromosomes will each new cell hold?',
    options: ['Two, because the set is split in half', 'Four, the same as the starting cell', 'Eight, twice as many as before'],
    answer: 1,
    check: 'With Mode on “Mitosis”, press “Next stage” until two cells appear. Count the chromosomes in each and read “Chromosomes / cell”.',
    explain: 'Each new cell holds the same four chromosomes as the starting cell. The cell copied its DNA before splitting, so it shares out two full sets instead of cutting one set in half.',
  },
  quiz: [
    {
      q: 'You scrape your knee, and a week later new skin has closed the cut. Where did the new skin cells come from?',
      options: ['Nearby skin cells copied their DNA and split', 'Blood carried in new cells built from food', 'They formed fresh out of the dried scab'],
      answer: 0,
      why: 'Every new cell comes from an existing cell splitting in two. Skin cells beside the cut copy their DNA and divide by mitosis until the gap is closed.',
    },
    {
      q: 'Two sisters have the same mother and father, yet they do not look exactly alike. Why not?',
      options: ['The younger one copied DNA less carefully', 'Each child takes after just one parent', 'Each egg and sperm carries its own shuffled mix'],
      answer: 2,
      why: 'Before eggs and sperm form, matching chromosomes swap small pieces and then split up at random. So every egg and sperm holds a unique mix, and each child gets a different combination.',
    },
    {
      q: 'A cut on your hand has fully healed. Why don’t the skin cells keep dividing and grow into a lump?',
      options: ['They run out of food to divide with', 'Signals tell them there is no more space', 'The scab squashes them flat'],
      answer: 1,
      why: 'Healthy cells divide only when signals say there is space and a need. Once the gap closes, they stop. When mutations break these brakes, cells can pile up into a tumour.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 10 — Cell Reproduction', url: 'https://openstax.org/books/biology-2e/pages/10-introduction' },
    { title: 'OpenStax Biology 2e, ch. 11 — Meiosis and Sexual Reproduction', url: 'https://openstax.org/books/biology-2e/pages/11-introduction' },
    { title: 'Nobel Prize in Physiology or Medicine 2001 — Cell Cycle Regulators', url: 'https://www.nobelprize.org/prizes/medicine/2001/summary/' },
    { title: 'National Cancer Institute — What Is Cancer?', url: 'https://www.cancer.gov/about-cancer/understanding/what-is-cancer' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 330,
      maxHeight: 510,
      label: 'Cell division simulator showing chromosomes dividing in mitosis and meiosis, or cells dividing in a tissue sheet with checkpoints',
    });

    const rand = lab.rng(19);
    let mode = 'mitosis'; // 'mitosis' | 'meiosis' | 'tissue'
    let playing = true;
    let progress = 1.15; // Start mid-copying so chromosomes are unmistakably visible on load
    let holdTimer = 0;
    let cellRounds = 0;

    // Tissue grid: grid[row][col] = null | { mutated: boolean, age: number, flash: number }
    let brakeDamage = 0;
    let tissueRounds = 0;
    let tissueAcc = 0;
    let grid = [];

    function makeEmptyGrid() {
      return Array.from({ length: MAX_ROWS }, () => Array(COLS).fill(null));
    }

    function resetTissue(seedMutants = true) {
      grid = makeEmptyGrid();
      tissueRounds = 0;
      tissueAcc = 0;
      for (let col = 0; col < COLS; col++) {
        grid[0][col] = { mutated: false, age: 1, flash: 0 };
      }
      if (seedMutants && brakeDamage > 0) {
        applyDamageToSheet();
      }
    }

    function applyDamageToSheet() {
      // Ensure immediate visual feedback when raising Brake damage: mutate cells proportional to slider.
      const desired = brakeDamage === 0 ? 0 : Math.max(1, Math.round((brakeDamage / 100) * 5));
      let current = 0;
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (grid[r][c]?.mutated) current++;
        }
      }
      if (brakeDamage === 0) {
        // Restore checkpoints to healthy cells on base row only if user slides all the way back to 0.
        for (let r = 0; r < MAX_ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (grid[r][c]) grid[r][c].mutated = false;
          }
        }
        return;
      }
      const order = [6, 7, 5, 8, 4, 9, 3, 10, 2, 11];
      for (const col of order) {
        if (current >= desired) break;
        if (grid[0][col] && !grid[0][col].mutated) {
          grid[0][col].mutated = true;
          grid[0][col].flash = 1;
          current++;
        }
      }
    }

    function makeWound() {
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let col = 5; col <= 8; col++) {
          grid[r][col] = null;
        }
      }
    }

    function stepTissue() {
      // Age existing cells gently.
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (grid[r][c]) {
            grid[r][c].age = Math.min(1, grid[r][c].age + 0.35);
            grid[r][c].flash = Math.max(0, grid[r][c].flash - 0.3);
          }
        }
      }

      // Spontaneous new mutations when brakeDamage > 0.
      if (brakeDamage > 0) {
        for (let c = 0; c < COLS; c++) {
          const cell = grid[0][c];
          if (cell && !cell.mutated && rand() < (brakeDamage / 100) * 0.05) {
            cell.mutated = true;
            cell.flash = 1;
          }
        }
      }

      // Healthy division: fills empty neighbours in row 0 (basement layer) only.
      const births = [];
      for (let c = 0; c < COLS; c++) {
        const cell = grid[0][c];
        if (!cell || cell.age < 0.6) continue;
        if (c > 0 && !grid[0][c - 1] && rand() < 0.55) {
          births.push({ r: 0, c: c - 1, mutated: cell.mutated });
        } else if (c < COLS - 1 && !grid[0][c + 1] && rand() < 0.55) {
          births.push({ r: 0, c: c + 1, mutated: cell.mutated });
        }
      }

      // Mutated cells ignore contact inhibition and pile upward!
      const pileRate = 0.14 + (brakeDamage / 100) * 0.42;
      for (let r = 0; r < MAX_ROWS - 1; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = grid[r][c];
          if (!cell || !cell.mutated || cell.age < 0.5) continue;
          const candidates = [
            [r + 1, c],
            [r + 1, Math.max(0, c - 1)],
            [r + 1, Math.min(COLS - 1, c + 1)],
          ].filter(([nr, nc]) => !grid[nr][nc]);
          if (candidates.length && rand() < pileRate) {
            const [nr, nc] = rand.pick(candidates);
            births.push({ r: nr, c: nc, mutated: true });
          }
        }
      }

      let added = 0;
      for (const b of births) {
        if (!grid[b.r][b.c]) {
          grid[b.r][b.c] = { mutated: b.mutated, age: 0.15, flash: 1 };
          added++;
        }
      }
      if (added > 0) tissueRounds++;
    }

    function maxStage() {
      return mode === 'mitosis' ? MITOSIS_STAGES.length - 1 : MEIOSIS_STAGES.length - 1;
    }

    function syncControlVisibility() {
      const isTissue = mode === 'tissue';
      sStage.el.style.display = isTissue ? 'none' : '';
      sBrake.el.style.display = isTissue ? '' : 'none';
      btnNext.style.display = isTissue ? 'none' : '';
      btnWound.style.display = isTissue ? '' : 'none';
      if (!isTissue) {
        sStage.input.max = String(maxStage());
        sStage.value = clamp(progress, 0, maxStage());
      }
    }

    lab.choice({
      label: 'Mode',
      options: [
        { value: 'mitosis', label: 'Mitosis' },
        { value: 'meiosis', label: 'Meiosis' },
        { value: 'tissue', label: 'Tissue' },
      ],
      value: mode,
      onChange: (v) => {
        mode = v;
        if (mode !== 'tissue') {
          progress = 0;
          holdTimer = 0;
          playing = true;
          btnPlay.textContent = 'Pause';
        } else {
          resetTissue(true);
          if (brakeDamage === 0) makeWound(); // Immediately show healing in Tissue mode if brakes are intact
          playing = true;
          btnPlay.textContent = 'Pause';
        }
        syncControlVisibility();
        updateReadouts();
        draw();
      },
    });

    const sStage = lab.slider({
      label: 'Cycle stage',
      min: 0, max: 4, step: 0.05, value: progress,
      format: (v) => {
        const list = mode === 'mitosis' ? MITOSIS_STAGES : MEIOSIS_STAGES;
        return list[Math.round(clamp(v, 0, list.length - 1))];
      },
      hint: 'Drag to inspect each step, or press Play.',
      onInput: (v) => {
        progress = clamp(v, 0, maxStage());
        holdTimer = 0;
        playing = false;
        btnPlay.textContent = 'Play';
        updateReadouts();
        draw();
      },
    });

    const sBrake = lab.slider({
      label: 'Brake damage (mutations)',
      min: 0, max: 100, step: 5, value: brakeDamage, unit: '%', digits: 0,
      hint: '0 % = working checkpoints. Higher values break the brakes so cells pile up.',
      onInput: (v) => {
        brakeDamage = v;
        if (mode === 'tissue') {
          applyDamageToSheet();
        }
        updateReadouts();
        draw();
      },
    });

    const [btnPlay, btnNext, btnWound] = lab.buttons([
      {
        label: 'Pause',
        kind: 'primary',
        onClick: (b) => {
          playing = !playing;
          b.textContent = playing ? 'Pause' : 'Play';
        },
      },
      {
        label: 'Next stage',
        onClick: () => {
          playing = false;
          btnPlay.textContent = 'Play';
          const next = Math.floor(progress + 0.001) + 1;
          progress = next > maxStage() ? 0 : next;
          if (progress === maxStage()) cellRounds++;
          sStage.value = progress;
          updateReadouts();
          draw();
        },
      },
      {
        label: 'Make a wound',
        onClick: () => {
          makeWound();
          updateReadouts();
          draw();
        },
      },
      {
        label: 'Reset',
        onClick: () => {
          if (mode === 'tissue') {
            resetTissue(true);
          } else {
            progress = 0;
            holdTimer = 0;
            cellRounds = 0;
            sStage.value = 0;
          }
          playing = true;
          btnPlay.textContent = 'Pause';
          updateReadouts();
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'cells', label: 'Cells' },
      { key: 'rounds', label: 'Division rounds' },
      { key: 'chrom', label: 'Chromosomes / cell' },
      { key: 'status', label: 'Checkpoint state' },
    ]);

    const cap = lab.caption('Two pairs of chromosomes (long and short) are colour-coded by parent. Watch how copies are shared evenly.');

    function countTissue() {
      let healthy = 0;
      let mutated = 0;
      let stacked = 0;
      let gaps = 0;
      for (let c = 0; c < COLS; c++) {
        if (!grid[0][c]) gaps++;
      }
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = grid[r][c];
          if (!cell) continue;
          if (cell.mutated) mutated++;
          else healthy++;
          if (r > 0) stacked++;
        }
      }
      return { healthy, mutated, total: healthy + mutated, stacked, gaps };
    }

    function updateReadouts() {
      if (mode === 'mitosis') {
        const stageIdx = Math.round(clamp(progress, 0, 4));
        const nCells = progress >= 3.7 ? 2 : 1;
        out.set('cells', `${nCells} (${nCells === 2 ? 'identical' : 'dividing'})`);
        out.set('rounds', String(cellRounds + (nCells === 2 ? 1 : 0)));
        out.set('chrom', '4 (2 pairs)');
        out.set('status', stageIdx >= 1 ? 'DNA check passed' : 'Ready to copy');
        cap.set('Mitosis copies all four chromosomes and splits them evenly, making two identical cells.');
      } else if (mode === 'meiosis') {
        const nCells = progress >= 5.7 ? 4 : progress >= 3.7 ? 2 : 1;
        out.set('cells', nCells === 4 ? '4 (all unique)' : String(nCells));
        out.set('rounds', progress >= 5.7 ? '2 (meiosis I & II)' : progress >= 3.7 ? '1 of 2' : '0 of 2');
        out.set('chrom', progress >= 3.7 ? '2 (half set)' : '4 (2 pairs)');
        out.set('status', progress >= 2 ? 'Pairs shuffled & halved' : 'Copying DNA');
        cap.set('Meiosis swaps chromosome tips and splits twice, making four unique cells with half the chromosomes.');
      } else {
        const t = countTissue();
        out.set('cells', `${t.total} (${t.mutated} mutated)`);
        out.set('rounds', String(tissueRounds));
        out.set('chrom', '46 (human sheet)');
        if (t.stacked > 0) out.set('status', 'Brakes broken — piling up');
        else if (t.mutated > 0) out.set('status', 'Checkpoints weakened');
        else if (t.gaps > 0) out.set('status', 'Healing gap — dividing');
        else out.set('status', 'Full layer — stopped');
        cap.set('Healthy cells divide only to fill empty space, then stop. Tap a cell to create a gap, or raise Brake damage to see piling up.');
      }
    }

    // Allow tapping tissue cells to poke a small wound, or tapping the stage bar in cell mode.
    let tissueGeom = null;
    let stageHits = [];
    lab.on(view.el, 'pointerdown', (e) => {
      const p = view.point(e);
      if (mode === 'tissue' && tissueGeom) {
        const col = Math.floor((p.x - tissueGeom.x0) / tissueGeom.cellSize);
        const row = Math.floor((tissueGeom.baseY - p.y) / tissueGeom.cellSize);
        if (col >= 0 && col < COLS && row >= 0 && row < MAX_ROWS && grid[row][col]) {
          grid[row][col] = null;
          updateReadouts();
          draw();
        }
      } else if (mode !== 'tissue') {
        for (const h of stageHits) {
          if (Math.hypot(p.x - h.x, p.y - h.y) <= 22) {
            progress = h.stage;
            playing = false;
            btnPlay.textContent = 'Play';
            sStage.value = progress;
            updateReadouts();
            draw();
            break;
          }
        }
      }
    });

    resetTissue(false);
    syncControlVisibility();
    updateReadouts();
    view.onResize = () => draw();

    lab.loop((dt) => {
      if (playing) {
        const speed = lab.reducedMotion ? 0.25 : 1;
        if (mode === 'tissue') {
          tissueAcc += dt * speed;
          if (tissueAcc >= 0.45) {
            tissueAcc = 0;
            stepTissue();
            updateReadouts();
          }
        } else {
          const maxS = maxStage();
          if (progress >= maxS) {
            holdTimer += dt * speed;
            if (holdTimer >= 1.8) {
              holdTimer = 0;
              progress = 0;
              cellRounds++;
              sStage.value = 0;
              updateReadouts();
            }
          } else {
            progress = Math.min(maxS, progress + dt * 0.52 * speed);
            sStage.value = progress;
            updateReadouts();
          }
        }
      }
      draw();
    });

    function drawStageBar(ctx, stages, current, w, c) {
      const pad = w < 420 ? 16 : 28;
      const y = 26;
      const span = w - pad * 2;
      const n = stages.length;
      stageHits = [];

      ctx.save();
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(pad + span, y);
      ctx.stroke();

      const fillFrac = clamp(current / (n - 1), 0, 1);
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(pad + span * fillFrac, y);
      ctx.stroke();

      const compact = w < 460;
      for (let i = 0; i < n; i++) {
        const x = pad + (span * i) / (n - 1);
        const reached = current >= i - 0.15;
        const active = Math.round(current) === i;
        stageHits.push({ x, y, stage: i });

        ctx.fillStyle = reached ? c.accent : c.panel;
        ctx.strokeStyle = reached ? c.accent : c.rule;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, active ? 6 : 4.5, 0, TAU);
        ctx.fill();
        ctx.stroke();

        // Keep labels clean on narrow screens: show active + ends, or all on desktop.
        if (!compact || active || i === 0 || i === n - 1) {
          const align = i === 0 ? 'left' : i === n - 1 ? 'right' : 'center';
          label(ctx, stages[i], x, y + 18, {
            color: active ? c.ink : c.muted,
            size: 11,
            align,
            weight: active ? 600 : 400,
          });
        }
      }
      ctx.restore();
    }

    function drawMitosis(ctx, w, h, c) {
      drawStageBar(ctx, MITOSIS_STAGES, progress, w, c);

      const cx = w * 0.5;
      const cy = h * 0.55;
      const baseR = clamp(Math.min(w * 0.24, h * 0.29), 64, 108);
      const longLen = baseR * 0.44;
      const shortLen = baseR * 0.28;

      const cols = [c.hot, c.cold, c.warn, c.accent];
      const lens = [longLen, longLen, shortLen, shortLen];

      const p = progress;
      const copyT = ease(p); // 0 -> 1
      const lineT = ease(p - 1); // 1 -> 2
      const pullT = ease(p - 2); // 2 -> 3
      const splitT = ease(p - 3); // 3 -> 4

      const sepDist = lerp(0, baseR * 1.12, splitT);
      const cellTint = c.dark ? 'rgba(116,196,147,0.08)' : 'rgba(43,119,74,0.06)';

      // Draw cell membrane(s)
      if (splitT < 0.72) {
        const stretch = 1 + 0.42 * pullT + 0.55 * splitT;
        drawPinchingCell(ctx, cx, cy, baseR * stretch, baseR * (1 - 0.1 * splitT), splitT / 0.72, c, cellTint);
      } else {
        const rChild = baseR * 0.82;
        for (const dir of [-1, 1]) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx + dir * sepDist, cy, rChild, 0, TAU);
          ctx.fillStyle = cellTint;
          ctx.fill();
          ctx.strokeStyle = c.accent;
          ctx.lineWidth = 2;
          ctx.stroke();
          // Re-forming nucleus
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = c.muted;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(cx + dir * sepDist, cy, rChild * 0.62, 0, TAU);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Initial nucleus fades out as chromosomes line up
      if (lineT < 0.85) {
        ctx.save();
        ctx.globalAlpha = 1 - lineT;
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = c.muted;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * 0.66, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }

      // Spindle fibres during Line up & Pull apart
      const spindleAlpha = lineT * (1 - splitT);
      if (spindleAlpha > 0.05) {
        const poleX = baseR * (0.98 + 0.35 * pullT);
        ctx.save();
        ctx.globalAlpha = spindleAlpha * 0.55;
        ctx.strokeStyle = c.faint;
        ctx.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
          const yOff = (i - 1.5) * (baseR * 0.32);
          const xOff = pullT * baseR * 0.68;
          ctx.beginPath();
          ctx.moveTo(cx - poleX, cy);
          ctx.lineTo(cx - xOff, cy + yOff);
          ctx.moveTo(cx + poleX, cy);
          ctx.lineTo(cx + xOff, cy + yOff);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Chromosomes
      const startPos = [
        [-baseR * 0.25, -baseR * 0.2],
        [baseR * 0.22, -baseR * 0.16],
        [-baseR * 0.18, baseR * 0.24],
        [baseR * 0.24, baseR * 0.22],
      ];

      for (let i = 0; i < 4; i++) {
        const lineY = (i - 1.5) * (baseR * 0.32);
        const curX = lerp(startPos[i][0], 0, lineT);
        const curY = lerp(startPos[i][1], lineY, lineT);

        if (pullT < 0.02) {
          drawChromosome(ctx, cx + curX, cy + curY, lens[i], copyT > 0.15, cols[i], cols[i], cols[i], copyT);
        } else {
          // Two separated sister chromatids travelling to left and right daughter cells.
          const spreadX = lerp(0, baseR * 0.68, pullT);
          const finalLocalX = (i % 2 === 0 ? -1 : 1) * baseR * 0.18;
          const finalLocalY = (i < 2 ? -1 : 1) * baseR * 0.17;
          for (const dir of [-1, 1]) {
            const xPull = cx + dir * spreadX;
            const yPull = cy + lineY;
            const xDone = cx + dir * sepDist + finalLocalX;
            const yDone = cy + finalLocalY;
            drawChromosome(
              ctx,
              lerp(xPull, xDone, splitT),
              lerp(yPull, yDone, splitT),
              lens[i] * (1 - 0.12 * splitT),
              false,
              cols[i],
              cols[i],
              cols[i],
              0,
            );
          }
        }
      }

      // Bottom legend / checkpoint note
      const noteY = h - 14;
      if (p < 0.8) {
        label(ctx, '1 parent cell · 2 chromosome pairs (4 total)', cx, noteY, { color: c.muted, size: 11.5, align: 'center' });
      } else if (p < 1.8) {
        label(ctx, 'Every chromosome makes an exact X-shaped copy · DNA checkpoint OK', cx, noteY, { color: c.good, size: 11.5, align: 'center', weight: 600 });
      } else if (p < 2.8) {
        label(ctx, 'Copies line up along the centre · fibres attach to each half', cx, noteY, { color: c.muted, size: 11.5, align: 'center' });
      } else if (p < 3.6) {
        label(ctx, 'Identical copies pulled to opposite ends', cx, noteY, { color: c.muted, size: 11.5, align: 'center' });
      } else {
        label(ctx, '2 identical cells · each has the full set of 4 chromosomes', cx, noteY, { color: c.ink, size: 12, align: 'center', weight: 600 });
      }
    }

    function drawMeiosis(ctx, w, h, c) {
      drawStageBar(ctx, MEIOSIS_STAGES, progress, w, c);

      const cx = w * 0.5;
      const cy = h * 0.55;
      const baseR = clamp(Math.min(w * 0.22, h * 0.28), 60, 100);
      const longLen = baseR * 0.42;
      const shortLen = baseR * 0.27;
      const cellTint = c.dark ? 'rgba(116,196,147,0.08)' : 'rgba(43,119,74,0.06)';

      const p = progress;
      const copyT = ease(p); // 0 -> 1
      const pairT = ease(p - 1); // 1 -> 2 (homologous pairs meet & swap tips)
      const split1T = ease(p - 2); // 2 -> 3 (pairs separate)
      const twoCellsT = ease(p - 3); // 3 -> 4 (two intermediate cells)
      const pull2T = ease(p - 4); // 4 -> 5 (sister chromatids pull apart inside each of 2 cells)
      const fourCellsT = ease(p - 5); // 5 -> 6 (4 unique cells)

      const swapped = p >= 1.55;
      // Tip colours after crossing over on inner chromatids:
      const redTip = swapped ? c.cold : c.hot;
      const blueTip = swapped ? c.hot : c.cold;
      const ambTip = swapped ? c.accent : c.warn;
      const grnTip = swapped ? c.warn : c.accent;

      if (p < 4.0) {
        // Division I: 1 cell -> 2 cells
        const sepX = lerp(0, baseR * 1.1, twoCellsT);
        if (twoCellsT < 0.72) {
          const stretch = 1 + 0.35 * split1T + 0.52 * twoCellsT;
          drawPinchingCell(ctx, cx, cy, baseR * stretch, baseR * (1 - 0.1 * twoCellsT), twoCellsT / 0.72, c, cellTint);
        } else {
          for (const dir of [-1, 1]) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx + dir * sepX, cy, baseR * 0.78, 0, TAU);
            ctx.fillStyle = cellTint;
            ctx.fill();
            ctx.strokeStyle = c.accent;
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();
          }
        }

        // Pair 1 (Long: red left, blue right) & Pair 2 (Short: amber left, green right)
        // Random assortment: left cell gets Long Red + Short Green; right cell gets Long Blue + Short Amber!
        const pairGap = lerp(baseR * 0.28, baseR * 0.11, pairT);
        const sepPair = lerp(pairGap, baseR * 0.78, split1T);
        const finalX = lerp(sepPair, sepX, twoCellsT);

        // Long pair (top row)
        drawChromosome(ctx, cx - finalX, cy - baseR * 0.24, longLen, copyT > 0.15, c.hot, c.hot, redTip, copyT);
        drawChromosome(ctx, cx + finalX, cy - baseR * 0.24, longLen, copyT > 0.15, c.cold, blueTip, c.cold, copyT);

        // Short pair (bottom row — swapped sides to show independent assortment!)
        drawChromosome(ctx, cx - finalX, cy + baseR * 0.26, shortLen, copyT > 0.15, c.accent, c.accent, grnTip, copyT);
        drawChromosome(ctx, cx + finalX, cy + baseR * 0.26, shortLen, copyT > 0.15, c.warn, ambTip, c.warn, copyT);

        // Crossing-over indicator at Stage 2
        if (pairT > 0.45 && split1T < 0.25) {
          label(ctx, 'Tips swap DNA', cx, cy + 4, { color: c.ink, size: 11, align: 'center', weight: 600 });
        }
      } else {
        // Division II: 2 cells -> 4 unique cells in a clean 4-column row (or 2x2 grid on narrow phones).
        const compact = w < 450;
        const sepX = baseR * 1.1;
        const rQuad = clamp(compact ? Math.min(w * 0.16, h * 0.17) : Math.min(w * 0.105, baseR * 0.62), 34, 58);

        const targets = compact
          ? [
            [cx - w * 0.23, cy - h * 0.15],
            [cx + w * 0.23, cy - h * 0.15],
            [cx - w * 0.23, cy + h * 0.17],
            [cx + w * 0.23, cy + h * 0.17],
          ]
          : [
            [cx - w * 0.34, cy],
            [cx - w * 0.115, cy],
            [cx + w * 0.115, cy],
            [cx + w * 0.34, cy],
          ];

        const starts = [
          [cx - sepX, cy],
          [cx - sepX, cy],
          [cx + sepX, cy],
          [cx + sepX, cy],
        ];

        // Draw 2 pinching cells -> 4 separate cells
        if (fourCellsT < 0.6) {
          for (let g = 0; g < 2; g++) {
            const gx = g === 0 ? cx - sepX : cx + sepX;
            drawPinchingCell(ctx, gx, cy, baseR * (0.78 + 0.18 * pull2T), baseR * 0.72, fourCellsT / 0.6, c, cellTint);
          }
        } else {
          for (let k = 0; k < 4; k++) {
            const tx = lerp(starts[k][0], targets[k][0], fourCellsT);
            const ty = lerp(starts[k][1], targets[k][1], fourCellsT);
            ctx.save();
            ctx.beginPath();
            ctx.arc(tx, ty, rQuad, 0, TAU);
            ctx.fillStyle = cellTint;
            ctx.fill();
            ctx.strokeStyle = c.accent;
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();
          }
        }

        // The 4 unique gametes (each gets 1 long chromatid + 1 short chromatid):
        const gametes = [
          { longC: c.hot, longTip: c.hot, shortC: c.accent, shortTip: c.accent },
          { longC: c.hot, longTip: redTip, shortC: c.accent, shortTip: grnTip },
          { longC: c.cold, longTip: blueTip, shortC: c.warn, shortTip: ambTip },
          { longC: c.cold, longTip: c.cold, shortC: c.warn, shortTip: c.warn },
        ];

        for (let k = 0; k < 4; k++) {
          const g = gametes[k];
          const groupCx = k < 2 ? cx - sepX : cx + sepX;
          const dir = k % 2 === 0 ? -1 : 1;
          const pullX = groupCx + dir * pull2T * baseR * 0.4;
          const cellX = lerp(pullX, targets[k][0], fourCellsT);
          const cellY = lerp(cy, targets[k][1], fourCellsT);

          const scaleL = lerp(1, 0.74, fourCellsT);
          const dx = fourCellsT > 0.5 ? rQuad * 0.28 : 0;
          const dy = fourCellsT > 0.5 ? 0 : baseR * 0.24;

          drawChromosome(ctx, cellX - dx, cellY - dy, longLen * scaleL, false, g.longC, g.longTip, g.longTip, 0);
          drawChromosome(ctx, cellX + dx, cellY + dy, shortLen * scaleL, false, g.shortC, g.shortTip, g.shortTip, 0);
        }
      }

      const noteY = h - 14;
      if (p < 1.3) {
        label(ctx, 'DNA copies first, just like mitosis', cx, noteY, { color: c.muted, size: 11.5, align: 'center' });
      } else if (p < 2.6) {
        label(ctx, 'Matching pairs buddy up and swap coloured tips — shuffling traits', cx, noteY, { color: c.accent, size: 11.5, align: 'center', weight: 600 });
      } else if (p < 4.2) {
        label(ctx, 'Division 1 separates pairs — each cell now has half the chromosomes', cx, noteY, { color: c.muted, size: 11.5, align: 'center' });
      } else if (p < 5.6) {
        label(ctx, 'Division 2 pulls the remaining copies apart in both cells', cx, noteY, { color: c.muted, size: 11.5, align: 'center' });
      } else {
        label(ctx, '4 unique eggs or sperm · each has 2 chromosomes (half) and a new mix', cx, noteY, { color: c.ink, size: 11.5, align: 'center', weight: 600 });
      }
    }

    function drawTissue(ctx, w, h, c) {
      const pad = w < 420 ? 12 : 22;
      const cellSize = clamp(Math.floor((w - pad * 2) / COLS), 22, 42);
      const sheetW = cellSize * COLS;
      const x0 = Math.round((w - sheetW) / 2);
      const baseY = h - 46;
      tissueGeom = { x0, baseY, cellSize };

      const t = countTissue();

      // Header status
      label(ctx, 'Tissue cross-section (tap a cell to make a gap)', pad, 24, { color: c.muted, size: 11.5, weight: 600 });
      label(
        ctx,
        t.stacked > 0 ? 'Broken brakes: cells pile up (tumour)' : t.gaps > 0 ? 'Normal healing: filling the gap' : 'Healthy layer: full, so division stops',
        w - pad,
        24,
        { color: t.stacked > 0 ? c.bad : t.gaps > 0 ? c.warn : c.good, size: 11.5, align: 'right', weight: 600 },
      );

      // Normal single-layer height guide line
      const singleLineY = baseY - cellSize;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0, singleLineY);
      ctx.lineTo(x0 + sheetW, singleLineY);
      ctx.stroke();
      ctx.setLineDash([]);
      label(ctx, 'Normal single-layer height', x0, singleLineY - 6, { color: c.faint, size: 11 });
      ctx.restore();

      // Basement membrane (floor of the tissue)
      ctx.save();
      ctx.fillStyle = c.rule;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(x0 - 4, baseY, sheetW + 8, 10);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x0 - 4, baseY + 0.5);
      ctx.lineTo(x0 + sheetW + 4, baseY + 0.5);
      ctx.stroke();
      label(ctx, 'Tissue base layer', w * 0.5, baseY + 26, { color: c.muted, size: 11, align: 'center' });
      ctx.restore();

      // Draw cells
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let col = 0; col < COLS; col++) {
          const cell = grid[r][col];
          if (!cell) continue;
          const cx = x0 + (col + 0.5) * cellSize;
          const cy = baseY - (r + 0.5) * cellSize;
          const scale = 0.72 + 0.28 * cell.age;
          const rad = (cellSize * 0.44) * scale;

          const fillCol = cell.mutated ? c.bad : c.good;
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, TAU);
          ctx.fillStyle = fillCol;
          ctx.globalAlpha = cell.mutated ? (c.dark ? 0.36 : 0.24) : (c.dark ? 0.26 : 0.16);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = fillCol;
          ctx.lineWidth = cell.flash > 0.2 ? 2.4 : 1.5;
          ctx.stroke();

          // Nucleus inside each cell
          ctx.beginPath();
          ctx.arc(cx, cy, rad * (cell.mutated ? 0.44 : 0.32), 0, TAU);
          ctx.fillStyle = fillCol;
          ctx.globalAlpha = 0.75;
          ctx.fill();
          ctx.restore();
        }
      }

      // Clean legend top-left under header
      const legY = 46;
      ctx.save();
      ctx.fillStyle = c.good;
      ctx.beginPath();
      ctx.arc(pad + 5, legY - 4, 4.5, 0, TAU);
      ctx.fill();
      label(ctx, 'Healthy cell (brakes working)', pad + 15, legY, { color: c.muted, size: 11 });

      const leg2X = w < 440 ? pad : pad + 185;
      const leg2Y = w < 440 ? legY + 16 : legY;
      ctx.fillStyle = c.bad;
      ctx.beginPath();
      ctx.arc(leg2X + 5, leg2Y - 4, 4.5, 0, TAU);
      ctx.fill();
      label(ctx, 'Mutated cell (brakes broken)', leg2X + 15, leg2Y, { color: c.muted, size: 11 });
      ctx.restore();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      if (mode === 'mitosis') drawMitosis(ctx, w, h, c);
      else if (mode === 'meiosis') drawMeiosis(ctx, w, h, c);
      else drawTissue(ctx, w, h, c);
    }
  },
};
