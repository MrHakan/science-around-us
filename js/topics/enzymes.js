import { clamp, fmt, label, plot, TAU } from '../kit.js';

const ENZYMES = {
  amylase: {
    name: 'Amylase (saliva)',
    short: 'Amylase',
    pHOpt: 7.0,
    pHSigma: 1.35,
    tMid: 41.5,
    reaction: 'Starch → sugar (maltose)',
  },
  pepsin: {
    name: 'Pepsin (stomach)',
    short: 'Pepsin',
    pHOpt: 2.0,
    pHSigma: 1.1,
    tMid: 41.5,
    reaction: 'Protein → pieces (peptides)',
  },
  trypsin: {
    name: 'Trypsin (intestine)',
    short: 'Trypsin',
    pHOpt: 8.0,
    pHSigma: 1.25,
    tMid: 41.5,
    reaction: 'Protein → pieces (peptides)',
  },
};

function foldedByTemp(T, enz) {
  return 1 / (1 + Math.exp(0.32 * (T - enz.tMid)));
}

function tempActivity(T, enz) {
  // Collision speed rises ~1.85x per 10 °C while heat unfolds the protein above ~37 °C;
  // with tMid = 41.5 °C the exact peak sits at 37 °C.
  const raw = (t) => Math.pow(1.85, (t - 37) / 10) * foldedByTemp(t, enz);
  return clamp(raw(T) / raw(37), 0, 1);
}

function phActivity(pH, enz) {
  const z = (pH - enz.pHOpt) / enz.pHSigma;
  return Math.exp(-0.5 * z * z);
}

