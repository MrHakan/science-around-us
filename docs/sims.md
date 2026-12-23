# Writing a 3D simulation and its question stories

Every idea has three files with the same name:

| File | Holds |
|---|---|
| `js/topics/<id>.js` | the text of the idea's page ([topic-modules.md](topic-modules.md)) |
| `js/sims/<id>.js` | the 3D model: parameters, camera views, notes and `build(s)` |
| `js/stories/<id>.js` | the everyday questions this model answers, step by step |

The engine (`js/sim/`) turns a simulation's description into the lab's sliders, the notes on the scene and
the stage for the stories. A simulation therefore never touches the DOM: it declares things, and models them.

**Reference examples, read them first:** `js/sims/atoms.js` (particles on the CPU, several scenes in one lab),
`js/sims/pressure-buoyancy.js` (forces, water, a cut-away, dragging), `js/sims/galaxies.js` (GPU particles, night
mood, chart), and their stories in `js/stories/`.

## What makes a good one

1. **It is a model, not a cartoon.** Positions and numbers come from the real law (integrate the motion, solve
   the balance, evaluate the formula), with real constants. If something is exaggerated or simplified, the memo,
   caption or the page's "What the lab leaves out" says so.
2. **It shows the cause.** The reader sees the hidden mechanism: the arrow, the particles, the cut-away, the field,
   the two effects side by side. Not only the result.
3. **It answers its questions.** Read the questions first, then design the scenes so that every step of every
   story is *visible*. Most labs have 2–4 scenes behind one `mode` choice ("Show").
4. **It looks like the rest.** Small matte museum models on paper. Use the shape and prop helpers and palette
   names; no neon, no textures from the web, no text painted into the scene.
5. **It works at the first glance.** The starting state already moves and shows the main idea.

## The simulation file

```js
import { fmt, clamp } from '../kit.js';
import { person, water } from '../sim/props.js';

export default {
  id: 'my-idea',
  label: 'What is on screen, for screen readers (25–160 characters)',
  mood: 'paper',        // paper | sky | sea | night | warm | body  (backdrop; default paper)
  heavy: true,          // only for models with a costly shader on every pixel: slow devices then draw them coarser
  shadow: 6,            // half-size of the area with shadows; 0 = none (space scenes)
  camera: { under: false, zoom: [0.45, 2.2] },   // under: may look from below the ground
  views: {              // named camera positions; home is required
    home: { from: [5, 4, 10], at: [0, 1.5, 0] },          // optional fov (default 32)
    pump: { from: [4, 3, 8], at: [0, 2, 0], tall: true }, // tall: a tall subject; stays large on phones
  },
  params: {             // become controls AND can be set by stories
    // `view`: where the camera goes when the reader picks this option (a view named like the value is found by itself)
    mode: { label: 'Show', value: 'a', options: [{ value: 'a', label: 'One', view: 'home' }, { value: 'b', label: 'Two', view: 'pump' }] },
    speed: { label: 'Speed', min: 0, max: 30, step: 1, value: 10, unit: 'm/s', digits: 0, when: (p) => p.mode === 'a' },
    arrows: { label: 'Show forces', value: true },
  },
  actions: { drop: { label: 'Drop it', primary: true }, reset: 'Reset' },   // buttons
  readouts: { v: 'Speed', e: { a: 'Energy', b: 'Heat' } },                  // live numbers: s.read('v', '3 m/s'). A label must fit
                                                                            // every view: give one text for each value of `mode` where it does not
  notes: {              // the "i" markers in the lab; the key is an anchor name
    ball: { title: 'The ball', text: 'At most 32 words.' },
  },
  anchors: ['tip', 'floor'],     // further places that story memos point at
  chart: { height: 140, label: 'Speed against time' },   // optional 2D strip under the scene
  caption: 'Optional line under the scene.',

  build(s) {
    const { p } = s;                       // p: current parameter values (read-only)
    const ball = s.add(s.ball(0.3, 'accent'), 0, 2, 0);
    s.ground();
    s.anchor('ball', ball);                // Object3D, [x,y,z], Vector3, or a function returning one
    s.anchor('tip', () => p.mode === 'a' && [ball.position.x, 0, 0]);   // false = hidden now
    return {
      on: { mode(v) { /* called at the start and after every change */ } },
      act: { drop() { /* … */ }, reset() { /* … */ } },
      update(dt, t) { /* every frame: dt in seconds (≤ 0.05), already scaled by the story's speed */ },
      chart(ctx, w, h, c) { /* draw with 2D canvas calls; c = theme colours */ },
      dispose() { /* only for things the engine cannot know about */ },
    };
  },
};
```

