# The 3D overhaul: plan, sources and libraries

Goal: every idea gets a real 3D model; every everyday question opens an animated explanation on such a model, with
memos that pop up beside the things they explain; and the guide grows from 67 to 100 ideas and from 16 to 235
questions, backed by open-access science. A second round compares the guide with school books, adds 60 ideas (160 ideas, 384 questions)
and rebuilds the 3D objects in high quality.

## Decisions

| Question | Choice | Why |
|---|---|---|
| Renderer | three.js r188 `WebGPURenderer` | One code path for WebGPU, with an automatic WebGL 2 fallback for browsers without it. |
| Shaders and compute | TSL (three.js shading language) | Compiles to WGSL and GLSL, so GPU particles run on both backends. |
| Loading | three.js bundled once with esbuild into `js/vendor/three.js` (about 320 kB compressed) | The site keeps working without a build step, a CDN or tracking. The 3D code loads only on pages with a scene. |
| Structure | A simulation is a *description* (parameters, views, notes) plus `build(s)`; a story is pure data | One model serves the lab, its notes and all its questions. Hundreds of explanations need no extra code. |
| Text on the scene | HTML over the canvas | Sharp at any zoom, readable by screen readers, follows the theme. |
| Look | Small matte museum models on paper | Continues the printed field-guide design; one palette for light and dark. |
| Accessibility | Keyboard camera, pause, reduced motion starts paused, step texts and memos announced, everything readable without JavaScript | The explanation never depends on seeing the animation. |

## Libraries and data that ship with the site

| What | Licence | Use |
|---|---|---|
| [three.js](https://github.com/mrdoob/three.js) r188 | MIT | 3D rendering, WebGPU, TSL |
| [Natural Earth](https://www.naturalearthdata.com/) 1:110m land, through [world-atlas](https://github.com/topojson/world-atlas) | public domain / ISC | coastlines on every globe |
| [PubChem](https://pubchem.ncbi.nlm.nih.gov/) element data | public domain | periodic table |
| [Plate edges](https://github.com/fraxen/tectonicplates) of P. Bird (2003), digital version by H. Ahlenius, Nordpil | ODC-By 1.0 (credited on the About page) | plate tectonics |
| [USGS](https://earthquake.usgs.gov/) earthquake catalogue | public domain | plate tectonics |
| [UniProt](https://www.uniprot.org/) protein sequences | CC BY 4.0 (credited on the About page) | tree of life |
| [NASA Ozone Watch](https://ozonewatch.gsfc.nasa.gov/) | public domain | ozone |
| [Human Reference Atlas](https://humanatlas.io/3d-reference-library) and [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) | CC BY 4.0 (credited on the About page) | 23 organs, bones |
| NASA, NOAA, [Solar System Scope](https://www.solarsystemscope.com/textures/) maps | free with credit / CC BY 4.0 | Earth, Moon, planets |
| [Poly Haven](https://polyhaven.com/) surface scans | CC0 | wood, stone, bricks, soil, fabric |
| LR04 stack (Lisiecki & Raymo 2005), EPICA Dome C ice cores | published data, cited in the stories | ice ages |

Development only: [esbuild](https://esbuild.github.io/) (bundles three.js once, `npm run vendor`),
[topojson-client](https://github.com/topojson/topojson-client), [Playwright](https://playwright.dev/) (browser tests and the
`npm run look` contact sheets).

## Repositories and projects studied

- [three.js examples](https://threejs.org/examples/?q=webgpu): WebGPU compute particles, instancing, TSL materials.
- [PhET Interactive Simulations](https://phet.colorado.edu/) (University of Colorado Boulder): research-based rules for simulations —
  start with something moving, few controls, show the invisible, let readers find the limits.
- [Falstad's applets](https://www.falstad.com/mathphysics.html) and [Ten Minute Physics](https://matthias-research.github.io/pages/tenMinutePhysics/) (Matthias Müller): compact numerical methods.
- [Explorable Explanations](https://explorabl.es/) and [Bartosz Ciechanowski's articles](https://ciechanow.ski/): prose that drives a model step by step.

## Where the science comes from

- Textbooks, free to read: [OpenStax](https://openstax.org/) (University Physics, Chemistry 2e, Biology 2e, Astronomy 2e, Anatomy & Physiology 2e),
  [The Feynman Lectures](https://www.feynmanlectures.caltech.edu/).
- Papers: [arXiv](https://arxiv.org/), [PubMed Central](https://pmc.ncbi.nlm.nih.gov/), open-access journals and author copies, found through the
  [OpenAlex](https://openalex.org/) index with the open-access filter (about 1,600 candidates for 235 questions; the best two to four are cited).
- Agencies: NASA, NOAA, IPCC, WHO.
- Every reference is listed on the site's Sources page, generated from the topic and story files by `npm run index`.

Design choices with evidence behind them: words beside the moving part instead of below it, one step at a time and
under the reader's control (the contiguity, segmenting and signalling principles of multimedia learning, see
[Mayer 2021](https://doi.org/10.1017/9781108894333) and the open review by [Noetel et al. 2022](https://doi.org/10.3102/00346543211052329)); predicting first and recalling later (see [curriculum.md](curriculum.md)).

## The 33 new ideas

- **Physics:** friction, collisions, spin, flight, surface tension, phase changes, engines and fridges, resonance, thin films, semiconductors, chaos
- **Chemistry:** soap, crystals, batteries, cooking, ozone
- **Biology:** gene editing, embryo, muscles, plants, vision, learning, body clock, flocking
- **Earth & space:** solar system, eclipses, atmosphere, storms, lightning, ice ages, aurora, black holes, galaxies

## Second round: school books and better objects

- **Which ideas:** the tables of contents of five OpenStax books (Physics, Chemistry 2e, Biology 2e, Anatomy and Physiology 2e, Astronomy 2e) and the content
  lists of the official programmes of Türkiye (Fen Bilimleri 3–8; Fizik, Kimya, Biyoloji and Coğrafya 9–12) were laid beside the 100 ideas. Chapters without a model became
  the 60 new ideas. `js/textbooks.js` keeps the map; the Textbooks page shows it. No text was taken from any book.
  - **Physics:** motion graphs, projectiles, circular motion, springs, drag, bridges, gas laws, fluid flow, thermal expansion, resistance, capacitors, motors, musical
    sounds, lenses, light as a wave, spectra, photons, medical imaging, nuclear energy, particles
  - **Chemistry:** molecular shapes, recipes (stoichiometry), solubility, titration, electrolysis, metals, organic families, colloids, dyes, clean water, nano
  - **Biology:** breathing, kidneys, skeleton, skin, hearing, smell and taste, hormones, blood, brain, meiosis, photosynthesis, flowers, copying DNA, viruses, populations,
    carbon and nitrogen cycles, animal bodies
  - **Earth & space:** orbits, comets, other worlds, star distances, exoplanets, rivers, glaciers, soil, the inside of the Earth, deep time, winds, clean power
- **Light and materials:** a studio lit by soft boxes (image-based light), ambient occlusion, bevelled edges, scanned surfaces laid on from three sides. Slow
  devices and tests run without them.
- **Shapes:** a sculpting tool (signed distance fields turned into one skin) and lofts replace stacks of cylinders. About 100 shared models, real organs and planets: see
  the table in [sims.md](sims.md) and the [credits](credits.md).

## Order of work

1. Engine, story player, question pages, home island, sources page, checks, `npm run look`.
2. Four reference simulations; the guide in [sims.md](sims.md).
3. All other simulations with their stories, and the texts of the new ideas.
4. Review of every scene and claim, browser tests on both backends, performance, phone layout.
