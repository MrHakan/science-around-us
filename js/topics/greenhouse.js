import { clamp, lerp, fmt, label, arrow, plot, TAU } from '../kit.js';

// Lab model: global energy-balance model.
// Incoming global average sunlight = 340 W/m². Baseline pre-industrial state:
// C0 = 280 ppm CO2, albedo α0 = 0.30, average surface temperature T0 = 14.0 °C.
// CO2 radiative forcing ΔF_CO2 = 5.35 × ln(C / 280) W/m²; albedo forcing ΔF_α = −340 × (α − 0.30) W/m².
// Climate sensitivity λ = 0.8 °C per W/m² (≈ 3.0 °C per doubling of CO2, IPCC best estimate).
// With greenhouse gases switched off: bare-rock radiative balance σT⁴ = 340 × (1 − α) → ≈ −18.6 °C at α = 0.30.

const S_IN = 340;         // W/m² global-average top-of-atmosphere solar flux
const C0 = 280;           // ppm pre-industrial CO2
const ALPHA0 = 0.30;      // baseline planetary albedo (30 % reflected)
const T0 = 14.0;          // °C pre-industrial baseline
const SENSITIVITY = 0.8;  // °C per W/m² (≈ 3 °C per doubling)
const SIGMA = 5.670374e-8;

function energyBalance(co2, albedoPct, greenhouseOn) {
  const alpha = clamp(albedoPct / 100, 0.15, 0.55);
  const reflected = S_IN * alpha;
  const absorbed = S_IN - reflected;
  const bareTempC = Math.pow(absorbed / SIGMA, 0.25) - 273.15;

  if (!greenhouseOn) {
    return {
      alpha,
      reflected,
      absorbed,
      forcingCo2: 0,
      forcingAlpha: -S_IN * (alpha - ALPHA0),
      forcing: 0,
      warming: bareTempC - T0,
      tempC: bareTempC,
      bareTempC,
      trapFraction: 0,
    };
  }

  const forcingCo2 = 5.35 * Math.log(Math.max(co2, 50) / C0);
  const forcingAlpha = -S_IN * (alpha - ALPHA0);
  const forcing = forcingCo2 + forcingAlpha;
  const warming = SENSITIVITY * forcing;
  const tempC = T0 + warming;
  // Visual fraction of upward surface infrared absorbed & returned by the atmosphere
  const trapFraction = clamp(0.62 + 0.085 * Math.log(co2 / C0) / Math.LN2, 0.48, 0.88);

  return {
    alpha,
    reflected,
    absorbed,
    forcingCo2,
    forcingAlpha,
    forcing,
    warming,
    tempC,
    bareTempC,
    trapFraction,
  };
}

