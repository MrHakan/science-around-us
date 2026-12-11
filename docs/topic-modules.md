# Writing a topic module

Each idea lives in one file, `js/topics/<id>.js`, whose `<id>`, `field` and `title` match its entry in
`js/topics.js`. The page shell (header, lab frame, article layout, related links, pager) is rendered by
`js/app.js`; a module supplies only content and the lab. `js/topics/atoms.js` is the reference example.

```js
import { clamp, fmt, label, arrow, plot, wavelengthToRGB, TAU } from '../kit.js';
// Only ../kit.js and ../data/*.js may be imported. No network access, no external libraries.

export default {
  id: 'energy',
  title: 'Energy is conserved',        // identical to js/topics.js
  field: 'physics',                     // physics | chemistry | biology | earth
  simple: ['…', '…', '…'],              // exactly 3 "In plain words" points, 6–32 words each
  sections: [                            // 4–7 sections, ≥ 350 words total, bodies are HTML strings
    { title: 'What it is', body: '<p>…</p>' },          // 2–5 main sections: 200–700 words
    // …
    { title: 'How we found out', deeper: true, body: '<p>…</p>' },      // history, maths: folded under "Go deeper"
    { title: 'What the lab leaves out', deeper: true, body: '<p>…</p>' },  // required, always deeper
  ],
  everyday: ['…', '…', '…'],             // 3–5 short sentences (HTML allowed)
  misconception: { wrong: '…', right: '…' },
  relation: { formula: '<i>E</i> = …', meaning: '…' },   // HTML; use <i>, <sub>, <sup>
  tryThis: ['…', '…', '…'],              // 3–5 lab instructions with the expected observation
  sources: [{ title: '…', url: 'https://…' }],          // 2–5, verified URLs (see docs/curriculum.md)
  mount(lab) { /* build the lab, see below */ },
};
```

## Writing for clarity

The reader is a curious teenager or adult with no science background. They should finish the main text
without getting lost. Page order: title and one-line idea, **In plain words** (`simple`), the lab, the main
sections, then a folded **Go deeper** box holding the key relation and every `deeper: true` section.

- **`simple`**: three plain points — what it is, how it works, where you meet it. No formulas, names or dates.
- **Main sections** (not `deeper`): 2–5 sections, 200–700 words in total. Titles are plain statements or
  questions ("Why a steel ship floats"). Start from something the reader has seen or felt, then explain it.
- Short sentences: the main text averages at most 19 words per sentence (aim for 12–16) and no sentence
  runs past 38 words. One new idea per paragraph; paragraphs of 2–4 sentences.
- Define every technical word the first time it appears:
  `<span class="term" data-def="A plain one-sentence definition.">word</span>`. At least three per page;
  definitions of 10–200 characters, no double quotes inside. After that, use the same word every time —
  do not switch between synonyms.
- Numbers come with a comparison the reader can picture ("about the width of a hair"). Say "about".
- No history, formulas or symbols in the main sections; they go into `deeper` sections ("How we found out",
  "The maths", "What the lab leaves out"). Keep each deeper section under about 250 words.
- Avoid: "simply", "obviously", "just", stacked clauses, long parentheses, double negatives, and
  unexplained abbreviations.
- **Try this**: the first step is the easiest possible action. Every step says what to do and what you
  will see, in at most 40 words.
- **Lab**: the default state already shows the main idea without touching anything. Plain-word labels on the
  canvas, units on readouts, a caption saying what is on screen, and no more than about four controls.

`npm test` checks the measurable parts of these rules.

## The `lab` object

Everything created through `lab` is cleaned up automatically when the reader leaves the page.

| Call | Returns / does |
|---|---|
| `lab.canvas({ aspect = 16/10, minHeight = 260, maxHeight = 560, label })` | `{ el, ctx, w, h, point(event), clear(), onResize }` — HiDPI canvas filling the stage; `ctx` is already scaled so draw in CSS pixels; `w`/`h` update on resize and `view.onResize = (w, h) => …` is called. |
| `lab.loop((dt, t) => …)` | rAF loop (dt in seconds, capped at 0.05) that pauses off-screen. Handle has `start() stop() toggle() step() playing`. |
| `lab.slider({ label, min, max, step, value, unit, digits, format, hint, onInput })` | `{ value, set(v) }` — `set` also fires `onInput`. |
| `lab.toggle({ label, value, onChange })` | switch. |
| `lab.choice({ label, options: [{ value, label }], value, onChange })` | segmented buttons. |
| `lab.buttons([{ label, onClick, kind: 'primary' }])` | array of button elements. |
| `lab.readouts([{ key, label }])` | `{ set(key, text) }` — small table of live values. |
| `lab.caption(text)` | `{ set(text), html(h) }` — one line under the stage (legend / what you are looking at). |
| `lab.element(tag, className)` | plain element in the stage, for HTML/SVG-based labs. |
| `lab.drag(view, { hit(x, y) → item|null, move(item, x, y), end(item) })` | pointer dragging (mouse, pen, touch). |
| `lab.on(target, type, fn)` | auto-removed event listener. |
| `lab.colors()` | theme colours: `paper panel ink muted faint rule accent physics chemistry biology earth hot cold good bad warn dark`. Call it inside your draw function each frame so dark mode switches live. |
| `lab.rng(seed)` | seeded random: `rand()`, `rand.range(a, b)`, `rand.int(a, b)`, `rand.gauss()`, `rand.pick(list)`. |
| `lab.reducedMotion` | true if the reader asked for less motion: keep labs usable, avoid ambient decoration. |

Helpers exported by `kit.js`: `clamp lerp TAU fmt(value, digits, unit) label(ctx, text, x, y, { color, size, align, baseline, weight, font: 'ui'|'mono'|'serif' }) arrow(ctx, x1, y1, x2, y2, { color, width, head }) plot(ctx, { x, y, w, h, series: [{ data, color, width, dash }], xmin, xmax, ymin, ymax, xlabel, ylabel, c }) wavelengthToRGB(nm, alpha) fontFamily(kind)`.

## Lab rules

- The lab must be a real model of the idea, honest about units; numbers shown to the reader must be right.
- Draw with theme colours from `lab.colors()` (never hard-code light-only colours); `c.accent` is the field colour.
- Controls go in the side panel (`lab.slider` etc.), not on the canvas. Keep to roughly 2–5 controls plus readouts.
- The lab must respond within a frame to every control and survive every slider at both ends.
- Must work on a phone (360 px wide): canvas text ≥ 11 px, touch-friendly drag targets (≥ 20 px radius).
- No `console.log`, no timers outside `lab.loop`, no global state outside `mount`.
- Keep the module self-contained; aim for 250–600 lines.

## Checks

```sh
npm test                                   # catalogue + module shape (node --test); npm run test:partial skips modules not written yet
npm run test:browser -- <id> [<id>…]     # opens the page, drives every control, checks errors and blank canvases
```

`npm run serve` serves the site at `http://127.0.0.1:8080/science-around-us/`.
