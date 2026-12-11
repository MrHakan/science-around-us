import { clamp, fmt, label, arrow, plot, TAU } from '../kit.js';

// Lab model: 2-D expanding sheet ("raisin bread" model) of galaxies at fixed comoving positions.
// Physical distance from the chosen home galaxy is d = a * d_0 (in Mpc), where scale factor a
// grows when Play is active. Recession speed obeys Hubble's law v = H_0 * d from EVERY galaxy,
// demonstrating uniform expansion with no centre.

export default {
  id: 'universe',
  title: 'The expanding universe',
  field: 'earth',
  simple: [
    'Our Sun sits inside a vast island of stars called a galaxy, and billions of other galaxies fill the universe.',
    'Space itself is stretching, carrying distant galaxies away from each other — the farther away a galaxy is, the faster it moves.',
    'Running that expansion backward points to a hot, dense beginning about 13.8 billion years ago.',
  ],
  sections: [
    {
      title: 'Islands of stars',
      body: `<p>On a very dark night, a pale band of light arches across the sky. That band is our home <span class="term" data-def="A huge collection of billions of stars, gas and dust held together by gravity.">galaxy</span>, the Milky Way, seen from the inside. It holds a few hundred billion stars and stretches about 100 000 light-years across.</p>
      <p>Our Milky Way is only one among billions of galaxies scattered through space. Our nearest large neighbour, the Andromeda galaxy, lies about 2.5 million light-years away.</p>
      <p>Because light takes time to travel, looking deep into space means looking back in time. When you see Andromeda, you see light that left its stars about 2.5 million years ago.</p>`,
    },
    {
      title: 'Space itself is stretching',
      body: `<p>Picture raisins mixed into a loaf of bread dough rising in a warm oven. As the dough swells, every raisin moves away from every other raisin. Two raisins twice as far apart move apart twice as fast, because there is twice as much rising dough between them.</p>
      <p>Distant galaxies move apart for the same reason. They are not flying like rockets through fixed empty space. Space itself is stretching between them.</p>
      <p>As light travels for millions of years through stretching space, its waves stretch too. Longer light waves shift toward the red end of the spectrum, an effect called <span class="term" data-def="The stretching of light waves toward longer, redder wavelengths as space expands.">redshift</span>. The farther away a galaxy is, the more its light stretches on the journey to our telescopes.</p>`,
    },
    {
      title: 'No centre anywhere',
      body: `<p>When people hear that distant galaxies are moving away from us in every direction, they often wonder whether Earth sits at the middle of the universe. It does not.</p>
      <p>Go back to the rising bread dough and imagine standing on any raisin near the edge. Every other raisin still moves away from you, and the farthest ones still recede the fastest.</p>
      <p>Click any galaxy in the lab above to move there. Every arrow flips to point straight away from your new home, and every dot still sits on the exact same straight line. Expansion looks identical from everywhere, with no centre.</p>`,
    },
    {
      title: 'Back to a hot beginning',
      body: `<p>Play a video of rising dough in reverse and the raisins crowd closer together. Run the expanding universe backward in time and all the matter we can see shrinks into a hot, dense early state about 13.8 billion years ago. Scientists call this beginning the <span class="term" data-def="The hot, dense early state from which the universe began expanding about 13.8 billion years ago.">Big Bang</span>.</p>
      <p>As that early universe expanded, it cooled down. Simple atoms of hydrogen and helium formed first, and over hundreds of millions of years gravity gathered them into the first stars and galaxies.</p>
      <p>A faint, chilled afterglow from that hot beginning still fills every direction in the sky today. Astronomers call it the <span class="term" data-def="Faint, cold microwave light left over from the hot early universe, filling the entire sky.">cosmic microwave background</span>.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1927 Georges Lemaître proposed that the universe is expanding, and in 1929 Edwin Hubble published galaxy speeds and distances showing that recession speed rises in step with distance: <i>v</i> = <i>H</i><sub>0</sub><i>d</i>. Modern measurements put the expansion rate <i>H</i><sub>0</sub> near 70 kilometres per second per megaparsec, though different methods find slightly different values between about 67 and 73.</p>
      <p>Three strong lines of evidence support the Big Bang: the expansion itself; the cosmic microwave background discovered by Arno Penzias and Robert Wilson in 1965 (1978 Nobel Prize in Physics), now cooled to 2.7 kelvin; and the cosmic ratio of hydrogen to helium (about 3 to 1 by mass), which matches early-universe predictions.</p>
      <p>In 1998 astronomers studying distant exploding stars discovered that the expansion is actually speeding up (2011 Nobel Prize in Physics). The unknown cause driving this speedup is called <span class="term" data-def="The unknown cause behind the accelerating expansion of the universe.">dark energy</span>.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab shows a flat, two-dimensional patch of galaxies expanding at a steady rate. Real space expands in three dimensions, and the expansion rate has not stayed constant: gravity slowed it early on, and dark energy has been speeding it up over the last few billion years.</p>
      <p>Gravity also binds nearby galaxies into groups and clusters. Our Milky Way and Andromeda are actually pulling toward each other right now; cosmic expansion wins out only over much larger distances between galaxy clusters.</p>`,
    },
  ],
  everyday: [
    'Looking at the Sun shows it as it was about 8 minutes ago; looking at distant galaxies shows them millions or billions of years in the past.',
    'Raisins in rising bread dough — or ink dots drawn on a stretched rubber band — obey the same distance-speed rule as expanding space.',
    'A small part of the faint radio noise picked up by sensitive microwave antennas comes from the cosmic microwave background.',
    'Because there is no centre to the expansion, observers in any distant galaxy would see the Milky Way rushing away from them.',
  ],
  misconception: {
    wrong: 'The Big Bang was an explosion at one point in empty space.',
    right: 'The Big Bang happened everywhere at once. Space itself is stretching between galaxies, so there is no central point.',
  },
  relation: {
    formula: '<i>v</i> = <i>H</i><sub>0</sub><i>d</i>',
    meaning: 'A distant galaxy’s recession speed v grows in step with its distance d. The expansion rate H₀ is about 70 km/s per megaparsec (about 3.26 million light-years).',
  },
  tryThis: [
    'Click any galaxy dot on the sheet to stand on it: all arrows switch to point away from your chosen galaxy.',
    'Notice that after switching galaxies, every dot on the Speed vs Distance graph still lands on the same straight line.',
    'Slide Expansion rate from 30 to 120 km/s per Mpc and watch the arrows lengthen and the graph line tilt steeper.',
    'Press Play (or drag Stretch space) to watch the grid swell and galaxies drift farther apart over time.',
  ],
  predict: {
    question: 'You move from the centre galaxy to a galaxy near the edge of the sheet. Which way will the arrows on the other galaxies point?',
    options: ['Back toward the old centre galaxy', 'Away from your new home galaxy', 'Nowhere: the edge galaxies stand still'],
    answer: 1,
    check: 'Click any galaxy near the edge of the sheet, then look at the arrows and the graph.',
    explain: 'Every arrow flips to point away from your new home, and the dots stay on one straight line. Expansion looks the same from every galaxy, so there is no centre.',
  },
  quiz: [
    {
      q: 'You spot the Andromeda galaxy with binoculars on a dark night. What are you really seeing?',
      options: ['Andromeda exactly as it looks tonight', 'Light that left it 2.5 million years ago', 'Light that left it a few years ago'],
      answer: 1,
      why: 'Andromeda is about 2.5 million light-years away, so its light has travelled for about 2.5 million years. You see the galaxy as it was back then.',
    },
    {
      q: 'Galaxy A is twice as far from us as galaxy B. How fast does A move away compared with B?',
      options: ['About twice as fast', 'At the same speed', 'More slowly, being farther'],
      answer: 0,
      why: 'Twice the distance means twice as much stretching space in between, like raisins in rising dough. So galaxy A moves away about twice as fast.',
    },
    {
      q: 'Almost every distant galaxy is moving away from us. Does that put the Milky Way at the centre of the universe?',
      options: ['Yes, the Big Bang started right here', 'Yes, since they all move away from us', 'No, every galaxy sees the same thing'],
      answer: 2,
      why: 'Space is stretching everywhere at once. From any galaxy, all the others move away and the farthest move fastest, so there is no centre.',
    },
  ],
  sources: [
    { title: 'OpenStax Astronomy 2e, section 26.5 — The Expanding Universe', url: 'https://openstax.org/books/astronomy-2e/pages/26-5-the-expanding-universe' },
    { title: 'OpenStax Astronomy 2e, section 29.1 — The Age of the Universe', url: 'https://openstax.org/books/astronomy-2e/pages/29-1-the-age-of-the-universe' },
    { title: 'NASA WMAP — How Old is the Universe?', url: 'https://map.gsfc.nasa.gov/universe/uni_age.html' },
    { title: 'Nobel Prize in Physics 1978 — Cosmic Microwave Background', url: 'https://www.nobelprize.org/prizes/physics/1978/summary/' },
    { title: 'Nobel Prize in Physics 2011 — The Accelerating Universe', url: 'https://www.nobelprize.org/prizes/physics/2011/summary/' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 14 / 10,
      minHeight: 350,
      maxHeight: 540,
      label: 'Expanding sheet of galaxies with recession arrows and a speed-versus-distance Hubble plot',
    });

    const rand = lab.rng(138);
    // Comoving galaxy positions in Mpc at scale = 1.0 (well spaced so labels and arrows stay clear)
    const galaxies = [{ u: 0, v: 0, id: 1 }];
    let tries = 0;
    while (galaxies.length < 24 && tries < 700) {
      tries++;
      const u = rand.range(-36, 36);
      const v = rand.range(-32, 32);
      if (Math.hypot(u, v) > 38) continue;
      if (galaxies.some((g) => Math.hypot(g.u - u, g.v - v) < 9.2)) continue;
      galaxies.push({ u, v, id: galaxies.length + 1 });
    }

    let homeIdx = 0;
    let h0 = 70;         // km/s per Mpc (30..120)
    let scale = 1.0;     // scale factor a (0.5..2.0)
    let showGrid = true;
    let playing = !lab.reducedMotion;
    let screenPts = [];  // cached [{ idx, x, y }] for hit-testing

    const h0Slider = lab.slider({
      label: 'Expansion rate',
      min: 30,
      max: 120,
      step: 1,
      value: h0,
      format: (v) => `${Math.round(v)} km/s/Mpc`,
      hint: 'Measured universe: about 67–73 km/s per megaparsec.',
      onInput: (v) => {
        h0 = v;
        updateReadouts();
        draw();
      },
    });

    const scaleSlider = lab.slider({
      label: 'Stretch space',
      min: 0.5,
      max: 2.0,
      step: 0.01,
      value: scale,
      format: (v) => `${v.toFixed(2)}×`,
      onInput: (v) => {
        scale = v;
        updateReadouts();
        draw();
      },
    });

    lab.toggle({
      label: 'Show stretching grid',
      value: showGrid,
      onChange: (v) => {
        showGrid = v;
        draw();
      },
    });

    const btns = lab.buttons([
      {
        label: playing ? 'Pause' : 'Play',
        onClick: (btn) => {
          playing = !playing;
          btn.textContent = playing ? 'Pause' : 'Play';
        },
      },
      {
        label: 'Switch galaxy',
        onClick: () => {
          homeIdx = (homeIdx + 1) % galaxies.length;
          updateReadouts();
          draw();
        },
      },
      {
        label: 'Reset',
        onClick: () => {
          homeIdx = 0;
          h0Slider.set(70);
          scaleSlider.set(1.0);
          updateReadouts();
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'home', label: 'Standing on' },
      { key: 'rate', label: 'Expansion rate' },
      { key: 'far', label: 'Farthest galaxy' },
      { key: 'speed', label: 'Its recession speed' },
    ]);

    lab.caption('Left: click any galaxy to stand on it — arrows show every other galaxy moving away. Right: speed vs distance stays a straight line from any galaxy.');

    function computeRelative() {
      const home = galaxies[homeIdx];
      return galaxies.map((g, idx) => {
        const dx = (g.u - home.u) * scale; // Mpc
        const dy = (g.v - home.v) * scale; // Mpc
        const d = Math.hypot(dx, dy);
        const speed = h0 * d; // km/s
        return { idx, id: g.id, dx, dy, d, speed };
      });
    }

    function updateReadouts() {
      const rel = computeRelative();
      let farthest = rel[0];
      for (const r of rel) if (r.d > farthest.d) farthest = r;
      out.set('home', homeIdx === 0 ? 'Galaxy #1 (centre)' : `Galaxy #${galaxies[homeIdx].id}`);
      out.set('rate', `${Math.round(h0)} km/s per Mpc`);
      out.set('far', `${fmt(farthest.d, 1, 'Mpc')}`);
      out.set('speed', `${Math.round(farthest.speed).toLocaleString('en-US')} km/s`);
    }

    // Click or drag-tap any galaxy on the sheet to stand on it (24px touch-friendly hit radius).
    lab.drag(view, {
      hit(x, y) {
        let best = null;
        let bestDist = 26;
        for (const p of screenPts) {
          const d = Math.hypot(x - p.x, y - p.y);
          if (d < bestDist) {
            bestDist = d;
            best = p.idx;
          }
        }
        return best;
      },
      move(idx, x, y, e) {
        if (e?.type === 'keydown') {
          // Keyboard: hop to the nearest galaxy in the direction of the arrow key.
          const from = screenPts.find((p) => p.idx === homeIdx);
          if (!from) return;
          const dx = Math.sign(x - from.x);
          const dy = Math.sign(y - from.y);
          let best = null;
          let bestScore = Infinity;
          for (const p of screenPts) {
            const along = (p.x - from.x) * dx + (p.y - from.y) * dy;
            const across = Math.abs((p.x - from.x) * dy - (p.y - from.y) * dx);
            if (p.idx === homeIdx || along <= 0) continue;
            const score = along + 2 * across;
            if (score < bestScore) { bestScore = score; best = p.idx; }
          }
          if (best === null) return;
          idx = best;
        }
        if (idx !== homeIdx) {
          homeIdx = idx;
          updateReadouts();
          draw();
        }
      },
      keys() {
        const home = screenPts.find((p) => p.idx === homeIdx);
        if (!home) return [];
        return [{ item: homeIdx, x: home.x, y: home.y, label: `home galaxy #${galaxies[homeIdx].id} (arrows hop to a neighbour)` }];
      },
      cursor: 'pointer',
    });

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const stacked = w < 540;
      const pad = stacked ? 12 : 16;

      const sheet = stacked
        ? { x: pad, y: pad, w: w - 2 * pad, h: Math.round((h - 3 * pad) * 0.54) }
        : { x: pad, y: pad, w: Math.round((w - 3 * pad) * 0.57), h: h - 2 * pad };

      const chart = stacked
        ? { x: pad, y: sheet.y + sheet.h + pad + 8, w: w - 2 * pad, h: h - (sheet.y + sheet.h + 2 * pad + 8) }
        : { x: sheet.x + sheet.w + pad + 10, y: pad, w: w - (sheet.x + sheet.w + 2 * pad + 10), h: h - 2 * pad };

      const rel = computeRelative();
      const home = galaxies[homeIdx];

      // --- 1. Expanding sheet view ---
      ctx.save();
      ctx.fillStyle = c.dark ? '#17161a' : '#f0ece2';
      ctx.beginPath();
      ctx.roundRect(sheet.x, sheet.y, sheet.w, sheet.h, 6);
      ctx.fill();
      ctx.clip();

      const cx = sheet.x + sheet.w * 0.5;
      const cy = sheet.y + sheet.h * 0.5;
      // Pixels per Mpc (fixed ruler so stretching space visibly moves galaxies outward!)
      const pxPerMpc = Math.min(sheet.w, sheet.h) / 92;

      // Comoving coordinate grid that visibly stretches with `scale`
      if (showGrid) {
        const stepMpc = 12 * scale;
        const stepPx = stepMpc * pxPerMpc;
        const offX = ((-home.u * scale) * pxPerMpc) % stepPx;
        const offY = ((-home.v * scale) * pxPerMpc) % stepPx;
        ctx.strokeStyle = c.rule;
        ctx.globalAlpha = c.dark ? 0.55 : 0.75;
        ctx.lineWidth = 1;
        for (let gx = cx + offX - Math.ceil(sheet.w / stepPx) * stepPx; gx <= sheet.x + sheet.w + stepPx; gx += stepPx) {
          ctx.beginPath();
          ctx.moveTo(Math.round(gx) + 0.5, sheet.y);
          ctx.lineTo(Math.round(gx) + 0.5, sheet.y + sheet.h);
          ctx.stroke();
        }
        for (let gy = cy + offY - Math.ceil(sheet.h / stepPx) * stepPx; gy <= sheet.y + sheet.h + stepPx; gy += stepPx) {
          ctx.beginPath();
          ctx.moveTo(sheet.x, Math.round(gy) + 0.5);
          ctx.lineTo(sheet.x + sheet.w, Math.round(gy) + 0.5);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Draw galaxies and recession arrows
      screenPts = [];
      for (const r of rel) {
        const gx = cx + r.dx * pxPerMpc;
        const gy = cy + r.dy * pxPerMpc;
        const inView = gx >= sheet.x + 6 && gx <= sheet.x + sheet.w - 6 && gy >= sheet.y + 20 && gy <= sheet.y + sheet.h - 14;
        if (inView) screenPts.push({ idx: r.idx, x: gx, y: gy });

        if (r.idx === homeIdx) continue;

        // Recession arrow proportional to v = H0 * d (capped softly so arrows stay tidy)
        if (r.d > 0.5) {
          const ux = r.dx / r.d;
          const uy = r.dy / r.d;
          const arrowPx = clamp(r.speed * 0.0115, 7, 50);
          const hotness = clamp(r.speed / 3600, 0, 1);
          const col = hotness > 0.55 ? c.hot : c.accent;
          arrow(ctx, gx + ux * 6, gy + uy * 6, gx + ux * (6 + arrowPx), gy + uy * (6 + arrowPx), {
            color: col, width: 1.7, head: 6.5,
          });
        }

        // Galaxy dot
        ctx.fillStyle = r.speed > 2100 ? c.hot : c.accent;
        ctx.beginPath();
        ctx.arc(gx, gy, 4.3, 0, TAU);
        ctx.fill();
      }

      // Highlight chosen home galaxy at centre
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 9.5, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = c.ink;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, TAU);
      ctx.fill();
      label(ctx, 'You are here', cx, cy - 14, { color: c.ink, size: 11, align: 'center', weight: 600 });

      // Sheet header & scale indicator
      label(ctx, 'Click any galaxy to stand on it', sheet.x + 10, sheet.y + 18, { color: c.muted, size: 11, weight: 600 });
      label(ctx, `Stretch ${scale.toFixed(2)}×`, sheet.x + sheet.w - 10, sheet.y + 18, {
        color: c.muted, size: 11, align: 'right', font: 'mono',
      });

      // Fixed 10 Mpc ruler at bottom-left of sheet
      const barPx = 10 * pxPerMpc;
      const bx0 = sheet.x + 12;
      const by0 = sheet.y + sheet.h - 14;
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bx0, by0 - 3); ctx.lineTo(bx0, by0 + 3);
      ctx.moveTo(bx0, by0); ctx.lineTo(bx0 + barPx, by0);
      ctx.moveTo(bx0 + barPx, by0 - 3); ctx.lineTo(bx0 + barPx, by0 + 3);
      ctx.stroke();
      label(ctx, '10 Mpc', bx0 + barPx + 6, by0 + 4, { color: c.muted, size: 11, font: 'mono' });

      ctx.restore();

      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(sheet.x + 0.5, sheet.y + 0.5, sheet.w - 1, sheet.h - 1, 6);
      ctx.stroke();

      // --- 2. Speed vs Distance (Hubble's law) plot ---
      const pTop = chart.y + 22;
      const pBot = chart.y + chart.h - 26;
      const pH = Math.max(76, pBot - pTop);
      const pX = chart.x + 4;
      const pW = chart.w - 8;

      label(ctx, 'Speed vs distance', pX, chart.y + 11, {
        color: c.muted, size: 11, weight: 600,
      });
      label(ctx, `Slope = ${Math.round(h0)} km/s/Mpc`, pX + pW, chart.y + 11, {
        color: c.accent, size: 11, align: 'right', weight: 600, font: 'mono',
      });

      const maxD = 60;   // Mpc
      const maxV = 6000; // km/s

      const lineEndD = Math.min(maxD, maxV / h0);
      const { mx, my } = plot(ctx, {
        x: pX,
        y: pTop,
        w: pW,
        h: pH,
        xmin: 0,
        xmax: maxD,
        ymin: 0,
        ymax: maxV,
        xlabel: 'Distance (Mpc)',
        ylabel: 'Speed (km/s)',
        c,
        grid: 4,
        series: [
          { data: [[0, 0], [lineEndD, h0 * lineEndD]], color: c.accent, width: 1.75, dash: [5, 4] },
        ],
      });

      // Clean axis tick numbers
      label(ctx, '0', pX + 2, pTop + pH + 14, { color: c.muted, size: 11, font: 'mono' });
      label(ctx, '30', mx(30), pTop + pH + 14, { color: c.muted, size: 11, align: 'center', font: 'mono' });
      label(ctx, '6 000', pX + 4, pTop + 24, { color: c.muted, size: 11, font: 'mono' });
      label(ctx, '3 000', pX + 4, my(3000) - 4, { color: c.muted, size: 11, font: 'mono' });

      // Plot every galaxy as a crisp dot on the line
      for (const r of rel) {
        if (r.d > maxD || r.speed > maxV) continue;
        const px = mx(r.d);
        const py = my(r.speed);
        ctx.fillStyle = r.idx === homeIdx ? c.ink : r.speed > 2100 ? c.hot : c.accent;
        ctx.beginPath();
        ctx.arc(px, py, r.idx === homeIdx ? 4.5 : 3.4, 0, TAU);
        ctx.fill();
      }
    }

    view.onResize = () => draw();
    updateReadouts();
    draw();

    lab.loop((dt) => {
      if (!playing) return;
      // Gentle continuous stretching; loops smoothly from 2.0 back to 0.65 so the motion stays visible.
      let next = scale + dt * (h0 / 70) * 0.14;
      if (next > 2.0) next = 0.65;
      scale = next;
      scaleSlider.value = scale;
      updateReadouts();
      draw();
    });
  },
};
