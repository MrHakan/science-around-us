import { clamp, fmt, label, TAU } from '../kit.js';

// Lab model: skater on a smooth curved track (parabolic half-pipe or quartic double-dip).
// Exact energy bookkeeping tracks kinetic (½mv²), gravitational potential (mgh), and
// thermal energy produced by sliding friction so total energy stays constant at all times.

const G = 9.8;
const X_MAX = 6.0; // metres, track spans [-6, +6] m
const Y_MAX = 6.0; // metres
const SUB_DT = 0.002;
const MAX_BAR_ENERGY = 120 * G * Y_MAX; // ceiling at max mass (120 kg) & top height (6 m)

function trackY(x, kind) {
  const u = clamp(x / X_MAX, -1, 1);
  if (kind === 'double') {
    const t = u * u - 0.45;
    return (Y_MAX / 0.3025) * t * t;
  }
  return Y_MAX * u * u;
}

function trackSlope(x, kind) {
  const u = clamp(x / X_MAX, -1, 1);
  if (kind === 'double') {
    return (4 / 0.3025) * u * (u * u - 0.45);
  }
  return (2 * Y_MAX * u) / X_MAX;
}

function trackCurv(x, kind) {
  const u = clamp(x / X_MAX, -1, 1);
  if (kind === 'double') {
    return (4 / (X_MAX * 0.3025)) * (3 * u * u - 0.45);
  }
  return (2 * Y_MAX) / (X_MAX * X_MAX);
}

