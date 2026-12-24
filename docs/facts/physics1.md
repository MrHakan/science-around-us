# Physics, part 1: where the numbers come from

Notes for maintainers: the measured facts, chosen values and corrections in 28 ideas about mechanics, heat and fluids, and what each one rests on. Checked in December 2026. Trivial numbers and plain arithmetic that was right are not listed.

Results: `ok`, `corrected: was …`, `source added`, `now "about"`, `removed`, `model value, said on the page`. "Textbook" means that it stands in every introductory textbook; no paper was opened for it. "Calculated" means recomputed by hand or with the lab's own formulas.

## levers

| Claim (short) | Basis | Result |
|---|---|---|
| Wheelbarrow: 45.0 kg, 7.50 cm, 1.02 m, 32.4 N | [OpenStax 9.5](https://openstax.org/books/college-physics-2e/pages/9-5-simple-machines) | ok |
| Biceps 470 N for 63.7 N, more than seven times | [OpenStax 9.6](https://openstax.org/books/college-physics-2e/pages/9-6-forces-and-torques-in-muscles-and-joints): 7.38 times | ok |
| Door closer 18 N·m: shut below 60 cm at 30 N, 180 N needed at 10 cm | calculated | model value, said on the page |
| 3,600 N at the bumper: 1,440 N with 0.5 m, 240 N with 3 m | calculated | ok |
| Who could lift 3,600 N (367 kg) by hand | [Guinness World Records](https://www.guinnessworldrecords.com/world-records/heaviest-deadlift.html): 510 kg in a deadlift, 2025 | corrected: was "too heavy for anyone", now "for almost anyone" |
| Your whole weight fails below about 1.1 m | calculated for 70 kg: 1.05 m, next slider step 1.1 m | ok |
| Jack: 12 N without rubbing, about 40 N with it, a third of the work reaches the car | calculated: 11.5 N and 38 N, 30 % | model value, said on the page |
| 20 turns: 25 m of hand travel for 8 cm | calculated | ok |
| The compressor squeezes the gas until it is hot | read step by step in the lab | corrected: in this step the compressor was resting |

## engines

| Claim (short) | Basis | Result |
|---|---|---|
| Share of the fuel's energy that moves a petrol car | [US Department of Energy, FOTW 1044](https://www.energy.gov/cmei/vehicles/articles/fotw-1044-august-27-2018-12-30-energy-put-conventional-car-used-move-car): 12 to 30 % | corrected: was "a quarter to a third", now "in everyday driving only about a fifth"; source added |
| A petrol engine at its best turns a third of the fuel into motion, or a little more | [OpenStax 7.6](https://openstax.org/books/college-physics-2e/pages/7-6-conservation-of-energy), table 7.2: 30 %; [Honda R&D](https://global.honda/en/technical-review/PDF/027-2/027-2_1e.pdf): 39 % for the best engines on sale | added, so that the page fits the third given in "electrolysis" |
| How much slower than on the road the engine runs | calculated: 50 turns a second on the motorway against 0.35 in the first step, 143 times | corrected: was "several hundred times slower than on the road", now "more than a hundred times slower than on the motorway" |
| Best power stations about 60 % | [GE on Nishi-Nagoya](https://www.ge.com/news/press-releases/ges-ha-gas-turbine-delivers-second-world-record-efficiency/): record 63.08 % | ok |
| Fridge: boils at −20 °C, 60 °C behind the compressor | [Ali et al. 2025](https://doi.org/10.1007/s44189-025-00079-x): −23 °C and 70 °C in a freezer | ok |
| Fridge carries 1.6 times its electricity | no source for 1.6 found; one measured freezer (same paper) had 1.7 to 2.45 | corrected: was "typical of a household fridge", now "a rounded value for a household fridge" |
| Heat pump gives two to five; brings in how much from outside | calculated from the topic page: one to four more | corrected: story said "two to four more units" |
| About two for one at −15 °C | [Gibb et al. 2023](https://doi.org/10.1016/j.joule.2023.08.005), full text not open; reviews of it report above 2 at −20 °C for the best models | ok |
| Peak 50 times air pressure, 400 °C from squeezing alone, efficiency 28 to 45 % | calculated with the lab: 50, 402 °C, 28 % at 4 and 45 % at 14 | model value, said on the page |
| Gas hotter than 2,000 °C | textbook (about 2,500 K); the lab peaks at 1,960 °C and does not show it | ok |
| Carnot limits 66 % and 8; lab heat pump 3.3, 42 % of the limit | calculated: 0.664, 7.95, 3.34 | model value, said on the page |
| Carnot 1824, died 1832 aged 36; Thomson 1852 | textbook | ok |
| At 100 % humidity as many molecules return as leave | read step by step in the lab: 50 left, 44 came back | corrected: the lab still counted the molecules of the dry air before |
| On Everest potatoes are hard after half an hour | read step by step in the lab | the step now runs for 34 minutes, before for 14 |

## phase-changes

| Claim (short) | Basis | Result |
|---|---|---|
| 334, 2257, 2.1 and 4.18 kJ per kg | textbook; [Chemistry 2e 10.3](https://openstax.org/books/chemistry-2e/pages/10-3-phase-transitions) | ok |
| 2430 kJ per kg at skin temperature | [review of sweat evaporation](https://doi.org/10.1113/EP093011): 2430 at 30 °C, 2415 at 37 °C | ok |
| Two to four million sweat glands | [Baker 2019](https://doi.org/10.1080/23328940.2019.1632145) | ok |
| One litre of sweat cools the body by about ten degrees; 675 W | calculated: 2430 kJ over 70 kg, 9.9 degrees | ok |
| Cooling by sweat, 464 W for each square metre | calculated: heat transfer of 5.0 W/m²K × 16.5 K/kPa × 5.62 kPa. [de Dear 1997](https://doi.org/10.1007/s004840050035), abstract: 3.4 standing and 3.3 seated in still air, 10.3·v^0.6 in moving air, so 5.0 belongs to 0.3 m/s | corrected: was "still air", now air that drifts past at about 0.3 m/s, and a third less in still air |
| On a stove, heat lost to the kitchen | [ACEEE 2014](https://www.aceee.org/files/proceedings/2014/data/papers/9-702.pdf): gas range 30 to 42 % useful | corrected: was "about half", now "on a real gas flame more than half"; source added |
| 120 °C at twice the pressure; 70 °C on the highest mountain | calculated with the vapour pressure curve | ok |
| Potatoes four times as fast at 120 °C | calculated: 85 kJ/mol gives 4.03 | model value, said on the page |
| Steam cushion a tenth of a millimetre | [review in Heat Mass Transfer](https://doi.org/10.1007/s00231-020-02967-x): 100 µm | ok |
| Switch from hissing to floating 150 to 300 °C | depends on metal and roughness, same review | model value, said on the page |
| Popcorn: 180 °C, ten times normal pressure | [Virot 2015](https://doi.org/10.1098/rsif.2014.1247): 180 °C, about 10 bar | ok |
| Up to forty times the volume | [Damasceno Junior 2021](https://doi.org/10.1016/j.crfs.2021.12.011): over 40 ml per gram for the best line | ok |

## ship-stability

| Claim (short) | Basis | Result |
|---|---|---|
| IS Code: 0.15 m, 0.20 m, 25°, 0.055 and 0.09 m·rad; 24 m; 1 July 2010 | [MSC.267(85)](https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.267%2885%29.pdf), text read | ok |
| Roll period constant 0.41 | same code: 0.373 + 0.023 B/d − 0.043 L/100 = 0.407 | ok |
| KB 3.00 m, BM 5.56 m | calculated | ok |
| Righting lever 0.6 m at 20°, 1.6 m at 40° | calculated for the box hull: 0.66 and 1.62 | ok |
| Twice as wide a tank, eight times the effect | calculated | ok |
| 40 cm of water, almost 800 tonnes, 500 cars | calculated: 820 t on the full width, less inside the walls | ok |
| Herald of Free Enterprise, 6 March 1987, 193 dead | [MAIB](https://www.gov.uk/maib-reports/flooding-and-subsequent-capsize-of-ro-ro-passenger-ferry-herald-of-free-enterprise-off-the-port-of-zeebrugge-belgium-with-loss-of-193-lives) | ok |

## heat

| Claim (short) | Basis | Result |
|---|---|---|
| Copper thousands of times better than wood, ten thousand times better than air | [OpenStax 1.6](https://openstax.org/books/university-physics-volume-2/pages/1-6-mechanisms-of-heat-transfer), table 1.5: 390, 0.08 to 0.16, 0.023 | source added (was the chapter's title page) |
| Joule and falling weights; heat needed for water | [OpenStax 1.4](https://openstax.org/books/university-physics-volume-2/pages/1-4-heat-transfer-specific-heat-and-calorimetry) | source added |
| Skin 30 °C on wood, 21 °C on steel, nearly four times the flow; 57 and 40 °C at 60 °C | calculated from the heat grip of skin, pine and steel: 29.8, 21.1, 3.8 times, 58, 40 | ok |
| Wind chill holds up to 10 °C and above 5 km/h | [US National Weather Service](https://www.weather.gov/safety/cold-wind-chill-chart): 50 °F, 3 mph | source added |
| 5 °C and 30 km/h feel like 0 °C | calculated with the official formula: 0.05 °C | ok |
| Bare cheek drops from 24 to 14 °C | the lab's own heat balance; no measurement at 5 °C found | model value |
| Thermos: above 60 °C after twelve hours, 83 °C after three | the lab's loss figures | model value, said on the page |
| Thompson 1798, Joule 1840s | textbook | ok |
| During the first second both cars roll on at full speed | read step by step in the lab | corrected: they were already braking in the second half of the step |

## motion-graphs

| Claim (short) | Basis | Result |
|---|---|---|
| Time to react | [Green 2000](https://doi.org/10.1207/sthf0203_1): 0.7 s when expected, 1.25 s for brake lights, 1.5 s for a surprise | corrected: was "about a second", now adds "one and a half if something surprises you"; source added. The story now says that its one second is a quick driver |
| Braking 7 m/s² dry, 4.5 m/s² wet | [Lorenčič 2023](https://doi.org/10.3390/su15086945): friction 0.55 to 0.80 and 0.40 to 0.65 on smooth asphalt | model value, said on the page |
| 5.0 and 19.8 m; 13 and 37 m; 31 m wet | calculated, with one second to react (now said in the maths section) | ok |
| The slow car stops before a ball 15 m ahead | calculated: 13.3 m with one second, 17.5 m with one and a half | corrected: now "with this quick driver" |
| 107 km/h on average between the cameras | calculated: 2 km in 67 s | ok |
| Merton scholars, Oresme about 1350, Galileo about 1604 | textbook | ok |

## scale

| Claim (short) | Basis | Result |
|---|---|---|
| Sizes from proton to galaxy | [OpenStax 1.1](https://openstax.org/books/university-physics-volume-1/pages/1-1-the-scope-and-scale-of-physics) | source added (was the chapter's title page) |
| Observable universe 93 billion light-years | textbook; NASA pages say 92 | ok |
| Half a million carbon atoms span a hair of 0.08 mm | calculated: 0.15 nm each | ok |
| Nucleus 30,000 times narrower than the atom | calculated: 5 fm in 0.15 nm | ok |
| Apple as big as the Earth: atoms of 2 to 3 cm | calculated: 2.4 cm | ok |
| Ant at 5 m weighs as much as an elephant | calculated: 3 mg × 10⁹ = 3 tonnes | ok |
| Legs hold 50 times the ant's weight | round guess | model value, said on the page |
| What happens to the person when “Zoom” goes left | the lab, looked at: the person grows out of the picture | corrected: was "The person shrinks away" |
| Big trials of a medicine that helps 20 in 100 | read step by step in the lab: 9 in 10 trials show +8 to +33 in 100 | corrected: the lab said “within ±31” |

## evidence

| Claim (short) | Basis | Result |
|---|---|---|
| Lind: twelve sailors in 1747, citrus in the Navy in 1795 | [James Lind Library](https://www.jameslindlibrary.org/articles/james-lind-and-scurvy-1747-to-1795/) | ok |
| One patient fit after six days | textbook (Lind's own report) | ok |
| Hand timing spreads by 0.1 s | [Faux and Godolphin 2019](https://doi.org/10.1119/1.5085437): standard deviation 0.10 s from 4,304 times | ok |
| Ten per group, real help of 20 in 100: one trial in four misses it | calculated: 24.5 % show no gain or a loss | ok |
| Gaps of 20 or 30 in 100 are common by luck | calculated: 49 % of trials have 20 or more | ok |
| New medicines are approved after trials with a comparison group | [Downing 2014](https://doi.org/10.1001/jama.2013.282034): 87 % of the deciding trials in the US, 2005 to 2012; [Agrawal 2023](https://pubmed.ncbi.nlm.nih.gov/36580315/): 176 uses against cancer approved without one, 2002 to 2021 | corrected: was "only approved after", now "most"; source added |
| Squeezed quickly to a third, the air in the pump can pass 100 °C | calculated for no loss of heat: 293 K × 3^0.4 = 455 K, 182 °C; read step by step in the lab: 181 °C at most | corrected: the lab showed 893 °C at half the room, because its piston was nearly as fast as its molecules |
| Air let out of the pump gets cold | read step by step in the lab: −12 °C | ok; the lab started at 10 °C, now at 20 °C |

## atoms

| Claim (short) | Basis | Result |
|---|---|---|
| The lab has how many particles | the model: 160 | corrected: was "about a hundred" |
| 1.7 × 10²¹ molecules in a drop | calculated for 0.05 ml | ok |
| 500 m/s, billions of bumps a second | textbook | ok |
| Squeezed to a third, air can pass 100 °C | calculated: up to 180 °C without loss | ok |
| What jitters in Brownian motion | [Pearle 2010](https://arxiv.org/abs/1008.0039): specks from inside the pollen; a grain of about 100 µm is too large | corrected: was "pollen grains"; source added |
| Feynman's one sentence | his own question in his first lecture, [quoted here](https://www.themarginalian.org/2012/09/11/richard-feynman-lectures-on-physics/); the lecture site itself did not open | corrected: was "was once asked" |
| What cools when a gas pushes | a fridge and most [spray cans](https://www.explainthatstuff.com/aerosolcans.html) cool because a liquid evaporates; rising air cools by swelling, the usual way clouds form ([US National Weather Service](https://www.weather.gov/source/zhu/ZHU_Training_Page/clouds/cloud_development/clouds.htm)) | corrected: was "Fridges and spray cans use this"; source added |
| Einstein 1905, Perrin 1908, Nobel Prize 1926 | [Nobel Prize](https://www.nobelprize.org/prizes/physics/1926/perrin/facts/) | ok |

## forces-motion

| Claim (short) | Basis | Result |
|---|---|---|
| Voyager 1 coasts "without a single push" | [NASA 2017](https://science.nasa.gov/missions/voyager-program/voyager-1-fires-up-thrusters-after-37-years): thrusters fire tiny puffs to point the antenna | corrected: the puffs are now mentioned; source added |
| Static and sliding friction | [OpenStax 6.2](https://openstax.org/books/university-physics-volume-1/pages/6-2-friction) | source added (two that said nothing about the page removed) |
| Bus: 210 N at 3 m/s², 490 N in an emergency | calculated for 70 kg | ok |
| Astronaut 0.4 and 1.2 m/s | calculated for 100 kg | ok |
| Rocket gas at 3 km/s | textbook | ok |
| How many molecules the rocket throws out | calculated for 5 kg a second at 20 g/mol: 1.5 × 10²⁶ every second | corrected: was "billions of them", now "far too many to count" |
| Galileo's second ramp | [Two New Sciences](https://galileoandeinstein.phys.virginia.edu/tns_draft/tns_160to243.html): he timed balls on one ramp, showed the equal height with a pendulum and a nail, and says that the corner spoils it for ramps | corrected: was "noticed that a ball … climbed back up an opposite ramp", now an argument; source added |
| Skating is easiest at about −7 °C | read step by step in the lab: 7 N at −7 °C, 16 N at −20 °C | corrected: the lab said “best for skating” at −20 °C too |

## friction

| Claim (short) | Basis | Result |
|---|---|---|
| Wood on wood slides at 27 degrees | [OpenStax 6.2](https://openstax.org/books/university-physics-volume-1/pages/6-2-friction), table 6.1: 0.5, so 26.6° | ok |
| Ice: easiest near −7 °C; friction at −90 °C | [Weber 2018](https://doi.org/10.1021/acs.jpclett.8b01188), text and figure 1: 0.01 at −7, 0.33 to 0.47 at −90, 0.5 at −100 °C | corrected: the lab had 0.02 and 0.21, now 0.01 and 0.36, fitted to the measured points; "more than ten times" is now "more than thirty times" |
| Friction of a 75 kg skater at −7 °C | 0.01 (Weber 2018, "similar to that obtained in actual ice skating"): 7.4 N. Fast skates have less: 0.005 to 0.006, de Koning 1992 as quoted in [this paper of 2021](https://doi.org/10.1017/jog.2021.97) | corrected: was "about 15 newtons", now "about 7" (story and lab) |
| Rise of the friction between −7 and 0 °C | depends on the shape of the slider (Weber 2018) | model value, said on the page |
| Ice at −90 °C as a floor | Weber 2018: at −100 °C like steel on glass | corrected: was "you could walk as if on a rough floor", now "about as badly as on dry glass" |
| How far a skater's weight lowers the melting point | [Rosenberg 2005](https://doi.org/10.1063/1.2169444), text read: "by only a few degrees" | corrected: was "much less than one degree" |
| Faraday suggested a liquid film in 1859 | [Rosenberg 2005](https://doi.org/10.1063/1.2169444); he had spoken of it in a lecture in 1850 | ok |
| Tyre pushes away 12 litres a second | calculated: 3 mm × 18 cm × 22 m/s | ok |
| Speed at which a smooth tyre floats | NASA rule of 1963, 94 km/h at 220 kPa | model value, said on the page |
| Gecko: half a million hairs a foot, a tenth of a hair thick, hundreds of branches, 30 degrees | [Autumn 2000](https://doi.org/10.1038/35015073), not open; known figures of the paper | ok |
| Da Vinci, Amontons 1699, Coulomb 1780s, Bowden and Tabor | textbook | ok |
| In the end all five balls of the cradle swing together | read step by step in the lab: after 37 s | corrected: the lab still said that one ball flies out as fast as the first came in; its balls now lose a little more energy in each click |

## collisions

| Claim (short) | Basis | Result |
|---|---|---|
| 50 km/h is a fall from ten metres | calculated: 9.8 m | ok |
| 12, 28 and 8 times the weight; eight times more without a belt | calculated: 11.6, 28.1, 7.9; 94 without a belt | model value, said on the page |
| The stop takes 120 thousandths of a second | calculated: 122 | ok |
| Mercedes-Benz patent of the early 1950s | [Wikipedia, Béla Barényi](https://en.wikipedia.org/wiki/B%C3%A9la_Bar%C3%A9nyi), patent DE 854157 on a poster of the German patent office | source added |
| Royal Society 1668, Newton 1687 | textbook | ok |
| The best angle on flat ground is 45° | read step by step in the lab: 44°, because the launcher stands 40 cm high | ok |
| A flat shot does not fit through the ring without touching | read step by step in the lab | corrected: the lab said only “In” |

## projectiles

| Claim (short) | Basis | Result |
|---|---|---|
| 14.7 m, 0.64 s, 41 degrees from the height of a hand | calculated: 41.4 at 2.1 m | ok |
| Shot putters 30 to 40 degrees | [Lenz and Rappl 2010](https://arxiv.org/abs/1007.3689): average of top athletes 37 to 38 | ok |
| Long jumpers about 20 degrees | [Linthorne 2005](https://doi.org/10.1080/02640410400022011): 15 to 27 | ok |
| 1.7 m/s less for each radian | Linthorne 2001, abstract confirms the effect, not the number | model value, said on the page |
| Table tennis ball loses half its speed within a few metres | calculated: 5.3 m | ok |
| Best free throw 52 to 60 degrees, professionals about 53 | [Barzykina 2017](https://arxiv.org/abs/1702.07234): 52, and an average of 53.4 to 54.6 | ok |
| Basketball at 68 degrees climbs to | calculated with the lab: 8.11 m/s from 2.1 m, 4.98 m | corrected: was "about six metres", now "five" |
| Table tennis ball from 12 to 14 m/s | calculated with the lab: 6.7 to 7.7 m; steel ball 15.1 to 20.3 m | corrected: was "hardly gets any farther", now "gains only about one metre" |
| Inked ball across a steep board, probably 1592 | [Renn 2000](https://doi.org/10.1017/s0269889700003859), text of the [preprint](https://www.mpiwg-berlin.mpg.de/sites/default/files/migrated/p97.pdf) read; the year is the authors' conclusion | corrected: the ink was wrongly given to the experiment of 1608; source added |
| Ramp and table, 1608 | [Breiland 2022](https://doi.org/10.1088/1361-6404/ac93c6) on folio 116v: measured distances, close to the rule, no ink; the year is textbook | corrected: was "the marks fitted a parabola" |
| Robins 1740s | textbook | ok |

## drag

| Claim (short) | Basis | Result |
|---|---|---|
| 90 kg on 8.5 m of canopy: 5.9 m/s | calculated: 5.7 with the 1.2 kg/m³ given on the page, 5.9 with the lab's 1.12 | corrected: the thinner air is now named |
| More than two metres of gap "has mixed" the air | the lab's curve still spares 29 % at 2.5 m | corrected: now "the help shrinks by about a third" |
| Up to 49 per cent less push on the second rider | [Barry 2014](https://doi.org/10.1016/j.proeng.2014.06.131) | ok |
| 300 W, 110 W saved at 40 km/h, more than 250 W at 55 | calculated | model value |
| Raindrops 2 to 9 m/s, 6.5 m/s for 2 mm | [Gunn and Kinzer 1949](https://doi.org/10.1175/1520-0469%281949%29006%3C0243:ttvoff%3E2.0.co;2) | ok |
| Drop from 2 km without air: 700 km/h, 900 times the energy | calculated: 713 km/h, 930 | ok |
| Skydiver 55 m/s, 200 km/h | [Skydiver model 2022](https://doi.org/10.1016/j.ifacsc.2022.100207): about 60 m/s in wind tunnels | ok |
| Wind on a rider in the slipstream | calculated: half the push means about 70 % of the wind speed | corrected: was "hardly any wind in the face", now "much less" |
| Car on the motorway | [OpenStax 5.2](https://openstax.org/books/college-physics-2e/pages/5-2-drag-forces): over 50 % of the power used goes against the air; calculated: 70 to 80 % of the push at 100 to 130 km/h; most of the fuel's energy is lost as heat (see engines) | corrected: was "burns most of its fuel against the air", now "works mostly against the air" |
| Birds flying in a V | [Portugal 2014](https://doi.org/10.1038/nature12939), abstract: behind and to one side, in the rising air from the wings of the bird ahead | corrected: was "the same trick" as the slipstream; source added |
| Fall speed of fog droplets | not checked, no source opened | removed: was "a few centimetres in a second", now without a number |
| Newton 1710, Garnerin 1797 | textbook | ok |

## circular-motion

| Claim (short) | Basis | Result |
|---|---|---|
| 0.41 of the weight; the roundabout ends at 37 km/h | calculated, grip 0.9 | ok |
| Dryer: 530 times the weight, 127 km/h, sticks from 60 turns a minute | calculated: 526, 126.7, 61 | ok |
| 50 g of water left in 100 g of cotton | class limits of the energy label | model value, said on the page |
| Bucket: limit of 2.0 s for one metre | calculated | ok |
| Huygens 1659, Descartes 1640s | textbook | ok |
| With the arms pulled in there is more than twice as much energy of motion | read step by step in the lab: 49 and 22 joules | corrected: the step showed arms half way and 30 joules |

## spin

| Claim (short) | Basis | Result |
|---|---|---|
| 0.6 to 1.4 turns a second, 2.8 with weights | the lab's rods and weights | model value |
| The best skaters reach five or six turns a second | record of 342 turns a minute, from memory; no source opened | ok |
| Cat of two cylinders, 1969 | [Kane and Scher](https://doi.org/10.1016/0020-7683%2869%2990086-9) | ok |
| Bicycle equations of 2007, bicycle without gyroscopic effect of 2011 | [Meijaard 2007](https://doi.org/10.1098/rspa.2007.1857), [Kooijman 2011](https://doi.org/10.1126/science.1201959) | ok |
| Rider and frame of the model bicycle: 85 kg | Meijaard 2007, table 1: "rear body and frame assembly" | corrected: was "a rider of 85 kilograms" |
| What brakes the Earth | [Stephenson 2016](https://doi.org/10.1098/rspa.2016.0404): the day grows by 1.8 ms per century, the tides alone would give 2.3 | corrected: was "hardly anything out there to brake it", now the tides, "about two thousandths of a second" in a century; source added |
| Which end of a leaning top draws the circle | [OpenStax 11.4](https://openstax.org/books/university-physics-volume-1/pages/11-4-precession-of-a-gyroscope): the lower end stays on its spot | corrected: was "its tip", now "its upper end" |
| Kepler 1609, Euler and Bernoulli 1740s, Marey 1894 | textbook | ok |
| The Moon needs 27 days | read step by step in the lab | corrected: 28 days; the lab had left out the pull of the Moon on the Earth |

## gravity

| Claim (short) | Basis | Result |
|---|---|---|
| 7.67 km/s, 92 minutes, 89 %, 10.9 and 11.2 km/s | calculated from mass and radius of the Earth | ok |
| Tides: two bulges, orbits | [OpenStax 13.6](https://openstax.org/books/university-physics-volume-1/pages/13-6-tidal-forces), [13.4](https://openstax.org/books/university-physics-volume-1/pages/13-4-satellite-orbits-and-energy) | source added (two general ones removed) |
| Moon: 88,000 km sideways and 10,000 km down in a day; hits after five days | calculated: 88,300, 10,070, 4.8 | ok |
| Hammer and feather, 1971 | [NSSDC](https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo_15_feather_drop.html) | ok |
| GPS satellites "without firing their engines" | [SatNews 2020](https://satnews.com/2020/06/03/2nd-space-operations-squadron-sets-new-standard-and-performs-first-gps-iii-maneuver/): they fire thrusters to keep their place; no source found for how often | corrected: the quiz now says small thrusters, now and then, to correct their place |
| MICROSCOPE: less than one part in a hundred million million | [Touboul 2022](https://doi.org/10.1103/PhysRevLett.129.121102): precision of 10⁻¹⁵ | ok |
| In 1990 the tower was close to falling | read step by step in the lab: the step ends at 5.5 degrees in 1987 | corrected: it ran on to 2003, after the rescue |

## bridges

| Claim (short) | Basis | Result |
|---|---|---|
| Alcántara finished about the year 106 | [Wikipedia](https://en.wikipedia.org/wiki/Alc%C3%A1ntara_Bridge): 104 to 106 | ok |
| Alcántara "still carries traffic" | [The Objective](https://theobjective.com/economia/transporte/2025-10-20/viaducto-circulacion-puente-romano-alcantara/): a new viaduct took over the vehicles on 20 October 2025; the [regional government's plan](https://www.juntaex.es/w/proyecto-nuevo-puente-alcantara) leaves the old bridge to people on foot | corrected: now "carried road traffic until 2025"; source added |
| Push at the foot of the arch | calculated with the lab (0.6 m, 20 t, place −40): 68 t; bridge 85 t, with the lorry 105 t | corrected: was "as strong as the weight of the whole bridge", now "two thirds of the weight of bridge and lorry" |
| Number of equations | counted in the lab: bridge 12 joints, 21 bars, 3 supports; crane 39 joints, 74 bars, 4 supports | corrected: was "21 of them … and 74", now 24 equations for 21 bars and 78 for 74 |
| Half circle needs 0.107 of its radius | textbook result for arches | ok |
| Pisa: 23.4 degrees; edge pressed almost twice as hard | calculated: tan = 9.8/22.6; 1.9 times at 5.5° | ok |
| Pisa: ten thousand cars, sunk three metres, set back by half a degree | [Squeglia and Viggiani 2022](https://doi.org/10.1201/9781003308867-49): settlement 3 m, 2000 arcseconds; 14,500 t | ok |
| What nearly brought Pisa down | [Burland 2003](https://doi.org/10.3208/sandf.43.5_63) and [Squeglia and Viggiani 2022](https://doi.org/10.1201/9781003308867-49): leaning instability, which depends on the stiffness of the soil and not on its strength | corrected: was "the point where the clay gives way", now "close to falling over" (story, page, readouts, chart) |
| Topples on the clay at about 6 degrees | [Burland 2003](https://doi.org/10.3208/sandf.43.5_63): in the calculation any tilt beyond 5.44° was already unstable | model value, said on the page |
| When the lean began | [Burland 2003](https://doi.org/10.3208/sandf.43.5_63): 0.2° to the north until 1272, then to the south: 0.6° in 1278, 1.6° in 1360 | corrected: was "in the twelfth century", now "a hundred years later"; the model's first tilts now point north |
| Why building stopped | [Burland 2003](https://doi.org/10.3208/sandf.43.5_63): "the reason for stoppage is not known"; the pauses did let the clay grow firmer | removed: "forced by wars" |
| A quarter of the length swings twice as fast | read step by step in the lab | corrected: the lab said that such a clock would be 30 minutes early after one hour; it is 60 |
| Without springs the jolts are more than twice your weight | read step by step in the lab: 2.28 | corrected: said “several times” |

## springs

| Claim (short) | Basis | Result |
|---|---|---|
| Pendulum: 0.2, 1.2 and 7 % at 10, 25 and 60 degrees; 40 s a day for a millimetre | calculated: 43 s | ok |
| Clocks wrong by a quarter of an hour, then by less than a minute | [Wikipedia, Pendulum clock](https://en.wikipedia.org/wiki/Pendulum_clock) | ok |
| Richer at Cayenne: two and a half minutes a day; Hooke 1678 | textbook | ok |
| Clock wheel moves on by one tooth for each swing | the lab: 30 teeth, 60 ticks a turn; [Wikipedia, Anchor escapement](https://en.wikipedia.org/wiki/Anchor_escapement): 30 teeth and one turn a minute | corrected: half a tooth at every tick (story and note) |
| Bungee: 41 m, 23 m of stretch, three times the weight | calculated with the lab's rope (100 N/m, some loss): 3.1 | model value |
| Climbing rope: 5 m and how many times the weight | calculated with the lab: 4.8 m, 8.4 times (9.1 without losses) | corrected: was "nine times", now "more than eight times" |
| Watch crystal 32,768 times a second | textbook | ok |
| The train rolls until it stands still in the valley | read step by step in the lab: 265 of 295 kJ are heat, the rest is height | corrected: the step ended while the train still did 32 km/h |

## energy

| Claim (short) | Basis | Result |
|---|---|---|
| Joule's value | he measured about 4.16 joules per calorie | corrected: was "exact same amount … about 4.184", now "today's value is about 4.18" |
| 500 kcal lift 70 kg by 3 km | calculated: 3,045 m | ok |
| Tennis ball: 1.36 m, 74 cm, 40 cm from 2.5 m | calculated, 54 % each time; the rules of tennis ask for 53 to 58 % | ok |
| Bouncy ball loses a fifth, contact of 5 ms | textbook order of size | ok |
| 80 km/h at the bottom of 30 m | calculated: 87 without friction | ok |

## thermal-expansion

| Claim (short) | Basis | Result |
|---|---|---|
| Eiffel Tower in summer | Disputed: the press says 12 to 15 cm, the tower's own site "a few millimetres". Calculated: 300 m × 12 millionths × 40 = 14 cm | corrected: was "up to 15 centimetres taller on a hot summer day", now the result of the rule from 0 to 40 °C |
| 1.2 mm per metre and 100 degrees; eight tonnes for a thumb-thick rod | calculated for 20 mm: 79 kN | ok |
| Bridge: 7.8 cm for 100 m; 2,700 tonnes when jammed | calculated | ok |
| Bridge of 250 m | calculated: 19.5 cm for the 65 degrees of the story, 21 cm for the lab's full 70 | corrected: was 21 centimetres, now "about 20" |
| Time for the heat to get through 9 mm of glass | calculated with the lab's heat conduction: the outer face has lost a tenth of the difference after 21 s, half after 64 s | corrected: was "several seconds", now "about a minute" |
| Where bimetal strips are found | a fuse melts and has no strip; circuit breakers have one ([Maurelli 2021](https://doi.org/10.1016/j.ifacol.2021.08.460)) | corrected: was "irons, ovens and fuses" |
| Brass grows 16 times as much as invar | calculated: 19 and 1.2 millionths | ok |
| Oven glass a quarter of steel, a third of ordinary glass | textbook: 3.3, 12 and 9 millionths | ok |
| Glass breaks at 40 N/mm² | typical value | model value, said on the page |
| Harrison 1726, Guillaume 1896 and 1920, Timoshenko 1925 | textbook; [Timoshenko](https://doi.org/10.1364/josa.11.000233) | ok |
| At 60 °C the pressure in the can is almost three times as high | read step by step in the lab: 11.8 and 4.2 bar | said “more than doubled” |

## gas-laws

| Claim (short) | Basis | Result |
|---|---|---|
| Balloon hovers with three people at | calculated with the lab: 75.0 °C | corrected: was 78 degrees (text and step setting) |
| Lift with 30 °C outside | calculated with the lab: 535 kg | corrected: was 550 kilograms |
| Can bursts at | calculated with the lab: 16 bar at 74 °C | corrected: was "about 80 degrees an ordinary can", now "about 75 degrees the can in our model"; readout and chart of the lab now say "this can" too |
| 16 bar as bursting pressure | [49 CFR 178.33-8](https://www.law.cornell.edu/cfr/text/49/178.33-8): not below 240 psig, about 17 bar above the air | source added, model value, said on the page |
| 4, 9 and 16 bar at 20, 50 and 75 °C | calculated: 4.2, 9.3, 16.4; propane and butane mix | ok |
| Liquid gas takes more than 200 times the room as gas | calculated from the densities at 20 °C: 224 (isobutane) to 268 (propane) | ok |
| How much of the liquid boils off when the can bursts | calculated from the heat content at 74 °C: 49 % for butane, 59 % with 40 % propane. [Venart 2000](https://www.icheme.org/media/10225/xv-paper-10.pdf): the rest becomes a fine mist that can burn with the cloud | corrected: was "all the liquid", now "about half", the rest as mist; source added |
| Pressure at 50 °C | calculated with the lab: 2.2 times that at 20 °C, 3.0 times that at 10 °C | corrected: was "twice the pressure of a cool day", now "more than twice the pressure at room temperature" |
| Balls in "Piston" | the model: 152 at the normal amount of gas; 0.0079 mol are 4.8 × 10²¹ molecules | corrected: was "a few hundred", now "about 150" |
| Where the name "the bends" comes from | [Scottish Diving Medicine](https://www.sdm.scot.nhs.uk/decompression-illness/): first used for the stoop of bridge builders back from caissons in the 19th century | corrected: was named after divers; source added |
| 750 kg of lift at 95 °C; 10 to 20 °C adds 3.5 % | calculated: 748, 3.53 % | ok |
| Haldane's goats, 1908 | [Boycott 1908](https://doi.org/10.1017/s0022172400003399) | ok |
| All 100 balls on one side: 1 in 10³⁰ | 2^100 | ok; the page showed the raw code of the raised number |

## entropy

| Claim (short) | Basis | Result |
|---|---|---|
| 1 in 1,024; 1 in 1.2 × 10¹⁸; 1 in 10³⁰ | calculated | ok |
| A billion looks a second since the universe began are not enough | calculated: 4 × 10²⁶ | ok |
| Ten million billion billion molecules in a mug | calculated: 8 × 10²⁴ | ok |
| Boiled egg protein refolded in 2015 | [Yuan 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4388321/): lysozyme | ok |
| Egg white unfolds between 60 and 85 °C | textbook | ok |
| A single bead in a laser trap | [Wang 2002](https://doi.org/10.1103/PhysRevLett.89.050601) tested the fluctuation theorem; the theorem dates from [1993 and 1994](https://en.wikipedia.org/wiki/Fluctuation_theorem) | corrected: was "the exact rare rates Boltzmann's statistics predict"; source added |
| Carnot 1824, Clausius 1854 and 1865, Snow 1959 | textbook | ok |

## chaos

| Claim (short) | Basis | Result |
|---|---|---|
| Useful for about ten days, up to five days more | [Zhang 2019](https://doi.org/10.1175/jas-d-18-0269.1) | ok |
| Double pendulum 7.5 per second, 1992 | [Shinbrot 1992](https://doi.org/10.1119/1.16860), not open; known figure of the paper | ok |
| 350,757 tosses, 50.8 % | [Bartoš 2025](https://doi.org/10.1080/01621459.2025.2516210) | ok |
| 13 doctors, best 68 in 100 | [Clark 2009](https://doi.org/10.1503/cmaj.091733) | ok |
| Model weather doubles its errors in two days | Lorenz's 40-place model | model value, said on the page |
| Ordinary hand differs by 6 per cent | a guess | model value, said on the page |
| A submarine that sinks is a little heavier than the water it pushes aside | read step by step in the lab: 100.5 % | the lab now shows this difference; before both forces read 100 % |

## pressure-buoyancy

| Claim (short) | Basis | Result |
|---|---|---|
| Who found that only depth counts | [Museo Galileo](https://catalogue.museogalileo.it/object/ApparatusForShowingHydrostaticParadox.html): Stevin first, Pascal with vessels; the barrel story is probably a legend | corrected: was "In the 1640s Pascal demonstrated with barrels", now Stevin 1586 and Pascal in a book printed in 1663 (the only date the source gives); source added |
| Depth at which ears hurt | [Middle ear barotrauma in diving](https://pmc.ncbi.nlm.nih.gov/articles/PMC8313771/): 38 % of those affected at 0 to 4 m, 43 % at 5 to 9 m | corrected: was "most people within the first two or three metres", now "many people within the first few metres" |
| Densities of steel, sea water, ice, Dead Sea; 98 kPa per 10 m | textbook, [OpenStax 14.1](https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure) | source added (two general ones removed) |
| Hull of 654 kg/m³, two thirds under water; icebergs 90 % | calculated | ok |
| Plimsoll, 1876 | textbook | ok |

## fluid-flow

| Claim (short) | Basis | Result |
|---|---|---|
| 0.4 and 1.6 m/s, 12 cm lower | calculated | ok |
| Hose: 2 m/s, three times as fast with a thumb, almost twice with a short hose | calculated with the lab: 1.9, 6.6, 3.4 m/s | model value, said on the page |
| Brake: more than 50 bar, six times the area, 550 m under water | calculated: 55 bar | ok |
| Brake discs and brake oil | Wikipedia, [Disc brake](https://en.wikipedia.org/wiki/Disc_brake): usually cast iron; [Brake fluid](https://en.wikipedia.org/wiki/Brake_fluid): most are based on glycol ethers, not oil | corrected: now "iron discs" and "brake fluid" |
| Flower sprayer works with a jet of air | [Wikipedia, Spray bottle](https://en.wikipedia.org/wiki/Spray_bottle): modern ones pump the liquid itself, old ones with a rubber ball used air | corrected: now an old perfume sprayer |
| Shower curtain | [D. Schmidt in Scientific American](https://www.scientificamerican.com/article/why-does-the-shower-curta/): his computer model shows a whirl with low pressure in its middle, not Bernoulli's principle | corrected: was "towards the fast air and water" |
| Honey ten thousand times as sticky as water, ten times runnier at 40 °C, seven times stickier at 5 °C | calculated with the lab's curve: 14 Pa·s, 10.6, 7.3; usual order of size | model value, said on the page |
| Bernoulli 1738, Venturi 1797, Poiseuille about 1840 | textbook | ok |
| On flat milk the rings meet only by chance | read step by step in the lab: 13 to 15 groups of 15 rings | corrected: the lab said “floating things gather” |

## surface-tension

| Claim (short) | Basis | Result |
|---|---|---|
| What soap does to the tension | [OpenStax 11.8](https://openstax.org/books/college-physics-2e/pages/11-8-cohesion-and-adhesion-in-liquids-surface-tension-and-capillary-action), table: 0.0728 and 0.0370 N/m | corrected: was "less than half", now "about half" (page and quiz); the readout with soap was 30, now 37 mN per metre |
| Strider: 0.0046 N against 0.0001 N, more than forty times; limit at 7 cm | calculated: 46 times, 6.9 cm | ok |
| Cube 6 cm², ball 4.8 cm² | calculated | ok |
| Franklin 1774, Pockels 1891 | textbook | ok |
| Water-repellent edge stops the dribble | [Duez 2009](https://arxiv.org/abs/0910.3306), printed in 2010 | ok |
| Tea lets go at 25 cm a second | adjusted | model value, said on the page |
| The lift carries the 65 tonnes of the plane | read step by step in the lab | corrected: the lab showed 63 tonnes; the air goes down at 22 km/h, not 21 |

## flight

| Claim (short) | Basis | Result |
|---|---|---|
| 106 tonnes of air a second, 6 m/s, 21 km/h | calculated: a tube as wide as the span | ok |
| Stall beyond about 15 degrees | textbook | ok |
| Square sails 60 to 70 degrees, modern sails about 40 | textbook seamanship (six points of the compass are 67.5°); no source opened | ok |
| Free kick without spin: the wall or a miss | calculated with the lab at 26 m/s: wall up to 5°, goal at 6 to 8°, wide from 9° | corrected: the narrow gap is now named |
| Free kick with 8 turns a second bends by four metres | calculated: side force 7.6 m/s², lift number 0.21 | model value |
| Cayley 1799, Lilienthal's 2,000 glides, Wrights' 200 wings, Magnus 1852 | textbook | ok |
| One ball, pure luck | read step by step in the lab, at four moments of each step | corrected: 132 balls fell in this step; now 11 |
| Half of the classes of 23 | read step by step in the lab, at four moments of each step | corrected: no match was in sight where the text showed one, and the count mixed classes of different sizes |
| Leap days | calculated: they make a match less likely, by almost nothing | corrected: said more likely |
| The lab starts with an illness of one in a thousand | the question to predict asks for it | corrected: it was one in 910 |

## chance

| Claim (short) | Basis | Result |
|---|---|---|
| The share settles on the chance in the long run | [OpenStax Statistics 3.1](https://openstax.org/books/statistics/pages/3-1-terminology) | ok |
| One way to the far bin, 252 to the middle with ten rows | calculated: C(10,0) = 1, C(10,5) = 252 | ok |
| Three middle bins: 66 in 100 with ten rows, 58 with fourteen | calculated from the binomial | ok |
| Four times as many measurements halve the spread | calculated: the spread of a mean falls with √N | ok |
| Birthdays: 11.7 % for 10 people, 50.7 % for 23, 97.0 % for 50, 99.9 % for 70; 253 pairs out of 23 | calculated: 1 − 365!/((365−n)! 365ⁿ) | ok |
| About 70 in 100 for 30 people, 435 pairs | calculated | ok |
| Even birthdays, no leap day, no twins | our simplification; all of them make a match a little likelier | said on the page |
| Test: 1 ill in 1,000, finds 99 %, clears 95 % → 51 positives, 1 ill, about 2 in 100 | calculated with Bayes's rule | ok |
| Clearing 99.5 % instead: about 18 in 100 | calculated | ok |
| People understand "out of a thousand" better than percentages | [Hoffrage et al. 2015](https://doi.org/10.3389/fpsyg.2015.01473): natural frequencies raise correct inferences by about 37 points | ok |
| Screening programmes are judged on more than this one number; a positive needs a second test | [EUSOBI position paper 2017](https://doi.org/10.1007/s00330-016-4612-z) | ok |
| Pascal and Fermat 1654; Bernoulli's law of large numbers 1713; de Moivre 1733; Galton's quincunx; Bayes 1763 | [Galton 1889](https://archive.org/details/naturalinherita01galtgoog), pp. 63–65 (the board with pins in quincunx order); [Bayes & Price 1763](https://zenodo.org/records/1432246), pp. 370–382 (Price’s letter, propositions 1–6); the other dates are encyclopaedia knowledge | ok |

## mechanisms

| Claim | Basis | Result |
|---|---|---|
| Pins in two pieces, pressed down by springs, right key brings them to the right position; idea used in Egypt about 4,000 years ago; father and son Linus Yale; flat key, patent of 1861 | [Lemelson-MIT](https://lemelson.mit.edu/resources/linus-yale), read; [Abetta](https://abetta.com.au/history-of-yale-pin-tumbler-lock/), excerpt read, which gives patents of 1865 | ok; the page says “the 1860s” |
| Not explained on purpose: how locks are opened without a key | — | — |
| 8 depths for each pin, 8ⁿ keys | our assumption and sum | said to be more than real |
| Freely chosen pace of the legs, about 60–100 turns a minute | [Schmidt et al. 2022](https://doi.org/10.70252/PQEW7182), abstract; [Dunst et al. 2024](https://doi.org/10.3389/fphys.2024.1343601), abstract; “above 80” in Hebisz 2024; band 70–100 in a manufacturer's guide | rule of thumb |
| 22 km/h with 100 W, 5 km/h on 8 %, push of 6.5 and 29 kg | our sum: 85 kg, rolling 0.006, air ½·1.2·0.5·v², cranks 17 cm, wheel 2.1 m | ok |
| Eye-pointed needle, second thread by a shuttle, patent 1846, claim upheld in court | [Smithsonian, Howe](https://www.si.edu/object/1846-elias-howe-jrs-sewing-machine-patent-model%3Anmah_630930), read | ok |
| Turning hook 1851, stationary bobbin 1852 | [Smithsonian, Wilson](https://www.si.edu/object/1851-allen-b-wilsons-patent-model-sewing-machine%3Anmah_1071027), read | ok |
| Loop bulges as the needle rises, hook turns twice a stitch in many machines, several hundred stitches a minute, loops below with a loose upper thread, chain loses a few percent, electric cars mostly with one gear | general knowledge, no source opened | ok |
