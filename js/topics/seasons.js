import { clamp, fmt, label, arrow, plot, TAU } from '../kit.js';

// Lab model: Earth's axial tilt (23.44°) relative to the Sun over a 365-day year.
// Declination δ = 23.44° × sin(360° × (284 + N) / 365), hour angle cos H = −tan φ tan δ,
// noon Sun altitude = 90° − |φ − δ|, daily-average top-of-atmosphere solar irradiance Q
// including Earth's ~3 % orbital distance variation (perihelion near day 3).

const DEG = Math.PI / 180;
const TILT_DEG = 23.44;
const S0 = 1361; // W/m² mean solar constant at 1 AU

const MONTHS = [
  ['Jan', 31], ['Feb', 28], ['Mar', 31], ['Apr', 30], ['May', 31], ['Jun', 30],
  ['Jul', 31], ['Aug', 31], ['Sep', 30], ['Oct', 31], ['Nov', 30], ['Dec', 31],
];

function formatDayOfYear(day) {
  let d = clamp(Math.round(day), 1, 365);
  for (const [name, len] of MONTHS) {
    if (d <= len) return `${d} ${name}`;
    d -= len;
  }
  return '31 Dec';
}

function formatLat(latDeg) {
  const v = Math.round(latDeg);
  if (v === 0) return '0° (Equator)';
  return v > 0 ? `${v}° N` : `${Math.abs(v)}° S`;
}

function formatHours(hours) {
  if (hours >= 23.95) return '24 h (midnight sun)';
  if (hours <= 0.05) return '0 h (polar night)';
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (m === 60) return `${h + 1} h 0 min`;
  return `${h} h ${m} min`;
}

function solarState(day, latDeg) {
  const declDeg = TILT_DEG * Math.sin(TAU * (284 + day) / 365);
  const phi = latDeg * DEG;
  const delta = declDeg * DEG;
  const cosH = clamp(-Math.tan(phi) * Math.tan(delta), -1, 1);
  const H0 = Math.acos(cosH); // half-day length in radians
  const dayHours = (24 * H0) / Math.PI;
  const noonAlt = Math.max(0, 90 - Math.abs(latDeg - declDeg));
  const distFactor = 1 + 0.033 * Math.cos(TAU * (day - 3) / 365); // (r0 / r)^2
  const distMillionKm = 149.6 / Math.sqrt(distFactor);
  const flux = Math.max(0, (S0 * distFactor / Math.PI) * (H0 * Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.sin(H0)));
  return { declDeg, phi, delta, H0, dayHours, noonAlt, distMillionKm, flux };
}

