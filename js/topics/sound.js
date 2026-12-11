import { clamp, fmt, label, arrow, plot, TAU } from '../kit.js';

// Lab model: 1-D longitudinal sound wave propagating through air, water or steel.
// Particles oscillate around fixed equilibrium positions x0:
//   displacement  ξ(x0, t) = A sin(k x0 − ω t)
//   excess pressure Δp(x0, t) ∝ −∂ξ/∂x = −k A cos(k x0 − ω t)
// Wave speed v is fixed by the chosen medium; wavelength λ = v / f follows v = fλ exactly.
// Motion is slowed by a constant factor so individual particle oscillations and travelling
// compressions can be seen by eye. The lab is completely silent.

const MEDIA = {
  air:   { name: 'Air (20 °C)',   speed: 343,  span: 3.0,  hint: 'molecules far apart' },
  water: { name: 'Water (20 °C)', speed: 1480, span: 12.0, hint: 'molecules packed close' },
  steel: { name: 'Steel',         speed: 5900, span: 48.0, hint: 'stiff solid bonds' },
};

function loudnessNote(db) {
  if (db < 38) return 'whisper';
  if (db < 55) return 'quiet room';
  if (db < 72) return 'conversation';
  if (db < 92) return 'heavy traffic';
  return 'rock concert';
}

