import { clamp, fmt, label, TAU } from '../kit.js';

// Growth model for a typical gut bacterium (like E. coli) in a nutrient broth flask.
// Sensitive (S) and rare antibiotic-resistant (R) cells compete for a shared food supply.

const R_MAX = Math.LN2 / (20 / 60); // 20-minute doubling time at optimum (~2.08 /h)
const BASE_K = 1.0e7;               // carrying capacity at 100% starting food
const S_INIT = 995;
const R_INIT = 5;

function growthRateAt(tempC) {
  if (tempC <= 5 || tempC >= 47) return 0;
  if (tempC <= 38) {
    const u = (tempC - 5) / 33;
    return R_MAX * Math.pow(u, 1.75);
  }
  return R_MAX * Math.cos(((tempC - 38) / 9) * (Math.PI / 2));
}

function heatDeathAt(tempC) {
  if (tempC <= 47) return 0;
  return 0.42 * Math.pow((tempC - 47) / 5, 1.6);
}

function fmtPop(n) {
  if (!Number.isFinite(n) || n < 0.5) return '0';
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)} million`;
  if (n >= 1e4) return `${Math.round(n / 1000)} 000`;
  if (n >= 1000) return `${Math.round(n / 100) / 10} 000`.replace('.0 ', ' ');
  return String(Math.round(n));
}

function fmtAxis(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M`;
  if (n >= 1e3) return `${Math.round(n / 1e3)}k`;
  return String(Math.round(n));
}

