# Around Us — the science of everything around you

An interactive field guide to the ideas from physics, chemistry and biology that explain most of what
you see in a day: why things fall, float, cool, burn, rust, glow, grow, get sick and get better.
Every idea has its own page with a hands-on lab.

**Live site:** https://mrhakan.github.io/science-around-us/

## What is inside

- **34 ideas** in three fields — physics (13), chemistry (10), biology (11) — chosen by comparing the main
  "big ideas of science" frameworks (Harlen's *Big Ideas of Science Education*, the NGSS core ideas,
  Atkins' *Galileo's Finger*, the AP course frameworks, Project 2061 and Feynman). The research and the brief
  for every page are in [`docs/curriculum.md`](docs/curriculum.md).
- **A lab on every page**: a small, honest simulation (particles, orbits, circuits, cells, populations…)
  with controls and live readouts, plus "Try this" prompts.
- **Everyday questions** that lead into the ideas ("Why does a steel ship float?", "Why is the sky blue?").
- **A concept map** showing how the ideas connect, search (`/`), dark mode and per-device progress.

## Run locally

No build step: it is plain HTML, CSS and JavaScript modules.

```sh
npm run serve          # http://127.0.0.1:8080/science-around-us/
```

## Tests

```sh
npm test                                     # catalogue and topic-module checks (Node ≥ 22)
npm ci --ignore-scripts && npx playwright install chromium
npm run test:browser                         # opens every page and drives every lab
npm run test:browser -- atoms energy         # a subset
```

CI runs both on every push and pull request; pushes to `main` deploy to GitHub Pages.

## Project layout

| Path | What |
|---|---|
| `index.html`, `css/style.css` | page shell and design |
| `js/app.js` | router, home/field/topic pages, search, theme |
| `js/topics.js` | the catalogue: topics, everyday questions, suggested path |
| `js/kit.js` | lab toolkit shared by every topic (canvas, loop, controls, drawing helpers) |
| `js/graph.js` | home-page concept map |
| `js/topics/<id>.js` | one module per idea: text + lab ([how to write one](docs/topic-modules.md)) |
| `js/data/elements.js` | 118 elements from PubChem |
| `tests/` | Node checks, Playwright browser test, local server |

## Credits

Element data: [PubChem periodic table](https://pubchem.ncbi.nlm.nih.gov/periodic-table/) (NCBI, public domain).
Further reading links point to the free [OpenStax](https://openstax.org/) textbooks.

Code and text: MIT licence. Maintainer: [@MrHakan](https://github.com/MrHakan).
