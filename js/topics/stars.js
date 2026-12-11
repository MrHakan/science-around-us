import { clamp, fmt, label, plot, wavelengthToRGB, TAU } from '../kit.js';

// Lab model: main-sequence star scaling calibrated to the Sun (M = 1, L = 1, R = 1, T = 5772 K,
// lifetime = 10 billion years). Uses L = M^3.5, R = M^0.8, T = 5772 * (L / R^2)^0.25,
// Wien's law λ_peak = 2.898e6 / T (nm), and Planck's blackbody radiation law for the spectrum.

const T_SUN = 5772;         // K
const HC_OVER_K = 1.4388e7; // nm·K
const WIEN_NM_K = 2.898e6;  // nm·K

function planck(nm, T) {
  const x = HC_OVER_K / (nm * T);
  if (x > 700) return 0;
  return 1 / (Math.pow(nm, 5) * Math.expm1(x));
}

function starRGB(T) {
  const r0 = planck(615, T) / planck(615, 6200);
  const g0 = planck(540, T) / planck(540, 6200);
  const b0 = planck(455, T) / planck(455, 6200);
  const m = Math.max(r0, g0, b0, 1e-30);
  const c = (v) => Math.round(255 * Math.pow(clamp(v / m, 0, 1), 0.45));
  return [c(r0), c(g0), c(b0)];
}

function starProperties(mass) {
  const L = Math.pow(mass, 3.5);
  const R = Math.pow(mass, 0.8);
  const T = T_SUN * Math.pow(L / (R * R), 0.25);
  const lifeGyr = (10 * mass) / L; // billion years
  const peakNm = WIEN_NM_K / T;

  let kind = 'Sun-like star';
  if (T < 3800) kind = 'Red dwarf';
  else if (T < 5100) kind = 'Orange star';
  else if (T < 6800) kind = 'Yellow-white star';
  else if (T < 10500) kind = 'Hot white star';
  else kind = 'Blue giant';

  let endState = 'Red giant → white dwarf';
  if (mass < 0.5) endState = 'Fades slowly to white dwarf';
  else if (mass >= 20) endState = 'Supernova → black hole';
  else if (mass >= 8) endState = 'Supernova → neutron star';

  return { mass, L, R, T, lifeGyr, peakNm, kind, endState };
}

function formatLifetime(gyr) {
  if (gyr >= 1000) return `${fmt(gyr / 1000, 1)} trillion yr`;
  if (gyr >= 10) return `${fmt(gyr, 0)} billion yr`;
  if (gyr >= 1) return `${fmt(gyr, 1)} billion yr`;
  return `${fmt(gyr * 1000, gyr * 1000 >= 10 ? 0 : 1)} million yr`;
}

function formatLum(L) {
  if (L >= 10000) return `${fmt(L / 1000, 0)} 000 × Sun`;
  if (L >= 100) return `${fmt(L, 0)} × Sun`;
  if (L >= 1) return `${fmt(L, 1)} × Sun`;
  if (L >= 0.01) return `${fmt(L, 3)} × Sun`;
  return `${fmt(L, 4)} × Sun`;
}

