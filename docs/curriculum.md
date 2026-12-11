# Curriculum and research notes

This file records why each idea is on the site, what its page must say, and what its lab models.
It is the brief every topic module is written against.

## How the list was chosen

Six well-known attempts to name the core ideas of science were compared, and an idea was kept when
several of them agree on it and it explains something a reader meets in an ordinary day.

| Source | What it contributes |
|---|---|
| Harlen et al., *Principles and Big Ideas of Science Education* (ASE, 2010) — [PDF](https://www.interacademies.org/sites/default/files/publication/principles-and-big-ideas-of-science-education.pdf) | Ten "ideas of science": particles; action at a distance; net force changes motion; energy is conserved but transformed; Earth's processes; our place in the Universe; cells; energy and materials in organisms; genetic information; evolution. |
| NRC *Framework for K-12 Science Education* (2012) and NGSS — [nextgenscience.org](https://www.nextgenscience.org/) | Disciplinary core ideas PS1 Matter and its interactions, PS2 Motion and stability, PS3 Energy, PS4 Waves; LS1 From molecules to organisms, LS2 Ecosystems, LS3 Heredity, LS4 Biological evolution; crosscutting concepts (patterns, cause and effect, scale, systems, energy and matter flows, structure and function, stability and change). |
| Peter Atkins, *Galileo's Finger: The Ten Great Ideas of Science* (OUP, 2003) | Evolution, DNA, energy conservation, entropy, atoms, symmetry, quanta, cosmology, spacetime, arithmetic. |
| Feynman, *Lectures on Physics* Vol. I ch. 1 — [link](https://www.feynmanlectures.caltech.edu/I_01.html) | The atomic hypothesis as the most information-dense sentence in science; "everything that animals do, atoms do". |
| College Board AP frameworks — [Chemistry](https://apcentral.collegeboard.org/media/pdf/ap-chemistry-course-overview.pdf), [Biology](https://apcentral.collegeboard.org/media/pdf/ap-biology-course-overview.pdf) | Chemistry: scale/proportion/quantity, structure and properties, transformations, energy. Biology: evolution, energetics, information storage and transmission, systems interactions. |
| AAAS Project 2061, *Science for All Americans* — [online](https://www.project2061.org/publications/sfaa/online/intro.htm) | The physical setting (structure of matter, energy transformations, motion, forces of nature), the living environment (diversity, heredity, cells, interdependence, flow of matter and energy, evolution), the human organism. |

Where they agree, mapped to pages:

| Idea | Harlen | NGSS | Atkins | AP | Pages |
|---|---|---|---|---|---|
| Matter is particles in motion | 1 | PS1 | atoms | SPQ, SAP | atoms, atomic-structure, periodic-table |
| Forces change motion; fields act at a distance | 2, 3 | PS2 | — | — | forces-motion, gravity, electric-charge, induction |
| Energy is conserved and degrades | 4 | PS3 | energy, entropy | ENE | energy, entropy, reaction-rates, cell-energy |
| Waves and light carry energy and information | 2 | PS4 | quanta | — | waves, light-color, quantum |
| Chemistry rearranges atoms | 1 | PS1.B | — | TRA | bonding, reactions, equilibrium, acids-bases, redox, carbon |
| Life is cellular and runs on energy and matter flows | 7, 8 | LS1, LS2 | — | Energetics, Systems | cells, membranes, enzymes, cell-energy, homeostasis, neurons, ecosystems |
| Genetic information passes between generations | 9 | LS3 | DNA | Information | dna-protein, inheritance |
| Diversity is the result of evolution | 10 | LS4 | evolution | Evolution | evolution, immunity |
| Nuclear processes and spacetime | — | PS1.C | spacetime | — | nuclear, relativity |

| Earth's place in the Universe; Earth's systems | 5, 6 | ESS1, ESS2, ESS3 | cosmology | — | seasons, moon-tides, water-cycle, greenhouse, plate-tectonics, stars, universe |
| Foundations a reader meets every day | 1–4, 7, 8 | PS1–PS4, LS1 | — | SPQ | scale, heat, circuits, magnetism, sound, optics, mixtures, reaction-energy, mole, polymers, microbes, digestion, circulation, cell-division, tree-of-life |

Deliberately left out: symmetry and Gödel (Atkins) as too abstract for a lab; human society and technology chapters.

Seventeen ideas are marked **Basics** (`START_PATH` in `js/topics.js`): the foundation a reader needs before
the rest, in an order where each needs only the ones before it.

## Page brief (applies to every topic)

- **Big idea**: the `short` line in `js/topics.js`; one sentence, plain words.
- **Sections** (4–7, ≥ 350 words in total, plain HTML): what it is; how it works; how we know (history or
  evidence); where you meet it; what the lab leaves out (required — say what the model simplifies).
- **Everyday** (3–5): concrete moments from a normal day. **Misconception**: a real, common one, with the fix.
- **Key relation**: one formula in HTML (`<i>`, `<sub>`, `<sup>`), with a sentence on what each symbol means.
- **Try this** (3–5): concrete actions in the lab with the expected observation.
- **Sources** (2–5): OpenStax chapter first, then a primary or authoritative source. Only URLs listed below
  or otherwise verified to load.
- Numbers must be right. Prefer round, well-established values; say "about". No invented statistics.

Verified source URLs (OpenStax chapter introductions):

- University Physics Vol. 1: ch. 5 Newton's laws `…/university-physics-volume-1/pages/5-introduction`, ch. 7 Work and kinetic energy, ch. 8 Potential energy and conservation of energy, ch. 13 Gravitation, ch. 14 Fluid mechanics, ch. 16 Waves, ch. 17 Sound.
- University Physics Vol. 2: ch. 1 Temperature and heat, ch. 2 Kinetic theory of gases, ch. 3 First law of thermodynamics, ch. 4 Second law of thermodynamics, ch. 5 Electric charges and fields, ch. 9 Current and resistance, ch. 11 Magnetic forces and fields, ch. 13 Electromagnetic induction, ch. 16 Electromagnetic waves.
- Added in round two: University Physics Vol. 1 ch. 1 Units and measurement; Vol. 2 ch. 10 Direct-current circuits, ch. 12 Sources of magnetic fields; Vol. 3 ch. 2 Geometric optics; Chemistry 2e ch. 3 Composition of substances and solutions; Biology 2e ch. 10, 11, 20, 21, 22, 34, 39, 40; Microbiology ch. 1; Astronomy 2e sections 4.2, 4.5, 4.6, 8.2, 8.3, 16.1, 17.3, 18.4, 26.5, 29.1. Other sources for the new topics are listed in their briefs below; all were checked to load.
- University Physics Vol. 3: ch. 1 Nature of light, ch. 5 Relativity, ch. 6 Photons and matter waves, ch. 7 Quantum mechanics, ch. 8 Atomic structure, ch. 10 Nuclear physics, ch. 11 Particle physics and cosmology.
- Chemistry 2e: ch. 2 Atoms, molecules and ions, ch. 4 Stoichiometry of chemical reactions, ch. 5 Thermochemistry, ch. 6 Electronic structure and periodic properties, ch. 7 Chemical bonding and molecular geometry, ch. 10 Liquids and solids, ch. 11 Solutions and colloids, ch. 12 Kinetics, ch. 13 Fundamental equilibrium concepts, ch. 14 Acid-base equilibria, ch. 16 Thermodynamics, ch. 17 Electrochemistry, ch. 20 Organic chemistry, ch. 21 Nuclear chemistry.
- Biology 2e: ch. 2 Chemical foundation of life, ch. 4 Cell structure, ch. 5 Structure and function of plasma membranes, ch. 6 Metabolism, ch. 7 Cellular respiration, ch. 8 Photosynthesis, ch. 10 Cell reproduction, ch. 12 Mendel's experiments and heredity, ch. 14 DNA structure and function, ch. 15 Genes and proteins, ch. 18 Evolution and the origin of species, ch. 19 The evolution of populations, ch. 21 Viruses, ch. 22 Prokaryotes, ch. 33 The animal body, ch. 35 The nervous system, ch. 41 Osmotic regulation and excretion, ch. 42 The immune system, ch. 45 Population and community ecology, ch. 46 Ecosystems.

URL pattern: `https://openstax.org/books/<book>/pages/<chapter>-introduction` with `<book>` one of
`university-physics-volume-1`, `university-physics-volume-2`, `university-physics-volume-3`, `chemistry-2e`, `biology-2e`.

Other verified sources: Feynman Lectures `https://www.feynmanlectures.caltech.edu/I_01.html` (and `I_04.html` Conservation of energy, `I_44.html` The laws of thermodynamics);
NIST Atomic Spectra Database `https://physics.nist.gov/PhysRefData/ASD/lines_form.html`;
PubChem periodic table `https://pubchem.ncbi.nlm.nih.gov/periodic-table/`;
Nobel facts pages, e.g. `https://www.nobelprize.org/prizes/physics/1922/bohr/facts/`, `https://www.nobelprize.org/prizes/chemistry/1918/haber/facts/`, `https://www.nobelprize.org/prizes/chemistry/1962/summary/`, `https://www.nobelprize.org/prizes/medicine/1963/summary/`;
Relativity in GPS (Ohio State) `https://www.astronomy.ohio-state.edu/pogge.1/Ast162/Unit5/gps.html`;
NOAA ocean acidification `https://oceanservice.noaa.gov/facts/acidification.html`;
NASA Sun `https://science.nasa.gov/sun/`; NHGRI codon `https://www.genome.gov/genetics-glossary/Codon`;
WHO herd immunity Q&A `https://www.who.int/news-room/questions-and-answers/item/herd-immunity-lockdowns-and-covid-19`.

---

## Physics

### atoms — Everything is made of atoms
- Feynman's sentence; atom size ~0.1–0.3 nm; a water drop ≈ 1.7 × 10²¹ molecules; air molecules ≈ 500 m/s at room temperature.
- Temperature = average particle kinetic energy; solid/liquid/gas as attraction vs thermal motion; latent heat.
- Evidence: Brownian motion, Einstein 1905, Perrin (Nobel 1926), scanning tunnelling microscope.
- **Lab**: 2-D Lennard-Jones particles with a thermostat and weak gravity; temperature slider → crystal, liquid, gas.

### forces-motion — Forces change motion
- Newton's three laws; inertia (objects keep moving unless a net force acts — friction is why things "stop by themselves"); F = ma; action–reaction pairs; momentum.
- Everyday: seatbelts, a ship that keeps gliding after the engine stops, rockets push on exhaust.
- **Lab**: a crate on a surface. Sliders: applied force, mass, friction coefficient (ice → rubber). Show force arrows (applied, friction, net), velocity/acceleration readouts and a velocity–time trace. Toggle "no friction (space)". Kinetic vs static friction.
- Misconception: "a moving object needs a force to keep it moving".

### gravity — Gravity and orbits
- Universal gravitation F = G m₁m₂/r²; weight vs mass; g ≈ 9.8 m/s²; orbit = falling while moving sideways fast enough (Newton's cannon); ISS ≈ 7.7 km/s at ~400 km, period ≈ 92 min; escape velocity 11.2 km/s; Moon causes tides.
- **Lab**: Newton's cannon on a scaled Earth. Launch speed slider (0–12 km/s) from a mountain; integrate real gravity (GM = 3.986 × 10¹⁴ m³/s²); show trail, crash/orbit/escape status, period estimate.
- Misconception: "there is no gravity on the ISS" (it is ~90 % of surface gravity; astronauts are in free fall).

### energy — Energy is conserved
- Kinetic ½mv², gravitational potential mgh, thermal; work; conservation (Joule's experiments); power; friction turns ordered energy into heat; food calories (1 kcal = 4184 J).
- **Lab**: a skate-park track (U-shaped curve). Drag the skater to a start height; live bar chart of kinetic, potential, thermal and total energy; friction slider; mass slider. Total stays constant; thermal grows with friction.
- Misconception: "energy gets used up" — it spreads out into less useful forms.

### entropy — Heat flows and disorder grows
- Second law; heat flows hot → cold spontaneously; entropy as number of microscopic arrangements; irreversibility and the arrow of time; engines can't turn all heat into work (Carnot); C. P. Snow's remark.
- **Lab**: two chambers of gas particles (hot and cold) separated by a wall that conducts heat through collisions; or a box with a removable partition so gas spreads out. Show temperatures converging and a counter of left/right particles; button "wait for them to return" with the computed probability (½)ᴺ.
- Misconception: "living things violate the second law" (they export entropy to their surroundings).

### pressure-buoyancy — Pressure and buoyancy
- Pressure = force/area; hydrostatic pressure p = ρgh (10 m of water ≈ +1 atm); Archimedes' principle; floating when average density < fluid density; ship hulls displace water; seawater (≈ 1025 kg/m³) vs fresh (1000 kg/m³) — the Plimsoll / load line marks; submarines use ballast tanks.
- **Lab**: a block (or simple hull) in a tank. Sliders: object density (100–8000 kg/m³ with presets cork/ice/oak/steel) and fluid (fresh, sea, Dead Sea ≈ 1240). Shows equilibrium waterline / sinking, weight and buoyant force arrows, % submerged. A "hollow hull" toggle that turns a steel block into a ship of the same mass.

### waves — Waves carry energy, not matter
- Wavelength, frequency, amplitude, speed v = fλ; transverse vs longitudinal; sound in air ≈ 343 m/s; human hearing 20 Hz–20 kHz; superposition, interference, beats; the medium doesn't travel (cork on water).
- **Lab**: ripple tank with two point sources: frequency and separation sliders, phase toggle; live intensity pattern (nodal lines). Second mode: a single string/1-D wave with marked particle that only bobs. Optional sound off by default.

### light-color — Light and color
- Light is an electromagnetic wave; visible 380–750 nm; the full spectrum radio → gamma; colour as wavelength mix; white light = all colours (Newton's prism); Rayleigh scattering ∝ 1/λ⁴ (violet at 400 nm scatters ≈ 9× more than red at 700 nm, blue at 450 nm ≈ 6×; the sky looks blue rather than violet because sunlight has less violet and our eyes are less sensitive to it); sunsets red because light crosses more air.
- **Lab**: sky-colour simulator: sun elevation slider; compute transmitted sunlight spectrum through air mass ∝ 1/sin(elevation) with Rayleigh extinction; render sky gradient and sun disk colour; show spectrum bars. Plus an EM-spectrum ruler with wavelength slider and examples.

### electric-charge — Charges and fields
- Positive/negative charge, like repel/unlike attract; Coulomb's law F = kq₁q₂/r²; electric field; electric force holds atoms and molecules together and is why you don't fall through the floor; current = flowing charge; voltage; Ohm's law V = IR; static shocks.
- **Lab**: draggable point charges (+/−, add/remove), field drawn as vector grid or field lines; a test charge you can release and watch move. Readouts: force on the test charge.

### induction — Moving magnets make electricity
- Oersted (current → magnetism), Faraday 1831 (changing magnetism → current); EMF ∝ rate of change of magnetic flux; generators, transformers, induction hobs, wireless charging; motors as generators in reverse; nearly all grid electricity comes from spinning generators.
- **Lab**: drag a bar magnet through a coil (or turn a generator crank with a speed slider); galvanometer needle and voltage trace show EMF only while the flux changes; number of turns slider.

### quantum — Quantum jumps and atomic light
- Electrons in atoms occupy discrete energy levels; photon energy E = hf; hydrogen levels Eₙ = −13.6 eV/n²; Balmer lines 656.3, 486.1, 434.0, 410.2 nm; each element has a fingerprint spectrum (neon red-orange, sodium 589 nm doublet, mercury 436/546 nm); LEDs, fireworks, how we know what stars are made of (helium was found in the Sun's spectrum in 1868).
- **Lab**: hydrogen energy-level diagram: click two levels to emit/absorb a photon; show wavelength and colour (or "ultraviolet/infrared"); spectrum strip builds up. Element selector shows real emission lines (from NIST) for H, He, Ne, Na, Hg.

### nuclear — The atomic nucleus
- Nucleus ≈ 1/100 000 of the atom's width but holds 99.9 % of its mass; strong force; isotopes; radioactive decay is random but half-life is predictable; carbon-14 half-life 5730 years; E = mc²; fusion in the Sun turns ~4 million tonnes of mass into energy every second; fission in reactors.
- **Lab**: a grid of N nuclei that decay randomly each step with probability set by a half-life slider; live count vs time with the exact exponential overlaid; isotope presets (e.g. C-14, I-131 8.0 days, U-238 4.47 billion years) with time scaled.

### relativity — Space, time and the speed of light
- Light speed c ≈ 299 792 km/s is the same for every observer; consequences: time dilation γ = 1/√(1 − v²/c²), length contraction, E = mc²; muons from cosmic rays reaching the ground; GPS clocks gain ≈ 38 µs/day net (−7 µs special, +45 µs general) — without correction errors of ~10 km/day.
- **Lab**: two light clocks, one at rest and one moving at a speed slider (0–0.99c); the moving one's photon zig-zags and ticks slower; readouts γ, tick ratio, how much a traveller ages.

## Chemistry

### atomic-structure — Inside the atom
- Proton number = element identity; neutrons = isotope; electrons = charge and chemistry; nucleus tiny but massive; electron shells (2, 8, 8…) as a simple model; ions; mass number.
- **Lab**: build an atom: +/− buttons for protons, neutrons, electrons (up to Z = 18). Shows element name and symbol, charge, mass number, whether the isotope is stable (stable isotopes for Z = 1–18 from a table), shell diagram. Stable isotopes: H-1,2; He-3,4; Li-6,7; Be-9; B-10,11; C-12,13; N-14,15; O-16,17,18; F-19; Ne-20,21,22; Na-23; Mg-24,25,26; Al-27; Si-28,29,30; P-31; S-32,33,34,36; Cl-35,37; Ar-36,38,40.

### periodic-table — The periodic table
- Mendeleev 1869 predicted gallium, scandium and germanium; rows = shells, columns = outer electrons → similar chemistry; trends in atomic radius, electronegativity, ionisation energy; metals vs non-metals.
- **Lab**: full 118-element table from `js/data/elements.js` (PubChem). Colour by: category, electronegativity, atomic radius, ionisation energy, state at room temperature, discovery year. Click an element for a detail card. Slider "temperature" to show which elements are solid/liquid/gas at that temperature (using melting/boiling points).

### bonding — Chemical bonds
- Atoms bond to fill outer shells; electronegativity difference decides sharing: < ~0.4 non-polar covalent, ~0.4–1.8 polar covalent, > ~1.8 mostly ionic (a continuum, not hard lines); metallic bonding (sea of electrons) explains conductivity and malleability; bond energy.
- **Lab**: pick two elements (from the data file); show their electronegativities, the difference on a continuum bar, an electron-cloud picture that shifts toward the more electronegative atom, and a predicted bond type with example compounds (NaCl, HCl, H₂O, CH₄, Cl₂).

### water — Molecules, polarity and water
- Molecular shape (VSEPR) — water is bent (104.5°) so it is polar; hydrogen bonds; consequences: unusually high boiling point compared with H₂S/H₂Se/H₂Te, high heat capacity (oceans moderate climate), ice less dense than water (floats, ≈ 9 % less dense), surface tension, universal solvent ("like dissolves like").
- **Lab**: Chart + model: boiling points of H₂O 100 °C, H₂S −60 °C, H₂Se −41 °C, H₂Te −2 °C (and CH₄ −161.5, SiH₄ −112, GeH₄ −88, SnH₄ −52) with the hydrogen-bonding anomaly; plus a toggle-able particle view of water molecules (dipoles) showing H-bond network count versus temperature, and ice's open lattice.

### reactions — Reactions rearrange atoms
- Conservation of mass (Lavoisier); equations as atom bookkeeping; coefficients vs subscripts; combustion, photosynthesis, respiration, rusting, Haber process.
- **Lab**: balance-the-equation puzzle: coefficient steppers for each species, live atom tally per element on both sides with a check mark when balanced, molecule pictograms. Puzzles: H₂ + O₂ → H₂O; CH₄ + O₂ → CO₂ + H₂O; N₂ + H₂ → NH₃; Fe + O₂ → Fe₂O₃; C₃H₈ + O₂ → CO₂ + H₂O; C₆H₁₂O₆ + O₂ → CO₂ + H₂O; 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂.

### reaction-rates — Reaction rates and catalysts
- Collision theory: particles must collide with energy ≥ activation energy and the right orientation; rate rises with temperature (roughly doubles per 10 °C for many reactions), concentration, surface area; catalysts provide a lower-energy path and are not consumed; Maxwell–Boltzmann distribution.
- **Lab**: particle box with A and B that react on energetic collisions; sliders temperature and concentration, catalyst toggle (lower Ea); live product count and rate; side chart of the speed distribution with the activation-energy threshold shaded.

### equilibrium — Dynamic equilibrium
- Reversible reactions; forward and backward rates equalise; equilibrium is dynamic, not stopped; Le Chatelier's principle; Haber–Bosch (Nobel 1918) feeds about half the world's population via fertiliser; haemoglobin–oxygen and CO₂/carbonic acid in blood and oceans.
- **Lab**: A ⇌ B with particles that switch colour with forward/back probabilities; concentration–time graph; buttons "add A", "remove B", temperature slider shifting the constants; readout Q vs K.

### acids-bases — Acids, bases and pH
- Acids donate H⁺ (Brønsted–Lowry), bases accept; water self-ionises (Kw = 10⁻¹⁴ at 25 °C); pH = −log₁₀[H⁺]; each pH unit is ×10; everyday pH values (battery acid ≈ 0–1, stomach acid 1.5–3.5, lemon juice ≈ 2, coffee ≈ 5, pure water 7, blood 7.35–7.45, seawater ≈ 8.1, baking soda ≈ 8.3, bleach ≈ 12.5); neutralisation; indicators; ocean acidification (surface pH fell from ≈ 8.2 to ≈ 8.1 since the industrial revolution ≈ 30 % more H⁺).
- **Lab**: pH slider showing the ratio of H₃O⁺ to OH⁻ as particles, the logarithmic scale with everyday items, and an indicator colour (universal indicator). Second mode: titration — add base drop by drop to an acid and watch the pH curve.

### redox — Oxidation and reduction
- Oxidation = loss of electrons, reduction = gain (OIL RIG); combustion, rusting (iron + oxygen + water), batteries, respiration; reactivity series; galvanic cells; sacrificial anodes (zinc on ship hulls corrodes instead of steel); standard electrode potentials (Li −3.04, K −2.93, Na −2.71, Mg −2.37, Al −1.66, Zn −0.76, Fe −0.44, Ni −0.25, Sn −0.14, Pb −0.13, H₂ 0, Cu +0.34, Ag +0.80, Au +1.50 V).
- **Lab**: build a galvanic cell: choose two metals; show which is anode/cathode, cell voltage E = E(cathode) − E(anode), electrons flowing through the wire and ions through the salt bridge, the anode slowly dissolving. Preset "ship hull": steel + zinc.

### carbon — Carbon: chains, rings and life
- Carbon makes four bonds, chains, rings and double bonds → millions of compounds; hydrocarbons, fuels; functional groups (alcohol, acid, amine); polymers (polyethylene, proteins, DNA, cellulose); boiling point rises with chain length.
- **Lab**: alkane chain builder: slider n = 1–20 carbons; draw the skeletal/ball-stick molecule; show formula CₙH₂ₙ₊₂, molar mass and boiling point (data: C1 −161.5, C2 −88.6, C3 −42.1, C4 −0.5, C5 36.1, C6 68.7, C7 98.4, C8 125.6, C9 150.8, C10 174.1, C11 195.9, C12 216.3, C13 235.4, C14 253.6, C15 270.6, C16 286.9, C17 302, C18 316.3, C19 329.9, C20 343 °C) and state at room temperature, with everyday names (methane = natural gas, propane/butane = camping gas, octane ≈ petrol, C12–C16 ≈ diesel/kerosene, C18+ ≈ waxes).

## Biology

### cells — The cell
- Cell theory (Schleiden, Schwann, Virchow); prokaryotes vs eukaryotes; organelles and their jobs (nucleus, mitochondria, chloroplasts, ribosomes, ER, Golgi, membrane, cell wall, vacuole); sizes (bacterium ≈ 1–2 µm, human cell ≈ 10–30 µm, egg ≈ 0.1 mm); ~30 trillion human cells plus a similar number of bacteria.
- **Lab**: clickable cell explorer (animal, plant, bacterium) drawn on canvas or SVG; clicking an organelle highlights it and shows its job; scale bar; comparison of sizes.

### membranes — Diffusion, osmosis and membranes
- Random motion leads to net movement down a concentration gradient; lipid bilayer, semi-permeable; osmosis = water moving toward higher solute concentration; red blood cells in fresh vs salt water; why seawater dehydrates you (≈ 3.5 % salt vs blood ≈ 0.9 %); active transport (sodium–potassium pump) needs ATP.
- **Lab**: two compartments split by a membrane that lets water pass but not solute; sliders for solute on each side; particles move randomly; the water level rises on the saltier side. Mode 2: a cell in hypotonic/isotonic/hypertonic solution swelling or shrinking.

### dna-protein — DNA, RNA and protein
- DNA double helix (Watson, Crick, Franklin, Wilkins; Nobel 1962); four bases A/T/C/G; base pairing; genes; transcription to mRNA; translation by ribosomes using the triplet code (64 codons → 20 amino acids + stops; cracked in the 1960s); mutations: silent, missense, nonsense, frameshift; the human genome ≈ 3.1 billion base pairs and ~20 000 protein-coding genes.
- **Lab**: editable DNA strand (template or coding) → mRNA → amino-acid chain using the standard genetic code; click a base to mutate it; insert/delete buttons to show frame-shifts; highlight start (AUG) and stop codons.

### inheritance — Genes and inheritance
- Mendel's peas (1866); alleles; dominant/recessive; genotype vs phenotype; Punnett squares; 3 : 1 and 9 : 3 : 3 : 1 ratios; probability per child; co-dominance (ABO blood groups); most traits are polygenic.
- **Lab**: choose parent genotypes for one or two genes; Punnett square; "have 100 offspring" simulates random gametes and compares observed with expected ratios; ABO blood type preset.

### evolution — Evolution by natural selection
- Variation, inheritance, overproduction, selection (Darwin & Wallace 1858); peppered moth; antibiotic resistance; common ancestry; mutation provides new variation; genetic drift.
- **Lab**: population of moths/critters on a background whose shade can change; predators remove the most visible individuals; offspring inherit colour with mutation; graph of mean colour and variation over generations; sliders: predation strength, mutation rate, background shade; "pollution" button darkens the background.

### enzymes — Enzymes
- Proteins that catalyse reactions by lowering activation energy; active site and substrate (lock-and-key → induced fit); specificity; optimum temperature (~37 °C for human enzymes) and pH (pepsin ≈ 2, amylase ≈ 7, trypsin ≈ 8); denaturation; inhibitors; digestion; biological washing powder; fever.
- **Lab**: activity vs temperature and vs pH curves for selectable enzymes, with a particle view of substrate binding and product release; denatured enzymes change shape and stop working.

### cell-energy — Photosynthesis and respiration
- 6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂; aerobic respiration the reverse, releasing energy stored as ATP (≈ 30–32 ATP per glucose); mitochondria and chloroplasts; limiting factors (light, CO₂, temperature); oxygen in the air comes from photosynthesis; fermentation without oxygen.
- **Lab**: a leaf/plant in a chamber with sliders light intensity, CO₂ concentration and temperature; photosynthesis rate from a limiting-factor model; oxygen bubble counter; respiration constant; net gas exchange (compensation point) shown.

### homeostasis — Homeostasis and feedback
- Keeping internal conditions within limits; negative feedback (thermostat analogy); blood glucose ≈ 4–7 mmol/L regulated by insulin and glucagon; body temperature ≈ 37 °C via sweating/shivering; type 1 vs type 2 diabetes; positive feedback exceptions (childbirth, blood clotting).
- **Lab**: blood glucose simulator over a day: eat a meal / exercise buttons; insulin response strength slider (healthy → type 2 → type 1); glucose curve with healthy band.

### neurons — Neurons and signals
- Neurons, dendrites, axon, synapse; resting potential ≈ −70 mV; action potential all-or-nothing when threshold (≈ −55 mV) is crossed; sodium in, potassium out; refractory period; myelin speeds conduction (up to ≈ 100 m/s vs ≈ 1 m/s); stronger stimulus → higher firing rate, not bigger spikes.
- **Lab**: stimulus strength slider and "pulse" button; membrane-voltage trace (simplified Hodgkin–Huxley or a leaky integrate-and-fire with spike shape); axon animation with myelin toggle showing signal speed.

### immunity — Microbes, immunity and epidemics
- Bacteria vs viruses; exponential growth (E. coli can divide every ~20 min in ideal conditions); innate and adaptive immunity; antibodies and memory cells; vaccines train memory; R₀; herd immunity threshold 1 − 1/R₀ (measles R₀ ≈ 12–18 → ≈ 92–95 %); antibiotic resistance links to evolution.
- **Lab**: SIR epidemic model with sliders R₀, vaccinated fraction and recovery time; curves for susceptible/infected/recovered; marker when vaccination exceeds the herd-immunity threshold; a dot-grid view of a town.

### ecosystems — Ecosystems and energy flow
- Producers, consumers, decomposers; food chains/webs; ≈ 10 % energy transfer between trophic levels (pyramids); matter cycles (carbon, nitrogen) while energy flows; predator–prey cycles (lynx and snowshoe hare); keystone species.
- **Lab**: Lotka–Volterra predator–prey model (rabbits and foxes) with sliders for birth/death/predation rates; population graph and phase plot; plus an energy-pyramid view showing 10 % transfer.

---

## Added in the second round: the basics and Earth & space

The first round covered the big ideas but skipped several foundations that a reader meets every day
(heat moving, circuits, magnets, sound, lenses, mixtures, fire, food, blood, germs) and left Earth and
space out entirely, although Harlen's ideas 5–6 and NGSS ESS1–ESS3 treat them as core. Twenty-two topics
were added. All numbers below are standard textbook values; say "about" where they vary.

## Physics (new)

### scale — Size and scale
- Powers of ten and scientific notation; SI base units (metre, kilogram, second). Rough sizes: proton ~10⁻¹⁵ m, atom ~10⁻¹⁰ m, virus ~10⁻⁷ m (20–300 nm), bacterium ~10⁻⁶ m (1–5 µm), red blood cell ~7–8 µm, hair 50–100 µm, human ~1–2 m, Earth diameter 12 742 km, Earth–Sun 150 million km (1 AU), light-year 9.46 × 10¹⁵ m, Milky Way ~100 000 light-years across, observable universe ~93 billion light-years across.
- A million seconds ≈ 11.6 days; a billion seconds ≈ 31.7 years.
- Square–cube law: double the size of a shape → surface ×4, volume (and weight) ×8. Why small animals lose heat faster, why elephants have thick legs, why ants can lift many times their weight.
- **Lab**: "powers of ten" zoom. A log-scale slider (10⁻¹⁵ m to 10²⁷ m) zooms through objects drawn at their true relative size, with a scale bar and "screen width = …" readout. Second mode: square–cube — a cube (or animal outline) with a size slider; bars for length, surface area, volume, and surface-to-volume ratio.
- Misconception: "a million and a billion are about the same" (11.6 days vs 31.7 years in seconds).
- Relation: area ∝ L², volume ∝ L³.
- Sources: OpenStax University Physics Vol. 1 ch. 1 (`…/university-physics-volume-1/pages/1-introduction`); BIPM SI `https://www.bipm.org/en/measurement-units`.

### heat — How heat moves
- Temperature (how fast particles move) vs heat (energy flowing because of a temperature difference). Heat always flows from hot to cold. Three ways: conduction (touch; metals conduct well — copper k ≈ 400 W/m·K, steel ≈ 15–50, glass ≈ 1, wood ≈ 0.1–0.2, still air ≈ 0.026), convection (warm fluid is less dense and rises: radiators, sea breezes, boiling pots), radiation (infrared light; needs no material — how sunlight reaches us; hotter things radiate much more, ∝ T⁴).
- A metal spoon and a wooden one in the same room are at the same temperature; metal feels colder because it pulls heat from your skin faster. Contact temperature T_c = (e₁T₁ + e₂T₂)/(e₁ + e₂) with thermal effusivity e = √(kρc): copper ≈ 37 000, stainless steel ≈ 8 000, glass ≈ 1 500, pine wood ≈ 350, polystyrene foam ≈ 40, skin ≈ 1 100 (SI units). Skin at 33 °C touching copper at 20 °C → ≈ 20.4 °C; pine → ≈ 30 °C.
- Water's specific heat is high (4 184 J/kg·K) — the sea warms and cools slowly, so coastal climates are mild. Vacuum flask: vacuum stops conduction and convection, silvered walls stop radiation. Insulation (wool, double glazing, down) works by trapping still air.
- **Lab**: "touch test". Choose a material; skin at 33 °C touches a block at room temperature (slider 0–60 °C). Finite-difference 1-D conduction in skin and block with real k, ρ, c; show the temperature profile across the contact and the contact temperature over time, which should match the effusivity formula. Optional second mode (convection or radiation) only if it stays honest and simple.
- Misconception: "metal objects in a room are colder than wooden ones" / "cold flows into things".
- Relation: Q = mcΔT.
- Sources: OpenStax University Physics Vol. 2 ch. 1 (`…/university-physics-volume-2/pages/1-introduction`); NASA Earth's energy budget `https://earthobservatory.nasa.gov/features/EnergyBalance`.

### circuits — Electric circuits
- Current = flow of charge (amperes); voltage = the push, energy per unit charge (volts); resistance (ohms). Ohm's law V = IR; power P = VI. A circuit must be a closed loop. Series: same current through each part, voltages add. Parallel: each branch gets the full voltage — how house wiring works, so one lamp switching off does not switch off the others. Fuses and breakers cut the loop when the current is too large; a short circuit is a path with almost no resistance.
- Typical values: AA cell 1.5 V, USB phone charger 5 V, mains 230 V at 50 Hz in Turkey and Europe, 120 V at 60 Hz in North America; LED bulb ~5–10 W, kettle ~2–3 kW. In a wire, electrons drift slowly (well under a millimetre per second for typical currents), but the push travels almost instantly along the whole loop.
- **Lab**: a battery and two bulbs. Choice series/parallel; sliders for battery voltage and each bulb's resistance; a switch. Moving dots show current (speed ∝ current, the same all the way round a series loop); bulb glow ∝ power. Readouts: current in each branch, voltage across each bulb, power.
- Misconception: "the bulb uses up the current" — the same current flows in and out; it is energy that is transferred.
- Relation: V = IR, P = VI.
- Sources: OpenStax University Physics Vol. 2 ch. 9 and ch. 10 (`…/university-physics-volume-2/pages/9-introduction`, `…/10-introduction`).

### magnetism — Magnets and magnetic fields
- Every magnet has a north and a south pole; unlike poles attract, like poles repel. Cut a magnet in half and you get two smaller magnets — poles always come in pairs. Field lines run from N to S outside the magnet; iron filings show them. Magnetism comes from moving charge: an electric current makes a magnetic field (Ørsted, 1820) — that is an electromagnet. In permanent magnets it comes from the spins of electrons lining up (iron, nickel, cobalt).
- Earth is a magnet: currents of molten iron in the outer core make the field (the geodynamo). The compass needle's north end points to the Arctic, so the pole up there is magnetically a south pole. The magnetic poles wander (tens of kilometres a year) and the field has reversed many times — recorded in seafloor rocks (link to plate-tectonics). Surface field ≈ 25–65 µT; fridge magnet ~5 mT; MRI scanner 1.5–3 T. The field shields Earth from much of the solar wind; auroras appear near the poles.
- **Lab**: a bar magnet (draggable, rotatable) with field lines traced from a dipole model; several draggable compass needles that align with the field; a second magnet or a coil with a current slider (electromagnet) to show attraction/repulsion and that more current → stronger field.
- Misconception: "a compass points to Earth's north magnetic pole because like poles attract" — opposites attract; it is a magnetic south pole.
- Relation: B = μ₀I / (2πr) for a long straight wire.
- Sources: OpenStax University Physics Vol. 2 ch. 11 and ch. 12; BGS `https://geomag.bgs.ac.uk/education/earthmag.html`; NOAA NCEI `https://www.ncei.noaa.gov/products/wandering-geomagnetic-poles`.

### sound — Sound and hearing
- Sound is a vibration that pushes the air back and forth: a travelling pattern of squeezed and stretched air (a longitudinal wave). The air itself only wobbles in place. Speed ≈ 343 m/s in air at 20 °C, ≈ 1 480 m/s in water, ≈ 5 000–6 000 m/s in steel; no sound in a vacuum.
- Pitch = frequency (hertz). Humans hear about 20 Hz–20 000 Hz; the top end drops with age. Loudness = amplitude, measured in decibels on a log scale: +10 dB = 10× the intensity and sounds roughly twice as loud. Whisper ~30 dB, conversation ~60 dB, heavy traffic ~85 dB (long exposure above ~85 dB risks hearing damage), rock concert ~110 dB.
- Echoes and sonar: depth = speed × time / 2 (ships' echo sounders). Lightning: count seconds until thunder, divide by 3 for kilometres. Sound bends round corners because its wavelengths (centimetres to metres) are similar to doorways. Ear: eardrum → three tiny bones → cochlea, where hair cells turn vibrations into nerve signals.
- **Lab**: a loudspeaker pushing a row/grid of air particles; sliders for frequency and loudness (amplitude); medium choice air/water/steel changes the wave speed and wavelength. Show a pressure graph under the particles and readouts for frequency, wavelength and speed. Optional echo-sounder mode (ship + seabed, depth slider, ping timing). The lab makes no audio — it is silent.
- Misconception: "in space you would hear an explosion" — sound needs a material to travel through.
- Relation: v = fλ.
- Sources: OpenStax University Physics Vol. 1 ch. 17 (`…/university-physics-volume-1/pages/17-introduction`); NIDCD `https://www.nidcd.nih.gov/health/how-do-we-hear`.

### optics — Mirrors, lenses and seeing
- We see things because light from them (made or reflected) enters our eyes. Reflection: angle in = angle out. Refraction: light slows in water (refractive index n ≈ 1.33) and glass (n ≈ 1.5) and bends at the surface — why a straw looks bent and a pool looks shallower. Snell's law n₁ sin θ₁ = n₂ sin θ₂. Total internal reflection beyond the critical angle (≈ 42° glass→air, ≈ 49° water→air) — optical fibres.
- Converging lens: brings parallel rays to a focus; makes real images (camera, eye) or magnifies (magnifying glass). The eye: the cornea does most of the bending (about two-thirds), the lens fine-tunes the focus. Short sight: image falls in front of the retina → diverging lens; long sight → converging lens.
- Rainbow: sunlight refracts into raindrops, reflects inside and comes out at about 42° from the point opposite the Sun; different colours bend by different amounts (dispersion).
- **Lab**: ray box. Choice "Bending" — a light ray hits a flat surface between two materials (air/water/glass, choose top and bottom); angle slider; draw reflected and refracted rays with angles; show total internal reflection when it happens. Choice "Lens" — a converging lens with object distance and focal length sliders; principal rays and the image (real/virtual, size).
- Misconception: "a mirror swaps left and right" — it swaps front and back; your right hand stays on the right side.
- Relation: n₁ sin θ₁ = n₂ sin θ₂.
- Sources: OpenStax University Physics Vol. 3 ch. 1 and ch. 2 (`…/university-physics-volume-3/pages/1-introduction`, `…/2-introduction`); NEI `https://www.nei.nih.gov/learn-about-eye-health/healthy-vision/how-eyes-work`.

## Chemistry (new)

### mixtures — Mixtures and solutions
- Pure substance (one kind of particle) vs mixture. A solution is a mixture where one substance (solute) is spread evenly, particle by particle, through another (solvent). Water pulls apart ions and polar molecules and surrounds them. "Like dissolves like": oil (non-polar) and water do not mix; soap molecules have a water-loving head and an oil-loving tail, so they carry grease into water.
- Solubility depends on temperature: sugar ≈ 200 g per 100 g water at 20 °C and ≈ 490 g at 100 °C; table salt ≈ 36 g at 20 °C and only ≈ 39 g at 100 °C. Gases are the opposite — less soluble when warm (a warm fizzy drink goes flat; warm water holds less oxygen for fish). A saturated solution holds all it can.
- Mass is conserved: dissolve 10 g of sugar in 200 g of water → 210 g of solution. Seawater ≈ 3.5 % salt (35 g per kg). Air is a mixture: 78 % nitrogen, 21 % oxygen, 0.9 % argon, ≈ 0.04 % carbon dioxide. Alloys (brass, steel) are solid mixtures.
- Separating: filtering (sand from water), evaporating (salt from seawater), distilling (fresh water from seawater; ships' fresh-water generators), chromatography (ink colours).
- **Lab**: a beaker of water with a temperature slider; add spoonfuls of sugar or salt (choice + button); particles leave the crystal and spread out; undissolved crystals pile up once saturated. A solubility curve plot marks the current state. Readouts: dissolved grams, undissolved grams, total mass (conserved).
- Misconception: "dissolved sugar disappears" — it is still there, spread between water molecules; the mass stays.
- Relation: concentration = amount of solute / volume of solution.
- Sources: OpenStax Chemistry 2e ch. 11 (`…/chemistry-2e/pages/11-introduction`); ch. 3 (`…/chemistry-2e/pages/3-introduction`).

### reaction-energy — Fire and reaction energy
- Exothermic reactions give out heat (burning, respiration, hand warmers where iron rusts quickly); endothermic ones take heat in (photosynthesis; baking soda with vinegar cools slightly). Breaking bonds always costs energy; forming bonds releases it. If the new bonds are stronger than the old ones, energy comes out.
- Most reactions need a push to start — activation energy (a match must be struck; wood does not catch fire by itself at room temperature). Burning keeps itself going because the heat it releases heats the next bit of fuel.
- Fire triangle: fuel, oxygen, heat. Remove any one and the fire goes out: water cools, a fire blanket or CO₂ smothers, cutting the gas removes fuel. Never put water on burning oil (it flashes to steam and throws burning oil) or on live electrical equipment.
- Energy in fuels and food: natural gas (methane) ≈ 55 MJ/kg, petrol ≈ 46 MJ/kg, dry wood ≈ 15–18 MJ/kg; carbohydrate or protein ≈ 17 kJ/g (4 kcal/g), fat ≈ 37 kJ/g (9 kcal/g).
- **Lab**: a grid of fuel (a sheet of paper or wood seen from above) in air. "Strike a match" heats one spot; each cell ignites when hot enough (activation energy), burns while it has fuel and oxygen, and passes heat to its neighbours, so the fire spreads. Sliders: oxygen supply, fuel dampness (needs more heat to ignite); a "spray water" button cools cells. Plot of total heat released over time; an energy-profile inset (reactants → hump → products) for exothermic vs endothermic.
- Misconception: "breaking chemical bonds releases energy" — breaking always costs energy; it is released when new bonds form.
- Relation: ΔH ≈ (energy to break bonds) − (energy released forming bonds).
- Sources: OpenStax Chemistry 2e ch. 5 (`…/chemistry-2e/pages/5-introduction`), ch. 7 (`…/chemistry-2e/pages/7-introduction`).

### mole — Counting atoms: the mole
- Atoms are too small and too many to count one by one, so chemists count by weighing. One mole = 6.022 140 76 × 10²³ particles (Avogadro constant; exact since the 2019 SI redefinition). The mass of one mole in grams equals the particle's mass in atomic mass units: carbon 12.011 g/mol, hydrogen 1.008, oxygen 15.999 → water 18.02 g/mol, so 18 g (18 mL, about a tablespoon) of water holds about 6 × 10²³ molecules. A mole of seconds is about 1.9 × 10¹⁶ years — over a million times the age of the universe.
- A balanced equation is a recipe in moles: 2 H₂ + O₂ → 2 H₂O. If one ingredient runs out first, it limits how much product you get (limiting reactant), like bread limiting sandwiches.
- One mole of any gas fills about 24 L at room temperature and pressure (22.4 L at 0 °C, 1 atm).
- **Lab**: a kitchen scale. Choose a substance (water, table salt, sugar, iron, gold, carbon/graphite); a slider sets the mass (or moles). Readouts: moles, number of particles, volume from the density. Second mode: hydrogen + oxygen recipe — sliders for moles of each; shows how much water forms and what is left over.
- Misconception: "a mole of anything weighs the same" — it is the same number of particles, not the same mass.
- Relation: n = m / M; N = n × N_A.
- Sources: OpenStax Chemistry 2e ch. 3 and ch. 4; BIPM `https://www.bipm.org/en/si-base-units/mole`; NIST CODATA `https://physics.nist.gov/cgi-bin/cuu/Value?na`.

### polymers — Polymers and plastics
- Polymers are huge molecules made of many small units (monomers) linked in long chains. Natural: starch and cellulose (sugar units), proteins (amino acids), DNA (nucleotides), natural rubber, silk, wool. Synthetic: polyethylene (bags, bottles; the most-produced plastic), PET (drink bottles), PVC, nylon (Wallace Carothers, 1935).
- Hermann Staudinger argued in 1920 that polymers are long chains held together by ordinary chemical bonds; he won the 1953 Nobel Prize in Chemistry.
- Properties come from chain length and links between chains: long tangled chains are tough; thermoplastics soften when heated and can be remoulded; thermosets and vulcanised rubber have cross-links (Goodyear, 1839, rubber + sulfur) and do not melt.
- Plastic waste: OECD figures for 2019 — about 460 million tonnes of plastic produced; of plastic waste about 9 % recycled, about 19 % burned, about 50 % landfilled and about 22 % mismanaged or leaked. Most plastics take a very long time to break down and fragment into microplastics.
- **Lab**: bead–spring chains in a box. Sliders: chain length (1 = loose monomers … long chains), number of cross-links, temperature. A "stretch" control pulls the sample; short chains flow apart, long tangled chains stretch and slowly flow, cross-linked chains spring back like rubber. Readouts: average chain length, cross-links, how much the sample recovers.
- Misconception: "polymers are artificial" — your body is built from polymers (proteins, DNA, glycogen).
- Relation: n CH₂=CH₂ → –(CH₂–CH₂)ₙ– (polyethylene).
- Sources: OpenStax Organic Chemistry ch. 31 (`https://openstax.org/books/organic-chemistry/pages/31-why-this-chapter`); Staudinger facts `https://www.nobelprize.org/prizes/chemistry/1953/staudinger/facts/`; Our World in Data `https://ourworldindata.org/plastic-pollution`.

## Biology (new)

### microbes — Microbes: bacteria, viruses and fungi
- Microbes are living things too small to see: bacteria (single cells without a nucleus, ~1–5 µm), archaea, single-celled fungi such as yeast, protists. Viruses (~20–300 nm) are not cells: they can copy themselves only inside a host cell.
- Most microbes are harmless or useful: gut bacteria help digest fibre and make vitamin K; yeast makes bread rise (CO₂) and ferments sugar into alcohol; bacteria make yoghurt and cheese; soil microbes recycle dead matter and fix nitrogen. Your body carries roughly as many bacterial cells as human cells (estimate ≈ 1.3 : 1, Sender, Fuchs & Milo 2016).
- Bacteria multiply by splitting in two. In ideal lab conditions E. coli can double about every 20 minutes — exponential growth, so one cell could become millions in a few hours. Growth curve: lag, exponential, stationary (food runs out), death. Cold slows growth (fridge ≈ 4 °C) but does not kill; thorough cooking (≥ 70 °C) kills most.
- Germ theory: van Leeuwenhoek first saw bacteria in the 1670s; Pasteur and Koch showed in the 1860s–1880s that specific microbes cause specific diseases; Fleming found penicillin in 1928. Antibiotics act on bacteria, not on viruses.
- **Lab**: a culture flask. Sliders: temperature (0–60 °C, with a simple curve for a typical gut bacterium: no growth below ~5 °C, fastest near 37–40 °C, dying above ~47 °C), starting food. Population graph over time with linear/log toggle; readouts: doubling time, population. Button "add antibiotic" kills most cells while a few resistant ones keep growing (link to evolution).
- Misconception: "antibiotics cure colds and flu" — colds and flu are viral; antibiotics do not work on viruses.
- Relation: N = N₀ × 2^(t / doubling time).
- Sources: OpenStax Microbiology ch. 1 (`https://openstax.org/books/microbiology/pages/1-introduction`); Biology 2e ch. 22 and ch. 21; WHO `https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance`.

### digestion — Food and digestion
- Food is mostly big molecules (polymers): starch, proteins, fats. Cells can only use small ones (sugars, amino acids, fatty acids), so digestion cuts them up. Mechanical: chewing, stomach churning. Chemical: enzymes.
- Mouth: saliva's amylase starts cutting starch. Stomach: strong acid (pH ≈ 1.5–3.5) kills many germs; pepsin starts on proteins. Small intestine: enzymes from the pancreas and the intestine wall finish the job; bile from the liver breaks fat into small droplets; finger-like villi give a huge surface where nutrients pass into the blood. Large intestine: water is absorbed and gut bacteria ferment fibre. Blood from the intestine goes first to the liver.
- Most chemical digestion and nearly all absorption happen in the small intestine, not the stomach. Energy: carbohydrate and protein ≈ 4 kcal/g (17 kJ/g), fat ≈ 9 kcal/g (37 kJ/g) — the Atwater factors on food labels.
- **Lab**: a simplified gut drawn as a path (mouth → stomach → small intestine → large intestine). Meal sliders (starch, protein, fat, fibre). Food shown as bead chains moves along; at each stage the right enzymes snip the right chains; small pieces pass into the blood. Readouts: energy in the meal (Atwater), how much is absorbed, what reaches the large intestine.
- Misconception: "the stomach is where food is digested and absorbed" — the small intestine does most of both.
- Relation: energy ≈ 4 × carbohydrate + 4 × protein + 9 × fat (kcal, grams).
- Sources: OpenStax Biology 2e ch. 34 (`…/biology-2e/pages/34-introduction`); NIDDK `https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works`.

### circulation — Heart, blood and breathing
- The heart is two pumps side by side: the right side sends blood to the lungs, the left side sends it round the body (double circulation). Arteries carry blood away from the heart, veins bring it back, capillaries (thinner than a hair) are where oxygen, food and waste move in and out of tissues.
- Lungs: air flows into hundreds of millions of tiny air sacs (alveoli) with a surface of tens of square metres; oxygen passes into the blood and binds to haemoglobin in red blood cells; carbon dioxide passes out. Air breathed in is ≈ 21 % oxygen; breathed out ≈ 16 % oxygen and ≈ 4 % CO₂.
- Resting adult: heart rate ~60–100 beats per minute, ~70 mL per beat → about 5 L per minute (about the whole blood volume, ≈ 5 L, each minute); 12–20 breaths per minute. Exercise: muscles use more oxygen and make more CO₂; rising CO₂ is the main signal that makes you breathe faster, and the heart speeds up.
- William Harvey showed in 1628 that blood circulates in a loop.
- **Lab**: a loop diagram (heart, lungs, body). Sliders: exercise level, heart rate, stroke volume. Blood cells flow round, bright red after the lungs and darker after the muscles. Readouts: cardiac output, oxygen delivered vs oxygen needed; when demand exceeds supply, the muscle shows it.
- Misconception: "blood in your veins is blue" — blood is always red; darker when it carries less oxygen. Veins look blue because of how light passes through skin.
- Relation: cardiac output = heart rate × stroke volume.
- Sources: OpenStax Biology 2e ch. 40 and ch. 39 (`…/biology-2e/pages/40-introduction`, `…/39-introduction`); NHLBI `https://www.nhlbi.nih.gov/health/heart`.

### cell-division — Cell division and growth
- New cells come only from existing cells. Mitosis: a cell copies its DNA, the copies are pulled apart, and the cell splits into two identical cells — for growth, repair and replacing worn-out cells. A body grows from one fertilised egg to roughly 30–40 trillion cells; an adult still makes billions of new cells every day (mostly blood and gut-lining cells).
- Humans have 46 chromosomes (23 pairs). Meiosis makes eggs and sperm with 23 chromosomes, one from each pair, shuffled — so every child gets a new mix (link to inheritance).
- The cell cycle has checkpoints that stop division if DNA is damaged. Cancer is cells dividing out of control after mutations break these brakes and accelerators. Hartwell, Hunt and Nurse won the 2001 Nobel Prize for finding key cell-cycle controllers.
- **Lab**: two parts via choice. "One cell": a cell with 2 pairs of chromosomes (colour-coded) steps through the cycle — copy DNA, line up, pull apart, split — with Play/Step; switch to meiosis to see four cells with half the chromosomes, each a different mix. "Tissue": a sheet of cells that divide only when there is room and the checkpoints pass; a "mutation" slider weakens the brakes and some cells start piling up (tumour). Readouts: number of cells, number of rounds.
- Misconception: "adults stop making new cells once they stop growing" — the body replaces billions of cells every day.
- Relation: cells after n rounds of division = 2ⁿ.
- Sources: OpenStax Biology 2e ch. 10 and ch. 11 (`…/biology-2e/pages/10-introduction`, `…/11-introduction`); Nobel 2001 `https://www.nobelprize.org/prizes/medicine/2001/summary/`; NCI `https://www.cancer.gov/about-cancer/understanding/what-is-cancer`.

### tree-of-life — The tree of life
- All living things share a common ancestor that lived more than 3.5 billion years ago; species are branches of one family tree. Three domains: Bacteria, Archaea, Eukarya (cells with a nucleus: animals, plants, fungi, protists) — found by Carl Woese in 1977 by comparing ribosomal RNA.
- Classification is nested: domain, kingdom, phylum, class, order, family, genus, species; Linnaeus' two-part names (Homo sapiens). About 2 million species have been named; many more are unknown.
- Trees are built from shared features and, today, DNA. Humans did not evolve from chimpanzees; we share a common ancestor that lived about 6–7 million years ago. Approximate split times (estimates — always say "about"): human–chimpanzee 6–7 million years ago, human–mouse ~90, human–chicken ~320, human–frog ~350, human–shark ~460, human–fruit fly ~700 million years; animals–fungi over 1 billion; animals–plants ~1.5 billion; the domains split more than 2 billion years ago (very uncertain).
- **Lab**: an interactive tree of about 12 organisms (human, chimpanzee, mouse, chicken, frog, shark, fruit fly, mushroom, yeast, oak tree, E. coli, an archaeon). Pick two (choice controls or clicks); the path to their most recent common ancestor lights up and a readout gives the approximate time. A toggle shows the classification ranks for the selected pair.
- Misconception: "humans evolved from chimpanzees" — both descend from a shared ancestor.
- Relation: time since two species split ∝ number of DNA differences (the molecular clock, roughly).
- Sources: OpenStax Biology 2e ch. 20 (`…/biology-2e/pages/20-introduction`, `…/20-2-determining-evolutionary-relationships`); OneZoom `https://www.onezoom.org/`.

## Earth & space

### seasons — Day, night and seasons
- Earth spins once a day (sidereal 23 h 56 min; solar day 24 h) and orbits the Sun in 365.25 days. Its axis is tilted 23.4° and keeps pointing the same way in space. In June the northern half leans toward the Sun: the Sun climbs higher (light hits more directly, so each square metre gets more energy) and days are longer → summer. Six months later the northern half leans away → winter. The hemispheres have opposite seasons.
- Distance is not the cause: Earth is closest to the Sun in early January (147.1 million km) and farthest in early July (152.1 million km), a difference of only ~3 %.
- Solstices ≈ 21 June and 21 December; equinoxes ≈ 20 March and 22–23 September (day ≈ night everywhere). Istanbul (41° N): ≈ 15 h of daylight at the June solstice, ≈ 9 h 15 min in December; noon Sun ≈ 72° high in June, ≈ 26° in December. North of the Arctic Circle (66.6° N) the Sun does not set at midsummer.
- **Lab**: a lit globe with day/night; date slider (day of year), latitude slider (or drag a marker). Readouts: day length, noon Sun height, solar energy per square metre (daily average at the top of the atmosphere). A small year-long chart of day length for the chosen latitude. Use δ ≈ 23.44° × sin(360° × (284 + N) / 365), cos H = −tan φ tan δ, noon altitude = 90° − |φ − δ|.
- Misconception: "summer is when Earth is closest to the Sun".
- Relation: noon Sun height = 90° − latitude + Sun's declination (northern hemisphere).
- Sources: OpenStax Astronomy 2e 4.2 (`https://openstax.org/books/astronomy-2e/pages/4-2-the-seasons`); NASA Space Place `https://spaceplace.nasa.gov/seasons/en/`.

### moon-tides — The Moon: phases and tides
- The Moon orbits Earth in 27.3 days; phases repeat every 29.5 days. Half the Moon is always lit by the Sun; the phase is how much of that lit half we see. New moon: Moon between Earth and Sun; full moon: opposite side. Earth's shadow causes eclipses, not phases; eclipses are rare because the Moon's orbit is tilted about 5°. The Moon keeps the same face toward Earth.
- Tides: the Moon pulls the near side of Earth more strongly than the centre, and the centre more than the far side, stretching the oceans into two bulges. Earth turns under them → two high tides about every 24 h 50 min (about 12 h 25 min apart). The Sun's tidal effect is about 46 % of the Moon's. Sun and Moon in line (new and full moon) → spring tides (biggest range); at right angles (quarter moons) → neap tides.
- Coastline shape decides the size: Bay of Fundy up to ~16 m; the Mediterranean and the Bosphorus only a few tens of centimetres at most.
- **Lab**: top-down Sun–Earth–Moon (Sun to one side, light coming in). A day slider (0–29.5) or Play moves the Moon; an inset shows how the Moon looks from Earth; tidal bulges drawn (exaggerated, labelled) and their size changes between spring and neap. Readouts: phase name, % lit, tide type, relative tidal range.
- Misconception: "the Moon's phases are caused by Earth's shadow" — that is a lunar eclipse.
- Relation: tidal stretch ∝ M / d³ — why the nearby Moon beats the much heavier Sun.
- Sources: OpenStax Astronomy 2e 4.5 and 4.6 (`…/astronomy-2e/pages/4-5-phases-and-motions-of-the-moon`, `…/4-6-ocean-tides-and-the-moon`); NOAA `https://oceanservice.noaa.gov/education/tutorial_tides/welcome.html`; NASA `https://science.nasa.gov/moon/moon-phases/`.

### water-cycle — Weather and the water cycle
- The Sun drives the water cycle: water evaporates (mostly from the oceans), rises as invisible vapour, condenses into clouds, falls as rain or snow, and runs back to the sea through rivers and groundwater. About 97 % of Earth's water is salty ocean water; most fresh water is ice. A water molecule spends on average about nine days in the air.
- Clouds form when air rises and cools: rising air expands and cools by about 10 °C per kilometre while dry, about 5–6 °C per kilometre once cloud forms. When it cools to its dew point, vapour condenses onto tiny dust and salt particles. Cloud base ≈ 125 m × (temperature − dew point).
- Warm air can hold more water vapour (about 7 % more per °C). Wind blows from high to low pressure; Earth's rotation turns it, so in the northern hemisphere air circles a low anticlockwise. Land heats and cools faster than sea → sea breezes by day, land breezes at night. Mountains force air up: rain on the windward side, warm dry wind on the lee side (föhn).
- **Lab**: a parcel of air blown over a mountain. Sliders: starting temperature, humidity (or dew point), mountain height. The parcel cools at the dry rate until it reaches its dew point, then a cloud forms and it cools more slowly and rains; on the way down it warms at the dry rate, so it arrives warmer and drier. Readouts: cloud base height, temperature at the top, temperature on the far side. Temperature-vs-height chart.
- Misconception: "clouds are made of water vapour" — vapour is invisible; clouds are tiny liquid droplets or ice crystals.
- Relation: cloud base ≈ 125 m × (T − T_dew).
- Sources: USGS `https://www.usgs.gov/special-topics/water-science-school/science/water-cycle`; NOAA JetStream `https://www.noaa.gov/jetstream`; Met Office `https://www.metoffice.gov.uk/weather/learn-about/weather/how-weather-works`; NASA `https://science.nasa.gov/earth/earth-observatory/the-water-cycle/`.

### greenhouse — The greenhouse effect and climate
- Sunlight (mostly visible) passes through the air and warms the ground; the warm ground gives off infrared. Water vapour, carbon dioxide, methane and nitrous oxide absorb infrared and send part of it back down, so the surface stays warmer. Without this natural greenhouse effect Earth's average surface temperature would be about −18 °C instead of about +15 °C.
- Evidence: Eunice Foote (1856) found a jar of CO₂ heated more in sunlight; John Tyndall (1859) measured that CO₂ and water vapour absorb heat radiation; Svante Arrhenius (1896) calculated warming from more CO₂. Charles Keeling began measuring CO₂ on Mauna Loa in 1958: ≈ 315 ppm then, above 420 ppm in the 2020s, versus ≈ 280 ppm before industry. Burning fossil fuels is the main cause of the rise.
- Global surface temperature rose about 1.1 °C from 1850–1900 to 2011–2020 (IPCC AR6), and recent years have been warmer still. The oceans take up about a quarter of the CO₂ we emit (link to acids-bases: ocean acidification) and about 90 % of the extra heat. Feedbacks: warmer air holds more water vapour; melting ice reflects less sunlight.
- Not the ozone hole: the ozone layer blocks ultraviolet; its damage by CFCs is a separate problem.
- **Lab**: a simple energy-balance model. Picture: Sun rays in (yellow), infrared out (red), some absorbed and re-emitted by the air. Sliders: CO₂ (180–1 200 ppm), how much sunlight the planet reflects (ice/clouds, i.e. albedo). Model: forcing ΔF = 5.35 ln(C / 280) W/m², sensitivity ≈ 0.8 °C per W/m² (≈ 3 °C per doubling, IPCC best estimate), baseline 14 °C at 280 ppm; albedo change via ΔF = −340 × Δα W/m². Readouts: forcing, equilibrium warming; caption that the real climate takes decades to centuries to catch up.
- Misconception: "global warming is caused by the hole in the ozone layer".
- Relation: ΔF ≈ 5.35 × ln(C / C₀) W/m².
- Sources: NASA `https://earthobservatory.nasa.gov/features/EnergyBalance`; NOAA `https://gml.noaa.gov/ccgg/trends/`; NASA `https://science.nasa.gov/climate-change/evidence/`; EPA `https://www.epa.gov/ghgemissions/overview-greenhouse-gases`.

### plate-tectonics — Moving plates: earthquakes and volcanoes
- Earth's rigid outer shell (lithosphere) is broken into about a dozen large plates and many small ones. They move 2–10 cm a year — about as fast as fingernails grow. Beneath them the mantle is solid rock that creeps very slowly; it is not a sea of lava. The motion is driven by Earth's internal heat (left over from its formation and made by radioactive decay): cold, heavy plates sink at trenches and pull the rest along; hot mantle rises at ridges.
- Alfred Wegener proposed continental drift in 1912 (matching coastlines, fossils, rocks). In the 1960s seafloor spreading was found: new crust forms at mid-ocean ridges, and stripes of reversed magnetism in the rocks record it (link to magnetism).
- Boundaries: spreading (Mid-Atlantic Ridge, Iceland); colliding — one plate sinking under another (Japan, the Andes; volcanoes and big earthquakes) or two continents crumpling (Himalaya); sliding past (San Andreas; the North Anatolian Fault south of Istanbul — the 17 August 1999 İzmit earthquake was magnitude 7.6). The 6 February 2023 Kahramanmaraş earthquakes (magnitudes 7.8 and 7.5) were on the East Anatolian Fault system.
- Earthquakes: plates stick, strain builds in the rock, then it slips suddenly (elastic rebound). Each step of 1 in magnitude ≈ 32 times more energy (two steps ≈ 1 000×).
- **Lab**: two modes. "Stick and slip": a block on a rough surface pulled by a spring attached to a slowly moving plate; stress builds until friction gives way and it slips (an earthquake); sliders for plate speed and friction; a log of quake sizes. "Boundaries": a cross-section; choice of boundary type; a time slider in millions of years shows the ocean opening, a plate sinking, or mountains rising, with arrows.
- Misconception: "the continents float on a sea of molten lava" — the mantle is almost entirely solid rock that flows extremely slowly.
- Relation: energy ∝ 10^(1.5 M).
- Sources: USGS `https://pubs.usgs.gov/gip/dynamic/dynamic.html`; USGS `https://www.usgs.gov/programs/earthquake-hazards/science-earthquakes`; OpenStax Astronomy 2e 8.2 (`…/astronomy-2e/pages/8-2-earths-crust`).

### stars — The Sun and the stars
- A star is a huge ball of hot gas held together by its own gravity and heated by nuclear fusion in its core — not by burning. The Sun: about 4.6 billion years old, 1.39 million km across (109 Earths), core ≈ 15 million °C, surface ≈ 5 500 °C (5 772 K); it fuses about 600 million tonnes of hydrogen into helium each second, turning about 4 million tonnes of mass per second into energy (E = mc²). Sunlight takes about 8 minutes 20 seconds to reach Earth.
- Colour shows surface temperature: red stars ≈ 3 000 K, the Sun ≈ 5 800 K, blue stars above 10 000 K (Wien's law λ_peak = 2.9 mm·K / T). Heavy stars are much brighter and burn out much faster: the Sun lasts about 10 billion years, a star of 10 Suns only tens of millions.
- Ends: Sun-like stars swell into red giants and leave white dwarfs; heavy stars explode as supernovae and leave neutron stars or black holes. Elements heavier than helium (carbon, oxygen, iron in your body) were made in stars; many heavier than iron in supernovae and neutron-star collisions. The nearest star after the Sun, Proxima Centauri, is 4.2 light-years away.
- **Lab**: a star builder. Mass slider (0.1–40 Suns) → colour, size, surface temperature, brightness, lifetime (approximate main-sequence relations: L ≈ M^3.5, R ≈ M^0.8, T from L = 4πR²σT⁴, lifetime ≈ 10 billion years × M / L). Spectrum chart (blackbody curve) with the visible band shaded. Optional: the end state for that mass (white dwarf / neutron star / black hole).
- Misconception: "stars are on fire" — no burning; nuclear fusion.
- Relation: λ_peak = b / T, b ≈ 2.9 × 10⁻³ m·K.
- Sources: OpenStax Astronomy 2e 16.1, 17.3, 18.4 (`…/astronomy-2e/pages/16-1-sources-of-sunshine-thermal-and-gravitational-energy`, `…/17-3-the-spectra-of-stars-and-brown-dwarfs`, `…/18-4-the-h-r-diagram`); NASA `https://science.nasa.gov/sun/`, `https://science.nasa.gov/universe/stars/`.

### universe — The expanding universe
- The Milky Way is a galaxy of a few hundred billion stars, about 100 000 light-years across; the Andromeda galaxy is 2.5 million light-years away; there are billions of galaxies. Looking far away means looking back in time.
- In 1929 Edwin Hubble (building on Georges Lemaître's 1927 work) showed that distant galaxies are moving away, faster the farther they are: v = H₀ d, H₀ ≈ 70 km/s per megaparsec (measurements disagree slightly, 67–73). Space itself is stretching, carrying galaxies apart and stretching their light to longer, redder wavelengths (redshift). There is no centre: from every galaxy the others seem to recede.
- Running the expansion backward: the universe was once hot and dense — the Big Bang, about 13.8 billion years ago. Evidence: the expansion; the cosmic microwave background (found by Penzias and Wilson in 1965, Nobel Prize 1978; temperature 2.7 K); the amounts of hydrogen and helium (about 3 : 1 by mass) match predictions. In 1998 the expansion was found to be speeding up (Nobel Prize 2011) — the cause is called dark energy.
- **Lab**: raisin-bread / dotted-sheet model. Galaxies as dots; Play expands the sheet; click any galaxy to stand on it — arrows show every other galaxy receding at a speed proportional to distance. A plot of speed vs distance gives a straight line whose slope is the expansion rate. Slider: expansion rate.
- Misconception: "the Big Bang was an explosion at one point in space" — it happened everywhere; space itself expands and has no centre.
- Relation: v = H₀ d.
- Sources: OpenStax Astronomy 2e 26.5 and 29.1 (`…/astronomy-2e/pages/26-5-the-expanding-universe`, `…/29-1-the-age-of-the-universe`); NASA WMAP `https://map.gsfc.nasa.gov/universe/uni_age.html`; Nobel 1978 `https://www.nobelprize.org/prizes/physics/1978/summary/`; Nobel 2011 `https://www.nobelprize.org/prizes/physics/2011/summary/`.