Rules of the road

- Changing the theme rebuilds the scene with the same parameters, so build everything from `p`.
- Stories jump around: `on` handlers and actions must work in any order, and every action must bring its scene
  into a defined state (an action that needs another mode sets it: `s.set('mode', 'b')`).
- Several scenes in one lab: give each its own group (`const root = s.add(s.group())`, add children to `root`),
  switch `root.visible` in `on.mode`, and hide anchors/labels with `root.visible && …`. Objects made with `s.many`,
  `s.arrow`, `s.rope`, `s.surface` and `s.particles` are put into the scene directly: re-parent them with
  `root.add(m.mesh)`, `root.add(arrow)`, `root.add(rope.bodies.mesh, rope.joints.mesh)`, `root.add(surface)`.
- Every scene has at least one note ("i" marker) of its own, and an option `view` that frames it.
- At most five controls visible at once (`when` hides the others), at most six buttons.
- Use a scene about 6–10 units wide. Set the camera so the subject fills about two thirds of the frame; memos need
  some room. y is up; the camera usually looks from +z.
- Units: say what one scene unit means in a comment when it is a real length. Readouts use `fmt(value, digits)`.
- Seeded randomness only: `const rand = s.rng(7)`; `rand()`, `rand.range(a, b)`, `rand.int(a, b)`, `rand.gauss()`,
  `rand.pick(list)`.
- Budget: 60 frames per second on an ordinary laptop. Under about 300 separate meshes (use `s.many` for crowds), under about
  4 ms of JavaScript per frame, no allocation-heavy loops. Update charts and readouts about ten times a second.
- `s.low` is true on slow machines and in tests: use fewer particles then.
- `s.calm` is true when the reader wants reduced motion: skip camera shakes and flashes.
- No flashing faster than three times a second, ever.

### Helpers on `s`

**Shapes** (all return a mesh that is not in the scene yet; add with `s.add(obj, x, y, z)` or `group.add`). The last argument is
always `{ at: [x,y,z], rot: [x,y,z], opacity, rough, metal, glow: 0–1, flat, side: 'double', plain: true (unlit), cast, receive }`.

`s.ball(r, colour)` · `s.box(w, h, d, colour, { r: rounded edge })` · `s.cyl(r, h, colour, { top: r2, open, arc, seg })` · `s.cone(r, h, colour)` ·
`s.capsule(r, h, colour)` · `s.ring(r, tube, colour, { arc })` · `s.disc(r, colour)` · `s.plane(w, d, colour)` · `s.lathe([[radius, y], …], colour, { arc })` ·
`s.extrude([[x, y], …], depth, colour, { bevel })` · `s.tube(points, r, colour, { closed })` · `s.blob(r, colour, { bump, seed, squash, flat, seg })` ·
`s.mesh(geometry, colour)` · `s.group(...children)`

**Sculpting.** Do not stack cylinders where the real thing is one smooth body.

