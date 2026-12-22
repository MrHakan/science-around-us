# Electricity, waves, light and the atom: where the numbers come from

Notes for maintainers: the measured facts, chosen values and corrections in 27 physics ideas, and what each one rests on. Checked in December 2026. Trivial numbers and plain arithmetic that was right are not listed.

Results: `ok`, `corrected: was …`, `source added`, `now "about"`, `removed`, `model value, said on the page`. "Textbook" means that it stands in every introductory textbook; no paper was opened for it. "Calculated" means recomputed from the values on the page.

## circuits

| Claim (short) | Basis | Result |
|---|---|---|
| Power lines electrocute 1 to 12 million birds a year in the United States | [Loss et al. 2014](https://doi.org/10.1371/journal.pone.0101565): 0.9 to 11.6 million | ok |
| Kettle 2,000 to 3,000 W, about 300 times an LED bulb | textbook; calculated: 2,500 / 8 = 310 | ok |
| 1 to 2 thousandths of a volt between the feet of the bird | calculated: 0.3 Ω/km, 5 cm, 100 A: 1.5 mV | ok |
| Metal lets electrons pass several hundred million times more easily | calculated: 10,000 Ω against 15 µΩ | ok (10,000 Ω for the bird is chosen) |
| 10,000 V between wires, 5,800 V to the ground | calculated: divided by √3 | ok |
| Voltage at the left foot of the bird | calculated: 5,774 V against the ground; 10,000 V lie only between two wires | corrected: was "10,000 volts" in the memo and the label of the lab, now 5,800 |
| Volta 1800, Ohm 1827, Kirchhoff two decades later | textbook (1845) | ok |

## home-electricity

| Claim (short) | Basis | Result |
|---|---|---|
| More than three quarters of home energy in Europe heats rooms and water | [Eurostat](https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Energy_consumption_in_households): 61.5 + 15.6 % in 2024 | ok |
| Fridge: 50 W on average, 1.2 kWh a day | [European Commission](https://energy-efficient-products.ec.europa.eu/ecodesign-and-energy-label/product-list/fridges-and-freezers_en): sold in 1990 477 kWh a year, in 2020 181 | value of an older fridge; now said in the story and under "What the lab leaves out"; source added |
| "The fridge uses more than twice as much as the kettle" | calculated for 50 W; a new one uses about as much as the kettle (0.5 kWh) | corrected: now "this quiet, older fridge", with the figure for a new one |
| 26 A on a 16 A breaker: when does it trip? | breaker standard IEC 60898 as quoted by makers: within 1 h at 1.45 times, within 1 min at 2.55 times the rating; here 1.63 times | corrected: was "within a few minutes at most", now "usually within minutes" |
| 17 A for a long time | same: must not trip below 1.13 times (18 A) within 1 h | ok |
| A tenth of an ampere can stop the heart | [College Physics 2e, 20.6](https://openstax.org/books/college-physics-2e/pages/20-6-electric-hazards-and-the-human-body): fibrillation from 100 to 300 mA | ok |
| RCD trips at about 30 mA | [BEAMA RCD Handbook](https://www.beama.org.uk/static/dd77ff1b-da20-440a-bc338a083127ca46/RCD_GUIDE.pdf) | ok |
| Fuse wire at almost 70 °C with the kettle on, melting at 29 A | calculated by the model for a copper wire: 9.6 A, steady at 68 °C; three appliances: melts after about 8 s | corrected: was "about 40 degrees, no more than a warm bath"; model value, said on the page |
| Mains current: 50 swings a second, in North America 60 | textbook: 50 full cycles, two changes of direction in each | corrected: was "reverses 50 times a second"; now it changes direction 100 times |

## relativity

| Claim (short) | Basis | Result |
|---|---|---|
| Clocks in GPS satellites: −7, +45, together +38 µs a day; 11 km a day | [Pogge](https://www.astronomy.ohio-state.edu/pogge.1/Ast162/Unit5/gps.html); calculated: 38.6 µs × c | ok |
| 1977: doubts, a switch, the answer after three weeks | [Ashby 2003](https://doi.org/10.12942/lrr-2003-1): NTS-2, about 20 days | ok |
| 10,000 muons per square metre and minute | [Particle Data Group 2020](https://pdg.lbl.gov/2020/reviews/rpp2020-rev-cosmic-rays.pdf): 1 per cm² and minute | source added |
| Speed of the muons and slowing of their clocks | same: mean energy 4 GeV; calculated: 99.97 % of c, 38 times | corrected: was "roughly 99.5 percent", "about 10 times"; now "more than 99.9 percent", "dozens of times" |
| Electron after 15 million volts | calculated: 99.946 % | corrected: was 99.94 (cut off, not rounded), now 99.95, in the story and the readout |
| Bertozzi 1962, 8.4 m, 15 MeV | [Bertozzi 1964](https://doi.org/10.1119/1.1970770): 0.5 to 15 MeV; year and length textbook | ok |
| 100,000 V: 55 %; 1 million V: 94 %; half a centimetre behind at 15 million V | calculated: 54.8 %, 94.1 %, 4.6 mm | ok |
| CERN: 15 times the energy, under a thousandth of a percent more speed | calculated: 450 GeV to 6.8 TeV, 0.0002 % | ok |
| No shift at 3,200 km height | calculated: 3,186 km | ok |

## resistance

| Claim (short) | Basis | Result |
|---|---|---|
| Nichrome 1.1 Ω·mm²/m, about 65 times copper | [Kanthal datasheet, Nikrothal 80](https://www.kanthal.com/en/products/material-datasheets/wire/resistance-heating-wire-and-resistance-wire/nikrothal-80/): 1.09. OpenStax rounds to 1.0 | source added; now "about" in the story |
| Copper 0.017, iron about 0.1 | [College Physics 2e, 20.3](https://openstax.org/books/college-physics-2e/pages/20-3-resistance-and-resistivity) | ok |
| Toaster: 57 Ω, 4 A, 910 W, 145 W per metre; copper wire instead: nearly 200 A | calculated with the model (0.25 Ω for the house wiring) | ok |
| Dry skin at 12 V: a tenth of a thousandth of an ampere; wet a hundred times more | [Fish and Geddes 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2763825/): dry skin up to 100,000 Ω, wet 1,000 Ω; calculated: 0.13 and 12 mA | ok |
| 230 V: about 1,500 Ω, 150 mA | calculated with a fitted curve of the skin: 158 mA | ok, model value |
| Safety switch acts in about 0.03 s | [BEAMA RCD Handbook](https://www.beama.org.uk/static/dd77ff1b-da20-440a-bc338a083127ca46/RCD_GUIDE.pdf): within 40 ms at 150 mA | ok |
| Mercury 4.2 K (1911) | [University Physics 2, 9.6](https://openstax.org/books/university-physics-volume-2/pages/9-6-superconductors) | ok |
| YBCO 92 K (1987), nitrogen −196 °C | textbook | ok |
| Trains in Japan at 603 km/h | same OpenStax section, already cited | ok |
| 150 mA is "less than a small lamp needs" | calculated at 230 V: LED lamp of 8 W 35 mA, bulb of 40 W 174 mA | corrected: now "less than an old 40-watt bulb needs" |

## medical-imaging

| Claim (short) | Basis | Result |
|---|---|---|
| Absorption at 60 keV: flesh 0.22, bone 0.6 per cm | NIST tables for [tissue](https://physics.nist.gov/PhysRefData/XrayMassCoef/ComTab/tissue.html) and [bone](https://physics.nist.gov/PhysRefData/XrayMassCoef/ComTab/bone.html) × density | ok |
| Source "College Physics 2e, 32.1" on X-rays and CT | opened: it treats radioactive tracers only | corrected: replaced by [30.4](https://openstax.org/books/college-physics-2e/pages/30-4-x-rays-atomic-origins-and-applications) on the page and in the X-ray story |
| First CT of a patient in 1971, a brain tumour | [Schulz et al. 2021](https://doi.org/10.1117/1.JMI.8.5.052110): 1 October 1971 | source added |
| First ultrasound pictures of unborn children, Glasgow 1958 | [Abramowicz 2020](https://doi.org/10.14366/usg.20088) | ok |
| Sound 1,540 m/s; echo from 6 cm after 78 µs | [College Physics 2e, 17.7](https://openstax.org/books/college-physics-2e/pages/17-7-ultrasound); calculated | ok |
| Pitch at which the lower half of the picture goes dark | the lab at the setting of this step, 11 million Hz | corrected: the text said 12 million, the lab showed 11; now both 11 |
| "Fast rays" pass through bone | textbook: all X-rays travel at the speed of light, only their energy differs | corrected: now "rays of high energy" |
| No harm of ultrasound to children proven | [Torloni et al. 2009](https://doi.org/10.1002/uog.6328), review for the WHO, 41 studies: "appears to be safe" | source added |
| A few in a million more nuclei point along the field | calculated: 5 in a million at 1.5 T and 37 °C | ok |
| 64 million turns a second; 30,000 times the Earth's field | calculated for 1.5 T | ok |
| Röntgen 1895, Cormack 1960s, Lauterbur and Mansfield 1970s | textbook | ok |

## nuclear-energy

| Claim (short) | Basis | Result |
|---|---|---|
| The plasma of a fusion reactor holds about a gram of gas | [ITER](https://www.iter.org/machine/supporting-systems/fuel-cycle): less than 1 g; calculated: 0.35 g | corrected: was "about a gram", now "less than a gram"; source added |
| The Sun keeps its heat for tens of millions of years | [Osácar et al. 2019](https://arxiv.org/abs/1906.01932): stored energy divided by the power that leaves, 26 million years; the same measure as the holding time of a reactor. Light is another matter: a random walk of about 170,000 years ([Mitalas and Sills 1992](https://doi.org/10.1086/172103)) | corrected: was "a hundred thousand years"; source added |
| Magnet coils "colder than outer space" | [ITER](https://www.iter.org/machine/magnets): 4 K; space 2.7 K | corrected: now "almost as cold as outer space" |
| "The hottest place in the solar system" | textbook: collisions in accelerators are far hotter | corrected: now "one of the hottest places" |
| About a tenth of the world's electricity | [World Nuclear Association](https://world-nuclear.org/information-library/current-and-future-generation/nuclear-power-in-the-world-today): about 9 % | source added |
| December 2022: more energy than the laser light put in | [Abu-Shawareb et al. 2024](https://doi.org/10.1103/PhysRevLett.132.065102): 2.05 MJ in, 3.1 MJ out | source added |
| The lasers used a hundred times more | about 300 MJ, widely reported; not in the cited paper | ok |
| 1 g uranium-235: almost 3 t of coal; 1 g fusion fuel: about 10 t | calculated at 29.3 MJ per kg: 2.8 and 11.5 t; [Chemistry 2e, 21.4](https://openstax.org/books/chemistry-2e/pages/21-4-transmutation-and-nuclear-energy): 2.5 million times | ok |
| 3 kg of uranium-235 a day | calculated: 3.2 kg for 3,000 MW of heat | ok |
| Heat after the shutdown: 6 %, then 1 % after some hours | Way and Wigner formula; [World Nuclear Association](https://world-nuclear.org/information-library/safety-and-security/safety-of-plants/fukushima-daiichi-accident): 1.5 % after an hour | ok |
| First reactor in Chicago, 1942 | textbook: in a court under the stands of a stadium | corrected: was "under a sports ground" |

## waves

| Claim (short) | Basis | Result |
|---|---|---|
| Planets found by the wobble of their star | [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/docs/counts_detail.html): 1,207 | corrected: was "hundreds", now "more than a thousand"; source added |
| Electronics do most of the work up to 500 Hz, up to 30 dB | [Zatorska et al. 2024](https://doi.org/10.3390/acoustics6040060) | ok |
| 70 % of the sound pressure at 150 Hz passes the foam | fitted curve of the model | model value |
| Siren: 700 Hz becomes 735 and about 670 | calculated: 736 and 668 | ok |
| Young: stripes in the shadow of a strip of card, 1803; two small openings, 1807 | [Young 1804](https://doi.org/10.1098/rstl.1804.0001), read on 24 November 1803: "a slip of card" in "the sunbeam"; the stripes vanish when one side is blocked. The openings stand in his printed lectures. OpenStax tells it as two pinholes in 1801 | corrected: was two slits in 1801; source added |
| Huygens 1678, Chladni 1787, Doppler 1842, Buys Ballot 1845 | textbook | ok |

## sound

| Claim (short) | Basis | Result |
|---|---|---|
| "Heavy traffic sits near 85 decibels" | [University Physics 1, 17.3](https://openstax.org/books/university-physics-volume-1/pages/17-3-sound-intensity): busy traffic 70; [NIDCD](https://www.nidcd.nih.gov/health/noise-induced-hearing-loss): motorcycles 80 to 110 | corrected: now "a motorbike can reach 85 decibels and more" |
| Harm from 85 decibels on; concert about 110; talk 60 | NIDCD: 85; 94 to 110; 60 to 70 | source added |
| Whisper 30 decibels | same OpenStax table: 20 at 1 m | corrected: now "20 to 30" |
| Water 1,480 m/s, steel 5,000 to 6,000 | [College Physics 2e, 17.2](https://openstax.org/books/college-physics-2e/pages/17-2-speed-of-sound-frequency-and-wavelength) | ok |
| Light waves two million times shorter than those of a call | calculated: 1.3 m against 0.55 µm | ok |
| Behind the house 8 dB quieter, a hum only 1 | computed by the lab (wave equation) | model value |
| Shares of air and bone in your own voice | rounded curves in the model | model value |

## musical-sounds

| Claim (short) | Basis | Result |
|---|---|---|
| Low E: 107 m/s, 82.4 Hz; high E 330 Hz | calculated | ok |
| First fret 3.6 cm; factor 1.0595 | calculated: 3.65 cm | ok |
| Pipe of 58.4 cm: 294 Hz | calculated | ok |
| Drum: 1.59, 2.14, 2.30 times the lowest | calculated from the zeros of the Bessel functions | ok |
| Length that swings for A, 440 Hz: string and pipe | calculated: 48.7 cm for the high E string of the lab (70 N, 0.381 g per metre), its fifth fret; pipe 39.0 cm | corrected: was "string 32 cm", now 49; pipe ok |
| Mersenne around 1636, Chladni around 1787, Helmholtz 1860s | textbook | ok |
| Mix of overtones of guitar and flute | rounded values | model value, said on the page |

## resonance

| Claim (short) | Basis | Result |
|---|---|---|
| Broughton bridge 1831: 74 soldiers | [Živanović et al. 2005](https://doi.org/10.1016/j.jsv.2004.01.019): 60; other accounts 70 or 74 | corrected: now "60 to 74 soldiers (reports differ)"; source added |
| 2005: a singer breaks a glass at 105 dB, after twelve tries | [Scientific American](https://www.scientificamerican.com/article/fact-or-fiction-opera-singer-can-shatter-glass/) | ok |
| 556 Hz | not in the cited article; note chosen for the glass in the lab | model value |
| Taipei 101: 508 m, 6.8 s, 660 t | [Li et al. 2011](https://doi.org/10.1061/(ASCE)ST.1943-541X.0000264): 508 m, about 0.15 Hz, 660 t | ok |
| The ball is 5.5 m wide | same paper: 6 m; other descriptions 5.5 m | ok, "about" |
| The ball takes away about a third of the motion | [Study of tuned mass dampers 2017](https://doi.org/10.1007/s40091-017-0174-9): up to 40 % | ok |
| Swing of 2.24 m: 3.0 s | calculated | ok |

## signals

| Claim (short) | Basis | Result |
|---|---|---|
| Marconi 1901 across the Atlantic | [Engineering and Technology History Wiki](https://ethw.org/Milestones:Reception_of_Transatlantic_Radio_Signals,_1901): only his assistant as witness, doubted; strong signals before witnesses two months later | disputed; now said on the page |
| Brick lets four tenths through, concrete three or four hundredths, two concrete walls a thousandth | calculated with the ITU P.2040 formula: 0.43, 0.035, 0.0012; the table itself could not be reopened | ok |
| Waves: FM 3 m, Wi-Fi 12 and 6 cm, GPS 19 cm | calculated | ok |
| A photon of Wi-Fi has a millionth of the energy that frees an electron | calculated: 10⁻⁵ against 10 eV | ok |
| Microwaves fade within 2 to 3 cm | textbook; [Vollmer 2004](https://doi.org/10.1088/0031-9120/39/1/006) is cited, not reopened | ok |
| Which waves can break molecules | [review of ozone, 2007](https://doi.org/10.1039/b701020f): ozone splits in visible light and even in the near infrared, up to 1,100 nm | corrected: was "cannot" for all waves up to visible light; now only for radio waves and microwaves |
| Phone and router send and receive, a car radio only receives | textbook | corrected: was "all send and receive" |

## light-color

| Claim (short) | Basis | Result |
|---|---|---|
| 400 nm scatters 9 times, 450 nm 6 times as much as 700 nm | calculated: 9.4 and 5.9 | ok |
| Blue scatters "about four times" as often as red (story, note) | calculated: 4.4 times for red of 650 nm, 5.9 for 700 nm | now "four to six times", so that it agrees with the topic |
| Black sky seen by astronauts "in the middle of the day" | [NASA, Working on the Moon](https://nasa.gov/wp-content/uploads/static/history/alsj/WOTM/WOTM-ThermalEnvrnmnt.html): all six landings with a low morning Sun; calculated from its table: at most about 50° high when the last crew left | corrected: now "in bright daylight" |
| Air 38 times thicker at the horizon | Kasten and Young formula: 38 | ok |
| At sunset 2 % of the blue and almost 40 % of the red are left | calculated for a path of 20 | ok, model value |
| Sea: a third of the red left after 3 m, four fifths of the blue after 14 m | Pope and Fry values for pure water plus a little algae: 0.36 and 0.80 | ok |
| Newton 1666, Herschel 1800, Maxwell 1865, Rayleigh 1871, Hertz 1887 | textbook | ok |

## optics

| Claim (short) | Basis | Result |
|---|---|---|
| Critical angle 42° for glass, 49° for water | calculated: 41.8 and 48.6 | ok |
| Rainbow at 42.4° (red) and 40.7° (violet) | calculated with the refractive indices in [University Physics 3, 1.5](https://openstax.org/books/university-physics-volume-3/pages/1-5-dispersion) | ok |
| "Most of" the light leaves the drop near 42° | calculated with Fresnel's formulas for n = 1.331: 88 % goes straight through, 4 % comes out after one bounce, and 36 % of that lies between 40 and 42.4° | corrected in the answer and the note: now "a small part", "brightest" near 42° |
| Straw really nearly twice as deep as it looks at this slant | calculated: 1.8 times | ok |
| The cornea does about two thirds of the bending | textbook; [University Physics 3, 2.5](https://openstax.org/books/university-physics-volume-3/pages/2-5-the-eye): "most" | ok |

## lenses

| Claim (short) | Basis | Result |
|---|---|---|
| One person in three is short-sighted, rising | [Holden et al. 2016](https://doi.org/10.1016/j.ophtha.2016.01.006): 23 % in 2000, 50 % expected in 2050; a third lies on that line around 2020 | ok |
| 138″ / width in mm; craters of 2 km with 150 mm | calculated: 0.92″, 1.7 km | ok |
| Fibre: 1966, 2009; light left after 100 km | [Nobel Prize 2009](https://www.nobelprize.org/prizes/physics/2009/popular-information/): 95 % after 1 km, 0.6 % after 100 | ok |
| Total reflection at 42.5° for glass of 1.48 | calculated | ok |
| Eye 22.3 mm long | reduced eye, one bending surface | model value, said on the page |
| What an eye that needs −3 dioptres sees sharply | calculated: up to 33 cm; [College Physics 2e, 26.2](https://openstax.org/books/college-physics-2e/pages/26-2-vision-correction) on the far point | corrected: was a book "at arm's length", now "30 centimetres away" |
| The eye lens stiffens "from about 45 on" | [Heys et al. 2004](http://www.molvis.org/molvis/v10/a114/): stiffness rises between 14 and 78 years, most between 20 and 60; [Harvard Health](https://www.health.harvard.edu/staying-healthy/presbyopia-a-to-z): from early in life | corrected: now from youth on, noticed from about 45 |
| A glass fibre is "thinner than a hair" | [Nobel Prize 2009](https://www.nobelprize.org/prizes/physics/2009/popular-information/): fibre 125 µm, only its core of 10 µm is thinner | corrected: now "about as thin as a hair" |
| Phone cameras with five to eight lenses | common knowledge, no source opened | ok |
| Glasses before 1300, telescope 1608, Galileo 1609, Newton 1668 | textbook | ok |

## wave-optics

| Claim (short) | Basis | Result |
|---|---|---|
| CD 1.6 µm, DVD half, Blu-ray a fifth | textbook: 1.6, 0.74, 0.32 | ok |
| Stripe from 19° to 13° when red turns blue | calculated for slits 2 µm apart, 650 and 450 nm | ok |
| Green leaves a CD at 19°; Brewster's angle 53° | calculated | ok |
| Young splits a sunbeam with a card | [Young, read on 24 November 1803](https://jimclifford.ca/philosophical-transactions-ocr-1665-1869/articles/jstor-107135/) | corrected: was "around 1801", now 1803 |
| Glare swings level | [Geophysical Institute, Alaska](https://www.gi.alaska.edu/alaska-science-forum/polarized-light): only from level surfaces, not from upright windows | corrected: was "water, glass and wet roads", now "water, wet roads and other level surfaces" |
| 3D cinemas: each eye gets "its own direction of swing" | [RealD 3D](https://en.wikipedia.org/wiki/RealD_3D), a widespread system, uses circular polarisation | corrected: now "its own kind of polarised light" |
| Length of the tank | model: 5 units of 2 µm = 0.01 mm | value ok; "ten thousandths" was easy to misread, now "a hundredth of a millimetre" |
| Malus 1808, Fresnel 1818, Taylor 1909 with three months of exposure | textbook | ok |

## thin-films

| Claim (short) | Basis | Result |
|---|---|---|
| Each side of the film sends back 2 %, both at most 8 % | calculated for n = 1.33 | ok |
| At 460 nm the green waves cancel | calculated for the slant in the lab: 2.00 waves | ok |
| Black below about 25 nm | textbook | ok |
| Morpho shelves about 200 nm apart, eight or ten of them | [paper on two butterflies, 2014](https://doi.org/10.1038/srep05591): layers of 60 and 140 nm | ok; the lab uses eight even layers, said on the page |
| Structure seen in the 1940s with the electron microscope | textbook | ok |
| "You can tell dye and structure apart by tilting" | [Parnell et al. 2015](https://doi.org/10.1038/srep18317): the blue of the jay is structural and looks alike from various angles | corrected: tilting is now "a first test", the jay is named; the quiz asks for crushing instead; source added |

## electric-charge

| Claim (short) | Basis | Result |
|---|---|---|
| Repulsion of protons 10³⁶ times their gravity | calculated: 1.2 · 10³⁶ | ok |
| 3,000 volts per millimetre of air | textbook; the lab uses a measured formula for short gaps | ok |
| At 8,000 volts the spark jumps over about 2 mm | calculated: 2.1 mm | ok |
| Energy of a coin that falls 5 cm | calculated: 3.8 mJ in 120 pF | ok |
| Coulomb 1785, electron 1897 | textbook | ok |
| Static shocks "from a few microcoulombs" | calculated for the body of 120 pF in the lab: 0.4 µC at 3,000 V, 1.0 at 8,000 V, 1.8 at 15,000 V | corrected: now "only about one microcoulomb" |
| The electric push alone holds you up | [University Physics 3, 9.1](https://openstax.org/books/university-physics-volume-3/pages/9-1-types-of-molecular-bonds): electron clouds that overlap also repel because of the exclusion principle | completed: quantum rule added in the text and the quiz; source added |

## capacitors

| Claim (short) | Basis | Result |
|---|---|---|
| 139 pF, 13.9 nC, 87 billion electrons | calculated | ok |
| Defibrillator: 100 µF, 1,730 V, 150 J, more than 20 A | calculated: 149.6 J, 23 A through 75 Ω | ok |
| Beck 1947 | [Dosdall et al. 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC3984906/) lists the paper | ok |
| A finger takes about a quarter of the charge | [touch panel study, 2020](https://doi.org/10.3390/s20143986): about 30 % under a cover | ok |
| Glass 6, plastic 2.3 | textbook, typical values | ok |
| Layers of a touchscreen "thinner than a sheet of paper together" | [Corning data sheet](https://www.corning.com/microsites/csm/gorillaglass/PI_Sheets/Corning_Gorilla_Glass_7i_PI%20Sheet.pdf): cover glass 0.50 to 0.70 mm, paper has 0.1 mm | corrected: now only the strips are thinner than paper, the glass "a little over half a millimetre" |

## magnetism

| Claim (short) | Basis | Result |
|---|---|---|
| Both magnetic poles wander by tens of kilometres a year | [NOAA](https://www.ncei.noaa.gov/products/wandering-geomagnetic-poles): 55 km a year in the north; the southern one is much slower | corrected on the page and in the quiz: only the northern one |
| Magnetic axis tilted by 9°, its pole about 1,000 km from the North Pole | same: 9.21°, 80.8° N 72.8° W; calculated: 1,020 km | ok |
| Compass for navigation | textbook: China, 11th century | corrected: was "more than", now "about a thousand years ago" |
| Aluminium many thousand times weaker than iron | [University Physics 2, 12.7](https://openstax.org/books/university-physics-volume-2/pages/12-7-magnetism-in-matter): 2 · 10⁻⁵ | ok |
| Earth 25 to 65 µT, fridge magnet 5 mT, MRI 1.5 to 3 T | textbook | ok |
| Last flip about 780,000 years ago | textbook (773,000 to 780,000) | ok |
| "The magnetic pole lies in the far north of Canada" | same NOAA page: that is the pole of the idealised magnet; the real one was at 85.8° N, 139.3° E in 2025; calculated: 470 km from the North Pole | corrected: the story now gives both |
| An iron core makes the field of the coil "hundreds of times stronger" | calculated for a core as large as the coil in the lab (8.8 by 3.5 cm, demagnetising factor 0.135): 7 times | corrected: now "several times", for a coil as short as this |

## electric-motors

| Claim (short) | Basis | Result |
|---|---|---|
| Grid losses: "most countries between 5 and 10 percent" | [World Bank](https://data.worldbank.org/indicator/EG.ELC.LOSS.ZS), data for 2022: world 6.8 %, only 51 of 149 countries in that range, 73 above it | corrected: now about 7 percent worldwide, under 5 in some countries, over 15 in others; source added |
| 10 MW over 50 km: half lost at 10 kV, 0.4 % at 110 kV, 3 kW at 400 kV | calculated: 50 %, 0.41 %, 3.1 kW | ok |
| 600 A at 10 kV, 14 A at 400 kV | calculated for three-phase current | ok |
| Enough for ten thousand homes | calculated: 1 kW each; more homes in Europe | ok, "about" |
| Large transformers pass on 99 % | [University Physics 2, 15.6](https://openstax.org/books/university-physics-volume-2/pages/15-6-transformers): losses as low as 1 % | ok |
| Model motor: 0.48 N on each side | calculated | ok |
| Mains current "changes its direction 50 or 60 times a second" | [College Physics 2e, 20.5](https://openstax.org/books/college-physics-2e/pages/20-5-alternating-current-versus-direct-current): at 60 Hz the power peaks 120 times a second, twice each cycle | corrected on the page and in the story: now "runs to and fro 50 or 60 times" |

## induction

| Claim (short) | Basis | Result |
|---|---|---|
| Faraday August 1831, magnet two months later; Lenz 1834 | textbook | ok |
| Wireless charger: more than 100,000 swings a second | [Lu et al. 2015](https://doi.org/10.1109/COMST.2015.2499783): 110 to 205 kHz | ok |
| About three quarters of the energy arrives | same: 75 % at best in a Qi charger for medical implants, 70 % between portable devices at 2 mm, 72 % in a 5 W system | ok for the best position; estimated in the lab, said on the page |
| Generators make "almost all" electricity | [Ember, World](https://ember-energy.org/countries-and-regions/world/): solar cells had 8.7 % in 2025 | corrected: now "about nine tenths", solar cells named; source added |

## semiconductors

| Claim (short) | Basis | Result |
|---|---|---|
| A good panel turns a fifth of sunlight into electricity | [Fraunhofer ISE](https://www.ise.fraunhofer.de/en/publications/studies/photovoltaics-report.html): modules now just under 25 % | outdated; now "a fifth to a quarter" |
| One phosphorus atom in five million: several hundred thousand times better | calculated: 1.9 against 4.4 · 10⁻⁶ S/cm | ok |
| LED 8 W instead of 60; bulb 3 W of light; very good LEDs half as much | [LED lighting efficacy 2017](https://doi.org/10.1016/j.crhy.2017.10.013): lamps 15 and 100 lumens per watt; [Nobel Prize 2014](https://www.nobelprize.org/prizes/physics/2014/popular-information/): record 300 | ok |
| Braun 1874, Ohl 1940, transistor 1947, solar cell 1954 with 6 %, Kilby 1958, red LED 1962 | textbook | ok |
| Thousands of adders on the tip of a hair | calculated: about 0.2 µm² each | ok |

## photons

| Claim (short) | Basis | Result |
|---|---|---|
| Zinc 4.3 eV, limit 288 nm | [University Physics 3, 6.2](https://openstax.org/books/university-physics-volume-3/pages/6-2-photoelectric-effect): 4.31; calculated | ok |
| Lamp at 2,400 °C: 7 percent visible | calculated from Planck's law: 6.7 % between 380 and 750 nm | ok |
| Sun strongest at 502 nm | calculated | ok |
| UVA burns a thousand times less | sunburn curve of the CIE: 0.0005 to 0.001 | ok |
| Window glass stops everything below 315 nm | [Hampton et al. 2004](https://doi.org/10.1111/j.1365-2133.2004.06098.x): blocks all UVB, not all UVA | ok |
| Planck 1900, Einstein 1905, Millikan 1916, Lewis 1926 | textbook | ok |
| "Before 1900 the known laws" gave endless ultraviolet, and Planck solved this riddle | [Passon and Grebe-Ellis 2017](https://arxiv.org/abs/1703.05635): Wien’s law fitted until new infrared data came; in 1900 nobody saw such a crisis | corrected: now "the older laws, taken strictly", in the text, the story, the switch and the chart; the order of events is told under "How we found out" |
| A blue portion costs "almost twice as much" as a red one | calculated: 650 / 450 nm = 1.44, 700 / 450 nm = 1.56 | corrected: now "about one and a half times" |
| Violet nearly twice as much as red | calculated: 700 / 400 nm = 1.75 | ok |
| Red photons are "too weak to change a molecule" | they do change the retinal of the eye (page on vision) | corrected: now "to damage the DNA" |
| Camera story: "a thousand photons, give or take thirty" | calculated: the step shows 10^3.2 = 1,585, √ = 40 | corrected: now "about 1,600, give or take forty" |

## spectra

| Claim (short) | Basis | Result |
|---|---|---|
| Sun: three quarters hydrogen, one quarter helium, under 2 percent other | [Astronomy 2e, 15.1](https://openstax.org/books/astronomy-2e/pages/15-1-the-structure-and-composition-of-the-sun): 73.4, 25.0, the rest; [Bergemann et al. 2025](https://arxiv.org/abs/2503.05402): 73.9, 24.5, 1.6 | ok |
| Hydrogen lines 656 and 486 nm | calculated | ok |
| Fraunhofer more than 500 lines, 1814; helium 1868 and 1895; Payne 1925 | textbook | ok |
| About 70 elements found in the Sun by dark lines | [Bergemann et al. 2025](https://arxiv.org/abs/2503.05402): around 60, four more in sunspots | corrected: now "more than 60"; source added |
| The dark lines tell the share of helium | same: helium cannot be measured in this light, its share comes from the oscillations of the Sun | corrected: now said on the page; source added |
| The board shows "about seventy" lines | counted in the model: 61 | corrected: now "about sixty" |
| Depth and width of the dark lines | simplified in the model | model value, said on the page |

## quantum

| Claim (short) | Basis | Result |
|---|---|---|
| Janssen and Lockyer saw the helium line during an eclipse | [Physics Today](https://physicstoday.aip.org/news/helium-discovered): Janssen in August 1868 during one, Lockyer two months later without | corrected; source added |
| Lines of hydrogen, sodium, mercury, neon | textbook (NIST values) | ok |
| Drop to step 1 more than five times bigger than from 3 to 2 | calculated: 12.1 against 1.9 eV | ok |
| Depth of the traps in a glow star | typical values | model value, said on the page |
| Balmer 1885, Bohr 1913 and 1922, Einstein 1917 | textbook | ok |
| White light through cool hydrogen has dark lines at the four visible places | [Astronomy 2e, 17.3](https://openstax.org/books/astronomy-2e/pages/17-3-the-spectra-of-stars-and-brown-dwarfs): cool hydrogen takes light only from its lowest state; the visible lines are strongest at about 10,000 K | corrected: the guess is now about sodium. In the lab a cool gas takes out only lines that start from the lowest step (sodium 589.0 and 589.6 nm); the other gases lose no visible colour. Said on the page |
| Firework colours come from the "atoms" of the metals | [Küblböck 2020](https://doi.org/10.5282/edoc.26496): atoms for sodium; strontium, barium and copper chloride for red, green and blue | corrected on the page and in the quiz |
| "In most real lasers the exit mirror lets out only a few hundredths" | [Helium-neon lasers](https://www.rp-photonics.com/helium_neon_lasers.html): losses below 1 % per round trip; [simple laser diodes](https://www.rp-photonics.com/fabry_perot_laser_diodes.html): the bare end of the crystal is the mirror; calculated for a refractive index of 3.3 to 3.5: 70 % goes out | corrected: now one hundredth for helium-neon, "can be more than half" for tiny lasers |

## particles

| Claim (short) | Basis | Result |
|---|---|---|
| "By 1960 more than a hundred kinds of particles" | textbook: some dozens until the first half of the 1960s, more than a hundred later | corrected: now "by the early 1960s there were dozens" |
| Muons of 6 GeV: "two of three arrive" | calculated by the lab with the loss of energy in air: 61 % | corrected: now "six of ten" |
| Top quark "as heavy as a gold atom" | calculated: 172.7 against 183.5 GeV | corrected: now "almost as heavy" |
| Clocks nearly sixty times slower | calculated: 57 at 6 GeV | ok |
| Pull between quarks like 15 tonnes | calculated from 0.9 GeV per femtometre: 14.7 t | ok |
| LHC 27 km, 100 m deep | [CERN](https://home.cern/science/accelerators/large-hadron-collider) | ok |
| One collision in a billion makes a Higgs boson | calculated: 55 pb against 80 mb | ok |
| Sixty billion neutrinos per cm² and second | textbook: 6.5 · 10¹⁰ | ok |
| "In your whole life perhaps one" neutrino hits an atom of yours | [Borexino 2017](https://arxiv.org/abs/1707.09279): 185 hits on electrons a day in 100 t; calculated for a body of 70 kg: one in 8 days. Hits on nuclei come on top | corrected: now "about once a week", on an electron; source added |
| W and Z "let particles change into each other" | [CERN](https://home.cern/science/physics/w-boson-sunshine-and-stardust): the W does; the Z has no charge and leaves the kind as it is | corrected: now only the W |

## nuclear

| Claim (short) | Basis | Result |
|---|---|---|
| Half-life of carbon-14 "today's measured value 5 730" | [NuDat](https://www.nndc.bnl.gov/nudat3/decaysearchdirect.jsp?nuc=14C&unc=NDS): 5,700 ± 30; textbooks 5,730 | corrected: now "5 700 to 5 730"; source added. The lab keeps 5,730 |
| The Curies "isolated" polonium and radium | textbook: discovered in 1898; pure radium came later, polonium not from them | corrected: now "discovered" |
| The Sun turns 4 million tonnes into energy a second | [Astronomy 2e, 16.2](https://openstax.org/books/astronomy-2e/pages/16-2-mass-energy-and-the-theory-of-relativity) | source added; replaces a NASA page that does not say it |
| Banana: 13 decays a second, 0.1 µSv | [Samat et al. 1997](https://doi.org/10.1088/0031-9155/42/2/012): 31 per second and gram of potassium; [EPA](https://www.epa.gov/radtown/natural-radioactivity-food): 0.1 µSv | ok |
| Body 8,000 decays a second, 600 bananas | calculated: 4,300 from potassium, 3,700 from carbon-14 | ok |
| A day in Britain 7 µSv or 70 bananas; flight 800 | [UK government](https://www.gov.uk/government/publications/ionising-radiation-dose-comparisons/ionising-radiation-dose-comparisons): 2.6 mSv a year, 0.08 mSv | ok |
| Ten million bananas at once to fall ill | calculated: 1 Sv | ok |
| 67 percent left: 3,300 years | calculated: 3,311 | ok |
| Nucleus a hundred-thousandth of the atom's width; a pea in a football stadium | [Chemistry 2e, 2.3](https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism): about 100,000 times, a blueberry in a stadium; calculated for carbon to iron in 250 m: 4 to 12 mm | ok |
