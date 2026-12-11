import { clamp, lerp, fmt, label, arrow, TAU } from '../kit.js';

// Lab model: Newton's cannon on a scaled Earth integrating real inverse-square gravity
// (GM = 3.986 × 10^14 m^3/s^2, R_Earth = 6371 km) with symplectic Velocity Verlet steps.

const GM = 3.986004418e14; // m^3 / s^2
const R_EARTH = 6.371e6;   // m
const G_SURF = GM / (R_EARTH * R_EARTH);
const SIM_RATE = 460;      // simulated seconds per real second (~12 s per ISS orbit)
const SUB_DT = 1.0;        // seconds per Verlet substep

// Minimalist continent outlines in normalised globe coordinates (x, y in [-1, 1]) for a clean field-guide globe.
const LAND = [
  [[-0.58, -0.58], [-0.30, -0.64], [-0.14, -0.42], [-0.26, -0.18], [-0.46, -0.12], [-0.55, -0.34]],
  [[-0.32, 0.04], [-0.14, 0.10], [-0.10, 0.36], [-0.24, 0.66], [-0.34, 0.44], [-0.36, 0.18]],
  [[0.08, -0.60], [0.46, -0.56], [0.64, -0.32], [0.54, -0.10], [0.30, -0.12], [0.16, -0.26], [0.05, -0.44]],
  [[0.04, -0.16], [0.28, -0.12], [0.36, 0.16], [0.22, 0.50], [0.06, 0.36], [-0.02, 0.06]],
  [[0.46, 0.24], [0.68, 0.22], [0.72, 0.42], [0.52, 0.46]],
];