- `s.sculpt(parts, colour, { cell: 0.03, melt: 0.08 })` melts balls and limbs into one skin, like clay. Parts:
  `{ ball: [x, y, z], r: 0.3 }` (`r` may be `[rx, ry, rz]`, with `turn: [x, y, z]`), `{ limb: [[x, y, z], [x, y, z], …], r: [0.12, 0.08] }` (`r` for each
  end, or for every point; `flat` presses it), each with its own `melt`, its own colour `name`, or `cut: true` to scoop material out. `cell` is the grain: small
  models 1/40 of their size, never finer than 1/90. The shape is cached by its recipe, so a recipe holds no random numbers.
- `s.loft(rings, colour, { seg, steps, closed, power })` pulls a skin over rings `{ at: [x, y, z], r: [width, height] }`: hulls, fuselages, horns, trunks, pipes
  that change width.
- `s.box` and `s.cyl` have softly bevelled edges by themselves; `{ r: 0 }` switches that off (tiles that must join without a gap).

**Real materials.** These names bring a photographed surface along, laid on from three sides, so nothing needs a UV map: wood
darkwood planks bark plaster concrete rock soil grass bricks tiles skin. Others only on request, because their names are also used
as plain colours: `{ tex: 'sand' | 'stone' | 'snow' | 'bone' | 'fabric' | 'leather' }` with any colour. `texSize` is the size of one repeat in
scene units (default fits a scene 6–10 wide), `tex: false` switches it off. steel iron copper gold zinc behave like metal, glass water ice get a bright rim.

**Light.** The studio light and the soft shade in corners come from the engine. `shade: 0` in the simulation file switches the soft
shade off: do that for scenes of glowing points or thin lines. The slowest devices, and tests, run without scans, soft edges and shade (`s.low`):
a model must still read well then.

**Colours** are palette names (`js/sim/shapes.js`: white bone black stone steel iron copper gold zinc wood darkwood brick
concrete plaster bricks tiles planks bark glass water deep ice foam sky grass leaf soil sand rock lava skin blood muscle fat nerve red orange yellow green
teal blue violet pink brown grey sun night) or theme roles (accent hot cold good bad warn ink muted faint rule paper panel
physics chemistry biology earth), or any CSS colour. `s.tone(name)` gives a `THREE.Color`. To recolour one object
later, clone its material first: `m.material = m.material.clone()` (materials are shared).

**Crowds:** `const m = s.many('ball' | geometry, count, colour, { r })`, then `m.at(i, x, y, z, scale)`, `m.turn(i, x, y, z, scale, quaternion)`,
`m.tint(i, colour)`, `m.hide(i)`, `m.show(n)`, and `m.done()` once per frame.

**Moving parts:** `s.arrow(colour, { r })` → `.set(from, to)` or `.dir(from, vector, scale)`; `s.rope(max, colour, { r })` → `.set(points)`;
`s.surface(nx, nz, w, d, colour, { paint })` → `.set((x, z) => y, (x, z, y) => colour)`; `s.glow(colour, size, { opacity })` soft halo.

**GPU particles** for thousands of points: `s.particles(count, { size, init, step, colour, sizeNode, opacity, add })`, written in
three.js's TSL (`s.TSL`); see `galaxies.js`. Call `.step(dt)` in `update`. Use them only where numbers matter; under about
600 particles `s.many` is simpler.

**Text and pointers:** `const l = s.label(html, target, { side: 'top'|'right'|'left'|'bottom'|'center', tone: 'hot', plain: true })` with `.set(text)`,
`.show(bool)`, `.move(target)`. Targets work like anchors. Keep labels to 1–3 words, at most about six on screen.
`s.read(key, text)`, `s.announce(text)` (screen readers; only for events), `s.set(param, value)`,
`s.drag(object, { plane: 'xy'|'xz'|'yz'|'view', onMove(vector3), onEnd() })` (always offer the same change through a slider or button for keyboard
users), `s.onClick(object, fn)`.

**Live numbers per view:** the engine keeps what each view (value of `mode`) read last and shows it again when the reader comes back. Numbers read by the
handler of a control that is hidden now (`when`) go to the views that show this control, so no scene writes under another.

