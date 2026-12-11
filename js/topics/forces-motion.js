import { clamp, fmt, label, arrow, plot } from '../kit.js';

// Lab model: 1-D crate on a horizontal surface (or in frictionless space) obeying Newton's
// second law with both static and kinetic friction. Static friction matches the applied push
// up to μ_s·m·g (μ_s = 1.25·μ_k); once moving, kinetic friction opposes motion with μ_k·m·g.

const G = 9.8;
const SUB_DT = 0.002;
const HISTORY_SEC = 12;

export default {
  id: 'forces-motion',
  title: 'Forces change motion',
  field: 'physics',
  simple: [
    'A force is a push or a pull. Without an unbalanced force, a still object stays still and a moving object keeps moving.',
    'A bigger unbalanced force changes speed faster. Heavier objects need a bigger push to change speed at the same rate.',
    'You feel forces every time a bus brakes, a heavy sofa resists your push, or a rolling ball slows down.',
  ],
  sections: [
    {
      title: 'Why things stop',
      body: `<p>Slide a book across a table and it glides a short way, then stops. Roll a marble across a carpet and it stops even sooner. Everyday life makes it look as if motion runs out on its own.</p>
      <p>What actually stops the book is a hidden backward push called <span class="term" data-def="A force that resists two surfaces sliding past each other.">friction</span>, along with a little air drag. Take friction away, as on smooth ice or in empty space, and a moving object keeps gliding at the same speed in a straight line forever.</p>
      <p>Objects naturally keep doing whatever they are already doing. Still things stay still, and moving things keep moving steadily. This tendency is called <span class="term" data-def="The tendency of an object to stay still or keep moving steadily unless an unbalanced force acts on it.">inertia</span>.</p>`,
    },
    {
      title: 'How pushes change motion',
      body: `<p>Often several forces act on an object at once. What matters is the <span class="term" data-def="The overall force left after all pushes and pulls on an object are added together.">net force</span> — the overall push left after opposing forces cancel out.</p>
      <p>When the net force is zero, motion does not change. When the net force is not zero, the object speeds up, slows down, or turns. Any change in speed or direction is called <span class="term" data-def="The rate at which an object speeds up, slows down, or changes direction.">acceleration</span>.</p>
      <p>Two things set how fast an object accelerates: the net force and its mass. Double the net force and you double the acceleration. Double the mass and you cut the acceleration in half.</p>`,
    },
    {
      title: 'Pushes always come in pairs',
      body: `<p>Forces never act alone. They always come in equal and opposite pairs between two objects. When you push a wall forward, the wall pushes you backward with the exact same strength.</p>
      <p>That explains how a rocket speeds up in empty space. It does not need air to push against. Its engine throws hot exhaust gas backward at high speed, and the gas pushes the rocket forward just as hard.</p>`,
    },
    {
      title: 'Grip, sliding, and hard-to-stop motion',
      body: `<p>Try pushing a heavy sofa across a wooden floor. At first it refuses to budge. <span class="term" data-def="The friction holding two surfaces still against a push, growing to match the push up to a limit.">Static friction</span> grows to match your push, keeping the net force at zero.</p>
      <p>Push hard enough to break that grip and the sofa starts sliding. Once moving, <span class="term" data-def="The friction acting between two surfaces that are already sliding past each other.">kinetic friction</span> is slightly weaker than the maximum static grip. That is why a heavy crate often lurches forward the moment it gives way.</p>
      <p>Moving objects also carry <span class="term" data-def="How hard a moving object is to stop, equal to its mass multiplied by its velocity.">momentum</span>, which depends on both mass and velocity. A fully loaded cargo ship moving slowly carries enormous momentum. Even after its engines shut off, it can glide for kilometres while water drag slowly bleeds that momentum away.</p>
      <p>Changing momentum quickly takes a large force. That is why seatbelts and airbags stretch a stop over a longer fraction of a second.</p>`,
    },
    {
      title: 'Newton’s three laws and the maths',
      deeper: true,
      body: `<p>In 1687 Isaac Newton summarised how forces govern motion in three compact rules:</p>
      <ul>
        <li><strong>First law (inertia)</strong> — an object at rest stays at rest, and a moving object keeps moving at constant velocity, unless an unbalanced net force acts on it.</li>
        <li><strong>Second law (<i>F</i> = <i>ma</i>)</strong> — when a net force acts, the object accelerates in the direction of that force, with acceleration equal to net force divided by mass.</li>
        <li><strong>Third law (action and reaction)</strong> — forces always come in equal and opposite pairs between two objects.</li>
      </ul>
      <p>Momentum is written <i>p</i> = <i>mv</i>, mass multiplied by velocity. A force equals the rate at which momentum changes, so doubling the stopping time halves the force needed.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Everyday friction misled thinkers for almost two thousand years into believing motion needed a constant push. In the early 1600s Galileo Galilei rolled bronze balls down smooth wooden ramps and timed them. He noticed that a ball rolling down one ramp climbed back up an opposite ramp to nearly the same height, no matter how gentle the second slope was. Make the second slope completely flat, Galileo reasoned, and without friction the ball would roll on without end.</p>
      <p>Newton built on Galileo’s insight in his 1687 <em>Principia</em>, uniting motion on Earth with the orbits of the planets. Today, every spacecraft coasting across the Solar System confirms the first law directly: once its engines cut out, probes such as Voyager 1 have cruised for decades without a single push.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab keeps motion along one straight line and treats friction with a simple rule proportional to weight, ignoring air drag, rolling resistance, heating of the surfaces, and the slight wobble of real objects. Even so, it captures the core rule: acceleration depends only on the net force divided by mass, and velocity changes only while that net force is not zero.</p>`,
    },
  ],
  everyday: [
    'When a bus brakes suddenly, your body keeps moving forward — that is inertia, and why seatbelts lock.',
    'A cargo ship keeps gliding for kilometres after its engines stop because water drag is small compared with its momentum.',
    'A rocket speeds up in empty space by throwing exhaust gas backward and feeling the equal forward push.',
    'Starting a heavy wardrobe sliding takes a harder shove than keeping it moving, because static friction is stronger than kinetic friction.',
  ],
  misconception: {
    wrong: 'A moving object needs a steady push to keep moving.',
    right: 'Steady motion needs zero net force. You only keep pushing a trolley or pedalling a bike to cancel out friction and air drag.',
  },
  relation: {
    formula: '<i>F</i><sub>net</sub> = <i>m</i><i>a</i>',
    meaning: 'The net (unbalanced) force F<sub>net</sub> in newtons equals mass m in kilograms times acceleration a in metres per second squared. One newton accelerates 1 kg by 1 m/s².',
  },
  tryThis: [
    'Click “Stop pushing (0 N)” while the crate is moving. Watch friction slow it down until the velocity line returns to zero.',
    'With friction at 0.20, slowly drag “Push force” up from 0 N. The crate stays stuck until your push beats static friction (about 24.5 N).',
    'Switch on “No friction (space)”, give the crate a push, then click “Stop pushing (0 N)”. The velocity line stays flat forever.',
    'In space mode with a steady push, double “Crate mass”. The net force stays the same, and acceleration drops by half.',
  ],
  predict: {
    question: 'In space, with no friction at all, the crate is gliding along. You stop pushing. What happens to the crate?',
    options: ['It slows down and soon stops', 'It keeps gliding at the same speed', 'It speeds up a little more'],
    answer: 1,
    check: 'Switch on “No friction (space)”, let the crate get moving, then click “Stop pushing (0 N)” and watch the velocity line.',
    explain: 'With no push and no friction, the net force is zero, so nothing changes the motion. The velocity line stays flat: the crate keeps gliding at the same speed.',
  },
  quiz: [
    {
      q: 'A bus brakes hard and your body lurches forward. What makes you lurch?',
      options: ['A forward push from the brakes', 'Your body keeps moving as the bus slows', 'Air in the bus rushes forward'],
      answer: 1,
      why: 'No forward force acts on you. Your body simply keeps moving at the old speed (inertia) while the bus slows beneath you, until a seatbelt or seat stops you.',
    },
    {
      q: 'You give an empty shopping trolley and a full one the same push. Which one speeds up faster?',
      options: ['The empty trolley', 'The full trolley', 'Both speed up equally'],
      answer: 0,
      why: 'The same net force gives a smaller mass a bigger acceleration. Double the mass and the same push gives only half the speed-up.',
    },
    {
      q: 'In empty space there is no air to push against. How does a rocket speed up there?',
      options: ['It pushes against empty space', 'The Sun’s gravity pulls it along', 'Its exhaust gas pushes it forward'],
      answer: 2,
      why: 'Forces come in pairs. The engine throws hot gas backward, and the gas pushes the rocket forward just as hard. No air is needed.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 1, ch. 5 — Newton’s Laws of Motion', url: 'https://openstax.org/books/university-physics-volume-1/pages/5-introduction' },
    { title: 'OpenStax University Physics Vol. 1, ch. 7 — Work and Kinetic Energy', url: 'https://openstax.org/books/university-physics-volume-1/pages/7-introduction' },
    { title: 'AAAS Project 2061 — Science for All Americans', url: 'https://www.project2061.org/publications/sfaa/online/intro.htm' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 300,
      maxHeight: 500,
      label: 'A crate on a floor with applied, friction and net force arrows and a velocity versus time graph',
    });

    let appliedForce = 30;
    let mass = 10;
    let mu = 0.20;
    let spaceMode = false;

    let v = 0;
    let floorPos = 0;
    let simTime = 0;
    let fFric = 0;
    let fNet = 0;
    let accel = 0;
    let fricMode = 'none'; // 'static' | 'kinetic' | 'none'
    let dragging = false;

    const history = [[0, 0]];
    const stars = [];
    const rand = lab.rng(17);
    for (let i = 0; i < 42; i++) {
      stars.push({ x: rand(), y: rand(), r: 0.7 + rand() * 1.1, a: 0.25 + rand() * 0.5 });
    }

    function computeForces(vel) {
      if (spaceMode || mu <= 0) {
        return { fric: 0, net: appliedForce, mode: 'none', staticMax: 0 };
      }
      const normal = mass * G;
      const staticMax = mu * 1.25 * normal;
      const kineticMag = mu * normal;
      if (Math.abs(vel) < 1e-4) {
        if (Math.abs(appliedForce) <= staticMax) {
          return {
            fric: -appliedForce,
            net: 0,
            mode: Math.abs(appliedForce) > 0.05 ? 'static' : 'none',
            staticMax,
          };
        }
        const fric = -Math.sign(appliedForce) * kineticMag;
        return { fric, net: appliedForce + fric, mode: 'kinetic', staticMax };
      }
      const fric = -Math.sign(vel) * kineticMag;
      return { fric, net: appliedForce + fric, mode: 'kinetic', staticMax };
    }

    function stepPhysics(dt) {
      const steps = Math.max(1, Math.ceil(dt / SUB_DT));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const res = computeForces(v);
        const a = res.net / mass;
        const vNext = v + a * h;
        // Snap cleanly to rest if friction crosses zero velocity and static grip holds.
        if (v !== 0 && Math.sign(vNext) !== Math.sign(v) && !spaceMode && mu > 0) {
          if (Math.abs(appliedForce) <= res.staticMax) {
            v = 0;
            continue;
          }
        }
        v = clamp(vNext, -250, 250);
        floorPos += v * h;
      }
      simTime += dt;
      const cur = computeForces(v);
      fFric = cur.fric;
      fNet = cur.net;
      accel = fNet / mass;
      fricMode = cur.mode;

      history.push([simTime, v]);
      const cutoff = simTime - HISTORY_SEC;
      while (history.length > 2 && history[0][0] < cutoff) history.shift();
    }

    function resetAll() {
      v = 0;
      floorPos = 0;
      simTime = 0;
      history.length = 0;
      history.push([0, 0]);
      const cur = computeForces(0);
      fFric = cur.fric;
      fNet = cur.net;
      accel = fNet / mass;
      fricMode = cur.mode;
    }

    const forceSlider = lab.slider({
      label: 'Push force',
      min: -60,
      max: 60,
      step: 1,
      value: appliedForce,
      unit: 'N',
      format: (val) => `${val > 0 ? '+' : ''}${fmt(val, 0, 'N')}`,
      onInput: (val) => {
        appliedForce = val;
        const cur = computeForces(v);
        fFric = cur.fric;
        fNet = cur.net;
        accel = fNet / mass;
        fricMode = cur.mode;
        draw();
      },
    });

    const massSlider = lab.slider({
      label: 'Crate mass',
      min: 2,
      max: 50,
      step: 1,
      value: mass,
      unit: 'kg',
      onInput: (val) => {
        mass = val;
        const cur = computeForces(v);
        fFric = cur.fric;
        fNet = cur.net;
        accel = fNet / mass;
        fricMode = cur.mode;
        draw();
      },
    });

    const fricSlider = lab.slider({
      label: 'Floor friction',
      min: 0,
      max: 0.8,
      step: 0.02,
      value: mu,
      digits: 2,
      hint: '0.05 ice · 0.25 wood · 0.70 rubber',
      onInput: (val) => {
        mu = val;
        if (spaceMode && val > 0) {
          spaceMode = false;
          spaceToggle.value = false;
        }
        const cur = computeForces(v);
        fFric = cur.fric;
        fNet = cur.net;
        accel = fNet / mass;
        fricMode = cur.mode;
        draw();
      },
    });

    const spaceToggle = lab.toggle({
      label: 'No friction (space)',
      value: false,
      onChange: (val) => {
        spaceMode = val;
        const cur = computeForces(v);
        fFric = cur.fric;
        fNet = cur.net;
        accel = fNet / mass;
        fricMode = cur.mode;
        draw();
      },
    });

    lab.buttons([
      { label: 'Stop pushing (0 N)', onClick: () => forceSlider.set(0) },
      {
        label: 'Stop crate',
        onClick: () => {
          v = 0;
          const cur = computeForces(0);
          fFric = cur.fric;
          fNet = cur.net;
          accel = fNet / mass;
          fricMode = cur.mode;
          draw();
        },
      },
      {
        label: 'Reset',
        onClick: () => {
          spaceMode = false;
          spaceToggle.value = false;
          massSlider.set(10);
          fricSlider.set(0.20);
          forceSlider.set(30);
          resetAll();
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'net', label: 'Net force' },
      { key: 'fric', label: 'Friction' },
      { key: 'acc', label: 'Acceleration' },
      { key: 'vel', label: 'Velocity' },
      { key: 'mom', label: 'Momentum' },
    ]);

    lab.caption('Drag the crate left or right to push it, or use the sliders. Arrows show your push, floor friction, and the net force; the graph tracks velocity (+ right, − left).');

    // Direct manipulation: drag horizontally on the crate region to set the applied push.
    function crateGeometry() {
      const { w, h } = view;
      const sceneH = Math.round(h * 0.56);
      const floorY = sceneH - 26;
      const size = clamp(32 + Math.cbrt(mass) * 7.5, 38, Math.min(68, sceneH * 0.42));
      const cx = w / 2;
      const cy = spaceMode ? sceneH * 0.54 : floorY - size / 2;
      return { sceneH, floorY, size, cx, cy };
    }

    lab.drag(view, {
      hit(px, py) {
        const g = crateGeometry();
        if (py > g.sceneH) return null;
        if (Math.abs(px - g.cx) <= Math.max(g.size * 0.85, 36) && Math.abs(py - g.cy) <= Math.max(g.size * 0.85, 36)) {
          return 'crate';
        }
        return null;
      },
      move(_item, px) {
        dragging = true;
        const g = crateGeometry();
        const span = Math.max(60, view.w * 0.32);
        const f = clamp(Math.round(((px - g.cx) / span) * 60), -60, 60);
        forceSlider.set(f);
      },
      end() {
        dragging = false;
      },
      // Keyboard: the push handle sits where a pointer drag would set the current push.
      keys() {
        const g = crateGeometry();
        const span = Math.max(60, view.w * 0.32);
        return [{ item: 'crate', x: g.cx + (appliedForce / 60) * span, y: g.cy, label: 'crate push (left or right)' }];
      },
    });

    function surfaceName() {
      if (spaceMode) return 'Deep space (no friction)';
      if (mu <= 0.01) return 'Frictionless track';
      if (mu <= 0.08) return 'Ice-like surface';
      if (mu <= 0.35) return 'Wood surface';
      if (mu <= 0.58) return 'Asphalt surface';
      return 'Rubber grip surface';
    }

    function updateReadouts() {
      const sign = (x) => (x > 0.005 ? '+' : '');
      out.set('net', `${sign(fNet)}${fmt(fNet, 1, 'N')}`);
      const fricTag = fricMode === 'static' ? ' static' : fricMode === 'kinetic' ? ' kinetic' : '';
      out.set('fric', `${sign(fFric)}${fmt(fFric, 1, 'N')}${fricTag}`);
      out.set('acc', `${sign(accel)}${fmt(accel, 2, 'm/s²')}`);
      out.set('vel', `${sign(v)}${fmt(v, 2, 'm/s')}`);
      out.set('mom', `${sign(v * mass)}${fmt(v * mass, 1, 'kg·m/s')}`);
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const compact = w < 440;
      const g = crateGeometry();
      const { sceneH, floorY, size, cx, cy } = g;

      // Subtle scene background for space mode
      if (spaceMode) {
        ctx.save();
        ctx.fillStyle = c.dark ? 'rgba(255,255,255,0.03)' : 'rgba(28,26,23,0.04)';
        ctx.fillRect(0, 0, w, sceneH);
        const starShift = ((floorPos * 8) % w + w) % w;
        ctx.fillStyle = c.muted;
        for (const s of stars) {
          const sx = ((s.x * w - starShift) % w + w) % w;
          const sy = 22 + s.y * (sceneH - 34);
          ctx.globalAlpha = s.a;
          ctx.beginPath();
          ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Top status line
      const statusText =
        Math.abs(v) < 1e-4
          ? fricMode === 'static'
            ? 'At rest · static friction holds'
            : 'At rest · forces balance'
          : Math.abs(fNet) < 0.05
            ? 'Steady speed · forces balance'
            : Math.sign(fNet) === Math.sign(v)
              ? 'Speeding up'
              : 'Slowing down';

      label(ctx, surfaceName(), 12, 18, { color: c.muted, size: 11, weight: 600 });
      label(ctx, statusText, w - 12, 18, {
        color: Math.abs(fNet) < 0.05 ? c.muted : c.accent,
        size: 11,
        align: 'right',
        weight: 600,
      });

      // Floor and scrolling metre markers (when not in space)
      if (!spaceMode) {
        ctx.save();
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, floorY + 0.5);
        ctx.lineTo(w, floorY + 0.5);
        ctx.stroke();

        // Surface texture hatch under floor
        const pxPerMetre = 48;
        const offsetPx = ((floorPos * pxPerMetre) % pxPerMetre + pxPerMetre) % pxPerMetre;
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        for (let x = -offsetPx; x < w + pxPerMetre; x += pxPerMetre) {
          ctx.beginPath();
          ctx.moveTo(x, floorY + 1);
          ctx.lineTo(x, floorY + 8);
          ctx.stroke();
        }
        // Subtle roughness ticks proportional to friction coefficient
        if (mu > 0.01) {
          const roughStep = clamp(Math.round(18 - mu * 16), 5, 16);
          const roughOff = ((floorPos * pxPerMetre) % roughStep + roughStep) % roughStep;
          ctx.strokeStyle = c.faint;
          ctx.globalAlpha = clamp(mu * 0.9, 0.15, 0.65);
          for (let x = -roughOff; x < w + roughStep; x += roughStep) {
            ctx.beginPath();
            ctx.moveTo(x, floorY + 1);
            ctx.lineTo(x - 3, floorY + 5);
            ctx.stroke();
          }
        }
        ctx.restore();
      } else {
        // Faint reference grid lines scrolling smoothly in space
        const pxPerMetre = 48;
        const offsetPx = ((floorPos * pxPerMetre) % pxPerMetre + pxPerMetre) % pxPerMetre;
        ctx.save();
        ctx.strokeStyle = c.rule;
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 1;
        for (let x = -offsetPx; x < w + pxPerMetre; x += pxPerMetre) {
          ctx.beginPath();
          ctx.moveTo(x, 26);
          ctx.lineTo(x, sceneH - 6);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Crate body
      const bx = cx - size / 2;
      const by = cy - size / 2;
      ctx.save();
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = dragging ? c.accent : c.ink;
      ctx.lineWidth = dragging ? 2 : 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, size, size, 4);
      ctx.fill();
      ctx.stroke();

      // Subtle inner crate brace lines
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 4.5, by + 4.5, size - 9, size - 9);
      ctx.restore();

      label(ctx, `${mass} kg`, cx, cy + 4, {
        color: c.ink,
        size: compact ? 11 : 12,
        align: 'center',
        font: 'mono',
        weight: 600,
      });

      // Force arrow scale: fits comfortably inside half-width minus crate half-size and label room
      const maxArrow = Math.max(36, w / 2 - size / 2 - 22);
      const maxForceRef = Math.max(60, Math.abs(appliedForce), Math.abs(fFric), Math.abs(fNet));
      const fScale = maxArrow / maxForceRef;

      // 1. Applied push arrow (from crate side, mid-height)
      if (Math.abs(appliedForce) >= 0.5) {
        const dir = Math.sign(appliedForce);
        const startX = cx + dir * (size / 2 + 2);
        const len = Math.max(14, Math.abs(appliedForce) * fScale);
        const endX = startX + dir * len;
        arrow(ctx, startX, cy, endX, cy, { color: c.accent, width: 2.2, head: 8 });
        const txt = `Push ${appliedForce > 0 ? '+' : ''}${fmt(appliedForce, 0, 'N')}`;
        const tx = clamp(endX, 58, w - 58);
        label(ctx, txt, tx, cy - 10, {
          color: c.accent,
          size: 11,
          align: dir > 0 ? 'right' : 'left',
          weight: 600,
        });
      }

      // 2. Friction arrow (along floor contact, just above floor)
      if (Math.abs(fFric) >= 0.5) {
        const dir = Math.sign(fFric);
        const fy = floorY - 7;
        const startX = cx + dir * (size / 2 + 2);
        const len = Math.max(14, Math.abs(fFric) * fScale);
        const endX = startX + dir * len;
        arrow(ctx, startX, fy, endX, fy, { color: c.hot, width: 2.2, head: 8 });
        const tag = fricMode === 'static' ? 'Static friction' : 'Friction';
        const txt = `${compact ? 'Friction' : tag} ${fmt(Math.abs(fFric), 1, 'N')}`;
        const tx = clamp(endX, 58, w - 58);
        label(ctx, txt, tx, floorY + 16, {
          color: c.hot,
          size: 11,
          align: dir > 0 ? 'right' : 'left',
          weight: 600,
        });
      }

      // 3. Net force arrow (above crate, clear of other arrows)
      const netY = Math.max(36, by - 18);
      if (Math.abs(fNet) >= 0.5) {
        const dir = Math.sign(fNet);
        const len = Math.max(16, Math.abs(fNet) * fScale);
        const endX = clamp(cx + dir * len, 14, w - 14);
        arrow(ctx, cx, netY, endX, netY, { color: c.good, width: 2.6, head: 9 });
        label(ctx, `Net force ${fNet > 0 ? '+' : ''}${fmt(fNet, 1, 'N')}`, cx, netY - 7, {
          color: c.good,
          size: 11,
          align: 'center',
          weight: 600,
        });
      } else {
        label(ctx, 'Net force 0 N', cx, netY - 2, {
          color: c.muted,
          size: 11,
          align: 'center',
          weight: 600,
        });
      }

      // Divider line between scene and velocity-time plot
      ctx.save();
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, sceneH + 0.5);
      ctx.lineTo(w, sceneH + 0.5);
      ctx.stroke();
      ctx.restore();

      // Velocity–time graph in lower strip
      const plotTop = sceneH + 14;
      const plotLeft = compact ? 42 : 50;
      const plotRight = w - 14;
      const plotBottom = h - 22;
      const plotW = Math.max(100, plotRight - plotLeft);
      const plotH = Math.max(54, plotBottom - plotTop);

      let maxAbsV = 6;
      for (const [, vy] of history) {
        if (Math.abs(vy) > maxAbsV) maxAbsV = Math.abs(vy);
      }
      // Nice rounded y-limit
      const yLim = Math.ceil((maxAbsV * 1.15) / 2) * 2;
      const xMax = Math.max(HISTORY_SEC, simTime);
      const xMin = xMax - HISTORY_SEC;

      const { my } = plot(ctx, {
        x: plotLeft,
        y: plotTop,
        w: plotW,
        h: plotH,
        xmin: xMin,
        xmax: xMax,
        ymin: -yLim,
        ymax: yLim,
        grid: 4,
        xlabel: 'Time (s)',
        ylabel: 'Velocity (m/s)',
        c,
        series: [{ data: history, color: c.accent, width: 2 }],
      });

      // Zero-velocity dashed reference line
      const yZero = my(0);
      ctx.save();
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(plotLeft, Math.round(yZero) + 0.5);
      ctx.lineTo(plotLeft + plotW, Math.round(yZero) + 0.5);
      ctx.stroke();
      ctx.restore();

      // Y-axis tick labels
      label(ctx, `+${yLim}`, plotLeft - 6, plotTop + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      label(ctx, '0', plotLeft - 6, yZero + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      label(ctx, `−${yLim}`, plotLeft - 6, plotBottom + 3, { color: c.muted, size: 11, align: 'right', font: 'mono' });
    }

    resetAll();
    updateReadouts();
    draw();

    lab.loop((dt) => {
      stepPhysics(dt);
      draw();
      updateReadouts();
    });
  },
};
