import { clamp, fmt, label, arrow, plot, TAU } from '../kit.js';

// Lab model: Faraday's law of induction E = -N dPhi/dt.
// In "Drag magnet" mode, a finite bar magnet of half-length L passes along the axis of an
// N-turn circular coil of radius R; magnetic flux uses the exact on-axis solenoid profile
// Phi_1(x) = p * B0 * A * 0.5 * ((x+L)/sqrt((x+L)^2+R^2) - (x-L)/sqrt((x-L)^2+R^2)).
// In "Generator" mode, the magnet rotates at angular velocity 2*pi*f, producing AC voltage
// E(t) = p * N * B0 * A * 0.83 * (2*pi*f) * sin(theta).

const COIL_R = 0.04;                 // m
const COIL_AREA = Math.PI * COIL_R * COIL_R; // ~0.00503 m²
const MAG_HALF_L = 0.06;             // m (total magnet length 12 cm)
const TRACK_LIM = 0.19;              // m from coil centre
const TRACE_LEN = 180;

export default {
  id: 'induction',
  title: 'Moving magnets make electricity',
  field: 'physics',
  simple: [
    'Moving a magnet near a coil of wire pushes electric charge along the wire and creates a voltage.',
    'Only change makes electricity. A still magnet does nothing, while faster motion or more loops of wire make a bigger voltage.',
    'Spinning magnets and coils generate almost all the electricity on the power grid. The same effect, driven by changing currents instead of spinning parts, also runs wireless chargers and induction hobs.',
  ],
  sections: [
    {
      title: 'Change is what makes electricity',
      body: `<p>Place a fridge magnet next to a piece of wire and nothing happens. Even the strongest magnet held completely still inside a coil produces zero voltage.</p>
      <p>Electricity and magnetism link up as soon as something moves. Electric current flowing through a wire makes a magnetic field around it, strong enough to swing a nearby compass needle. The reverse works too, but only when the magnetic field changes.</p>
      <p>Move the magnet, spin the coil or change the magnet’s strength, and electrons in the wire start moving. That process is called <span class="term" data-def="Creating a voltage and electric current in a wire by changing the magnetic field passing through it.">electromagnetic induction</span>.</p>`,
    },
    {
      title: 'Faster motion, more loops, and pushback',
      body: `<p>How much voltage appears in a coil depends on two things: how many wire loops the coil has, and how fast the <span class="term" data-def="The amount of magnetic field passing through the open face of a loop or coil of wire.">magnetic flux</span> through those loops changes.</p>
      <p>Push a bar magnet into a coil slowly and you get a small voltage. Plunge it in twice as fast, or double the number of wire turns, and the voltage doubles. Pull the magnet back out and the voltage reverses, pushing current the opposite way.</p>
      <p>When the wire forms a closed loop, that induced current makes its own magnetic field that pushes back against the change. Pushing the magnet in feels slightly harder because the coil resists you. That pushback is conservation of energy in disguise: the work your hand does turns into electrical energy in the wire.</p>`,
    },
    {
      title: 'Power stations, transformers and motors',
      body: `<p>Nearly all the electricity arriving at wall sockets comes from spinning generators. Whether a power station burns fuel, splits uranium, drops water or catches the wind, the turbine’s job is the same: keep magnets and coils spinning past each other.</p>
      <p>As the magnet spins, the magnetic field through the coils swings smoothly back and forth every turn. Generators therefore make <span class="term" data-def="Electric current that smoothly reverses direction back and forth many times each second.">alternating current</span> (AC), running through 50 or 60 full cycles a second and reversing direction 100 or 120 times.</p>
      <p>Alternating current makes the <span class="term" data-def="Two coils wound on the same iron core that step alternating voltage up or down without wires joining them.">transformer</span> possible. Two coils share an iron core with no wire connecting them; the changing magnetic field from the first coil induces a voltage in the second, scaled by their ratio of turns. Power grids step voltage up to hundreds of thousands of volts for low-loss cross-country lines, then step it safely down near your home.</p>
      <p>Run a generator in reverse — send current into a coil sitting inside a magnetic field — and magnetic force makes it spin. That is how every electric motor works.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1820, Danish physicist Hans Christian Ørsted showed that an electric current in a wire makes a nearby compass needle swing. For more than a decade afterward, scientists placed strong magnets beside coils of wire and saw nothing because nothing was changing.</p>
      <p>In August 1831, Michael Faraday wound two insulated coils around opposite sides of an iron ring in London. Whenever he connected or disconnected a battery to the first coil, a galvanometer needle on the second coil kicked briefly, then fell back to zero. Two months later he pushed a bar magnet into a hollow copper coil and saw the same kick — and the opposite kick when pulling it out. American physicist Joseph Henry independently found the same effect around the same time, and in 1834 Heinrich Lenz stated the direction rule (<span class="term" data-def="The rule that an induced current always creates a magnetic field opposing the change that caused it.">Lenz’s law</span>). The induced voltage is also called <span class="term" data-def="The voltage created by a battery or a changing magnetic field that pushes charge around a circuit.">electromotive force</span> (EMF).</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab models the magnetic flux with an idealised on-axis formula and treats the coil as connected to a high-resistance voltmeter, so you see the open-circuit voltage without the magnetic drag of a heavy load current. Real generators also have coil resistance, iron cores that concentrate flux and warm up from eddy currents, and three-phase windings that deliver steady power rather than a single pulsing sine wave.</p>`,
    },
  ],
  everyday: [
    'Power-station turbines, wind turbines and bicycle dynamos all turn motion into electricity by spinning magnets and coils past each other.',
    'An induction hob creates a rapidly oscillating magnetic field under the glass, inducing currents straight inside a steel pan so the pan heats while the glass stays cooler.',
    'Wireless phone chargers are split transformers: a coil in the pad makes a changing magnetic field that induces a charging current in the phone.',
    'Electric cars recover energy during braking by switching their motor into a generator, turning motion back into battery charge.',
  ],
  misconception: {
    wrong: 'A strong magnet sitting motionless inside a coil of wire makes a steady electric current.',
    right: 'A still magnet produces zero voltage. Current flows only while the magnetic field passing through the coil is changing.',
  },
  relation: {
    formula: '<i>ℰ</i> = −<i>N</i> (Δ<i>Φ</i><sub>B</sub> / Δ<i>t</i>)',
    meaning: 'The induced voltage ℰ equals the number of turns N multiplied by how fast the magnetic flux ΦB through each turn is changing. The minus sign expresses Lenz’s law: the induced current opposes the change.',
  },
  tryThis: [
    'Click “Stop” while the magnet sits inside the coil. The magnetic flux stays high, yet the induced voltage drops to zero.',
    'Click “Push through” or drag the magnet slowly, then swiftly, across the coil. Faster motion makes a much taller voltage spike.',
    'Click “Flip poles” and push the magnet through again. The positive and negative spikes swap places.',
    'Switch to “AC generator” and double the coil turns or motion speed to watch the voltage wave grow taller.',
  ],
  predict: {
    question: 'The magnet sits still, right in the middle of the coil, where the magnetic flux is highest. What does the voltmeter show?',
    options: ['A steady, high voltage', 'A small voltage that slowly fades', 'Zero voltage'],
    answer: 2,
    check: 'Click “Stop” to park the magnet inside the coil, then read Induced voltage and watch the meter needle.',
    explain: 'The flux stays high, but it is not changing, so the voltage is zero. Voltage appears only while the magnet moves, and faster motion makes a taller spike.',
  },
  quiz: [
    {
      q: 'You wind a coil with twice as many loops and push the same magnet through it at the same speed. What happens to the voltage?',
      options: ['It stays the same, as the magnet has not changed', 'It doubles, because each loop adds its own push', 'It halves, because the longer wire resists more'],
      answer: 1,
      why: 'Every loop of wire feels the same changing magnetic flux, and their voltages add up. Double the turns and the voltage doubles. Moving the magnet twice as fast doubles it too.',
    },
    {
      q: 'Pushing a magnet into a coil feels slightly harder when the coil’s ends are joined into a loop. Why?',
      options: ['The induced current makes a field that pushes back', 'Copper wire is magnetic and grips the magnet', 'Friction from the wire rubs against the magnet'],
      answer: 0,
      why: 'The current in the closed loop makes its own magnetic field, which opposes the change. Your hand does extra work, and that work becomes electrical energy in the wire.',
    },
    {
      q: 'Power lines carry electricity at hundreds of thousands of volts, but your wall socket gives far less. What lowers the voltage?',
      options: ['Long cables use up most of the voltage on the way', 'A battery bank near your home stores the extra', 'Transformers, which work only with changing current'],
      answer: 2,
      why: 'In a transformer, the changing field from one coil induces a voltage in a second coil, scaled by their ratio of turns. It needs a changing current, which is one reason grids use alternating current.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 2, ch. 13 — Electromagnetic Induction', url: 'https://openstax.org/books/university-physics-volume-2/pages/13-introduction' },
    { title: 'OpenStax University Physics Vol. 2, ch. 11 — Magnetic Forces and Fields', url: 'https://openstax.org/books/university-physics-volume-2/pages/11-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 11, minHeight: 280, maxHeight: 540, label: 'Bar magnet, coil, galvanometer needle and live voltage trace showing electromagnetic induction' });

    let mode = 'drag';     // 'drag' | 'generator'
    let turns = 6;
    let bField = 0.5;      // Tesla
    let speedHz = 0.6;     // Hz (oscillation or rotation frequency)
    let polarity = 1;      // +1: N on right; -1: N on left

    let magX = -0.12;      // m from coil centre (drag mode)
    let magVel = 0;        // m/s
    let angle = 0;         // rad (generator mode)
    let phase = 0;         // rad (gentle auto-oscillation in drag mode)
    let pushAnim = null;   // { from, to, elapsed, duration }
    let dragging = false;
    let dragTargetX = magX;
    let nudgeT = 0;        // s left of a keyboard step's hold

    let flux = 0;          // Wb (single-turn flux)
    let emf = 0;           // V
    let needleEmf = 0;     // damped display value in V
    const emfHist = new Array(TRACE_LEN).fill(0);
    const fluxHist = new Array(TRACE_LEN).fill(0);

    function fluxFactor(x) {
      const a = x + MAG_HALF_L;
      const b = x - MAG_HALF_L;
      return 0.5 * (a / Math.hypot(a, COIL_R) - b / Math.hypot(b, COIL_R));
    }

    function dFluxFactorDx(x) {
      const a = x + MAG_HALF_L;
      const b = x - MAG_HALF_L;
      const r2 = COIL_R * COIL_R;
      const d1 = Math.pow(a * a + r2, 1.5);
      const d2 = Math.pow(b * b + r2, 1.5);
      return 0.5 * (r2 / d1 - r2 / d2);
    }

    function layout(w, h) {
      const narrow = w < 440;
      const topH = Math.round(h * 0.56);
      const meterW = narrow ? Math.round(w * 0.34) : Math.min(180, Math.round(w * 0.28));
      const stageW = w - meterW - 14;
      const coilCx = stageW * 0.52;
      const coilCy = topH * 0.54;
      const pxPerM = (stageW * 0.78) / (2 * TRACK_LIM);
      const plotX = narrow ? 46 : 56;
      const plotY = topH + 22;
      const plotW = w - plotX - 16;
      const plotH = Math.max(64, h - plotY - 26);
      return { narrow, topH, meterW, stageW, coilCx, coilCy, pxPerM, plotX, plotY, plotW, plotH };
    }

    function step(dt) {
      const safeDt = clamp(dt, 1 / 240, 0.05);
      if (nudgeT > 0) {
        nudgeT -= safeDt;
        if (nudgeT <= 0) dragging = false;
      }
      if (mode === 'drag') {
        const prevX = magX;
        if (dragging) {
          magX = clamp(dragTargetX, -TRACK_LIM, TRACK_LIM);
          const rawV = clamp((magX - prevX) / safeDt, -1.6, 1.6);
          magVel = magVel * 0.55 + rawV * 0.45;
        } else if (pushAnim) {
          pushAnim.elapsed += safeDt;
          const u = clamp(pushAnim.elapsed / pushAnim.duration, 0, 1);
          // Smoothstep motion
          const ease = u * u * (3 - 2 * u);
          const dEaseDu = 6 * u * (1 - u);
          magX = pushAnim.from + (pushAnim.to - pushAnim.from) * ease;
          magVel = ((pushAnim.to - pushAnim.from) * dEaseDu) / pushAnim.duration;
          if (u >= 1) { pushAnim = null; magVel = 0; }
        } else if (speedHz > 0) {
          phase = (phase + TAU * speedHz * safeDt) % TAU;
          const amp = 0.145;
          magX = -amp * Math.cos(phase);
          magVel = amp * TAU * speedHz * Math.sin(phase);
        } else {
          magVel *= 0.7;
          if (Math.abs(magVel) < 1e-4) magVel = 0;
        }
        const f1 = fluxFactor(magX);
        const df1 = dFluxFactorDx(magX);
        flux = polarity * bField * COIL_AREA * f1;
        emf = -turns * polarity * bField * COIL_AREA * df1 * magVel;
      } else {
        const omega = TAU * speedHz;
        angle = (angle + omega * safeDt) % TAU;
        const peak = 0.832 * bField * COIL_AREA;
        flux = polarity * peak * Math.cos(angle);
        emf = turns * polarity * peak * omega * Math.sin(angle);
      }

      // Smooth damped needle
      const alpha = clamp(safeDt * 18, 0, 1);
      needleEmf += (emf - needleEmf) * alpha;

      emfHist.push(emf * 1000); // mV
      if (emfHist.length > TRACE_LEN) emfHist.shift();
      fluxHist.push(flux * 1000); // mWb
      if (fluxHist.length > TRACE_LEN) fluxHist.shift();
    }

    function drawMagnet(ctx, cx, cy, lenPx, hPx, rotRad, c) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotRad);
      const half = lenPx / 2;
      const hh = hPx / 2;

      // Subtle dipole field loops around the magnet (field-guide thin curves)
      ctx.strokeStyle = c.faint;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.55;
      const loops = bField > 0.65 ? 3 : bField > 0.3 ? 2 : 1;
      for (let k = 1; k <= loops; k++) {
        const spreadY = hh + k * (hPx * 0.65);
        const spreadX = half * (1.25 + k * 0.25);
        for (const sgn of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(half, 0);
          ctx.bezierCurveTo(spreadX, sgn * spreadY, -spreadX, sgn * spreadY, -half, 0);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // Left half and right half based on polarity (+1 => S left, N right)
      const leftColor = polarity > 0 ? c.cold : c.hot;
      const rightColor = polarity > 0 ? c.hot : c.cold;
      const leftLbl = polarity > 0 ? 'S' : 'N';
      const rightLbl = polarity > 0 ? 'N' : 'S';

      ctx.fillStyle = leftColor;
      ctx.fillRect(-half, -hh, half, hPx);
      ctx.fillStyle = rightColor;
      ctx.fillRect(0, -hh, half, hPx);

      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.25;
      ctx.strokeRect(-half, -hh, lenPx, hPx);
      ctx.beginPath(); ctx.moveTo(0, -hh); ctx.lineTo(0, hh); ctx.stroke();

      label(ctx, leftLbl, -half * 0.5, 1, { color: c.panel, size: 12, align: 'center', baseline: 'middle', weight: 700 });
      label(ctx, rightLbl, half * 0.5, 1, { color: c.panel, size: 12, align: 'center', baseline: 'middle', weight: 700 });
      ctx.restore();
    }

    function drawCoilHalf(ctx, cx, cy, coilW, coilR, back, c) {
      ctx.save();
      ctx.strokeStyle = back ? c.faint : c.chemistry;
      ctx.lineWidth = back ? 2.0 : 2.6;
      const rx = Math.max(5, Math.min(10, coilW / (turns + 2)));
      for (let i = 0; i < turns; i++) {
        const t = turns === 1 ? 0 : (i / (turns - 1) - 0.5);
        const lx = cx + t * coilW;
        ctx.beginPath();
        if (back) ctx.ellipse(lx, cy, rx, coilR, 0, Math.PI * 0.5, Math.PI * 1.5);
        else ctx.ellipse(lx, cy, rx, coilR, 0, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawGalvanometer(ctx, x, y, w, h, c) {
      const cx = x + w / 2;
      const r = Math.min(w * 0.44, h * 0.46);
      const cy = y + h * 0.68;

      // Panel card outline
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      label(ctx, 'Voltage meter', cx, y + 18, { color: c.muted, size: 11, align: 'center', weight: 600 });

      // Semi-circular scale
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();

      // Ticks
      for (let i = -4; i <= 4; i++) {
        const a = -Math.PI / 2 + (i / 4) * (Math.PI * 0.38);
        const inner = i % 2 === 0 ? r - 8 : r - 5;
        ctx.strokeStyle = i === 0 ? c.ink : c.muted;
        ctx.lineWidth = i === 0 ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }

      label(ctx, '−', cx - r * 0.85, cy - r * 0.25, { color: c.cold, size: 12, align: 'center', weight: 700 });
      label(ctx, '0', cx, cy - r - 3, { color: c.muted, size: 11, align: 'center', font: 'mono' });
      label(ctx, '+', cx + r * 0.85, cy - r * 0.25, { color: c.hot, size: 12, align: 'center', weight: 700 });

      // Needle
      const fullScaleV = 0.25; // 250 mV full deflection
      const frac = clamp(needleEmf / fullScaleV, -1, 1);
      const na = -Math.PI / 2 + frac * (Math.PI * 0.38);
      ctx.strokeStyle = Math.abs(needleEmf) > 0.004 ? c.accent : c.ink;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(na) * (r - 6), cy + Math.sin(na) * (r - 6));
      ctx.stroke();

      ctx.fillStyle = c.ink;
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5, 0, TAU);
      ctx.fill();

      const mV = emf * 1000;
      const sign = mV > 0.5 ? '+' : mV < -0.5 ? '−' : '';
      label(ctx, `${sign}${Math.abs(mV).toFixed(0)} mV`, cx, Math.min(y + h - 10, cy + 20), { color: c.ink, size: 12, align: 'center', font: 'mono', weight: 600 });
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const L = layout(w, h);

      // Header text
      const titleText = mode === 'drag'
        ? (L.narrow ? 'Drag magnet through coil' : 'Drag the bar magnet through the coil')
        : (L.narrow ? 'Spinning magnet · AC generator' : 'Spinning magnet inside coil · AC generator');
      label(ctx, titleText, 12, 16, { color: c.muted, size: 11 });

      // Apparatus stage border (subtle hairline)
      const stageTop = 24;
      const stageH = L.topH - stageTop - 4;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(10.5, stageTop + 0.5, L.stageW - 10, stageH);

      const coilR = clamp(stageH * 0.28, 28, 46);
      const coilW = clamp(L.stageW * 0.22, 46, 84);
      const magLen = clamp(2 * MAG_HALF_L * L.pxPerM, 66, 118);
      const magH = clamp(coilR * 0.58, 18, 26);

      // Leads from coil to bulb/meter indicator
      const leadY = L.coilCy + coilR + 12;
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(L.coilCx - coilW * 0.5, L.coilCy + coilR);
      ctx.lineTo(L.coilCx - coilW * 0.5, leadY);
      ctx.lineTo(L.coilCx + coilW * 0.5, leadY);
      ctx.lineTo(L.coilCx + coilW * 0.5, L.coilCy + coilR);
      ctx.stroke();

      // Current direction arrow on bottom lead when EMF is non-trivial
      if (Math.abs(emf) > 0.005) {
        const dir = emf > 0 ? 1 : -1;
        arrow(ctx, L.coilCx - dir * 16, leadY, L.coilCx + dir * 18, leadY, { color: c.accent, width: 2, head: 7 });
      }

      // Small lamp indicator on the coil bottom lead showing power (~ emf^2)
      const brightness = clamp(Math.abs(emf) / 0.18, 0, 1);
      const lampX = L.coilCx, lampY = leadY;
      ctx.fillStyle = brightness > 0.05 ? c.warn : c.panel;
      ctx.globalAlpha = brightness > 0.05 ? 0.2 + 0.8 * brightness : 1;
      ctx.beginPath(); ctx.arc(lampX, lampY, 7, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = brightness > 0.15 ? c.warn : c.muted;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Back half of coil
      drawCoilHalf(ctx, L.coilCx, L.coilCy, coilW, coilR, true, c);

      // Magnet
      if (mode === 'drag') {
        const mx = L.coilCx + magX * L.pxPerM;
        drawMagnet(ctx, mx, L.coilCy, magLen, magH, 0, c);
      } else {
        // Generator: magnet rotates at coil centre, slightly more compact to fit neatly
        const genLen = Math.min(magLen * 0.85, coilR * 1.55);
        drawMagnet(ctx, L.coilCx, L.coilCy, genLen, magH * 0.85, angle, c);
        // Pivot pin
        ctx.fillStyle = c.ink;
        ctx.beginPath(); ctx.arc(L.coilCx, L.coilCy, 3, 0, TAU); ctx.fill();
      }

      // Front half of coil
      drawCoilHalf(ctx, L.coilCx, L.coilCy, coilW, coilR, false, c);

      // Label N turns under/above coil
      label(ctx, `${turns} ${turns === 1 ? 'turn' : 'turns'}`, L.coilCx, L.coilCy - coilR - 8, { color: c.muted, size: 11, align: 'center', font: 'mono' });

      // Galvanometer panel on right
      drawGalvanometer(ctx, L.stageW + 6, stageTop, L.meterW, stageH, c);

      // Bottom voltage-vs-time oscilloscope trace
      const maxMv = Math.max(120, ...emfHist.map((v) => Math.abs(v)));
      const yScale = maxMv <= 150 ? 150 : maxMv <= 300 ? 300 : maxMv <= 600 ? 600 : Math.ceil(maxMv / 200) * 200;
      const maxFlux = Math.max(0.5, turns * bField * COIL_AREA * 1000 * 0.9);
      // Rescale flux to sit nicely inside the same plot box for visual slope comparison
      const fluxScaled = fluxHist.map((f) => (f / (maxFlux / turns || 1)) * (yScale * 0.72));

      label(ctx, L.narrow ? 'Voltage (solid) & flux (dashed)' : 'Induced voltage (solid) & magnetic flux (dashed)', L.plotX, L.plotY - 6, { color: c.muted, size: 11 });

      // Clip plot area so curves never bleed
      ctx.save();
      const { my } = plot(ctx, {
        x: L.plotX, y: L.plotY, w: L.plotW, h: L.plotH,
        xmin: 0, xmax: TRACE_LEN - 1,
        ymin: -yScale, ymax: yScale,
        xlabel: 'time →',
        ylabel: '',
        grid: 4,
        c,
        series: [
          { data: fluxScaled, color: c.faint, width: 1.4, dash: [4, 4] },
          { data: emfHist, color: c.accent, width: 2.2 },
        ],
      });
      // Emphasise zero voltage midline
      const y0 = Math.round(my(0)) + 0.5;
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.5;
      ctx.beginPath(); ctx.moveTo(L.plotX, y0); ctx.lineTo(L.plotX + L.plotW, y0); ctx.stroke();
      ctx.restore();

      // Y-axis ticks (+scale, 0, -scale)
      label(ctx, `+${yScale}`, L.plotX - 5, L.plotY + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      label(ctx, '0 mV', L.plotX - 5, y0 + 3, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      label(ctx, `−${yScale}`, L.plotX - 5, L.plotY + L.plotH, { color: c.muted, size: 11, align: 'right', font: 'mono' });

      // Readouts
      const mV = emf * 1000;
      const emfSign = mV > 0.5 ? '+' : mV < -0.5 ? '−' : '';
      out.set('emf', `${emfSign}${Math.abs(mV).toFixed(1)}\u2009mV`);
      out.set('flux', fmt(flux * 1000, 2, 'mWb'));
      out.set('dir', Math.abs(mV) < 2 ? 'No current' : mV > 0 ? 'Forward (+)' : 'Reverse (−)');
    }

    // Controls
    const modeChoice = lab.choice({
      label: 'Mode',
      options: [
        { value: 'drag', label: 'Drag magnet' },
        { value: 'generator', label: 'AC generator' },
      ],
      value: mode,
      onChange: (v) => {
        mode = v;
        pushAnim = null;
        if (mode === 'generator' && speedHz === 0) speedSlider.set(0.8);
        draw();
      },
    });

    lab.slider({
      label: 'Coil turns', min: 1, max: 12, step: 1, value: turns, digits: 0,
      onInput: (v) => { turns = v; draw(); },
    });

    lab.slider({
      label: 'Magnet strength', min: 0.1, max: 1.0, step: 0.05, value: bField, unit: 'T', digits: 2,
      onInput: (v) => { bField = v; draw(); },
    });

    const speedSlider = lab.slider({
      label: 'Motion speed', min: 0, max: 2.5, step: 0.1, value: speedHz, unit: 'Hz', digits: 1,
      hint: 'Set to 0 Hz to stop the magnet and drag it by hand.',
      onInput: (v) => { speedHz = v; pushAnim = null; draw(); },
    });

    lab.buttons([
      {
        label: 'Flip poles',
        onClick: () => { polarity = -polarity; draw(); },
      },
      {
        label: 'Stop',
        onClick: () => {
          speedSlider.set(0);
          pushAnim = null;
          magVel = 0;
          if (mode === 'drag') magX = 0; // Park inside coil to show high flux, zero EMF
          draw();
        },
      },
      {
        label: 'Push through', kind: 'primary',
        onClick: () => {
          if (mode !== 'drag') {
            mode = 'drag';
            modeChoice.value = 'drag';
          }
          speedSlider.set(0);
          const goRight = magX <= 0;
          pushAnim = { from: goRight ? -0.17 : 0.17, to: goRight ? 0.17 : -0.17, elapsed: 0, duration: 0.85 };
          magX = pushAnim.from;
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'emf', label: 'Induced voltage' },
      { key: 'flux', label: 'Magnetic flux per turn' },
      { key: 'dir', label: 'Current direction' },
    ]);

    lab.caption('Voltage appears only while the magnet moves. Watch the meter kick as the magnet enters or leaves the coil, and fall to zero when it stops.');

    lab.drag(view, {
      hit(sx, sy) {
        if (mode !== 'drag') return null;
        const L = layout(view.w, view.h);
        const mx = L.coilCx + magX * L.pxPerM;
        const magHalfW = Math.max(40, MAG_HALF_L * L.pxPerM + 12);
        if (Math.abs(sx - mx) <= magHalfW && Math.abs(sy - L.coilCy) <= 34) return 'magnet';
        // Also allow grabbing anywhere along the coil track so touch dragging is effortless
        if (sx >= 10 && sx <= L.stageW && Math.abs(sy - L.coilCy) <= 32) return 'magnet';
        return null;
      },
      move(item, sx) {
        const L = layout(view.w, view.h);
        dragging = true;
        pushAnim = null;
        if (speedHz > 0) speedSlider.set(0);
        dragTargetX = clamp((sx - L.coilCx) / L.pxPerM, -TRACK_LIM, TRACK_LIM);
        // A keyboard step holds the magnet briefly, so the loop sees the motion and the meter kicks.
        nudgeT = item === 'nudge' ? 0.12 : 0;
      },
      end(item) {
        if (item !== 'nudge') dragging = false;
      },
      keys() {
        if (mode !== 'drag') return [];
        const L = layout(view.w, view.h);
        return [{ item: 'nudge', x: L.coilCx + magX * L.pxPerM, y: L.coilCy, label: 'Bar magnet' }];
      },
    });

    view.onResize = () => draw();
    lab.loop((dt) => {
      step(dt);
      draw();
    });
  },
};
