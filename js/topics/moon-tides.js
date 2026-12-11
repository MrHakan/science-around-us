import { clamp, fmt, label, arrow, plot, TAU } from '../kit.js';

// Lab model: top-down Sun-Earth-Moon geometry over one synodic month (29.53 days).
// Phase illumination f = (1 - cos θ)/2. Equilibrium tide height combines Moon's pull
// cos(2(α - θ)) and Sun's pull 0.46 cos(2α), giving relative range 1.46 at spring tides
// (new and full moon) and 0.54 at neap tides (first and third quarter).

const SYNODIC = 29.53;
const SUN_TIDE = 0.46; // Sun's tidal force relative to the Moon's

function phaseName(day) {
  const f = ((day % SYNODIC) + SYNODIC) % SYNODIC / SYNODIC;
  if (f < 0.03 || f >= 0.97) return 'New moon';
  if (f < 0.22) return 'Waxing crescent';
  if (f < 0.28) return 'First quarter';
  if (f < 0.47) return 'Waxing gibbous';
  if (f < 0.53) return 'Full moon';
  if (f < 0.72) return 'Waning gibbous';
  if (f < 0.78) return 'Third quarter';
  return 'Waning crescent';
}

function tideInfo(theta) {
  // Resultant equilibrium tidal amplitude relative to Moon alone (= 1.0)
  const amp = Math.sqrt(1 + SUN_TIDE * SUN_TIDE + 2 * SUN_TIDE * Math.cos(2 * theta));
  let type = 'Moderate tide';
  if (amp >= 1.35) type = 'Spring tide (largest)';
  else if (amp <= 0.72) type = 'Neap tide (smallest)';
  // Angle of maximum bulge (half of resultant 2θ vector)
  const rx = Math.cos(2 * theta) + SUN_TIDE;
  const ry = Math.sin(2 * theta);
  const peakAngle = 0.5 * Math.atan2(ry, rx);
  return { amp, type, peakAngle };
}

