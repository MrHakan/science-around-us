import { clamp, fmt, label, arrow, fontFamily } from '../kit.js';

// Lab model 1, settling jar: grains of quartz (2650 kg/m³) sink through 12 cm of still water at 20 °C.
// Sinking speed uses the Ferguson & Church (2004) formula for natural grains,
//   w = R g d² / (C1 ν + sqrt(0.75 C2 R g d³)),  R = 1.65, ν = 1.0e-6 m²/s, C1 = 18, C2 = 1,
// which equals Stokes' law (w ∝ d²) for small grains and gives the slower speeds of large grains:
// sand 0.2 mm ≈ 2 cm/s, silt 0.02 mm ≈ 0.35 mm/s, clay 0.002 mm ≈ 0.004 mm/s (about 9 h to fall 12 cm).
// Every grain starts evenly mixed and falls at its own constant speed; the deposit is built from what has
// arrived, so layers sort by size. Time runs faster than real life by the chosen factor (shown).
// Model 2, rock cycle: a sample rock changes by the process the reader picks (textbook pathways).

const H = 0.12; // water depth, m
const ws = (d) => (1.65 * 9.81 * d * d) / (18e-6 + Math.sqrt(0.75 * 1.65 * 9.81 * d * d * d));
const CLASSES = [
  { key: 'gravel', name: 'Gravel', range: 'over 2 mm', rep: 4e-3, color: '#8f877c', bins: [3e-3, 6e-3], share: 0.1, dots: 8, r: 4.5 },
  { key: 'sand', name: 'Sand', range: '0.06–2 mm', rep: 2e-4, color: '#d6ad62', bins: [1e-4, 2e-4, 5e-4, 1e-3], share: 0.4, dots: 30, r: 1.8 },
  { key: 'silt', name: 'Silt', range: '0.002–0.06 mm', rep: 2e-5, color: '#a5815b', bins: [5e-6, 1e-5, 2e-5, 4e-5], share: 0.3, dots: 40, r: 0.9 },
  { key: 'clay', name: 'Clay', range: 'under 0.002 mm', rep: 2e-6, color: '#78655a', bins: [7e-7, 1.2e-6, 1.8e-6], share: 0.2, dots: 0, r: 0 },
];
for (const k of CLASSES) k.binV = k.bins.map(ws);

const fmtTime = (s) => {
  if (s < 1) return 'under 1 s';
  if (s < 90) return `${fmt(s, 0)} s`;
  if (s < 5400) return `${fmt(s / 60, 0)} min`;
  if (s < 172800) return `${fmt(s / 3600, s < 36000 ? 1 : 0)} h`;
  return `${fmt(s / 86400, 1)} days`;
};
const fmtSpeed = (v) => (v >= 0.01 ? `${fmt(v * 100, v < 0.1 ? 1 : 0)} cm/s` : v >= 1e-4 ? `${fmt(v * 1000, 2)} mm/s` : `${fmt(v * 1000, 3)} mm/s`);
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

