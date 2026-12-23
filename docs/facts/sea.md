# Facts behind the sea ideas

Where the numbers and claims of the path “Science at sea” come from. For maintainers. Basis: a link to a source that was opened, “calculated”, or “textbook”.
| All steps of the three stories | read step by step in the lab | ok |

## ship-loading

| Claim (short) | Basis | Result |
|---|---|---|
| Wave bending moments +190 C L²B Cb and −110 C L²B (Cb + 0.7), least section modulus C L²B (Cb + 0.7), 175 N/mm² | [IACS UR S11](https://eclass.uniwa.gr/modules/document/file.php/NAFP134/Presentations/UR_S11.pdf) (copy of Rev. 2; the coefficients of the moments were read there) | ok |
| Limits in port for the lab’s ship: +7.0 and −6.3 GN·m | calculated from S11 with L = 320 m, B = 57.6 m, Cb = 0.82: 16.87 − 9.88 and 16.87 − 10.60 | ok |
| Energy Concentration broke at about 17.9 GN·m; length 313 m | [Gordo, Guedes Soares and Faulkner 1996](https://doi.org/10.5957/jsr.1996.40.1.60) quote 17,940 MN·m from Rutherford and Caldwell | ok |
| July 1980, Rotterdam: middle tanks emptied before the fore and aft tanks, ship split at the jetty | [Christian Science Monitor, 23 July 1980](https://csmonitor.com/1980/0723/072324.html) | ok |
| Bending moments per loading plan: all −4.8, middle −11.1, ends +20.5, ballast +6.5 GN·m | calculated: integration along the hull with 121 stations; closes to zero at the bow | model value, said on the page |
| Real bend about 15 cm (middle tanks), about 50 cm at the ends plan | calculated with EI = 340,000 GN·m² from the least section modulus | ok |
| Steel weight, fuel, tank size, breaking moment used for this ship | chosen; displacement 303,000 t at 19.4 m is typical of a very large tanker | model value, said on the page |
| Ring 300 mm, lines 230 × 25 mm, 540 mm from the ring, F and TF aft, the others forward | [46 CFR 42.13-25](https://www.law.cornell.edu/cfr/text/46/42.13-25) and [42.13-30](https://www.law.cornell.edu/cfr/text/46/42.13-30) | ok |
| Tropical and winter line 1/48 of the summer draught; winter North Atlantic 2 inches more, only up to 328 ft | [46 CFR 42.20-75](https://www.law.cornell.edu/cfr/text/46/42.20-75) | ok |
| 13 cm deeper in fresh water; 12 t per centimetre | calculated: 6,560 t, 90 × 15.2 × 6 m, densities 1,000 and 1,025 kg/m³ | ok |
| Load lines compulsory in 1876, position fixed later; conventions of 1930 and 1966 | [Royal Museums Greenwich](https://www.rmg.co.uk/stories/maritime-history/samuel-plimsoll-ship-safety), [IMO](https://www.imo.org/en/About/Conventions/Pages/International-Convention-on-Load-Lines.aspx) | ok |
| Crude oil vapour burns between 1 and 10 %, not below 11 % oxygen; rule 8 %, supplied gas up to 5 % | [Flammability composition diagram](https://cultofsea.com/tanker/flammability-composition-diagram/) (text of the IMO guidelines), [Maljković et al. 2022](https://doi.org/10.56080/jms220512) | ok |
| Marpessa, Mactra, Kong Haakon VII: within 17 days of December 1969, all cleaning tanks, static electricity | [Auke Visser](https://aukevisser.nl/supertankers/VLCC-K/id1027.htm); Marpessa also in [Hansard](https://api.parliament.uk/historic-hansard/written-answers/1969/dec/19/oil-tankers-safety) | ok |
| Inert gas required on new tankers from 8,000 t deadweight | [Maljković et al. 2022](https://doi.org/10.56080/jms220512) | ok |
| 35 % vapour above the oil, speed of mixing, three hours per second | chosen | model value, said on the page |
| All steps of the three stories | read step by step in the lab | ok |

## ship-speed

| Claim (short) | Basis | Result |
|---|---|---|
| Measured total drag of the KRISO container ship: 3.796 … 4.501 thousandths at Fn 0.108 … 0.282 | [Keramati et al. 2026, table 3](https://arxiv.org/abs/2610.12870), column EFD (Tokyo 2015 workshop) | ok |
| Length 230 m, 52,030 m³, wetted surface 9,424 + 115 m² | [Tokyo 2015 workshop, KCS geometry](https://www.t2015.nmri.go.jp/kcs_gc.html) | ok |
| Friction 0.075/(log Re − 2)², form factor 1.12 | textbook (ITTC-57); factor fitted to the two slowest tests | ok |
| 24 → 20 knots: power 36 → 18 MW, fuel 1,440 → 880 t, 9.4 → 11.2 days; 18 knots 720 t; 12 knots 405 t | calculated for 10,000 km with 0.70 efficiency, 15 % sea margin, 170 g/kWh and 1.5 MW of electricity | model value, said on the page |
| Exponent 2.97 at 15 knots, 3.3 at 20, about 5 at 24 | calculated from the same curve | ok |
| On real tankers the cube law holds only near the design speed | [Ådland et al. 2020](https://doi.org/10.1016/j.tre.2020.101972); disputed by [Psaraftis and Lagouvardou 2023](https://doi.org/10.1016/j.clscn.2023.100111), cited too | ok |
| Wave lengths 24, 61, 98, 115 m at 12, 19, 24, 26 knots | calculated: 2πv²/g | ok |
| Bulb of 3.5 m saves about 10 % at 19 knots and costs about 9 % at 12 knots | calculated with Michell’s theory for the bow alone, bulb as a sphere | model value, said on the page |
| Most large merchant ships have a bulb; it does not help every ship | [Pérez-Arribas et al. 2023](https://doi.org/10.1088/1757-899x/1288/1/012044): more than 95 % of the merchant fleet; the vessel with a bulb is not always better | ok |
| Owners replaced bulbs for slower speeds | [DNV](https://www.dnv.com/expert-story/maritime-impact/the-full-efficiency-package.html) | ok |
| Ten ships of 186 m: 62,200 against 28,900 m², 2.4 times the power at 18 knots, 2.7 times at 21 | calculated: same shape, same volume | ok |
| Larger ships cut emissions per tonne (up to 30 % for the fleet) | [Lindstad et al. 2012](https://doi.org/10.1016/j.enpol.2012.03.077) | ok |
| Froude’s tank at Torquay 1872; Michell 1898; Kelvin; Taylor and Inui on bulbs | Wikipedia pages on the people and on the bulbous bow; textbook | ok |
| All steps of the three stories | read step by step in the lab | ok |

## propellers

| Claim (short) | Basis | Result |
|---|---|---|
| Diameter 9.86 m, thrust curve 0.2931 − 0.2753 J − 0.1385 J², wake 0.35, thrust deduction 0.22, all hull and rudder coefficients | [Yasukawa and Yoshimura 2015](https://doi.org/10.1007/s00773-014-0293-y), tables 1 and 3 and section 5.1 | ok |
| 73 turns a minute at 15.5 knots, thrust 2.1 MN, 555 t of water a second, 3.8 m/s faster, at best 73 % | calculated: momentum theory with that curve and a full-size drag of 1.66 MN | ok |
| Pitch 7 m a turn (0.721 × diameter) | [SIMMAN 2008, KVLCC2 geometry](http://www.simman2008.dk/KVLCC/KVLCC2/kvlcc2_geometry.html): P/D at 0.7 R = 0.721 | ok |
| Right angle after 1.1 km, tactical diameter 3.6 lengths | calculated; the authors give 3.62 and 3.71 lengths for the full-size ship, the lab 3.56 and 3.57 | ok |
| Stop from 15.5 knots: 5.3 km, 24 min, 16.6 lengths; from 8 knots 2.1 km | calculated with a pull astern of 1.5 MN (chosen) and an engine that needs one minute to reverse | model value, said on the page |
| Rule: at most 15 ship lengths, up to 20 for large ships | [IMO MSC.137(76)](https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.137(76).pdf) | ok |
| Jet of a collapsing bubble 130 m/s when it touches the wall, 170 m/s at half a radius of clearance | [Plesset and Chapman 1971](https://doi.org/10.1017/S0022112071001058); own boundary-integral calculation gives 124 m/s at 1.1 and 162 m/s at 1.5 radii | ok |
| Collapse time 0.915 R√(ρ/p): 0.09 ms for 1 mm | textbook (Rayleigh 1917) | ok |
| Jet and pressure wave both do damage, depending on the distance | [Zhao et al. 2025](https://arxiv.org/abs/2506.01286), [Brennen 1995](https://authors.library.caltech.edu/25017/) | ok |
| Large propellers are cast from nickel aluminium bronze and still suffer | [Li et al. 2022](https://doi.org/10.1016/j.ultsonch.2022.106093) | ok |
| Lowest pressure on the blades, share of the blade that boils | chosen so that the loaded tanker at 73 turns just avoids it | model value, said on the page |
| Car stops from 29 km/h within about 5 m | calculated with 7 m/s² | ok |
| Rattler and Alecto 1845; Turbinia, first cavitation tunnel | Wikipedia pages on both ships; the engine of Rattler gave more power, now said on the page | corrected: was “similar power” |
| With 80 m of chain none of it lies on the floor when the ship pulls hard | read step by step in the lab: 27 m lie down while the ship swings back | corrected: said that none lies down any more |
| An anchor that is still digging in slides a little | read step by step in the lab | corrected: the lab said “the anchor drags” before it was fully buried |

## anchoring

| Claim (short) | Basis | Result |
|---|---|---|
| Anchor 8.7 t and chain 73 mm for a 52,000 t tanker | [IACS UR A1 rev. 7, table 1](https://ww2.eagle.org/content/dam/eagle/regulatory-news/2022/IACS-UR-A1.pdf): equipment number about 2900 (calculated from 183 × 32.2 × 11 m), grade 3 chain | ok |
| Chain 117 kg/m, 102 kg/m in water | 0.0219 d² (DNV-OS-E302, quoted in the [SIMA/RIFLEX manual](https://sima.sintef.no/docs/latest/riflex/sima/context/ChainCrossSection.html)), × 0.87 in water (Japan P&I) | ok |
| Anchor in sand holds 3.5 × its weight in water, 1.5 while dragging; chain 0.75 | [Japan P&I Club 2018, tables 68 and 69](https://safety4sea.com/wp-content/uploads/2018/09/Japan-Club-Dragging-Anchor-2018_09.pdf) (JIS stockless) | ok |
| Needed length √(y² + 2ay) | Japan P&I Club 2018, section 4-5; checked with their example (85.6 t, 0.144 t/m, 25 m → 174 m) | ok |
| Grip: a quarter less at 5°, half at 15° | [Min & Oh 2024](https://doi.org/10.3390/jmse12010095), quoting Dove's experiments; lab: μ/(1 + μ tan θ) from the same paper | ok |
| 3d + 90 m and 4d + 145 m | Japan P&I Club 2018, section 4-2 | ok |
| Design wind 25 m/s, current 2.5 m/s, scope at least 6, not for open coasts | IACS UR A1.1 | ok |
| Push of the wind on a tanker, larger when she swings | formula and coefficients: Japan P&I Club 2018, section 4-4; areas 600 and 1640 m² estimated | model value |
| Current 30 kN at 1 m/s, swing 35°, damping, speed of digging in | chosen | model value, said on the page |
| Rope on steel posts 0.12–0.22; slick fibres 0.07–0.13 | [W. E. Brown 1977 (NUC TP 544)](https://archive.org/details/DTIC_ADA036718), table 7; [Samson bulletin](https://www.samsonrope.com/docs/default-source/technical-bulletins/tb_coeffecient_of_friction.pdf), fig. 3 | ok |
| Six turns at 0.15 divide the pull by 285 | calculated: e^(0.15 · 6 · 2π) = 285 | ok |
| Sailor's hand 300 N | chosen | model value, said on the page |
| All steps of both stories | read step by step in the lab | ok |

## canals

| Claim (short) | Basis | Result |
|---|---|---|
| 26 m, three steps, chambers 33.5 × 305 m, gravity only | [University of Florida fact sheet](https://www.uflib.ufl.edu/spec/pcm/InterestingFacts.pdf) on the canal (1000 × 110 ft, 85 ft); ASME; Port Technology | ok |
| 89,000 m³ for one step | calculated: 33.53 × 304.8 × 8.67 | ok |
| About 200,000 m³ of fresh water for one trip | [ASME: 52 million US gallons](https://asme.org/topics-resources/content/panama-canal-expands-to-meet-demand) = 197,000 m³ | ok |
| Three basins save 60 % | [Calvo Gobbetti 2013](https://doi.org/10.1080/23249676.2013.827899) (abstract); calculated n/(n + 2) | ok |
| Filling about 8 minutes | "as little as ten minutes" ([Wikipedia, Panama Canal locks](https://en.wikipedia.org/wiki/Panama_Canal_locks)); valve size chosen to match | model value |
| Canal 313 m wide, 225 m at 11 m, 121 m at the bottom; 24 m deep | [investigation report, section 4.2](https://gcaptain.com/wp-content/uploads/2023/07/Final-Investigation-Report-Ever-Given-23-March-2021.pdf); depth from the slopes (4 : 1) | ok |
| Ship 399.98 × 58.8 m, draught 16 m | investigation report, table 1 (summer draught 16.025 m) | ok |
| 12–13 knots over the ground, 10.6 through the water, 8.64 allowed, wind up to 13.9 m/s on the recorder and gusts to 40 knots (20 m/s) in table 5, aground 07:41 | investigation report, summary, tables 5 and 7; the two wind values differ inside the report, so the story gives both | corrected: gave only the lower one |
| Headings in the replay | table 7 (05:34 to 05:41 UTC) against a canal axis of 348°, from the positions in the same table | ok; sideways position drawn, said on the page |
| 429 ships waiting, freed 29 March, tugs missing, pilots' language, open questions | investigation report, summary and sections 5.2, 6.2, 7 | ok |
| 30,000 m³ of sand | [ABC News, 29 March 2021](https://www.goodmorningamerica.com/news/story/engineers-start-refloat-ship-stuck-egypts-suez-canal-76743668) | ok |
| Squat K · Cb · V²/100, K = 5.74 S^0.76 | [Briggs 2009](https://archive.org/details/DTIC_ADA508447) (Barrass, third version); [Serban & Panaitescu 2016](https://doi.org/10.21279/1454-864X-16-I1-018) | ok; Cb 0.7 chosen |
| Bank force 290 kN · (V/10)⁴ · e^(−d/32 m), enlarged 1.27 times | fitted to [Barić et al. 2021](https://doi.org/10.3390/jmse9111283), fig. 4 (213 kN at 10 knots, 10 m) | model value, said on the page |
| A single beam shows only the depth on one line | read step by step in the lab | corrected: the text spoke of a rope with a weight, while the lab was already measuring with sound |

## radar-sonar

| Claim (short) | Basis | Result |
|---|---|---|
| 12.4 µs for one nautical mile and back | calculated: 2 · 1852 m / c | ok |
| Range resolution half a pulse; 0.1 µs = 15 m | [NGA Pub. 1310](https://www.sliderulemuseum.com/Manuals/Pub1310_RadarNavigationAndManeuveringBoardManual.pdf), chapter 1 (164 yards per µs); calculated | ok |
| Rules ask for 40 m and 2.5° | [IMO resolution MSC.192(79)](https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.192(79).pdf), 5.5.1 and 5.5.2 | ok |
| Radar horizon 2.2 √h nautical miles, air bends the beam | Pub. 1310: 1.22 √h (feet); lab: 4/3 Earth radius gives 2.23 √h (metres) | ok |
| Several hundred pulses per second, one turn about 2.5 s | Pub. 1310 (600 to 3000 pulses); 2.5 s = 24 turns per minute, a usual value | ok; turn time chosen |
| Rain gives echoes, fog hardly any; 10 cm waves suffer less | Pub. 1310, "Weather factors"; MSC.192(79), 5.2 | ok |
| Strength of the echoes, beam 2°, size of small dots | chosen | model value, said on the page |
| Speed of sound 1449 / 1500 / 1545 m/s at 0 / 13 / 30 °C | [Mackenzie 1981](https://doi.org/10.1121/1.386920); check value 1550.744 m/s at 25 °C, 35, 1000 m reproduced | ok |
| Six percent too deep in cold fresh water | calculated: 1500 / 1412.6 | ok |
| Strip four times as wide as the depth | [WHOI](https://www.whoi.edu/know-your-ocean/ocean-topics/ocean-tech/acoustics/multibeam-bathymetry/): about two depths to each side | ok |
| Hardly any light below 200 m | [NOAA, light_travel](https://oceanservice.noaa.gov/facts/light_travel.html) | ok |
| Radar gone within a centimetre | calculated for 10 GHz, permittivity 52 − 45i: 1/e of the field after 1.65 mm, a thousandth of the power after 6 to 11 mm | ok, rounded to 1 cm |
| Light 280 m, sound 22 km until a thousandth is left | attenuation length 40 m for blue light in very clear sea (chosen); 1.4 dB/km at 12 kHz ([Ainslie & McColm 1998](https://doi.org/10.1121/1.421258)) | model value, conditions said on the page |
| 28.7 % of the sea floor mapped, April 2026 | [Seabed 2030, 20 April 2026](https://seabed2030.org/?p=3108) | ok |
| USS Stewart 1922; Hülsmeyer 1904 | [NOAA Ocean Exploration timeline](https://oceanexplorer.noaa.gov/?p=17337); textbook | ok |
| Very long radio waves reach some metres into the sea; navies call submarines with them | textbook; calculated for 20 kHz and 4 S/m: the strength falls to a third in 1.8 m, so a strong signal is still readable some ten metres down | added |
| All steps of the three stories | read step by step in the lab | ok |

## sea-fog

| Claim (short) | Basis | Result |
|---|---|---|
| 17 g of vapour at 20 °C, 9 g at 10 °C; dew point 18.0 °C at 88 % | Magnus formula, [Alduchov & Eskridge 1996](https://doi.org/10.1175/1520-0450(1996)035%3C0601:IMFAOS%3E2.0.CO;2); calculated | ok |
| Sea fog needs warm, damp air over colder water | [Liu et al. 2018](https://doi.org/10.1029/2017jd028088) (abstract); [Isaac et al. 2020](https://doi.org/10.1175/waf-d-19-0085.1) (abstract) | ok |
| Droplets 0.003 to 0.047 g/m³, radius 4.5 to 12 µm | [Wang et al. 2021](https://doi.org/10.1007/s10546-021-00675-5), table 1; the lab keeps 1/100 of the surplus: 0.058 g/m³ | model value, said on the page |
| Sight 3.912 / extinction = 2.6 r/w metres | Koschmieder's law with 2 % contrast, as on the page "colloids"; Wang et al. use 5 % | ok |
| Fog means less than 1 km | [WMO Cloud Atlas](https://cloudatlas.wmo.int/en/fog-compared-with-mist.html), "Fog compared with mist" | ok |
| 45 % of the time in July off Newfoundland, 21 years | Isaac et al. 2020 (abstract) | ok |
| Horizon 3.57 √h km without, 3.86 √h km with air | [A. T. Young](https://aty.sdsu.edu/explain/atmos_refr/horizon.html), "Distance to the Horizon"; lab: well mixed air, 9.8 °C per km, gives 3.87 | ok |
| Lamp 40 m, eyes 1.7 m: 29 km | calculated: 3.87 · (√40 + √1.7) = 29.5 km; without air 27.2 km | ok |
| Light follows the Earth at about 0.12 °C per metre | calculated from n − 1 = 79·10⁻⁶ P/T (0.116 to 0.129 at 7 to 15 °C); the condition itself: [van der Werf 2023](https://doi.org/10.5802/crphys.102) | ok |
| Mirage pictures | rays traced in the lab; upright, inverted, upright as described by A. T. Young | ok |
| Barents' crew saw the Sun two weeks early, 24 January 1597 | van der Werf 2023 | ok |
| Shape and height of the warm layer | chosen | model value |
