import { clamp, fmt, label, arrow, plot } from '../kit.js';

// Lab model: 1-D finite-volume heat conduction across a skin-material contact using
// unconditional Backward Euler (tridiagonal Thomas solver) on a non-uniform grid that is fine
// near the contact (x = 0) and stretches outward so heat never hits the far wall within 10 s.
// Real material properties k (W/m·K), rho (kg/m³), c (J/kg·K) give thermal effusivity
// e = sqrt(k * rho * c) matching the textbook contact temperature T_c = (e1*T1 + e2*T2)/(e1 + e2).

const SKIN = { name: 'Skin', k: 0.37, rho: 1050, cp: 3100, T0: 33 }; // e ≈ 1097

const MATERIALS = {
  copper: { name: 'Copper', k: 400, rho: 8960, cp: 385, eNote: '~37 000' },
  steel: { name: 'Stainless steel', k: 16, rho: 7900, cp: 500, eNote: '~8 000' },
  glass: { name: 'Glass', k: 1.05, rho: 2500, cp: 840, eNote: '~1 500' },
  wood: { name: 'Pine wood', k: 0.12, rho: 500, cp: 2000, eNote: '~350' },
  foam: { name: 'Polystyrene foam', k: 0.035, rho: 30, cp: 1400, eNote: '~40' },
};

const effusivity = (m) => Math.sqrt(m.k * m.rho * m.cp);

// Build a symmetric stretched 1-D grid: N_SIDE cells in skin (x < 0) and N_SIDE in block (x > 0).
const N_SIDE = 44;
const N_TOT = N_SIDE * 2;

function buildGrid() {
  const dx = new Float64Array(N_TOT);
  const x = new Float64Array(N_TOT);
  let width = 0.00006; // 0.06 mm right at the contact
  const ratio = 1.12;
  let pos = 0;
  for (let i = 0; i < N_SIDE; i++) {
    dx[N_SIDE + i] = width;
    x[N_SIDE + i] = pos + width / 2;
    dx[N_SIDE - 1 - i] = width;
    x[N_SIDE - 1 - i] = -(pos + width / 2);
    pos += width;
    width *= ratio;
  }
  return { dx, x };
}