export default {
  id: 'moon-tides',
  title: 'The Moon: phases and tides',
  field: 'earth',
  simple: [
    'The Moon does not make its own light — half of it is always lit by the Sun, and its changing shape is how much of that lit half we see.',
    'The Moon’s gravity pulls harder on the near side of Earth than on the far side, stretching the oceans into two bulges.',
    'As Earth spins beneath those bulges, most coasts see two high tides and two low tides roughly every day.',
  ],
  sections: [
    {
      title: 'Why the Moon changes shape',
      body: `<p>Watch the Moon over a month and it seems to grow from a thin sliver into a bright round disk, then shrink back to nothing. The Moon itself does not change shape, and no shadow is covering it.</p>
      <p>The Moon shines because sunlight bounces off its rocky surface. At every moment, half of the Moon faces the Sun and is bright, while the other half faces away in darkness. As the Moon orbits Earth, we view that sunlit half from different angles, creating its <span class="term" data-def="The repeating shapes of the sunlit part of the Moon seen from Earth over a month.">phases</span>.</p>
      <p>At new moon, the Moon sits between Earth and the Sun, so its dark side faces us. About two weeks later, at full moon, it sits on the far side of Earth, so we see the whole lit face. The full cycle takes about 29.5 days, and the Moon always keeps the same side turned toward Earth.</p>`,
    },
    {
      title: 'Shadows make eclipses, not phases',
      body: `<p>Many people guess that a crescent moon is Earth’s shadow falling across the Moon. That only happens during a lunar <span class="term" data-def="When one body blocks sunlight from another. In a lunar eclipse the Moon passes into Earth’s shadow; in a solar eclipse the Moon hides the Sun from part of Earth.">eclipse</span>, when the Moon turns dim and copper-red for a few hours.</p>
      <p>Eclipses do not happen every month because the Moon’s orbit is tilted by about 5 degrees compared with Earth’s path round the Sun. On most orbits the Moon passes slightly above or below Earth’s shadow, and its own shadow misses Earth.</p>`,
    },
    {
      title: 'Why the sea rises and falls twice a day',
      body: `<p>Spend a day at an ocean beach and the waterline will creep high up the sand, then pull far back, twice before the next morning. These steady rises and falls are the <span class="term" data-def="The regular rise and fall of ocean water caused by the uneven gravitational pull of the Moon and the Sun.">tides</span>.</p>
      <p>Gravity weakens with distance. The Moon pulls slightly harder on the ocean facing it than on Earth’s centre, drawing water into a bulge on the near side. It also pulls Earth’s centre slightly harder than the ocean on the far side, leaving a second bulge behind on the opposite side.</p>
      <p>Earth spins beneath these two bulges once a day. Because the Moon moves forward in its orbit while Earth turns, a coast passes under two high tides about every 24 hours and 50 minutes — roughly 12 hours and 25 minutes apart.</p>`,
    },
    {
      title: 'Spring tides, neap tides and coastlines',
      body: `<p>The Sun is vastly heavier than the Moon, yet it is far away, so its tidal pull on Earth is only about 46 percent as strong as the Moon’s. Even so, it makes a clear difference every two weeks.</p>
      <p>At new moon and full moon, the Sun, Earth and Moon line up. Their tidal pulls add together to produce extra-large <span class="term" data-def="Tides with the largest difference between high and low water, happening near new and full moon when Sun and Moon line up.">spring tides</span>. At first and third quarter, the Sun and Moon pull at right angles, partly cancelling each other to make smaller <span class="term" data-def="Tides with the smallest difference between high and low water, happening near quarter moons when Sun and Moon pull at right angles.">neap tides</span>.</p>
      <p>Coastline shape decides how big a tide actually gets. Funnel-shaped bays such as the Bay of Fundy in Canada can see water rise and fall by up to about 16 metres. Almost enclosed seas such as the Mediterranean see tides of only a few tens of centimetres along most coasts. In the Bosphorus the tide is just a few centimetres.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Sailors and coastal towns linked high tides to the Moon’s phases for thousands of years, long before anyone knew how gravity worked. In 1687 Isaac Newton used his law of universal gravitation to explain why there are two bulges rather than one: tides come from the difference in gravitational pull across Earth’s diameter, which drops off with the cube of distance.</p>
      <p>Astronomers also worked out why the phase cycle (about 29.5 days) is longer than the Moon’s true orbit around Earth (about 27.3 days). While the Moon goes once around Earth, Earth moves roughly a twelfth of the way around the Sun, so the Moon needs about two extra days to line up with the Sun again.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The diagram is not to scale: the real Moon sits about 30 Earth widths away, and the Sun is nearly 400 times farther still. Ocean tidal bulges are also hugely exaggerated — in the open ocean they are less than a metre high, not a thick ring around Earth. Real tides are delayed by friction and steered by continents and seabed depth, so high water rarely lines up directly under the Moon on a real coast.</p>`,
    },
  ],
  everyday: [
    'Harbour boats rest on mud at low tide and float high beside the pier six hours later.',
    'A half-lit moon is easy to spot in the afternoon sky around first quarter, because it then sits a quarter of the way round the sky from the Sun.',
    'Coastal flood warnings are most common when a storm arrives during a spring high tide at new or full moon.',
    'Tide tables shift about 50 minutes later each day as the Moon advances along its orbit.',
  ],
  misconception: {
    wrong: 'The Moon’s phases happen because Earth’s shadow covers part of the Moon.',
    right: 'Half of the Moon is always lit by the Sun; phases are the changing fraction of that sunlit half we see from Earth. Earth’s shadow causes lunar eclipses, not monthly phases.',
  },
  relation: {
    formula: 'tidal stretch ∝ <sup><i>M</i></sup>⁄<sub><i>d</i><sup>3</sup></sub>',
    meaning: 'Tidal stretching grows with a body’s mass M and shrinks with the cube of its distance d. Because the Moon is so much closer than the Sun, its smaller mass still wins by more than two to one.',
  },
  tryThis: [
    'Drag the Moon around its orbit or move the Day slider and watch the “Seen from Earth” circle change phase.',
    'Click “New” or “Full” to line up Sun, Earth and Moon: watch the ocean bulge stretch into a big spring tide.',
    'Click “1st quarter” to put the Moon at right angles to the Sun: the Sun’s pull works against the Moon, making a small neap tide.',
    'Switch off “Show Sun’s tidal pull” to compare the combined ocean bulge with the Sun’s smaller dashed oval.',
  ],
  predict: {
    question: 'From Earth the Moon looks like a thin crescent. Seen from far above, how much of the Moon is lit by the Sun?',
    options: ['Just the crescent; Earth’s shadow covers the rest', 'Half of it: the side that faces the Sun', 'Almost none, as it sits between us and the Sun'],
    answer: 1,
    check: 'Click “Reset” for a crescent at day 4.5, then compare the Moon in the top-down view with “Moon seen from Earth”.',
    explain: 'The top-down view always shows half the Moon lit, on the side facing the Sun. The phase is how much of that lit half faces Earth. Earth’s shadow plays no part.',
  },
  quiz: [
    {
      q: 'The Moon goes round Earth every month. Why is there not a lunar eclipse at every full moon?',
      options: ['The Moon’s tilted orbit usually carries it past Earth’s shadow', 'Earth’s shadow is too short to reach the Moon most months', 'Lunar eclipses only happen in winter, when nights are long'],
      answer: 0,
      why: 'The Moon’s orbit is tilted by about 5 degrees compared with Earth’s path round the Sun. Most months, the full moon passes just above or below Earth’s shadow, so no eclipse happens.',
    },
    {
      q: 'On a coast with two tides a day, high tide comes at 8:00 in the morning. When is the next high tide?',
      options: ['At about 8:00 tomorrow morning', 'At about 8:25 this evening', 'At exactly 8:00 this evening'],
      answer: 1,
      why: 'Earth spins beneath two tidal bulges, but the Moon moves on along its orbit meanwhile. So high tides come about 12 hours and 25 minutes apart, not exactly 12 hours.',
    },
    {
      q: 'Tides along a coast are biggest around new moon and full moon. Why?',
      options: ['The Moon is always closest to Earth at those times', 'The Moon pulls harder when its face is fully lit', 'The Sun and Moon line up, so their pulls add together'],
      answer: 2,
      why: 'At new and full moon, the Sun, Earth and Moon line up. The Sun’s tidal pull, about 46 percent of the Moon’s, adds to it and makes spring tides. At quarter moons the pulls partly cancel.',
    },
  ],
  sources: [
    { title: 'OpenStax Astronomy 2e, section 4.5 — Phases and Motions of the Moon', url: 'https://openstax.org/books/astronomy-2e/pages/4-5-phases-and-motions-of-the-moon' },
    { title: 'OpenStax Astronomy 2e, section 4.6 — Ocean Tides and the Moon', url: 'https://openstax.org/books/astronomy-2e/pages/4-6-ocean-tides-and-the-moon' },
    { title: 'NOAA — Tides and Water Levels Tutorial', url: 'https://oceanservice.noaa.gov/education/tutorial_tides/welcome.html' },
    { title: 'NASA Science — Moon Phases', url: 'https://science.nasa.gov/moon/moon-phases/' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 310,
      maxHeight: 500,
      label: 'Top-down view of the Moon orbiting Earth with ocean tidal bulges, Moon phase seen from Earth, and daily tide chart',
    });

    const DEFAULT_DAY = 4.5; // Waxing crescent — immediately shows half-lit Moon vs crescent view
    let day = DEFAULT_DAY;
    let showSunTide = true;
    let playing = false;
    let earthSpin = 0; // gentle rotation of coast pin when playing
    let orbitGeom = { cx: 180, cy: 170, orbitR: 110, moonX: 0, moonY: 0 };

    const daySlider = lab.slider({
      label: 'Day in cycle',
      min: 0,
      max: 29.5,
      step: 0.1,
      value: day,
      unit: 'd',
      digits: 1,
      hint: 'Or drag the Moon directly around its orbit.',
      onInput: (v) => { day = v; draw(); updateReadouts(); },
    });

    lab.toggle({
      label: 'Show Sun’s tidal pull',
      value: showSunTide,
      onChange: (v) => { showSunTide = v; draw(); },
    });

    const [playBtn] = lab.buttons([
      {
        label: 'Play orbit',
        kind: 'primary',
        onClick: (btn) => {
          playing = !playing;
          btn.textContent = playing ? 'Pause' : 'Play orbit';
        },
      },
      { label: 'New', onClick: () => { playing = false; playBtn.textContent = 'Play orbit'; daySlider.set(0); } },
      { label: '1st quarter', onClick: () => { playing = false; playBtn.textContent = 'Play orbit'; daySlider.set(7.4); } },
      { label: 'Full', onClick: () => { playing = false; playBtn.textContent = 'Play orbit'; daySlider.set(14.8); } },
      {
        label: 'Reset',
        onClick: () => {
          playing = false;
          playBtn.textContent = 'Play orbit';
          daySlider.set(DEFAULT_DAY);
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'phase', label: 'Moon phase' },
      { key: 'lit', label: 'Lit fraction' },
      { key: 'tide', label: 'Tide type' },
      { key: 'range', label: 'Tidal range' },
    ]);

    lab.caption('View from above Earth’s North Pole. Sunlight enters from the right; ocean tidal bulges are greatly exaggerated to show spring and neap tides.');

    function updateReadouts() {
      const theta = (day / SYNODIC) * TAU;
      const litPct = ((1 - Math.cos(theta)) / 2) * 100;
      const t = tideInfo(theta);
      out.set('phase', phaseName(day));
      out.set('lit', fmt(litPct, 0, '%'));
      out.set('tide', t.type);
      out.set('range', `${fmt(t.amp, 2)}× Moon alone`);
    }

    // Drag the Moon around its orbit
    lab.drag(view, {
      hit(x, y) {
        const dMoon = Math.hypot(x - orbitGeom.moonX, y - orbitGeom.moonY);
        if (dMoon <= 30) return 'moon';
        const dCenter = Math.hypot(x - orbitGeom.cx, y - orbitGeom.cy);
        if (Math.abs(dCenter - orbitGeom.orbitR) <= 22) return 'moon';
        return null;
      },
      move(_item, x, y) {
        // Angle anticlockwise from right (+x), remembering canvas y points down
        let ang = Math.atan2(-(y - orbitGeom.cy), x - orbitGeom.cx);
        if (ang < 0) ang += TAU;
        const newDay = clamp((ang / TAU) * SYNODIC, 0, 29.5);
        daySlider.set(Math.round(newDay * 10) / 10);
      },
      keys: () => [{ item: 'moon', x: orbitGeom.moonX, y: orbitGeom.moonY, label: 'Moon' }],
    });

    function drawOrbitView(ctx, c, x0, y0, ow, oh, theta, t) {
      label(ctx, 'Top-down view (above North Pole)', x0 + 6, y0 + 14, { color: c.muted, size: 11, weight: 600 });

      const cx = x0 + ow * 0.46;
      const cy = y0 + oh * 0.54;
      const orbitR = clamp(Math.min(ow * 0.34, oh * 0.36), 60, 128);
      const earthR = clamp(orbitR * 0.23, 18, 28);
      const moonR = clamp(orbitR * 0.125, 11, 16);

      // Incoming sunlight arrows from the right
      const sunX1 = x0 + ow - 8;
      const sunX2 = Math.max(cx + orbitR + 24, x0 + ow - 44);
      if (sunX1 - sunX2 > 14) {
        for (let i = -2; i <= 2; i++) {
          const sy = cy + i * Math.min(34, orbitR * 0.34);
          arrow(ctx, sunX1, sy, sunX2, sy, { color: c.warn, width: 1.6, head: 6 });
        }
        label(ctx, 'Sunlight', sunX1, cy - Math.min(34, orbitR * 0.34) * 2 - 12, {
          color: c.warn, size: 11, weight: 600, align: 'right',
        });
      }

      // Orbit path
      ctx.save();
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, orbitR, 0, TAU);
      ctx.stroke();
      ctx.restore();

      // Optional dashed Sun tidal bulge (aligned along horizontal axis)
      if (showSunTide) {
        ctx.save();
        ctx.strokeStyle = c.warn;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        const steps = 96;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * TAU;
          const r = earthR + 10 + 9.5 * SUN_TIDE * Math.cos(2 * a);
          const px = cx + r * Math.cos(a);
          const py = cy - r * Math.sin(a);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // Combined ocean tidal bulge around Earth (Moon + Sun)
      const baseOcean = earthR + 10;
      const tideScale = clamp(orbitR * 0.095, 7, 11.5);
      ctx.save();
      ctx.fillStyle = c.dark ? 'rgba(116, 173, 232, 0.34)' : 'rgba(47, 111, 179, 0.25)';
      ctx.strokeStyle = c.cold;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const steps = 96;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * TAU;
        const hTide = Math.cos(2 * (a - theta)) + SUN_TIDE * Math.cos(2 * a);
        const r = baseOcean + tideScale * hTide;
        const px = cx + r * Math.cos(a);
        const py = cy - r * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // High-tide marker label near one bulge crest
      const peakR = baseOcean + tideScale * t.amp + 13;
      const lblAng = t.peakAngle;
      const lx = cx + peakR * Math.cos(lblAng);
      const ly = cy - peakR * Math.sin(lblAng);
      if (ow > 240) {
        label(ctx, 'High tide', lx, ly, {
          color: c.cold, size: 11, weight: 600,
          align: Math.cos(lblAng) >= 0 ? 'left' : 'right',
          baseline: 'middle',
        });
      }

      // Earth disk (right half sunlit, left half dark)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, earthR, 0, TAU);
      ctx.clip();
      ctx.fillStyle = c.dark ? '#172030' : '#3a4659';
      ctx.fillRect(cx - earthR, cy - earthR, earthR, earthR * 2);
      ctx.fillStyle = c.dark ? '#3b6a94' : '#8db8dc';
      ctx.fillRect(cx, cy - earthR, earthR, earthR * 2);
      ctx.restore();

      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(cx, cy, earthR, 0, TAU);
      ctx.stroke();

      // Small rotating coast pin on Earth's surface
      const pinX = cx + (earthR - 3) * Math.cos(earthSpin);
      const pinY = cy - (earthR - 3) * Math.sin(earthSpin);
      ctx.fillStyle = c.hot;
      ctx.beginPath();
      ctx.arc(pinX, pinY, 2.8, 0, TAU);
      ctx.fill();

      label(ctx, 'Earth', cx, cy + earthR + 24, { color: c.ink, size: 11, weight: 600, align: 'center' });

      // Line of sight from Earth to Moon (subtle)
      const moonX = cx + orbitR * Math.cos(theta);
      const moonY = cy - orbitR * Math.sin(theta);
      orbitGeom = { cx, cy, orbitR, moonX, moonY };

      ctx.save();
      ctx.strokeStyle = c.faint;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(cx + earthR * Math.cos(theta), cy - earthR * Math.sin(theta));
      ctx.lineTo(moonX - moonR * Math.cos(theta), moonY + moonR * Math.sin(theta));
      ctx.stroke();
      ctx.restore();

      // Moon disk (always right half lit by Sun, left half dark)
      ctx.save();
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, TAU);
      ctx.clip();
      ctx.fillStyle = c.dark ? '#23221f' : '#4b4843';
      ctx.fillRect(moonX - moonR, moonY - moonR, moonR, moonR * 2);
      ctx.fillStyle = c.dark ? '#ebe2c7' : '#f7ecc8';
      ctx.fillRect(moonX, moonY - moonR, moonR, moonR * 2);
      ctx.restore();

      // Moon outline + Earth-facing dot (shows tidal locking)
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, TAU);
      ctx.stroke();

      const faceX = moonX - (moonR - 3.5) * Math.cos(theta);
      const faceY = moonY + (moonR - 3.5) * Math.sin(theta);
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.arc(faceX, faceY, 2.5, 0, TAU);
      ctx.fill();

      // Moon label offset radially outward
      const mLx = moonX + (moonR + 13) * Math.cos(theta);
      const mLy = moonY - (moonR + 13) * Math.sin(theta);
      label(ctx, 'Moon', clamp(mLx, x0 + 22, x0 + ow - 26), clamp(mLy, y0 + 26, y0 + oh - 22), {
        color: c.ink, size: 11, weight: 600, align: 'center', baseline: 'middle',
      });

      // Legend at bottom-left
      const legText = showSunTide
        ? 'Blue: total tide · Dashed yellow: Sun’s tide'
        : 'Blue: total ocean tidal bulge';
      label(ctx, legText, x0 + 6, y0 + oh - 6, { color: c.muted, size: 11 });
    }

    function drawEarthPhase(ctx, c, x0, y0, bw, bh, theta) {
      label(ctx, 'Moon seen from Earth', x0, y0 + 12, { color: c.muted, size: 11, weight: 600 });

      const cx = x0 + bw * 0.5;
      const r = clamp(Math.min(bw * 0.25, (bh - 48) * 0.44), 22, 46);
      const cy = y0 + 22 + r;

      // Dark disk (unlit part of Moon)
      const darkColor = c.dark ? '#252320' : '#3d3b37';
      const litColor = c.dark ? '#efe6ca' : '#f7ecc8';

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.fillStyle = darkColor;
      ctx.fill();
      ctx.clip();

      // Waxing: 0 < theta < pi (right side lit first); Waning: pi < theta < 2pi (left side lit)
      const waxing = theta <= Math.PI;
      const cosT = Math.cos(theta);

      // Lit semicircle
      ctx.fillStyle = litColor;
      ctx.beginPath();
      if (waxing) {
        ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
      } else {
        ctx.arc(cx, cy, r, Math.PI / 2, (3 * Math.PI) / 2);
      }
      ctx.closePath();
      ctx.fill();

      // Terminator ellipse
      const rx = Math.abs(cosT) * r;
      if (rx > 0.4) {
        ctx.fillStyle = cosT > 0 ? darkColor : litColor;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, r, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // Crisp rim
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.stroke();

      const litPct = ((1 - cosT) / 2) * 100;
      label(ctx, `${phaseName(day)} (${fmt(litPct, 0, '%')} lit)`, cx, cy + r + 16, {
        color: c.ink, size: 11, weight: 600, align: 'center',
      });
    }

    function drawTideChart(ctx, c, x0, y0, cw, ch, t) {
      label(ctx, 'Water level over one tidal day', x0, y0 + 12, { color: c.muted, size: 11, weight: 600 });

      const px = x0 + 30;
      const py = y0 + 22;
      const pw = Math.max(80, cw - 38);
      const ph = Math.max(58, ch - 44);

      const springRef = [];
      const current = [];
      const maxH = 24.83; // 24 h 50 min
      for (let i = 0; i <= 60; i++) {
        const hr = (i / 60) * maxH;
        const ang = (hr / maxH) * TAU;
        springRef.push([hr, 1.46 * Math.cos(2 * ang)]);
        current.push([hr, t.amp * Math.cos(2 * ang)]);
      }

      const { mx, my } = plot(ctx, {
        x: px, y: py, w: pw, h: ph,
        xmin: 0, xmax: maxH, ymin: -1.6, ymax: 1.6,
        grid: 4,
        c,
        series: [
          { data: springRef, color: c.faint, width: 1.1, dash: [3, 3] },
          { data: current, color: c.cold, width: 2.2 },
        ],
      });

      label(ctx, 'High', px - 4, my(1.3), { color: c.muted, size: 11, align: 'right', baseline: 'middle' });
      label(ctx, 'Low', px - 4, my(-1.3), { color: c.muted, size: 11, align: 'right', baseline: 'middle' });

      for (const [hr, txt] of [[0, '0 h'], [12.4, '12.4 h'], [24.8, '24.8 h']]) {
        label(ctx, txt, mx(hr), py + ph + 14, { color: c.muted, size: 11, align: 'center' });
      }
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const theta = (day / SYNODIC) * TAU;
      const t = tideInfo(theta);
      const pad = 12;
      const narrow = w < 480;

      if (narrow) {
        const topH = Math.round(h * 0.62);
        drawOrbitView(ctx, c, pad, pad, w - 2 * pad, topH - pad, theta, t);
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad, topH + 2);
        ctx.lineTo(w - pad, topH + 2);
        ctx.stroke();
        drawEarthPhase(ctx, c, pad, topH + 8, w - 2 * pad, h - topH - pad - 8, theta);
      } else {
        const splitX = Math.round(w * 0.60);
        drawOrbitView(ctx, c, pad, pad, splitX - pad * 1.5, h - 2 * pad, theta, t);

        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(splitX, pad);
        ctx.lineTo(splitX, h - pad);
        ctx.stroke();

        const rx = splitX + 14;
        const rw = w - rx - pad;
        const midY = Math.round(h * 0.48);
        drawEarthPhase(ctx, c, rx, pad, rw, midY - pad - 4, theta);

        ctx.strokeStyle = c.rule;
        ctx.beginPath();
        ctx.moveTo(rx, midY);
        ctx.lineTo(w - pad, midY);
        ctx.stroke();

        drawTideChart(ctx, c, rx, midY + 8, rw, h - midY - pad - 8, t);
      }
    }

    view.onResize = () => draw();

    lab.loop((dt) => {
      if (playing) {
        const speed = lab.reducedMotion ? 1.2 : 2.8; // days per second
        day += dt * speed;
        if (day > 29.5) day -= 29.5;
        earthSpin = (earthSpin + dt * 5.0) % TAU;
        daySlider.value = Math.round(day * 10) / 10;
        updateReadouts();
      }
      draw();
    });

    updateReadouts();
    draw();
  },
};
