import { clamp, fmt, label, TAU } from '../kit.js';

// Lab model:
// 1. "Powers of ten" mode: logarithmic zoom from 10^-14.5 m to 10^27.5 m screen width.
//    Each landmark object is drawn at its true relative size in metres (px = size / screenWidth * stageW).
// 2. "Square-cube" mode: a cube of side L (1x to 5x) drawn in isometric projection with LxL face
//    subdivisions, paired with bars for length (L), surface area (L^2), volume (L^3) and S/V (1/L).

const OBJECTS = [
  { name: 'Proton', size: 1e-15, note: 'about 10⁻¹⁵ m', kind: 'proton' },
  { name: 'Atom', size: 1.5e-10, note: 'about 10⁻¹⁰ m', kind: 'atom' },
  { name: 'Virus', size: 1e-7, note: '20 to 300 nm', kind: 'virus' },
  { name: 'Bacterium', size: 2e-6, note: '1 to 5 µm', kind: 'bacterium' },
  { name: 'Red blood cell', size: 7.5e-6, note: '7 to 8 µm', kind: 'rbc' },
  { name: 'Human hair width', size: 7.5e-5, note: '50 to 100 µm', kind: 'hair' },
  { name: 'Ant', size: 5e-3, note: 'about 5 mm', kind: 'ant' },
  { name: 'Human', size: 1.7, note: 'about 1.7 m', kind: 'human' },
  { name: 'Football pitch', size: 100, note: 'about 100 m', kind: 'pitch' },
  { name: 'Earth', size: 1.2742e7, note: '12 742 km', kind: 'earth' },
  { name: 'Earth–Sun distance', size: 1.5e11, note: '150 million km (1 AU)', kind: 'orbit' },
  { name: 'One light-year', size: 9.46e15, note: '9.46 × 10¹⁵ m', kind: 'ly' },
  { name: 'Milky Way', size: 9.46e20, note: 'about 100 000 light-years', kind: 'galaxy' },
  { name: 'Observable universe', size: 8.8e26, note: 'about 93 billion light-years', kind: 'universe' },
];

const LY = 9.46e15;
const HUMAN_M = 1.7;

function formatLength(m) {
  if (m >= 1e9 * LY) return `${fmt(m / (1e9 * LY), 1)} billion ly`;
  if (m >= 1e6 * LY) return `${fmt(m / (1e6 * LY), 1)} million ly`;
  if (m >= 1e3 * LY) return `${fmt(m / (1e3 * LY), 1)} thousand ly`;
  if (m >= 0.5 * LY) return `${fmt(m / LY, 1)} ly`;
  if (m >= 1e9) return `${fmt(m / 1e9, 1)} million km`;
  if (m >= 1e3) return `${fmt(m / 1e3, m >= 1e5 ? 0 : 1)} km`;
  if (m >= 1) return `${fmt(m, m >= 10 ? 0 : 1)} m`;
  if (m >= 1e-2) return `${fmt(m * 100, 1)} cm`;
  if (m >= 1e-3) return `${fmt(m * 1e3, 1)} mm`;
  if (m >= 1e-6) return `${fmt(m * 1e6, 1)} µm`;
  if (m >= 1e-9) return `${fmt(m * 1e9, 1)} nm`;
  if (m >= 1e-12) return `${fmt(m * 1e12, 1)} pm`;
  return `${fmt(m * 1e15, 1)} fm`;
}

