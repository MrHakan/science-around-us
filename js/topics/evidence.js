import { clamp, fmt, label, arrow } from '../kit.js';

// Lab model: a fertiliser trial. An unfertilised plant grows to a height drawn from a normal
// distribution (mean 30 cm, spread SD 5 cm). Fertiliser raises the mean by the chosen true
// effect (0–20 %); the spread stays the same. Every plant keeps its own random "luck" (a
// standard normal number z), so moving a slider changes heights smoothly; "Run the trial"
// draws new luck. 100 repeat trials are kept the same way. "Gap this big by luck alone" reuses
// the luck of those 100 repeats with the effect set to zero and counts gaps at least as large
// (either way) as the gap in the single trial. Uncertainty of an average = SD / √N.

const MEAN = 30; // cm, average height without fertiliser
const SD = 5; // cm, spread of single plants
const NMAX = 100;
const REPEATS = 100;
const YMIN = 10, YMAX = 55; // cm, height axis
const GMIN = -20, GMAX = 25; // cm, gap axis

export default {
  id: 'evidence',
  title: 'How we know: measuring and testing',
  field: 'physics',
  simple: [
    'Every measurement wobbles a little, so careful people measure several times and use the average.',
    'A fair test changes only one thing and compares it with a group that did not get the change.',
    'Small groups differ by luck alone, so a gap between two groups is only good evidence if the groups are big.',
  ],
  sections: [
    {
      title: 'Every measurement wobbles a little',
      body: `<p>Step on a bathroom scale three times. You may see three slightly different numbers. Time the same runner twice and the times differ too. Nothing is broken: every measurement has some <span class="term" data-def="How far a measured value might be from the true value. It is often written as plus or minus a number.">uncertainty</span>.</p>
      <p>So careful people rarely trust one reading. They measure several times and take the <span class="term" data-def="Add up all the readings, then divide by how many there are. Also called the mean.">average</span>. The average of many readings is more trustworthy than any one of them. How far the readings spread tells you how much to trust it.</p>
      <p>More readings help, but slowly. Four times as many readings make the uncertainty of the average about half as big. And no amount of averaging fixes a faulty tool. If a scale shows 1 kg with nobody on it, every reading is 1 kg too high.</p>`,
    },
    {
      title: 'A fair test changes one thing',
      body: `<p>Suppose you want to know if a new plant food works. You feed one plant and leave another alone. A month later, the fed plant is taller. Does the food work?</p>
      <p>You cannot tell yet. Maybe the fed plant got more sun, or was a stronger seedling to begin with. A <span class="term" data-def="A test that changes only one thing and keeps everything else the same, so any difference comes from that one change.">fair test</span> changes only one thing and keeps everything else the same: same soil, same pots, same water, same window.</p>
      <p>It also needs a <span class="term" data-def="The group that does not get the change being tested. It shows what happens without it.">control group</span>: plants that get no food at all. The control group shows what happens anyway. Only the difference between the two groups can be credited to the food.</p>`,
    },
    {
      title: 'Small groups fool you',
      body: `<p>Plants differ, even when they are treated exactly alike. So two groups almost never end up the same height, even if the food does nothing. Luck alone makes one group a bit taller.</p>
      <p>With three plants in each group, luck can make a big gap. With a hundred plants, the lucky and unlucky ones balance out. The lab shows this. Set the true effect to zero and run many trials with small groups. Large gaps appear again and again, in both directions.</p>
      <p>So a good test asks a sharp question. Is this gap bigger than the gaps that luck alone produces? If not, the test has not shown anything yet.</p>`,
    },
    {
      title: 'Testing medicines fairly',
      body: `<p>New medicines are tested the same way, in a <span class="term" data-def="A medical study in which volunteers are put into groups by chance, and the groups get different treatments.">clinical trial</span>. Volunteers are put into groups by chance, as if by a coin toss. One group gets the new medicine. The control group gets the usual treatment or a <span class="term" data-def="A dummy treatment, such as a sugar pill, that looks like the real one but has no medicine in it.">placebo</span>.</p>
      <p>Some people feel better after any treatment they believe in. That is why the best trials are <span class="term" data-def="Run so that people do not know which group they are in. In a double-blind trial, the doctors do not know either.">blind</span>. Nobody knows who got the real pill until the end, so hopes and guesses cannot tip the result.</p>
      <p>Watch out for things that rise together. Ice-cream sales and drownings both go up in summer. Ice cream does not cause drowning: hot weather drives both. Two things moving together is a clue, not proof.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1747 James Lind, a naval surgeon on HMS <i>Salisbury</i>, tested six remedies for scurvy on twelve sick sailors, two per remedy. He chose men whose cases were as alike as he could find, kept them in one place and fed them the same food. The two given oranges and lemons recovered fastest; one was fit for duty after six days. His trial had no untreated control group, and the Royal Navy did not issue citrus juice until 1795.</p>
      <p>Two ideas made later trials much stronger. Putting people into groups by chance stops anyone from picking the healthier patients for the new treatment. Keeping the trial blind stops hopes from shaping the results.</p>`,
    },
    {
      title: 'The maths of uncertainty',
      deeper: true,
      body: `<p>If single readings spread by about <i>s</i> (the standard deviation), the average of <i>N</i> readings has an uncertainty of about <i>s</i> / √<i>N</i>. Four readings halve it; a hundred readings cut it to a tenth. This shrinks <em>random</em> error only. A <em>systematic</em> error, such as a scale that is not zeroed, shifts every reading the same way and survives any amount of averaging.</p>
      <p>The gap between two averages, each with uncertainty <i>u</i>, has an uncertainty of about √2 × <i>u</i>. A rough rule: a gap smaller than about twice its own uncertainty could easily be luck. Real trials use statistical tests that turn this idea into a probability, and they fix the group size before they start.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The simulated plants follow a perfect bell-shaped spread with the same width in both groups, and the fertiliser adds the same percentage to every plant's expected height. Real plants are messier, and a treatment can help some and harm others. The lab has no systematic errors at all: every plant gets the same soil, light and water. The count of gaps “by luck alone” comes from only 100 simulated repeats, so it is itself a little uncertain.</p>`,
    },
  ],
  everyday: [
    'Builders say “measure twice, cut once”: a second reading catches a slip that one reading would miss.',
    'A kitchen scale has a zero or “tare” button, which removes a systematic error before you weigh.',
    'In a blind taste test, the labels are hidden so that the brand cannot sway your opinion.',
    'A new medicine is only approved after trials that compare it with a placebo or with the usual treatment.',
  ],
  misconception: {
    wrong: 'If the treated group did better than the untreated group, the treatment works.',
    right: 'Two groups almost always differ a little by luck. A gap is good evidence only when it is much bigger than the gaps luck makes, and that needs large, fair tests.',
  },
  relation: {
    formula: 'uncertainty of an average ≈ <i>s</i> / √<i>N</i>',
    meaning: 's is the spread of single readings and N is the number of readings. Four times as many readings halve the uncertainty. Averaging shrinks random error, not systematic error.',
  },
  tryThis: [
    'Press “Run the trial” a few times with 3 plants per group and no true effect. The gap jumps around, often by several centimetres.',
    'Drag “Plants per group” up to 100. The 100 repeats squeeze into a narrow band around zero.',
    'Set the true effect to 10 % with 3 plants per group. Roughly one repeat in four shows the fertiliser losing.',
    'Keep the effect at 10 % and raise the plants to 100. Nearly every repeat now shows the real gap of about 3 cm.',
  ],
  predict: {
    question: 'Each group has 3 plants, and the fertiliser truly does nothing. You run the trial again and again. What will you see?',
    options: ['The two groups always come out almost equal', 'Often one group is clearly taller, by luck', 'The fertilised group always comes out a bit taller'],
    answer: 1,
    check: 'Leave the sliders as they are and press “Run the trial” several times. Watch the gap readout.',
    explain: 'With only three plants in each group, luck decides a lot. Gaps of several centimetres appear often, in either direction, although the fertiliser does nothing. Bigger groups make these chance gaps shrink.',
  },
  quiz: [
    {
      q: 'You weigh a parcel three times and get 2.04 kg, 2.10 kg and 2.07 kg. What is the best single value to write down?',
      options: ['2.07 kg, the average of the three', '2.10 kg, the largest reading', '2.04 kg, the first reading'],
      answer: 0,
      why: 'Each reading wobbles a little by chance. The average of several readings is more trustworthy than any single one, and the spread shows how far to trust it.',
    },
    {
      q: 'Your friend ran faster on the day she tried a new energy drink. Is that good evidence that the drink works?',
      options: ['Yes, because her time clearly improved', 'No, because nothing was compared fairly', 'Yes, if she also felt more awake'],
      answer: 1,
      why: 'Her time could change for many reasons: sleep, weather, practice or luck. A fair test compares groups that differ only in the drink, ideally without anyone knowing who got it.',
    },
    {
      q: 'In summer, ice-cream sales and drownings both go up. What is the best explanation?',
      options: ['Eating ice cream makes swimming risky', 'Drownings make people buy ice cream', 'Hot weather brings more of both'],
      answer: 2,
      why: 'Two things that rise together are not proof that one causes the other. Hot days send more people to buy ice cream and more people into the water.',
    },
  ],
  sources: [
    { title: 'OpenStax College Physics 2e, 1.3 — Accuracy, precision and significant figures', url: 'https://openstax.org/books/college-physics-2e/pages/1-3-accuracy-precision-and-significant-figures' },
    { title: 'Understanding Science — University of California, Berkeley', url: 'https://undsci.berkeley.edu/' },
    { title: 'NHS — Clinical trials', url: 'https://www.nhs.uk/tests-and-treatments/clinical-trials/' },
    { title: 'The James Lind Library — James Lind and scurvy: 1747 to 1795', url: 'https://www.jameslindlibrary.org/articles/james-lind-and-scurvy-1747-to-1795/' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 380, maxHeight: 520, label: 'A fertiliser trial: plant heights in two groups, and 100 repeats of the same trial' });
    const rand = lab.rng(1747);
    let n = 3;
    let effect = 0; // fraction, 0–0.2
    let grow = 1; // 0→1 while the plants of a new trial grow
    let reveal = 1; // 0→1 while the 100 repeats appear

    const newTrial = () => ({
      c: Float64Array.from({ length: NMAX }, () => rand.gauss()),
      t: Float64Array.from({ length: NMAX }, () => rand.gauss()),
      jc: Float64Array.from({ length: NMAX }, () => rand()),
      jt: Float64Array.from({ length: NMAX }, () => rand()),
      y: rand(),
    });
    let one = newTrial();
    let reps = Array.from({ length: REPEATS }, newTrial);

    const mean = (a, k) => { let s = 0; for (let i = 0; i < k; i++) s += a[i]; return s / k; };
    const stats = (a) => {
      const m = mean(a, a.length);
      let v = 0;
      for (const x of a) v += (x - m) ** 2;
      const sd = Math.sqrt(v / Math.max(1, a.length - 1));
      return { m, se: sd / Math.sqrt(a.length) };
    };

    // Everything the drawing and the readouts need, recomputed on every change.
    const S = { hc: [], ht: [], sc: null, st: null, gap: 0, gaps: [], chance: 0, lost: 0 };
    function update() {
      S.hc = Array.from(one.c.subarray(0, n), (z) => MEAN + SD * z);
      S.ht = Array.from(one.t.subarray(0, n), (z) => MEAN * (1 + effect) + SD * z);
      S.sc = stats(S.hc);
      S.st = stats(S.ht);
      S.gap = S.st.m - S.sc.m;
      const luck = reps.map((r) => SD * (mean(r.t, n) - mean(r.c, n)));
      S.gaps = luck.map((g) => MEAN * effect + g);
      S.chance = luck.filter((g) => Math.abs(g) >= Math.abs(S.gap) - 1e-9).length;
      S.lost = S.gaps.filter((g) => g < 0).length;
      const sign = S.gap >= 0 ? '+' : '−';
      out.set('gap', `${sign}${fmt(Math.abs(S.gap), 1, 'cm')} (fertilised ${S.gap >= 0 ? 'taller' : 'shorter'})`);
      out.set('unc', `± ${fmt(Math.sqrt((S.sc.se ** 2 + S.st.se ** 2) / 2), 1, 'cm')}`);
      out.set('chance', `${S.chance} of 100 repeats`);
      out.set('lost', `${S.lost} of 100`);
    }

    lab.slider({
      label: 'Plants per group', min: 2, max: NMAX, step: 1, value: n,
      onInput: (v) => { n = v; update(); },
    });
    lab.slider({
      label: 'True effect of fertiliser', min: 0, max: 20, step: 1, value: 0, unit: '%',
      hint: 'How much taller fertilised plants grow on average in this simulation (without it: about 30 cm).',
      onInput: (v) => { effect = v / 100; update(); },
    });
    lab.buttons([
      { label: 'Run the trial', kind: 'primary', onClick: () => { one = newTrial(); grow = lab.paused ? 1 : 0; update(); } },
      { label: 'Run 100 trials', onClick: () => { reps = Array.from({ length: REPEATS }, newTrial); reveal = lab.paused ? 1 : 0; update(); } },
    ]);
    const out = lab.readouts([
      { key: 'gap', label: 'Gap between averages' },
      { key: 'unc', label: 'Uncertainty of each average' },
      { key: 'chance', label: 'Gap this big by luck alone' },
      { key: 'lost', label: 'Repeats where fertiliser lost' },
    ]);
    lab.caption('One trial: each dot is a plant, with each group’s average and its uncertainty. Repeated 100 times: each dot is a whole trial.');
    update();

    view.onResize = () => lab.redraw();
    lab.loop((dt) => {
      grow = Math.min(1, grow + dt * 1.8);
      reveal = Math.min(1, reveal + dt * 1.2);
      draw();
    });

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const pad = 12;
      if (w >= 560) {
        const half = (w - 3 * pad) / 2;
        drawGroups(ctx, c, { x: pad, y: pad, w: half, h: h - 2 * pad });
        ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(Math.round(w / 2) + 0.5, pad); ctx.lineTo(Math.round(w / 2) + 0.5, h - pad); ctx.stroke();
        drawRepeats(ctx, c, { x: 2 * pad + half, y: pad, w: half, h: h - 2 * pad });
      } else {
        const hA = Math.round(h * 0.56);
        drawGroups(ctx, c, { x: pad, y: pad, w: w - 2 * pad, h: hA - pad });
        ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(pad, hA + 0.5); ctx.lineTo(w - pad, hA + 0.5); ctx.stroke();
        drawRepeats(ctx, c, { x: pad, y: hA + 8, w: w - 2 * pad, h: h - hA - 8 - pad });
      }
    }

    function drawGroups(ctx, c, A) {
      label(ctx, `One trial: ${n} plants in each group`, A.x, A.y + 12, { color: c.ink, size: 12, weight: 600 });
      const x0 = A.x + 40, x1 = A.x + A.w - 4;
      const y0 = A.y + 28, y1 = A.y + A.h - 36;
      const yOf = (v) => y1 - ((clamp(v, YMIN, YMAX) - YMIN) / (YMAX - YMIN)) * (y1 - y0);
      ctx.lineWidth = 1;
      for (let v = 10; v <= 50; v += 10) {
        const y = Math.round(yOf(v)) + 0.5;
        ctx.strokeStyle = c.rule;
        ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
        label(ctx, `${v} cm`, x0 - 5, y + 4, { color: c.muted, size: 11, align: 'right' });
      }
      const g = 1 - (1 - grow) ** 3;
      const cw = Math.min(70, (x1 - x0) * 0.17);
      const groups = [
        { cx: x0 + (x1 - x0) * 0.27, hs: S.hc, jit: one.jc, s: S.sc, col: c.muted, name: 'No fertiliser' },
        { cx: x0 + (x1 - x0) * 0.73, hs: S.ht, jit: one.jt, s: S.st, col: c.biology, name: 'Fertiliser' },
      ];
      const r = clamp(7 - n / 14, 3, 6);
      for (const G of groups) {
        G.hs.forEach((hgt, i) => {
          const x = G.cx + (G.jit[i] - 0.5) * 2 * cw;
          const y = yOf(YMIN + (hgt - YMIN) * g);
          if (n <= 20) {
            ctx.strokeStyle = G.col; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y); ctx.stroke();
            ctx.globalAlpha = 1;
          }
          ctx.fillStyle = G.col;
          ctx.globalAlpha = n > 30 ? 0.7 : 1;
          ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        });
        label(ctx, G.name, G.cx, y1 + 16, { color: c.ink, size: 12, align: 'center', weight: 600 });
        label(ctx, `average ${fmt(G.s.m, 1)} ± ${fmt(G.s.se, 1)} cm`, G.cx, y1 + 31, { color: c.muted, size: 11, align: 'center' });
        if (grow < 1) continue;
        // Average line and its uncertainty (error bar).
        const ym = yOf(G.s.m);
        ctx.strokeStyle = c.ink; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(G.cx - cw - 6, ym); ctx.lineTo(G.cx + cw + 6, ym); ctx.stroke();
        const ex = G.cx + cw + 12, ya = yOf(G.s.m + G.s.se), yb = yOf(G.s.m - G.s.se);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ex, ya); ctx.lineTo(ex, yb);
        ctx.moveTo(ex - 5, ya); ctx.lineTo(ex + 5, ya);
        ctx.moveTo(ex - 5, yb); ctx.lineTo(ex + 5, yb);
        ctx.stroke();
      }
      if (grow >= 1) {
        // The gap between the two averages.
        const xm = (groups[0].cx + groups[1].cx) / 2;
        const ya = yOf(S.sc.m), yb = yOf(S.st.m);
        ctx.setLineDash([3, 3]); ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(groups[0].cx + cw + 6, ya); ctx.lineTo(xm, ya); ctx.moveTo(xm, yb); ctx.lineTo(groups[1].cx - cw - 6, yb); ctx.stroke();
        ctx.setLineDash([]);
        if (Math.abs(yb - ya) > 10) arrow(ctx, xm, ya, xm, yb, { color: c.accent, width: 2, head: 7 });
        const sign = S.gap >= 0 ? '+' : '−';
        label(ctx, `gap ${sign}${fmt(Math.abs(S.gap), 1)} cm`, xm, Math.min(ya, yb) - 8, { color: c.accent, size: 12, align: 'center', weight: 600 });
      }
    }

    function drawRepeats(ctx, c, B) {
      label(ctx, 'The same trial, repeated 100 times', B.x, B.y + 12, { color: c.ink, size: 12, weight: 600 });
      const x0 = B.x + 8, x1 = B.x + B.w - 8;
      const y0 = B.y + 40, y1 = B.y + B.h - 30;
      const xOf = (gp) => x0 + ((clamp(gp, GMIN, GMAX) - GMIN) / (GMAX - GMIN)) * (x1 - x0);
      // Axis with ticks.
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x0, y1 + 0.5); ctx.lineTo(x1, y1 + 0.5); ctx.stroke();
      for (let v = -20; v <= 20; v += 10) {
        const x = Math.round(xOf(v)) + 0.5;
        ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y1 + 4); ctx.stroke();
        label(ctx, v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0', x, y1 + 16, { color: c.muted, size: 11, align: 'center' });
      }
      label(ctx, 'gap between averages (cm)', x1, y1 + 28, { color: c.muted, size: 11, align: 'right' });
      // No gap, and the true effect.
      const xz = Math.round(xOf(0)) + 0.5, xt = Math.round(xOf(MEAN * effect)) + 0.5;
      ctx.setLineDash([4, 4]); ctx.strokeStyle = c.faint;
      ctx.beginPath(); ctx.moveTo(xz, y0 - 6); ctx.lineTo(xz, y1); ctx.stroke();
      ctx.setLineDash([]);
      if (effect > 0) {
        ctx.strokeStyle = c.biology; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(xt, y0 - 6); ctx.lineTo(xt, y1); ctx.stroke();
        ctx.lineWidth = 1;
        label(ctx, 'no gap', xz - 4, y0 - 10, { color: c.muted, size: 11, align: 'right' });
        label(ctx, `true effect +${fmt(MEAN * effect, 1)} cm`, xt + 4, y0 - 10, { color: c.biology, size: 11 });
      } else {
        label(ctx, 'true effect: none', xz, y0 - 10, { color: c.muted, size: 11, align: 'center' });
      }
      // One dot per repeat; height on screen is only spread out so the dots do not overlap.
      const shown = Math.round(reveal * REPEATS);
      for (let k = 0; k < shown; k++) {
        const gp = S.gaps[k];
        const x = xOf(gp), y = y0 + 4 + reps[k].y * (y1 - y0 - 30);
        ctx.fillStyle = gp >= 0 ? c.biology : c.muted;
        ctx.globalAlpha = 0.8;
        ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Where the single trial falls among the repeats.
      const xs = xOf(S.gap);
      ctx.fillStyle = c.accent;
      ctx.beginPath(); ctx.moveTo(xs, y1 - 1); ctx.lineTo(xs - 6, y1 - 11); ctx.lineTo(xs + 6, y1 - 11); ctx.closePath(); ctx.fill();
      const lx = clamp(xs, x0 + 30, x1 - 30);
      label(ctx, 'your single trial', lx, y1 - 14, { color: c.accent, size: 11, align: 'center', weight: 600 });
    }
  },
};
