// From a textbook chapter to the ideas that show it. Chapter and unit titles follow the tables of contents
// of the books and of the official programmes; the site copies no text from them.
// units: [title, 'idea idea …'] — the first idea is the closest match.
export const TEXTBOOKS = [
  {
    id: 'openstax-physics', title: 'Physics', by: 'OpenStax', level: 'High school', url: 'https://openstax.org/details/books/physics', free: 'Free, CC BY',
    units: [
      ['1 What is physics?', 'evidence scale chance growth'], ['2 Motion in one dimension', 'motion-graphs'], ['3 Acceleration', 'motion-graphs forces-motion'], ['4 Forces and Newton’s laws', 'forces-motion friction bridges anchoring propellers'],
      ['5 Motion in two dimensions', 'projectiles springs friction'], ['6 Circular and rotational motion', 'circular-motion spin levers'], ['7 Newton’s law of gravitation', 'gravity orbits'], ['8 Momentum', 'collisions forces-motion'],
      ['9 Work, energy and simple machines', 'energy levers ship-speed mechanisms'], ['10 Special relativity', 'relativity'], ['11 Thermal energy, heat and work', 'heat phase-changes thermal-expansion'], ['12 Thermodynamics', 'entropy engines gas-laws'],
      ['13 Waves and their properties', 'waves springs'], ['14 Sound', 'sound musical-sounds hearing resonance radar-sonar voice'], ['15 Light', 'light-color signals internet encryption error-codes digital-images algorithms machine-learning'], ['16 Mirrors and lenses', 'lenses optics'], ['17 Diffraction and interference', 'wave-optics thin-films'],
      ['18 Static electricity', 'electric-charge capacitors lightning'], ['19 Electrical circuits', 'circuits resistance home-electricity'], ['20 Magnetism', 'magnetism electric-motors induction'], ['21 The quantum nature of light', 'photons quantum'],
      ['22 The atom', 'atomic-structure spectra nuclear nuclear-energy medical-imaging'], ['23 Particle physics', 'particles'],
    ],
  },
  {
    id: 'openstax-chemistry', title: 'Chemistry 2e', by: 'OpenStax', level: 'First year of university', url: 'https://openstax.org/details/books/chemistry-2e', free: 'Free, CC BY-NC-SA',
    units: [
      ['1 Essential ideas', 'evidence scale chance mixtures'], ['2 Atoms, molecules and ions', 'atomic-structure periodic-table atoms'], ['3 Composition of substances and solutions', 'mole mixtures'], ['4 Stoichiometry of chemical reactions', 'recipes reactions titration'],
      ['5 Thermochemistry', 'reaction-energy'], ['6 Electronic structure and periodic properties', 'spectra quantum periodic-table'], ['7 Chemical bonding and molecular geometry', 'bonding molecular-shapes'], ['8 Advanced theories of covalent bonding', 'molecular-shapes carbon'],
      ['9 Gases', 'gas-laws atoms'], ['10 Liquids and solids', 'surface-tension phase-changes crystals materials ceramics'], ['11 Solutions and colloids', 'solubility colloids membranes soap'], ['12 Kinetics', 'reaction-rates enzymes'], ['13 Fundamental equilibrium concepts', 'equilibrium'],
      ['14 Acid–base equilibria', 'acids-bases titration'], ['15 Equilibria of other reaction classes', 'solubility'], ['16 Thermodynamics', 'entropy reaction-energy'], ['17 Electrochemistry', 'batteries electrolysis redox'],
      ['18 Representative metals, metalloids and nonmetals', 'metals periodic-table ozone'], ['19 Transition metals and coordination chemistry', 'metals nano'], ['20 Organic chemistry', 'organic-families carbon polymers dyes cooking medicines glue'], ['21 Nuclear chemistry', 'nuclear nuclear-energy'],
    ],
  },
  {
    id: 'openstax-biology', title: 'Biology 2e', by: 'OpenStax', level: 'First year of university', url: 'https://openstax.org/details/books/biology-2e', free: 'Free, CC BY-NC-SA',
    units: [
      ['Unit 1 The chemistry of life', 'water carbon molecular-shapes dna-protein'], ['4 Cell structure', 'cells microbes'], ['5 Structure and function of plasma membranes', 'membranes'], ['6 Metabolism', 'enzymes energy'], ['7 Cellular respiration', 'cell-energy organic-families'],
      ['8 Photosynthesis', 'photosynthesis plants'], ['9 Cell communication', 'hormones neurons'], ['10 Cell reproduction', 'cell-division'], ['11 Meiosis and sexual reproduction', 'meiosis'], ['12–13 Mendel, chromosomes and heredity', 'inheritance meiosis'],
      ['14 DNA structure and function', 'dna-copying dna-protein'], ['15–16 Genes, proteins and gene expression', 'dna-protein embryo'], ['17 Biotechnology and genomics', 'gene-editing dna-copying'], ['18–19 Evolution of species and populations', 'evolution'], ['20 Phylogenies', 'tree-of-life'],
      ['21 Viruses', 'viruses immunity'], ['22–24 Prokaryotes, protists and fungi', 'microbes tree-of-life soil'], ['25–26 Seedless plants and seed plants', 'plants flowers'], ['27–29 Animal diversity', 'animal-bodies animal-senses tree-of-life'], ['30–31 Plant form, soil and plant nutrition', 'plants soil nutrient-cycles'],
      ['32 Plant reproduction', 'flowers'], ['33 The animal body', 'homeostasis animal-bodies'], ['34 Animal nutrition and the digestive system', 'digestion nutrition teeth'], ['35 The nervous system', 'neurons brain learning'], ['36 Sensory systems', 'vision hearing smell-taste skin animal-senses pain balance voice'],
      ['37 The endocrine system', 'hormones homeostasis'], ['38 The musculoskeletal system', 'skeleton muscles'], ['39 The respiratory system', 'breathing'], ['40 The circulatory system', 'circulation blood'], ['41 Osmotic regulation and excretion', 'kidneys membranes'],
      ['42 The immune system', 'immunity allergies viruses'], ['43 Animal reproduction and development', 'embryo meiosis'], ['44 Ecology and the biosphere', 'ecosystems winds weather-maps'], ['45 Population and community ecology', 'populations flocking ecosystems insect-colonies cooperation'], ['46 Ecosystems', 'nutrient-cycles ecosystems'], ['47 Conservation and biodiversity', 'ecosystems evolution seagrass pen-shell corals wildfires'],
    ],
  },
  {
    id: 'openstax-anatomy', title: 'Anatomy and Physiology 2e', by: 'OpenStax', level: 'University, health sciences', url: 'https://openstax.org/details/books/anatomy-and-physiology-2e', free: 'Free, CC BY-NC-SA',
    units: [
      ['Unit 1 Levels of organization', 'cells homeostasis medical-imaging'], ['5 The integumentary system', 'skin hair ageing'], ['6–8 Bone tissue and the skeleton', 'skeleton'], ['9 Joints', 'skeleton levers'], ['10–11 Muscle tissue and the muscular system', 'muscles'], ['12–13 Nervous tissue and the nervous system', 'neurons brain'],
      ['14 The somatic nervous system', 'hearing smell-taste vision skin pain balance'], ['15 The autonomic nervous system', 'hormones neurons'], ['17 The endocrine system', 'hormones body-clock'], ['18 Blood', 'blood'], ['19–20 The heart, blood vessels and circulation', 'circulation'], ['21 The lymphatic and immune system', 'immunity allergies'],
      ['22 The respiratory system', 'breathing'], ['23 The digestive system', 'digestion medicines'], ['24 Metabolism and nutrition', 'nutrition cell-energy'], ['25 The urinary system', 'kidneys'], ['26 Fluid, electrolyte and acid–base balance', 'titration kidneys membranes'], ['27–28 Reproduction, development and inheritance', 'meiosis embryo inheritance'],
    ],
  },
  {
    id: 'openstax-astronomy', title: 'Astronomy 2e', by: 'OpenStax', level: 'First year of university', url: 'https://openstax.org/details/books/astronomy-2e', free: 'Free, CC BY-NC-SA',
    units: [
      ['1 Science and the universe', 'scale universe'], ['2 Observing the sky', 'navigation solar-system'], ['3 Orbits and gravity', 'orbits gravity spaceflight'], ['4 Earth, Moon and sky', 'seasons moon-tides eclipses calendar'], ['5 Radiation and spectra', 'spectra photons waves'], ['6 Astronomical instruments', 'lenses'], ['7 Introduction to the Solar System', 'solar-system'],
      ['8 Earth as a planet', 'plate-tectonics atmosphere greenhouse'], ['9 Cratered worlds', 'comets moon-tides'], ['10 Venus and Mars', 'other-worlds'], ['11–12 Giant planets, rings and moons', 'other-worlds'], ['13–14 Comets, asteroids and meteorites', 'comets deep-time'], ['15–16 The Sun', 'stars nuclear-energy aurora'],
      ['17–19 Starlight, a census of stars and distances', 'star-distances spectra'], ['20–21 The birth of stars, exoplanets', 'exoplanets stars'], ['22–23 The lives and deaths of stars', 'stars'], ['24 Black holes and curved spacetime', 'black-holes relativity'], ['25–28 The Milky Way and other galaxies', 'galaxies'], ['29 The Big Bang', 'universe'], ['30 Life in the universe', 'exoplanets'],
    ],
  },
  {
    id: 'meb-fen', title: 'Fen Bilimleri 3–8', by: 'MEB, Türkiye', lang: 'tr', level: 'İlkokul ve ortaokul', url: 'https://tymm.meb.gov.tr/ogretim-programlari/ders/fen-bilimleri-dersi', free: 'Resmî program',
    units: [
      ['Bilimsel keşif yolculuğu', 'evidence scale'], ['Canlılar dünyasına yolculuk; duyu organları; yaşam döngüleri', 'animal-bodies animal-senses vision hearing smell-taste skin flowers'], ['Yer bilimciler iş başında: kayaçlar, madenler, fosiller', 'rocks metals deep-time'], ['Maddeyi tanıyalım, karıştırıp ayıralım', 'atoms mixtures'],
      ['Hareketi keşfediyorum; kuvveti tanıyalım', 'motion-graphs forces-motion friction gravity'], ['Toprağı tanıyorum, tarımı keşfediyorum', 'soil plants nutrient-cycles'], ['Sağlıklı besleniyorum', 'nutrition digestion teeth'], ['Dünyamızı keşfedelim', 'earth-interior seasons atmosphere'], ['Maddenin değişimi; hâl değişimi, genleşme', 'phase-changes thermal-expansion heat'],
      ['Mıknatısı keşfediyorum', 'magnetism'], ['Elektrik ve enerji kaynakları', 'circuits clean-power home-electricity'], ['Işığı tanıyalım; ışığın dünyası; yansıma ve renkler', 'light-color lenses optics'], ['Güneş, Dünya, Ay; Güneş sistemi ve tutulmalar; uzay çağı', 'solar-system moon-tides eclipses orbits other-worlds'],
      ['Canlıların yapısına yolculuk: hücre, destek ve hareket', 'cells skeleton muscles'], ['Canlılarda sistemler; vücudumuzdaki sistemler', 'digestion circulation breathing kidneys hormones neurons'], ['Bitki ve hayvanlarda üreme, büyüme ve gelişme', 'flowers animal-bodies embryo'], ['Yoğunluk ve ayırt edici özellikler', 'pressure-buoyancy phase-changes'],
      ['Elektriğin iletimi ve direnç; elektriklenme', 'resistance electric-charge'], ['Işığın kırılması ve mercekler', 'lenses optics'], ['Mevsimler ve iklim', 'seasons winds greenhouse calendar'], ['Basit makineler', 'levers'], ['Yaşamın gizemi: DNA, mitoz, mayoz, kalıtım', 'dna-protein cell-division meiosis inheritance evolution'],
      ['Sesin dünyası', 'sound musical-sounds hearing voice'], ['Periyodik tablo, tepkimeler, asitler ve bazlar', 'periodic-table reactions acids-bases'], ['Sürdürülebilir yaşam, geri dönüşüm, madde döngüleri', 'nutrient-cycles metals clean-water ecosystems'],
    ],
  },
  {
    id: 'meb-fizik', title: 'Fizik 9–12', by: 'MEB, Türkiye', lang: 'tr', level: 'Lise', url: 'https://tymm.meb.gov.tr/ogretim-programlari/ders/fizik-dersi', free: 'Resmî program',
    units: [
      ['9.1 Fizik bilimi ve kariyer keşfi', 'evidence scale chance growth'], ['9.2 Kuvvet ve hareket: vektörler, temel kuvvetler', 'forces-motion particles'], ['9.3 Akışkanlar: basınç, kaldırma kuvveti, Bernoulli', 'pressure-buoyancy fluid-flow flight canals'], ['9.4 Enerji: ısı, öz ısı, hâl değişimi, ısı aktarımı', 'heat phase-changes thermal-expansion'],
      ['10.1 Kuvvet ve hareket: sabit hızlı ve ivmeli hareket', 'motion-graphs'], ['10.2 Enerji: iş, güç, mekanik enerji, enerji kaynakları', 'energy clean-power'], ['10.3 Elektrik: akım, Ohm yasası, devreler', 'resistance circuits home-electricity'], ['10.4 Dalgalar, rezonans ve deprem', 'waves springs resonance earth-interior'],
      ['11.1 Serbest düşme, atışlar, limit hız, çembersel hareket', 'projectiles drag circular-motion forces-motion friction'], ['11.2 Elektrik ve manyetizma, indüksiyon, transformatörler', 'electric-charge magnetism induction electric-motors capacitors'], ['11.3 Optik: aynalar, kırılma, fiber optik, mercekler', 'lenses optics light-color'],
      ['12.1 Tork, denge, momentum, açısal momentum', 'levers bridges collisions spin ship-stability ship-loading'], ['12.2 Enerji: yaylar, enerjinin korunumu, verim', 'springs energy engines'], ['12.3 Kırınım, girişim, elektromanyetik dalgalar', 'wave-optics thin-films signals radar-sonar internet encryption error-codes digital-images algorithms machine-learning'], ['12.4 Siyah cisim ışıması, fotoelektrik, yarı ve süper iletkenler, standart model, nükleer enerji', 'photons semiconductors resistance particles spectra nuclear-energy'],
    ],
  },
  {
    id: 'meb-kimya', title: 'Kimya 9–12', by: 'MEB, Türkiye', lang: 'tr', level: 'Lise', url: 'https://tymm.meb.gov.tr/ogretim-programlari/ders/kimya-dersi', free: 'Resmî program',
    units: [
      ['9.1 Atomdan periyodik tabloya', 'atomic-structure periodic-table spectra'], ['9.2 Etkileşimler, katılar ve sıvılar', 'bonding molecular-shapes crystals surface-tension'], ['9.3 Nanoparçacıklar ve ekolojik sürdürülebilirlik', 'nano metals'], ['10.1 Kimyasal tepkimeler ve mol; gazlar', 'reactions mole recipes gas-laws'],
      ['10.2 Çözeltiler, çözünürlük, koligatif özellikler', 'solubility mixtures colloids water'], ['10.3 Yeşil kimya ve atmosfer', 'ozone greenhouse clean-water'], ['11.1 Tepkimelerde enerji ve hız', 'reaction-energy reaction-rates'], ['11.2 Denge; asit ve baz çözeltileri', 'equilibrium acids-bases titration'],
      ['11.3 Nanoteknoloji, yeşil hidrojen, mikroplastikler', 'nano electrolysis polymers'], ['12.1 Redoks, galvanik ve elektrolitik hücreler, korozyon', 'redox batteries electrolysis'], ['12.2 Organik kimya', 'carbon organic-families molecular-shapes soap'], ['12.3 Yeşil kimya ve sürdürülebilirlik', 'polymers semiconductors dyes glue'],
    ],
  },
  {
    id: 'meb-biyoloji', title: 'Biyoloji 9–12', by: 'MEB, Türkiye', lang: 'tr', level: 'Lise', url: 'https://tymm.meb.gov.tr/ogretim-programlari/ders/biyoloji-dersi', free: 'Resmî program',
    units: [
      ['9.1 Yaşam: temel bileşenler', 'water carbon enzymes dna-protein nutrition'], ['9.2 Organizasyon: hücre, sınıflandırma, biyoçeşitlilik', 'cells membranes tree-of-life microbes viruses'], ['10.1 Enerji: fotosentez, sindirim, solunum', 'photosynthesis cell-energy digestion breathing circulation'], ['10.2 Ekoloji: ekosistemler, popülasyonlar, madde döngüleri', 'ecosystems populations nutrient-cycles'],
      ['11.1 Tepki: bitkiler, sinir sistemi, duyu organları', 'plants neurons brain vision hearing smell-taste skin pain muscles skeleton balance'], ['11.2 Homeostazi: hormonlar, dolaşım, boşaltım, bağışıklık', 'homeostasis hormones blood kidneys immunity allergies'], ['12.1 Üreme: mitoz, mayoz, gelişme', 'cell-division meiosis flowers embryo'], ['12.2 Gen: replikasyon, gen ifadesi, kalıtım, biyoteknoloji', 'dna-copying dna-protein inheritance gene-editing evolution'],
    ],
  },
  {
    id: 'meb-cografya', title: 'Coğrafya 9–12: doğal sistemler', by: 'MEB, Türkiye', lang: 'tr', level: 'Lise', url: 'https://tymm.meb.gov.tr/ogretim-programlari/ders/cografya-dersi', free: 'Resmî program',
    units: [
      ['9 Haritalar ve coğrafi konum', 'navigation maps'], ['9 Hava olayları, iklim sistemi ve iklim türleri', 'winds weather-maps water-cycle atmosphere greenhouse ocean chaos sea-fog'], ['9 Nüfusun değişimi ve geleceği', 'populations'], ['9–10 Tehlike, risk ve afetler', 'plate-tectonics earth-interior storms soil'], ['10 Tektonik süreçler', 'plate-tectonics earth-interior'], ['10 Aşınım, birikim ve yeryüzü şekilleri', 'rivers glaciers rocks sea-waves caves dunes'],
      ['11 Su kaynakları', 'rivers water-cycle clean-water caves'], ['11 Madenler ve enerji kaynakları', 'metals clean-power carbon'], ['11 Küresel iklim değişikliği', 'greenhouse ice-ages glaciers'], ['12 Toprak oluşumu ve kullanımı', 'soil nutrient-cycles'],
    ],
  },
];

/** Where an idea appears: [{ book, unit }], closest matches first. */
export const inTextbooks = (id) => TEXTBOOKS.flatMap((book) => book.units.map(([unit, ideas]) => ({ book, unit, at: ideas.split(' ').indexOf(id) }))).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at);
