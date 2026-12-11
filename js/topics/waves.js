import { clamp, fmt, label, arrow, TAU } from '../kit.js';

// Lab model: three wave views sharing exact wave kinematics v = f * λ (v = 12 cm/s).
// 1. Ripple tank: two coherent circular point sources S1 and S2 in a 40 x 24 cm tank,
//    rendered per-pixel with a right-edge time-averaged intensity profile and optional
//    analytic nodal curves where path difference equals (m + 1/2)λ (or mλ when out of phase).
// 2. 1-D transverse wave: travelling sine wave with two marked corks separated by d that
//    oscillate strictly vertically while the wave crest travels horizontally at speed v.
// 3. Longitudinal wave: tube of air particles oscillating horizontally around fixed rest
//    positions, showing travelling compressions and rarefactions plus a synced pressure trace.

const V_WAVE = 12.0; // cm/s
const TANK_W = 40.0; // cm
const TANK_H = 24.0; // cm
const RW = 192;
const RH = 116;

function parseColor(str) {
  // Parse #rrggbb or rgb(r, g, b) into [r, g, b]
  if (!str) return [128, 128, 128];
  const s = str.trim();
  if (s.startsWith('#')) {
    const hex = s.slice(1);
    if (hex.length === 3) {
      return [parseInt(hex[0] + hex[0], 16), parseInt(hex[1] + hex[1], 16), parseInt(hex[2] + hex[2], 16)];
    }
    return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  }
  const m = s.match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [128, 128, 128];
}