export default {
  id: 'gravity',
  title: 'Gravity and orbits',
  field: 'physics',
  simple: [
    'Every piece of matter pulls on every other piece of matter. Bigger masses pull harder, and distance weakens the pull quickly.',
    'An orbit is not a place without gravity. A satellite falls toward Earth while moving sideways so fast that it keeps missing the ground.',
    'Gravity gives you your weight, keeps the Moon and satellites circling Earth, and pulls on the oceans to raise daily tides.',
  ],
  sections: [
    {
      title: 'One pull everywhere',
      body: `<p>Drop a stone and it speeds up downward at about 9.8 metres per second squared. Look up at the Moon and it seems completely different, gliding across the sky without ever falling down. In fact, the stone and the Moon obey the exact same force: <span class="term" data-def="The force by which every piece of matter pulls on every other piece of matter.">gravity</span>.</p>
      <p>Every piece of matter pulls on every other piece of matter. More mass means a stronger pull. Greater distance weakens the pull quickly: double the distance between two centres, and the pull drops to a quarter.</p>
      <p>Near Earth’s surface, we call Earth’s pull <span class="term" data-def="The pull of gravity on an object, measured as a force in newtons.">weight</span>, a force measured in newtons. Your <span class="term" data-def="The amount of matter in an object, measured in kilograms. It stays the same anywhere in the universe.">mass</span> is the amount of matter in you, measured in kilograms. Your mass stays the same on Earth, on the Moon, or in deep space, even when your weight changes.</p>`,
    },
    {
      title: 'An orbit is falling sideways',
      body: `<p>Imagine a cannon on a very tall mountain, high above the air. Fire a cannonball slowly and it curves down and hits the ground. Fire it faster and it travels farther before landing, because Earth’s surface curves away beneath it.</p>
      <p>At an altitude of 400 kilometres, one special sideways speed is about 7.7 kilometres per second. At that speed, the cannonball’s downward curve matches the curve of the Earth. It keeps falling toward Earth’s centre, yet it keeps missing the ground.</p>
      <p>That endless sideways fall is an <span class="term" data-def="A curved path around a planet or star, kept going by falling sideways fast enough to miss the surface.">orbit</span>. The International Space Station circles Earth this way once every 92 minutes. Astronauts inside float not because gravity is gone, but because they and the station fall together.</p>
      <p>Fire faster still and the path stretches into a long oval. Reach Earth’s <span class="term" data-def="The lowest speed needed to break free of a planet’s gravity so you never fall back.">escape velocity</span> — about 11.2 kilometres per second from the surface, or about 10.9 kilometres per second from 400 kilometres up — and gravity can never pull the craft back.</p>`,
    },
    {
      title: 'Gravity pulls the oceans too',
      body: `<p>Because gravity weakens with distance, the Moon pulls slightly harder on the side of Earth facing it than on Earth’s centre. It also pulls slightly harder on Earth’s centre than on the far side.</p>
      <p>That small difference stretches the oceans along the Earth–Moon line. It creates two high-water bulges — one facing the Moon and one on the opposite side.</p>
      <p>As Earth spins once a day beneath those bulges, most coastlines see two high tides and two low tides roughly every 24 hours and 50 minutes. The Sun adds a smaller tidal stretch of its own. At full and new moon, it lines up with the Moon to create extra-high spring tides.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Isaac Newton made the leap that a falling stone and the orbiting Moon obey the same force, and pictured the mountain cannon to explain orbits. In 1687 he showed in his <em>Principia</em> that an inverse-square law of gravity reproduces Johannes Kepler’s three laws of planetary motion, which Kepler had worked out from Tycho Brahe’s decades of naked-eye observations. Yet Newton did not know the strength of the gravitational constant <i>G</i>, because everyday objects pull on each other far too weakly to notice.</p>
      <p>In 1798 Henry Cavendish hung two small lead balls on a delicate torsion wire beside two heavy lead spheres and measured the tiny twist caused by their mutual pull. That experiment weighed the Earth and pinned down <i>G</i>. In 1846 astronomers even predicted the position of the unseen planet Neptune from small gravitational tugs on Uranus before pointing a telescope and finding it there.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab treats Earth as a smooth, non-rotating sphere with no air, so the cannonball never burns up or slows down from atmospheric drag. Real low-Earth satellites still brush thin outer air and need occasional boosts, and our model omits the gravitational pulls of the Moon and Sun as well as the tiny corrections from Einstein’s general relativity. Even so, it uses Earth’s real mass and radius, so the orbital speeds, periods and escape threshold match reality.</p>`,
    },
  ],
  everyday: [
    'Weighing groceries on a spring scale measures Earth’s gravitational pull on their mass.',
    'Ocean tides rise and fall twice a day because the Moon pulls slightly harder on the near side of Earth than on the far side.',
    'GPS and weather satellites stay up without burning fuel because they fall sideways fast enough to keep missing Earth.',
    'An astronaut floating inside a space station is not free of gravity — both astronaut and station are falling together at the same rate.',
  ],
  misconception: {
    wrong: 'Astronauts float on the International Space Station because there is no gravity in space.',
    right: 'At the station’s 400 km altitude, Earth’s gravity is still about 89 % as strong as on the ground. Astronauts float because they and the station are falling together around Earth.',
  },
  relation: {
    formula: '<i>F</i> = <i>G</i> <sup><i>m</i><sub>1</sub><i>m</i><sub>2</sub></sup>⁄<sub><i>r</i><sup>2</sup></sub>',
    meaning: 'The gravitational pull F between two masses m₁ and m₂ separated by centre-to-centre distance r. G is Newton’s gravitational constant, 6.67 × 10⁻¹¹ N·m²/kg².',
  },
  tryThis: [
    'Click “Too slow” (5.0 km/s) and watch the cannonball curve down and crash into Earth.',
    'Click “ISS orbit” (7.67 km/s at 400 km). The orbit closes cleanly in about 92 minutes while gravity stays at 89 % of surface strength.',
    'Click “Oval orbit” (9.40 km/s). The path stretches into an oval, and the craft moves visibly faster near Earth than at the far side.',
    'Drag “Launch speed” past 10.9 km/s (at 400 km altitude) to cross escape velocity. The path opens up and never loops back.',
  ],
  predict: {
    question: 'The cannonball circles Earth 400 km up, the height where astronauts float inside the space station. How strong is gravity up there?',
    options: ['Zero, which is why astronauts float', 'About half as strong as on the ground', 'Almost as strong as on the ground'],
    answer: 2,
    check: 'Click “ISS orbit” and read “Gravity here” in the readouts.',
    explain: 'Gravity reads about 8.7 m/s², 89 % of its strength on the ground. The cannonball stays up only because it moves sideways fast enough to keep missing Earth.',
  },
  quiz: [
    {
      q: 'You take a 2 kg bag of rice to the Moon. What happens to it there?',
      options: ['Its mass stays 2 kg, but its weight changes', 'Its mass and its weight both stay the same', 'Its mass and its weight both get smaller'],
      answer: 0,
      why: 'Mass is the amount of matter, so the rice still holds 2 kg anywhere. Weight is the pull of gravity on that mass, and the Moon pulls more weakly than Earth.',
    },
    {
      q: 'GPS satellites circle Earth for years without firing their engines. What keeps them up?',
      options: ['They are too high for Earth’s gravity to reach', 'They fall sideways fast enough to keep missing Earth', 'Thin air up there holds them up like a balloon'],
      answer: 1,
      why: 'Gravity still pulls on them. They are falling all the time, but they move sideways so fast that Earth’s surface keeps curving away beneath them.',
    },
    {
      q: 'A seaside town has a high tide one morning. About how many high tides does it get each day?',
      options: ['One, when the Moon is overhead', 'One, when the Sun is highest in the sky', 'Two, from water bulges on opposite sides of Earth'],
      answer: 2,
      why: 'The Moon stretches the oceans into two bulges, one facing it and one on the far side. Earth spins under both, so most coasts get two high tides about every 24 hours 50 minutes.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 1, ch. 13 — Gravitation', url: 'https://openstax.org/books/university-physics-volume-1/pages/13-introduction' },
    { title: 'OpenStax University Physics Vol. 1, ch. 5 — Newton’s Laws of Motion', url: 'https://openstax.org/books/university-physics-volume-1/pages/5-introduction' },
    { title: 'AAAS Project 2061 — Science for All Americans', url: 'https://www.project2061.org/publications/sfaa/online/intro.htm' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 300,
      maxHeight: 520,
      label: 'Newton’s cannon on Earth: launch speed determines whether a projectile crashes, orbits or escapes',
    });

    let launchSpeedKm = 7.67; // km/s
    let launchAltKm = 400;    // km
    let showVectors = true;

    // Active projectile state in metres (Earth centre at 0,0; +y is north/up)
    let px = 0, py = 0, vx = 0, vy = 0, ax = 0, ay = 0;
    let state = 'flying'; // 'flying' | 'impact' | 'escaped'
    let simElapsed = 0;
    let trail = [];
    let pastTrails = [];
    let viewRadius = R_EARTH * 2.1;
    let targetViewRadius = R_EARTH * 2.1;
    let dragging = false;

    function accelAt(x, y) {
      const r2 = x * x + y * y;
      const r = Math.sqrt(r2);
      if (r < 1) return [0, 0];
      const f = -GM / (r2 * r);
      return [f * x, f * y];
    }

    function orbitalAnalysis(r0, v0) {
      const eps = 0.5 * v0 * v0 - GM / r0;
      const p = (r0 * v0) * (r0 * v0) / GM;
      const eSigned = (r0 * v0 * v0) / GM - 1;
      const vCirc = Math.sqrt(GM / r0);
      const vEsc = Math.sqrt((2 * GM) / r0);

      if (eps >= -1e-3) {
        return {
          kind: 'escape',
          label: 'Escapes Earth',
          eSigned,
          p,
          periodSec: null,
          maxR: r0 * 2.6,
          vCirc,
          vEsc,
        };
      }
      const a = -GM / (2 * eps);
      const e = Math.abs(eSigned);
      const rMin = a * (1 - e);
      const rMax = a * (1 + e);
      const periodSec = TAU * Math.sqrt((a * a * a) / GM);
      if (rMin <= R_EARTH) {
        return {
          kind: 'crash',
          label: 'Falls back (crashes)',
          eSigned,
          p,
          periodSec: null,
          maxR: rMax,
          vCirc,
          vEsc,
        };
      }
      return {
        kind: e < 0.03 ? 'circular' : 'elliptical',
        label: e < 0.03 ? 'Circular orbit' : 'Oval orbit',
        eSigned,
        p,
        periodSec,
        maxR: rMax,
        vCirc,
        vEsc,
      };
    }

    function launch(keepGhost = true) {
      if (keepGhost && trail.length > 6) {
        pastTrails.push(trail.slice());
        if (pastTrails.length > 3) pastTrails.shift();
      }
      const r0 = R_EARTH + launchAltKm * 1000;
      const v0 = launchSpeedKm * 1000;
      px = 0;
      py = r0;
      vx = v0;
      vy = 0;
      [ax, ay] = accelAt(px, py);
      state = 'flying';
      simElapsed = 0;
      trail = [[px, py]];

      const info = orbitalAnalysis(r0, v0);
      targetViewRadius = clamp(info.maxR * 1.18, R_EARTH * 1.9, R_EARTH * 4.4);
      updateReadouts();
    }

    function stepPhysics(dt) {
      if (state !== 'flying') return;
      const totalSim = dt * SIM_RATE;
      const steps = Math.max(1, Math.ceil(totalSim / SUB_DT));
      const h = totalSim / steps;

      for (let i = 0; i < steps; i++) {
        const halfH = 0.5 * h;
        const vxh = vx + ax * halfH;
        const vyh = vy + ay * halfH;
        px += vxh * h;
        py += vyh * h;
        const r = Math.hypot(px, py);
        if (r <= R_EARTH) {
          // Place cleanly on Earth's surface
          const k = R_EARTH / Math.max(r, 1);
          px *= k;
          py *= k;
          vx = 0;
          vy = 0;
          state = 'impact';
          trail.push([px, py]);
          return;
        }
        if (r > R_EARTH * 7.5) {
          state = 'escaped';
          trail.push([px, py]);
          return;
        }
        [ax, ay] = accelAt(px, py);
        vx = vxh + ax * halfH;
        vy = vyh + ay * halfH;
        simElapsed += h;
      }

      const last = trail[trail.length - 1];
      const minStep = viewRadius * 0.012;
      if (!last || Math.hypot(px - last[0], py - last[1]) > minStep) {
        trail.push([px, py]);
        if (trail.length > 480) trail.shift();
      }
    }

    const speedSlider = lab.slider({
      label: 'Launch speed',
      min: 0,
      max: 12,
      step: 0.01,
      value: launchSpeedKm,
      unit: 'km/s',
      digits: 2,
      hint: 'At 400 km: circular ≈ 7.67 km/s · escape ≈ 10.85 km/s',
      onInput: (val) => {
        launchSpeedKm = val;
        launch(false);
        draw();
      },
    });

    const altSlider = lab.slider({
      label: 'Launch altitude',
      min: 200,
      max: 2000,
      step: 50,
      value: launchAltKm,
      unit: 'km',
      onInput: (val) => {
        launchAltKm = val;
        launch(false);
        draw();
      },
    });

    lab.toggle({
      label: 'Show velocity & gravity arrows',
      value: showVectors,
      onChange: (val) => {
        showVectors = val;
        draw();
      },
    });

    lab.buttons([
      {
        label: 'Too slow',
        onClick: () => {
          launchSpeedKm = 5.0;
          speedSlider.value = 5.0;
          launch(true);
          draw();
        },
      },
      {
        label: 'ISS orbit',
        onClick: () => {
          launchAltKm = 400;
          altSlider.value = 400;
          launchSpeedKm = 7.67;
          speedSlider.value = 7.67;
          launch(true);
          draw();
        },
      },
      {
        label: 'Oval orbit',
        onClick: () => {
          launchAltKm = 400;
          altSlider.value = 400;
          launchSpeedKm = 9.40;
          speedSlider.value = 9.40;
          launch(true);
          draw();
        },
      },
      {
        label: 'Escape',
        onClick: () => {
          launchAltKm = 400;
          altSlider.value = 400;
          launchSpeedKm = 11.20;
          speedSlider.value = 11.20;
          launch(true);
          draw();
        },
      },
      {
        label: 'Clear trails',
        onClick: () => {
          pastTrails = [];
          launch(false);
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'status', label: 'Path' },
      { key: 'speed', label: 'Current speed' },
      { key: 'alt', label: 'Altitude' },
      { key: 'grav', label: 'Gravity here' },
      { key: 'period', label: 'Orbit time' },
    ]);

    lab.caption('A cannon on a tall mountain fires sideways around Earth. Drag right from the cannon to set launch speed, or pick a preset; the dashed curve shows the predicted path.');

    function layout() {
      const { w, h } = view;
      const cx = w * 0.5;
      const cy = h * 0.52;
      const scale = Math.min(w * 0.45, h * 0.44) / viewRadius;
      const r0 = R_EARTH + launchAltKm * 1000;
      const cannonX = cx;
      const cannonY = cy - r0 * scale;
      return { cx, cy, scale, r0, cannonX, cannonY };
    }

    lab.drag(view, {
      hit(x, y) {
        const L = layout();
        const arrowEndX = L.cannonX + (launchSpeedKm / 12) * Math.min(110, view.w * 0.28);
        if (Math.hypot(x - arrowEndX, y - L.cannonY) <= 28 || Math.hypot(x - L.cannonX, y - L.cannonY) <= 28) {
          return 'cannon';
        }
        return null;
      },
      move(_item, x) {
        dragging = true;
        const L = layout();
        const maxDragPx = Math.min(110, view.w * 0.28);
        const speed = clamp(((x - L.cannonX) / maxDragPx) * 12, 0, 12);
        const rounded = Math.round(speed * 20) / 20;
        launchSpeedKm = rounded;
        speedSlider.value = rounded;
        launch(false);
        draw();
      },
      end() {
        dragging = false;
      },
      keys: () => {
        const L = layout();
        const tipX = L.cannonX + (launchSpeedKm / 12) * Math.min(110, view.w * 0.28);
        return [{ item: 'cannon', x: tipX, y: L.cannonY, label: 'launch speed arrow (left and right)' }];
      },
    });

    function updateReadouts() {
      const r0 = R_EARTH + launchAltKm * 1000;
      const info = orbitalAnalysis(r0, launchSpeedKm * 1000);
      const r = Math.hypot(px, py);
      const altKm = Math.max(0, (r - R_EARTH) / 1000);
      const spdKm = Math.hypot(vx, vy) / 1000;
      const gHere = GM / Math.max(r * r, R_EARTH * R_EARTH);
      const gPct = (gHere / G_SURF) * 100;

      let statusText = info.label;
      if (state === 'impact') statusText = 'Impacted surface';
      else if (state === 'escaped') statusText = 'Escaped Earth';

      out.set('status', statusText);
      out.set('speed', fmt(spdKm, 2, 'km/s'));
      out.set('alt', fmt(altKm, 0, 'km'));
      out.set('grav', `${fmt(gHere, 2, 'm/s²')} (${fmt(gPct, 0, '%')} surface)`);
      if (info.periodSec != null) {
        const mins = info.periodSec / 60;
        out.set('period', mins < 180 ? fmt(mins, 1, 'min') : fmt(mins / 60, 2, 'hr'));
      } else {
        out.set('period', info.kind === 'escape' ? 'None (escapes)' : 'None (crashes)');
      }
    }

    function drawPredictedConic(ctx, L, info, c) {
      if (launchSpeedKm < 0.05) {
        // Straight drop to the surface
        ctx.save();
        ctx.strokeStyle = c.muted;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(L.cx, L.cy - L.r0 * L.scale);
        ctx.lineTo(L.cx, L.cy - R_EARTH * L.scale);
        ctx.stroke();
        ctx.restore();
        return;
      }

      const { p, eSigned } = info;
      ctx.save();
      ctx.strokeStyle = c.muted;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      let started = false;
      const maxAngle = info.kind === 'escape' ? Math.PI * 0.92 : TAU;
      const steps = 180;
      for (let i = 0; i <= steps; i++) {
        const phi = (i / steps) * maxAngle;
        const denom = 1 + eSigned * Math.cos(phi);
        if (denom <= 0.02) break;
        const r = p / denom;
        if (r < R_EARTH * 0.995) {
          // Stop neatly at surface impact
          const sx = L.cx + R_EARTH * Math.sin(phi) * L.scale;
          const sy = L.cy - R_EARTH * Math.cos(phi) * L.scale;
          if (started) ctx.lineTo(sx, sy);
          break;
        }
        if (r > viewRadius * 2.2) break;
        const sx = L.cx + r * Math.sin(phi) * L.scale;
        const sy = L.cy - r * Math.cos(phi) * L.scale;
        if (!started) {
          ctx.moveTo(sx, sy);
          started = true;
        } else {
          ctx.lineTo(sx, sy);
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      // Smoothly adjust camera zoom to fit orbit
      viewRadius = lerp(viewRadius, targetViewRadius, 0.12);
      const L = layout();
      const earthR = R_EARTH * L.scale;
      const r0 = L.r0;
      const info = orbitalAnalysis(r0, launchSpeedKm * 1000);

      // Faint range rings around Earth (400 km ISS reference altitude)
      const issR = (R_EARTH + 400e3) * L.scale;
      ctx.save();
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.arc(L.cx, L.cy, issR, 0, TAU);
      ctx.stroke();
      ctx.restore();

      // Earth body (clean field-guide globe)
      ctx.save();
      ctx.beginPath();
      ctx.arc(L.cx, L.cy, earthR, 0, TAU);
      ctx.fillStyle = c.dark ? 'rgba(116,173,232,0.18)' : 'rgba(47,111,179,0.14)';
      ctx.fill();

      // Clip continents inside Earth circle
      ctx.save();
      ctx.clip();
      ctx.fillStyle = c.dark ? 'rgba(116,196,147,0.22)' : 'rgba(43,119,74,0.18)';
      ctx.strokeStyle = c.dark ? 'rgba(116,196,147,0.45)' : 'rgba(43,119,74,0.35)';
      ctx.lineWidth = 1;
      for (const poly of LAND) {
        ctx.beginPath();
        poly.forEach(([lx, ly], idx) => {
          const sx = L.cx + lx * earthR;
          const sy = L.cy + ly * earthR;
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // Crisp Earth rim
      ctx.strokeStyle = c.cold;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(L.cx, L.cy, earthR, 0, TAU);
      ctx.stroke();
      ctx.restore();

      if (earthR > 34) {
        label(ctx, 'Earth', L.cx, L.cy + 4, {
          color: c.muted,
          size: 11,
          align: 'center',
          weight: 600,
        });
      }

      // Tall mountain / launch tower at north pole
      const mountBaseY = L.cy - earthR;
      const mountTopY = L.cannonY;
      ctx.save();
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(L.cx - Math.max(5, earthR * 0.08), mountBaseY + 1);
      ctx.lineTo(L.cx, mountTopY);
      ctx.lineTo(L.cx + Math.max(5, earthR * 0.08), mountBaseY + 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny cannon barrel pointing right
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(L.cx - 2, mountTopY);
      ctx.lineTo(L.cx + 9, mountTopY);
      ctx.stroke();
      ctx.restore();

      // Subtle launch speed drag handle arrow at the cannon
      const maxDragPx = Math.min(110, w * 0.28);
      const aimX = L.cannonX + (launchSpeedKm / 12) * maxDragPx;
      if (launchSpeedKm > 0.1) {
        ctx.save();
        ctx.globalAlpha = dragging ? 0.95 : 0.45;
        arrow(ctx, L.cannonX + 9, mountTopY, Math.max(L.cannonX + 16, aimX), mountTopY, {
          color: dragging ? c.hot : c.muted,
          width: 1.4,
          head: 6,
        });
        ctx.restore();
      }

      // Past comparison trails
      ctx.save();
      ctx.strokeStyle = c.faint;
      ctx.lineWidth = 1.2;
      for (const old of pastTrails) {
        if (old.length < 2) continue;
        ctx.beginPath();
        old.forEach(([tx, ty], i) => {
          const sx = L.cx + tx * L.scale;
          const sy = L.cy - ty * L.scale;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.stroke();
      }
      ctx.restore();

      // Predicted analytic conic
      drawPredictedConic(ctx, L, info, c);

      // Active simulated trail
      if (trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = info.kind === 'crash' ? c.hot : info.kind === 'escape' ? c.warn : c.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        trail.forEach(([tx, ty], i) => {
          const sx = L.cx + tx * L.scale;
          const sy = L.cy - ty * L.scale;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.stroke();
        ctx.restore();
      }

      // Projectile dot and live force/velocity vectors
      const sx = L.cx + px * L.scale;
      const sy = L.cy - py * L.scale;
      if (sx > -20 && sx < w + 20 && sy > -20 && sy < h + 20) {
        if (showVectors && state === 'flying') {
          const vMag = Math.hypot(vx, vy);
          if (vMag > 50) {
            const vLen = clamp((vMag / 10000) * 34, 12, 42);
            arrow(ctx, sx, sy, sx + (vx / vMag) * vLen, sy - (vy / vMag) * vLen, {
              color: c.accent,
              width: 1.8,
              head: 7,
            });
          }
          const aMag = Math.hypot(ax, ay);
          if (aMag > 0.1) {
            const aLen = clamp((aMag / G_SURF) * 32, 10, 36);
            arrow(ctx, sx, sy, sx + (ax / aMag) * aLen, sy - (ay / aMag) * aLen, {
              color: c.hot,
              width: 1.8,
              head: 7,
            });
          }
        }

        ctx.save();
        ctx.fillStyle = state === 'impact' ? c.hot : c.ink;
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.8, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Top-left header & legend
      label(ctx, info.label, 12, 18, {
        color: info.kind === 'crash' ? c.hot : info.kind === 'escape' ? c.warn : c.accent,
        size: 12,
        weight: 600,
      });
      label(
        ctx,
        `Launch ${fmt(launchSpeedKm, 2, 'km/s')} · ${fmt(launchAltKm, 0, 'km')} high`,
        12,
        34,
        { color: c.muted, size: 11, font: 'mono' },
      );

      // Top-right compact vector key
      if (showVectors) {
        label(ctx, '→ velocity', w - 12, 18, { color: c.accent, size: 11, align: 'right', weight: 600 });
        label(ctx, '→ gravity', w - 12, 33, { color: c.hot, size: 11, align: 'right', weight: 600 });
      }

      // Bottom-left scale bar (2000 km or 4000 km depending on zoom)
      const barKm = viewRadius > R_EARTH * 2.8 ? 4000 : 2000;
      const barPx = barKm * 1000 * L.scale;
      const barX = 12;
      const barY = h - 14;
      ctx.save();
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(barX, barY - 4);
      ctx.lineTo(barX, barY);
      ctx.lineTo(barX + barPx, barY);
      ctx.lineTo(barX + barPx, barY - 4);
      ctx.stroke();
      ctx.restore();
      label(ctx, `${barKm} km`, barX + barPx + 6, barY, { color: c.muted, size: 11, font: 'mono' });

      // Bottom-right circular/escape reference at current launch altitude
      const compact = w < 420;
      label(
        ctx,
        compact
          ? `Circle ${fmt(info.vCirc / 1000, 2)} · Esc ${fmt(info.vEsc / 1000, 2)} km/s`
          : `Circle ${fmt(info.vCirc / 1000, 2)} · Escape ${fmt(info.vEsc / 1000, 2)} km/s`,
        w - 12,
        h - 12,
        { color: c.muted, size: 11, align: 'right', font: 'mono' },
      );
    }

    launch(false);
    draw();

    lab.loop((dt) => {
      stepPhysics(dt);
      draw();
      updateReadouts();
    });
  },
};
