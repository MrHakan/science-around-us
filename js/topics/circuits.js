import { clamp, fmt, label, arrow, TAU } from '../kit.js';

// Lab model: DC circuit with a battery (V), switch, and two resistive bulbs (R_A, R_B)
// wired in Series or Parallel. Exact Ohm's law (V = IR) and power (P = VI):
//   Series:   R_tot = R_A + R_B, I_A = I_B = I_tot = V / R_tot, V_A = I*R_A, V_B = I*R_B.
//   Parallel: V_A = V_B = V, I_A = V / R_A, I_B = V / R_B, I_tot = I_A + I_B.
// Moving charge dots travel at speed strictly proportional to the current in each wire segment,
// conserving flow at every junction and showing that current is never used up by a bulb.

export default {
  id: 'circuits',
  title: 'Electric circuits',
  field: 'physics',
  simple: [
    'An electric circuit is a closed loop of wire that lets electric charge flow around from a power source and back.',
    'Voltage is the electrical push, current is the rate of flow, and resistance holds the flow back.',
    'Homes wire lamps and sockets in parallel so each one gets full voltage and works on its own.',
  ],
  sections: [
    {
      title: 'A closed loop of moving charge',
      body: `<p>Flip a wall switch and a lamp lights up at once. Break the wire anywhere along the path, and the lamp goes dark. Electricity needs a complete, unbroken loop called a <span class="term" data-def="A complete, closed loop of conducting material that allows electric charge to flow continuously.">circuit</span>.</p>
      <p>Metal wires are already packed with mobile electrons. When you connect a battery, it pushes those electrons all round the loop at once, like water filling a closed ring of pipe. Individual electrons actually drift slowly, well under a millimetre per second in an ordinary wire, yet the electrical push travels through the whole loop almost instantly.</p>`,
    },
    {
      title: 'Voltage, current and resistance',
      body: `<p>Three numbers describe what happens in any circuit. <span class="term" data-def="The electrical push from a battery or supply, measured in volts — the energy given to each unit of charge.">Voltage</span>, measured in volts, is the push from the battery or wall supply. An AA battery supplies 1.5 volts, a USB phone charger gives 5 volts, and wall sockets deliver 230 volts in Europe and Turkey or 120 volts in North America.</p>
      <p><span class="term" data-def="The rate at which electric charge flows past a point in a wire, measured in amperes (amps).">Current</span>, measured in amperes, counts how much charge flows past a point every second. <span class="term" data-def="How strongly a wire or device opposes the flow of electric current, measured in ohms.">Resistance</span>, measured in ohms, is how hard a bulb or wire pushes back against that flow. Double the voltage and the current doubles. Double the resistance and the current drops in half.</p>
      <p>Together, voltage and current set the <span class="term" data-def="The rate at which electrical energy turns into light, heat or motion, measured in watts.">power</span> delivered to a device, measured in watts. An LED bulb uses about 5 to 10 watts, while an electric kettle draws about 2 000 to 3 000 watts to boil water fast.</p>`,
    },
    {
      title: 'Series and parallel wiring',
      body: `<p>Two bulbs can share a battery in two main ways. In a <span class="term" data-def="A circuit with a single path, so the same current passes through every part one after another.">series</span> circuit, the bulbs sit in one single loop. The exact same current flows through both bulbs, and they split the battery’s voltage between them. If either bulb breaks or the switch opens, the whole loop stops.</p>
      <p>In a <span class="term" data-def="A circuit split into separate branches, so every branch gets the full voltage of the power source.">parallel</span> circuit, each bulb sits on its own branch across the battery. Every branch gets the full battery voltage, so both bulbs shine brightly and each branch draws its own current. Houses use parallel wiring so turning off one bedroom lamp leaves the kitchen light and fridge running.</p>
      <p>Wiring safely also requires protection against a <span class="term" data-def="An accidental path with almost no resistance, causing a dangerously large surge of current.">short circuit</span>, where a wire bypasses the load with almost no resistance. Because resistance is tiny, current surges and heats the wires. Fuses and circuit breakers detect that overload and break the loop before a fire can start.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1800, Alessandro Volta stacked discs of zinc, copper and brine-soaked cloth to build the first battery, giving scientists a steady electric current for the first time. In 1827, Georg Simon Ohm published careful measurements of wires of different lengths and metals, establishing the simple rule linking voltage, current and resistance.</p>
      <p>Two decades later, Gustav Kirchhoff stated the two conservation rules behind every circuit diagram: total current entering any junction equals the current leaving it, and voltage gains equal voltage drops around every closed loop. Those rules reflect conservation of electric charge and conservation of energy.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab treats each bulb as a fixed resistor and gives the battery and connecting wires zero internal resistance. Real incandescent filaments grow much more resistive as they heat up, batteries sag slightly in voltage under heavy current, and home mains supply alternating current that goes back and forth fifty or sixty times a second (reversing direction 100 or 120 times) rather than steady direct current.</p>`,
    },
  ],
  everyday: [
    'House lights are wired in parallel so switching off one lamp does not cut power to the rest of the room.',
    'A fuse melts or a breaker trips when too many high-power appliances draw more current than the wall wire can safely carry.',
    'An electric kettle uses about 2 000 to 3 000 watts, roughly three hundred times the power of a single LED bulb.',
    'A phone charger converts high-voltage wall power down to a steady 5 volts for safe charging.',
  ],
  misconception: {
    wrong: 'A light bulb uses up electric current, so less current leaves the bulb than enters it.',
    right: 'The exact same current flows into a bulb and back out of it. What gets used up is electrical energy, which turns into light and heat.',
  },
  relation: {
    formula: '<i>V</i> = <i>I</i><i>R</i>, &nbsp; <i>P</i> = <i>V</i><i>I</i>',
    meaning: 'Voltage V (volts) equals current I (amperes) times resistance R (ohms). Electrical power P (watts) equals voltage times current.',
  },
  tryThis: [
    'In Series mode, compare the current readouts before and after the bulbs: both show the exact same current.',
    'Switch Wiring to “Parallel” and watch both bulbs jump in brightness because each now gets the full battery voltage.',
    'Drag Bulb B’s resistance up to 20 Ω in Parallel: Bulb B dims, while Bulb A stays completely unchanged.',
    'Flip “Switch closed” off (or click the switch on screen) to break the loop and halt the flow everywhere at once.',
  ],
  predict: {
    question: 'Two bulbs share one series loop with a battery. Compared with the current flowing into Bulb B, how much current flows out of it?',
    options: ['Less, because the bulb uses some of it up', 'Exactly the same amount', 'More, because the battery pulls it back harder'],
    answer: 1,
    check: 'Keep Wiring on “Series”. Compare the current badge on the right-hand wire, before Bulb B, with the badge just after it.',
    explain: 'Both badges show the same current, and the dots move at the same speed all round the loop. A bulb uses up energy, which becomes light and heat, but never current.',
  },
  quiz: [
    {
      q: 'You flip a switch and the ceiling lamp lights at once, although electrons drift slowly through the wire. How?',
      options: ['Electrons race through the wire at nearly light speed', 'The wire is already full of electrons, all pushed at once', 'The switch stores charge and fires it to the lamp'],
      answer: 1,
      why: 'Metal wires are packed with mobile electrons. Closing the switch pushes all of them round the loop at once, like water in a full ring of pipe. Each electron drifts slowly, but the push travels almost instantly.',
    },
    {
      q: 'A bedroom lamp burns out, yet the kitchen light and the fridge keep working. Why?',
      options: ['Each one sits on its own parallel branch', 'They are in series, so current skips the dead lamp', 'The dead lamp passes its spare current to the others'],
      answer: 0,
      why: 'Homes are wired in parallel. Each lamp or appliance sits on its own branch across the full supply voltage, so a break in one branch leaves the other branches complete and working.',
    },
    {
      q: 'A damaged cable lets two wires touch, so current bypasses the lamp. Why can this start a fire?',
      options: ['It raises the supply voltage far above normal', 'It makes the wires’ resistance very high', 'Almost no resistance lets a huge current heat the wires'],
      answer: 2,
      why: 'A short circuit gives the current a path with almost no resistance, so the current surges and heats the wires. Fuses and circuit breakers detect the overload and break the loop before a fire starts.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 2, ch. 9 — Current and Resistance', url: 'https://openstax.org/books/university-physics-volume-2/pages/9-introduction' },
    { title: 'OpenStax University Physics Vol. 2, ch. 10 — Direct-Current Circuits', url: 'https://openstax.org/books/university-physics-volume-2/pages/10-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 280, maxHeight: 520, label: 'Interactive electric circuit with a battery, switch and two bulbs in series or parallel' });

    let wiring = 'series'; // 'series' | 'parallel'
    let volts = 9;
    let rA = 6;
    let rB = 12;
    let closed = true;

    let phaseMain = 0;
    let phaseA = 0;
    let phaseB = 0;

    let switchBox = { x: 0, y: 0, r: 28 };

    lab.choice({
      label: 'Wiring',
      options: [
        { value: 'series', label: 'Series' },
        { value: 'parallel', label: 'Parallel' },
      ],
      value: wiring,
      onChange: (v) => { wiring = v; updateReadouts(); draw(); },
    });

    lab.slider({
      label: 'Battery voltage',
      min: 1.5,
      max: 12,
      step: 0.5,
      value: volts,
      unit: 'V',
      digits: 1,
      onInput: (v) => { volts = v; updateReadouts(); draw(); },
    });

    lab.slider({
      label: 'Bulb A resistance',
      min: 2,
      max: 20,
      step: 1,
      value: rA,
      unit: 'Ω',
      digits: 0,
      onInput: (v) => { rA = v; updateReadouts(); draw(); },
    });

    lab.slider({
      label: 'Bulb B resistance',
      min: 2,
      max: 20,
      step: 1,
      value: rB,
      unit: 'Ω',
      digits: 0,
      onInput: (v) => { rB = v; updateReadouts(); draw(); },
    });

    const swToggle = lab.toggle({
      label: 'Switch closed',
      value: closed,
      onChange: (v) => { closed = v; updateReadouts(); draw(); },
    });

    const out = lab.readouts([
      { key: 'itot', label: 'Battery current' },
      { key: 'a', label: 'Bulb A' },
      { key: 'b', label: 'Bulb B' },
      { key: 'ptot', label: 'Total power' },
    ]);

    lab.caption('Moving dots show charge flow: faster dots mean more current. Brightness grows with electrical power (watts).');

    function solve() {
      if (!closed) {
        return { iTot: 0, iA: 0, iB: 0, vA: 0, vB: 0, pA: 0, pB: 0, pTot: 0 };
      }
      if (wiring === 'series') {
        const i = volts / (rA + rB);
        const vA = i * rA, vB = i * rB;
        const pA = vA * i, pB = vB * i;
        return { iTot: i, iA: i, iB: i, vA, vB, pA, pB, pTot: pA + pB };
      }
      const iA = volts / rA;
      const iB = volts / rB;
      const iTot = iA + iB;
      const pA = volts * iA, pB = volts * iB;
      return { iTot, iA, iB, vA: volts, vB: volts, pA, pB, pTot: pA + pB };
    }

    function updateReadouts() {
      const s = solve();
      out.set('itot', fmt(s.iTot, 2, 'A'));
      out.set('a', `${fmt(s.vA, 1, 'V')} · ${fmt(s.iA, 2, 'A')} · ${fmt(s.pA, 1, 'W')}`);
      out.set('b', `${fmt(s.vB, 1, 'V')} · ${fmt(s.iB, 2, 'A')} · ${fmt(s.pB, 1, 'W')}`);
      out.set('ptot', fmt(s.pTot, 1, 'W'));
    }

    // Walk a polyline of points [[x,y], ...] and draw dots spaced by `spacing` px at offset `phasePx`
    function drawDotsOnPath(ctx, pts, phasePx, spacing, color, radius) {
      let total = 0;
      const segs = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        segs.push({ x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1], start: total, len });
        total += len;
      }
      if (total < 1) return;
      const startOff = ((phasePx % spacing) + spacing) % spacing;
      ctx.fillStyle = color;
      for (let d = startOff; d < total; d += spacing) {
        let s = segs[0];
        for (const seg of segs) {
          if (d >= seg.start && d <= seg.start + seg.len) { s = seg; break; }
        }
        const f = s.len > 0 ? (d - s.start) / s.len : 0;
        const px = s.x1 + (s.x2 - s.x1) * f;
        const py = s.y1 + (s.y2 - s.y1) * f;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, TAU);
        ctx.fill();
      }
    }

    function strokePath(ctx, pts, color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }

    function drawBattery(ctx, x, cy, v, c) {
      // Clear wire & dot zone cleanly behind battery and its labels
      ctx.fillStyle = c.panel;
      ctx.fillRect(x - 28, cy - 42, 56, 84);
      // Long thin top plate (+), short thick bottom plate (−)
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 16, cy - 12); ctx.lineTo(x + 16, cy - 12); ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x - 9, cy + 4); ctx.lineTo(x + 9, cy + 4); ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x - 16, cy - 3); ctx.lineTo(x + 16, cy - 3); ctx.stroke();
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(x - 9, cy + 12); ctx.lineTo(x + 9, cy + 12); ctx.stroke();

      label(ctx, '+', x + 22, cy - 9, { color: c.hot, size: 13, weight: 700, font: 'mono' });
      label(ctx, '−', x + 22, cy + 16, { color: c.cold, size: 13, weight: 700, font: 'mono' });
      label(ctx, 'Battery', x, cy - 26, { color: c.muted, size: 11, align: 'center', weight: 600 });
      label(ctx, fmt(v, 1, 'V'), x, cy + 33, { color: c.ink, size: 12, align: 'center', font: 'mono', weight: 600 });
    }

    function drawSwitch(ctx, x, y, isClosed, c) {
      switchBox = { x, y, r: 28 };
      const half = 18;
      ctx.fillStyle = c.panel;
      ctx.fillRect(x - half - 4, y - 22, (half + 4) * 2, 30);
      // Terminals
      ctx.fillStyle = c.ink;
      ctx.beginPath(); ctx.arc(x - half, y, 3.5, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(x + half, y, 3.5, 0, TAU); ctx.fill();
      // Lever
      ctx.strokeStyle = isClosed ? c.good : c.bad;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - half, y);
      if (isClosed) ctx.lineTo(x + half, y);
      else ctx.lineTo(x + half - 5, y - 16);
      ctx.stroke();

      label(ctx, isClosed ? 'Switch (on)' : 'Switch (off)', x, y + 18, {
        color: isClosed ? c.good : c.bad, size: 11, align: 'center', weight: 600,
      });
    }

    function drawBulb(ctx, x, y, name, R, V, I, P, r, c, labelSide) {
      // Brightness 0..1 from power P (typical range 0..72 W; sqrt gives clear range across 1–40 W)
      const bright = clamp(Math.sqrt(P / 28), 0, 1);

      // Subtle rays proportional to brightness (crisp field-guide lines, no blur)
      if (bright > 0.03) {
        ctx.save();
        ctx.strokeStyle = c.warn;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.25 + 0.7 * bright;
        const rays = 8;
        const rIn = r + 4;
        const rOut = r + 7 + bright * 14;
        for (let k = 0; k < rays; k++) {
          const a = (k * TAU) / rays + Math.PI / 8;
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(a) * rIn, y + Math.sin(a) * rIn);
          ctx.lineTo(x + Math.cos(a) * rOut, y + Math.sin(a) * rOut);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Glass bulb circle
      ctx.fillStyle = c.panel;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      if (bright > 0.02) {
        ctx.save();
        ctx.fillStyle = c.warn;
        ctx.globalAlpha = 0.1 + 0.42 * bright;
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = bright > 0.05 ? c.warn : c.muted;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();

      // Filament zig-zag inside bulb
      ctx.strokeStyle = bright > 0.05 ? c.hot : c.muted;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - r * 0.52, y);
      ctx.lineTo(x - r * 0.28, y - r * 0.3);
      ctx.lineTo(x, y + r * 0.3);
      ctx.lineTo(x + r * 0.28, y - r * 0.3);
      ctx.lineTo(x + r * 0.52, y);
      ctx.stroke();

      // Labels positioned cleanly
      const lx = labelSide === 'right' ? x + r + 14 : labelSide === 'left' ? x - r - 14 : x;
      const align = labelSide === 'right' ? 'left' : labelSide === 'left' ? 'right' : 'center';
      const ly = labelSide === 'bottom' ? y + r + 16 : y - 5;
      label(ctx, `${name} (${R} Ω)`, lx, ly, { color: c.ink, size: 12, align, weight: 600 });
      label(ctx, `${fmt(V, 1, 'V')} · ${fmt(P, 1, 'W')}`, lx, ly + 15, { color: c.muted, size: 11.5, align, font: 'mono' });
    }

    function drawAmmeterBadge(ctx, x, y, amps, c) {
      const text = fmt(amps, 2, 'A');
      const bw = 58, bh = 20;
      ctx.fillStyle = c.panel;
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 5); ctx.fill(); ctx.stroke();
      label(ctx, text, x, y + 4, { color: c.accent, size: 11.5, align: 'center', font: 'mono', weight: 600 });
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const narrow = w < 440;
      const s = solve();
      const leftX = narrow ? 52 : Math.round(w * 0.14);
      const rightX = narrow ? w - 30 : Math.round(w * 0.86);
      const topY = 64;
      const botY = h - (narrow ? 46 : 54);
      const midY = (topY + botY) / 2;
      const bulbR = narrow ? 18 : 22;

      const wireColor = closed ? c.ink : c.faint;
      const dotColor = c.accent;
      const spacing = 28;
      const dotR = 3.2;

      label(ctx, wiring === 'series' ? 'Series circuit — one single loop' : 'Parallel circuit — two independent branches', 16, 22, {
        color: c.muted, size: 12, weight: 600,
      });

      if (wiring === 'series') {
        const loop = [[leftX, midY], [leftX, topY], [rightX, topY], [rightX, botY], [leftX, botY], [leftX, midY]];
        strokePath(ctx, loop, wireColor, 2.4);

        // Moving dots along the single loop (uniform speed everywhere)
        drawDotsOnPath(ctx, loop, phaseMain, spacing, dotColor, dotR);

        // Direction arrow on top rail
        if (s.iTot > 0.01) {
          const ax = leftX + (rightX - leftX) * 0.52;
          arrow(ctx, ax - 14, topY - 12, ax + 14, topY - 12, { color: c.accent, width: 1.6, head: 6 });
        }

        // Switch on top wire
        drawSwitch(ctx, leftX + (rightX - leftX) * 0.3, topY, closed, c);

        // Bulbs A and B on right/bottom or both cleanly spaced on the bottom/right?
        // Placing Bulb A on the top-right rail and Bulb B on the bottom rail (or both along the right/bottom)
        // Best clean symmetric layout: Bulb A on top-right, Bulb B on bottom-center (or both on the right vertical rail / bottom rail).
        // Let's put Bulb A at (leftX + 0.72*span, topY) — wait, top has switch. Even cleaner: put BOTH bulbs along the bottom rail OR right rail!
        // Along the bottom rail at 38% and 74% of loop width gives generous room for labels below or above!
        const bAx = leftX + (rightX - leftX) * 0.36;
        const bBx = leftX + (rightX - leftX) * 0.74;
        drawBulb(ctx, bAx, botY, 'Bulb A', rA, s.vA, s.iA, s.pA, bulbR, c, 'bottom');
        drawBulb(ctx, bBx, botY, 'Bulb B', rB, s.vB, s.iB, s.pB, bulbR, c, 'bottom');

        // Two ammeter badges showing the EXACT same current before Bulb A (right rail) and after Bulb B (Wait: current goes clockwise: Battery + -> top -> right -> Bulb B -> Bulb A -> Battery -)
        // Let's check clockwise: Battery + is at top of battery -> flows UP leftX to topY -> right along topY -> DOWN rightX -> left along botY -> UP leftX to Battery -.
        // So current enters Bulb B first, then Bulb A! Putting ammeter on top-right AND on left-bottom shows identical current before and after both bulbs!
        drawAmmeterBadge(ctx, rightX, midY, s.iTot, c);
        drawAmmeterBadge(ctx, leftX + (rightX - leftX) * 0.55, botY - 26, s.iTot, c);
        label(ctx, 'Same current everywhere', (leftX + rightX) / 2, midY + 4, { color: c.muted, size: 12, align: 'center' });
      } else {
        // Parallel layout:
        // Main trunk from battery up to top junction J1, down from bottom junction J2 back to battery
        // Branch A vertical at xA, Branch B vertical at xB
        const xA = leftX + (rightX - leftX) * (narrow ? 0.48 : 0.45);
        const xB = rightX - (narrow ? 34 : 58);

        const trunkTop = [[leftX, midY], [leftX, topY], [xA, topY]];
        const trunkBot = [[xA, botY], [leftX, botY], [leftX, midY]];
        const branchA = [[xA, topY], [xA, botY]];
        const branchB = [[xA, topY], [xB, topY], [xB, botY], [xA, botY]];

        strokePath(ctx, trunkTop, wireColor, 2.4);
        strokePath(ctx, trunkBot, wireColor, 2.4);
        strokePath(ctx, branchA, wireColor, 2.4);
        strokePath(ctx, branchB, wireColor, 2.4);

        // Moving dots: main trunk at phaseMain (I_tot), branch A at phaseA (I_A), branch B at phaseB (I_B)
        drawDotsOnPath(ctx, trunkTop, phaseMain, spacing, dotColor, dotR);
        drawDotsOnPath(ctx, trunkBot, phaseMain, spacing, dotColor, dotR);
        drawDotsOnPath(ctx, branchA, phaseA, spacing, dotColor, dotR);
        drawDotsOnPath(ctx, branchB, phaseB, spacing, dotColor, dotR);

        // Junction dots
        ctx.fillStyle = c.ink;
        ctx.beginPath(); ctx.arc(xA, topY, 4, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(xA, botY, 4, 0, TAU); ctx.fill();

        // Switch on top main trunk
        drawSwitch(ctx, (leftX + xA) / 2, topY, closed, c);

        // Bulbs on branches A and B
        drawBulb(ctx, xA, midY, 'Bulb A', rA, s.vA, s.iA, s.pA, bulbR, c, narrow ? 'bottom' : 'left');
        drawBulb(ctx, xB, midY, 'Bulb B', rB, s.vB, s.iB, s.pB, bulbR, c, narrow ? 'bottom' : 'right');

        // Current badges on trunk and each branch
        drawAmmeterBadge(ctx, (leftX + xA) / 2, botY, s.iTot, c);
        drawAmmeterBadge(ctx, xA, topY + 28, s.iA, c);
        drawAmmeterBadge(ctx, xB, topY + 28, s.iB, c);
      }

      // Draw battery last so it sits cleanly over the left wire
      drawBattery(ctx, leftX, midY, volts, c);
    }

    // Click the switch directly on the canvas to toggle it
    lab.on(view.el, 'pointerdown', (e) => {
      const p = view.point(e);
      if (Math.hypot(p.x - switchBox.x, p.y - switchBox.y) <= switchBox.r) {
        closed = !closed;
        swToggle.value = closed;
        updateReadouts();
        draw();
      }
    });

    updateReadouts();
    draw();

    lab.loop((dt) => {
      const s = solve();
      const speedScale = lab.reducedMotion ? 16 : 55; // px/s per amp (clamped so high currents stay smooth)
      phaseMain += dt * Math.min(s.iTot * speedScale, 260);
      phaseA += dt * Math.min(s.iA * speedScale, 260);
      phaseB += dt * Math.min(s.iB * speedScale, 260);
      draw();
    });

    view.onResize = () => draw();
  },
};
