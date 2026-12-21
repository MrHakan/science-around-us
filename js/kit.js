// Lab toolkit shared by every topic's interactive.
// A topic module receives one `lab` object per visit. Everything it creates through `lab`
// (canvases, animation loops, listeners, controls) is torn down automatically when the
// reader leaves the page, so modules never need their own cleanup code.

const reduceMotionQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
export const prefersReducedMotion = () => Boolean(reduceMotionQuery?.matches);

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const TAU = Math.PI * 2;

/** Small deterministic PRNG (mulberry32) so a lab looks the same on every visit. */
export function rng(seed = 1) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (a, b) => a + (b - a) * next();
  next.int = (a, b) => Math.floor(a + (b - a + 1) * next());
  next.gauss = () => {
    let u = 0, v = 0;
    while (u === 0) u = next();
    while (v === 0) v = next();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
  };
  next.pick = (list) => list[Math.floor(next() * list.length)];
  return next;
}

/** Current theme colours, read from CSS custom properties. */
export function colors(field, el = document.documentElement) {
  const style = getComputedStyle(el);
  const v = (name) => style.getPropertyValue(name).trim();
  const accent = field ? v(`--${field}`) : v('--ink');
  return {
    paper: v('--paper'), panel: v('--panel'), ink: v('--ink'), muted: v('--muted'), faint: v('--faint'), rule: v('--rule'),
    accent, physics: v('--physics'), chemistry: v('--chemistry'), biology: v('--biology'), earth: v('--earth'),
    hot: v('--hot'), cold: v('--cold'), good: v('--good'), bad: v('--bad'), warn: v('--warn'),
    dark: document.documentElement.dataset.theme === 'dark' || Boolean(el.classList?.contains('on-dark')),
  };
}

/** Formats a number with a fixed number of digits and a thin space before the unit. */
export function fmt(value, digits = 0, unit = '') {
  const text = Number.isFinite(value) ? value.toFixed(digits) : '—';
  return unit ? `${text}\u2009${unit}` : text;
}

/** Wavelength in nm (380–780) to an approximate sRGB colour string. */
export function wavelengthToRGB(nm, alpha = 1) {
  let r = 0, g = 0, b = 0;
  if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
  else if (nm <= 780) { r = 1; }
  let f = 0;
  if (nm >= 380 && nm < 420) f = 0.3 + 0.7 * (nm - 380) / 40;
  else if (nm >= 420 && nm <= 700) f = 1;
  else if (nm > 700 && nm <= 780) f = 0.3 + 0.7 * (780 - nm) / 80;
  const c = (x) => Math.round(255 * Math.pow(x * f, 0.8));
  return `rgba(${c(r)},${c(g)},${c(b)},${alpha})`;
}

/** Draws an arrow from (x1,y1) to (x2,y2). */
export function arrow(ctx, x1, y1, x2, y2, { color, width = 2, head = 8 } = {}) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 0.5) return;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = Math.min(head, len * 0.6);
  ctx.save();
  if (color) { ctx.strokeStyle = color; ctx.fillStyle = color; }
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * h * 0.7, y2 - Math.sin(a) * h * 0.7); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(a - 0.45) * h, y2 - Math.sin(a - 0.45) * h);
  ctx.lineTo(x2 - Math.cos(a + 0.45) * h, y2 - Math.sin(a + 0.45) * h);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

const fontCache = {};
/** The CSS font stack behind --font-ui / --font-mono / --font-serif, usable in ctx.font. */
export function fontFamily(kind = 'ui') {
  if (!fontCache[kind]) {
    fontCache[kind] = getComputedStyle(document.documentElement).getPropertyValue(`--font-${kind}`).trim() || 'sans-serif';
  }
  return fontCache[kind];
}

