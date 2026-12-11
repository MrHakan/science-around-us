import { clamp, fmt, label, arrow, plot, TAU } from '../kit.js';

// Lab model: reversible first-order reaction A <-> B (exothermic forward, dH = -8.0 kJ/mol).
// Reference state at T0 = 300 K: K0 = 2.0, kf0 = 0.45 s^-1, Eaf = 6.0 kJ/mol.
// K(T) follows van 't Hoff; kf(T) follows Arrhenius; kr(T) = kf(T) / K(T) obeys detailed balance.
// Each particle converts with exact Poisson step probability 1 - exp(-k * dt).

const R_GAS = 8.314e-3; // kJ / (mol·K)
const T0 = 300;
const K0 = 2.0;
const KF0 = 0.45;
const DH = -8.0;  // kJ/mol (exothermic forward: A <-> B + heat)
const EAF = 6.0;  // kJ/mol
const LX = 18;
const LY = 14;
const MAX_PARTICLES = 240;

export default {
  id: 'equilibrium',
  title: 'Dynamic equilibrium',
  field: 'chemistry',
  simple: [
    'Many chemical reactions run both ways at once: starting molecules turn into products while products turn back again.',
    'At equilibrium the forward and reverse speeds match, so overall amounts stop changing even though molecules keep flipping.',
    'Disturb a settled reaction — by adding ingredients, removing products or changing temperature — and it shifts to counter the push.',
  ],
  sections: [
    {
      title: 'Reactions that run both ways',
      body: `<p>Picture a sealed bottle of fizzy water sitting on a table. Carbon dioxide molecules keep escaping from the drink into the space at the top, while gas from that space dissolves back in at the same rate, so the closed bottle looks perfectly still.</p>
      <p>Many chemical reactions work the same way. They are <span class="term" data-def="A reaction that can run both forward (making products) and backward (turning products back into reactants).">reversible</span>: reactants turn into products at the same time as products turn back into reactants.</p>
      <p>Imagine starting with a box full of reactants and no product yet. At first the forward reaction runs fast while the reverse reaction has not started. As reactants get used up, the forward speed slows down. As products build up, the reverse speed picks up, until the two speeds meet.</p>`,
    },
    {
      title: 'Balanced, not stopped',
      body: `<p>Once the forward and reverse speeds match, the total amounts stop changing. Yet the reaction has not stopped at all. Individual molecules keep switching back and forth every second, in equal numbers each way.</p>
      <p>Scientists call this state <span class="term" data-def="A steady balance where a forward reaction and its reverse reaction run at the same speed, so overall amounts stay constant.">dynamic equilibrium</span>. Think of a shop where three customers walk in every minute and three walk out. The number of people inside stays steady, even though the crowd keeps turning over.</p>
      <p>At any given temperature, the settled mix always reaches the same ratio of products to reactants. That fixed number is the <span class="term" data-def="The fixed ratio of products to reactants once a reversible reaction settles at a given temperature.">equilibrium constant</span>. It does not have to be fifty-fifty — some reactions settle mostly as products, while others settle mostly as reactants.</p>`,
    },
    {
      title: 'Push a balance, and it shifts back',
      body: `<p>Disturb a reaction at equilibrium and it shifts in the direction that partly counters your push. Nothing mysterious is going on — it follows straight from the forward and reverse speeds.</p>
      <ul>
        <li><strong>Add more reactant</strong> — The forward speed jumps right away because there is more reactant to convert. Extra product forms until the reverse speed catches up and restores the same target ratio.</li>
        <li><strong>Remove product</strong> — The reverse speed drops, so the forward reaction runs ahead and replaces some of the missing product.</li>
        <li><strong>Change temperature</strong> — Unlike adding or removing matter, temperature changes the target ratio itself. For a reaction that releases heat in the forward direction, warming shifts the balance backward toward reactants, while cooling shifts it forward toward products.</li>
      </ul>`,
    },
    {
      title: 'Equilibrium in fertiliser, blood and oceans',
      body: `<p>Reversible chemistry powers both industry and life. Fertiliser plants turn nitrogen from air and hydrogen into ammonia, helping feed about half of the world’s population. Because making ammonia releases heat, low temperatures give a higher yield, yet run far too slowly. Engineers compromise around 400 to 450 °C with high pressure, an iron catalyst and continuous removal of ammonia so the balance keeps pulling forward.</p>
      <p>Inside your body, haemoglobin binds oxygen in your lungs where oxygen is high, and releases it in working muscles where oxygen is scarce. It is the same reversible equilibrium shifting in opposite directions.</p>
      <p>In both your blood and Earth’s oceans, dissolved carbon dioxide sits in equilibrium with carbonic acid and bicarbonate ions. That balance acts as a <span class="term" data-def="A mixture that resists sudden swings in acidity by shifting a reversible reaction.">chemical buffer</span>, though rising carbon dioxide in the air is gradually acidifying seawater.</p>`,
    },
    {
      title: 'Q, K and Le Chatelier’s principle',
      deeper: true,
      body: `<p>Chemists write reversible reactions with a double harpoon arrow, A ⇌ B. They compare the equilibrium constant (<em>K</em>) with the current ratio, called the <span class="term" data-def="The current ratio of products to reactants at any moment; when it equals the equilibrium constant, the mixture is at equilibrium.">reaction quotient</span> (<em>Q</em>). If <em>Q</em> &lt; <em>K</em>, the mixture makes more product; if <em>Q</em> &gt; <em>K</em>, it runs in reverse until <em>Q</em> = <em>K</em> again.</p>
      <p>In 1884, the French chemist Henry Louis Le Chatelier summarised how settled mixtures counter disturbances — now known as Le Chatelier’s principle. In an <span class="term" data-def="A reaction that gives off heat as it runs forward.">exothermic</span> reaction such as the <span class="term" data-def="The industrial reversible reaction that combines nitrogen from air and hydrogen to make ammonia for fertiliser.">Haber–Bosch process</span> (N<sub>2</sub> + 3 H<sub>2</sub> ⇌ 2 NH<sub>3</sub> + heat), raising temperature lowers <em>K</em> and shifts equilibrium backward.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1864, Norwegian scientists Cato Maximilian Guldberg and Peter Waage formulated the law of mass action, showing that equilibrium reflects a balance of opposing reaction rates. Later, isotopic labelling proved that settled mixtures are still active: inject a small trace of radioactive or heavy-isotope reactant into a system already at equilibrium, and although total concentrations never budge, the tagged atoms soon show up in the product. Fritz Haber received the 1918 Nobel Prize in Chemistry for turning ammonia equilibrium into a working industrial synthesis.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The model uses a simple one-to-one conversion (A ⇌ B), so pressure and container volume do not shift the balance as they do when the number of gas molecules changes (such as four gas molecules becoming two in the Haber process). It also chooses a moderate heat of reaction (−8 kJ/mol) and fast rate constants so the system settles within seconds using about a hundred particles, which adds small random fluctuations around <em>K</em> that would vanish in a real flask of 10<sup>23</sup> molecules.</p>`,
    },
  ],
  everyday: [
    'A sealed bottle of fizzy water reaches equilibrium between dissolved carbon dioxide and pressurised gas above it; opening the cap drops the pressure and sends gas fizzing out.',
    'Haemoglobin loads up with oxygen in your lungs and unloads it in oxygen-hungry muscles by shifting one reversible equilibrium.',
    'In a closed jar with water at the bottom, evaporation and condensation run at equal rates once the air above is saturated.',
    'Ammonia plants continuously cool and remove ammonia from the gas stream to pull the equilibrium toward more product.',
  ],
  misconception: {
    wrong: 'At chemical equilibrium, the reaction has stopped and reactants and products sit in equal 50–50 amounts.',
    right: 'Equilibrium means the forward and reverse speeds are equal, not that the reaction has stopped and not that amounts are 50–50. The ratio K can strongly favour products or reactants.',
  },
  relation: {
    formula: '<i>K</i> = [B]<sub>eq</sub> / [A]<sub>eq</sub> = <i>k</i><sub>f</sub> / <i>k</i><sub>r</sub>',
    meaning: 'At equilibrium, the ratio of product to reactant concentration equals the ratio of the forward and reverse rate constants k<sub>f</sub> and k<sub>r</sub>.',
  },
  tryThis: [
    'Wait a few seconds at 27 °C until the two lines flatten out. Particles keep flashing both ways while both speed arrows match.',
    'Click “Add A (+30)” and watch the dot drop below the target line; extra A turns into B until balance returns.',
    'Click “Remove B (−30)” to see how taking product out pulls more A into B — the strategy used in ammonia factories.',
    'Raise Temperature toward 227 °C (500 K). Both speeds rise, yet the target ratio K drops below 1 so the mix shifts back toward A.',
  ],
  predict: {
    question: 'The box starts with mostly A. You wait until the amounts of A and B stop changing. What are the molecules doing then?',
    options: ['They have stopped reacting altogether', 'They keep flipping both ways at equal speeds', 'They have split into exactly half A, half B'],
    answer: 1,
    check: 'Press “Restart (mostly A)”, wait until both graph lines flatten, then watch the flashing particles and the “Forward / reverse” readout.',
    explain: 'Particles keep flashing as they flip, and the forward and reverse speeds stay about equal. The mix settles at about two B for every A, not half and half, because the target ratio K is 2 at 27 °C.',
  },
  quiz: [
    {
      q: 'A sealed bottle of fizzy water sits still on a shelf. What is happening to the carbon dioxide inside?',
      options: ['Nothing, because the gas has stopped moving', 'Gas leaves and dissolves back at equal rates', 'Gas slowly escapes until the drink is flat'],
      answer: 1,
      why: 'In the closed bottle, carbon dioxide keeps leaving the drink and dissolving back in at the same rate. The amounts stay steady, so the bottle looks still, but molecules keep moving both ways.',
    },
    {
      q: 'Ammonia factories keep cooling the gas and taking ammonia out as soon as it forms. Why does that help?',
      options: ['The reaction makes more to replace it', 'It makes the iron catalyst work harder', 'Cold gas makes every reaction run faster'],
      answer: 0,
      why: 'Taking product away slows the reverse reaction, so the forward reaction runs ahead and replaces some of the missing ammonia. The balance keeps being pulled toward more product.',
    },
    {
      q: 'Making ammonia from nitrogen and hydrogen gives off heat. What would running the reaction at a lower temperature do?',
      options: ['Give less ammonia, but much faster', 'Give the same amount, just more slowly', 'Give more ammonia, but far too slowly'],
      answer: 2,
      why: 'Because the forward reaction releases heat, cooling shifts the balance toward ammonia. But cold molecules react slowly, so factories settle on about 400 to 450 °C as a compromise.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 13 — Fundamental Equilibrium Concepts', url: 'https://openstax.org/books/chemistry-2e/pages/13-introduction' },
    { title: 'Nobel Prize in Chemistry 1918 — Fritz Haber', url: 'https://www.nobelprize.org/prizes/chemistry/1918/haber/facts/' },
    { title: 'NOAA — What is Ocean Acidification?', url: 'https://oceanservice.noaa.gov/facts/acidification.html' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 350,
      maxHeight: 520,
      label: 'Dynamic equilibrium simulation of A converting reversibly to B with live concentration graph and Q versus K gauge',
    });

    const rand = lab.rng(203);
    let tempK = 300;
    let showFlips = true;
    let particles = [];
    let histA = [];
    let histB = [];
    let markers = []; // timestamps of user disturbances
    let simTime = 0;

    function constants(T) {
      const invDiff = (1 / T) - (1 / T0);
      const K = K0 * Math.exp((-DH / R_GAS) * invDiff);
      const kf = KF0 * Math.exp((-EAF / R_GAS) * invDiff);
      const kr = kf / K;
      return { K, kf, kr };
    }

    function speedScale(T) {
      return 2.6 * Math.sqrt(T / T0);
    }

    function makeParticle(type) {
      const sp = speedScale(tempK);
      const ang = rand.range(0, TAU);
      const mag = sp * (0.65 + 0.7 * rand());
      return {
        type, // 'A' | 'B'
        x: rand.range(0.6, LX - 0.6),
        y: rand.range(0.6, LY - 0.6),
        vx: Math.cos(ang) * mag,
        vy: Math.sin(ang) * mag,
        pulse: 0, // visual ring timer when flipping
      };
    }

    function countAB() {
      let a = 0, b = 0;
      for (const p of particles) {
        if (p.type === 'A') a++; else b++;
      }
      return { a, b };
    }

    function recordSample() {
      const { a, b } = countAB();
      histA.push([simTime, a]);
      histB.push([simTime, b]);
      const cutoff = simTime - 30;
      while (histA.length > 2 && histA[0][0] < cutoff) histA.shift();
      while (histB.length > 2 && histB[0][0] < cutoff) histB.shift();
      while (markers.length && markers[0].t < cutoff) markers.shift();
    }

    function reset(allA = true) {
      particles = [];
      histA = [];
      histB = [];
      markers = [];
      simTime = 0;
      const total = 120;
      const { K } = constants(tempK);
      const nB = allA ? 10 : Math.round((total * K) / (1 + K));
      const nA = total - nB;
      for (let i = 0; i < nA; i++) particles.push(makeParticle('A'));
      for (let i = 0; i < nB; i++) particles.push(makeParticle('B'));
      recordSample();
      updateReadouts();
    }

    function addA(count = 30) {
      const room = Math.max(0, MAX_PARTICLES - particles.length);
      const added = Math.min(count, room);
      for (let i = 0; i < added; i++) {
        const p = makeParticle('A');
        p.pulse = 0.6;
        particles.push(p);
      }
      if (added > 0) markers.push({ t: simTime, text: '+A' });
      recordSample();
      updateReadouts();
    }

    function removeB(count = 30) {
      let removed = 0;
      for (let i = particles.length - 1; i >= 0 && removed < count && particles.length > 12; i--) {
        if (particles[i].type === 'B') {
          particles.splice(i, 1);
          removed++;
        }
      }
      if (removed > 0) markers.push({ t: simTime, text: '−B' });
      recordSample();
      updateReadouts();
    }

    // Controls
    const tempSlider = lab.slider({
      label: 'Temperature',
      min: 200,
      max: 500,
      step: 5,
      value: tempK,
      format: (v) => `${Math.round(v - 273)} °C (${Math.round(v)} K)`,
      hint: 'Forward reaction releases heat: warming lowers the target ratio K.',
      onInput: (v) => {
        const ratio = Math.sqrt(v / Math.max(tempK, 1));
        tempK = v;
        for (const p of particles) { p.vx *= ratio; p.vy *= ratio; }
        markers.push({ t: simTime, text: `${Math.round(v)}K` });
        updateReadouts();
      },
    });
    void tempSlider;

    lab.toggle({
      label: 'Highlight flips',
      value: true,
      onChange: (v) => { showFlips = v; },
    });

    lab.buttons([
      { label: 'Restart (mostly A)', onClick: () => reset(true) },
      { label: 'Add A (+30)', kind: 'primary', onClick: () => addA(30) },
      { label: 'Remove B (−30)', onClick: () => removeB(30) },
    ]);

    const out = lab.readouts([
      { key: 'counts', label: 'Molecules (A / B)' },
      { key: 'q', label: 'Current ratio (B / A)' },
      { key: 'k', label: 'Target ratio (K)' },
      { key: 'rates', label: 'Forward / reverse' },
    ]);

    lab.caption('Blue (A) and orange (B) molecules keep flipping back and forth. At equilibrium both speed arrows match even while particles keep switching.');

    function updateReadouts() {
      const { a, b } = countAB();
      const { K, kf, kr } = constants(tempK);
      const qStr = a === 0 ? '∞' : fmt(b / a, 2);
      const rf = kf * a;
      const rr = kr * b;
      out.set('counts', `${a} A · ${b} B`);
      out.set('q', qStr);
      out.set('k', fmt(K, 2));
      out.set('rates', `${fmt(rf, 1)} / ${fmt(rr, 1)} /s`);
    }

    function step(dt) {
      const { kf, kr } = constants(tempK);
      const pFwd = 1 - Math.exp(-kf * dt);
      const pRev = 1 - Math.exp(-kr * dt);
      const moveScale = lab.reducedMotion ? 0.25 : 1;

      for (const p of particles) {
        p.x += p.vx * dt * moveScale;
        p.y += p.vy * dt * moveScale;
        if (p.x < 0.45) { p.x = 0.45; p.vx = Math.abs(p.vx); }
        else if (p.x > LX - 0.45) { p.x = LX - 0.45; p.vx = -Math.abs(p.vx); }
        if (p.y < 0.45) { p.y = 0.45; p.vy = Math.abs(p.vy); }
        else if (p.y > LY - 0.45) { p.y = LY - 0.45; p.vy = -Math.abs(p.vy); }

        if (p.type === 'A' && rand() < pFwd) {
          p.type = 'B';
          p.pulse = 1.0;
        } else if (p.type === 'B' && rand() < pRev) {
          p.type = 'A';
          p.pulse = 1.0;
        }
        if (p.pulse > 0) p.pulse = Math.max(0, p.pulse - dt * 2.2);
      }
      simTime += dt;
    }

    function drawChamber(ctx, x, y, w, h, c) {
      const rateBarArea = 44;
      const boxAvailH = Math.max(100, h - rateBarArea);
      const s = Math.min(w / LX, boxAvailH / LY);
      const ox = x + (w - LX * s) / 2;
      const oy = y + (boxAvailH - LY * s) / 2;
      const bw = LX * s, bh = LY * s;

      label(ctx, 'A (blue) ⇌ B (orange) + heat', ox, oy - 5, { color: c.muted, size: 11, weight: 600 });

      ctx.fillStyle = c.paper;
      ctx.fillRect(ox, oy, bw, bh);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(ox + 0.5, oy + 0.5, bw, bh);

      const r = clamp(0.30 * s, 3.2, 6.2);
      for (const p of particles) {
        const px = ox + p.x * s;
        const py = oy + p.y * s;
        const col = p.type === 'A' ? c.cold : c.accent;
        if (showFlips && p.pulse > 0) {
          ctx.save();
          ctx.strokeStyle = col;
          ctx.globalAlpha = p.pulse * 0.8;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(px, py, r + (1 - p.pulse) * r * 1.9, 0, TAU);
          ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(px, py, r, 0, TAU);
        ctx.fillStyle = col;
        ctx.fill();
      }

      // Opposing rate arrows directly below the box
      const { a, b } = countAB();
      const { kf, kr } = constants(tempK);
      const rf = kf * a;
      const rr = kr * b;
      const maxRate = Math.max(30, rf, rr);
      const ry = oy + bh + 15;
      const barLeft = ox + 52;
      const barMaxW = Math.max(40, bw - 96);

      label(ctx, 'A → B', ox, ry + 3, { color: c.accent, size: 11, weight: 600, font: 'mono' });
      const fLen = Math.max(4, (rf / maxRate) * barMaxW);
      arrow(ctx, barLeft, ry, barLeft + fLen, ry, { color: c.accent, width: 2.4, head: 7 });
      label(ctx, `${fmt(rf, 1)}/s`, barLeft + barMaxW + 6, ry + 3, { color: c.muted, size: 11, font: 'mono' });

      const ry2 = ry + 18;
      label(ctx, 'B → A', ox, ry2 + 3, { color: c.cold, size: 11, weight: 600, font: 'mono' });
      const rLen = Math.max(4, (rr / maxRate) * barMaxW);
      arrow(ctx, barLeft + rLen, ry2, barLeft, ry2, { color: c.cold, width: 2.4, head: 7 });
      label(ctx, `${fmt(rr, 1)}/s`, barLeft + barMaxW + 6, ry2 + 3, { color: c.muted, size: 11, font: 'mono' });
    }

    function drawCharts(ctx, x, y, w, h, c) {
      const gaugeH = 66;
      const chartH = Math.max(88, h - gaugeH - 30);

      // Top: [A] and [B] vs time
      label(ctx, 'Molecules over time', x, y - 5, { color: c.muted, size: 11, weight: 600 });
      // Inline legend top-right of chart
      label(ctx, '— B', x + w, y - 5, { color: c.accent, size: 11, align: 'right', weight: 600 });
      label(ctx, '— A', x + w - 34, y - 5, { color: c.cold, size: 11, align: 'right', weight: 600 });

      const tMax = Math.max(12, simTime);
      const tMin = Math.max(0, tMax - 30);
      const yMax = Math.max(120, ...histA.map((p) => p[1]), ...histB.map((p) => p[1]));

      const { mx } = plot(ctx, {
        x, y, w, h: chartH,
        xmin: tMin, xmax: tMax, ymin: 0, ymax: yMax,
        series: [
          { data: histA, color: c.cold, width: 2 },
          { data: histB, color: c.accent, width: 2 },
        ],
        xlabel: 'time (s)',
        ylabel: 'count',
        c,
        grid: 4,
      });

      // Vertical markers for user disturbances
      ctx.save();
      ctx.strokeStyle = c.faint;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      for (const m of markers) {
        if (m.t < tMin || m.t > tMax) continue;
        const gx = mx(m.t);
        ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + chartH); ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();

      // Bottom: Q vs K log-scale gauge
      const gy = y + chartH + 28;
      const { a, b } = countAB();
      const { K } = constants(tempK);
      const Q = a === 0 ? 50 : b / a;

      let status = 'Balanced (Q ≈ K)';
      let statusCol = c.good;
      if (Q < K * 0.85) { status = 'Making B →'; statusCol = c.accent; }
      else if (Q > K * 1.18) { status = '← Making A'; statusCol = c.cold; }

      label(ctx, w < 260 ? 'Ratio vs target' : 'Ratio (B/A) vs target K', x, gy, { color: c.muted, size: 11, weight: 600 });
      label(ctx, status, x + w, gy, { color: statusCol, size: 11, align: 'right', weight: 600 });

      const barY = gy + 32;
      const logMin = Math.log10(0.15);
      const logMax = Math.log10(16);
      const mapLog = (val) => {
        const lv = Math.log10(clamp(val, 0.15, 16));
        return x + ((lv - logMin) / (logMax - logMin)) * w;
      };

      // Track line + ticks at 0.2, 1, 5, 10
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, barY); ctx.lineTo(x + w, barY); ctx.stroke();
      ctx.lineCap = 'butt';

      for (const tick of [0.2, 1, 5, 10]) {
        const tx = mapLog(tick);
        ctx.strokeStyle = c.faint;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(tx, barY - 4); ctx.lineTo(tx, barY + 4); ctx.stroke();
        label(ctx, String(tick), tx, barY + 17, { color: c.muted, size: 11, align: 'center', font: 'mono' });
      }

      // Target K marker (vertical bar)
      const kx = mapLog(K);
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(kx, barY - 9); ctx.lineTo(kx, barY + 9); ctx.stroke();
      label(ctx, `K=${fmt(K, 2)}`, clamp(kx, x + 28, x + w - 28), barY - 13, {
        color: c.ink,
        size: 11,
        align: 'center',
        font: 'mono',
        weight: 600,
      });

      // Current Q dot
      const qx = mapLog(Math.max(Q, 0.15));
      ctx.beginPath();
      ctx.arc(qx, barY, 5.5, 0, TAU);
      ctx.fillStyle = statusCol;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = c.paper;
      ctx.stroke();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const pad = 12;
      const stacked = w < 520;

      if (stacked) {
        const topH = Math.max(155, Math.round(h * 0.48));
        drawChamber(ctx, pad, pad + 12, w - pad * 2, topH - 14, c);
        drawCharts(ctx, pad, pad + topH + 14, w - pad * 2, h - topH - pad * 2 - 14, c);
      } else {
        const gap = 20;
        const leftW = Math.round((w - pad * 2 - gap) * 0.48);
        const rightX = pad + leftW + gap;
        const rightW = w - rightX - pad;

        drawChamber(ctx, pad, pad + 14, leftW, h - pad * 2 - 14, c);
        drawCharts(ctx, rightX, pad + 14, rightW, h - pad * 2 - 14, c);
      }
    }

    reset(true);
    let sampleAcc = 0;
    let frame = 0;

    lab.loop((dt) => {
      const sub = 2;
      const hdt = dt / sub;
      for (let k = 0; k < sub; k++) step(hdt);
      sampleAcc += dt;
      if (sampleAcc >= 0.12) {
        sampleAcc = 0;
        recordSample();
      }
      draw();
      if (frame++ % 8 === 0) updateReadouts();
    });
  },
};
