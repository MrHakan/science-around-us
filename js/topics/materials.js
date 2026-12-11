import { clamp, fmt, label, arrow, plot } from '../kit.js';

// Lab model: a tensile test. A bar is pulled by a moving grip; stress is the force on the starting
// cross-section (engineering stress, as test machines report it). Typical curves:
//   steel   E ≈ 200 GPa, yield ≈ 250 MPa (short yield plateau), tensile strength ≈ 450 MPa, breaks near 20 %
//   copper  annealed, E ≈ 120 GPa, yield ≈ 70 MPa, tensile strength ≈ 220 MPa, breaks near 40 %
//   glass   E ≈ 70 GPa, no yield, breaks at ≈ 50 MPa (a practical value set by surface flaws)
//   rubber  gum natural rubber: neo-Hookean start (E ≈ 1.5 MPa) plus the sharp stiffening near break
//           seen in test data (≈ 1 MPa at 100 %, ≈ 2 MPa at 300 %), snapping near 600 % at ≈ 20 MPa.
// Unloading a metal that has yielded follows a line parallel to the elastic slope (permanent set).

const MATERIALS = {
  steel: { name: 'Steel', kind: 'metal', E: 200000, yieldS: 250, plateau: 0.015, uts: 450, eUts: 0.15, eBreak: 0.2, sBreak: 400, neck: 0.45, xmax: 0.25, ymax: 500, xStep: 0.05, yStep: 100, digits: 2 },
  copper: { name: 'Copper', kind: 'metal', E: 120000, yieldS: 70, plateau: 0, uts: 220, eUts: 0.34, eBreak: 0.4, sBreak: 200, neck: 0.55, xmax: 0.5, ymax: 250, xStep: 0.1, yStep: 50, digits: 2 },
  glass: { name: 'Glass', kind: 'glass', E: 70000, sBreak: 50, eBreak: 50 / 70000, xmax: 0.001, ymax: 60, xStep: 0.0002, yStep: 20, digits: 3 },
  rubber: { name: 'Rubber', kind: 'rubber', E: 1.5, sBreak: 20, eBreak: 6, xmax: 7, ymax: 25, xStep: 1, yStep: 5, digits: 0 },
};
// Extra stiffening term so rubber reaches its breaking stress at its breaking stretch.
const RUBBER_A = MATERIALS.rubber.sBreak - (MATERIALS.rubber.E / 3) * (7 - 1 / 49);
const PULL_TIME = 6; // seconds for "Pull to the end"

function curve(m, e) {
  if (e <= 0) return 0;
  if (m.kind === 'glass') return m.E * e;
  if (m.kind === 'rubber') {
    const l = 1 + e;
    return (m.E / 3) * (l - 1 / (l * l)) + RUBBER_A * Math.pow(e / m.eBreak, 8);
  }
  const ey = m.yieldS / m.E;
  if (e <= ey) return m.E * e;
  const p0 = Math.max(ey, m.plateau);
  if (e <= p0) return m.yieldS;
  if (e <= m.eUts) {
    const t = (e - p0) / (m.eUts - p0);
    return m.yieldS + (m.uts - m.yieldS) * (1 - Math.pow(1 - t, 2.2));
  }
  const s = Math.min(1, (e - m.eUts) / (m.eBreak - m.eUts));
  return m.uts - (m.uts - m.sBreak) * s * s;
}

