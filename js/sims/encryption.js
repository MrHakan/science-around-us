// Keeping a secret while everybody listens. A box sent past a listener (postcard, shared key, open padlock), two people who
// mix the same secret colour in public, the number behind the lock laid out in rows, and a password guessed wheel by wheel.
// Every number on the page is worked out here with the real rules (RSA and Diffie-Hellman), only with far too small numbers.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { person, table, hand } from '../sim/props.js';

const TAU = Math.PI * 2, smooth = (x, a = 0, b = 1) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
/** b to the power e, remainder after division by n. */
const power = (b, e, n) => { let r = 1, x = b % n; for (; e > 0; e = Math.floor(e / 2)) { if (e % 2) r = (r * x) % n; x = (x * x) % n; } return r; };
// The textbook example of an open lock: 61 × 53 = 3233; anyone may lock with 17, only 2753 opens.
const N = 61 * 53, LOCK = 17, KEY = 2753;
const BASE = 2, FIELD = 2579; // the public start of the colour exchange: 2, and the prime 2579

export default {
  id: 'encryption',
  label: 'A locked box travels from one person to another past a listener who can see everything but cannot open it',
  shadow: 7,
  views: {
    home: { from: [0.2, 4.4, 9.8], at: [0, 1.7, 0] },
    letter: { from: [0.2, 4.4, 9.8], at: [0, 1.7, 0] },
    middle: { from: [0.1, 3.4, 5.8], at: [0, 2.0, 0] },
    mix: { from: [0.2, 4.4, 8.8], at: [0, 1.9, 0] },
    cups: { from: [0.1, 4.0, 5.6], at: [0, 1.75, 0.2] },
    tiles: { from: [0.2, 7.2, 7.4], at: [0, 0.2, 0.2] },
    lock: { from: [0.4, 3.2, 8.4], at: [0, 1.75, 0] },
    wheels: { from: [1.6, 2.6, 5.0], at: [0.9, 1.6, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'letter', options: [{ value: 'letter', label: 'A box past a listener', view: 'letter' }, { value: 'mix', label: 'A secret mixed in public', view: 'mix' }, { value: 'tiles', label: 'The number in the lock', view: 'tiles' }, { value: 'lock', label: 'Guessing a password', view: 'lock' }] },
    how: { label: 'Send it', value: 'lock', options: [{ value: 'card', label: 'On a postcard' }, { value: 'key', label: 'With a key sent first' }, { value: 'lock', label: 'With an open padlock' }], when: (p) => p.mode === 'letter' },
    m: { label: 'Ada’s secret number', min: 2, max: 3000, step: 1, value: 1234, digits: 0, when: (p) => p.mode === 'letter' },
    ada: { label: 'Ada’s secret colour', min: 2, max: 2000, step: 1, value: 590, digits: 0, when: (p) => p.mode === 'mix' },
    ben: { label: 'Ben’s secret colour', min: 2, max: 2000, step: 1, value: 1590, digits: 0, when: (p) => p.mode === 'mix' },
    n: { label: 'The number in the lock', value: '899', options: [{ value: '77', label: '77' }, { value: '323', label: '323' }, { value: '899', label: '899' }, { value: '1763', label: '1763' }], when: (p) => p.mode === 'tiles' },
    long: { label: 'A real one has this many digits', min: 4, max: 60, step: 1, value: 30, digits: 0, when: (p) => p.mode === 'tiles' },
    kind: { label: 'Made of', value: 'lower', options: [{ value: 'digits', label: 'Digits' }, { value: 'lower', label: 'Small letters' }, { value: 'all', label: 'All signs' }, { value: 'words', label: 'Random words' }], when: (p) => p.mode === 'lock' },
    len: { label: 'How many of them', min: 1, max: 16, step: 1, value: 8, digits: 0, when: (p) => p.mode === 'lock' },
    who: { label: 'The thief', value: 'fast', options: [{ value: 'login', label: 'Types at the login page' }, { value: 'slow', label: 'Has a well-guarded list' }, { value: 'fast', label: 'Has a badly guarded list' }], when: (p) => p.mode === 'lock' },
    known: { label: 'The password is on a list of common ones', value: false, when: (p) => p.mode === 'lock' },
  },
  actions: { send: { label: 'Send the box', primary: true }, stir: 'Mix again', lay: 'Lay the tiles', again: 'Start again' },
  readouts: {
    a: { letter: 'Ada’s secret number', mix: 'Sent in the open', tiles: 'Laid in rows of', lock: 'Possible passwords' },
    b: { letter: 'What travels now', mix: 'Ada works out', tiles: 'Left over', lock: 'The thief tries' },
    c: { letter: 'The listener knows', mix: 'Ben works out', tiles: 'Factors tried', lock: 'Half of them are tried after' },
    d: { letter: 'Ben reads', mix: 'The listener has', tiles: 'For a real one', lock: 'So this password is' },
  },
  notes: {
    listener: { title: 'The listener', text: 'Stands for anyone on the way: the owner of the Wi-Fi, a thief, a government. Sees and copies everything.' },
    ada: { title: 'Ada', text: 'Wants to send a number to Ben. They have never met before.' },
    ben: { title: 'Ben', text: 'His key never leaves his side. Open padlocks he gives to anybody.' },
    public: { title: 'The common colour', text: 'Everybody may know it, the listener too.' },
    crossing: { title: 'Only mixtures cross', text: 'Mixing is easy. Taking a mixture apart again is not.' },
    rest: { title: 'What is left over', text: 'Red tiles do not fill a row. Only without any red tiles is the number of tiles in a row a factor.' },
    wheel: { title: 'One wheel for each sign', text: 'The last wheel turns fastest, the first hardly ever.' },
    thief: { title: 'The thief’s computer', text: 'It does not know the password. It only tries one after another.' },
  },
  anchors: ['box', 'key', 'benKey', 'left', 'right', 'board', 'first', 'last', 'square'],
  chart: { height: 150, label: 'Who knows what, how the work grows with the length of the number, or the time to guess a password' },

  build(s) {
    const { p } = s, scenes = { letter: parcel(s), mix: colours(s), tiles: tiles(s), lock: guess(s) };
    const go = (mode) => { if (p.mode !== mode) s.set('mode', mode); scenes[mode].start(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        send() { go('letter'); }, stir() { go('mix'); }, lay() { go('tiles'); },
        again() { for (const [k, v] of Object.entries({ how: 'lock', m: 1234, ada: 590, ben: 1590, n: '899', long: 30, kind: 'lower', len: 8, who: 'fast', known: false })) s.set(k, v); for (const m of Object.values(scenes)) m.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- a box past a listener ----------

/** A padlock that can be open or shut, and a key that fits it. */
function padlock(s, size = 1, colour = 'gold') {
  const g = s.group(s.box(0.34, 0.28, 0.14, colour, { r: 0.04, rough: 0.35, metal: 0.6 }), s.cyl(0.035, 0.03, 'black', { at: [0, 0.02, 0.07], rot: [Math.PI / 2, 0, 0], r: 0 }), s.box(0.025, 0.09, 0.03, 'black', { at: [0, -0.03, 0.065], r: 0 }));
  g.bow = s.group(s.ring(0.11, 0.028, 'steel', { arc: Math.PI }), s.cyl(0.028, 0.1, 'steel', { at: [-0.11, -0.05, 0] }), s.cyl(0.028, 0.1, 'steel', { at: [0.11, -0.05, 0] })); g.bow.position.set(0, 0.24, 0); g.add(g.bow);
  g.open = (v) => { g.bow.position.y = 0.24 + 0.09 * v; g.bow.rotation.y = 1.0 * v; }; g.scale.setScalar(size); return g;
}
const keyModel = (s, colour = 'gold') => s.group(s.ring(0.09, 0.025, colour, { at: [-0.18, 0, 0] }), s.cyl(0.022, 0.3, colour, { at: [0.05, 0, 0], rot: [0, 0, Math.PI / 2] }), s.box(0.03, 0.08, 0.025, colour, { at: [0.15, -0.045, 0], r: 0 }), s.box(0.03, 0.06, 0.025, colour, { at: [0.09, -0.035, 0], r: 0 }));

function parcel(s) {
  const { p, THREE } = s, { root, take, on } = own(s), Y = 1.5;
  root.add(s.ground(0)); take(s.box(8.6, 0.12, 1.3, 'wood', { at: [0, Y - 0.06, 0.2], r: 0.03 })); for (const x of [-4, -1.4, 1.4, 4]) take(s.box(0.12, Y - 0.12, 1.0, 'darkwood', { at: [x, (Y - 0.12) / 2, 0.2], r: 0.02 }));
  const folk = [[-3.5, 'orange', 'long'], [0, '#4a4f59', 'short'], [3.5, 'teal', 'short']].map(([x, shirt, hairstyle], i) => { const q = take(person(s, { h: i === 1 ? 3.1 : 3.3, shirt, trousers: '#39414d', hairstyle }), x, 0, i === 1 ? -1.25 : -0.95); return q; });
  // A wooden box with a lid, a card with a number, padlock and keys.
  const box = s.group(s.box(0.9, 0.5, 0.62, 'planks', { at: [0, 0.25, 0], r: 0.02 })), lid = s.group(s.box(0.94, 0.08, 0.66, 'darkwood', { at: [0, 0.04, 0.33], r: 0.02 })); lid.position.set(0, 0.5, -0.33); box.add(lid); take(box);
  const tex = s.paint(200, 120, () => {}), card = take(s.textured(new THREE.PlaneGeometry(0.72, 0.43), tex, { side: 'double', rough: 0.8 })); let written = '';
  const write = (n) => { const k = `${n}`; if (written === k) return; written = k; const ctx = tex.image.getContext('2d'); ctx.fillStyle = '#fbf6ea'; ctx.fillRect(0, 0, 200, 120); ctx.strokeStyle = '#c9bfa8'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 196, 116); ctx.fillStyle = '#20242b'; ctx.font = '700 62px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(k, 100, 64); tex.needsUpdate = true; };
  const lock = take(padlock(s, 1.15)), key = take(keyModel(s)), copy = take(keyModel(s, 'copper')); key.scale.setScalar(1.3); copy.scale.setScalar(1.3);
  s.label('Ada', on(() => [-3.5, 3.55, -0.9]), { side: 'top' }); s.label('the listener', on(() => [0, 3.35, -1.2]), { side: 'top' }); s.label('Ben', on(() => [3.5, 3.55, -0.9]), { side: 'top' });
  s.anchor('ada', on(() => [-3.3, 2.5, -0.6])); s.anchor('listener', on(() => [0.1, 2.75, -0.95])); s.anchor('ben', on(() => [3.7, 2.4, -0.6])); s.anchor('box', on(() => (box.visible ? [box.position.x, Y + 0.45, 0.6] : card.position))); s.anchor('key', on(() => (copy.visible ? copy.position : key.position))); s.anchor('benKey', on(() => p.how === 'lock' && key.position));
  let T = 0, clock = 0, view = {}; const END = { card: 6, key: 12.5, lock: 13 };
  // Positions on the counter: a thing slides from one end to the other between two moments.
  const slide = (a, b, from, to) => lerp(from, to, smooth(T, a, b)), hx = -2.9, bx = 2.9;
  return {
    root, start() { T = 0; },
    update(dt) {
      T += dt; if (T > END[p.how] + 25) T = 0; const { how, m } = p, c = power(m, LOCK, N); write(m); view = {};
      const show = (o, v) => { o.visible = v; }; let open = 1, bob = 0;
      if (how === 'card') { show(box, false); show(lock, false); show(key, false); show(copy, false); show(card, true); const x = slide(1, 5, hx, bx); card.position.set(x, Y + 0.42, 0.45); card.rotation.set(-0.25, 0, 0); view = { on: T < 1 ? 'nothing yet' : `the number ${fmt(m)}, for all to read`, ear: x > -0.4 ? `${fmt(m)}, like everybody` : 'nothing yet', ben: T > 5 ? fmt(m) : 'nothing yet', stage: x > -0.4 ? 2 : 0 }; }
      else if (how === 'key') {
        // First the key travels and is copied, then the box goes past and is opened on the way.
        show(box, true); show(lock, true); show(key, true); const kx = slide(0.5, 4, bx, hx + 0.8), gone = T > 4.8, x = slide(6, 10.5, hx, bx), stop = Math.abs(x) < 0.55;
        show(copy, T > 2.4); copy.position.set(0.45, 2.15, -0.72); copy.rotation.set(0, 0, 0.6); key.position.set(gone ? hx - 0.75 : kx, Y + 0.12, 0.75); box.position.set(x, Y, 0.25); open = T < 5 ? 1 : T > 11.4 ? 1 : stop ? 0.8 : 0; bob = 0; lock.position.set(x + (open > 0.5 ? 0.75 : 0), Y + (open > 0.5 ? 0.18 : 0.36), 0.62); lock.open(open > 0.5 ? 1 : 0);
        show(card, open > 0.3); card.position.set(x, Y + 0.72, 0.2); card.rotation.set(-0.2, 0, 0); view = { on: T < 4 ? 'the key itself' : T < 6 ? 'nothing' : T < 10.5 ? 'the locked box' : 'it has arrived', ear: x > -0.5 ? `${fmt(m)}, with the copied key` : T > 2.4 ? 'a copy of the key' : 'nothing yet', ben: T > 11.4 ? fmt(m) : 'nothing yet', stage: x > -0.5 ? 2 : T > 2.4 ? 1 : 0 };
      } else {
        // The open lock travels to Ada, she snaps it shut, and only Ben’s key opens it.
        show(box, true); show(lock, true); show(key, true); show(copy, false); const lx = slide(0.5, 4, bx, hx + 0.8), shut = T > 5, x = slide(6, 10.5, hx, bx), there = T > 11.4; open = T < 4.8 ? 1 : there ? 1 : 0; bob = Math.abs(x) < 0.7 && T > 6 && T < 10 ? 0.05 * Math.sin(T * 26) : 0;
        box.position.set(x + bob, Y, 0.25); if (!shut) { lock.position.set(lx, Y + 0.17, 0.75); lock.open(1); } else if (!there) { lock.position.set(x + bob, Y + 0.36, 0.62); lock.open(0); } else { lock.position.set(x - 0.75, Y + 0.17, 0.75); lock.open(1); }
        key.position.set(there ? x - 0.75 : 3.95, there ? Y + 0.16 : 2.05, there ? 0.95 : -0.5); show(card, open > 0.3); card.position.set(x, Y + 0.72, 0.2); card.rotation.set(-0.2, 0, 0);
        view = { on: T < 4 ? `the open lock: ${fmt(N)} and ${LOCK}` : T < 6 ? 'nothing' : T < 10.5 ? `the closed box: ${fmt(c)}` : 'it has arrived', ear: T > 8 ? `${fmt(N)}, ${LOCK} and ${fmt(c)}, not the secret` : T > 2 ? `the open lock: ${fmt(N)} and ${LOCK}` : 'nothing yet', ben: there ? `${fmt(power(c, KEY, N))}, with his key ${KEY}` : 'nothing yet', stage: T > 8 ? 1 : 0 };
      }
      lid.rotation.x = -1.9 * open; folk[1].pose?.({ head: [0.25, clamp((how === 'card' ? card.position.x : how === 'key' && T < 4.5 ? key.position.x : T < 5 ? lock.position.x : box.position.x) * 0.25, -0.8, 0.8), 0] });
      if ((clock -= dt) < 0) { clock = 0.12; s.read('a', fmt(m)); s.read('b', view.on); s.read('c', view.ear); s.read('d', view.ben); }
    },
    chart(ctx, w, h, c) {
      const cv = power(p.m, LOCK, N), rows = [['Ada', [[`secret ${fmt(p.m)}`, 1], ...(p.how === 'lock' ? [[`lock ${fmt(N)}, ${LOCK}`, 0]] : [])]], ['the listener', [[view.stage === 2 ? `secret ${fmt(p.m)}` : 'secret ?', view.stage === 2 ? 2 : 3], ...(p.how === 'lock' && T > 2 ? [[`lock ${fmt(N)}, ${LOCK}`, 0]] : []), ...(p.how === 'lock' && T > 8 ? [[`box ${fmt(cv)}`, 0]] : []), ...(p.how === 'key' && T > 2.4 ? [['copy of the key', 2]] : [])]], ['Ben', [[view.ben === 'nothing yet' ? 'secret ?' : `secret ${fmt(p.m)}`, view.ben === 'nothing yet' ? 3 : 1], ...(p.how === 'lock' ? [[`his key ${KEY}`, 1]] : [])]]];
      const X = 96, tint = [c.muted, c.good, c.bad, c.faint], big = w < 520 ? 11 : 13;
      rows.forEach(([name, chips], i) => { const y = 16 + i * 42; label(ctx, name, X - 10, y + 20, { color: c.ink, size: 12, align: 'right' }); let x = X; for (const [text, k] of chips) { ctx.font = `600 ${big}px sans-serif`; const ww = ctx.measureText(text).width + 18; ctx.strokeStyle = tint[k]; ctx.lineWidth = k === 0 ? 1.2 : 2; ctx.strokeRect(x, y, ww, 29); label(ctx, text, x + 9, y + 19, { color: k === 3 ? c.muted : tint[k], size: big, weight: 600 }); x += ww + 8; } });
    },
  };
}

// ---------- a secret mixed in public ----------

// Mixing paint: the shades multiply, so the order does not matter. The numbers beside it follow the same pattern with powers.
const shade = (n) => { const h = ((n * 47) % 360) / 60, i = Math.floor(h), f = h - i, q = [[1, f, 0], [1 - f, 1, 0], [0, 1, f], [0, 1 - f, 1], [f, 0, 1], [1, 0, 1 - f]][i]; return q.map((v) => 0.16 + 0.8 * v); };
const blend = (list) => { const o = [1, 1, 1]; for (const q of list) for (let i = 0; i < 3; i++) o[i] *= q[i] ** (1 / list.length); return o; };
function colours(s) {
  const { p } = s, { root, take, on } = own(s), Y = 1.4, COMMON = [0.98, 0.86, 0.25];
  root.add(s.ground(0)); take(s.box(8.0, 0.12, 2.6, 'wood', { at: [0, Y - 0.06, 0.1], r: 0.03 })); for (const x of [-3.7, 3.7]) for (const z of [-1.0, 1.2]) take(s.cyl(0.09, Y - 0.12, 'darkwood'), x, (Y - 0.12) / 2, z);
  const jar = (r = 0.34, h = 0.7) => { const g = s.group(s.lathe([[0, 0], [r, 0], [r, h], [r - 0.03, h], [r - 0.03, 0.04], [0, 0.04]], 'glass', { opacity: 0.14, rough: 0.1 })), fill = s.cyl(r - 0.04, 1, 'white', { r: 0, rough: 0.35 }); fill.material = fill.material.clone(); g.add(fill); g.set = (rgb, level) => { fill.material.color.setRGB(...rgb).convertSRGBToLinear?.(); fill.visible = level > 0.02; const f = Math.max(0.02, level) * (h - 0.08); fill.scale.y = f; fill.position.y = 0.05 + f / 2; }; take(g); return g; };
  const pot = jar(0.42, 0.8), sa = jar(0.26, 0.5), sb = jar(0.26, 0.5), ja = jar(), jb = jar(), ca = jar(0.2, 0.42), cb = jar(0.2, 0.42), spy = jar(0.26, 0.5);
  const wall = [-1.95, 1.95].map((x) => take(s.box(0.06, 0.8, 0.9, 'grey', { at: [x, Y + 0.4, -0.75], r: 0.02 }))); void wall;
  take(person(s, { h: 3.2, shirt: 'orange', trousers: '#39414d', hairstyle: 'long' }), -3.0, 0, -1.9); take(person(s, { h: 3.2, shirt: 'teal', trousers: '#39414d', hairstyle: 'short' }), 3.0, 0, -1.9);
  s.label('Ada', on(() => [-3.0, 3.4, -1.9]), { side: 'top' }); s.label('Ben', on(() => [3.0, 3.4, -1.9]), { side: 'top' }); s.label('common colour', on(() => [0, Y + 0.95, -0.8]), { side: 'top' }); s.label('the listener’s copies', on(() => [0, Y, 1.35]), { side: 'bottom' });
  s.anchor('public', on(() => [0, Y + 0.55, -0.45])); s.anchor('crossing', on(() => ja.position.clone().add({ x: 0.1, y: 0.5, z: 0.3 }))); s.anchor('left', on(() => [-2.9, Y + 0.45, 0.4])); s.anchor('right', on(() => [2.9, Y + 0.45, 0.4])); s.anchor('board', on(() => [0, Y + 0.3, 1.2]));
  let T = 0, clock = 0, info = {}; const END = 15;
  return {
    root, start() { T = 0; },
    update(dt) {
      T += dt; if (T > END + 25) T = 0;
      const A = shade(p.ada), B = shade(p.ben), mixA = blend([COMMON, A]), mixB = blend([COMMON, B]), both = blend([COMMON, A, B]);
      // Everyone starts from the common colour, adds the own secret, swaps the mixtures and adds the own secret once more.
      pot.position.set(0, Y, -0.8); pot.set(COMMON, 0.85); sa.position.set(-3.3, Y, -0.85); sb.position.set(3.3, Y, -0.85);
      const add1 = smooth(T, 2, 3.5), cross = smooth(T, 5, 8.5), add2 = smooth(T, 10, 11.5); sa.set(A, 0.9 - 0.25 * add1 - 0.25 * add2); sb.set(B, 0.9 - 0.25 * add1 - 0.25 * add2);
      const mixed = (from, to, k) => from.map((v, i) => lerp(v, to[i], k)); ja.position.set(lerp(-2.6, 2.6, cross), Y + 0.35 * Math.sin(Math.PI * cross), 0.25 + 0.3 * Math.sin(Math.PI * cross)); jb.position.set(lerp(2.6, -2.6, cross), Y + 0.35 * Math.sin(Math.PI * cross), 0.25 - 0.45 * Math.sin(Math.PI * cross));
      ja.set(add2 > 0 ? mixed(mixA, both, add2) : mixed(COMMON, mixA, add1), 0.5 + 0.14 * add1 + 0.2 * add2); jb.set(add2 > 0 ? mixed(mixB, both, add2) : mixed(COMMON, mixB, add1), 0.5 + 0.14 * add1 + 0.2 * add2);
      const has = cross > 0.5; ca.position.set(-0.75, Y, 1.0); cb.position.set(0.75, Y, 1.0); ca.set(mixA, has ? 0.6 : 0); cb.set(mixB, has ? 0.6 : 0); spy.position.set(0, Y, 1.0); spy.set(blend([mixA, mixB]), has ? 0.7 : 0);
      const ga = power(BASE, p.ada, FIELD), gb = power(BASE, p.ben, FIELD), key = power(gb, p.ada, FIELD); info = { ga, gb, key, ka: power(ga, p.ben, FIELD), stage: T > 11.5 ? 3 : T > 8.5 ? 2 : T > 3.5 ? 1 : 0 };
      if ((clock -= dt) < 0) { clock = 0.12; const { stage } = info; s.read('a', stage < 1 ? 'only the common colour' : `the mixtures: ${fmt(ga)} and ${fmt(gb)}`); s.read('b', stage < 3 ? 'not yet' : `${fmt(key)}, from ${fmt(gb)} and her secret`); s.read('c', stage < 3 ? 'not yet' : `${fmt(info.ka)}, from ${fmt(ga)} and his secret`); s.read('d', stage < 2 ? 'the common colour' : 'both mixtures, but the wrong shade'); }
    },
    chart(ctx, w, h, c) {
      const css = (q) => `rgb(${q.map((v) => Math.round(clamp(v, 0, 1) * 255)).join(',')})`, A = shade(p.ada), B = shade(p.ben), mixA = blend([COMMON, A]), mixB = blend([COMMON, B]), both = blend([COMMON, A, B]), X = 96, W = (w - X - 20) / 4, { stage = 0 } = info;
      const rows = [['Ada', [COMMON, A, stage > 1 ? mixB : null, stage > 2 ? both : null]], ['the listener', [COMMON, null, stage > 1 ? mixA : null, stage > 1 ? blend([mixA, mixB]) : null]], ['Ben', [COMMON, B, stage > 1 ? mixA : null, stage > 2 ? both : null]]], heads = w < 520 ? ['common', 'secret', 'received', 'result'] : ['common colour', 'own secret', 'received', 'last mixture'];
      heads.forEach((q, i) => label(ctx, q, X + W * i + 4, 14, { color: c.muted, size: 11 }));
      rows.forEach(([name, list], j) => { const y = 22 + j * 41; label(ctx, name, X - 10, y + 21, { color: c.ink, size: 12, align: 'right' }); list.forEach((q, i) => { const x = X + W * i + 4; if (q) { ctx.fillStyle = css(q); ctx.fillRect(x, y, W - 12, 32); } else { ctx.strokeStyle = c.rule; ctx.lineWidth = 1.2; ctx.strokeRect(x, y, W - 12, 32); label(ctx, '?', x + (W - 12) / 2, y + 21, { color: c.muted, size: 13, align: 'center' }); } }); });
    },
  };
}

// ---------- the number in the lock ----------

const isPrime = (n) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return n > 1; };
const PRIMES = Array.from({ length: 60 }, (_, i) => i).filter(isPrime);
const SPEED = 1e12; // tries a second of a very fast computer (chosen)
/** Years to find a factor of a number with d digits by trying prime after prime up to its square root. */
const years = (d) => { const root = 10 ** (d / 2); return root / Math.log(root) / SPEED / 3.156e7; };
const howLong = (y) => { const sec = y * 3.156e7; return sec < 1 ? 'less than a second' : sec < 90 ? `${fmt(sec)} seconds` : sec < 5400 ? `${fmt(sec / 60)} minutes` : sec < 1.3e5 ? `${fmt(sec / 3600)} hours` : y < 2 ? `${fmt(y * 365)} days` : y < 1e4 ? `${fmt(y)} years` : y < 1e6 ? `${fmt(Math.round(y / 1e3))} thousand years` : y < 1e9 ? `${fmt(Math.round(y / 1e6))} million years` : 'longer than the Earth exists'; };
function tiles(s) {
  const { p, THREE } = s, { root, take, on } = own(s);
  root.add(s.ground(0)); take(s.box(8.4, 0.1, 6.6, 'darkwood', { at: [0, 0.05, 0], r: 0.03 }));
  const MAX = 1800, set = take(s.many(new THREE.BoxGeometry(1, 0.5, 1), MAX, 'white', { rough: 0.5 })), blue = s.tone('accent'), red = s.tone('hot'), green = s.tone('good');
  let i = 0, wait = 0, clock = 0, k = 2, rest = 1, done = false, key = '', side = [1, 1, 0.1];
  s.anchor('rest', on(() => [side[0], 0.3, side[1]])); s.anchor('square', on(() => [0, 0.3, 0]));
  s.label('', on(() => false), { plain: true });
  const lay = () => {
    const n = +p.n; k = PRIMES[i]; rest = n % k; done = rest === 0; const rows = Math.ceil(n / k), cell = Math.min(8.0 / Math.max(k, 1), 6.2 / rows, 0.42), flat = rows > k * 1.3; // long thin layouts are turned on their side
    const step = flat ? Math.min(8.0 / rows, 6.2 / k, 0.42) : cell, W = (flat ? rows : k) * step, D = (flat ? k : rows) * step;
    for (let q = 0; q < n; q++) { const row = Math.floor(q / k), col = q % k, a = flat ? row : col, b = flat ? col : row, last = row === rows - 1 && rest !== 0; set.turn(q, -W / 2 + (a + 0.5) * step, 0.1 + step * 0.22, -D / 2 + (b + 0.5) * step, step * 0.86, new THREE.Quaternion()).tint(q, done ? green : last ? red : blue); }
    set.show(n).done(); const r = Math.floor((n - 1) / k), c0 = Math.max(0, (n - 1) % k) / 2; side = flat ? [-W / 2 + (r + 0.5) * step, -D / 2 + (c0 + 0.5) * step] : [-W / 2 + (c0 + 0.5) * step, -D / 2 + (r + 0.5) * step];
  };
  const start = () => { i = 0; wait = 0; lay(); };
  return {
    root, start,
    update(dt) {
      if (key !== p.n) { key = p.n; start(); }
      wait += dt; if (!done && wait > (k < 11 ? 0.3 : 0.75)) { wait = 0; i += 1; lay(); } else if (done && wait > 30) start();
      if ((clock -= dt) < 0) { clock = 0.1; const n = +p.n; s.read('a', `${k}, that makes ${fmt(Math.floor(n / k))} full rows`); s.read('b', done ? `nothing: ${p.n} = ${k} × ${n / k}` : `${rest} ${rest === 1 ? 'tile' : 'tiles'}`); s.read('c', `${i + 1}`); s.read('d', `${p.long} digits: ${howLong(years(p.long))}`); }
    },
    chart(ctx, w, h, c) {
      const X = 104, data = Array.from({ length: 57 }, (_, q) => [q + 4, Math.log10(years(q + 4))]), { mx, my } = plot(ctx, { x: X, y: 12, w: w - X - 24, h: h - 40, c, grid: 3, xmin: 4, xmax: 60, ymin: -18, ymax: 12, series: [{ data, color: c.accent, width: 2.8 }] });
      for (const [y, name] of [[0, 'one year'], [Math.log10(4.5e9), 'age of the Earth'], [-7.5, 'one second']]) { ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(mx(4), my(y)); ctx.lineTo(mx(60), my(y)); ctx.stroke(); ctx.setLineDash([]); label(ctx, name, X - 8, my(y) + 4, { color: c.muted, size: 11, align: 'right' }); }
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.long), my(Math.log10(years(p.long))), 5, 0, TAU); ctx.fill(); for (const d of w < 520 ? [10, 20, 30, 40] : [10, 20, 30, 40, 50]) label(ctx, `${d}`, mx(d), h - 10, { color: c.muted, size: 11, align: 'center' }); label(ctx, 'digits', w - 24, h - 10, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- guessing a password ----------

const SIGNS = { digits: 10, lower: 26, all: 94, words: 7776 };
const RATE = { login: 1, slow: 1.4e5, fast: 1.6e11 }; // tries a second: by hand; against a slow lock-up of the list; against a fast one (one graphics card)
const LISTED = 1e10; // passwords on the lists of common and stolen ones (order of magnitude, chosen)
const WORDS = ['apple', 'river', 'stone', 'cloud', 'tiger', 'lamp', 'violin', 'onion', 'ladder', 'moss', 'kettle', 'harbor', 'pencil', 'comet', 'basil', 'glove', 'walnut', 'signal'];
const time = (sec) => sec < 1 ? 'less than a second' : sec < 90 ? `${fmt(sec)} seconds` : sec < 5400 ? `${fmt(sec / 60)} minutes` : sec < 1.7e5 ? `${fmt(sec / 3600)} hours` : sec < 6.3e7 ? `${fmt(sec / 86400)} days` : sec < 3.156e11 ? `${fmt(sec / 3.156e7)} years` : sec < 3.156e13 ? `${fmt(Math.round(sec / 3.156e10))} thousand years` : sec < 3.156e16 ? `${fmt(Math.round(sec / 3.156e13))} million years` : 'more than a thousand million years';
const big = (n) => n < 1e6 ? fmt(n) : n < 1e9 ? `${fmt(n / 1e6, 1)} million` : ((z) => `about ${Math.round(n / 10 ** z)} with ${z} zeros`)(Math.floor(Math.log10(n) + 0.0223));
/** Seconds until half of all possible passwords have been tried. */
const half = (p) => (p.known ? LISTED : SIGNS[p.kind] ** p.len) / 2 / RATE[p.who];
function guess(s) {
  const { p, THREE } = s, { root, take, on } = own(s), Y = 1.6, R = 0.62;
  root.add(s.ground(0)); take(s.box(7.8, 0.14, 1.9, 'darkwood', { at: [0, 0.6, 0], r: 0.03 })); for (const x of [-3.6, 3.6]) take(s.box(0.14, 0.55, 1.5, 'darkwood', { at: [x, 0.27, 0], r: 0.02 }));
  // Wheels on an axle, one for each sign, painted with the signs they can show.
  const bands = {}; for (const [kind, list] of Object.entries({ digits: [...'0123456789'], lower: [...'abcdefghijklmnopqrstuvwxyz'], all: [...'aB3!xK7?mQ9%tR2&hZ5=cW8+'], words: WORDS })) { const tex = s.paint(kind === 'words' ? 160 : 64, 1024, (ctx, w, h) => { ctx.fillStyle = '#f4efe3'; ctx.fillRect(0, 0, w, h); const step = h / list.length; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `600 ${Math.min(kind === 'words' ? 32 : 46, step * 0.8)}px sans-serif`; list.forEach((q, i) => { ctx.fillStyle = '#d8cfbb'; ctx.fillRect(0, i * step, w, 2); ctx.fillStyle = '#23272e'; ctx.fillText(q, w / 2, (i + 0.5) * step); }); }); bands[kind] = { tex, list }; }
  const WHEELS = 16, wheels = Array.from({ length: WHEELS }, () => { const g = s.group(), faces = {}; for (const k of Object.keys(bands)) { const geo = new THREE.CylinderGeometry(R, R, 1, 40, 1, true); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - uv.getY(i), uv.getX(i)); const m = s.textured(geo, bands[k].tex, { rough: 0.6 }); m.rotation.z = Math.PI / 2; g.add(m); faces[k] = m; } g.faces = faces; g.rim = s.cyl(R * 0.98, 1.04, 'steel', { rot: [0, 0, Math.PI / 2], rough: 0.35, r: 0 }); g.add(g.rim); take(g); return g; });
  const axle = take(s.cyl(0.1, 7.4, 'steel', { rot: [0, 0, Math.PI / 2] }), 0, Y, 0); void axle; for (const x of [-3.7, 3.7]) take(s.box(0.16, 1.3, 0.5, '#3a4049', { at: [x, 1.25, 0], r: 0.03 }));
  take(s.box(7.2, 0.03, 0.03, 'hot', { at: [0, Y + 0.18, R + 0.02], r: 0 })); take(s.box(7.2, 0.03, 0.03, 'hot', { at: [0, Y - 0.18, R + 0.02], r: 0 }));
  // The thief’s machine: a dark box whose lamps flicker with the tries.
  const rack = take(s.group(s.box(1.5, 0.9, 0.7, '#22262d', { at: [0, 0.45, 0], r: 0.03 }), s.box(1.36, 0.2, 0.02, '#3a424e', { at: [0, 0.65, 0.36], r: 0 }), s.box(1.36, 0.2, 0.02, '#3a424e', { at: [0, 0.3, 0.36], r: 0 })), 0, 2.55, -1.3); void rack; take(s.box(1.7, 2.5, 0.6, 'concrete', { at: [0, 1.27, -1.3], r: 0.02 }));
  const lamps = take(s.many('ball', 20, 'good', { r: 0.035, glow: 0.7, cast: false })), greenT = s.tone('good'), offT = s.tone('#4a5058');
  s.label('the thief’s computer', on(() => [0, 3.5, -1.3]), { side: 'top' }); s.anchor('thief', on(() => [0.5, 3.1, -0.9])); s.anchor('wheel', on(() => [last.x, Y + 0.45, R - 0.05])); s.anchor('last', on(() => [last.x, Y, R + 0.05])); s.anchor('first', on(() => [last.first, Y, R + 0.05]));
  const last = { x: 0, first: 0 }; let turn = 0, clock = 0, key = '', tries = 0; void hand;
  return {
    root, start() { turn = 0; tries = 0; },
    update(dt, t) {
      const words = p.kind === 'words', n = words ? Math.min(8, p.len) : p.len, band = bands[p.kind], step = words ? 0.88 : 0.44, size = words ? 0.84 : 0.4, k = `${p.kind}|${n}`; if (k !== key) { key = k; for (const g of wheels) for (const [q, m] of Object.entries(g.faces)) m.visible = q === p.kind; }
      // Drawn slowly: the last wheel makes at most one sign in a quarter of a second, the next one follows after a full turn.
      const pace = p.who === 'login' ? 1 : 4; turn += dt * pace; tries += dt * RATE[p.who]; const L = band.list.length;
      wheels.forEach((g, i) => { g.visible = i < n; if (i >= n) return; const x = (i - (n - 1) / 2) * step; g.position.set(x, Y, 0); g.scale.set(size, 1, 1); const place = n - 1 - i, raw = turn / L ** place, at = place === 0 ? Math.floor(raw) + smooth(raw % 1, 0.6, 1) : Math.floor(raw) + smooth((raw % 1) * L ** Math.min(place, 1), L - 0.4, L) * (L ** (place - 1) > 1 ? 0 : 1); g.rotation.x = ((at + i * 5) / L) * TAU; });
      last.x = ((n - 1) / 2) * step; last.first = -last.x;
      for (let i = 0; i < 20; i++) lamps.at(i, -0.6 + (i % 10) * 0.133, i < 10 ? 3.2 : 2.85, -0.92, 1).tint(i, Math.sin(t * (p.who === 'login' ? 1.2 : 9) + i * 2.1) > 0.1 ? greenT : offT); lamps.show(20).done();
      if ((clock -= dt) < 0) { clock = 0.12; const all = SIGNS[p.kind] ** n, sec = half({ ...p, len: n }); s.read('a', p.known ? 'on the list of the known ones' : big(all)); s.read('b', p.who === 'login' ? '100 times, then the page locks' : `${p.who === 'slow' ? '140 thousand' : '160 thousand million'} a second`); s.read('c', p.who === 'login' ? (p.known ? 'the list is too long for that' : 'never: 100 tries are nothing') : time(sec)); s.read('d', p.who === 'login' ? (p.known ? 'risky: the most common are tried first' : all < 1e5 ? 'weak' : 'safe here') : sec < 86400 ? 'lost' : sec < 3.156e9 ? 'not safe for long' : 'safe from guessing'); }
    },
    chart(ctx, w, h, c) {
      const X = w < 520 ? 84 : 126, max = p.kind === 'words' ? 8 : 16, lines = p.kind === 'words' ? [['words', c.accent]] : [['digits', c.muted], ['lower', c.accent], ['all', c.warn]], rate = RATE[p.who === 'login' ? 'fast' : p.who], f = (k, n) => Math.log10(SIGNS[k] ** n / 2 / rate);
      const { mx, my } = plot(ctx, { x: X, y: 12, w: w - X - 24, h: h - 40, c, grid: 3, xmin: 1, xmax: max, ymin: -6, ymax: 22, series: lines.map(([k, color]) => ({ data: Array.from({ length: max * 2 - 1 }, (_, i) => [1 + i / 2, clamp(f(k, 1 + i / 2), -6, 22)]), color, width: k === p.kind ? 3 : 1.8 })) });
      for (const [y, name] of [[0, 'one second'], [7.5, 'one year'], [17.6, 'age of the universe']]) { ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(mx(1), my(y)); ctx.lineTo(mx(max), my(y)); ctx.stroke(); ctx.setLineDash([]); label(ctx, w < 520 && y > 17 ? 'universe' : name, X - 8, my(y) + 4, { color: c.muted, size: 11, align: 'right' }); }
      const n = Math.min(max, p.len), y0 = p.known ? Math.log10(LISTED / 2 / rate) : f(p.kind, n); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(n), my(clamp(y0, -6, 22)), 5.5, 0, TAU); ctx.fill();
      const names = { digits: 'digits', lower: 'small letters', all: 'all signs', words: 'words' }; lines.forEach(([k, color], i) => label(ctx, names[k], X + 10, 24 + i * 15, { color, size: 11 })); for (let i = p.kind === 'words' ? 2 : 4; i < max; i += p.kind === 'words' ? 2 : 4) label(ctx, `${i}`, mx(i), h - 10, { color: c.muted, size: 11, align: 'center' }); label(ctx, 'length', w - 24, h - 10, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