export default {
  id: 'waves',
  title: 'Waves carry energy, not matter',
  field: 'physics',
  simple: [
    'A wave is a travelling pattern that carries energy and information, while the water or air itself only wobbles in place.',
    'Every wave has a height, a spacing between crests, and a number of crests passing each second. Its speed is set by the material it travels through.',
    'When two waves overlap, they add up or cancel out — creating ripple patterns, musical beats, and noise-cancelling headphones.',
  ],
  sections: [
    {
      title: 'What moves when a wave passes',
      body: `<p>Drop a pebble into a still pond and rings of ripples race toward the bank. Yet a cork floating on the water does not ride the ripple to shore. It bobs up and down in almost the same spot and settles back once the rings pass.</p>
      <p>Every <span class="term" data-def="A travelling disturbance that carries energy and information without carrying the material along with it.">wave</span> works that way, from ocean swells and earthquake tremors to sound and radio signals. The pattern carries energy and information from place to place, while the material itself stays put.</p>`,
    },
    {
      title: 'Height, spacing, and crests per second',
      body: `<p>Four plain numbers describe any regular wave:</p>
      <ul>
        <li><strong><span class="term" data-def="The greatest distance the material moves from its resting spot. Taller ripples and louder sounds have larger amplitudes.">Amplitude</span></strong> — how far the material moves from its resting spot. Taller ripples and louder sounds have larger amplitudes.</li>
        <li><strong><span class="term" data-def="The distance from one wave crest to the next crest, or one squashed zone to the next.">Wavelength</span></strong> — the distance from one crest to the next crest.</li>
        <li><strong><span class="term" data-def="How many full wave cycles pass a point each second, measured in hertz.">Frequency</span></strong> — how many full cycles pass a point each second, measured in hertz.</li>
        <li><strong>Wave speed</strong> — how fast a crest moves forward, set by the material carrying it.</li>
      </ul>
      <p>Sound in dry air at room temperature travels at about 343 metres per second. Human ears hear frequencies from about 20 hertz up to 20 000 hertz. That corresponds to sound wavelengths from about 17 metres for a deep bass note down to about 1.7 centimetres for a high whistle.</p>`,
    },
    {
      title: 'Sideways shake or back-and-forth push',
      body: `<p>Waves shake their material in two main ways. In a <span class="term" data-def="A wave where the material shakes sideways, across the direction the wave is moving.">transverse wave</span>, the material shakes sideways — across the direction the wave travels. Ripples on a taut guitar string and light waves are transverse.</p>
      <p>In a <span class="term" data-def="A wave where the material pushes and pulls back and forth along the same line the wave travels.">longitudinal wave</span>, the material pushes and pulls back and forth along the travel line. That creates moving squashed zones (compressions) and stretched zones (rarefactions). Sound in air is longitudinal: each air molecule jiggles only a tiny distance around its spot while the pressure pulse crosses the room.</p>`,
    },
    {
      title: 'When waves overlap',
      body: `<p>Unlike solid objects, two waves can occupy the same place at the same time and pass straight through each other. Wherever they overlap, their heights add together — a rule called <span class="term" data-def="The rule that when two waves meet at the same spot, their heights add together.">superposition</span>.</p>
      <p>When two crests arrive together, they build a taller crest. When a crest meets an equal trough, they cancel to flat calm. That adding and cancelling is called <span class="term" data-def="The pattern formed when overlapping waves build each other up in some places and cancel out in others.">interference</span>.</p>
      <p>In a two-source ripple tank, the spots where waves always cancel line up into steady calm streaks called nodal lines. When two sound waves have slightly different frequencies, they drift in and out of step, making a pulsing loudness called beats. Musicians listen for beats when tuning strings, and noise-cancelling headphones use wave cancellation to quiet cabin hum.</p>`,
    },
    {
      title: 'Speed, frequency, and wave patterns',
      deeper: true,
      body: `<p>Because each full cycle advances a wave by one wavelength, wave speed <i>v</i> always equals frequency <i>f</i> multiplied by wavelength <i>λ</i> (<i>v</i> = <i>fλ</i>). Frequency is measured in hertz (Hz), where 1 Hz is one cycle per second, and 20 000 Hz is 20 kHz.</p>
      <p>When overlapping crests add to make a taller crest, physicists call it constructive interference. When a crest and an equal trough cancel out, they call it destructive interference.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1678, Christiaan Huygens explained reflection and refraction by picturing every wave front as a row of overlapping circular ripples. A century later, in 1787, Ernst Chladni dusted metal plates with sand and bowed their edges; the sand collected along quiet nodal lines, making wave interference visible. In 1801, Thomas Young shone light through two narrow slits and observed alternating bright and dark interference bands on a screen — the same geometry as the ripple tank above — proving that light itself behaves as a wave.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>Real water ripples weaken quickly as they spread and are damped by viscosity, and their speed actually depends on wavelength and water depth (an effect called dispersion). This ripple tank uses ideal circular waves with a single fixed speed and open walls that do not reflect waves back. In the sound view, the pressure wave is slowed down by thousands of times so individual particle motions can be followed by eye.</p>`,
    },
  ],
  everyday: [
    'A buoy bobs up and down as boat wakes roll past, returning to nearly the same spot once the water calms.',
    'Active noise-cancelling headphones listen to cabin hum and play an opposite-phase sound wave to cancel it out.',
    'Plucking two slightly out-of-tune guitar strings together produces a slow wah-wah beat whose rate equals the frequency difference.',
    'You see a distant firework burst before you hear the bang because light travels nearly a million times faster than sound in air.',
  ],
  misconception: {
    wrong: 'Sound travels across a room because air blown from the speaker flies all the way to your ear.',
    right: 'Each air molecule wobbles back and forth around its own spot. Only the pressure pattern — the wave — travels across the room.',
  },
  relation: {
    formula: '<i>v</i> = <i>f</i><i>λ</i>',
    meaning: 'Wave speed v equals frequency f (cycles per second, Hz) multiplied by wavelength λ (distance between consecutive crests, m).',
  },
  tryThis: [
    'Switch “View” to “Sideways wave” and watch Cork 1. It bobs strictly up and down while the wave crests travel right.',
    'Switch back to “Ripple tank” and drag Source 1 or Source 2 farther apart. Count how extra calm lines fan out across the tank.',
    'Turn on “Flip phase (half cycle)” in the ripple tank. Watch the bright centre streak flip into a calm line.',
    'Raise “Frequency” to shrink the wavelength. Watch the bright and calm bands pack closer together on the right-hand strength strip.',
  ],
  predict: {
    question: 'Wave crests travel to the right along a string with a cork on it. What does the cork do as the crests pass?',
    options: ['It rides along to the right with the crests', 'It bobs up and down in the same spot', 'It is pushed slowly toward the right edge'],
    answer: 1,
    check: 'Set “View” to “Sideways wave” and watch Cork 1 against its dashed line while the crests move right.',
    explain: 'Cork 1 only bobs straight up and down along its dashed line. The crests keep moving right, but no part of the string travels with them. The wave carries energy, not the material.',
  },
  quiz: [
    {
      q: 'At a stadium, fans stand up and sit down in turn, and a “wave” races around the stands. What actually travels around the stadium?',
      options: ['The fans themselves, seat by seat', 'The pattern of standing and sitting', 'A gust of air above the crowd'],
      answer: 1,
      why: 'Each fan stays in their own seat and only stands and sits. The pattern passes from fan to fan, just as a water wave moves on while the water bobs in place.',
    },
    {
      q: 'A singer slides from a deep note to a high note in the same room. What happens to the sound waves?',
      options: ['Their wavelength gets shorter', 'They travel faster through the air', 'They carry more air to your ear'],
      answer: 0,
      why: 'The air sets the speed, so every note travels at about 343 metres per second. A high note sends more waves each second, so each wave must be shorter to keep the same speed.',
    },
    {
      q: 'Two guitar strings are almost in tune. Played together, the sound swells and fades in a slow wah-wah. What causes this?',
      options: ['The strings brush against each other', 'The sound bounces back off the walls', 'The two waves drift in and out of step'],
      answer: 2,
      why: 'The two notes have slightly different frequencies, so their waves keep sliding in and out of step. In step they add up to a loud sound, and out of step they cancel. That pulsing is called beats.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 1, ch. 16 — Waves', url: 'https://openstax.org/books/university-physics-volume-1/pages/16-introduction' },
    { title: 'OpenStax University Physics Vol. 1, ch. 17 — Sound', url: 'https://openstax.org/books/university-physics-volume-1/pages/17-introduction' },
    { title: 'OpenStax University Physics Vol. 2, ch. 16 — Electromagnetic Waves', url: 'https://openstax.org/books/university-physics-volume-2/pages/16-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 280,
      maxHeight: 520,
      label: 'Interactive wave simulator with a two-source ripple tank, a 1-D transverse wave with bobbing corks, and a longitudinal sound wave',
    });

    let mode = 'ripple'; // 'string' | 'sound' | 'ripple'
    let freq = 1.8; // Hz
    let spacing = 12.0; // cm
    let flipPhase = false;
    let showGuides = true;
    let simTime = 0;
    let paused = false;

    // Source X position in ripple tank (cm from left edge)
    const SRC_X = 7.5;
    // Reference cork 1 X position in 1-D / sound modes (cm)
    let cork1X = 11.0;

    // Offscreen canvas for fast crisp ripple rendering
    const off = document.createElement('canvas');
    off.width = RW;
    off.height = RH;
    const offCtx = off.getContext('2d');
    const imgData = offCtx.createImageData(RW, RH);

    // Geometry cache for pointer hit-testing
    let geom = { tx: 0, ty: 0, tw: 1, th: 1, x1: 0, y1: 0, x2: 0, y2: 0 };

    // Controls
    const modeCtl = lab.choice({
      label: 'View',
      options: [
        { value: 'string', label: 'Sideways wave' },
        { value: 'sound', label: 'Sound wave' },
        { value: 'ripple', label: 'Ripple tank' },
      ],
      value: mode,
      onChange: (v) => {
        mode = v;
        updateReadouts();
        draw();
      },
    });

    const freqCtl = lab.slider({
      label: 'Frequency',
      min: 0.5,
      max: 3.5,
      step: 0.05,
      value: freq,
      unit: 'Hz',
      digits: 2,
      onInput: (v) => {
        freq = v;
        updateReadouts();
        draw();
      },
    });

    const spaceCtl = lab.slider({
      label: 'Spacing',
      min: 2.0,
      max: 20.0,
      step: 0.5,
      value: spacing,
      unit: 'cm',
      digits: 1,
      hint: 'Distance between the two ripple sources (or the two marked particles).',
      onInput: (v) => {
        spacing = v;
        updateReadouts();
        draw();
      },
    });

    const phaseCtl = lab.toggle({
      label: 'Flip phase (half cycle)',
      value: flipPhase,
      onChange: (v) => {
        flipPhase = v;
        updateReadouts();
        draw();
      },
    });

    lab.toggle({
      label: 'Show guide lines',
      value: showGuides,
      onChange: (v) => {
        showGuides = v;
        draw();
      },
    });

    let pauseBtn;
    const btns = lab.buttons([
      {
        label: 'Pause',
        onClick: (b) => {
          paused = !paused;
          b.textContent = paused ? 'Play' : 'Pause';
          draw();
        },
      },
      {
        label: 'Reset',
        kind: 'primary',
        onClick: () => {
          paused = false;
          if (pauseBtn) pauseBtn.textContent = 'Pause';
          freqCtl.set(1.8);
          spaceCtl.set(12.0);
          flipPhase = false;
          phaseCtl.value = false;
          cork1X = 11.0;
          simTime = 0;
          updateReadouts();
          draw();
        },
      },
    ]);
    pauseBtn = btns[0];

    const out = lab.readouts([
      { key: 'lambda', label: 'Wavelength' },
      { key: 'speed', label: 'Wave speed' },
      { key: 'ratio', label: 'Spacing (in waves)' },
      { key: 'extra', label: 'Pattern' },
    ]);

    const cap = lab.caption('');

    // Dragging: in ripple tank drag S1/S2 vertically to change separation;
    // in 1-D / sound modes drag either marked cork/particle horizontally.
    lab.drag(view, {
      hit(px, py) {
        if (mode === 'ripple') {
          if (Math.hypot(px - geom.x1, py - geom.y1) <= 24) return 's1';
          if (Math.hypot(px - geom.x2, py - geom.y2) <= 24) return 's2';
          return null;
        }
        if (Math.hypot(px - geom.x1, py - geom.y1) <= 24) return 'c1';
        if (Math.hypot(px - geom.x2, py - geom.y2) <= 24) return 'c2';
        return null;
      },
      move(item, px, py, e) {
        // Keyboard steps are only a few pixels, which can round back to the same
        // half-centimetre spacing; then step one half-centimetre in the key's direction.
        const nudge = (nextD, wanted) => (e?.type === 'keydown' && nextD === spacing && Math.abs(wanted - spacing) > 0.01
          ? clamp(spacing + 0.5 * Math.sign(wanted - spacing), 2, 20) : nextD);
        if (mode === 'ripple') {
          const midY = geom.ty + geom.th / 2;
          const distPx = Math.abs(py - midY);
          const halfCm = (distPx / geom.th) * TANK_H;
          const nextD = clamp(Math.round(halfCm * 4) / 2, 2, 20);
          spaceCtl.set(nudge(nextD, halfCm * 2));
        } else {
          const cmX = ((px - geom.tx) / geom.tw) * TANK_W;
          if (item === 'c1') {
            cork1X = clamp(cmX, 3, TANK_W - spacing - 3);
            draw();
          } else {
            const nextD = clamp(Math.round((cmX - cork1X) * 2) / 2, 2, 20);
            spaceCtl.set(nudge(nextD, cmX - cork1X));
          }
        }
      },
      // Keyboard: the two sources, or the two marked corks / air particles at their rest spots.
      keys() {
        if (mode === 'ripple') {
          return [
            { item: 's1', x: geom.x1, y: geom.y1, label: 'Source 1 (up and down changes the spacing)' },
            { item: 's2', x: geom.x2, y: geom.y2, label: 'Source 2 (up and down changes the spacing)' },
          ];
        }
        const x1Cm = clamp(cork1X, 3, TANK_W - 4);
        const x2Cm = clamp(x1Cm + spacing, x1Cm + 1.5, TANK_W - 2);
        const name = mode === 'sound' ? 'Air' : 'Cork';
        return [
          { item: 'c1', x: geom.tx + (x1Cm / TANK_W) * geom.tw, y: geom.y1, label: `${name} 1 (left and right moves it)` },
          { item: 'c2', x: geom.tx + (x2Cm / TANK_W) * geom.tw, y: geom.y2, label: `${name} 2 (left and right changes the spacing)` },
        ];
      },
    });

    function countNodalLines() {
      const lam = V_WAVE / freq;
      // Path difference |r1 - r2| ranges strictly inside (-d, +d).
      // In phase: destructive at |Δr| = (m + 0.5)λ -> 2 * floor(d/λ + 0.5) lines
      // Out of phase: destructive at |Δr| = mλ -> 1 (centre) + 2 * floor(d/λ - 1e-6) lines
      if (!flipPhase) {
        return 2 * Math.floor(spacing / lam + 0.5 - 1e-6);
      }
      return 1 + 2 * Math.floor(spacing / lam - 1e-6);
    }

    function updateReadouts() {
      const lam = V_WAVE / freq;
      const ratio = spacing / lam;
      out.set('lambda', fmt(lam, 1, 'cm'));
      out.set('speed', fmt(V_WAVE, 1, 'cm/s'));
      out.set('ratio', `${fmt(ratio, 2)} waves`);
      if (mode === 'ripple') {
        const nodes = countNodalLines();
        out.set('extra', `${nodes} calm line${nodes === 1 ? '' : 's'}`);
        cap.set('Two sources send out water ripples. Dashed lines mark calm streaks where waves cancel. Drag Source 1 or Source 2 up or down; the strip on the right shows wave strength at the far wall.');
      } else if (mode === 'string') {
        const frac = ratio - Math.floor(ratio);
        const rel = frac < 0.12 || frac > 0.88 ? 'Moving together' : Math.abs(frac - 0.5) < 0.12 ? 'Moving opposite' : 'Partly out of step';
        out.set('extra', rel);
        cap.set('Each cork bobs straight up and down along its dashed line while wave crests travel right. Drag a cork sideways to change their spacing.');
      } else {
        const frac = ratio - Math.floor(ratio);
        const rel = frac < 0.12 || frac > 0.88 ? 'Moving together' : Math.abs(frac - 0.5) < 0.12 ? 'Moving opposite' : 'Partly out of step';
        out.set('extra', rel);
        cap.set('Air particles wobble back and forth around their dashed rest lines while squashed high-pressure zones move right (slowed from 343 m/s).');
      }
    }

    function drawRipple(ctx, w, h, c) {
      const compact = w < 440;
      const padL = compact ? 12 : 16;
      const padR = compact ? 52 : 66; // space for intensity profile strip on right
      const padT = 24;
      const padB = 12;
      const availW = w - padL - padR;
      const availH = h - padT - padB;
      const scale = Math.min(availW / TANK_W, availH / TANK_H);
      const tw = TANK_W * scale;
      const th = TANK_H * scale;
      const tx = padL + Math.max(0, (availW - tw) / 2);
      const ty = padT + Math.max(0, (availH - th) / 2);

      const lam = V_WAVE / freq;
      const k = TAU / lam;
      const omega = TAU * freq;
      const phase2 = flipPhase ? Math.PI : 0;
      const y1Cm = TANK_H / 2 - spacing / 2;
      const y2Cm = TANK_H / 2 + spacing / 2;

      // Render wave field into offscreen ImageData
      const bg = parseColor(c.panel);
      const crest = parseColor(c.accent);
      const trough = c.dark ? [40, 56, 76] : [224, 214, 198];
      const d = imgData.data;

      for (let py = 0; py < RH; py++) {
        const yCm = ((py + 0.5) / RH) * TANK_H;
        const dy1 = yCm - y1Cm;
        const dy2 = yCm - y2Cm;
        const dy1sq = dy1 * dy1;
        const dy2sq = dy2 * dy2;
        for (let px = 0; px < RW; px++) {
          const xCm = ((px + 0.5) / RW) * TANK_W;
          const dx = xCm - SRC_X;
          const dxsq = dx * dx;
          const r1 = Math.sqrt(dxsq + dy1sq);
          const r2 = Math.sqrt(dxsq + dy2sq);
          // Gentle geometric spread attenuation (capped near source to avoid blow-up)
          const a1 = 1 / Math.sqrt(1 + r1 * 0.06);
          const a2 = 1 / Math.sqrt(1 + r2 * 0.06);
          const psi = 0.5 * (a1 * Math.cos(k * r1 - omega * simTime) + a2 * Math.cos(k * r2 - omega * simTime + phase2));
          // Map psi in [-1, 1] to clean field-guide colours
          const u = clamp(psi, -1, 1);
          const idx = (py * RW + px) * 4;
          if (u >= 0) {
            const t = Math.pow(u, 0.85);
            d[idx] = Math.round(bg[0] + (crest[0] - bg[0]) * t);
            d[idx + 1] = Math.round(bg[1] + (crest[1] - bg[1]) * t);
            d[idx + 2] = Math.round(bg[2] + (crest[2] - bg[2]) * t);
          } else {
            const t = Math.pow(-u, 0.85);
            d[idx] = Math.round(bg[0] + (trough[0] - bg[0]) * t);
            d[idx + 1] = Math.round(bg[1] + (trough[1] - bg[1]) * t);
            d[idx + 2] = Math.round(bg[2] + (trough[2] - bg[2]) * t);
          }
          d[idx + 3] = 255;
        }
      }
      offCtx.putImageData(imgData, 0, 0);

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(off, tx, ty, tw, th);

      // Optional analytic nodal lines (hyperbolae |r1 - r2| = targetDelta)
      if (showGuides) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(tx, ty, tw, th);
        ctx.clip();
        ctx.strokeStyle = c.dark ? 'rgba(236, 230, 218, 0.45)' : 'rgba(28, 26, 23, 0.36)';
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 4]);
        const maxM = Math.ceil(spacing / lam) + 1;
        const deltas = [];
        if (flipPhase) {
          deltas.push(0);
          for (let m = 1; m <= maxM; m++) {
            const dr = m * lam;
            if (dr < spacing - 0.05) { deltas.push(dr); deltas.push(-dr); }
          }
        } else {
          for (let m = 0; m <= maxM; m++) {
            const dr = (m + 0.5) * lam;
            if (dr < spacing - 0.05) { deltas.push(dr); deltas.push(-dr); }
          }
        }
        const halfD = spacing / 2;
        const cy = TANK_H / 2;
        for (const dr of deltas) {
          ctx.beginPath();
          if (Math.abs(dr) < 1e-6) {
            ctx.moveTo(tx, ty + th / 2);
            ctx.lineTo(tx + tw, ty + th / 2);
          } else {
            const a = Math.abs(dr) / 2;
            const b2 = halfD * halfD - a * a;
            if (b2 <= 0) continue;
            const b = Math.sqrt(b2);
            const sign = dr > 0 ? 1 : -1;
            let started = false;
            for (let step = 0; step <= 64; step++) {
              const xCm = SRC_X + (step / 64) * (TANK_W - SRC_X);
              const dx = xCm - SRC_X;
              const yCm = cy + sign * a * Math.sqrt(1 + (dx * dx) / (b * b));
              if (yCm < -1 || yCm > TANK_H + 1) continue;
              const sx = tx + (xCm / TANK_W) * tw;
              const sy = ty + (yCm / TANK_H) * th;
              if (!started) { ctx.moveTo(sx, sy); started = true; }
              else ctx.lineTo(sx, sy);
            }
          }
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Tank border
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1.25;
      ctx.strokeRect(tx + 0.5, ty + 0.5, tw, th);

      // Header + wavelength scale bar
      label(ctx, 'Two-source ripple tank', tx, ty - 7, { color: c.muted, size: 11, weight: 600 });
      const lamPx = (lam / TANK_W) * tw;
      const barX = tx + tw - Math.min(lamPx, tw * 0.42);
      const barY = ty - 11;
      const lamLabel = compact ? `${fmt(lam, 1, 'cm')}` : `Wavelength ${fmt(lam, 1, 'cm')}`;
      if (lamPx <= tw * 0.45 && lamPx >= 14) {
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(barX, barY - 3); ctx.lineTo(barX, barY + 3);
        ctx.moveTo(barX, barY); ctx.lineTo(barX + lamPx, barY);
        ctx.moveTo(barX + lamPx, barY - 3); ctx.lineTo(barX + lamPx, barY + 3);
        ctx.stroke();
        label(ctx, lamLabel, barX - 6, ty - 7, { color: c.ink, size: 11, align: 'right' });
      } else {
        label(ctx, lamLabel, tx + tw, ty - 7, { color: c.ink, size: 11, align: 'right' });
      }

      // Draw sources S1 & S2
      const sx = tx + (SRC_X / TANK_W) * tw;
      const sy1 = ty + (y1Cm / TANK_H) * th;
      const sy2 = ty + (y2Cm / TANK_H) * th;
      geom = { tx, ty, tw, th, x1: sx, y1: sy1, x2: sx, y2: sy2 };

      // Spacing bracket between Source 1 and Source 2
      if (spacing >= 3.5) {
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx - 18, sy1); ctx.lineTo(sx - 18, sy2);
        ctx.moveTo(sx - 21, sy1); ctx.lineTo(sx - 15, sy1);
        ctx.moveTo(sx - 21, sy2); ctx.lineTo(sx - 15, sy2);
        ctx.stroke();
        label(ctx, `${fmt(spacing, 0)} cm`, sx - 23, (sy1 + sy2) / 2, { color: c.ink, size: 11, align: 'right', baseline: 'middle', weight: 600 });
      }

      const drawSrc = (xPos, yPos, name, isFlipped) => {
        ctx.fillStyle = c.panel;
        ctx.strokeStyle = isFlipped ? c.hot : c.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(xPos, yPos, 7, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isFlipped ? c.hot : c.accent;
        ctx.beginPath();
        ctx.arc(xPos, yPos, 3, 0, TAU);
        ctx.fill();
        label(ctx, name, xPos + 11, yPos, { color: c.ink, size: 11, baseline: 'middle', weight: 600 });
      };
      drawSrc(sx, sy1, compact ? '1' : 'Source 1', false);
      drawSrc(sx, sy2, compact ? (flipPhase ? '2 (−)' : '2') : (flipPhase ? 'Source 2 (flipped)' : 'Source 2'), flipPhase);

      // Right-hand strength strip at x = TANK_W
      const stripX = tx + tw + 8;
      const stripW = Math.max(28, padR - 18);
      ctx.fillStyle = c.paper;
      ctx.fillRect(stripX, ty, stripW, th);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(stripX + 0.5, ty + 0.5, stripW, th);
      label(ctx, 'Strength', stripX + stripW / 2, ty - 7, { color: c.muted, size: 11, align: 'center' });

      ctx.beginPath();
      ctx.moveTo(stripX, ty);
      const samples = 90;
      for (let i = 0; i <= samples; i++) {
        const frac = i / samples;
        const yCm = frac * TANK_H;
        const r1 = Math.hypot(TANK_W - SRC_X, yCm - y1Cm);
        const r2 = Math.hypot(TANK_W - SRC_X, yCm - y2Cm);
        const dPhase = k * (r1 - r2) - phase2;
        const intensity = Math.pow(Math.cos(dPhase / 2), 2); // 0..1
        ctx.lineTo(stripX + intensity * (stripW - 3), ty + frac * th);
      }
      ctx.lineTo(stripX, ty + th);
      ctx.closePath();
      ctx.fillStyle = c.dark ? 'rgba(134, 174, 234, 0.35)' : 'rgba(36, 87, 166, 0.22)';
      ctx.fill();
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.restore();
    }

    function drawString(ctx, w, h, c) {
      const padX = w < 440 ? 14 : 24;
      const padT = 32;
      const padB = 34;
      const tw = w - 2 * padX;
      const th = h - padT - padB;
      const tx = padX;
      const midY = padT + th * 0.52;
      const ampPx = Math.min(th * 0.32, 68);

      const lam = V_WAVE / freq;
      const k = TAU / lam;
      const omega = TAU * freq;
      const phi0 = flipPhase ? Math.PI : 0;

      const compact = w < 440;
      ctx.save();
      label(ctx, compact ? 'Sideways wave — corks bob up and down' : 'Sideways wave — corks bob up and down while crests travel right', tx, 18, { color: c.muted, size: 11, weight: 600 });

      // Equilibrium midline
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(tx, midY);
      ctx.lineTo(tx + tw, midY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw string wave
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      const N = 220;
      for (let i = 0; i <= N; i++) {
        const frac = i / N;
        const xCm = frac * TANK_W;
        const disp = Math.sin(k * xCm - omega * simTime + phi0);
        const px = tx + frac * tw;
        const py = midY - disp * ampPx;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Wave travel direction arrow at top
      const arrY = padT + 10;
      arrow(ctx, tx + tw * 0.38, arrY, tx + tw * 0.62, arrY, { color: c.muted, width: 1.6, head: 7 });
      label(ctx, `Wave moves right (${fmt(V_WAVE, 0, 'cm/s')})`, tx + tw * 0.5, arrY - 6, { color: c.muted, size: 11, align: 'center' });

      // Clamp cork positions inside view
      const x1Cm = clamp(cork1X, 3, TANK_W - 4);
      const x2Cm = clamp(x1Cm + spacing, x1Cm + 1.5, TANK_W - 2);
      const disp1 = Math.sin(k * x1Cm - omega * simTime + phi0);
      const disp2 = Math.sin(k * x2Cm - omega * simTime + phi0);
      const px1 = tx + (x1Cm / TANK_W) * tw;
      const py1 = midY - disp1 * ampPx;
      const px2 = tx + (x2Cm / TANK_W) * tw;
      const py2 = midY - disp2 * ampPx;
      geom = { tx, ty: padT, tw, th, x1: px1, y1: py1, x2: px2, y2: py2 };

      // Optional wavelength bracket & vertical cork excursion guides
      if (showGuides) {
        // Vertical dashed tracks for both corks
        ctx.strokeStyle = c.faint;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        for (const px of [px1, px2]) {
          ctx.beginPath();
          ctx.moveTo(px, midY - ampPx - 10);
          ctx.lineTo(px, midY + ampPx + 10);
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Wavelength bracket between two consecutive crests currently visible
        const crestPhase = (omega * simTime - phi0 + Math.PI / 2) / k;
        let crest1 = crestPhase - Math.floor(crestPhase / lam) * lam;
        if (crest1 < 1) crest1 += lam;
        const crest2 = crest1 + lam;
        if (crest2 <= TANK_W - 0.5) {
          const cx1 = tx + (crest1 / TANK_W) * tw;
          const cx2 = tx + (crest2 / TANK_W) * tw;
          const by = midY - ampPx - 14;
          ctx.strokeStyle = c.ink;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(cx1, by - 4); ctx.lineTo(cx1, by + 4);
          ctx.moveTo(cx1, by); ctx.lineTo(cx2, by);
          ctx.moveTo(cx2, by - 4); ctx.lineTo(cx2, by + 4);
          ctx.stroke();
          label(ctx, `Wavelength ${fmt(lam, 1, 'cm')}`, (cx1 + cx2) / 2, by - 6, { color: c.ink, size: 11, align: 'center', weight: 600 });
        }

        // Spacing bracket below corks
        const dY = midY + ampPx + 20;
        ctx.strokeStyle = c.hot;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px1, dY - 4); ctx.lineTo(px1, dY + 4);
        ctx.moveTo(px1, dY); ctx.lineTo(px2, dY);
        ctx.moveTo(px2, dY - 4); ctx.lineTo(px2, dY + 4);
        ctx.stroke();
        label(ctx, `Spacing ${fmt(x2Cm - x1Cm, 1, 'cm')} (${fmt((x2Cm - x1Cm) / lam, 2)} waves)`, (px1 + px2) / 2, dY + 14, { color: c.hot, size: 11, align: 'center', weight: 600 });
      }

      // Draw vertical velocity arrow on Cork 1 and draw both corks
      const v1 = -Math.cos(k * x1Cm - omega * simTime + phi0);
      if (Math.abs(v1) > 0.15) {
        arrow(ctx, px1, py1, px1, py1 - v1 * 22, { color: c.hot, width: 1.8, head: 6 });
      }
      const drawCork = (px, py, color, name) => {
        ctx.fillStyle = color;
        ctx.strokeStyle = c.panel;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 7.5, 0, TAU);
        ctx.fill();
        ctx.stroke();
        label(ctx, name, px + 10, py - 8, { color, size: 11, weight: 600 });
      };
      drawCork(px1, py1, c.hot, 'Cork 1');
      drawCork(px2, py2, c.good, 'Cork 2');
      ctx.restore();
    }

    function drawSound(ctx, w, h, c) {
      const padX = w < 440 ? 14 : 24;
      const topY = 30;
      const tubeH = Math.round(h * 0.44);
      const tw = w - 2 * padX;
      const tx = padX;
      const lam = V_WAVE / freq;
      const k = TAU / lam;
      const omega = TAU * freq;
      const phi0 = flipPhase ? Math.PI : 0;

      const compact = w < 440;
      ctx.save();
      label(ctx, compact ? 'Sound wave — air particles wobble in place' : 'Sound wave — air particles wobble in place while squashed zones move right', tx, 18, { color: c.muted, size: 11, weight: 600 });

      // Air tube background
      ctx.fillStyle = c.paper;
      ctx.fillRect(tx, topY, tw, tubeH);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1.25;
      ctx.strokeRect(tx + 0.5, topY + 0.5, tw, tubeH);

      // Highlighted pair rest positions
      const x1Cm = clamp(cork1X, 3, TANK_W - 4);
      const x2Cm = clamp(x1Cm + spacing, x1Cm + 1.5, TANK_W - 2);
      const maxShiftCm = Math.min(0.85, lam * 0.12);

      // Draw rows of air particles
      const cols = 38;
      const rows = 5;
      for (let r = 0; r < rows; r++) {
        const py = topY + ((r + 0.5) / rows) * tubeH;
        for (let col = 0; col < cols; col++) {
          const restCm = ((col + 0.5) / cols) * TANK_W;
          const dxCm = maxShiftCm * Math.sin(k * restCm - omega * simTime + phi0);
          const px = tx + ((restCm + dxCm) / TANK_W) * tw;
          if (px < tx + 2 || px > tx + tw - 2) continue;
          ctx.fillStyle = c.muted;
          ctx.beginPath();
          ctx.arc(px, py, 2.3, 0, TAU);
          ctx.fill();
        }
      }

      // Draw two marked particles in the centre row
      const midTubeY = topY + tubeH / 2;
      const dx1 = maxShiftCm * Math.sin(k * x1Cm - omega * simTime + phi0);
      const dx2 = maxShiftCm * Math.sin(k * x2Cm - omega * simTime + phi0);
      const rPx1 = tx + (x1Cm / TANK_W) * tw;
      const rPx2 = tx + (x2Cm / TANK_W) * tw;
      const pPx1 = tx + ((x1Cm + dx1) / TANK_W) * tw;
      const pPx2 = tx + ((x2Cm + dx2) / TANK_W) * tw;
      geom = { tx, ty: topY, tw, th: tubeH, x1: pPx1, y1: midTubeY, x2: pPx2, y2: midTubeY };

      if (showGuides) {
        ctx.strokeStyle = c.faint;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        for (const rx of [rPx1, rPx2]) {
          ctx.beginPath();
          ctx.moveTo(rx, topY + 4);
          ctx.lineTo(rx, topY + tubeH - 4);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      for (const [px, col, tag] of [[pPx1, c.hot, 'Air 1'], [pPx2, c.good, 'Air 2']]) {
        ctx.fillStyle = col;
        ctx.strokeStyle = c.panel;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, midTubeY, 6.5, 0, TAU);
        ctx.fill();
        ctx.stroke();
        label(ctx, tag, px, topY + 14, { color: col, size: 11, align: 'center', weight: 600 });
      }

      // Pressure (density) wave graph below the tube
      // Compression occurs where -∂(displacement)/∂x is maximum, i.e. -cos(kx - ωt + φ)
      const gTop = topY + tubeH + 26;
      const gH = Math.max(58, h - gTop - 22);
      const gMid = gTop + gH / 2;
      label(ctx, 'Air pressure (high = squashed, low = stretched)', tx, gTop - 7, { color: c.muted, size: 11 });

      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(tx, gMid);
      ctx.lineTo(tx + tw, gMid);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const N = 200;
      for (let i = 0; i <= N; i++) {
        const frac = i / N;
        const xCm = frac * TANK_W;
        const pressure = -Math.cos(k * xCm - omega * simTime + phi0);
        const px = tx + frac * tw;
        const py = gMid - pressure * (gH * 0.42);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      label(ctx, `Spacing ${fmt(x2Cm - x1Cm, 1, 'cm')} (${fmt((x2Cm - x1Cm) / lam, 2)} waves) · drag Air 1 or Air 2`, tx + tw / 2, gTop + gH + 14, { color: c.muted, size: 11, align: 'center' });
      ctx.restore();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      if (mode === 'ripple') drawRipple(ctx, w, h, c);
      else if (mode === 'string') drawString(ctx, w, h, c);
      else drawSound(ctx, w, h, c);
    }

    // Ensure initial choice reflects default mode
    modeCtl.value = mode;
    updateReadouts();
    draw();

    lab.loop((dt) => {
      if (!paused) {
        const rate = lab.reducedMotion ? 0.25 : 0.75;
        simTime += dt * rate;
      }
      draw();
    });
  },
};
