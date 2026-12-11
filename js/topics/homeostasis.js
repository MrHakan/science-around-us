import { clamp, fmt, label, arrow, plot, TAU } from '../kit.js';

// Lab model: coupled blood-glucose, insulin and glucagon negative-feedback simulator over a 24-hour window.
// Time is in hours; glucose in mmol/L (healthy fasting ~4–7 mmol/L). Meals enter a gut pool and absorb
// into blood; insulin pushes glucose into muscle/liver; glucagon triggers liver release when glucose falls.

const DT = 0.01; // fixed integration step in hours (36 s)
const WINDOW_H = 12;
const HEALTHY_LO = 4.0;
const HEALTHY_HI = 7.0;
const SET_POINT = 5.0;

export default {
  id: 'homeostasis',
  title: 'Homeostasis and feedback',
  field: 'biology',
  simple: [
    'Your body keeps internal conditions — such as temperature, blood acidity and blood sugar — inside narrow safe limits even as the outside world changes.',
    'It works like a home thermostat: whenever a level drifts too high or too low, the body senses the drift and pushes back.',
    'You feel this balancing act whenever you sweat on a hot day, shiver in a cold breeze, or feel shaky after skipping lunch.',
  ],
  sections: [
    {
      title: 'Steady inside a changing world',
      body: `<p>You can eat a large dinner, sprint for a bus, or sleep all night, yet your insides stay remarkably steady. Core body temperature hovers near 37 °C, blood pH stays between 7.35 and 7.45, and blood glucose stays roughly between 4 and 7 mmol/L.</p>
      <p>Every enzyme in your body works best inside a narrow comfort zone. Keeping internal conditions steady despite outside swings is called <span class="term" data-def="The body's active process of keeping internal conditions, such as temperature and blood sugar, within narrow healthy limits.">homeostasis</span>.</p>
      <p>Homeostasis is not frozen stillness. Blood sugar climbs after lunch and dips during a long walk, then slides back toward its target. Your body stays stable because it constantly measures where it is and pushes back against drift.</p>`,
    },
    {
      title: 'How negative feedback pushes back',
      body: `<p>The engine behind homeostasis is <span class="term" data-def="A control loop where any drift away from a target triggers a response that pushes the level back toward the target.">negative feedback</span>. When a level strays from its set point, the body triggers a push in the opposite direction.</p>
      <p>A household thermostat works the same way. When a room cools below its setting, the heater turns on. Once the room warms back up, the heater shuts off.</p>
      <p>Your brain uses negative feedback to regulate body temperature. If you overheat during a run, blood vessels near your skin widen and sweat glands release water that cools you as it evaporates. Step into freezing wind, and skin vessels narrow to keep heat in your core while muscles shiver to generate warmth.</p>`,
    },
    {
      title: 'Insulin, glucagon and diabetes',
      body: `<p>Blood sugar is controlled by two opposing hormones made in the pancreas. After a carbohydrate-rich meal, glucose enters the bloodstream from the gut. Cells in the pancreas sense the rise and release <span class="term" data-def="A hormone made by the pancreas that signals muscle, fat and liver cells to absorb glucose from the blood.">insulin</span>.</p>
      <p>Insulin signals muscle, fat and liver cells to take glucose in and store the surplus as <span class="term" data-def="A stored form of glucose packed inside the liver and muscles for later use.">glycogen</span>. As blood sugar falls back toward about 5 mmol/L, insulin release slows down.</p>
      <p>Hours later, or during exercise, blood sugar starts to dip. Other pancreas cells release <span class="term" data-def="A hormone made by the pancreas that tells the liver to break down stored glycogen and release glucose into the blood.">glucagon</span>. It tells the liver to turn glycogen back into glucose and release it into the blood.</p>
      <p>Diabetes happens when this control loop breaks down. In <span class="term" data-def="A condition in which the immune system destroys the pancreas cells that make insulin, so insulin must be supplied from outside.">type 1 diabetes</span>, the immune system destroys the insulin-making cells, so insulin must be supplied from outside. In <span class="term" data-def="A condition in which body cells respond weakly to insulin and the pancreas struggles to keep blood sugar down.">type 2 diabetes</span>, body cells respond weakly to insulin — called <span class="term" data-def="When muscle, fat and liver cells stop responding strongly to insulin, leaving blood sugar high after meals.">insulin resistance</span>. The pancreas gradually struggles to keep up, leaving blood sugar elevated for hours after meals.</p>`,
    },
    {
      title: 'When feedback amplifies instead',
      body: `<p>A few body processes do the opposite. In <span class="term" data-def="A feedback loop where a change triggers even more of the same change until an event finishes.">positive feedback</span>, a change triggers even more of the same change until an event finishes.</p>
      <p>When a blood vessel tears, platelets stick to the wound and release chemical signals that attract even more platelets until a clot seals the leak. During childbirth, contractions trigger the hormone oxytocin, which drives stronger contractions until the baby is born.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Inside the pancreas, specialised beta cells sense rising blood glucose and release insulin, while neighbouring alpha cells sense falling glucose and release glucagon.</p>
      <p>In 1865 the French physiologist Claude Bernard argued that free, independent life depends on a stable internal environment — what he called the <em>milieu intérieur</em>. In 1926 the American physiologist Walter Cannon gave this active balancing act the name “homeostasis”. A few years earlier, in 1921 and 1922, Frederick Banting, Charles Best, James Collip and John Macleod isolated insulin in Toronto and showed that injecting it could rapidly bring dangerously high blood sugar back down in people with type 1 diabetes.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab uses a simplified three-compartment model of gut absorption, blood glucose and pancreatic hormones. It leaves out stress hormones such as adrenaline and cortisol that raise blood sugar, assumes liver glycogen stores never run dry, and treats every meal as having the same absorption speed rather than distinguishing slow whole grains from fast sugary drinks.</p>`,
    },
  ],
  everyday: [
    'Sweating on a humid afternoon and shivering in a cold breeze are opposite arms of the same temperature feedback loop.',
    'Feeling shaky and irritable when you skip lunch happens as blood glucose dips and glucagon and adrenaline kick in.',
    'Walking for twenty minutes after a meal lowers blood sugar because contracting muscles pull glucose in even without extra insulin.',
    'Thirst and darker urine after salty food reflect your kidneys and brain balancing blood water concentration.',
  ],
  misconception: {
    wrong: 'Negative feedback means a bad or harmful response in the body.',
    right: '“Negative” only describes the direction of the push: it opposes change and brings a drifting value back toward its target.',
  },
  relation: {
    formula: 'Response = −<i>k</i> (<i>G</i> − <i>G</i><sub>0</sub>)',
    meaning: 'In negative feedback, the corrective push opposes the error (G − G₀) between current glucose G and its set point G₀ (about 5 mmol/L); k is the feedback strength.',
  },
  tryThis: [
    'Click “Eat meal” in Healthy mode. Watch glucose climb past 7 mmol/L while insulin surges and brings it smoothly back to 5 mmol/L.',
    'Click “Exercise” in Healthy mode. Glucose dips slightly, glucagon rises, and the liver steadies the level.',
    'Switch Condition to “Type 2”, then click “Eat meal” again. Notice the higher peak and how slowly blood glucose comes back down.',
    'Switch to “Type 1” and click “Eat meal”. Glucose stays high — now click “Insulin dose” to pull it back into the green band.',
  ],
  predict: {
    question: 'In Healthy mode you click “Eat meal” and blood glucose climbs above 7 mmol/L. What happens next?',
    options: ['It stays high until you exercise it off', 'Insulin rises and brings it back to about 5', 'Glucagon rises and brings it back to about 5'],
    answer: 1,
    check: 'Click “Eat meal” and follow the solid glucose line and the dashed insulin line on the graph.',
    explain: 'The dashed insulin line surges as glucose climbs. Insulin makes cells take in and store glucose, so the level slides back to about 5 mmol/L within about two hours. That push back toward the target is negative feedback.',
  },
  quiz: [
    {
      q: 'You start sweating halfway through a run on a warm day. What is your body doing?',
      options: ['Flushing toxins out through the skin', 'Cooling you as the sweat evaporates', 'Losing control of its temperature'],
      answer: 1,
      why: 'Sweating is negative feedback. Your brain senses the rising temperature, and sweat glands release water that carries heat away as it evaporates, pulling you back toward 37 °C.',
    },
    {
      q: 'After a big bowl of pasta, your blood sugar rises. Which hormone brings it back down?',
      options: ['Insulin, which helps cells take in glucose', 'Glucagon, which helps cells take in glucose', 'Adrenaline, which burns off the extra sugar'],
      answer: 0,
      why: 'The pancreas senses the rise and releases insulin, which signals muscle, fat and liver cells to take glucose in and store it. Glucagon does the opposite job: it raises blood sugar when it dips.',
    },
    {
      q: 'A friend with type 1 diabetes injects insulin before meals. Why does their body need it from outside?',
      options: ['Years of sugary food wore out their pancreas', 'Their cells have stopped responding to insulin', 'Their immune system destroyed their insulin-making cells'],
      answer: 2,
      why: 'In type 1 diabetes the immune system destroys the pancreas cells that make insulin, so it must be supplied from outside. Cells that respond weakly to insulin describe type 2 diabetes.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 33 — The Animal Body: Basic Form and Function', url: 'https://openstax.org/books/biology-2e/pages/33-introduction' },
    { title: 'OpenStax Biology 2e, ch. 41 — Osmotic Regulation and Excretion', url: 'https://openstax.org/books/biology-2e/pages/41-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 320,
      maxHeight: 540,
      label: 'Blood glucose and insulin feedback simulator over 24 hours showing healthy range, meals and hormone activity',
    });

    let insulinStrength = 100;
    let mealSize = 60;
    let simTime = 0; // hours
    let G = SET_POINT;
    let gut = 0;
    let I = 1.0;
    let Iexo = 0;
    let U = 1.0;
    let ex = 0;
    let sampleAcc = 0;
    let scrubHour = null;
    let plotBox = null;

    const history = []; // { t, G, I, U }
    const events = []; // { t, kind: 'meal'|'ex'|'dose' }

    function stepPhysics(dt) {
      const s = insulinStrength / 100;
      const absFlux = 1.65 * gut;
      gut = Math.max(0, gut - absFlux * dt);

      const iTarget = s * (1.0 + 3.2 * Math.max(0, G - SET_POINT));
      I += 2.6 * (iTarget - I) * dt;
      I = Math.max(0, I);

      Iexo = Math.max(0, Iexo - 0.85 * Iexo * dt);
      const iEff = I + Iexo;

      const uTarget = 1.0 + 3.8 * Math.max(0, SET_POINT - G);
      U += 3.0 * (uTarget - U) * dt;
      U = clamp(U, 0.2, 12);

      ex = Math.max(0, ex - 1.45 * ex * dt);

      const liverRelease = 0.90 * U;
      const basalUse = 0.45 * (G / (G + 1.5));
      const insulinUse = 0.554 * iEff * (G / SET_POINT);
      const exerciseUse = 1.75 * ex * (G / (G + 2.0));
      const renalLoss = 0.38 * Math.max(0, G - 10.0);

      const dG = absFlux + liverRelease - basalUse - insulinUse - exerciseUse - renalLoss;
      G = clamp(G + dG * dt, 1.8, 20.0);
      simTime += dt;

      sampleAcc += dt;
      if (sampleAcc >= 0.08) {
        sampleAcc = 0;
        history.push({ t: simTime, G, I: iEff, U });
        const cutoff = simTime - WINDOW_H;
        while (history.length > 2 && history[0].t < cutoff - 0.5) history.shift();
        while (events.length && events[0].t < cutoff) events.shift();
      }
    }

    function eatMeal() {
      gut += 6.2 * (mealSize / 60);
      events.push({ t: simTime, kind: 'meal' });
    }

    function doExercise() {
      ex = Math.min(2.2, ex + 1.25);
      events.push({ t: simTime, kind: 'ex' });
    }

    function giveInsulin() {
      Iexo = Math.min(8.0, Iexo + 3.2);
      events.push({ t: simTime, kind: 'dose' });
    }

    function resetDay() {
      simTime = 0;
      G = insulinStrength > 50 ? 5.0 : insulinStrength > 10 ? 6.8 : 9.0;
      gut = 0;
      I = (insulinStrength / 100) * (1.0 + 3.2 * Math.max(0, G - SET_POINT));
      Iexo = 0;
      U = 1.0;
      ex = 0;
      sampleAcc = 0;
      scrubHour = null;
      history.length = 0;
      events.length = 0;
      history.push({ t: 0, G, I, U });

      // Pre-simulate 7.5 hours with breakfast at 1.2 h and a short walk at 5.2 h so both arms show clearly.
      for (let i = 0; i < 750; i++) {
        if (i === 120) eatMeal();
        if (i === 520) doExercise();
        stepPhysics(DT);
      }
      updateReadouts();
      draw();
    }

    const sIns = lab.slider({
      label: 'Insulin response', min: 0, max: 100, step: 5, value: insulinStrength, unit: '%',
      hint: '100 % healthy · ~35 % type 2 resistance · 0 % type 1.',
      onInput: (v) => {
        insulinStrength = v;
        if (v === 100) preset.value = 'healthy';
        else if (v >= 25 && v <= 45) preset.value = 'type2';
        else if (v === 0) preset.value = 'type1';
        updateReadouts();
        draw();
      },
    });

    const sMeal = lab.slider({
      label: 'Meal size (carbs)', min: 20, max: 100, step: 5, value: mealSize, unit: 'g',
      hint: 'Applied each time you click Eat meal.',
      onInput: (v) => { mealSize = v; },
    });

    const preset = lab.choice({
      label: 'Condition',
      options: [
        { value: 'healthy', label: 'Healthy' },
        { value: 'type2', label: 'Type 2' },
        { value: 'type1', label: 'Type 1' },
      ],
      value: 'healthy',
      onChange: (v) => {
        if (v === 'healthy') sIns.set(100);
        else if (v === 'type2') sIns.set(35);
        else sIns.set(0);
      },
    });

    lab.buttons([
      { label: 'Eat meal', kind: 'primary', onClick: () => { eatMeal(); updateReadouts(); draw(); } },
      { label: 'Exercise', onClick: () => { doExercise(); updateReadouts(); draw(); } },
      { label: 'Insulin dose', onClick: () => { giveInsulin(); updateReadouts(); draw(); } },
      { label: 'Reset day', onClick: () => { preset.value = 'healthy'; sIns.set(100); sMeal.set(60); resetDay(); } },
    ]);

    const out = lab.readouts([
      { key: 'g', label: 'Blood glucose' },
      { key: 'status', label: 'State' },
      { key: 'ins', label: 'Active insulin' },
      { key: 'gluc', label: 'Glucagon' },
    ]);
    lab.caption('Green band marks the healthy blood sugar range (4–7 mmol/L). Dashed blue line shows insulin rising after meals to pull sugar back down. Drag on the graph to inspect.');

    function glucoseStatus(val) {
      if (val < 3.6) return 'Low blood sugar';
      if (val <= 7.0) return 'Healthy (4–7)';
      if (val <= 10.0) return 'Above healthy';
      return 'High blood sugar';
    }

    function activePoint() {
      if (scrubHour !== null && history.length) {
        let best = history[history.length - 1];
        let bestD = Infinity;
        for (const p of history) {
          const d = Math.abs(p.t - scrubHour);
          if (d < bestD) { bestD = d; best = p; }
        }
        return best;
      }
      return { t: simTime, G, I: I + Iexo, U };
    }

    function updateReadouts() {
      const pt = activePoint();
      out.set('g', fmt(pt.G, 1, 'mmol/L'));
      out.set('status', glucoseStatus(pt.G));
      out.set('ins', fmt(pt.I, 1, '× normal'));
      out.set('gluc', fmt(pt.U, 1, '× normal'));
    }

    lab.drag(view, {
      hit(x, y) {
        if (!plotBox) return null;
        if (x >= plotBox.x && x <= plotBox.x + plotBox.w && y >= plotBox.y && y <= plotBox.y + plotBox.h) return 'scrub';
        return null;
      },
      move(_item, x) {
        if (!plotBox) return;
        const xmin = Math.max(0, simTime - WINDOW_H);
        const xmax = xmin + WINDOW_H;
        const frac = clamp((x - plotBox.x) / plotBox.w, 0, 1);
        scrubHour = xmin + frac * (xmax - xmin);
        updateReadouts();
        draw();
      },
      end(item) {
        // A keyboard step keeps the chosen hour; moving the marker past now returns to the live view.
        if (item === 'scrub-key' && scrubHour !== null && scrubHour < simTime) return;
        scrubHour = null;
        updateReadouts();
        draw();
      },
      keys: () => {
        if (!plotBox) return [];
        const xmin = Math.max(0, simTime - WINDOW_H);
        const pt = activePoint();
        return [{
          item: 'scrub-key',
          x: plotBox.x + clamp((pt.t - xmin) / WINDOW_H, 0, 1) * plotBox.w,
          y: plotBox.y + plotBox.h * (1 - clamp(pt.G, 0, 18) / 18),
          label: 'time marker on the graph',
        }];
      },
    });

    resetDay();
    let frame = 0;
    lab.loop((dt) => {
      // Advance ~0.45 simulated hours per real second (slower if reducedMotion).
      const simAdvance = dt * (lab.reducedMotion ? 0.15 : 0.45);
      const steps = Math.max(1, Math.round(simAdvance / DT));
      const hStep = simAdvance / steps;
      for (let k = 0; k < steps; k++) stepPhysics(hStep);
      draw();
      if (frame++ % 5 === 0) updateReadouts();
    });

    function drawFeedbackBar(ctx, x, y, w, h, c) {
      const pt = activePoint();
      const midY = y + h * 0.56;
      const compact = w < 440;

      // Three clean boxes: Blood Glucose | Insulin -> uptake | Glucagon -> release
      const boxH = Math.min(36, h - 22);
      const boxY = midY - boxH / 2;

      label(ctx, 'Live negative feedback loop', x, y + 11, { color: c.muted, size: 11, weight: 600 });

      const gColor = pt.G < 3.6 ? c.bad : pt.G <= 7.0 ? c.good : pt.G <= 10 ? c.warn : c.bad;
      const leftW = compact ? w * 0.32 : w * 0.28;
      const rightW = (w - leftW - 24) / 2;

      // Glucose status pill
      ctx.save();
      ctx.strokeStyle = gColor;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x + 0.5, boxY + 0.5, leftW, boxH);
      label(ctx, compact ? `${fmt(pt.G, 1)} mmol/L` : `Glucose ${fmt(pt.G, 1)} mmol/L`, x + leftW / 2, boxY + boxH / 2 + 4, {
        color: gColor, size: compact ? 11 : 12, align: 'center', weight: 600, font: 'mono',
      });

      // Insulin bar box
      const x1 = x + leftW + 12;
      const insFrac = clamp(pt.I / 8, 0, 1);
      ctx.fillStyle = c.cold;
      ctx.globalAlpha = 0.16;
      ctx.fillRect(x1, boxY, rightW * insFrac, boxH);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(x1 + 0.5, boxY + 0.5, rightW, boxH);
      label(ctx, compact ? 'Insulin ↓' : 'Insulin: cells store', x1 + 8, boxY + 14, { color: c.cold, size: 11, weight: 600 });
      label(ctx, `${fmt(pt.I, 1)}×`, x1 + rightW - 8, boxY + boxH - 7, { color: c.ink, size: 11, align: 'right', font: 'mono' });

      // Glucagon bar box
      const x2 = x1 + rightW + 12;
      const glucFrac = clamp((pt.U - 0.5) / 6, 0, 1);
      ctx.fillStyle = c.hot;
      ctx.globalAlpha = 0.16;
      ctx.fillRect(x2, boxY, rightW * glucFrac, boxH);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.rule;
      ctx.strokeRect(x2 + 0.5, boxY + 0.5, rightW, boxH);
      label(ctx, compact ? 'Glucagon ↑' : 'Glucagon: liver adds', x2 + 8, boxY + 14, { color: c.hot, size: 11, weight: 600 });
      label(ctx, `${fmt(pt.U, 1)}×`, x2 + rightW - 8, boxY + boxH - 7, { color: c.ink, size: 11, align: 'right', font: 'mono' });

      // Subtle connecting arrows from Glucose box
      arrow(ctx, x + leftW + 2, midY, x1 - 1, midY, { color: pt.G > 5.4 ? c.cold : c.faint, width: 1.4, head: 5 });
      ctx.restore();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const pad = 14;
      const topH = 62;
      drawFeedbackBar(ctx, pad, 10, w - pad * 2, topH, c);

      const px = pad + 34;
      const py = topH + 22;
      const pw = Math.max(120, w - px - pad - 8);
      const ph = Math.max(110, h - py - 30);
      plotBox = { x: px, y: py, w: pw, h: ph };

      const xmin = Math.max(0, simTime - WINDOW_H);
      const xmax = xmin + WINDOW_H;
      const ymax = 18;

      // Draw healthy band behind the plot.
      const my = (v) => py + ph - (clamp(v, 0, ymax) / ymax) * ph;
      const mx = (t) => px + ((t - xmin) / (xmax - xmin)) * pw;

      ctx.save();
      ctx.fillStyle = c.good;
      ctx.globalAlpha = c.dark ? 0.14 : 0.11;
      ctx.fillRect(px, my(HEALTHY_HI), pw, my(HEALTHY_LO) - my(HEALTHY_HI));
      ctx.globalAlpha = 1;

      // Set-point reference line at 5 mmol/L.
      ctx.strokeStyle = c.good;
      ctx.globalAlpha = 0.45;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, my(SET_POINT));
      ctx.lineTo(px + pw, my(SET_POINT));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      ctx.restore();

      const gSeries = history.filter((p) => p.t >= xmin).map((p) => [p.t, p.G]);
      const iSeries = history.filter((p) => p.t >= xmin).map((p) => [p.t, Math.min(ymax, p.I * 1.4)]);

      plot(ctx, {
        x: px, y: py, w: pw, h: ph,
        xmin, xmax, ymin: 0, ymax,
        xlabel: 'Time (hours)',
        ylabel: 'Glucose (mmol/L)',
        c, grid: 6,
        series: [
          { data: iSeries, color: c.cold, width: 1.5, dash: [5, 3] },
          { data: gSeries, color: c.ink, width: 2.5 },
        ],
      });

      // Y-axis ticks.
      for (const v of [0, 4, 7, 12, 18]) {
        label(ctx, String(v), px - 6, my(v) + 4, {
          color: v === 4 || v === 7 ? c.good : c.muted,
          size: 11, align: 'right', font: 'mono',
        });
      }

      // Healthy band label.
      label(ctx, 'Healthy 4–7', px + pw - 4, my(6.2), { color: c.good, size: 11, align: 'right', weight: 600 });

      // Legend top-right of graph.
      label(ctx, '— Glucose   -- Insulin', px + pw, py - 6, { color: c.muted, size: 11, align: 'right' });

      // Event ticks (Meal, Exercise, Dose).
      for (const ev of events) {
        if (ev.t < xmin || ev.t > xmax) continue;
        const exX = mx(ev.t);
        const col = ev.kind === 'meal' ? c.warn : ev.kind === 'ex' ? c.accent : c.cold;
        const tag = ev.kind === 'meal' ? 'Meal' : ev.kind === 'ex' ? (pw < 360 ? 'Ex' : 'Exercise') : (pw < 360 ? 'Ins' : 'Dose');
        ctx.save();
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(exX, py + ph);
        ctx.lineTo(exX, py + ph - 14);
        ctx.stroke();
        ctx.globalAlpha = 1;
        label(ctx, tag, exX, py + ph - 17, { color: col, size: 11, align: 'center', weight: 700 });
        ctx.restore();
      }

      // Current / scrubbed point marker.
      const pt = activePoint();
      const cx = mx(pt.t);
      const cy = my(pt.G);
      ctx.save();
      if (scrubHour !== null) {
        ctx.strokeStyle = c.faint;
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, py);
        ctx.lineTo(cx, py + ph);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const dotColor = pt.G < 3.6 || pt.G > 10 ? c.bad : pt.G <= 7.0 ? c.good : c.warn;
      ctx.fillStyle = dotColor;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 5.5, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  },
};
