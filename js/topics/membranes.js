import { clamp, fmt, label, arrow, TAU } from '../kit.js';

export default {
  id: 'membranes',
  title: 'Diffusion, osmosis and membranes',
  field: 'biology',
  simple: [
    'Molecules in liquids and gases jiggle at random, so crowded particles naturally spread into less crowded space.',
    'A cell’s thin outer skin lets water slip through while blocking salt, so water flows toward the saltier side.',
    'This explains why wilted salad crisps up in cold water, why hospital drips contain salt, and why seawater dehydrates you.',
  ],
  sections: [
    {
      title: 'Why molecules spread out on their own',
      body: `<p>Drop a dot of ink into a glass of still water and it slowly clouds the whole glass with no one stirring. No force pushes the ink outward. Every molecule in a liquid or gas is constantly jiggling and colliding at random.</p>
      <p>Where ink molecules are crowded, more happen to wander out than wander back. That net drift from high concentration to low concentration is <span class="term" data-def="The natural spreading of molecules from where they are crowded to where they are less crowded, driven by random motion.">diffusion</span>.</p>
      <p>Diffusion never actually stops. Once the ink is spread evenly, molecules still bounce around as fast as ever. Equal numbers cross any boundary in both directions, so there is no further net change.</p>`,
    },
    {
      title: 'A cell’s selective skin',
      body: `<p>Every living cell wraps itself in a <span class="term" data-def="The thin, flexible outer skin around a cell that controls what enters and leaves.">plasma membrane</span>. It is a double sheet of <span class="term" data-def="A membrane-building molecule with a water-loving head and two oily, water-fearing tails.">phospholipids</span> — molecules with a water-loving head facing outward and two oily, water-fearing tails tucked inside.</p>
      <p>That oily core makes the membrane <span class="term" data-def="Allowing some small molecules, such as water, to pass through while blocking larger or electrically charged ones.">semi-permeable</span>. Small, uncharged molecules such as oxygen and carbon dioxide slip straight through. Water crosses rapidly through specialised protein pores called <span class="term" data-def="Special protein pores in a cell membrane that let water molecules pass through rapidly.">aquaporins</span>.</p>
      <p>Larger dissolved solutes and electrically charged salt particles, wrapped in sticky coats of water, are blocked. They can only cross when a dedicated protein channel escorts them.</p>`,
    },
    {
      title: 'Why seawater dehydrates you',
      body: `<p>When a semi-permeable membrane separates two fluids of different saltiness, salt cannot cross to balance the two sides. Water moves instead. <span class="term" data-def="The net flow of water across a semi-permeable membrane toward the side with more dissolved salt or other solutes.">Osmosis</span> is the net diffusion of water toward the saltier side, where free water molecules are less crowded.</p>
      <p>In an open tank like the lab above, water keeps crossing into the saltier side. The net flow stops only when the rising column of water pushes back hard enough to match the pull. Water molecules still cross both ways, in equal numbers.</p>
      <p>Your red blood cells hold about 0.9 % dissolved salt and solutes inside. Put a cell into three different fluids and osmosis controls its fate:</p>
      <ul>
        <li><strong>Fresher than 0.9 % (<span class="term" data-def="A fluid with less dissolved salt than the inside of a cell, causing water to rush in.">hypotonic</span>)</strong> — water rushes into the cell; it swells and can burst.</li>
        <li><strong>About 0.9 % salt (<span class="term" data-def="A fluid with the same salt level as the inside of a cell, so water crosses equally both ways.">isotonic</span>)</strong> — water crosses equally both ways, keeping the healthy dimpled disc shape. Hospital intravenous saline is mixed to 0.9 % for this reason.</li>
        <li><strong>Saltier than 0.9 % (<span class="term" data-def="A fluid with more dissolved salt than the inside of a cell, pulling water out so the cell shrivels.">hypertonic</span>)</strong> — water leaves the cell and it shrivels. Seawater is about 3.5 % salt, nearly four times saltier than blood. Drinking it pulls water out of your cells and forces your kidneys to spend even more water excreting the extra salt.</li>
      </ul>`,
    },
    {
      title: 'Pumping molecules uphill',
      body: `<p>Diffusion and osmosis are passive: molecules drift from high to low concentration for free. Sometimes a cell needs to push particles uphill, from low concentration to high.</p>
      <p>To do that, cells use <span class="term" data-def="Moving molecules across a membrane from low to high concentration using cellular energy.">active transport</span> powered by cell energy. Protein pumps in animal membranes push sodium out and pull potassium in. That pumping builds the charge difference that nerve and muscle cells rely on.</p>`,
    },
    {
      title: 'Ions, bursting and the sodium–potassium pump',
      deeper: true,
      body: `<p>Dissolved salt splits into electrically charged ions (Na<sup>+</sup> and Cl<sup>−</sup>), each surrounded by water molecules that keep it out of the oily membrane core. When a red blood cell swells past its limit in a hypotonic solution and bursts, biologists call that rupture <em>lysis</em>.</p>
      <p>The main engine of active transport in animal membranes is the <span class="term" data-def="A membrane protein pump that uses one ATP molecule to push three sodium ions out and two potassium ions in.">sodium–potassium pump</span>. It burns one ATP molecule per cycle to pump three sodium ions out and two potassium ions in against their concentration gradients.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Osmosis was noticed long before membranes were understood. In 1748 the French physicist Jean-Antoine Nollet sealed a pig’s bladder filled with wine spirit and submerged it in water; the bladder swelled until it burst because water entered faster than alcohol could leave.</p>
      <p>In 1877 the German botanist Wilhelm Pfeffer measured osmotic pressure quantitatively with artificial membranes, and in 1887 Jacobus van ’t Hoff showed that dilute solutions obey a pressure law matching the ideal gas law — work that contributed to the first Nobel Prize in Chemistry in 1901.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab simulates dozens of molecules in two dimensions rather than trillions in three, and speeds up water flow so you can watch equilibrium form in seconds. Real cell membranes are densely studded with transport proteins, receptors and cholesterol rather than uniform pores. In the red blood cell mode, the cell’s internal protein scaffolding is simplified to a smooth elastic shell with a fixed swelling limit rather than modelling individual lipid bonds tearing.</p>`,
    },
  ],
  everyday: [
    'Hospital drips use 0.9 % saline so red blood cells neither swell nor shrivel when fluid enters a vein.',
    'Wilted salad leaves crisp up again in cold fresh water as osmosis refills their cells.',
    'Sprinkling salt on sliced aubergine or cucumber draws water out onto the surface within minutes.',
    'Drinking seawater (about 3.5 % salt) leaves a castaway more dehydrated than drinking nothing at all.',
  ],
  misconception: {
    wrong: 'At equilibrium, water molecules stop crossing the membrane.',
    right: 'Water molecules never stop moving. At equilibrium, just as many water molecules cross from left to right each second as from right to left, so the net change is zero.',
  },
  relation: {
    formula: '<i>Π</i> = <i>cRT</i>',
    meaning: 'For a dilute solution, the osmotic pressure Π is proportional to the solute particle concentration c, the gas constant R and the absolute temperature T.',
  },
  tryThis: [
    'Watch the two tanks settle: blue water molecules cross the pores toward the saltier right side, pushing its level higher.',
    'Click “Blood match (0.9%)” so both sides match. Water still crosses both ways, and the two levels settle even.',
    'Switch View to “Red blood cell” and click “Seawater (3.5%)”. Water leaves the 0.9 % cell and it shrivels.',
    'Click “Fresh water (0%)” to watch the cell swell toward bursting, then click “Blood match (0.9%)” to restore its normal disc shape.',
  ],
  predict: {
    question: 'A red blood cell holds about 0.9 % salt. You drop it into seawater, which is about 3.5 % salt. What happens to the cell?',
    options: ['It swells as salt soaks into it', 'It shrivels as water flows out of it', 'It stays the same, since salt cannot get in'],
    answer: 1,
    check: 'Switch View to “Red blood cell”, then click “Seawater (3.5%)” and watch the cell and “Result”.',
    explain: 'Salt cannot cross the membrane, but water can. Water moves toward the saltier side, so it flows out of the cell into the seawater and the cell shrivels. That is why drinking seawater dehydrates you.',
  },
  quiz: [
    {
      q: 'You drop ink into a glass of still water. Nobody stirs it, yet the colour spreads through the whole glass. Why?',
      options: ['The water pushes the ink outward', 'Ink molecules repel each other and fly apart', 'Random jiggling carries more ink out than back'],
      answer: 2,
      why: 'Every molecule jiggles and collides at random. Where ink is crowded, more molecules happen to wander out than wander back. No force pushes it; this net drift is diffusion.',
    },
    {
      q: 'A castaway is very thirsty. Why is drinking seawater worse than drinking nothing at all?',
      options: ['Its salt pulls water out of the body’s cells', 'Its salt soaks into cells and makes them burst', 'Its germs cause sickness that drains water'],
      answer: 0,
      why: 'Seawater is nearly four times saltier than blood. Water leaves your cells toward the saltier fluid, and your kidneys must spend even more water to get rid of the extra salt.',
    },
    {
      q: 'Why do hospital drips use water with 0.9 % salt instead of pure water?',
      options: ['The salt stops germs growing in the bag', 'Pure water would make blood cells swell and burst', 'Salt makes the fluid flow more easily into veins'],
      answer: 1,
      why: 'Blood cells hold about 0.9 % salt and solutes. Pure water is fresher, so water would rush into the cells until they swell and can burst. A 0.9 % drip lets water cross equally both ways.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 5 — Structure and Function of Plasma Membranes', url: 'https://openstax.org/books/biology-2e/pages/5-introduction' },
    { title: 'OpenStax Biology 2e, ch. 41 — Osmotic Regulation and Excretion', url: 'https://openstax.org/books/biology-2e/pages/41-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 11 — Solutions and Colloids', url: 'https://openstax.org/books/chemistry-2e/pages/11-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 320,
      maxHeight: 540,
      label: 'Interactive osmosis simulator with a two-chamber semi-permeable membrane mode and a red blood cell tonicity mode',
    });

    const rand = lab.rng(31);
    let mode = 'chamber'; // 'chamber' | 'cell'
    let leftSalt = 0.2;   // % salt (Left chamber OR Outside cell)
    let rightSalt = 2.0;  // % salt (Right chamber OR Inside cell)

    // Continuous physical state
    let hR = 1.0;         // right column height in [0.45, 1.55], hL = 2 - hR
    let netFlux = 0;      // >0 means Left -> Right (or Outside -> Inside)
    let cellVol = 1.0;    // relative cell volume in [0.50, 1.58]
    let animT = 0;

    // Chamber water particles (84 total, normalised coordinates in each chamber)
    const N_WATER = 84;
    const waters = Array.from({ length: N_WATER }, (_, i) => ({
      side: i < N_WATER / 2 ? 0 : 1,
      u: rand.range(0.08, 0.92),
      v: rand.range(0.08, 0.92),
      vx: rand.range(-0.45, 0.45),
      vy: rand.range(-0.45, 0.45),
    }));

    // Solute pools (32 max per side; active count depends on salt %)
    const MAX_SOL = 32;
    const makeSolutes = () => Array.from({ length: MAX_SOL }, () => ({
      u: rand.range(0.1, 0.9),
      v: rand.range(0.1, 0.9),
      vx: rand.range(-0.22, 0.22),
      vy: rand.range(-0.22, 0.22),
    }));
    const leftSol = makeSolutes();
    const rightSol = makeSolutes();

    // Ambient particles for cell mode
    const cellWater = Array.from({ length: 48 }, () => ({
      a: rand.range(0, TAU),
      r: rand.range(0.15, 0.96),
      va: rand.range(-0.5, 0.5),
      vr: rand.range(-0.18, 0.18),
    }));

    function updateSliderLabels() {
      const lLab = leftCtl.el.querySelector('label');
      const rLab = rightCtl.el.querySelector('label');
      if (mode === 'chamber') {
        lLab.textContent = 'Left tank salt';
        rLab.textContent = 'Right tank salt';
      } else {
        lLab.textContent = 'Outside fluid salt';
        rLab.textContent = 'Inside cell salt';
      }
    }

    lab.choice({
      label: 'View',
      options: [
        { value: 'chamber', label: 'Two tanks' },
        { value: 'cell', label: 'Red blood cell' },
      ],
      value: mode,
      onChange: (v) => {
        mode = v;
        updateSliderLabels();
        if (mode === 'cell') {
          // Default to realistic blood interior (0.9 %) and seawater or current outside
          rightCtl.set(0.9);
          cellVol = 1.0;
        }
        syncReadouts();
        draw();
      },
    });

    const leftCtl = lab.slider({
      label: 'Left tank salt',
      min: 0,
      max: 4.0,
      step: 0.1,
      value: leftSalt,
      unit: '%',
      digits: 1,
      onInput: (v) => { leftSalt = v; syncReadouts(); },
    });

    const rightCtl = lab.slider({
      label: 'Right tank salt',
      min: 0,
      max: 4.0,
      step: 0.1,
      value: rightSalt,
      unit: '%',
      digits: 1,
      onInput: (v) => { rightSalt = v; syncReadouts(); },
    });

    lab.buttons([
      {
        label: 'Fresh water (0%)',
        onClick: () => { leftCtl.set(0.0); rightCtl.set(0.9); },
      },
      {
        label: 'Blood match (0.9%)',
        onClick: () => { leftCtl.set(0.9); rightCtl.set(0.9); },
      },
      {
        label: 'Seawater (3.5%)',
        onClick: () => { leftCtl.set(3.5); rightCtl.set(0.9); },
      },
      {
        label: 'Reset',
        kind: 'primary',
        onClick: () => {
          if (mode === 'chamber') {
            leftCtl.set(0.2); rightCtl.set(2.0); hR = 1.0;
          } else {
            leftCtl.set(0.9); rightCtl.set(0.9); cellVol = 1.0;
          }
          syncReadouts();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'state', label: 'Condition' },
      { key: 'flow', label: 'Net water flow' },
      { key: 'conc', label: 'Salt levels' },
      { key: 'metric', label: 'Result' },
    ]);

    const cap = lab.caption('Small blue water molecules cross the pores freely; larger orange salt particles cannot pass.');

    function syncReadouts() {
      if (mode === 'chamber') {
        const hL = 2 - hR;
        const cL = leftSalt / hL;
        const cR = rightSalt / hR;
        const diff = cR - cL;
        out.set('conc', `L ${leftSalt.toFixed(1)}% / R ${rightSalt.toFixed(1)}%`);
        if (Math.abs(leftSalt - rightSalt) < 0.05) {
          out.set('state', 'Equal salt');
        } else {
          out.set('state', rightSalt > leftSalt ? 'Right side saltier' : 'Left side saltier');
        }
        if (Math.abs(netFlux) < 0.025) {
          out.set('flow', 'Balanced both ways');
        } else {
          out.set('flow', netFlux > 0 ? 'Left → Right' : 'Right → Left');
        }
        const pct = Math.round((hR - hL) * 50);
        out.set('metric', pct === 0 ? 'Equal levels' : pct > 0 ? `Right +${pct}% higher` : `Left +${-pct}% higher`);
        if (Math.abs(diff) < 0.05 && Math.abs(hR - 1) < 0.02) {
          cap.set('Both tanks hold the same salt concentration, so water crosses equally both ways and the levels match.');
        } else if (Math.abs(netFlux) < 0.025) {
          cap.set('Balanced: the taller water column pushes back hard enough to match the pull from the extra salt.');
        } else {
          cap.set('Small blue water molecules cross the membrane toward the saltier side, raising its water level.');
        }
      } else {
        const cIn = rightSalt / cellVol;
        out.set('conc', `Out ${leftSalt.toFixed(1)}% / In ${rightSalt.toFixed(1)}%`);
        if (cellVol > 1.46) {
          out.set('state', 'Fresher outside · bursting risk');
        } else if (leftSalt < rightSalt - 0.08) {
          out.set('state', 'Fresher outside (hypotonic)');
        } else if (leftSalt > rightSalt + 0.08) {
          out.set('state', 'Saltier outside (hypertonic)');
        } else {
          out.set('state', 'Balanced (isotonic)');
        }
        if (Math.abs(cIn - leftSalt) < 0.06 && Math.abs(netFlux) < 0.04) {
          out.set('flow', 'Equal in & out');
        } else {
          out.set('flow', netFlux > 0 ? 'Into cell' : 'Out of cell');
        }
        const pctVol = Math.round(cellVol * 100);
        const shapeTxt = cellVol > 1.46 ? 'bursting risk' : cellVol > 1.12 ? 'swollen' : cellVol < 0.82 ? 'shrivelled' : 'normal disc';
        out.set('metric', `${pctVol}% size (${shapeTxt})`);
        if (cellVol > 1.46) {
          cap.set('Fresh water rushes into the saltier red blood cell until its thin membrane stretches toward bursting.');
        } else if (leftSalt > rightSalt + 0.08) {
          cap.set('Outside fluid is saltier: water leaves the cell by osmosis and the cell shrivels.');
        } else if (leftSalt < rightSalt - 0.08) {
          cap.set('Outside fluid is fresher: water enters the cell by osmosis and makes it swell.');
        } else {
          cap.set('Balanced (0.9% matches blood): water enters and leaves at the same rate, keeping the healthy dimpled disc.');
        }
      }
    }

    // Click either chamber in chamber mode to add a pinch of salt (+0.5 %)
    lab.on(view.el, 'click', (e) => {
      if (mode !== 'chamber') return;
      const pt = view.point(e);
      if (pt.x < view.w / 2) leftCtl.set(clamp(Math.round((leftSalt + 0.5) * 10) / 10, 0, 4.0));
      else rightCtl.set(clamp(Math.round((rightSalt + 0.5) * 10) / 10, 0, 4.0));
    });

    function stepPhysics(dt) {
      animT += dt;
      if (mode === 'chamber') {
        const hL = 2 - hR;
        const cL = leftSalt / hL;
        const cR = rightSalt / hR;
        // Osmotic pull proportional to concentration difference minus hydrostatic restoring pressure
        netFlux = 0.28 * (cR - cL) - 1.15 * (hR - hL);
        hR = clamp(hR + netFlux * dt * 1.4, 0.48, 1.52);

        // Move water molecules and cross pores when hitting membrane
        if (!lab.reducedMotion) {
          const targetRightCount = Math.round((hR / 2) * N_WATER);
          let rightCount = 0;
          for (const p of waters) if (p.side === 1) rightCount++;

          for (const p of waters) {
            p.u += p.vx * dt;
            p.v += p.vy * dt;
            if (p.v < 0.05) { p.v = 0.05; p.vy = Math.abs(p.vy); }
            if (p.v > 0.95) { p.v = 0.95; p.vy = -Math.abs(p.vy); }

            // Outer walls
            if (p.side === 0 && p.u < 0.04) { p.u = 0.04; p.vx = Math.abs(p.vx); }
            if (p.side === 1 && p.u > 0.96) { p.u = 0.96; p.vx = -Math.abs(p.vx); }

            // Central semi-permeable membrane at u = 1 (left) and u = 0 (right)
            if (p.side === 0 && p.u > 0.96) {
              const needRight = rightCount < targetRightCount;
              const prob = needRight ? 0.85 : 0.28;
              if (rand() < prob) {
                p.side = 1;
                p.u = 0.04;
                p.vx = Math.abs(p.vx);
                rightCount++;
              } else {
                p.u = 0.96;
                p.vx = -Math.abs(p.vx);
              }
            } else if (p.side === 1 && p.u < 0.04) {
              const needLeft = rightCount > targetRightCount;
              const prob = needLeft ? 0.85 : 0.28;
              if (rand() < prob) {
                p.side = 0;
                p.u = 0.96;
                p.vx = -Math.abs(p.vx);
                rightCount--;
              } else {
                p.u = 0.04;
                p.vx = Math.abs(p.vx);
              }
            }
          }

          // Move solute particles — they ALWAYS bounce off the membrane!
          for (const list of [leftSol, rightSol]) {
            for (const s of list) {
              s.u += s.vx * dt;
              s.v += s.vy * dt;
              if (s.u < 0.07) { s.u = 0.07; s.vx = Math.abs(s.vx); }
              if (s.u > 0.93) { s.u = 0.93; s.vx = -Math.abs(s.vx); }
              if (s.v < 0.07) { s.v = 0.07; s.vy = Math.abs(s.vy); }
              if (s.v > 0.93) { s.v = 0.93; s.vy = -Math.abs(s.vy); }
            }
          }
        }
      } else {
        // Red blood cell osmotic volume balance
        const cIn = rightSalt / Math.max(cellVol, 0.45);
        // Gentle elastic wall resistance near extremes so cell stays bounded
        const elastic = cellVol > 1.25 ? (cellVol - 1.25) * 2.2 : cellVol < 0.72 ? (cellVol - 0.72) * 2.2 : 0;
        const drive = (cIn - leftSalt) - elastic;
        netFlux = drive;
        cellVol = clamp(cellVol + drive * dt * 0.45, 0.52, 1.56);

        if (!lab.reducedMotion) {
          for (const p of cellWater) {
            p.a += p.va * dt;
            p.r += p.vr * dt;
            if (p.r < 0.14 || p.r > 0.96) { p.vr = -p.vr; p.r = clamp(p.r, 0.14, 0.96); }
          }
        }
      }
    }

    function drawChamber(ctx, w, h, c) {
      const compact = w < 430;
      const padX = clamp(w * 0.10, 32, 48);
      const topY = 44;
      const botY = h - 42;
      const tankW = w - padX * 2;
      const tankH = botY - topY;
      const midX = w / 2;
      const memW = 10;

      // Top title & legend
      label(ctx, 'Semi-permeable membrane', padX, 20, { color: c.ink, size: 13, weight: 700 });
      label(ctx, compact ? 'Water passes · Salt blocked' : 'Blue = water (passes pores) · Orange = salt (blocked)', w - padX, 20, {
        color: c.muted, size: 11, align: 'right',
      });

      const hL = 2 - hR;
      const baseWaterH = tankH * 0.56;
      const waterHL = baseWaterH * hL;
      const waterHR = baseWaterH * hR;
      const surfL = botY - waterHL;
      const surfR = botY - waterHR;
      const surfMid = botY - baseWaterH;

      // Water fills
      ctx.fillStyle = c.dark ? 'rgba(116,173,232,0.16)' : 'rgba(47,111,179,0.12)';
      ctx.fillRect(padX + 2, surfL, midX - memW / 2 - padX - 2, waterHL - 1);
      ctx.fillRect(midX + memW / 2, surfR, padX + tankW - (midX + memW / 2) - 2, waterHR - 1);

      // Starting equal-height dashed reference line
      ctx.save();
      ctx.strokeStyle = c.faint;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(padX + 4, surfMid + 0.5);
      ctx.lineTo(padX + tankW - 4, surfMid + 0.5);
      ctx.stroke();
      ctx.restore();

      // Water menisci
      ctx.strokeStyle = c.cold;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(padX + 2, surfL);
      ctx.lineTo(midX - memW / 2, surfL);
      ctx.moveTo(midX + memW / 2, surfR);
      ctx.lineTo(padX + tankW - 2, surfR);
      ctx.stroke();

      // Draw moving water particles
      ctx.fillStyle = c.cold;
      for (const p of waters) {
        const x0 = p.side === 0 ? padX + 5 : midX + memW / 2 + 3;
        const cw = (tankW - memW) / 2 - 8;
        const surf = p.side === 0 ? surfL : surfR;
        const wh = (p.side === 0 ? waterHL : waterHR) - 6;
        const px = x0 + p.u * cw;
        const py = surf + 4 + p.v * Math.max(10, wh);
        ctx.beginPath();
        ctx.arc(px, py, 2.7, 0, TAU);
        ctx.fill();
      }

      // Draw solute particles (too large for membrane pores)
      const nSolL = Math.round((leftSalt / 4.0) * MAX_SOL);
      const nSolR = Math.round((rightSalt / 4.0) * MAX_SOL);
      const drawSolList = (list, count, x0, cw, surf, wh) => {
        for (let i = 0; i < count; i++) {
          const s = list[i];
          const px = x0 + s.u * cw;
          const py = surf + 6 + s.v * Math.max(10, wh - 12);
          ctx.fillStyle = c.hot;
          ctx.beginPath();
          ctx.arc(px, py, 5.2, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = c.panel;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      };
      drawSolList(leftSol, nSolL, padX + 8, (tankW - memW) / 2 - 14, surfL, waterHL);
      drawSolList(rightSol, nSolR, midX + memW / 2 + 6, (tankW - memW) / 2 - 14, surfR, waterHR);

      // Semi-permeable membrane (bilayer segments with visible small pores)
      const pores = 5;
      const segCount = pores + 1;
      const poreGap = 7;
      const segH = (tankH - pores * poreGap) / segCount;
      ctx.fillStyle = c.accent;
      for (let i = 0; i < segCount; i++) {
        const sy = topY + i * (segH + poreGap);
        ctx.fillRect(midX - memW / 2, sy, memW, segH);
      }

      // Outer glass tank
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(padX, topY);
      ctx.lineTo(padX, botY);
      ctx.lineTo(padX + tankW, botY);
      ctx.lineTo(padX + tankW, topY);
      ctx.stroke();

      // Net water flow arrow across membrane
      const flowY = topY + 20;
      if (Math.abs(netFlux) >= 0.025) {
        const dir = netFlux > 0 ? 1 : -1;
        arrow(ctx, midX - 28 * dir, flowY, midX + 28 * dir, flowY, {
          color: c.cold, width: 2.4, head: 8,
        });
        label(ctx, 'Net water flow', midX, flowY - 8, {
          color: c.cold, size: 11, align: 'center', weight: 700,
        });
      } else {
        label(ctx, 'Balanced both ways (⇄)', midX, flowY - 2, {
          color: c.good, size: 11, align: 'center', weight: 600,
        });
      }

      // Height difference indicator when levels differ noticeably
      if (Math.abs(surfL - surfR) > 8) {
        const highRight = surfR < surfL;
        const bx = highRight ? padX + tankW + 8 : padX - 8;
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(bx, surfL);
        ctx.lineTo(bx, surfR);
        ctx.moveTo(bx - 4, surfL);
        ctx.lineTo(bx + 4, surfL);
        ctx.moveTo(bx - 4, surfR);
        ctx.lineTo(bx + 4, surfR);
        ctx.stroke();
        const gapPct = Math.abs(Math.round((hR - hL) * 50));
        label(ctx, compact ? `+${gapPct}%` : `Higher`, bx + (highRight ? 5 : -5), (surfL + surfR) / 2 + 4, {
          color: c.accent, size: 11, align: highRight ? 'left' : 'right', weight: 600,
        });
      }

      // Chamber labels under tank
      const leftCx = padX + (tankW - memW) * 0.25;
      const rightCx = padX + tankW - (tankW - memW) * 0.25;
      label(ctx, `Left · ${leftSalt.toFixed(1)} % salt`, leftCx, botY + 17, {
        color: c.ink, size: 12, align: 'center', weight: 600,
      });
      label(ctx, `Right · ${rightSalt.toFixed(1)} % salt`, rightCx, botY + 17, {
        color: c.ink, size: 12, align: 'center', weight: 600,
      });
      label(ctx, 'Click either chamber to add +0.5 % salt', w / 2, h - 8, {
        color: c.muted, size: 11, align: 'center',
      });
    }

    function drawCellMode(ctx, w, h, c) {
      const compact = w < 430;
      const cx = w / 2;
      const cy = h * 0.52;
      const baseR = clamp(Math.min(w * 0.20, h * 0.25), 42, 76);

      // Soft extracellular fluid background
      const saltFrac = clamp(leftSalt / 4.0, 0, 1);
      ctx.fillStyle = c.dark
        ? `rgba(116, 173, 232, ${0.07 + saltFrac * 0.08})`
        : `rgba(47, 111, 179, ${0.05 + saltFrac * 0.09})`;
      ctx.fillRect(10, 34, w - 20, h - 68);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(10.5, 34.5, w - 21, h - 69);

      // Header
      label(ctx, 'Red blood cell in salt solution', 14, 21, { color: c.ink, size: 13, weight: 700 });
      const regime = cellVol > 1.46
        ? 'Fresher outside · bursting'
        : leftSalt < rightSalt - 0.08
          ? 'Fresher outside (swelling)'
          : leftSalt > rightSalt + 0.08
            ? 'Saltier outside (shrivelling)'
            : 'Balanced (0.9% blood match)';
      const regCol = cellVol > 1.46 ? c.bad : Math.abs(leftSalt - rightSalt) <= 0.08 ? c.good : c.accent;
      label(ctx, regime, w - 14, 21, { color: regCol, size: 11, align: 'right', weight: 700 });

      // Extracellular water and salt dots
      const maxFieldR = Math.min(w * 0.44, h * 0.39);
      const cellR = baseR * Math.pow(cellVol, 0.55);

      for (const p of cellWater) {
        const px = cx + Math.cos(p.a) * (cellR + 14 + p.r * (maxFieldR - cellR));
        const py = cy + Math.sin(p.a) * (cellR + 10 + p.r * (maxFieldR * 0.78 - cellR * 0.7));
        if (px > 16 && px < w - 16 && py > 40 && py < h - 40) {
          ctx.fillStyle = c.cold;
          ctx.globalAlpha = 0.55;
          ctx.beginPath(); ctx.arc(px, py, 2.4, 0, TAU); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // Outside salt particles (proportional to leftSalt)
      const nOutSol = Math.round((leftSalt / 4.0) * MAX_SOL);
      for (let i = 0; i < nOutSol; i++) {
        const s = leftSol[i];
        const px = 22 + s.u * (w - 44);
        const py = 44 + s.v * (h - 88);
        if (Math.hypot(px - cx, py - cy) > cellR + 12) {
          ctx.fillStyle = c.hot;
          ctx.beginPath(); ctx.arc(px, py, 4.4, 0, TAU); ctx.fill();
        }
      }

      // Draw red blood cell shape according to cellVol:
      // < 0.85: scalloped crenated edges; ~1.0: smooth biconcave disc; > 1.25: taut swollen sphere
      const crenation = clamp((0.88 - cellVol) / 0.34, 0, 1);
      const swell = clamp((cellVol - 1.05) / 0.45, 0, 1);
      const burst = cellVol > 1.46;

      ctx.save();
      ctx.beginPath();
      const pts = 72;
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * TAU;
        const spike = crenation > 0 ? Math.sin(a * 12) * cellR * 0.14 * crenation : 0;
        const r = cellR + spike;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r * (1 - 0.12 * (1 - swell));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = c.dark ? 'rgba(240, 110, 96, 0.36)' : 'rgba(200, 64, 42, 0.26)';
      ctx.fill();
      ctx.strokeStyle = burst ? c.bad : c.hot;
      ctx.lineWidth = burst ? 2.2 : 2.6;
      if (burst) ctx.setLineDash([7, 5]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Inner biconcave dimple (visible when isotonic, fades as cell swells)
      if (swell < 0.75) {
        ctx.strokeStyle = c.hot;
        ctx.globalAlpha = (1 - swell / 0.75) * 0.5;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(cx, cy, cellR * 0.44, cellR * 0.38, 0, 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Inside salt particles (ringed outside centre label so text stays unobstructed)
      const nInSol = Math.round((rightSalt / 4.0) * 18);
      for (let i = 0; i < nInSol; i++) {
        const a = (i / Math.max(1, nInSol)) * TAU + animT * 0.15;
        const rr = cellR * (0.58 + ((i * 37) % 10) * 0.024);
        ctx.fillStyle = c.hot;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.82, 3.6, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // Water flow arrows around the cell (4 cardinal directions)
      const dirs = [0, Math.PI / 2, Math.PI, Math.PI * 1.5];
      const flowIn = leftSalt < rightSalt - 0.08;
      const flowOut = leftSalt > rightSalt + 0.08;
      for (const a of dirs) {
        const rInner = cellR - 6;
        const rOuter = cellR + (compact ? 24 : 32);
        const ix = cx + Math.cos(a) * rInner;
        const iy = cy + Math.sin(a) * rInner * 0.92;
        const ox = cx + Math.cos(a) * rOuter;
        const oy = cy + Math.sin(a) * rOuter * 0.92;
        if (flowIn) {
          arrow(ctx, ox, oy, ix, iy, { color: c.cold, width: 2.2, head: 7 });
        } else if (flowOut) {
          arrow(ctx, ix, iy, ox, oy, { color: c.cold, width: 2.2, head: 7 });
        } else {
          // Equal balanced water movement both ways
          const mx = (ix + ox) / 2, my = (iy + oy) / 2;
          arrow(ctx, mx, my, ox, oy, { color: c.good, width: 1.5, head: 5 });
          arrow(ctx, mx, my, ix, iy, { color: c.good, width: 1.5, head: 5 });
        }
      }

      // Cell label & bottom caption strip
      label(ctx, `Inside: ${rightSalt.toFixed(1)} %`, cx, cy + 4, {
        color: c.ink, size: 11, align: 'center', weight: 700, font: 'mono',
      });
      const footTxt = compact
        ? `Outside: ${leftSalt.toFixed(1)} % (blood 0.9 %, sea 3.5 %)`
        : `Outside solution: ${leftSalt.toFixed(1)} % salt (blood ≈ 0.9 %, seawater ≈ 3.5 %)`;
      label(ctx, footTxt, w / 2, h - 11, {
        color: c.muted, size: 11, align: 'center',
      });
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      if (mode === 'chamber') drawChamber(ctx, w, h, c);
      else drawCellMode(ctx, w, h, c);
    }

    view.onResize = () => draw();
    syncReadouts();
    draw();

    let frame = 0;
    lab.loop((dt) => {
      stepPhysics(dt);
      draw();
      if (frame++ % 12 === 0) syncReadouts();
    });
  },
};
