import { clamp, fmt, label, wavelengthToRGB, TAU } from '../kit.js';

// Lab model:
// 1. Sky & sunset simulator: Planck 5778 K solar spectrum transmitted and single-scattered
//    through Earth's atmosphere with Rayleigh optical depth τ(λ) ∝ (550 nm / λ)^4 and
//    Kasten-Young optical air mass m(θ). Spectra are integrated with CIE 1931 colour-matching
//    functions into physical sRGB for the sky dome gradient, the Sun disk and spectrum bars.
// 2. EM spectrum ruler: logarithmic scale from 10^3 m (radio) to 10^-13 m (gamma rays) with
//    exact c = f λ conversion, visible-band callout (380-750 nm) and size comparisons.

const C_LIGHT = 299792458; // m/s
const H_EV_S = 4.135667696e-15; // Planck constant in eV·s
const LAMBDAS = [];
for (let nm = 380; nm <= 740; nm += 10) LAMBDAS.push(nm);

// Normalized 5778 K Planck spectrum across visible wavelengths
function solarFlux(nm) {
  // hc / (k_B * 5778 K) = 2490.1 nm
  const val = (lam) => Math.pow(500 / lam, 5) / (Math.exp(2490.1 / lam) - 1);
  return val(nm) / val(500);
}
const SOLAR = LAMBDAS.map(solarFlux);

// Analytic CIE 1931 2-degree colour-matching functions (Wyman, Sloan & Shirley 2013)
function cieXYZ(nm) {
  const g = (x, mu, s1, s2) => {
    const t = (x - mu) * (x < mu ? s1 : s2);
    return Math.exp(-0.5 * t * t);
  };
  const x = 1.056 * g(nm, 599.8, 0.0264, 0.0323) + 0.362 * g(nm, 442.0, 0.0624, 0.0374) - 0.065 * g(nm, 501.1, 0.0490, 0.0382);
  const y = 0.821 * g(nm, 568.8, 0.0213, 0.0247) + 0.286 * g(nm, 530.9, 0.0613, 0.0322);
  const z = 1.217 * g(nm, 437.0, 0.0845, 0.0278) + 0.681 * g(nm, 459.0, 0.0385, 0.0725);
  return [Math.max(0, x), Math.max(0, y), Math.max(0, z)];
}
const CIE = LAMBDAS.map(cieXYZ);
// Normalize CIE integration so top-of-atmosphere sunlight has luminance Y = 1.0
const SOLAR_Y_NORM = LAMBDAS.reduce((acc, _nm, i) => acc + SOLAR[i] * CIE[i][1], 0);

function spectrumToRGB(values, exposure = 1, normalizePeak = false) {
  let X = 0, Y = 0, Z = 0;
  for (let i = 0; i < LAMBDAS.length; i++) {
    const v = values[i];
    X += v * CIE[i][0];
    Y += v * CIE[i][1];
    Z += v * CIE[i][2];
  }
  X /= SOLAR_Y_NORM;
  Y /= SOLAR_Y_NORM;
  Z /= SOLAR_Y_NORM;
  // CIE XYZ -> linear sRGB
  let r = 3.2406 * X - 1.5372 * Y - 0.4986 * Z;
  let g = -0.9689 * X + 1.8758 * Y + 0.0415 * Z;
  let b = 0.0557 * X - 0.2040 * Y + 1.0570 * Z;
  r = Math.max(0, r);
  g = Math.max(0, g);
  b = Math.max(0, b);
  if (normalizePeak) {
    const pk = Math.max(r, g, b, 1e-9);
    r /= pk; g /= pk; b /= pk;
  } else {
    // Smooth filmic roll-off preserving hue saturation in blue skies and red sunsets
    const s = exposure;
    r = 1 - Math.exp(-r * s);
    g = 1 - Math.exp(-g * s);
    b = 1 - Math.exp(-b * s);
  }
  const srgb = (u) => {
    const cl = clamp(u, 0, 1);
    const enc = cl <= 0.0031308 ? 12.92 * cl : 1.055 * Math.pow(cl, 1 / 2.4) - 0.055;
    return Math.round(clamp(enc, 0, 1) * 255);
  };
  return `rgb(${srgb(r)},${srgb(g)},${srgb(b)})`;
}

// Kasten-Young (1989) optical air mass for elevation angle in degrees (0..90)
function airMass(elevDeg) {
  const e = clamp(elevDeg, 0, 90);
  const rad = (e * Math.PI) / 180;
  return 1 / (Math.sin(rad) + 0.50572 * Math.pow(e + 6.07995, -1.6364));
}

function rayleighTau(nm, airScale) {
  // Sea-level zenith Rayleigh optical depth is ~0.095 at 550 nm
  return airScale * 0.095 * Math.pow(550 / nm, 4);
}

const SUP_MAP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
function toSup(n) {
  return String(n).split('').map((ch) => SUP_MAP[ch] || ch).join('');
}

