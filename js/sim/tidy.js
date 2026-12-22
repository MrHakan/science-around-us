// Writing on narrow charts. The charts are laid out for about 700 px; on a phone the same words would run over each
// other and off the edge. Here the words of one picture are collected first, then placed: kept inside the
// strip, moved up or down when two would touch, and axis numbers that are in the way are left out.
const NARROW = 560;
const isNumber = (text) => /^[−–+-]?\d/.test(text) && text.length <= 12;

/** Runs draw() and puts its fillText calls in order afterwards. w, h: size of the chart in CSS pixels. */
export function tidyText(ctx, w, h, draw) {
  if (w >= NARROW) { draw(); return; }
  const base = ctx.getTransform(), words = [], write = ctx.fillText;
  ctx.fillText = (text, x, y) => {
    const t = ctx.getTransform();
    if (t.b || t.c) { write.call(ctx, text, x, y); return; } // turned writing stays where it is
    words.push({ text: String(text), x: (t.a * x + t.e - base.e) / base.a, y: (t.d * y + t.f - base.f) / base.d, font: ctx.font, fill: ctx.fillStyle, alpha: ctx.globalAlpha, align: ctx.textAlign, line: ctx.textBaseline });
  };
  try { draw(); } finally { delete ctx.fillText; }
  const placed = [], hits = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
  ctx.save();
  for (const word of [...words.filter((q) => !isNumber(q.text)), ...words.filter((q) => isNumber(q.text))]) {
    let size = parseFloat(/([\d.]+)px/.exec(word.font)?.[1] || 12);
    ctx.font = word.font;
    let wide = ctx.measureText(word.text).width;
    if (wide > w - 4) { const k = Math.max(0.75, (w - 4) / wide); ctx.font = word.font.replace(/[\d.]+px/, `${size * k}px`); size *= k; wide *= k; }
    const left = word.align === 'center' ? word.x - wide / 2 : word.align === 'right' || word.align === 'end' ? word.x - wide : word.x;
    const l = Math.max(2, Math.min(left, w - 2 - wide));
    const top = word.line === 'middle' ? word.y - size / 2 : word.line === 'top' || word.line === 'hanging' ? word.y : word.line === 'bottom' ? word.y - size : word.y - size * 0.8;
    const box = (dy) => ({ l, r: l + wide, t: top + dy, b: top + dy + size, text: word.text });
    const free = (b) => b.t >= -1 && b.b <= h + 3 && !placed.some((q) => hits(q, b) && !(q.text === b.text && Math.abs(q.l - b.l) < 2 && Math.abs(q.t - b.t) < 2));
    const step = size + 2, dy = free(box(0)) ? 0 : isNumber(word.text) ? null : [-step, step, -2 * step, 2 * step].find((d) => free(box(d))) ?? 0;
    if (dy === null) continue;
    placed.push(box(dy));
    ctx.fillStyle = word.fill; ctx.globalAlpha = word.alpha; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(word.text, l, top + dy + size * 0.8);
  }
  ctx.restore();
}