export default {
  id: 'materials',
  title: 'Why materials behave as they do',
  field: 'chemistry',
  simple: [
    'Everything is made of particles, and the way those particles hold on to each other decides how a material behaves.',
    'In metals, layers of atoms can slide, so metals bend. In glass, atoms are locked in place, so it snaps. Rubber’s long chains straighten and spring back.',
    'You meet this every day: a bent paper clip, a broken glass, a stretched rubber band and a rusty bike.',
  ],
  sections: [
    {
      title: 'Bend, snap or stretch?',
      body: `<p>Drop a steel spoon and it bounces. Drop a drinking glass and it shatters. Pull a rubber band and it stretches far, then springs back. All three are solids. So why do they behave so differently?</p>
      <p>The answer lies in their particles and how they hold on to each other. Engineers describe materials with a few plain words. <span class="term" data-def="How hard it is to stretch or bend something a little. A stiff material hardly gives at all.">Stiffness</span> is how hard it is to stretch something a little. <span class="term" data-def="How big a pull a material can take before it breaks or bends for good.">Strength</span> is how big a pull it takes to break it.</p>
      <p>A <span class="term" data-def="Breaks suddenly, with almost no stretching or bending first, like glass or china.">brittle</span> material snaps with almost no warning. A <span class="term" data-def="Able to stretch or bend a long way without breaking, like copper wire.">ductile</span> material stretches and bends a long way before it breaks. Glass is stiff but brittle. Steel is both stiff and ductile.</p>`,
    },
    {
      title: 'Metals: layers that can slide',
      body: `<p>In a metal, the atoms sit in neat layers. Their outer electrons are not tied to any one atom. Instead they roam through the whole metal like a shared “sea” that glues the atoms together.</p>
      <p>Push hard enough and one layer slides over the next. The electron glue moves with the atoms, so the metal bends instead of breaking. That is why copper can be hammered flat or pulled into wire. The roaming electrons also carry electricity and heat, so metals are good conductors.</p>
      <p>Pure metals bend quite easily. An <span class="term" data-def="A metal mixed with small amounts of other elements to change its properties. Steel is an alloy of iron and carbon.">alloy</span> mixes in atoms of a different size. Steel is iron with a little carbon. The odd-sized atoms jam the layers, so they slide less easily. That makes steel stronger than pure iron.</p>`,
    },
    {
      title: 'Glass and ceramics: strong bonds, no give',
      body: `<p>In glass, china and brick, each atom is locked to its neighbours by strong bonds that point in fixed directions. Nothing can slide. These materials are hard and survive great heat. That is why ovens and kilns are lined with ceramic bricks.</p>
      <p>The same locked bonds make them brittle. Every real piece of glass has tiny scratches. When you pull, the force crowds at the tip of a scratch. In a metal, sliding layers would blunt that tip. In glass nothing gives, so the crack races straight through.</p>`,
    },
    {
      title: 'Rubber: chains that spring back',
      body: `<p>Rubber is a <span class="term" data-def="A material made of very long chain molecules built from many small repeating units.">polymer</span>. Its molecules are very long chains, tangled like cooked spaghetti and tied together here and there. Pull it and the chains straighten out. Let go and they wriggle back into a tangle. A rubber band can stretch to about five to seven times its length and still spring back.</p>`,
    },
    {
      title: 'Why iron rusts',
      body: `<p>Leave a steel bike out in the rain and brown flakes appear. Rust is not dirt. It is a new substance, made when iron, water and oxygen from the air react together. This slow eating-away of a metal is called <span class="term" data-def="Slow damage to a metal when it reacts with things around it, such as water and oxygen. Rusting is the corrosion of iron.">corrosion</span>.</p>
      <p>Salt water speeds rusting up, so ships and seaside railings suffer most. Paint keeps water and air away. Galvanised steel has a coat of zinc. Stainless steel contains chromium, which forms a thin, tough skin of chromium oxide. Ships also carry zinc blocks on their hulls, called <span class="term" data-def="A block of a more reactive metal, such as zinc, fixed to steel so that it corrodes instead of the steel.">sacrificial anodes</span>. The zinc corrodes instead of the steel.</p>`,
    },
    {
      title: 'Stress, strain and the curve in the lab',
      deeper: true,
      body: `<p>Engineers compare bars of any size with two ratios. <em>Stress</em> is the pulling force divided by the bar’s cross-section area, measured in megapascals (1 MPa is a force of 1 newton on each square millimetre). <em>Strain</em> is the stretch divided by the starting length, shown here in percent.</p>
      <p>At first, stress and strain rise together in a straight line. This is the elastic range: let go and the bar springs back. The slope of that line is the stiffness, Young’s modulus <i>E</i>: about 200 GPa for steel, 120 GPa for copper and 70 GPa for glass (1 GPa = 1000 MPa). At the <em>yield point</em>, layers of atoms begin to slide and the stretch becomes permanent. The highest stress on the curve is the <em>tensile strength</em>. After it, a metal bar thins at one spot (necking) and soon breaks.</p>
      <p>Let go of a bar that has yielded and it shrinks back only by its springy part, along a line parallel to the first one. The rest of the stretch stays.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1678 Robert Hooke published the rule behind springs: the stretch grows in step with the force (<em>ut tensio, sic vis</em>, “as the extension, so the force”). It holds for most solids while the stretch stays small.</p>
      <p>Why glass breaks far below the strength of its bonds stayed a puzzle until 1921. Alan Arnold Griffith showed that tiny cracks concentrate stress at their tips. He also found that very thin, fresh glass fibres are much stronger than ordinary glass, because they carry fewer flaws.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The curves use typical values, not data for any one product. Real steels range from soft wire to hardened tool steel, and heat treatment changes them a lot. The strength of glass depends almost entirely on its surface flaws; about 50 MPa is a practical value for ordinary glass. Rubber’s curve depends on its recipe.</p>
      <p>The lab ignores temperature and how fast the bar is pulled, and it treats rubber as perfectly springy. Stress is worked out on the starting cross-section, as test machines usually report it. So the stress seems to fall during necking, even though the thin neck carries a higher true stress. The bar is drawn to scale, so the tiny stretch of glass is invisible.</p>`,
    },
  ],
  everyday: [
    'A paper clip bent too far stays bent: you pushed the metal past its yield point.',
    'Copper wire bends into any shape because layers of copper atoms slide without coming apart.',
    'Oven dishes and bricks are ceramics: they shrug off heat but crack when dropped.',
    'Galvanised buckets and fences carry a coat of zinc that keeps the steel underneath from rusting.',
    'A rubber band stretches far and snaps back because its long chains straighten and then tangle again.',
  ],
  misconception: {
    wrong: 'A material that is hard to bend must be strong.',
    right: 'Stiffness and strength are different things. Glass is stiff — it hardly bends — but a tiny crack lets it snap at a low pull. Steel stretches before it fails and takes a far bigger pull.',
  },
  relation: {
    formula: 'stress = <i>F</i> / <i>A</i> &nbsp;&nbsp; strain = Δ<i>L</i> / <i>L</i><sub>0</sub> &nbsp;&nbsp; <i>E</i> = stress / strain',
    meaning: 'Stress is the pulling force F on each unit of cross-section area A. Strain is the change in length ΔL divided by the starting length L<sub>0</sub>. In the elastic range their ratio is the stiffness E (Young’s modulus).',
  },
  tryThis: [
    'Look at the steel test already on screen: the curve shoots straight up, then bends over at about 250 MPa, where the steel starts to stretch for good.',
    'Slide Pull back to 0. The steel bar goes slack and stays longer than 100 mm: “If you let go” shows the permanent stretch.',
    'Press “Pull to the end”. Past about 15 % the bar thins at one spot, the stress falls, and near 20 % it breaks.',
    'Choose Glass and pull slowly. It snaps at about 0.07 % stretch — less than a tenth of a millimetre on a 100 mm bar.',
    'Choose Rubber and pull to the end. It stretches to about seven times its length, and gets much stiffer near the end before it snaps.',
  ],
  predict: {
    question: 'You pull a glass bar 100 mm long until it breaks. How much longer does it get before it snaps?',
    options: ['About 20 mm longer, like steel', 'Less than a tenth of a millimetre', 'Several times longer, like rubber'],
    answer: 1,
    check: 'Choose Glass, then move Pull slowly to the right. Watch “A 100 mm bar is now”.',
    explain: 'Glass snaps at about 0.07 % stretch: 100 mm becomes about 100.07 mm. Its atoms are locked by strong bonds, so nothing slides to blunt a growing crack.',
  },
  quiz: [
    {
      q: 'A metal spoon bends when you drop it hard, but a china mug shatters. What is the main reason?',
      options: ['Metal atoms sit in layers that can slide over each other', 'Metal is harder than china, so cracks cannot start in it', 'China is full of tiny air bubbles that burst on impact'],
      answer: 0,
      why: 'Layers of metal atoms can slide while the shared electrons hold them together, so the spoon bends. In china the bonds are locked in place, so a crack runs straight through.',
    },
    {
      q: 'Builders use steel, not pure iron, for beams and bridges. What does the little carbon in steel do?',
      options: ['It makes the metal lighter for its size', 'It stops the metal from ever rusting', 'It jams the layers of iron atoms so they slide less'],
      answer: 2,
      why: 'Carbon atoms are a different size from iron atoms and get in the way of sliding layers, so steel is stronger. Ordinary steel still rusts; stainless steel resists rust because of its chromium.',
    },
    {
      q: 'Many ships have blocks of zinc bolted to the hull below the waterline. What are they for?',
      options: ['They add weight low down to keep the ship upright', 'They corrode in the sea water instead of the steel', 'They stop barnacles and weed from growing on the hull'],
      answer: 1,
      why: 'Zinc reacts more readily than iron. In salt water the zinc slowly corrodes and protects the steel hull. These sacrificial anodes are replaced when they wear away.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 1, 12.3 — Stress, Strain, and Elastic Modulus', url: 'https://openstax.org/books/university-physics-volume-1/pages/12-3-stress-strain-and-elastic-modulus' },
    { title: 'OpenStax Chemistry 2e, 10.5 — The Solid State of Matter', url: 'https://openstax.org/books/chemistry-2e/pages/10-5-the-solid-state-of-matter' },
    { title: 'OpenStax Chemistry 2e, 17.6 — Corrosion', url: 'https://openstax.org/books/chemistry-2e/pages/17-6-corrosion' },
    { title: 'DoITPoMS (University of Cambridge) — Mechanical Testing of Metals', url: 'https://www.doitpoms.ac.uk/tlplib/mechanical_testing_metals/index.php' },
    { title: 'Polymers (2024) — Tensile properties of vulcanized natural rubber', url: 'https://www.mdpi.com/2073-4360/16/21/2957' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 330, maxHeight: 520, label: 'Tensile test: a bar is pulled apart while a graph records stress against stretch' });
    let m = MATERIALS.steel;
    let frac = 0.36; // slider position as a fraction of the graph's stretch axis
    let eMax = 0; // largest stretch reached so far
    let broken = false;
    let autoPull = false;

    const strainNow = () => frac * m.xmax;
    const yieldStrain = () => (m.kind === 'metal' ? m.yieldS / m.E : Infinity);
    const pct = (e) => fmt(e * 100, m.digits, '%');
    const setStrain = () => {
      if (m.kind !== 'metal' || eMax <= yieldStrain()) return 0;
      const peak = broken ? m.sBreak : curve(m, eMax);
      return Math.max(0, eMax - peak / m.E);
    };

    function update() {
      const e = strainNow();
      if (broken) return;
      if (e >= m.eBreak) {
        eMax = m.eBreak; broken = true; autoPull = false;
        lab.announce(`The ${m.name.toLowerCase()} bar broke.`);
      } else if (e > eMax) eMax = e;
    }

    function stressNow() {
      const e = strainNow();
      if (broken) return 0;
      if (e >= eMax) return curve(m, e);
      if (m.kind === 'metal') return Math.max(0, curve(m, eMax) - m.E * (eMax - e));
      return curve(m, e);
    }

    function state() {
      const e = strainNow();
      if (broken) return { text: 'Broken', key: 'bad' };
      if (m.kind === 'metal') {
        if (e < setStrain() - 1e-9) return { text: 'Slack: longer for good', key: 'warn' };
        if (eMax <= yieldStrain()) return { text: 'Springs back', key: 'good' };
        if (e < eMax - 1e-9) return { text: 'Unloading', key: 'warn' };
        if (eMax > m.eUts) return { text: 'Necking', key: 'bad' };
        return { text: 'Stretching for good', key: 'warn' };
      }
      return { text: 'Springs back', key: 'good' };
    }

    function reset() {
      eMax = 0; broken = false; autoPull = false;
      slider.set(0);
    }

    lab.choice({
      label: 'Material',
      options: [
        { value: 'steel', label: 'Steel' },
        { value: 'copper', label: 'Copper' },
        { value: 'glass', label: 'Glass' },
        { value: 'rubber', label: 'Rubber' },
      ],
      value: 'steel',
      onChange: (v) => { m = MATERIALS[v]; reset(); },
    });
    const slider = lab.slider({
      label: 'Pull', min: 0, max: 1, step: 0.001, value: frac,
      format: (v) => pct(v * m.xmax),
      hint: 'How far the moving grip has gone, as a share of the starting length.',
      onInput: (v) => { frac = v; autoPull = false; update(); },
    });
    lab.buttons([
      {
        label: 'Pull to the end', kind: 'primary',
        onClick: () => {
          if (broken) reset();
          if (lab.paused || lab.reducedMotion) slider.set(1);
          else autoPull = true;
        },
      },
      { label: 'New sample', onClick: () => reset() },
    ]);
    const out = lab.readouts([
      { key: 'strain', label: 'Stretch (strain)' },
      { key: 'stress', label: 'Stress' },
      { key: 'force', label: 'Pull on a 1 cm² bar' },
      { key: 'len', label: 'A 100 mm bar is now' },
      { key: 'let', label: 'If you let go' },
      { key: 'state', label: 'State' },
    ]);
    lab.caption('The grip on the right pulls the bar. The graph records stress (pull per area) against stretch. Typical values, drawn to scale.');

    update();

    function readouts() {
      const e = strainNow();
      const s = stressNow();
      const set = setStrain();
      const lenDigits = m.kind === 'glass' ? 3 : m.kind === 'rubber' ? 0 : 1;
      out.set('strain', pct(m.kind === 'metal' && !broken ? Math.max(e, set) : broken ? m.eBreak : e));
      out.set('stress', fmt(s, s >= 100 ? 0 : s >= 10 ? 1 : 2, 'MPa'));
      const newtons = s * 100; // 1 MPa on 100 mm² is 100 N
      const kg = newtons / 9.8;
      const weight = kg >= 1000 ? `${fmt(kg / 1000, 1)} t` : `${fmt(kg, 0)} kg`;
      out.set('force', `${fmt(newtons / 1000, 1, 'kN')} ≈ ${weight}`);
      if (broken) {
        out.set('len', `2 pieces, ${fmt(100 * (1 + set), lenDigits, 'mm')}`);
        out.set('let', 'stays broken');
      } else {
        const own = m.kind === 'metal' && e < set ? set : e;
        out.set('len', fmt(100 * (1 + own), lenDigits, 'mm'));
        out.set('let', set > 1e-6 ? `stays ${fmt(100 * (1 + set), lenDigits, 'mm')}` : 'back to 100 mm');
      }
      out.set('state', state().text);
    }

    lab.loop((dt) => {
      if (autoPull) {
        frac = Math.min(1, frac + dt / PULL_TIME);
        slider.value = frac;
        update();
        if (frac >= 1) autoPull = false;
      }
      draw();
      readouts();
    });

    function barShape(t, L, eDraw, neckDepth) {
      // Half-thickness factor along the bar (t from 0 to 1): uniform thinning plus a neck in the middle.
      const uniform = 1 / Math.sqrt(1 + eDraw);
      const neck = neckDepth * Math.exp(-Math.pow((t - 0.5) / 0.1, 2));
      return uniform * (1 - neck);
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const pad = 12;
      const st = state();
      label(ctx, `${m.name} (typical values)`, pad, 18, { color: c.ink, size: 13, weight: 600 });
      label(ctx, st.text, w - pad, 18, { color: c[st.key], size: 12, weight: 600, align: 'right' });

      // ---- Test machine ----
      const topH = Math.round(h * 0.34);
      const cy = Math.round((26 + topH) / 2 + 6);
      const T0 = clamp(h * 0.06, 12, 22);
      const gripW = 14, gripH = T0 + 18;
      const xL = pad + 10 + gripW;
      const avail = w - xL - pad - gripW - 46;
      const L0 = avail / (1 + m.xmax);
      const e = strainNow();
      const Lgrip = L0 * (1 + e);
      const xR = xL + Lgrip;

      // Fixed frame on the left
      ctx.fillStyle = c.rule;
      ctx.fillRect(pad, cy - gripH / 2 - 8, 6, gripH + 16);
      ctx.fillStyle = c.muted;
      ctx.fillRect(xL - gripW, cy - gripH / 2, gripW, gripH);

      // Start-length marker
      ctx.save();
      ctx.strokeStyle = c.faint; ctx.setLineDash([3, 4]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(xL + L0 + 0.5, cy - gripH / 2 - 6); ctx.lineTo(xL + L0 + 0.5, cy + gripH / 2 + 6); ctx.stroke();
      ctx.restore();
      label(ctx, 'start length', xL + L0, cy + gripH / 2 + 18, { color: c.faint, size: 11, align: e > m.xmax * 0.6 ? 'center' : 'right' });

      const metal = m.kind === 'metal';
      const eDraw = metal ? Math.min(eMax, m.eUts) : (broken ? 0 : e);
      const neckDepth = metal && eMax > m.eUts ? m.neck * clamp((eMax - m.eUts) / (m.eBreak - m.eUts), 0, 1) : 0;
      const barColor = m.kind === 'rubber' ? c.ink : m.kind === 'glass' ? c.cold : m.name === 'Copper' ? c.chemistry : c.muted;
      const strokeBar = (pts) => {
        // Filled outline: top edge left to right, bottom edge back again.
        ctx.fillStyle = barColor;
        ctx.globalAlpha = m.kind === 'glass' ? 0.75 : 1;
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y - Math.max(0.75, (T0 * p.k) / 2)) : ctx.moveTo(p.x, p.y - Math.max(0.75, (T0 * p.k) / 2))));
        for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x, pts[i].y + Math.max(0.75, (T0 * pts[i].k) / 2));
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
      };
      const N = 80;
      if (!broken) {
        const set = setStrain();
        const slack = metal && e < set;
        const Lbar = slack ? L0 * (1 + set) : Lgrip;
        const bow = slack ? Math.min((2 / Math.PI) * Math.sqrt(Lgrip * Math.max(0, Lbar - Lgrip)), topH * 0.3) : 0;
        const pts = [];
        for (let i = 0; i <= N; i++) {
          const t = i / N;
          pts.push({ x: xL + t * Lgrip, y: cy - bow * Math.sin(Math.PI * t), k: barShape(t, Lbar, eDraw, neckDepth) });
        }
        strokeBar(pts);
      } else {
        const set = setStrain();
        const own = L0 * (1 + set);
        const half = Math.min(own / 2, Math.max(4, (Lgrip - 3) / 2));
        const left = [], right = [];
        for (let i = 0; i <= N / 2; i++) {
          const t = (i / N);
          left.push({ x: xL + (t * 2) * half, y: cy, k: barShape(t, own, eDraw, neckDepth) });
          right.push({ x: xR - half + (t * 2) * half, y: cy, k: barShape(t + 0.5, own, eDraw, neckDepth) });
        }
        strokeBar(left);
        strokeBar(right);
        if (m.kind === 'glass') {
          // Jagged fresh break faces
          ctx.strokeStyle = c.ink; ctx.lineWidth = 1;
          for (const x0 of [xL + half, xR - half]) {
            ctx.beginPath(); ctx.moveTo(x0, cy - T0 / 2);
            ctx.lineTo(x0 + 3, cy - T0 / 6); ctx.lineTo(x0 - 2, cy + T0 / 8); ctx.lineTo(x0 + 2, cy + T0 / 2);
            ctx.stroke();
          }
        }
        label(ctx, 'snap!', (xL + half + xR - half) / 2, cy - T0 / 2 - 8, { color: c.bad, size: 12, weight: 700, align: 'center' });
      }

      // Moving grip and pulling arrow
      ctx.fillStyle = c.accent;
      ctx.fillRect(xR, cy - gripH / 2, gripW, gripH);
      const s = stressNow();
      const alen = 6 + 30 * clamp(s / m.ymax, 0, 1);
      if (s > 0) arrow(ctx, xR + gripW + 2, cy, xR + gripW + 2 + alen, cy, { color: c.accent, width: 2.5, head: 8 });
      if (eMax === 0 && !autoPull) {
        label(ctx, 'Move “Pull” or press “Pull to the end”', xL + 4, cy - gripH / 2 - 10, { color: c.muted, size: 11 });
      }

      // ---- Stress–strain graph ----
      const gx = pad + 34, gy = topH + 26, gw = w - gx - pad - 4, gh = h - gy - 32;
      const pts = [];
      if (eMax > 0) {
        const keyPts = [];
        const n = 160;
        for (let i = 0; i <= n; i++) keyPts.push((eMax * i) / n);
        if (metal) {
          const ey = m.yieldS / m.E;
          if (ey < eMax) keyPts.push(ey);
          if (m.plateau > ey && m.plateau < eMax) keyPts.push(m.plateau);
        }
        keyPts.sort((a, b) => a - b);
        for (const x of keyPts) pts.push([x * 100, curve(m, x)]);
      }
      const series = [{ data: pts.length ? pts : [[0, 0]], color: c.accent, width: 2.5 }];
      const set = setStrain();
      if (!broken && metal && e < eMax - 1e-9) {
        series.push({ data: [[eMax * 100, curve(m, eMax)], [set * 100, 0]], color: c.faint, width: 1.5, dash: [4, 4] });
      }
      if (broken) series.push({ data: [[m.eBreak * 100, m.sBreak], [m.eBreak * 100, 0]], color: c.bad, width: 1.5, dash: [3, 3] });
      const { mx, my } = plot(ctx, {
        x: gx, y: gy, w: gw, h: gh, series, xmin: 0, xmax: m.xmax * 100, ymin: 0, ymax: m.ymax, c,
        grid: Math.round(m.ymax / m.yStep),
      });
      // Axis ticks and titles
      for (let v = 0; v <= m.ymax + 1e-9; v += m.yStep) label(ctx, fmt(v, 0), gx - 5, my(v) + 4, { color: c.muted, size: 11, align: 'right' });
      const xd = m.xStep * 100 < 1 ? 2 : 0;
      for (let v = 0; v <= m.xmax + 1e-12; v += m.xStep) {
        const xv = mx(v * 100);
        if (xv > gx + gw - 14 && v > 0) continue;
        label(ctx, fmt(v * 100, xd), xv, gy + gh + 13, { color: c.muted, size: 11, align: 'center' });
      }
      label(ctx, 'Stress (MPa)', gx + 4, gy - 8, { color: c.muted, size: 11 });
      label(ctx, 'Stretch (%)', gx + gw, gy + gh + 27, { color: c.muted, size: 11, align: 'right' });

      // Landmarks once they have been reached
      if (metal && eMax > m.yieldS / m.E * 1.5) {
        label(ctx, `yield point ≈ ${m.yieldS} MPa`, mx(m.yieldS / m.E * 100) + 8, my(m.yieldS) + 15, { color: c.ink, size: 11 });
      }
      if (metal && eMax > m.eUts) {
        const tx = mx(m.eUts * 100);
        label(ctx, `tensile strength ≈ ${m.uts} MPa`, Math.min(tx, gx + gw - 4), my(m.uts) - 6, { color: c.ink, size: 11, align: tx > gx + gw * 0.55 ? 'right' : 'center' });
      }
      if (broken) {
        const bx = mx(m.eBreak * 100), by = my(m.sBreak);
        ctx.strokeStyle = c.bad; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bx - 5, by - 5); ctx.lineTo(bx + 5, by + 5); ctx.moveTo(bx + 5, by - 5); ctx.lineTo(bx - 5, by + 5); ctx.stroke();
        label(ctx, `breaks at ${fmt(m.sBreak, 0, 'MPa')}`, bx - 8, by + (m.kind === 'metal' ? 18 : 4), { color: c.bad, size: 11, align: 'right', weight: 600 });
      }
      // Current point (a slack bar sits at its new length with no stress)
      const cx = mx(Math.max(e, metal ? set : 0) * 100), cyy = my(s);
      if (!broken && cx <= gx + gw + 1) {
        ctx.fillStyle = c.accent; ctx.strokeStyle = c.panel; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cyy, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
  },
};
