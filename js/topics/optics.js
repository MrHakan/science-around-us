import { clamp, fmt, label, arrow } from '../kit.js';

// Lab model: geometric optics in two modes.
// 1. Bending (reflection & refraction): exact Snell's law n1 sin(θ1) = n2 sin(θ2),
//    unpolarised Fresnel reflectance for reflected-ray brightness, and total internal
//    reflection whenever n1 > n2 and θ1 exceeds arcsin(n2 / n1).
// 2. Lens: exact thin-lens equation 1/di = 1/f − 1/do with the three principal rays,
//    handling real inverted images (do > f), parallel rays at do = f, and virtual
//    magnified upright images (do < f).

const MATERIALS = {
  air:   { name: 'Air',   n: 1.00 },
  water: { name: 'Water', n: 1.33 },
  glass: { name: 'Glass', n: 1.50 },
};

const DEG = Math.PI / 180;

function fresnel(n1, n2, theta1) {
  const sinT1 = Math.sin(theta1);
  const cosT1 = Math.cos(theta1);
  const sinT2 = (n1 / n2) * sinT1;
  if (sinT2 >= 1) return 1;
  const cosT2 = Math.sqrt(Math.max(0, 1 - sinT2 * sinT2));
  const rs = (n1 * cosT1 - n2 * cosT2) / (n1 * cosT1 + n2 * cosT2);
  const rp = (n1 * cosT2 - n2 * cosT1) / (n1 * cosT2 + n2 * cosT1);
  return 0.5 * (rs * rs + rp * rp);
}