function formatSci(m) {
  const exp = Math.floor(Math.log10(m));
  const mant = m / Math.pow(10, exp);
  const sup = String(exp).replace(/-/g, '−').replace(/[0-9]/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  return `${mant.toFixed(1)} × 10${sup} m`;
}

function formatRatio(m) {
  const r = m / HUMAN_M;
  if (r >= 0.5 && r <= 2) return `about ${r.toFixed(1)}× a person`;
  const exp = Math.round(Math.log10(r));
  const sup = String(Math.abs(exp)).replace(/[0-9]/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  if (exp === 0) return `about ${r.toFixed(1)}× a person`;
  return exp > 0 ? `about 10${sup}× larger` : `about 10${sup}× smaller`;
}

export default {
  id: 'scale',
  title: 'Size and scale',
  field: 'physics',
  simple: [
    'Nature stretches across a vast range of sizes, from tiny particles inside atoms to the observable universe.',
    'Scientists step through sizes by factors of ten and use geometry to see how shape changes strength.',
    'Scale explains why ants lift many times their own weight and why elephants need thick legs.',
  ],
  sections: [
    {
      title: 'Counting in steps of ten',
      body: `<p>Look at the width of your fingernail, then look up at the night sky. Nature covers sizes so different that ordinary words like big and tiny stop helping.</p>
      <p>To keep track, scientists step up or down by multiplying by ten. Each step is a <span class="term" data-def="A number formed by multiplying ten by itself a set number of times, such as 100 or 1000.">power of ten</span>. One step up makes something ten times wider. One step down makes it a tenth as wide.</p>
      <p>Writing very large or tiny numbers this way is called <span class="term" data-def="A short way to write huge or tiny numbers using a small number multiplied by a power of ten.">scientific notation</span>. It prevents a common mistake: treating a million and a billion as roughly similar. Count them in seconds instead. A million seconds is about 11.6 days, while a billion seconds is about 31.7 years.</p>`,
    },
    {
      title: 'From protons to galaxies',
      body: `<p>Start with a single human hair. It is about 50 to 100 micrometres wide, roughly a tenth of a millimetre. Zoom in ten times and you see a red blood cell, about 7 to 8 micrometres across.</p>
      <p>Keep zooming down. A typical bacterium is about 1 to 5 micrometres long, and a virus is roughly ten times smaller again. Far smaller still is a single atom, about a ten-millionth of a millimetre across. Deep inside that atom sits a proton, about 100 000 times smaller than the atom itself.</p>
      <p>Now zoom outward from a person, about 1.7 metres tall. Earth is about 12 742 kilometres across. The Sun lies about 150 million kilometres away, a distance astronomers call one astronomical unit.</p>
      <p>Beyond our solar system, even millions of kilometres feel cramped. Astronomers switch to the <span class="term" data-def="The distance light travels in one year, about 9.46 million million kilometres.">light-year</span>, the distance light travels in one year. Our Milky Way galaxy is about 100 000 light-years across. The observable universe stretches about 93 billion light-years from edge to edge.</p>`,
    },
    {
      title: 'Why scaling up changes how things work',
      body: `<p>Drop an ant off a table and it walks away unharmed. A large animal falling from the same height would be badly hurt. Bigger things are not scaled-up copies of smaller things.</p>
      <p>The reason is the <span class="term" data-def="When you scale a shape up evenly so every length doubles, its surface area grows four times while its volume and weight grow eight times.">square–cube law</span>. Double the side length of a cube and its surface area grows four times, because area depends on length times width. Its volume and weight grow eight times, because volume depends on length, width and height.</p>
      <p>This simple ratio shapes every living body. Muscle and bone strength grow roughly with cross-sectional area, while body weight grows with volume. An ant is tiny, so its muscles easily lift many times its own weight. An elephant is huge, so it needs thick, pillar-like legs to hold up its heavy body.</p>
      <p>The same rule controls body heat. Heat escapes through an animal’s skin. A tiny mouse has a large surface area for its small volume, so it loses heat rapidly and eats almost constantly. A whale has far less surface per tonne of body, helping it stay warm in cold seas.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Comparing sizes across the world needs shared measuring sticks. Modern science uses the <span class="term" data-def="The International System of Units, built on base units including the metre, kilogram and second.">SI</span>, built on base units such as the metre for length, the kilogram for mass and the second for time. Prefixes like milli-, micro-, nano- and kilo- mark steps of a thousand.</p>
      <p>New tools opened each layer of scale. Microscopes revealed cells and bacteria in the seventeenth century. In the twentieth century, X-rays and particle beams measured atoms and protons, while space telescopes mapped distances across billions of light-years. Long before that, in 1638, Galileo Galilei used the square–cube law to explain why giant animals could not keep the same slim leg shapes as small ones.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The zoom view draws each landmark as a clean flat picture at one typical size. Real viruses, bacteria, people and galaxies come in a range of sizes, and no single camera or microscope can actually see across all forty-two powers of ten. In the square–cube view, the cube is made of one uniform material, leaving out hollow bones, fur, blood vessels and other adaptations that help real animals cope with their size.</p>`,
    },
  ],
  everyday: [
    'A human hair is about a tenth of a millimetre wide, yet roughly ten times wider than a red blood cell.',
    'Small potatoes cook faster than large ones because they have more surface area for their volume.',
    'Crushed ice chills a drink faster than one big ice cube for the same reason: more surface touches the liquid.',
    'A million seconds passes in less than two weeks, while a billion seconds takes more than thirty years.',
  ],
  misconception: {
    wrong: 'A million and a billion are close to the same size.',
    right: 'A billion is a thousand millions. In seconds, a million is about 11.6 days, while a billion is about 31.7 years.',
  },
  relation: {
    formula: '<i>A</i> ∝ <i>L</i><sup>2</sup>, &nbsp; <i>V</i> ∝ <i>L</i><sup>3</sup>',
    meaning: 'When a shape’s linear size L is multiplied by a factor, its surface area A grows as the square of L and its volume V grows as the cube of L.',
  },
  tryThis: [
    'Drag the zoom slider left toward 10⁻¹⁰ m and watch a human shrink away as cells, bacteria and atoms appear.',
    'Click “Earth” or “Galaxy” to jump straight to cosmic scales and compare the scale bar at the bottom.',
    'Switch to “Square–cube” and drag the side length from 1× to 3×: area jumps to 9× while volume jumps to 27×.',
    'Watch the surface-to-volume bar drop as the cube grows — that is why small animals lose heat faster.',
  ],
  predict: {
    question: 'In the Square–cube view, you double the cube’s side length from 1× to 2×. How many times heavier does the cube get?',
    options: ['Twice as heavy', 'Four times as heavy', 'Eight times as heavy'],
    answer: 2,
    check: 'Switch “Explore” to Square–cube, drag Side length to 2× and read “Volume & weight (L³)”.',
    explain: 'Volume and weight grow eight times, because length, width and height all double. Surface area grows only four times, so each bit of volume gets half as much surface.',
  },
  quiz: [
    {
      q: 'You count one number every second, day and night. Roughly how long until you reach a billion?',
      options: ['About 12 days', 'About 32 years', 'About 3 years'],
      answer: 1,
      why: 'A billion is a thousand millions. A million seconds is about 11.6 days, so a billion seconds is about 31.7 years.',
    },
    {
      q: 'Under a microscope, a red blood cell lies next to a human hair. How do their widths compare?',
      options: ['The cell is wider than the hair', 'They are about the same width', 'The hair is about ten times wider'],
      answer: 2,
      why: 'A hair is about 50 to 100 micrometres wide, while a red blood cell is about 7 to 8 micrometres across. The hair is roughly ten times wider.',
    },
    {
      q: 'A mouse eats almost all day, while a whale needs far less food for its size. Why?',
      options: ['It has lots of skin for its size, so it loses heat fast', 'Its stomach is too small to hold a full meal', 'Small animals run around more than big ones'],
      answer: 0,
      why: 'Heat escapes through skin. A mouse has a lot of surface for its small volume, so it loses heat quickly and must keep eating. A whale has far less surface per tonne.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 1, ch. 1 — Units and Measurement', url: 'https://openstax.org/books/university-physics-volume-1/pages/1-introduction' },
    { title: 'BIPM — Measurement Units (the SI)', url: 'https://www.bipm.org/en/measurement-units' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 280, maxHeight: 520, label: 'Powers of ten size explorer and square-cube law comparison' });

    let mode = 'zoom'; // 'zoom' | 'cube'
    let logWidth = 0.7; // screen width = 10^0.7 ≈ 5.0 m (shows human clearly on load)
    let sideL = 2.0;

    const modeCtl = lab.choice({
      label: 'Explore',
      options: [
        { value: 'zoom', label: 'Powers of ten' },
        { value: 'cube', label: 'Square–cube' },
      ],
      value: mode,
      onChange: (v) => { mode = v; syncControls(); draw(); },
    });

    const zoomSlider = lab.slider({
      label: 'Zoom level',
      min: -14.5,
      max: 27.5,
      step: 0.05,
      value: logWidth,
      format: (v) => `10^${v.toFixed(1)} m`,
      hint: 'Each step of 1 makes the view ten times wider.',
      onInput: (v) => { logWidth = v; draw(); },
    });

    const jumpBtnsWrap = lab.buttons([
      { label: 'Atom', onClick: () => zoomSlider.set(-9.4) },
      { label: 'Cell', onClick: () => zoomSlider.set(-4.6) },
      { label: 'Human', onClick: () => zoomSlider.set(0.7) },
      { label: 'Earth', onClick: () => zoomSlider.set(7.5) },
      { label: 'Galaxy', onClick: () => zoomSlider.set(21.4) },
    ])[0].parentElement;

    const sizeSlider = lab.slider({
      label: 'Side length',
      min: 1,
      max: 5,
      step: 0.1,
      value: sideL,
      digits: 1,
      unit: '×',
      hint: 'Compare a scaled cube against a 1× unit cube.',
      onInput: (v) => { sideL = v; draw(); },
    });

    const out = lab.readouts([
      { key: 'r1', label: 'View width' },
      { key: 'r2', label: 'In scientific notation' },
      { key: 'r3', label: 'Nearest landmark' },
      { key: 'r4', label: 'Compared to a human' },
    ]);

    const cap = lab.caption('Objects are drawn at their true relative sizes. Drag the zoom slider to travel across forty-two powers of ten.');

    function syncControls() {
      const isZoom = mode === 'zoom';
      zoomSlider.el.style.display = isZoom ? '' : 'none';
      jumpBtnsWrap.style.display = isZoom ? '' : 'none';
      sizeSlider.el.style.display = isZoom ? 'none' : '';
      const dts = out.el.querySelectorAll('dt');
      if (isZoom) {
        dts[0].textContent = 'View width';
        dts[1].textContent = 'Scientific notation';
        dts[2].textContent = 'Nearest landmark';
        dts[3].textContent = 'Compared to a human';
        cap.set('Objects are drawn at their true relative sizes. Drag the zoom slider to travel across forty-two powers of ten.');
      } else {
        dts[0].textContent = 'Side length (L)';
        dts[1].textContent = 'Surface area (L²)';
        dts[2].textContent = 'Volume & weight (L³)';
        dts[3].textContent = 'Surface / volume';
        cap.set('Doubling the side length multiplies surface area by 4 and volume by 8, cutting the surface-to-volume ratio in half.');
      }
    }

    function drawObjectIcon(ctx, kind, cx, cy, sizePx, c) {
      const r = sizePx / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = c.accent;
      ctx.fillStyle = c.accent;
      ctx.lineWidth = Math.max(1.2, Math.min(2.5, sizePx * 0.015));

      if (kind === 'proton') {
        ctx.globalAlpha = 0.18;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        // Three quark dots inside
        const qr = r * 0.38;
        for (let k = 0; k < 3; k++) {
          const a = -Math.PI / 2 + (k * TAU) / 3;
          ctx.beginPath(); ctx.arc(Math.cos(a) * qr, Math.sin(a) * qr, Math.max(2, r * 0.14), 0, TAU); ctx.fill();
        }
      } else if (kind === 'atom') {
        // Diffuse electron cloud + tiny nucleus dot
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, c.accent);
        g.addColorStop(1, 'transparent');
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.85;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = c.hot;
        ctx.beginPath(); ctx.arc(0, 0, Math.max(2.2, r * 0.05), 0, TAU); ctx.fill();
      } else if (kind === 'virus') {
        const core = r * 0.72;
        ctx.globalAlpha = 0.16;
        ctx.beginPath(); ctx.arc(0, 0, core, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(0, 0, core, 0, TAU); ctx.stroke();
        for (let k = 0; k < 12; k++) {
          const a = (k * TAU) / 12;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * core, Math.sin(a) * core);
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(Math.cos(a) * r, Math.sin(a) * r, Math.max(1.5, r * 0.07), 0, TAU);
          ctx.fill();
        }
      } else if (kind === 'bacterium') {
        const halfL = r * 0.65, rad = r * 0.35;
        ctx.beginPath();
        ctx.roundRect(-halfL - rad, -rad, (halfL + rad) * 2, rad * 2, rad);
        ctx.globalAlpha = 0.16; ctx.fill();
        ctx.globalAlpha = 1; ctx.stroke();
        // Flagellum tail
        ctx.beginPath();
        ctx.moveTo(halfL + rad, 0);
        ctx.bezierCurveTo(halfL + rad * 2, -rad * 0.9, halfL + rad * 2.5, rad * 0.9, halfL + rad * 3.4, 0);
        ctx.stroke();
      } else if (kind === 'rbc') {
        ctx.fillStyle = c.hot;
        ctx.strokeStyle = c.hot;
        ctx.globalAlpha = 0.2;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, TAU); ctx.stroke();
      } else if (kind === 'hair') {
        ctx.strokeStyle = c.muted;
        ctx.fillStyle = c.muted;
        ctx.globalAlpha = 0.15;
        ctx.fillRect(-r, -r * 1.4, r * 2, r * 2.8);
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.moveTo(-r, -r * 1.4); ctx.lineTo(-r, r * 1.4);
        ctx.moveTo(r, -r * 1.4); ctx.lineTo(r, r * 1.4);
        ctx.stroke();
      } else if (kind === 'ant') {
        ctx.fillStyle = c.ink; ctx.strokeStyle = c.ink;
        // Three segments: head, thorax, abdomen
        ctx.beginPath(); ctx.ellipse(-r * 0.52, 0, r * 0.22, r * 0.18, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-r * 0.05, 0, r * 0.24, r * 0.14, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(r * 0.52, 0, r * 0.34, r * 0.24, 0, 0, TAU); ctx.fill();
        // Six legs
        for (const lx of [-0.18, -0.02, 0.14]) {
          ctx.beginPath();
          ctx.moveTo(lx * r, 0); ctx.lineTo((lx - 0.12) * r, -r * 0.42);
          ctx.moveTo(lx * r, 0); ctx.lineTo((lx - 0.12) * r, r * 0.42);
          ctx.stroke();
        }
      } else if (kind === 'human') {
        // Height = sizePx (from -r to +r)
        const headR = r * 0.13;
        ctx.beginPath(); ctx.arc(0, -r + headR, headR, 0, TAU); ctx.fill();
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(1.8, r * 0.1);
        // Torso
        ctx.beginPath(); ctx.moveTo(0, -r + headR * 2.2); ctx.lineTo(0, r * 0.12); ctx.stroke();
        // Arms
        ctx.lineWidth = Math.max(1.5, r * 0.075);
        ctx.beginPath();
        ctx.moveTo(-r * 0.34, -r * 0.22); ctx.lineTo(0, -r * 0.56); ctx.lineTo(r * 0.34, -r * 0.22);
        ctx.stroke();
        // Legs
        ctx.beginPath();
        ctx.moveTo(-r * 0.22, r); ctx.lineTo(0, r * 0.12); ctx.lineTo(r * 0.22, r);
        ctx.stroke();
      } else if (kind === 'pitch') {
        const w = sizePx, h = sizePx * 0.64;
        ctx.strokeStyle = c.good; ctx.fillStyle = c.good;
        ctx.globalAlpha = 0.14;
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.globalAlpha = 0.95;
        ctx.strokeRect(-w / 2, -h / 2, w, h);
        ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(0, h / 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, h * 0.18, 0, TAU); ctx.stroke();
      } else if (kind === 'earth') {
        ctx.fillStyle = c.cold; ctx.strokeStyle = c.cold;
        ctx.globalAlpha = 0.22;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        // Simple continent patches
        ctx.fillStyle = c.good; ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.2, r * 0.32, r * 0.22, -0.3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(r * 0.28, r * 0.18, r * 0.26, r * 0.32, 0.4, 0, TAU); ctx.fill();
      } else if (kind === 'orbit') {
        // Radius = r/2? Object size is 1 AU (distance Sun to Earth), draw orbit circle of radius r/2 so diameter = 2 AU or draw line from Sun to Earth of length sizePx
        ctx.strokeStyle = c.warn; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(-r, 0, sizePx, -0.6, 0.6); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = c.accent;
        ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
        ctx.fillStyle = c.warn;
        ctx.beginPath(); ctx.arc(-r, 0, Math.max(3.5, r * 0.08), 0, TAU); ctx.fill();
        ctx.fillStyle = c.cold;
        ctx.beginPath(); ctx.arc(r, 0, Math.max(2.5, r * 0.04), 0, TAU); ctx.fill();
      } else if (kind === 'ly') {
        ctx.strokeStyle = c.warn;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = c.warn;
        ctx.beginPath(); ctx.arc(-r, 0, 3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(r, 0, 3, 0, TAU); ctx.fill();
      } else if (kind === 'galaxy') {
        ctx.strokeStyle = c.accent;
        ctx.globalAlpha = 0.18;
        ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.48, -0.25, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.9;
        for (let arm = 0; arm < 2; arm++) {
          ctx.beginPath();
          for (let i = 0; i <= 40; i++) {
            const t = i / 40;
            const ang = arm * Math.PI + t * 3.8;
            const rad = t * r * 0.95;
            const px = Math.cos(ang) * rad;
            const py = Math.sin(ang) * rad * 0.5;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.fillStyle = c.warn;
        ctx.beginPath(); ctx.arc(0, 0, Math.max(2.5, r * 0.12), 0, TAU); ctx.fill();
      } else if (kind === 'universe') {
        ctx.strokeStyle = c.earth; ctx.fillStyle = c.earth;
        ctx.globalAlpha = 0.12;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.85;
        ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        // Subtle web of galaxies inside
        for (let k = 0; k < 18; k++) {
          const a = k * 2.39996;
          const d = Math.sqrt((k + 0.5) / 18) * r * 0.85;
          ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, Math.max(1.5, r * 0.025), 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
    }

    function drawZoom(ctx, w, h, c) {
      const screenM = Math.pow(10, logWidth);
      const narrow = w < 440;
      const topBarY = 26;
      const stageTop = 44;
      const stageBot = h - 42;
      const stageH = stageBot - stageTop;
      const cx = w / 2;
      const cy = stageTop + stageH * 0.52;

      // Top power-of-ten ruler strip (-15 to +27)
      const rx1 = 26, rx2 = w - 26, rw = rx2 - rx1;
      const toRx = (exp) => rx1 + ((exp - (-15)) / 42) * rw;
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(rx1, topBarY); ctx.lineTo(rx2, topBarY); ctx.stroke();

      const majorExps = narrow ? [-15, -6, 0, 9, 18, 27] : [-15, -10, -5, 0, 5, 10, 15, 20, 27];
      majorExps.forEach((e, idx) => {
        const tx = toRx(e);
        ctx.beginPath(); ctx.moveTo(tx, topBarY - 4); ctx.lineTo(tx, topBarY + 4); ctx.stroke();
        const sup = String(e).replace(/-/g, '−').replace(/[0-9]/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
        const align = idx === 0 ? 'left' : idx === majorExps.length - 1 ? 'right' : 'center';
        const lx = idx === 0 ? Math.max(8, tx - 14) : idx === majorExps.length - 1 ? Math.min(w - 8, tx + 14) : tx;
        label(ctx, `10${sup}`, lx, topBarY - 8, { color: c.muted, size: 11, align, font: 'mono' });
      });
      // Landmark dots on the ruler
      for (const o of OBJECTS) {
        const lx = toRx(Math.log10(o.size));
        ctx.fillStyle = c.faint;
        ctx.beginPath(); ctx.arc(lx, topBarY, 2.2, 0, TAU); ctx.fill();
      }
      // Current zoom marker on ruler
      const curX = clamp(toRx(logWidth), rx1, rx2);
      ctx.fillStyle = c.accent;
      ctx.beginPath(); ctx.arc(curX, topBarY, 5, 0, TAU); ctx.fill();

      // Concentric power-of-ten reference rings centered on (cx, cy)
      ctx.save();
      ctx.beginPath(); ctx.rect(8, stageTop, w - 16, stageH); ctx.clip();
      const baseExp = Math.floor(logWidth);
      for (let e = baseExp - 2; e <= baseExp + 1; e++) {
        const ringW = (Math.pow(10, e) / screenM) * (w - 32);
        if (ringW < 18 || ringW > Math.max(w, h) * 1.4) continue;
        const r = ringW / 2;
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.globalAlpha = clamp(1 - Math.abs(Math.log10(ringW / (w * 0.45))) * 0.45, 0.15, 0.7);
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
        if (r > 56 && r < stageH * 0.46) {
          const lx = cx + r * 0.72 + 4;
          const ly = cy + r * 0.72 + 4;
          label(ctx, formatLength(Math.pow(10, e)), lx, ly, { color: c.faint, size: 11, align: 'left', font: 'mono' });
        }
      }
      ctx.globalAlpha = 1;

      // Find nearest landmark to current scale (ideal display width ~38% of stage width)
      const targetSize = screenM * 0.38;
      let nearest = OBJECTS[0];
      let bestDist = Infinity;
      for (const o of OBJECTS) {
        const d = Math.abs(Math.log10(o.size / targetSize));
        if (d < bestDist) { bestDist = d; nearest = o; }
      }

      // Draw visible objects at their true relative sizes
      const stageW = w - 32;
      const drawn = [];
      for (const o of OBJECTS) {
        const px = (o.size / screenM) * stageW;
        if (px < 3 || px > stageW * 1.8) continue;
        const alpha = px < 14 ? (px - 3) / 11 : px > stageW * 0.9 ? clamp(1 - (px - stageW * 0.9) / (stageW * 0.9), 0, 1) : 1;
        ctx.save();
        ctx.globalAlpha = alpha;
        drawObjectIcon(ctx, o.kind, cx, cy, px, c);
        ctx.restore();
        drawn.push({ o, px, alpha });
      }
      ctx.restore();

      // Label the primary (best-framed) object cleanly above/below without overlap
      const mainObj = drawn.reduce((best, cur) => {
        const score = Math.abs(Math.log10(cur.px / (Math.min(stageW, stageH) * 0.45)));
        const bestScore = best ? Math.abs(Math.log10(best.px / (Math.min(stageW, stageH) * 0.45))) : Infinity;
        return score < bestScore ? cur : best;
      }, null);

      if (mainObj && mainObj.alpha > 0.25) {
        const { o, px } = mainObj;
        const labelY = clamp(cy - Math.min(px * 0.55, stageH * 0.36) - 18, stageTop + 18, cy - 22);
        label(ctx, o.name, cx, labelY, { color: c.ink, size: narrow ? 14 : 16, align: 'center', weight: 600 });
        label(ctx, o.note, cx, labelY + 15, { color: c.muted, size: 12, align: 'center', font: 'mono' });
      } else {
        // Between landmarks: show the next smaller and larger landmarks
        const smaller = [...OBJECTS].reverse().find((o) => o.size < targetSize);
        const larger = OBJECTS.find((o) => o.size >= targetSize);
        const msg = smaller && larger
          ? `Between ${smaller.name.toLowerCase()} and ${larger.name.toLowerCase()}`
          : nearest.name;
        label(ctx, msg, cx, stageTop + 26, { color: c.muted, size: 13, align: 'center', weight: 500 });
      }

      // Bottom scale bar: pick a clean power-of-ten (1, 2, or 5 × 10^k) spanning ~22–45% of width
      const idealM = screenM * 0.3;
      const exp = Math.floor(Math.log10(idealM));
      const base = Math.pow(10, exp);
      let barM = base;
      if (idealM / base >= 5) barM = 5 * base;
      else if (idealM / base >= 2) barM = 2 * base;
      const barPx = clamp((barM / screenM) * stageW, 44, stageW * 0.65);

      const bx = 20, by = h - 18;
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx, by - 5); ctx.lineTo(bx, by);
      ctx.lineTo(bx + barPx, by); ctx.lineTo(bx + barPx, by - 5);
      ctx.stroke();
      label(ctx, formatLength(barM), bx + barPx / 2, by - 8, { color: c.ink, size: 12, align: 'center', font: 'mono', weight: 600 });
      label(ctx, `View width: ${formatLength(screenM)}`, w - 18, by - 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });

      out.set('r1', formatLength(screenM));
      out.set('r2', formatSci(screenM));
      out.set('r3', `${nearest.name} (${nearest.note})`);
      out.set('r4', formatRatio(screenM));
    }

    function drawIsoCube(ctx, bx, by, unitPx, L, c, highlight) {
      // Isometric projection: bottom-front vertex at (bx, by)
      const dx = Math.cos(Math.PI / 6); // 0.866
      const dy = Math.sin(Math.PI / 6); // 0.5
      const s = unitPx * L;
      const p = (u, v, z) => [bx + (u - v) * dx * unitPx, by - (u + v) * dy * unitPx - z * unitPx];

      // Right face (u = L..0? No: right face is u in [0, L], v = 0, z in [0, L])
      const fillFace = (pts, alpha) => {
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
        ctx.fillStyle = highlight ? c.accent : c.muted;
        ctx.globalAlpha = alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = highlight ? c.accent : c.muted;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      };

      fillFace([p(0, 0, L), p(L, 0, L), p(L, L, L), p(0, L, L)], highlight ? 0.14 : 0.08); // top
      fillFace([p(0, 0, 0), p(0, L, 0), p(0, L, L), p(0, 0, L)], highlight ? 0.24 : 0.14); // left
      fillFace([p(0, 0, 0), p(L, 0, 0), p(L, 0, L), p(0, 0, L)], highlight ? 0.34 : 0.2);  // right

      // Unit grid subdivisions so the reader sees L^2 squares on each face
      const n = Math.floor(L);
      ctx.strokeStyle = highlight ? c.accent : c.muted;
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 0.9;
      for (let i = 1; i <= n; i++) {
        if (Math.abs(i - L) < 0.02) continue;
        // Top face lines
        let a = p(i, 0, L), b = p(i, L, L);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        a = p(0, i, L); b = p(L, i, L);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        // Left face lines
        a = p(0, i, 0); b = p(0, i, L);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        a = p(0, 0, i); b = p(0, L, i);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        // Right face lines
        a = p(i, 0, 0); b = p(i, 0, L);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        a = p(0, 0, i); b = p(L, 0, i);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      return s;
    }

    function drawCube(ctx, w, h, c) {
      const narrow = w < 460;
      const area = sideL * sideL;
      const vol = sideL * sideL * sideL;
      const sv = 1 / sideL;

      const cubeAreaW = narrow ? w : Math.round(w * 0.48);
      const cubeAreaH = narrow ? Math.round(h * 0.5) : h;

      label(ctx, 'Scaling a cube by side length L', 16, 22, { color: c.muted, size: 12, weight: 600 });

      const maxUnit = Math.min((cubeAreaW - 40) / 11.5, (cubeAreaH - 64) / 10.2);
      const unitPx = clamp(maxUnit, 10, 26);

      // Reference 1x cube on left, scaled Lx cube beside it
      const refX = cubeAreaW * 0.2;
      const baseY = cubeAreaH - (narrow ? 22 : 42);
      drawIsoCube(ctx, refX, baseY, unitPx, 1, c, false);
      label(ctx, '1×', refX, baseY + 16, { color: c.muted, size: 12, align: 'center', font: 'mono' });

      const bigX = cubeAreaW * 0.62;
      drawIsoCube(ctx, bigX, baseY, unitPx, sideL, c, true);
      label(ctx, `${sideL.toFixed(1)}×`, bigX, baseY + 16, { color: c.accent, size: 12, align: 'center', font: 'mono', weight: 600 });

      // Bar chart comparing L, L^2, L^3 and S/V
      const bx = narrow ? 16 : cubeAreaW + 18;
      const by = narrow ? cubeAreaH + 14 : 44;
      const bw = narrow ? w - 32 : w - cubeAreaW - 36;
      const bh = narrow ? h - cubeAreaH - 22 : h - 68;

      const bars = [
        { name: 'Length (L)', val: sideL, max: 5, text: `${sideL.toFixed(1)}×`, color: c.muted },
        { name: 'Surface area (L²)', val: area, max: 25, text: `${area.toFixed(1)}×`, color: c.accent },
        { name: 'Volume & weight (L³)', val: vol, max: 125, text: `${vol.toFixed(1)}×`, color: c.hot },
        { name: 'Surface / volume (1/L)', val: sv, max: 1, text: `${Math.round(sv * 100)} %`, color: c.cold },
      ];

      const rowH = Math.min(68, Math.floor((bh - (narrow ? 0 : 28)) / bars.length));
      const barH = Math.min(18, Math.max(10, rowH - 26));
      bars.forEach((b, i) => {
        const y = by + i * rowH;
        label(ctx, b.name, bx, y + 12, { color: c.ink, size: 12, weight: 500 });
        label(ctx, b.text, bx + bw, y + 12, { color: b.color, size: 12, align: 'right', font: 'mono', weight: 600 });
        const trackY = y + 18;
        ctx.fillStyle = c.rule;
        ctx.fillRect(bx, trackY, bw, barH);
        const fillW = clamp(b.val / b.max, 0.015, 1) * bw;
        ctx.fillStyle = b.color;
        ctx.fillRect(bx, trackY, fillW, barH);
      });

      if (!narrow) {
        const noteY = by + bars.length * rowH + 10;
        const msg = sideL <= 1.05
          ? 'At 1× size, length, area and volume all start at 1×.'
          : `At ${sideL.toFixed(1)}× size: weight grows ${vol.toFixed(1)}×, while leg area grows only ${area.toFixed(1)}×.`;
        label(ctx, msg, bx, noteY, { color: c.muted, size: 11.5 });
      }

      out.set('r1', `${sideL.toFixed(1)}×`);
      out.set('r2', `${area.toFixed(1)}×`);
      out.set('r3', `${vol.toFixed(1)}×`);
      out.set('r4', `${Math.round(sv * 100)} % of 1×`);
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      if (mode === 'zoom') drawZoom(ctx, w, h, c);
      else drawCube(ctx, w, h, c);
    }

    view.onResize = () => draw();
    syncControls();
    draw();
  },
};