export default {
  id: 'greenhouse',
  title: 'The greenhouse effect and climate',
  field: 'earth',
  simple: [
    'Sunlight warms Earth’s surface, and the warm surface sends invisible heat radiation back toward space.',
    'Gases such as carbon dioxide and water vapour trap part of that outgoing heat and send it back down, keeping the planet liveable.',
    'Burning coal, oil and gas adds extra carbon dioxide to the air, thickening that heat blanket and warming the climate.',
  ],
  sections: [
    {
      title: 'Why Earth is not a frozen ball',
      body: `<p>Step outside on a sunny day and you can feel sunlight warming dark pavement beneath your feet. Sunlight is mostly visible light, and it passes cleanly through clear air to warm the land and oceans.</p>
      <p>Any warm object gives off invisible heat light called <span class="term" data-def="Invisible light with wavelengths longer than red light, given off by every warm object.">infrared</span> radiation. Earth constantly sheds heat to space this way so it does not overheat.</p>
      <p>Most of the air is nitrogen and oxygen, which let infrared pass right through. A small share of the air — water vapour, carbon dioxide, methane and nitrous oxide — absorbs infrared and sends part of it back down toward the ground. Without this natural <span class="term" data-def="The warming of a planet when gases in its atmosphere absorb outgoing infrared heat and send part of it back to the surface.">greenhouse effect</span>, Earth’s average temperature would be about −18 °C instead of about +15 °C.</p>`,
    },
    {
      title: 'Thickening the blanket',
      body: `<p>Pull a second blanket over yourself on a cold night and you feel warmer because your body heat escapes more slowly. Adding greenhouse gases to the air works in a similar way: sunlight still comes in, while outgoing infrared escapes less easily.</p>
      <p>Before the industrial era, Earth’s air held about 280 parts per million of carbon dioxide — meaning 280 carbon dioxide molecules in every million molecules of air. Burning coal, oil and natural gas — <span class="term" data-def="Fuels such as coal, oil and natural gas formed underground from ancient plants and sea life over millions of years.">fossil fuels</span> — has pushed that level above 420 parts per million in the 2020s.</p>
      <p>Global average surface temperature rose by about 1.1 °C between 1850–1900 and 2011–2020, and recent years have been warmer still. Even a rise of one or two degrees shifts heat waves, rainfall and sea levels across the globe.</p>`,
    },
    {
      title: 'Oceans, ice and feedbacks',
      body: `<p>Earth’s oceans act like a huge buffer. They absorb about a quarter of the carbon dioxide people emit and about 90 percent of the extra heat trapped by the planet. That slows warming in the air today, though it warms the seas and makes seawater more acidic.</p>
      <p>Extra warmth also sets off <span class="term" data-def="A chain reaction where warming causes a change that leads to even more warming, or pushes back against it.">feedbacks</span> that amplify the shift. Warmer air holds more water vapour, which is itself a greenhouse gas and traps even more heat.</p>
      <p>Ice creates a second feedback. Bright snow and ice reflect sunlight back to space, raising the planet’s <span class="term" data-def="The fraction of incoming sunlight that a surface or planet reflects back into space.">albedo</span>. When ice melts, darker ocean and land are uncovered, soaking up more sunlight and warming Earth further.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>The physics of heat-trapping gases has been known for more than 160 years. In 1856 Eunice Foote filled glass cylinders with different gases, set them in sunlight, and observed that the jar of carbon dioxide grew noticeably hotter and cooled more slowly than ordinary air.</p>
      <p>In 1859 John Tyndall built a sensitive laboratory tube and measured directly that carbon dioxide and water vapour absorb infrared radiation while nitrogen and oxygen do not. In 1896 Svante Arrhenius made the first calculation of how much Earth would warm if carbon dioxide levels changed.</p>
      <p>Continuous, precise monitoring of the open air began in 1958, when Charles Keeling installed a precision detector high on Mauna Loa in Hawaii. He measured about 315 parts per million in 1958. He ran the record until his death in 2005, and the measurements he started have since climbed past 420 parts per million, alongside tiny yearly dips and rises as northern forests grow leaves in spring and shed them in autumn.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab shows the final equilibrium temperature — where Earth settles after decades to centuries of ocean warming — rather than the immediate temperature this year. It also combines water vapour, cloud and ice feedbacks into one climate-sensitivity number (about 3 °C per doubling of carbon dioxide, the IPCC best estimate). Real climate models divide the atmosphere and oceans into three-dimensional grids to track winds, currents, rainfall, methane, nitrous oxide and cooling from tiny airborne particles.</p>`,
    },
  ],
  everyday: [
    'Clear desert nights turn bitterly cold after sunset because dry air has little water vapour to trap outgoing heat.',
    'A white shirt stays cooler than a black shirt in summer sun for the same reason bright snow reflects more sunlight than dark ocean.',
    'Global warming is separate from the ozone hole: the ozone layer high up blocks ultraviolet rays, while greenhouse gases trap outgoing infrared heat.',
    'Burning a single tank of petrol turns liquid fuel into invisible carbon dioxide that stays in the air and oceans for centuries.',
  ],
  misconception: {
    wrong: 'Global warming is caused by the hole in the ozone layer letting more sunlight in.',
    right: 'The ozone layer blocks harmful ultraviolet light, and damage to it from CFC chemicals is a separate issue. Global warming happens because greenhouse gases such as carbon dioxide trap outgoing infrared heat.',
  },
  relation: {
    formula: 'Δ<i>F</i> ≈ 5.35 × ln(<i>C</i> / <i>C</i><sub>0</sub>) W/m²',
    meaning: 'The extra trapped heat per square metre (radiative forcing ΔF) grows with the natural logarithm of carbon dioxide concentration C compared with its pre-industrial level C₀ (280 ppm). Every doubling of CO₂ adds about 3.7 W/m², warming Earth by about 3 °C at equilibrium.',
  },
  tryThis: [
    'Click “1850 (280 ppm)”, “Today (420 ppm)” and “Doubled (560 ppm)” to see how equilibrium warming climbs roughly 3 °C per doubling.',
    'Switch off “Greenhouse gases”: infrared rays escape straight to space and Earth’s average temperature plunges to about −18.6 °C.',
    'Lower “Sunlight reflected” from 30 % to 27 % (less snow and ice): watch absorbed sunlight rise and push temperature sharply higher.',
    'Notice the curve on the right: each extra 100 ppm still warms Earth, though the steepest rise happens at lower concentrations.',
  ],
  predict: {
    question: 'Greenhouse gases are only a small share of the air. If you took them all away, what would happen to Earth’s average temperature?',
    options: ['It would barely change', 'It would drop far below freezing', 'It would rise as more sunlight gets in'],
    answer: 1,
    check: 'Switch off “Greenhouse gases in air” and read “Equilibrium temperature”. Then switch it back on.',
    explain: 'The temperature plunges from about 16 °C to about −19 °C. Without these gases, the infrared heat escapes straight to space. A small share of the air keeps the whole planet liveable.',
  },
  quiz: [
    {
      q: 'In a dry desert, hot days often turn into bitterly cold nights once the Sun sets. Why does the heat escape so fast?',
      options: ['Dry air holds little heat-trapping water vapour', 'The sand reflects its heat back toward the Sun', 'Desert winds blow all the warm air away'],
      answer: 0,
      why: 'Water vapour is a greenhouse gas. Dry desert air holds very little of it, so the infrared heat from the warm ground escapes to space instead of being sent back down.',
    },
    {
      q: 'A friend says global warming happens because the ozone hole lets in more sunlight. What mainly causes it?',
      options: ['More sunlight passing through the ozone hole', 'Gases such as carbon dioxide trapping outgoing heat', 'Heat given off directly by cars and factories'],
      answer: 1,
      why: 'The ozone layer blocks ultraviolet light, and its damage is a separate problem. Warming comes from extra carbon dioxide and other greenhouse gases that trap outgoing infrared heat and send part of it back down.',
    },
    {
      q: 'Arctic sea ice melts and leaves dark open ocean in its place. What does that do to warming?',
      options: ['It slows warming, as the water cools the air', 'It makes no difference to the sunlight absorbed', 'It speeds warming, as dark water soaks up sunlight'],
      answer: 2,
      why: 'Bright ice reflects much of the sunlight back to space. Dark ocean soaks it up instead, which warms the water and melts more ice. That chain reaction is a feedback.',
    },
  ],
  sources: [
    { title: 'NASA Earth Observatory — Climate and Earth’s Energy Budget', url: 'https://earthobservatory.nasa.gov/features/EnergyBalance' },
    { title: 'NOAA Global Monitoring Laboratory — Trends in Atmospheric Carbon Dioxide', url: 'https://gml.noaa.gov/ccgg/trends/' },
    { title: 'NASA Science — Climate Change: Evidence', url: 'https://science.nasa.gov/climate-change/evidence/' },
    { title: 'US EPA — Overview of Greenhouse Gases', url: 'https://www.epa.gov/ghgemissions/overview-greenhouse-gases' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 310,
      maxHeight: 500,
      label: 'Energy-balance diagram showing incoming sunlight, reflected sunlight, infrared heat trapped by the atmosphere, and a carbon-dioxide versus temperature chart',
    });

    const DEFAULT_CO2 = 420;
    const DEFAULT_ALBEDO = 30;

    let co2 = DEFAULT_CO2;
    let albedoPct = DEFAULT_ALBEDO;
    let greenhouseOn = true;
    let phase = 0;

    const co2Slider = lab.slider({
      label: 'Carbon dioxide',
      min: 180,
      max: 1200,
      step: 5,
      value: co2,
      unit: 'ppm',
      hint: 'Pre-industrial ≈ 280 ppm · 2020s ≈ 420 ppm.',
      onInput: (v) => { co2 = v; updateReadouts(); draw(); },
    });

    const albSlider = lab.slider({
      label: 'Sunlight reflected',
      min: 24,
      max: 38,
      step: 0.5,
      value: albedoPct,
      unit: '%',
      digits: 1,
      hint: 'Higher means more bright ice and clouds (Earth today ≈ 30 %).',
      onInput: (v) => { albedoPct = v; updateReadouts(); draw(); },
    });

    const ghToggle = lab.toggle({
      label: 'Greenhouse gases in air',
      value: greenhouseOn,
      onChange: (v) => { greenhouseOn = v; updateReadouts(); draw(); },
    });

    lab.buttons([
      { label: '1850 (280)', onClick: () => { ghToggle.value = true; greenhouseOn = true; co2Slider.set(280); albSlider.set(30); } },
      { label: 'Today (420)', onClick: () => { ghToggle.value = true; greenhouseOn = true; co2Slider.set(420); albSlider.set(30); } },
      { label: 'Doubled (560)', onClick: () => { ghToggle.value = true; greenhouseOn = true; co2Slider.set(560); albSlider.set(30); } },
      {
        label: 'Reset',
        onClick: () => {
          ghToggle.value = true;
          greenhouseOn = true;
          co2Slider.set(DEFAULT_CO2);
          albSlider.set(DEFAULT_ALBEDO);
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'forcing', label: 'Extra heat trapped' },
      { key: 'warming', label: 'Equilibrium warming' },
      { key: 'temp', label: 'Equilibrium temperature' },
      { key: 'absorbed', label: 'Absorbed sunlight' },
    ]);

    lab.caption('Yellow arrows: incoming and reflected sunlight. Red arrows: outgoing infrared heat, part of which greenhouse gases send back down. Real climate takes decades to centuries to catch up.');

    function updateReadouts() {
      const m = energyBalance(co2, albedoPct, greenhouseOn);
      if (!greenhouseOn) {
        out.set('forcing', 'No greenhouse blanket');
        out.set('warming', `${fmt(m.warming, 1, '°C')} vs 1850`);
      } else {
        const signF = m.forcing >= 0 ? '+' : '';
        const signW = m.warming >= 0 ? '+' : '';
        out.set('forcing', `${signF}${fmt(m.forcing, 2, 'W/m²')}`);
        out.set('warming', `${signW}${fmt(m.warming, 1, '°C')} vs 1850`);
      }
      out.set('temp', fmt(m.tempC, 1, '°C'));
      out.set('absorbed', fmt(m.absorbed, 0, 'W/m²'));
    }

    function drawFlowDots(ctx, x1, y1, x2, y2, color, count, offset) {
      if (lab.reducedMotion) return;
      ctx.save();
      ctx.fillStyle = color;
      for (let i = 0; i < count; i++) {
        const t = (offset + i / count) % 1;
        const px = lerp(x1, x2, t);
        const py = lerp(y1, y2, t);
        ctx.beginPath();
        ctx.arc(px, py, 2.6, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawDiagram(ctx, c, x0, y0, dw, dh, m) {
      label(ctx, 'Energy in and heat out', x0 + 4, y0 + 13, { color: c.muted, size: 11, weight: 600 });

      const spaceY = y0 + 24;
      const atmoTop = y0 + Math.round(dh * 0.31);
      const atmoBot = y0 + Math.round(dh * 0.62);
      const surfY = y0 + dh - 36;

      // Space label
      label(ctx, 'Space', x0 + dw - 6, spaceY + 8, { color: c.faint, size: 11, align: 'right' });

      // Atmosphere band (tints deeper with CO2 when greenhouse gases are on)
      const co2Frac = clamp((Math.log(co2 / 180)) / Math.log(1200 / 180), 0, 1);
      ctx.save();
      if (greenhouseOn) {
        const alphaFill = c.dark ? lerp(0.14, 0.38, co2Frac) : lerp(0.10, 0.28, co2Frac);
        ctx.fillStyle = c.dark ? `rgba(201, 154, 216, ${alphaFill})` : `rgba(122, 62, 142, ${alphaFill})`;
        ctx.fillRect(x0 + 2, atmoTop, dw - 4, atmoBot - atmoTop);
      }
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x0 + 2, atmoTop);
      ctx.lineTo(x0 + dw - 2, atmoTop);
      ctx.moveTo(x0 + 2, atmoBot);
      ctx.lineTo(x0 + dw - 2, atmoBot);
      ctx.stroke();
      ctx.restore();

      const atmoLabel = greenhouseOn ? `Atmosphere (${fmt(co2, 0, 'ppm')} CO₂)` : 'Atmosphere (no greenhouse gases)';
      label(ctx, atmoLabel, x0 + dw - 6, atmoTop + 14, { color: greenhouseOn ? c.accent : c.muted, size: 11, weight: 600, align: 'right' });

      // Subtle CO2 molecule dots inside atmosphere layer
      if (greenhouseOn) {
        const nDots = Math.round(lerp(5, 24, co2Frac));
        ctx.fillStyle = c.accent;
        for (let i = 0; i < nDots; i++) {
          const fx = ((i * 0.6180339) % 1);
          const fy = ((i * 0.381966 + 0.17) % 1);
          const dx = x0 + 16 + fx * (dw - 32);
          const dy = atmoTop + 20 + fy * Math.max(8, atmoBot - atmoTop - 26);
          ctx.beginPath();
          ctx.arc(dx, dy, 2.1, 0, TAU);
          ctx.fill();
        }
      }

      // Earth's surface (ocean + land + ice cap scaled to albedo)
      const surfH = 26;
      const iceFrac = greenhouseOn ? clamp((albedoPct - 20) / 24, 0.08, 0.72) : 0.85;
      const iceW = (dw - 4) * iceFrac;

      // Dark ocean/land base
      ctx.fillStyle = c.dark ? '#28455e' : '#86aecb';
      ctx.fillRect(x0 + 2, surfY, dw - 4, surfH);
      // Bright snow/ice cover on left portion (reflecting sunlight)
      ctx.fillStyle = c.dark ? '#cad4de' : '#eef3f7';
      ctx.fillRect(x0 + 2, surfY, iceW, surfH);

      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x0 + 2, surfY);
      ctx.lineTo(x0 + dw - 2, surfY);
      ctx.stroke();

      label(ctx, 'Ice / bright surface', x0 + 6, surfY + 17, {
        color: c.dark ? '#1c1a17' : '#3a4659', size: 11, weight: 600,
      });
      label(ctx, fmt(m.tempC, 1, '°C'), x0 + dw - 8, surfY + 17, {
        color: c.dark ? '#ece6da' : '#1c1a17', size: 12, weight: 700, align: 'right',
      });

      // ---- 1. Incoming visible sunlight (yellow/warn) ----
      const sunInX = x0 + dw * 0.22;
      const sunTopY = spaceY + 10;
      arrow(ctx, sunInX, sunTopY, sunInX, surfY - 3, { color: c.warn, width: 3.4, head: 9 });
      drawFlowDots(ctx, sunInX, sunTopY + 4, sunInX, surfY - 12, c.warn, 3, phase);
      label(ctx, 'Sunlight in', sunInX - 4, spaceY + 24, { color: c.warn, size: 11, weight: 600, align: 'right' });

      // Reflected sunlight bouncing back up to space
      const reflW = clamp(1.2 + (albedoPct - 24) * 0.16, 1.4, 3.6);
      const reflTopX = x0 + dw * 0.36;
      arrow(ctx, sunInX + 4, surfY - 4, reflTopX, sunTopY + 6, { color: c.warn, width: reflW, head: 7 });
      drawFlowDots(ctx, sunInX + 4, surfY - 8, reflTopX, sunTopY + 12, c.warn, 2, phase);
      label(ctx, `Reflected (${fmt(albedoPct, 0, '%')})`, reflTopX + 4, spaceY + 24, { color: c.warn, size: 11, align: 'left' });

      // ---- 2. Outgoing infrared heat (red/hot) ----
      const irUpX = x0 + dw * 0.62;
      const atmoMidY = (atmoTop + atmoBot) / 2;

      if (!greenhouseOn) {
        // Straight out to space — nothing trapped
        arrow(ctx, irUpX, surfY - 4, irUpX, sunTopY + 4, { color: c.hot, width: 3.0, head: 9 });
        drawFlowDots(ctx, irUpX, surfY - 8, irUpX, sunTopY + 12, c.hot, 3, phase);
        label(ctx, 'Infrared escapes', irUpX + 8, atmoMidY, { color: c.hot, size: 11, weight: 600 });
      } else {
        // Up from warm surface into atmosphere
        const upW = clamp(2.8 + m.trapFraction * 1.6, 3.0, 4.4);
        arrow(ctx, irUpX, surfY - 4, irUpX, atmoMidY + 4, { color: c.hot, width: upW, head: 8 });
        drawFlowDots(ctx, irUpX, surfY - 8, irUpX, atmoMidY + 8, c.hot, 2, phase);

        // Escaping to space (thinner above atmosphere)
        arrow(ctx, irUpX, atmoMidY - 4, irUpX, sunTopY + 4, { color: c.hot, width: 2.0, head: 7 });
        drawFlowDots(ctx, irUpX, atmoMidY - 8, irUpX, sunTopY + 10, c.hot, 2, phase);
        label(ctx, 'Infrared out', irUpX + 8, spaceY + 24, { color: c.hot, size: 11, weight: 600 });

        // Absorbed and re-emitted BACK DOWN toward Earth (grows visibly with CO2!)
        const backX = x0 + dw * 0.80;
        const backW = clamp(1.8 + m.trapFraction * 3.4, 2.2, 5.0);
        arrow(ctx, backX, atmoMidY + 4, backX, surfY - 4, { color: c.hot, width: backW, head: 9 });
        drawFlowDots(ctx, backX, atmoMidY + 8, backX, surfY - 10, c.hot, 3, (phase + 0.5) % 1);
        label(ctx, 'Sent back', backX, atmoBot + 16, { color: c.hot, size: 11, weight: 600, align: 'center' });
        label(ctx, 'down', backX, atmoBot + 29, { color: c.hot, size: 11, weight: 600, align: 'center' });
      }
    }

    function drawCurve(ctx, c, x0, y0, cw, ch, m) {
      label(ctx, 'CO₂ vs equilibrium temperature', x0, y0 + 13, { color: c.muted, size: 11, weight: 600 });

      const px = x0 + 34;
      const py = y0 + 28;
      const pw = Math.max(76, cw - 42);
      const ph = Math.max(80, ch - 62);

      // Compute curve at current albedo (with greenhouse gases on)
      const pts = [];
      for (let ppm = 180; ppm <= 1200; ppm += 20) {
        pts.push([ppm, energyBalance(ppm, albedoPct, true).tempC]);
      }

      const temps = pts.map((p) => p[1]);
      if (!greenhouseOn) temps.push(m.tempC);
      const ymin = Math.floor((Math.min(...temps, 8) - 2) / 5) * 5;
      const ymax = Math.ceil((Math.max(...temps, 22) + 2) / 5) * 5;

      const { mx, my } = plot(ctx, {
        x: px, y: py, w: pw, h: ph,
        xmin: 180, xmax: 1200, ymin, ymax,
        grid: 4,
        c,
        series: [
          { data: pts, color: greenhouseOn ? c.accent : c.faint, width: 2.3, dash: greenhouseOn ? [] : [4, 3] },
        ],
      });

      // Reference ticks for 1850 (280 ppm) and Today (420 ppm)
      for (const [ppm, tag] of [[280, '1850'], [420, 'Today']]) {
        const rx = mx(ppm);
        ctx.save();
        ctx.strokeStyle = c.faint;
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(rx, py);
        ctx.lineTo(rx, py + ph);
        ctx.stroke();
        ctx.restore();
        label(ctx, tag, rx, py - 4, { color: c.muted, size: 11, align: 'center' });
      }

      // Current state marker
      if (greenhouseOn) {
        const cx = mx(co2);
        const cy = my(m.tempC);
        ctx.fillStyle = c.hot;
        ctx.strokeStyle = c.panel;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 5.5, 0, TAU);
        ctx.fill();
        ctx.stroke();
      } else {
        // Horizontal line showing bare-rock temperature
        const by = my(m.tempC);
        ctx.save();
        ctx.strokeStyle = c.cold;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, by);
        ctx.lineTo(px + pw, by);
        ctx.stroke();
        ctx.restore();
        label(ctx, `No greenhouse: ${fmt(m.tempC, 1, '°C')}`, px + pw - 4, by - 6, {
          color: c.cold, size: 11, weight: 600, align: 'right',
        });
      }

      // Y-axis ticks
      label(ctx, `${ymax}°C`, px - 4, my(ymax), { color: c.muted, size: 11, align: 'right', baseline: 'middle' });
      label(ctx, `${Math.round((ymin + ymax) / 2)}°C`, px - 4, my((ymin + ymax) / 2), { color: c.muted, size: 11, align: 'right', baseline: 'middle' });
      label(ctx, `${ymin}°C`, px - 4, my(ymin), { color: c.muted, size: 11, align: 'right', baseline: 'middle' });

      // X-axis ticks
      label(ctx, '200', mx(200), py + ph + 14, { color: c.muted, size: 11, align: 'center' });
      label(ctx, '600', mx(600), py + ph + 14, { color: c.muted, size: 11, align: 'center' });
      label(ctx, '1200 ppm', mx(1200), py + ph + 14, { color: c.muted, size: 11, align: 'right' });

      label(ctx, 'Each CO₂ doubling adds ≈ 3 °C', x0, y0 + ch - 4, { color: c.muted, size: 11 });
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const m = energyBalance(co2, albedoPct, greenhouseOn);
      const pad = 12;
      const narrow = w < 480;

      if (narrow) {
        const topH = Math.round(h * 0.58);
        drawDiagram(ctx, c, pad, pad, w - 2 * pad, topH - pad, m);
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad, topH + 2);
        ctx.lineTo(w - pad, topH + 2);
        ctx.stroke();
        drawCurve(ctx, c, pad, topH + 8, w - 2 * pad, h - topH - pad - 8, m);
      } else {
        const splitX = Math.round(w * 0.58);
        drawDiagram(ctx, c, pad, pad, splitX - pad * 1.5, h - 2 * pad, m);

        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(splitX, pad);
        ctx.lineTo(splitX, h - pad);
        ctx.stroke();

        const rx = splitX + 14;
        const rw = w - rx - pad;
        drawCurve(ctx, c, rx, pad, rw, h - 2 * pad, m);
      }
    }

    view.onResize = () => draw();

    lab.loop((dt) => {
      phase = (phase + dt * 0.45) % 1;
      draw();
    });

    updateReadouts();
    draw();
  },
};