/** Text helper using the site's fonts. font: 'ui' | 'mono' | 'serif'. */
export function label(ctx, text, x, y, { color, size = 12, align = 'left', baseline = 'alphabetic', weight = 500, font = 'ui' } = {}) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${fontFamily(font)}`;
  if (color) ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/**
 * Line chart. series: [{ data: number[] | [x,y][], color, width, dash }].
 * Draws axes in `rule` colour, optional labels. Returns the mapping functions.
 */
export function plot(ctx, { x, y, w, h, series = [], xmin = 0, xmax, ymin = 0, ymax, xlabel, ylabel, c, grid = 4 }) {
  const pts = series.map((s) => s.data.map((d, i) => (Array.isArray(d) ? d : [i, d])));
  const all = pts.flat();
  const X1 = xmax ?? Math.max(1, ...all.map((p) => p[0]));
  const Y1 = ymax ?? Math.max(1e-9, ...all.map((p) => p[1]));
  const mx = (v) => x + ((v - xmin) / (X1 - xmin || 1)) * w;
  const my = (v) => y + h - ((v - ymin) / (Y1 - ymin || 1)) * h;
  ctx.save();
  ctx.strokeStyle = c?.rule || '#ccc';
  ctx.lineWidth = 1;
  for (let i = 0; i <= grid; i++) {
    const gy = Math.round(y + (h * i) / grid) + 0.5;
    ctx.globalAlpha = i === grid ? 1 : 0.5;
    ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.moveTo(x + 0.5, y); ctx.lineTo(x + 0.5, y + h); ctx.stroke();
  series.forEach((s, k) => {
    const p = pts[k];
    if (!p.length) return;
    ctx.strokeStyle = s.color || c?.ink || '#000';
    ctx.lineWidth = s.width || 2;
    ctx.setLineDash(s.dash || []);
    ctx.beginPath();
    p.forEach(([px, py], i) => (i ? ctx.lineTo(mx(px), my(py)) : ctx.moveTo(mx(px), my(py))));
    ctx.stroke();
  });
  ctx.setLineDash([]);
  if (xlabel) label(ctx, xlabel, x + w, y + h + 14, { color: c?.muted, size: 11, align: 'right' });
  if (ylabel) label(ctx, ylabel, x + 4, y + 11, { color: c?.muted, size: 11 });
  ctx.restore();
  return { mx, my };
}

let uid = 0;
const nextId = (prefix) => `${prefix}-${++uid}`;

/**
 * Creates the per-visit lab. `stage` hosts canvases, `controls` hosts inputs,
 * `field` selects the accent colour.
 */
export function createLab({ stage, controls, field }) {
  const disposers = [];
  const loops = new Set();
  let visible = true;
  let disposed = false;
  // Readers who ask their device for reduced motion get every lab paused at first; one frame is
  // still drawn, and every control change or keyboard move draws another.
  let paused = prefersReducedMotion();
  const redraw = () => { if (paused && !disposed) loops.forEach((l) => l.step(1 / 60)); };

  const onDispose = (fn) => { disposers.push(fn); };
  const on = (target, type, fn, opts) => {
    target.addEventListener(type, fn, opts);
    onDispose(() => target.removeEventListener(type, fn, opts));
  };

  // Pause animation when the lab scrolls out of view or the tab is hidden.
  if (typeof IntersectionObserver === 'function') {
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      loops.forEach((l) => l.sync());
    }, { threshold: 0.01 });
    io.observe(stage);
    onDispose(() => io.disconnect());
  }
  on(document, 'visibilitychange', () => loops.forEach((l) => l.sync()));
  // Clicks and taps handled by a module redraw a paused lab too.
  on(stage, 'pointerup', () => requestAnimationFrame(redraw));

  // Screen readers hear the readouts ("Temperature: 0.8; State: liquid") shortly after the
  // reader changes something, instead of every animation frame.
  const readoutLists = [];
  let sayTimer = 0;
  const sayReadouts = () => {
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => {
      if (disposed) return;
      const text = readoutLists.flatMap((dl) => [...dl.children].map((r) => `${r.children[0].textContent}: ${r.children[1].textContent}`)).join('; ');
      if (text) lab.announce(text);
    }, 900);
  };
  on(controls, 'input', sayReadouts);
  on(controls, 'click', sayReadouts);
  onDispose(() => clearTimeout(sayTimer));

  const lab = {
    stage, controls, field,
    reducedMotion: prefersReducedMotion(),
    onDispose,
    on,
    /** True once the lab has an animation loop (the page then shows a Pause button). */
    get hasMotion() { return loops.size > 0; },
    get paused() { return paused; },
    /** Pause or resume every animation loop in this lab (the page's Pause button). */
    setPaused(v) { paused = Boolean(v); loops.forEach((l) => l.sync()); redraw(); },
    /** Draw one frame of every loop now if the lab is paused (after a change made in code). */
    redraw,
    /** Read a short message to screen-reader users (polite live region). */
    announce(text) { live.textContent = ''; requestAnimationFrame(() => { live.textContent = text; }); },
    colors: () => colors(field),
    rng,

    /** A HiDPI canvas that fills the stage width. onResize(w, h) fires on every size change. */
    canvas({ aspect = 16 / 10, minHeight = 260, maxHeight = 560, label: aria = 'Interactive simulation', host = stage } = {}) {
      const el = document.createElement('canvas');
      el.className = 'lab-canvas';
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', aria);
      host.append(el);
      const ctx = el.getContext('2d');
      const view = { el, ctx, w: 0, h: 0, dpr: 1, onResize: null };
      const fit = () => {
        const w = Math.max(200, Math.round(host.clientWidth || 600));
        const h = Math.round(clamp(w / aspect, minHeight, maxHeight));
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (w === view.w && h === view.h && dpr === view.dpr) return;
        el.width = Math.round(w * dpr); el.height = Math.round(h * dpr);
        el.style.height = `${h}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        Object.assign(view, { w, h, dpr });
        view.onResize?.(w, h);
      };
      view.fit = fit;
      fit();
      if (typeof ResizeObserver === 'function') {
        const ro = new ResizeObserver(() => fit());
        ro.observe(host);
        onDispose(() => ro.disconnect());
      }
      /** Pointer position in CSS pixels relative to the canvas. */
      view.point = (event) => {
        const r = el.getBoundingClientRect();
        return { x: event.clientX - r.left, y: event.clientY - r.top };
      };
      view.clear = () => ctx.clearRect(0, 0, view.w, view.h);
      return view;
    },

    /**
     * requestAnimationFrame loop. fn(dt, t) gets seconds since the last frame (capped at 1/20 s)
     * and total running time. Pauses while off-screen. With reduced motion the loop still runs
     * (labs are user-driven) but modules may check lab.reducedMotion to tone down ambient motion.
     */
    loop(fn, { autostart = true } = {}) {
      let raf = 0, last = 0, t = 0, wanted = autostart;
      const frame = (now) => {
        raf = 0;
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
        last = now; t += dt;
        fn(dt, t);
        if (running()) raf = requestAnimationFrame(frame);
      };
      const running = () => wanted && !paused && visible && !document.hidden && !disposed;
      const handle = {
        get playing() { return wanted; },
        start() { wanted = true; handle.sync(); },
        stop() { wanted = false; handle.sync(); },
        toggle() { wanted ? handle.stop() : handle.start(); return wanted; },
        /** Draw one frame immediately (e.g. after a control change while paused). */
        step(dt = 0) { fn(dt, t); },
        sync() {
          if (running() && !raf) { last = 0; raf = requestAnimationFrame(frame); }
          else if (!running() && raf) { cancelAnimationFrame(raf); raf = 0; }
        },
      };
      loops.add(handle);
      onDispose(() => { if (raf) cancelAnimationFrame(raf); loops.delete(handle); });
      handle.sync();
      if (paused) requestAnimationFrame(() => { if (!disposed) fn(1 / 60, t); }); // paused: show one frame
      return handle;
    },

    /** Range slider with a live value. Returns { el, input, get value(), set value(v) }. */
    slider({ label: text, min = 0, max = 1, step = 0.01, value = min, unit = '', digits, format, onInput, host = controls, hint }) {
      const id = nextId('ctl');
      const wrap = document.createElement('div');
      wrap.className = 'ctl ctl-slider';
      const dp = digits ?? Math.max(0, (String(step).split('.')[1] || '').length);
      const show = (v) => (format ? format(v) : fmt(v, dp, unit));
      wrap.innerHTML = `<div class="ctl-row"><label for="${id}"></label><output for="${id}"></output></div><input id="${id}" type="range">${hint ? '<p class="ctl-hint"></p>' : ''}`;
      wrap.querySelector('label').textContent = text;
      if (hint) wrap.querySelector('.ctl-hint').textContent = hint;
      const input = wrap.querySelector('input');
      const out = wrap.querySelector('output');
      Object.assign(input, { min, max, step, value });
      const sync = () => { out.textContent = show(Number(input.value)); input.style.setProperty('--fill', `${((input.value - min) / (max - min || 1)) * 100}%`); };
      sync();
      input.addEventListener('input', () => { sync(); onInput?.(Number(input.value)); redraw(); });
      host.append(wrap);
      return {
        el: wrap, input,
        get value() { return Number(input.value); },
        set value(v) { input.value = v; sync(); },
        /** Set and fire onInput, as if the reader moved it. */
        set(v) { input.value = v; sync(); onInput?.(Number(input.value)); redraw(); },
      };
    },

    /** Checkbox switch. */
    toggle({ label: text, value = false, onChange, host = controls }) {
      const id = nextId('ctl');
      const wrap = document.createElement('div');
      wrap.className = 'ctl ctl-toggle';
      wrap.innerHTML = `<input id="${id}" type="checkbox" role="switch"><label for="${id}"></label>`;
      wrap.querySelector('label').textContent = text;
      const input = wrap.querySelector('input');
      input.checked = value;
      input.addEventListener('change', () => { onChange?.(input.checked); redraw(); });
      host.append(wrap);
      return { el: wrap, input, get value() { return input.checked; }, set value(v) { input.checked = v; } };
    },

    /** Segmented choice. options: [{ value, label }]. */
    choice({ label: text, options, value = options[0]?.value, onChange, host = controls }) {
      const wrap = document.createElement('div');
      wrap.className = 'ctl ctl-choice';
      const legend = document.createElement('div');
      legend.className = 'ctl-label';
      legend.textContent = text || '';
      if (text) wrap.append(legend);
      const group = document.createElement('div');
      group.className = 'seg';
      group.setAttribute('role', 'radiogroup');
      if (text) group.setAttribute('aria-label', text);
      let current = value;
      const buttons = options.map((o) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'seg-btn';
        b.textContent = o.label;
        b.dataset.value = String(o.value);
        b.setAttribute('role', 'radio');
        b.addEventListener('click', () => { api.value = o.value; onChange?.(o.value); redraw(); });
        group.append(b);
        return b;
      });
      wrap.append(group);
      host.append(wrap);
      const api = {
        el: wrap,
        get value() { return current; },
        set value(v) {
          current = v;
          buttons.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.value === String(v))));
        },
      };
      api.value = value;
      return api;
    },

    /** Row of buttons. items: [{ label, onClick, kind: 'primary' | undefined }]. */
    buttons(items, { host = controls } = {}) {
      const wrap = document.createElement('div');
      wrap.className = 'ctl ctl-buttons';
      const els = items.map((item) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `btn${item.kind === 'primary' ? ' btn-primary' : ''}`;
        b.textContent = item.label;
        b.addEventListener('click', () => { item.onClick?.(b); redraw(); });
        wrap.append(b);
        return b;
      });
      host.append(wrap);
      return els;
    },

    /** Read-only values. items: [{ key, label }]. Returns set(key, text). */
    readouts(items, { host = controls } = {}) {
      const dl = document.createElement('dl');
      dl.className = 'readouts';
      const map = {};
      for (const item of items) {
        const row = document.createElement('div');
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = item.label;
        dd.textContent = '—';
        row.append(dt, dd);
        dl.append(row);
        map[item.key] = dd;
      }
      host.append(dl);
      readoutLists.push(dl);
      return { el: dl, set(key, text) { if (map[key] && map[key].textContent !== text) map[key].textContent = text; } };
    },

    /** A short caption under the stage, e.g. a legend or a live status line. */
    caption(text = '', { host = stage } = {}) {
      const p = document.createElement('p');
      p.className = 'lab-caption';
      p.textContent = text;
      host.append(p);
      return { el: p, set(t) { if (p.textContent !== t) p.textContent = t; }, html(h) { p.innerHTML = h; } };
    },

    /** Arbitrary element appended to the stage (for SVG or HTML-based labs). */
    element(tag = 'div', className = '', { host = stage } = {}) {
      const el = document.createElement(tag);
      if (className) el.className = className;
      host.append(el);
      return el;
    },

    /**
     * Pointer dragging on a canvas view. hit(x, y) returns the grabbed item or null;
     * move(item, x, y) updates it; end(item) is optional. Works with mouse, pen and touch.
     * keys() makes the same drags work from the keyboard: it returns the draggable items as
     * [{ item, x, y, label }] with their current canvas position (CSS px). The canvas becomes
     * focusable; arrow keys call move(item, x ± 4, y ± 4) (Shift: 20 px) without a hit() first,
     * and N picks the next item. A ring marks the selected item.
     */
    drag(view, { hit, move, end, cursor = 'grab', keys }) {
      let item = null, pointerId = null;
      const el = view.el;
      el.style.touchAction = 'none';
      on(el, 'pointerdown', (e) => {
        const p = view.point(e);
        item = hit(p.x, p.y);
        if (item == null) return;
        pointerId = e.pointerId;
        el.setPointerCapture(e.pointerId);
        el.style.cursor = 'grabbing';
        move(item, p.x, p.y, e);
        redraw();
        e.preventDefault();
      });
      on(el, 'pointermove', (e) => {
        const p = view.point(e);
        if (item != null && e.pointerId === pointerId) { move(item, p.x, p.y, e); redraw(); return; }
        el.style.cursor = hit(p.x, p.y) != null ? cursor : '';
      });
      const release = (e) => {
        if (item == null || e.pointerId !== pointerId) return;
        end?.(item);
        item = null; pointerId = null;
        el.style.cursor = '';
      };
      on(el, 'pointerup', release);
      on(el, 'pointercancel', release);
      el.dataset.drag = keys ? 'keys' : 'pointer';
      if (keys) keyboardDrag(view, { move, end, keys });
    },

    dispose() {
      if (disposed) return;
      live.remove();
      disposed = true;
      loops.forEach((l) => l.sync());
      while (disposers.length) {
        try { disposers.pop()(); } catch (err) { console.error(err); }
      }
    },
  };
  const live = document.createElement('p');
  live.className = 'visually-hidden';
  live.setAttribute('aria-live', 'polite');
  stage.after(live);

  function keyboardDrag(view, { move, end, keys }) {
    const el = view.el;
    const host = el.parentElement;
    el.tabIndex = 0;
    el.setAttribute('aria-label', `${el.getAttribute('aria-label') || 'Interactive simulation'}. Keyboard: arrow keys move the selected item (hold Shift for bigger steps); N selects the next item.`);
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const ring = document.createElement('div');
    ring.className = 'drag-ring';
    ring.hidden = true;
    host.append(ring);
    onDispose(() => ring.remove());
    let sel = 0;
    const current = () => { const list = keys() || []; if (!list.length) return null; sel %= list.length; return list[sel]; };
    const place = (say) => {
      const k = current();
      ring.hidden = !k || document.activeElement !== el;
      if (!k) return;
      ring.style.left = `${el.offsetLeft + k.x}px`;
      ring.style.top = `${el.offsetTop + k.y}px`;
      if (say) lab.announce(`Selected: ${k.label}`);
    };
    on(el, 'focus', () => place(true));
    on(el, 'blur', () => { ring.hidden = true; });
    on(el, 'keydown', (e) => {
      const step = e.shiftKey ? 20 : 4;
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (d) {
        const k = current();
        if (!k) return;
        e.preventDefault();
        move(k.item, clamp(k.x + d[0], 0, view.w), clamp(k.y + d[1], 0, view.h), e);
        end?.(k.item);
        redraw();
        sayReadouts();
        requestAnimationFrame(() => place(false));
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        sel += 1;
        place(true);
      }
    });
  }

  return lab;
}
