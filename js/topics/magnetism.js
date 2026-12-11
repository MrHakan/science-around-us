import { clamp, fmt, label, arrow, TAU } from '../kit.js';

// Lab model:
// Permanent bar magnets and an electromagnet coil modelled as finite physical dipoles
// (two poles +m at N and -m at S separated by 2L), giving exact 3-D-in-plane field
// B(r) = k * m * [ (r - r_N)/|r - r_N|^3 - (r - r_S)/|r - r_S|^3 ].
// Streamlines are traced with 2nd-order Runge-Kutta from seed points around the poles.
// Five draggable compasses align smoothly with local B; one probe compass reports live B in mT.
// Modes: 'single' (bar magnet), 'pair' (two magnets showing attraction/repulsion), 'coil' (electromagnet).

const HALF_LEN = 38; // px half-length between N and S poles of a bar magnet
const BAR_W = 92;
const BAR_H = 28;
const SOFT2 = 220; // softening (px^2) to keep field finite inside the bar

export default {
  id: 'magnetism',
  title: 'Magnets and magnetic fields',
  field: 'physics',
  simple: [
    'Every magnet has a north pole and a south pole; opposite poles pull together while matching poles push apart.',
    'A magnet surrounds itself with an invisible magnetic field created by moving electric charges and spinning electrons.',
    'Earth acts like a giant magnet whose field guides compasses and shields us from particles from the Sun.',
  ],
  sections: [
    {
      title: 'Poles always come in pairs',
      body: `<p>Hold two fridge magnets close and you feel them snap together or shove apart through empty air. Every magnet has two ends, called its <span class="term" data-def="One of the two ends of a magnet — north or south — where its magnetic pull is strongest.">poles</span>: a north pole and a south pole. Opposite poles attract each other, while two north poles or two south poles repel.</p>
      <p>Snap a bar magnet cleanly in half and you do not end up with a lone north pole. Instead, you get two smaller magnets, each with its own north and south pole. As far as we know, magnetic poles always come in pairs.</p>`,
    },
    {
      title: 'The invisible field around a magnet',
      body: `<p>A magnet pushes or pulls another magnet without touching it because it fills the space around it with a <span class="term" data-def="The invisible region around a magnet or electric current where magnetic forces act on compasses and other magnets.">magnetic field</span>. Sprinkle iron filings near a bar magnet and they line up in curved loops showing the field’s shape.</p>
      <p>Scientists draw those loops as field lines pointing out of the north pole and curving back into the south pole. Where the lines pack tightly near the poles, the field is strong. Where they spread wide apart, the field is weak. A tiny compass needle lines up straight along the field line at its spot.</p>`,
    },
    {
      title: 'Where magnetism comes from',
      body: `<p>All magnetism comes from moving electric charges. Send an electric current through a coil of wire and the coil behaves like a bar magnet — an <span class="term" data-def="A magnet made by passing electric current through a coil of wire; its field switches off when the current stops.">electromagnet</span>. Turn up the current and the field grows stronger. Reverse the current and the north and south poles swap places.</p>
      <p>Permanent magnets work by a tiny version of the same idea. Electrons inside atoms behave like microscopic spinning magnets. In most materials their directions cancel out, but in iron, nickel and cobalt whole neighbourhoods of atoms can line up together and stay locked in step.</p>
      <p>Magnetic fields vary hugely in strength. Earth’s field at the ground is gentle, about 25 to 65 microteslas. A fridge magnet is roughly a hundred times stronger at about 5 milliteslas, while a hospital MRI scanner reaches 1.5 to 3 teslas — tens of thousands of times stronger than Earth’s field.</p>`,
    },
    {
      title: 'Earth is a giant magnet',
      body: `<p>A compass needle swings to point north because Earth itself generates a vast magnetic field. Deep underground, swirling currents of molten iron in Earth’s outer core act like a giant natural electromagnet, a process called the <span class="term" data-def="The motion of molten iron in Earth's outer core that generates our planet's magnetic field.">geodynamo</span>.</p>
      <p>Opposite poles attract, so the north end of your compass needle points toward the Arctic because the magnetic pole up there is actually a magnetic south pole. Earth’s magnetic poles wander by tens of kilometres each year, and over millions of years the whole field has flipped completely many times, leaving magnetic stripes frozen into seafloor rock. High above us, this field deflects much of the stream of charged particles from the Sun and funnels some toward the poles, where they light up the sky as auroras.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>People used lodestones — naturally magnetised iron ore — for navigation more than a thousand years ago. In 1600, William Gilbert argued that Earth itself is a giant magnet, explaining why compass needles dip downward near the poles.</p>
      <p>The link to electricity arrived in 1820, when Hans Christian Ørsted noticed an electric current in a wire deflecting a nearby compass needle during a lecture. Soon after, André-Marie Ampère showed that coils carrying current attract and repel like bar magnets, and Michael Faraday introduced the picture of magnetic field lines filling space.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab shows a flat slice through a three-dimensional magnetic field and models each magnet or coil as a simple pair of poles. Real bar magnets have fields inside the metal as well as outside, real electromagnets often wrap wire around an iron core that boosts the field hundreds of times, and Earth’s gentle background field is omitted so you can see the magnet’s own pattern clearly.</p>`,
    },
  ],
  everyday: [
    'A hiking compass aligns with Earth’s magnetic field to show direction even in thick fog.',
    'Scrapyard cranes lift heavy steel cars with huge electromagnets that drop the load the moment the current switches off.',
    'Doorbell chimes, loudspeakers and electric motors all push coils and magnets against each other to make motion.',
    'Hospital MRI scanners use powerful superconducting electromagnets to image soft tissues inside the body without X-rays.',
  ],
  misconception: {
    wrong: 'A compass needle points toward Earth’s Arctic north because like magnetic poles attract each other.',
    right: 'Opposite poles attract. The north end of a compass needle points toward the Arctic because Earth’s northern magnetic pole is magnetically a south pole.',
  },
  relation: {
    formula: '<i>B</i> = <i>μ</i><sub>0</sub><i>I</i> / (2<i>π</i><i>r</i>)',
    meaning: 'At distance r from a long straight wire carrying electric current I, the magnetic field strength B is proportional to the current and falls off with distance. μ₀ is the magnetic constant (4π × 10⁻⁷ T·m/A).',
  },
  tryThis: [
    'Drag any compass needle around the bar magnet and watch its red north tip trace the loop from N back to S.',
    'Turn the “Magnet angle” slider to spin the bar magnet; every compass needle swings smoothly to follow the field.',
    'Switch Setup to “Two magnets” and click “Flip poles” to swap between attraction and repulsion.',
    'Switch to “Electromagnet” and slide the coil current through zero to negative: the field disappears at 0 A and flips poles.',
  ],
  predict: {
    question: 'You drag a compass right up to the blue S end of the bar magnet. Which end of the needle will point at the magnet?',
    options: ['The red north tip', 'The blue south tail', 'Neither: a compass always points north'],
    answer: 0,
    check: 'Drag any compass next to the blue S end of the magnet and see which colour of the needle faces it.',
    explain: 'The red north tip points at the south pole, because opposite poles attract. Real compasses work the same way: the magnetic pole near the Arctic is a magnetic south pole, so it pulls the north tip.',
  },
  quiz: [
    {
      q: 'You snap a bar magnet cleanly in half. What do you end up with?',
      options: ['One north piece and one south piece', 'Two smaller magnets, each with N and S', 'Two plain pieces of metal with no pull'],
      answer: 1,
      why: 'Magnetic poles always come in pairs. Each half becomes a complete smaller magnet with its own north and south pole, so you never get a lone north pole.',
    },
    {
      q: 'A scrapyard crane lifts a car with an electromagnet. Why does the car drop when the operator switches it off?',
      options: ['With no current, the magnetic field disappears', 'The switch swaps the poles and pushes the car off', 'The car becomes a magnet and repels the crane'],
      answer: 0,
      why: 'An electromagnet’s field comes from the current in its coil. Stop the current and the field vanishes. Swapping the poles would not help, because plain steel is pulled toward either pole.',
    },
    {
      q: 'A hiker’s compass points north almost anywhere on Earth. What makes Earth’s magnetic field?',
      options: ['A giant bar of magnetised iron at the centre', 'Magnetic rocks buried near the North Pole', 'Swirling molten iron deep in Earth’s outer core'],
      answer: 2,
      why: 'Swirling molten iron in the outer core acts like a giant natural electromagnet, called the geodynamo. Because that molten iron keeps moving, the magnetic poles wander by tens of kilometres each year.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 2, ch. 11 — Magnetic Forces and Fields', url: 'https://openstax.org/books/university-physics-volume-2/pages/11-introduction' },
    { title: 'OpenStax University Physics Vol. 2, ch. 12 — Sources of Magnetic Fields', url: 'https://openstax.org/books/university-physics-volume-2/pages/12-introduction' },
    { title: 'British Geological Survey — Earth’s magnetic field', url: 'https://geomag.bgs.ac.uk/education/earthmag.html' },
    { title: 'NOAA NCEI — Wandering of the Geomagnetic Poles', url: 'https://www.ncei.noaa.gov/products/wandering-geomagnetic-poles' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 280, maxHeight: 520, label: 'Interactive bar magnet, electromagnet and draggable compass needles showing magnetic field lines' });

    let setup = 'single'; // 'single' | 'pair' | 'coil'
    let angleDeg = 0;
    let currentA = 3.0;
    let showLines = true;
    let secondFlipped = false;

    // Positions stored in normalized [0..1] coordinates so resizing keeps layout balanced
    let mag1 = { nx: 0.5, ny: 0.5 };
    let mag2 = { nx: 0.72, ny: 0.5 };
    const compasses = [
      { nx: 0.5, ny: 0.2, ang: 0, probe: true },
      { nx: 0.22, ny: 0.34, ang: 0, probe: false },
      { nx: 0.78, ny: 0.34, ang: 0, probe: false },
      { nx: 0.24, ny: 0.76, ang: 0, probe: false },
      { nx: 0.76, ny: 0.76, ang: 0, probe: false },
    ];

    function resetPositions() {
      angleDeg = 0;
      angleSlider.value = 0;
      currentA = 3.0;
      currentSlider.value = 3.0;
      secondFlipped = false;
      if (setup === 'pair') {
        mag1 = { nx: 0.32, ny: 0.5 };
        mag2 = { nx: 0.68, ny: 0.5 };
      } else {
        mag1 = { nx: 0.5, ny: 0.5 };
        mag2 = { nx: 0.72, ny: 0.5 };
      }
      const defs = [
        [0.5, 0.2], [0.2, 0.3], [0.8, 0.3], [0.22, 0.78], [0.78, 0.78],
      ];
      compasses.forEach((cp, i) => { cp.nx = defs[i][0]; cp.ny = defs[i][1]; });
      snapCompasses();
    }

    lab.choice({
      label: 'Setup',
      options: [
        { value: 'single', label: 'Bar magnet' },
        { value: 'pair', label: 'Two magnets' },
        { value: 'coil', label: 'Electromagnet' },
      ],
      value: setup,
      onChange: (v) => {
        setup = v;
        if (setup === 'pair') {
          mag1 = { nx: 0.32, ny: 0.5 };
          mag2 = { nx: 0.68, ny: 0.5 };
        } else {
          mag1 = { nx: 0.5, ny: 0.5 };
        }
        syncControls();
        snapCompasses();
        draw();
      },
    });

    const angleSlider = lab.slider({
      label: 'Magnet angle',
      min: 0,
      max: 360,
      step: 5,
      value: angleDeg,
      unit: '°',
      digits: 0,
      onInput: (v) => { angleDeg = v; draw(); },
    });

    const currentSlider = lab.slider({
      label: 'Coil current',
      min: -5,
      max: 5,
      step: 0.5,
      value: currentA,
      unit: 'A',
      digits: 1,
      hint: 'Positive puts north on the right; negative flips the poles.',
      onInput: (v) => { currentA = v; draw(); },
    });

    lab.toggle({
      label: 'Show field lines',
      value: showLines,
      onChange: (v) => { showLines = v; draw(); },
    });

    lab.buttons([
      {
        label: 'Flip poles',
        onClick: () => {
          if (setup === 'pair') secondFlipped = !secondFlipped;
          else if (setup === 'coil') currentSlider.set(-currentA || -3);
          else angleSlider.set((angleDeg + 180) % 360);
          draw();
        },
      },
      {
        label: 'Reset',
        onClick: () => { resetPositions(); draw(); },
      },
    ]);

    const out = lab.readouts([
      { key: 'probeB', label: 'Field at highlighted compass' },
      { key: 'probeAng', label: 'Needle direction' },
      { key: 'extra', label: 'Interaction' },
    ]);

    const cap = lab.caption('Drag the magnet or any compass needle. Field lines point out of north (red) and into south (blue).');

    function syncControls() {
      const isCoil = setup === 'coil';
      angleSlider.el.style.display = isCoil ? 'none' : '';
      currentSlider.el.style.display = isCoil ? '' : 'none';
      const dts = out.el.querySelectorAll('dt');
      if (setup === 'pair') {
        dts[2].textContent = 'Between magnets';
        cap.set('Drag either magnet or any compass. Opposite poles pull together; matching poles push apart.');
      } else if (setup === 'coil') {
        dts[2].textContent = 'Coil status';
        cap.set('Electric current through the wire coil creates a magnetic field. Reverse the current to swap north and south.');
      } else {
        dts[2].textContent = 'Typical strength';
        cap.set('Drag the magnet or any compass needle. Field lines point out of north (red) and into south (blue).');
      }
    }

    // Active magnets in pixel coordinates
    function getMagnets(w, h) {
      const scale = clamp(Math.min(w, h) / 420, 0.72, 1.15);
      const hl = HALF_LEN * scale;
      if (setup === 'coil') {
        const strength = currentA / 3.0; // calibrated: 3 A ~ 1.0 unit (~3 mT nearby)
        return [{
          id: 'm1', x: mag1.nx * w, y: mag1.ny * h, ang: 0, hl,
          m: strength, isCoil: true, scale,
        }];
      }
      const list = [{
        id: 'm1', x: mag1.nx * w, y: mag1.ny * h, ang: (angleDeg * Math.PI) / 180, hl,
        m: 1.0, isCoil: false, scale,
      }];
      if (setup === 'pair') {
        list.push({
          id: 'm2', x: mag2.nx * w, y: mag2.ny * h, ang: secondFlipped ? Math.PI : 0, hl,
          m: 1.0, isCoil: false, scale,
        });
      }
      return list;
    }

    function polesOf(mag) {
      const c = Math.cos(mag.ang), s = Math.sin(mag.ang);
      return {
        nx: mag.x + c * mag.hl, ny: mag.y + s * mag.hl,
        sx: mag.x - c * mag.hl, sy: mag.y - s * mag.hl,
      };
    }

    // Field vector in mT at (px, py)
    function fieldAt(px, py, mags) {
      let bx = 0, by = 0;
      const K = 1.8e5; // yields ~5 mT near a bar magnet face (matching fridge magnet in brief)
      for (const mag of mags) {
        if (Math.abs(mag.m) < 1e-4) continue;
        const p = polesOf(mag);
        const dxN = px - p.nx, dyN = py - p.ny;
        const rN3 = Math.pow(dxN * dxN + dyN * dyN + SOFT2, 1.5);
        const dxS = px - p.sx, dyS = py - p.sy;
        const rS3 = Math.pow(dxS * dxS + dyS * dyS + SOFT2, 1.5);
        bx += K * mag.m * (dxN / rN3 - dxS / rS3);
        by += K * mag.m * (dyN / rN3 - dyS / rS3);
      }
      return { bx, by, mag: Math.hypot(bx, by) };
    }

    // Force on magnet 2 from magnet 1 (for attraction/repulsion arrow in 'pair' mode)
    function pairForce(m1, m2) {
      const p1 = polesOf(m1), p2 = polesOf(m2);
      const poles1 = [[p1.nx, p1.ny, m1.m], [p1.sx, p1.sy, -m1.m]];
      const poles2 = [[p2.nx, p2.ny, m2.m], [p2.sx, p2.sy, -m2.m]];
      let fx = 0, fy = 0;
      for (const [x1, y1, q1] of poles1) {
        for (const [x2, y2, q2] of poles2) {
          const dx = x2 - x1, dy = y2 - y1;
          const r3 = Math.pow(dx * dx + dy * dy + 500, 1.5);
          // Like poles repel (+q1*q2 along r2-r1), unlike attract
          fx += (q1 * q2 * dx) / r3;
          fy += (q1 * q2 * dy) / r3;
        }
      }
      // Dot with vector from m1 to m2: > 0 means repelling, < 0 means attracting
      const rx = m2.x - m1.x, ry = m2.y - m1.y;
      const dot = fx * rx + fy * ry;
      return { fx, fy, attracting: dot < 0 };
    }

    function snapCompasses() {
      const { w, h } = view;
      if (!w || !h) return;
      const mags = getMagnets(w, h);
      for (const cp of compasses) {
        const f = fieldAt(cp.nx * w, cp.ny * h, mags);
        if (f.mag > 0.01) cp.ang = Math.atan2(f.by, f.bx);
      }
    }

    function traceFieldLine(sx, sy, dir, mags, w, h) {
      const pts = [[sx, sy]];
      let x = sx, y = sy;
      const step = 6;
      const maxSteps = 120;
      for (let i = 0; i < maxSteps; i++) {
        const f1 = fieldAt(x, y, mags);
        if (f1.mag < 1e-4) break;
        const ux1 = (dir * f1.bx) / f1.mag;
        const uy1 = (dir * f1.by) / f1.mag;
        const mx = x + ux1 * step * 0.5;
        const my = y + uy1 * step * 0.5;
        const f2 = fieldAt(mx, my, mags);
        if (f2.mag < 1e-4) break;
        const ux2 = (dir * f2.bx) / f2.mag;
        const uy2 = (dir * f2.by) / f2.mag;
        x += ux2 * step;
        y += uy2 * step;
        pts.push([x, y]);
        if (x < -20 || x > w + 20 || y < -20 || y > h + 20) break;
        // Stop cleanly upon entering any opposite pole core
        let hitPole = false;
        for (const mag of mags) {
          const p = polesOf(mag);
          const tx = dir > 0 ? (mag.m >= 0 ? p.sx : p.nx) : (mag.m >= 0 ? p.nx : p.sx);
          const ty = dir > 0 ? (mag.m >= 0 ? p.sy : p.ny) : (mag.m >= 0 ? p.ny : p.sy);
          if (Math.hypot(x - tx, y - ty) < 12) { hitPole = true; break; }
        }
        if (hitPole) break;
      }
      return pts;
    }

    function drawFieldLines(ctx, mags, w, h, c) {
      const anyActive = mags.some((m) => Math.abs(m.m) > 0.05);
      if (!anyActive) return;

      ctx.save();
      ctx.lineWidth = 1.25;
      for (const mag of mags) {
        if (Math.abs(mag.m) < 0.05) continue;
        const p = polesOf(mag);
        const posX = mag.m >= 0 ? p.nx : p.sx;
        const posY = mag.m >= 0 ? p.ny : p.sy;
        const negX = mag.m >= 0 ? p.sx : p.nx;
        const negY = mag.m >= 0 ? p.sy : p.ny;
        const strength = clamp(Math.abs(mag.m), 0.2, 1.7);
        const nSeeds = setup === 'coil'
          ? Math.max(4, Math.round(6 + Math.abs(currentA) * 1.6))
          : 10;

        ctx.strokeStyle = c.accent;
        ctx.fillStyle = c.accent;
        ctx.globalAlpha = clamp(0.28 + 0.34 * strength, 0.28, 0.72);

        const seedR = 14 * mag.scale;
        for (let k = 0; k < nSeeds; k++) {
          const a = mag.ang + ((k + 0.5) / nSeeds) * TAU;
          const sx = posX + Math.cos(a) * seedR;
          const sy = posY + Math.sin(a) * seedR;
          const pts = traceFieldLine(sx, sy, 1, mags, w, h);
          if (pts.length < 4) continue;
          ctx.beginPath();
          pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
          ctx.stroke();

          // Small directional arrowhead at ~45% along the line
          const mid = Math.floor(pts.length * 0.45);
          if (mid > 1 && mid < pts.length - 1) {
            const [x1, y1] = pts[mid - 1];
            const [x2, y2] = pts[mid + 1];
            const ang = Math.atan2(y2 - y1, x2 - x1);
            const ah = 5.5;
            ctx.beginPath();
            ctx.moveTo(x2, y2);
            ctx.lineTo(x2 - Math.cos(ang - 0.5) * ah, y2 - Math.sin(ang - 0.5) * ah);
            ctx.lineTo(x2 - Math.cos(ang + 0.5) * ah, y2 - Math.sin(ang + 0.5) * ah);
            ctx.closePath();
            ctx.fill();
          }
        }

        // Also trace incoming lines into the south pole for open exterior lines
        for (let k = 0; k < 4; k++) {
          const a = mag.ang + Math.PI + ((k - 1.5) * 0.45);
          const sx = negX + Math.cos(a) * seedR;
          const sy = negY + Math.sin(a) * seedR;
          const pts = traceFieldLine(sx, sy, -1, mags, w, h);
          // Only draw if it escaped the screen (closed loops were already drawn from N)
          const last = pts[pts.length - 1];
          if (pts.length > 8 && (last[0] < 0 || last[0] > w || last[1] < 0 || last[1] > h)) {
            ctx.beginPath();
            pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    }

    function drawBarMagnet(ctx, mag, c) {
      const bw = BAR_W * mag.scale;
      const bh = BAR_H * mag.scale;
      ctx.save();
      ctx.translate(mag.x, mag.y);
      ctx.rotate(mag.ang);

      // South half (left, cold blue) and North half (right, hot red)
      ctx.fillStyle = c.cold;
      ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw / 2 + 1, bh, [5, 0, 0, 5]); ctx.fill();
      ctx.fillStyle = c.hot;
      ctx.beginPath(); ctx.roundRect(0, -bh / 2, bw / 2, bh, [0, 5, 5, 0]); ctx.fill();

      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 5); ctx.stroke();

      label(ctx, 'S', -bw * 0.25, 5, { color: c.panel, size: 13, align: 'center', weight: 700 });
      label(ctx, 'N', bw * 0.25, 5, { color: c.panel, size: 13, align: 'center', weight: 700 });
      ctx.restore();
    }

    function drawCoil(ctx, mag, c) {
      const bw = BAR_W * 1.15 * mag.scale;
      const bh = BAR_H * 1.45 * mag.scale;
      ctx.save();
      ctx.translate(mag.x, mag.y);

      // Soft iron core cylinder
      ctx.fillStyle = c.rule;
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(-bw / 2, -bh * 0.36, bw, bh * 0.72, 4); ctx.fill(); ctx.stroke();

      // Copper wire turns wrapped around the core
      const turns = 7;
      ctx.strokeStyle = c.chemistry; // warm copper tone from palette
      ctx.lineWidth = 3.2;
      for (let i = 0; i < turns; i++) {
        const tx = -bw * 0.4 + (i / (turns - 1)) * bw * 0.8;
        ctx.beginPath();
        ctx.ellipse(tx, 0, 4.5, bh * 0.48, 0, -Math.PI * 0.55, Math.PI * 0.55);
        ctx.stroke();
      }
      // Lead wires going down slightly
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.4, bh * 0.48); ctx.lineTo(-bw * 0.4, bh * 0.78);
      ctx.moveTo(bw * 0.4, bh * 0.48); ctx.lineTo(bw * 0.4, bh * 0.78);
      ctx.stroke();

      if (Math.abs(currentA) >= 0.2) {
        const nRight = currentA > 0;
        label(ctx, nRight ? 'S' : 'N', -bw * 0.58, 5, { color: nRight ? c.cold : c.hot, size: 14, align: 'center', weight: 700 });
        label(ctx, nRight ? 'N' : 'S', bw * 0.58, 5, { color: nRight ? c.hot : c.cold, size: 14, align: 'center', weight: 700 });
      }
      label(ctx, `Coil: ${fmt(currentA, 1, 'A')}`, 0, bh * 0.98, { color: c.ink, size: 12, align: 'center', font: 'mono', weight: 600 });
      ctx.restore();
    }

    function drawCompass(ctx, cp, w, h, c) {
      const cx = cp.nx * w;
      const cy = cp.ny * h;
      const r = cp.probe ? 17 : 14;

      ctx.save();
      ctx.translate(cx, cy);
      // Outer housing
      ctx.fillStyle = c.panel;
      ctx.strokeStyle = cp.probe ? c.accent : c.muted;
      ctx.lineWidth = cp.probe ? 2.2 : 1.3;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke();

      // Needle pointing along cp.ang
      ctx.rotate(cp.ang);
      const nl = r - 3.5;
      const nw = 3.8;
      // Red north tip (+x)
      ctx.fillStyle = c.hot;
      ctx.beginPath(); ctx.moveTo(nl, 0); ctx.lineTo(0, -nw); ctx.lineTo(0, nw); ctx.closePath(); ctx.fill();
      // Muted/blue south tail (-x)
      ctx.fillStyle = c.cold;
      ctx.beginPath(); ctx.moveTo(-nl, 0); ctx.lineTo(0, -nw); ctx.lineTo(0, nw); ctx.closePath(); ctx.fill();
      // Centre pivot
      ctx.fillStyle = c.ink;
      ctx.beginPath(); ctx.arc(0, 0, 2, 0, TAU); ctx.fill();
      ctx.restore();

      if (cp.probe) {
        label(ctx, 'Probe', cx, cy - r - 5, { color: c.accent, size: 11, align: 'center', weight: 600 });
      }
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const mags = getMagnets(w, h);

      if (showLines) drawFieldLines(ctx, mags, w, h, c);

      // Draw magnets or coil
      for (const mag of mags) {
        if (mag.isCoil) drawCoil(ctx, mag, c);
        else drawBarMagnet(ctx, mag, c);
      }

      // Attraction / repulsion indicator in two-magnet mode
      let interactionText = 'Fridge magnet ~5 mT';
      if (setup === 'pair' && mags.length === 2) {
        const pf = pairForce(mags[0], mags[1]);
        const midX = (mags[0].x + mags[1].x) / 2;
        const midY = (mags[0].y + mags[1].y) / 2 - 44;
        const col = pf.attracting ? c.good : c.bad;
        const dir = pf.attracting ? 1 : -1;
        arrow(ctx, mags[0].x, mags[0].y - 30, mags[0].x + dir * 24, mags[0].y - 30, { color: col, width: 2.2, head: 7 });
        arrow(ctx, mags[1].x, mags[1].y - 30, mags[1].x - dir * 24, mags[1].y - 30, { color: col, width: 2.2, head: 7 });
        label(ctx, pf.attracting ? 'Attracting (opposite poles)' : 'Repelling (like poles)', midX, clamp(midY, 22, h - 20), {
          color: col, size: 12, align: 'center', weight: 600,
        });
        interactionText = pf.attracting ? 'Attracting' : 'Repelling';
      } else if (setup === 'coil') {
        interactionText = Math.abs(currentA) < 0.05 ? 'Off (0 A — no field)' : currentA > 0 ? 'On (north on right)' : 'On (north on left)';
      }

      // Draw compasses
      for (const cp of compasses) drawCompass(ctx, cp, w, h, c);

      // Update readouts from highlighted probe compass
      const probe = compasses[0];
      const pf = fieldAt(probe.nx * w, probe.ny * h, mags);
      const bText = pf.mag < 0.005 ? '0.00 mT' : pf.mag < 0.1 ? `${fmt(pf.mag * 1000, 0, 'µT')}` : fmt(pf.mag, 2, 'mT');
      const deg = ((Math.round((probe.ang * 180) / Math.PI) % 360) + 360) % 360;
      out.set('probeB', bText);
      out.set('probeAng', pf.mag < 0.005 ? 'No field' : `${deg}°`);
      out.set('extra', interactionText);

      // Subtle legend top-left
      const title = setup === 'single' ? 'Bar magnet & compasses' : setup === 'pair' ? 'Two bar magnets' : 'Electromagnet coil';
      label(ctx, title, 14, 20, { color: c.muted, size: 12, weight: 600 });
    }

    // Dragging: compasses first, then magnets
    lab.drag(view, {
      hit(x, y) {
        const { w, h } = view;
        for (const cp of compasses) {
          if (Math.hypot(x - cp.nx * w, y - cp.ny * h) <= 24) return { kind: 'compass', obj: cp };
        }
        const mags = getMagnets(w, h);
        for (const mag of mags) {
          if (Math.hypot(x - mag.x, y - mag.y) <= Math.max(36, BAR_W * 0.55 * mag.scale)) {
            return { kind: 'mag', id: mag.id };
          }
        }
        return null;
      },
      move(item, x, y) {
        const { w, h } = view;
        const nx = clamp(x / w, 0.07, 0.93);
        const ny = clamp(y / h, 0.1, 0.9);
        if (item.kind === 'compass') {
          item.obj.nx = nx;
          item.obj.ny = ny;
        } else if (item.id === 'm1') {
          mag1.nx = nx; mag1.ny = ny;
        } else if (item.id === 'm2') {
          mag2.nx = nx; mag2.ny = ny;
        }
        draw();
      },
      keys() {
        const { w, h } = view;
        const list = compasses.map((cp, i) => ({
          item: { kind: 'compass', obj: cp },
          x: cp.nx * w,
          y: cp.ny * h,
          label: cp.probe ? 'probe compass' : `compass ${i + 1}`,
        }));
        for (const mag of getMagnets(w, h)) {
          const name = mag.isCoil ? 'electromagnet coil' : setup === 'pair' ? (mag.id === 'm1' ? 'first magnet' : 'second magnet') : 'bar magnet';
          list.push({ item: { kind: 'mag', id: mag.id }, x: mag.x, y: mag.y, label: name });
        }
        return list;
      },
    });

    syncControls();
    snapCompasses();
    draw();

    lab.loop((dt) => {
      const { w, h } = view;
      const mags = getMagnets(w, h);
      let moved = false;
      for (const cp of compasses) {
        const f = fieldAt(cp.nx * w, cp.ny * h, mags);
        if (f.mag < 0.005) continue;
        const target = Math.atan2(f.by, f.bx);
        let diff = ((target - cp.ang + Math.PI * 3) % TAU) - Math.PI;
        if (Math.abs(diff) > 0.003) {
          cp.ang += lab.reducedMotion ? diff : diff * clamp(dt * 14, 0, 1);
          moved = true;
        }
      }
      if (moved) draw();
    });

    view.onResize = () => { snapCompasses(); draw(); };
  },
};