export default {
  id: 'optics',
  title: 'Mirrors, lenses and seeing',
  field: 'physics',
  simple: [
    'We see objects because light from them, or bounced off them, enters our eyes.',
    'Light bounces off mirrors at the same angle it arrives, and bends when it enters water or glass.',
    'Curved glass lenses use that bending to focus light in eyes, glasses, cameras and magnifying glasses.',
  ],
  sections: [
    {
      title: 'How light reaches your eyes',
      body: `<p>Look at a book lying on a table. You can see the page only because light from a lamp or window hits the paper, bounces off, and enters your eyes. In a pitch-black room, the book is still there, but no light reaches you.</p>
      <p>A rough page scatters light in every direction, so you can read it from any seat. A smooth mirror bounces light neatly in one direction, a process called <span class="term" data-def="The bouncing of light off a surface so the outgoing angle matches the incoming angle.">reflection</span>. The angle going out always equals the angle coming in.</p>`,
    },
    {
      title: 'Why a straw looks bent in water',
      body: `<p>Place a straw in a clear glass of water and it looks snapped at the waterline. A swimming pool also looks shallower than it really is. Both tricks happen because light slows down when it enters water or glass.</p>
      <p>When a light ray meets a new material at an angle, one side of the wave slows first and the ray turns. This bending is called <span class="term" data-def="The bending of light as it passes from one transparent material into another at a different speed.">refraction</span>. Water slows light down by a factor of about 1.33, and ordinary glass by about 1.5.</p>
      <p>Now reverse the path: send light from glass or water back toward air. When the ray meets the surface more slanted than a cutoff called the <span class="term" data-def="The largest angle, measured from the perpendicular line, at which light can still leave glass or water into air. Beyond it, all the light bounces back inside.">critical angle</span> — about 42 degrees for glass and about 49 degrees for water — no light escapes at all. Every bit reflects back inside, which is how glass optical fibres trap internet signals for thousands of kilometres.</p>`,
    },
    {
      title: 'Lenses and how your eye focuses',
      body: `<p>A curved piece of glass bends each incoming ray by a slightly different amount. A <span class="term" data-def="A lens thicker in the middle that bends parallel light rays inward to meet at a point.">converging lens</span> is thicker in the middle and pulls parallel rays together at a spot called the <span class="term" data-def="The point where parallel light rays meet after passing through a converging lens.">focus</span>.</p>
      <p>Hold a converging lens far from an object and it throws a real, upside-down picture onto a screen, just like a camera. Bring it closer than its focal distance and it acts as a magnifying glass, forming an upright, enlarged image.</p>
      <p>Your eye works the same way. Its clear front window, the cornea, does about two-thirds of the bending. A flexible inner lens fine-tunes the focus onto the retina at the back. If the focus lands slightly in front of the retina, distant things blur and a thinner-middle diverging lens fixes it; if it lands behind, a converging lens helps.</p>`,
    },
    {
      title: 'How raindrops paint a rainbow',
      body: `<p>Stand with the Sun behind you during a passing shower and a rainbow can appear. Each falling raindrop acts like a tiny glass bead. Sunlight enters the drop and bends, reflects off the back wall, and bends again as it leaves.</p>
      <p>Different colours slow down by slightly different amounts in water, so red bends a little less than violet. That spreading of colours is called <span class="term" data-def="The splitting of white light into separate colours because each colour bends by a slightly different amount.">dispersion</span>. The bright arc comes out at about 42 degrees from the point directly opposite the Sun.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Ancient scholars already knew that a mirror reflects light at equal angles, and noticed that light bends when crossing from air into water. Measuring the exact rule linking the two angles took centuries of careful tables with narrow beams of light.</p>
      <p>The clean sine rule for refraction explained not only bent straws and shallow pools, but also the exact shape lenses needed for telescopes and microscopes. Shining sunlight through a glass prism showed that white light is a mix of colours that bend by slightly different amounts, which explained why a rainbow splits into bands of colour. The 42-degree size of the arc itself had already been worked out from the sine rule and one reflection inside each raindrop.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>In the bending view, the light ray is treated as a single colour, so the slight colour splitting (dispersion) seen in prisms and rainbows does not appear. Real glass also absorbs a tiny fraction of light. In the lens view, the model uses an ideal thin lens that focuses every ray sharply to one point; real thick lenses suffer from slight blurring near their edges and bend blue light slightly more than red.</p>`,
    },
  ],
  everyday: [
    'A straw in a glass of water looks broken at the surface because light bends as it leaves the water.',
    'A swimming pool looks shallower than it really is, so always check the depth before jumping in.',
    'Fibre-optic internet cables bounce laser light along hair-thin glass threads using total internal reflection.',
    'Glasses and contact lenses add a gentle extra bend so the eye focuses sharply on the retina.',
  ],
  misconception: {
    wrong: 'A flat mirror swaps left and right.',
    right: 'A mirror swaps front and back. Raise your right hand and the reflection raises the hand on the right side too.',
  },
  relation: {
    formula: '<i>n</i><sub>1</sub> sin <i>θ</i><sub>1</sub> = <i>n</i><sub>2</sub> sin <i>θ</i><sub>2</sub>',
    meaning: 'Snell’s law links the incoming angle θ₁ in material n₁ to the bent angle θ₂ in material n₂, both measured from the perpendicular line.',
  },
  tryThis: [
    'In Bending mode, drag the incoming ray or slider to change the angle. Notice how the ray bends closer to the dashed line in glass.',
    'Set Top to Glass and Bottom to Air, then increase the angle past 42 degrees to trigger total internal reflection.',
    'Switch to Lens mode and drag the red object arrow closer to the lens. Watch the upside-down real image grow and move away.',
    'Drag the object inside the focus F. The outgoing rays spread out and form an upright, magnified virtual image.',
  ],
  predict: {
    question: 'A ray of light travels from glass into air. You tilt it more and more slanted, past 42°. What happens to the light?',
    options: ['Some always escapes, bent a little more', 'All of it reflects back into the glass', 'It passes straight out without bending'],
    answer: 1,
    check: 'Set Top material to Glass and Bottom material to Air, then drag Incoming angle past 42°.',
    explain: 'Past the critical angle of about 42°, no light leaves the glass. The Bent ray readout says none, and every bit reflects back inside, as in optical fibres.',
  },
  quiz: [
    {
      q: 'You switch off the only lamp in a windowless room and can no longer see the book on the table. Why?',
      options: ['No light bounces off the book into your eyes', 'Your eyes send out less light in the dark', 'The book soaks up the light it was holding'],
      answer: 0,
      why: 'You see a thing only when light from it, or bounced off it, enters your eyes. With the lamp off, nothing bounces off the page, so nothing reaches you.',
    },
    {
      q: 'From the edge of a swimming pool, the water looks about 1 metre deep. It is deeper. Why does it look shallower?',
      options: ['The water magnifies the tiles on the bottom', 'Light from the bottom bends as it leaves the water', 'Ripples on the surface squash the view'],
      answer: 1,
      why: 'Light from the pool floor bends at the surface as it passes into air. Your eyes trace it back along a straight line, so the floor seems higher than it really is.',
    },
    {
      q: 'Your friend reads a phone screen easily, but distant road signs look blurry. Which kind of glasses lens helps?',
      options: ['A lens thicker in the middle', 'A flat tinted lens that cuts glare', 'A lens thinner in the middle'],
      answer: 2,
      why: 'Distant things blur when the eye focuses light slightly in front of the retina. A diverging lens, thinner in the middle, spreads the light a little so the focus lands on the retina.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 3, ch. 1 — The Nature of Light', url: 'https://openstax.org/books/university-physics-volume-3/pages/1-introduction' },
    { title: 'OpenStax University Physics Vol. 3, ch. 2 — Geometric Optics and Image Formation', url: 'https://openstax.org/books/university-physics-volume-3/pages/2-introduction' },
    { title: 'National Eye Institute — How the Eyes Work', url: 'https://www.nei.nih.gov/learn-about-eye-health/healthy-vision/how-eyes-work' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 300, maxHeight: 520, label: 'Interactive ray box showing light bending at a surface and focusing through a lens' });

    let mode = 'bend';
    let topMat = 'air';
    let botMat = 'glass';
    let angleDeg = 45;
    let objDist = 22;   // cm
    let focalLen = 10;  // cm

    // Layout metrics updated during draw for hit-testing drag handles
    const geom = { cx: 300, cy: 180, rayR: 120, pxPerCm: 7, objX: 140, objTopY: 140, objBaseY: 180 };

    const modeChoice = lab.choice({
      label: 'Experiment',
      options: [
        { value: 'bend', label: 'Bending' },
        { value: 'lens', label: 'Lens' },
      ],
      value: mode,
      onChange: (v) => { mode = v; syncModeUI(); updateReadouts(); draw(); },
    });

    const topChoice = lab.choice({
      label: 'Top material',
      options: [
        { value: 'air', label: 'Air' },
        { value: 'water', label: 'Water' },
        { value: 'glass', label: 'Glass' },
      ],
      value: topMat,
      onChange: (v) => { topMat = v; updateReadouts(); draw(); },
    });

    const botChoice = lab.choice({
      label: 'Bottom material',
      options: [
        { value: 'air', label: 'Air' },
        { value: 'water', label: 'Water' },
        { value: 'glass', label: 'Glass' },
      ],
      value: botMat,
      onChange: (v) => { botMat = v; updateReadouts(); draw(); },
    });

    const angleSlider = lab.slider({
      label: 'Incoming angle',
      min: 0, max: 85, step: 1, value: angleDeg, unit: '°', digits: 0,
      hint: 'Measured from the dashed straight-on line. You can also drag the ray.',
      onInput: (v) => { angleDeg = v; updateReadouts(); draw(); },
    });

    const objSlider = lab.slider({
      label: 'Object distance',
      min: 4, max: 34, step: 0.5, value: objDist, unit: 'cm', digits: 1,
      hint: 'Drag the object arrow on the canvas or move this slider.',
      onInput: (v) => { objDist = v; updateReadouts(); draw(); },
    });

    const focalSlider = lab.slider({
      label: 'Focal length',
      min: 5, max: 15, step: 0.5, value: focalLen, unit: 'cm', digits: 1,
      onInput: (v) => { focalLen = v; updateReadouts(); draw(); },
    });

    const out = lab.readouts([
      { key: 'r1', label: 'Incoming angle' },
      { key: 'r2', label: 'Reflected angle' },
      { key: 'r3', label: 'Bent angle' },
      { key: 'r4', label: 'Critical angle' },
    ]);
    const readoutLabels = [...out.el.querySelectorAll('dt')];

    const cap = lab.caption('');

    function syncModeUI() {
      const isBend = mode === 'bend';
      topChoice.el.style.display = isBend ? '' : 'none';
      botChoice.el.style.display = isBend ? '' : 'none';
      angleSlider.el.style.display = isBend ? '' : 'none';
      objSlider.el.style.display = isBend ? 'none' : '';
      focalSlider.el.style.display = isBend ? 'none' : '';
      if (isBend) {
        readoutLabels[0].textContent = 'Incoming angle';
        readoutLabels[1].textContent = 'Reflected angle';
        readoutLabels[2].textContent = 'Bent ray';
        readoutLabels[3].textContent = 'Critical angle';
        cap.set('A light ray meets the boundary between two materials. Drag the ray source or change materials to see reflection, bending and total internal reflection.');
      } else {
        readoutLabels[0].textContent = 'Image type';
        readoutLabels[1].textContent = 'Image distance';
        readoutLabels[2].textContent = 'Image size';
        readoutLabels[3].textContent = 'Focus distance';
        cap.set('Three guide rays trace where a converging lens forms an image. Drag the red object arrow left or right across the focus point F.');
      }
    }

    function updateReadouts() {
      if (mode === 'bend') {
        const n1 = MATERIALS[topMat].n;
        const n2 = MATERIALS[botMat].n;
        const t1 = angleDeg * DEG;
        const sinT2 = (n1 / n2) * Math.sin(t1);
        out.set('r1', fmt(angleDeg, 1, '°'));
        out.set('r2', fmt(angleDeg, 1, '°'));
        if (sinT2 >= 1) {
          out.set('r3', 'None (all reflected)');
        } else {
          out.set('r3', fmt(Math.asin(sinT2) / DEG, 1, '°'));
        }
        if (n1 > n2) {
          out.set('r4', fmt(Math.asin(n2 / n1) / DEG, 1, '°'));
        } else {
          out.set('r4', 'None (slower below)');
        }
      } else {
        out.set('r4', fmt(focalLen, 1, 'cm'));
        if (Math.abs(objDist - focalLen) < 0.25) {
          out.set('r1', 'None (rays parallel)');
          out.set('r2', '∞');
          out.set('r3', '—');
        } else {
          const di = (objDist * focalLen) / (objDist - focalLen);
          const mag = -di / objDist;
          out.set('r1', di > 0 ? 'Real, upside down' : 'Virtual, upright');
          out.set('r2', fmt(Math.abs(di), 1, 'cm'));
          const absM = Math.abs(mag);
          const word = absM > 1.03 ? 'larger' : absM < 0.97 ? 'smaller' : 'same size';
          out.set('r3', `${fmt(absM, 2)}× (${word})`);
        }
      }
    }

    lab.drag(view, {
      hit(x, y) {
        if (mode === 'bend') {
          if (y <= geom.cy + 14 && x <= geom.cx + 14) return 'ray';
          return null;
        }
        // In lens mode, grab anywhere near the object arrow (generous 28 px hit radius)
        if (Math.abs(x - geom.objX) < 28 && y >= geom.objTopY - 24 && y <= geom.objBaseY + 24) {
          return 'obj';
        }
        return null;
      },
      move(item, x, y) {
        if (item === 'ray') {
          const dx = Math.max(1, geom.cx - x);
          const dy = Math.max(1, geom.cy - y);
          const deg = Math.round(clamp(Math.atan2(dx, dy) / DEG, 0, 85));
          angleSlider.set(deg);
        } else if (item === 'obj') {
          const d = clamp((geom.cx - x) / geom.pxPerCm, 4, 34);
          objSlider.set(Math.round(d * 2) / 2);
        }
      },
      keys: () => {
        if (mode === 'bend') {
          const t1 = angleDeg * DEG;
          return [{ item: 'ray', x: geom.cx - Math.sin(t1) * geom.rayR, y: geom.cy - Math.cos(t1) * geom.rayR, label: 'start of the incoming light ray' }];
        }
        return [{ item: 'obj', x: geom.objX, y: (geom.objTopY + geom.objBaseY) / 2, label: 'red object arrow (left and right)' }];
      },
    });

    view.onResize = () => draw();
    syncModeUI();
    updateReadouts();
    draw();

    function matTint(ctx, key, c) {
      if (key === 'air') return 'transparent';
      if (key === 'water') return c.dark ? 'rgba(116, 173, 232, 0.14)' : 'rgba(47, 111, 179, 0.11)';
      return c.dark ? 'rgba(134, 174, 234, 0.24)' : 'rgba(36, 87, 166, 0.17)';
    }

    function drawAngleArc(ctx, cx, cy, r, startA, endA, color, text, textR) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, startA, endA, endA < startA);
      ctx.stroke();
      const mid = (startA + endA) / 2;
      label(ctx, text, cx + Math.cos(mid) * textR, cy + Math.sin(mid) * textR + 4, {
        color, size: 11, align: 'center', weight: 600,
      });
      ctx.restore();
    }

    function draw() {
      if (mode === 'bend') drawBend();
      else drawLens();
    }

    function drawBend() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const rayR = Math.min(w * 0.42, h * 0.42);
      geom.cx = cx; geom.cy = cy; geom.rayR = rayR;

      // Top and bottom material fills
      ctx.fillStyle = matTint(ctx, topMat, c);
      ctx.fillRect(0, 0, w, cy);
      ctx.fillStyle = matTint(ctx, botMat, c);
      ctx.fillRect(0, cy, w, h - cy);

      // Boundary line
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(12, cy); ctx.lineTo(w - 12, cy); ctx.stroke();

      // Normal (straight-on perpendicular line)
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.1;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(cx, 16); ctx.lineTo(cx, h - 16); ctx.stroke();
      ctx.setLineDash([]);
      label(ctx, 'Straight-on line', cx + 7, 26, { color: c.muted, size: 11 });

      // Material labels
      const m1 = MATERIALS[topMat], m2 = MATERIALS[botMat];
      label(ctx, `${m1.name} (n = ${fmt(m1.n, 2)})`, 14, 24, { color: c.ink, size: 12, weight: 600 });
      label(ctx, `${m2.name} (n = ${fmt(m2.n, 2)})`, 14, h - 14, { color: c.ink, size: 12, weight: 600 });

      const t1 = angleDeg * DEG;
      const sinT2 = (m1.n / m2.n) * Math.sin(t1);
      const tir = sinT2 >= 1;
      const R = fresnel(m1.n, m2.n, t1);

      // Incoming ray from top-left to (cx, cy)
      const sx = cx - Math.sin(t1) * rayR;
      const sy = cy - Math.cos(t1) * rayR;
      arrow(ctx, sx, sy, cx, cy, { color: c.hot, width: 2.6, head: 9 });

      // Draggable source handle
      ctx.fillStyle = c.panel;
      ctx.strokeStyle = c.hot;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(sx, sy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Reflected ray to top-right
      const rx = cx + Math.sin(t1) * rayR;
      const ry = cy - Math.cos(t1) * rayR;
      ctx.save();
      ctx.globalAlpha = tir ? 1 : clamp(0.28 + R * 0.72, 0.3, 0.95);
      arrow(ctx, cx, cy, rx, ry, { color: tir ? c.hot : c.warn, width: tir ? 2.6 : 2.0, head: 8 });
      ctx.restore();
      const reflLabel = tir ? 'All reflected' : 'Reflected';
      const rlX = clamp(rx + (angleDeg > 55 ? -6 : 6), 54, w - 54);
      const rlY = clamp(ry - 10, 42, cy - 10);
      label(ctx, reflLabel, rlX, rlY, { color: tir ? c.hot : c.warn, size: 11, align: angleDeg > 55 ? 'right' : 'left', weight: 600 });

      // Incoming angle arc (from -pi/2 counter-clockwise to -pi/2 - t1)
      if (angleDeg >= 8) {
        const arcR = clamp(rayR * 0.34, 28, 46);
        drawAngleArc(ctx, cx, cy, arcR, -Math.PI / 2, -Math.PI / 2 - t1, c.hot, `${angleDeg}°`, arcR + 18);
        drawAngleArc(ctx, cx, cy, arcR * 0.82, -Math.PI / 2, -Math.PI / 2 + t1, tir ? c.hot : c.warn, `${angleDeg}°`, arcR + 18);
      }

      if (!tir) {
        const t2 = Math.asin(sinT2);
        const bx = cx + Math.sin(t2) * rayR;
        const by = cy + Math.cos(t2) * rayR;
        ctx.save();
        ctx.globalAlpha = clamp(1 - R * 0.8, 0.25, 1);
        arrow(ctx, cx, cy, bx, by, { color: c.accent, width: 2.6, head: 9 });
        ctx.restore();
        const deg2 = t2 / DEG;
        if (deg2 >= 8) {
          const arcR = clamp(rayR * 0.34, 28, 46);
          drawAngleArc(ctx, cx, cy, arcR, Math.PI / 2, Math.PI / 2 - t2, c.accent, `${fmt(deg2, 1)}°`, arcR + 20);
        }
        const blX = clamp(bx + 8, 60, w - 66);
        const blY = clamp(by + 4, cy + 20, h - 22);
        label(ctx, 'Bent ray', blX, blY, { color: c.accent, size: 11.5, align: bx > w - 85 ? 'right' : 'left', weight: 600 });
      } else {
        const critDeg = Math.asin(m2.n / m1.n) / DEG;
        label(ctx, 'Total internal reflection', cx, cy + 34, { color: c.hot, size: 13, align: 'center', weight: 700 });
        label(ctx, `Past critical angle (${fmt(critDeg, 1)}°) — no light enters ${m2.name.toLowerCase()}`, cx, cy + 53, {
          color: c.muted, size: 11.5, align: 'center',
        });
      }

      // Hit dot
      ctx.fillStyle = c.ink;
      ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
    }

    function drawLens() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.52;
      const pxPerCm = Math.min((w - 44) / 76, (h - 68) / 28);
      const lensH = Math.min(h * 0.72, 220);
      const hoCm = 5.2;
      const hoPx = hoCm * pxPerCm;

      geom.cx = cx; geom.cy = cy; geom.pxPerCm = pxPerCm;

      // Optical axis
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(12, cy); ctx.lineTo(w - 12, cy); ctx.stroke();

      // Converging lens shape
      const bulge = clamp(18 - focalLen * 0.65, 7, 16);
      ctx.save();
      ctx.fillStyle = c.dark ? 'rgba(134, 174, 234, 0.22)' : 'rgba(36, 87, 166, 0.13)';
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy - lensH / 2);
      ctx.quadraticCurveTo(cx + bulge, cy, cx, cy + lensH / 2);
      ctx.quadraticCurveTo(cx - bulge, cy, cx, cy - lensH / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      label(ctx, 'Converging lens', cx, cy - lensH / 2 - 8, { color: c.accent, size: 11.5, align: 'center', weight: 600 });

      // Focal points F on both sides
      const fPx = focalLen * pxPerCm;
      for (const sgn of [-1, 1]) {
        const fx = cx + sgn * fPx;
        ctx.fillStyle = c.accent;
        ctx.beginPath(); ctx.arc(fx, cy, 3.5, 0, Math.PI * 2); ctx.fill();
        label(ctx, 'F', fx, cy + 17, { color: c.accent, size: 11.5, align: 'center', weight: 700 });
      }

      // Object arrow
      const ox = cx - objDist * pxPerCm;
      const oTopY = cy - hoPx;
      geom.objX = ox; geom.objTopY = oTopY; geom.objBaseY = cy;

      // Helper to clip a ray starting at (x0, y0) in direction (dx, dy) to canvas bounds
      function traceRay(x0, y0, dx, dy, color, dash = []) {
        const len = Math.hypot(dx, dy);
        if (len < 1e-6) return;
        const ux = dx / len, uy = dy / len;
        const reach = Math.hypot(w, h);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + ux * reach, y0 + uy * reach);
        ctx.stroke();
        ctx.restore();
      }

      const parallelCase = Math.abs(objDist - focalLen) < 0.25;
      const di = parallelCase ? Infinity : (objDist * focalLen) / (objDist - focalLen);
      const mag = parallelCase ? Infinity : -di / objDist;
      const ix = parallelCase ? 0 : cx + di * pxPerCm;
      const iTopY = parallelCase ? 0 : cy - mag * hoPx;

      // Draw principal rays clipped inside canvas
      ctx.save();
      ctx.beginPath(); ctx.rect(8, 8, w - 16, h - 16); ctx.clip();

      // Ray 1: parallel to axis from object tip -> lens -> through right focus F
      ctx.strokeStyle = c.warn;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(ox, oTopY); ctx.lineTo(cx, oTopY); ctx.stroke();
      traceRay(cx, oTopY, fPx, cy - oTopY, c.warn);

      // Ray 2: straight through lens centre
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(ox, oTopY); ctx.lineTo(cx, cy); ctx.stroke();
      traceRay(cx, cy, cx - ox, cy - oTopY, c.accent);

      // Ray 3: through left focus -> hits lens -> exits parallel (only when lens intersection is on-lens)
      if (!parallelCase) {
        const slope3 = (cy - oTopY) / ((cx - fPx) - ox);
        const yAtLens3 = oTopY + slope3 * (cx - ox);
        if (Math.abs(yAtLens3 - cy) <= lensH * 0.56) {
          ctx.strokeStyle = c.good;
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(ox, oTopY); ctx.lineTo(cx, yAtLens3); ctx.stroke();
          traceRay(cx, yAtLens3, 1, 0, c.good);
          if (di < 0) {
            // Virtual backward extension
            ctx.save();
            ctx.strokeStyle = c.good;
            ctx.lineWidth = 1.2;
            ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.moveTo(cx, yAtLens3); ctx.lineTo(ix, iTopY); ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Virtual backward extensions for Rays 1 and 2 when di < 0
      if (!parallelCase && di < 0) {
        ctx.save();
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = c.warn;
        ctx.beginPath(); ctx.moveTo(cx, oTopY); ctx.lineTo(ix, iTopY); ctx.stroke();
        ctx.strokeStyle = c.accent;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ix, iTopY); ctx.stroke();
        ctx.restore();
      }

      // Draw image arrow
      if (parallelCase) {
        label(ctx, 'Object is at the focus — outgoing rays stay parallel', cx, h - 14, {
          color: c.muted, size: 11.5, align: 'center', weight: 600,
        });
      } else if (ix > 14 && ix < w - 14 && iTopY > 14 && iTopY < h - 14) {
        if (di > 0) {
          arrow(ctx, ix, cy, ix, iTopY, { color: c.accent, width: 3, head: 9 });
          label(ctx, 'Real image', clamp(ix, 50, w - 50), clamp(iTopY + 15, 22, h - 10), {
            color: c.accent, size: 11.5, align: 'center', weight: 600,
          });
        } else {
          ctx.save();
          ctx.setLineDash([5, 4]);
          arrow(ctx, ix, cy, ix, iTopY, { color: c.accent, width: 2.6, head: 9 });
          ctx.restore();
          label(ctx, 'Virtual image', clamp(ix, 54, w - 54), clamp(iTopY - 8, 20, h - 14), {
            color: c.accent, size: 11.5, align: 'center', weight: 600,
          });
        }
      } else {
        const side = di > 0 ? 'far to the right' : 'far to the left';
        label(ctx, `${di > 0 ? 'Real' : 'Virtual'} image forms ${side} (${fmt(Math.abs(di), 0, 'cm')})`, cx, h - 14, {
          color: c.accent, size: 11.5, align: 'center', weight: 600,
        });
      }
      ctx.restore();

      // Draw object arrow on top so it's always crisp and grabbable
      arrow(ctx, ox, cy, ox, oTopY, { color: c.hot, width: 3.2, head: 9 });
      ctx.fillStyle = c.panel;
      ctx.strokeStyle = c.hot;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ox, cy, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      label(ctx, 'Object', clamp(ox, 28, w - 28), oTopY - 8, { color: c.hot, size: 11.5, align: 'center', weight: 600 });
    }
  },
};