function formatWavelength(meters) {
  if (meters >= 1e3) return fmt(meters / 1e3, 1, 'km');
  if (meters >= 1) return fmt(meters, 1, 'm');
  if (meters >= 1e-2) return fmt(meters * 1e2, 1, 'cm');
  if (meters >= 1e-3) return fmt(meters * 1e3, 1, 'mm');
  if (meters >= 1e-6) return fmt(meters * 1e6, 1, 'µm');
  if (meters >= 1e-9) return fmt(meters * 1e9, 0, 'nm');
  if (meters >= 1e-12) return fmt(meters * 1e12, 1, 'pm');
  return fmt(meters * 1e15, 1, 'fm');
}

function formatFrequency(hz) {
  if (hz >= 1e18) return fmt(hz / 1e18, 1, 'EHz');
  if (hz >= 1e15) return fmt(hz / 1e15, 1, 'PHz');
  if (hz >= 1e12) return fmt(hz / 1e12, 1, 'THz');
  if (hz >= 1e9) return fmt(hz / 1e9, 1, 'GHz');
  if (hz >= 1e6) return fmt(hz / 1e6, 1, 'MHz');
  if (hz >= 1e3) return fmt(hz / 1e3, 1, 'kHz');
  return fmt(hz, 0, 'Hz');
}

const EM_BANDS = [
  { name: 'Radio', lo: -1, hi: 3, scale: 'Building to mountain', use: 'AM/FM broadcast, radar' },
  { name: 'Microwave', lo: -3, hi: -1, scale: 'Coin to football', use: 'Wi-Fi, satellite links, ovens' },
  { name: 'Infrared', lo: -6.125, hi: -3, scale: 'Pinhead to cell', use: 'Warmth, TV remotes, thermal cameras' },
  { name: 'Visible', lo: -6.42, hi: -6.125, scale: 'Bacterium (~500 nm)', use: 'Human sight, photosynthesis' },
  { name: 'Ultraviolet', lo: -8, hi: -6.42, scale: 'Virus to large molecule', use: 'Sunburn, vitamin D, sterilising' },
  { name: 'X-ray', lo: -11, hi: -8, scale: 'Single atom (~0.1 nm)', use: 'Medical bone scans, crystal structure' },
  { name: 'Gamma ray', lo: -13, hi: -11, scale: 'Atomic nucleus', use: 'Radioactive decay, cosmic bursts' },
];

function bandForLog(logM) {
  for (const b of EM_BANDS) {
    if (logM >= b.lo && logM <= b.hi) return b;
  }
  return logM > 3 ? EM_BANDS[0] : EM_BANDS[EM_BANDS.length - 1];
}

