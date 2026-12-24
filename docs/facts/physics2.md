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
| Volta 1800, Kirchhoff two decades after Ohm | textbook (1845) | ok |
| Ohm "published careful measurements" in 1827 | [Deutsche Biographie](https://www.deutsche-biographie.de/pnd118736116.html): law found and printed in 1826 (Journal für Chemie und Physik 46); [MacTutor](https://mathshistory.st-andrews.ac.uk/Biographies/Ohm/): first paper 1825, two in 1826, the book of 1827 holds the full theory | corrected: measurements 1825 and 1826, book 1827 |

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
| The fuse wire is "the warmest place in the circuit" | the element of the boiling kettle is in the same circuit and above 100 °C, the fuse wire at 68 °C | corrected: now the warmest place in the wiring |
| "Homes also have an RCD" | [Electrical Safety First](https://www.electricalsafetyfirst.org.uk/guidance/safety-around-the-home/rcds-explained/): "Older units may not have an RCD"; [Residual-current device](https://en.wikipedia.org/wiki/Residual-current_device): no protection when the current flows through a person from one wire to the other | corrected: now "modern homes", and the limit is said |
| 26 A in the text, almost 29 A in the lab | calculated: 6,000 and 6,600 W at 230 V; in "Sockets and fuse" the kettle has 2,200 and the iron 2,400 W | ok; the powers are now under "What the lab leaves out" |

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
| Without the correction the map would put you kilometres away | [Misra 2023](https://www.gpsworld.com/inside-the-box-gps-and-relativity/): all distances are wrong by the same amount, it is lumped with the error of the phone’s own clock, and “the position estimate would be unaffected”; the time from GPS would be wrong. [Ashby 2003](https://doi.org/10.12942/lrr-2003-1): this clock error is why four satellites are needed. Calculated with seven satellites, all 38.6 µs fast: distances 11.6 km wrong, position less than 1 m | corrected everywhere: now the measured distances are wrong by 11 km a day, and the pin shows the error of one distance; source added |
| In 1905 Einstein “took that stubborn fact seriously” (Michelson and Morley) | [van Dongen 2009](https://arxiv.org/abs/0908.1545): late in life he denied that it had a considerable influence, in Chicago in 1921 he hinted at one; the author trusts the earlier words more | corrected: now “still debated”; source added |
| *E* = *mc*² came “out of the energy needed to accelerate a massive object” | [Ohanian 2008](https://arxiv.org/abs/0805.1400): in 1905 Einstein looked at a body that sends out two pulses of light in opposite directions | corrected |
| Clocks tick faster “where gravity is weaker” | textbook: the height in the pull of the Earth counts, not the strength of gravity at the place; at the centre of the Earth there is no weight, yet clocks run slowest ([Uggerhøj et al. 2016](https://arxiv.org/abs/1604.05507)); calculated: 26,571 / 6,371 km = 4.2 | corrected: now “the higher”, and the memo gives four times the distance from the centre |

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
| 12 V on wet skin: “muscles lock: you cannot let go” | [Fish and Geddes 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2763825/): nearly all such cases involve alternating current; with direct current one feels a shock only when the circuit is made or broken, and below 300 mA the hand is not clamped. Felt from about 2 mA on (IEC 60479-1, read only in a search excerpt) | corrected in the readout and the scale of the lab for both batteries; said on the page |
| A magnet under a warm disc “hangs 58 mm below” it | the model let it fall to 60 mm, below the table. Calculated with the model: it hangs 8 mm below at 77 K and lets go near 90 K | corrected: it now falls into the dish and the lab says so; the story says “comes close to 92 kelvin” |
| From 1 to 2 to 4 volts the current climbs “in equal steps” | calculated: 0.064, 0.128, 0.256 A | corrected: it doubles each time |
| Hard bone takes out almost three times as many X-rays per centimetre as flesh | 0.60 and 0.22 per centimetre at 60 keV; read step by step in the lab: 1.7 for a whole bone, spongy inside included | corrected: text and lab seemed to disagree; both now say which bone they mean |
| Without a magnet there is no MRI signal | read step by step in the lab | corrected: the lab still showed signals and “0 MHz” |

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
| The child in the ultrasound lab: 20 weeks, as long as a banana | scale of the lab (1 unit = 3 cm): 5.3 cm from head to rump, skull 2.3 cm; [table of crown-rump length](https://en.wikipedia.org/wiki/Crown-rump_length): 50 mm at 11 weeks and 5 days | corrected: now "12 weeks", counted as doctors do, and "your thumb"; the length, not only the head, tells the age |
| "It hears nothing" | the tone of 4 million Hz is 200 times above the limit, but [Fatemi et al. 2001](https://acoustics.org/pressroom/httpdocs/142nd/Fatemi2.html): the pulses, a few thousand a second, tap on the head and can be heard; [measured](https://doi.org/10.7863/jum.2001.20.8.883) as more movement at 25 to 40 weeks | corrected: now "too high to hear", with the tapping later in pregnancy; source added |
| At 150 million degrees one or two of a thousand pairs join | read step by step in the lab: 8 of 7,108 | ok; the lab now counts anew when the heat changes, before it counted cold pairs too |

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
| Heat after the shutdown: 6 %, then 1 % "after some hours" | Way and Wigner formula of the lab: 1.01 % after 1 hour, 0.85 after 2, 0.65 after 6; [World Nuclear Association](https://world-nuclear.org/information-library/safety-and-security/safety-of-plants/fukushima-daiichi-accident): 1.5 % after an hour | corrected: now "after an hour or two" |
| First reactor in Chicago, 1942 | textbook: in a court under the stands of a stadium | corrected: was "under a sports ground" |
| "If the water boils away, the chain stops by itself" | true where water slows the neutrons; [World Nuclear Association](https://world-nuclear.org/information-library/safety-and-security/safety-of-plants/chernobyl-accident): in Chernobyl graphite did it, and the power "could increase if cooling water were lost or turned to steam" | corrected: the other type is now named in the text, the misconception and the story; source added |
| ITER "loses its heat within about a second" | [Wurzel and Hsu 2022](https://arxiv.org/abs/2105.10954), table of tokamaks: 0.8 s at most so far, 3.7 s planned for ITER with ten times the heat put in; the lab gives 1.0 times at 1 s and 7 times at 4 s | corrected: one second now belongs to the machines so far, about four to the plan for ITER |
| "The gas is electrically charged" | textbook: a plasma as a whole is neutral, its particles are charged | corrected |
| 1,000 MW for 1.6 million homes | see electric-motors: about 400 W for a home | corrected: now 2.5 million, as in the clean-power lab |

## waves

| Claim (short) | Basis | Result |
|---|---|---|
| Planets found by the wobble of their star | [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/docs/counts_detail.html): 1,207 | corrected: was "hundreds", now "more than a thousand"; source added |
| Electronics do most of the work up to 500 Hz, up to 30 dB | [Zatorska et al. 2024](https://doi.org/10.3390/acoustics6040060) | ok |
| 70 % of the sound pressure at 150 Hz passes the foam | fitted curve of the model | model value |
| Siren: 700 Hz becomes 735 and about 670 | calculated: 736 and 668 | ok |
| Young: stripes in the shadow of a strip of card, 1803; two small openings, 1807 | [Young 1804](https://doi.org/10.1098/rstl.1804.0001), read on 24 November 1803: "a slip of card" in "the sunbeam"; the stripes vanish when one side is blocked. The openings stand in his printed lectures. OpenStax tells it as two pinholes in 1801 | corrected: was two slits in 1801; source added |
| Huygens 1678, Chladni 1787, Doppler 1842, Buys Ballot 1845 | textbook | ok |
| "Each air molecule wobbles around its own spot" | molecules fly about at 470 m/s on average (calculated for nitrogen at 20 °C); the sway of the air in a sound of 60 dB and 1,000 Hz is 11 nm (calculated) | corrected: now "each small portion of air" |
| Light and radio named as waves that shake a material | [University Physics 1, 16.1](https://openstax.org/books/university-physics-volume-1/pages/16-1-traveling-waves): electric and magnetic fields swing, no medium needed | corrected in "In plain words" and two sections |
| 1.7 cm "for a high whistle" | calculated: 1.7 cm belongs to 20,000 Hz; a whistle of 2,000 to 4,000 Hz has 9 to 17 cm | corrected: now "the highest tones that young ears can hear" |

## sound

| Claim (short) | Basis | Result |
|---|---|---|
| "Heavy traffic sits near 85 decibels" | [University Physics 1, 17.3](https://openstax.org/books/university-physics-volume-1/pages/17-3-sound-intensity): busy traffic 70; [NIDCD](https://www.nidcd.nih.gov/health/noise-induced-hearing-loss): motorcycles 80 to 110 | corrected: now "a motorbike can reach 85 decibels and more" |
| Harm from 85 decibels on; concert about 110; talk 60 | NIDCD: 85; 94 to 110; 60 to 70 | source added |
| Whisper 30 decibels | same OpenStax table: 20 at 1 m | corrected: now "20 to 30" |
| Water 1,480 m/s, steel 5,000 to 6,000 | [College Physics 2e, 17.2](https://openstax.org/books/college-physics-2e/pages/17-2-speed-of-sound-frequency-and-wavelength) | ok |
| Light waves two million times shorter than those of a call | calculated: 1.3 m against 0.55 µm | ok |
| Behind the house 8 dB quieter, a hum only 1 | computed by the lab (wave equation) | model value |
| “Bone carries deep tones best”; shares of air and bone in the chart | [Reinfeldt et al. 2010](https://doi.org/10.1121/1.3458855): bone dominates between 1 and 2 kHz for most sounds; the same paper on Pörschmann 2000: between 0.7 and 1.2 kHz, air below and above. [Toya et al. 2020](https://doi.org/10.1044/2020_JSLHR-20-00097): the bone of the temple weakens tones above 1 kHz | corrected: now “low and middle tones”; the curve for bone has its largest share at 1,000 Hz; rounded model value, said on the page; source added |
| To a sound wave this house “is small” | calculated: 4.5 m against waves of 1.32 m | corrected: now “about three waves wide” |
| A string plucked in the middle lacks every second overtone | read step by step in the lab | corrected: the lab said that number 2 is missing |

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
| Overtones are “quieter” by definition | [Wolfe, UNSW](https://newt.phys.unsw.edu.au/jw/double-reed-acoustics.html): with oboe and bassoon the lowest tone is often weaker than some higher ones, above all in low notes | corrected in the text, the definition and the story; source added |
| Plucked at 20 percent of its length the string swings in “all” patterns | calculated: sin(5π · 0.2) = 0, the fifth is missing | corrected: the lab and the stories now pluck at 22 percent |
| A pipe with one end shut sounds “an octave lower” | calculated: 147, 440, 734 Hz against 294 Hz | corrected: the lab says so only for soft blowing |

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
| "Around 1600, Galileo noticed that a hanging lamp …" | [The Galileo Project](http://galileo.rice.edu/sci/instruments/pendulum.html): letter on the pendulum in 1602; the lamp only in the biography by Viviani, set in the student years | corrected: now "around 1602", the lamp as a tale |
| In a flute "the air column picks out one note from the hiss" | [Wolfe, Flute acoustics](https://newt.phys.unsw.edu.au/jw/fluteacoustics.html): the sound in the tube moves the jet of air in and out of the hole "in just the right phase to reinforce the sound" | corrected |
| Behind two concrete walls the phone gets about one five-hundredth of the power | read step by step in the lab: −74 instead of −47 dBm, 27 dB | corrected: said a thousandth; some of the wave comes round through the doorways |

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
| "Not ionising, so it cannot break molecules" | calculated: ultraviolet of 300 nm has 4.1 eV, is not ionising by the limit of the page and still damages DNA; Wi-Fi has 10⁻⁵ eV, more than a hundred thousand times less than a bond of about 3.6 eV | corrected: the reason is now the size of the packets (section, quiz, misconception); the lab says of ultraviolet "not ionising, but can harm the skin" |
| Strong radio waves "can only warm things" | [ICNIRP 2020](https://www.icnirp.org/cms/upload/publications/ICNIRPrfgdl2020.pdf): also nerve stimulation, below 10 MHz | corrected: now "mainly" |
| Wi-Fi makes "millions" of waves for each wiggle | calculated: a symbol lasts 3.2 µs plus a pause, in Wi-Fi 6 12.8 µs ([Wi-Fi 6](https://en.wikipedia.org/wiki/Wi-Fi_6)): 10,000 to 75,000 waves | corrected: now "about ten thousand or more for each of its shapes" |
| "Higher frequencies can carry more data" | Shannon’s limit holds the width of the channel, not its frequency; the higher bands have room for wider channels | corrected: now says so |
| Speed of light for all waves | textbook: in empty space, almost the same in air | corrected: now said |
| Turning plate: "the outside is hot, the inside still cold" | the model run for 240 s: the axis of the plate lay in the strongest spot, so the very middle reached 84 to 100 °C | model corrected: pattern shifted by 3 cm; half-way up the meal now 15 °C in the middle, 27 to 36 around it, 96 at the rim |
| A glass of water takes away about 3 % of the red light | read step by step in the lab: 97 % is left after 10 cm | corrected: the lab showed 51 %, for 2 m of water |
| Two thirds of the red light are gone after three metres | read step by step in the lab: 36 % left | ok; the step now stands at 3 m |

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
| The sunset path grows "roughly as 1 / sin(elevation)" | calculated: endless at the horizon, 57 instead of 26 at 1°, 5.8 instead of 5.6 at 10° | formula removed; the page gives 38 times |

## optics

| Claim (short) | Basis | Result |
|---|---|---|
| Critical angle 42° for glass, 49° for water | calculated: 41.8 and 48.6 | ok |
| Rainbow at 42.4° (red) and 40.7° (violet) | calculated with the refractive indices in [University Physics 3, 1.5](https://openstax.org/books/university-physics-volume-3/pages/1-5-dispersion) | ok |
| "Most of" the light leaves the drop near 42° | calculated with Fresnel's formulas for n = 1.331: 88 % goes straight through, 4 % comes out after one bounce, and 36 % of that lies between 40 and 42.4° | corrected in the answer and the note: now "a small part", "brightest" near 42° |
| Straw really nearly twice as deep as it looks at this slant | calculated: 1.8 times | ok |
| The cornea does about two thirds of the bending | textbook; [University Physics 3, 2.5](https://openstax.org/books/university-physics-volume-3/pages/2-5-the-eye): "most" | ok |
| Total reflection carries signals "for thousands of kilometres" | [Nobel Prize 2009](https://www.nobelprize.org/prizes/physics/2009/popular-information/): 95 % left after 1 km, optical amplifiers; calculated: 0.6 % after 100 km | corrected: amplifiers named |
| "Glass lenses" focus light in eyes | textbook: cornea and a soft living lens | corrected |
| Past 42° "only a stump" of the bow is left | picture of the lab at 45°: a low arc on the near drops in front of the ground; the bow itself lies below the horizon | corrected: both are now said |
| In a very sharp bend hardly any light gets through the rod | read step by step in the lab: 3 % | corrected: text and lab said that “some” or “part” of it escapes |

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
| Glasses before 1300, telescope 1608, Newton 1668 | textbook | ok |
| Narrow front lens: “soft and dark” | the line of the model that sets the brightness stood behind a comment and never ran. Calculated: the light that enters the eye differs a hundredfold between 15 and 150 mm at 100 times | corrected in the lab; the difference is drawn much weaker, said on the page |
| “Craters from 2 km across” with 150 mm at only 5 times | textbook: the eye separates about 60″; calculated: 60″ / 5 = 12″, 22 km on the Moon | corrected: the lab takes the coarser of the two limits |
| Doctors look into the stomach through bundles of fibres | [Sivak 2006](https://pmc.ncbi.nlm.nih.gov/articles/PMC1856274): the camera chip has fully replaced the fibre picture | corrected: now “for decades”, today a tiny camera |
| Galileo saw four moons of Jupiter in 1609 | [NASA](https://science.nasa.gov/jupiter/jupiter-moons/): 1610 | corrected |
| The image can be watched while the figure moves to 14 cm | calculated: the image then stands at 84 cm, the bench ends before; at 16 cm it stands at 48 | corrected: now 16 cm |
| 40 photons show no stripes yet | read step by step in the lab | corrected: the lab said “stripes begin to show” after 30 |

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
| The filter passes light that swings "along its fine lines" | [College Physics 2e, 27.8](https://openstax.org/books/college-physics-2e/pages/27-8-polarization): the part of the light parallel to the long molecules is absorbed, the part across them passes | corrected in the note and the story; the lines on the filter turned by 90° |
| Straight down the filter "does not help at all" | calculated: it halves the glare and the light of the fish alike; the lab shows "50 % of the glare removed" | corrected: now "it only darkens everything" |
| "The judge Siméon Poisson" | [Arago spot](https://en.wikipedia.org/wiki/Arago_spot): member of the committee for a competition of the French Academy | corrected: the competition is now named |
| When the bubble has burst there is no film and no colour | read step by step in the lab | corrected: the lab went on speaking of colours |

## thin-films

| Claim (short) | Basis | Result |
|---|---|---|
| Each side of the film sends back 2 %, both at most 8 % | calculated for n = 1.33 | ok |
| At 460 nm the green waves cancel | calculated for the slant in the lab: 2.00 waves | ok |
| Black below about 25 nm | textbook | ok |
| Morpho shelves about 200 nm apart, eight or ten of them | [paper on two butterflies, 2014](https://doi.org/10.1038/srep05591): layers of 60 and 140 nm | ok; the lab uses eight even layers, said on the page |
| Structure seen in the 1940s with the electron microscope | textbook | ok |
| "You can tell dye and structure apart by tilting" | [Parnell et al. 2015](https://doi.org/10.1038/srep18317): the blue of the jay is structural and looks alike from various angles | corrected: tilting is now "a first test", the jay is named; the quiz asks for crushing instead; source added |
| Blue: down to the next shelf and back "is one whole wave longer" | calculated: 2 × 195 = 390 nm, with the slower light in the shelves 454 nm, a blue wave has 460 | now says that the waves are shorter there; the readout says "in air" |
| From 0 to 1000 nm the bubble ends "pale green" | colours of the model: after the first pink, green and pink take turns; pale pink at 1000 | corrected |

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
| The electric push holds you up, a quantum rule only “helps” | same section 9.1: the push at short distance comes from the exclusion principle, the electric term attracts. It also has to agree with the page on the structure of the atom | corrected in the text, the quiz, “In plain words” and the everyday line: both causes, the quantum rule “above all” |
| Socket electricity flows “steadily round a loop”; static sits “on an insulator” | textbook: alternating current swings to and fro; calculated: 1 A in 1.5 mm² of copper, less than a thousandth of a millimetre. In the story of the door handle the charge sits on the body, which conducts | corrected in the quiz and the misconception |
| A “steady pushing of charge” powers the nerves of the brain | textbook: ions cross the cell skin in short pulses (page on neurons) | corrected: nerves removed |
| The test charge “runs along the field lines” | calculated with the constants of the lab: it strays up to 4.4 cm from the line through its start | corrected |
| The field “tears electrons out of the air” | calculated: 0.001 eV across a molecule, about 12 eV are needed; textbook: free electrons are speeded up and knock out others, an avalanche | corrected in the story |
| Cling film sticks and hair stands up because “opposite charges” stay behind | the hairs carry the same charge (as told in the balloon story); for cling film the sources disagree, a sticky additive matters too | corrected: only the hair is left |
| The box needs some seconds to collect 150 joules | read step by step in the lab | the step now begins with an empty box; before it was full from the start |

## capacitors

| Claim (short) | Basis | Result |
|---|---|---|
| 139 pF, 13.9 nC, 87 billion electrons | calculated | ok |
| Defibrillator: 100 µF, 1,730 V, 150 J, more than 20 A | calculated: 149.6 J, 23 A through 75 Ω | ok |
| Beck 1947 | [Dosdall et al. 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC3984906/) lists the paper | ok |
| A finger takes about a quarter of the charge | [touch panel study, 2020](https://doi.org/10.3390/s20143986): about 30 % under a cover | ok |
| Glass 6, plastic 2.3 | textbook, typical values | ok |
| Layers of a touchscreen "thinner than a sheet of paper together" | [Corning data sheet](https://www.corning.com/microsites/csm/gorillaglass/PI_Sheets/Corning_Gorilla_Glass_7i_PI%20Sheet.pdf): cover glass 0.50 to 0.70 mm, paper has 0.1 mm | corrected: now only the strips are thinner than paper, the glass "a little over half a millimetre" |
| Leiden jar: "the jar and the hand" were the two plates | [Leyden jar](https://en.wikipedia.org/wiki/Leyden_jar): the charge sat in the water and in the hand, the glass between them | corrected: now the water and the hand |
| A public defibrillator "only shocks if it finds fibrillation" | [Pollack et al. 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5953778/): ventricular tachycardia is shocked as well | corrected: now "a rhythm that a shock can stop" |
| "A small shock reaches only some of the cells", shown at 30 J | the lab's rule run on its heart: 30 J reach no cell, 60 J 41 %, and the waves come back in all of ten tries; at 80 J 72 %, and the waves die out in all of ten | corrected: the step now uses 60 J; if the waves die out after a weak shock, the beat now returns, where the lab said "waves have survived" over a silent heart |
| Glass at 1 mm: "six times the value for air" | calculated: 334 dots needed, the lab draws at most 170 | the task now goes back to 2 mm first; the limit is said on the page |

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
| The field funnels particles from the Sun to the poles, where they light up auroras | [NOAA](https://www.swpc.noaa.gov/content/aurora-tutorial): “technically not the solar wind electrons”; the electrons come from the tail of the magnetosphere | corrected; source added |
| A doorbell chime pushes “coils and magnets against each other” | common knowledge: the coil pulls in an iron plunger, a spring pushes it back | corrected: now “coils that turn magnetic” |

## electric-motors

| Claim (short) | Basis | Result |
|---|---|---|
| Grid losses: "most countries between 5 and 10 percent" | [World Bank](https://data.worldbank.org/indicator/EG.ELC.LOSS.ZS), data for 2022: world 6.8 %, only 51 of 149 countries in that range, 73 above it | corrected: now about 7 percent worldwide, under 5 in some countries, over 15 in others; source added |
| 10 MW over 50 km: half lost at 10 kV, 0.4 % at 110 kV, 3 kW at 400 kV | calculated: 50 %, 0.41 %, 3.1 kW | ok |
| 600 A at 10 kV, 14 A at 400 kV | calculated for three-phase current | ok |
| 10 MW: "enough for about ten thousand homes" | [ODYSSEE](https://www.odyssee-mure.eu/publications/efficiency-by-sector/households/electricity-consumption-dwelling.html): 3.7 MWh a year for a home in the EU, 420 W; the clean-power lab also counts 400 W | corrected: now twenty-five thousand, and "a town" instead of "a small town" |
| Large transformers pass on 99 % | [University Physics 2, 15.6](https://openstax.org/books/university-physics-volume-2/pages/15-6-transformers): losses as low as 1 % | ok |
| Model motor: 0.48 N on each side | calculated | ok |
| Mains current "changes its direction 50 or 60 times a second" | [College Physics 2e, 20.5](https://openstax.org/books/college-physics-2e/pages/20-5-alternating-current-versus-direct-current): at 60 Hz the power peaks 120 times a second, twice each cycle | corrected on the page and in the story: now "runs to and fro 50 or 60 times" |
| Misconception "high-voltage lines carry very large currents" | the largest do: [NPTEL](https://archive.nptel.ac.in/content/storage2/courses/108101040/module%202/html/l3_s1.htm): up to 1,400 A in a line of 400 kV; calculated: 1,000 MW are 1,440 A | corrected: the wrong idea is now "the higher the voltage, the larger the current" |
| Direction of the current in the motor | calculated from the model: field to the right, push upwards on the right-hand side, so the current must come towards the viewer there; the dots ran the other way, and the red cord ended at the minus pole | corrected: dots and cords turned round; the battery turns when the voltage is below zero |

## induction

| Claim (short) | Basis | Result |
|---|---|---|
| Faraday August 1831, magnet two months later; Lenz 1834 | textbook | ok |
| Wireless charger: more than 100,000 swings a second | [Lu et al. 2015](https://doi.org/10.1109/COMST.2015.2499783): 110 to 205 kHz | ok |
| About three quarters of the energy arrives | same: 75 % at best in a Qi charger for medical implants, 70 % between portable devices at 2 mm, 72 % in a 5 W system | ok for the best position; estimated in the lab, said on the page |
| Generators make "almost all" electricity | [Ember, World](https://ember-energy.org/countries-and-regions/world/): solar cells had 8.7 % in 2025 | corrected: now "about nine tenths", solar cells named; source added |
| The field passes "through the phone as if it were air" | [TDK](https://www.tdk-electronics.tdk.com/en/373562/tech-library/articles/applications-cases/applications-cases/thin-and-efficient-power-transmission/980554): a magnetic sheet behind the coil keeps the field off the battery case, where it would make heat | corrected: only through the back; the shield is under "What the lab leaves out" |
| "Every" electric motor needs a coil in a magnetic field | [Ultrasonic motor](https://en.wikipedia.org/wiki/Ultrasonic_motor): driven by piezoelectric material, used in camera lenses | corrected: now "nearly every" |
| "Only change makes electricity" | batteries and solar cells need no change | corrected: now "a magnet makes electricity only while something changes" |
| Phone far off centre | the model: 1 % at 26 mm, then up to 26 % again, because the field returns through the coil the other way; the phone charges only above 40 % | now said on the page |

## semiconductors

| Claim (short) | Basis | Result |
|---|---|---|
| A good panel turns a fifth of sunlight into electricity | [Fraunhofer ISE](https://www.ise.fraunhofer.de/en/publications/studies/photovoltaics-report.html): modules now just under 25 % | outdated; now "a fifth to a quarter" |
| One phosphorus atom in five million: several hundred thousand times better | calculated: 1.9 against 4.4 · 10⁻⁶ S/cm | ok |
| LED 8 W instead of 60; bulb 3 W of light; very good LEDs half as much | [LED lighting efficacy 2017](https://doi.org/10.1016/j.crhy.2017.10.013): lamps 15 and 100 lumens per watt; [Nobel Prize 2014](https://www.nobelprize.org/prizes/physics/2014/popular-information/): record 300 | ok |
| Braun 1874, Ohl 1940, transistor 1947, solar cell 1954 with 6 %, Kilby 1958, red LED 1962 | textbook | ok |
| Thousands of adders on the tip of a hair | calculated: about 0.2 µm² each | ok |
| Solar cell: the border "lets electrons pass in one direction only", they "cannot come back down" | [PVEducation](https://www.pveducation.org/pvcdrom/solar-cell-operation/the-photovoltaic-effect): with no load a current the other way balances the one made by light, and that sets the voltage | corrected: few come back, more when it gets crowded |
| "The built-in push sorts them" | [Würfel et al. 2015](https://doi.org/10.1109/jphotov.2014.2363550) (abstract): not the electric field but the different conductivities of the two regions select the charges | corrected: the two layers sort them |
| Heat rays "pass right through" | calculated: true only beyond 1,107 nm; 44 % of the packets of sunlight that silicon can use (black body of 5,772 K) lie between 750 and 1,107 nm | corrected: near infrared works, "long heat rays" pass (1,400 nm in the lab) |
| "An LED skips the heat" | the lab itself: 8 W in, 2.5 W of light, the rest heat | corrected in the text and the title of the section |
| One-way effect explained "around 1930" | [Computer History Museum](https://www.computerhistory.org/siliconengine/the-theory-of-electronic-semi-conductors-is-published/): theory of electrons in crystals 1931, "satisfactory explanations" by Davydov, Mott and Schottky in 1938 | corrected |
| A transistor has "nothing to wear out" | [IEEE Spectrum](https://spectrum.ieee.org/transistor-aging): transistors do wear, slowly | corrected |
| Cell of 16 × 16 cm with 22 % | calculated from the readouts: 9.7 A × 0.55 V = 5.3 W of 25.6 W | corrected: now "about 21 %" |
| Slice drawn "thousands of times" too thick | calculated: 6.2 cm for 0.17 mm, about 360 times; upper layer 1.4 cm for less than 0.001 mm | corrected: several hundred, and more than ten thousand times |
| Behind glass the short ultraviolet waves do no harm | read step by step in the lab: 1 of 1 photon in 16 seconds | corrected: the lab still counted the damage from before the glass came |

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
| “Any light burns the skin if it is only bright enough” given as wrong | [SLAC laser safety](https://www.slac.stanford.edu/esh/eshmanual/references/laserReqGeneral.pdf): severe skin burns from strong lasers of any colour | corrected: now “gives you sunburn”, in the text, the quiz, the question of the story and the lab; burns by heat are named |
| Photoelectric effect: “one electron for each photon” | [Pedersoli et al. 2012](https://arxiv.org/abs/1201.3046): copper frees at most 4 electrons for 10,000 photons | corrected: each freed electron has taken up one photon; the higher share in the lab is said on the page |
| “Average 0.46 electronvolts at the peak” | calculated: 1,240 / 2,634 nm = 0.47; the average photon has 0.26 | corrected: the lab now gives the energy at the peak only |
| Orange stars have about 3,500 kelvin | [Astronomy 2e, 17.2](https://openstax.org/books/astronomy-2e/pages/17-2-colors-of-stars): orange 4,000, red 3,000 | corrected: now 4,000, in the text, the story and the readout |

## spectra

| Claim (short) | Basis | Result |
|---|---|---|
| Sun: three quarters hydrogen, one quarter helium, under 2 percent other | [Astronomy 2e, 15.1](https://openstax.org/books/astronomy-2e/pages/15-1-the-structure-and-composition-of-the-sun): 73.4, 25.0, the rest; [Bergemann et al. 2025](https://arxiv.org/abs/2503.05402): 73.9, 24.5, 1.6 | ok |
| Hydrogen lines 656 and 486 nm | calculated | ok |
| Fraunhofer more than 500 lines, 1814; helium 1868 and 1895; Payne 1925 | textbook | ok |
| About 70 elements found in the Sun by dark lines | [Bergemann et al. 2025](https://arxiv.org/abs/2503.05402): around 60, four more in sunspots | corrected: now "more than 60"; source added |
| The dark lines tell the share of helium | same: helium cannot be measured in this light, its share comes from the oscillations of the Sun | corrected: now said on the page; source added |
| The board shows "about seventy" lines | counted in the model: 61, since the third round 60 | corrected: now "about sixty" |
| Depth and width of the dark lines | simplified in the model | model value, said on the page |
| Yellow street lamps show "only a few thin lines", which depend on the gas "and on nothing else" | [Sodium-vapor lamp](https://en.wikipedia.org/wiki/Sodium-vapor_lamp): high pressure spreads the line into a broad spectrum | corrected: now the neon sign, and the blurred lines of dense gas |
| The flame test speaks of strontium, the lab shows barium | the step sets barium: a green flame, bands from 500 to 560 nm | corrected: the text now follows the picture |
| "No dark lines fit: helium hides" | the red helium line at 667.8 nm stood under a weak iron line at the same place | iron line taken off the board |
| 486 nm: "blue" in the lab, "blue-green" on the page | the quantum lab draws the limit at 475 nm | corrected: same limit now |
| With too little power the laser beam dies | read step by step in the lab | corrected: the lab said “the light is building up” while it died down |

## quantum

| Claim (short) | Basis | Result |
|---|---|---|
| Janssen and Lockyer saw the helium line during an eclipse | [Physics Today](https://physicstoday.aip.org/news/helium-discovered): Janssen in August 1868 during one, Lockyer two months later without | corrected; source added |
| Lines of hydrogen, sodium, mercury, neon | textbook (NIST values) | ok |
| Depth of the traps in a glow star | typical values | model value, said on the page |
| Balmer 1885, Bohr 1913 and 1922, Einstein 1917 | textbook | ok |
| White light through cool hydrogen has dark lines at the four visible places | [Astronomy 2e, 17.3](https://openstax.org/books/astronomy-2e/pages/17-3-the-spectra-of-stars-and-brown-dwarfs): cool hydrogen takes light only from its lowest state; the visible lines are strongest at about 10,000 K | corrected: the guess is now about sodium. In the lab a cool gas takes out only lines that start from the lowest step (sodium 589.0 and 589.6 nm); the other gases lose no visible colour. Said on the page |
| Firework colours come from the "atoms" of the metals | [Küblböck 2020](https://doi.org/10.5282/edoc.26496): atoms for sodium; strontium, barium and copper chloride for red, green and blue | corrected on the page and in the quiz |
| "In most real lasers the exit mirror lets out only a few hundredths" | [Helium-neon lasers](https://www.rp-photonics.com/helium_neon_lasers.html): losses below 1 % per round trip; [simple laser diodes](https://www.rp-photonics.com/fabry_perot_laser_diodes.html): the bare end of the crystal is the mirror; calculated for a refractive index of 3.3 to 3.5: 70 % goes out | corrected: now one hundredth for helium-neon, "can be more than half" for tiny lasers |
| An atom takes in a photon “only if” it matches a gap | [Astronomy 2e, 5.5](https://openstax.org/books/astronomy-2e/pages/5-5-formation-of-spectral-lines): with enough energy the electron is removed; calculated for hydrogen: every photon above 13.6 eV, shorter than 91 nm | corrected: the condition holds for a step, and for visible light in the guess |
| Fluorescent tubes owe their colour directly to the mercury atoms | [College Physics 2e, 30.5](https://openstax.org/books/college-physics-2e/pages/30-5-applications-of-atomic-excitations-and-de-excitations): the coating of the glass gives off the visible light | corrected; source added |
| Schrödinger and Heisenberg both used wavefunctions | [Heisenberg](https://www.nobelprize.org/prizes/physics/1932/heisenberg/facts/): 1925, matrices; [Schrödinger](https://www.nobelprize.org/prizes/physics/1933/schrodinger/facts/): 1926, a wave equation | corrected |
| Drop to step 1 “more than five times bigger” than to step 2 | calculated: 6.4, 5.0, 4.6 and 4.4 times from steps 3 to 6 | corrected: now “four to six times” |
| 61 of 100 muons arrive | read step by step in the lab: 44 of 66, 68 of 112 | ok; the lab now counts only muons whose flight has ended, before it showed 9 of 33 |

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
| What flies out "is often heavier than the protons themselves" | [ALICE 2015](https://arxiv.org/abs/1504.00024): 4.49 pions, 0.57 kaons and 0.25 protons for each unit of rapidity, so 85 % are pions with a seventh of the mass of a proton | corrected: now light pieces, but together far heavier than the two protons |
| Bananas "send out a few antimatter particles a day" | calculated: 13 decays a second, 0.001 % of them with a [positron](https://en.wikipedia.org/wiki/Potassium-40): 11 a day; positrons of at most 0.5 MeV stop within about 2 mm | corrected: now "about a dozen", and they do not get out |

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
| Nucleus a hundred-thousandth of the atom's width; a pea in a football stadium | [Chemistry 2e, 2.3](https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism): about 100,000 times, a blueberry in a stadium; calculated for carbon to iron in 250 m: 4 to 12 mm, so the pea fits 1 in 30,000, not 1 in 100,000. Calculated from measured radii: carbon 24,000 to 53,000 times, iron 26,000, gold 21,000 | corrected: now "tens of thousands of times narrower"; the pea stays |
| "Empty space filled by electrons" | [Chemistry 2e, 2.3](https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism): "electrons occupy almost all of an atom’s volume" | corrected in the text and the quiz |
| Gold foil: "one in several thousand bounced sharply back" | [Geiger and Marsden 1909](https://www.chemteam.info/Chem-History/GM-1909.html): 1 in 8,000 from thick platinum (see atomic-structure in the chemistry record) | corrected: gold foil and platinum plate are told apart |
| Uranium-238 in "A crowd of atoms" turns into thorium-234 | textbook: thorium-234 has a half-life of 24 days, the chain ends as lead-206, as the page says | corrected in the readout; "One nucleus" keeps thorium-234 |
| Method ends "up to 50,000" years | the lab says so only past 50,000 | corrected: now "past 50,000" |
| Chest X-ray 14 µSv | [UK government](https://www.gov.uk/government/publications/ionising-radiation-dose-comparisons/ionising-radiation-dose-comparisons): 0.014 mSv, two average days | ok |
| All steps of the three stories | read step by step in the lab, at four moments of each step | ok; the step with lost pieces now lasts until the picture is complete |

## internet

| Claim (short) | Basis | Result |
|---|---|---|
| Every piece travels on its own, with address and time to live; the ends number, confirm and repeat | [RFC 791](https://www.rfc-editor.org/rfc/rfc791), [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293), read in the passages used | ok |
| About 1,500 bytes in a piece | [RFC 894](https://www.rfc-editor.org/rfc/rfc894): the largest data field on Ethernet is 1,500 bytes | ok |
| Routers find the shortest way from tables, exchange news with neighbours, need seconds to minutes after a break | [Peterson & Davie, 3.4](https://book.systemsapproach.org/internetworking/routing.html) | ok |
| Light: 200,000 km/s in glass, 300,000 in space | [Peterson & Davie, 1.5](https://book.systemsapproach.org/foundation/performance.html) | ok |
| Over 99 % of data between continents by cable; 17–22 mm thick; damage mostly by fishing and anchors | [Clare et al. 2025](https://doi.org/10.1007/s00445-025-01832-1) | ok |
| Over 1.5 million km of cable, about 200 faults a year | [TeleGeography](https://www2.telegeography.com/submarine-cable-faqs-frequently-asked-questions); Clare et al. give 1.7 million km | ok |
| Layers of a cable; amplifiers about every 70 km, fed through copper; first glass cable across the Atlantic 1988 | [Carter et al. 2009](https://www.iscpc.org/documents/?id=132) | ok |
| 12 pairs of 25 Tbit/s = 300 Tbit/s (Dunant, in use since 2021) | [Papapavlou et al. 2022](https://doi.org/10.3390/telecom3020015); 60 million films calculated with 5 Mbit/s each | ok |
| London–New York 6,600 km of cable, 66 ms there and back | calculated along eight points at sea plus 12 % slack (chosen); Papapavlou et al. give about 6,250 km for New York–Bude, and Bude lies about 330 km from London: together 6,580 km, so the slack fits | model value, said on the page |
| Satellite at 35,786 km: 78,000 km one way, 520 ms there and back | calculated from the geometry, satellite above the equator half-way between the two places | ok |
| Low satellites at 550 km | [Pan et al. 2023](https://arxiv.org/abs/2307.06863); the way of 6,440 km and 43 ms are calculated for a relay from satellite to satellite | ok; the page says that this is not yet the rule |
| Under 150 ms one way hardly disturbs a talk, 400 ms is the limit | [ITU-T G.114](https://www.itu.int/rec/T-REC-G.114-200305-I/en) | ok; the lab's words "slight delay" from 150 ms there and back are our choice |
| 5 million bits a second for Full HD, 15 for 4K | [Netflix](https://help.netflix.com/en/node/306); 1.5 for the small picture is chosen | ok |
| The player plays one second a second from a store; choosing the quality by the store prevents stops; a store of 240 s | [Huang et al. 2014](https://arxiv.org/abs/1401.2209) | ok; 30 s, the start at 4 s and the steps at 12 and 22 s are our choice |
| A web without a centre survives losses, 1964 | [Baran 1964](https://www.rand.org/pubs/research_memoranda/RM3420.html) | ok |
| Davies and the word packet, four computers in 1969, Cerf and Kahn 1974 | [Leiner et al.](https://www.internetsociety.org/internet/history-internet/brief-history-internet/) | ok |
| A way across a continent passes ten to twenty routers; a good line loses far fewer than one in a hundred | general knowledge, no source opened | ok |
| All steps of the three stories; 1,234 to 2,183 and back | read step by step in the lab, at four moments of each step; calculated again | ok; the lab now gives the first digit of large numbers (“about 6 with 15 zeros”) |
| Eight small letters: a blink against several months on the same card | calculated: 138,675 a second on 16 cards make 8,667 for one, so 139 days | corrected: said “some thousand” and “weeks” |

## encryption

| Claim | Basis | Result |
|---|---|---|
| Two people can agree on a secret in public; one needs no carrier for keys | [Diffie & Hellman 1976](https://ee.stanford.edu/~hellman/publications/24.pdf) | ok |
| Open lock from two primes: m to the power e, remainder by n; the signature is the lock in reverse | [Rivest et al. 1978](https://people.csail.mit.edu/rivest/Rsapaper.pdf), abstract and the passages used | ok |
| 61 × 53 = 3,233 with 17 and 2,753; 1,234 becomes 2,183 and back | calculated, and again by the lab | ok |
| The browser agrees on a fresh key by Diffie-Hellman, the site proves itself with a certificate; the length of the data stays visible | [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446) | ok |
| Mixing: powers of 2 divided by 2,579 | calculated; prime and start are chosen; colours are only a picture and follow the secret numbers | model value, said on the page |
| Search prime after prime: 30 digits 29 seconds, 60 digits 459 million years | calculated with √n / ln √n primes and 10¹² tries a second (chosen) | model value, said on the page |
| A record published in 2020 split 240 digits with about 1,000 years of work of one core; 250 digits took 2,700 | [Boudot et al. 2020](https://eprint.iacr.org/2020/697), full text in the copy on [arXiv](https://arxiv.org/abs/2006.06197), introduction and last page read | ok; the work is now named on the page |
| 617 digits | calculated: a key of 2,048 binary digits | ok |
| 160 thousand million guesses a second against an old rule | [measured with hashcat on one RTX 4090](https://gist.github.com/Chick3nman/32e662a5bb63bc4f51b847bb422222fd): MD5 164 GH/s | ok |
| 140 thousand a second against a slow rule | [Hive Systems](https://www.hivesystems.com/blog/are-your-passwords-in-the-green): 138,675 a second on 16 cards, bcrypt cost 10 | ok |
| 8 letters under a second, 8 of 94 signs 5 hours, 16 letters 4,300 years, 6 words 22,000 years | calculated: half of all possible ones at that rate | ok |
| Length instead of rules about signs, compare with a list of known passwords, at most 100 wrong tries | [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) | ok |
| 7,776 words drawn by five dice | [EFF 2016](https://www.eff.org/deeplinks/2016/07/new-wordlists-random-passphrases) | ok |
| Ten thousand million passwords on the lists of known ones | order of magnitude, chosen; Hive Systems counts 2.6 thousand million new ones for 2025 | model value |
| A browser shows another sign than a padlock since 2023 | [Chromium Blog](https://blog.chromium.org/2023/05/an-update-on-lock-icon.html) | ok |
| New standards against quantum computers in 2024 | [NIST](https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards) | ok |
| Kerckhoffs 1883; Ellis and Cocks, made public in 1997 | [Kerckhoffs](https://www.petitcolas.net/kerckhoffs/index.html); [Ellis](https://cryptome.org/jya/ellisdoc.htm) | ok |
| Caesar's shift, bank card, car key, messenger | general knowledge, no source opened | ok |
| 10 spare numbers repair only 4 at the weakest level | table of the standard for size 2: some capacity is kept back against wrong readings | the page now says why it is not 5 |
| All steps of the three stories; sums of the barcode | read step by step in the lab, at four moments of each step; calculated again | ok |

## error-codes

| Claim | Basis | Result |
|---|---|---|
| The pattern in the lab is a real QR code | built by the rules in [Nayuki](https://www.nayuki.io/page/creating-a-qr-code-step-by-step); all four levels were read by an independent program (ZXing) as “Hello, world!”; 600 random tests: 4, 8, 11 and 14 damaged numbers always repaired, one or two more never | ok |
| Four levels, about 7 to 30 per cent; groups of eight tiles; the usual level is 15 per cent | [DENSO WAVE](https://www.qrcode.com/en/about/error_correction.html) | ok |
| 44 numbers, 16 for the text at the strongest level, 34 at the weakest | standard tables for size 2; checked by the independent reader | ok |
| A sticker on 12 per cent damages 9 numbers, on 25 per cent 19 | calculated by the lab for this pattern and this sticker | model value |
| Not found when a big square is covered | [DENSO WAVE](https://www.qrcode.com/en/history/): the squares are for finding the code; the limit of three hidden tiles is chosen | model value, said on the page |
| Weights 1 and 3 from the left, sum a multiple of ten | [GS1](https://www.gs1.org/services/how-calculate-check-digit-manually) | ok |
| Every single wrong digit shows; a swap of neighbours that differ by five does not, one in nine of the unequal pairs | calculated: 10 of 90 pairs; places 1 to 12 tried | ok |
| The barcode and the QR code on the boards can really be read | pictures of the lab given to ZXing: 4006381333931; “Hello, world!” without a sticker and with 12 per cent covered; nothing with 25 per cent, with few spare tiles, or with a big square hidden, as the story says | ok |
| Four signs with three guards repair one mistake; the computer that gave up at weekends | [Hamming 1950](https://archive.org/details/bstj29-2-147) | ok |
| Shares of wrong messages for 4, 7 and 12 balls | calculated, formulas on the page | ok |
| Fewest mistakes below a certain speed | [Shannon 1948](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf) | ok |
| Voyager 2 used Reed-Solomon codes at Uranus and Neptune; turbo codes, close to the limit, came in 1993 | [Rice 2024](https://doi.org/10.3390/e26080694) | ok |
| Four hours to Neptune | calculated: 30 times 8.3 minutes | ok |
| Bank accounts, books, discs, digital television | general knowledge, no source opened | ok |
| All steps of the three stories | read step by step in the lab, at four moments of each step | ok; small files are now given in exact bytes, before a photo shrank from 2.6 to “2.6 thousand” |

## digital-images

| Claim | Basis | Result |
|---|---|---|
| Points, three numbers of 0 to 255, brightness and two colour parts, eye less good at colour, blocks of 8 × 8, 64 patterns, rounding, zigzag, runs of zeros | [Peterson & Davie, 7.2](https://book.systemsapproach.org/data/multimedia.html); [ITU-T T.81](https://www.w3.org/Graphics/JPEG/itu-t81.pdf), read in the passages used | ok |
| The lab's JPEG is a real one | same tables and steps; compared with the library Pillow at seven qualities: size of the picture data 110 against 99 bytes (quality 5), 840 against 823 (75), 1,948 against 1,913 (95); mean difference of the points 1.5 to 3 of 255 | ok; header of about 340 bytes left out, said on the page |
| Quality 75: 823 of 10,368 bytes, one 13th; 17.5 of 64 patterns; quality 10: 4.6; quality 5: one 105th | calculated by the lab for this picture | model value |
| 12 million points × 3 = 36 million bytes; the file on a phone is about ten times smaller | calculated; the factor is an order of magnitude, matching the lab | ok |
| 256 steps, 17 million colours | calculated: 2²⁴ = 16.8 million | ok |
| Runs and short signs for frequent things in PNG and ZIP | [PNG](https://www.w3.org/TR/png-3/), [RFC 1951](https://www.rfc-editor.org/rfc/rfc1951) | ok |
| Drawing 94, photo 2,572, chance 4,625 of 2,592 bytes | calculated: runs in rows, one Huffman code for colours, one for lengths, and the list of colours | model value, said on the page |
| There is a floor for packing without loss | [Shannon 1948](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf) | ok |
| First scanned picture 1957, 176 points a side, a three-month-old | [NIST 2007](https://www.nist.gov/news-events/news/2007/05/fiftieth-anniversary-first-digital-image-marked) | ok |
| Newer formats need a quarter to a half less room | [Google](https://developers.google.com/speed/webp): WebP 25 to 34 % less than JPEG; about half for HEIC and AVIF is general knowledge | corrected: said “about half the room” for all |
| Huffman 1952; sensor filters; PNG halves a photo; television of eight million points | general knowledge, no source opened | ok |
| 54 tonnes fill two large lorries | a large lorry carries some 25 tonnes | corrected: said one |
| All steps of the three stories | read step by step in the lab, at four moments of each step | ok |

## growth

| Claim | Basis | Result |
|---|---|---|
| 2⁶³ = 9.2 million million million grains on the last square, twice that less one in all | calculated; [MathWorld](https://mathworld.wolfram.com/WheatandChessboardProblem.html) | ok |
| A grain weighs 25 milligrams, a litre of rice 0.8 kilograms | [rice from Nepal, 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7450303/): 13 to 26 g for 1,000 grains, 0.81 to 0.88 g/cm³; we take the upper end and a loose heap | ok, said on the page |
| Heaps: 48 cm to 5 km high, slope 34 degrees | calculated as a cone; the slope is chosen | model value, said on the page |
| 553 million tonnes of rice a year; the last square is 417 harvests | [FAO](https://www.fao.org/worldfoodsituation/csdb/en/), December 2026: 552.7 million tonnes, milled; calculated | ok; the brief changes every month |
| Square 41: 27,500 tonnes, a cargo ship; Everest 8,849 m; highest building 828 m | calculated; heights are general knowledge | ok |
| Pond: full after ten doublings, half one doubling before | calculated | ok |
| Brake (doubling takes twice as long) from day 24: full on day 36; from day 12: day 48; taking half away wins one doubling | calculated by the lab | ok |
| People guess exponential growth far too low; a scale in tens helps | [Hutzler et al. 2021](https://doi.org/10.1098/rsos.201574) | ok |
| Telling the doubling time instead of the growth rate helps | [Schonger & Sele 2020](https://doi.org/10.1371/journal.pone.0242839) | ok |
| Covid-19 at first doubled about once a week | [Li et al. 2020](https://doi.org/10.1056/NEJMoa2001316): 7.4 days in Wuhan | ok |
| Rule of 70; 2 per cent 35 years, 7 per cent 10, 20 per cent 3.8 | calculated: ln 2 / ln(1 + r); [OpenStax College Algebra 6.7](https://openstax.org/books/college-algebra-2e/pages/6-7-exponential-and-logarithmic-models) for the doubling time | ok |
| One step of magnitude: ten times the swing, 32 times the energy | [USGS](https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity) | ok |
| Mundurucu people space numbers as on a scale in tens; disputed | [Dehaene et al. 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2610411/), abstract and part of the text read; a [comment](https://doi.org/10.1126/science.1164773) (abstract read) offers another reason | ok, said in the story |
| Weights from bee to airliner | general knowledge, typical values | ok |
| Napier 1614, slide rule; paper, rumour and piano | general knowledge and calculation, no source opened | ok |
| Dijkstra 1959 has three pages | pages 269 to 271 | corrected: said a page and a half |
| All steps of the three stories; eight cards: 16 against 15 comparisons | read step by step in the lab, at four moments of each step; tried in the lab | ok |

## algorithms

| Claim | Basis | Result |
|---|---|---|
| Spread from the start, settle the nearest crossing, note where it was reached from | [Dijkstra 1959](https://ir.cwi.nl/pub/9256), read in full (three pages); [Sedgewick & Wayne 4.4](https://algs4.cs.princeton.edu/44sp/) | ok |
| Prepared maps answer in milliseconds or less for a continent | [Bast et al. 2015](https://arxiv.org/abs/1504.05140), the comparison in the section on experiments read: all approaches “in milliseconds or less” | ok |
| Town: 83 of 96 crossings, 17.7 minutes; with a jam 20.2; aimed 72 | calculated by the lab on a made-up map | model value, said on the page |
| 13,953 ways to the station with at most four streets more than the fewest | counted by the lab, no crossing twice | model value |
| One by one about n²/4 comparisons, backwards n²/2, best case n − 1 | [Sedgewick & Wayne 2.1](https://algs4.cs.princeton.edu/21elementary/); average of 300 random decks of 32 cards in the lab: 265 | ok |
| Pile by pile between ½ n log₂ n and n log₂ n; no comparing recipe can do much better | [Sedgewick & Wayne 2.2](https://algs4.cs.princeton.edu/22mergesort/); average in the lab: 121 | ok |
| 16 cards: 88 against 45; 32 cards: 281 against 121; 8 cards: 15 against 16 | calculated by the lab for its own mixed decks | model value |
| A million cards: 4 minutes against 19 thousandths of a second | calculated with a thousand million comparisons a second (chosen) | model value, said on the page |
| Halving: 10 looks for 1,024, 20 for a million, 33 for all people | calculated; [Sedgewick & Wayne 1.1](https://algs4.cs.princeton.edu/11model/) and [3.1](https://algs4.cs.princeton.edu/31elementary/) for the method | ok |
| Nobody knows a fast recipe for the shortest round trip; open question | [Clay Mathematics Institute](https://www.claymath.org/millennium/p-vs-np/) lists it as unsolved | ok |
| Dijkstra on the café terrace in Amsterdam, twenty minutes, no pencil | [interview, Charles Babbage Institute](https://conservancy.umn.edu/server/api/core/bitstreams/7a97387c-e045-4647-925c-d6d94a312f6e/content) | ok |
| Al-Khwarizmi, Euclid, Lovelace, von Neumann | general knowledge, no source opened | ok |

## machine-learning

| Claim | Basis | Result |
|---|---|---|
| Layers of adders with dials, turned step by step in the direction that makes the error smaller; a hiker who feels the way downhill | Stanford CS231n: [neural networks](https://cs231n.github.io/neural-networks-1/) and [optimization](https://cs231n.github.io/optimization-1/), passages read | ok |
| 2,490 dials; 10, 88, 96 and 98 of 100 right after 0, 400, 4,000 and 6,000 pictures | trained live by the lab on digits that it draws itself, test on 300 others | model value, said on the page |
| A 7 taken for a 1 with 97 %, a 3 for an 8 with aimed specks of 25 %, for a 4 on its side with 91 %, a house for a 0 with 33 % | calculated by the lab, the same on every visit | model value |
| Small aimed changes flip the answer with high confidence; the many small pushes add up | [Goodfellow et al. 2014](https://arxiv.org/abs/1412.6572), abstract read | ok |
| Pictures of nothing recognised with 99.99 % | [Nguyen et al. 2014](https://arxiv.org/abs/1412.1897), abstract read | ok |
| Machines pick up side features of their examples | [Geirhos et al. 2020](https://arxiv.org/abs/2004.07780), abstract read; the cow on the beach and the wolf in the snow are told as made-up cases | ok |
| A program of 2020 with 175 thousand million dials that predicts text | [Brown et al. 2020](https://arxiv.org/abs/2005.14165), abstract read | ok |
| Always taking the likeliest word gives dull, repeating text | [Holtzman et al. 2019](https://arxiv.org/abs/1904.09751), abstract read | ok |
| Programs invent plausible falsehoods | [Kalai et al. 2025](https://arxiv.org/abs/2509.04664), abstract read | ok |
| Shannon wrote sentences word by word from a book in 1948 | [Shannon 1948](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf), section 3, passage read | ok |
| 58 words, 60 sentences; chances and copied pieces | counted by the lab in a text written for this page | ok |
| Networks of the 1950s, 1986, three reasons for the leap after 2010; face unlock, X-rays, job letters | general knowledge; 1986 seen in the [Wikipedia article](https://en.wikipedia.org/wiki/Backpropagation) on backpropagation | ok |