export default {
  id: 'seasons',
  title: 'Day, night and seasons',
  field: 'earth',
  simple: [
    'Day and night happen because Earth spins like a top, turning each place into sunlight and then into shadow.',
    'Seasons happen because Earth leans to one side as it goes round the Sun, changing how high the Sun climbs and how long days last.',
    'When the northern half leans toward the Sun in June, it has summer while the southern half has winter.',
  ],
  sections: [
    {
      title: 'Why the Sun rises and sets',
      body: `<p>Every morning the Sun seems to climb up the eastern sky and sink in the west by evening. In reality, the Sun stays put while Earth turns beneath your feet.</p>
      <p>Earth spins once round an imaginary line through its poles called its <span class="term" data-def="The imaginary straight line running through the North and South Poles that Earth spins around.">axis</span>. One full turn relative to the Sun takes 24 hours. The side facing the Sun has day, and the side turned away has night.</p>
      <p>As Earth turns, it also travels in a huge loop round the Sun. One full trip takes about 365.25 days, which is why we add an extra leap day every four years.</p>`,
    },
    {
      title: 'The lean that makes the seasons',
      body: `<p>Stand outside at midday in June and again in December, and you will notice two big differences. In summer, the Sun climbs much higher in the sky, and daylight lasts far longer.</p>
      <p>Both changes come from one simple fact: Earth does not spin upright. Its axis is tilted by about 23.4 degrees, and it keeps pointing the same way in space all year long.</p>
      <p>In June, the northern <span class="term" data-def="One half of Earth, either north or south of the Equator.">hemisphere</span> leans toward the Sun. Six months later, on the opposite side of the orbit, the same lean points the northern half away from the Sun. Because the two halves lean in opposite ways, summer in Europe or North America is winter in Australia and Argentina.</p>`,
    },
    {
      title: 'High Sun, long days, warm ground',
      body: `<p>A high Sun warms the ground much more than a low Sun. Picture shining a torch straight down onto a table: all its light lands in a small, bright circle.</p>
      <p>Now tilt the torch to a low angle. The same amount of light spreads over a wide oval, so each patch of table gets less energy. Sunlight does the same thing on Earth’s curved surface.</p>
      <p>In Istanbul, at 41 degrees north, the noon Sun reaches about 72 degrees high in late June and stays up for about 15 hours. In late December it climbs to only about 26 degrees and gives about 9 hours and 15 minutes of daylight. Higher rays and longer days work together to make summer warm.</p>`,
    },
    {
      title: 'Solstices, equinoxes and the polar circles',
      body: `<p>Four dates mark the turning points of the year. Around 21 June and 21 December are the <span class="term" data-def="Either of the two days in the year when Earth’s tilt leans most directly toward or away from the Sun.">solstices</span>, when one hemisphere gets its longest day and the other gets its shortest.</p>
      <p>Halfway between them, around 20 March and 22 to 23 September, are the <span class="term" data-def="Either of the two days in the year when neither pole leans toward the Sun, so day and night are nearly equal everywhere.">equinoxes</span>. On those days neither pole leans toward the Sun, and day and night are roughly 12 hours long everywhere on Earth.</p>
      <p>Near the Equator, the Sun stays high all year, so seasons are mild and days stay close to 12 hours. Near the poles the change is extreme: north of the Arctic Circle, at 66.6 degrees north, the Sun does not set at all at midsummer and does not rise at midwinter.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>People tracked the Sun’s yearly climb and fall thousands of years ago to know when to plant crops. Stone monuments such as Stonehenge lined up with the solstice sunrise and sunset. Ancient sundials tracked the solstices by the length of the noon shadow.</p>
      <p>In the third century BCE, ancient Greek astronomers measured the tilt of Earth’s path from the height of the noon Sun in summer and winter. Later, precise measurements of Earth’s orbit showed that Earth is actually closest to the Sun in early January (about 147.1 million kilometres) and farthest in early July (about 152.1 million kilometres) — a change of only about 3 %. That small change cannot explain the seasons, and it runs opposite to northern summer, confirming that axial tilt is the real cause.</p>`,
    },
    {
      title: 'The maths',
      deeper: true,
      body: `<p>The latitude where the Sun shines directly overhead at noon is called the Sun’s <span class="term" data-def="The latitude on Earth where the Sun sits straight overhead at noon on a given day.">declination</span>. It swings smoothly between +23.44° in June and −23.44° in December.</p>
      <p>One true turn of Earth against the distant stars (a sidereal day) takes 23 hours and 56 minutes. Because Earth also moves forward along its orbit each day, it must turn a little extra to face the Sun again, making a solar day 24 hours.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab computes solar energy at the top of the atmosphere and ignores clouds, air absorption and oceans. In real life, oceans and land warm up and cool down slowly, which is why the hottest weeks usually arrive in July or August rather than on 21 June. The day-length formula also treats the Sun as a single point with no air bending its light; atmospheric bending and the Sun’s visible width add about 10 minutes of extra daylight in real life.</p>`,
    },
  ],
  everyday: [
    'Your shadow at midday is short in June and stretches long across the pavement in December.',
    'Streetlights switch on around 5 pm in midwinter and stay off past 8 pm in midsummer.',
    'Solar panels on roofs in the northern hemisphere tilt toward the south to face the midday Sun square on.',
    'People in Sydney celebrate New Year in high summer while people in London wrap up for winter.',
  ],
  misconception: {
    wrong: 'Summer is warm because Earth moves closer to the Sun.',
    right: 'Earth is actually closest to the Sun in early January, during northern winter. Seasons come from Earth’s 23.4-degree tilt, not from distance.',
  },
  relation: {
    formula: '<i>h</i><sub>noon</sub> = 90° − |<i>φ</i> − <i>δ</i>|',
    meaning: 'Noon Sun height h<sub>noon</sub> depends on your latitude φ and the Sun’s declination δ (from −23.4° in December to +23.4° in June). In the northern hemisphere when φ ≥ δ, this simplifies to 90° − latitude + declination.',
  },
  tryThis: [
    'Drag the Day of year slider from June to December and watch the northern hemisphere tilt away from sunlight.',
    'Compare Earth–Sun distance in January and July: Earth is closer in January even when northern energy is lowest.',
    'Drag the red marker on the globe north past 66.6° N in June to see 24-hour midnight sun.',
    'Set latitude to 0° (Equator) and check the year chart: daylight stays at 12 hours all year.',
  ],
  predict: {
    question: 'Northern summer is warm. In early July, is Earth closer to the Sun than in early January, or farther away?',
    options: ['Closer to the Sun than in January', 'Farther from the Sun than in January', 'At exactly the same distance as in January'],
    answer: 1,
    check: 'Move “Day of year” to early January, then to early July, and read “Earth–Sun distance” each time.',
    explain: 'Earth is about 147 million km from the Sun in early January and about 152 million km in early July. Northern summer comes when Earth is farthest away, so distance cannot cause the seasons. The tilt does.',
  },
  quiz: [
    {
      q: 'It is December. London is cold and dark, while friends in Sydney are at the beach. Why?',
      options: ['Australia is closer to the Sun in December', 'The southern half leans toward the Sun in December', 'Ocean currents keep Australia warm all year round'],
      answer: 1,
      why: 'Earth’s axis keeps pointing the same way in space. In December the southern half leans toward the Sun, so it gets a high Sun and long days, while the northern half leans away and has winter.',
    },
    {
      q: 'At noon your shadow is short in June and long in December. Why does the low winter Sun warm the ground less?',
      options: ['Its light is spread over a bigger patch of ground', 'The Sun itself gives out less light in winter', 'Its light has to pass through colder winter air'],
      answer: 0,
      why: 'A low Sun hits the ground at a slant, like a tilted torch: the same beam spreads over a wider patch, so each square metre gets less energy. Shorter winter days add to the effect.',
    },
    {
      q: 'You visit northern Norway, well north of the Arctic Circle, in late June. What will you see at midnight?',
      options: ['The Sun has set, but the sky stays light', 'It is dark, like midnight anywhere else', 'The Sun is still above the horizon'],
      answer: 2,
      why: 'North of the Arctic Circle, the northern lean keeps the Sun above the horizon all day and night around midsummer. This is the midnight sun. Around midwinter the opposite happens and the Sun does not rise.',
    },
  ],
  sources: [
    { title: 'OpenStax Astronomy 2e, section 4.2 — The Seasons', url: 'https://openstax.org/books/astronomy-2e/pages/4-2-the-seasons' },
    { title: 'NASA Space Place — What Causes the Seasons?', url: 'https://spaceplace.nasa.gov/seasons/en/' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 310,
      maxHeight: 500,
      label: 'Sunlit Earth tilted on its axis, noon sunbeam angle, and a year-long chart of daylight hours',
    });

    const DEFAULT_DAY = 172; // 21 June
    const DEFAULT_LAT = 41;  // Istanbul (41° N)

    let day = DEFAULT_DAY;
    let lat = DEFAULT_LAT;
    let playing = false;
    let globeGeom = { cx: 180, cy: 170, r: 90 };

    const daySlider = lab.slider({
      label: 'Day of year',
      min: 1,
      max: 365,
      step: 1,
      value: day,
      format: (v) => formatDayOfYear(v),
      onInput: (v) => { day = v; draw(); updateReadouts(); },
    });

    const latSlider = lab.slider({
      label: 'Latitude',
      min: -90,
      max: 90,
      step: 1,
      value: lat,
      format: (v) => formatLat(v),
      hint: 'Or drag the red dot directly on the globe.',
      onInput: (v) => { lat = v; draw(); updateReadouts(); },
    });

    const [playBtn] = lab.buttons([
      {
        label: 'Play year',
        kind: 'primary',
        onClick: (btn) => {
          playing = !playing;
          btn.textContent = playing ? 'Pause' : 'Play year';
        },
      },
      { label: '21 Jun', onClick: () => { playing = false; playBtn.textContent = 'Play year'; daySlider.set(172); } },
      { label: '21 Dec', onClick: () => { playing = false; playBtn.textContent = 'Play year'; daySlider.set(355); } },
      {
        label: 'Reset',
        onClick: () => {
          playing = false;
          playBtn.textContent = 'Play year';
          daySlider.set(DEFAULT_DAY);
          latSlider.set(DEFAULT_LAT);
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'daylen', label: 'Daylight' },
      { key: 'noon', label: 'Noon Sun height' },
      { key: 'energy', label: 'Daily solar energy' },
      { key: 'dist', label: 'Earth–Sun distance' },
    ]);

    lab.caption('Sunlight arrives from the left. Earth’s 23.4° lean tilts the chosen latitude (red line) more into light in summer and into shadow in winter.');

    function updateReadouts() {
      const s = solarState(day, lat);
      out.set('daylen', formatHours(s.dayHours));
      out.set('noon', s.noonAlt > 0.05 ? fmt(s.noonAlt, 1, '°') : 'Below horizon');
      out.set('energy', fmt(s.flux, 0, 'W/m²'));
      out.set('dist', fmt(s.distMillionKm, 1, 'million km'));
    }

    // Drag the latitude marker directly on the globe.
    lab.drag(view, {
      hit(x, y) {
        const dx = x - globeGeom.cx;
        const dy = y - globeGeom.cy;
        if (Math.hypot(dx, dy) <= globeGeom.r + 22) return 'lat';
        return null;
      },
      move(_item, x, y) {
        const s = solarState(day, lat);
        const dx = x - globeGeom.cx;
        const dy = y - globeGeom.cy;
        // North pole vector in canvas coords (y downwards): (-sin delta, -cos delta)
        const nx = -Math.sin(s.delta);
        const ny = -Math.cos(s.delta);
        const proj = clamp((dx * nx + dy * ny) / Math.max(globeGeom.r, 1), -1, 1);
        const newLat = Math.round(Math.asin(proj) / DEG);
        latSlider.set(clamp(newLat, -90, 90));
      },
      keys: () => {
        // Same point as the red dot drawn on the sunlit edge of the chosen latitude.
        const s = solarState(day, lat);
        const { cx, cy, r } = globeGeom;
        const sp = Math.sin(lat * DEG);
        const cp = Math.cos(lat * DEG);
        const sinD = Math.sin(s.delta);
        const cosD = Math.cos(s.delta);
        return [{ item: 'lat', x: cx - r * sp * sinD - r * cp * cosD, y: cy - r * sp * cosD + r * cp * sinD, label: 'Latitude marker (up and down arrows move it)' }];
      },
    });

    function drawGlobe(ctx, c, x0, y0, gw, gh, s) {
      const cx = x0 + gw * 0.56;
      const cy = y0 + gh * 0.53;
      const r = clamp(Math.min(gw * 0.33, gh * 0.35), 48, 118);
      globeGeom = { cx, cy, r };

      // Section heading
      label(ctx, 'Side view of Earth', x0 + 6, y0 + 14, { color: c.muted, size: 11, weight: 600 });

      // Incoming parallel sunlight rays from the left
      const rayCount = 5;
      const rayStart = x0 + 8;
      const rayEnd = cx - r - 12;
      if (rayEnd - rayStart > 22) {
        for (let i = 0; i < rayCount; i++) {
          const frac = (i / (rayCount - 1)) * 2 - 1;
          const ry = cy + frac * r * 0.82;
          arrow(ctx, rayStart, ry, rayEnd, ry, { color: c.warn, width: 1.7, head: 7 });
        }
        label(ctx, 'Sunlight', rayStart, cy - r * 0.82 - 10, { color: c.warn, size: 11, weight: 600 });
      }

      // Globe base fill (lit left half + shaded right half)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.clip();

      // Day side (left half)
      ctx.fillStyle = c.dark ? '#2b4764' : '#c9dff0';
      ctx.fillRect(cx - r, cy - r, r, r * 2);
      // Night side (right half)
      ctx.fillStyle = c.dark ? '#141c29' : '#3a4659';
      ctx.fillRect(cx, cy - r, r, r * 2);

      // Draw latitude grid lines rotated with Earth's axial tilt (-delta from vertical)
      // North pole points to (-sin delta, -cos delta) in canvas coordinates
      const cosD = Math.cos(s.delta);
      const sinD = Math.sin(s.delta);

      function drawLatLine(latDeg, stroke, width, dash = []) {
        const p = latDeg * DEG;
        const cp = Math.cos(p);
        const sp = Math.sin(p);
        // Line endpoints across the disk perpendicular to axis:
        // center = (cx - r * sp * sinD, cy - r * sp * cosD)
        // tangent vector along latitude line in 2D projection = (cosD, -sinD)
        const mx = cx - r * sp * sinD;
        const my = cy - r * sp * cosD;
        const dx = r * cp * cosD;
        const dy = -r * cp * sinD;
        ctx.save();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(mx - dx, my - dy);
        ctx.lineTo(mx + dx, my + dy);
        ctx.stroke();
        ctx.restore();
        return { mx, my, dx, dy };
      }

      // Equator & polar circles
      drawLatLine(0, c.dark ? 'rgba(255,255,255,0.45)' : 'rgba(28,26,23,0.45)', 1.2);
      drawLatLine(66.56, c.dark ? 'rgba(255,255,255,0.28)' : 'rgba(28,26,23,0.28)', 1, [3, 3]);
      drawLatLine(-66.56, c.dark ? 'rgba(255,255,255,0.28)' : 'rgba(28,26,23,0.28)', 1, [3, 3]);

      // Highlight chosen latitude: bright portion in day, muted in night
      const latLine = drawLatLine(lat, c.hot, 2.4);

      // Terminator line (vertical divider between day and night)
      ctx.strokeStyle = c.dark ? 'rgba(255,255,255,0.35)' : 'rgba(28,26,23,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx, cy + r);
      ctx.stroke();
      ctx.restore();

      // Globe outline
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.stroke();

      // Spin axis sticking out past poles
      const axLen = r * 1.24;
      const nx = -Math.sin(s.delta);
      const ny = -Math.cos(s.delta);
      ctx.save();
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(cx - nx * axLen, cy - ny * axLen);
      ctx.lineTo(cx + nx * axLen, cy + ny * axLen);
      ctx.stroke();
      ctx.restore();

      // North / South labels
      label(ctx, 'N', cx + nx * (axLen + 11), cy + ny * (axLen + 11), {
        color: c.accent, size: 12, weight: 700, align: 'center', baseline: 'middle',
      });
      label(ctx, 'S', cx - nx * (axLen + 11), cy - ny * (axLen + 11), {
        color: c.muted, size: 11, weight: 600, align: 'center', baseline: 'middle',
      });

      // Draggable latitude dot on the noon (sunlit) edge of the chosen latitude
      const dotX = latLine.mx - latLine.dx;
      const dotY = latLine.my - latLine.dy;
      ctx.fillStyle = c.hot;
      ctx.strokeStyle = c.panel;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 6, 0, TAU);
      ctx.fill();
      ctx.stroke();

      // Day / Night labels below globe
      label(ctx, 'Day', cx - r * 0.55, cy + r + 24, { color: c.muted, size: 11, align: 'center' });
      label(ctx, 'Night', cx + r * 0.55, cy + r + 24, { color: c.muted, size: 11, align: 'center' });

      // Tilt toward Sun summary
      const leanText = Math.abs(s.declDeg) < 1
        ? 'Equinox: neither pole leans toward Sun'
        : s.declDeg > 0
          ? `North leans ${fmt(s.declDeg, 1, '°')} toward Sun`
          : `South leans ${fmt(Math.abs(s.declDeg), 1, '°')} toward Sun`;
      label(ctx, leanText, x0 + 6, y0 + gh - 8, { color: c.ink, size: 11, weight: 500 });
    }

    function drawNoonBeam(ctx, c, x0, y0, bw, bh, s) {
      label(ctx, 'Noon sunbeam on ground', x0, y0 + 12, { color: c.muted, size: 11, weight: 600 });

      const groundY = y0 + bh - 18;
      const gx1 = x0 + 8;
      const gx2 = x0 + bw - 8;
      const gcx = (gx1 + gx2) / 2;

      // Ground line
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(gx1, groundY);
      ctx.lineTo(gx2, groundY);
      ctx.stroke();

      if (s.noonAlt <= 0.5) {
        label(ctx, 'Sun stays below horizon', gcx, groundY - 26, { color: c.muted, size: 11, align: 'center' });
        return;
      }

      const altRad = s.noonAlt * DEG;
      const beamHalfW = 11; // fixed-width sunbeam
      const spreadHalf = Math.min((gx2 - gx1) * 0.46, beamHalfW / Math.max(Math.sin(altRad), 0.16));
      const rayLen = Math.min(bh - 36, 78);
      const dx = -Math.cos(altRad) * rayLen;
      const dy = -Math.sin(altRad) * rayLen;

      // Beam polygon (fixed perpendicular width)
      const px = -Math.sin(altRad) * beamHalfW;
      const py = Math.cos(altRad) * beamHalfW;
      const topCx = gcx + dx;
      const topCy = groundY + dy;

      ctx.save();
      ctx.fillStyle = c.dark ? 'rgba(224, 176, 86, 0.25)' : 'rgba(218, 152, 30, 0.24)';
      ctx.beginPath();
      ctx.moveTo(gcx - spreadHalf, groundY);
      ctx.lineTo(gcx + spreadHalf, groundY);
      ctx.lineTo(topCx - px, topCy - py);
      ctx.lineTo(topCx + px, topCy + py);
      ctx.closePath();
      ctx.fill();

      // Highlighted ground patch
      ctx.strokeStyle = c.hot;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(gcx - spreadHalf, groundY);
      ctx.lineTo(gcx + spreadHalf, groundY);
      ctx.stroke();
      ctx.restore();

      // Central ray arrow
      arrow(ctx, topCx, topCy, gcx, groundY - 2, { color: c.warn, width: 1.6, head: 7 });

      // Altitude angle label
      label(ctx, `${fmt(s.noonAlt, 0, '°')} high`, x0 + bw - 6, y0 + 28, {
        color: c.ink, size: 11, weight: 600, align: 'right',
      });
      const patchNote = s.noonAlt >= 55 ? 'Concentrated light' : s.noonAlt >= 30 ? 'Moderately spread' : 'Spread thin';
      label(ctx, patchNote, gcx, groundY + 13, { color: c.muted, size: 11, align: 'center' });
    }

    function drawDayChart(ctx, c, x0, y0, cw, ch, s) {
      label(ctx, `Daylight over the year (${formatLat(lat)})`, x0, y0 + 12, { color: c.muted, size: 11, weight: 600 });

      const px = x0 + 28;
      const py = y0 + 22;
      const pw = Math.max(80, cw - 36);
      const ph = Math.max(60, ch - 44);

      const curve = [];
      for (let d = 1; d <= 365; d += 5) {
        curve.push([d, solarState(d, lat).dayHours]);
      }
      curve.push([365, solarState(365, lat).dayHours]);

      // 12-hour reference line
      const midSeries = [[1, 12], [365, 12]];

      const { mx, my } = plot(ctx, {
        x: px, y: py, w: pw, h: ph,
        xmin: 1, xmax: 365, ymin: 0, ymax: 24,
        grid: 4,
        c,
        series: [
          { data: midSeries, color: c.faint, width: 1, dash: [3, 3] },
          { data: curve, color: c.accent, width: 2.2 },
        ],
      });

      // Y-axis ticks (0, 12, 24 h)
      label(ctx, '24 h', px - 4, py + 4, { color: c.muted, size: 11, align: 'right', baseline: 'middle' });
      label(ctx, '12 h', px - 4, my(12), { color: c.muted, size: 11, align: 'right', baseline: 'middle' });
      label(ctx, '0 h', px - 4, py + ph, { color: c.muted, size: 11, align: 'right', baseline: 'middle' });

      // X-axis month markers
      const ticks = [[1, 'Jan'], [105, 'Apr'], [196, 'Jul'], [288, 'Oct']];
      for (const [d, name] of ticks) {
        label(ctx, name, mx(d), py + ph + 14, { color: c.muted, size: 11, align: 'center' });
      }

      // Current day marker
      const cx = mx(day);
      const cy = my(s.dayHours);
      ctx.save();
      ctx.strokeStyle = c.hot;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(cx, py);
      ctx.lineTo(cx, py + ph);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = c.hot;
      ctx.strokeStyle = c.panel;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const s = solarState(day, lat);
      const pad = 12;
      const narrow = w < 480;

      if (narrow) {
        // Vertical split on phone screens: globe on top, day-length chart below
        const topH = Math.round(h * 0.56);
        drawGlobe(ctx, c, pad, pad, w - 2 * pad, topH - pad, s);
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad, topH + 2);
        ctx.lineTo(w - pad, topH + 2);
        ctx.stroke();
        drawDayChart(ctx, c, pad, topH + 8, w - 2 * pad, h - topH - pad - 8, s);
      } else {
        // Two-column field-guide layout: globe left, noon beam + yearly chart right
        const splitX = Math.round(w * 0.53);
        drawGlobe(ctx, c, pad, pad, splitX - pad * 1.5, h - 2 * pad, s);

        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(splitX, pad);
        ctx.lineTo(splitX, h - pad);
        ctx.stroke();

        const rx = splitX + 14;
        const rw = w - rx - pad;
        const midY = Math.round(h * 0.44);
        drawNoonBeam(ctx, c, rx, pad, rw, midY - pad - 4, s);

        ctx.strokeStyle = c.rule;
        ctx.beginPath();
        ctx.moveTo(rx, midY);
        ctx.lineTo(w - pad, midY);
        ctx.stroke();

        drawDayChart(ctx, c, rx, midY + 8, rw, h - midY - pad - 8, s);
      }
    }

    view.onResize = () => draw();

    lab.loop((dt) => {
      if (playing) {
        const speed = lab.reducedMotion ? 16 : 36; // days per second
        day += dt * speed;
        if (day > 365) day -= 365;
        daySlider.value = Math.round(day);
        updateReadouts();
      }
      draw();
    });

    updateReadouts();
    draw();
  },
};
