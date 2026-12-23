export default [
  {
    slug: 'how-do-you-find-a-planet-you-cannot-see',
    q: 'How do you find a planet you cannot see?',
    path: ['exoplanets', 'orbits', 'evidence'],
    answer: 'You watch its star. If the planet passes in front of it, the star gets a tiny bit fainter each time. And because the planet pulls on its star, the star wobbles, and its light shifts a little. In these two ways astronomers have found thousands of planets that nobody has ever seen directly.',
    steps: [
      { title: 'Lost in the glare', text: 'Around this star circles a planet as large as Jupiter. A star outshines its planets millions or billions of times. From the Earth, both together are one single point of light.', view: 'aside', set: { mode: 'transit', star: 'sun', size: 11.2, tilt: 0 }, ease: 0, hold: 11, memos: [{ at: 'observer', title: 'We look from here', text: 'All that reaches us is the light of the star.' }] },
      { title: 'Once in every round, a shadow', text: 'When the planet passes in front of the star, it hides a small part of it. The star gets about one percent fainter. The curve below shows the measurement. If the dip comes back regularly, it is a planet.', view: 'home', act: 'jupiter', hold: 13, memos: [{ at: 'shadow', title: 'In true proportion', text: 'Jupiter is a tenth as wide as the Sun, so it covers a hundredth of its disc.' }] },
      { title: 'Now one like the Earth', text: 'The Earth would dim the Sun by about one hundredth of a percent, for 13 hours, once a year. That is like a flea walking across a car’s headlight. Only telescopes in space see this well enough.', view: 'spot', act: 'earth', hold: 13, memos: [{ at: 'shadow', title: 'There it is', text: 'The dots in the curve jump about almost as much as the dip.' }] },
      { title: 'Small stars make it easier', text: 'The same planet in front of a red dwarf, a star only a little larger than Jupiter. Now it covers more than half a percent. Around the star TRAPPIST-1 seven planets were found in this way.', view: 'home', set: { star: 'dwarf' }, ease: 0, hold: 12, memos: [{ at: 'disc', title: 'A small, cool star', text: 'Eight times narrower than the Sun, drawn larger here.' }] },
      { title: 'Most planets miss', text: 'Tilt the orbit by only three tenths of a degree, and the planet passes above the star. No dip, no discovery. For every Earth that we find like this, some two hundred others stay hidden.', view: 'home', set: { star: 'sun', size: 11.2, tilt: 0.33 }, ease: 0, hold: 13, memos: [{ at: 'shadow', title: 'Just past it', text: 'The brightness stays the same.' }] },
      { title: 'The star gives it away', text: 'There is a second way. A planet pulls on its star, so the star makes a small circle too. When it comes nearer, its light waves get a little shorter and bluer. When it goes away, they get longer and redder.', view: 'wobble', set: { mode: 'wobble', mass: 0, orbit: 0.716 }, ease: 0, hold: 14, memos: [{ at: 'marks', title: 'The lines move', text: 'Exaggerated several hundred thousand times. In reality they shift by far less than their own width.' }] },
      { title: 'The first one: 51 Pegasi b', text: 'In 1995 this showed the first planet of a star like the Sun: half as heavy as Jupiter, with a year of only four days. The size from the shadow and the mass from the wobble tell whether a planet is rock or gas.', view: 'wobble', act: 'peg', hold: 14, memos: [{ at: 'starNow', title: '57 metres per second', text: 'So fast does this planet swing its star to and fro.' }] },
    ],
    sources: [
      { title: 'Exoplanet Detection Techniques', by: 'D. A. Fischer et al.', year: 2014, url: 'https://arxiv.org/abs/1505.06869' },
      { title: 'Astronomy 2e, section 21.4: Planets beyond the Solar System: Search and Discovery', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/21-4-planets-beyond-the-solar-system-search-and-discovery' },
      { title: 'A Jupiter-mass companion to a solar-type star', by: 'M. Mayor, D. Queloz', year: 1995, url: 'https://doi.org/10.1038/378355a0' },
    ],
  },
  {
    slug: 'is-there-life-out-there',
    q: 'How would we notice life on another planet?',
    path: ['exoplanets', 'spectra', 'photosynthesis'],
    answer: 'By its air. Living things change the air of their planet: on Earth, microbes and plants have filled it with oxygen. When a planet passes in front of its star, some starlight shines through its air, and each gas removes certain colours. Oxygen together with methane would be a strong hint. So far nobody has found one.',
    steps: [
      { title: 'First: is there liquid water?', text: 'All life that we know needs liquid water. Around every star there is a zone where a planet with air could have seas. For the Sun it begins just inside our own path and ends beyond Mars.', view: 'zone', set: { mode: 'zone', star: 'sun', dist: 1.09 }, ease: 0, hold: 11, memos: [{ at: 'green', title: 'Neither too hot nor too cold', text: 'It is called the habitable zone.' }] },
      { title: 'Too near', text: 'Move the planet closer to its star. The sea evaporates, and steam holds back the heat, so it gets hotter still. In the end no drop is left. This may have happened to Venus. Or its water was always steam: that is still debated.', view: 'zone', set: { dist: 0.72 }, ease: 4, hold: 12, memos: [{ at: 'world', title: 'An oven', text: 'Steam itself is a strong greenhouse gas.' }] },
      { title: 'Cool stars need a close look', text: 'A red dwarf shines two thousand times weaker than the Sun, so its zone lies very close to it. Three of the seven planets of TRAPPIST-1 circle there. Their years last from six to twelve days.', view: 'zone', set: { star: 'dwarf', dist: 1.25 }, ease: 0, hold: 13, memos: [{ at: 'world', title: 'Perhaps with seas', text: 'Nobody knows yet. It depends on whether it has air.' }] },
      { title: 'Starlight through the air', text: 'When a planet stands in front of its star, a little light grazes past its edge, through its air. This light travels on to our telescopes and carries a message from there.', view: 'air', set: { mode: 'air', air: 'none' }, ease: 0, hold: 12, memos: [{ at: 'rays', title: 'All colours of starlight', text: 'Five of them are drawn here. Without air, they all arrive.' }, { at: 'golden', text: 'The telescope sorts the light by colour.' }] },
      { title: 'Each gas takes out its colours', text: 'Now the planet has air with water vapour and carbon dioxide. These gases swallow their own colours, and the telescope finds gaps there. In the curve below the gaps stand up as peaks.', view: 'ring', set: { air: 'dead' }, hold: 12, memos: [{ at: 'caught', title: 'Stopped here', text: 'The colour of this gas never reaches us.' }, { at: 'through', text: 'This one passes, so the gas is missing.' }] },
      { title: 'The trace of life', text: 'On Earth, plants, algae and some microbes make oxygen, and other microbes make methane. In air these two destroy each other. If a planet shows both, something must keep making them, and life does this best.', view: 'air', set: { air: 'living' }, hold: 13, memos: [{ at: 'oxygen', title: 'Oxygen', text: 'If nothing renewed it, rust and volcanic gases would use it up within some millions of years. For a planet that is short.' }] },
      { title: 'A hint is not a proof', text: 'Sunlight can also split water and make some oxygen without any life. So researchers need several signs at once. The Webb telescope has begun to look at small planets. It has found no confirmed sign of life up to now.', view: 'air', set: { air: 'venus' }, hold: 12, memos: [{ at: 'shell', title: 'More like Venus?', text: 'Such air would say: a planet, but no garden.' }] },
    ],
    sources: [
      { title: 'Exoplanet Biosignatures: A Review of Remotely Detectable Signs of Life', by: 'E. W. Schwieterman et al.', year: 2018, url: 'https://doi.org/10.1089/ast.2017.1729' },
      { title: 'Exoplanet Biosignatures: Understanding Oxygen as a Biosignature in the Context of Its Environment', by: 'V. S. Meadows et al.', year: 2018, url: 'https://doi.org/10.1089/ast.2017.1727' },
      { title: 'Habitable Zones Around Main-Sequence Stars: Dependence on Planetary Mass', by: 'R. K. Kopparapu et al.', year: 2014, url: 'https://arxiv.org/abs/1404.5292' },
      { title: 'A dry Venusian interior constrained by atmospheric chemistry', by: 'T. Constantinou et al.', year: 2024, url: 'https://doi.org/10.1038/s41550-024-02414-5' },
      { title: 'The Detectability and Characterization of the TRAPPIST-1 Exoplanet Atmospheres with JWST', by: 'J. Lustig-Yaeger et al.', year: 2019, url: 'https://doi.org/10.3847/1538-3881/ab21e0' },
    ],
  },
];