const NODES = {
  sediment: { name: 'Sediment', angle: -90 },
  sedimentary: { name: 'Sedimentary rock', angle: -18 },
  metamorphic: { name: 'Metamorphic rock', angle: 54 },
  melt: { name: 'Melted rock', angle: 126 },
  igneous: { name: 'Igneous rock', angle: 198 },
};
const MAIN = [['igneous', 'sediment', 'weathering'], ['sediment', 'sedimentary', 'burial'], ['sedimentary', 'metamorphic', 'heat & pressure'], ['metamorphic', 'melt', 'melting'], ['melt', 'igneous', 'cooling']];
const ROCKS = {
  granite: { name: 'Granite', node: 'igneous', how: 'Magma cooled slowly underground, so big crystals of quartz, feldspar and mica grew.', tex: 'granite' },
  basalt: { name: 'Basalt', node: 'igneous', how: 'Lava cooled fast at the surface, so its crystals are too small to see.', tex: 'basalt' },
  sand: { name: 'Sand', node: 'sediment', how: 'Weathering broke rock into loose grains, mostly hard quartz.', tex: 'sand' },
  mud: { name: 'Mud', node: 'sediment', how: 'Weathering turned rock into fine silt and clay, carried away by rivers.', tex: 'mud' },
  shells: { name: 'Shells', node: 'sediment', how: 'Minerals dissolved out of the rock reach the sea, where creatures build shells from them.', tex: 'shells' },
  sandstone: { name: 'Sandstone', node: 'sedimentary', how: 'Buried sand grains were pressed together and cemented into rock.', tex: 'sandstone' },
  shale: { name: 'Shale', node: 'sedimentary', how: 'Buried mud was squeezed into thin layers of rock.', tex: 'shale' },
  limestone: { name: 'Limestone', node: 'sedimentary', how: 'Buried shells were pressed and cemented into rock, often with fossils.', tex: 'limestone' },
  quartzite: { name: 'Quartzite', node: 'metamorphic', how: 'Heat and pressure fused the sand grains of sandstone into hard rock.', tex: 'quartzite' },
  slate: { name: 'Slate', node: 'metamorphic', how: 'Heat and pressure changed shale into rock that splits into thin sheets.', tex: 'slate' },
  schist: { name: 'Schist', node: 'metamorphic', how: 'More heat and pressure grew new shiny, flaky minerals, so the rock splits in wavy layers.', tex: 'schist' },
  gneiss: { name: 'Gneiss', node: 'metamorphic', how: 'Great heat and pressure sorted the minerals into light and dark bands.', tex: 'gneiss' },
  marble: { name: 'Marble', node: 'metamorphic', how: 'Heat and pressure turned limestone into harder rock made of crystals.', tex: 'marble' },
  magma: { name: 'Magma', node: 'melt', how: 'Rock deep underground melted. Magma is about 800–1300 °C.', tex: 'magma' },
  lava: { name: 'Lava', node: 'melt', how: 'Magma erupted from a volcano onto the surface.', tex: 'lava' },
};
const PROCESSES = [
  { key: 'weather', label: 'Weathering & erosion', to: { granite: 'sand', basalt: 'mud', sandstone: 'sand', shale: 'mud', limestone: 'shells', quartzite: 'sand', slate: 'mud', schist: 'mud', gneiss: 'sand', marble: 'shells' } },
  { key: 'bury', label: 'Burial', to: { sand: 'sandstone', mud: 'shale', shells: 'limestone' } },
  { key: 'heat', label: 'Heat & pressure', to: { sandstone: 'quartzite', shale: 'slate', slate: 'schist', schist: 'gneiss', limestone: 'marble', granite: 'gneiss', basalt: 'schist' } },
  { key: 'melt', label: 'Melting', to: Object.fromEntries(['granite', 'basalt', 'sandstone', 'shale', 'limestone', 'quartzite', 'slate', 'schist', 'gneiss', 'marble'].map((k) => [k, 'magma'])) },
  { key: 'erupt', label: 'Eruption', to: { magma: 'lava' } },
  { key: 'cool', label: 'Cooling', to: { magma: 'granite', lava: 'basalt' } },
];
const why = (p, r) => {
  const node = ROCKS[r].node, name = ROCKS[r].name;
  if (node === 'melt') return p === 'melt' ? 'It is already melted. Try Cooling or Eruption.' : p === 'erupt' ? 'The lava is already at the surface. Try Cooling.' : 'Melted rock must cool and harden first. Try Cooling.';
  if (p === 'erupt') return 'Only melted rock can erupt. Try Melting first.';
  if (p === 'cool') return 'This is already solid. Cooling only changes melted rock.';
  if (node === 'sediment') return p === 'weather' ? 'These are already loose grains. Try Burial.' : 'Loose grains must be buried and turned into rock first. Try Burial.';
  if (p === 'bury') return 'Burial turns loose grains into rock, and this is already rock. Try Heat & pressure.';
  if (r === 'gneiss') return 'Any more heat would melt the gneiss. Try Melting.';
  return `${name} stays ${name.toLowerCase()}: its crystals only grow bigger.`;
};

