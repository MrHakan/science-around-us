import { clamp, fmt, label, arrow, TAU } from '../kit.js';

// Lab model: Einstein's light-clock thought experiment in special relativity.
// Both clocks consist of two parallel mirrors separated by vertical distance L.
// In the Earth (rest) frame, the stationary photon bounces vertically at speed c,
// completing 1 tick every Δt_0 = L / c. The moving clock travels horizontally at speed
// v = β c; because its photon must also travel at speed c along the diagonal zig-zag,
// its vertical velocity component is c * sqrt(1 - β^2) = c / γ, so it ticks at rate 1 / γ.
// The ship's horizontal length also contracts by 1 / γ.

function triangleWave(phase) {
  // Maps continuous bounce count to [0, 1] vertical mirror fraction (0 = bottom, 1 = top)
  const p = ((phase % 2) + 2) % 2;
  return p <= 1 ? p : 2 - p;
}

export default {
  id: 'relativity',
  title: 'Space, time and the speed of light',
  field: 'physics',
  sections: [
    {
      title: 'One speed limit for everyone',
      body: `<p>If you walk forward at 5 kilometres per hour inside a train travelling at 100 kilometres per hour, someone on the platform sees you moving at 105 kilometres per hour. Everyday speeds simply add together.</p>
      <p>Light refuses to obey that rule. Whether you shine a torch from a parked car, a jet plane or a spacecraft racing at half the speed of light, every observer measuring that beam in a vacuum gets the exact same speed: <em>c</em> = 299 792 kilometres per second (about 3.00 × 10<sup>8</sup> metres per second). In 1905, Albert Einstein took that stubborn fact seriously and worked out what had to give way: space and time themselves.</p>`,
    },
    {
      title: 'Why moving clocks run slow',
      body: `<p>The lab above uses Einstein’s simplest thought experiment: a <span class="term">light clock</span>. A single pulse of light bounces back and forth between two parallel mirrors separated by a height <em>L</em>. Each bounce counts one tick.</p>
      <p>For the stationary clock on Earth, the pulse travels straight up and down, covering distance <em>L</em> per tick at speed <em>c</em>. Now watch an identical clock gliding sideways at speed <em>v</em>. Because the mirrors move while the light is in flight, someone on Earth sees the pulse trace a longer diagonal zig-zag path. Light cannot speed up to compensate — its speed along that diagonal is still <em>c</em> — so each bounce must take longer.</p>
      <p>Pythagoras’s theorem gives the exact slowdown factor, called the <span class="term">Lorentz factor</span>: <em>γ</em> = 1 / √(1 − <em>v</em><sup>2</sup>/<em>c</em><sup>2</sup>). At everyday speeds, <em>γ</em> is indistinguishable from 1. At 87 % of light speed, <em>γ</em> reaches 2, so the moving clock ticks at half speed. This <span class="term">time dilation</span> is not a flaw in the mirrors — every physical process on the ship, from atomic vibrations to heartbeats and ageing, slows by the exact same factor.</p>`,
    },
    {
      title: 'Shrinking lengths and E = mc²',
      body: `<p>Time is not the only quantity that adjusts to keep <em>c</em> constant. An object moving past you is measured shorter along its direction of motion by the same factor <em>γ</em> — an effect called <span class="term">length contraction</span>. Its height perpendicular to the motion stays unchanged, which is why the two mirrors remain the same distance <em>L</em> apart.</p>
      <p>The same equations show that accelerating a massive object closer to <em>c</em> demands more and more energy without bound, so nothing with mass can ever reach light speed. Out of this energy calculation fell the most famous equation in physics, <em>E</em> = <em>mc</em><sup>2</sup>: mass itself is a concentrated store of energy, tapped in nuclear reactors and in the core of the Sun.</p>`,
    },
    {
      title: 'Cosmic muons and GPS in your pocket',
      body: `<p>Special relativity shows up far outside thought experiments:</p>
      <ul>
        <li><strong>Cosmic-ray muons</strong> — high-energy particles hitting the upper atmosphere create unstable particles called <span class="term">muons</span> about 10 to 15 kilometres above the ground. At rest, a muon decays in about 2.2 microseconds — enough time to travel only about 660 metres even near light speed. Yet about 10 000 of them reach every square metre at sea level each minute. Moving at roughly 0.995<em>c</em>, their internal clocks run about 10 times slower from Earth’s point of view, giving them time to complete the trip (and from the muon’s own point of view, the atmosphere is length-contracted to a thin layer).</li>
        <li><strong>GPS navigation</strong> — GPS satellites orbit about 20 200 kilometres up at nearly 3.9 kilometres per second. Special relativity slows their onboard atomic clocks by about 7 microseconds per day compared with clocks on the ground. Meanwhile, weaker gravity up in orbit speeds them up by about 45 microseconds per day (an effect of Einstein’s 1915 <span class="term">general relativity</span>). That leaves a net gain of about 38 microseconds per day. Because light travels 300 metres in a single microsecond, ignoring relativity would cause GPS locations to drift by roughly 10 kilometres every day.</li>
      </ul>`,
    },
    {
      title: 'How do we know?',
      body: `<p>In 1887, Albert Michelson and Edward Morley built a delicate optical interferometer to detect Earth’s motion through light’s supposed medium, and found no difference in light speed in any direction. After Einstein published special relativity in 1905, Bruno Rossi and David Hall measured cosmic-ray muon survival at different altitudes on Mount Evans and in Denver, Colorado, in 1940–41, and confirmed time dilation directly. In 1971, Joseph Hafele and Richard Keating flew caesium atomic clocks around the world on commercial jets and matched both special and general relativistic predictions. Today, particle accelerators and satellite navigation test relativity to many decimal places every day.</p>`,
    },
    {
      title: 'What the lab leaves out',
      body: `<p>The lab shows special relativity in flat space for a clock moving at constant speed, without acceleration or gravity. It leaves out general relativity (the curved-spacetime effect responsible for the +45 µs/day gravitational clock shift on GPS satellites) and relativistic colour shifts (Doppler effect). It also draws both clocks from Earth’s viewpoint: from inside the spaceship, the ship’s own photon bounces straight up and down while Earth’s clock appears to zig-zag and run slow.</p>`,
    },
  ],
  everyday: [
    'Your phone’s map stays accurate to a few metres only because GPS satellite clocks are tuned for a 38 microsecond per day relativistic offset.',
    'Cosmic-ray muons pass through your hand right now because time dilation stretches their brief 2.2 microsecond lifetime.',
    'Gold gets its yellow tint partly because inner electrons in heavy gold atoms move fast enough for relativity to shift the energies of light they absorb.',
    'Hospital PET scanners detect pairs of gamma photons produced when antimatter electrons annihilate via E = mc².',
  ],
  misconception: {
    wrong: 'Time dilation is an optical illusion caused by light taking time to reach your eyes.',
    right: 'Even after you subtract all light-travel delays, the moving clock genuinely ticks fewer times. Atomic clocks flown on aircraft and GPS satellites really do accumulate a different elapsed time.',
  },
  relation: {
    formula: '<i>γ</i> = 1 / √(1 − <i>v</i><sup>2</sup>/<i>c</i><sup>2</sup>)',
    meaning: 'The Lorentz factor γ compares elapsed time in the rest frame to elapsed time on a clock moving at speed v, where c ≈ 299 792 km/s is the speed of light in a vacuum.',
  },
  tryThis: [
    'Set ship speed to 0.00 c. Both photons bounce in lockstep and γ equals 1.00.',
    'Click “0.87 c (γ = 2)” and count bounces: the Earth clock completes two full ticks for every single tick on the spaceship.',
    'Slide speed up to 0.99 c. Watch the diagonal light beam stretch nearly horizontal, the ship contract to 14 % of its rest width, and 10 Earth years shrink to about 1.4 years for the traveller.',
    'Toggle “Show right triangle” to inspect the three sides L, vΔt and cΔt that link Pythagoras to γ.',
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 3, ch. 5 — Relativity', url: 'https://openstax.org/books/university-physics-volume-3/pages/5-introduction' },
    { title: 'Richard Pogge (Ohio State) — Real-World Relativity: The GPS Navigation System', url: 'https://www.astronomy.ohio-state.edu/pogge.1/Ast162/Unit5/gps.html' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 11,
      minHeight: 300,
      maxHeight: 540,
      label: 'Two light clocks comparing a stationary clock on Earth with a moving spaceship clock whose photon zig-zags and ticks slower',
    });

    let beta = 0.80; // v / c in [0, 0.99]
    let showTriangle = true;
    let earthTicks = 0; // bounces of stationary clock (1 tick = L / c)
    let shipTicks = 0; // bounces of moving clock
    let shipPassX = 0; // horizontal progress in units of L along current track pass
    let trail = []; // array of { xL, yFrac } along current pass
    let bounceFlashEarth = 0;
    let bounceFlashShip = 0;
    let trackSpanL = 6.5; // track horizontal span measured in mirror heights L

    // Layout cache for pointer dragging on moving track
    let trackGeom = { x: 0, y: 0, w: 1, h: 1 };

    const gamma = () => 1 / Math.sqrt(Math.max(1e-6, 1 - beta * beta));

    function resetPass() {
      shipPassX = 0;
      trail = [{ xL: 0, yFrac: triangleWave(shipTicks) }];
    }

    function resetAll() {
      earthTicks = 0;
      shipTicks = 0;
      bounceFlashEarth = 0;
      bounceFlashShip = 0;
      resetPass();
    }

    const speedCtl = lab.slider({
      label: 'Ship speed (v)',
      min: 0,
      max: 0.99,
      step: 0.01,
      value: beta,
      format: (v) => `${v.toFixed(2)}\u2009c`,
      hint: 'Fraction of the speed of light c (299 792 km/s).',
      onInput: (v) => {
        beta = clamp(v, 0, 0.99);
        trail = [{ xL: shipPassX, yFrac: triangleWave(shipTicks) }];
        updateReadouts();
        draw();
      },
    });

    lab.toggle({
      label: 'Show right triangle (cΔt)',
      value: showTriangle,
      onChange: (v) => {
        showTriangle = v;
        draw();
      },
    });

    lab.buttons([
      { label: '0.60 c', onClick: () => speedCtl.set(0.60) },
      { label: '0.87 c (2×)', onClick: () => speedCtl.set(0.87) },
      { label: '0.99 c', onClick: () => speedCtl.set(0.99) },
      {
        label: 'Reset clocks',
        kind: 'primary',
        onClick: () => {
          resetAll();
          updateReadouts();
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'gamma', label: 'Lorentz factor (γ)' },
      { key: 'rate', label: 'Ship clock rate (1/γ)' },
      { key: 'ticks', label: 'Ticks (Earth / ship)' },
      { key: 'age', label: '10 Earth yrs → ship' },
      { key: 'len', label: 'Ship length (1/γ)' },
    ]);

    lab.caption('Both photons travel at the exact same speed c. Drag across the moving track to change the spaceship’s speed.');

    // Direct manipulation: drag horizontally on the moving track to scrub ship speed
    lab.drag(view, {
      hit(px, py) {
        if (px >= trackGeom.x && px <= trackGeom.x + trackGeom.w && py >= trackGeom.y - 8 && py <= trackGeom.y + trackGeom.h + 8) {
          return 'speed';
        }
        return null;
      },
      move(_item, px) {
        const frac = clamp((px - trackGeom.x) / trackGeom.w, 0, 1);
        speedCtl.set(Math.round(frac * 99) / 100);
      },
    });

    function updateReadouts() {
      const g = gamma();
      const invG = 1 / g;
      out.set('gamma', fmt(g, 2));
      out.set('rate', `${fmt(invG * 100, 1)} %`);
      out.set('ticks', `${fmt(earthTicks, 1)} / ${fmt(shipTicks, 1)}`);
      out.set('age', fmt(10 * invG, 2, 'yr'));
      out.set('len', `${fmt(invG * 100, 1)} %`);
    }

    function drawClockMirrors(ctx, cx, topY, mirrorH, widthPx, restWidthPx, flash, c, showRestGhost) {
      // Optional faint ghost showing rest length before Lorentz contraction
      if (showRestGhost && restWidthPx - widthPx > 3) {
        ctx.save();
        ctx.strokeStyle = c.faint;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(cx - restWidthPx / 2, topY, restWidthPx, mirrorH);
        ctx.setLineDash([]);
        ctx.restore();
      }
      // Subtle clock chassis walls
      ctx.fillStyle = c.dark ? 'rgba(134, 174, 234, 0.08)' : 'rgba(36, 87, 166, 0.06)';
      ctx.fillRect(cx - widthPx / 2, topY, widthPx, mirrorH);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - widthPx / 2 + 0.5, topY + 0.5, widthPx, mirrorH);

      // Top and bottom mirror plates
      const plateH = 4;
      ctx.fillStyle = flash > 0.05 ? c.warn : c.ink;
      ctx.fillRect(cx - widthPx / 2 - 2, topY - plateH, widthPx + 4, plateH);
      ctx.fillRect(cx - widthPx / 2 - 2, topY + mirrorH, widthPx + 4, plateH);
    }

    function drawPhoton(ctx, x, y, c) {
      ctx.save();
      ctx.fillStyle = c.warn;
      ctx.beginPath();
      ctx.arc(x, y, 5.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = c.panel;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const compact = w < 440;
      const padX = compact ? 12 : 20;
      const innerW = w - 2 * padX;
      const g = gamma();
      const invG = 1 / g;

      // Vertical layout: Earth clock (top), Moving clock track (middle), Ageing bars (bottom)
      const mirrorH = Math.round(clamp(h * 0.23, 62, 102));
      const restW = Math.round(clamp(mirrorH * 0.62, 36, 62));

      // 1. EARTH CLOCK PANEL (top)
      const topLabelY = 18;
      const earthTop = topLabelY + 12;
      label(ctx, 'Clock at rest (Earth frame)', padX, topLabelY, { color: c.muted, size: 11, weight: 600 });
      label(ctx, `Earth ticks: ${fmt(earthTicks, 1)}`, w - padX, topLabelY, { color: c.ink, size: 11, align: 'right', font: 'mono', weight: 600 });

      const earthPanelH = mirrorH + 22;
      ctx.fillStyle = c.paper;
      ctx.fillRect(padX, earthTop, innerW, earthPanelH);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(padX + 0.5, earthTop + 0.5, innerW, earthPanelH);

      const eMirTop = earthTop + 11;
      const eCx = padX + (compact ? 54 : 84);
      drawClockMirrors(ctx, eCx, eMirTop, mirrorH, restW, restW, bounceFlashEarth, c, false);

      // Vertical light path inside Earth clock
      ctx.strokeStyle = c.warn;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.moveTo(eCx, eMirTop);
      ctx.lineTo(eCx, eMirTop + mirrorH);
      ctx.stroke();
      ctx.globalAlpha = 1;

      const eFrac = triangleWave(earthTicks);
      const ePy = eMirTop + (1 - eFrac) * mirrorH;
      drawPhoton(ctx, eCx, ePy, c);

      // Height L bracket beside Earth clock
      const lx = eCx + restW / 2 + 12;
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lx - 3, eMirTop); ctx.lineTo(lx + 3, eMirTop);
      ctx.moveTo(lx, eMirTop); ctx.lineTo(lx, eMirTop + mirrorH);
      ctx.moveTo(lx - 3, eMirTop + mirrorH); ctx.lineTo(lx + 3, eMirTop + mirrorH);
      ctx.stroke();
      label(ctx, 'L', lx + 7, eMirTop + mirrorH / 2, { color: c.muted, size: 11, baseline: 'middle', weight: 600 });

      // Concise note inside right side of Earth panel
      const noteX = lx + 26;
      if (w - padX - noteX > 110) {
        label(ctx, 'Photon distance per tick = L', noteX, eMirTop + mirrorH * 0.38, { color: c.ink, size: compact ? 11 : 12 });
        label(ctx, 'Time per tick = L / c', noteX, eMirTop + mirrorH * 0.68, { color: c.muted, size: 11 });
      }

      // 2. MOVING SPACESHIP TRACK (middle)
      const shipLabelY = earthTop + earthPanelH + 22;
      const shipTop = shipLabelY + 11;
      const shipPanelH = mirrorH + 40;
      label(ctx, `Moving clock (v = ${fmt(beta, 2)} c)`, padX, shipLabelY, { color: c.accent, size: 11, weight: 600 });
      label(ctx, `Ship ticks: ${fmt(shipTicks, 1)}`, w - padX, shipLabelY, { color: c.accent, size: 11, align: 'right', font: 'mono', weight: 600 });

      ctx.fillStyle = c.paper;
      ctx.fillRect(padX, shipTop, innerW, shipPanelH);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(padX + 0.5, shipTop + 0.5, innerW, shipPanelH);

      trackGeom = { x: padX, y: shipTop, w: innerW, h: shipPanelH };

      const sMirTop = shipTop + 18;
      const startX = padX + restW / 2 + 12;
      const usableW = Math.max(80, innerW - restW - 24);
      trackSpanL = Math.max(2.2, usableW / mirrorH);

      const xPxForL = (xL) => startX + xL * mirrorH;
      const yPxForF = (f) => sMirTop + (1 - f) * mirrorH;

      // Clip zigzag trail cleanly inside track panel
      ctx.save();
      ctx.beginPath();
      ctx.rect(padX + 1, shipTop + 1, innerW - 2, shipPanelH - 2);
      ctx.clip();

      // Draw zig-zag photon trail across current pass
      if (trail.length > 1) {
        ctx.strokeStyle = c.warn;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        for (let i = 0; i < trail.length; i++) {
          const px = xPxForL(trail[i].xL);
          const py = yPxForF(trail[i].yFrac);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Draw Lorentz-contracted moving mirrors
      const contractedW = Math.max(7, restW * invG);
      const sCx = xPxForL(shipPassX);
      drawClockMirrors(ctx, sCx, sMirTop, mirrorH, contractedW, restW, bounceFlashShip, c, true);

      // Velocity arrow above/right of ship if moving
      if (beta > 0.02) {
        const arrLen = clamp(beta * 40, 14, 40);
        const ax1 = sCx + contractedW / 2 + 6;
        const ay = sMirTop + mirrorH / 2;
        if (ax1 + arrLen < padX + innerW - 6) {
          arrow(ctx, ax1, ay, ax1 + arrLen, ay, { color: c.accent, width: 1.8, head: 6 });
        }
      }

      // Moving photon
      const sFrac = triangleWave(shipTicks);
      const sPy = yPxForF(sFrac);
      drawPhoton(ctx, sCx, sPy, c);

      // Optional Pythagoras right triangle on a full leg of the zig-zag
      if (showTriangle && beta >= 0.08) {
        // Compute one full bounce leg width in L units: dx = β * γ
        // Anchor triangle cleanly near left of track so it never jitters off-screen
        const legL = beta * g; // horizontal distance in units of L for 1 bounce
        const drawScale = legL > trackSpanL * 0.78 ? (trackSpanL * 0.78) / legL : 1;
        const triW = legL * mirrorH * drawScale;
        const triH = mirrorH * drawScale;
        const tx0 = startX;
        const tyBot = sMirTop + mirrorH;
        const tyTop = tyBot - triH;

        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(tx0, tyBot);
        ctx.lineTo(tx0, tyTop); // vertical leg L
        ctx.lineTo(tx0 + triW, tyTop); // horizontal leg vΔt
        ctx.stroke();
        ctx.setLineDash([]);

        // Hypotenuse cΔt
        ctx.strokeStyle = c.hot;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(tx0, tyBot);
        ctx.lineTo(tx0 + triW, tyTop);
        ctx.stroke();

        // Crisp side labels
        label(ctx, 'L', tx0 - 8, (tyBot + tyTop) / 2, { color: c.accent, size: 11, align: 'right', baseline: 'middle', weight: 600 });
        if (triW >= 36) {
          label(ctx, 'vΔt', tx0 + triW / 2, tyTop - 5, { color: c.accent, size: 11, align: 'center', weight: 600 });
          label(ctx, `cΔt = ${fmt(g, 2)} L`, tx0 + triW * 0.54 + 6, (tyBot + tyTop) / 2 + 8, { color: c.hot, size: 11, weight: 600 });
        }
      }
      ctx.restore();

      // Track footer note
      label(ctx, 'Dashed box = rest width · solid box = length-contracted ship', padX + innerW / 2, shipTop + shipPanelH - 7, { color: c.muted, size: 11, align: 'center' });

      // 3. AGEING COMPARISON BARS (bottom)
      const barTop = shipTop + shipPanelH + 22;
      const barAvail = h - barTop - 8;
      if (barAvail >= 46) {
        label(ctx, 'If 10 years pass on Earth, how much does the traveller age?', padX, barTop, { color: c.muted, size: 11, weight: 600 });
        const bY1 = barTop + 10;
        const bH = 12;
        const labelW = compact ? 52 : 68;
        const valueW = compact ? 54 : 62;
        const barX = padX + labelW;
        const maxBarW = Math.max(60, innerW - labelW - valueW);

        // Earth 10 yr bar
        label(ctx, 'Earth', padX, bY1 + bH / 2, { color: c.ink, size: 11, baseline: 'middle', weight: 600 });
        ctx.fillStyle = c.rule;
        ctx.fillRect(barX, bY1, maxBarW, bH);
        ctx.fillStyle = c.muted;
        ctx.fillRect(barX, bY1, maxBarW, bH);
        label(ctx, '10.0 yr', w - padX, bY1 + bH / 2, { color: c.ink, size: 11, align: 'right', baseline: 'middle', font: 'mono' });

        // Traveller aged bar
        const bY2 = bY1 + bH + 8;
        const shipYears = 10 * invG;
        label(ctx, 'Traveller', padX, bY2 + bH / 2, { color: c.accent, size: 11, baseline: 'middle', weight: 600 });
        ctx.fillStyle = c.rule;
        ctx.fillRect(barX, bY2, maxBarW, bH);
        ctx.fillStyle = c.accent;
        ctx.fillRect(barX, bY2, Math.max(2, maxBarW * invG), bH);
        label(ctx, `${fmt(shipYears, 2)} yr`, w - padX, bY2 + bH / 2, { color: c.accent, size: 11, align: 'right', baseline: 'middle', font: 'mono', weight: 600 });
      }
    }

    resetAll();
    updateReadouts();
    draw();

    lab.loop((dt) => {
      const rate = lab.reducedMotion ? 0.35 : 1.15; // Earth ticks per second
      const dEarth = dt * rate;
      const g = gamma();
      const dShip = dEarth / g;

      const prevE = Math.floor(earthTicks);
      const prevS = Math.floor(shipTicks);
      earthTicks += dEarth;
      shipTicks += dShip;

      if (Math.floor(earthTicks) > prevE) bounceFlashEarth = 1;
      if (Math.floor(shipTicks) > prevS) bounceFlashShip = 1;
      bounceFlashEarth = Math.max(0, bounceFlashEarth - dt * 5);
      bounceFlashShip = Math.max(0, bounceFlashShip - dt * 5);

      // Horizontal motion of moving clock in units of mirror height L:
      // In 1 Earth tick (Δt = L/c), ship moves Δx = v * Δt = β * L.
      if (beta > 0.001) {
        shipPassX += beta * dEarth;
        if (shipPassX > trackSpanL) {
          shipPassX = 0;
          trail = [{ xL: 0, yFrac: triangleWave(shipTicks) }];
        } else {
          // If a bounce happened during this step, record exact vertex so zig-zag corners stay razor sharp
          if (Math.floor(shipTicks) > prevS) {
            const bounceTick = Math.floor(shipTicks);
            const overshootShip = shipTicks - bounceTick;
            const bounceX = Math.max(0, shipPassX - beta * overshootShip * g);
            trail.push({ xL: bounceX, yFrac: triangleWave(bounceTick) });
          }
          trail.push({ xL: shipPassX, yFrac: triangleWave(shipTicks) });
          if (trail.length > 400) trail.shift();
        }
      } else {
        // Stationary when beta === 0
        trail = [{ xL: shipPassX, yFrac: 0 }, { xL: shipPassX, yFrac: 1 }];
      }

      draw();
      updateReadouts();
    });
  },
};
