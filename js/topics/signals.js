import { clamp, fmt, label, wavelengthToRGB } from '../kit.js';

// Lab model. Top: the electromagnetic spectrum on a log scale from 1 kHz to 10^21 Hz. Every wave
// travels at c = 299 792 458 m/s, so its wavelength is exactly λ = c / f. Band edges follow the
// usual conventions (they are fuzzy in nature): radio < 300 MHz, microwaves 300 MHz–300 GHz,
// infrared to 700 nm, visible 700–400 nm, ultraviolet 400–10 nm, X-rays to 3 × 10^19 Hz, then
// gamma rays. "Ionising" from about 10 eV per photon (≈ 2.4 × 10^15 Hz).
// Bottom: a carrier wave modulated by a message: AM (amplitude follows the sound), FM (the
// instantaneous frequency follows the sound, phase integrated exactly) or digital (the amplitude
// switches between two set levels, one per bit). The carrier is drawn far slower than real.

const C = 299792458;
const LOG_MIN = 3, LOG_MAX = 21;
const lg = Math.log10;
const F_VIOLET = C / 400e-9, F_RED = C / 700e-9, F_ION = 2.4e15;
const BANDS = [
  { name: 'Radio', long: 'Radio waves', from: LOG_MIN, to: lg(3e8), row: 0 },
  { name: 'Microwaves', long: 'Microwaves', from: lg(3e8), to: lg(3e11), row: 1 },
  { name: 'Infrared', long: 'Infrared', from: lg(3e11), to: lg(F_RED), row: 0 },
  { name: 'Light', long: 'Visible light', from: lg(F_RED), to: lg(F_VIOLET), row: 1 },
  { name: 'Ultraviolet', long: 'Ultraviolet', from: lg(F_VIOLET), to: lg(C / 10e-9), row: 0 },
  { name: 'X-rays', long: 'X-rays', from: lg(C / 10e-9), to: lg(3e19), row: 1 },
  { name: 'Gamma', long: 'Gamma rays', from: lg(3e19), to: LOG_MAX, row: 0 },
];
const USES = [
  [700, 1500, 'talking to submarines'],
  [530e3, 1610e3, 'AM radio'],
  [88e6, 108e6, 'FM radio'],
  [118e6, 137e6, 'aircraft radio'],
  [156e6, 163e6, 'ship-to-ship radio'],
  [700e6, 3.8e9, 'mobile phones'],
  [1164e6, 1189e6, 'GPS satellites'],
  [1215e6, 1240e6, 'GPS satellites'],
  [1563e6, 1588e6, 'GPS satellites'],
  [2.4e9, 2.4835e9, 'Wi-Fi, Bluetooth, microwave ovens'],
  [2.9e9, 3.1e9, 'ship radar'],
  [5.15e9, 5.85e9, 'Wi-Fi'],
  [9.2e9, 9.5e9, 'ship radar'],
  [10.7e9, 12.75e9, 'satellite TV'],
  [24e9, 70e9, 'some newer 5G networks'],
];
const BAND_USE = {
  Radio: 'radio broadcasts and two-way radio',
  Microwaves: 'radar and satellite links',
  Infrared: 'heat from warm things, TV remotes',
  Light: 'seeing, cameras, plants growing',
  Ultraviolet: 'sunburn, killing germs, black lights',
  'X-rays': 'X-ray pictures, airport scanners',
  Gamma: 'radioactivity, cancer treatment',
};
// Familiar things to compare a wavelength with (metres).
const SIZES = [
  [3e5, 'a long drive (300 km)'], [3e4, 'a big city, end to end (30 km)'], [3e3, 'a 40-minute walk (3 km)'],
  [300, 'the Eiffel Tower (300 m tall)'], [100, 'a football pitch (100 m)'], [12, 'a bus (12 m)'],
  [3.5, 'a small car (3.5 m)'], [1.7, 'a grown-up (1.7 m tall)'], [0.3, 'a school ruler (30 cm)'],
  [0.18, 'a pencil (18 cm)'], [0.15, 'a phone (15 cm)'], [0.06, 'a hen’s egg (6 cm)'], [0.02, 'a grape (2 cm)'],
  [7e-3, 'a pea (7 mm)'], [1.5e-3, 'a pinhead (1.5 mm)'], [3e-4, 'a grain of salt (0.3 mm)'],
  [8e-5, 'the width of a hair (0.08 mm)'], [8e-6, 'a red blood cell (8 µm)'], [2e-6, 'a bacterium (2 µm)'],
  [1e-7, 'a flu virus (100 nm)'], [1e-8, 'a large molecule (10 nm)'], [1e-9, 'a few atoms in a row (1 nm)'],
  [1e-10, 'one atom (0.1 nm)'], [1e-14, 'an atom’s nucleus (0.00001 nm)'],
];
const PRESETS = [
  ['AM radio', 1e6], ['FM radio', 100e6], ['GPS', 1575.42e6], ['Wi-Fi', 2.4e9], ['Light', C / 550e-9], ['X-ray', 3e18],
];
// Scale marks every factor of 1000: frequency, and the wavelength that goes with it (λ = c / f).
const TICKS = [[3, '1 kHz', '300 km'], [6, '1 MHz', '300 m'], [9, '1 GHz', '30 cm'], [12, '1 THz', '0.3 mm'], [15, '10¹⁵ Hz', '300 nm'], [18, '10¹⁸ Hz', '0.3 nm'], [21, '10²¹ Hz', '0.0003 nm']];
const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 0];

