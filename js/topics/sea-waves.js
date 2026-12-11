import { clamp, fmt, label, arrow, TAU } from '../kit.js';

// Lab model: wind waves on deep water under a steady wind.
// - Beaufort force from the WMO wind-speed limits (m/s); typical open-sea wave heights from the
//   UK Met Office Beaufort table.
// - Fully developed sea (Pierson–Moskowitz): Hs = 0.21 U19.5² / g, peak frequency ωp = 0.877 g / U19.5,
//   with U19.5 ≈ 1.026 U10 (Stewart, Introduction to Physical Oceanography, 16.4).
// - Fetch-limited growth (JONSWAP): g Hs / U² = 0.0016 (g F / U²)^½, g Tp / U = 0.286 (g F / U²)^⅓.
// - Duration: the time a wind needs to build the sea over a fetch X, t = 77.23 X^0.67 / (U^0.34 g^0.33)
//   (US Army Corps of Engineers, Coastal Engineering Manual II-2), inverted to an effective fetch.
// - Deep-water waves: c = gT / 2π, L = gT² / 2π; water moves in circles of radius a·e^(−kz).

const G = 9.81;
const KT = 3600 / 1852; // knots per m/s
const WINDOW_M = 500;   // metres of sea shown in the top panel

// [lowest wind speed in m/s, name, typical open-sea wave height in m]
const BEAUFORT = [
  [0, 'Calm', 0],
  [0.5, 'Light air', 0.1],
  [1.6, 'Light breeze', 0.2],
  [3.4, 'Gentle breeze', 0.6],
  [5.5, 'Moderate breeze', 1],
  [8.0, 'Fresh breeze', 2],
  [10.8, 'Strong breeze', 3],
  [13.9, 'Near gale', 4],
  [17.2, 'Gale', 5.5],
  [20.8, 'Strong gale', 7],
  [24.5, 'Storm', 9],
  [28.5, 'Violent storm', 11.5],
  [32.7, 'Hurricane force', 14],
];

function beaufort(u) {
  let force = 0;
  BEAUFORT.forEach(([lo], i) => { if (u >= lo) force = i; });
  return { force, name: BEAUFORT[force][1], table: BEAUFORT[force][2] };
}

/** Sea state for wind u (m/s at 10 m), fetch (km) and duration (h). */
function seaState(u, fetchKm, hours) {
  if (u < 0.5) return { calm: true, hs: 0, tp: 0, len: 0, speed: 0, limit: 'calm' };
  const u195 = 1.026 * u;
  const hsFull = 0.21 * u195 * u195 / G;
  const tpFull = TAU * u195 / (0.877 * G);
  const fetch = fetchKm * 1000;
  const fetchByTime = (hours * 3600 * u ** 0.34 * G ** 0.33 / 77.23) ** (1 / 0.67);
  const x = G * Math.min(fetch, fetchByTime) / (u * u);
  const hsGrow = 0.0016 * Math.sqrt(x) * u * u / G;
  const tpGrow = 0.286 * Math.cbrt(x) * u / G;
  const hs = Math.min(hsGrow, hsFull);
  const tp = Math.min(tpGrow, tpFull);
  const limit = hsGrow >= hsFull ? 'full' : fetchByTime < fetch ? 'time' : 'fetch';
  return { calm: false, hs, tp, len: G * tp * tp / TAU, speed: G * tp / TAU, limit };
}

const metres = (v) => fmt(v, v < 1 ? 2 : v < 10 ? 1 : 0, 'm');
const fetchText = (km) => `${km < 10 ? km.toFixed(1) : Math.round(km)} km · ${km / 1.852 < 10 ? (km / 1.852).toFixed(1) : Math.round(km / 1.852)} nm`;

