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
  sections: [
    {
      title: 'What moves when a wave passes?',
      body: `<p>Drop a pebble into a still pond and rings of ripples race outward toward the bank. Yet a cork floating on the water does not ride the ripple ashore. It bobs up and down in almost the same spot and settles back once the rings pass.</p>
      <p>That is the core idea behind every wave, from ocean swells and earthquake tremors to sound and radio signals. A <span class="term">wave</span> is a travelling disturbance that carries energy and information from one place to another without carrying the medium along with it.</p>`,
    },
    {
      title: 'Wavelength, frequency and speed',
      body: `<p>Every regular wave is described by four numbers that link together cleanly:</p>
      <ul>
        <li><strong>Amplitude</strong> — the maximum distance the medium moves from its resting position. Taller ripples and louder sounds have larger amplitudes.</li>
        <li><strong>Wavelength (<em>λ</em>)</strong> — the distance from one crest to the next crest (or one compression to the next).</li>
        <li><strong>Frequency (<em>f</em>)</strong> — how many full cycles pass a point each second, measured in <span class="term">hertz</span> (Hz).</li>
        <li><strong>Wave speed (<em>v</em>)</strong> — how fast a crest advances, set by the medium itself.</li>
      </ul>
      <p>Because each cycle advances the wave by one wavelength, the speed is always <em>v</em> = <em>fλ</em>. Sound in dry air at room temperature travels at about 343 metres per second. Human ears hear frequencies from about 20 Hz up to 20 000 Hz (20 kHz), which corresponds to sound wavelengths ranging from about 17 metres for a deep bass note down to about 1.7 centimetres for a high whistle.</p>`,
    },
    {
      title: 'Transverse and longitudinal waves',
      body: `<p>Waves fall into two main patterns depending on how the medium moves compared with the direction the wave travels.</p>
      <p>In a <span class="term">transverse wave</span>, the medium shakes sideways — perpendicular to the wave’s travel. Ripples on a taut guitar string and light waves are transverse. In a <span class="term">longitudinal wave</span>, the medium pushes and pulls back and forth along the same line the wave travels, creating alternating squashed zones (<span class="term">compressions</span>) and stretched zones (<span class="term">rarefactions</span>). Sound in air is longitudinal: each air molecule jiggles only a tiny distance around its average spot while the pressure pulse crosses the room.</p>`,
    },
    {
      title: 'Superposition, interference and beats',
      body: `<p>Unlike solid objects, two waves can occupy the same place at the same time and pass straight through each other. Wherever they overlap, their displacements simply add together — a rule called <span class="term">superposition</span>.</p>
      <p>When two crests arrive together, they build a taller crest (<span class="term">constructive interference</span>). When a crest meets an equal trough, they cancel to flat calm (<span class="term">destructive interference</span>). In a two-source ripple tank, the places where waves always cancel line up into steady calm streaks called <span class="term">nodal lines</span>. If two sound waves have slightly different frequencies, they drift in and out of step, creating a rhythmic pulsing loudness called <span class="term">beats</span> — the effect musicians listen for when tuning strings, and the same cancellation idea used by noise-cancelling headphones.</p>`,
    },
    {
      title: 'How do we know?',
      body: `<p>In 1678, Christiaan Huygens explained reflection and refraction by picturing every wave front as a row of overlapping circular ripples. A century later, in 1787, Ernst Chladni dusted metal plates with sand and bowed their edges; the sand collected along quiet nodal lines, making wave interference visible. In 1801, Thomas Young shone light through two narrow slits and observed alternating bright and dark interference bands on a screen — the same geometry as the ripple tank above — proving that light itself behaves as a wave.</p>`,
    },
    {
      title: 'What the lab leaves out',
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
    right: 'Each air molecule oscillates back and forth around its own spot. Only the pressure disturbance — the wave — travels across the room.',
  },
  relation: {
    formula: '<i>v</i> = <i>f</i><i>λ</i>',
    meaning: 'Wave speed v equals frequency f (cycles per second, Hz) multiplied by wavelength λ (distance between consecutive crests, m).',
  },
  tryThis: [
    'In “Ripple tank”, drag sources S₁ and S₂ farther apart. Count how extra calm nodal lines fan out across the tank.',
    'Toggle “Flip phase (180°)” and watch the bright centre line flip straight into a calm destructive nodal line.',
    'Raise the frequency slider to shrink the wavelength λ, and watch the interference fringes pack closer together on the right-hand intensity strip.',
    'Switch to “1-D wave” and adjust the spacing d until d / λ equals 1.00 (both corks bob together) and then 0.50 (they bob opposite each other).',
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
        { value: 'string', label: '1-D wave' },
        { value: 'sound', label: 'Sound' },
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
      label: 'Frequency (f)',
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
      label: 'Spacing (d)',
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
      label: 'Flip phase (180°)',
      value: flipPhase,
      onChange: (v) => {
        flipPhase = v;
        updateReadouts();
        draw();
      },
    });

    lab.toggle({
      label: 'Show nodal lines & guides',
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
      { key: 'lambda', label: 'Wavelength (λ = v/f)' },
      { key: 'speed', label: 'Wave speed (v)' },
      { key: 'ratio', label: 'Spacing (d / λ)' },
      { key: 'extra', label: 'Interference' },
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
      move(item, px, py) {
        if (mode === 'ripple') {
          const midY = geom.ty + geom.th / 2;
          const distPx = Math.abs(py - midY);
          const halfCm = (distPx / geom.th) * TANK_H;
          const nextD = clamp(Math.round(halfCm * 4) / 2, 2, 20);
          spaceCtl.set(nextD);
        } else {
          const cmX = ((px - geom.tx) / geom.tw) * TANK_W;
          if (item === 'c1') {
            cork1X = clamp(cmX, 3, TANK_W - spacing - 3);
            draw();
          } else {
            const nextD = clamp(Math.round((cmX - cork1X) * 2) / 2, 2, 20);
            spaceCtl.set(nextD);
          }
        }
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
      out.set('ratio', `${fmt(ratio, 2)} λ`);
      if (mode === 'ripple') {
        const nodes = countNodalLines();
        out.set('extra', `${nodes} nodal line${nodes === 1 ? '' : 's'}`);
        cap.set('Drag S₁ or S₂ vertically to change their spacing. The strip on the right plots wave intensity across the far wall.');
      } else if (mode === 'string') {
        const frac = ratio - Math.floor(ratio);
        const rel = frac < 0.12 || frac > 0.88 ? 'In step (in phase)' : Math.abs(frac - 0.5) < 0.12 ? 'Opposite motion' : 'Partly shifted';
        out.set('extra', rel);
        cap.set('Each cork moves strictly up and down along its dashed track while wave crests travel to the right. Drag a cork to measure λ.');
      } else {
        const frac = ratio - Math.floor(ratio);
        const rel = frac < 0.12 || frac > 0.88 ? 'In step (in phase)' : Math.abs(frac - 0.5) < 0.12 ? 'Opposite motion' : 'Partly shifted';
        out.set('extra', rel);
        cap.set('Air particles oscillate back and forth around their rest lines while pressure compressions travel right (slowed from 343 m/s).');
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
      if (lamPx <= tw * 0.45 && lamPx >= 14) {
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(barX, barY - 3); ctx.lineTo(barX, barY + 3);
        ctx.moveTo(barX, barY); ctx.lineTo(barX + lamPx, barY);
        ctx.moveTo(barX + lamPx, barY - 3); ctx.lineTo(barX + lamPx, barY + 3);
        ctx.stroke();
        label(ctx, `λ = ${fmt(lam, 1, 'cm')}`, barX - 6, ty - 7, { color: c.ink, size: 11, align: 'right' });
      } else {
        label(ctx, `λ = ${fmt(lam, 1, 'cm')}`, tx + tw, ty - 7, { color: c.ink, size: 11, align: 'right' });
      }

      // Draw sources S1 & S2
      const sx = tx + (SRC_X / TANK_W) * tw;
      const sy1 = ty + (y1Cm / TANK_H) * th;
      const sy2 = ty + (y2Cm / TANK_H) * th;
      geom = { tx, ty, tw, th, x1: sx, y1: sy1, x2: sx, y2: sy2 };

      // Spacing bracket between S1 and S2
      if (spacing >= 3.5) {
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx - 18, sy1); ctx.lineTo(sx - 18, sy2);
        ctx.moveTo(sx - 21, sy1); ctx.lineTo(sx - 15, sy1);
        ctx.moveTo(sx - 21, sy2); ctx.lineTo(sx - 15, sy2);
        ctx.stroke();
        label(ctx, 'd', sx - 23, (sy1 + sy2) / 2, { color: c.ink, size: 11, align: 'right', baseline: 'middle', weight: 600 });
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
      drawSrc(sx, sy1, 'S₁', false);
      drawSrc(sx, sy2, flipPhase ? 'S₂ (−)' : 'S₂', flipPhase);

      // Right-hand intensity strip at x = TANK_W
      const stripX = tx + tw + 8;
      const stripW = Math.max(28, padR - 18);
      ctx.fillStyle = c.paper;
      ctx.fillRect(stripX, ty, stripW, th);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(stripX + 0.5, ty + 0.5, stripW, th);
      label(ctx, 'Intensity', stripX + stripW / 2, ty - 7, { color: c.muted, size: 11, align: 'center' });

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

      ctx.save();
      label(ctx, 'Transverse wave — corks bob vertically while crests travel right', tx, 18, { color: c.muted, size: 11, weight: 600 });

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
      label(ctx, `wave moves right at v = ${fmt(V_WAVE, 0, 'cm/s')}`, tx + tw * 0.5, arrY - 6, { color: c.muted, size: 11, align: 'center' });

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
          label(ctx, `λ = ${fmt(lam, 1, 'cm')}`, (cx1 + cx2) / 2, by - 6, { color: c.ink, size: 11, align: 'center', weight: 600 });
        }

        // Spacing d bracket below corks
        const dY = midY + ampPx + 20;
        ctx.strokeStyle = c.hot;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px1, dY - 4); ctx.lineTo(px1, dY + 4);
        ctx.moveTo(px1, dY); ctx.lineTo(px2, dY);
        ctx.moveTo(px2, dY - 4); ctx.lineTo(px2, dY + 4);
        ctx.stroke();
        label(ctx, `d = ${fmt(x2Cm - x1Cm, 1, 'cm')} (${fmt((x2Cm - x1Cm) / lam, 2)} λ)`, (px1 + px2) / 2, dY + 14, { color: c.hot, size: 11, align: 'center', weight: 600 });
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

      ctx.save();
      label(ctx, 'Longitudinal wave — air particles oscillate horizontally while compressions move right', tx, 18, { color: c.muted, size: 11, weight: 600 });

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

      for (const [px, col, tag] of [[pPx1, c.hot, 'P₁'], [pPx2, c.good, 'P₂']]) {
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
      label(ctx, 'Air pressure (high = compression, low = rarefaction)', tx, gTop - 7, { color: c.muted, size: 11 });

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

      label(ctx, `d = ${fmt(x2Cm - x1Cm, 1, 'cm')} (${fmt((x2Cm - x1Cm) / lam, 2)} λ) · drag P₁ or P₂`, tx + tw / 2, gTop + gH + 14, { color: c.muted, size: 11, align: 'center' });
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