const sig3 = (x) => (x >= 99.95 ? x.toFixed(0) : x >= 9.995 ? x.toFixed(1) : x.toFixed(2));
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (n) => String(n).split('').map((d) => SUP[d]).join('');
// Everyday units up to GHz/THz; beyond that, powers of ten (few readers know PHz or EHz).
function freqText(f) {
  if (f >= 0.9995e15) {
    let n = Math.floor(lg(f)), m = f / 10 ** n;
    if (m >= 9.995) { m /= 10; n += 1; }
    return `${m.toFixed(1)} × 10${sup(n)}\u2009Hz`;
  }
  for (const [u, s] of [[1e12, 'THz'], [1e9, 'GHz'], [1e6, 'MHz'], [1e3, 'kHz']]) {
    if (f >= u * 0.9995) return `${sig3(f / u)}\u2009${s}`;
  }
  return `${sig3(f)}\u2009Hz`;
}
// Metres down to nanometres; anything shorter stays in nanometres (0.1 nm is about one atom).
function lengthText(m) {
  for (const [u, s] of [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']]) {
    if (m >= u * 0.9995) return `${sig3(m / u)}\u2009${s}`;
  }
  return `${Number((m / 1e-9).toPrecision(2))}\u2009nm`;
}
const bandOf = (f) => BANDS.find((b) => lg(f) < b.to) || BANDS[BANDS.length - 1];
const compareWith = (m) => SIZES.reduce((best, s) => (Math.abs(lg(s[0] / m)) < Math.abs(lg(best[0] / m)) ? s : best))[1];
function usesOf(f) {
  const list = [...new Set(USES.filter(([a, b]) => f >= a && f <= b).map((u) => u[2]))];
  return list.length ? list.join(', ') : BAND_USE[bandOf(f).name];
}
function ionising(f) {
  if (f < F_RED) return 'No: at most it warms things';
  if (f < F_VIOLET) return 'No';
  if (f < F_ION) return 'No, but strong UV harms skin';
  return 'Yes: it can break molecules';
}

export default {
  id: 'signals',
  title: 'Radio, phones and Wi-Fi',
  field: 'physics',
  simple: [
    'Radio, Wi-Fi and phone signals are the same kind of wave as light, only with much longer waves.',
    'A transmitter changes the wave in a pattern, its height or its timing, and a receiver reads the pattern back as sound or data.',
    'These long waves cannot break molecules apart, unlike ultraviolet light, X-rays and gamma rays.',
  ],
  sections: [
    {
      title: 'Light you cannot see',
      body: `<p>Your phone, your Wi-Fi router and a car radio all send and receive invisible waves. These are not a strange new kind of thing. They are the same kind of wave as light: an <span class="term" data-def="A ripple of electric and magnetic fields that travels through space at the speed of light. Light and radio are both examples.">electromagnetic wave</span>.</p>
      <p>All electromagnetic waves travel at the speed of light, about 300 000 kilometres per second. That is fast enough to circle the Earth seven times in one second. They differ in one thing only: how long each wave is.</p>
      <p>The distance from one crest to the next is the <span class="term" data-def="The distance from one crest of a wave to the next, like the gap between two ocean swells.">wavelength</span>. The number of waves passing each second is the <span class="term" data-def="How many waves pass a point each second, measured in hertz (Hz). One megahertz (MHz) is a million waves a second.">frequency</span>. Short waves come with a high frequency, and long waves with a low one.</p>`,
    },
    {
      title: 'One family, many uses',
      body: `<p>Line up all electromagnetic waves by wavelength and you get the <span class="term" data-def="The full range of electromagnetic waves, from long radio waves to very short gamma rays.">electromagnetic spectrum</span>. Radio waves are the longest. Then come microwaves, infrared, visible light, ultraviolet, X-rays and gamma rays.</p>
      <p>The light you can see is a tiny slice in the middle. Its waves are about 400 to 700 billionths of a metre long, far thinner than a hair. FM radio waves are about 3 metres long, the length of a small car. AM radio waves are hundreds of metres long.</p>
      <p>Wi-Fi uses waves about 12 or 6 centimetres long. GPS satellites send waves about 19 centimetres long, the length of a pencil. A microwave oven uses waves about 12 centimetres long, very close to Wi-Fi.</p>`,
    },
    {
      title: 'How a wave carries a message',
      body: `<p>A plain, steady wave carries no news. To send sound or data, the transmitter changes the wave in a pattern, and the receiver reads that pattern back. Changing a wave to carry a message is called <span class="term" data-def="Changing a steady wave, its height or its timing, in a pattern that carries a message.">modulation</span>.</p>
      <p>In AM radio, the height of the wave rises and falls with the sound. In FM radio, the height stays fixed, and the waves bunch up and spread out with the sound. FM is less bothered by crackle, because electrical noise mostly changes the height of a wave.</p>
      <p>Phones and Wi-Fi send digital data. The wave switches between a few set shapes, and each shape stands for a pattern of 0s and 1s. Higher frequencies can carry more data each second. But they pass less easily through walls and around hills.</p>`,
    },
    {
      title: 'Is this radiation dangerous?',
      body: `<p>The word radiation sounds scary, but it covers all of these waves, including the light from a lamp. What matters is whether the radiation is <span class="term" data-def="Able to knock electrons off atoms, which can break molecules such as DNA.">ionising</span>.</p>
      <p>Radio waves, microwaves, infrared and visible light are not ionising. They cannot break molecules apart. Strong ones can warm things, which is how a microwave oven heats food. Phone and Wi-Fi signals are far weaker than an oven.</p>
      <p>Ultraviolet, X-rays and gamma rays have much shorter waves, and each bit of them carries more energy. X-rays and gamma rays are ionising, and so is the highest-frequency ultraviolet. Even the gentler ultraviolet in sunlight can damage skin cells. That damage is what sunburn is.</p>`,
    },
    {
      title: 'The maths',
      deeper: true,
      body: `<p>Speed equals frequency times wavelength: <i>c</i> = <i>f</i> × <i>λ</i>, with <i>c</i> ≈ 3.00 × 10<sup>8</sup> m/s. So <i>λ</i> = <i>c</i> / <i>f</i>. FM at 100 MHz: 3.00 m. Wi-Fi at 2.4 GHz: 12.5 cm. The GPS L1 signal at 1575.42 MHz: 19.0 cm. Green light of 550 nm has a frequency of about 5.5 × 10<sup>14</sup> Hz.</p>
      <p>Light comes in packets called photons, each with energy <i>E</i> = <i>h f</i>, where <i>h</i> = 6.63 × 10<sup>−34</sup> J s. A 2.4 GHz photon carries about 10<sup>−5</sup> electronvolts. Knocking an electron off an atom takes roughly 10 electronvolts, about a million times more. That is why ionising radiation starts in the ultraviolet, near 2.4 × 10<sup>15</sup> Hz (about 125 nm). A stronger radio signal sends more photons, not stronger ones.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In the 1860s James Clerk Maxwell worked out that electric and magnetic fields can ripple through space together at the speed of light, and concluded that light itself is such a wave. In 1887 Heinrich Hertz made and detected radio waves in his laboratory and showed that they reflect and bend like light. In 1901 Guglielmo Marconi received a radio signal sent across the Atlantic.</p>
      <p>Ships were among the first users, because radio let them call for help far from land. Salt water still limits radio at sea: it absorbs radio waves strongly, so signals to submerged submarines need very low frequencies, with waves many kilometres long.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The edges between the bands are conventions: in nature they blur and overlap. The uses listed are examples; which frequencies each service may use is set country by country. In the lower panel the carrier is drawn far too slowly: a real AM station makes about a thousand waves for each wiggle of a sound, and Wi-Fi millions. Real digital radio changes both the height and the timing of the wave to pack several bits into each shape, and adds checks to fix errors. The lab also ignores signal strength and how walls, rain and hills weaken a signal.</p>`,
    },
  ],
  everyday: [
    'The FM dial on a car radio, 88 to 108, counts megahertz: millions of waves each second.',
    'A TV remote flashes infrared light. You cannot see it, but many phone cameras can.',
    'The metal mesh in a microwave oven door has holes far smaller than its 12-centimetre waves, so the waves stay inside while light gets out.',
    'Satnav in a car or on a ship listens to GPS satellites sending at about 1.6 GHz.',
  ],
  misconception: {
    wrong: 'Wi-Fi and phone signals are a different kind of thing from light, and all radiation is dangerous.',
    right: 'They are the same kind of wave as light, with much longer waves. Radio waves are not ionising: they cannot break molecules, and strong ones can only warm things.',
  },
  relation: {
    formula: '<i>c</i> = <i>f</i> × <i>λ</i>',
    meaning: 'The speed of light c (about 300 000 km/s) equals the frequency f (waves per second) times the wavelength λ (metres). Double the frequency and the wavelength halves.',
  },
  tryThis: [
    'Press “FM radio”. Each wave is about 3 metres long, close to the length of a small car.',
    'Slide the frequency up to visible light. The waves shrink to less than a thousandth of a millimetre.',
    'Keep going to X-rays. The ionising readout switches to “Yes”.',
    'Switch the message between AM, FM and Digital, and watch how each one changes the wave that is sent.',
  ],
  predict: {
    question: 'Wi-Fi at 2.4 GHz uses waves about 12.5 cm long. What happens to the wavelength on the 5 GHz Wi-Fi band?',
    options: ['It gets longer, about 26 cm', 'It gets shorter, about 6 cm', 'It stays the same'],
    answer: 1,
    check: 'Press “Wi-Fi”, then slide the frequency up to about 5 GHz and read the wavelength.',
    explain: 'Frequency times wavelength always equals the speed of light. About double the frequency means about half the wavelength: 5 GHz waves are about 6 cm long.',
  },
  quiz: [
    {
      q: 'Your car radio is tuned to 100 MHz on FM. About how long is each radio wave?',
      options: ['About 3 millimetres', 'About 3 metres', 'About 3 kilometres'],
      answer: 1,
      why: 'The waves travel about 300 million metres each second. Shared among 100 million waves a second, each wave is about 3 metres long: the length of a small car.',
    },
    {
      q: 'A friend worries that Wi-Fi breaks the DNA in our cells, the way X-rays can. What is the best reply?',
      options: ['Wi-Fi is not ionising, so it cannot break molecules', 'Wi-Fi is safe only because walls block most of it', 'Wi-Fi is not a wave at all, so it is harmless'],
      answer: 0,
      why: 'Wi-Fi is the same kind of wave as light, with much longer waves. It is not ionising: it cannot knock electrons off atoms, so it cannot break DNA the way X-rays can.',
    },
    {
      q: 'Why does FM radio usually sound cleaner than AM radio during a thunderstorm?',
      options: ['FM waves travel faster than AM waves', 'FM stations always use stronger transmitters', 'FM carries the sound in timing, not height'],
      answer: 2,
      why: 'Electrical noise mostly adds to the height of a wave. AM carries the sound in that height, so it picks up the crackle. FM carries it in how the waves bunch and spread.',
    },
  ],
  sources: [
    { title: 'NASA Science — Tour of the electromagnetic spectrum', url: 'https://science.nasa.gov/ems/' },
    { title: 'NASA Science — Radio waves', url: 'https://science.nasa.gov/ems/05_radiowaves/' },
    { title: 'OpenStax College Physics 2e, 24.3 — The electromagnetic spectrum', url: 'https://openstax.org/books/college-physics-2e/pages/24-3-the-electromagnetic-spectrum' },
    { title: 'GPS.gov — New civil signals', url: 'https://www.gps.gov/new-civil-signals' },
    { title: 'WHO — Radiation: electromagnetic fields (questions and answers)', url: 'https://www.who.int/news-room/questions-and-answers/item/radiation-electromagnetic-fields' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 420, maxHeight: 540, label: 'The electromagnetic spectrum with the chosen frequency marked, and a carrier wave carrying a message' });
    let logF = lg(2.4e9);
    let mode = 'am';
    let time = 0;

    const slider = lab.slider({
      label: 'Frequency', min: LOG_MIN, max: LOG_MAX, step: 0.001, value: logF,
      format: (v) => freqText(10 ** v),
      hint: 'Each mark on the scale is 1000 times the last. MHz: a million waves a second; GHz: a billion.',
      onInput: (v) => { logF = v; update(); },
    });
    lab.buttons(PRESETS.map(([name, f]) => ({ label: name, onClick: () => slider.set(lg(f)) })));
    lab.choice({
      label: 'Message carried by',
      options: [{ value: 'am', label: 'AM' }, { value: 'fm', label: 'FM' }, { value: 'digital', label: 'Digital' }],
      value: mode,
      onChange: (v) => { mode = v; },
    });
    const out = lab.readouts([
      { key: 'lambda', label: 'Length of one wave' },
      { key: 'size', label: 'Compare with' },
      { key: 'band', label: 'Part of the spectrum' },
      { key: 'use', label: 'Used for' },
      { key: 'ion', label: 'Ionising?' },
    ]);
    lab.caption('Top: every kind of light, from long radio waves (left) to gamma rays (right). Bottom: how a message changes a wave.');

    function update() {
      const f = 10 ** logF, lam = C / f;
      out.set('lambda', lengthText(lam));
      out.set('size', compareWith(lam));
      out.set('band', bandOf(f).long);
      out.set('use', usesOf(f));
      out.set('ion', ionising(f));
    }
    update();

    view.onResize = () => lab.redraw();
    lab.loop((dt) => {
      time += dt;
      draw();
    });

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const pad = 12;
      const split = drawSpectrum(ctx, c, pad, w);
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, split + 0.5); ctx.lineTo(w - pad, split + 0.5); ctx.stroke();
      drawCarrier(ctx, c, { x: pad, y: split + 12, w: w - 2 * pad, h: h - split - 12 - pad });
    }

    function drawSpectrum(ctx, c, pad, w) {
      const x0 = pad, x1 = w - pad;
      const xOf = (L) => x0 + ((L - LOG_MIN) / (LOG_MAX - LOG_MIN)) * (x1 - x0);
      label(ctx, 'The electromagnetic spectrum', x0, pad + 12, { color: c.ink, size: 12, weight: 600 });
      label(ctx, 'longer waves ←   → shorter waves', x1, pad + 12, { color: c.muted, size: 11, align: 'right' });
      const by = pad + 58, bh = 24;
      // Band fills.
      const fills = { Radio: [c.accent, 0.22], Microwaves: [c.accent, 0.4], Infrared: [c.hot, 0.35], Ultraviolet: [c.earth, 0.4], 'X-rays': [c.faint, 0.45], Gamma: [c.ink, 0.3] };
      for (const b of BANDS) {
        const xa = xOf(b.from), xb = xOf(b.to);
        if (b.name === 'Light') {
          for (let x = Math.floor(xa); x < xb; x++) {
            const L = LOG_MIN + ((x + 0.5 - x0) / (x1 - x0)) * (LOG_MAX - LOG_MIN);
            ctx.fillStyle = wavelengthToRGB(clamp((C / 10 ** L) * 1e9, 400, 700));
            ctx.fillRect(x, by, 1, bh);
          }
        } else {
          ctx.fillStyle = fills[b.name][0]; ctx.globalAlpha = fills[b.name][1];
          ctx.fillRect(xa, by, xb - xa, bh);
          ctx.globalAlpha = 1;
        }
        const cx = (xa + xb) / 2;
        const tw = b.name.length * 6.2;
        const lx = clamp(cx, x0 + tw / 2, x1 - tw / 2);
        label(ctx, b.name, lx, by - (b.row ? 12 : 27), { color: c.ink, size: 11, align: 'center', weight: 600 });
      }
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
      ctx.strokeRect(x0 + 0.5, by + 0.5, x1 - x0 - 1, bh - 1);
      // Ticks: frequency above the wavelength.
      TICKS.forEach(([L, ft, lt]) => {
        const x = Math.round(xOf(L)) + 0.5;
        const align = L === LOG_MIN ? 'left' : L === LOG_MAX ? 'right' : 'center';
        ctx.strokeStyle = c.muted;
        ctx.beginPath(); ctx.moveTo(x, by + bh); ctx.lineTo(x, by + bh + 4); ctx.stroke();
        label(ctx, ft, x, by + bh + 16, { color: c.muted, size: 11, align });
        label(ctx, lt, x, by + bh + 30, { color: c.faint, size: 11, align });
      });
      // The chosen frequency.
      const f = 10 ** logF, xm = xOf(logF);
      ctx.strokeStyle = c.ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(xm, by - 2); ctx.lineTo(xm, by + bh + 2); ctx.stroke();
      ctx.fillStyle = c.ink;
      ctx.beginPath(); ctx.moveTo(xm, by - 1); ctx.lineTo(xm - 6, by - 9); ctx.lineTo(xm + 6, by - 9); ctx.closePath(); ctx.fill();
      const yInfo = by + bh + 52;
      label(ctx, `${freqText(f)}: one wave is ${lengthText(C / f)} long`, x0, yInfo, { color: c.ink, size: 13, weight: 600 });
      const ion = f >= F_ION;
      label(ctx, `${bandOf(f).long} · ${ion ? 'ionising' : 'not ionising'}`, x0, yInfo + 17, { color: ion ? c.bad : c.muted, size: 12 });
      return yInfo + 30;
    }

    // Message m(v) in −1…1 and its exact integral, v measured in panel widths.
    const msg = (v) => 0.7 * Math.sin(2 * Math.PI * 1.5 * v) + 0.3 * Math.sin(2 * Math.PI * 3.7 * v + 1);
    const msgInt = (v) => -0.7 * Math.cos(2 * Math.PI * 1.5 * v) / (2 * Math.PI * 1.5) - 0.3 * Math.cos(2 * Math.PI * 3.7 * v + 1) / (2 * Math.PI * 3.7);
    const bitAt = (v) => BITS[((Math.floor(v * 8) % BITS.length) + BITS.length) % BITS.length];

    function drawCarrier(ctx, c, P) {
      const names = { am: 'AM', fm: 'FM', digital: 'Digital' };
      const notes = {
        am: 'AM: the height of the wave follows the sound.',
        fm: 'FM: the waves bunch up and spread out with the sound.',
        digital: 'Digital: the wave switches between two set heights, for 1 and 0.',
      };
      label(ctx, `How a message rides on the wave: ${names[mode]}`, P.x, P.y + 4, { color: c.ink, size: 12, weight: 600 });
      label(ctx, notes[mode], P.x, P.y + 20, { color: c.muted, size: 11 });
      const shift = -time * 0.08;
      const xa = P.x, xb = P.x + P.w, W = xb - xa;
      const top = P.y + 30, avail = P.h - 30;
      const mH = avail * 0.32, cH = avail * 0.56;
      const mY = top + 16 + mH / 2, cY = top + mH + 38 + cH / 2;
      const vOf = (x) => (x - xa) / W + shift;
      label(ctx, mode === 'digital' ? 'Message (bits)' : 'Message (sound)', xa, top + 12, { color: c.muted, size: 11 });
      label(ctx, 'Wave sent', xa, top + mH + 30, { color: c.muted, size: 11 });
      // Message row.
      ctx.strokeStyle = c.hot; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = xa; x <= xb; x++) {
        const v = vOf(x);
        const m = mode === 'digital' ? (bitAt(v) ? 0.8 : -0.8) : msg(v);
        const y = mY - (m * mH) / 2;
        x === xa ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      if (mode === 'digital') {
        const first = Math.ceil(shift * 8);
        for (let k = first; ; k++) {
          const xc = xa + ((k + 0.5) / 8 - shift) * W;
          if (xc > xb - 6) break;
          if (xc < xa + 6) continue;
          label(ctx, String(bitAt((k + 0.5) / 8)), xc, mY - mH / 2 - 2, { color: c.hot, size: 11, align: 'center', weight: 700 });
        }
      }
      // Carrier row.
      const ncar = clamp(W / 14, 14, 44);
      const amp = cH / 2;
      if (mode === 'am') {
        ctx.setLineDash([3, 4]); ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
        for (const s of [1, -1]) {
          ctx.beginPath();
          for (let x = xa; x <= xb; x += 2) {
            const y = cY - s * amp * (1 + 0.8 * msg(vOf(x))) / 1.8;
            x === xa ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }
      ctx.strokeStyle = c.accent; ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = xa; x <= xb; x += 0.5) {
        const v = vOf(x);
        let s;
        if (mode === 'am') s = ((1 + 0.8 * msg(v)) / 1.8) * Math.sin(2 * Math.PI * ncar * v);
        else if (mode === 'fm') s = 0.9 * Math.sin(2 * Math.PI * (ncar * v + 0.35 * ncar * msgInt(v)));
        else s = (bitAt(v) ? 0.9 : 0.3) * Math.sin(2 * Math.PI * ncar * v);
        const y = cY - s * amp;
        x === xa ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  },
};
