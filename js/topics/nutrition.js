import { clamp, fmt, label, fontFamily } from '../kit.js';

// Lab model: a meal builder. Each food is one typical portion; nutrient grams per portion are worked out
// from USDA FoodData Central (SR Legacy) values per 100 g:
//   white bread 174924, cooked white rice 168878, raw egg 171287, cheddar 173414, apple with skin 171688,
//   milk chocolate 167587, olive oil 171413, cola 174852.
// "Carbohydrate" here is available carbohydrate (USDA carbohydrate by difference minus fibre); fibre is
// counted separately at 2 kcal/g, as in the FAO "more extensive general factor" system and on UK/EU labels.
// Energy factors (FAO 2003): carbohydrate 4, protein 4, fat 9, fibre 2 kcal per gram. 1 kcal = 4.184 kJ.
// Brisk walking: Harvard Health Publishing lists 133 kcal (3.5 mph) to 175 kcal (4 mph) per 30 minutes for a
// 155 lb (70 kg) person, i.e. about 4.4–5.8 kcal a minute; the lab shows the matching time range, labelled "about".

const NUTRIENTS = [
  { key: 'carb', name: 'Carbohydrate', kcal: 4, color: 'warn' },
  { key: 'protein', name: 'Protein', kcal: 4, color: 'physics' },
  { key: 'fat', name: 'Fat', kcal: 9, color: 'earth' },
  { key: 'fibre', name: 'Fibre', kcal: 2, color: 'biology' },
];
const FOODS = [
  { key: 'bread', label: 'Bread', portion: 'slice of white bread, 36 g', carb: 16.8, protein: 3.2, fat: 1.2, fibre: 1.0 },
  { key: 'rice', label: 'Rice', portion: 'portion of boiled rice, 150 g', carb: 41.7, protein: 4.0, fat: 0.4, fibre: 0.6 },
  { key: 'egg', label: 'Egg', portion: 'large egg, 50 g', carb: 0.4, protein: 6.3, fat: 4.8, fibre: 0 },
  { key: 'cheese', label: 'Cheese', portion: 'piece of cheddar, 30 g', carb: 1.0, protein: 6.9, fat: 10.0, fibre: 0 },
  { key: 'apple', label: 'Apple', portion: 'medium apple, 180 g', carb: 20.5, protein: 0.5, fat: 0.3, fibre: 4.3 },
  { key: 'choc', label: 'Chocolate', portion: 'milk chocolate bar, 45 g', carb: 25.2, protein: 3.4, fat: 13.4, fibre: 1.5 },
  { key: 'oil', label: 'Olive oil', portion: 'tablespoon of olive oil, 14 g', carb: 0, protein: 0, fat: 14.0, fibre: 0 },
  { key: 'cola', label: 'Cola', portion: '330 ml can of sugary cola', carb: 35.0, protein: 0, fat: 0, fibre: 0 },
];
const KJ_PER_KCAL = 4.184;
const MAX_EACH = 9;
const kcalOf = (f) => NUTRIENTS.reduce((s, n) => s + f[n.key] * n.kcal, 0);

