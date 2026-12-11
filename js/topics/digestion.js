import { clamp, fmt, label, arrow, TAU } from '../kit.js';

// Four-stage gut model: Mouth -> Stomach -> Small intestine (with villi + blood) -> Large intestine.
// Bead chains of starch, protein, fat and fibre travel through the path; stage-specific enzymes
// snip them into small units that cross the small-intestine wall into blood, while fibre continues on.

const STAGES = [
  { id: 'mouth',   name: 'Mouth',           short: 'Mouth',    x0: 0.00, x1: 0.18, tag: 'Amylase cuts starch',  ph: 'pH 7' },
  { id: 'stomach', name: 'Stomach',         short: 'Stomach',  x0: 0.18, x1: 0.39, tag: 'Acid + pepsin: protein', ph: 'pH 2' },
  { id: 'small',   name: 'Small intestine', short: 'Small gut', x0: 0.39, x1: 0.78, tag: 'Bile + enzymes → blood', ph: 'pH 8' },
  { id: 'large',   name: 'Large intestine', short: 'Large gut', x0: 0.78, x1: 1.00, tag: 'Water + gut bacteria', ph: 'pH 6' },
];

export default {
  id: 'digestion',
  title: 'Food and digestion',
  field: 'biology',
  simple: [
    'Most food is made of large molecules like starch, protein and fat that are too big to enter your bloodstream.',
    'Digestion breaks those big molecules into tiny building blocks using chewing, stomach acid and special cutting proteins called enzymes.',
    'Almost all nutrient absorption happens in your small intestine, which passes small molecules into your blood while fibre moves on to feed gut bacteria.',
  ],
  sections: [
    {
      title: 'Why food must be cut up',
      body: `<p>A bite of bread, cheese or beans is packed with fuel and building materials, yet your cells cannot use a crumb of bread as it is.</p>
      <p>Most food consists of large chain-like molecules: starch, proteins and fats. They are far too large to pass through the lining of your gut into your blood.</p>
      <p><span class="term" data-def="The process of breaking large food molecules into small ones that can enter the blood and feed cells.">Digestion</span> solves that problem in two ways. Mechanical digestion — chewing with teeth and churning in the stomach — mashes food into a soft paste. Chemical digestion uses <span class="term" data-def="Special proteins that speed up chemical reactions, such as snipping large food molecules into smaller pieces.">enzymes</span> to snip big molecules into simple sugars, amino acids and fatty acids.</p>`,
    },
    {
      title: 'Mouth and stomach: getting started',
      body: `<p>Digestion begins with your very first chew. Saliva moistens food and carries an enzyme called amylase, which starts snipping long starch chains into shorter sugars. That is why plain bread begins to taste faintly sweet if you chew it slowly.</p>
      <p>Swallowed food drops into the stomach, a muscular bag filled with strong acid. That acid kills many germs on your food and unfolds tangled proteins so a stomach enzyme called pepsin can start cutting them.</p>
      <p>Even after hours of churning, very little food has entered your blood yet. The stomach is mostly a mixing and acid-bath chamber preparing food for the next stage.</p>`,
    },
    {
      title: 'The small intestine does the main work',
      body: `<p>Most chemical digestion and nearly all absorption happen in the long, coiled small intestine. As food arrives, juices from the pancreas and the intestine wall finish cutting starch into single sugars and proteins into single amino acids.</p>
      <p>Fats do not dissolve in water, so they clump into large oily drops. The liver makes a greenish fluid called <span class="term" data-def="A fluid made by the liver that breaks big globs of fat into tiny droplets so enzymes can digest them.">bile</span> that breaks those globs into tiny droplets. Enzymes can then snip the droplets into fatty acids.</p>
      <p>The inside of the small intestine is lined with millions of tiny finger-like folds called <span class="term" data-def="Millions of tiny finger-like folds lining the small intestine that create a huge surface for absorbing nutrients.">villi</span>. They give the gut a huge surface area where small sugars, amino acids and fatty acids cross into the blood. That nutrient-rich blood travels straight to the liver to be sorted and shared with the rest of your body.</p>`,
    },
    {
      title: 'What reaches the large intestine — and calories',
      body: `<p>Plant foods contain <span class="term" data-def="Tough plant carbohydrates that human digestive enzymes cannot break down, feeding helpful bacteria in the large intestine.">fibre</span>, a tough carbohydrate that human enzymes cannot cut. Fibre passes untouched through the small intestine into the large intestine.</p>
      <p>There, the large intestine absorbs water back into your body, and trillions of helpful gut bacteria ferment part of the fibre. What remains leaves the body as waste.</p>
      <p>Food labels measure the energy your body can get from digested nutrients in kilocalories or kilojoules. Each gram of carbohydrate or protein gives about 4 kilocalories, while each gram of fat packs about 9 kilocalories — more than twice as much.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In the 1820s and 1830s, the army surgeon William Beaumont treated a patient, Alexis St. Martin, whose healed gunshot wound left a small opening straight into his stomach. Beaumont observed churning directly and drew out gastric juice, showing that stomach acid and chemical juices — not heat or grinding alone — dissolve food.</p>
      <p>Later in the nineteenth century, physiologists discovered specific digestive enzymes in saliva, stomach juice and pancreatic fluid, and mapped absorption across the small intestine’s villi. Around 1900, Wilbur Olin Atwater measured the energy released by different foods and subtracted losses in digestion, establishing the standard 4, 4 and 9 kilocalories per gram factors still printed on nutrition labels today.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab straightens a winding gut several metres long into four neat boxes and runs every meal through in seconds rather than many hours. Real digestion also absorbs vitamins, minerals and water along the way, sends most digested fats into the lymph vessels before they join the bloodstream, and gets a small amount of extra energy when gut bacteria ferment fibre in the large intestine.</p>`,
    },
  ],
  everyday: [
    'Chewing plain bread or rice for half a minute brings out a mild sweetness as saliva starts cutting starch into sugars.',
    'Oily or fried meals pack far more calories per gram than bread or lean meat because fat holds about 9 kcal per gram instead of 4.',
    'Oats, beans and vegetables keep your gut moving because human enzymes cannot cut plant fibre, leaving it for your large intestine.',
    'Stomach acid acts as a first barrier against many bacteria swallowed on food, before nutrients reach the small intestine.',
  ],
  misconception: {
    wrong: 'The stomach is where most food is digested and absorbed into the body.',
    right: 'The stomach mixes food with acid and starts breaking down proteins, but the small intestine performs most chemical digestion and absorbs almost all nutrients into the blood.',
  },
  relation: {
    formula: 'Energy ≈ 4 × carbohydrate + 4 × protein + 9 × fat &nbsp;(kcal)',
    meaning: 'Using masses in grams, each gram of digestible carbohydrate or protein supplies about 4 kcal (17 kJ) and each gram of fat supplies about 9 kcal (37 kJ).',
  },
  tryThis: [
    'Watch the four kinds of chains move along the gut: starch begins breaking in the mouth, protein in the stomach, and all three cross into blood in the small intestine.',
    'Slide Fibre up to 30 g and watch the green chains travel straight past every enzyme into the large intestine.',
    'Lower Starch and Protein to 0 g and raise Fat to 40 g. Fat stays clumped until bile arrives in the small intestine, yet supplies 360 kcal.',
    'Try the “Bread & oil” and “Beans & veg” meal buttons to compare total energy and how much reaches the large gut.',
  ],
  predict: {
    question: 'Food chains enter at the mouth and move along the gut. Where will most of them cross into the blood?',
    options: ['In the stomach, where the acid is', 'In the small intestine, through the villi', 'In the large intestine, near the end'],
    answer: 1,
    check: 'Watch the lab for a few seconds and see where single dots drop into the “Bloodstream” channel below the gut.',
    explain: 'In the stomach the chains are only mixed and partly cut, and none cross. They are snipped into single units that cross the villi in the small intestine. Only fibre carries on to the large intestine.',
  },
  quiz: [
    {
      q: 'You chew a piece of plain bread slowly, and after a while it starts to taste a little sweet. Why?',
      options: ['An enzyme in saliva cuts starch into sugars', 'Chewing squeezes out sugar the baker added', 'Your tongue stops noticing the salt in it'],
      answer: 0,
      why: 'Saliva carries an enzyme called amylase. It snips long starch chains, which do not taste sweet, into shorter sugars that do. This is the first step of chemical digestion.',
    },
    {
      q: 'Your stomach has been churning a big lunch for two hours. How much of that lunch has reached your blood so far?',
      options: ['Most of it, because the stomach absorbs food', 'About half, with the rest absorbed later', 'Very little, because absorption happens further on'],
      answer: 2,
      why: 'The stomach mixes food with acid and starts cutting proteins, but it absorbs very little. Nearly all absorption happens later, in the small intestine, where villi pass small molecules into the blood.',
    },
    {
      q: 'A spoonful of olive oil and a spoonful of sugar weigh the same. Which gives your body more energy?',
      options: ['The sugar, because sugar is pure energy', 'The oil, with more than twice the energy per gram', 'Both the same, because they weigh the same'],
      answer: 1,
      why: 'Each gram of fat gives about 9 kilocalories, while each gram of sugar or other carbohydrate gives about 4. So the oil packs more than twice the energy at the same weight.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 34 — Animal Nutrition and the Digestive System', url: 'https://openstax.org/books/biology-2e/pages/34-introduction' },
    { title: 'NIDDK — Your Digestive System & How It Works', url: 'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 300, maxHeight: 520, label: 'Simplified digestive path from mouth to large intestine showing food molecules broken down and absorbed into blood' });
    const rand = lab.rng(73);

    let starchG = 50;
    let proteinG = 25;
    let fatG = 15;
    let fibreG = 10;

    let particles = [];
    let spawnAccum = 0;

    // Tiny decorative gut bacteria in the large intestine
    const flora = Array.from({ length: 18 }, () => ({
      u: rand.range(0.80, 0.97),
      v: rand.range(0.18, 0.82),
      ang: rand.range(0, TAU),
    }));

    function makeParticle(kind, startX = 0.01) {
      const yFrac = rand.range(0.22, 0.78);
      return {
        kind, // 'starch' | 'protein' | 'fat' | 'fibre'
        x: startX,
        y: yFrac,
        speed: rand.range(0.068, 0.088),
        inBlood: false,
        bloodY: rand.range(0.25, 0.75),
        phase: rand.range(0, TAU),
        absorbX: rand.range(0.50, 0.74), // where small unit crosses villi into blood
      };
    }

    function pickKind() {
      const total = starchG + proteinG + fatG + fibreG;
      if (total <= 0) return null;
      let r = rand() * total;
      if ((r -= starchG) < 0) return 'starch';
      if ((r -= proteinG) < 0) return 'protein';
      if ((r -= fatG) < 0) return 'fat';
      return 'fibre';
    }

    function seedGut() {
      particles = [];
      const total = starchG + proteinG + fatG + fibreG;
      if (total <= 0) return;
      const count = clamp(Math.round(total * 0.42), 14, 48);
      for (let i = 0; i < count; i++) {
        const kind = pickKind();
        if (!kind) break;
        const x = rand.range(0.02, 0.96);
        const p = makeParticle(kind, x);
        // If digestible and already past its absorption point, place it flowing in the bloodstream!
        if (kind !== 'fibre' && x > p.absorbX) {
          p.inBlood = true;
          p.x = clamp(x, 0.42, 0.95);
        }
        particles.push(p);
      }
    }

    function trimOrTopUp() {
      const total = starchG + proteinG + fatG + fibreG;
      if (total <= 0) { particles = []; return; }
      // Remove any particle whose nutrient slider was just set to 0 so response is immediate!
      particles = particles.filter((p) => {
        if (p.kind === 'starch' && starchG === 0) return false;
        if (p.kind === 'protein' && proteinG === 0) return false;
        if (p.kind === 'fat' && fatG === 0) return false;
        if (p.kind === 'fibre' && fibreG === 0) return false;
        return true;
      });
      if (particles.length < 10) seedGut();
    }

    const starchSl = lab.slider({
      label: 'Starch (bread, rice)',
      min: 0, max: 100, step: 5, value: starchG, unit: 'g', digits: 0,
      onInput: (v) => { starchG = v; trimOrTopUp(); updateReadouts(); },
    });

    const proteinSl = lab.slider({
      label: 'Protein (beans, eggs)',
      min: 0, max: 80, step: 5, value: proteinG, unit: 'g', digits: 0,
      onInput: (v) => { proteinG = v; trimOrTopUp(); updateReadouts(); },
    });

    const fatSl = lab.slider({
      label: 'Fat (oil, nuts)',
      min: 0, max: 60, step: 5, value: fatG, unit: 'g', digits: 0,
      onInput: (v) => { fatG = v; trimOrTopUp(); updateReadouts(); },
    });

    const fibreSl = lab.slider({
      label: 'Fibre (vegetables)',
      min: 0, max: 30, step: 2, value: fibreG, unit: 'g', digits: 0,
      onInput: (v) => { fibreG = v; trimOrTopUp(); updateReadouts(); },
    });

    lab.buttons([
      {
        label: 'Balanced meal',
        onClick: () => setMeal(50, 25, 15, 10),
      },
      {
        label: 'Bread & oil',
        onClick: () => setMeal(70, 10, 25, 4),
      },
      {
        label: 'Beans & veg',
        onClick: () => setMeal(45, 20, 5, 22),
      },
    ]);

    function setMeal(s, p, f, fib) {
      starchG = s; proteinG = p; fatG = f; fibreG = fib;
      starchSl.value = s; proteinSl.value = p; fatSl.value = f; fibreSl.value = fib;
      seedGut();
      updateReadouts();
    }

    const out = lab.readouts([
      { key: 'kcal', label: 'Meal energy' },
      { key: 'abs', label: 'Absorbed to blood' },
      { key: 'large', label: 'Reaches large gut' },
      { key: 'fatPct', label: 'Energy from fat' },
    ]);

    lab.caption('Food chains travel left to right. Enzymes snip starch, protein and fat into small units that cross into blood; uncut fibre feeds bacteria in the large intestine.');

    function updateReadouts() {
      const kcal = 4 * starchG + 4 * proteinG + 9 * fatG;
      const kj = 17 * starchG + 17 * proteinG + 37 * fatG;
      const absorbed = starchG + proteinG + fatG;
      const fatShare = kcal > 0 ? ((9 * fatG) / kcal) * 100 : 0;
      out.set('kcal', `${fmt(kcal, 0, 'kcal')} (${fmt(kj, 0, 'kJ')})`);
      out.set('abs', fmt(absorbed, 0, 'g'));
      out.set('large', `${fmt(fibreG, 0, 'g')} fibre`);
      out.set('fatPct', fmt(fatShare, 0, '%'));
    }

    seedGut();
    updateReadouts();

    lab.loop((dt) => {
      const stepDt = lab.reducedMotion ? 0 : dt;
      const total = starchG + proteinG + fatG + fibreG;

      if (total > 0 && stepDt > 0) {
        const targetCount = clamp(Math.round(total * 0.42), 14, 48);
        spawnAccum += stepDt * (targetCount * 0.14);
        while (spawnAccum >= 1 && particles.length < targetCount + 6) {
          spawnAccum -= 1;
          const kind = pickKind();
          if (kind) particles.push(makeParticle(kind, 0.01));
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          if (p.inBlood) {
            p.x += p.speed * 1.15 * stepDt;
            if (p.x > 0.99) particles.splice(i, 1);
          } else {
            p.x += p.speed * stepDt;
            // Gentle bobbing along the gut
            p.y = clamp(p.y + Math.sin(p.x * 28 + p.phase) * 0.12 * stepDt, 0.16, 0.84);
            // Small digested molecules cross the villi into the bloodstream inside the small intestine
            if (p.kind !== 'fibre' && p.x >= p.absorbX) {
              p.inBlood = true;
            } else if (p.x > 0.99) {
              particles.splice(i, 1);
            }
          }
        }
      }

      draw();
    });

    function colorFor(kind, c) {
      if (kind === 'starch') return c.warn;
      if (kind === 'protein') return c.physics;
      if (kind === 'fat') return c.hot;
      return c.biology;
    }

    function drawMolecule(ctx, px, py, p, c) {
      const col = colorFor(p.kind, c);
      ctx.save();
      ctx.fillStyle = col;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;

      if (p.inBlood) {
        // Single absorbed monomer unit (sugar, amino acid or fatty acid)
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, TAU);
        ctx.fill();
        ctx.restore();
        return;
      }

      if (p.kind === 'starch') {
        // 5-bead chain in mouth -> 3-bead after mouth -> single beads in small intestine
        const beads = p.x < 0.14 ? 5 : p.x < 0.46 ? 3 : 1;
        drawChain(ctx, px, py, beads, 6.2, 3.2, col, false);
      } else if (p.kind === 'protein') {
        // 5-bead chain until stomach -> 3-bead in stomach -> single beads in small intestine
        const beads = p.x < 0.27 ? 5 : p.x < 0.49 ? 3 : 1;
        drawChain(ctx, px, py, beads, 6.2, 3.2, col, false);
      } else if (p.kind === 'fat') {
        // Clumped 4-bead glob until small intestine (bile breaks into droplets -> single fatty acids)
        if (p.x < 0.44) {
          const offs = [[-3.2, -2.8], [3.2, -2.8], [-3.2, 2.8], [3.2, 2.8]];
          for (const [ox, oy] of offs) {
            ctx.beginPath(); ctx.arc(px + ox, py + oy, 3.3, 0, TAU); ctx.fill();
          }
        } else if (p.x < 0.52) {
          // Emulsified small droplets after bile
          ctx.beginPath(); ctx.arc(px - 4.5, py - 1.5, 2.9, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(px + 4.5, py + 1.5, 2.9, 0, TAU); ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(px, py, 3.4, 0, TAU); ctx.fill();
        }
      } else {
        // Fibre: tough uncut 5-bead dashed chain all the way into the large intestine
        drawChain(ctx, px, py, 5, 6.2, 3.0, col, true);
      }
      ctx.restore();
    }

    function drawChain(ctx, cx, cy, count, step, r, col, stiff) {
      const startX = cx - ((count - 1) * step) / 2;
      if (count > 1) {
        ctx.strokeStyle = col;
        ctx.lineWidth = stiff ? 2.2 : 1.7;
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const bx = startX + i * step;
          const by = cy + (stiff ? 0 : (i % 2 === 0 ? -1.8 : 1.8));
          if (i === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
        }
        ctx.stroke();
      }
      ctx.fillStyle = col;
      for (let i = 0; i < count; i++) {
        const bx = startX + i * step;
        const by = cy + (stiff ? 0 : (i % 2 === 0 ? -1.8 : 1.8));
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, TAU);
        ctx.fill();
      }
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const compact = w < 460;
      const padX = 12;
      const pathW = w - 2 * padX;

      // Top legend row
      const legItems = [
        { name: 'Starch', col: c.warn },
        { name: 'Protein', col: c.physics },
        { name: 'Fat', col: c.hot },
        { name: 'Fibre', col: c.biology },
      ];
      let lx = padX;
      for (const item of legItems) {
        ctx.fillStyle = item.col;
        ctx.beginPath(); ctx.arc(lx + 5, 16, 4.2, 0, TAU); ctx.fill();
        label(ctx, item.name, lx + 13, 20, { color: c.ink, size: 11.5, weight: 600 });
        lx += compact ? 78 : 88;
      }

      // Main gut channel geometry
      const gutTop = 48;
      const gutH = Math.round(clamp(h * 0.36, 92, 148));
      const gutBot = gutTop + gutH;

      // Draw the 4 gut chambers
      STAGES.forEach((st, idx) => {
        const x0 = padX + st.x0 * pathW;
        const sw = (st.x1 - st.x0) * pathW;
        const isSmall = st.id === 'small';
        const isStomach = st.id === 'stomach';

        // Subtle chamber background
        ctx.fillStyle = isSmall ? c.accent : isStomach ? c.hot : c.paper;
        ctx.globalAlpha = isSmall ? 0.08 : isStomach ? 0.06 : 1;
        ctx.fillRect(x0, gutTop, sw, gutH);
        ctx.globalAlpha = 1;

        // Chamber borders (top/bottom walls and light vertical dividers)
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        if (idx > 0) {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(x0 + 0.5, gutTop); ctx.lineTo(x0 + 0.5, gutBot); ctx.stroke();
          ctx.restore();
        }

        // Stage name above chamber
        label(ctx, compact ? st.short : st.name, x0 + sw / 2, gutTop - 10, {
          color: isSmall ? c.accent : c.ink, size: compact ? 11 : 12, align: 'center', weight: 700,
        });

        // pH badge inside top corner of chamber
        if (!compact || sw > 68) {
          label(ctx, st.ph, x0 + sw / 2, gutTop + 14, {
            color: c.muted, size: 11, align: 'center', font: 'mono',
          });
        }

        // Action tag below chamber (except small intestine which has bloodstream below)
        if (!isSmall && !compact) {
          label(ctx, st.tag, x0 + sw / 2, gutBot + 15, {
            color: c.muted, size: 11, align: 'center',
          });
        }
      });

      // Outer gut walls (top line, left/right caps, bottom line with wavy villi under small intestine)
      const smX0 = padX + STAGES[2].x0 * pathW;
      const smX1 = padX + STAGES[2].x1 * pathW;

      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.5;
      // Top wall
      ctx.beginPath();
      ctx.moveTo(padX, gutTop);
      ctx.lineTo(padX + pathW, gutTop);
      ctx.stroke();

      // Bottom wall with scalloped finger-like villi across the small intestine
      ctx.beginPath();
      ctx.moveTo(padX, gutBot);
      ctx.lineTo(smX0, gutBot);
      const villiCount = compact ? 10 : 18;
      const vStep = (smX1 - smX0) / villiCount;
      for (let i = 0; i < villiCount; i++) {
        const vx = smX0 + i * vStep;
        ctx.quadraticCurveTo(vx + vStep * 0.5, gutBot - 9, vx + vStep, gutBot);
      }
      ctx.lineTo(padX + pathW, gutBot);
      ctx.stroke();

      // Gut bacteria rods inside the large intestine
      const lgX0 = padX + STAGES[3].x0 * pathW;
      ctx.save();
      ctx.strokeStyle = c.biology;
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      for (const b of flora) {
        const bx = padX + b.u * pathW;
        const by = gutTop + 20 + b.v * (gutH - 28);
        ctx.beginPath();
        ctx.moveTo(bx - Math.cos(b.ang) * 3, by - Math.sin(b.ang) * 3);
        ctx.lineTo(bx + Math.cos(b.ang) * 3, by + Math.sin(b.ang) * 3);
        ctx.stroke();
      }
      ctx.restore();

      // Bloodstream channel below the small intestine (leading right to the liver)
      const bloodTop = gutBot + 24;
      const bloodH = compact ? 34 : 38;
      const bloodX0 = smX0;
      const bloodX1 = padX + pathW;

      // Absorption arrows through villi into blood
      const absArrows = compact ? 3 : 5;
      for (let i = 0; i < absArrows; i++) {
        const ax = smX0 + ((i + 0.5) / absArrows) * (smX1 - smX0);
        arrow(ctx, ax, gutBot + 2, ax, bloodTop - 2, { color: c.accent, width: 1.5, head: 6 });
      }
      label(ctx, 'Villi absorb small molecules', (smX0 + smX1) / 2, gutBot + 15, {
        color: c.accent, size: 11, align: 'center', weight: 600,
      });

      // Blood vessel tube
      ctx.fillStyle = c.hot;
      ctx.globalAlpha = 0.12;
      ctx.fillRect(bloodX0, bloodTop, bloodX1 - bloodX0, bloodH);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.hot;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(bloodX0 + 0.5, bloodTop + 0.5, bloodX1 - bloodX0, bloodH);

      label(ctx, 'Bloodstream → to liver & cells', bloodX0 + 8, bloodTop + bloodH + 14, {
        color: c.hot, size: 11, weight: 600,
      });

      // Small arrow showing blood flow direction
      arrow(ctx, bloodX1 - 28, bloodTop + bloodH / 2, bloodX1 - 6, bloodTop + bloodH / 2, {
        color: c.hot, width: 1.8, head: 7,
      });

      // Draw all moving food molecules (in gut or in blood)
      const total = starchG + proteinG + fatG + fibreG;
      if (total <= 0) {
        label(ctx, 'Add food using the meal sliders to watch digestion.', padX + pathW / 2, gutTop + gutH / 2 + 4, {
          color: c.muted, size: 12.5, align: 'center',
        });
      } else {
        for (const p of particles) {
          const px = padX + p.x * pathW;
          const py = p.inBlood
            ? bloodTop + 6 + p.bloodY * (bloodH - 12)
            : gutTop + 20 + p.y * (gutH - 30);
          drawMolecule(ctx, px, py, p, c);
        }
      }

      // Bottom Energy Breakdown Bar (Atwater factors: 4 / 4 / 9 kcal per g)
      const barY = h - 34;
      const barH = 14;
      const kcalS = 4 * starchG;
      const kcalP = 4 * proteinG;
      const kcalF = 9 * fatG;
      const kcalTot = kcalS + kcalP + kcalF;

      label(ctx, `Meal energy (Atwater): ${fmt(kcalTot, 0, 'kcal')}`, padX, barY - 6, {
        color: c.ink, size: 11.5, weight: 600,
      });
      if (!compact) {
        label(ctx, '4 kcal/g starch & protein · 9 kcal/g fat', padX + pathW, barY - 6, {
          color: c.muted, size: 11, align: 'right', font: 'mono',
        });
      }

      ctx.fillStyle = c.rule;
      ctx.fillRect(padX, barY, pathW, barH);
      if (kcalTot > 0) {
        const wS = (kcalS / kcalTot) * pathW;
        const wP = (kcalP / kcalTot) * pathW;
        const wF = (kcalF / kcalTot) * pathW;
        let bx = padX;
        if (wS > 0) { ctx.fillStyle = c.warn; ctx.fillRect(bx, barY, wS, barH); bx += wS; }
        if (wP > 0) { ctx.fillStyle = c.physics; ctx.fillRect(bx, barY, wP, barH); bx += wP; }
        if (wF > 0) { ctx.fillStyle = c.hot; ctx.fillRect(bx, barY, wF, barH); }
      }
      label(ctx, `Starch ${kcalS} kcal · Protein ${kcalP} kcal · Fat ${kcalF} kcal · Fibre 0 kcal (fermented by bacteria)`, padX, h - 6, {
        color: c.muted, size: 11, font: 'mono',
      });
    }
  },
};