export default {
  id: 'heat',
  title: 'How heat moves',
  field: 'physics',
  simple: [
    'Heat is energy flowing from a warmer object to a cooler one until both reach the same temperature.',
    'It travels in three ways: by direct touch, by moving air or water, and as invisible light.',
    'Metals pull heat out of your skin fast, which is why a metal spoon feels colder than a wooden one.',
  ],
  sections: [
    {
      title: 'Heat always flows from warm to cool',
      body: `<p>Leave a mug of hot tea on the table and it cools down. Leave a cold drink beside it and it warms up. Both end up at room temperature.</p>
      <p><span class="term" data-def="A measure of how fast, on average, the particles in something are moving.">Temperature</span> measures how fast the particles inside something are jiggling. <span class="term" data-def="Thermal energy flowing from a warmer place to a cooler one because of a temperature difference.">Heat</span> is energy on the move because one place is warmer than another. Left alone, heat always flows from hot to cold, never the other way round.</p>
      <p>Different materials also take different amounts of energy to warm up. Water has a very high <span class="term" data-def="The energy needed to raise the temperature of one kilogram of a substance by one degree Celsius.">specific heat</span>, about 4 184 joules per kilogram per degree. Because the sea warms and cools slowly, coastal towns have milder summers and winters than places far inland.</p>`,
    },
    {
      title: 'Three ways heat travels',
      body: `<p>Put a metal spoon in hot soup and the handle soon warms up. Fast particles at the hot end bump into their neighbours, passing energy down the spoon. This is <span class="term" data-def="Heat moving through a material by direct contact as particles knock into their neighbours.">conduction</span>. Metals conduct well: copper conducts roughly two thousand times better than wood, and over ten thousand times better than still air.</p>
      <p>Hold your hand above a warm radiator and you feel rising warm air. When air or water warms, it expands, becomes less dense and rises while cooler fluid sinks to replace it. This circulating flow is <span class="term" data-def="Heat carried along by a moving liquid or gas as warmer fluid rises and cooler fluid sinks.">convection</span>. It drives boiling pots, home radiators and cool sea breezes.</p>
      <p>Now step into winter sunlight. Space between the Sun and Earth is empty, so conduction and convection cannot cross it. Instead, energy arrives as <span class="term" data-def="Energy carried by light, often invisible infrared, that needs no air or material to cross.">radiation</span> — visible light plus invisible infrared light. Every warm object gives off infrared, and hotter objects radiate much more.</p>`,
    },
    {
      title: 'Why metal feels colder than wood',
      body: `<p>Touch a metal spoon and a wooden spoon sitting in the same room. Both are at the exact same room temperature, around 20 °C. Yet the metal feels much colder.</p>
      <p>Your skin sits near 33 °C, so heat leaves your fingers whenever you touch either spoon. Wood conducts heat poorly, so the thin surface layer of wood warms up quickly to near 30 °C. Heat flow slows to a trickle and the wood feels mild.</p>
      <p>Copper or steel pulls heat away from the surface faster than your skin can supply it. Your skin surface drops straight toward 20 °C, and your nerves read that rapid heat loss as cold. At 60 °C the same rule flips: metal pours heat into your skin fast and burns, while wood feels far gentler.</p>
      <p>Good insulators work by trapping pockets of still air, which conducts very poorly. Wool jumpers, down jackets, polystyrene foam and double-glazed windows all rely on trapped air. A vacuum flask goes further: empty space between its glass walls stops conduction and convection, while silvered surfaces reflect radiation back.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Until the mid-1800s, many scientists imagined heat as an invisible weightless fluid called caloric that flowed into warm objects. In 1798, Benjamin Thompson noticed that boring out brass cannon barrels produced endless heat as long as horses kept turning the drill, showing that motion itself could generate heat.</p>
      <p>In the 1840s, James Prescott Joule measured the exact link between mechanical work and temperature rise by churning water with falling weights. Soon after, physicists showed that heat is the random motion of particles, and Josef Stefan and Ludwig Boltzmann found that radiated power rises as the fourth power of absolute temperature.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab models one-dimensional conduction between flat skin and a thick block of uniform material. Real fingers are curved, have warm blood flowing beneath the surface, and trap a tiny layer of air and moisture at the contact. The model also leaves out convection and radiation, which play only a tiny role during a brief ten-second touch.</p>`,
    },
  ],
  everyday: [
    'A tile bathroom floor feels chilly under bare feet while a cotton bathmat beside it feels warm, even at the same room temperature.',
    'A down jacket keeps you warm not by making heat, but by trapping still air that slows conduction and convection.',
    'A wooden bench in a hot sauna feels comfortable to sit on, while a metal nail in the same bench would burn.',
    'You feel warmth on your face from a campfire across a yard even when the air around you is chilly — that is infrared radiation.',
  ],
  misconception: {
    wrong: 'Metal objects in a room are colder than wooden ones, or cold flows out of them into your hand.',
    right: 'Both are at the same room temperature. Heat always flows from warmer to cooler; metal pulls heat out of your skin much faster than wood does.',
  },
  relation: {
    formula: '<i>Q</i> = <i>m</i><i>c</i>Δ<i>T</i>',
    meaning: 'The heat energy Q needed to warm a mass m by a temperature change ΔT depends on its specific heat c. At a touch boundary, contact temperature is set by each side’s thermal effusivity e = √(kρc).',
  },
  tryThis: [
    'Watch copper at 20 °C: the contact temperature plunges straight to about 20.4 °C as heat rushes out of your skin.',
    'Switch the material to “Pine wood” at the same 20 °C. The contact stays near 30 °C and feels mild.',
    'Slide the block temperature up to 55 °C on copper, then switch to wood: heat now flows into your skin, far faster from copper.',
    'Set the block to 33 °C (matching skin temperature). Heat flow drops to zero for every material.',
  ],
  predict: {
    question: 'A copper block and a wooden block both start at 20 °C. You touch each one. What will the lab show at your skin?',
    options: ['Cold flows out of the copper into your skin', 'Heat leaves your skin much faster into the copper', 'Both pull heat from your skin at the same rate'],
    answer: 1,
    check: 'Keep the block at 20 °C and switch between Copper and Pine wood. Watch the arrows and “Heat flow at surface”.',
    explain: 'The arrows always point out of your skin: heat flows from warm to cool, and no “cold” flows in. Copper pulls heat out far faster, so the contact drops to about 20 °C. With wood it stays near 30 °C.',
  },
  quiz: [
    {
      q: 'You stand near a campfire on a cold night. Your face feels hot, though the air around you is chilly. How does the heat reach you?',
      options: ['By convection, carried by warm air', 'By radiation, as invisible infrared light', 'By conduction, through the ground'],
      answer: 1,
      why: 'Hot air from a fire mostly rises upward rather than drifting toward you. The warmth on your face arrives as infrared radiation, which needs no air to carry it, like sunlight crossing empty space.',
    },
    {
      q: 'A down jacket keeps you warm on a winter walk. How does it do that?',
      options: ['Its feathers give off a little heat of their own', 'It stops the cold from getting into your body', 'It traps still air that slows heat leaving your body'],
      answer: 2,
      why: 'A jacket makes no heat. Still air trapped between the feathers conducts heat very poorly, so your body’s own heat leaves much more slowly. There is no “cold” to keep out, only heat to keep in.',
    },
    {
      q: 'Coastal towns often have milder summers and winters than towns far inland. Why?',
      options: ['The sea warms and cools slowly, evening out the temperature', 'Towns by the sea get less sunshine because of clouds', 'Salty sea air holds heat better than dry inland air'],
      answer: 0,
      why: 'Water has a very high specific heat: it takes a lot of energy to warm up or cool down. So the sea stays fairly cool in summer and mild in winter, and so does the air near the coast.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 2, ch. 1 — Temperature and Heat', url: 'https://openstax.org/books/university-physics-volume-2/pages/1-introduction' },
    { title: 'NASA Earth Observatory — Climate and Earth’s Energy Budget', url: 'https://earthobservatory.nasa.gov/features/EnergyBalance' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 290, maxHeight: 540, label: 'Touch test showing 1-D heat conduction between skin at 33 °C and a chosen material block' });

    const { dx, x } = buildGrid();
    const T = new Float64Array(N_TOT);
    const aDiag = new Float64Array(N_TOT);
    const bDiag = new Float64Array(N_TOT);
    const cDiag = new Float64Array(N_TOT);
    const rhs = new Float64Array(N_TOT);

    let matKey = 'copper';
    let blockT = 20;
    let simTime = 0;
    let playing = true;
    const history = []; // [t, Tc]

    function contactFormula() {
      const m = MATERIALS[matKey];
      const e1 = effusivity(SKIN);
      const e2 = effusivity(m);
      return (e1 * SKIN.T0 + e2 * blockT) / (e1 + e2);
    }

    function stepConduction(dt) {
      const m = MATERIALS[matKey];
      // Interface conductance G_i between cell i and i+1: 1 / (dx_i/(2k_i) + dx_{i+1}/(2k_{i+1}))
      for (let i = 0; i < N_TOT; i++) {
        const matI = i < N_SIDE ? SKIN : m;
        const cap = matI.rho * matI.cp * dx[i];
        let gL = 0, gR = 0;
        if (i > 0) {
          const matL = i - 1 < N_SIDE ? SKIN : m;
          gL = 1 / (dx[i - 1] / (2 * matL.k) + dx[i] / (2 * matI.k));
        }
        if (i < N_TOT - 1) {
          const matR = i + 1 < N_SIDE ? SKIN : m;
          gR = 1 / (dx[i] / (2 * matI.k) + dx[i + 1] / (2 * matR.k));
        }
        aDiag[i] = -dt * gL / cap;
        cDiag[i] = -dt * gR / cap;
        bDiag[i] = 1 + dt * (gL + gR) / cap;
        rhs[i] = T[i];
      }
      // Fix far outer boundaries at initial temperatures (bulk body / bulk block)
      aDiag[0] = 0; bDiag[0] = 1; cDiag[0] = 0; rhs[0] = SKIN.T0;
      aDiag[N_TOT - 1] = 0; bDiag[N_TOT - 1] = 1; cDiag[N_TOT - 1] = 0; rhs[N_TOT - 1] = blockT;

      // Thomas algorithm
      for (let i = 1; i < N_TOT; i++) {
        const w = aDiag[i] / bDiag[i - 1];
        bDiag[i] -= w * cDiag[i - 1];
        rhs[i] -= w * rhs[i - 1];
      }
      T[N_TOT - 1] = rhs[N_TOT - 1] / bDiag[N_TOT - 1];
      for (let i = N_TOT - 2; i >= 0; i--) {
        T[i] = (rhs[i] - cDiag[i] * T[i + 1]) / bDiag[i];
      }
    }

    function interfaceStats() {
      const m = MATERIALS[matKey];
      const rL = dx[N_SIDE - 1] / (2 * SKIN.k);
      const rR = dx[N_SIDE] / (2 * m.k);
      const T1 = T[N_SIDE - 1];
      const T2 = T[N_SIDE];
      // Exact harmonic interface temperature and heat flux (positive = skin -> block)
      const flux = (T1 - T2) / (rL + rR);
      const Tc = T1 - flux * rL;
      return { Tc, flux };
    }

    function resetTouch(preAdvance = 0.2) {
      for (let i = 0; i < N_SIDE; i++) T[i] = SKIN.T0;
      for (let i = N_SIDE; i < N_TOT; i++) T[i] = blockT;
      simTime = 0;
      history.length = 0;
      history.push([0, SKIN.T0]);
      // Pre-step briefly so the initial frame immediately shows the curve and contact drop.
      const sub = 0.02;
      const steps = Math.round(preAdvance / sub);
      for (let s = 0; s < steps; s++) {
        stepConduction(sub);
        simTime += sub;
        const { Tc } = interfaceStats();
        history.push([simTime, Tc]);
      }
      updateReadouts();
    }

    function feelLabel(Tc, flux) {
      if (Math.abs(flux) < 40) return 'Neutral (same temp)';
      if (Tc < 22) return 'Very cold';
      if (Tc < 27) return 'Cool';
      if (Tc < 31.5) return 'Slightly cool';
      if (Tc <= 35) return 'Mild';
      if (Tc < 42) return 'Warm';
      if (Tc < 50) return 'Hot';
      return 'Burning hot';
    }

    lab.choice({
      label: 'Material you touch',
      options: [
        { value: 'copper', label: 'Copper' },
        { value: 'steel', label: 'Steel' },
        { value: 'glass', label: 'Glass' },
        { value: 'wood', label: 'Pine wood' },
        { value: 'foam', label: 'Foam' },
      ],
      value: matKey,
      onChange: (v) => { matKey = v; resetTouch(0.25); draw(); },
    });

    lab.slider({
      label: 'Block temperature',
      min: 0,
      max: 60,
      step: 1,
      value: blockT,
      unit: '°C',
      digits: 0,
      hint: 'Skin starts at 33 °C. Room temperature is about 20 °C.',
      onInput: (v) => { blockT = v; resetTouch(0.25); draw(); },
    });

    const [touchBtn, pauseBtn] = lab.buttons([
      { label: 'Touch again', kind: 'primary', onClick: () => { resetTouch(0.05); playing = true; pauseBtn.textContent = 'Pause'; draw(); } },
      { label: 'Pause', onClick: () => { playing = !playing; pauseBtn.textContent = playing ? 'Pause' : 'Resume'; } },
    ]);
    void touchBtn;

    const out = lab.readouts([
      { key: 'tc', label: 'Contact temperature' },
      { key: 'feel', label: 'How it feels' },
      { key: 'flux', label: 'Heat flow at surface' },
      { key: 'k', label: 'Conductivity (k)' },
    ]);

    lab.caption('Left: skin starting at 33 °C. Right: material block. Arrows show heat flowing from warmer to cooler.');

    function updateReadouts() {
      const m = MATERIALS[matKey];
      const { Tc, flux } = interfaceStats();
      out.set('tc', fmt(Tc, 1, '°C'));
      out.set('feel', feelLabel(Tc, flux));
      const absF = Math.abs(flux);
      const dir = Math.abs(flux) < 10 ? '' : flux > 0 ? ' out of skin' : ' into skin';
      const fluxStr = absF >= 1000 ? `${fmt(absF / 1000, 1, 'kW/m²')}${dir}` : `${fmt(absF, 0, 'W/m²')}${dir}`;
      out.set('flux', fluxStr);
      out.set('k', `${m.k >= 10 ? fmt(m.k, 0) : fmt(m.k, 2)} W/m·K`);
    }

    function tempColor(temp, c) {
      // Smooth blend between cold (0 °C), neutral (30 °C) and hot (60 °C) using theme tokens
      const t = clamp(temp / 60, 0, 1);
      // Parse hex or rgb from c.cold / c.hot / c.panel
      const rgb = (hex) => {
        const h = hex.replace('#', '');
        if (h.length === 6) return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
        const m = hex.match(/\d+/g);
        return m ? [+m[0], +m[1], +m[2]] : [128, 128, 128];
      };
      const cold = rgb(c.cold), mid = rgb(c.panel), hot = rgb(c.hot);
      const mix = (a, b, f) => [
        Math.round(a[0] + (b[0] - a[0]) * f),
        Math.round(a[1] + (b[1] - a[1]) * f),
        Math.round(a[2] + (b[2] - a[2]) * f),
      ];
      const col = t < 0.5 ? mix(cold, mid, t * 2) : mix(mid, hot, (t - 0.5) * 2);
      return `rgb(${col[0]},${col[1]},${col[2]})`;
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const narrow = w < 450;
      const m = MATERIALS[matKey];
      const { Tc, flux } = interfaceStats();

      // Top panel: visual slab of skin (left) touching block (right), covering -8 mm to +8 mm
      const pad = 16;
      const slabX = pad;
      const slabY = 26;
      const slabW = w - pad * 2;
      const slabH = Math.round(h * (narrow ? 0.3 : 0.32));
      const midX = slabX + slabW / 2;
      const spanM = 0.008; // ±8 mm shown visually

      label(ctx, 'Skin (starts at 33 °C)', slabX, slabY - 8, { color: c.muted, size: 12, weight: 600 });
      label(ctx, `${m.name} (starts at ${fmt(blockT, 0, '°C')})`, slabX + slabW, slabY - 8, { color: c.muted, size: 12, align: 'right', weight: 600 });

      // Draw temperature-shaded vertical slices across [-8 mm, +8 mm]
      const cols = Math.min(160, Math.round(slabW / 2));
      for (let i = 0; i < cols; i++) {
        const fx = (i + 0.5) / cols;
        const xm = (fx - 0.5) * 2 * spanM;
        // Find nearest cell temperature
        let bestIdx = 0, bestD = Infinity;
        for (let j = 0; j < N_TOT; j++) {
          const d = Math.abs(x[j] - xm);
          if (d < bestD) { bestD = d; bestIdx = j; }
        }
        ctx.fillStyle = tempColor(T[bestIdx], c);
        const sx = slabX + (i / cols) * slabW;
        const sw = slabW / cols + 1;
        ctx.fillRect(sx, slabY, sw, slabH);
      }

      // Subtle hatch on material side to distinguish it visually from skin
      ctx.save();
      ctx.beginPath(); ctx.rect(midX, slabY, slabW / 2, slabH); ctx.clip();
      ctx.strokeStyle = c.ink;
      ctx.globalAlpha = 0.06;
      ctx.lineWidth = 1;
      for (let d = -slabH; d < slabW / 2 + slabH; d += 12) {
        ctx.beginPath(); ctx.moveTo(midX + d, slabY); ctx.lineTo(midX + d - slabH, slabY + slabH); ctx.stroke();
      }
      ctx.restore();

      // Slab border & contact seam
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1.2;
      ctx.strokeRect(slabX + 0.5, slabY + 0.5, slabW - 1, slabH - 1);
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(midX, slabY); ctx.lineTo(midX, slabY + slabH); ctx.stroke();
      ctx.setLineDash([]);

      // Heat flow arrows across the contact (length/count reflects log-scaled heat flux)
      const absF = Math.abs(flux);
      if (absF > 20) {
        const dir = flux > 0 ? 1 : -1;
        const strength = clamp(Math.log10(absF / 20) / 3.5, 0.2, 1);
        const nArrows = strength > 0.72 ? 3 : strength > 0.42 ? 2 : 1;
        const arrLen = (narrow ? 30 : 48) * (0.48 + 0.52 * strength);
        for (let k = 0; k < nArrows; k++) {
          const ay = slabY + (slabH - 26) * ((k + 1) / (nArrows + 1));
          const x1 = midX - dir * arrLen * 0.5;
          const x2 = midX + dir * arrLen * 0.5;
          // Crisp paper halo so arrows stay legible over both hot red and cold blue slabs
          arrow(ctx, x1, ay, x2, ay, { color: c.panel, width: 4.8, head: 10 });
          arrow(ctx, x1, ay, x2, ay, { color: c.ink, width: 2.2, head: 8 });
        }
      } else {
        label(ctx, 'No heat flow', midX, slabY + slabH / 2 - 4, { color: c.ink, size: 12, align: 'center', weight: 600 });
      }

      // Contact badge
      const badgeText = `Contact: ${fmt(Tc, 1, '°C')}`;
      ctx.fillStyle = c.panel;
      ctx.strokeStyle = c.rule;
      const bw = 114, bh = 22;
      ctx.beginPath();
      ctx.roundRect(midX - bw / 2, slabY + slabH - bh - 6, bw, bh, 5);
      ctx.fill(); ctx.stroke();
      label(ctx, badgeText, midX, slabY + slabH - 13, { color: c.ink, size: 11.5, align: 'center', font: 'mono', weight: 600 });

      // Bottom charts
      const chartTop = slabY + slabH + 26;
      const chartH = Math.max(85, h - chartTop - 28);

      // Left (or full-width on narrow): temperature profile T(x) from -8 mm to +8 mm
      const profileW = narrow ? w - pad - 42 : Math.round((w - pad * 2 - 42 - 36) * 0.58);
      const profileX = 42;
      const profPts = [];
      for (let j = 0; j < N_TOT; j++) {
        const mm = x[j] * 1000;
        if (mm >= -8 && mm <= 8) profPts.push([mm, T[j]]);
      }

      label(ctx, 'Temperature across the contact', profileX, chartTop - 8, { color: c.ink, size: 12, weight: 600 });
      const { mx, my } = plot(ctx, {
        x: profileX, y: chartTop, w: profileW, h: chartH,
        xmin: -8, xmax: 8, ymin: 0, ymax: 60,
        xlabel: 'Distance from contact (mm)',
        ylabel: '°C',
        c, grid: 3,
        series: [
          { data: [[-8, SKIN.T0], [0, SKIN.T0], [0, blockT], [8, blockT]], color: c.faint, width: 1, dash: [3, 3] },
          { data: profPts, color: c.accent, width: 2.3 },
        ],
      });

      // Y-axis ticks (0, 20, 40, 60)
      for (const tv of [0, 20, 40, 60]) {
        label(ctx, `${tv}°`, profileX - 6, my(tv) + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      }
      // Vertical contact line + live contact dot
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(mx(0), chartTop); ctx.lineTo(mx(0), chartTop + chartH); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = c.hot;
      ctx.beginPath(); ctx.arc(mx(0), my(Tc), 4.2, 0, TAU); ctx.fill();
      label(ctx, '−8', mx(-8), chartTop + chartH + 13, { color: c.muted, size: 11, align: 'left', font: 'mono' });
      label(ctx, '0', mx(0), chartTop + chartH + 13, { color: c.ink, size: 11, align: 'center', font: 'mono' });

      // Right chart (when desktop/tablet): Contact temperature vs time (0–10 s)
      if (!narrow) {
        const rightX = profileX + profileW + 44;
        const rightW = w - rightX - pad;
        const tcTheory = contactFormula();
        label(ctx, `Contact temp over time (${fmt(simTime, 1, 's')})`, rightX, chartTop - 8, { color: c.ink, size: 12, weight: 600 });
        const tr = plot(ctx, {
          x: rightX, y: chartTop, w: rightW, h: chartH,
          xmin: 0, xmax: 10, ymin: 0, ymax: 60,
          xlabel: 'Time (s)',
          ylabel: '°C',
          c, grid: 3,
          series: [
            { data: [[0, tcTheory], [10, tcTheory]], color: c.faint, width: 1.2, dash: [4, 4] },
            { data: history, color: c.hot, width: 2.2 },
          ],
        });
        for (const tv of [0, 30, 60]) {
          label(ctx, `${tv}°`, rightX - 6, tr.my(tv) + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
        }
        label(ctx, '0 s', rightX, chartTop + chartH + 13, { color: c.muted, size: 11, font: 'mono' });
        label(ctx, `theory ${fmt(tcTheory, 1, '°C')}`, rightX + rightW - 2, tr.my(tcTheory) - 5, {
          color: c.muted, size: 11, align: 'right', font: 'mono',
        });
      }
    }

    const TAU = Math.PI * 2;
    resetTouch(0.3);

    let frameCount = 0;
    lab.loop((dt) => {
      if (playing && simTime < 10) {
        const stepDt = Math.min(dt, 0.04);
        stepConduction(stepDt);
        simTime = Math.min(10, simTime + stepDt);
        const { Tc } = interfaceStats();
        if (history.length < 300) history.push([simTime, Tc]);
        if (frameCount++ % 4 === 0 || simTime >= 10) updateReadouts();
      }
      draw();
    });

    view.onResize = () => draw();
  },
};
