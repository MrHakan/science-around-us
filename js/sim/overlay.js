// HTML drawn on top of the 3D scene: text tags, note markers and popup memos with a leader line to
// the thing they explain. Everything follows its 3D point; text stays real text (selectable by
// screen readers, sharp at any zoom, coloured by the theme).
import * as THREE from '../vendor/three.js';
import { clamp } from '../kit.js';

const SVG = 'http://www.w3.org/2000/svg';
const NARROW = 560;

export function createOverlay(frame, { lab, calm }) {
  const layer = document.createElement('div');
  layer.className = 'sim-overlay';
  const lines = document.createElementNS(SVG, 'svg');
  lines.setAttribute('class', 'sim-lines');
  lines.setAttribute('aria-hidden', 'true');
  layer.append(lines);
  frame.append(layer);

  let labels = [], spots = [], memos = [], spotsOn = false, openSpot = null, tick = 0;
  const world = new THREE.Vector3(), view = new THREE.Vector3();

  const project = (target, { camera, w, h, resolve }) => {
    const v = resolve(target, world);
    if (!v) return null;
    view.copy(v).applyMatrix4(camera.matrixWorldInverse);
    if (view.z > -camera.near) return null;
    v.project(camera);
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h };
  };

  // ----- text tags -----
  const OFFSET = { center: [-0.5, -0.5, 0, 0], top: [-0.5, -1, 0, -8], bottom: [-0.5, 0, 0, 8], right: [0, -0.5, 10, 0], left: [-1, -0.5, -10, 0] };
  function label(text, target, { side = 'top', tone, size, plain = false, priority = 0, url, field } = {}) {
    const el = document.createElement(url ? 'a' : 'span');
    el.className = url ? 'sim-pin' : `sim-label${plain ? ' bare' : ''}`;
    if (url) el.href = url;
    if (field) el.dataset.field = field;
    if (tone) el.style.setProperty('--tone', `var(--${tone})`);
    if (size) el.style.fontSize = `${Math.max(11, size)}px`;
    el.innerHTML = text;
    layer.append(el);
    const item = {
      el, target, side, priority, on: true, tw: 0, th: 0,
      set(t) { if (el.innerHTML !== t && item.raw !== t) { item.raw = t; el.innerHTML = t; item.tw = 0; } return item; },
      show(v = true) { item.on = Boolean(v); return item; },
      move(t) { item.target = t; return item; },
      remove() { el.remove(); labels = labels.filter((l) => l !== item); },
    };
    labels.push(item);
    labels.sort((a, b) => b.priority - a.priority);
    return item;
  }

  function placeLabels(view3d) {
    const placed = [];
    for (const l of labels) {
      const at = l.on ? project(l.target, view3d) : null;
      const inside = at && at.x > -20 && at.x < view3d.w + 20 && at.y > -10 && at.y < view3d.h + 10;
      if (!inside) { if (!l.hidden) { l.el.style.visibility = 'hidden'; l.hidden = true; } continue; }
      if (!l.tw) { l.tw = l.el.offsetWidth; l.th = l.el.offsetHeight; }
      const [ax, ay, ox, oy] = OFFSET[l.side] || OFFSET.top;
      let x = clamp(at.x + ax * l.tw + ox, 4, Math.max(4, view3d.w - l.tw - 4));
      let y = clamp(at.y + ay * l.th + oy, 4, Math.max(4, view3d.h - l.th - 4));
      // Step aside when two tags would cover each other.
      for (const shift of [0, -1, 1, -2, 2]) {
        const ty = y + shift * (l.th + 2);
        if (ty < 2 || ty + l.th > view3d.h - 2) continue;
        if (!placed.some((q) => x < q.x + q.w && x + l.tw > q.x && ty < q.y + q.h && ty + l.th > q.y)) { y = ty; break; }
      }
      placed.push({ x, y, w: l.tw, h: l.th });
      l.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      if (l.hidden !== false) { l.el.style.visibility = 'visible'; l.hidden = false; }
    }
    return placed;
  }

  // ----- note markers: small buttons on the scene that open one memo -----
  function spot(name, note, target) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'sim-spot';
    el.setAttribute('aria-label', `Note: ${note.title}`);
    el.setAttribute('aria-expanded', 'false');
    el.innerHTML = '<span aria-hidden="true">i</span>';
    const item = { name, el, note, target };
    el.addEventListener('click', () => {
      if (openSpot === item) closeSpot(); else {
        closeSpot();
        openSpot = item;
        el.setAttribute('aria-expanded', 'true');
        showMemos([{ title: note.title, text: note.text, target, close: true }]);
        lab.announce(`${note.title}. ${note.text.replace(/<[^>]+>/g, '')}`);
        if (lab.paused) lab.redraw();
      }
    });
    layer.append(el);
    spots.push(item);
  }
  function closeSpot() {
    if (!openSpot) return;
    openSpot.el.setAttribute('aria-expanded', 'false');
    openSpot = null;
    showMemos([]);
  }
  lab.on(frame, 'keydown', (e) => { if (e.key === 'Escape' && openSpot) { const { el } = openSpot; closeSpot(); el.focus(); } });

  // ----- memos: cards with a line to a point in the scene -----
  function showMemos(list) {
    for (const m of memos) { m.el.remove(); m.line.remove(); m.dot.remove(); }
    frame.classList.toggle('has-memos', list.length > 0);
    memos = list.map((m, i) => {
      const el = document.createElement('div');
      el.className = 'sim-memo';
      el.innerHTML = `${m.title ? `<strong>${m.title}</strong>` : ''}<span>${m.text}</span>`;
      if (m.close) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'sim-memo-close'; b.setAttribute('aria-label', 'Close note'); b.textContent = '×';
        b.addEventListener('click', () => { const s = openSpot; closeSpot(); s?.el.focus(); });
        el.append(b);
      }
      const line = document.createElementNS(SVG, 'path');
      const dot = document.createElementNS(SVG, 'circle');
      dot.setAttribute('r', '4.5');
      lines.append(line, dot);
      layer.append(el);
      const wait = calm || m.close ? 0 : 0.7 + i * 0.7; // let the camera arrive, then one after another
      return { ...m, el, line, dot, wait, age: 0, spot: null, x: 0, y: 0, w: 0, h: 0, shown: false };
    });
  }

  const overlap = (a, b, pad = 6) => Math.max(0, Math.min(a.x + a.w, b.x + b.w + pad) - Math.max(a.x, b.x - pad)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h + pad) - Math.max(a.y, b.y - pad));

  const side = (ax, ay, bx, by, cx, cy) => Math.sign((bx - ax) * (cy - ay) - (by - ay) * (cx - ax));
  const crosses = (ax, ay, bx, by, cx, cy, dx, dy) => side(ax, ay, bx, by, cx, cy) !== side(ax, ay, bx, by, dx, dy) && side(cx, cy, dx, dy, ax, ay) !== side(cx, cy, dx, dy, bx, by);

  let keep = [], kept = []; // pairs of opposite corners in the scene, and the same as boxes on the screen

  /** How bad is this place for the card? Covering another card or an anchor is worst. */
  function costOf(m, at, box, others, { w: W, h: H }, tags) {
    let cost = 0;
    for (const o of others) {
      cost += overlap(box, o) * 0.5;
      cost += overlap(box, { x: o.ax - 10, y: o.ay - 10, w: 20, h: 20 }, 0) * 2;
      if (crosses(at.x, at.y, box.x + m.w / 2, box.y + m.h / 2, o.ax, o.ay, o.x + o.w / 2, o.y + o.h / 2)) cost += 70; // pointer lines
    }
    cost += overlap(box, { x: at.x - 12, y: at.y - 12, w: 24, h: 24 }, 0) * 4;
    for (const t of tags) cost += overlap(box, t, 0) * 0.05;
    // The model usually fills the middle of the stage: keep it visible.
    cost += overlap(box, { x: W * 0.3, y: H * 0.22, w: W * 0.4, h: H * 0.6 }, 0) * 0.0025;
    cost += overlap(box, { x: W - 116, y: H - 46, w: 116, h: 46 }, 0) * 0.03; // the zoom buttons
    for (const k of kept) cost += overlap(box, k, 0) * 0.02; // what the lab wants to stay in sight
    // Prefer the side away from the middle, where the action usually is.
    const dx = box.x + m.w / 2 - at.x, dy = box.y + m.h / 2 - at.y;
    return cost - ((box.x + m.w / 2 - W / 2) * dx > 0 ? 10 : 0) - ((box.y + m.h / 2 - H / 2) * dy > 0 ? 5 : 0);
  }

  const boxAt = (m, x, y, { w: W, h: H }) => ({ x: clamp(x, 8, Math.max(8, W - m.w - 8)), y: clamp(y, 8, Math.max(8, H - m.h - 8)), w: m.w, h: m.h });

  function choose(m, at, others, view3d, tags) {
    let best = null;
    const gap = 46;
    for (const [dx, dy] of [[1, -1], [-1, -1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0, -1], [0, 1]]) {
      for (const k of [1, 2.1, 3.6]) {
        const x = at.x + dx * gap * k + (dx > 0 ? 0 : dx < 0 ? -m.w : -m.w / 2);
        const y = at.y + dy * gap * k + (dy > 0 ? 0 : dy < 0 ? -m.h : -m.h / 2);
        const box = boxAt(m, x, y, view3d);
        const cost = costOf(m, at, box, others, view3d, tags) + (Math.abs(box.x - x) + Math.abs(box.y - y)) * 0.6 + k * 12;
        if (!best || cost < best.cost) best = { cost, dx: box.x - at.x, dy: box.y - at.y };
      }
    }
    return best;
  }

  function placeMemos(view3d, dt, tags) {
    kept = keep.map((k) => k.map((t) => project(t, view3d))).filter(([a, b]) => a && b).map(([a, b]) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) }));
    const narrow = view3d.w < NARROW;
    const done = [];
    memos.forEach((m, i) => {
      m.age += dt;
      const at = project(m.target, view3d);
      if (!at || m.age < m.wait) {
        m.line.style.opacity = m.dot.style.opacity = 0;
        // Its part is out of sight for a moment (a molecule left, a bubble burst): the card stays so it can be read.
        if (m.shown) done.push({ x: m.x, y: m.y, w: m.w, h: m.h, ax: m.x, ay: m.y }); else m.el.style.visibility = 'hidden';
        return;
      }
      if (!m.w) { m.w = m.el.offsetWidth; m.h = m.el.offsetHeight; }
      const ax = clamp(at.x, 6, view3d.w - 6), ay = clamp(at.y, 6, view3d.h - 6);
      let tx, ty;
      if (narrow) { // phones: cards dock to the top and bottom edges
        tx = clamp(ax - m.w / 2, 8, Math.max(8, view3d.w - m.w - 8));
        const top = memos.length > 1 ? i % 2 === 0 : ay > view3d.h / 2;
        ty = top ? 8 : view3d.h - m.h - 8;
      } else {
        if (!m.spot || tick % 45 === 0) {
          // Keep clear of every other card: of where it is going, not of where it still is.
          const others = memos.filter((o) => o !== m && o.shown).map((o) => ({ x: o.tx, y: o.ty, w: o.w, h: o.h, ax: o.ax, ay: o.ay }));
          const c = choose(m, { x: ax, y: ay }, others, view3d, tags);
          // Cards stay where they are unless that place has become clearly worse than the best one.
          const now = m.spot && costOf(m, { x: ax, y: ay }, boxAt(m, ax + m.spot.dx, ay + m.spot.dy, view3d), others, view3d, tags) + 12;
          if (!m.spot || c.cost < now - 60) m.spot = c;
        }
        tx = clamp(ax + m.spot.dx, 8, Math.max(8, view3d.w - m.w - 8));
        ty = clamp(ay + m.spot.dy, 8, Math.max(8, view3d.h - m.h - 8));
      }
      const k = m.shown && !calm ? 0.16 : 1;
      m.x += (tx - m.x) * k; m.y += (ty - m.y) * k;
      m.el.style.left = `${m.x.toFixed(1)}px`; m.el.style.top = `${m.y.toFixed(1)}px`;
      // The line leaves the card at the point nearest the anchor.
      const ex = clamp(ax, m.x + 10, m.x + m.w - 10), ey = clamp(ay, m.y, m.y + m.h);
      const mx = (ax + ex) / 2, my = (ay + ey) / 2 + (Math.abs(ax - ex) > 30 ? -10 : 0);
      m.line.setAttribute('d', `M${ax.toFixed(1)} ${ay.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
      m.dot.setAttribute('cx', ax.toFixed(1)); m.dot.setAttribute('cy', ay.toFixed(1));
      m.line.style.opacity = m.dot.style.opacity = 1;
      if (!m.shown) {
        m.shown = true;
        m.el.style.visibility = 'visible';
        if (!calm) { m.el.classList.add('enter'); m.line.classList.add('enter'); m.dot.classList.add('enter'); }
      }
      Object.assign(m, { ax, ay, tx, ty });
      done.push({ x: m.x, y: m.y, w: m.w, h: m.h, ax, ay });
    });
    return done;
  }

  function placeSpots(view3d, cards) {
    for (const s of spots) {
      const at = spotsOn ? project(s.target, view3d) : null;
      const ok = at && at.x > 10 && at.x < view3d.w - 10 && at.y > 10 && at.y < view3d.h - 10
        && (s === openSpot || !cards.some((c) => at.x > c.x - 6 && at.x < c.x + c.w + 6 && at.y > c.y - 6 && at.y < c.y + c.h + 6));
      s.el.hidden = !ok;
      if (ok) s.el.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) translate(-50%, -50%)`;
    }
  }

  function tools(items) {
    const bar = document.createElement('div');
    bar.className = 'sim-tools';
    for (const t of items) {
      const b = document.createElement('button');
      b.type = 'button'; b.title = t.label; b.setAttribute('aria-label', t.label); b.textContent = t.icon;
      b.addEventListener('click', t.fn);
      bar.append(b);
    }
    frame.append(bar);
  }

  return {
    label, spot, tools,
    keepClear: (a, b) => { keep.push([a, b]); },
    pin: (text, url, target, opts) => label(text, target, { ...opts, url }),
    memos: (list) => { if (openSpot) { openSpot.el.setAttribute('aria-expanded', 'false'); openSpot = null; } showMemos(list); },
    showSpots(on) { spotsOn = on; if (!on) closeSpot(); },
    /** Memos still waiting for their turn to appear. */
    get pending() { return memos.some((m) => !m.shown && m.age <= m.wait + 0.2); },
    get memoCount() { return memos.filter((m) => m.shown).length; },
    update(view3d) {
      tick += 1;
      lines.setAttribute('viewBox', `0 0 ${view3d.w} ${view3d.h}`);
      const tags = placeLabels(view3d);
      const cards = placeMemos(view3d, view3d.dt, tags);
      // Tags under a memo card step back so the card stays readable.
      labels.forEach((l) => { if (l.hidden === false) l.el.classList.toggle('behind', cards.length > 0 && covered(l, cards)); });
      placeSpots(view3d, cards);
    },
    clear() {
      labels.forEach((l) => l.el.remove()); labels = [];
      spots.forEach((s) => s.el.remove()); spots = [];
      openSpot = null; keep = [];
      showMemos([]);
    },
    dispose() { layer.remove(); },
  };

  function covered(l, cards) {
    const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(l.el.style.transform);
    if (!m) return false;
    const box = { x: Number(m[1]), y: Number(m[2]), w: l.tw, h: l.th };
    return cards.some((c) => overlap(box, c, 0) > 0);
  }
}
