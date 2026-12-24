// The calendar. The Earth on its way round the Sun and a ring of months that slides against the seasons, a tower of years with
// Ramadan and Easter marked in each, and a wheel of seven wandering stars that hands out the names of the days hour by hour.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { sun, globe, moon } from '../sim/props.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], SHORT = MONTHS.map((m) => m.slice(0, 3)), LONG = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], FIRST = LONG.map((_, i) => LONG.slice(0, i).reduce((a, b) => a + b, 0));

export default {
  id: 'calendar',
  label: 'The Sun with the Earth on its path, inside a large ring of twelve months that is out of step with the four seasons marked on the path',
  shadow: 8,
  views: {
    home: { from: [0, 7.0, 9.0], at: [0, 0.1, 0.45] },
    leap: { from: [0, 7.0, 9.0], at: [0, 0.1, 0.45] },
    start: { from: [1.7, 2.7, 7.8], at: [0.2, 0.75, 3.0] },
    moon: { from: [2.6, 5.6, 9.8], at: [0, 1.2, 0.1] },
    top: { from: [0.4, 9.6, 6.6], at: [0, 0.75, 0.35] },
    week: { from: [0, 3.0, 10.4], at: [0, 2.25, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'leap', options: [{ value: 'leap', label: 'Leap days' }, { value: 'moon', label: 'Moon and Sun' }, { value: 'week', label: 'Hours and weekdays' }] },
    rule: { label: 'Leap days', value: 'none', options: [{ value: 'none', label: 'None' }, { value: 'julian', label: 'Every 4th year' }, { value: 'greg', label: 'The rule of today' }], when: (p) => p.mode === 'leap' },
    years: { label: 'Years gone by', min: 0, max: 2000, step: 1, value: 100, digits: 0, when: (p) => p.mode === 'leap' },
    drop: { label: 'Ten days dropped', value: false, when: (p) => p.mode === 'leap' && p.rule === 'julian' },
    year: { label: 'Year', min: 2020, max: 2053, step: 1, value: 2027, format: (v) => `${Math.round(v)}`, when: (p) => p.mode === 'moon' },
    season: { label: 'Time of the year', min: 0, max: 12, step: 0.25, value: 6, format: (v) => SHORT[Math.floor(v) % 12], when: (p) => p.mode === 'week' },
    hours: { label: 'Hours in a day', min: 20, max: 28, step: 1, value: 24, digits: 0, when: (p) => p.mode === 'week' },
  },
  actions: { round: { label: 'Once round the Sun', primary: true }, pass: 'Let the years pass', day: 'Run through one day', week: 'Run through a week' },
  readouts: {
    a: { leap: 'Spring begins on', moon: 'Ramadan, by the table', week: 'An old hour of daylight lasts' },
    b: { leap: 'A calendar year has, on average', moon: 'Easter Sunday', week: 'An old hour of the night lasts' },
    c: { leap: 'Against the seasons it is', moon: 'Easter in many Eastern churches', week: 'This day belongs to' },
    d: { leap: 'Since the start of the year', moon: 'Twelve moons take', week: 'The next day begins with' },
  },
  notes: {
    earth: { title: 'The Earth', text: 'Here it stands at the point where spring begins in the north. Sizes and distances are not to scale.' },
    ring: { title: 'The calendar', text: 'Twelve months, counted in whole days. The ring slides if the count does not fit the path.' },
    spring: { title: 'Beginning of spring', text: 'A fixed point on the path. Day and night are about equally long then.' },
    fast: { title: 'Ramadan', text: 'One of the twelve months of the Islamic calendar, 29 or 30 days long.' },
    egg: { title: 'Easter', text: 'Always a Sunday between 22 March and 25 April.' },
    moons: { title: 'New moons', text: 'Each ball marks a new moon of this year. There are twelve or thirteen.' },
    wheel: { title: 'Seven wandering stars', text: 'Sun, Moon and the five planets you can see without a telescope, from slow to fast.' },
    night: { title: 'Twelve hours of night', text: 'In ancient Egypt they followed the stars and changed in length with the season.' },
  },
  anchors: ['gap', 'helix', 'gapDays', 'dayBand', 'board', 'now'],
  chart: { height: 146, label: 'How far the calendar drifts from the seasons, the dates of Ramadan and Easter over the years, or the length of the old hours through the year' },

  build(s) {
    const { p } = s, scenes = { leap: orbit(s), moon: tower(s), week: wheel(s) }, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: { round() { go('leap'); scenes.leap.round(); }, pass() { if (p.mode === 'week') s.set('mode', 'leap'); scenes[p.mode].pass(); }, day() { go('week'); scenes.week.go(1); }, week() { go('week'); scenes.week.go(7); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const plate = (s, text, size, { w = 3, colour = '#fbf8ef', ink = '#20242b', lit = false } = {}) => { const h = 64, tex = s.paint(Math.round(h * w), h, () => {}), m = s.textured(new s.THREE.PlaneGeometry(size * w, size), tex, lit ? { rough: 0.8, cast: false } : { plain: true }); m.write = (t, back = colour) => { const c = tex.image.getContext('2d'), W = tex.image.width; c.fillStyle = back; c.fillRect(0, 0, W, h); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = 40; c.font = `600 ${f}px sans-serif`; while (f > 14 && c.measureText(t).width > W - 12) { f -= 2; c.font = `600 ${f}px sans-serif`; } c.fillText(t, W / 2, h / 2 + 2); tex.needsUpdate = true; }; m.write(text); return m; };
/** Part of a flat ring from angle a to b (0 = front, anticlockwise seen from above), as a low solid. */
function sector(s, r0, r1, a, b, h, colour, look) { const { THREE } = s, sh = new THREE.Shape(), n = Math.max(2, Math.ceil(((b - a) / TAU) * 72)); for (let i = 0; i <= n; i++) { const v = lerp(a, b, i / n), q = [r1 * Math.sin(v), -r1 * Math.cos(v)]; if (i) sh.lineTo(...q); else sh.moveTo(...q); } for (let i = n; i >= 0; i--) { const v = lerp(a, b, i / n); sh.lineTo(r0 * Math.sin(v), -r0 * Math.cos(v)); } const m = s.mesh(new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }), colour, { rough: 0.8, ...look }); m.rotation.x = -Math.PI / 2; return m; }

// ---------- leap days ----------

export const YEAR = 365.2422, SPRING = 80; // spring starts on the 80th day of an ordinary year, 21 March
/** Leap days in the first n years. */
export const leaps = (n, rule) => (rule === 'none' ? 0 : rule === 'julian' ? Math.floor(n / 4) : Math.floor(n / 4) - Math.floor(n / 100) + Math.floor(n / 400));
/** Days by which spring comes later (+) or earlier (−) than on 21 March after n years. */
export const drift = (n, rule) => n * YEAR - (365 * n + leaps(n, rule));
/** Day of an ordinary year (1 = 1 January) as a date. */
export function date(d) { let v = ((Math.floor(d) - 1) % 365 + 365) % 365; let m = 11; while (FIRST[m] > v) m -= 1; return `${v - FIRST[m] + 1} ${MONTHS[m]}`; }

function orbit(s) {
  const { p } = s, { root, take, on } = own(s), R = 3.0, Y = 0.55; root.add(s.ground(-0.12)); const star = take(sun(s, { r: 0.62 }), 0, Y + 0.25, 0); void star; const path = take(s.ring(R, 0.018, 'muted', { at: [0, Y, 0], cast: false })); path.rotation.x = Math.PI / 2;
  // Seasons are fixed on the path; the ring of months can turn. Seen from above the Earth runs anticlockwise.
  const angle = (day) => (day / YEAR) * TAU, tint = ['#a9cf8e', '#f0cf6e', '#d99a5b', '#a9c6df'], names = ['spring', 'summer', 'autumn', 'winter']; names.forEach((n, i) => { take(sector(s, 1.55, 2.5, (i * TAU) / 4 + 0.015, ((i + 1) * TAU) / 4 - 0.015, 0.06, tint[i], { cast: false }), 0, 0.0, 0); const a = ((i + 0.5) * TAU) / 4, m = take(plate(s, n, 0.3, { w: 3.4, colour: tint[i], lit: true })); m.rotation.set(-Math.PI / 2, 0, 0); m.position.set(2.03 * Math.sin(a), 0.075, 2.03 * Math.cos(a)); });
  const months = take(s.group()); MONTHS.forEach((n, i) => { const a = angle(FIRST[i]), b = angle(FIRST[i] + LONG[i]), g = sector(s, 3.45, 4.15, a + 0.008, b - 0.008, 0.12, i % 2 ? '#e8dcc2' : '#f6efdf'); months.add(g); const mid = (a + b) / 2, t = plate(s, SHORT[i], 0.34, { w: 2, colour: i % 2 ? '#e8dcc2' : '#f6efdf', lit: true }), h = s.group(t); t.rotation.x = -Math.PI / 2; h.position.set(3.8 * Math.sin(mid), 0.135, 3.8 * Math.cos(mid)); h.rotation.y = mid; h.mid = mid; h.text = t; months.add(h); });
  const post = take(s.group(s.cyl(0.03, 1.0, 'good', { at: [0, 0.5, 0] }), s.cone(0.09, 0.2, 'good', { at: [0, 0.14, 0], rot: [Math.PI, 0, 0] }))); post.position.set(0, 0.02, 3.42); const ball = take(globe(s, { r: 0.34 })), hutG = s.group(), home = s.box(0.09, 0.13, 0.09, 'red', { r: 0.005 }), beam = s.arrow('sun', { r: 0.02 }); root.add(beam); home.position.set(0, 0, 0.4); hutG.add(home); ball.add(hutG);
  s.keepClear(on(() => [-0.75, 1.35, 3.0]), on(() => [0.75, 0, 4.15])); let u = 0, run = 0, pass = 0, mine = 0, seen = -1, clock = 0, shift = 0; const off = () => drift(Math.round(p.years), p.rule) + (p.drop && p.rule === 'julian' ? 10 : 0);
  s.anchor('earth', on(() => [R * Math.sin(u * TAU), Y + 0.38, R * Math.cos(u * TAU)])); s.anchor('ring', on(() => [3.8 * Math.sin(0.55), 0.15, 3.8 * Math.cos(0.55)])); s.anchor('spring', on(() => [0, 1.0, 3.42])); s.anchor('gap', on(() => [0.22, Y + 0.3, R + 0.25])); s.label('beginning of spring', on(() => [0, 1.05, 3.42]), { side: 'top' }); const count = s.label('', on(() => run > 0 && [R * Math.sin(u * TAU), Y + 0.45, R * Math.cos(u * TAU)]), { side: 'top', tone: 'hot' });
  return {
    root, start() { u = 0; run = 0; pass = 0; }, round() { u = 0; run = 0.0001; pass = 0; }, pass() { s.set('years', 0); mine = 0; pass = 1; run = 0; u = 0; },
    update(dt) {
      if (pass && Math.abs(p.years - mine) > 1.5) pass = 0; if (seen !== p.years) { if (seen >= 0 && u >= 1) { run = 0; u = 0; } seen = p.years; }
      if (pass) { const top = p.rule === 'none' ? 365 : 2000, next = Math.min(top, p.years + dt * (p.rule === 'none' ? 24 : 160)); s.set('years', next); mine = next; if (next >= top) pass = 0; }
      // One year takes ten seconds; it ends slowly and stands still for a while.
      if (run > 0) { run += dt; const q = clamp(run / 10, 0, 1); u = 1 - (1 - q) ** 1.8; if (run > 40) { run = 0; u = 0; } }
      const want = -angle(SPRING + off()); shift += (want - shift) * Math.min(1, dt * 6); if (Math.abs(want - shift) > 3) shift = want; months.rotation.y = shift; for (const h of months.children) if (h.text) h.text.rotation.z = Math.cos(h.mid + shift) < -0.05 ? Math.PI : 0; const a = u * TAU; ball.position.set(R * Math.sin(a), Y, R * Math.cos(a)); const days = u * YEAR; ball.rotation.set(0.41, 0, 0); hutG.rotation.y = a + Math.PI + TAU * ((u * (12 + (YEAR % 1))) % 1); beam.set([R * Math.sin(a) * 0.3, Y + 0.12, R * Math.cos(a) * 0.3], [R * Math.sin(a) * 0.82, Y + 0.03, R * Math.cos(a) * 0.82]); count.set(`day ${fmt(Math.floor(days))}${u >= 1 ? ' and almost 6 hours' : ''}`);
      if ((clock -= dt) < 0) { clock = 0.1; const o = off(), far = Math.abs(o), n = Math.round(p.years); s.read('a', date(SPRING + 0.5 + o)); s.read('b', `${p.rule === 'none' ? '365' : p.rule === 'julian' ? '365.25' : '365.2425'} days`); s.read('c', far < 1 ? 'less than a day out' : `${fmt(far)} ${Math.round(far) === 1 ? 'day' : 'days'} ${o > 0 ? 'ahead' : 'behind'} after ${fmt(n)} ${n === 1 ? 'year' : 'years'}`); s.read('d', run > 0 ? (u >= 1 ? '365 days, 5 hours, 49 minutes' : `${fmt(Math.floor(days))} days`) : 'press “Once round the Sun”'); }
    },
    chart(ctx, w, h, c) {
      const X = 66, right = p.rule === 'none' ? Math.max(120, Math.min(2000, p.years * 1.2)) : 2000, top = p.rule === 'none' ? Math.max(30, drift(right, 'none')) : 16, low = p.rule === 'none' ? -top / 3 : -16, line = (r) => [[0, 0], [right, r === 'none' ? 0.2422 * right : r === 'julian' ? -0.0078 * right : -0.0003 * right]].map(([x, y]) => [x, y]), cut = (d) => { const [[, ], [x1, y1]] = d; return y1 > top ? [[0, 0], [(x1 * top) / y1, top]] : d; }, m = plot(ctx, { x: X, y: 14, w: w - X - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: right, ymin: low, ymax: top, series: [{ data: cut(line('none')), color: p.rule === 'none' ? c.accent : c.muted, width: p.rule === 'none' ? 3 : 1.4 }, { data: line('julian'), color: p.rule === 'julian' ? c.accent : c.muted, width: p.rule === 'julian' ? 3 : 1.4 }, { data: line('greg'), color: p.rule === 'greg' ? c.accent : c.muted, width: p.rule === 'greg' ? 3 : 1.4 }] }); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(m.mx(Math.min(right, p.years)), clamp(m.my(off()), 14, h - 28), 5.5, 0, TAU); ctx.fill(); for (const v of [Math.round(low), 0, Math.round(top)]) label(ctx, v ? `${fmt(Math.abs(v))} d` : '0', X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const q of [0, 0.25, 0.5, 0.75]) label(ctx, fmt(Math.round(q * right)), m.mx(q * right), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? `${fmt(Math.round(right))}` : `${fmt(Math.round(right))} years`, w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, w < 520 ? 'spring later' : 'spring comes later in the calendar', X + 8, 26, { color: c.muted, size: 11 }); label(ctx, w < 520 ? 'earlier' : 'spring comes earlier', X + 8, h - 34, { color: c.muted, size: 11 });
    },
  };
}

// ---------- Moon and Sun ----------

export const LUNATION = 29.530589;
/** Day number (days since 1 January 2000, noon to noon) of a Gregorian date, month 1–12. */
export const serial = (y, m, d) => { const a = y - (m < 3 ? 1 : 0), b = m + (m < 3 ? 12 : 0); return 365 * a + Math.floor(a / 4) - Math.floor(a / 100) + Math.floor(a / 400) + Math.floor((153 * (b - 3) + 2) / 5) + d - 730426 + 5 - 0; };
const leapYear = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
/** Date as [month, day] from the n-th day of year y (0 = 1 January). */
export function nth(y, n) { const f = leapYear(y) ? 1 : 0; let m = 0, r = n; while (r >= LONG[m] + (m === 1 ? f : 0)) { r -= LONG[m] + (m === 1 ? f : 0); m += 1; } return [m + 1, r + 1]; }
/** First day of Ramadan in the 30-year table of the Islamic calendar (11 leap years in 30: 2 5 7 10 13 16 18 21 24 26 29), as day numbers of year y. */
export function ramadan(y) { const out = [], base = serial(y, 1, 1), days = leapYear(y) ? 366 : 365; for (let H = Math.floor((y - 622) * 1.0307) - 1; H < (y - 622) * 1.0307 + 3; H++) { const d = 354 * (H - 1) + Math.floor((11 * H + 3) / 30) + 236 + serial(622, 7, 19) - base; if (d >= 0 && d < days) out.push(d); } return out; }
/** Easter Sunday: Gregorian and, for the churches that keep the Julian reckoning, both as Gregorian [month, day]. */
export function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return [Math.floor(n / 31), (n % 31) + 1]; }
export function easterEast(y) { const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7, n = d + e + 114, m = Math.floor(n / 31), day = (n % 31) + 1, extra = Math.floor(y / 100) - Math.floor(y / 400) - 2, q = serial(y, m, day) + extra - serial(y, 1, 1); return nth(y, q); }
const say = ([m, d]) => `${d} ${MONTHS[m - 1]}`, dayOf = (y, [m, d]) => serial(y, m, d) - serial(y, 1, 1);
/** New moons of year y as days since 1 January, from the mean length of a moon (new moon on 6 January 2000). */
export const newMoons = (y) => { const base = serial(y, 1, 1) - serial(2000, 1, 6), n0 = Math.ceil((base - 0.76) / LUNATION), out = []; for (let n = n0; ; n++) { const d = n * LUNATION + 0.76 - base; if (d >= 365) return out; if (d >= 0) out.push(d); } };

const Y0 = 2020, Y1 = 2053;
function tower(s) {
  const { p, THREE } = s, { root, take, on } = own(s), R = 2.15, H = 0.085, B = 0.35; root.add(s.ground(-0.05)); const at = (d) => (d / 365.25) * TAU, high = (y) => B + (y - Y0) * H; const core = take(s.cyl(R - 0.42, 1, s.c.dark ? '#3b3f44' : '#e9e3d4', { r: 0 }));
  MONTHS.forEach((n, i) => { const a = at(FIRST[i]), b = at(FIRST[i] + LONG[i]); take(sector(s, R + 0.45, R + 1.1, a + 0.01, b - 0.01, 0.1, i % 2 ? '#e8dcc2' : '#f6efdf'), 0, 0, 0); const mid = (a + b) / 2, t = plate(s, SHORT[i], 0.32, { w: 2, colour: i % 2 ? '#e8dcc2' : '#f6efdf', lit: true }), g = take(s.group(t)); t.rotation.x = -Math.PI / 2; g.position.set((R + 0.78) * Math.sin(mid), 0.115, (R + 0.78) * Math.cos(mid)); g.rotation.y = mid; });
  const bar = (r0, r1, days, h) => { const g = sector(s, r0, r1, 0, at(days), h, 'white').geometry; g.rotateX(-Math.PI / 2); return g; }, fasts = take(s.many(bar(R - 0.42, R, 29.5, H * 0.8), 40, 'white')), eggs = take(s.many('ball', 40, 'white', { r: 0.062 })), easts = take(s.many('ball', 40, 'white', { r: 0.045 })), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), green = s.tone('#3f9a6b'), pale = s.tone(s.c.dark ? '#41604f' : '#b5d5c1'), gold = s.tone('#d79a2b'), soft = s.tone(s.c.dark ? '#7a6338' : '#ecd4a0'), blue = s.tone('#4f7fb8'), softBlue = s.tone(s.c.dark ? '#3d5068' : '#c2d2e6');
  const list = []; for (let y = Y0; y <= Y1; y++) for (const d of ramadan(y)) list.push([y, d]); const plateY = take(s.disc(R + 0.02, 'accent', { opacity: s.c.dark ? 0.08 : 0.15, cast: false })), moons = take(s.many('ball', 14, s.c.dark ? '#c9d2da' : '#59636e', { r: 0.1 })), gap = take(s.group()); let gapKey = '', pass = 0, mine = 0, clock = 0; plateY.rotation.x = -Math.PI / 2;
  const now = () => Math.round(p.year), first = () => ramadan(now())[0], ring = (y, d, r) => [r * Math.sin(at(d)), high(y) + H / 2, r * Math.cos(at(d))]; s.anchor('fast', on(() => ring(now(), first() + 15, R + 0.02))); s.anchor('egg', on(() => ring(now(), dayOf(now(), easter(now())), R + 0.08))); s.anchor('moons', on(() => ring(now(), newMoons(now())[6], R + 0.3))); s.anchor('helix', on(() => { const y = Math.min(2030, now()), d = ramadan(y)[0]; return ring(y, d + 15, R + 0.02); })); s.anchor('gapDays', on(() => { const m = newMoons(now()); return ring(now(), Math.min(364, m[0] + 12 * LUNATION + 5), R + 0.25); })); const tag = s.label('', on(() => [0, high(now()) + 0.12, 0]), { side: 'top' });
  return {
    root, start() { pass = 0; }, pass() { s.set('year', Y0); mine = Y0; pass = 1; },
    update(dt) {
      if (pass && Math.abs(p.year - mine) > 0.6) pass = 0; if (pass) { const next = Math.min(Y1, p.year + dt * 2.4); s.set('year', next); mine = next; if (next >= Y1) pass = 0; } const y = now(), tall = high(y) + H - 0.06; core.scale.y = tall; core.position.y = 0.05 + tall / 2; tag.set(`${y}`); let n = 0; for (const [yy, d] of list) { if (yy > y) continue; q.setFromAxisAngle(up, at(d)); fasts.turn(n, 0, high(yy) + H * 0.1, 0, yy === y ? [1.06, 1, 1.06] : 1, q).tint(n++, yy === y ? green : pale); } fasts.show(n).done(); n = 0; for (let yy = Y0; yy <= y; yy++) { const here = yy === y, d = dayOf(yy, easter(yy)), e = dayOf(yy, easterEast(yy)); easts.at(n, ...ring(yy, e, R + 0.05), here ? 1.7 : 1).tint(n, here ? blue : softBlue); eggs.at(n, ...ring(yy, d, R + 0.05), here ? 1.7 : 1).tint(n++, here ? gold : soft); } eggs.show(n).done(); easts.show(n).done(); const m = newMoons(y); for (let i = 0; i < 14; i++) if (i < m.length) moons.at(i, ...ring(y, m[i], R + 0.3)); else moons.hide(i); moons.done(); plateY.position.y = high(y) + H; const k = `${y}`; if (k !== gapKey) { gapKey = k; gap.clear(); const from = m[0] + 12 * LUNATION, g = sector(s, R + 0.18, R + 0.42, at(from), at(m[0] + 365.24), 0.03, 'hot', { cast: false }); g.position.y = high(y) + H / 2; gap.add(g); }
      if ((clock -= dt) < 0) { clock = 0.1; const r = ramadan(y); s.read('a', `from ${r.map((d) => say(nth(y, d))).join(' and ')} ${y}`); s.read('b', `${say(easter(y))} ${y}`); const [a, b] = [easter(y), easterEast(y)]; s.read('c', a[0] === b[0] && a[1] === b[1] ? 'the same day' : say(b)); s.read('d', '354 days, 11 fewer than a year'); }
    },
    chart(ctx, w, h, c) {
      const X = 52, m = plot(ctx, { x: X, y: 14, w: w - X - 20, h: h - 42, c, grid: 4, xmin: Y0, xmax: Y1, ymin: 0, ymax: 365, series: [] }), dot = (x, y, col, r) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(m.mx(x), m.my(y), r, 0, TAU); ctx.fill(); }; for (const [y, d] of list) dot(y, d, c.good, y === now() ? 5.5 : 3); for (let y = Y0; y <= Y1; y++) dot(y, dayOf(y, easter(y)), c.warn || c.hot, y === now() ? 5.5 : 3); for (const [d, t] of [[0, 'Jan'], [90, 'Apr'], [181, 'Jul'], [273, 'Oct']]) label(ctx, t, X - 8, m.my(d) + 4, { color: c.muted, size: 11, align: 'right' }); for (const y of [2020, 2030, 2040]) label(ctx, `${y}`, m.mx(y), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, `${Y1}`, w - 20, h - 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'Ramadan', m.mx(2037), m.my(300), { color: c.good, size: 12 }); label(ctx, 'Easter', m.mx(2043.4), m.my(134), { color: c.warn || c.hot, size: 12 });
    },
  };
}