**Keep a part in sight:** `s.keepClear(corner, opposite)` with two targets (point or function): memos avoid the area between them, e.g. a screen that the
reader has to look at.

**Ground:** `s.ground(y)` catches shadows on paper (in a lab with several scenes put it into its own group: `root.add(s.ground(0))`, or it covers water
below y in the others); `s.ground(y, { name: 'grass', r: 6 })` is a coloured disc.

**Textures** painted in code: `s.paint(w, h, (ctx, w, h) => …)` with `s.textured(geometry, texture)`.

**Ready-made models** in `js/sim/props.js`, called as `person(s, { h })`. Look at any of them with `npm run props -- "organ(s, 'heart', { cut: 'chambers' })" out:mine`, and
read the comment above each one for its options and methods (`flame.flicker(t)`, `vessel.level(v)`, `globe.at(lat, lon)`, `person.walk(t)`, …).

| Kind | Models |
|---|---|
| People | person (`hairstyle`, `skirt`, `child`, `sleeves`, `.joints`, `.looks`) hand (`.curl`) skeleton skull boneLong |
| Organs, real scans | `organ(s, name or [names], { cut, at, parts, size })` with heart lungs brain kidney eye liver pancreas spleen esophagus stomach smallIntestine largeIntestine urinary bladder larynx knee spinalCord vertebrae uterus lymphNode mouth skull skeleton; `.parts`, `.spot(part)` for anchors, `.open(cut, at)`, `.ready` |
| Animals and plants | dog cat horse cow rabbit frog bird fish butterfly bee tree leaf flower seedling |
| Small life | dna virus bacterium bloodCell chromosome |
| Vehicles | car truck train bicycle ship tanker sailboat submarine plane rocket satellite |
| Buildings, machines, rooms | house tower bridge dam windTurbine crane road lamp table chair bed fridge washingMachine |
| Lab and kitchen | vessel cup pot flame thermometer stand burner gasBottle balloon balance beamBalance weight dynamometer syringe gasSyringe pipette burette funnel petriDish testTubeRack |
| Electricity | battery bulb barMagnet compass coil meter multimeter switchKey resistor led motor transformer speaker phone |
| Optics, motion | lens prism mirror magnifier microscope telescope springCoil pulley gear pendulumBob |
| Sky, matter | sun moon globe (`real`, `clouds`, `air`, `relief`) planet(s, 'mars') starfield (`band`) cloud water molecule(s, 'caffeine') with 46 shapes in `MOLECULES` |

Organs and planets load a file: they fill in a moment after the scene appears, so place anchors with `.spot()` and do not measure them in `build`. Build
missing models inside the simulation file; do not change shared files. Credits for the scans and maps: [credits.md](credits.md).

`s.THREE` is the full three.js namespace (r188, WebGPU build) and `s.TSL` its shading language. Do not use
`ShaderMaterial` or GLSL: they do not work with the WebGPU renderer. Use `*NodeMaterial`s.

## The stories

```js
export default [
  {
    slug: 'why-does-x-happen',              // address: /questions/<slug>/
    q: 'Why does x happen?',                // at most 16 words
    path: ['my-idea', 'energy'],            // 1–4 topic ids, the trail to follow; includes this idea
    answer: 'The short answer in plain words, 15–62 words. It must be correct on its own.',
    steps: [                                // 4–6 is best (3–7 allowed)
      {
        title: 'At most eight words',
        text: 'What you see and why it happens, 10–62 words.',
        view: 'home',                       // camera (optional; stays if left out)
        set: { mode: 'a', speed: 20 },      // parameters; sliders glide there
        act: 'drop',                        // action or list of actions
        speed: 0.5,                         // slow motion (0.3–3)
        ease: 3,                            // seconds the sliders take to glide (default 1.6)
        hold: 12,                           // seconds on this step (default: reading time)
        memos: [{ at: 'ball', title: 'Optional title', text: 'At most 24 words, best under 15.' }],
      },
    ],
    sources: [{ title: '…', by: 'A. Author, B. Author', year: 2019, url: 'https://…' }],   // at least 2, open access
  },
];
```

