import { clamp, lerp, fmt, label, arrow, TAU } from '../kit.js';

// Lab model: double circulation (heart, lungs, body muscles).
// Cardiac output CO = HR * SV / 1000 (L/min). Arterial blood carries ~200 mL O2/L;
// muscles can extract up to ~75% of carried O2 (usable supply ≈ 150 mL O2/L * CO).
// Exercise level 0..10 maps from resting demand (~250 mL/min) up to hard sprinting (~3300 mL/min).

const EXERCISE_LABELS = [
  'Rest', 'Sitting', 'Easy walk', 'Brisk walk', 'Fast walk',
  'Light jog', 'Steady run', 'Fast run', 'Hard run', 'Near sprint', 'Sprint',
];

function o2NeededMl(ex) {
  // Smooth physiological curve: 250 mL/min at rest -> ~3300 mL/min at full sprint.
  return 250 + 245 * ex + 6 * ex * ex;
}

function breathsPerMin(ex, deficit) {
  const base = 14 + ex * 2.8 + (deficit > 0 ? Math.min(10, deficit / 180) : 0);
  return Math.round(clamp(base, 12, 52));
}

function matchedHeart(ex) {
  // Healthy adult response: HR rises from ~70 to ~185 bpm, SV rises from ~70 to ~120 mL.
  const hr = Math.round(clamp(70 + ex * 11.5, 45, 190));
  const sv = Math.round(clamp(70 + 50 * (1 - Math.exp(-ex * 0.35)), 40, 130));
  return { hr, sv };
}

function polyLength(pts) {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  return total;
}

function samplePoly(pts, frac) {
  const f = ((frac % 1) + 1) % 1;
  const total = polyLength(pts);
  let target = f * total;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (target <= seg || i === pts.length - 1) {
      const t = seg > 0 ? clamp(target / seg, 0, 1) : 0;
      const x = lerp(pts[i - 1][0], pts[i][0], t);
      const y = lerp(pts[i - 1][1], pts[i][1], t);
      const a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
      return { x, y, a };
    }
    target -= seg;
  }
  return { x: pts[0][0], y: pts[0][1], a: 0 };
}