// ---------- hours and weekdays ----------

/** The seven wandering stars of antiquity, from the slowest to the fastest, with the day named after each. */
export const SEVEN = [['Saturn', 'Saturday', '#c9b183'], ['Jupiter', 'Thursday', '#d6a071'], ['Mars', 'Tuesday', '#c8573a'], ['the Sun', 'Sunday', '#f2b73a'], ['Venus', 'Friday', '#efe3b8'], ['Mercury', 'Wednesday', '#a59a90'], ['the Moon', 'Monday', '#c8cdd2']];
/** Hours of daylight at latitude 26° north (Abydos in Egypt); t in months, 0 = 1 January. */
export function daylight(t, lat = 26) { const dec = 23.44 * Math.sin(((t * 30.44 - 80) / 365.24) * TAU) * RAD, x = clamp(-Math.tan(lat * RAD) * Math.tan(dec), -1, 1); return (24 * Math.acos(x)) / Math.PI; }

function wheel(s) {
  const { p } = s, { root, take, on } = own(s), CX = -2.15, CY = 2.45, R = 1.25; root.add(s.ground(0)); take(s.cyl(0.09, 1.0, 'darkwood', { at: [CX, 0.5, -0.25] })); take(s.box(1.6, 0.12, 0.8, 'darkwood', { at: [CX, 0.06, -0.2] })); const back = take(s.cyl(2.05, 0.1, s.c.dark ? '#3b3f44' : '#efe7d6', { at: [CX, CY, -0.12] })); back.rotation.x = Math.PI / 2; take(s.cyl(0.1, 0.24, 'copper', { at: [CX, CY, 0.05], rot: [Math.PI / 2, 0, 0] }));
  const spot = (i, r = R) => { const a = (-i / 7) * TAU; return [CX + r * Math.sin(a) * -1, CY + r * Math.cos(a)]; }, balls = SEVEN.map(([n, , colour], i) => { const [x, y] = spot(i), g = take(n === 'the Moon' ? moon(s, { r: 0.21 }) : s.ball(n === 'the Sun' ? 0.27 : 0.19, colour, n === 'the Sun' ? { glow: 0.6 } : {})); g.position.set(x, y, 0.12); if (n === 'Saturn') { const r = s.ring(0.3, 0.02, '#a58d5f'); r.rotation.set(1.2, 0.3, 0); g.add(r); } const [lx, ly] = spot(i, R + 0.52); const t = take(plate(s, n.replace('the ', ''), 0.2, { w: 3.3, colour: s.c.dark ? '#3b3f44' : '#efe7d6', ink: s.c.dark ? '#f3efe4' : '#20242b', lit: true })); t.position.set(lx, ly, -0.04); return g; }), hand = take(s.group(s.box(0.07, R - 0.3, 0.05, 'hot', { at: [0, (R - 0.3) / 2, 0], r: 0.01 }), s.cone(0.09, 0.18, 'hot', { at: [0, R - 0.24, 0] }))); hand.position.set(CX, CY, 0.16); void balls;
  // The hours of the day as a strip: twelve light, twelve dark, their widths changing with the season.
  const SX = 0.75, SW = 3.35, SY = 0.62, cells = Array.from({ length: 28 }, () => { const m = take(s.box(1, 0.42, 0.18, 'white', { r: 0.01 })); m.material = m.material.clone(); return m; }), mark = take(s.cone(0.1, 0.22, 'hot', { rot: [Math.PI, 0, 0] })), board = take(s.box(3.3, 2.75, 0.1, 'darkwood', { at: [2.5, 2.72, -0.12] })); void board; const rows = Array.from({ length: 7 }, (_, i) => { const t = take(plate(s, '', 0.31, { w: 9.8 })); t.position.set(2.5, 3.88 - i * 0.385, -0.05); return t; });
  const widths = () => { const L = daylight(p.season), n = Math.round(p.hours), half = Math.round(n / 2); return Array.from({ length: n }, (_, i) => (i < half ? L / half : (24 - L) / (n - half)) / 24); }; let hour = 0, left = 0, frac = 0, turn = 0, clock = 0, shown = '', wait = 0, plan = 0; const day = () => Math.floor(hour / Math.round(p.hours)), first = (d) => (d * Math.round(p.hours)) % 7;
  s.keepClear(on(() => [0.85, 4.1, 0]), on(() => [4.15, 1.35, 0])); s.anchor('wheel', on(() => { const [x, y] = spot(2); return [x, y, 0.3]; })); s.anchor('night', on(() => [SX + SW * 0.8, SY + 0.2, 0.1])); s.anchor('dayBand', on(() => [SX + SW * 0.25, SY + 0.2, 0.1])); s.anchor('board', on(() => [2.5, 3.88 - Math.min(6, day()) * 0.385, 0])); s.anchor('now', on(() => { const [x, y] = spot(hour % 7); return [x, y, 0.3]; })); s.label('hour by hour', on(() => [CX, CY + 2.1, 0]), { side: 'top' }); s.label('day', on(() => [SX + (SW * daylight(p.season)) / 48, SY - 0.22, 0.1]), { side: 'bottom', plain: true }); s.label('night', on(() => [SX + SW - (SW * (24 - daylight(p.season))) / 48, SY - 0.22, 0.1]), { side: 'bottom', plain: true });
  return {
    root, start() { hour = 0; left = 0; frac = 0; plan = 0; }, go(d) { hour = 0; frac = 0; plan = d; left = d * Math.round(p.hours); wait = 0.5; },
    update(dt) {
      const n = Math.round(p.hours), key = `${n}`; if (key !== shown.split('|')[0]) { hour = 0; left = 0; frac = 0; if (plan) { left = plan * n; wait = 0.5; } } if (wait > 0) wait -= dt; else if (left > 0) { frac += dt * (left > 24 || day() > 0 ? 12 : 3); while (frac >= 1 && left > 0) { frac -= 1; hour += 1; left -= 1; } if (left <= 0) plan = 0; } const target = hour + (left > 0 ? clamp(frac, 0, 1) : 0); turn += (target - turn) * Math.min(1, dt * 20); if (Math.abs(target - turn) > 8) turn = target; hand.rotation.z = -(turn / 7) * TAU;
      const w = widths(), inDay = hour % n; let x = SX, mid = SX; cells.forEach((m, i) => { m.visible = i < n; if (i >= n) return; const wide = w[i] * SW, light = i < Math.round(n / 2), here = i === inDay; m.scale.set(wide - 0.025, here ? 1.25 : 1, 1); m.position.set(x + wide / 2, SY, 0); if (here) mid = x + wide / 2; m.material.color.set(here ? SEVEN[hour % 7][2] : light ? '#f3dc97' : s.c.dark ? '#56698a' : '#51617f'); x += wide; }); mark.position.set(mid, SY + 0.45, 0.02);
      const k = `${n}|${day()}`; if (k !== shown) { shown = k; rows.forEach((t, i) => { const [star, name] = SEVEN[first(i)]; if (i > day()) t.write('', '#cbb48c'); else t.write(`day ${i + 1}: first hour ${star} → ${name}`, i === day() ? '#fdf1c4' : '#fbf8ef'); }); }
      if ((clock -= dt) < 0) { clock = 0.1; const L = daylight(p.season), at12 = Math.round(n / 2); s.read('a', `${fmt((L * 60) / at12)} minutes`); s.read('b', `${fmt(((24 - L) * 60) / (n - at12))} minutes`); const a = SEVEN[first(day())], b = SEVEN[first(day() + 1)]; s.read('c', `${a[0]}: ${a[1]}`); s.read('d', `${b[0]}: ${b[1]}`); }
    },
    chart(ctx, w, h, c) {
      const X = 62, n = Math.round(p.hours), k = Math.round(n / 2), ts = Array.from({ length: 73 }, (_, i) => i / 6), m = plot(ctx, { x: X, y: 14, w: w - X - 20, h: h - 42, c, grid: 2, xmin: 0, xmax: 12, ymin: 40, ymax: 80, series: [{ data: ts.map((t) => [t, clamp((daylight(t) * 60) / k, 40, 80)]), color: c.warn || c.hot, width: 2.8 }, { data: ts.map((t) => [t, clamp(((24 - daylight(t)) * 60) / (n - k), 40, 80)]), color: c.accent, width: 2.8 }] }), x = m.mx(p.season); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, 14); ctx.lineTo(x, m.my(40)); ctx.stroke(); for (const v of [40, 60, 80]) label(ctx, `${v} min`, X - 8, m.my(v) + 4, { color: c.muted, size: 11, align: 'right' }); for (const [t, l] of [[0.5, 'Jan'], [3.5, 'Apr'], [6.5, 'Jul'], [9.5, 'Oct']]) label(ctx, l, m.mx(t), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, w < 520 ? 'hour of the day' : 'one hour of the day', m.mx(7.6), m.my(74), { color: c.warn || c.hot, size: 12 }); label(ctx, w < 520 ? 'of the night' : 'one hour of the night', m.mx(7.6), m.my(44), { color: c.accent, size: 12 });
    },
  };
}
