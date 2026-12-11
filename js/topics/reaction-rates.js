import { clamp, fmt, label, plot, TAU } from '../kit.js';

// Lab model: 2-D hard-disk collision theory for A + B -> AB.
// Energy units are kJ/mol via R = 8.314e-3 kJ/(mol·K). Each reactant has mass 1 and
// velocity component variance sigma^2 = K_SCALE * R * T. On an A-B impact, the kinetic
// energy along the line of centres is E_n = v_n^2 / (4 * K_SCALE). In 2-D collision
// theory, the exact fraction of A-B impacts with E_n >= E_a is exp(-E_a / (R * T)),
// which also equals the exact tail area of the 2-D Maxwell-Boltzmann speed curve above
// v_a = sqrt(2 * K_SCALE * E_a).

const R_GAS = 8.314e-3; // kJ / (mol·K)
const K_SCALE = 5.0;
const LX = 20;
const LY = 16;
const R_REACT = 0.36;
const R_PROD = 0.48;
const EA_BASE = 11.0; // kJ/mol (uncatalysed)
const EA_CAT = 5.5;   // kJ/mol (catalysed)

export default {
  id: 'reaction-rates',
  title: 'Reaction rates and catalysts',
  field: 'chemistry',
  simple: [
    'Molecules react only when they collide hard enough and at the right angle to break old bonds.',
    'Warming a mixture, packing more molecules in or grinding a solid into powder makes successful collisions happen more often.',
    'A catalyst speeds up a reaction by lowering the energy needed to react, without being used up itself.',
  ],
  sections: [
    {
      title: 'Fast sparks and slow changes',
      body: `<p>Paper and oxygen sit side by side in a room for years without catching fire. Add one spark, and they turn into ash and smoke in seconds.</p>
      <p>Even diamond is slightly less stable than pencil graphite at room pressure. Yet diamond rearranges so slowly that no diamond turns to dust in a human lifetime.</p>
      <p>What decides whether a reaction takes seconds or centuries? The answer lies in what happens when single molecules crash into one another.</p>`,
    },
    {
      title: 'Collisions and the energy hill',
      body: `<p>According to <span class="term" data-def="The idea that molecules react only when they bump into each other with enough energy and at the right angle.">collision theory</span>, molecules can react only when they collide. Most collisions are too gentle, so the molecules bounce off unchanged.</p>
      <p>For a collision to rearrange atoms, the molecules must hit at the right angle and with at least a minimum energy. That minimum is the <span class="term" data-def="The minimum collision energy needed to stretch and break old bonds so a reaction can start.">activation energy</span>.</p>
      <p>Picture activation energy as a hill between reactants and products. Even if the product valley sits much lower, molecules still need enough energy to climb the ridge first. Only the fastest, hardest collisions clear the hill.</p>`,
    },
    {
      title: 'Three ways to speed a reaction up',
      body: `<p>Three everyday levers change how often collisions clear the hill:</p>
      <ul>
        <li><strong>Temperature</strong> — Molecules in any gas or liquid move at a spread of speeds. Warming a mixture pushes far more molecules above the activation energy. A 10 °C rise roughly doubles the rate of many room-temperature reactions, which is why a fridge slows food spoilage while a hot oven cooks food in minutes.</li>
        <li><strong>Concentration</strong> — Packing more reactant molecules into the same space increases how often they bump into one another. Raising the <span class="term" data-def="How many molecules of a substance are packed into a given volume.">concentration</span> raises the reaction rate in step.</li>
        <li><strong>Surface area</strong> — A solid can react only where its outside meets a liquid or gas. Crushing a lump into fine powder exposes far more atoms at once: a wood log smoulders slowly, whereas fine sawdust suspended in air can ignite all at once.</li>
      </ul>`,
    },
    {
      title: 'Catalysts: a lower path through the hill',
      body: `<p>Heating a mixture is not always safe or practical. Living cells would cook long before their chemistry ran fast enough on its own.</p>
      <p>Instead, both industry and living things rely on a <span class="term" data-def="A substance that speeds up a reaction by offering a route with a lower activation energy, without being used up.">catalyst</span>. A catalyst provides an alternative sequence of steps with a lower activation energy, so a much larger share of ordinary collisions succeed at the same temperature.</p>
      <p>Crucially, a catalyst is not used up. It helps reactants become products and comes out ready for the next pair.</p>
      <p>Platinum and rhodium coatings inside a car’s catalytic converter turn toxic exhaust gases into nitrogen, water and carbon dioxide. Iron catalyses ammonia production in fertiliser plants. Inside every cell, protein <span class="term" data-def="A protein catalyst that speeds up a specific chemical reaction inside a living cell.">enzymes</span> run thousands of reactions at body temperature.</p>`,
    },
    {
      title: 'The speed curve and how we found out',
      deeper: true,
      body: `<p>The study of reaction speed is called <span class="term" data-def="The branch of chemistry that studies how fast reactions run and what controls their speed.">chemical kinetics</span>. In the 1860s and 1870s, James Clerk Maxwell and Ludwig Boltzmann calculated the exact spread of molecular speeds in a gas from mechanics and probability — the <span class="term" data-def="The curve showing how molecular speeds are spread out at a given temperature, with a high-speed tail above the activation energy.">Maxwell–Boltzmann distribution</span>. Warming shifts and flattens that curve, expanding the high-speed tail above <em>E</em><sub>a</sub>.</p>
      <p>In 1889, Svante Arrhenius compared measurements of how fast cane sugar breaks down at different temperatures and showed that the rate constant follows an exponential law, <em>k</em> = <em>A</em><em>e</em><sup>−<em>E</em><sub>a</sub>/<em>RT</em></sup>. Today, ultrafast laser spectroscopy watches individual bonds stretch and snap over femtoseconds (10<sup>−15</sup> s), directly observing the brief transition state at the top of the energy hill.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The simulation runs in two dimensions with simple round disks, so every collision has the same geometry; real molecules must also meet at the right angle (a steric factor). It uses a scaled-down activation energy (11 kJ/mol, compared with about 50–100 kJ/mol for many room-temperature reactions) so a box of a few dozen particles converts in seconds rather than hours. The catalyst is modelled as a uniform lowering of the barrier rather than molecules landing on a metal surface or fitting into an enzyme’s active site.</p>`,
    },
  ],
  everyday: [
    'Food lasts days longer in a 4 °C fridge than on a 22 °C kitchen counter because far fewer collisions clear the spoilage barrier.',
    'Kindling catches fire faster than a thick log of the same wood because far more of its surface touches oxygen.',
    'A car’s catalytic converter uses a thin layer of precious metals to clear exhaust pollutants without being used up.',
    'Glow sticks shine brighter — and run out faster — when warmed in a mug of hot water.',
  ],
  misconception: {
    wrong: 'Warming a reaction speeds it up mainly because molecules collide much more often.',
    right: 'Collisions happen only a little more often when warmed. The huge boost happens because a much larger share of those collisions now clears the activation energy.',
  },
  relation: {
    formula: '<i>k</i> = <i>A</i> <i>e</i><sup>−<i>E</i><sub>a</sub> / <i>RT</i></sup>',
    meaning: 'The rate constant k grows exponentially as temperature T rises or activation energy E<sub>a</sub> drops. R is the gas constant (8.314 J/(mol·K)) and A captures collision frequency and orientation.',
  },
  tryThis: [
    'Turn on “Add catalyst” and watch the barrier line shift left, expanding the shaded tail and speeding up the reaction.',
    'Click “Reset reactants” to compare the new green product curve against the dashed line from your earlier run.',
    'Drag Temperature down to −73 °C (200 K). Almost none of the speed curve lies past the barrier, so particles mostly bounce.',
    'Raise the Concentration slider and watch collisions and product formation pick up even though the barrier does not move.',
  ],
  predict: {
    question: 'You double the temperature, from 300 K to 600 K (27 °C to 327 °C). What happens to the share of collisions hard enough to react?',
    options: ['It barely changes; only collisions get more frequent', 'It roughly doubles, like the temperature', 'It grows about nine times'],
    answer: 2,
    check: 'Drag “Temperature” from 27 °C up to 327 °C and read “Hits hard enough”.',
    explain: 'The share jumps from about 1.2 % to about 11 %, roughly nine times more. The particles only move about 1.4 times faster, so collisions happen only a little more often; far more of them now clear the barrier.',
  },
  quiz: [
    {
      q: 'Milk goes sour within a day on a warm kitchen counter but lasts many days in the fridge. Why?',
      options: ['The cold kills the germs that sour milk', 'Fewer collisions clear the energy hill when cold', 'The fridge keeps air away from the milk'],
      answer: 1,
      why: 'Cold slows the spoilage reactions. Molecules move more slowly, so a much smaller share of collisions has enough energy to clear the activation energy. Most germs are slowed by the cold, not killed.',
    },
    {
      q: 'A car’s catalytic converter cleans exhaust gases for years. What happens to the platinum and rhodium inside?',
      options: ['They are not used up and keep helping', 'They slowly burn away with the fuel', 'They soak up the toxic gases and fill up'],
      answer: 0,
      why: 'A catalyst offers an easier route with a lower activation energy, then comes out unchanged, ready for the next pair of molecules. It is not a filter that fills up or a fuel that burns away.',
    },
    {
      q: 'A fizzy antacid tablet fizzes away much faster in water if you crush it first. Why?',
      options: ['Crushing breaks its bonds and gives it a head start', 'Crushing lets out gas trapped inside the tablet', 'Much more of the tablet touches the water at once'],
      answer: 2,
      why: 'A solid reacts only where its surface meets the liquid. Crushing it into powder exposes far more of it at once, so many more collisions happen every second.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 12 — Kinetics', url: 'https://openstax.org/books/chemistry-2e/pages/12-introduction' },
    { title: 'OpenStax University Physics Vol. 2, ch. 2 — The Kinetic Theory of Gases', url: 'https://openstax.org/books/university-physics-volume-2/pages/2-introduction' },
    { title: 'OpenStax Biology 2e, ch. 6 — Metabolism', url: 'https://openstax.org/books/biology-2e/pages/6-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 340,
      maxHeight: 520,
      label: 'Collision-theory simulation showing A and B particles reacting into AB alongside a Maxwell-Boltzmann speed distribution and product curve',
    });

    const rand = lab.rng(107);
    let tempK = 300;
    let pairs = 36;
    let catalyst = false;
    let particles = [];
    let flashes = [];
    let history = [];
    let prevHistory = [];
    let simTime = 0;
    let recentTimes = []; // timestamps of recent reactions for rate readout
    let totalInitialPairs = pairs;

    const currentEa = () => (catalyst ? EA_CAT : EA_BASE);
    const sigmaFor = (T) => Math.sqrt(K_SCALE * R_GAS * T);
    const reactiveFrac = (T, ea) => Math.exp(-ea / (R_GAS * T));

    function makeParticle(type) {
      const m = type === 'AB' ? 2 : 1;
      const r = type === 'AB' ? R_PROD : R_REACT;
      const sig = sigmaFor(tempK) / Math.sqrt(m);
      return {
        type,
        m,
        r,
        x: rand.range(r + 0.3, LX - r - 0.3),
        y: rand.range(r + 0.3, LY - r - 0.3),
        vx: rand.gauss() * sig,
        vy: rand.gauss() * sig,
        angle: rand.range(0, TAU),
      };
    }

    function resetSimulation(saveGhost = true) {
      if (saveGhost && history.length > 10) {
        prevHistory = history.slice();
      }
      particles = [];
      flashes = [];
      history = [[0, 0]];
      simTime = 0;
      recentTimes = [];
      totalInitialPairs = pairs;
      for (let i = 0; i < pairs; i++) {
        particles.push(makeParticle('A'));
        particles.push(makeParticle('B'));
      }
      updateReadouts();
    }

    function adjustConcentration(newPairs) {
      const diff = newPairs - pairs;
      pairs = newPairs;
      if (diff > 0) {
        for (let i = 0; i < diff; i++) {
          particles.push(makeParticle('A'));
          particles.push(makeParticle('B'));
        }
        totalInitialPairs += diff;
      } else if (diff < 0) {
        let toRemoveA = -diff;
        let toRemoveB = -diff;
        for (let i = particles.length - 1; i >= 0 && (toRemoveA > 0 || toRemoveB > 0); i--) {
          if (particles[i].type === 'A' && toRemoveA > 0) { particles.splice(i, 1); toRemoveA--; }
          else if (particles[i].type === 'B' && toRemoveB > 0) { particles.splice(i, 1); toRemoveB--; }
        }
        // If reactants were mostly converted, remove excess AB products too
        let extra = Math.max(toRemoveA, toRemoveB);
        for (let i = particles.length - 1; i >= 0 && extra > 0; i--) {
          if (particles[i].type === 'AB') { particles.splice(i, 1); extra--; }
        }
        const counts = countTypes();
        totalInitialPairs = Math.max(1, counts.ab + Math.min(counts.a, counts.b));
      }
      updateReadouts();
    }

    function rescaleTemperature(oldT, newT) {
      const scale = Math.sqrt(newT / Math.max(oldT, 1));
      for (const p of particles) {
        p.vx *= scale;
        p.vy *= scale;
      }
    }

    function countTypes() {
      let a = 0, b = 0, ab = 0;
      for (const p of particles) {
        if (p.type === 'A') a++;
        else if (p.type === 'B') b++;
        else ab++;
      }
      return { a, b, ab };
    }

    function stepPhysics(dt) {
      const ea = currentEa();
      const n = particles.length;
      // Integrate positions and bounce off walls
      for (let i = 0; i < n; i++) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < p.r) { p.x = p.r; p.vx = Math.abs(p.vx); }
        else if (p.x > LX - p.r) { p.x = LX - p.r; p.vx = -Math.abs(p.vx); }
        if (p.y < p.r) { p.y = p.r; p.vy = Math.abs(p.vy); }
        else if (p.y > LY - p.r) { p.y = LY - p.r; p.vy = -Math.abs(p.vy); }
      }

      // Pairwise elastic collisions + A-B reactions
      const toRemove = new Set();
      const created = [];

      for (let i = 0; i < n; i++) {
        if (toRemove.has(i)) continue;
        const p1 = particles[i];
        for (let j = i + 1; j < n; j++) {
          if (toRemove.has(j)) continue;
          const p2 = particles[j];
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const minD = p1.r + p2.r;
          const d2 = dx * dx + dy * dy;
          if (d2 >= minD * minD || d2 < 1e-9) continue;

          const d = Math.sqrt(d2);
          const nx = dx / d;
          const ny = dy / d;
          const rvx = p2.vx - p1.vx;
          const rvy = p2.vy - p1.vy;
          const vn = rvx * nx + rvy * ny; // < 0 means approaching

          // Separate overlapping disks
          const overlap = minD - d;
          const invSum = 1 / (p1.m + p2.m);
          p1.x -= nx * overlap * (p2.m * invSum);
          p1.y -= ny * overlap * (p2.m * invSum);
          p2.x += nx * overlap * (p1.m * invSum);
          p2.y += ny * overlap * (p1.m * invSum);

          if (vn >= 0) continue;

          // Check A + B reaction when approaching
          if ((p1.type === 'A' && p2.type === 'B') || (p1.type === 'B' && p2.type === 'A')) {
            const eColl = (vn * vn) / (4 * K_SCALE); // 0.5 * mu * vn^2 / K_SCALE with mu = 0.5
            if (eColl >= ea) {
              toRemove.add(i);
              toRemove.add(j);
              created.push({
                type: 'AB',
                m: 2,
                r: R_PROD,
                x: clamp((p1.x + p2.x) * 0.5, R_PROD, LX - R_PROD),
                y: clamp((p1.y + p2.y) * 0.5, R_PROD, LY - R_PROD),
                vx: (p1.vx + p2.vx) * 0.5,
                vy: (p1.vy + p2.vy) * 0.5,
                angle: Math.atan2(dy, dx),
              });
              flashes.push({ x: (p1.x + p2.x) * 0.5, y: (p1.y + p2.y) * 0.5, age: 0 });
              recentTimes.push(simTime);
              break;
            }
          }

          // Elastic bounce conserving momentum and kinetic energy
          const impulse = -(2 * vn) / (1 / p1.m + 1 / p2.m);
          p1.vx -= (impulse / p1.m) * nx;
          p1.vy -= (impulse / p1.m) * ny;
          p2.vx += (impulse / p2.m) * nx;
          p2.vy += (impulse / p2.m) * ny;
        }
      }

      if (toRemove.size) {
        const next = [];
        for (let i = 0; i < n; i++) if (!toRemove.has(i)) next.push(particles[i]);
        for (const p of created) next.push(p);
        particles = next;
      }

      // Gentle Berendsen thermostat so remaining reactants stay accurately at tempK
      if (particles.length > 0) {
        let ke = 0;
        for (const p of particles) ke += 0.5 * p.m * (p.vx * p.vx + p.vy * p.vy);
        const targetKE = particles.length * K_SCALE * R_GAS * tempK;
        const lam = Math.sqrt(clamp(1 + (dt / 0.4) * (targetKE / Math.max(ke, 1e-6) - 1), 0.94, 1.06));
        for (const p of particles) { p.vx *= lam; p.vy *= lam; }
      }

      // Advance visual reaction flashes
      for (let i = flashes.length - 1; i >= 0; i--) {
        flashes[i].age += dt;
        if (flashes[i].age > 0.45) flashes.splice(i, 1);
      }
    }

    // Controls
    const tempSlider = lab.slider({
      label: 'Temperature',
      min: 200,
      max: 600,
      step: 5,
      value: tempK,
      format: (v) => `${Math.round(v - 273)} °C (${Math.round(v)} K)`,
      onInput: (v) => {
        rescaleTemperature(tempK, v);
        tempK = v;
        updateReadouts();
      },
    });

    lab.slider({
      label: 'Concentration',
      min: 12,
      max: 60,
      step: 2,
      value: pairs,
      digits: 0,
      format: (v) => `${Math.round(v)} pairs`,
      onInput: (v) => adjustConcentration(Math.round(v)),
    });

    lab.toggle({
      label: 'Add catalyst (lowers barrier)',
      value: false,
      onChange: (v) => {
        catalyst = v;
        updateReadouts();
      },
    });

    let running = true;
    let pauseBtn = null;
    const btns = lab.buttons([
      {
        label: 'Pause',
        onClick: (b) => {
          running = !running;
          b.textContent = running ? 'Pause' : 'Resume';
        },
      },
      {
        label: 'Reset reactants',
        kind: 'primary',
        onClick: () => {
          running = true;
          if (pauseBtn) pauseBtn.textContent = 'Pause';
          resetSimulation(true);
        },
      },
    ]);
    pauseBtn = btns[0];
    void tempSlider;

    const out = lab.readouts([
      { key: 'ea', label: 'Energy barrier (Eₐ)' },
      { key: 'frac', label: 'Hits hard enough' },
      { key: 'prod', label: 'Product made' },
      { key: 'rate', label: 'Reaction rate' },
    ]);

    lab.caption('Orange (A) and blue (B) particles join into paired product (AB) only when they collide harder than the energy barrier.');

    function updateReadouts() {
      const ea = currentEa();
      const frac = reactiveFrac(tempK, ea) * 100;
      const { ab } = countTypes();
      const pct = totalInitialPairs > 0 ? Math.round((ab / totalInitialPairs) * 100) : 0;
      while (recentTimes.length && simTime - recentTimes[0] > 4.0) recentTimes.shift();
      const rate = recentTimes.length / Math.max(1.5, Math.min(4.0, simTime || 1.5));

      out.set('ea', `${fmt(ea, 1, 'kJ/mol')}${catalyst ? ' (catalyst)' : ''}`);
      out.set('frac', frac < 1 ? `${fmt(frac, 2)} %` : `${fmt(frac, 1)} %`);
      out.set('prod', `${ab} / ${totalInitialPairs} (${pct} %)`);
      out.set('rate', `${fmt(rate, 2, '/s')}`);
    }

    function drawSpeedChart(ctx, x, y, w, h, c) {
      const ea = currentEa();
      const sig = sigmaFor(tempK);
      const va = Math.sqrt(2 * K_SCALE * ea);
      const vMax = 18.5;
      const yMax = 0.24;

      label(ctx, 'Particle speeds (shaded = fast enough)', x, y - 5, { color: c.muted, size: 11, weight: 600 });

      const mx = (v) => x + clamp(v / vMax, 0, 1) * w;
      const my = (p) => y + h - clamp(p / yMax, 0, 1) * h;
      const pdf = (v) => (v / (sig * sig)) * Math.exp(-(v * v) / (2 * sig * sig));

      // Shaded tail above activation threshold v_a
      ctx.save();
      ctx.beginPath();
      const steps = 64;
      const startV = Math.min(va, vMax);
      ctx.moveTo(mx(startV), my(0));
      for (let i = 0; i <= steps; i++) {
        const v = startV + ((vMax - startV) * i) / steps;
        ctx.lineTo(mx(v), my(pdf(v)));
      }
      ctx.lineTo(mx(vMax), my(0));
      ctx.closePath();
      ctx.fillStyle = catalyst ? c.good : c.hot;
      ctx.globalAlpha = 0.26;
      ctx.fill();
      ctx.restore();

      // Faint live histogram of reactant speeds in the box
      const bins = 18;
      const binW = vMax / bins;
      const hist = new Float64Array(bins);
      let reactCount = 0;
      for (const p of particles) {
        if (p.type === 'AB') continue;
        const sp = Math.hypot(p.vx, p.vy);
        if (sp >= vMax) continue;
        const bi = Math.floor(sp / binW);
        hist[bi]++;
        reactCount++;
      }
      if (reactCount > 0) {
        ctx.save();
        ctx.fillStyle = c.muted;
        ctx.globalAlpha = 0.16;
        for (let i = 0; i < bins; i++) {
          const density = hist[i] / (reactCount * binW);
          const bx = mx(i * binW);
          const bw = Math.max(1, mx((i + 1) * binW) - bx - 1);
          const by = my(density);
          ctx.fillRect(bx, by, bw, y + h - by);
        }
        ctx.restore();
      }

      // Curve + axes
      const curvePts = [];
      for (let i = 0; i <= 70; i++) {
        const v = (vMax * i) / 70;
        curvePts.push([v, pdf(v)]);
      }
      plot(ctx, {
        x, y, w, h,
        xmin: 0, xmax: vMax, ymin: 0, ymax: yMax,
        series: [{ data: curvePts, color: c.ink, width: 1.8 }],
        xlabel: 'speed',
        c,
        grid: 3,
      });

      // Vertical dashed threshold line for E_a
      const tx = mx(va);
      ctx.save();
      ctx.strokeStyle = catalyst ? c.good : c.hot;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(tx, y); ctx.lineTo(tx, y + h); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      const eaLabel = catalyst ? 'lower barrier' : 'barrier';
      label(ctx, eaLabel, clamp(tx + 4, x + 4, x + w - 74), y + 12, {
        color: catalyst ? c.good : c.hot,
        size: 11,
        weight: 700,
      });
    }

    function drawProductChart(ctx, x, y, w, h, c) {
      label(ctx, 'Product made over time', x, y - 5, { color: c.muted, size: 11, weight: 600 });
      const xmax = Math.max(15, simTime, prevHistory.length ? prevHistory[prevHistory.length - 1][0] : 0);
      const series = [];
      if (prevHistory.length > 1) {
        series.push({ data: prevHistory, color: c.faint, width: 1.4, dash: [4, 4] });
      }
      series.push({ data: history, color: c.good, width: 2 });
      plot(ctx, {
        x, y, w, h,
        xmin: 0, xmax, ymin: 0, ymax: 100,
        series,
        xlabel: 'time (s)',
        ylabel: '% made',
        c,
        grid: 3,
      });
    }

    function drawBox(ctx, bx, by, bw, bh, c) {
      const s = Math.min(bw / LX, bh / LY);
      const ox = bx + (bw - LX * s) / 2;
      const oy = by + (bh - LY * s) / 2;
      const boxW = LX * s;
      const boxH = LY * s;

      // Box frame
      ctx.fillStyle = c.paper;
      ctx.fillRect(ox, oy, boxW, boxH);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(ox + 0.5, oy + 0.5, boxW, boxH);

      // Subtle catalyst surface bar at bottom when catalyst is on
      if (catalyst) {
        ctx.save();
        ctx.fillStyle = c.good;
        ctx.globalAlpha = 0.14;
        ctx.fillRect(ox + 1, oy + boxH - 6, boxW - 2, 5);
        ctx.restore();
      }

      label(ctx, `Reaction box · ${Math.round(tempK - 273)} °C (${Math.round(tempK)} K)`, ox, oy - 5, { color: c.muted, size: 11, weight: 600 });

      // Reaction flashes
      for (const fl of flashes) {
        const fx = ox + fl.x * s;
        const fy = oy + fl.y * s;
        const progress = fl.age / 0.45;
        ctx.save();
        ctx.strokeStyle = c.good;
        ctx.globalAlpha = Math.max(0, 1 - progress);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(fx, fy, (0.4 + progress * 1.1) * s, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }

      // Particles
      for (const p of particles) {
        const px = ox + p.x * s;
        const py = oy + p.y * s;
        if (p.type === 'A') {
          ctx.beginPath();
          ctx.arc(px, py, p.r * s, 0, TAU);
          ctx.fillStyle = c.accent;
          ctx.fill();
        } else if (p.type === 'B') {
          ctx.beginPath();
          ctx.arc(px, py, p.r * s, 0, TAU);
          ctx.fillStyle = c.cold;
          ctx.fill();
        } else {
          // Product dimer AB: bonded orange + blue pair with crisp good outline
          const off = 0.24 * s;
          const dx = Math.cos(p.angle) * off;
          const dy = Math.sin(p.angle) * off;
          const dr = 0.28 * s;
          ctx.beginPath();
          ctx.arc(px, py, p.r * s, 0, TAU);
          ctx.strokeStyle = c.good;
          ctx.lineWidth = 1.3;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(px - dx, py - dy, dr, 0, TAU);
          ctx.fillStyle = c.accent;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(px + dx, py + dy, dr, 0, TAU);
          ctx.fillStyle = c.cold;
          ctx.fill();
        }
      }

      // Compact inline legend below vessel
      const ly = oy + boxH + 14;
      let lx = ox;
      const items = [
        { col: c.accent, text: 'A' },
        { col: c.cold, text: 'B' },
        { col: c.good, text: 'AB (product)' },
      ];
      for (const it of items) {
        ctx.beginPath();
        ctx.arc(lx + 4, ly - 3, 3.5, 0, TAU);
        ctx.fillStyle = it.col;
        ctx.fill();
        label(ctx, it.text, lx + 11, ly, { color: c.muted, size: 11 });
        lx += it.text.length * 6.5 + 22;
      }
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const pad = 12;
      const stacked = w < 520;

      if (stacked) {
        const boxH = Math.max(145, h * 0.50);
        drawBox(ctx, pad, pad + 12, w - pad * 2, boxH - 22, c);
        const chartY = pad + boxH + 22;
        const chartH = Math.max(85, h - chartY - 22);
        const colW = (w - pad * 2 - 14) / 2;
        drawSpeedChart(ctx, pad, chartY, colW, chartH, c);
        drawProductChart(ctx, pad + colW + 14, chartY, colW, chartH, c);
      } else {
        const gap = 18;
        const leftW = Math.round((w - pad * 2 - gap) * 0.56);
        const rightX = pad + leftW + gap;
        const rightW = w - rightX - pad;

        drawBox(ctx, pad, pad + 14, leftW, h - pad * 2 - 32, c);

        const chartGap = 32;
        const topH = Math.round((h - pad * 2 - 20 - chartGap) * 0.52);
        const botY = pad + 14 + topH + chartGap;
        const botH = h - botY - 22;

        drawSpeedChart(ctx, rightX, pad + 14, rightW, topH, c);
        drawProductChart(ctx, rightX, botY, rightW, botH, c);
      }
    }

    resetSimulation(false);
    let sampleAcc = 0;
    let frame = 0;

    lab.loop((dt) => {
      if (running) {
        const simStep = (lab.reducedMotion ? dt * 0.8 : dt * 2.1);
        const sub = 4;
        const hdt = simStep / sub;
        for (let k = 0; k < sub; k++) {
          stepPhysics(hdt);
          simTime += hdt;
        }
        sampleAcc += simStep;
        if (sampleAcc >= 0.12) {
          sampleAcc = 0;
          const { ab } = countTypes();
          const pct = totalInitialPairs > 0 ? (ab / totalInitialPairs) * 100 : 0;
          history.push([simTime, pct]);
          if (history.length > 400) history.shift();
        }
      }
      draw();
      if (frame++ % 8 === 0) updateReadouts();
    });
  },
};