export default {
  id: 'sea-waves',
  title: 'Wind, waves and the Beaufort scale',
  field: 'earth',
  simple: [
    'Most waves at sea are made by wind dragging on the water surface.',
    'Stronger wind, blowing for longer over more open water, makes higher and longer waves, while the water itself only turns in small circles.',
    'Sailors judge the wind from the look of the sea, from a mirror-flat calm at force 0 to hurricane force 12.',
  ],
  sections: [
    {
      title: 'How wind builds waves',
      body: `<p>Blow across a cup of tea and small ripples appear. Wind does the same to the sea. It drags on the water surface and pushes it up into waves.</p>
      <p>Three things decide how big the waves grow. The first is the wind speed. The second is how long the wind keeps blowing. The third is the <span class="term" data-def="The distance of open water that the wind blows across in one direction.">fetch</span>, the stretch of open water under the wind.</p>
      <p>A strong wind across a small bay makes short, choppy waves. The same wind blowing over an ocean for a day or two builds huge, long waves. In the end the waves stop growing, because breaking crests lose energy as fast as the wind adds it. Sailors call this a <span class="term" data-def="A sea where the wind has blown long enough over enough open water that the waves grow no bigger.">fully developed sea</span>.</p>`,
    },
    {
      title: 'The wave moves on, the water stays',
      body: `<p>Watch a gull resting on the sea. Waves pass under it, but the gull does not race toward the shore. It rises and moves forward a little, then sinks and moves back.</p>
      <p>The water in a wave does the same thing. Each bit of water turns in a small circle as the wave goes by. What travels across the sea is the wave’s energy, not the water. The circles shrink quickly with depth. About half a <span class="term" data-def="The distance from one wave crest to the next.">wavelength</span> down, the water hardly moves.</p>
      <p>Longer waves travel faster. Waves whose crests pass 10 seconds apart race along at about 16 metres per second, or 30 knots. When waves leave the wind that made them, they become <span class="term" data-def="Long, smooth, regular waves that have travelled away from the storm that made them.">swell</span>. Swell can cross a whole ocean and reach a beach on a calm, sunny day.</p>`,
    },
    {
      title: 'Reading the sea: the Beaufort scale',
      body: `<p>Sailors have long judged the wind by the look of the sea. The <span class="term" data-def="A scale of wind strength at sea from force 0, calm, to force 12, hurricane force.">Beaufort scale</span> gives each look a number from 0 to 12.</p>
      <p>In the open sea, force 0 leaves the water flat like a mirror. At force 4, a moderate breeze, foamy crests called white horses appear often, and waves are about 1 metre high. At force 8, a gale, spray blows off the crests, and waves are about 5.5 metres high. At force 12, hurricane force, the air fills with foam and spray, and waves reach 14 metres or more.</p>
      <p>Wind at sea is given in <span class="term" data-def="A speed of one nautical mile per hour, about 1.85 kilometres per hour.">knots</span>. A gale blows at 34 to 40 knots. Forecasts give wave size as the <span class="term" data-def="The average height of the highest third of the waves, close to what an experienced sailor would report.">significant wave height</span>. Most waves are lower than this. Now and then a single wave about twice as high comes along.</p>`,
    },
    {
      title: 'The maths',
      deeper: true,
      body: `<p>In deep water, a wave’s period <i>T</i> (the seconds between two crests) sets its speed and length: <i>c</i> = <i>gT</i>/2π ≈ 1.56 <i>T</i> m/s and <i>L</i> = <i>gT</i>²/2π ≈ 1.56 <i>T</i>² m, with <i>g</i> = 9.81 m/s². A 10-second wave is about 156 m long.</p>
      <p>The lab sizes the sea with two rules fitted to measurements. A fully developed sea (Pierson and Moskowitz) has <i>H</i><sub>s</sub> ≈ 0.21 <i>U</i>²/<i>g</i>, where <i>U</i> is the wind speed 19.5 m above the sea, about 2.6 % more than the usual 10 m wind. Its peak waves travel a little faster than the wind. While the fetch <i>F</i> is too short, the sea follows the JONSWAP rules: <i>gH</i><sub>s</sub>/<i>U</i>² ≈ 0.0016 (<i>gF</i>/<i>U</i>²)<sup>1/2</sup> and <i>gT</i>/<i>U</i> ≈ 0.286 (<i>gF</i>/<i>U</i>²)<sup>1/3</sup>. The time a wind needs to build that sea comes from the US Army Corps of Engineers’ Coastal Engineering Manual.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Francis Beaufort, a British naval officer, wrote down his wind scale in 1805. He described each force by its effect on the sails of a warship. Similar scales were in use before him. Later the descriptions were changed to the look of the sea, so that any ship could use them.</p>
      <p>How waves grow was measured at sea. Willard Pierson and Lionel Moskowitz used wave records from weather ships in the North Atlantic and published the fully developed sea in 1964. The Joint North Sea Wave Project (JONSWAP) measured waves growing with distance from the coast and was published in 1973.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>A real sea mixes waves of many lengths from several directions. The lab adds three wave trains that all move with the wind, so it shows groups of bigger and smaller waves but not a confused sea. Its formulas are averages from measurements, and real seas scatter around them.</p>
      <p>The Beaufort table lists heights usually seen at sea. Strong winds rarely blow long enough over enough water to build a fully developed sea, so at high forces the lab’s fully developed waves are taller than the table. The lab also leaves out swell from distant storms, currents, and shallow water, where waves slow down, steepen and break. Ripples only a few centimetres long are held by surface tension rather than gravity, so the formulas do not fit them. Tsunamis are a different kind of wave: earthquakes make them, and their wavelengths are hundreds of kilometres.</p>`,
    },
  ],
  everyday: [
    'On a windy day a pond only ripples, while the open sea nearby builds real waves: the sea has far more fetch.',
    'Surfers watch for swell from storms far away. It can arrive on a calm, sunny day.',
    'Marine forecasts give the wind as a Beaufort force or in knots, and the waves as a significant wave height in metres.',
    'A fishing float bobs up and down as waves pass, but stays in almost the same place.',
  ],
  misconception: {
    wrong: 'In a wave, the water itself travels across the ocean.',
    right: 'The wave’s energy travels. Each bit of water only turns in a small circle and ends up almost where it started.',
  },
  relation: {
    formula: '<i>c</i> = <i>gT</i> / 2π',
    meaning: 'In deep water a wave’s speed c depends on its period T, the seconds between two crests: c ≈ 1.56 × T metres per second (g = 9.81 m/s²). Longer waves travel faster.',
  },
  tryThis: [
    'Watch one red dot in the close-up: it goes round in a small circle while the wave runs on to the right.',
    'Drag Wind speed from 5 to 20 m/s: the Beaufort force climbs from 3 to 8, and the waves grow higher and longer.',
    'Drag Fetch down to 10 km: the Sea readout says the fetch is too short, and the waves shrink though the wind is unchanged.',
    'Drag Wind has blown for down to 3 hours: the sea is still growing, so the waves stay lower than the Beaufort table height.',
    'Compare Wave speed with the wind: in a fully developed sea the biggest waves travel slightly faster than the wind.',
  ],
  predict: {
    question: 'A steady gale blows over the sea. If the open water it crosses were 10 km long instead of 1000 km, what would happen to the waves?',
    options: [
      'Just as high: the wind speed alone decides',
      'Much lower: the waves have too little room to grow',
      'Higher: a short stretch of water makes steeper waves',
    ],
    answer: 1,
    check: 'Set Wind speed to 18 m/s, then drag Fetch from 1000 km down to 10 km.',
    explain: 'Over 10 km the waves reach only about 1 m, against about 6 m over 1000 km in a day. Waves keep growing while the wind pushes them across open water, so short stretches of water stay calmer.',
  },
  quiz: [
    {
      q: 'A beach ball floats beyond the breaking waves while a long swell rolls past it toward the beach. What does the ball do?',
      options: [
        'It rides each wave all the way to the shore',
        'It bobs up, forward, down and back, staying nearly in place',
        'It is pulled out to sea by every passing wave',
      ],
      answer: 1,
      why: 'A wave carries energy, not water. Each passing wave moves the ball in a small loop, forward on the crest and back in the trough, so it ends up almost where it started.',
    },
    {
      q: 'Force 8 is forecast for two hours. A sailor in a small, sheltered bay expects far smaller waves than out at sea. Why?',
      options: [
        'Wind always drops to nothing inside a bay',
        'Water in a bay is heavier and harder to lift',
        'Waves need time and open water to grow, and the bay has little of either',
      ],
      answer: 2,
      why: 'Wave height depends on wind speed, on how long it blows and on the fetch. A short blow over a small bay cannot build the big waves that a long fetch allows.',
    },
    {
      q: 'Two sets of waves come from the same distant storm: one with crests 6 seconds apart, one with crests 12 seconds apart. Which set reaches your beach first?',
      options: [
        'The 12-second waves, because longer waves travel faster',
        'The 6-second waves, because shorter waves are quicker',
        'Both together, because all waves travel at one speed',
      ],
      answer: 0,
      why: 'In deep water a wave’s speed grows with its period: 12-second waves travel about twice as fast as 6-second waves. So the long swell arrives first, ahead of the shorter waves.',
    },
  ],
  sources: [
    { title: 'UK Met Office — The Beaufort wind force scale', url: 'https://www.metoffice.gov.uk/weather/guides/coast-and-sea/beaufort-scale' },
    { title: 'NOAA Ocean Service — Why does the ocean have waves?', url: 'https://oceanservice.noaa.gov/facts/wavesinocean.html' },
    { title: 'R. H. Stewart, Introduction to Physical Oceanography, 16.4 Ocean-wave spectra (archived)', url: 'https://web.archive.org/web/20160511210532/http://oceanworld.tamu.edu/resources/ocng_textbook/chapter16/chapter16_04.htm' },
    { title: 'US National Weather Service — Marine forecast questions (significant wave height)', url: 'https://www.weather.gov/marine/faq' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 340,
      maxHeight: 540,
      label: 'Side view of wind waves on the sea with red floats, and a close-up of one wave in which dots of water move in circles',
    });

    const DEFAULTS = { wind: 12, fetchLog: Math.log10(500), hours: 24 };
    let wind = DEFAULTS.wind;
    let fetchKm = 10 ** DEFAULTS.fetchLog;
    let hours = DEFAULTS.hours;
    let state = seaState(wind, fetchKm, hours);
    let bf = beaufort(wind);
    let t = 0;
    let exaggeration = 1;

    const update = () => {
      state = seaState(wind, fetchKm, hours);
      bf = beaufort(wind);
      out.set('force', `${bf.force} · ${bf.name}`);
      const tableText = `about ${fmt(bf.table, bf.table % 1 ? 1 : 0, 'm')}${bf.force === 12 ? ' or more' : ''}`;
      out.set('table', bf.force === 0 ? 'flat, no waves' : tableText);
      if (state.calm) {
        ['hs', 'period', 'len', 'speed'].forEach((k) => out.set(k, '—'));
        out.set('state', 'Flat calm');
      } else {
        out.set('hs', metres(state.hs));
        out.set('period', fmt(state.tp, 1, 's'));
        out.set('len', metres(state.len));
        out.set('speed', `${fmt(state.speed * KT, 0, 'kt')} (${fmt(state.speed, 1, 'm/s')})`);
        out.set('state', { full: 'Fully developed', fetch: 'Growing: fetch too short', time: 'Growing: needs more time' }[state.limit]);
      }
      draw();
    };

    lab.slider({
      label: 'Wind speed', min: 0, max: 35, step: 0.5, value: wind,
      format: (v) => `${fmt(v, 1, 'm/s')} · ${Math.round(v * KT)} kt`,
      onInput: (v) => { wind = v; update(); },
    });
    lab.slider({
      label: 'Fetch (open water)', min: 0, max: 3, step: 0.01, value: DEFAULTS.fetchLog,
      format: (v) => fetchText(10 ** v),
      onInput: (v) => { fetchKm = 10 ** v; update(); },
    });
    lab.slider({
      label: 'Wind has blown for', min: 1, max: 72, step: 1, value: hours,
      format: (v) => `${v} h`,
      onInput: (v) => { hours = v; update(); },
    });
    const out = lab.readouts([
      { key: 'force', label: 'Beaufort force' },
      { key: 'table', label: 'Table wave height' },
      { key: 'hs', label: 'Significant height' },
      { key: 'period', label: 'Wave period' },
      { key: 'len', label: 'Wavelength' },
      { key: 'speed', label: 'Wave speed' },
      { key: 'state', label: 'Sea' },
    ]);
    const caption = lab.caption('');

    // Three wave trains around the peak period; amplitudes chosen so that Hs = 4 × standard deviation.
    const TRAINS = [[0.84, 0.6, 0.4], [1, 1, 2.1], [1.2, 0.55, 4.6]]; // [period factor, weight, phase]
    const norm = Math.sqrt(TRAINS.reduce((sum, [, w]) => sum + w * w, 0));
    const trains = () => TRAINS.map(([f, w, phase]) => {
      const omega = TAU / (state.tp * f);
      return { a: (w * Math.SQRT2 * state.hs / 4) / norm, k: omega * omega / G, omega, phase };
    });
    const surface = (list, xm) => list.reduce((sum, wv) => sum + wv.a * Math.cos(wv.k * xm - wv.omega * t + wv.phase), 0);
    const drift = (list, xm) => list.reduce((sum, wv) => sum - wv.a * Math.sin(wv.k * xm - wv.omega * t + wv.phase), 0);

    function seaFill(c) { return c.dark ? 'rgba(116, 173, 232, 0.30)' : 'rgba(47, 111, 179, 0.22)'; }

    function drawSea(ctx, c, x0, y0, pw, ph) {
      const sx = pw / WINDOW_M;
      const mean = y0 + ph * 0.56;
      const room = Math.min(mean - (y0 + 46), y0 + ph - 18 - mean);
      exaggeration = Math.max(1, Math.floor(room / 11 / sx));
      const sy = exaggeration * sx;
      label(ctx, `${WINDOW_M} m of sea · heights drawn ×${exaggeration}`, x0, y0 + 11, { color: c.muted, size: 11, weight: 600 });

      // Wind arrows: length grows with wind speed.
      if (wind >= 0.5) {
        const len = clamp(14 + wind * 2.4, 16, 96);
        const n = pw < 420 ? 2 : 3;
        for (let i = 0; i < n; i++) {
          const ax = x0 + 44 + i * (pw - 60) / n;
          arrow(ctx, ax, y0 + 30, ax + len, y0 + 30, { color: c.muted, width: 1.6, head: 7 });
        }
        label(ctx, 'Wind', x0, y0 + 34, { color: c.muted, size: 11 });
      }

      const list = state.calm ? [] : trains();
      const pts = [];
      for (let px = 0; px <= pw; px += 2) pts.push([x0 + px, mean - surface(list, px / sx) * sy]);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y0 + 40, pw, ph - 40);
      ctx.clip();
      ctx.beginPath();
      ctx.moveTo(x0, y0 + ph);
      pts.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(x0 + pw, y0 + ph);
      ctx.closePath();
      ctx.fillStyle = seaFill(c);
      ctx.fill();
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.strokeStyle = c.cold;
      ctx.lineWidth = 2;
      ctx.stroke();

      // White horses: more crests break as the Beaufort force rises.
      const tooShort = !state.calm && state.len * sx < 30;
      if (bf.force >= 3 && list.length && !tooShort) {
        const share = [0, 0, 0, 0.86, 0.74, 0.62, 0.52, 0.46, 0.4][Math.min(bf.force, 8)];
        const top = list.reduce((s, wv) => s + wv.a, 0);
        for (let i = 1; i < pts.length - 1; i++) {
          const eta = (mean - pts[i][1]) / sy;
          if (pts[i][1] <= pts[i - 1][1] && pts[i][1] < pts[i + 1][1] && eta > share * top) {
            ctx.fillStyle = c.dark ? 'rgba(240, 246, 252, 0.9)' : 'rgba(255, 255, 255, 0.95)';
            ctx.strokeStyle = c.cold;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(pts[i][0], pts[i][1] + 2, 7, 3, 0, 0, TAU);
            ctx.fill();
            ctx.stroke();
          }
        }
      }

      // Floats ride the surface and drift back and forth with the water.
      for (const f of [0.22, 0.5, 0.78]) {
        const xm = f * WINDOW_M;
        const fx = x0 + (xm + drift(list, xm)) * sx;
        const fy = mean - surface(list, xm) * sy - 4;
        ctx.fillStyle = c.hot;
        ctx.strokeStyle = c.panel;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(fx, fy, 5, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      if (state.calm) {
        label(ctx, 'Flat calm: no wind, so no wind waves', x0 + pw / 2, mean - 14, { color: c.ink, size: 12, align: 'center', weight: 600 });
      } else if (tooShort) {
        label(ctx, 'Short, choppy waves: too small to see at this scale. See the close-up below.', x0 + pw / 2, mean + 30, { color: c.ink, size: 12, align: 'center', weight: 600 });
      }
      // Height ruler (5 m) and distance scale (100 m).
      const rx = x0 + pw - 8;
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(rx - 4, mean); ctx.lineTo(rx + 4, mean);
      ctx.moveTo(rx, mean); ctx.lineTo(rx, mean - 5 * sy);
      ctx.moveTo(rx - 4, mean - 5 * sy); ctx.lineTo(rx + 4, mean - 5 * sy);
      ctx.stroke();
      label(ctx, '5 m', rx - 6, mean - 5 * sy + 4, { color: c.muted, size: 11, align: 'right' });
      const by = y0 + ph - 4;
      ctx.beginPath();
      ctx.moveTo(x0, by - 4); ctx.lineTo(x0, by); ctx.lineTo(x0 + 100 * sx, by); ctx.lineTo(x0 + 100 * sx, by - 4);
      ctx.stroke();
      label(ctx, '100 m', x0 + 100 * sx + 6, by, { color: c.muted, size: 11 });
    }

    function drawCloseUp(ctx, c, x0, y0, pw, ph) {
      label(ctx, 'Close-up of one wave, true shape', x0, y0 + 11, { color: c.muted, size: 11, weight: 600 });
      if (state.calm) {
        label(ctx, 'No waves to show', x0 + pw / 2, y0 + ph / 2, { color: c.muted, size: 12, align: 'center' });
        return;
      }
      const k = TAU / state.len;
      const omega = TAU / state.tp;
      const scale = (pw * 0.84) / state.len; // px per metre, same both ways
      const a = state.hs / 2;
      const surfY = y0 + 30 + a * scale;
      const spacing = Math.min(state.len / 12 * scale, (ph - 54 - a * scale) / 2);
      const theta = (xm) => k * xm - omega * t;

      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y0 + 16, pw, ph - 16);
      ctx.clip();
      ctx.beginPath();
      ctx.moveTo(x0, y0 + ph);
      for (let px = 0; px <= pw; px += 2) ctx.lineTo(x0 + px, surfY - a * Math.cos(theta(px / scale)) * scale);
      ctx.lineTo(x0 + pw, y0 + ph);
      ctx.closePath();
      ctx.fillStyle = seaFill(c);
      ctx.fill();
      ctx.strokeStyle = c.cold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let px = 0; px <= pw; px += 2) {
        const y = surfY - a * Math.cos(theta(px / scale)) * scale;
        if (px) ctx.lineTo(x0 + px, y); else ctx.moveTo(x0 + px, y);
      }
      ctx.stroke();

      // Bits of water: each turns in a circle that shrinks with depth.
      for (let row = 0; row < 3; row++) {
        const depthM = row * spacing / scale;
        const r = a * Math.exp(-k * depthM);
        const cy = surfY + row * spacing;
        for (let i = 0; i < 8; i++) {
          const xm = (i + 1.3) * state.len / 7;
          const cx = x0 + xm * scale;
          if (cx > x0 + pw - 6) continue;
          ctx.strokeStyle = c.faint;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(0.5, r * scale), 0, TAU);
          ctx.stroke();
          const px = cx - r * Math.sin(theta(xm)) * scale;
          const py = cy - r * Math.cos(theta(xm)) * scale;
          ctx.fillStyle = row === 0 ? c.hot : c.ink;
          ctx.beginPath();
          ctx.arc(px, py, row === 0 ? 4 : 3, 0, TAU);
          ctx.fill();
        }
        if (row > 0) label(ctx, `${fmt(depthM, depthM < 10 ? 1 : 0, 'm')} down`, x0 + 2, cy - 7, { color: c.muted, size: 11 });
      }
      ctx.restore();

      // Wavelength bar and travel arrow.
      const bx1 = x0 + state.len / 7 * 0.5 * scale;
      const bx2 = bx1 + state.len * scale;
      const by = y0 + ph - 6;
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(bx1, by - 4); ctx.lineTo(bx1, by); ctx.lineTo(bx2, by); ctx.lineTo(bx2, by - 4);
      ctx.stroke();
      label(ctx, `1 wavelength = ${metres(state.len)}`, (bx1 + bx2) / 2, by - 4, { color: c.muted, size: 11, align: 'center' });
      const ax = x0 + pw - 8;
      arrow(ctx, ax - 64, y0 + 11 - 4, ax, y0 + 11 - 4, { color: c.cold, width: 1.8, head: 7 });
      label(ctx, `wave ${fmt(state.speed * KT, 0, 'kt')}`, ax - 70, y0 + 11, { color: c.cold, size: 11, align: 'right', weight: 600 });
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const pad = 12;
      const split = Math.round(h * 0.55);
      drawSea(ctx, c, pad, pad, w - 2 * pad, split - pad);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad, split + 4);
      ctx.lineTo(w - pad, split + 4);
      ctx.stroke();
      drawCloseUp(ctx, c, pad, split + 10, w - 2 * pad, h - split - 10 - pad);
      caption.set(`Wind blows from left to right. Top: ${WINDOW_M} m of sea, heights drawn ×${exaggeration}; red floats ride the waves. Bottom: one wave at true shape; dots are bits of water turning in circles.`);
    }

    view.onResize = () => draw();
    lab.loop((dt) => { t += dt; draw(); });
    update();
  },
};