- **Show, then tell.** Each step changes something the reader can see: a parameter, an action, a closer view. The text says
  what is happening on screen *now*; memos sit on the exact thing they explain, and appear one after another.
- The first step sets `mode` and every parameter the story relies on. Later steps set only what changes.
- Tell it in order: what you see in daily life → look inside → the cause → test it (switch the cause off) →
  what it means elsewhere, or a surprising consequence.
- Plain words for a curious 14-year-old. Short sentences. Say what something is before naming it. Numbers come with a comparison.
  No "simply", "obviously", "fascinating", no hype, no rhetorical questions as filler, no lists of three for rhythm.
- If scientists still disagree, or a popular explanation is wrong, say so in one sentence.
- **Sources** support the claims in the story and must open. Prefer open-access papers (arXiv, PMC, MDPI, author copies) and free
  textbooks (OpenStax), then agencies (NASA, NOAA, WHO, IPCC). Link the landing page (`https://arxiv.org/abs/…`,
  `https://doi.org/…`, `https://pmc.ncbi.nlm.nih.gov/articles/PMC…/`), not the PDF. `by`: up to two names, otherwise "First et al.".

## Traps others fell into

- `ink`, `muted`, `paper` and `panel` swap between light and dark in the dark theme. Use them for signs and pointers. Things that are black or
  white in reality (tyres, phones, carbon atoms, snow) are `black` and `white`.
- `many.turn(i, x, y, z, scale, q)` needs its quaternion. Without a rotation use `many.at`.
- `s.anchor(name)` may be defined once only, outside `update()`. Give each scene its own names; the browser console
  reports doubles.
- `s.glow(colour, size)`: the colour comes first.
- `s.tone()` returns a colour, not a vector. Mix colours with `lerpColors` or `setRGB`.
- A mesh made with `at: [0, h / 2, 0]` and stretched with `scale.y` grows around its middle: set `position.y` as well.
- `s.cyl(r, h, name, { arc: Math.PI, rot: [0, Math.PI / 2, 0], open: true, side: 'double' })` is a half shell that is
  open towards the camera: handy for cut-away trunks, pipes and vessels.
- At 60–100 % of a step the scene must still show what the memo says. Slow the model down (`speed`), or stop it at the
  right moment.
- Dots that are placed on a few fixed spots hide each other. If the reader should compare numbers, spread them out.

## Checking your work

```sh
npm run check -- my-idea            # text, simulation and story rules; takes a second
npm run index                       # after adding or renaming a question
npm run share -- my-idea            # pictures for shared links: the idea and its questions (look at them)
npm run refs -- my-idea             # do the references open, and are the titles right? (needs the network)
npm run look -- my-idea views       # contact sheet of all views  → test-results/look-my-idea.png
npm run look -- my-idea story       # one picture per story step (story:2 = the second story only)
npm run look -- my-idea set:mode=b,speed=20 view:pump wait:3     # one hand-made shot, 3 s into the run
npm run look -- my-idea story:1 phone      # also: dark, webgpu
npm run steps -- my-idea            # the lab’s live numbers in every story step, next to its text: do they agree?
npm run props -- "person(s, { shirt: 'red' })" "s.box(1, 1, 1, 'wood')" out:mine     # any models side by side → test-results/mine.png
```

A shared question shows the first step of its story. If another step says more, name it in `scripts/share-steps.json` (`"slug": 3`) and draw again.

`npm run look` renders at full quality; add `low` for the light version, `dark` for the dark theme.

**Look at the pictures.** For every step ask: is the thing the text talks about in view, large enough and not covered? Does the
memo's line end on it? Does the scene really show the change? Is it right?