export default {
  id: 'nutrition',
  title: 'Food, energy and a balanced diet',
  field: 'biology',
  simple: [
    'Food is fuel that keeps your body running, and building material that lets it grow and repair itself.',
    'Fat holds about twice as much energy per gram as starch, sugar or protein. Even at rest, your body uses energy all day.',
    'Food labels show the energy in each portion, so you can compare a slice of bread with a bar of chocolate.',
  ],
  sections: [
    {
      title: 'Food is fuel and building material',
      body: `<p>Food does two jobs. It is fuel that keeps every cell in your body running. It is also building material for growing and for repairing the body. The useful substances in food are called <span class="term" data-def="The substances in food that the body uses for energy, growth and repair, such as protein, fat and vitamins.">nutrients</span>.</p>
      <p>Three nutrients carry most of the energy. <span class="term" data-def="Starch and sugars, found in bread, rice, potatoes and fruit. The body’s main fuel.">Carbohydrates</span> are the body’s main fuel. <span class="term" data-def="A nutrient made of long chains. The body takes it apart and rebuilds it into muscle, skin and many other parts.">Protein</span>, in eggs, beans, fish and milk, builds and repairs muscle and other parts. Fat is fuel too, and it also forms part of the thin skin around every cell.</p>
      <p>Other nutrients are needed in small amounts. Vitamins and minerals each do many small jobs, from building bones to carrying oxygen in the blood. <span class="term" data-def="The parts of plant foods that the body cannot fully digest. It keeps the gut working well.">Fibre</span> keeps the gut working well. You also need water every day.</p>`,
    },
    {
      title: 'Measuring the energy in food',
      body: `<p>Food labels give energy in <span class="term" data-def="The unit of food energy on labels, often written kcal. When people say calories about food, they mean kilocalories.">kilocalories</span>, and often in kilojoules as well. One kilocalorie is a little over four kilojoules. When people talk about the “calories” in food, they mean kilocalories.</p>
      <p>Each nutrient packs a different amount of energy. A gram of carbohydrates or protein gives about 4 kilocalories. A gram of fat gives about 9, more than twice as much. Fibre gives only about 2, because the body cannot fully digest it.</p>
      <p>That is why a spoonful of oil holds more energy than a whole apple. Oil is almost pure fat. An apple is mostly water, and water gives no energy at all.</p>`,
    },
    {
      title: 'Where the energy goes',
      body: `<p>Your body uses energy even while you sleep. Your heart beats, your lungs breathe, your brain works and your body stays warm. This energy for staying alive is called <span class="term" data-def="The energy the body uses at complete rest, to keep the heart, lungs, brain and other organs working and the body warm.">basal metabolism</span>.</p>
      <p>For most people, basal metabolism uses about half to two thirds of the day’s energy. The rest goes on moving around and on digesting food. So even a quiet day at a desk uses a lot of energy.</p>
      <p>How much energy you need depends on your size, age and how active you are. As a rough guide, an average woman needs about 2000 kilocalories a day and an average man about 2500. A day of 2000 kilocalories holds about as much energy as 21 slices of white bread.</p>`,
    },
    {
      title: 'Energy in, energy out',
      body: `<p>If you take in more energy than you use, week after week, your body stores the extra, mostly as fat. If you take in less, it draws on those stores. It makes no difference whether the extra came from fat, sugar or protein.</p>
      <p>The body also adapts. When you eat less, it starts to use a little less. So body weight changes more slowly than simple sums suggest.</p>
      <p>Energy is only part of the story. Two meals with the same energy can be very different. One may keep you full for longer, or bring more protein, vitamins or fibre. That is why health experts suggest eating many kinds of food. For anyone over ten, that includes at least 400 grams of fruit and vegetables a day, about five portions.</p>`,
    },
    {
      title: 'Kilocalories, kilojoules and food labels',
      deeper: true,
      body: `<p>One kilocalorie is 4.184 kilojoules. It is the heat needed to warm one litre of water by one degree Celsius. Some labels write it as “Calorie” with a capital C. Scientists prefer the kilojoule, so many labels give both.</p>
      <p>Per gram, the standard factors are: carbohydrate 17 kJ (4 kcal), protein 17 kJ (4 kcal), fat 37 kJ (9 kcal), alcohol 29 kJ (7 kcal) and fibre 8 kJ (2 kcal). Most labels work out energy by multiplying the grams of each nutrient by these factors. So the label value is a calculated estimate, not a measurement of the food itself.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>The 4–9–4 factors come from W. O. Atwater and his colleagues at the US Department of Agriculture’s experiment station in Storrs, Connecticut, at the end of the nineteenth century. They burned foods to measure the heat they release. Then they subtracted the energy people lose because digestion is never complete, and the energy that leaves the body in urine.</p>
      <p>In Atwater’s original system, fibre was counted with the carbohydrate. Later systems split them, because fibre gives much less energy.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>Each food is one typical portion, using average values from the US food composition tables. Real brands, recipes and portion sizes differ. The lab counts only energy and the four nutrients that carry it. It ignores vitamins, minerals, salt and water, and how full a food keeps you.</p>
      <p>The daily needs of 2000 and 2500 kcal are rough averages; a growing teenager, an athlete or an older adult needs different amounts. The walking time uses Harvard Health estimates for a 70 kg adult walking at about 5.5–6.5 km/h, who uses about 4.5–6 kcal a minute. It is only a rough guide. The general factors are averages too: the body gets slightly different energy from different foods.</p>`,
    },
  ],
  everyday: [
    'Food labels list energy per 100 g and per portion, in kilojoules (kJ) and kilocalories (kcal).',
    'Nuts, oils and cheese pack a lot of energy into a small bite, because they are rich in fat.',
    'A big bowl of salad or fruit holds less energy than its size suggests: it is mostly water.',
    'After a long walk or a swim you feel hungry: your body has used energy and asks for more.',
    'Growing teenagers and athletes need more energy each day than people who sit for most of it.',
  ],
  misconception: {
    wrong: 'Fat in food makes you fat, but energy from sugar or bread does not count.',
    right: 'Energy is energy. Extra energy from any nutrient is stored, mostly as body fat. Fat packs more energy per gram, but what matters is the total over weeks — and foods also differ in how full they keep you and what else they bring.',
  },
  relation: {
    formula: 'energy (kcal) ≈ 4 × carbohydrate + 4 × protein + 9 × fat + 2 × fibre',
    meaning: 'Each nutrient is in grams. Multiply the kilocalories by 4.184 to get kilojoules (kJ).',
  },
  tryThis: [
    'Look at the plate already set: a cheese sandwich and an apple. Compare the two bars: fat’s share of the energy is about twice its share of the weight.',
    'Choose Olive oil and press Add one. One tablespoon adds about 125 kcal — more than the whole apple.',
    'Press Clear plate, choose Rice and add three portions. The energy is nearly all carbohydrate, a bit over a quarter of a 2000 kcal day.',
    'Switch Daily need to 2500 kcal. The same meal is now a smaller share of the day.',
    'Press Clear plate, then add one Cola. Brisk walking for about 25–30 minutes uses the same energy as one can.',
  ],
  predict: {
    question: 'One medium apple (about 180 g) or one tablespoon of olive oil (about 14 g): which gives your body more energy?',
    options: ['The apple, because it is much bigger', 'The olive oil', 'About the same'],
    answer: 1,
    check: 'Press Clear plate, add one Apple and read the energy. Then clear it and add one Olive oil.',
    explain: 'The tablespoon of oil gives about 125 kcal, the apple about 95. Oil is almost pure fat, about 9 kcal per gram; the apple is mostly water, which gives no energy.',
  },
  quiz: [
    {
      q: 'A bag of nuts and a bag of grapes weigh the same. Which one most likely holds more energy?',
      options: ['The nuts, because they are rich in fat', 'The grapes, because they are full of sugar', 'Neither, since equal weights hold equal energy'],
      answer: 0,
      why: 'Fat gives about 9 kcal per gram; sugar gives about 4. Grapes are also mostly water, which gives no energy, so weight for weight the nuts hold far more.',
    },
    {
      q: 'You spend a whole day resting in bed. Roughly how much of your usual day’s energy does your body still use?',
      options: ['Almost none, since you hardly move', 'About a tenth, for breathing', 'About half to two thirds of it'],
      answer: 2,
      why: 'Basal metabolism — keeping your heart, lungs and brain working and your body warm — uses about half to two thirds of a typical day’s energy, even at rest.',
    },
    {
      q: 'For months, someone eats a little more bread each day than their body uses. What happens to the extra energy?',
      options: ['Nothing, because bread has very little fat', 'Most of it is stored as body fat', 'It is all lost as heat at night'],
      answer: 1,
      why: 'Extra energy from any nutrient is stored, mostly as fat, whether it came from fat, sugar or starch. The body adapts a little, so the change is smaller than simple sums suggest.',
    },
  ],
  sources: [
    { title: 'NHS — Understanding calories', url: 'https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/understanding-calories/' },
    { title: 'FAO (2003) — Food energy: methods of analysis and conversion factors, ch. 3', url: 'https://www.fao.org/4/y5022e/y5022e04.htm' },
    { title: 'FAO/WHO/UNU (2004) — Human energy requirements, energy expenditure', url: 'https://www.fao.org/4/y5686e/y5686e04.htm' },
    { title: 'WHO — Healthy diet fact sheet', url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet' },
    { title: 'USDA FoodData Central (SR Legacy food composition data)', url: 'https://fdc.nal.usda.gov/' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 480, maxHeight: 520, label: 'A plate of food with bars showing its nutrients by weight, its energy and its share of a day' });
    const counts = Object.fromEntries(FOODS.map((f) => [f.key, 0]));
    Object.assign(counts, { bread: 2, cheese: 1, apple: 1 });
    let selected = FOODS[0];
    let day = 2000;

    lab.choice({
      label: 'Food',
      options: FOODS.map((f) => ({ value: f.key, label: f.label })),
      value: selected.key,
      onChange: (v) => { selected = FOODS.find((f) => f.key === v); },
    });
    lab.buttons([
      {
        label: 'Add one', kind: 'primary',
        onClick: () => {
          if (counts[selected.key] >= MAX_EACH) { lab.announce(`The plate holds at most ${MAX_EACH} of each food.`); return; }
          counts[selected.key] += 1;
        },
      },
      { label: 'Take one off', onClick: () => { counts[selected.key] = Math.max(0, counts[selected.key] - 1); } },
      { label: 'Clear plate', onClick: () => { for (const k in counts) counts[k] = 0; } },
    ]);
    lab.choice({
      label: 'Daily need',
      options: [{ value: 2000, label: '2000 kcal' }, { value: 2500, label: '2500 kcal' }],
      value: day,
      onChange: (v) => { day = v; },
    });
    const out = lab.readouts([
      { key: 'one', label: 'One portion' },
      { key: 'energy', label: 'Meal energy' },
      { key: 'share', label: 'Share of the day' },
      { key: 'walk', label: 'Brisk walking' },
    ]);
    lab.caption('Typical portions with average food-table values. Energy is worked out from the grams of each nutrient, as on food labels.');

    function totals() {
      const t = { carb: 0, protein: 0, fat: 0, fibre: 0 };
      for (const f of FOODS) for (const n of NUTRIENTS) t[n.key] += counts[f.key] * f[n.key];
      const kcal = NUTRIENTS.reduce((s, n) => s + t[n.key] * n.kcal, 0);
      const grams = NUTRIENTS.reduce((s, n) => s + t[n.key], 0);
      return { t, kcal, grams };
    }
    const roundWalk = (m) => (m < 10 ? Math.max(1, Math.round(m)) : Math.round(m / 5) * 5);

    lab.loop(() => {
      const tot = totals();
      draw(tot);
      const one = kcalOf(selected);
      out.set('one', `${fmt(one, 0, 'kcal')} (${fmt(one * KJ_PER_KCAL, 0, 'kJ')})`);
      out.set('energy', `${fmt(tot.kcal, 0, 'kcal')} = ${fmt(tot.kcal * KJ_PER_KCAL, 0, 'kJ')}`);
      out.set('share', fmt((100 * tot.kcal) / day, 0, '%'));
      if (tot.kcal < 1) out.set('walk', '—');
      else {
        const a = roundWalk(tot.kcal / (175 / 30)), b = roundWalk(tot.kcal / (133 / 30));
        out.set('walk', a === b ? `about ${a} min` : `about ${a}–${b} min`);
      }
    });

    function drawFood(ctx, key, x, y, s, c) {
      // Simple pictures, s = size in px. Colours are mid-tones that read on light and dark plates.
      ctx.save();
      ctx.translate(x, y);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = c.ink;
      const round = (w, h, r) => { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, r); };
      if (key === 'bread') {
        ctx.fillStyle = '#c98f4a'; round(s * 0.9, s * 0.85, s * 0.3); ctx.fill();
        ctx.fillStyle = '#f0dcae'; round(s * 0.7, s * 0.65, s * 0.22); ctx.fill();
      } else if (key === 'rice') {
        ctx.fillStyle = '#9aa8b5'; ctx.beginPath(); ctx.ellipse(0, s * 0.2, s * 0.5, s * 0.18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f4f1e6'; ctx.beginPath(); ctx.ellipse(0, s * 0.1, s * 0.42, s * 0.32, 0, Math.PI, 0); ctx.fill();
      } else if (key === 'egg') {
        ctx.fillStyle = '#f4f1e6'; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.48, s * 0.38, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f2b318'; ctx.beginPath(); ctx.arc(s * 0.04, 0, s * 0.16, 0, Math.PI * 2); ctx.fill();
      } else if (key === 'cheese') {
        ctx.fillStyle = '#f0c24b'; ctx.beginPath(); ctx.moveTo(-s * 0.45, s * 0.3); ctx.lineTo(s * 0.45, s * 0.3); ctx.lineTo(s * 0.45, -s * 0.1); ctx.lineTo(-s * 0.45, -s * 0.3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#c99a2e'; ctx.beginPath(); ctx.arc(-s * 0.05, s * 0.08, s * 0.07, 0, Math.PI * 2); ctx.arc(s * 0.22, s * 0.15, s * 0.05, 0, Math.PI * 2); ctx.fill();
      } else if (key === 'apple') {
        ctx.fillStyle = '#c83a2e'; ctx.beginPath(); ctx.arc(-s * 0.15, s * 0.05, s * 0.3, 0, Math.PI * 2); ctx.arc(s * 0.15, s * 0.05, s * 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -s * 0.2); ctx.lineTo(s * 0.05, -s * 0.42); ctx.stroke();
        ctx.fillStyle = '#4c9a4a'; ctx.beginPath(); ctx.ellipse(s * 0.17, -s * 0.36, s * 0.12, s * 0.06, -0.4, 0, Math.PI * 2); ctx.fill();
      } else if (key === 'choc') {
        ctx.fillStyle = '#6b3f26'; round(s * 0.95, s * 0.55, 3); ctx.fill();
        ctx.strokeStyle = '#8c5a3a'; ctx.lineWidth = 1;
        ctx.beginPath(); for (const fx of [-0.16, 0.16]) { ctx.moveTo(fx * s, -s * 0.27); ctx.lineTo(fx * s, s * 0.27); } ctx.moveTo(-s * 0.47, 0); ctx.lineTo(s * 0.47, 0); ctx.stroke();
      } else if (key === 'oil') {
        ctx.fillStyle = '#9aa8b5'; ctx.beginPath(); ctx.ellipse(-s * 0.05, s * 0.05, s * 0.32, s * 0.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(s * 0.2, -s * 0.02, s * 0.32, s * 0.08);
        ctx.fillStyle = '#c7b23a'; ctx.beginPath(); ctx.ellipse(-s * 0.05, s * 0.05, s * 0.24, s * 0.13, 0, 0, Math.PI * 2); ctx.fill();
      } else if (key === 'cola') {
        ctx.fillStyle = '#b3261e'; round(s * 0.5, s * 0.9, 4); ctx.fill();
        ctx.fillStyle = '#c9ccd1'; ctx.fillRect(-s * 0.25, -s * 0.45, s * 0.5, s * 0.08); ctx.fillRect(-s * 0.25, s * 0.37, s * 0.5, s * 0.08);
      }
      ctx.restore();
    }

    function stackedBar(ctx, x, y, w, h, parts, c, unit) {
      const total = parts.reduce((s, p) => s + p.v, 0);
      ctx.fillStyle = c.paper; ctx.fillRect(x, y, w, h);
      if (total <= 0) {
        ctx.strokeStyle = c.rule; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
        label(ctx, 'empty plate', x + 8, y + h / 2 + 4, { color: c.faint, size: 11 });
        return;
      }
      let px = x;
      for (const p of parts) {
        const pw = (p.v / total) * w;
        if (pw <= 0) continue;
        ctx.fillStyle = p.color; ctx.fillRect(px, y, pw, h);
        const share = Math.round((100 * p.v) / total);
        const text = `${share}%`;
        if (pw > 34) label(ctx, text, px + pw / 2, y + h / 2 + 4, { color: c.paper, size: 11, weight: 700, align: 'center' });
        px += pw;
      }
      ctx.strokeStyle = c.rule; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      label(ctx, unit, x + w, y - 6, { color: c.muted, size: 11, align: 'right' });
    }

    function draw({ t, kcal, grams }) {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const pad = 12;
      const wide = w >= 600;

      // ---- Plate ----
      const onPlate = FOODS.filter((f) => counts[f.key] > 0);
      const n = onPlate.length;
      let pcx, pcy, prx, pry, gridW, gridH, cols;
      if (wide) {
        const R = Math.min(175, (h - 2 * pad) / 2, w * 0.22);
        pcx = pad + R; pcy = h / 2; prx = pry = R;
        gridW = gridH = R * 1.3;
        cols = Math.max(1, Math.ceil(Math.sqrt(n)));
      } else {
        cols = clamp(n, 1, 3);
        const rows = Math.max(1, Math.ceil(n / cols));
        gridH = rows * 54;
        pry = Math.max(62, gridH / 2 / 0.78);
        prx = (w - 2 * pad) / 2;
        pcx = w / 2; pcy = pad + pry;
        gridW = prx * 2 * 0.66;
      }
      ctx.fillStyle = c.panel; ctx.strokeStyle = c.rule; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(pcx, pcy, prx - 2, pry - 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(pcx, pcy, prx * 0.8, pry * 0.8, 0, 0, Math.PI * 2); ctx.stroke();
      if (!n) {
        label(ctx, 'Empty plate: choose a food', pcx, pcy - 2, { color: c.muted, size: 12, align: 'center' });
        label(ctx, 'and press “Add one”', pcx, pcy + 14, { color: c.muted, size: 12, align: 'center' });
      } else {
        // Grid of food pictures inside the plate's inner rim; a badge shows how many portions.
        const rows = Math.ceil(n / cols);
        const cw = gridW / cols, ch = gridH / rows;
        const s = clamp(Math.min(cw * 0.7, ch - 18), 20, 44);
        onPlate.forEach((f, i) => {
          const r = Math.floor(i / cols), col = i % cols;
          const inRow = r === rows - 1 ? n - r * cols : cols;
          const x = pcx - (inRow * cw) / 2 + cw * (col + 0.5);
          const y = pcy - gridH / 2 + ch * (r + 0.5) - 7;
          drawFood(ctx, f.key, x, y, s, c);
          label(ctx, f.label, x, y + s / 2 + 13, { color: c.ink, size: 11, align: 'center', weight: f === selected ? 700 : 500 });
          if (counts[f.key] > 1) {
            const bxx = x + s * 0.5 + 6, byy = y - s * 0.12;
            ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(bxx, byy, 10, 0, Math.PI * 2); ctx.fill();
            label(ctx, `×${counts[f.key]}`, bxx, byy + 4, { color: c.paper, size: 11, weight: 700, align: 'center' });
          }
        });
      }

      // ---- Bars ----
      const bx = wide ? pcx + prx + 28 : pad;
      const bw = w - bx - pad;
      let y = wide ? Math.max(pad + 8, (h - 220) / 2) : pcy + pry + 18;
      const barH = 22;
      const gap = wide ? 30 : 22;
      const parts = (scale) => NUTRIENTS.map((n) => ({ v: t[n.key] * (scale ? n.kcal : 1), color: c[n.color] }));

      label(ctx, `What the meal is made of (${fmt(grams, 0, 'g')} of nutrients)`, bx, y + 4, { color: c.ink, size: 12, weight: 600 });
      y += 12;
      stackedBar(ctx, bx, y, bw, barH, parts(false), c, '');
      y += barH + gap;
      label(ctx, `Where its energy comes from (${fmt(kcal, 0, 'kcal')})`, bx, y + 4, { color: c.ink, size: 12, weight: 600 });
      y += 12;
      stackedBar(ctx, bx, y, bw, barH, parts(true), c, '');
      y += barH + 12;

      // Legend
      let lx = bx;
      for (const n of NUTRIENTS) {
        const text = `${n.name} ${n.kcal} kcal/g`;
        ctx.font = `500 11px ${fontFamily('ui')}`;
        const tw = ctx.measureText(text).width + 22;
        if (lx + tw > bx + bw && lx > bx) { lx = bx; y += 17; }
        ctx.fillStyle = c[n.color]; ctx.fillRect(lx, y, 10, 10);
        label(ctx, text, lx + 14, y + 9, { color: c.muted, size: 11 });
        lx += tw;
      }
      y += 17 + gap - 6;

      // Share of the day
      label(ctx, `Share of a ${day} kcal day`, bx, y + 4, { color: c.ink, size: 12, weight: 600 });
      y += 12;
      const frac = kcal / day;
      const full = Math.max(1, frac);
      ctx.fillStyle = c.paper; ctx.fillRect(bx, y, bw, barH);
      ctx.fillStyle = c.accent; ctx.fillRect(bx, y, (bw * frac) / full, barH);
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, y + 0.5, bw - 1, barH - 1);
      const dayX = bx + bw / full;
      ctx.strokeStyle = c.ink; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(dayX - 0.5, y - 4); ctx.lineTo(dayX - 0.5, y + barH + 4); ctx.stroke();
      ctx.setLineDash([]);
      const pctText = fmt(100 * frac, 0, '%');
      const fillEnd = bx + (bw * frac) / full;
      if (fillEnd - bx > 46) label(ctx, pctText, fillEnd - 6, y + barH / 2 + 4, { color: c.paper, size: 11, weight: 700, align: 'right' });
      else label(ctx, pctText, fillEnd + 6, y + barH / 2 + 4, { color: c.ink, size: 11, weight: 700 });
      label(ctx, 'one day', dayX - 4, y + barH + 15, { color: c.muted, size: 11, align: 'right' });
    }
  },
};