export default {
  id: 'stars',
  title: 'The Sun and the stars',
  field: 'earth',
  simple: [
    'A star is a giant ball of hot gas pulled inward by gravity and pushed outward by energy made in its core.',
    'That energy comes from nuclear fusion, which squeezes hydrogen atoms together into helium and lights up the star.',
    'A star’s mass sets its colour, brightness and lifespan — and when stars die, they scatter the atoms that build planets and people.',
  ],
  sections: [
    {
      title: 'Why the Sun shines',
      body: `<p>Step outside on a clear day and feel sunlight warm your face. That light left the Sun about 8 minutes and 20 seconds ago. Our Sun is a star about 4.6 billion years old and about 1.39 million kilometres across, wide enough to line up 109 Earths side by side.</p>
      <p>A star is not on fire. Ordinary burning needs oxygen and would use up the Sun in a few thousand years. Instead, gravity crushes the Sun’s centre to about 15 million degrees Celsius, where hydrogen nuclei slam together and join into helium. This process is called <span class="term" data-def="The joining of light atomic nuclei into heavier ones under extreme heat and pressure, releasing huge amounts of energy.">nuclear fusion</span>.</p>
      <p>Every second, the Sun fuses about 600 million tonnes of hydrogen into helium. About 4 million tonnes of that mass turns straight into energy that pushes outward against gravity and keeps the Sun steady.</p>`,
    },
    {
      title: 'Colour shows temperature',
      body: `<p>Watch an iron bar heat up in a furnace. First it glows dull red, then orange, then bright white as it gets hotter. Stars follow the exact same rule.</p>
      <p>Cool stars with surfaces near 3 000 kelvin shine red. The Sun’s surface is about 5 500 degrees Celsius (5 772 kelvin), so its light peaks in the middle of the visible range and looks white-yellow. Very hot stars above 10 000 kelvin give off far more short-wave light and shine blue-white.</p>
      <p>Even the closest star beyond the Sun, Proxima Centauri, lies about 4.2 <span class="term" data-def="The distance light travels in one year, about 9.5 trillion kilometres.">light-years</span> away. We cannot dip a thermometer into it, yet its colour alone tells us its surface temperature.</p>`,
    },
    {
      title: 'Heavy stars live fast',
      body: `<p>A small campfire burns gently for hours, while a huge bonfire blazes brightly and races through its wood. Stars behave in a similar way. A star’s mass decides almost everything about its life.</p>
      <p>A heavier star has stronger gravity, which squeezes its core much harder and makes fusion run far faster. A star with ten times the Sun’s mass shines thousands of times brighter than the Sun. Because it burns through its fuel so rapidly, it lasts only tens of millions of years, while the Sun will shine for about 10 billion years.</p>
      <p>Tiny red dwarfs do the opposite. They fuse hydrogen so slowly that they can keep glowing for hundreds of billions of years.</p>`,
    },
    {
      title: 'How stars end — and build us',
      body: `<p>Every star eventually runs short of hydrogen in its core. What happens next depends on its mass.</p>
      <p>A Sun-like star swells into a huge <span class="term" data-def="A swollen, cooler, very bright late stage in the life of a Sun-like star.">red giant</span>, blows off its outer gas, and leaves behind a dense, Earth-sized ember called a <span class="term" data-def="The hot, dense core left behind after a Sun-like star sheds its outer layers.">white dwarf</span>. Much heavier stars fuse heavier elements all the way to iron, then collapse and explode as a <span class="term" data-def="The violent explosion of a massive star when its core collapses at the end of its life.">supernova</span>. Their crushed cores become a <span class="term" data-def="An ultra-dense sphere of crushed matter left by a supernova, packing more mass than the Sun into a city-sized ball.">neutron star</span> or a black hole.</p>
      <p>Those deaths seed space with new elements. The carbon in your skin, the oxygen you breathe and the iron in your blood were forged inside earlier stars, while many elements heavier than iron came from supernovae and colliding neutron stars.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In the nineteenth century, astronomers passed starlight through prisms and found dark lines at exact wavelengths. Matching those lines to heated gases in laboratories proved that distant stars contain the same elements found on Earth, and let scientists sort stars into types by their patterns of lines. In 1925 Cecilia Payne showed that stars are mostly hydrogen and helium, and that the different patterns come mainly from different surface temperatures.</p>
      <p>The Sun’s energy source remained a puzzle until Einstein showed that mass and energy are linked by <i>E</i> = <i>mc</i><sup>2</sup>. Physicists then worked out how nuclear fusion in hot stellar cores turns a small fraction of hydrogen’s mass into light and explains why massive stars burn through their fuel so quickly.</p>`,
    },
    {
      title: 'The maths',
      deeper: true,
      body: `<p>For hydrogen-fusing stars on the main sequence, brightness (luminosity <i>L</i>) rises steeply with mass <i>M</i>: roughly <i>L</i> ≈ <i>M</i><sup>3.5</sup> in solar units, while radius grows more gently as <i>R</i> ≈ <i>M</i><sup>0.8</sup>. Surface temperature <i>T</i> then follows from the radiation law <i>L</i> = 4π<i>R</i><sup>2</sup><i>σT</i><sup>4</sup>.</p>
      <p>Because a star’s fuel supply scales with <i>M</i> while its burn rate scales with <i>L</i>, its lifetime scales as <i>M</i> / <i>L</i> ≈ <i>M</i><sup>−2.5</sup> — about 10 billion years for the Sun. Peak wavelength shifts inversely with temperature according to Wien’s law, <i>λ</i><sub>peak</sub> = <i>b</i> / <i>T</i>.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab uses single power-law approximations for steady hydrogen-fusing stars. Real very-low-mass and very-high-mass stars follow slightly different exponents, and stars also brighten and swell slowly as they age. Chemical composition shifts exact temperatures and sizes too.</p>
      <p>On screen, star sizes are drawn on a compressed scale so both tiny red dwarfs and giant blue stars remain visible beside the Sun’s reference ring. The spectrum shows an ideal blackbody curve without the narrow dark absorption lines stamped into real starlight by cooler gases in a star’s outer layers.</p>`,
    },
  ],
  everyday: [
    'Every calorie in your food traces back to sunlight made by nuclear fusion in the Sun’s core.',
    'A red-hot stove burner and a white-hot welding spark show the same link between colour and temperature as cool and hot stars.',
    'On a clear dark night, some bright stars look noticeably warm orange-red while hotter ones shine crisp blue-white.',
    'The calcium in your bones and the iron in your blood were forged inside stars that lived and died before the Sun formed.',
  ],
  misconception: {
    wrong: 'Stars are giant balls of fire burning in space.',
    right: 'Fire is a chemical reaction with oxygen. Stars shine by nuclear fusion, squeezing hydrogen nuclei into helium deep in their hot cores.',
  },
  relation: {
    formula: '<i>λ</i><sub>peak</sub> = <sup><i>b</i></sup>⁄<sub><i>T</i></sub>',
    meaning: 'The peak wavelength λ_peak of a star’s light gets shorter (bluer) as surface temperature T rises. Wien’s constant b is about 2.9 × 10⁻³ m·K.',
  },
  tryThis: [
    'Start at 1.00 Sun: the peak sits near 500 nm inside the visible rainbow, and the star lasts about 10 billion years.',
    'Slide Star mass down to 0.2 Suns: the star shrinks, glows red, peaks in the infrared, and lasts hundreds of billions of years.',
    'Click 10 Suns: surface temperature jumps above 17 000 K, the peak shifts into ultraviolet, and lifetime drops to tens of millions of years.',
    'Slide all the way to 40 Suns to see a fierce blue giant whose life ends in a supernova and a black hole.',
  ],
  predict: {
    question: 'A star with 10 times the Sun’s mass has 10 times as much fuel. Compared with the Sun, how long will it shine?',
    options: ['About 10 times longer', 'Hundreds of times shorter', 'About as long as the Sun'],
    answer: 1,
    check: 'Click “10 Suns” and read the Lifetime readout, then click “Sun” to compare.',
    explain: 'The heavy star has more fuel but shines thousands of times brighter, so it burns through it far faster. It lasts tens of millions of years instead of about 10 billion.',
  },
  quiz: [
    {
      q: 'What actually makes the Sun shine?',
      options: ['Gas burning with oxygen, like a fire', 'Hydrogen nuclei fusing into helium', 'Heat left over from when it formed'],
      answer: 1,
      why: 'Gravity squeezes the Sun’s core to about 15 million °C, where hydrogen nuclei join into helium. Ordinary burning would have used up the Sun in a few thousand years.',
    },
    {
      q: 'On a dark night you see one orange-red star and one blue-white star. Which has the hotter surface?',
      options: ['The blue-white star', 'The orange-red star', 'Both are equally hot'],
      answer: 0,
      why: 'Like heated iron going from red to white, hotter surfaces glow bluer. Cool stars near 3 000 kelvin look red; stars above 10 000 kelvin look blue-white.',
    },
    {
      q: 'Where did the iron in your blood first come from?',
      options: ['It formed deep inside the hot Earth', 'It was all made in the Big Bang', 'It was forged inside earlier stars'],
      answer: 2,
      why: 'Stars fuse light elements into heavier ones, up to iron. When those stars died, they scattered that iron into space, where it later became part of Earth and of you.',
    },
  ],
  sources: [
    { title: 'OpenStax Astronomy 2e, section 16.1 — Sources of Sunshine', url: 'https://openstax.org/books/astronomy-2e/pages/16-1-sources-of-sunshine-thermal-and-gravitational-energy' },
    { title: 'OpenStax Astronomy 2e, section 17.3 — The Spectra of Stars', url: 'https://openstax.org/books/astronomy-2e/pages/17-3-the-spectra-of-stars-and-brown-dwarfs' },
    { title: 'OpenStax Astronomy 2e, section 18.4 — The H–R Diagram', url: 'https://openstax.org/books/astronomy-2e/pages/18-4-the-h-r-diagram' },
    { title: 'NASA Science — Our Sun', url: 'https://science.nasa.gov/sun/' },
    { title: 'NASA Science — Stars', url: 'https://science.nasa.gov/universe/stars/' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 14 / 10,
      minHeight: 340,
      maxHeight: 540,
      label: 'Star builder showing star colour, relative size and blackbody light spectrum as mass changes',
    });

    // Logarithmic mass slider: log10(mass) from -1 (0.1 Suns) to 1.602 (40 Suns); default 0 (1.00 Sun).
    let logMass = 0;
    let showSunRef = true;

    const massFromSlider = (s) => clamp(Math.pow(10, s), 0.1, 40);

    const massSlider = lab.slider({
      label: 'Star mass',
      min: -1,
      max: 1.602,
      step: 0.002,
      value: logMass,
      format: (v) => {
        const m = massFromSlider(v);
        return m < 2 ? `${m.toFixed(2)} Suns` : `${m.toFixed(1)} Suns`;
      },
      hint: 'Log scale from 0.1 to 40 times the Sun’s mass.',
      onInput: (v) => {
        logMass = v;
        updateReadouts();
        draw();
      },
    });

    lab.toggle({
      label: 'Compare with Sun’s size',
      value: showSunRef,
      onChange: (v) => {
        showSunRef = v;
        draw();
      },
    });

    lab.buttons([
      { label: 'Red dwarf', onClick: () => massSlider.set(Math.log10(0.2)) },
      { label: 'Sun', onClick: () => massSlider.set(0) },
      { label: '10 Suns', onClick: () => massSlider.set(1) },
      { label: 'Giant (30)', onClick: () => massSlider.set(Math.log10(30)) },
    ]);

    const out = lab.readouts([
      { key: 'temp', label: 'Surface temperature' },
      { key: 'lum', label: 'Brightness' },
      { key: 'rad', label: 'Size (radius)' },
      { key: 'life', label: 'Lifetime' },
      { key: 'end', label: 'End state' },
    ]);

    lab.caption('Left: your star’s colour and compressed size beside the Sun’s outline. Right: its light spectrum across ultraviolet, visible and infrared.');

    function updateReadouts() {
      const p = starProperties(massFromSlider(logMass));
      out.set('temp', `${Math.round(p.T).toLocaleString('en-US')} K`);
      out.set('lum', formatLum(p.L));
      out.set('rad', `${fmt(p.R, p.R < 2 ? 2 : 1)} × Sun`);
      out.set('life', formatLifetime(p.lifeGyr));
      out.set('end', p.endState);
    }

    // Subtle deterministic background stars for the space viewport
    const rand = lab.rng(77);
    const bgStars = Array.from({ length: 34 }, () => ({
      x: rand(), y: rand(), r: 0.7 + rand() * 0.9, a: 0.2 + rand() * 0.45,
    }));

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const p = starProperties(massFromSlider(logMass));
      const [sr, sg, sb] = starRGB(p.T);
      const starCol = `rgb(${sr},${sg},${sb})`;
      const stacked = w < 520;
      const pad = stacked ? 12 : 18;

      // Layout regions: Star box + Spectrum chart
      const starBox = stacked
        ? { x: pad, y: pad, w: w - 2 * pad, h: Math.round((h - 3 * pad) * 0.48) }
        : { x: pad, y: pad, w: Math.round((w - 3 * pad) * 0.46), h: h - 2 * pad };

      const specBox = stacked
        ? { x: pad, y: starBox.y + starBox.h + pad + 10, w: w - 2 * pad, h: h - (starBox.y + starBox.h + 2 * pad + 10) }
        : { x: starBox.x + starBox.w + pad + 8, y: pad, w: w - (starBox.x + starBox.w + 2 * pad + 8), h: h - 2 * pad };

      // --- 1. Star visual panel ---
      ctx.save();
      ctx.fillStyle = '#14161e';
      ctx.beginPath();
      ctx.roundRect(starBox.x, starBox.y, starBox.w, starBox.h, 6);
      ctx.fill();
      ctx.clip();

      // Subtle background starfield
      for (const s of bgStars) {
        ctx.fillStyle = `rgba(235,232,222,${s.a})`;
        ctx.beginPath();
        ctx.arc(starBox.x + s.x * starBox.w, starBox.y + s.y * starBox.h, s.r, 0, TAU);
        ctx.fill();
      }

      const cx = starBox.x + starBox.w * 0.5;
      const cy = starBox.y + starBox.h * 0.50;
      const maxR = Math.min(starBox.w, starBox.h) * 0.34;
      const sunR = maxR * 0.40;
      // Compressed scale R^0.42 so 0.16 R_sun and 19 R_sun both read clearly alongside the Sun ring.
      const drawR = clamp(sunR * Math.pow(p.R, 0.42), 7, maxR);

      // Clean field-guide star disc with centred limb darkening (no off-centre specular glare)
      const grad = ctx.createRadialGradient(cx, cy, drawR * 0.05, cx, cy, drawR);
      grad.addColorStop(0, `rgb(${Math.min(255, sr + 32)},${Math.min(255, sg + 32)},${Math.min(255, sb + 32)})`);
      grad.addColorStop(0.68, starCol);
      grad.addColorStop(1, `rgb(${Math.round(sr * 0.62)},${Math.round(sg * 0.62)},${Math.round(sb * 0.62)})`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, drawR, 0, TAU);
      ctx.fill();

      // Dashed Sun reference outline
      if (showSunRef) {
        ctx.save();
        ctx.strokeStyle = 'rgba(238, 232, 218, 0.72)';
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(cx, cy, sunR, 0, TAU);
        ctx.stroke();
        ctx.restore();

        const sunLabelY = Math.abs(drawR - sunR) < 12 ? cy + Math.max(drawR, sunR) + 14 : cy - sunR - 6;
        label(ctx, 'Sun size', cx, clamp(sunLabelY, starBox.y + 26, starBox.y + starBox.h - 24), {
          color: 'rgba(238, 232, 218, 0.78)', size: 11, align: 'center',
        });
      }

      // Clean labels inside star panel
      label(ctx, p.kind, starBox.x + 12, starBox.y + 20, { color: '#ece6da', size: 12, weight: 600 });
      label(ctx, `${Math.round(p.T).toLocaleString('en-US')} K`, starBox.x + starBox.w - 12, starBox.y + 20, {
        color: '#b8b0a0', size: 11, align: 'right', font: 'mono',
      });
      label(ctx, `Ends as: ${p.endState}`, starBox.x + 12, starBox.y + starBox.h - 10, {
        color: '#b8b0a0', size: 11,
      });

      ctx.restore();

      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(starBox.x + 0.5, starBox.y + 0.5, starBox.w - 1, starBox.h - 1, 6);
      ctx.stroke();

      // --- 2. Blackbody light spectrum chart ---
      const chartTop = specBox.y + 20;
      const chartBot = specBox.y + specBox.h - 28;
      const chartH = Math.max(70, chartBot - chartTop);
      const chartX = specBox.x + 4;
      const chartW = specBox.w - 8;

      label(ctx, 'Light spectrum (relative brightness)', chartX, specBox.y + 11, {
        color: c.muted, size: 11, weight: 600,
      });

      const minNm = 100;
      const maxNm = 2000;
      const samples = 150;
      const raw = [];
      let peakVal = 1e-30;
      for (let i = 0; i <= samples; i++) {
        const nm = minNm + (i / samples) * (maxNm - minNm);
        const val = planck(nm, p.T);
        if (val > peakVal) peakVal = val;
        raw.push([nm, val]);
      }
      const seriesData = raw.map(([nm, val]) => [nm, val / peakVal]);

      // Shade visible rainbow band (380 - 750 nm) before drawing the curve
      const nmToX = (nm) => chartX + ((nm - minNm) / (maxNm - minNm)) * chartW;
      const visX0 = nmToX(380);
      const visX1 = nmToX(750);
      const strips = Math.max(18, Math.round(visX1 - visX0));
      for (let i = 0; i < strips; i++) {
        const f0 = i / strips;
        const nm = 380 + f0 * (750 - 380);
        const sx = visX0 + f0 * (visX1 - visX0);
        ctx.fillStyle = wavelengthToRGB(nm, c.dark ? 0.24 : 0.18);
        ctx.fillRect(sx, chartTop, (visX1 - visX0) / strips + 0.6, chartH);
      }

      const { mx, my } = plot(ctx, {
        x: chartX,
        y: chartTop,
        w: chartW,
        h: chartH,
        xmin: minNm,
        xmax: maxNm,
        ymin: 0,
        ymax: 1.08,
        xlabel: 'Wavelength (nm)',
        ylabel: 'Intensity',
        c,
        grid: 3,
        series: [{ data: seriesData, color: c.ink, width: 2.2 }],
      });

      // Band labels along the bottom axis
      const axisY = chartTop + chartH + 14;
      label(ctx, 'UV', nmToX(220), axisY, { color: c.muted, size: 11, align: 'center' });
      label(ctx, 'Visible', (visX0 + visX1) * 0.5, axisY, { color: c.ink, size: 11, align: 'center', weight: 600 });
      label(ctx, 'Infrared', nmToX(1250), axisY, { color: c.muted, size: 11, align: 'center' });

      // Peak wavelength marker (Wien's law)
      const peakClamped = clamp(p.peakNm, minNm, maxNm);
      const px = mx(peakClamped);
      ctx.save();
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(px, chartTop + 4);
      ctx.lineTo(px, chartTop + chartH);
      ctx.stroke();
      ctx.restore();

      const peakText = p.peakNm < minNm
        ? `Peak: ${Math.round(p.peakNm)} nm (UV)`
        : p.peakNm > maxNm
          ? `Peak: ${Math.round(p.peakNm)} nm (IR)`
          : `Peak: ${Math.round(p.peakNm)} nm`;
      // Place peak readout cleanly in the top-right header of the spectrum box so it never collides with curves or bands
      label(ctx, peakText, chartX + chartW, specBox.y + 11, {
        color: c.accent, size: 11, align: 'right', weight: 600, font: 'mono',
      });

      // Peak dot on curve
      const peakYVal = planck(peakClamped, p.T) / peakVal;
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.arc(px, my(peakYVal), 4, 0, TAU);
      ctx.fill();
    }

    view.onResize = () => draw();
    updateReadouts();
    draw();
  },
};