export default {
  id: 'energy',
  title: 'Energy is conserved',
  field: 'physics',
  simple: [
    'Energy is a single number that tracks every kind of change, from lifting a bag to boiling water.',
    'Energy is never created or destroyed. It only moves from one store to another, such as from height into speed or warmth.',
    'You see this when a swing slows down, bicycle brakes get hot, or food fuels your muscles.',
  ],
  sections: [
    {
      title: 'One account for every change',
      body: `<p>Lift a suitcase onto a shelf, boil a kettle, pedal a bicycle uphill, or light a match. Each event looks completely different. Yet physics tracks all of them with one number called <span class="term" data-def="A number that tracks how much change a system can cause, measured in joules.">energy</span>, measured in joules.</p>
      <p>Energy is not a stuff you can hold in a jar. It is an accounting number that nature keeps strictly balanced through every change.</p>
      <p>That rule is called <span class="term" data-def="The rule that total energy in an isolated system never grows or shrinks; it only changes form.">conservation of energy</span>. In an isolated system, the total amount never increases and never shrinks. It only shifts from one store to another — from height into speed, from food into muscle movement, or from motion into warmth.</p>`,
    },
    {
      title: 'Height, speed, and moving energy',
      body: `<p>Two easy-to-see stores appear in the skate-park lab above. Lift an object against gravity and you store <span class="term" data-def="Stored energy an object has because of its position, such as its height above the ground. Higher or heavier objects store more.">potential energy</span> in its height. Let it go and gravity does <span class="term" data-def="Energy transferred by a force pushing or pulling an object across a distance.">work</span>, turning that stored height into motion.</p>
      <p>The energy of motion is called <span class="term" data-def="Energy an object has because it is moving. Faster or heavier objects have more.">kinetic energy</span>. Speed matters enormously here. Doubling a car’s speed makes its kinetic energy four times larger — and roughly quadruples its braking distance.</p>`,
    },
    {
      title: 'Where “lost” energy goes',
      body: `<p>Without friction, a skater released from the rim of a half-pipe glides down, turns every joule of potential energy into kinetic energy at the bottom, and climbs to the exact same height on the far side.</p>
      <p>Turn friction on, and each swing falls a little shorter until the skater comes to rest in the trough. Yet no energy has vanished.</p>
      <p>As the wheels rub the track and bearings, the skater’s smooth motion breaks up into random jiggling of atoms in the wheels and ramp — <span class="term" data-def="Energy stored in the random jiggling of atoms, which we feel as warmth or heat.">thermal energy</span>. The total bar in the chart never drops by a single joule. Energy has spread into warmth that is much harder to turn back into useful motion.</p>`,
    },
    {
      title: 'Power and food energy',
      body: `<p>How fast energy moves from one store to another is called <span class="term" data-def="How fast energy is transferred, measured in watts (one joule per second).">power</span>, measured in watts. One watt means one joule every second. A 2000-watt kettle transfers 2000 joules into the water every second.</p>
      <p>Food labels use kilocalories, often written “Calories” with a capital C. One kilocalorie equals about 4184 joules. A modest 500-kilocalorie meal holds about 2.1 million joules — enough mechanical energy to lift a 70-kilogram person roughly 3 kilometres straight up if muscles were perfectly efficient.</p>`,
    },
    {
      title: 'The formulas',
      deeper: true,
      body: `<p>Lifting a mass <i>m</i> to a height <i>h</i> stores gravitational potential energy equal to <i>mgh</i>, where <i>g</i> is gravity (about 9.8 m/s²). Gravity does work equal to force multiplied by distance as the object falls, turning that height into kinetic energy equal to ½<i>mv</i>².</p>
      <p>Because speed is squared in ½<i>mv</i>², kinetic energy grows four times larger when speed doubles. The lab tracks these exact numbers along with thermal energy from friction so their sum stays constant.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In the 1840s, the English brewer and physicist James Prescott Joule rigged falling lead weights to spin a brass paddle wheel submerged in an insulated tub of water. By measuring the tiny temperature rise of the water with a sensitive thermometer, Joule showed that a fixed amount of mechanical work always produced the exact same amount of heat — about 4.184 joules per calorie.</p>
      <p>In 1847 Hermann von Helmholtz unified Joule’s results with mechanics, chemistry and electricity into a single conservation law. Every experiment since — from steam engines to particle colliders — has confirmed it: whenever energy seemed to go missing, physicists eventually found an unseen form carrying it away, including the neutrino particle first proposed in 1930 to balance nuclear decay.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab keeps the skater glued to a smooth one-dimensional curve and models friction as a simple sliding drag, ignoring air resistance, wheel rotation, sound waves, and the cooling of the warmed track into the surrounding air. Even with those simplifications, the bookkeeping is exact: kinetic, potential and thermal energy always sum to the starting energy.</p>`,
    },
  ],
  everyday: [
    'Braking a bicycle turns the rider’s kinetic energy into heat in the brake pads and wheel rims.',
    'A playground swing climbs nearly as high on the far side as where you let go, losing a little height each arc to air drag and chain friction.',
    'A hydroelectric dam turns stored potential energy of high reservoir water into spinning turbines and then into electricity.',
    'A 500-kilocalorie lunch stores about 2.1 million joules of chemical energy that your body turns into movement and body warmth.',
  ],
  misconception: {
    wrong: 'Cars, appliances and living things use up energy until it is gone.',
    right: 'Energy is never destroyed. It changes from concentrated, useful forms (like fuel or height) into spread-out thermal energy that warms the surroundings.',
  },
  relation: {
    formula: '<i>E</i> = ½<i>mv</i><sup>2</sup> + <i>mgh</i> + <i>E</i><sub>thermal</sub>',
    meaning: 'Total energy E equals kinetic energy (½mv²) plus gravitational potential energy (mgh) plus thermal energy from friction. Here m is mass, v is speed, g is about 9.8 m/s² and h is height.',
  },
  tryThis: [
    'Watch the skater swing with friction at 0.00. Kinetic and potential bars trade places while the total energy bar stays flat.',
    'Raise “Track friction” to 0.08. Watch the thermal bar climb as the skater slows down, while total energy still stays level.',
    'Switch “Track shape” to “Double dip” and drag the skater below 4 m, then above 4 m. Only starts above 4 m clear the middle hill.',
    'Double “Skater mass”. Every energy bar doubles in height, yet the skater moves along the track in the exact same way.',
  ],
  predict: {
    question: 'Turn on friction and let the skater swing until it slows down. What happens to the Total energy bar?',
    options: ['It shrinks as the skater slows down', 'It stays level while the Thermal bar grows', 'It grows, because rubbing adds energy'],
    answer: 1,
    check: 'Set “Track friction” to 0.08 and watch the Thermal and Total energy readouts as the skater slows.',
    explain: 'The Total bar does not move. As the swings get shorter, kinetic and potential energy turn into thermal energy in the wheels and track. The energy has spread out as warmth, not disappeared.',
  },
  quiz: [
    {
      q: 'You coast down a hill on a bike and squeeze the brakes to stop. What happened to your energy of motion?',
      options: ['It was used up and no longer exists', 'It turned into warmth in the brakes and rims', 'It mostly became the squeal of the brakes'],
      answer: 1,
      why: 'Energy is never destroyed. Friction in the brakes turns your kinetic energy into thermal energy, which is why brake pads and rims get hot. Only a tiny part becomes sound.',
    },
    {
      q: 'A driver doubles her speed from 30 to 60 km/h. Roughly how does her braking distance change?',
      options: ['It stays about the same', 'It becomes about twice as long', 'It becomes about four times as long'],
      answer: 2,
      why: 'Kinetic energy grows with the square of speed, so twice the speed means four times the energy. The brakes must turn all of it into heat, so the braking distance roughly quadruples.',
    },
    {
      q: 'A 2000-watt kettle and a 1000-watt kettle each boil the same amount of water. What does the 2000-watt kettle do differently?',
      options: ['It delivers about the same energy twice as fast', 'It puts much more energy into the water', 'It heats the water to a higher temperature'],
      answer: 0,
      why: 'Power is how fast energy moves: 2000 watts means 2000 joules every second. Boiling the same water needs about the same energy either way, so the stronger kettle finishes in about half the time.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 1, ch. 8 — Potential Energy and Conservation of Energy', url: 'https://openstax.org/books/university-physics-volume-1/pages/8-introduction' },
    { title: 'OpenStax University Physics Vol. 1, ch. 7 — Work and Kinetic Energy', url: 'https://openstax.org/books/university-physics-volume-1/pages/7-introduction' },
    { title: 'Feynman Lectures on Physics, Vol. I, ch. 4 — Conservation of Energy', url: 'https://www.feynmanlectures.caltech.edu/I_04.html' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 320,
      maxHeight: 500,
      label: 'A skater gliding on a curved track beside a live bar chart of kinetic, potential, thermal and total energy',
    });

    let mass = 60;
    let mu = 0.0;
    let trackKind = 'u'; // 'u' | 'double'

    let x = -5.2;
    let vs = 0; // signed speed along the curve (m/s)
    let startHeight = trackY(x, trackKind);
    let totalEnergy = mass * G * startHeight;
    let thermalEnergy = 0;
    let paused = false;
    let dragging = false;

    function resetSkater(startX = -5.2) {
      x = clamp(startX, -X_MAX, X_MAX);
      vs = 0;
      startHeight = trackY(x, trackKind);
      totalEnergy = mass * G * startHeight;
      thermalEnergy = 0;
    }

    function energies() {
      const h = trackY(x, trackKind);
      const pe = mass * G * h;
      const ke = 0.5 * mass * vs * vs;
      const th = thermalEnergy;
      const tot = pe + ke + th;
      return { h, pe, ke, th, tot };
    }

    function stepPhysics(dt) {
      if (paused || dragging) return;
      const steps = Math.max(1, Math.ceil(dt / SUB_DT));
      const h = dt / steps;

      for (let i = 0; i < steps; i++) {
        const dy = trackSlope(x, trackKind);
        const d2y = trackCurv(x, trackKind);
        const sec = Math.hypot(1, dy);
        const sinT = dy / sec;
        const cosT = 1 / sec;

        if (mu <= 0) {
          // Symplectic / midpoint step + exact mechanical energy projection for drift-free orbits
          const aGrav = -G * sinT;
          const xMid = clamp(x + (0.5 * h * vs) / sec, -X_MAX, X_MAX);
          const vsMid = vs + 0.5 * h * aGrav;
          const dyM = trackSlope(xMid, trackKind);
          const secM = Math.hypot(1, dyM);
          const aMid = -G * (dyM / secM);

          let xNext = clamp(x + (h * vsMid) / secM, -X_MAX, X_MAX);
          let vsNext = vs + h * aMid;

          const maxMech = Math.max(0, totalEnergy - thermalEnergy);
          const peNext = mass * G * trackY(xNext, trackKind);
          if (peNext >= maxMech) {
            // Turning point reached; stay at valid side and let gravity pull back
            vs = 0;
            // Nudge slightly downhill if stuck right at the boundary
            const slopeSign = Math.sign(trackSlope(xNext, trackKind));
            if (slopeSign !== 0) x = clamp(xNext - slopeSign * 1e-4, -X_MAX, X_MAX);
          } else {
            const keTarget = maxMech - peNext;
            const spd = Math.sqrt((2 * keTarget) / mass);
            const dir = Math.abs(vsNext) > 1e-9 ? Math.sign(vsNext) : Math.sign(aMid);
            x = xNext;
            vs = dir * spd;
          }
        } else {
          // With friction: check static rest on gentle slope
          if (Math.abs(vs) < 1e-3 && Math.abs(sinT) <= mu * cosT) {
            vs = 0;
            const pe = mass * G * trackY(x, trackKind);
            thermalEnergy = clamp(totalEnergy - pe, 0, totalEnergy);
            continue;
          }
          const aNorm = Math.max(0, G * cosT + (vs * vs * d2y) / (sec * sec * sec));
          const aFric = mu * aNorm;

          const xMid = clamp(x + (0.5 * h * vs) / sec, -X_MAX, X_MAX);
          const dyM = trackSlope(xMid, trackKind);
          const secM = Math.hypot(1, dyM);
          const sinM = dyM / secM;
          const cosM = 1 / secM;
          const aGravM = -G * sinM;

          const vsGrav = vs + h * aGravM;
          const dvFric = aFric * h;
          let vsNext;
          if (Math.abs(vsGrav) <= dvFric && Math.abs(sinM) <= mu * cosM) {
            vsNext = 0;
          } else {
            const dir = Math.abs(vs) > 1e-6 ? Math.sign(vs) : Math.sign(vsGrav);
            vsNext = vsGrav - dir * Math.min(dvFric, Math.abs(vsGrav));
          }

          let xNext = clamp(x + 0.5 * h * (vs / sec + vsNext / secM), -X_MAX, X_MAX);
          const peNext = mass * G * trackY(xNext, trackKind);
          const maxMech = Math.max(0, totalEnergy - thermalEnergy);
          let keNext = 0.5 * mass * vsNext * vsNext;
          if (peNext + keNext > maxMech) {
            keNext = Math.max(0, maxMech - peNext);
            vsNext = Math.sign(vsNext) * Math.sqrt((2 * keNext) / mass);
          }
          const mechNow = peNext + 0.5 * mass * vsNext * vsNext;
          thermalEnergy = clamp(Math.max(thermalEnergy, totalEnergy - mechNow), 0, totalEnergy);
          x = xNext;
          vs = vsNext;
        }
      }
    }

    const massSlider = lab.slider({
      label: 'Skater mass',
      min: 20,
      max: 120,
      step: 5,
      value: mass,
      unit: 'kg',
      onInput: (val) => {
        const ratio = val / mass;
        mass = val;
        totalEnergy *= ratio;
        thermalEnergy *= ratio;
        updateReadouts();
        draw();
      },
    });

    const fricSlider = lab.slider({
      label: 'Track friction',
      min: 0,
      max: 0.25,
      step: 0.01,
      value: mu,
      digits: 2,
      hint: '0.00 = ideal frictionless track',
      onInput: (val) => {
        mu = val;
        draw();
      },
    });

    lab.choice({
      label: 'Track shape',
      value: trackKind,
      options: [
        { value: 'u', label: 'Half-pipe' },
        { value: 'double', label: 'Double dip' },
      ],
      onChange: (val) => {
        trackKind = val;
        resetSkater(-5.4);
        updateReadouts();
        draw();
      },
    });

    const [pauseBtn] = lab.buttons([
      {
        label: 'Pause',
        onClick: (btn) => {
          paused = !paused;
          btn.textContent = paused ? 'Resume' : 'Pause';
          draw();
        },
      },
      {
        label: 'Drop from top',
        onClick: () => {
          paused = false;
          pauseBtn.textContent = 'Pause';
          resetSkater(-5.6);
          updateReadouts();
          draw();
        },
      },
      {
        label: 'Reset',
        onClick: () => {
          paused = false;
          pauseBtn.textContent = 'Pause';
          massSlider.value = 60;
          mass = 60;
          fricSlider.value = 0;
          mu = 0;
          resetSkater(-5.2);
          updateReadouts();
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'ke', label: 'Kinetic (motion)' },
      { key: 'pe', label: 'Potential (height)' },
      { key: 'th', label: 'Thermal (warmth)' },
      { key: 'tot', label: 'Total energy' },
      { key: 'spd', label: 'Speed' },
    ]);

    lab.caption('A skater glides along a curved track beside live energy bars (in kilojoules). Drag the skater to any starting height and watch total energy stay level even with friction.');

    function regions() {
      const { w, h } = view;
      const stacked = w < 460;
      if (stacked) {
        const trackRect = { x: 38, y: 28, w: w - 52, h: Math.round(h * 0.46) };
        const chartRect = { x: 44, y: trackRect.y + trackRect.h + 44, w: w - 58, h: h - (trackRect.y + trackRect.h + 70) };
        return { stacked, trackRect, chartRect };
      }
      const chartW = Math.round(clamp(w * 0.35, 178, 228));
      const trackRect = { x: 42, y: 34, w: w - chartW - 68, h: h - 68 };
      const chartRect = { x: trackRect.x + trackRect.w + 42, y: 34, w: chartW - 14, h: h - 68 };
      return { stacked, trackRect, chartRect };
    }

    function worldToTrack(wx, wy, tr) {
      const sx = tr.x + ((wx + X_MAX) / (2 * X_MAX)) * tr.w;
      const sy = tr.y + tr.h - (wy / (Y_MAX + 0.6)) * tr.h;
      return { sx, sy };
    }

    lab.drag(view, {
      hit(px, py) {
        const { trackRect } = regions();
        const pos = worldToTrack(x, trackY(x, trackKind), trackRect);
        if (Math.hypot(px - pos.sx, py - pos.sy) <= 32) return 'skater';
        // Also allow clicking anywhere inside the track region to reposition the skater
        if (
          px >= trackRect.x - 10 &&
          px <= trackRect.x + trackRect.w + 10 &&
          py >= trackRect.y - 10 &&
          py <= trackRect.y + trackRect.h + 10
        ) {
          return 'skater';
        }
        return null;
      },
      move(_item, px) {
        dragging = true;
        const { trackRect } = regions();
        const u = clamp((px - trackRect.x) / trackRect.w, 0, 1);
        x = -X_MAX + u * 2 * X_MAX;
        vs = 0;
        startHeight = trackY(x, trackKind);
        totalEnergy = mass * G * startHeight;
        thermalEnergy = 0;
        updateReadouts();
        draw();
      },
      end() {
        dragging = false;
      },
      keys: () => {
        const pos = worldToTrack(x, trackY(x, trackKind), regions().trackRect);
        return [{ item: 'skater', x: pos.sx, y: pos.sy, label: 'Skater (left and right arrows move it along the track)' }];
      },
    });

    function updateReadouts() {
      const e = energies();
      out.set('ke', fmt(e.ke, 0, 'J'));
      out.set('pe', fmt(e.pe, 0, 'J'));
      out.set('th', fmt(e.th, 0, 'J'));
      out.set('tot', fmt(e.tot, 0, 'J'));
      out.set('spd', fmt(Math.abs(vs), 2, 'm/s'));
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const { stacked, trackRect: tr, chartRect: cr } = regions();
      const e = energies();

      // --- Track panel ---
      label(ctx, 'Skate track (drag skater)', tr.x, tr.y - 8, { color: c.muted, size: 11, weight: 600 });

      // Horizontal height grid lines (0, 2, 4, 6 m)
      ctx.save();
      for (let hm = 0; hm <= 6; hm += 2) {
        const { sy } = worldToTrack(0, hm, tr);
        const yPix = Math.round(sy) + 0.5;
        ctx.strokeStyle = c.rule;
        ctx.globalAlpha = hm === 0 ? 0.9 : 0.45;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tr.x, yPix);
        ctx.lineTo(tr.x + tr.w, yPix);
        ctx.stroke();
        ctx.globalAlpha = 1;
        label(ctx, `${hm} m`, tr.x - 6, sy + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      }

      // Starting height dashed reference line
      if (startHeight > 0.05) {
        const { sy: startSy } = worldToTrack(0, startHeight, tr);
        ctx.strokeStyle = c.good;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(tr.x, Math.round(startSy) + 0.5);
        ctx.lineTo(tr.x + tr.w, Math.round(startSy) + 0.5);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        label(ctx, `Start ${fmt(startHeight, 1, 'm')}`, tr.x + tr.w, startSy - 5, {
          color: c.good,
          size: 11,
          align: 'right',
          font: 'mono',
        });
      }

      // Support posts under track
      const basePos = worldToTrack(0, 0, tr).sy;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      for (let wx = -5; wx <= 5; wx += 2) {
        const p = worldToTrack(wx, trackY(wx, trackKind), tr);
        if (basePos - p.sy > 4) {
          ctx.beginPath();
          ctx.moveTo(Math.round(p.sx) + 0.5, p.sy + 2);
          ctx.lineTo(Math.round(p.sx) + 0.5, basePos);
          ctx.stroke();
        }
      }

      // Track curve
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const samples = 80;
      for (let i = 0; i <= samples; i++) {
        const wx = -X_MAX + (i / samples) * 2 * X_MAX;
        const p = worldToTrack(wx, trackY(wx, trackKind), tr);
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
      ctx.restore();

      // Skater marker (clean wheeled cart aligned to local track tangent)
      const skaterPos = worldToTrack(x, e.h, tr);
      const slopeWorld = trackSlope(x, trackKind);
      const pxPerX = tr.w / (2 * X_MAX);
      const pxPerY = tr.h / (Y_MAX + 0.5);
      const angle = Math.atan2(-slopeWorld * pxPerY, pxPerX);

      ctx.save();
      ctx.translate(skaterPos.sx, skaterPos.sy);
      ctx.rotate(angle);

      // Subtle heat shimmer mark under wheels when friction is actively converting energy
      if (mu > 0 && Math.abs(vs) > 0.25 && !paused && !dragging) {
        ctx.strokeStyle = c.hot;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-10, -1);
        ctx.lineTo(10, -1);
        ctx.stroke();
      }

      // Wheels
      ctx.fillStyle = c.muted;
      ctx.beginPath();
      ctx.arc(-7, -4, 3, 0, TAU);
      ctx.arc(7, -4, 3, 0, TAU);
      ctx.fill();

      // Board
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-12, -7.5);
      ctx.lineTo(12, -7.5);
      ctx.stroke();

      // Rider puck / silhouette
      const rRider = clamp(6.5 + (mass - 20) * 0.04, 6.5, 11);
      ctx.fillStyle = dragging ? c.hot : c.accent;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -8.5 - rRider, rRider, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Current height indicator below track
      label(ctx, `Height ${fmt(e.h, 1, 'm')} · Speed ${fmt(Math.abs(vs), 1, 'm/s')}`, tr.x, tr.y + tr.h + 20, {
        color: c.muted,
        size: 11,
        font: 'mono',
      });

      // --- Energy Bar Chart ---
      label(ctx, 'Energy (kilojoules)', cr.x, cr.y - 10, { color: c.muted, size: 11, weight: 600 });

      const yMaxJ = Math.max(MAX_BAR_ENERGY, totalEnergy * 1.05);
      const maxKJ = Math.ceil(yMaxJ / 1000);
      const ceilJ = maxKJ * 1000;

      // Grid & y-axis labels in kJ
      ctx.save();
      const tickStep = maxKJ <= 4 ? 1 : 2;
      for (let kj = 0; kj <= maxKJ; kj += tickStep) {
        const yPos = cr.y + cr.h - (kj / maxKJ) * cr.h;
        ctx.strokeStyle = c.rule;
        ctx.globalAlpha = kj === 0 ? 1 : 0.45;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cr.x, Math.round(yPos) + 0.5);
        ctx.lineTo(cr.x + cr.w, Math.round(yPos) + 0.5);
        ctx.stroke();
        ctx.globalAlpha = 1;
        label(ctx, `${kj}`, cr.x - 6, yPos + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      }
      ctx.strokeStyle = c.rule;
      ctx.beginPath();
      ctx.moveTo(cr.x + 0.5, cr.y);
      ctx.lineTo(cr.x + 0.5, cr.y + cr.h);
      ctx.stroke();
      ctx.restore();

      // Dashed guide across the bar chart at Total Energy so conservation is unmistakable
      const totY = cr.y + cr.h - clamp(e.tot / ceilJ, 0, 1) * cr.h;
      ctx.save();
      ctx.strokeStyle = c.ink;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cr.x, Math.round(totY) + 0.5);
      ctx.lineTo(cr.x + cr.w, Math.round(totY) + 0.5);
      ctx.stroke();
      ctx.restore();

      const tightBars = cr.w < 190;
      const bars = [
        { name: tightBars ? 'Motion' : 'Kinetic', val: e.ke, color: c.accent },
        { name: tightBars ? 'Height' : 'Potential', val: e.pe, color: c.good },
        { name: tightBars ? 'Heat' : 'Thermal', val: e.th, color: c.hot },
        { name: 'Total', val: e.tot, color: c.ink },
      ];

      const gap = clamp(cr.w * 0.06, 6, 12);
      const barW = (cr.w - gap * (bars.length + 1)) / bars.length;

      bars.forEach((b, idx) => {
        const bx = cr.x + gap + idx * (barW + gap);
        const bh = clamp(b.val / ceilJ, 0, 1) * cr.h;
        const by = cr.y + cr.h - bh;

        ctx.save();
        ctx.fillStyle = b.color;
        ctx.globalAlpha = idx === 3 ? 0.85 : 0.9;
        if (bh > 0.5) {
          ctx.fillRect(bx, by, barW, bh);
        }
        ctx.restore();

        // Bar bottom category label
        label(ctx, b.name, bx + barW / 2, cr.y + cr.h + 15, {
          color: c.muted,
          size: 11,
          align: 'center',
        });

        // Compact kJ value above bar if room allows
        if (b.val >= 50) {
          label(ctx, fmt(b.val / 1000, 1), bx + barW / 2, Math.max(cr.y + 10, by - 4), {
            color: c.ink,
            size: 11,
            align: 'center',
            font: 'mono',
          });
        }
      });
    }

    updateReadouts();
    draw();

    lab.loop((dt) => {
      stepPhysics(dt);
      draw();
      updateReadouts();
    });
  },
};
