import { clamp, fmt, label, plot } from '../kit.js';

const POP = 48;
const MAX_HIST = 80;

function shadeToGray(shade) {
  // shade = 0 -> pale lichen grey (#e8e4d8), shade = 1 -> soot charcoal (#201f1c)
  const t = clamp(shade, 0, 1);
  const r = Math.round(234 - t * 204);
  const g = Math.round(230 - t * 201);
  const b = Math.round(220 - t * 194);
  return `rgb(${r},${g},${b})`;
}

export default {
  id: 'evolution',
  title: 'Evolution by natural selection',
  field: 'biology',
  sections: [
    {
      title: 'A recipe with four ingredients',
      body: `<p>Natural selection is not a plan or a goal. It is the inevitable outcome whenever four ordinary conditions hold in a population:</p>
      <ul>
        <li><strong>Variation</strong> — individuals in a species are not identical; they differ in size, colour, chemistry and behaviour.</li>
        <li><strong>Inheritance</strong> — many of those differences are passed from parents to offspring through DNA.</li>
        <li><strong>Overproduction</strong> — more offspring are born than the environment can feed or shelter.</li>
        <li><strong>Differential survival</strong> — individuals whose traits fit local conditions slightly better leave more surviving offspring on average.</li>
      </ul>
      <p>Repeat those four steps over many generations and useful traits spread through the population, while poorly suited ones dwindle. No individual chooses to change; the population’s average shifts automatically.</p>`,
    },
    {
      title: 'Mutation supplies the raw material',
      body: `<p>Selection can only sort variation that already exists. New variation enters a population through <span class="term">mutation</span> — random copying changes in DNA — and is shuffled into fresh combinations by sexual reproduction. Most mutations are neutral or harmful, but every so often one improves camouflage, speed or resistance to a toxin. If you set the mutation rate to zero in the lab, variation gradually shrinks until selection has nothing left to work with.</p>`,
    },
    {
      title: 'Selection versus chance: genetic drift',
      body: `<p>Not every evolutionary change is an adaptation. In a finite population, sheer luck — which individuals happen to escape a storm or find a mate — causes traits to wander from generation to generation. Biologists call this random drift <span class="term">genetic drift</span>. The smaller the population, or the weaker the selection pressure, the bigger a role chance plays. Turn predation down to zero in the lab and watch the average colour meander without tracking the bark.</p>`,
    },
    {
      title: 'Evolution you can watch in a lifetime',
      body: `<p>During the 19th-century Industrial Revolution in Britain, coal soot blackened birch trunks and killed pale lichen. The <span class="term">peppered moth</span> (<em>Biston betularia</em>), previously mostly speckled white, shifted within decades to mostly dark forms because birds easily spotted pale moths against dark bark. After clean-air laws reduced soot in the late 20th century, pale moths became common again.</p>
      <p>The same mechanism drives <span class="term">antibiotic resistance</span> today. Inside a population of millions of bacteria, a few mutants survive a course of medicine. With their competitors gone, those resistant survivors multiply rapidly until the drug no longer works.</p>`,
    },
    {
      title: 'How do we know?',
      body: `<p>In 1858 Charles Darwin and Alfred Russel Wallace presented independent papers laying out natural selection, followed by Darwin’s <em>On the Origin of Species</em> in 1859. Since then, independent lines of evidence have converged on <span class="term">common ancestry</span>: dated fossils showing transitional forms, shared bone patterns across vertebrate limbs, similarities in early embryos, the geographic distribution of island species, and DNA comparisons revealing that every living organism shares the same genetic code.</p>`,
    },
    {
      title: 'What the lab leaves out',
      body: `<p>In real peppered moths, dark colour was controlled mainly by a single dominant allele rather than a smooth continuous dial, and sexual reproduction shuffles and combines alleles from two parents instead of cloning one survivor. The model also keeps population size fixed at 48 moths, ignores migration between nearby woodlands, and tracks only one trait rather than the trade-offs and speciation that unfold over thousands of generations.</p>`,
    },
  ],
  everyday: [
    'Using antibiotics only when they are needed, and exactly as prescribed, limits the selection pressure that lets resistant bacteria take over.',
    'Seasonal flu vaccines are updated each year because influenza viruses mutate quickly and strains that evade existing immunity spread.',
    'Weeds sprayed repeatedly with the same herbicide evolve resistance within a few growing seasons.',
    'Dog breeds, cabbages and modern wheat show how strong selection — guided by humans instead of predators — reshapes a species over generations.',
  ],
  misconception: {
    wrong: 'Individual organisms evolve by adapting their bodies to match a changing environment.',
    right: 'Individuals keep the genes they were born with. Populations evolve across generations as individuals with better-suited traits leave more offspring.',
  },
  relation: {
    formula: '<i>R</i> = <i>h</i><sup>2</sup> <i>S</i>',
    meaning: 'The breeder’s equation: the evolutionary shift R in one generation equals heritability h² (the fraction of variation due to genes) times selection S (how strongly survivors differ from the population average).',
  },
  tryThis: [
    'Click “Pollution” to darken the bark, then watch (or click “+10 gens”) as birds eat pale moths and dark ones take over.',
    'Click “Clean air” to lighten the bark again and watch the population evolve back toward pale.',
    'Drag predation strength down to 0. Survival becomes pure chance (genetic drift), so the mean wanders instead of tracking the bark.',
    'Set mutation rate to 0 and darken the bark after moths are uniform — without variation, evolution stalls.',
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 18 — Evolution and the Origin of Species', url: 'https://openstax.org/books/biology-2e/pages/18-introduction' },
    { title: 'OpenStax Biology 2e, ch. 19 — The Evolution of Populations', url: 'https://openstax.org/books/biology-2e/pages/19-introduction' },
    { title: 'OpenStax Biology 2e, ch. 22 — Prokaryotes: Bacteria and Archaea', url: 'https://openstax.org/books/biology-2e/pages/22-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 320,
      maxHeight: 540,
      label: 'Moth population on tree bark above a graph of mean colour across generations',
    });

    const rand = lab.rng(1859);
    let bg = 0.16;
    let predation = 0.7;
    let mutation = 0.04;
    let gen = 0;
    let moths = [];
    let marks = [];
    let history = [];
    let barkBounds = { x: 0, y: 0, w: 1, h: 1 };

    // Pre-generate static bark grain offsets so the trunk looks natural without flickering
    const barkLines = Array.from({ length: 36 }, () => ({
      u: rand(),
      v: rand(),
      len: 0.18 + rand() * 0.45,
      delta: (rand() - 0.5) * 0.12,
    }));

    function stats() {
      let sum = 0;
      for (const m of moths) sum += m.shade;
      const mean = sum / moths.length;
      let sq = 0;
      for (const m of moths) sq += (m.shade - mean) ** 2;
      return { mean, sd: Math.sqrt(sq / moths.length) };
    }

    function recordHistory() {
      const { mean, sd } = stats();
      history.push({ gen, mean, sd, bg });
      if (history.length > MAX_HIST) history.shift();
    }

    function placeMoth(shade) {
      return {
        x: 0.06 + rand() * 0.88,
        y: 0.14 + rand() * 0.74,
        angle: (rand() - 0.5) * 0.65,
        shade: clamp(shade, 0.04, 0.96),
      };
    }

    function resetPopulation() {
      gen = 0;
      marks = [];
      history = [];
      moths = [];
      // Diverse starting population biased slightly pale so selection is visible right away
      for (let i = 0; i < POP; i++) {
        moths.push(placeMoth(0.32 + rand.gauss() * 0.18));
      }
      recordHistory();
      updateReadouts();
      draw();
    }

    function stepGeneration(showMarks = true) {
      // Weighted survival without replacement (Efraimidis-Spirakis):
      // high mismatch |shade - bg| lowers survival weight when predation > 0.
      const scored = moths.map((m, idx) => {
        const diff = Math.abs(m.shade - bg);
        const w = predation <= 0.001 ? 1 : Math.max(1e-4, Math.exp(-predation * 11 * diff * diff));
        const key = Math.log(Math.max(rand(), 1e-9)) / w;
        return { m, idx, key };
      });
      scored.sort((a, b) => b.key - a.key);

      const keepCount = Math.floor(POP / 2);
      const survivors = scored.slice(0, keepCount).map((s) => s.m);
      const eaten = scored.slice(keepCount).map((s) => s.m);

      if (showMarks && !lab.reducedMotion) {
        marks = eaten.slice(0, 12).map((m) => ({ x: m.x, y: m.y, age: 0 }));
      }

      // Survivors reproduce to refill population, with Gaussian mutation
      const next = [];
      for (let i = 0; i < POP; i++) {
        const parent = rand.pick(survivors);
        const childShade = parent.shade + (mutation > 0 ? rand.gauss() * mutation : 0);
        next.push(placeMoth(childShade));
      }
      moths = next;
      gen += 1;
      recordHistory();
    }

    const bgSlider = lab.slider({
      label: 'Background shade',
      min: 0.05,
      max: 0.95,
      step: 0.01,
      value: bg,
      format: (v) => fmt(v * 100, 0, '% dark'),
      onInput: (v) => { bg = v; updateReadouts(); draw(); },
    });

    lab.slider({
      label: 'Predation strength',
      min: 0,
      max: 1,
      step: 0.05,
      value: predation,
      digits: 2,
      hint: 'At 0, survival is pure chance (genetic drift).',
      onInput: (v) => { predation = v; draw(); },
    });

    lab.slider({
      label: 'Mutation rate',
      min: 0,
      max: 0.15,
      step: 0.005,
      value: mutation,
      digits: 3,
      hint: 'Random shade shift per generation.',
      onInput: (v) => { mutation = v; },
    });

    lab.buttons([
      {
        label: 'Reset',
        onClick: () => {
          bgSlider.set(0.16);
          resetPopulation();
        },
      },
      {
        label: 'Clean air',
        onClick: () => bgSlider.set(0.14),
      },
      {
        label: 'Pollution',
        onClick: () => bgSlider.set(0.86),
      },
      {
        label: '+10 gens',
        kind: 'primary',
        onClick: () => {
          for (let k = 0; k < 10; k++) stepGeneration(k === 9);
          updateReadouts();
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'gen', label: 'Generation' },
      { key: 'mean', label: 'Mean moth shade' },
      { key: 'sd', label: 'Variation (SD)' },
      { key: 'bg', label: 'Bark shade' },
    ]);

    lab.caption('Click any moth on the bark to play the predator and remove it, or watch birds select moths across generations.');

    function updateReadouts() {
      const { mean, sd } = stats();
      out.set('gen', String(gen));
      out.set('mean', fmt(mean * 100, 0, '% dark'));
      out.set('sd', fmt(sd * 100, 1, '%'));
      out.set('bg', fmt(bg * 100, 0, '% dark'));
    }

    // Direct manipulation: click a moth on the bark to eat it
    lab.on(view.el, 'pointerdown', (e) => {
      const p = view.point(e);
      if (p.x < barkBounds.x || p.x > barkBounds.x + barkBounds.w || p.y < barkBounds.y || p.y > barkBounds.y + barkBounds.h) return;
      let best = -1;
      let bestDist = 24;
      for (let i = 0; i < moths.length; i++) {
        const mx = barkBounds.x + moths[i].x * barkBounds.w;
        const my = barkBounds.y + moths[i].y * barkBounds.h;
        const d = Math.hypot(p.x - mx, p.y - my);
        if (d < bestDist) { bestDist = d; best = i; }
      }
      if (best >= 0) {
        const eaten = moths[best];
        marks.push({ x: eaten.x, y: eaten.y, age: 0 });
        const survivor = rand.pick(moths.filter((_, idx) => idx !== best));
        moths[best] = placeMoth(survivor.shade + rand.gauss() * mutation);
        updateReadouts();
        draw();
      }
    });

    function drawMoth(ctx, x, y, size, angle, shade) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = shadeToGray(shade);
      // Thin edge contrast only slightly darker/lighter than wing so camouflage genuinely works
      const edge = clamp(shade + (shade > 0.5 ? -0.14 : 0.14), 0, 1);
      ctx.strokeStyle = shadeToGray(edge);
      ctx.lineWidth = 1;

      // Forewings & hindwings (clean peppered-moth triangle silhouette)
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.55);
      ctx.lineTo(size * 1.05, size * 0.15);
      ctx.lineTo(size * 0.52, size * 0.65);
      ctx.lineTo(0, size * 0.35);
      ctx.lineTo(-size * 0.52, size * 0.65);
      ctx.lineTo(-size * 1.05, size * 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle thorax line
      ctx.strokeStyle = shadeToGray(clamp(shade + (shade > 0.5 ? -0.22 : 0.25), 0, 1));
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.45);
      ctx.lineTo(0, size * 0.42);
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const pad = 12;
      const barkH = Math.round(h * 0.52);
      const bx = pad;
      const by = 24;
      const bw = w - 2 * pad;
      const bh = barkH - 24;
      barkBounds = { x: bx, y: by, w: bw, h: bh };

      // Header label
      label(ctx, `Tree bark habitat · ${POP} moths · Generation ${gen}`, bx, 16, { color: c.muted, size: 12, weight: 600 });

      // Bark backdrop
      ctx.save();
      ctx.beginPath();
      ctx.rect(bx, by, bw, bh);
      ctx.clip();
      ctx.fillStyle = shadeToGray(bg);
      ctx.fillRect(bx, by, bw, bh);

      // Organic subtle bark texture
      ctx.lineWidth = 1.5;
      for (const ln of barkLines) {
        ctx.strokeStyle = shadeToGray(clamp(bg + ln.delta, 0, 1));
        ctx.beginPath();
        const lx = bx + ln.u * bw;
        const ly = by + ln.v * bh;
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + (ln.delta * 20), ly + ln.len * bh);
        ctx.stroke();
      }

      // Draw moths
      const mothSize = clamp(bw / 62, 7.5, 11.5);
      for (const m of moths) {
        drawMoth(ctx, bx + m.x * bw, by + m.y * bh, mothSize, m.angle, m.shade);
      }

      // Brief predation rings
      for (const mk of marks) {
        if (mk.age > 0.7) continue;
        const alpha = 1 - mk.age / 0.7;
        ctx.strokeStyle = c.hot;
        ctx.globalAlpha = alpha * 0.75;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(bx + mk.x * bw, by + mk.y * bh, 6 + mk.age * 14, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Bark border
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);

      // History chart (bottom panel)
      const px = pad + 34;
      const py = barkH + 26;
      const pw = w - px - pad - 4;
      const ph = h - py - 24;

      const xMin = history.length ? history[0].gen : 0;
      const xMax = Math.max(xMin + 20, history.length ? history[history.length - 1].gen : 20);

      // Legend above plot
      label(ctx, pw < 340 ? 'Mean (±1 SD)' : 'Mean moth shade (±1 SD band)', px, py - 8, { color: c.accent, size: 11, weight: 600 });
      label(ctx, pw < 340 ? 'Dashed = bark' : 'Dashed = bark shade', px + pw, py - 8, { color: c.muted, size: 11, align: 'right' });

      // Shaded ±1 SD polygon under the mean curve
      const mx = (v) => px + ((v - xMin) / (xMax - xMin || 1)) * pw;
      const my = (v) => py + ph - clamp(v, 0, 1) * ph;
      if (history.length >= 2) {
        ctx.save();
        ctx.fillStyle = c.accent;
        ctx.globalAlpha = 0.16;
        ctx.beginPath();
        history.forEach((pt, i) => {
          const cx = mx(pt.gen);
          const cy = my(clamp(pt.mean + pt.sd, 0, 1));
          if (i === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        });
        for (let i = history.length - 1; i >= 0; i--) {
          const pt = history[i];
          ctx.lineTo(mx(pt.gen), my(clamp(pt.mean - pt.sd, 0, 1)));
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      plot(ctx, {
        x: px,
        y: py,
        w: pw,
        h: ph,
        xmin: xMin,
        xmax: xMax,
        ymin: 0,
        ymax: 1,
        xlabel: 'Generation',
        c,
        grid: 4,
        series: [
          { data: history.map((pt) => [pt.gen, pt.bg]), color: c.muted, width: 1.5, dash: [5, 4] },
          { data: history.map((pt) => [pt.gen, pt.mean]), color: c.accent, width: 2.5 },
        ],
      });

      // Y-axis percentage ticks and X-axis generation bounds
      label(ctx, '100%', px - 5, py + 8, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      label(ctx, '50%', px - 5, py + ph / 2 + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      label(ctx, '0%', px - 5, py + ph, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      label(ctx, `Gen ${xMin}`, px, py + ph + 14, { color: c.faint, size: 11, align: 'left', font: 'mono' });
      label(ctx, `Gen ${Math.round((xMin + xMax) / 2)}`, px + pw * 0.5, py + ph + 14, { color: c.faint, size: 11, align: 'center', font: 'mono' });

      // Current generation marker dot
      if (history.length) {
        const last = history[history.length - 1];
        ctx.fillStyle = c.accent;
        ctx.beginPath();
        ctx.arc(mx(last.gen), my(last.mean), 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    view.onResize = () => draw();
    resetPopulation();

    let stepAccum = 0;
    lab.loop((dt) => {
      // Advance predation ring animations
      let dirty = false;
      for (const mk of marks) {
        if (mk.age < 0.7) { mk.age += dt; dirty = true; }
      }
      if (!lab.reducedMotion) {
        stepAccum += dt;
        if (stepAccum >= 0.85) {
          stepAccum = 0;
          stepGeneration(true);
          updateReadouts();
          dirty = true;
        }
      }
      if (dirty) draw();
    });
  },
};