function strokePoly(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export default {
  id: 'circulation',
  title: 'Heart, blood and breathing',
  field: 'biology',
  simple: [
    'Your heart, blood and lungs work together to carry oxygen and food to every cell and clear away waste.',
    'The heart is two pumps side by side: one sends blood to the lungs for oxygen, the other sends it round your body.',
    'When you run or climb stairs, your heart beats faster and you breathe harder to keep your working muscles supplied.',
  ],
  sections: [
    {
      title: 'Two pumps working side by side',
      body: `<p>Press two fingers against the side of your neck and you feel a steady thump. Every beat pushes blood through two loops that meet inside your chest.</p>
      <p>Your heart is really two pumps sitting side by side. The right side pushes oxygen-poor blood a short distance to your lungs. The left side takes oxygen-rich blood back from the lungs and pumps it through your whole body, from your brain down to your toes.</p>
      <p>Blood leaves the heart through thick-walled tubes called <span class="term" data-def="Strong blood vessels that carry blood away from the heart under high pressure.">arteries</span> and returns through wider vessels called <span class="term" data-def="Blood vessels with one-way valves that carry blood back toward the heart.">veins</span>. Between them lies a dense web of tiny vessels called <span class="term" data-def="Microscopic blood vessels, thinner than a human hair, where oxygen, nutrients and waste pass in and out of tissues.">capillaries</span>, each thinner than a human hair. Their thin walls let oxygen and food pass into cells while waste moves out.</p>`,
    },
    {
      title: 'How lungs load oxygen into blood',
      body: `<p>Breathe out on a cold window and you see warm, damp air leave your lungs. Every breath pulls fresh air down branching airways into hundreds of millions of tiny air sacs called <span class="term" data-def="Hundreds of millions of tiny, thin-walled air sacs in the lungs where oxygen enters the blood and carbon dioxide leaves.">alveoli</span>.</p>
      <p>Spread flat, all those tiny air sacs would cover tens of square metres — roughly the floor of a small flat. That huge, thin surface lets oxygen slip quickly into the capillaries wrapped around each sac.</p>
      <p>Inside red blood cells, oxygen binds to an iron-rich protein called <span class="term" data-def="The iron-containing red protein in red blood cells that picks up oxygen in the lungs and releases it to body tissues.">haemoglobin</span>, turning the blood bright red. At the same time, waste carbon dioxide leaves the blood to be breathed out. The air you breathe in is about 21 percent oxygen; the air you breathe out still has about 16 percent oxygen and about 4 percent carbon dioxide.</p>`,
    },
    {
      title: 'Why your heart speeds up when you run',
      body: `<p>Sprint for a bus and within seconds your chest is pounding and your breath comes fast. Working muscles burn more food for energy, so they need much more oxygen and produce much more carbon dioxide.</p>
      <p>At rest, an adult heart beats about 60 to 100 times a minute and pumps about 70 millilitres with each beat. That comes to about 5 litres every minute — roughly your entire blood supply circling your body once a minute — while you take about 12 to 20 breaths a minute.</p>
      <p>During hard exercise, your heart both beats faster and squeezes out more blood per beat, multiplying the flow several times over. Meanwhile, rising carbon dioxide in your blood is the main signal that tells your brain to make you breathe faster and deeper.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>For over a thousand years, doctors followed the ancient idea that the liver constantly made fresh blood and that tissues soaked it up like fuel. In 1628 the English physician William Harvey overturned that view in his book <em>De Motu Cordis</em>.</p>
      <p>Harvey estimated how much blood the heart pushes with every beat and multiplied by the beats in an hour. The total was far more than a person eats or drinks in a day, so the same blood had to be travelling round in a closed loop. By tying a band round a volunteer’s arm and pressing on the bulging veins, he also showed that one-way valves let blood flow only back toward the heart. Harvey predicted tiny connections must link arteries to veins; thirty years later, Marcello Malpighi saw capillaries through a microscope.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab draws one simplified loop for the whole body, whereas real circulation splits into parallel routes for the brain, kidneys, gut, skin and muscles. Your body narrows or widens tiny arteries to send extra blood where it is needed most — to your gut after a meal, or to your legs during a run.</p>
      <p>The model also leaves out blood pressure, the four one-way heart valves that snap shut to make the heartbeat sound, and the way muscles switch briefly to oxygen-free energy pathways when demand runs ahead of supply.</p>`,
    },
  ],
  everyday: [
    'Feeling your pulse in your wrist counts the pressure wave each time the left side of your heart squeezes.',
    'Holding your breath gets uncomfortable quickly because carbon dioxide builds up in your blood, not because oxygen has run out.',
    'Standing up too fast can make you briefly dizzy while your heart and blood vessels adjust pressure to keep blood reaching your brain.',
    'Flushed cheeks after a brisk walk happen as tiny vessels near your skin widen to carry extra heat away.',
  ],
  misconception: {
    wrong: 'Blood in your veins is blue until it touches air.',
    right: 'Blood is always red — bright scarlet when full of oxygen and dark crimson when it has given some up. Veins look bluish because of how light passes through skin and tissue.',
  },
  relation: {
    formula: 'Cardiac output = <i>HR</i> × <i>SV</i>',
    meaning: 'Cardiac output (blood pumped per minute) equals heart rate HR (beats per minute) times stroke volume SV (blood pumped per beat). At rest, about 70 beats/min × 70 mL ≈ 4.9 L/min.',
  },
  tryThis: [
    'Slide Exercise level up to 6 (Steady run) without moving the other sliders. Watch the muscle panel warn that oxygen demand has overtaken supply.',
    'Now drag Heart rate and Blood per beat up until oxygen supply beats oxygen needed, and watch the blood cells speed round the loop.',
    'Click Match heart to exercise at different exercise levels to see how a healthy heart raises both speed and squeeze size together.',
    'Look at the red blood cells entering and leaving the lungs: they turn bright red after picking up oxygen and darken after feeding the muscles.',
  ],
  predict: {
    question: 'You start a steady run, but your heart rate and blood per beat stay the same. Breathing speeds up. Do the muscles get enough oxygen?',
    options: ['Yes: faster breathing alone keeps them supplied', 'No: they run short until the heart pumps more blood', 'Yes: working muscles need less oxygen once warm'],
    answer: 1,
    check: 'Slide Exercise level to 6 (Steady run) without moving the other sliders, then read Muscle supply and the oxygen bar.',
    explain: 'Breathing speeds up, but blood must carry the oxygen to the muscles. With the same heart rate and blood per beat, supply falls behind demand. Raise both, or click “Match heart to exercise”.',
  },
  quiz: [
    {
      q: 'Blood coming back from your toes enters the right side of your heart. Where does that side pump it next?',
      options: ['Straight back out round the body', 'To the lungs, to pick up oxygen', 'To the liver, to be cleaned and refilled'],
      answer: 1,
      why: 'Your heart is two pumps side by side. The right side sends oxygen-poor blood a short way to the lungs. The left side then pumps the oxygen-rich blood from the lungs round your whole body.',
    },
    {
      q: 'Compared with the air you breathe in, what does the air you breathe out contain?',
      options: ['Still about 16 percent oxygen, and more carbon dioxide', 'Only carbon dioxide, with no oxygen left', 'The same mix of gases, just warmer and damper'],
      answer: 0,
      why: 'Your lungs take only part of the oxygen. Air breathed in is about 21 percent oxygen; air breathed out still has about 16 percent oxygen and about 4 percent carbon dioxide.',
    },
    {
      q: 'You hold your breath, and after a while the urge to breathe becomes very strong. What mainly causes that urge?',
      options: ['Your blood running completely out of oxygen', 'Your lungs slowly shrinking as air leaks out', 'Carbon dioxide building up in your blood'],
      answer: 2,
      why: 'Rising carbon dioxide in your blood is the main signal that tells your brain to breathe. It builds up quickly while you hold your breath, well before your blood runs short of oxygen.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 40 — The Circulatory System', url: 'https://openstax.org/books/biology-2e/pages/40-introduction' },
    { title: 'OpenStax Biology 2e, ch. 39 — The Respiratory System', url: 'https://openstax.org/books/biology-2e/pages/39-introduction' },
    { title: 'NHLBI — How the Heart Works', url: 'https://www.nhlbi.nih.gov/health/heart' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 330,
      maxHeight: 520,
      label: 'Double circulation diagram showing the heart pumping blood to the lungs for oxygen and round the body to muscles',
    });

    let exercise = 2; // Start at Easy walk so contrast between oxygen-rich and darker venous blood is clear right away
    let hr = 88;
    let sv = 86;
    let beatPhase = 0;
    let breathPhase = 0;
    let flowPhase = 0;

    const CELL_COUNT = 26;

    const sEx = lab.slider({
      label: 'Exercise level',
      min: 0, max: 10, step: 1, value: exercise,
      format: (v) => `${v} · ${EXERCISE_LABELS[v]}`,
      hint: 'Higher activity raises oxygen demand and speeds up breathing.',
      onInput: (v) => { exercise = v; updateReadouts(); draw(); },
    });

    const sHr = lab.slider({
      label: 'Heart rate',
      min: 45, max: 190, step: 1, value: hr, unit: 'beats/min', digits: 0,
      hint: 'Resting adult: about 60–100 beats per minute.',
      onInput: (v) => { hr = v; updateReadouts(); draw(); },
    });

    const sSv = lab.slider({
      label: 'Blood per beat',
      min: 40, max: 130, step: 1, value: sv, unit: 'mL', digits: 0,
      hint: 'Stroke volume: about 70 mL at rest, rising during exercise.',
      onInput: (v) => { sv = v; updateReadouts(); draw(); },
    });

    lab.buttons([
      {
        label: 'Match heart to exercise',
        kind: 'primary',
        onClick: () => {
          const m = matchedHeart(exercise);
          sHr.set(m.hr);
          sSv.set(m.sv);
        },
      },
      {
        label: 'Rest',
        onClick: () => {
          sEx.set(0);
          sHr.set(70);
          sSv.set(70);
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'co', label: 'Cardiac output' },
      { key: 'sup', label: 'Usable O₂ delivered' },
      { key: 'need', label: 'O₂ needed' },
      { key: 'breath', label: 'Breathing rate' },
      { key: 'state', label: 'Muscle supply' },
    ]);

    lab.caption('Bright red blood leaves the lungs full of oxygen; darker red blood returns after feeding the muscles. Blood is always red, never blue.');

    function metrics() {
      const co = (hr * sv) / 1000; // L/min
      const usableSupply = co * 150; // mL O2/min (75% max extraction of 200 mL/L)
      const needed = o2NeededMl(exercise);
      const deficit = Math.max(0, needed - usableSupply);
      const extraction = clamp(needed / Math.max(co * 200, 1), 0.15, 0.85);
      const venousSat = clamp(0.98 - extraction, 0.15, 0.82);
      const breaths = breathsPerMin(exercise, deficit);
      return { co, usableSupply, needed, deficit, venousSat, breaths };
    }

    function updateReadouts() {
      const m = metrics();
      out.set('co', fmt(m.co, 1, 'L/min'));
      out.set('sup', `${Math.round(m.usableSupply)}\u2009mL/min`);
      out.set('need', `${Math.round(m.needed)}\u2009mL/min`);
      out.set('breath', `${m.breaths}\u2009/min`);
      out.set('state', m.deficit > 15 ? 'Short of oxygen' : 'Well supplied');
    }

    updateReadouts();
    view.onResize = () => draw();

    lab.loop((dt) => {
      const m = metrics();
      const motion = lab.reducedMotion ? 0.25 : 1;
      beatPhase = (beatPhase + dt * (hr / 60) * motion) % 1;
      breathPhase = (breathPhase + dt * (m.breaths / 60) * motion) % 1;
      // Flow speed scales smoothly with cardiac output (5 L/min ≈ 0.085 loops/s).
      const loopSpeed = clamp(0.03 + m.co * 0.011, 0.04, 0.34) * motion;
      flowPhase = (flowPhase + dt * loopSpeed) % 1;
      draw();
    });

    function bloodColor(sat, dark) {
      // Always red: bright scarlet at high O2 (sat ~0.98), deep crimson at low O2 (sat ~0.2).
      const t = clamp((sat - 0.18) / 0.8, 0, 1);
      if (dark) {
        const r = Math.round(lerp(138, 240, t));
        const g = Math.round(lerp(42, 86, t));
        const b = Math.round(lerp(56, 68, t));
        return `rgb(${r},${g},${b})`;
      }
      const r = Math.round(lerp(122, 214, t));
      const g = Math.round(lerp(24, 46, t));
      const b = Math.round(lerp(42, 36, t));
      return `rgb(${r},${g},${b})`;
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const m = metrics();
      const compact = w < 440;
      const pad = compact ? 10 : 16;

      // Reserve bottom strip for the clean oxygen supply vs demand meter.
      const meterH = 44;
      const diagH = h - meterH - pad * 1.5;
      const cx = w * 0.5;

      // Vertical centres for Lungs (top), Heart (middle), Body muscles (bottom).
      const lungY = pad + diagH * 0.15;
      const heartY = pad + diagH * 0.51;
      const bodyY = pad + diagH * 0.86;

      const lungW = clamp(w * 0.32, 118, 195);
      const lungH = clamp(diagH * 0.21, 52, 76);
      const heartW = clamp(w * 0.25, 102, 152);
      const heartH = clamp(diagH * 0.23, 56, 82);
      const bodyW = clamp(w * 0.42, 150, 250);
      const bodyH = clamp(diagH * 0.21, 54, 74);

      // Horizontal loop span: left side carries oxygen-poor blood, right side carries oxygen-rich blood.
      const leftX = clamp(cx - w * (compact ? 0.38 : 0.34), pad + 18, cx - heartW * 0.72);
      const rightX = w - leftX;

      // Build the two closed-loop segments forming the figure-8 path:
      // 1) Pulmonary artery: Right pump (left half of heart) -> left-top -> Lungs (dark red)
      const rPumpX = cx - heartW * 0.24;
      const lPumpX = cx + heartW * 0.24;

      const toLungs = [
        [rPumpX, heartY - heartH * 0.45],
        [rPumpX, lerp(heartY, lungY, 0.58)],
        [leftX, lerp(heartY, lungY, 0.58)],
        [leftX, lungY],
        [cx - lungW * 0.48, lungY],
      ];

      // 2) Across lungs (gas exchange: dark -> bright red)
      const throughLungs = [
        [cx - lungW * 0.48, lungY],
        [cx + lungW * 0.48, lungY],
      ];

      // 3) Pulmonary vein: Lungs -> right-top -> Left pump (bright red)
      const fromLungs = [
        [cx + lungW * 0.48, lungY],
        [rightX, lungY],
        [rightX, lerp(heartY, lungY, 0.58)],
        [lPumpX, lerp(heartY, lungY, 0.58)],
        [lPumpX, heartY - heartH * 0.45],
      ];

      // 4) Systemic artery (aorta): Left pump -> right-bottom -> Body muscles (bright red)
      const toBody = [
        [lPumpX, heartY + heartH * 0.45],
        [lPumpX, lerp(heartY, bodyY, 0.52)],
        [rightX, lerp(heartY, bodyY, 0.52)],
        [rightX, bodyY],
        [cx + bodyW * 0.48, bodyY],
      ];

      // 5) Across body capillaries (O2 delivery: bright -> darker red)
      const throughBody = [
        [cx + bodyW * 0.48, bodyY],
        [cx - bodyW * 0.48, bodyY],
      ];

      // 6) Systemic vein: Body muscles -> left-bottom -> Right pump (darker red)
      const fromBody = [
        [cx - bodyW * 0.48, bodyY],
        [leftX, bodyY],
        [leftX, lerp(heartY, bodyY, 0.52)],
        [rPumpX, lerp(heartY, bodyY, 0.52)],
        [rPumpX, heartY + heartH * 0.45],
      ];

      // Draw vessel tracks (outer wall + soft inner tint).
      const brightRed = bloodColor(0.98, c.dark);
      const darkRed = bloodColor(m.venousSat, c.dark);
      const pipeW = clamp(w * 0.02, 8, 12);

      function drawPipe(pts, col) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = pipeW + 2;
        strokePoly(ctx, pts);
        ctx.strokeStyle = c.panel;
        ctx.lineWidth = pipeW;
        strokePoly(ctx, pts);
        ctx.strokeStyle = col;
        ctx.globalAlpha = c.dark ? 0.25 : 0.16;
        ctx.lineWidth = pipeW - 1;
        strokePoly(ctx, pts);
        ctx.restore();
      }

      drawPipe(toLungs, darkRed);
      drawPipe(fromLungs, brightRed);
      drawPipe(toBody, brightRed);
      drawPipe(fromBody, darkRed);

      // Subtle directional flow arrows on the four main vessels.
      arrow(ctx, leftX, lerp(heartY, lungY, 0.72), leftX, lerp(heartY, lungY, 0.90), { color: darkRed, width: 1.8, head: 7 });
      arrow(ctx, rightX, lerp(lungY, heartY, 0.12), rightX, lerp(lungY, heartY, 0.34), { color: brightRed, width: 1.8, head: 7 });
      arrow(ctx, rightX, lerp(heartY, bodyY, 0.62), rightX, lerp(heartY, bodyY, 0.84), { color: brightRed, width: 1.8, head: 7 });
      arrow(ctx, leftX, lerp(bodyY, heartY, 0.16), leftX, lerp(bodyY, heartY, 0.38), { color: darkRed, width: 1.8, head: 7 });

      // Full continuous path for flowing red blood cells.
      const segments = [
        { pts: toLungs, sat0: m.venousSat, sat1: m.venousSat },
        { pts: throughLungs, sat0: m.venousSat, sat1: 0.98, inside: true },
        { pts: fromLungs, sat0: 0.98, sat1: 0.98 },
        { pts: [[lPumpX, heartY - heartH * 0.45], [lPumpX, heartY + heartH * 0.45]], sat0: 0.98, sat1: 0.98, inside: true },
        { pts: toBody, sat0: 0.98, sat1: 0.98 },
        { pts: throughBody, sat0: 0.98, sat1: m.venousSat, inside: true },
        { pts: fromBody, sat0: m.venousSat, sat1: m.venousSat },
        { pts: [[rPumpX, heartY + heartH * 0.45], [rPumpX, heartY - heartH * 0.45]], sat0: m.venousSat, sat1: m.venousSat, inside: true },
      ];
      const segLens = segments.map((s) => polyLength(s.pts));
      const totalLen = segLens.reduce((a, b) => a + b, 0);

      // Draw moving red blood cells along the vessels (those inside organs are drawn softly behind/within).
      const cellR = clamp(pipeW * 0.34, 3.2, 4.6);
      for (let i = 0; i < CELL_COUNT; i++) {
        let dist = (((i / CELL_COUNT) + flowPhase) % 1) * totalLen;
        for (let k = 0; k < segments.length; k++) {
          if (dist <= segLens[k] || k === segments.length - 1) {
            const localF = segLens[k] > 0 ? clamp(dist / segLens[k], 0, 1) : 0;
            if (!segments[k].inside) {
              const p = samplePoly(segments[k].pts, localF);
              const sat = lerp(segments[k].sat0, segments[k].sat1, localF);
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(p.a);
              ctx.fillStyle = bloodColor(sat, c.dark);
              ctx.beginPath();
              ctx.ellipse(0, 0, cellR * 1.25, cellR * 0.85, 0, 0, TAU);
              ctx.fill();
              ctx.restore();
            }
            break;
          }
          dist -= segLens[k];
        }
      }

      // --- 1) LUNGS (top) ---
      const breathPulse = Math.sin(breathPhase * TAU);
      const lScale = 1 + breathPulse * (0.03 + exercise * 0.004);
      ctx.save();
      ctx.translate(cx, lungY);
      ctx.scale(lScale, lScale);
      roundRect(ctx, -lungW / 2, -lungH / 2, lungW, lungH, 16);
      ctx.fillStyle = c.panel;
      ctx.fill();
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Tiny alveoli dots inside the lungs.
      ctx.fillStyle = c.accent;
      ctx.globalAlpha = c.dark ? 0.22 : 0.14;
      for (let row = -1; row <= 1; row++) {
        for (let col = -3; col <= 3; col++) {
          ctx.beginPath();
          ctx.arc(col * (lungW * 0.115), row * (lungH * 0.22), 3.4, 0, TAU);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      label(ctx, 'Lungs (air sacs)', 0, -4, { color: c.ink, size: compact ? 12 : 13, align: 'center', weight: 600 });
      label(ctx, 'O₂ in · CO₂ out', 0, 14, { color: c.accent, size: 11, align: 'center', weight: 500 });
      ctx.restore();

      // --- 2) HEART (centre, two pumps side by side) ---
      // Sharp systole squeeze followed by relaxed diastole, scaled by stroke volume.
      const squeeze = Math.pow(Math.max(0, Math.sin(beatPhase * TAU)), 4);
      const svAmp = 0.03 + ((sv - 40) / 90) * 0.06;
      const hScale = 1 - squeeze * svAmp;

      ctx.save();
      ctx.translate(cx, heartY);
      ctx.scale(hScale, hScale);
      roundRect(ctx, -heartW / 2, -heartH / 2, heartW, heartH, 14);
      ctx.fillStyle = c.panel;
      ctx.fill();
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Left half of drawing = Right pump (anatomical right, oxygen-poor -> lungs)
      ctx.save();
      ctx.beginPath();
      roundRect(ctx, -heartW / 2 + 2, -heartH / 2 + 2, heartW / 2 - 3, heartH - 4, 11);
      ctx.fillStyle = darkRed;
      ctx.globalAlpha = c.dark ? 0.24 : 0.16;
      ctx.fill();
      ctx.restore();

      // Right half of drawing = Left pump (anatomical left, oxygen-rich -> body)
      ctx.save();
      ctx.beginPath();
      roundRect(ctx, 1, -heartH / 2 + 2, heartW / 2 - 3, heartH - 4, 11);
      ctx.fillStyle = brightRed;
      ctx.globalAlpha = c.dark ? 0.24 : 0.16;
      ctx.fill();
      ctx.restore();

      // Dividing wall (septum) between the two pumps.
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -heartH / 2 + 4);
      ctx.lineTo(0, heartH / 2 - 4);
      ctx.stroke();

      label(ctx, 'Right', -heartW * 0.25, -5, { color: c.ink, size: 11, align: 'center', weight: 600 });
      label(ctx, 'to lungs', -heartW * 0.25, 10, { color: c.muted, size: 11, align: 'center' });
      label(ctx, 'Left', heartW * 0.25, -5, { color: c.ink, size: 11, align: 'center', weight: 600 });
      label(ctx, 'to body', heartW * 0.25, 10, { color: c.muted, size: 11, align: 'center' });
      ctx.restore();

      // Heart title just above or beside? Keep it super clean: label "Heart (2 pumps)" right under/above heart?
      // Better: place vessel side labels clearly outside the loops where there is generous open space.
      const sidePad = compact ? 6 : 12;
      if (!compact) {
        label(ctx, 'Oxygen-poor', leftX - sidePad, lerp(heartY, lungY, 0.35), { color: darkRed, size: 11, align: 'right', weight: 600 });
        label(ctx, 'to lungs', leftX - sidePad, lerp(heartY, lungY, 0.35) + 14, { color: c.muted, size: 11, align: 'right' });

        label(ctx, 'Oxygen-rich', rightX + sidePad, lerp(heartY, lungY, 0.35), { color: brightRed, size: 11, align: 'left', weight: 600 });
        label(ctx, 'from lungs', rightX + sidePad, lerp(heartY, lungY, 0.35) + 14, { color: c.muted, size: 11, align: 'left' });

        label(ctx, 'Oxygen-rich', rightX + sidePad, lerp(heartY, bodyY, 0.42), { color: brightRed, size: 11, align: 'left', weight: 600 });
        label(ctx, 'arteries', rightX + sidePad, lerp(heartY, bodyY, 0.42) + 14, { color: c.muted, size: 11, align: 'left' });

        label(ctx, 'Less oxygen', leftX - sidePad, lerp(heartY, bodyY, 0.42), { color: darkRed, size: 11, align: 'right', weight: 600 });
        label(ctx, 'veins', leftX - sidePad, lerp(heartY, bodyY, 0.42) + 14, { color: c.muted, size: 11, align: 'right' });
      } else {
        label(ctx, 'Low O₂', leftX + 8, lerp(heartY, lungY, 0.24), { color: darkRed, size: 11, align: 'left', weight: 600 });
        label(ctx, 'High O₂', rightX - 8, lerp(heartY, lungY, 0.24), { color: brightRed, size: 11, align: 'right', weight: 600 });
      }

      // --- 3) BODY & MUSCLES (bottom) ---
      const shortOfO2 = m.deficit > 15;
      const bodyStroke = shortOfO2 ? c.bad : c.good;
      ctx.save();
      roundRect(ctx, cx - bodyW / 2, bodyY - bodyH / 2, bodyW, bodyH, 14);
      ctx.fillStyle = c.panel;
      ctx.fill();
      ctx.fillStyle = bodyStroke;
      ctx.globalAlpha = shortOfO2 ? (c.dark ? 0.2 : 0.12) : (c.dark ? 0.1 : 0.06);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = bodyStroke;
      ctx.lineWidth = shortOfO2 ? 2.2 : 1.5;
      ctx.stroke();

      // Fine capillary lines inside the body box.
      ctx.strokeStyle = brightRed;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1;
      for (const dy of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(cx - bodyW * 0.38, bodyY + dy);
        ctx.quadraticCurveTo(cx, bodyY + dy * 1.4, cx + bodyW * 0.38, bodyY + dy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      label(ctx, 'Body & muscles (capillaries)', cx, bodyY - 5, { color: c.ink, size: compact ? 11.5 : 13, align: 'center', weight: 600 });
      label(
        ctx,
        shortOfO2 ? 'Short of oxygen — muscles tiring' : 'Oxygen supplied · waste picked up',
        cx,
        bodyY + 13,
        { color: shortOfO2 ? c.bad : c.good, size: 11, align: 'center', weight: 600 },
      );
      ctx.restore();

      // --- 4) OXYGEN SUPPLY vs DEMAND BAR (bottom strip) ---
      const barX = pad + 4;
      const barW = w - pad * 2 - 8;
      const barY = h - meterH + 14;
      const barH = 14;
      const maxScale = 3600; // mL/min covers full sprint & max cardiac output

      label(
        ctx,
        `Oxygen supply ${Math.round(m.usableSupply)} mL/min  vs  needed ${Math.round(m.needed)} mL/min`,
        barX,
        barY - 6,
        { color: c.muted, size: 11, weight: 600 },
      );

      ctx.save();
      roundRect(ctx, barX, barY, barW, barH, 4);
      ctx.fillStyle = c.rule;
      ctx.globalAlpha = 0.45;
      ctx.fill();
      ctx.globalAlpha = 1;

      // Supply bar fill.
      const supW = clamp(m.usableSupply / maxScale, 0, 1) * barW;
      roundRect(ctx, barX, barY, Math.max(4, supW), barH, 4);
      ctx.fillStyle = shortOfO2 ? c.warn : c.good;
      ctx.fill();

      // Demand marker line.
      const needX = barX + clamp(m.needed / maxScale, 0, 1) * barW;
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(needX, barY - 3);
      ctx.lineTo(needX, barY + barH + 3);
      ctx.stroke();
      label(ctx, 'Need', clamp(needX, barX + 16, barX + barW - 16), barY + barH + 13, {
        color: c.ink, size: 11, align: 'center', weight: 600,
      });
      ctx.restore();
    }
  },
};