export default {
  id: 'sound',
  title: 'Sound and hearing',
  field: 'physics',
  simple: [
    'Sound is a moving pattern of squeezed and stretched air made by something vibrating.',
    'Faster vibrations make higher notes, and stronger pushes make louder sounds.',
    'Your ears catch those tiny pressure changes and turn them into nerve signals for your brain.',
  ],
  sections: [
    {
      title: 'A push that travels through air',
      body: `<p>Rest your fingers lightly on your throat while you hum. You can feel a rapid buzz. Every sound begins with a <span class="term" data-def="A quick back-and-forth movement around a resting position.">vibration</span> like that.</p>
      <p>When a loudspeaker cone moves forward, it squashes the air right in front of it. When it pulls back, that air stretches out. Those squashed and stretched patches push on the air beside them, passing the pattern across the room.</p>
      <p>The air itself does not travel from the speaker to your ear. Each tiny air particle only wobbles back and forth around its own spot. A wave whose particles move along the same line the wave travels is called a <span class="term" data-def="A wave in which particles wobble back and forth along the same line the wave travels.">longitudinal wave</span>.</p>`,
    },
    {
      title: 'Pitch and loudness',
      body: `<p>A whistle sounds sharp while a drum sounds deep. That difference is <span class="term" data-def="How high or low a sound seems, set by how many vibrations happen each second.">pitch</span>. It depends on <span class="term" data-def="The number of complete vibrations passing a point every second, measured in hertz.">frequency</span>, the number of vibrations per second, measured in hertz.</p>
      <p>Young human ears hear from about 20 hertz up to about 20 000 hertz. The upper limit slowly drops with age. Higher notes pack more squeezed bands into each metre, so their <span class="term" data-def="The distance from one squeezed peak of a wave to the next.">wavelength</span> is shorter.</p>
      <p>Loudness depends on how hard the air is pushed and pulled. We measure it on the <span class="term" data-def="A unit for sound level where every ten-unit step means ten times more sound intensity.">decibel</span> scale. Every jump of 10 decibels carries ten times the sound intensity and sounds roughly twice as loud.</p>
      <p>A quiet whisper is about 30 decibels and normal talk is about 60 decibels. Heavy traffic sits near 85 decibels, where long exposure can harm your hearing. A rock concert can reach about 110 decibels.</p>`,
    },
    {
      title: 'Speed, echoes and bending round corners',
      body: `<p>Sound needs a material to travel through. In room-temperature air it moves at about 343 metres per second, roughly a kilometre every three seconds. That is why you can count seconds after a lightning flash and divide by three to estimate the storm distance in kilometres.</p>
      <p>Water is much harder to squash than air, so it passes the push along far faster: sound races at about 1 480 metres per second. In solid steel it reaches about 5 000 to 6 000 metres per second. In the empty vacuum of space, there is nothing to push, so sound cannot travel at all.</p>
      <p>Sound waves bounce off cliffs and seabeds to make echoes. Ships time an underwater ping and halve the round-trip distance to map the seafloor. Sound also bends easily round doorways because its wavelengths, from centimetres to metres, match the width of an opening.</p>`,
    },
    {
      title: 'How your ear turns air into sound',
      body: `<p>Your outer ear funnels pressure ripples down a short canal to the eardrum, a thin sheet of skin. The eardrum vibrates in step with the air.</p>
      <p>Behind it, three tiny bones pass those movements into a snail-shaped, fluid-filled tube called the <span class="term" data-def="A spiral, fluid-filled organ in the inner ear that turns vibrations into nerve signals.">cochlea</span>. Inside, thousands of microscopic hair cells sway as the fluid moves. Different places along the spiral respond to different pitches, firing electrical signals along a nerve straight to your brain.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>People tested whether sound needs air by placing a ringing bell inside a sealed glass jar and pumping the air out. As the air thinned, the sound faded to silence even though the hammer could still be seen striking the metal. Letting air back in brought the ringing straight back.</p>
      <p>Timing the gap between seeing a distant flash and hearing its bang over a measured distance gave the first reliable values for the speed of sound in air. Similar underwater tests across lakes showed that sound moves more than four times faster in water. Anatomists found the three tiny bones of the middle ear in the 1500s. Later, microscopes revealed the hair cells inside the inner ear, explaining how mechanical vibrations become nerve impulses.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>Real sound spreads outward in three dimensions, so it weakens with distance, and air molecules also zip around randomly at hundreds of metres per second on top of the tiny wave wobble. Here the tube is one-dimensional and keeps the wave at constant strength. The motion is slowed down hundreds of times and the back-and-forth displacements are greatly exaggerated so you can follow a single particle by eye. To fit longer waves in water and steel cleanly on screen, the tube ruler zooms out when you switch material.</p>`,
    },
  ],
  everyday: [
    'Counting three seconds between lightning and thunder tells you the strike was about one kilometre away.',
    'You can hear someone calling from another room because sound waves bend round open doorways.',
    'Pressing an ear against a metal railing lets you hear a distant tap before the sound arrives through the air.',
    'Ships measure ocean depth with echo sounders by timing how long a sound pulse takes to bounce off the seabed.',
  ],
  misconception: {
    wrong: 'In space you would hear a nearby explosion.',
    right: 'Sound needs a material such as air, water or rock to pass vibrations along. Empty space is completely silent.',
  },
  relation: {
    formula: '<i>v</i> = <i>f</i><i>λ</i>',
    meaning: 'Wave speed v (metres per second) equals frequency f (hertz) multiplied by wavelength λ (metres). Echo depth uses d = v t / 2.',
  },
  tryThis: [
    'Watch the highlighted red particle in the tube. It only wobbles in place while the squeezed bands move right.',
    'Drag Pitch higher and watch the squeezed bands pack closer together as the wavelength shrinks.',
    'Raise Loudness and watch the speaker push harder, squeezing the particles tighter and making the pressure wave taller.',
    'Switch Material from Air to Water and Steel. The speed climbs sharply and the wavelength stretches much longer.',
  ],
  predict: {
    question: 'You raise the pitch from 340 Hz to 900 Hz. What happens to the squeezed bands travelling down the tube?',
    options: ['They race along the tube faster', 'They crowd closer together at the same speed', 'They spread farther apart at the same speed'],
    answer: 1,
    check: 'Drag “Pitch (frequency)” up to 900 Hz and read “Wave speed” and “Wavelength”.',
    explain: 'The wavelength shrinks from about 1 m to about 0.38 m, but the wave speed stays 343 m/s. In air, high and low notes travel at the same speed; a higher pitch only packs the squeezed bands closer together.',
  },
  quiz: [
    {
      q: 'An astronaut floating in space watches a satellite break apart nearby. What does she hear through the empty space?',
      options: ['A loud bang, because it is so close', 'A faint bang, because space air is thin', 'Nothing, because no material carries the sound'],
      answer: 2,
      why: 'Sound is a push passed from particle to particle. Empty space has almost nothing to push, so the vibrations cannot travel to her and she hears nothing.',
    },
    {
      q: 'Music plays from a loudspeaker across the room. What actually travels from the speaker to your ear?',
      options: ['Air blown out of the speaker', 'A pattern of squeezes passed along the air', 'Tiny sound particles fired from the cone'],
      answer: 1,
      why: 'Each air particle only wobbles back and forth around its own spot. What travels is the pattern of squeezed and stretched air, passed from particle to particle until it reaches your eardrum.',
    },
    {
      q: 'You turn your music up from 60 decibels to 70 decibels. Roughly how does the sound change?',
      options: ['Ten times the intensity, and about twice as loud', 'About a sixth more intense, and a little louder', 'Ten times the intensity, and ten times as loud'],
      answer: 0,
      why: 'Each 10-decibel step means ten times the sound intensity. Your ears do not follow that directly: the sound seems roughly twice as loud, not ten times.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 1, ch. 17 — Sound', url: 'https://openstax.org/books/university-physics-volume-1/pages/17-introduction' },
    { title: 'NIDCD — How Do We Hear?', url: 'https://www.nidcd.nih.gov/health/how-do-we-hear' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 300, maxHeight: 520, label: 'Loudspeaker pushing particles in a tube with a pressure wave graph underneath' });
    const rand = lab.rng(17);

    // Particle equilibrium grid in normalised tube coordinates u in [0, 1], v in [0, 1].
    const COLS = 34;
    const ROWS = 6;
    const particles = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const u = (c + 0.5 + rand.range(-0.18, 0.18)) / COLS;
        const v = (r + 0.5 + rand.range(-0.18, 0.18)) / ROWS;
        particles.push({ u: clamp(u, 0.02, 0.98), v: clamp(v, 0.08, 0.92), marked: false });
      }
    }
    // Highlight one clear particle near the middle row and ~38% along the tube.
    const markIdx = Math.floor(ROWS / 2) * COLS + Math.floor(COLS * 0.38);
    particles[markIdx].marked = true;
    particles[markIdx].u = 0.38;
    particles[markIdx].v = 0.5;

    let mediumKey = 'air';
    let freq = 340;    // Hz
    let db = 65;       // dB
    let phase = 0;     // radians

    const medChoice = lab.choice({
      label: 'Material',
      options: [
        { value: 'air', label: 'Air' },
        { value: 'water', label: 'Water' },
        { value: 'steel', label: 'Steel' },
      ],
      value: mediumKey,
      onChange: (v) => { mediumKey = v; updateReadouts(); draw(); },
    });

    const pitchSlider = lab.slider({
      label: 'Pitch (frequency)',
      min: 150, max: 900, step: 10, value: freq, unit: 'Hz', digits: 0,
      onInput: (v) => { freq = v; updateReadouts(); draw(); },
    });

    const loudSlider = lab.slider({
      label: 'Loudness',
      min: 30, max: 110, step: 1, value: db, unit: 'dB', digits: 0,
      hint: '+10 dB is 10× the intensity and sounds roughly twice as loud.',
      onInput: (v) => { db = v; updateReadouts(); draw(); },
    });

    const [pauseBtn] = lab.buttons([
      {
        label: 'Pause',
        onClick: (btn) => {
          const playing = anim.toggle();
          btn.textContent = playing ? 'Pause' : 'Play';
        },
      },
      {
        label: 'Reset',
        onClick: () => {
          medChoice.value = 'air';
          mediumKey = 'air';
          pitchSlider.set(340);
          loudSlider.set(65);
          phase = 0;
          if (!anim.playing) { anim.start(); pauseBtn.textContent = 'Pause'; }
          updateReadouts();
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'speed', label: 'Wave speed' },
      { key: 'lambda', label: 'Wavelength' },
      { key: 'level', label: 'Loudness' },
      { key: 'km', label: 'Time for 1 km' },
    ]);

    lab.caption('Slow-motion view (silent): the speaker pushes particles back and forth; the pressure wave travels right while each particle stays near its own spot.');

    function updateReadouts() {
      const m = MEDIA[mediumKey];
      const lambda = m.speed / freq;
      out.set('speed', `${m.speed.toLocaleString('en-US')}\u2009m/s`);
      out.set('lambda', lambda >= 10 ? fmt(lambda, 1, 'm') : fmt(lambda, 2, 'm'));
      out.set('level', `${fmt(db, 0, 'dB')} (${loudnessNote(db)})`);
      const tKm = 1000 / m.speed;
      out.set('km', tKm >= 1 ? fmt(tKm, 1, 's') : fmt(tKm * 1000, 0, 'ms'));
    }

    updateReadouts();

    const anim = lab.loop((dt) => {
      // Visual angular speed proportional to frequency, slowed down so waves are easy to follow.
      const rate = lab.reducedMotion ? 0.35 : 1.0;
      const visualHz = (freq / 320) * rate;
      phase = (phase + TAU * visualHz * dt) % (TAU * 1000);
      draw();
    });

    view.onResize = () => draw();

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const m = MEDIA[mediumKey];
      const lambda = m.speed / freq;
      const span = m.span;              // metres shown across the tube
      const k = TAU / lambda;           // rad / m

      const compact = w < 440;
      const padL = compact ? 44 : 60;
      const padR = 16;
      const padT = 32;
      const tubeX = padL;
      const tubeW = Math.max(120, w - padL - padR);
      const tubeH = Math.round(clamp(h * 0.41, 108, 178));
      const tubeY = padT;

      // Amplitude mapped monotonically from 30–110 dB; capped so particles never overtake neighbours.
      const loudFrac = (db - 30) / 80; // 0 .. 1
      const ampNorm = 0.16 + 0.84 * loudFrac; // 0.16 .. 1.0
      const maxDispM = Math.min(span * 0.038, 0.72 / k);
      const ampM = ampNorm * maxDispM;
      const ampPx = (ampM / span) * tubeW;

      // Top title / medium indicator
      label(ctx, `${m.name} — ${m.hint}`, tubeX, 18, { color: c.ink, size: compact ? 11.5 : 12.5, weight: 600 });
      label(ctx, `Tube shown: ${span} m`, tubeX + tubeW, 18, { color: c.muted, size: 11, align: 'right' });

      // Background subtle pressure shading inside tube (darker/tinted where compressed)
      const strips = 64;
      for (let i = 0; i < strips; i++) {
        const u = (i + 0.5) / strips;
        const xM = u * span;
        // Excess pressure is proportional to -cos(k*x - phase)
        const pNorm = -Math.cos(k * xM - phase) * ampNorm;
        const sx = tubeX + (i / strips) * tubeW;
        const sw = tubeW / strips + 0.8;
        if (pNorm > 0) {
          ctx.fillStyle = c.accent;
          ctx.globalAlpha = pNorm * (c.dark ? 0.24 : 0.16);
          ctx.fillRect(sx, tubeY, sw, tubeH);
        }
      }
      ctx.globalAlpha = 1;

      // Tube outline (open on right)
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(tubeX, tubeY);
      ctx.lineTo(tubeX + tubeW, tubeY);
      ctx.moveTo(tubeX, tubeY + tubeH);
      ctx.lineTo(tubeX + tubeW, tubeY + tubeH);
      ctx.stroke();

      // Loudspeaker on the left
      const coneDisp = Math.sin(-phase) * clamp(ampPx * 0.9, 2, 11);
      const spkBack = Math.max(8, tubeX - (compact ? 32 : 42));
      const coneX = tubeX - 2 + coneDisp;
      const midY = tubeY + tubeH / 2;
      ctx.fillStyle = c.panel;
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.5;
      // Magnet housing
      ctx.fillRect(spkBack, midY - tubeH * 0.22, (tubeX - spkBack) * 0.42, tubeH * 0.44);
      ctx.strokeRect(spkBack, midY - tubeH * 0.22, (tubeX - spkBack) * 0.42, tubeH * 0.44);
      // Vibrating cone
      ctx.beginPath();
      ctx.moveTo(spkBack + (tubeX - spkBack) * 0.42, midY - tubeH * 0.2);
      ctx.lineTo(coneX, tubeY + 6);
      ctx.lineTo(coneX, tubeY + tubeH - 6);
      ctx.lineTo(spkBack + (tubeX - spkBack) * 0.42, midY + tubeH * 0.2);
      ctx.closePath();
      ctx.fillStyle = c.accent;
      ctx.globalAlpha = 0.2;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      label(ctx, 'Speaker', spkBack, tubeY + tubeH + 14, { color: c.muted, size: 11 });

      // Particles inside the tube
      const dotR = compact ? 2.4 : 3.0;
      let markedPx = 0, markedPy = 0, markedRestX = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const x0M = p.u * span;
        const dxM = ampM * Math.sin(k * x0M - phase);
        const px = tubeX + ((x0M + dxM) / span) * tubeW;
        const py = tubeY + 10 + p.v * (tubeH - 20);
        if (px < tubeX + 2 || px > tubeX + tubeW - 2) continue;
        if (p.marked) {
          markedPx = px;
          markedPy = py;
          markedRestX = tubeX + p.u * tubeW;
          continue;
        }
        ctx.fillStyle = c.ink;
        ctx.globalAlpha = c.dark ? 0.72 : 0.65;
        ctx.beginPath();
        ctx.arc(px, py, dotR, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Marked particle with rest line and wobble range
      if (markedRestX) {
        ctx.strokeStyle = c.hot;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(markedRestX, tubeY + 6);
        ctx.lineTo(markedRestX, tubeY + tubeH - 6);
        ctx.stroke();
        ctx.setLineDash([]);
        // Horizontal wobble bar
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(markedRestX - ampPx, markedPy);
        ctx.lineTo(markedRestX + ampPx, markedPy);
        ctx.stroke();
        // Highlighted particle
        ctx.fillStyle = c.hot;
        ctx.beginPath();
        ctx.arc(markedPx, markedPy, dotR + 2.4, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Callout
        const noteText = compact ? 'Wobbles in place' : 'One particle wobbles in place';
        label(ctx, noteText, clamp(markedRestX, tubeX + 68, tubeX + tubeW - 80), tubeY + tubeH - 8, {
          color: c.hot, size: 11, align: 'center', weight: 600,
        });
      }

      // Wavelength bracket between two consecutive pressure peaks (k*x - phase = pi + 2*pi*n)
      const firstN = Math.ceil((0.06 * k * span - phase - Math.PI) / TAU);
      const peak1M = (Math.PI + phase + TAU * firstN) / k;
      const peak2M = peak1M + lambda;
      if (peak1M >= 0 && peak2M <= span) {
        const x1 = tubeX + (peak1M / span) * tubeW;
        const x2 = tubeX + (peak2M / span) * tubeW;
        const by = tubeY + 13;
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x1, by - 5); ctx.lineTo(x1, by + 5);
        ctx.moveTo(x2, by - 5); ctx.lineTo(x2, by + 5);
        ctx.moveTo(x1, by); ctx.lineTo(x2, by);
        ctx.stroke();
        const midBracket = clamp((x1 + x2) / 2, tubeX + 58, tubeX + tubeW - 58);
        const lamText = `1 wavelength = ${lambda >= 10 ? fmt(lambda, 1, 'm') : fmt(lambda, 2, 'm')}`;
        // Small backing pill so text stays crisp over particles
        ctx.save();
        ctx.font = `600 11px sans-serif`;
        const tw = ctx.measureText(lamText).width + 12;
        ctx.fillStyle = c.panel;
        ctx.globalAlpha = 0.9;
        ctx.fillRect(midBracket - tw / 2, by + 4, tw, 15);
        ctx.restore();
        label(ctx, lamText, midBracket, by + 15, { color: c.accent, size: 11, align: 'center', weight: 600 });
      } else {
        // Wave direction arrow when wavelength exceeds span
        arrow(ctx, tubeX + 18, tubeY + 16, tubeX + 94, tubeY + 16, { color: c.accent, width: 1.8, head: 7 });
        label(ctx, 'Wave travels right', tubeX + 102, tubeY + 20, { color: c.accent, size: 11, weight: 600 });
      }

      // Distance ticks along tube bottom
      const tickCount = 4;
      for (let i = 0; i <= tickCount; i++) {
        const tx = tubeX + (i / tickCount) * tubeW;
        const val = (i / tickCount) * span;
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(tx + 0.5, tubeY + tubeH); ctx.lineTo(tx + 0.5, tubeY + tubeH + 5); ctx.stroke();
        if (i > 0) {
          label(ctx, `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)} m`, tx, tubeY + tubeH + 15, {
            color: c.muted, size: 11, align: i === tickCount ? 'right' : 'center',
          });
        }
      }

      // Pressure graph aligned directly beneath the tube
      const plotY = tubeY + tubeH + 34;
      const plotH = Math.max(76, h - plotY - 24);
      const pts = [];
      const samples = 140;
      for (let i = 0; i <= samples; i++) {
        const xM = (i / samples) * span;
        const p = -Math.cos(k * xM - phase) * ampNorm;
        pts.push([xM, p]);
      }

      label(ctx, 'Pressure in the tube', tubeX, plotY - 7, { color: c.ink, size: compact ? 11.5 : 12, weight: 600 });

      const { my } = plot(ctx, {
        x: tubeX, y: plotY, w: tubeW, h: plotH,
        xmin: 0, xmax: span, ymin: -1.15, ymax: 1.15,
        series: [{ data: pts, color: c.accent, width: 2.2 }],
        xlabel: 'Distance from speaker (m)',
        c, grid: 2,
      });

      // Zero-pressure reference line and Squeezed / Stretched labels
      const zeroY = my(0);
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(tubeX, zeroY); ctx.lineTo(tubeX + tubeW, zeroY); ctx.stroke();
      ctx.setLineDash([]);

      label(ctx, 'Squeezed', tubeX - 6, plotY + 12, { color: c.accent, size: 11, align: 'right' });
      label(ctx, 'Normal', tubeX - 6, zeroY + 4, { color: c.muted, size: 11, align: 'right' });
      label(ctx, 'Stretched', tubeX - 6, plotY + plotH - 4, { color: c.muted, size: 11, align: 'right' });
    }
  },
};
