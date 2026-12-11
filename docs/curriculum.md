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

Deliberately left out for now: Earth systems and astronomy (Harlen 5–6, NGSS ESS) beyond what gravity, light
and ecosystems cover; symmetry and Gödel (Atkins) as too abstract for a lab; human society and technology chapters.
They are candidates for a later "Earth and sky" section.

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
