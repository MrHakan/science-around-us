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
  simple: [
    'Living things vary from one individual to the next, and parents pass many of those differences to their offspring.',
    'Individuals whose traits fit their surroundings better tend to leave more offspring, so helpful traits become more common each generation.',
    'This slow filtering explains camouflage in nature, why bacteria become resistant to antibiotics, and why flu vaccines change every year.',
  ],
  sections: [
    {
      title: 'How natural selection works',
      body: `<p>Look closely at a flock of birds or a litter of puppies and no two are identical. When surroundings change, some individuals have a slight edge over the rest. <span class="term" data-def="The process by which individuals with traits better suited to their surroundings leave more surviving offspring, shifting the population over generations.">Natural selection</span> is not a plan or a goal. It is the inevitable outcome whenever four ordinary conditions hold:</p>
      <ul>
        <li><strong>Variation</strong> — individuals in a species differ in size, colour, chemistry and behaviour.</li>
        <li><strong>Inheritance</strong> — parents pass many of those differences to their offspring through DNA.</li>
        <li><strong>Overproduction</strong> — more offspring are born than the environment can feed or shelter.</li>
        <li><strong>Unequal survival</strong> — individuals whose traits fit local conditions slightly better leave more surviving offspring on average.</li>
      </ul>
      <p>Repeat those four steps over many generations. Useful traits spread through the population, while poorly suited ones dwindle. No individual chooses to change, yet the population’s average shifts automatically.</p>`,
    },
    {
      title: 'Where new traits come from',
      body: `<p>Natural selection can only sort variation that already exists. New variation enters a population through <span class="term" data-def="A random copying change in DNA that can create a new version of a trait.">mutation</span> — random copying changes in DNA.</p>
      <p>Sexual reproduction then shuffles those differences into fresh combinations. Most mutations are neutral or harmful. Every so often, one improves camouflage, speed or resistance to a toxin.</p>
      <p>If you set the mutation rate to zero in the lab, variation gradually shrinks. Eventually, natural selection has nothing left to sort.</p>`,
    },
    {
      title: 'Selection versus pure luck',
      body: `<p>Not every evolutionary change is a helpful <span class="term" data-def="A trait shaped by natural selection that helps an organism survive or reproduce in its surroundings.">adaptation</span>. In any finite group, sheer luck also matters — which individuals happen to escape a storm or find a mate.</p>
      <p>Biologists call this random wandering <span class="term" data-def="Random changes in how common traits are from one generation to the next, caused by chance rather than better survival.">genetic drift</span>. The smaller the population, or the weaker natural selection is (in the lab, how hard birds hunt), the bigger a role chance plays.</p>
      <p>Turn bird hunting strength down to zero in the lab. Watch the average moth shade wander on its own instead of tracking the bark.</p>`,
    },
    {
      title: 'Evolution you can watch happen',
      body: `<p>Evolution does not always take millions of years. When coal soot darkened birch trunks in Britain and killed pale lichen, birds easily spotted pale <span class="term" data-def="A moth species (Biston betularia) famous for shifting from pale to dark and back again as tree bark darkened with soot and later cleared.">peppered moths</span>. Within decades, dark moths became far more common. When cleaner air returned pale bark, pale moths became common again.</p>
      <p>The same mechanism drives <span class="term" data-def="The ability of bacteria to survive a medicine that used to kill them, spreading as sensitive bacteria die off.">antibiotic resistance</span> today. Inside a population of millions of bacteria, a few mutants survive a course of medicine. With their competitors gone, those resistant survivors multiply rapidly until the drug no longer works.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1858 Charles Darwin and Alfred Russel Wallace presented independent papers laying out natural selection, followed by Darwin’s <em>On the Origin of Species</em> in 1859. During the 19th-century Industrial Revolution in Britain, coal soot blackened birch trunks and killed pale lichen, shifting the peppered moth (<em>Biston betularia</em>) from mostly speckled white to mostly dark within decades — a shift that reversed after clean-air laws reduced soot in the late 20th century.</p>
      <p>Since Darwin and Wallace, independent lines of evidence have converged on <span class="term" data-def="The shared family tree linking all living species back to earlier ancestors.">common ancestry</span>: dated fossils showing transitional forms, shared bone patterns across vertebrate limbs, similarities in early embryos, the geographic distribution of island species, and DNA comparisons revealing that every living organism shares the same genetic code.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>In real peppered moths, dark colour was controlled mainly by a single dominant allele rather than a smooth continuous dial, and sexual reproduction shuffles and combines alleles from two parents instead of cloning one survivor. The model also keeps population size fixed at 48 moths, ignores migration between nearby woodlands, and tracks only one trait rather than the trade-offs and speciation that unfold over thousands of generations.</p>`,
    },
  ],
  everyday: [
    'Using antibiotics only when needed, and as prescribed, limits the selection pressure that lets resistant bacteria take over.',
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
    'Click “Pollution” to darken the bark. Watch birds eat pale moths as dark moths take over across generations.',
    'Click “Clean air” to lighten the bark again, then click “+10 generations” to watch pale moths bounce back.',
    'Drag “Bird hunting strength” down to 0%. Survival becomes pure chance, so the average shade wanders instead of tracking the bark.',
    'Set “Mutation rate” to 0% once the moths look uniform, then click “Pollution” — without variety, evolution stalls.',
  ],
  predict: {
    question: 'The bark turns dark with soot. Over the next generations the moths get darker too. How does that happen?',
    options: ['Each moth slowly darkens its own wings', 'Darker moths survive and leave more young', 'Newborn moths take on the colour of the bark'],
    answer: 1,
    check: 'Click “Pollution”, then “+10 generations”, and compare “Average moth shade” before and after.',
    explain: 'No moth changes colour during its life. Birds find pale moths on dark bark more easily, so dark moths leave more young and the average shade climbs.',
  },
  quiz: [
    {
      q: 'An antibiotic that once cured an infection stops working. What most likely happened?',
      options: ['Your body got used to the medicine', 'A few resistant bacteria survived and multiplied', 'The bacteria learned to dodge the medicine'],
      answer: 1,
      why: 'Among millions of bacteria, a few carry a change that lets them survive the drug. With their rivals gone, they multiply until the drug no longer works. Your body did not change.',
    },
    {
      q: 'A frog lays thousands of eggs every spring, yet the number of frogs in the pond stays about the same. Why?',
      options: ['Most young die before they can breed', 'The frogs lay fewer eggs the next year', 'Most young frogs leave to find new ponds'],
      answer: 0,
      why: 'More young are born than the pond can feed or shelter, so most die early. The ones whose traits fit slightly better are more likely to survive and breed.',
    },
    {
      q: 'A storm sweeps across a tiny island and kills most of its beetles, whichever happen to be in its path. What happens to the beetles’ traits?',
      options: ['Only the strongest beetles come through', 'The mix of traits stays exactly as before', 'The mix of traits shifts by pure chance'],
      answer: 2,
      why: 'When survival is down to luck, the mix of traits changes by chance rather than by fit. Biologists call this genetic drift, and it matters most in small populations.',
    },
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
      label: 'Tree bark shade',
      min: 0.05,
      max: 0.95,
      step: 0.01,
      value: bg,
      format: (v) => fmt(v * 100, 0, '% dark'),
      onInput: (v) => { bg = v; updateReadouts(); draw(); },
    });

    lab.slider({
      label: 'Bird hunting strength',
      min: 0,
      max: 1,
      step: 0.05,
      value: predation,
      format: (v) => fmt(v * 100, 0, '%'),
      hint: 'At 0%, survival is pure chance (genetic drift).',
      onInput: (v) => { predation = v; draw(); },
    });

    lab.slider({
      label: 'Mutation rate',
      min: 0,
      max: 0.15,
      step: 0.005,
      value: mutation,
      format: (v) => fmt(v * 100, 1, '%'),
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
        label: '+10 generations',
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
      { key: 'mean', label: 'Average moth shade' },
      { key: 'sd', label: 'Shade spread' },
      { key: 'bg', label: 'Tree bark shade' },
    ]);

    lab.caption('Moths rest on tree bark above a chart of their average shade over time. Click any moth to eat it like a bird, or watch generations pass.');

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
      label(ctx, pw < 340 ? 'Average (shaded = spread)' : 'Average moth shade (shaded = spread)', px, py - 8, { color: c.accent, size: 11, weight: 600 });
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
