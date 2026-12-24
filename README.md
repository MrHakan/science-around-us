# Around Us — the science of everything around you

An interactive field guide to the ideas from physics, chemistry, biology and Earth science that explain
most of what you see in a day. Ask an everyday question and a 3D model shows you the cause, step by step, with
notes that pop up beside the thing they explain. Then take the model over and try it yourself.

**Live site:** https://mrhakan.github.io/science-around-us/

## What is inside

- **411 everyday questions**, each with its own address and a short animated explanation on a 3D model: the camera moves,
  the model changes, memos appear on the spot, and every answer lists its sources. Play, pause, step back or have it read aloud.
- **170 ideas** in four fields — physics (61), chemistry (31), biology (45), Earth & space (33) — chosen by comparing the main
  "big ideas of science" frameworks (Harlen's *Big Ideas of Science Education*, the NGSS core ideas,
  Atkins' *Galileo's Finger*, the AP course frameworks, Project 2061 and Feynman). The research and the brief
  for the pages are in [`docs/curriculum.md`](docs/curriculum.md).
- **A 3D lab on every page**: 170 models built with three.js on WebGPU (WebGL 2 where WebGPU is missing), with controls, live
  readouts and "i" notes. They compute what they show: particles, orbits, circuits, cells, waves, populations.
- **Real things to look at**: organs and bones from open anatomy atlases that can be cut open, planets from NASA maps, scanned wood,
  stone and soil, and about 100 shared models of people, animals, houses, ships, machines and lab glass.
- **Find your chapter**: a page that leads from the chapters of the free OpenStax textbooks and the official science programmes of
  Türkiye to the models that show them.
- **More than 1,700 references**, most of them open access, collected on one Sources page.
- **A small island on the home page** whose signs lead to questions.
- **Start with the basics**: 18 foundation ideas in an order where each needs only the ones before it.
- **Science at sea**: a 16-step path from buoyancy, loading and propellers to anchors, canals, tides, fog, navigation and radar.
- **Plain words first**: every page opens with three plain sentences, then the lab, then a short
  explanation. Technical words explain themselves on hover or tap; history, formulas and the fine print sit
  in a folded "Go deeper" box.
- **Guess first, then check yourself**: a prediction before each lab and three short questions after each
  page, with wrong answers built from real misconceptions. Finished quizzes come back for review after a day,
  a week and a month. Answers stay in the browser; there are no accounts and no tracking.
- **Usable without a mouse**: the camera turns with the arrow keys, everything you can drag also has a slider or button,
  steps and readouts are announced to screen readers, and moving models start paused for reduced-motion users. Without
  JavaScript or 3D, every page still has its full text.
- **A concept map** showing how the ideas connect, search (`/`), dark mode and per-device progress.
- **A real address for every page** (`/science-around-us/atoms/`), each pre-built with its title, description,
  link-preview image and full text, plus a sitemap — so search engines and link previews see the content.

## Run locally

Plain HTML, CSS and JavaScript modules, no framework and no CDN; the local server builds each page on the fly.

```sh
npm run serve          # http://127.0.0.1:8080/science-around-us/
npm run build          # the deployable site in _site/ (one HTML page per address, sitemap, 404)
SITE_DIR=_site npm run serve   # preview the built site exactly as GitHub Pages serves it
```

## Working on it

```sh
npm run look -- atoms          # contact sheet of a model's views and story steps → test-results/look-atoms.png
npm run props -- "organ(s, 'heart')" car    # any shared models side by side → test-results/props.png
npm run check -- atoms         # rules for one idea's text, model and stories
npm run index                  # after adding or renaming a question or a source
npm run share -- new           # draws the picture for shared links of every new idea and question → share/
npm run vendor                 # rebuild js/vendor/ (only when three.js is updated; needs npm ci)
```

The guides: [`docs/sims.md`](docs/sims.md) for 3D models and question stories, [`docs/topic-modules.md`](docs/topic-modules.md)
for the texts, [`docs/overhaul.md`](docs/overhaul.md) for the design decisions, libraries and sources.
[`docs/facts/`](docs/facts) lists the claims that were checked, idea by idea, and what each of them rests on.

## Tests

```sh
npm test                                     # content rules for every idea, indexes and pre-built pages (Node ≥ 22)
npm ci --ignore-scripts && npx playwright install chromium
npm run test:browser                         # opens every page, drives every lab, plays every story
npm run test:browser -- atoms energy         # a subset
PART=labs SHARD=1/4 npm run test:browser     # one part, one quarter
```

CI builds the site and runs both (the browser test against the built site) on every push and pull request;
pushes to `main` deploy to GitHub Pages.

## Project layout

| Path | What |
|---|---|
| `index.html`, `css/style.css` | page shell and design |
| `js/app.js` | router, pages, search, theme |
| `js/nav.js` | page addresses (History API; old `#/` links are redirected) |
| `js/topics.js` | the catalogue: ideas, keywords, links between them, suggested paths |
| `js/topics/<id>.js` | the text of one idea |
| `js/sims/<id>.js` | its 3D model |
| `js/stories/<id>.js` | the questions that model answers |
| `js/textbooks.js` | from textbook chapters to ideas |
| `js/questions.js`, `js/sources.js` | indexes written by `npm run index` |
| `js/sim/` | the 3D engine: stage and camera, shapes, ready-made models, labels and memos, story player |
| `share/` | the picture of each idea and question that shows when somebody shares its link |
| `assets/` | surface scans, planet maps, organ meshes ([credits](docs/credits.md)) |
| `js/kit.js` | controls, readouts, animation clock, 2D chart helpers |
| `js/learn.js` | "Guess first", "Check yourself" and spaced review (localStorage) |
| `js/graph.js` | home-page concept map |
| `js/vendor/` | three.js bundle and coastlines (made by `scripts/vendor.mjs`) |
| `js/data/elements.js` | 118 elements from PubChem |
| `scripts/site.mjs` | builds the pre-rendered pages, `sitemap.xml`, `robots.txt` and `404.html` |
| `tests/` | content rules, Node checks, Playwright browser test, local server |

## Credits

3D engine: [three.js](https://threejs.org/) (MIT, [licence](js/vendor/three.LICENSE.txt)). Coastlines:
[Natural Earth](https://www.naturalearthdata.com/) through [world-atlas](https://github.com/topojson/world-atlas). The data sets inside single models (plate edges, earthquakes, protein
sequences, ozone, ice cores) keep their own terms; they are listed in [docs/overhaul.md](docs/overhaul.md) and credited on the
About page.
Organs and bones: [Human Reference Atlas](https://humanatlas.io/3d-reference-library) (HuBMAP) and [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)
(© The Database Center for Life Science), both CC BY 4.0. Planets: NASA, NOAA and [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0).
Surface scans: [Poly Haven](https://polyhaven.com/) (CC0). Every file with its makers: [docs/credits.md](docs/credits.md).
Element data: [PubChem periodic table](https://pubchem.ncbi.nlm.nih.gov/periodic-table/) (NCBI, public domain).
References are listed on the site's [Sources](https://mrhakan.github.io/science-around-us/sources/) page.

Code and text: MIT licence. Maintainer: [@MrHakan](https://github.com/MrHakan).
