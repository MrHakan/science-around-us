import { clamp, lerp, fmt, label, arrow, plot, TAU } from '../kit.js';

// Lab model: two modes.
// 1. "Stick and slip": a rock block pulled along a rough fault by an elastic spring tied to a
//    steadily moving plate (Burridge-Knopoff single-block model). Static friction locks the block
//    until spring force overcomes it, then dynamic friction lets it snap forward (an earthquake).
// 2. "Plate boundaries": cross-sections of spreading, subduction and continental collision driven
//    by a time slider in millions of years.

export default {
  id: 'plate-tectonics',
  title: 'Moving plates: earthquakes and volcanoes',
  field: 'earth',
  simple: [
    'Earth’s outer shell is cracked into giant slabs of rock called plates that drift a few centimetres every year.',
    'Heat deep inside Earth drives this motion: cold, heavy plates sink at ocean trenches and pull the rest along.',
    'Where plates pull apart, crash together or grind past each other, rock bends and snaps, causing earthquakes, volcanoes and mountains.',
  ],
  sections: [
    {
      title: 'A cracked shell on slow-moving rock',
      body: `<p>The ground beneath your feet feels completely fixed. Over human lifetimes, it mostly is. Yet Earth’s rigid outer shell, called the <span class="term" data-def="Earth’s rigid outer shell, made of the crust and the stiff top of the mantle, broken into moving plates.">lithosphere</span>, is cracked into about a dozen large plates and many smaller ones.</p>
      <p>These plates drift at about 2 to 10 centimetres a year. That is roughly as fast as your fingernails grow. Over millions of years, that slow creep opens oceans and pushes continents together.</p>
      <p>Beneath the plates lies the <span class="term" data-def="The thick layer of hot, mostly solid rock between Earth’s crust and core that creeps very slowly.">mantle</span>. It is not a sea of molten lava. It is almost entirely solid rock that bends and creeps very slowly under huge heat and pressure.</p>
      <p>Heat deep inside Earth keeps the whole system turning. Part of that heat is left over from when Earth formed, and part comes from radioactive decay in rock. Cold, dense ocean plates sink back into the mantle at deep trenches and pull the rest of each plate behind them, while hotter mantle rock rises where plates pull apart.</p>`,
    },
    {
      title: 'Three ways plates meet',
      body: `<p>Almost all of Earth’s volcanoes, mountain belts and major earthquakes sit along the edges where plates meet. What happens depends on which way the plates move.</p>
      <ul>
        <li><strong>Pulling apart</strong> — Hot mantle rock rises into the gap, partly melts, and cools into new ocean floor. This happens along the Mid-Atlantic Ridge and rises above sea level in Iceland.</li>
        <li><strong>Crashing together</strong> — When a heavy ocean plate meets a lighter plate, the ocean plate sinks beneath it in a process called <span class="term" data-def="The sinking of a dense ocean plate beneath another plate down into the mantle.">subduction</span>. That builds deep trenches, huge earthquakes and chains of volcanoes like Japan and the Andes. When two lighter continents collide, neither sinks easily, so the rock crumples upward into high mountains like the Himalaya.</li>
        <li><strong>Sliding sideways</strong> — Two plates grind past each other along a long crack called a <span class="term" data-def="A fracture in Earth’s rock where two blocks grind and slip past each other.">fault</span>. The San Andreas Fault in California and the North and East Anatolian Faults in Turkey work this way.</li>
      </ul>`,
    },
    {
      title: 'Why the ground suddenly jumps',
      body: `<p>Take a dry wooden stick and bend it slowly. At first it bends without breaking, storing energy. Then it snaps all at once.</p>
      <p>Plates along a fault behave in much the same way. Far from the boundary, the plates keep gliding smoothly every year. Right at the fault, rough rock surfaces jam together and refuse to move.</p>
      <p>Over decades or centuries, rock near the fault bends and builds up stress. When the pull finally beats friction, the rock jumps forward in seconds and shakes the ground. Geologists call this snap-back <span class="term" data-def="The sudden spring-back of bent rock when friction along a fault finally gives way, causing an earthquake.">elastic rebound</span>.</p>
      <p>Earthquake sizes span a huge range. Each step of 1 in magnitude releases about 32 times more energy. Going up by two full steps releases about 1 000 times more energy.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1912 the German scientist Alfred Wegener noticed that continents such as South America and Africa fit together like puzzle pieces. Matching fossils and ancient rock layers also lined up across wide oceans. Wegener proposed continental drift, but many geologists doubted him because he could not show what moved the continents.</p>
      <p>The missing piece came from the ocean floor in the 1960s. Ships towing magnetometers across mid-ocean ridges found matching stripes of reversed magnetism on both sides of each ridge. As hot volcanic rock cools at a ridge, iron minerals lock in the direction of Earth’s magnetic field. Because the field reverses over geological time, symmetrical stripes proved that new seafloor forms at ridges and spreads outward.</p>
      <p>Today, GPS stations track plate speeds directly to the millimetre, and seismic networks map active faults in detail. Along Turkey’s sliding boundaries, the 17 August 1999 İzmit earthquake (magnitude 7.6) ruptured the North Anatolian Fault about 100 kilometres east of Istanbul, and the 6 February 2023 Kahramanmaraş earthquakes (magnitudes 7.8 and 7.5) broke the East Anatolian Fault system.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The stick-and-slip model uses a single rigid block on one spring rather than a three-dimensional crust full of branched faults, layered rock and travelling seismic waves. Real faults vary in strength from place to place and transfer stress to neighbouring faults, which is why real earthquakes do not arrive on a neat schedule.</p>
      <p>The boundary cross-sections exaggerate vertical thickness so crust, trenches and mountains stay visible, and they leave out erosion, sediment build-up and complex rock folding. Even so, both views show the real drivers: steady plate motion builds stress until rock slips, and millions of years of slow drift reshape oceans and continents.</p>`,
    },
  ],
  everyday: [
    'Your fingernails grow at roughly the same speed — a few centimetres a year — as the tectonic plates under your feet.',
    'Iceland’s volcanic hot springs and geysers sit right on top of the Mid-Atlantic Ridge, where two plates pull apart.',
    'The high peaks of the Himalaya are still rising slowly as India continues to push northward into Asia.',
    'Building codes in earthquake zones brace walls and columns to flex with sudden sideways ground motion.',
  ],
  misconception: {
    wrong: 'The continents float on a sea of molten lava.',
    right: 'The mantle beneath the plates is almost entirely solid rock. Under intense heat and pressure it creeps slowly over millions of years; magma forms only in small pockets.',
  },
  relation: {
    formula: '<i>E</i> ∝ 10<sup>1.5<i>M</i></sup>',
    meaning: 'Earthquake energy E rises sharply with magnitude M. Each step of 1 in magnitude means about 32 times more energy, and 2 steps mean 1 000 times more.',
  },
  tryThis: [
    'Watch the moving plate stretch the spring: stress climbs steadily until friction breaks and the block jumps forward.',
    'Raise Rock friction near 0.9: quakes happen less often, but each jump is bigger and reaches a higher magnitude.',
    'Increase Plate speed to 10 cm/yr and watch earthquakes strike much more frequently on the stress graph.',
    'Switch Model to Plate boundaries and drag Time from 0 to 40 million years across all three boundary types.',
  ],
  predict: {
    question: 'You make the rock along the fault rougher, so it grips harder. What happens to the earthquakes?',
    options: ['They stop, because the rock holds tight', 'They come more often but stay small', 'They come less often but are bigger'],
    answer: 2,
    check: 'Drag “Rock friction” up to about 0.9. Watch how often the stress graph drops and the magnitude in “Last earthquake”.',
    explain: 'Rougher rock holds on longer, so the spring stretches further before the block slips. Quakes come less often, but each jump is bigger and reaches a higher magnitude.',
  },
  quiz: [
    {
      q: 'A friend says the continents float on a sea of molten lava. What really lies under the plates?',
      options: ['A sea of molten lava, as they say', 'Hot, solid rock that creeps very slowly', 'Liquid metal from Earth’s core'],
      answer: 1,
      why: 'The mantle under the plates is almost entirely solid rock. Under huge heat and pressure it bends and creeps very slowly. Molten rock forms only in small pockets.',
    },
    {
      q: 'The Himalaya are the highest mountains on Earth. How did plate motion build them?',
      options: ['An ocean plate sank and built volcanoes', 'Two plates pulled apart and lifted rock', 'Two continents collided and crumpled upward'],
      answer: 2,
      why: 'India pushed into Asia. Continents are too light to sink easily, so the rock crumpled and piled up into high mountains. They are still rising slowly today.',
    },
    {
      q: 'A fault in an earthquake zone has had no earthquakes for 150 years. What is most likely going on?',
      options: ['Stress keeps building until the rock slips', 'The fault is now safe for good', 'The plates there have stopped moving'],
      answer: 0,
      why: 'Away from the fault the plates keep moving every year, while the stuck rock bends and stores stress. When the pull finally beats friction, the rock jumps forward in a sudden earthquake.',
    },
  ],
  sources: [
    { title: 'USGS — This Dynamic Earth: The Story of Plate Tectonics', url: 'https://pubs.usgs.gov/gip/dynamic/dynamic.html' },
    { title: 'USGS — The Science of Earthquakes', url: 'https://www.usgs.gov/programs/earthquake-hazards/science-earthquakes' },
    { title: 'OpenStax Astronomy 2e, section 8.2 — Earth’s Crust', url: 'https://openstax.org/books/astronomy-2e/pages/8-2-earths-crust' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 14 / 10,
      minHeight: 340,
      maxHeight: 540,
      label: 'Tectonic plate model showing stick-and-slip earthquakes and plate boundary cross-sections',
    });

    const rand = lab.rng(19);
    let mode = 'quake'; // 'quake' | 'boundary'

    // --- Mode 1: Stick-and-slip spring-block model ---
    let plateSpeed = 4.5; // cm/yr (1..10)
    let friction = 0.65;  // static threshold scale (0.3..1.0)
    let playing = true;

    const K_SPRING = 1.0;
    let simYears = 0;
    let driverPos = 0;    // metres of total plate motion
    let blockPos = 0;     // metres of block displacement
    let blockVel = 0;     // m/s (in scaled slip units)
    let slipping = false;
    let nextThreshold = 0;
    let slipStartPos = 0;
    let shakeTimer = 0;
    let lastQuake = null; // { mag, slipM, year }
    let quakes = [];      // recent quakes [{ year, mag, slipM }]
    let history = [];     // [year, stressRatio]
    let draggingDriver = false;
    let driverHandle = { x: 0, y: 0, r: 24 };

    function pickThreshold() {
      // Static yield stress in metres of spring stretch (~1.2 m to 5.5 m with natural roughness variation)
      const base = 1.0 + friction * 4.4;
      return base * (0.88 + rand() * 0.24);
    }

    function resetQuake() {
      simYears = 0;
      driverPos = 0;
      blockPos = 0;
      blockVel = 0;
      slipping = false;
      nextThreshold = pickThreshold();
      shakeTimer = 0;
      quakes = [];
      history = [];
      lastQuake = null;
      // Pre-warm the simulation so the opening view already shows a stress trace and two past quakes.
      for (let i = 0; i < 420; i++) stepQuake(1 / 60, true);
    }

    function stepQuake(dt, warmup = false) {
      // 1 real second = 18 simulated years so quakes happen every few seconds.
      const yrStep = dt * 18;
      simYears += yrStep;
      // Plate advances by plateSpeed cm/yr -> metres
      if (!draggingDriver) {
        driverPos += (plateSpeed * 0.01) * yrStep;
      }

      const stretch = Math.max(0, driverPos - blockPos);

      if (!slipping) {
        if (stretch >= nextThreshold) {
          slipping = true;
          slipStartPos = blockPos;
          blockVel = 0;
          shakeTimer = warmup ? 0 : 0.75;
        }
      }

      if (slipping) {
        // Dynamic friction is ~55% of static threshold, giving an elastic rebound slip.
        const dynFric = nextThreshold * 0.52;
        const sub = 6;
        const h = dt / sub;
        for (let k = 0; k < sub; k++) {
          const s = driverPos - blockPos;
          const net = K_SPRING * s - dynFric;
          // Mass-spring slip dynamics (fast compared with tectonic loading)
          const acc = net * 65 - blockVel * 6.5;
          blockVel += acc * h;
          if (blockVel < 0) {
            blockVel = 0;
            slipping = false;
            const slipM = Math.max(0.15, blockPos - slipStartPos);
            // Energy scales with slip * average stress; map cleanly to realistic fault magnitudes (M 5.6 - 7.9)
            const relEnergy = slipM * nextThreshold;
            const mag = clamp(5.9 + (2 / 3) * Math.log10(Math.max(0.05, relEnergy)), 5.4, 8.2);
            lastQuake = { mag, slipM, year: simYears };
            quakes.push(lastQuake);
            if (quakes.length > 14) quakes.shift();
            nextThreshold = pickThreshold();
            break;
          }
          blockPos += blockVel * h;
        }
      }

      if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

      const maxScale = 6.5;
      const stressNow = clamp((driverPos - blockPos) / maxScale, 0, 1);
      if (!history.length || simYears - history[history.length - 1][0] >= 1.2 || slipping) {
        history.push([simYears, stressNow]);
        while (history.length > 260) history.shift();
      }
    }

    // --- Mode 2: Plate boundaries cross-section ---
    let boundaryType = 'subduction'; // 'divergent' | 'subduction' | 'collision'
    let timeMyr = 18; // 0..40 million years
    let boundaryPlay = false;

    // --- Controls ---
    const modeChoice = lab.choice({
      label: 'Model',
      options: [
        { value: 'quake', label: 'Stick and slip' },
        { value: 'boundary', label: 'Plate boundaries' },
      ],
      value: mode,
      onChange: (v) => {
        mode = v;
        syncControlVisibility();
        updateCaption();
        updateReadouts();
        draw();
      },
    });

    const speedSlider = lab.slider({
      label: 'Plate speed',
      min: 1,
      max: 10,
      step: 0.5,
      value: plateSpeed,
      unit: 'cm/yr',
      digits: 1,
      onInput: (v) => { plateSpeed = v; updateReadouts(); },
    });

    const frictionSlider = lab.slider({
      label: 'Rock friction',
      min: 0.3,
      max: 1.0,
      step: 0.05,
      value: friction,
      digits: 2,
      hint: 'Rougher faults lock harder and slip in bigger jumps.',
      onInput: (v) => {
        friction = v;
        if (!slipping) nextThreshold = pickThreshold();
        updateReadouts();
      },
    });

    const quakeBtns = lab.buttons([
      {
        label: 'Pause',
        onClick: (btn) => {
          playing = !playing;
          btn.textContent = playing ? 'Pause' : 'Play';
        },
      },
      {
        label: 'Reset',
        onClick: () => {
          resetQuake();
          updateReadouts();
          draw();
        },
      },
    ]);

    const boundaryChoice = lab.choice({
      label: 'Boundary type',
      options: [
        { value: 'divergent', label: 'Pull apart' },
        { value: 'subduction', label: 'Ocean sinks' },
        { value: 'collision', label: 'Collide' },
      ],
      value: boundaryType,
      onChange: (v) => {
        boundaryType = v;
        updateCaption();
        updateReadouts();
        draw();
      },
    });

    const timeSlider = lab.slider({
      label: 'Time elapsed',
      min: 0,
      max: 40,
      step: 0.5,
      value: timeMyr,
      format: (v) => `${v.toFixed(1)} million yr`,
      onInput: (v) => {
        timeMyr = v;
        updateReadouts();
        draw();
      },
    });

    const boundaryBtns = lab.buttons([
      {
        label: 'Play',
        onClick: (btn) => {
          boundaryPlay = !boundaryPlay;
          btn.textContent = boundaryPlay ? 'Pause' : 'Play';
        },
      },
      {
        label: 'Reset',
        onClick: () => {
          boundaryPlay = false;
          boundaryBtns[0].textContent = 'Play';
          timeSlider.set(18);
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'a', label: 'Fault state' },
      { key: 'b', label: 'Stored stress' },
      { key: 'c', label: 'Last earthquake' },
      { key: 'd', label: 'Quakes logged' },
    ]);
    const readoutDts = out.el.querySelectorAll('dt');

    const cap = lab.caption('');

    function syncControlVisibility() {
      const q = mode === 'quake';
      speedSlider.el.style.display = q ? '' : 'none';
      frictionSlider.el.style.display = q ? '' : 'none';
      quakeBtns[0].parentElement.style.display = q ? '' : 'none';
      boundaryChoice.el.style.display = q ? 'none' : '';
      timeSlider.el.style.display = q ? 'none' : '';
      boundaryBtns[0].parentElement.style.display = q ? 'none' : '';

      if (q) {
        readoutDts[0].textContent = 'Fault state';
        readoutDts[1].textContent = 'Stored stress';
        readoutDts[2].textContent = 'Last earthquake';
        readoutDts[3].textContent = 'Quakes logged';
      } else {
        readoutDts[0].textContent = 'Boundary';
        readoutDts[1].textContent = 'Total plate shift';
        readoutDts[2].textContent = 'Main feature';
        readoutDts[3].textContent = 'Vertical scale';
      }
    }

    function updateCaption() {
      if (mode === 'quake') {
        cap.set('Top: a moving plate stretches a spring tied to a locked rock block (drag the plate handle to pull it yourself). Bottom: stored stress drops sharply at each earthquake.');
      } else if (boundaryType === 'divergent') {
        cap.set('Two plates pull apart: hot mantle rises, cools into new seafloor, and records stripes of Earth’s reversing magnetic field.');
      } else if (boundaryType === 'subduction') {
        cap.set('A dense ocean plate sinks beneath a continent, carving a deep trench, triggering deep earthquakes and feeding volcanoes.');
      } else {
        cap.set('Two buoyant continents crash together: neither sinks easily, so rock thickens and crumples into a high mountain chain.');
      }
    }

    function updateReadouts() {
      if (mode === 'quake') {
        const stretch = Math.max(0, driverPos - blockPos);
        const pct = clamp((stretch / Math.max(0.2, nextThreshold)) * 100, 0, 100);
        out.set('a', slipping ? 'Slipping (earthquake)' : 'Locked (stress building)');
        out.set('b', `${Math.round(pct)} % of breaking point`);
        out.set('c', lastQuake ? `M ${fmt(lastQuake.mag, 1)} (slip ${fmt(lastQuake.slipM, 1, 'm')})` : 'None yet');
        out.set('d', String(quakes.length));
      } else {
        const shiftKm = Math.round(timeMyr * 50); // 5 cm/yr = 50 km per million years
        if (boundaryType === 'divergent') {
          out.set('a', 'Pulling apart');
          out.set('b', `${shiftKm} km`);
          out.set('c', 'Mid-ocean ridge');
          out.set('d', `New ocean: ${shiftKm} km wide`);
        } else if (boundaryType === 'subduction') {
          const depthKm = Math.round(timeMyr * 14);
          out.set('a', 'Ocean sinking');
          out.set('b', `${shiftKm} km`);
          out.set('c', 'Trench & volcanoes');
          out.set('d', `Slab depth: ${depthKm} km`);
        } else {
          const peakKm = 1.2 + (timeMyr / 40) * 7.2;
          out.set('a', 'Continents colliding');
          out.set('b', `${shiftKm} km`);
          out.set('c', 'Folded mountains');
          out.set('d', `Peak height: ${fmt(peakKm, 1, 'km')}`);
        }
      }
    }

    // Pointer drag: in stick-and-slip mode, grab the moving plate handle to stretch the spring manually.
    lab.drag(view, {
      hit(x, y) {
        if (mode !== 'quake') return null;
        if (Math.hypot(x - driverHandle.x, y - driverHandle.y) <= driverHandle.r + 6) {
          return { startX: x, startDriver: driverPos };
        }
        return null;
      },
      move(item, x) {
        draggingDriver = true;
        const dxPx = x - item.startX;
        const target = Math.max(blockPos, item.startDriver + dxPx * 0.035);
        driverPos = target;
        stepQuake(1 / 120);
        updateReadouts();
        draw();
      },
      end() {
        draggingDriver = false;
      },
      // Keyboard: the plate handle; right pulls the spring tighter, left eases it back.
      keys: () => (mode === 'quake'
        ? [{ item: { startX: driverHandle.x, startDriver: driverPos }, x: driverHandle.x, y: driverHandle.y, label: 'Plate handle (right pulls the spring, left eases it)' }]
        : []),
    });

    // --- Drawing helpers ---
    function drawQuake(ctx, w, h, c) {
      const pad = w < 420 ? 12 : 18;
      const topH = Math.round(h * 0.46);
      const botY = topH + 14;
      const botH = h - botY - pad;

      // Top panel: Spring-block physical apparatus
      const shakeX = shakeTimer > 0 && !lab.reducedMotion ? Math.sin(shakeTimer * 70) * shakeTimer * 5 : 0;
      const faultY = pad + topH * 0.72;

      label(ctx, 'Stick-and-slip fault model', pad, pad + 12, { color: c.muted, size: 11, weight: 600 });

      // Rough stationary lower plate (fault bed)
      ctx.save();
      ctx.fillStyle = c.dark ? 'rgba(255,255,255,0.05)' : 'rgba(28,26,23,0.06)';
      ctx.fillRect(pad, faultY, w - 2 * pad, topH - (faultY - pad));
      // Sawtooth roughness along the fault surface
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      const teeth = Math.max(16, Math.round((w - 2 * pad) / 14));
      const toothW = (w - 2 * pad) / teeth;
      const toothH = 2 + friction * 3.5;
      ctx.moveTo(pad, faultY);
      for (let i = 0; i < teeth; i++) {
        ctx.lineTo(pad + (i + 0.5) * toothW, faultY - toothH);
        ctx.lineTo(pad + (i + 1) * toothW, faultY);
      }
      ctx.stroke();
      ctx.restore();

      label(ctx, 'Rough fault surface', pad + 6, faultY + 18, { color: c.muted, size: 11 });

      // Visual positions of block and moving plate handle
      const trackLeft = pad + 14;
      const trackRight = w - pad - 18;
      const trackSpan = trackRight - trackLeft;
      const blockW = clamp(w * 0.17, 58, 94);
      const blockH = clamp(topH * 0.34, 34, 48);

      const stretch = Math.max(0, driverPos - blockPos);
      const stressRatio = clamp(stretch / Math.max(0.2, nextThreshold), 0, 1);

      // Keep the block anchored in the left half and slide smoothly during a jump
      const blockRel = ((blockPos % 12) / 12) * 0.14;
      const bx = trackLeft + trackSpan * (0.12 + blockRel) + shakeX;
      const by = faultY - blockH - toothH * 0.4;

      // Spring length grows visibly as stress builds
      const minSpring = clamp(trackSpan * 0.18, 46, 90);
      const maxSpring = clamp(trackSpan * 0.42, 90, 210);
      const springLen = lerp(minSpring, maxSpring, stressRatio);
      const handleX = clamp(bx + blockW + springLen, bx + blockW + 34, trackRight - 22);
      const springY = by + blockH * 0.5;
      driverHandle = { x: handleX, y: springY, r: 22 };

      // Seismic ripples when an earthquake fires
      if (shakeTimer > 0) {
        const p = 1 - shakeTimer / 0.75;
        for (let k = 0; k < 3; k++) {
          const rp = clamp(p * 1.4 - k * 0.2, 0, 1);
          if (rp <= 0 || rp >= 1) continue;
          ctx.save();
          ctx.strokeStyle = c.hot;
          ctx.globalAlpha = (1 - rp) * 0.75;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(bx + blockW * 0.5, faultY, 10 + rp * 85, Math.PI, TAU);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Draw elastic spring (coils stretch and shift from accent to hot as breaking point nears)
      const springColor = stressRatio > 0.75 ? c.hot : c.accent;
      ctx.save();
      ctx.strokeStyle = springColor;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      const coils = 9;
      const sx0 = bx + blockW;
      const sx1 = handleX - 10;
      const lead = 8;
      ctx.beginPath();
      ctx.moveTo(sx0, springY);
      ctx.lineTo(sx0 + lead, springY);
      const inner = Math.max(12, sx1 - sx0 - 2 * lead);
      for (let i = 0; i < coils; i++) {
        const px = sx0 + lead + ((i + 0.5) / coils) * inner;
        const py = springY + (i % 2 === 0 ? -9 : 9);
        ctx.lineTo(px, py);
      }
      ctx.lineTo(sx1 - lead, springY);
      ctx.lineTo(sx1, springY);
      ctx.stroke();
      ctx.restore();

      // Rock block (tilts slightly with elastic shear strain!)
      const shear = stressRatio * 7;
      ctx.save();
      ctx.fillStyle = slipping ? c.hot : c.accent;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.moveTo(bx + shear, by);
      ctx.lineTo(bx + blockW + shear, by);
      ctx.lineTo(bx + blockW, by + blockH);
      ctx.lineTo(bx, by + blockH);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = slipping ? c.hot : c.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      label(ctx, 'Rock block', bx + blockW * 0.5 + shear * 0.5, by + blockH * 0.5 + 4, {
        color: c.ink, size: 11, align: 'center', weight: 600,
      });

      // Moving plate handle (draggable)
      ctx.save();
      ctx.fillStyle = c.panel;
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.roundRect(handleX - 10, springY - 16, 20, 32, 4);
      ctx.fill();
      ctx.stroke();
      // Grip lines
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1;
      for (const dy of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.moveTo(handleX - 4, springY + dy);
        ctx.lineTo(handleX + 4, springY + dy);
        ctx.stroke();
      }
      ctx.restore();

      // Motion arrow on right of handle
      const arrowLen = clamp(18 + plateSpeed * 2.5, 22, 46);
      const axEnd = Math.min(w - pad - 4, handleX + 14 + arrowLen);
      arrow(ctx, handleX + 14, springY, axEnd, springY, { color: c.ink, width: 2, head: 7 });
      label(ctx, 'Moving plate', Math.min(w - pad - 4, handleX + 2), springY - 22, {
        color: c.muted, size: 11, align: handleX > w - 110 ? 'right' : 'center',
      });

      // Stress bar on top right
      const barW = clamp(w * 0.24, 96, 150);
      const barX = w - pad - barW;
      const barY = pad + 4;
      label(ctx, 'Fault stress', barX, barY + 8, { color: c.muted, size: 11 });
      ctx.fillStyle = c.rule;
      ctx.fillRect(barX, barY + 14, barW, 7);
      ctx.fillStyle = stressRatio > 0.78 ? c.hot : c.accent;
      ctx.fillRect(barX, barY + 14, barW * stressRatio, 7);

      // Divider
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad, botY - 6);
      ctx.lineTo(w - pad, botY - 6);
      ctx.stroke();

      // Bottom area: Left = Stress vs time sawtooth plot, Right = Quake magnitude log
      const narrow = w < 460;
      const chartW = narrow ? w - 2 * pad : Math.round((w - 2 * pad) * 0.64);
      const chartH = Math.max(82, botH - 22);
      const tEnd = Math.max(120, simYears);
      const tStart = Math.max(0, tEnd - 220);
      const visHist = history.filter((p) => p[0] >= tStart);
      const threshY = clamp(nextThreshold / 6.5, 0, 1);

      const { mx, my } = plot(ctx, {
        x: pad + 4,
        y: botY + 4,
        w: chartW - 8,
        h: chartH,
        xmin: tStart,
        xmax: tEnd,
        ymin: 0,
        ymax: 1,
        xlabel: 'Time (years)',
        ylabel: 'Stored stress',
        c,
        grid: 3,
        series: [
          { data: [[tStart, threshY], [tEnd, threshY]], color: c.hot, width: 1, dash: [4, 4] },
          { data: visHist, color: c.accent, width: 2 },
        ],
      });

      label(ctx, 'Breaking limit', pad + chartW - 8, my(threshY) - 4, {
        color: c.hot, size: 11, align: 'right',
      });

      // Mark quakes on the stress plot
      for (const q of quakes) {
        if (q.year < tStart || q.year > tEnd) continue;
        const qx = mx(q.year);
        ctx.fillStyle = c.hot;
        ctx.beginPath();
        ctx.arc(qx, my(0.08), clamp((q.mag - 5) * 2.2, 3, 6.5), 0, TAU);
        ctx.fill();
      }

      // Quake size log (on right when desktop, compact badge on narrow screens)
      if (!narrow) {
        const logX = pad + chartW + 18;
        const logW = w - pad - logX;
        label(ctx, 'Recent quakes (magnitude)', logX, botY + 14, { color: c.muted, size: 11, weight: 600 });
        const recent = quakes.slice(-6);
        const slotW = Math.max(16, (logW - 8) / 6);
        const baseLine = botY + chartH + 4;
        const maxBarH = Math.max(40, chartH - 26);

        ctx.strokeStyle = c.rule;
        ctx.beginPath();
        ctx.moveTo(logX, baseLine + 0.5);
        ctx.lineTo(logX + logW, baseLine + 0.5);
        ctx.stroke();

        recent.forEach((q, idx) => {
          const norm = clamp((q.mag - 5.2) / 3.0, 0.12, 1);
          const bh = norm * maxBarH;
          const x0 = logX + idx * slotW + 4;
          const bw = Math.max(10, slotW - 10);
          ctx.fillStyle = idx === recent.length - 1 ? c.hot : c.accent;
          ctx.globalAlpha = idx === recent.length - 1 ? 0.85 : 0.45;
          ctx.fillRect(x0, baseLine - bh, bw, bh);
          ctx.globalAlpha = 1;
          label(ctx, q.mag.toFixed(1), x0 + bw * 0.5, baseLine - bh - 4, {
            color: c.ink, size: 11, align: 'center', font: 'mono',
          });
        });
      }
    }

    function drawBoundary(ctx, w, h, c) {
      const pad = w < 420 ? 12 : 18;
      const t = timeMyr / 40; // 0..1
      const boxX = pad;
      const boxY = pad + 20;
      const boxW = w - 2 * pad;
      const boxH = h - boxY - pad;

      const titleMap = {
        divergent: 'Pulling apart — mid-ocean ridge (e.g. Mid-Atlantic)',
        subduction: 'Ocean sinking — subduction zone (e.g. Japan, Andes)',
        collision: 'Continents colliding — mountain building (e.g. Himalaya)',
      };
      label(ctx, titleMap[boundaryType], boxX, pad + 11, { color: c.muted, size: 11, weight: 600 });

      // Clip to cross-section box
      ctx.save();
      ctx.beginPath();
      ctx.rect(boxX, boxY, boxW, boxH);
      ctx.clip();

      const surfY = boxY + boxH * 0.28;
      const mantleY = boxY + boxH * 0.48;

      // Sky background
      ctx.fillStyle = c.dark ? 'rgba(255,255,255,0.02)' : 'rgba(28,26,23,0.025)';
      ctx.fillRect(boxX, boxY, boxW, surfY - boxY);

      // Hot mantle background
      const mantleGrad = ctx.createLinearGradient(0, mantleY, 0, boxY + boxH);
      mantleGrad.addColorStop(0, c.dark ? '#3c251d' : '#f1d6c5');
      mantleGrad.addColorStop(1, c.dark ? '#5a281c' : '#e0a98d');
      ctx.fillStyle = mantleGrad;
      ctx.fillRect(boxX, surfY, boxW, boxY + boxH - surfY);

      const contColor = c.dark ? '#696256' : '#c7baa3';
      const contStroke = c.dark ? '#9c9282' : '#7b6f5c';
      const oceanCrustColor = c.dark ? '#44505c' : '#7c8894';
      const seaColor = c.dark ? 'rgba(72, 134, 198, 0.45)' : 'rgba(47, 111, 179, 0.30)';

      if (boundaryType === 'divergent') {
        const cx = boxX + boxW * 0.5;
        const halfGap = lerp(boxW * 0.03, boxW * 0.30, t);
        const crustH = boxH * 0.16;
        const oceanFloorY = surfY + boxH * 0.09;

        // Rising hot mantle plume in centre
        ctx.fillStyle = c.hot;
        ctx.globalAlpha = 0.32;
        ctx.beginPath();
        ctx.moveTo(cx - 28, boxY + boxH);
        ctx.quadraticCurveTo(cx - 12, mantleY, cx - 8, oceanFloorY - 4);
        ctx.lineTo(cx + 8, oceanFloorY - 4);
        ctx.quadraticCurveTo(cx + 12, mantleY, cx + 28, boxY + boxH);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;

        // Seawater filling the widening basin
        if (halfGap > 8) {
          ctx.fillStyle = seaColor;
          ctx.fillRect(cx - halfGap, surfY + 4, halfGap * 2, oceanFloorY - surfY + 4);
        }

        // New oceanic crust with alternating magnetic stripes
        const stripeW = 14;
        const numStripes = Math.ceil(halfGap / stripeW);
        for (let i = 0; i < numStripes; i++) {
          const d0 = i * stripeW;
          const d1 = Math.min(halfGap, (i + 1) * stripeW);
          const ridgeLift0 = Math.max(0, 1 - d0 / 42) * 12;
          const ridgeLift1 = Math.max(0, 1 - d1 / 42) * 12;
          ctx.fillStyle = i % 2 === 0 ? oceanCrustColor : c.accent;
          ctx.globalAlpha = i % 2 === 0 ? 0.9 : 0.42;
          // Right stripe
          ctx.beginPath();
          ctx.moveTo(cx + d0, oceanFloorY - ridgeLift0);
          ctx.lineTo(cx + d1, oceanFloorY - ridgeLift1);
          ctx.lineTo(cx + d1, oceanFloorY + crustH * 0.55);
          ctx.lineTo(cx + d0, oceanFloorY + crustH * 0.55);
          ctx.closePath();
          ctx.fill();
          // Left stripe
          ctx.beginPath();
          ctx.moveTo(cx - d0, oceanFloorY - ridgeLift0);
          ctx.lineTo(cx - d1, oceanFloorY - ridgeLift1);
          ctx.lineTo(cx - d1, oceanFloorY + crustH * 0.55);
          ctx.lineTo(cx - d0, oceanFloorY + crustH * 0.55);
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Left & right separating continents
        ctx.fillStyle = contColor;
        ctx.strokeStyle = contStroke;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.rect(boxX - 2, surfY - 4, (cx - halfGap) - boxX + 2, crustH + 14);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.rect(cx + halfGap, surfY - 4, (boxX + boxW + 2) - (cx + halfGap), crustH + 14);
        ctx.fill();
        ctx.stroke();

        // Motion arrows
        const ay = surfY - 18;
        arrow(ctx, cx - 22, ay, cx - 64, ay, { color: c.ink, width: 2, head: 7 });
        arrow(ctx, cx + 22, ay, cx + 64, ay, { color: c.ink, width: 2, head: 7 });
        // Rising mantle arrow
        arrow(ctx, cx, boxY + boxH - 18, cx, oceanFloorY + 28, { color: c.hot, width: 2, head: 7 });

        // Labels
        label(ctx, 'Mid-ocean ridge', cx, surfY - 30, { color: c.ink, size: 11, align: 'center', weight: 600 });
        if (halfGap > 42) {
          label(ctx, 'New seafloor', cx, oceanFloorY + 22, { color: c.ink, size: 11, align: 'center' });
        }
        label(ctx, 'Hot mantle rising', cx, boxY + boxH - 6, { color: c.hot, size: 11, align: 'center', weight: 600 });
      } else if (boundaryType === 'subduction') {
        const trenchX = boxX + boxW * 0.46;
        const oceanY = surfY + boxH * 0.08;
        const slabThick = boxH * 0.11;
        const contH = boxH * 0.20;
        const sinkLen = lerp(boxW * 0.06, boxW * 0.44, t);
        const angle = 0.58; // ~33 degrees

        // Ocean water on left
        ctx.fillStyle = seaColor;
        ctx.fillRect(boxX, surfY + 2, trenchX - boxX + 26, oceanY - surfY + 14);

        // Sinking oceanic plate (continuous bent polygon)
        const dx = Math.cos(angle) * sinkLen;
        const dy = Math.sin(angle) * sinkLen;
        ctx.fillStyle = oceanCrustColor;
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(boxX - 2, oceanY);
        ctx.lineTo(trenchX, oceanY);
        ctx.lineTo(trenchX + dx, oceanY + dy);
        ctx.lineTo(trenchX + dx - Math.sin(angle) * slabThick, oceanY + dy + Math.cos(angle) * slabThick);
        ctx.lineTo(trenchX - 6, oceanY + slabThick);
        ctx.lineTo(boxX - 2, oceanY + slabThick);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Overriding continental plate on right
        const peakX = trenchX + boxW * 0.24;
        const volcH = lerp(6, boxH * 0.19, t);
        ctx.fillStyle = contColor;
        ctx.strokeStyle = contStroke;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(trenchX + 10, surfY + 10);
        ctx.lineTo(trenchX + 34, surfY - 2);
        ctx.lineTo(peakX - 26, surfY - 4);
        ctx.lineTo(peakX, surfY - 4 - volcH);
        ctx.lineTo(peakX + 26, surfY - 4);
        ctx.lineTo(boxX + boxW + 2, surfY - 2);
        ctx.lineTo(boxX + boxW + 2, surfY + contH);
        ctx.lineTo(trenchX + 30, surfY + contH);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Magma rising from the sinking slab to the volcano once deep enough
        if (t > 0.2) {
          const magmaBaseX = trenchX + dx * 0.65;
          const magmaBaseY = oceanY + dy * 0.65;
          ctx.save();
          ctx.strokeStyle = c.hot;
          ctx.lineWidth = 3;
          ctx.globalAlpha = clamp((t - 0.2) / 0.4, 0, 0.85);
          ctx.beginPath();
          ctx.moveTo(magmaBaseX, magmaBaseY);
          ctx.quadraticCurveTo(peakX - 4, surfY + contH * 0.6, peakX, surfY - 4 - volcH + 2);
          ctx.stroke();
          // Subtle ash puff
          ctx.fillStyle = c.muted;
          ctx.globalAlpha = 0.35;
          ctx.beginPath();
          ctx.arc(peakX + 6, surfY - 12 - volcH, 7, 0, TAU);
          ctx.arc(peakX + 16, surfY - 17 - volcH, 9, 0, TAU);
          ctx.fill();
          ctx.restore();
        }

        // Earthquake dots along the sinking slab interface
        const eqCount = Math.floor(t * 5);
        for (let i = 1; i <= eqCount; i++) {
          const f = i / 6;
          const ex = trenchX + dx * f;
          const ey = oceanY + dy * f;
          ctx.fillStyle = c.hot;
          ctx.beginPath();
          ctx.arc(ex, ey, 3.5, 0, TAU);
          ctx.fill();
        }

        // Plate motion arrows
        arrow(ctx, boxX + 24, surfY - 14, boxX + 86, surfY - 14, { color: c.ink, width: 2, head: 7 });
        if (sinkLen > 34) {
          arrow(ctx, trenchX + dx * 0.3, oceanY + dy * 0.3 + slabThick * 0.5,
            trenchX + dx * 0.85, oceanY + dy * 0.85 + slabThick * 0.5, { color: c.paper, width: 2, head: 6 });
        }

        label(ctx, 'Ocean plate', boxX + 14, oceanY + slabThick + 15, { color: c.ink, size: 11, weight: 600 });
        label(ctx, 'Trench', trenchX, surfY - 14, { color: c.cold, size: 11, align: 'center', weight: 600 });
        if (t > 0.25) {
          label(ctx, 'Volcano', peakX, surfY - 12 - volcH - (t > 0.4 ? 14 : 0), { color: c.hot, size: 11, align: 'center', weight: 600 });
        }
        label(ctx, 'Solid mantle', boxX + 14, boxY + boxH - 10, { color: c.muted, size: 11 });
      } else {
        // Continent-continent collision (mountains rising + deep crustal root)
        const cx = boxX + boxW * 0.5;
        const contH = boxH * 0.20;
        const mtnH = lerp(4, boxH * 0.24, t);
        const rootD = lerp(6, boxH * 0.24, t);
        const zoneW = lerp(boxW * 0.12, boxW * 0.28, t);

        ctx.fillStyle = contColor;
        ctx.strokeStyle = contStroke;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(boxX - 2, surfY);
        ctx.lineTo(cx - zoneW, surfY);
        // Jagged folded peaks
        ctx.lineTo(cx - zoneW * 0.55, surfY - mtnH * 0.72);
        ctx.lineTo(cx - zoneW * 0.28, surfY - mtnH * 0.45);
        ctx.lineTo(cx, surfY - mtnH);
        ctx.lineTo(cx + zoneW * 0.30, surfY - mtnH * 0.52);
        ctx.lineTo(cx + zoneW * 0.58, surfY - mtnH * 0.78);
        ctx.lineTo(cx + zoneW, surfY);
        ctx.lineTo(boxX + boxW + 2, surfY);
        ctx.lineTo(boxX + boxW + 2, surfY + contH);
        ctx.lineTo(cx + zoneW * 0.9, surfY + contH);
        // Deep crustal root
        ctx.quadraticCurveTo(cx, surfY + contH + rootD * 1.4, cx - zoneW * 0.9, surfY + contH);
        ctx.lineTo(boxX - 2, surfY + contH);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Folded rock strata lines inside the crumpled belt
        ctx.save();
        ctx.strokeStyle = c.accent;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.25;
        for (let row = 0; row < 3; row++) {
          const baseY = surfY + 10 + row * 12;
          ctx.beginPath();
          for (let i = -16; i <= 16; i++) {
            const fx = cx + (i / 16) * zoneW;
            const env = Math.cos((i / 16) * Math.PI * 0.5);
            const fy = baseY - Math.sin(i * 1.1) * (2 + t * 8) * env - mtnH * 0.25 * env;
            if (i === -16) ctx.moveTo(fx, fy);
            else ctx.lineTo(fx, fy);
          }
          ctx.stroke();
        }
        ctx.restore();

        // Converging arrows
        const ay = surfY + contH * 0.5;
        arrow(ctx, boxX + 20, ay, boxX + 78, ay, { color: c.ink, width: 2, head: 7 });
        arrow(ctx, boxX + boxW - 20, ay, boxX + boxW - 78, ay, { color: c.ink, width: 2, head: 7 });

        label(ctx, 'Continent', boxX + 20, surfY - 8, { color: c.muted, size: 11, weight: 600 });
        label(ctx, 'Continent', boxX + boxW - 20, surfY - 8, { color: c.muted, size: 11, align: 'right', weight: 600 });
        label(ctx, 'Folded mountains', cx, surfY - mtnH - 8, { color: c.ink, size: 11, align: 'center', weight: 600 });
        label(ctx, 'Thickened crust root', cx, surfY + contH + rootD * 0.8 + 14, { color: c.muted, size: 11, align: 'center' });
        label(ctx, 'Solid mantle', boxX + 14, boxY + boxH - 10, { color: c.muted, size: 11 });
      }

      ctx.restore();

      // Frame border
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(boxX + 0.5, boxY + 0.5, boxW, boxH);
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      if (mode === 'quake') drawQuake(ctx, w, h, c);
      else drawBoundary(ctx, w, h, c);
    }

    syncControlVisibility();
    updateCaption();
    resetQuake();
    updateReadouts();

    let frame = 0;
    lab.loop((dt) => {
      if (mode === 'quake') {
        if (playing) stepQuake(dt);
        if (frame++ % 6 === 0) updateReadouts();
      } else if (boundaryPlay) {
        let next = timeMyr + dt * 5;
        if (next > 40) next = 0;
        timeSlider.set(Math.round(next * 2) / 2);
      }
      draw();
    });
  },
};
