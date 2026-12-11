# Around Us — the science of everything around you

An interactive field guide to the ideas from physics, chemistry, biology and Earth science that explain
most of what you see in a day: why things fall, float, cool, burn, rust, glow, grow, get sick and get
better — and why there are seasons, tides, rain and earthquakes. Every idea has its own page with a
hands-on lab, written for readers with no science background.

**Live site:** https://mrhakan.github.io/science-around-us/

## What is inside

- **67 ideas** in four fields — physics (24), chemistry (15), biology (17), Earth & space (11) — chosen by comparing the main
  "big ideas of science" frameworks (Harlen's *Big Ideas of Science Education*, the NGSS core ideas,
  Atkins' *Galileo's Finger*, the AP course frameworks, Project 2061 and Feynman). The research and the brief
  for every page are in [`docs/curriculum.md`](docs/curriculum.md).
- **Start with the basics**: 18 foundation ideas in an order where each needs only the ones before it.
- **Science at sea**: a 9-step path from buoyancy and ship stability to tides, waves, currents and navigation.
- **Plain words first**: every page opens with three plain sentences, then the lab, then a short
  explanation. Technical words explain themselves on hover or tap; history, formulas and the fine print sit
  in a folded "Go deeper" box.
- **A lab on every page**: a small, honest simulation (particles, orbits, circuits, cells, populations…)
  with controls and live readouts, plus "Try this" prompts.
- **Guess first, then check yourself**: a prediction before each lab and three short questions after each
  page, with wrong answers built from real misconceptions. Finished quizzes come back for review after a day,
  a week and a month. Answers stay in the browser; there are no accounts and no tracking.
- **Usable without a mouse**: every draggable lab has arrow-key controls, readouts are announced to screen
  readers, moving labs have a Pause button and start paused for reduced-motion users.
- **Everyday questions** that lead into the ideas ("Why does a steel ship float?", "Why is the sky blue?").
- **A concept map** showing how the ideas connect, search (`/`), dark mode and per-device progress.
- **A real address for every page** (`/science-around-us/atoms/`), each pre-built with its title, description,
  link-preview image and full text, plus a sitemap — so search engines and link previews see the content.

## Run locally

Plain HTML, CSS and JavaScript modules; the local server builds each page on the fly.

```sh
npm run serve          # http://127.0.0.1:8080/science-around-us/
npm run build          # the deployable site in _site/ (one HTML page per address, sitemap, 404)
SITE_DIR=_site npm run serve   # preview the built site exactly as GitHub Pages serves it
```

## Tests

```sh
npm test                                     # catalogue, topic-module and pre-built page checks (Node ≥ 22)
npm ci --ignore-scripts && npx playwright install chromium
npm run test:browser                         # opens every page and drives every lab
npm run test:browser -- atoms energy         # a subset
SHARD=1/2 npm run test:browser              # every second lab (CI runs 1/2 and 2/2 side by side)
```

CI builds the site and runs both (the browser test against the built site) on every push and pull request;
pushes to `main` deploy to GitHub Pages.

## Project layout

| Path | What |
|---|---|
| `index.html`, `css/style.css` | page shell and design |
| `js/app.js` | router, home/field/topic pages, search, theme |
| `js/nav.js` | page addresses (History API; old `#/` links are redirected) |
| `js/learn.js` | "Guess first", "Check yourself" and spaced review (localStorage) |
| `js/topics.js` | the catalogue: topics, everyday questions, suggested path |
| `js/kit.js` | lab toolkit shared by every topic (canvas, loop, controls, drawing helpers) |
| `js/graph.js` | home-page concept map |
| `js/topics/<id>.js` | one module per idea: text + lab ([how to write one](docs/topic-modules.md)) |
| `js/data/elements.js` | 118 elements from PubChem |
| `scripts/site.mjs` | builds the pre-rendered pages, `sitemap.xml`, `robots.txt` and `404.html` |
| `og.png` | link-preview image |
| `tests/` | Node checks, Playwright browser test, local server |

## Credits

Element data: [PubChem periodic table](https://pubchem.ncbi.nlm.nih.gov/periodic-table/) (NCBI, public domain).
Further reading links point to the free [OpenStax](https://openstax.org/) textbooks.

Code and text: MIT licence. Maintainer: [@MrHakan](https://github.com/MrHakan).