export default {
  id: 'rocks',
  title: 'Rocks and the rock cycle',
  field: 'earth',
  simple: [
    'Rocks are mixtures of natural crystals. They form in three ways: from melted rock, from layers of grains, or by being squeezed and heated.',
    'Over millions of years rocks are broken down, carried away, buried, changed and melted, then made into new rock.',
    'You see it in beach sand, muddy rivers, granite kitchen tops, slate roofs and fossils in cliffs.',
  ],
  sections: [
    {
      title: 'What rocks are made of',
      body: `<p>Pick up a piece of granite and look closely. You will see grains of different colours, locked together like a jigsaw. Each grain is a crystal of a <span class="term" data-def="A natural solid with a fixed chemical make-up, usually built as a crystal, such as quartz or calcite.">mineral</span>. Rocks are mixtures of minerals.</p>
      <p>A few minerals make up most rocks. Quartz is hard and glassy, and it makes up much of the sand on beaches. Feldspar is often white or pink. Calcite is softer; sea creatures use it to build their shells.</p>
      <p>Soil is not a rock, but it starts from one. It is broken-down rock mixed with the remains of plants and animals, plus water and air.</p>`,
    },
    {
      title: 'Three ways to make a rock',
      body: `<p><span class="term" data-def="Rock that formed when melted rock cooled and turned solid.">Igneous</span> rock forms when melted rock cools. Deep underground it cools slowly, so the crystals grow big, as in granite. Lava at the surface cools fast, so the crystals stay tiny, as in dark basalt.</p>
      <p><span class="term" data-def="Rock made of grains, shells or other bits that settled in layers and were pressed and cemented together.">Sedimentary</span> rock forms from layers of grains that settle, often under water. Buried under more layers, they are pressed and cemented together. Sand becomes sandstone, mud becomes shale and shells become limestone. This is where fossils are found.</p>
      <p><span class="term" data-def="Rock that was changed by heat and pressure deep underground, without melting.">Metamorphic</span> rock is rock that was changed by heat and pressure without melting. Limestone becomes marble. Shale becomes slate, which splits into thin sheets.</p>`,
    },
    {
      title: 'The rock cycle',
      body: `<p>Rocks seem to last forever, but they change all the time, very slowly. Rain, frost, plant roots and air crack rocks and wear them down. This is called <span class="term" data-def="The slow breaking down of rock by rain, frost, plants, air and living things.">weathering</span>. Rivers, wind and ice then carry the pieces away.</p>
      <p>The pieces settle in layers and are buried, and the layers turn into new rock. The slow movement of the giant plates that make up Earth’s surface can push rocks deep down. There heat and pressure change them, or melt them. Later, the same movements lift rocks up again as mountains.</p>
      <p>This endless loop is the rock cycle. One trip round it takes millions to hundreds of millions of years.</p>`,
    },
    {
      title: 'Why grains sort themselves into layers',
      body: `<p>Shake a jar of soil and water, then put it down. Big grains sink quickly and small grains sink slowly, so the soil sorts itself. Gravel lands first, then sand, then silt. The finest clay can keep the water cloudy for hours or even days.</p>
      <p>Size matters a lot. A sand grain a fifth of a millimetre wide sinks about 2 centimetres every second. A clay speck a hundred times smaller sinks thousands of times slower.</p>
      <p>Rivers sort grains in the same way. Where a river slows down, it drops its sand first. The fine mud travels on, which is why river mouths and the sea near them are often muddy.</p>`,
    },
    {
      title: 'The maths of settling',
      deeper: true,
      body: `<p>For small grains, the sinking speed follows Stokes’ law: <i>v</i> = (<i>ρ</i><sub>grain</sub> − <i>ρ</i><sub>water</sub>) <i>g</i> <i>d</i>² / 18<i>μ</i>, where <i>d</i> is the grain size and <i>μ</i> the viscosity (stickiness) of water. Speed grows with the square of the size: a grain twice as wide sinks four times as fast.</p>
      <p>For quartz in water at 20 °C this gives about 0.35 mm/s for 0.02 mm silt and about 0.004 mm/s for 0.002 mm clay, which needs about 9 hours to sink 12 cm. For grains bigger than fine sand, the water swirls behind them and the drag grows faster, so they sink slower than Stokes’ law says. The lab uses a formula for natural grains (Ferguson and Church, 2004) that matches Stokes’ law for small grains: 0.2 mm sand sinks about 2 cm/s.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1788 the Scottish geologist James Hutton argued that the rocks we see were made by slow, everyday processes — erosion, settling, burial and heat — repeated over immense times. Of Earth’s history he wrote that he found “no vestige of a beginning, no prospect of an end”.</p>
      <p>In 1851 George Gabriel Stokes worked out how fast a small sphere sinks through a sticky liquid. Geologists still use his result to sort grains by size in the lab.</p>
      <p>The rock cycle runs on two engines: Earth’s inner heat, which moves the plates, and the water cycle, driven by the Sun. The Moon has no moving plates, no air and no liquid water, so its rock cycle has almost stopped.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The jar treats every grain as a quartz sphere in still water and ignores grains bumping into each other. Real clay is made of flat flakes that can clump together and sink faster, or stay floating for weeks. Plant remains in soil float. The grains are drawn far bigger than life, the soil mix is made up, and the layer thicknesses ignore the space between grains. Time runs faster than real life by the speed-up factor shown.</p>
      <p>The rock-cycle mode shows a few textbook pathways. Real rocks are mixtures, the changes depend on temperature, pressure and fluids, and each step can take millions of years. Plate movements, which drive the burial and melting, are not shown.</p>`,
    },
  ],
  everyday: [
    'Much of the sand on beaches is grains of quartz, worn out of older rocks.',
    'After heavy rain, rivers turn brown: they carry fine mud that settles out only slowly.',
    'A granite kitchen top shows big crystals, because the rock cooled slowly deep underground.',
    'Slate roof tiles split into thin, flat sheets because the rock was squeezed into layers.',
    'Fossils turn up in sedimentary rocks such as limestone and shale, where layers buried shells and bones.',
  ],
  misconception: {
    wrong: 'Rocks never change, and every rock was once lava.',
    right: 'Rocks change all the time, only slowly. Many were never melted: sandstone is cemented sand, limestone is often made of shells, and marble is limestone changed by heat and pressure.',
  },
  relation: {
    formula: '<i>v</i> = (<i>ρ</i><sub>grain</sub> − <i>ρ</i><sub>water</sub>) <i>g</i> <i>d</i>² / 18<i>μ</i> &nbsp;&nbsp; so &nbsp;&nbsp; <i>v</i> ∝ <i>d</i>²',
    meaning: 'Stokes’ law: the sinking speed v of a small grain grows with the square of its size d. Twice the size sinks four times as fast.',
  },
  tryThis: [
    'Watch the jar as the page opens: gravel and sand already lie at the bottom while silt and clay still cloud the water.',
    'Set Speed-up to ×1 and press Shake the jar. The gravel lands almost at once; most of the sand takes several seconds.',
    'Set Speed-up to ×1,000 and shake again. Within seconds the silt settles on top of the sand, while clay keeps the water cloudy.',
    'Set Speed-up to ×100,000. The clay settles last; “Since shaking” shows it took hours to days in real life.',
    'Choose Rock cycle and press Weathering & erosion, Burial, then Heat & pressure. Granite becomes sand, then sandstone, then quartzite.',
  ],
  predict: {
    question: 'You shake a jar of soil and water and put it down. Which grains reach the bottom first?',
    options: ['The fine clay, because it is lightest', 'The gravel and sand', 'All grains land at the same time'],
    answer: 1,
    check: 'Set Speed-up to ×1, press Shake the jar and watch the bottom of the jar.',
    explain: 'Gravel lands in under a second and typical sand in about 5 seconds. Silt takes minutes and clay hours to days. Sinking speed grows with the square of the grain size.',
  },
  quiz: [
    {
      q: 'You find a rock made of big, glittering crystals you can see by eye, all locked together. How did it most likely form?',
      options: ['Melted rock cooled slowly deep underground', 'Lava cooled quickly at the surface', 'Sand grains were pressed and cemented'],
      answer: 0,
      why: 'Big crystals need time to grow, so the melted rock cooled slowly underground, like granite. Fast-cooled lava has tiny crystals, and sandstone is made of rounded grains, not crystals.',
    },
    {
      q: 'A muddy river flows into a calm lake. Where does most of the fine mud settle?',
      options: ['Right at the river mouth, with the sand', 'Further out, because fine grains sink slowly', 'Nowhere, because mud never sinks in water'],
      answer: 1,
      why: 'When the river slows, sand sinks fast and drops first near the mouth. Fine mud sinks much more slowly, so it is carried further before it settles.',
    },
    {
      q: 'Marble is used for statues and kitchen tops. What was marble before it became marble?',
      options: ['Lava that cooled very slowly', 'Sand that was cemented together', 'Limestone changed by heat and pressure'],
      answer: 2,
      why: 'Marble is a metamorphic rock: limestone that was heated and squeezed deep underground without melting, so its grains grew into crystals.',
    },
  ],
  sources: [
    { title: 'USGS — What are igneous rocks?', url: 'https://www.usgs.gov/faqs/what-are-igneous-rocks' },
    { title: 'USGS — What are sedimentary rocks?', url: 'https://www.usgs.gov/faqs/what-are-sedimentary-rocks' },
    { title: 'USGS — What are metamorphic rocks?', url: 'https://www.usgs.gov/faqs/what-are-metamorphic-rocks' },
    { title: 'British Geological Survey — Rocks and minerals', url: 'https://www.bgs.ac.uk/discovering-geology/rocks-and-minerals/' },
    { title: 'Earle, Physical Geology 2e (BCcampus) — 3.1 The rock cycle', url: 'https://opentextbc.ca/physicalgeology2ed/chapter/3-1-the-rock-cycle/' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 440, maxHeight: 540, label: 'A jar of water where soil grains settle by size, or a rock-cycle diagram' });
    let mode = 'jar';
    let tReal = 60; // seconds since shaking (real time); starts one minute in so the default view shows sorting
    let speedExp = 2;
    let wobble = 0;
    const rand = lab.rng(7);
    const dots = [];
    for (const k of CLASSES) for (let b = 0; b < k.bins.length; b++) for (let i = 0; i < k.dots; i++) {
      dots.push({ k, v: k.binV[b], x: rand(), y0: rand(), r: k.r * (0.8 + 0.25 * b) });
    }
    let rock = 'granite', prevRock = null, lastProc = null, message = '';
    let path = ['granite'];

    lab.choice({
      label: 'Mode',
      options: [{ value: 'jar', label: 'Settling jar' }, { value: 'cycle', label: 'Rock cycle' }],
      value: mode,
      onChange: (v) => { mode = v; sync(); },
    });
    const jarBtns = lab.buttons([{ label: 'Shake the jar', kind: 'primary', onClick: () => { tReal = 0; wobble = lab.reducedMotion ? 0 : 0.6; } }]);
    const speed = lab.slider({
      label: 'Speed-up', min: 0, max: 5, step: 1, value: speedExp,
      format: (v) => (v === 0 ? '×1 (real time)' : `×${(10 ** v).toLocaleString('en-GB')}`),
      hint: 'How many times faster than real life the jar runs.',
      onInput: (v) => { speedExp = v; },
    });
    const jarOut = lab.readouts([
      { key: 'time', label: 'Since shaking' },
      { key: 'sinking', label: 'Still sinking' },
      { key: 'water', label: 'Water' },
    ]);
    const procBtns = lab.buttons([
      ...PROCESSES.map((p) => ({ label: p.label, onClick: () => apply(p) })),
      { label: 'Start again', onClick: () => { rock = 'granite'; prevRock = null; lastProc = null; message = ''; path = ['granite']; } },
    ]);
    const rockOut = lab.readouts([
      { key: 'rock', label: 'Sample' },
      { key: 'family', label: 'Family' },
      { key: 'last', label: 'Last step' },
    ]);
    const caption = lab.caption('');

    function apply(p) {
      const next = p.to[rock];
      if (!next) { message = why(p.key, rock); lab.announce(message); return; }
      prevRock = rock; rock = next; lastProc = p; message = '';
      path = [...path, next].slice(-5);
      lab.announce(`${p.label}: ${ROCKS[prevRock].name} became ${ROCKS[rock].name}.`);
    }
    function sync() {
      const jar = mode === 'jar';
      jarBtns[0].parentElement.style.display = jar ? '' : 'none';
      speed.el.style.display = jar ? '' : 'none';
      jarOut.el.style.display = jar ? '' : 'none';
      procBtns[0].parentElement.style.display = jar ? 'none' : '';
      rockOut.el.style.display = jar ? 'none' : '';
      caption.set(jar
        ? 'A jar with 12 cm of water and a soil mix. Grains are drawn much bigger than life; their sinking speeds are real.'
        : 'Pick a process to change the sample. Each step usually takes millions of years.');
    }
    sync();

    // Fraction of class k (0–1) that has reached the bottom after t seconds.
    const settled = (k, t) => k.bins.reduce((s, _, b) => s + Math.min(1, (k.binV[b] * t) / H), 0) / k.bins.length;

    lab.loop((dt) => {
      if (mode === 'jar') {
        tReal = Math.min(1e7, tReal + dt * 10 ** speedExp);
        wobble = Math.max(0, wobble - dt);
        drawJar();
        const still = CLASSES.filter((k) => settled(k, tReal) < 0.995).map((k) => k.name.toLowerCase());
        jarOut.set('time', fmtTime(tReal));
        jarOut.set('sinking', still.length ? still.join(', ') : 'nothing');
        const fine = (1 - settled(CLASSES[2], tReal)) * 0.6 + (1 - settled(CLASSES[3], tReal)) * 0.4;
        jarOut.set('water', fine > 0.5 ? 'muddy' : fine > 0.15 ? 'cloudy' : fine > 0.01 ? 'clearing' : 'clear');
      } else {
        drawCycle();
        rockOut.set('rock', ROCKS[rock].name);
        rockOut.set('family', NODES[ROCKS[rock].node].name);
        rockOut.set('last', lastProc ? lastProc.label : '—');
      }
    });

    function drawJar() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const wide = w >= 560;
      const pad = 12;
      const jw = wide ? Math.min(240, w * 0.38) : Math.min(200, w * 0.58);
      const jh = wide ? h - 2 * pad - 30 : clamp(h - pad - 26 - 196, 150, 250);
      const shake = wobble > 0 ? Math.sin(wobble * 40) * 6 * (wobble / 0.6) : 0;
      const jx = (wide ? pad + 20 : (w - jw) / 2) + shake, jy = pad + 26;
      const wTop = jy + 14, bottom = jy + jh;
      const depMax = (bottom - wTop) * 0.34;

      label(ctx, `${fmtTime(tReal)} after shaking`, wide ? jx : w / 2, pad + 8, { color: c.ink, size: 13, weight: 600, align: wide ? 'left' : 'center' });
      // Water, sediment and grains are clipped to the inside of the jar (rounded bottom corners).
      ctx.save();
      ctx.beginPath(); ctx.moveTo(jx, wTop); ctx.lineTo(jx, bottom - 8); ctx.quadraticCurveTo(jx, bottom, jx + 8, bottom);
      ctx.lineTo(jx + jw - 8, bottom); ctx.quadraticCurveTo(jx + jw, bottom, jx + jw, bottom - 8); ctx.lineTo(jx + jw, wTop); ctx.closePath(); ctx.clip();
      ctx.fillStyle = c.cold; ctx.globalAlpha = 0.12;
      ctx.fillRect(jx, wTop, jw, bottom - wTop);
      ctx.globalAlpha = 1;
      // Deposit: integrate arrivals over log-spaced times so the earliest (coarsest) lies lowest.
      const K = 90, t = tReal;
      const times = [0];
      if (t > 0.01) for (let i = 0; i <= K; i++) times.push(0.01 * (t / 0.01) ** (i / K));
      else times.push(t);
      let yTop = bottom;
      const cols = CLASSES.map((k) => hexRgb(k.color));
      const pebbles = [];
      for (let i = 1; i < times.length; i++) {
        const amts = CLASSES.map((k) => (settled(k, times[i]) - settled(k, times[i - 1])) * k.share);
        const tot = amts.reduce((a, b) => a + b, 0);
        if (tot <= 0) continue;
        const th = tot * depMax;
        const rgb = [0, 1, 2].map((j) => Math.round(amts.reduce((s, a, q) => s + a * cols[q][j], 0) / tot));
        ctx.fillStyle = `rgb(${rgb.join(',')})`;
        ctx.fillRect(jx, yTop - th - 0.5, jw, th + 1);
        if (amts[0] / tot > 0.5) pebbles.push([yTop - th, th]);
        yTop -= th;
      }
      // Pebble outlines in the gravel layer, seeded so they do not flicker.
      const pr = lab.rng(3);
      ctx.save();
      ctx.beginPath(); ctx.rect(jx, wTop, jw, bottom - wTop); ctx.clip();
      ctx.strokeStyle = 'rgba(40,35,30,0.45)'; ctx.lineWidth = 1;
      for (const [y0, th] of pebbles) for (let i = 0; i < (jw * th) / 60; i++) {
        ctx.beginPath(); ctx.arc(jx + 5 + pr() * (jw - 10), y0 + pr() * th, 2.5 + pr() * 2.5, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      // Cloud of fine grains still in the water (silt and clay), below each bin's clear zone.
      const strips = 48, fallH = yTop - wTop;
      const fines = [CLASSES[2], CLASSES[3]];
      const fineTotal = fines.reduce((s, k) => s + k.share * k.bins.length, 0);
      const [cr, cg, cb] = hexRgb(CLASSES[2].color);
      if (fallH > 1) {
        const grad = ctx.createLinearGradient(0, wTop, 0, wTop + fallH);
        for (let i = 0; i <= strips; i++) {
          const z = i / strips;
          let turb = 0;
          for (const k of fines) k.binV.forEach((v) => { if (z >= (v * t) / H) turb += k.share; });
          grad.addColorStop(z, `rgba(${cr},${cg},${cb},${((0.7 * turb) / fineTotal).toFixed(3)})`);
        }
        ctx.fillStyle = grad;
        ctx.fillRect(jx, wTop, jw, fallH);
      }
      // Falling grains
      for (const d of dots) {
        const f = d.y0 + (d.v * t) / H;
        if (f >= 1) continue;
        ctx.fillStyle = d.k.color;
        ctx.beginPath(); ctx.arc(jx + 6 + d.x * (jw - 12), wTop + f * fallH, Math.max(0.8, d.r), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // Glass
      ctx.strokeStyle = c.muted; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(jx, jy); ctx.lineTo(jx, bottom - 8); ctx.quadraticCurveTo(jx, bottom, jx + 8, bottom);
      ctx.lineTo(jx + jw - 8, bottom); ctx.quadraticCurveTo(jx + jw, bottom, jx + jw, bottom - 8); ctx.lineTo(jx + jw, jy); ctx.stroke();
      ctx.strokeStyle = c.cold; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(jx, wTop); ctx.lineTo(jx + jw, wTop); ctx.stroke();
      // Depth scale
      const sx = jx + jw + 8;
      ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(sx, wTop); ctx.lineTo(sx + 4, wTop); ctx.moveTo(sx + 2, wTop); ctx.lineTo(sx + 2, bottom); ctx.moveTo(sx, bottom); ctx.lineTo(sx + 4, bottom); ctx.stroke();
      label(ctx, '12 cm', sx + 7, (wTop + bottom) / 2 + 4, { color: c.muted, size: 11 });

      // Legend: real sinking speeds of a typical grain of each size
      const lx = wide ? jx + jw + 58 : pad;
      let ly = wide ? jy + 14 : bottom + 26;
      const lw = w - lx - pad;
      label(ctx, 'Typical grain: sinking speed, time to fall 12 cm', lx, ly, { color: c.ink, size: 12, weight: 600 });
      ly += wide ? 22 : 18;
      const rowH = wide ? 44 : 34;
      for (const k of CLASSES) {
        const v = ws(k.rep);
        const done = settled(k, t) >= 0.995;
        ctx.fillStyle = k.color; ctx.fillRect(lx, ly - 10, 12, 12);
        label(ctx, `${k.name} (${k.range})`, lx + 18, ly, { color: c.ink, size: wide ? 12 : 11, weight: 600 });
        const line2 = `${fmtSpeed(v)} · ${fmtTime(H / v)}`;
        if (wide) label(ctx, line2, lx + 18, ly + 16, { color: c.muted, size: 12 });
        else label(ctx, line2, lx + lw, ly, { color: c.muted, size: 11, align: 'right' });
        label(ctx, done ? 'settled' : 'sinking', wide ? lx + lw : lx + 18, wide ? ly : ly + 14, { color: done ? c.good : c.warn, size: 11, weight: 600, align: wide ? 'right' : 'left' });
        ly += rowH;
      }
    }

    function wrap(ctx, text, x, y, maxW, size, color, lineH = size + 5, weight = 500) {
      ctx.font = `${weight} ${size}px ${fontFamily('ui')}`;
      let line = '';
      for (const word of text.split(' ')) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxW && line) { label(ctx, line, x, y, { color, size, weight }); y += lineH; line = word; } else line = test;
      }
      if (line) { label(ctx, line, x, y, { color, size, weight }); y += lineH; }
      return y;
    }

    function texture(ctx, key, x, y, w, h) {
      const r = lab.rng(key.length * 31 + key.charCodeAt(0));
      const base = { granite: '#d9c3b8', basalt: '#3d3d40', sand: '#e2c88f', mud: '#8a7358', shells: '#e8e1d0', sandstone: '#c99a63', shale: '#5f6066', limestone: '#d8d4c4', quartzite: '#e9e2d6', slate: '#4b5563', schist: '#9a9aa0', gneiss: '#c9c1b6', marble: '#f2f0ea', magma: '#e0531f', lava: '#b8321b' }[key];
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
      const spots = (n, colors, rmin, rmax) => { for (let i = 0; i < n; i++) { ctx.fillStyle = r.pick(colors); ctx.beginPath(); ctx.arc(x + r() * w, y + r() * h, r.range(rmin, rmax), 0, Math.PI * 2); ctx.fill(); } };
      const lines = (n, color, wid, wave, tilt = 0) => {
        ctx.strokeStyle = color; ctx.lineWidth = wid;
        for (let i = 0; i < n; i++) {
          const yy = y + ((i + 0.5) * h) / n; ctx.beginPath();
          for (let xx = 0; xx <= w; xx += 4) ctx.lineTo(x + xx, yy + tilt * (xx - w / 2) + wave * Math.sin(xx / 9 + i));
          ctx.stroke();
        }
      };
      if (key === 'granite') spots(70, ['#f4f1ea', '#c98f86', '#2d2b2b', '#e6d5c8'], 2.5, 6);
      else if (key === 'basalt') spots(200, ['#2a2a2d', '#55565a'], 0.5, 1.2);
      else if (key === 'sand') spots(260, ['#c9ab6c', '#f1deb0', '#a98d58'], 1, 2.2);
      else if (key === 'mud') spots(160, ['#7a644b', '#9a8264'], 1, 3);
      else if (key === 'shells' || key === 'limestone') {
        if (key === 'limestone') lines(5, 'rgba(0,0,0,0.12)', 1, 0.5);
        ctx.strokeStyle = '#8f8676'; ctx.lineWidth = 1.5;
        for (let i = 0; i < (key === 'shells' ? 26 : 10); i++) { ctx.beginPath(); ctx.arc(x + r() * w, y + r() * h, r.range(3, 7), Math.PI, 2 * Math.PI); ctx.stroke(); }
      } else if (key === 'sandstone') { spots(220, ['#b5864f', '#dcb27c'], 0.8, 1.6); lines(6, 'rgba(90,50,20,0.25)', 2, 0.8); }
      else if (key === 'shale') lines(16, 'rgba(0,0,0,0.3)', 1, 0.3);
      else if (key === 'quartzite') spots(160, ['#f7f3ec', '#d8cfc0'], 1, 2.5);
      else if (key === 'slate') lines(12, 'rgba(255,255,255,0.15)', 1, 0, 0.35);
      else if (key === 'schist') { lines(9, '#6e6e75', 2, 3); spots(40, ['#e8e8f0'], 0.8, 1.6); }
      else if (key === 'gneiss') { lines(7, '#3b3a3a', 5, 5); lines(7, '#efe8de', 2, 5); }
      else if (key === 'marble') lines(4, 'rgba(110,110,120,0.45)', 1.2, 6, 0.4);
      else if (key === 'magma') spots(30, ['#f7a21b', '#ffd25a'], 3, 8);
      else if (key === 'lava') lines(5, 'rgba(30,20,20,0.6)', 3, 4);
      ctx.restore();
    }

    function drawCycle() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const wide = w >= 560;
      const pad = 12;
      const nw = wide ? 132 : 104, nh = 30, xs = wide ? 1.2 : 1.1;
      const R = Math.min(((wide ? w * 0.58 : w) - 2 * pad - nw) / (2 * xs * 0.951), wide ? (h - 2 * pad - nh - 40) / 1.81 : 112);
      const cx = wide ? pad + nw / 2 + xs * 0.951 * R : w / 2;
      const cy = wide ? h / 2 + 0.095 * R : pad + nh / 2 + R + 4;
      const pos = Object.fromEntries(Object.entries(NODES).map(([k, n]) => [k, { x: cx + R * xs * Math.cos((n.angle * Math.PI) / 180), y: cy + R * Math.sin((n.angle * Math.PI) / 180) }]));
      const edge = (a, b, gap) => {
        // Start and end the arrow just outside the two node boxes.
        const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
        const ux = dx / L, uy = dy / L;
        const ga = Math.min(nw / 2 / (Math.abs(ux) || 1e-6), nh / 2 / (Math.abs(uy) || 1e-6)) + gap;
        return [a.x + ux * ga, a.y + uy * ga, b.x - ux * ga, b.y - uy * ga];
      };
      const node = ROCKS[rock].node;
      const prevNode = prevRock ? ROCKS[prevRock].node : null;
      // Main cycle arrows with process names
      for (const [a, b, name] of MAIN) {
        const [x1, y1, x2, y2] = edge(pos[a], pos[b], 6);
        const hot = prevNode === a && node === b && !message;
        arrow(ctx, x1, y1, x2, y2, { color: hot ? c.accent : c.faint, width: hot ? 3 : 1.5, head: 8 });
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const ox = mx - cx, oy = my - cy, ol = Math.hypot(ox, oy) || 1;
        const flat = Math.abs(y2 - y1) < Math.abs(x2 - x1) * 0.2;
        const tx = mx + (ox / ol) * 16, ty = flat ? my + Math.sign(oy || 1) * (nh / 2 + 10) + 4 : my + (oy / ol) * 12 + 4;
        const align = flat || Math.abs(ox / ol) < 0.3 ? 'center' : ox > 0 ? 'left' : 'right';
        const opts = { color: hot ? c.accent : c.muted, size: 11, align, weight: hot ? 700 : 500 };
        ctx.font = `${opts.weight} 11px ${fontFamily('ui')}`;
        const room = align === 'left' ? w - pad - tx : align === 'right' ? tx - pad : w;
        if (ctx.measureText(name).width > room && name.includes(' ')) {
          const cut = name.lastIndexOf(' ');
          label(ctx, name.slice(0, cut), tx, ty - 7, opts);
          label(ctx, name.slice(cut + 1), tx, ty + 7, opts);
        } else label(ctx, name, tx, ty, opts);
      }
      // A shortcut step (for example igneous straight to metamorphic) is drawn across the middle.
      if (prevNode && prevNode !== node && !MAIN.some(([a, b]) => a === prevNode && b === node) && !message) {
        const [x1, y1, x2, y2] = edge(pos[prevNode], pos[node], 6);
        arrow(ctx, x1, y1, x2, y2, { color: c.accent, width: 3, head: 9 });
      }
      for (const [k, n] of Object.entries(NODES)) {
        const p = pos[k], on = k === node;
        ctx.fillStyle = on ? c.accent : c.panel; ctx.strokeStyle = on ? c.accent : c.rule; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(p.x - nw / 2, p.y - nh / 2, nw, nh, 8); ctx.fill(); ctx.stroke();
        label(ctx, n.name, p.x, p.y + 4, { color: on ? c.paper : c.ink, size: wide ? 12 : 11, weight: 600, align: 'center' });
      }

      // Sample card
      const sx = wide ? w * 0.62 : pad, sy = wide ? Math.max(pad + 10, h / 2 - 150) : cy + 0.81 * R + nh / 2 + 26;
      const sw = wide ? w - sx - pad : w - 2 * pad;
      const tw = wide ? Math.min(sw, 200) : 96, th = wide ? 120 : 76;
      texture(ctx, ROCKS[rock].tex, sx, sy, tw, th);
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.strokeRect(sx + 0.5, sy + 0.5, tw - 1, th - 1);
      const tx = wide ? sx : sx + tw + 12, tWidth = wide ? sw : sw - tw - 12;
      let ty = wide ? sy + th + 22 : sy + 14;
      label(ctx, ROCKS[rock].name, tx, ty, { color: c.ink, size: 16, weight: 700 });
      ty += 18;
      label(ctx, NODES[node].name, tx, ty, { color: c.accent, size: 12, weight: 600 });
      ty += 18;
      ty = wrap(ctx, ROCKS[rock].how, tx, ty, tWidth, wide ? 12 : 11, c.ink);
      ty = Math.max(ty, wide ? 0 : sy + th + 18) + 4;
      if (message) ty = wrap(ctx, message, wide ? tx : sx, ty, wide ? tWidth : sw, wide ? 12 : 11, c.warn, undefined, 600);
      else wrap(ctx, path.map((k) => ROCKS[k].name).join(' → '), wide ? tx : sx, ty, wide ? tWidth : sw, 11, c.muted);
    }
  },
};