export default {
  id: 'microbes',
  title: 'Microbes: bacteria, viruses and fungi',
  field: 'biology',
  simple: [
    'Microbes are living things too small to see without a microscope, including bacteria, yeasts and other single-celled organisms.',
    'Most microbes are harmless or helpful: they make bread rise, turn milk into yoghurt, digest fibre in your gut and recycle dead matter.',
    'Bacteria multiply by splitting in two, as often as every twenty minutes in warm, food-rich places, which is why fridges slow food spoilage.',
  ],
  sections: [
    {
      title: 'An invisible world all around you',
      body: `<p>Wipe a finger across a kitchen table, a garden leaf or your own skin. Even when a surface looks spotless, it is home to millions of <span class="term" data-def="A living thing too small to see with the naked eye, such as a bacterium or a yeast cell.">microbes</span>.</p>
      <p>The most familiar microbes are <span class="term" data-def="Single-celled microbes that have no nucleus and reproduce by splitting in two.">bacteria</span>. A typical bacterium is a single tiny cell without a nucleus, about one to five thousandths of a millimetre across. Around twenty of them laid end to end would span the width of a human hair.</p>
      <p>Other microbes include archaea, single-celled <span class="term" data-def="A kingdom of living things that feed by breaking down organic matter, including mushrooms, moulds and single-celled yeasts.">fungi</span> such as baker’s yeast, and tiny pond-dwelling protists. <span class="term" data-def="A tiny packet of genetic material inside a protein coat that can only copy itself by taking over a living cell.">Viruses</span> are much smaller still and are not cells at all. A virus cannot eat or divide on its own; it must hijack a living host cell to make copies of itself.</p>`,
    },
    {
      title: 'Mostly helpful, not harmful',
      body: `<p>Many people hear the word microbe and think of disease. In fact, only a tiny fraction of microbes make humans sick. Most are harmless or vital for life.</p>
      <p>Inside your large intestine live trillions of helpful bacteria. They break down plant fibre that your own body cannot digest and make nutrients such as vitamin K. All told, your body carries roughly as many bacterial cells as human cells.</p>
      <p>Microbes also shape our food and our planet. Yeast eats sugar and releases carbon dioxide gas that makes bread dough rise, and it ferments fruit juice into alcohol. Bacteria turn milk into yoghurt and cheese, while soil microbes recycle dead leaves and turn nitrogen from the air into plant food.</p>`,
    },
    {
      title: 'Splitting in two, again and again',
      body: `<p>Leave cooked rice on a warm kitchen counter overnight and it can spoil by morning. Bacteria reproduce by growing and splitting in two. Under warm, food-rich conditions, a gut bacterium can double about every twenty minutes.</p>
      <p>One cell becomes two, then four, then eight, then sixteen. That pattern is <span class="term" data-def="Growth where a quantity doubles in a fixed time, rising slowly at first and then very steeply.">exponential growth</span>. In about seven hours, a single cell can become two million.</p>
      <p>A growing culture moves through four stages. First comes a short pause while cells adjust, then fast doubling, then a flat stage as food runs out, and finally decline. A fridge at about 4 °C slows bacteria to a crawl without killing them, while thorough cooking above 70 °C kills most of them.</p>`,
    },
    {
      title: 'Why antibiotics do not cure everything',
      body: `<p>Medicines called <span class="term" data-def="Medicines that kill bacteria or stop them from growing, without harming human cells.">antibiotics</span> target bacterial structures such as their cell walls or protein factories. Because viruses do not have cells or walls of their own, antibiotics cannot harm viruses at all.</p>
      <p>That is why antibiotics help with a bacterial ear or throat infection, but do nothing for a common cold or flu. Using antibiotics when they are not needed also has a dangerous side effect. If a few bacteria happen to carry a change that lets them survive the drug, those resistant cells keep dividing once their rivals are wiped out.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In the 1670s and 1680s the Dutch lensmaker Antonie van Leeuwenhoek peered through tiny handmade glass beads at pond water, pepper water and tooth scrapings, becoming the first person to see bacteria. Two centuries passed before scientists connected microbes to illness.</p>
      <p>Between the 1860s and 1880s, Louis Pasteur and Robert Koch proved the germ theory of disease, showing that specific microbes cause specific infections and spoil food. In 1928 Alexander Fleming noticed that a mould contaminating a petri dish killed nearby bacteria, leading to penicillin, the first widely used antibiotic.</p>
      <p>Modern estimates by Ron Sender, Shai Fuchs and Ron Milo in 2016 revised older claims and found that a typical human body carries about 1.3 bacterial cells for every human cell — roughly equal numbers.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab models one well-mixed species of gut bacterium with a smooth temperature curve and a single shared food supply. Real microbes vary hugely: some thrive in boiling hot springs or icy seas, and different bacteria divide in anything from twenty minutes to many hours. Real antibiotic treatment also depends on dose, timing and your immune system clearing the survivors, whereas the flask assumes a constant drug level and a small pre-existing resistant fraction.</p>`,
    },
  ],
  everyday: [
    'Keeping leftovers in a fridge at about 4 °C slows bacterial doubling to a crawl, though it does not kill them.',
    'Baker’s yeast releases tiny bubbles of carbon dioxide gas that lift bread dough before baking.',
    'Live bacteria ferment milk sugar into lactic acid, thickening milk into yoghurt and giving it a tangy taste.',
    'Washing hands with soap lifts microbes off skin before they can reach your mouth or food.',
  ],
  misconception: {
    wrong: 'Antibiotics cure colds and flu.',
    right: 'Colds and flu are caused by viruses, not bacteria. Antibiotics target bacterial cells and have no effect on viruses.',
  },
  relation: {
    formula: '<i>N</i> = <i>N</i><sub>0</sub> × 2<sup><i>t</i> / <i>t</i><sub>d</sub></sup>',
    meaning: 'During unrestricted growth, the cell count N equals the starting count N<sub>0</sub> multiplied by 2 raised to the number of doubling times t<sub>d</sub> that have passed in time t.',
  },
  tryThis: [
    'Watch the culture at 37 °C (body temperature): the population climbs steeply until food runs low and the curve flattens.',
    'Click “Fridge (4 °C)” and then “Reset” or drag Temperature to 4 °C. Growth stops almost completely, though cells stay alive.',
    'Drag Temperature above 50 °C and watch the heat kill the cells so the curve drops.',
    'Reset to 37 °C, switch on “Log scale”, and click “Add antibiotic”. Most cells die, then the rare resistant cells multiply and take over.',
  ],
  predict: {
    question: 'Bacteria in the flask are doubling fast at body temperature. You move the flask into a fridge at 4 °C. What happens to them?',
    options: ['The cold kills them all', 'They stop growing but stay alive', 'They keep growing just as fast'],
    answer: 1,
    check: 'Click “Fridge (4 °C)” and watch the curve and the “Live bacteria” readout.',
    explain: 'The curve goes flat and the count holds steady. Cold slows bacteria to a crawl without killing them, so they start growing again once the food warms up.',
  },
  quiz: [
    {
      q: 'You have a bad cold and ask your doctor for antibiotics. Why will they not help?',
      options: ['A cold is too mild for strong medicine', 'Colds are caused by viruses, which have no cells', 'Antibiotics take weeks to start working'],
      answer: 1,
      why: 'Colds are caused by viruses. Antibiotics attack bacterial parts such as cell walls, and viruses have no cells or walls of their own, so the drug has nothing to hit.',
    },
    {
      q: 'Cooked rice sits on a warm counter. One bacterium on it doubles every 20 minutes. Roughly how many could there be after seven hours?',
      options: ['About 21 cells', 'About 2 000 cells', 'About 2 million cells'],
      answer: 2,
      why: 'Seven hours holds 21 doublings: 2, 4, 8, 16 and on. That exponential growth turns one cell into about two million, which is why rice left out overnight can spoil.',
    },
    {
      q: 'Your gut is home to trillions of bacteria. What are most of them doing there?',
      options: ['Digesting plant fibre and making vitamin K', 'Waiting for a chance to make you ill', 'Nothing, since they are leftovers from meals'],
      answer: 0,
      why: 'Most gut bacteria are helpful. They break down plant fibre that your own body cannot digest, and they make nutrients such as vitamin K.',
    },
  ],
  sources: [
    { title: 'OpenStax Microbiology, ch. 1 — An Invisible World', url: 'https://openstax.org/books/microbiology/pages/1-introduction' },
    { title: 'OpenStax Biology 2e, ch. 22 — Prokaryotes: Bacteria and Archaea', url: 'https://openstax.org/books/biology-2e/pages/22-introduction' },
    { title: 'OpenStax Biology 2e, ch. 21 — Viruses', url: 'https://openstax.org/books/biology-2e/pages/21-introduction' },
    { title: 'World Health Organization — Antimicrobial resistance', url: 'https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 290, maxHeight: 500, label: 'Culture flask of bacteria and a live population-over-time graph' });
    const rand = lab.rng(31);

    let tempC = 37;
    let foodPct = 100;
    let logScale = false;

    let simT = 0;
    let tMax = 12;
    let S = S_INIT;
    let R = R_INIT;
    let food = 1.0; // fraction of initial food remaining (0..foodPct/100)
    let antibiotic = false;
    let abxTime = null;
    let history = [];

    // Decorative swimmer rods inside the flask (scaled visually to live count)
    const swimmers = Array.from({ length: 90 }, (_, i) => ({
      u: rand.range(0.12, 0.88),
      v: rand.range(0.10, 0.92),
      ang: rand.range(0, TAU),
      spd: rand.range(0.08, 0.22),
      seed: i,
    }));

    function reset(preAdvanceHours = 3.2) {
      simT = 0;
      tMax = 12;
      S = S_INIT;
      R = R_INIT;
      food = foodPct / 100;
      antibiotic = false;
      abxTime = null;
      history = [{ t: 0, n: S + R, r: R }];

      if (preAdvanceHours > 0) {
        const dtStep = 0.04;
        const steps = Math.round(preAdvanceHours / dtStep);
        for (let k = 0; k < steps; k++) advance(dtStep);
      }
      updateReadouts();
    }

    function advance(dh) {
      if (simT >= tMax) return;
      const dt = Math.min(dh, tMax - simT);
      const rBase = growthRateAt(tempC);
      const dHeat = heatDeathAt(tempC);
      const lag = clamp(0.18 + (simT / 0.65) * 0.82, 0.18, 1);
      const foodScale = foodPct / 100;
      const foodFrac = food / (food + 0.06 * foodScale + 1e-6);

      const growS = rBase * lag * foodFrac;
      const growR = rBase * 0.86 * lag * foodFrac; // slight fitness cost for resistance

      // Gentle stationary-phase turnover when food is exhausted
      const starveDeath = food < 0.015 * foodScale && tempC > 10 ? 0.05 : 0;
      const abxKillS = antibiotic ? (tempC <= 5 ? 0.45 : 3.2) : 0;

      const dS_grow = S * growS * dt;
      const dR_grow = R * growR * dt;
      const dS_die = S * (dHeat + starveDeath + abxKillS) * dt;
      const dR_die = R * (dHeat + starveDeath) * dt;

      S = Math.max(0, S + dS_grow - dS_die);
      R = Math.max(0, R + dR_grow - dR_die);

      const consumed = (dS_grow + dR_grow) / BASE_K;
      // Lysed sensitive cells return a small trickle of nutrients so resistant cells can rebound visibly.
      const recycled = antibiotic ? (dS_die / BASE_K) * 0.25 : 0;
      food = clamp(food - consumed + recycled, 0, foodScale);

      simT += dt;
      const last = history[history.length - 1];
      if (!last || simT - last.t >= 0.05 || simT >= tMax) {
        history.push({ t: simT, n: S + R, r: R });
      }
    }

    function phaseLabel() {
      const r = growthRateAt(tempC);
      if (tempC > 47) return 'Dying (too hot)';
      if (tempC <= 5) return 'Paused (fridge cold)';
      if (antibiotic && R > S * 2 && food > 0.03) return 'Resistant cells taking over';
      if (antibiotic && S > R) return 'Antibiotic killing bacteria';
      if (simT < 0.65) return 'Lag phase (adjusting)';
      if (food < 0.03 * (foodPct / 100)) return 'Food used up (steady)';
      if (r > 0) return 'Fast doubling';
      return 'Steady';
    }

    const tempSlider = lab.slider({
      label: 'Temperature',
      min: 0, max: 60, step: 1, value: tempC, unit: '°C', digits: 0,
      hint: 'Fridge ≈ 4 °C, body ≈ 37 °C, heat kills above ~47 °C.',
      onInput: (v) => { tempC = v; updateReadouts(); },
    });

    lab.slider({
      label: 'Starting food',
      min: 20, max: 200, step: 10, value: foodPct, unit: '%', digits: 0,
      hint: 'More food supports a larger final population.',
      onInput: (v) => { foodPct = v; reset(3.0); },
    });

    lab.toggle({
      label: 'Log scale',
      value: logScale,
      onChange: (v) => { logScale = v; },
    });

    lab.buttons([
      {
        label: 'Add antibiotic',
        kind: 'primary',
        onClick: () => {
          if (!antibiotic) {
            antibiotic = true;
            abxTime = simT;
            // Ensure room on the chart to watch the drop and resistant rebound.
            if (simT > tMax - 4.5) tMax = Math.min(20, Math.ceil(simT + 5.5));
            // If food was completely gone, add a small nutrient trickle from lysed cells so rebound is clear.
            if (food < 0.12 * (foodPct / 100)) food = Math.min(foodPct / 100, food + 0.18 * (foodPct / 100));
            if (R < 5) R = 5;
            updateReadouts();
          }
        },
      },
      {
        label: 'Fridge (4 °C)',
        onClick: () => tempSlider.set(4),
      },
      {
        label: 'Reset',
        onClick: () => {
          tempSlider.set(37);
          reset(3.2);
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'pop', label: 'Live bacteria' },
      { key: 'dbl', label: 'Doubling time' },
      { key: 'res', label: 'Resistant share' },
      { key: 'food', label: 'Food left' },
    ]);

    lab.caption('Culture flask (left) and live bacterial population (right). Warmth speeds doubling; cold pauses it; antibiotics leave resistant survivors behind.');

    function updateReadouts() {
      const total = S + R;
      out.set('pop', fmtPop(total));
      const r = growthRateAt(tempC);
      if (tempC > 47) out.set('dbl', 'Dying (too hot)');
      else if (r <= 1e-4) out.set('dbl', 'Stopped (cold)');
      else {
        const mins = (Math.LN2 / r) * 60;
        out.set('dbl', mins >= 120 ? fmt(mins / 60, 1, 'h') : fmt(mins, 0, 'min'));
      }
      const resShare = total > 1 ? (R / total) * 100 : 0;
      out.set('res', resShare < 1 && resShare > 0 ? `${resShare.toFixed(1)} %` : fmt(resShare, 0, '%'));
      const foodLeftPct = clamp((food / (foodPct / 100)) * 100, 0, 100);
      out.set('food', fmt(foodLeftPct, 0, '%'));
    }

    reset(3.2);

    let frame = 0;
    lab.loop((dt) => {
      // Advance ~0.55 simulated hours per real second while under tMax.
      if (simT < tMax) {
        const sub = 4;
        const dh = (dt * 0.55) / sub;
        for (let k = 0; k < sub; k++) advance(dh);
      }

      // Gently animate rods inside the flask (slower in cold, still when reducedMotion)
      if (!lab.reducedMotion) {
        const activity = tempC <= 5 ? 0.12 : tempC > 52 ? 0.08 : 0.7 + (tempC / 40) * 0.6;
        for (const sw of swimmers) {
          sw.ang += Math.sin(simT * 2.2 + sw.seed) * 1.4 * dt * activity;
          sw.u += Math.cos(sw.ang) * sw.spd * dt * activity;
          sw.v += Math.sin(sw.ang) * sw.spd * dt * activity;
          if (sw.u < 0.12) { sw.u = 0.12; sw.ang = Math.PI - sw.ang; }
          if (sw.u > 0.88) { sw.u = 0.88; sw.ang = Math.PI - sw.ang; }
          if (sw.v < 0.10) { sw.v = 0.10; sw.ang = -sw.ang; }
          if (sw.v > 0.92) { sw.v = 0.92; sw.ang = -sw.ang; }
        }
      }

      draw();
      if (frame++ % 8 === 0) updateReadouts();
    });

    function drawFlask(ctx, fx, fy, fw, fh, c) {
      const cx = fx + fw * 0.48;
      const neckW = Math.min(34, fw * 0.24);
      const baseW = Math.min(138, fw * 0.76);
      const topY = fy + 26;
      const neckBotY = topY + fh * 0.22;
      const botY = fy + fh - 38;
      const liquidTopY = neckBotY + (botY - neckBotY) * 0.24;

      label(ctx, 'Culture flask', fx + 6, fy + 16, { color: c.ink, size: 12.5, weight: 600 });

      const total = S + R;
      // Cloudiness (turbidity) grows logarithmically with live bacteria
      const turb = clamp((Math.log10(Math.max(10, total)) - 2) / 5.5, 0, 1);

      // Liquid trapezoid clip
      const halfAt = (y) => {
        const t = clamp((y - neckBotY) / (botY - neckBotY), 0, 1);
        return (neckW / 2) + t * ((baseW / 2) - (neckW / 2));
      };
      const topHalf = halfAt(liquidTopY);
      const botHalf = baseW / 2;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - topHalf, liquidTopY);
      ctx.lineTo(cx + topHalf, liquidTopY);
      ctx.lineTo(cx + botHalf, botY);
      ctx.lineTo(cx - botHalf, botY);
      ctx.closePath();

      // Broth colour shifts gently from clear straw to cloudy green as bacteria multiply
      ctx.fillStyle = c.warn;
      ctx.globalAlpha = 0.14;
      ctx.fill();
      ctx.fillStyle = c.accent;
      ctx.globalAlpha = 0.08 + turb * 0.36;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.clip();

      // Draw rod-shaped bacteria inside the liquid
      const visCount = Math.round(clamp(turb * swimmers.length, total > 5 ? 3 : 0, swimmers.length));
      const resRatio = total > 1 ? R / total : 0;
      const resCount = Math.round(visCount * resRatio);

      ctx.lineCap = 'round';
      for (let i = 0; i < visCount; i++) {
        const sw = swimmers[i];
        const py = liquidTopY + 5 + sw.v * (botY - liquidTopY - 10);
        const hw = halfAt(py) - 6;
        const px = cx + (sw.u * 2 - 1) * hw;
        const isRes = i < resCount || (antibiotic && resRatio > 0.5);
        ctx.strokeStyle = isRes ? c.hot : c.accent;
        ctx.lineWidth = 2.2;
        const len = 3.2;
        ctx.beginPath();
        ctx.moveTo(px - Math.cos(sw.ang) * len, py - Math.sin(sw.ang) * len);
        ctx.lineTo(px + Math.cos(sw.ang) * len, py + Math.sin(sw.ang) * len);
        ctx.stroke();
      }
      ctx.restore();

      // Liquid meniscus line
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx - topHalf + 1, liquidTopY);
      ctx.lineTo(cx + topHalf - 1, liquidTopY);
      ctx.stroke();

      // Flask outline
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - neckW / 2 - 3, topY);
      ctx.lineTo(cx - neckW / 2, topY + 3);
      ctx.lineTo(cx - neckW / 2, neckBotY);
      ctx.lineTo(cx - botHalf, botY - 4);
      ctx.quadraticCurveTo(cx - botHalf, botY, cx - botHalf + 6, botY);
      ctx.lineTo(cx + botHalf - 6, botY);
      ctx.quadraticCurveTo(cx + botHalf, botY, cx + botHalf, botY - 4);
      ctx.lineTo(cx + neckW / 2, neckBotY);
      ctx.lineTo(cx + neckW / 2, topY + 3);
      ctx.lineTo(cx + neckW / 2 + 3, topY);
      ctx.stroke();

      // Antibiotic pill badge if added
      if (antibiotic) {
        label(ctx, 'Antibiotic active', cx, topY + 14, { color: c.hot, size: 11, align: 'center', weight: 600 });
      }

      // Vertical thermometer beside the flask
      const tx = fx + fw - 18;
      const ty = topY + 8;
      const th = botY - ty - 6;
      ctx.fillStyle = c.rule;
      ctx.fillRect(tx - 3, ty, 6, th);
      const tFill = clamp(tempC / 60, 0, 1) * th;
      ctx.fillStyle = tempC > 47 ? c.hot : tempC <= 5 ? c.cold : c.accent;
      ctx.fillRect(tx - 3, ty + th - tFill, 6, tFill);
      // Mark 37 °C optimum tick
      const optY = ty + th * (1 - 37 / 60);
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(tx - 6, optY); ctx.lineTo(tx + 6, optY); ctx.stroke();
      label(ctx, `${fmt(tempC, 0, '°C')}`, tx, botY + 11, { color: c.muted, size: 11, align: 'center', font: 'mono' });

      // Food bar below flask
      const barW = Math.min(baseW, fw - 36);
      const barX = cx - barW / 2;
      const barY = botY + 16;
      const foodFrac = clamp(food / (foodPct / 100), 0, 1);
      ctx.fillStyle = c.rule;
      ctx.fillRect(barX, barY, barW, 5);
      ctx.fillStyle = c.warn;
      ctx.fillRect(barX, barY, barW * foodFrac, 5);
      label(ctx, `Food: ${fmt(foodFrac * 100, 0, '%')}`, cx, barY + 17, { color: c.muted, size: 11, align: 'center', font: 'mono' });
    }

    function drawChart(ctx, gx, gy, gw, gh, c) {
      const padL = 44;
      const padR = 12;
      const padT = 34;
      const padB = 34;
      const x0 = gx + padL;
      const y0 = gy + padT;
      const pw = Math.max(60, gw - padL - padR);
      const ph = Math.max(60, gh - padT - padB);

      // Chart heading + live phase badge
      label(ctx, logScale ? 'Population (log scale)' : 'Population over time', gx + 4, gy + 16, { color: c.ink, size: 12.5, weight: 600 });
      label(ctx, phaseLabel(), gx + gw - padR, gy + 16, { color: tempC > 47 ? c.hot : c.accent, size: 11.5, align: 'right', weight: 600 });

      // Y mapping
      let maxLinear = BASE_K * (foodPct / 100) * 1.1;
      for (const p of history) if (p.n > maxLinear) maxLinear = p.n * 1.1;
      const logMin = 1; // 10^1
      const logMax = 8; // 10^8

      const mx = (t) => x0 + (t / tMax) * pw;
      const my = (n) => {
        if (logScale) {
          const lv = clamp(Math.log10(Math.max(10, n)), logMin, logMax);
          return y0 + ph - ((lv - logMin) / (logMax - logMin)) * ph;
        }
        return y0 + ph - clamp(n / maxLinear, 0, 1) * ph;
      };

      // Grid lines & Y ticks
      ctx.save();
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      if (logScale) {
        const ticks = [2, 4, 6, 8];
        for (const e of ticks) {
          const py = Math.round(y0 + ph - ((e - logMin) / (logMax - logMin)) * ph) + 0.5;
          ctx.globalAlpha = 0.55;
          ctx.beginPath(); ctx.moveTo(x0, py); ctx.lineTo(x0 + pw, py); ctx.stroke();
          ctx.globalAlpha = 1;
          const sup = '⁰¹²³⁴⁵⁶⁷⁸⁹'[e];
          label(ctx, `10${sup}`, x0 - 6, py + 3, { color: c.muted, size: 11, align: 'right', font: 'mono' });
        }
      } else {
        for (let i = 0; i <= 4; i++) {
          const val = (maxLinear * i) / 4;
          const py = Math.round(y0 + ph - (ph * i) / 4) + 0.5;
          ctx.globalAlpha = i === 0 ? 1 : 0.55;
          ctx.beginPath(); ctx.moveTo(x0, py); ctx.lineTo(x0 + pw, py); ctx.stroke();
          ctx.globalAlpha = 1;
          label(ctx, fmtAxis(val), x0 - 6, py + 3, { color: c.muted, size: 11, align: 'right', font: 'mono' });
        }
      }
      // Y and X axes
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(x0 + 0.5, y0);
      ctx.lineTo(x0 + 0.5, y0 + ph);
      ctx.lineTo(x0 + pw, y0 + ph);
      ctx.stroke();

      // X ticks (hours)
      const stepH = tMax > 14 ? 4 : 3;
      for (let hTick = 0; hTick <= tMax; hTick += stepH) {
        const px = mx(hTick);
        label(ctx, `${hTick}h`, px, y0 + ph + 14, { color: c.muted, size: 11, align: 'center', font: 'mono' });
      }
      label(ctx, 'Time (hours)', x0 + pw, y0 + ph + 28, { color: c.muted, size: 11, align: 'right' });

      // Antibiotic marker line
      if (abxTime !== null) {
        const ax = mx(abxTime);
        ctx.save();
        ctx.strokeStyle = c.hot;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(ax, y0); ctx.lineTo(ax, y0 + ph); ctx.stroke();
        ctx.restore();
        label(ctx, 'Antibiotic', clamp(ax + 4, x0 + 4, x0 + pw - 58), y0 + 12, { color: c.hot, size: 11, weight: 600 });
      }

      // Plot total live population curve
      if (history.length > 1) {
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        history.forEach((p, i) => {
          const px = mx(p.t), py = my(p.n);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.stroke();

        // Plot resistant subpopulation once antibiotic is active (or in log scale)
        if (antibiotic || logScale) {
          ctx.strokeStyle = c.hot;
          ctx.lineWidth = 1.8;
          ctx.setLineDash([5, 3]);
          ctx.beginPath();
          history.forEach((p, i) => {
            const px = mx(p.t), py = my(p.r);
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          });
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Current point dot
        const cur = history[history.length - 1];
        ctx.fillStyle = c.accent;
        ctx.beginPath();
        ctx.arc(mx(cur.t), my(cur.n), 4, 0, TAU);
        ctx.fill();
      }

      // Legend bottom-left under axis
      ctx.fillStyle = c.accent;
      ctx.fillRect(x0, y0 + ph + 21, 12, 3);
      label(ctx, 'All live cells', x0 + 16, y0 + ph + 26, { color: c.muted, size: 11 });
      if (antibiotic || logScale) {
        ctx.fillStyle = c.hot;
        ctx.fillRect(x0 + 92, y0 + ph + 21, 12, 3);
        label(ctx, 'Resistant', x0 + 108, y0 + ph + 26, { color: c.muted, size: 11 });
      }
      ctx.restore();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const compact = w < 460;
      if (compact) {
        const topH = Math.round(h * 0.44);
        drawFlask(ctx, 8, 4, w - 16, topH - 4, c);
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(12, topH + 2.5); ctx.lineTo(w - 12, topH + 2.5); ctx.stroke();
        drawChart(ctx, 8, topH + 8, w - 16, h - topH - 12, c);
      } else {
        const leftW = Math.round(w * 0.36);
        drawFlask(ctx, 8, 6, leftW - 12, h - 12, c);
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(leftW + 0.5, 14); ctx.lineTo(leftW + 0.5, h - 14); ctx.stroke();
        drawChart(ctx, leftW + 8, 6, w - leftW - 14, h - 12, c);
      }
    }
  },
};