export default {
  id: 'enzymes',
  title: 'Enzymes',
  field: 'biology',
  simple: [
    'Enzymes are folded protein molecules that speed up chemical reactions in living things, inside cells and in places like your gut, without getting used up.',
    'Each enzyme has a shaped pocket that fits one target molecule, helps it react, and releases the finished pieces.',
    'You rely on enzymes to digest food, keep cells running, and even lift stains in biological washing powder.',
  ],
  sections: [
    {
      title: 'Why life needs helpers',
      body: `<p>Chew a piece of plain bread for thirty seconds and it begins to taste faintly sweet. Inside your mouth, proteins called <span class="term" data-def="A folded protein that speeds up a specific chemical reaction in living things (inside cells or, like digestive enzymes, outside them) without being used up.">enzymes</span> are already splitting starch into smaller sugars.</p>
      <p>At body temperature, most chemical reactions inside a cell would crawl far too slowly to keep you alive. Enzymes act as biological <span class="term" data-def="A substance that speeds up a chemical reaction without being consumed by it.">catalysts</span>. They speed reactions up by a million times or more without being used up.</p>
      <p>Every reaction has an energy hurdle called its <span class="term" data-def="The minimum energy colliding molecules need before chemical bonds can break and reform.">activation energy</span>. Colliding molecules must clear that hurdle before bonds can break and reform. An enzyme opens a lower-energy route, letting thousands of reactions happen every second at gentle temperatures.</p>`,
    },
    {
      title: 'A shaped pocket that flexes',
      body: `<p>An enzyme works because of its exact three-dimensional shape. Folded into its surface is a sculpted pocket called the <span class="term" data-def="The shaped pocket on an enzyme where its target molecule fits and reacts.">active site</span>. Its shape and electric charges match one specific target molecule, the <span class="term" data-def="The specific target molecule that an enzyme binds and turns into products.">substrate</span>.</p>
      <p>Early biochemists pictured the active site as a rigid lock and the substrate as its key. Today we know the fit flexes. When the substrate docks, the enzyme hugs gently around it — a squeeze called <span class="term" data-def="The slight change in an enzyme's shape as it hugs its substrate, straining chemical bonds so they react more easily.">induced fit</span>.</p>
      <p>That gentle squeeze strains the substrate’s bonds so they break or join far more easily. The enzyme then releases the finished <span class="term" data-def="The new molecules released after an enzyme completes a reaction.">products</span> and is ready for the next molecule.</p>`,
    },
    {
      title: 'Why heat and acid shut enzymes down',
      body: `<p>Warming a solution makes molecules move faster and collide more often. Enzyme speed rises with temperature — up to a limit. Above an enzyme’s optimum (about 37 °C for most human enzymes), vigorous jiggling snaps the weak hydrogen bonds holding the protein’s fold together.</p>
      <p>The active site collapses in a process called <span class="term" data-def="The unfolding of a protein's shape by heat or wrong acidity, which destroys its active site.">denaturation</span>, and enzyme activity plunges sharply.</p>
      <p>Acidity — measured by <span class="term" data-def="A scale measuring how acidic or alkaline a liquid is, from strong acid near 0 to neutral at 7 and alkaline up to 14.">pH</span> — also shifts electric charges on amino acids around the active site. That is why digestive enzymes are tuned to different organs. Pepsin thrives near pH 2 in stomach acid, salivary amylase works best near pH 7 in the mouth, and trypsin peaks near pH 8 in the alkaline small intestine.</p>`,
    },
    {
      title: 'Blocking enzymes to control chemistry',
      body: `<p>Cells control their chemistry by slowing or blocking specific enzymes with <span class="term" data-def="A molecule that binds to an enzyme and slows or stops its reaction.">inhibitors</span>. A competitive inhibitor resembles the real substrate closely enough to sit in the active site without reacting.</p>
      <p>While it occupies the pocket, genuine substrates cannot bind. Many everyday medicines — including aspirin, statins and penicillin — work by inhibiting a targeted enzyme.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1897 Eduard Buchner ground up yeast cells and showed that the cell-free juice still fermented sugar into alcohol, proving enzymes are ordinary chemical catalysts rather than a mysterious vital force inside living cells (Nobel Prize in Chemistry 1907). In 1926 James Sumner crystallised urease and showed it was a protein.</p>
      <p>By the 1960s X-ray crystallography — pioneered on proteins by Max Perutz and John Kendrew (Nobel Prize in Chemistry 1962) and applied to lysozyme by David Phillips in 1965 — revealed the cleft of an active site down to individual atoms.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>Real enzyme speed also depends on substrate concentration, levelling off once every active site is busy (Michaelis–Menten kinetics), and many enzymes need non-protein helpers such as vitamins or metal ions. In reality, severe heat denaturation is usually irreversible — you cannot unboil an egg — whereas the lab lets enzymes refold when you lower the temperature so you can keep exploring.</p>`,
    },
  ],
  everyday: [
    'Chewing plain bread for thirty seconds makes it taste faintly sweet as salivary amylase splits starch into smaller sugars.',
    'Biological washing powders contain enzymes tuned to digest grease and protein stains at 30–40 °C without boiling the wash.',
    'A high fever above 41 °C is dangerous partly because human enzymes begin to unfold and slow vital cell reactions.',
    'Cut apples turn brown when an enzyme meets oxygen; lemon juice slows browning by dropping the pH far outside that enzyme’s comfort zone.',
  ],
  misconception: {
    wrong: 'High heat kills enzymes in the same way it kills bacteria.',
    right: 'Enzymes are molecules, not living organisms. High heat denatures them — it shakes their folded protein chain out of shape so the active site no longer fits the substrate.',
  },
  relation: {
    formula: 'E + S ⇌ ES → E + P',
    meaning: 'An enzyme E binds its substrate S to form an enzyme–substrate complex ES, converts it into product P, and emerges unchanged to work again.',
  },
  tryThis: [
    'Click “Boil (75 °C)”. The enzymes unravel into loose ribbons and stop splitting substrates even though molecules move faster.',
    'Click “Best settings”, then drag Temperature down to 5 °C. Molecules move slowly so products form slowly, yet the enzymes stay folded.',
    'Switch Enzyme to “Pepsin (pH 2)”, then click “Stomach (pH 2)”. Stomach acid activates pepsin while shutting down saliva’s amylase.',
    'Switch on “Blocker molecule (inhibitor)” and watch red triangles plug active sites and cut the product rate.',
  ],
  predict: {
    question: 'You heat the enzymes from 37 °C to 75 °C. Molecules now move much faster. What happens to the reaction?',
    options: ['It speeds up, as molecules collide more often', 'It stops, as the enzymes lose their shape', 'It speeds up at first, then levels off'],
    answer: 1,
    check: 'Click “Boil (75 °C)”, then watch the enzyme shapes and the Working speed readout.',
    explain: 'Heat makes molecules move faster, but above about 37 °C it also shakes the enzymes’ folds apart. The active site is lost, so substrates cannot dock and new products stop forming.',
  },
  quiz: [
    {
      q: 'You chew a piece of plain bread for thirty seconds, and it starts to taste faintly sweet. Why?',
      options: ['An enzyme in saliva splits starch into sugars', 'Your tongue tastes better the longer you chew', 'Warmth in your mouth melts the starch into sugar'],
      answer: 0,
      why: 'Saliva contains amylase, an enzyme that splits starch into smaller sugars. Without the enzyme, this reaction would crawl far too slowly to taste.',
    },
    {
      q: 'Pepsin digests protein in your stomach, but it stops working once food moves on into the small intestine. Why?',
      options: ['It is used up after one reaction, like fuel', 'Its shape suits stomach acid near pH 2, not the alkaline gut', 'It has already been killed by the stomach acid'],
      answer: 1,
      why: 'Each enzyme is tuned to the acidity of its organ. Pepsin works best near pH 2. In the alkaline small intestine its active site changes and it stops working, while trypsin, which peaks near pH 8, takes over.',
    },
    {
      q: 'Some medicines contain a molecule shaped much like an enzyme’s real target. How can that slow the enzyme down?',
      options: ['It kills the enzyme, the way bleach kills germs', 'It uses up the enzyme, so the body must make more', 'It sits in the pocket, so the real target cannot get in'],
      answer: 2,
      why: 'A competitive inhibitor looks enough like the real substrate to sit in the active site without reacting. While it fills the pocket, genuine substrates cannot bind, so the reaction slows.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 6 — Metabolism', url: 'https://openstax.org/books/biology-2e/pages/6-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 12 — Kinetics', url: 'https://openstax.org/books/chemistry-2e/pages/12-introduction' },
    { title: 'Nobel Prize in Chemistry 1962 — Max Perutz and John Kendrew', url: 'https://www.nobelprize.org/prizes/chemistry/1962/summary/' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 330,
      maxHeight: 540,
      label: 'Enzyme active-site particle simulation above temperature and pH activity curves',
    });

    const rand = lab.rng(1962);
    let enzKey = 'amylase';
    let temp = 37;
    let pH = 7.0;
    let useInhibitor = false;

    // Particle box in normalised coordinates [0..1] x [0..1]
    const enzymes = Array.from({ length: 6 }, (_, i) => ({
      bx: (i % 3 + 0.5) / 3,
      by: (Math.floor(i / 3) + 0.5) / 2,
      x: 0,
      y: 0,
      angle: rand.range(-0.6, 0.6),
      state: 'free', // 'free' | 'bound' | 'inhibited'
      timer: 0,
      phase: rand.range(0, TAU),
    }));

    const substrates = Array.from({ length: 22 }, () => ({
      x: rand.range(0.06, 0.94),
      y: rand.range(0.08, 0.92),
      vx: rand.gauss() * 0.25,
      vy: rand.gauss() * 0.25,
      angle: rand.range(0, TAU),
    }));

    const inhibitors = Array.from({ length: 10 }, () => ({
      x: rand.range(0.06, 0.94),
      y: rand.range(0.08, 0.92),
      vx: rand.gauss() * 0.24,
      vy: rand.gauss() * 0.24,
      angle: rand.range(0, TAU),
    }));

    let products = [];
    let recentProducts = 0;
    let smoothedRate = 0;

    function curEnz() { return ENZYMES[enzKey]; }

    function metrics() {
      const e = curEnz();
      const fT = tempActivity(temp, e);
      const fP = phActivity(pH, e);
      const foldT = clamp(foldedByTemp(temp, e) / foldedByTemp(37, e), 0, 1);
      const foldP = Math.min(1, fP * 1.45 + 0.08);
      const denat = clamp(1 - foldT * foldP, 0, 1);
      const act = fT * fP * (useInhibitor ? 0.35 : 1);
      return { fT, fP, foldT, denat, act };
    }

    lab.choice({
      label: 'Enzyme',
      options: [
        { value: 'amylase', label: 'Amylase (pH 7)' },
        { value: 'pepsin', label: 'Pepsin (pH 2)' },
        { value: 'trypsin', label: 'Trypsin (pH 8)' },
      ],
      value: enzKey,
      onChange: (v) => {
        enzKey = v;
        updateReadouts();
        draw();
      },
    });

    const tempSlider = lab.slider({
      label: 'Temperature',
      min: 0,
      max: 80,
      step: 1,
      value: temp,
      unit: '°C',
      onInput: (v) => { temp = v; updateReadouts(); draw(); },
    });

    const phSlider = lab.slider({
      label: 'Acidity (pH)',
      min: 0.5,
      max: 11.5,
      step: 0.1,
      value: pH,
      digits: 1,
      hint: 'Lower = more acidic (stomach ≈ 2); 7 = neutral; higher = alkaline.',
      onInput: (v) => { pH = v; updateReadouts(); draw(); },
    });

    lab.toggle({
      label: 'Blocker molecule (inhibitor)',
      value: useInhibitor,
      onChange: (v) => {
        useInhibitor = v;
        if (!v) {
          for (const e of enzymes) if (e.state === 'inhibited') { e.state = 'free'; e.timer = 0; }
        }
        updateReadouts();
        draw();
      },
    });

    lab.buttons([
      {
        label: 'Boil (75 °C)',
        onClick: () => tempSlider.set(75),
      },
      {
        label: 'Stomach (pH 2)',
        onClick: () => { tempSlider.set(37); phSlider.set(2.0); },
      },
      {
        label: 'Best settings',
        kind: 'primary',
        onClick: () => { tempSlider.set(37); phSlider.set(curEnz().pHOpt); },
      },
    ]);

    const out = lab.readouts([
      { key: 'act', label: 'Working speed' },
      { key: 'state', label: 'Enzyme shape' },
      { key: 'rate', label: 'Products made' },
    ]);

    lab.caption('Blue pairs are substrates docking in enzyme pockets and splitting into green product dots. Red triangles (when switched on) are blockers.');

    function updateReadouts() {
      const m = metrics();
      out.set('act', fmt(m.act * 100, 0, '%'));
      let state = 'Folded (active)';
      if (m.foldT < 0.25) state = 'Unfolded by heat';
      else if (m.denat > 0.72) state = 'Unfolded by pH';
      else if (m.denat > 0.3) state = 'Partly unfolded';
      else if (useInhibitor) state = 'Folded (blocked)';
      else if (temp < 15) state = 'Folded (cold, slow)';
      out.set('state', state);
      out.set('rate', fmt(smoothedRate, 1, '/s'));
    }

    function moveParticle(p, speed, dt) {
      const sp = Math.hypot(p.vx, p.vy) || 0.1;
      p.vx = (p.vx / sp) * speed;
      p.vy = (p.vy / sp) * speed;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += dt * speed * 1.4;
      if (p.x < 0.04) { p.x = 0.04; p.vx = Math.abs(p.vx); }
      if (p.x > 0.96) { p.x = 0.96; p.vx = -Math.abs(p.vx); }
      if (p.y < 0.08) { p.y = 0.08; p.vy = Math.abs(p.vy); }
      if (p.y > 0.92) { p.y = 0.92; p.vy = -Math.abs(p.vy); }
    }

    function stepSim(dt, t) {
      const m = metrics();
      // Thermal motion speed scales cleanly from cold (0 °C) to hot (80 °C)
      const speed = 0.14 + 0.52 * Math.sqrt((temp + 10) / 90);
      const jiggle = lab.reducedMotion ? 0 : 0.015 * (0.3 + temp / 80);

      for (const e of enzymes) {
        e.x = e.bx + Math.sin(t * (2.2 + temp * 0.05) + e.phase) * jiggle;
        e.y = e.by + Math.cos(t * (1.9 + temp * 0.05) + e.phase * 1.3) * jiggle;

        if (m.denat > 0.7 && e.state !== 'free') {
          e.state = 'free';
          e.timer = 0;
        }
        if (e.state === 'bound') {
          e.timer -= dt;
          if (e.timer <= 0) {
            e.state = 'free';
            // Release two product halves
            const a = e.angle;
            for (const side of [-1, 1]) {
              products.push({
                x: e.x + Math.cos(a) * 0.03,
                y: e.y + Math.sin(a) * 0.03,
                vx: Math.cos(a + side * 0.6) * (speed * 0.95),
                vy: Math.sin(a + side * 0.6) * (speed * 0.95),
                age: 0,
              });
            }
            recentProducts += 1;
          }
        } else if (e.state === 'inhibited') {
          e.timer -= dt;
          if (e.timer <= 0) e.state = 'free';
        }
      }

      // Move substrates and check active-site docking
      const bindChance = clamp(1 - m.denat, 0, 1);
      for (const s of substrates) {
        moveParticle(s, speed, dt);
        if (bindChance > 0.15) {
          for (const e of enzymes) {
            if (e.state !== 'free') continue;
            const d = Math.hypot(s.x - e.x, s.y - e.y);
            if (d < 0.068 && rand() < bindChance) {
              e.state = 'bound';
              e.timer = clamp(0.36 / (0.35 + m.fT), 0.16, 0.75);
              // Respawn substrate at edge to keep steady-state concentration
              s.x = rand() < 0.5 ? 0.05 : 0.95;
              s.y = rand.range(0.1, 0.9);
              break;
            }
          }
        }
      }

      // Move competitive inhibitors if enabled
      if (useInhibitor) {
        for (const inh of inhibitors) {
          moveParticle(inh, speed * 0.95, dt);
          if (bindChance > 0.2) {
            for (const e of enzymes) {
              if (e.state !== 'free') continue;
              if (Math.hypot(inh.x - e.x, inh.y - e.y) < 0.068) {
                e.state = 'inhibited';
                e.timer = 1.1;
                inh.x = rand() < 0.5 ? 0.05 : 0.95;
                inh.y = rand.range(0.1, 0.9);
                break;
              }
            }
          }
        }
      }

      // Advance products
      for (const pr of products) {
        pr.x = clamp(pr.x + pr.vx * dt, 0.03, 0.97);
        pr.y = clamp(pr.y + pr.vy * dt, 0.06, 0.94);
        pr.age += dt;
      }
      products = products.filter((pr) => pr.age < 1.5);
    }

    function drawEnzyme(ctx, x, y, r, e, denat, c, t) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(e.angle);
      if (denat > 0.58) {
        // Unfolded denatured ribbon — active site shape is lost
        ctx.strokeStyle = c.muted;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const wobble = Math.sin(t * 4 + e.phase) * 2.5;
        ctx.moveTo(-r * 1.15, -r * 0.35);
        ctx.bezierCurveTo(-r * 0.4, -r * 0.95 + wobble, r * 0.2, r * 0.95 - wobble, r * 1.1, r * 0.25);
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Folded enzyme: Pac-Man globular body with clear active-site notch
      // Induced fit narrows the notch slightly while a substrate is bound
      const mouth = e.state === 'bound' ? 0.42 : 0.62 + denat * 0.55;
      ctx.fillStyle = c.panel;
      ctx.strokeStyle = denat > 0.28 ? c.warn : c.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, mouth, TAU - mouth);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Draw docked substrate or inhibitor inside active site
      if (e.state === 'bound') {
        ctx.fillStyle = c.cold;
        ctx.beginPath();
        ctx.arc(r * 0.48, 0, r * 0.34, 0, TAU);
        ctx.fill();
      } else if (e.state === 'inhibited') {
        ctx.fillStyle = c.bad;
        ctx.beginPath();
        ctx.moveTo(r * 0.18, 0);
        ctx.lineTo(r * 0.86, -r * 0.32);
        ctx.lineTo(r * 0.86, r * 0.32);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    let elapsed = 0;
    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const e = curEnz();
      const m = metrics();
      const pad = 12;
      const boxY = 22;
      const boxH = Math.round(h * 0.47);
      const boxW = w - 2 * pad;

      // Top header
      label(ctx, `${e.name} · ${e.reaction}`, pad, 15, { color: c.muted, size: 12, weight: 600 });
      if (w >= 460) {
        label(ctx, `Activity: ${fmt(m.act * 100, 0, '%')}`, w - pad, 15, { color: c.accent, size: 12, align: 'right', weight: 600 });
      }

      // Reaction chamber box
      ctx.fillStyle = c.paper;
      ctx.fillRect(pad, boxY, boxW, boxH);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(pad + 0.5, boxY + 0.5, boxW - 1, boxH - 1);

      const enzR = clamp(Math.min(boxW / 24, boxH / 7.5), 13, 20);
      for (const enz of enzymes) {
        drawEnzyme(ctx, pad + enz.x * boxW, boxY + enz.y * boxH, enzR, enz, m.denat, c, elapsed);
      }

      // Substrates (paired double-dot molecule in c.cold)
      for (const s of substrates) {
        const sx = pad + s.x * boxW;
        const sy = boxY + s.y * boxH;
        const dx = Math.cos(s.angle) * 3.5;
        const dy = Math.sin(s.angle) * 3.5;
        ctx.fillStyle = c.cold;
        ctx.beginPath();
        ctx.arc(sx - dx, sy - dy, 3.8, 0, TAU);
        ctx.arc(sx + dx, sy + dy, 3.8, 0, TAU);
        ctx.fill();
      }

      // Competitive inhibitors (red triangles)
      if (useInhibitor) {
        ctx.fillStyle = c.bad;
        for (const inh of inhibitors) {
          const ix = pad + inh.x * boxW;
          const iy = boxY + inh.y * boxH;
          ctx.save();
          ctx.translate(ix, iy);
          ctx.rotate(inh.angle);
          ctx.beginPath();
          ctx.moveTo(6, 0);
          ctx.lineTo(-4, -4.5);
          ctx.lineTo(-4, 4.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      // Products (separated green dots fading out)
      for (const pr of products) {
        ctx.save();
        ctx.fillStyle = c.good;
        ctx.globalAlpha = clamp(1 - pr.age / 1.5, 0, 1);
        ctx.beginPath();
        ctx.arc(pad + pr.x * boxW, boxY + pr.y * boxH, 3.6, 0, TAU);
        ctx.fill();
        ctx.restore();
      }

      // Chamber status badge when denatured
      if (m.denat > 0.65) {
        label(ctx, m.foldT < 0.3 ? 'Unfolded by heat — active site lost' : 'Unfolded by wrong pH — active site distorted',
          pad + boxW / 2, boxY + boxH - 10, { color: c.bad, size: 12, align: 'center', weight: 600 });
      }

      // Bottom plots: Activity vs Temperature (left) and Activity vs pH (right)
      const gap = w < 440 ? 22 : 34;
      const plotY = boxY + boxH + 28;
      const plotH = h - plotY - 24;
      const leftX = pad + 26;
      const plotW = (w - leftX - pad - gap) / 2;
      const rightX = leftX + plotW + gap;

      // Temperature curve data
      const tPts = [];
      for (let tVal = 0; tVal <= 80; tVal += 2) tPts.push([tVal, tempActivity(tVal, e) * 100]);
      label(ctx, 'Speed vs temperature', leftX, plotY - 8, { color: c.muted, size: 11, weight: 600 });
      const tMap = plot(ctx, {
        x: leftX,
        y: plotY,
        w: plotW,
        h: plotH,
        xmin: 0,
        xmax: 80,
        ymin: 0,
        ymax: 118,
        xlabel: 'Temp (°C)',
        c,
        grid: 4,
        series: [{ data: tPts, color: c.accent, width: 2.2 }],
      });
      label(ctx, '100%', leftX - 4, tMap.my(100) + 4, { color: c.faint, size: 11, align: 'right', font: 'mono' });
      label(ctx, '0', leftX - 4, plotY + plotH, { color: c.faint, size: 11, align: 'right', font: 'mono' });
      label(ctx, '0°', leftX, plotY + plotH + 14, { color: c.faint, size: 11, align: 'left', font: 'mono' });
      label(ctx, '37°', tMap.mx(37), plotY + plotH + 14, { color: c.muted, size: 11, align: 'center', font: 'mono' });

      // 37 °C body-temp guide tick
      const tx37 = tMap.mx(37);
      ctx.save();
      ctx.strokeStyle = c.faint;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(tx37, plotY + 14);
      ctx.lineTo(tx37, plotY + plotH);
      ctx.stroke();
      ctx.restore();
      if (plotW > 130) label(ctx, '37 °C', tx37, plotY + 10, { color: c.muted, size: 11, align: 'center', font: 'mono' });

      // Current temperature vertical marker + dot
      const curTX = tMap.mx(temp);
      const curTY = tMap.my(m.fT * 100);
      ctx.strokeStyle = c.hot;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(curTX, plotY);
      ctx.lineTo(curTX, plotY + plotH);
      ctx.stroke();
      ctx.fillStyle = c.hot;
      ctx.beginPath();
      ctx.arc(curTX, curTY, 4.5, 0, TAU);
      ctx.fill();

      // pH curves: ghost curves for other two enzymes, solid for active enzyme
      const phSeries = [];
      for (const [k, obj] of Object.entries(ENZYMES)) {
        const pts = [];
        for (let pv = 0; pv <= 12; pv += 0.25) pts.push([pv, phActivity(pv, obj) * 100]);
        if (k === enzKey) phSeries.push({ data: pts, color: c.accent, width: 2.2 });
        else phSeries.unshift({ data: pts, color: c.faint, width: 1.1, dash: [3, 3] });
      }
      label(ctx, 'Speed vs acidity (pH)', rightX, plotY - 8, { color: c.muted, size: 11, weight: 600 });
      const pMap = plot(ctx, {
        x: rightX,
        y: plotY,
        w: plotW,
        h: plotH,
        xmin: 0,
        xmax: 12,
        ymin: 0,
        ymax: 118,
        xlabel: 'pH',
        c,
        grid: 4,
        series: phSeries,
      });
      label(ctx, '0', rightX, plotY + plotH + 14, { color: c.faint, size: 11, align: 'left', font: 'mono' });
      label(ctx, '7', pMap.mx(7), plotY + plotH + 14, { color: c.faint, size: 11, align: 'center', font: 'mono' });

      // Peak tags sitting cleanly in the headroom above 100%
      if (plotW > 135) {
        label(ctx, 'pH 2', pMap.mx(2), plotY + 10, { color: enzKey === 'pepsin' ? c.accent : c.faint, size: 11, align: 'center', font: 'mono' });
        label(ctx, '7', pMap.mx(6.7), plotY + 10, { color: enzKey === 'amylase' ? c.accent : c.faint, size: 11, align: 'center', font: 'mono' });
        label(ctx, '8', pMap.mx(8.5), plotY + 10, { color: enzKey === 'trypsin' ? c.accent : c.faint, size: 11, align: 'center', font: 'mono' });
      }

      // Current pH marker + dot
      const curPX = pMap.mx(pH);
      const curPY = pMap.my(m.fP * 100);
      ctx.strokeStyle = c.cold;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(curPX, plotY);
      ctx.lineTo(curPX, plotY + plotH);
      ctx.stroke();
      ctx.fillStyle = c.cold;
      ctx.beginPath();
      ctx.arc(curPX, curPY, 4.5, 0, TAU);
      ctx.fill();
    }

    view.onResize = () => draw();
    updateReadouts();
    draw();

    let rateTimer = 0;
    lab.loop((dt, t) => {
      elapsed = t;
      stepSim(dt, t);
      rateTimer += dt;
      if (rateTimer >= 0.5) {
        const inst = recentProducts / rateTimer;
        smoothedRate = smoothedRate * 0.5 + inst * 0.5;
        recentProducts = 0;
        rateTimer = 0;
        updateReadouts();
      }
      draw();
    });
  },
};