export default {
  id: 'light-color',
  title: 'Light and color',
  field: 'physics',
  simple: [
    'Light is a wave of electric and magnetic fields that travels through empty space from the Sun to Earth.',
    'Its colour depends on the spacing between wave crests. Radio waves, microwaves and X-rays are the same kind of wave with different spacings.',
    'Air scatters short blue light waves much more than long red ones, which is why the daytime sky is blue and sunsets turn red.',
  ],
  sections: [
    {
      title: 'Light is a travelling wave',
      body: `<p>Step outside on a sunny day and you feel warmth from a star 150 million kilometres away. That sunlight crosses empty space at about 300 000 kilometres per second.</p>
      <p>Unlike sound or water ripples, light needs no air or material to move through. It is an <span class="term" data-def="A travelling ripple of electric and magnetic fields that moves through empty space at the speed of light.">electromagnetic wave</span> made of electric and magnetic fields rippling forward together.</p>
      <p>The colour of light depends on its <span class="term" data-def="The distance from one wave crest to the next.">wavelength</span>. Our eyes see only a narrow slice, from about 380 nanometres for violet to about 750 nanometres for red. A nanometre is one billionth of a metre, so roughly one to two hundred waves of green light fit across a human hair.</p>`,
    },
    {
      title: 'One family of waves, from radio to gamma rays',
      body: `<p>Radio waves, microwaves, infrared, visible light, ultraviolet, X-rays and gamma rays are all the exact same kind of wave. They differ only in wavelength and <span class="term" data-def="How many wave crests pass a point each second.">frequency</span>.</p>
      <p>Every electromagnetic wave travels at the same speed in empty space. Shorter waves therefore pack more crests into each second, and each packet of light, called a <span class="term" data-def="A single tiny packet of light energy.">photon</span>, carries more energy.</p>
      <ul>
        <li><strong>Radio and microwaves</strong> — wavelengths from kilometres down to millimetres. They carry broadcast signals, Wi-Fi and mobile data.</li>
        <li><strong>Infrared</strong> — waves longer than red light. You feel them as warmth from a radiator, a toaster or your own skin.</li>
        <li><strong>Visible light</strong> — 380 to 750 nanometres. This is the band where sunlight is brightest and Earth’s air is mostly clear.</li>
        <li><strong>Ultraviolet, X-rays and gamma rays</strong> — waves shorter than violet. Each photon packs enough energy to cause sunburn or pass through soft tissue.</li>
      </ul>`,
    },
    {
      title: 'White light and why objects look coloured',
      body: `<p>Sunlight looks white because it blends all visible wavelengths together. Pass a narrow beam of sunlight through a glass prism and the glass bends shorter waves slightly more than longer ones, fanning the white beam into a rainbow. Send that rainbow through a second prism and it merges back into white light, showing that colour belongs to the light, not the glass.</p>
      <p>Everyday objects look coloured because their pigments soak up some wavelengths and bounce back the rest. A green leaf absorbs red and blue light to make food and reflects green to your eyes.</p>
      <p>Inside your eye, three kinds of light-sensitive cone cells compare the incoming mix of short (blue), medium (green) and long (red) wavelengths. Your brain turns that mix into every colour you see.</p>`,
    },
    {
      title: 'Why the sky is blue and sunsets are red',
      body: `<p>Nitrogen and oxygen molecules in the air are far smaller than a wavelength of light. When sunlight hits them, they bounce short wavelengths sideways much more strongly than long ones. Scientists call this <span class="term" data-def="The scattering of light by particles much smaller than a wavelength, which sends short blue waves sideways far more strongly than red ones.">Rayleigh scattering</span>.</p>
      <p>Violet light at 400 nanometres scatters about 9 times more strongly than red light at 700 nanometres. Blue light at 450 nanometres scatters about 6 times more. During the day, that scattered blue light bounces across the sky and reaches your eyes from every direction.</p>
      <p>Why is the sky blue rather than violet? Two reasons: sunlight contains less violet than blue, and human eyes are much less sensitive to violet.</p>
      <p>Near sunset, the Sun sits low on the horizon, so its light crosses a much thicker slant of air — nearly 38 times thicker right at the horizon than straight overhead. Along that long path, most blue and green light scatters sideways before reaching you, leaving warm orange and red light for the Sun and low clouds.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1666, Isaac Newton used two glass prisms to split sunlight into a rainbow and recombine it into white light. In 1800, William Herschel placed a thermometer beyond the red end of a solar rainbow and saw it warm up, discovering infrared light. A year later, Johann Ritter found ultraviolet beyond violet by its darkening effect on silver chloride paper.</p>
      <p>In 1865, James Clerk Maxwell showed that electric and magnetic fields travel as waves at the measured speed of light, revealing that light itself is an electromagnetic wave. In 1887, Heinrich Hertz built a spark transmitter that sent and detected radio waves across his laboratory. Meanwhile, in 1871, Lord Rayleigh worked out the 1 / <em>λ</em><sup>4</sup> scattering law — and with the sunset air path growing roughly as 1 / sin(elevation), this explains both blue skies and red sunsets.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The sky simulator models pure molecular Rayleigh scattering from an ideal 5 778 K blackbody Sun and single scattering along each line of sight. Real skies also include ozone absorption (which deepens blue twilight), multiple scattering, and larger dust, salt and water droplets (Mie scattering), which scatter all wavelengths more equally and turn humid or dusty skies paler white.</p>`,
    },
  ],
  everyday: [
    'On the Moon, where there is almost no air to scatter light, the daytime sky stays pitch black even with the Sun overhead.',
    'Distant mountain ridges look hazy and bluish because the air between you and the peaks scatters blue sunlight toward you.',
    'A glass of milk looks white because fat droplets are larger than light waves and scatter all visible colours roughly equally.',
    'A microwave oven heats food with 12 cm electromagnetic waves — the same family as visible light, about 200 000 times longer.',
  ],
  misconception: {
    wrong: 'The sky is blue because it reflects the blue colour of the oceans.',
    right: 'Air molecules scatter blue sunlight in all directions. The sky is equally blue over deserts far from any ocean, and oceans look blue partly because water absorbs red light and partly because they reflect the sky.',
  },
  relation: {
    formula: '<i>c</i> = <i>f</i><i>λ</i>',
    meaning: 'Every electromagnetic wave travels in a vacuum at speed c ≈ 2.998 × 10⁸ m/s, equal to its frequency f times its wavelength λ. Molecular scattering scales as 1 / λ⁴.',
  },
  tryThis: [
    'Click “Sunset (2°)” and watch the Sun turn orange-red as the blue and violet bars drop sharply.',
    'Drag the Sun up and down in the sky. Watch how a lower angle makes light cross much more air.',
    'Click “No air (Moon)” to remove the air. The sky turns black and sunlight reaches the ground unchanged.',
    'Switch to “EM spectrum” and drag along the ruler to see how tiny visible light is compared with radio waves and X-rays.',
  ],
  predict: {
    question: 'You take away all the air, as on the Moon, and keep the Sun high in the sky. What colour will the daytime sky be?',
    options: ['Still blue, just a little paler', 'Black, even with the Sun up', 'White, like a cloudy day'],
    answer: 1,
    check: 'Click “No air (Moon)” and look at the sky around the Sun.',
    explain: 'With no air, nothing scatters sunlight sideways toward you, so the sky turns black. The blue sky comes from air molecules scattering blue light, not from the oceans.',
  },
  quiz: [
    {
      q: 'A leaf looks green in sunlight. What is the leaf doing with the light?',
      options: ['Soaking up green light and giving it off', 'Reflecting green and absorbing red and blue', 'Making green light inside its cells'],
      answer: 1,
      why: 'Sunlight holds every colour. The leaf soaks up red and blue light to make food and bounces the green back to your eyes.',
    },
    {
      q: 'Why does the setting Sun look orange-red when it looked white-yellow at noon?',
      options: ['Its light crosses more air, which scatters blue away', 'The Sun itself cools down every evening', 'Evening air adds a red tint to sunlight'],
      answer: 0,
      why: 'Near the horizon, sunlight crosses many times more air. Most blue and green light scatters sideways on the way, leaving mainly orange and red. The Sun itself does not change.',
    },
    {
      q: 'Your Wi-Fi router and a desk lamp both send out waves. What is the real difference between them?',
      options: ['Wi-Fi uses sound waves, the lamp uses light', 'Wi-Fi waves travel much faster than light', 'Same kind of wave, much longer wavelength'],
      answer: 2,
      why: 'Wi-Fi and visible light are both electromagnetic waves and travel at the same speed. Wi-Fi waves are centimetres long, while light waves are less than a thousandth of a millimetre.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 3, ch. 1 — The Nature of Light', url: 'https://openstax.org/books/university-physics-volume-3/pages/1-introduction' },
    { title: 'OpenStax University Physics Vol. 2, ch. 16 — Electromagnetic Waves', url: 'https://openstax.org/books/university-physics-volume-2/pages/16-introduction' },
    { title: 'NASA Science — The Sun', url: 'https://science.nasa.gov/sun/' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 300,
      maxHeight: 540,
      label: 'Sky colour simulator with transmitted sunlight spectrum and logarithmic electromagnetic spectrum ruler',
    });

    let mode = 'sky'; // 'spectrum' | 'sky'
    let elevDeg = 22; // Sun elevation in degrees (0..90)
    let airScale = 1.0; // Atmosphere thickness multiplier (0..2.5)
    let logLam = -6.26; // log10(wavelength in metres), default ~550 nm green
    let animPhase = 0;

    // Layout state for pointer dragging
    let skyGeom = { x: 0, y: 0, w: 1, h: 1, sunX: 0, sunY: 0 };
    let rulerGeom = { x: 0, y: 0, w: 1, h: 1 };

    // Deterministic starfield for 0-atmosphere Moon sky
    const rand = lab.rng(99);
    const stars = Array.from({ length: 42 }, () => ({
      u: rand(),
      v: rand() * 0.85,
      r: rand.range(0.7, 1.5),
      a: rand.range(0.35, 0.9),
    }));

    const modeCtl = lab.choice({
      label: 'Explore',
      options: [
        { value: 'spectrum', label: 'EM spectrum' },
        { value: 'sky', label: 'Sky & sunset' },
      ],
      value: mode,
      onChange: (v) => {
        mode = v;
        syncControlVisibility();
        updateReadouts();
        draw();
      },
    });

    const elevCtl = lab.slider({
      label: 'Sun elevation',
      min: 0,
      max: 90,
      step: 1,
      value: elevDeg,
      format: (v) => `${Math.round(v)}°`,
      hint: '0° is the horizon (sunset); 90° is straight overhead (noon).',
      onInput: (v) => {
        elevDeg = v;
        updateReadouts();
        draw();
      },
    });

    const airCtl = lab.slider({
      label: 'Atmosphere thickness',
      min: 0,
      max: 2.5,
      step: 0.05,
      value: airScale,
      digits: 2,
      format: (v) => `${v.toFixed(2)}× Earth`,
      onInput: (v) => {
        airScale = v;
        updateReadouts();
        draw();
      },
    });

    const lamCtl = lab.slider({
      label: 'Wavelength',
      min: -13,
      max: 3,
      step: 0.04,
      value: logLam,
      format: (v) => formatWavelength(Math.pow(10, v)),
      hint: 'Steps by powers of ten, from radio waves to gamma rays.',
      onInput: (v) => {
        logLam = v;
        updateReadouts();
        draw();
      },
    });

    lab.buttons([
      {
        label: 'Noon (70°)',
        onClick: () => {
          mode = 'sky'; modeCtl.value = 'sky'; syncControlVisibility();
          airCtl.set(1.0); elevCtl.set(70);
        },
      },
      {
        label: 'Sunset (2°)',
        onClick: () => {
          mode = 'sky'; modeCtl.value = 'sky'; syncControlVisibility();
          airCtl.set(1.0); elevCtl.set(2);
        },
      },
      {
        label: 'No air (Moon)',
        onClick: () => {
          mode = 'sky'; modeCtl.value = 'sky'; syncControlVisibility();
          airCtl.set(0.0); elevCtl.set(45);
        },
      },
      {
        label: 'Reset',
        kind: 'primary',
        onClick: () => {
          mode = 'sky'; modeCtl.value = 'sky'; syncControlVisibility();
          airCtl.set(1.0); elevCtl.set(14);
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'r1', label: 'Air path thickness' },
      { key: 'r2', label: 'Blue (450 nm) left' },
      { key: 'r3', label: 'Red (700 nm) left' },
      { key: 'r4', label: 'Violet vs red scatter' },
    ]);

    const cap = lab.caption('');

    function syncControlVisibility() {
      const isSky = mode === 'sky';
      elevCtl.el.hidden = !isSky;
      airCtl.el.hidden = !isSky;
      lamCtl.el.hidden = isSky;
      // Update readout row labels to match active mode
      const dts = out.el.querySelectorAll('dt');
      if (isSky) {
        dts[0].textContent = 'Air path thickness';
        dts[1].textContent = 'Blue (450 nm) left';
        dts[2].textContent = 'Red (700 nm) left';
        dts[3].textContent = 'Violet vs red scatter';
      } else {
        dts[0].textContent = 'Wave type';
        dts[1].textContent = 'Frequency';
        dts[2].textContent = 'Energy per photon';
        dts[3].textContent = 'Roughly the size of';
      }
    }

    // Pointer dragging: drag Sun vertically in Sky mode; drag along ruler in EM spectrum mode
    lab.drag(view, {
      hit(px, py) {
        if (mode === 'sky') {
          if (px >= skyGeom.x && px <= skyGeom.x + skyGeom.w && py >= skyGeom.y && py <= skyGeom.y + skyGeom.h) {
            return 'sun';
          }
          return null;
        }
        if (px >= rulerGeom.x - 10 && px <= rulerGeom.x + rulerGeom.w + 10 && py >= rulerGeom.y - 24 && py <= rulerGeom.y + rulerGeom.h + 24) {
          return 'ruler';
        }
        return null;
      },
      move(item, px, py) {
        if (item === 'sun') {
          const frac = clamp((skyGeom.y + skyGeom.h - py) / (skyGeom.h * 0.86), 0, 1);
          elevCtl.set(Math.round(frac * 90));
        } else if (item === 'ruler') {
          const frac = clamp((px - rulerGeom.x) / rulerGeom.w, 0, 1);
          // Left = 10^3 m (radio), right = 10^-13 m (gamma)
          const nextLog = 3 - frac * 16;
          lamCtl.set(clamp(Math.round(nextLog * 25) / 25, -13, 3));
        }
      },
      // Keyboard: the Sun moves up and down for elevation; the ruler cursor moves left and right.
      // Positions invert move() so each arrow press nudges the current setting.
      keys() {
        if (mode === 'sky') {
          const y = skyGeom.y + skyGeom.h - (elevDeg / 90) * skyGeom.h * 0.86;
          return [{ item: 'sun', x: skyGeom.sunX, y, label: `Sun at ${Math.round(elevDeg)}° (up or down)` }];
        }
        const x = rulerGeom.x + ((3 - logLam) / 16) * rulerGeom.w;
        return [{ item: 'ruler', x, y: rulerGeom.y + rulerGeom.h / 2, label: 'wavelength cursor (left or right)' }];
      },
    });

    function updateReadouts() {
      if (mode === 'sky') {
        const m = airMass(elevDeg);
        const tBlue = Math.exp(-m * rayleighTau(450, airScale)) * 100;
        const tRed = Math.exp(-m * rayleighTau(700, airScale)) * 100;
        out.set('r1', airScale === 0 ? '0 (no air)' : `${fmt(m * airScale, 1)}× overhead`);
        out.set('r2', `${fmt(tBlue, 0)} %`);
        out.set('r3', `${fmt(tRed, 0)} %`);
        out.set('r4', airScale === 0 ? 'None (no air)' : '9.4× stronger');
        cap.set('Drag the Sun up or down in the sky. The bars below show how much of each colour reaches the ground after scattering.');
      } else {
        const lam = Math.pow(10, logLam);
        const f = C_LIGHT / lam;
        const eEV = H_EV_S * f;
        const b = bandForLog(logLam);
        out.set('r1', b.name);
        out.set('r2', formatFrequency(f));
        const eStr = eEV >= 1e6 ? fmt(eEV / 1e6, 1, 'MeV')
          : eEV >= 1e3 ? fmt(eEV / 1e3, 1, 'keV')
          : eEV >= 0.01 ? fmt(eEV, 2, 'eV')
          : `${eEV.toExponential(1)} eV`;
        out.set('r3', eStr);
        out.set('r4', b.scale);
        cap.set('Drag along the ruler to explore the whole wave family. Every band travels at 299 792 km/s in space; only wavelength changes.');
      }
    }

    function drawSky(ctx, w, h, c) {
      const compact = w < 440;
      const padX = compact ? 12 : 18;
      const topY = 12;
      const skyW = w - 2 * padX;
      const skyH = Math.round(clamp(h * 0.54, 140, 290));
      const skyX = padX;
      const skyY = topY;

      const mSun = airMass(elevDeg);

      // Compute sky gradient stops from zenith (90 deg) down to horizon (2 deg)
      const grad = ctx.createLinearGradient(0, skyY, 0, skyY + skyH);
      const stops = 14;
      for (let s = 0; s <= stops; s++) {
        const frac = s / stops; // 0 = top (zenith), 1 = bottom (horizon)
        const viewDeg = lerpDeg(88, 2.5, Math.pow(frac, 0.9));
        const mView = airMass(viewDeg);
        let col;
        if (airScale <= 0.001) {
          col = 'rgb(10,12,18)';
        } else {
          const spec = LAMBDAS.map((nm, i) => {
            const tau = rayleighTau(nm, airScale);
            const diff = (mSun - mView) * tau;
            let scatFactor;
            if (Math.abs(diff) < 1e-4) {
              scatFactor = mView * tau * Math.exp(-mSun * tau);
            } else {
              scatFactor = mView * tau * (Math.exp(-mView * tau) - Math.exp(-mSun * tau)) / diff;
            }
            // At low Sun, light near the horizon is strongly forward-scattered from the already-reddened beam
            const horizonWarm = (elevDeg < 24 && frac > 0.35)
              ? Math.pow(1 - elevDeg / 24, 1.2) * Math.pow((frac - 0.35) / 0.65, 1.3) * 0.55 * Math.exp(-mSun * tau)
              : 0;
            // At zenith during twilight, high-altitude single scattering keeps a cool blue tint
            const zenithBlue = (elevDeg < 24)
              ? (1 - frac) * Math.pow(1 - elevDeg / 24, 1.1) * 0.28 * tau * Math.exp(-mView * tau)
              : 0;
            return Math.max(0, SOLAR[i] * (scatFactor + horizonWarm + zenithBlue));
          });
          const exp = 2.05 + 1.1 * Math.exp(-elevDeg / 14);
          col = spectrumToRGB(spec, exp, false);
        }
        grad.addColorStop(frac, col);
      }

      ctx.save();
      // Sky panel
      ctx.fillStyle = grad;
      ctx.fillRect(skyX, skyY, skyW, skyH);

      // Subtle stars when atmosphere is near zero
      if (airScale < 0.25) {
        const starAlpha = 1 - airScale / 0.25;
        ctx.fillStyle = '#ffffff';
        for (const st of stars) {
          ctx.globalAlpha = st.a * starAlpha;
          ctx.beginPath();
          ctx.arc(skyX + st.u * skyW, skyY + st.v * skyH, st.r, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Compute direct transmitted Sun spectrum and Sun disk colour
      const transmitted = LAMBDAS.map((nm, i) => SOLAR[i] * Math.exp(-mSun * rayleighTau(nm, airScale)));
      const sunCol = spectrumToRGB(transmitted, 1, true);

      // Sun position: arc gently from right-center at horizon to center-top at 90 deg
      const elevFrac = elevDeg / 90;
      const sunX = skyX + skyW * (0.28 + 0.22 * elevFrac);
      const horizonY = skyY + skyH - 14;
      const sunY = horizonY - elevFrac * (skyH - 36);
      skyGeom = { x: skyX, y: skyY, w: skyW, h: skyH, sunX, sunY };

      // Soft physical solar aureole (only when atmosphere is present)
      if (airScale > 0.02) {
        const haloR = compact ? 38 : 54;
        const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, haloR);
        halo.addColorStop(0, sunCol.replace('rgb(', 'rgba(').replace(')', ', 0.45)'));
        halo.addColorStop(1, sunCol.replace('rgb(', 'rgba(').replace(')', ', 0)'));
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(sunX, sunY, haloR, 0, TAU);
        ctx.fill();
      }

      // Clip Sun disk cleanly above horizon silhouette
      ctx.save();
      ctx.beginPath();
      ctx.rect(skyX, skyY, skyW, skyH - 14);
      ctx.clip();
      const sunR = compact ? 13 : 16;
      ctx.fillStyle = sunCol;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Horizon landscape strip
      ctx.fillStyle = c.dark ? '#171512' : '#2c2924';
      ctx.beginPath();
      ctx.moveTo(skyX, skyY + skyH);
      ctx.lineTo(skyX, horizonY + 2);
      ctx.quadraticCurveTo(skyX + skyW * 0.25, horizonY - 5, skyX + skyW * 0.52, horizonY + 1);
      ctx.quadraticCurveTo(skyX + skyW * 0.78, horizonY - 4, skyX + skyW, horizonY + 2);
      ctx.lineTo(skyX + skyW, skyY + skyH);
      ctx.closePath();
      ctx.fill();

      // Elevation angle badge inside sky
      const badgeText = `Sun ${Math.round(elevDeg)}° · ${airScale === 0 ? 'no air' : `${fmt(mSun * airScale, 1)}× air`}`;
      ctx.fillStyle = 'rgba(20, 20, 24, 0.58)';
      const bw = Math.min(skyW - 16, compact ? 148 : 168);
      ctx.fillRect(skyX + skyW - bw - 8, skyY + 8, bw, 22);
      label(ctx, badgeText, skyX + skyW - 14, skyY + 23, { color: '#f5f2ea', size: 11, align: 'right', weight: 500 });

      // Drag hint pill near Sun (high contrast against any sky brightness)
      const hintX = sunX + sunR + 8;
      const hintY = clamp(sunY, skyY + 18, horizonY - 12);
      ctx.fillStyle = 'rgba(20, 20, 24, 0.52)';
      ctx.fillRect(hintX - 4, hintY - 9, 58, 17);
      label(ctx, 'drag Sun', hintX, hintY + 4, { color: '#f5f2ea', size: 11, weight: 500 });

      // Border around sky panel
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1.25;
      ctx.strokeRect(skyX + 0.5, skyY + 0.5, skyW, skyH);

      // Lower panel: Transmitted sunlight spectrum bars (380-740 nm)
      const chartTop = skyY + skyH + 26;
      const chartH = Math.max(76, h - chartTop - 24);
      const chartX = padX + 4;
      const chartW = skyW - 8;

      label(ctx, 'Sunlight reaching the ground by wavelength (dashed = top of atmosphere)', chartX, chartTop - 8, { color: c.muted, size: 11, weight: 600 });

      // Baseline & grid
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(chartX, chartTop + chartH + 0.5);
      ctx.lineTo(chartX + chartW, chartTop + chartH + 0.5);
      ctx.stroke();

      const nBars = LAMBDAS.length;
      const stepW = chartW / nBars;
      const barW = Math.max(2, stepW - 1.5);

      for (let i = 0; i < nBars; i++) {
        const nm = LAMBDAS[i];
        const bx = chartX + i * stepW + (stepW - barW) / 2;
        const fullH = SOLAR[i] * (chartH - 4);
        const transH = transmitted[i] * (chartH - 4);
        // Faint bar showing top-of-atmosphere solar intensity
        ctx.fillStyle = c.dark ? 'rgba(236, 230, 218, 0.1)' : 'rgba(28, 26, 23, 0.08)';
        ctx.fillRect(bx, chartTop + chartH - fullH, barW, fullH);
        // Transmitted intensity coloured by wavelength
        ctx.fillStyle = wavelengthToRGB(nm, 0.92);
        ctx.fillRect(bx, chartTop + chartH - transH, barW, transH);
      }

      // Dashed top-of-atmosphere envelope curve
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i < nBars; i++) {
        const cx = chartX + (i + 0.5) * stepW;
        const cy = chartTop + chartH - SOLAR[i] * (chartH - 4);
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Wavelength axis ticks
      const ticks = compact ? [400, 500, 600, 700] : [400, 450, 500, 550, 600, 650, 700];
      for (const nm of ticks) {
        const frac = (nm - 380) / (740 - 380);
        const tx = chartX + frac * chartW;
        ctx.strokeStyle = c.rule;
        ctx.beginPath();
        ctx.moveTo(tx, chartTop + chartH);
        ctx.lineTo(tx, chartTop + chartH + 4);
        ctx.stroke();
        label(ctx, `${nm} nm`, tx, chartTop + chartH + 16, { color: c.muted, size: 11, align: 'center' });
      }
      ctx.restore();
    }

    function drawSpectrum(ctx, w, h, c) {
      const compact = w < 440;
      const padX = compact ? 14 : 24;
      const rw = w - 2 * padX;
      const rx = padX;

      ctx.save();
      label(ctx, compact ? 'Electromagnetic waves: long → short' : 'All electromagnetic waves, from longest (left) to shortest (right)', rx, 22, { color: c.muted, size: 11, weight: 600 });

      // Animated schematic wave showing relative wavelength compression
      const waveTop = Math.round(clamp(h * 0.11, 34, 52));
      const waveH = Math.round(clamp(h * 0.24, 56, 102));
      const waveMid = waveTop + waveH / 2;
      const waveAmp = waveH * 0.36;
      const frac = clamp((3 - logLam) / 16, 0, 1); // 0 = long radio, 1 = short gamma
      const cycles = 1.5 * Math.pow(14, frac); // smooth visual compression 1.5 -> 21 cycles
      const lamM = Math.pow(10, logLam);
      const nm = lamM * 1e9;
      const isVisible = nm >= 380 && nm <= 750;
      const waveColor = isVisible ? wavelengthToRGB(nm, 1) : c.accent;

      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(rx, waveMid);
      ctx.lineTo(rx + rw, waveMid);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = waveColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      const samples = 220;
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const py = waveMid - Math.sin(u * cycles * TAU - animPhase) * waveAmp;
        const px = rx + u * rw;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Current band + example summary line
      const curBand = bandForLog(logLam);
      const summary = `${curBand.name} · ${formatWavelength(lamM)} · ${curBand.use}`;
      label(ctx, summary, rx + rw / 2, waveTop + waveH + 22, { color: c.ink, size: compact ? 11 : 12, align: 'center', weight: 600 });

      // Main logarithmic ruler bar
      const barY = waveTop + waveH + 44;
      const barH = 42;
      rulerGeom = { x: rx, y: barY, w: rw, h: barH };

      const xForLog = (lg) => rx + clamp((3 - lg) / 16, 0, 1) * rw;

      // Draw each EM band block
      for (let i = 0; i < EM_BANDS.length; i++) {
        const b = EM_BANDS[i];
        const x1 = xForLog(b.hi);
        const x2 = xForLog(b.lo);
        const bw = Math.max(2, x2 - x1);
        if (b.name === 'Visible') {
          const vg = ctx.createLinearGradient(x1, 0, x2, 0);
          vg.addColorStop(0, wavelengthToRGB(700));
          vg.addColorStop(0.5, wavelengthToRGB(540));
          vg.addColorStop(1, wavelengthToRGB(420));
          ctx.fillStyle = vg;
        } else {
          ctx.fillStyle = i % 2 === 0
            ? (c.dark ? '#25221c' : '#ece7dc')
            : (c.dark ? '#1f1d18' : '#f5f2ea');
        }
        ctx.fillRect(x1, barY, bw, barH);
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.strokeRect(x1 + 0.5, barY + 0.5, bw, barH);

        // Band label if wide enough
        const shortName = compact
          ? (b.name === 'Microwave' ? 'Micro' : b.name === 'Infrared' ? 'IR' : b.name === 'Ultraviolet' ? 'UV' : b.name === 'Gamma ray' ? 'γ' : b.name)
          : (b.name === 'Gamma ray' ? 'Gamma' : b.name === 'Ultraviolet' ? 'UV' : b.name);
        if (bw >= 24 && b.name !== 'Visible') {
          label(ctx, shortName, x1 + bw / 2, barY + barH / 2, {
            color: b === curBand ? c.accent : c.ink,
            size: 11,
            align: 'center',
            baseline: 'middle',
            weight: b === curBand ? 700 : 500,
          });
        }
      }

      // Power-of-ten wavelength ticks below ruler
      const decades = compact ? [3, 0, -3, -6, -9, -12] : [3, 1, -1, -3, -5, -7, -9, -11, -13];
      for (let idx = 0; idx < decades.length; idx++) {
        const d = decades[idx];
        const tx = xForLog(d);
        ctx.strokeStyle = c.rule;
        ctx.beginPath();
        ctx.moveTo(tx, barY + barH);
        ctx.lineTo(tx, barY + barH + 5);
        ctx.stroke();
        const sup = d === 0 ? '1 m' : `10${toSup(d)} m`;
        const align = idx === 0 ? 'left' : idx === decades.length - 1 ? 'right' : 'center';
        label(ctx, sup, tx, barY + barH + 17, { color: c.muted, size: 11, align });
      }

      // Expanded visible-light callout bar below the ticks
      const visL = xForLog(-6.125);
      const visR = xForLog(-6.42);
      const callY = barY + barH + 46;
      const callH = 30;
      const callW = Math.min(rw * 0.72, 360);
      const callX = rx + (rw - callW) / 2;

      if (callY + callH + 22 <= h) {
        // Connecting wedge from tiny visible sliver to expanded bar
        ctx.fillStyle = c.dark ? 'rgba(236, 230, 218, 0.08)' : 'rgba(28, 26, 23, 0.06)';
        ctx.beginPath();
        ctx.moveTo(visL, barY + barH);
        ctx.lineTo(visR, barY + barH);
        ctx.lineTo(callX + callW, callY);
        ctx.lineTo(callX, callY);
        ctx.closePath();
        ctx.fill();

        const rg = ctx.createLinearGradient(callX, 0, callX + callW, 0);
        for (let k = 0; k <= 12; k++) {
          const u = k / 12;
          const lamNm = 750 - u * (750 - 380); // red on left (longer λ) -> violet on right (shorter λ)
          rg.addColorStop(u, wavelengthToRGB(lamNm));
        }
        ctx.fillStyle = rg;
        ctx.fillRect(callX, callY, callW, callH);
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.strokeRect(callX + 0.5, callY + 0.5, callW, callH);

        label(ctx, '750 nm (red)', callX, callY + callH + 14, { color: c.muted, size: 11 });
        label(ctx, 'Visible light (zoomed in)', callX + callW / 2, callY + callH + 14, { color: c.ink, size: 11, align: 'center', weight: 600 });
        label(ctx, '380 nm (violet)', callX + callW, callY + callH + 14, { color: c.muted, size: 11, align: 'right' });

        if (isVisible) {
          const vx = callX + ((750 - nm) / (750 - 380)) * callW;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(vx, callY - 3);
          ctx.lineTo(vx, callY + callH + 3);
          ctx.stroke();
          ctx.strokeStyle = c.ink;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      // Draggable cursor on main ruler
      const curX = xForLog(logLam);
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(curX, barY - 6);
      ctx.lineTo(curX, barY + barH + 6);
      ctx.stroke();
      ctx.fillStyle = waveColor;
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(curX, barY - 7, 5.5, 0, TAU);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    function lerpDeg(a, b, t) {
      return a + (b - a) * t;
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      if (mode === 'sky') drawSky(ctx, w, h, c);
      else drawSpectrum(ctx, w, h, c);
    }

    syncControlVisibility();
    updateReadouts();
    draw();

    lab.loop((dt) => {
      if (mode === 'spectrum' && !lab.reducedMotion) {
        animPhase += dt * 4.0;
        draw();
      }
    });
  },
};
