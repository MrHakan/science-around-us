export default {
  id: 'exoplanets',
  title: 'Planets of other stars',
  field: 'earth',
  simple: [
    'Most stars have planets. They are far too faint to see, but they give themselves away through their star.',
    'A planet that passes in front of its star dims it a little. A planet also makes its star wobble.',
    'Starlight that shines through the air of a planet shows which gases are there, and perhaps one day life.',
  ],
  sections: [
    {
      title: 'Why we do not see them',
      body: [
        '<p>A planet makes almost no visible light of its own. It only throws back a little of the light of its star. Seen from far away, the star outshines it millions or billions of times, and the two stand very close together. It is like looking for a firefly beside a floodlight in another city.</p>',
        '<p>So nearly all <span class="term" data-def="A planet that circles a star other than the Sun.">exoplanets</span> were found without being seen. More than 6,000 are known, and there must be billions in our galaxy alone.</p>',
      ].join(''),
    },
    {
      title: 'The shadow',
      body: [
        '<p>If we look at an orbit exactly from the side, the planet passes in front of its star once in every round. This is a <span class="term" data-def="The passage of a planet in front of its star, as seen from the Earth.">transit</span>. The star gets fainter for some hours, then it is as bright as before.</p>',
        '<p>The depth of the dip shows how large the planet is. The time between two dips is the length of its year. A planet like Jupiter hides one percent of a star like the Sun. One like the Earth hides less than a hundredth of a percent. In front of a small star the same planet makes a much deeper dip.</p>',
        '<p>But most orbits do not point at us. Then there is no dip, and the planet stays hidden from this method.</p>',
      ].join(''),
    },
    {
      title: 'The wobble',
      body: [
        '<p>A star pulls on its planet, and the planet pulls back just as hard. The star is much heavier, so it moves only a little, but it moves: both circle around their common centre. The Sun does this as well, at 12 metres per second, because of Jupiter.</p>',
        '<p>When the star comes towards us, its light waves arrive a bit closer together and look bluer. When it moves away, they look redder. This is the <span class="term" data-def="Waves arrive squeezed together when their source comes nearer, and stretched when it moves away.">Doppler effect</span>, which you know from the siren of an ambulance. The size of the shift tells how heavy the planet is at least.</p>',
        '<p>At least, because the shift shows only movement towards us or away from us. If the planet also passes in front of its star, we know that we see the orbit from the side. Then we know its true mass.</p>',
      ].join(''),
    },
    {
      title: 'Could something live there?',
      body: [
        '<p>Around every star there is a range of distances where a planet with air could have liquid water, the <span class="term" data-def="The range of distances from a star where a planet with air could keep liquid water on its ground.">habitable zone</span>. Around a bright star it lies far out, around a faint one very close in. That a planet lies in this zone does not mean that it has water, let alone life. The Moon is in the zone of the Sun, too.</p>',
        '<p>The air can tell more. During a transit some starlight shines through it, and each gas takes out its own colours. Oxygen and methane together would be a strong hint. They destroy each other, so something must keep making them.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1992 Aleksander Wolszczan and Dale Frail found the first planets outside the Solar System, around a dead star that sends out regular radio pulses. In 1995 Michel Mayor and Didier Queloz discovered 51 Pegasi b from the wobble of a star like the Sun. It is a giant with a year of four days, and hardly anybody had expected such a thing. They received the Nobel Prize in 2019.</p>',
        '<p>The first transit was seen in 1999. From 2009 the space telescope Kepler watched more than 150,000 stars at once for four years, then other parts of the sky until 2018. It found over 2,600 planets. The Webb telescope has measured water vapour, carbon dioxide and methane in the air of large, hot planets. For small, rocky ones this is only beginning.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “A tiny shadow” planet and star have their true proportions, and the curve is calculated from the light that is hidden. A star is brighter in the middle than at its rim, so the deepest point of a dip is about a fifth deeper than the areas alone would give. The orbit is drawn far too small, and time is stretched while the planet is in front of the star. The scattered dots stand for the noise of a very good space telescope. Real stars also have spots and flicker by themselves.</p>',
        '<p>In “A star that wobbles” speeds and times are right for a star as heavy as the Sun and an orbit seen from the side. For the three planets on the buttons, the shift of the lines is drawn a hundred thousand times too large or more. Compared with the star itself, its circle is right for “Like Jupiter”, about 30 times too wide for “51 Pegasi b” and about 120 times for “Like the Earth”.</p>',
        '<p>The edges of the zone come from climate models for a planet like the Earth. Whether a real planet has seas also depends on its size, its air and its history. In “Air in the starlight” the air is much too thick, five rays stand for thousands of colours, and the strength of the bands is only roughly right.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A moth that flies across a street lamp makes it flicker for a moment, even if you cannot see the moth itself.',
    'When an ambulance drives past, its siren drops in pitch. Astronomers use the same effect with light.',
    'When you swing a child round by the hands, you lean back and turn in a small circle yourself.',
    'In November 2019 people in Europe, Africa and the Americas could watch a transit with a safe solar telescope: Mercury crossed the Sun as a tiny black dot.',
  ],
  misconception: {
    wrong: 'Astronomers have photographs of most planets of other stars.',
    right: 'Only about a hundred have been photographed, as points of light. Most of these are young, large and so hot that they glow in infrared light, which our eyes cannot see. The colourful pictures in the news are paintings. The rest is known from shadows and wobbles.',
  },
  relation: {
    formula: 'dip = (<i>R</i><sub>planet</sub> ⁄ <i>R</i><sub>star</sub>)<sup>2</sup>',
    meaning: 'The part of the starlight that disappears during a transit is the area of the planet divided by the area of the star. R stands for the radius of each.',
  },
  tryThis: [
    'Press “Like the Earth” and wait for the next passage. The dip nearly drowns in the scattered dots.',
    'Now change “Star” to “Red dwarf”. The same planet makes a dip that is seventy times deeper.',
    'Raise “Tilt of its orbit” slowly. The dip gets shorter, then it is gone.',
    'Choose “A star that wobbles” and compare “Like Jupiter”, “Like the Earth” and “51 Pegasi b”.',
    'Choose “Air in the starlight” and go through all kinds of air. Watch which rays get through to the telescope.',
  ],
  predict: {
    question: 'A planet passes in front of its star and dims it by one percent. Another planet is twice as wide. How deep is its dip?',
    options: [
      'Two percent',
      'Four percent',
      'One percent, only longer',
    ],
    answer: 1,
    check: 'Set “Width of the planet” to 6, read the deepest dip, then set it to 12.',
    explain: 'Twice as wide means four times the area, so it hides four times as much light. This is why large planets were found first.',
  },
  quiz: [
    {
      q: 'A star dims by the same small amount every 12 days, always for three hours. What is the best explanation?',
      options: [
        'The star is slowly running out of fuel',
        'Clouds on the Earth pass at regular times',
        'A planet with a year of 12 days circles it',
      ],
      answer: 2,
      why: 'Only something on a regular path gives such an even rhythm. The time between the dips is the length of the year of the planet.',
    },
    {
      q: 'Why did astronomers first find mostly giant planets very close to their stars?',
      options: [
        'They pull hard on their star and pass often',
        'They are the most common planets of all',
        'They shine brighter than their own star',
      ],
      answer: 0,
      why: 'A heavy planet close by makes its star wobble strongly, and its short year repeats the signal every few days. Small planets are more common, but much harder to notice.',
    },
    {
      q: 'A planet lies in the habitable zone of its star. What do we know for certain?',
      options: [
        'It has seas and probably simple life',
        'It could have liquid water if it has the right air',
        'It is as warm as the Earth',
      ],
      answer: 1,
      why: 'The zone only says that the distance is right. The Moon lies in the zone of the Sun, too, but it has no liquid water, because it has no air.',
    },
  ],
  sources: [
    { title: 'Astronomy 2e, section 21.4: Planets beyond the Solar System: Search and Discovery', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/21-4-planets-beyond-the-solar-system-search-and-discovery' },
    { title: 'Astronomy 2e, section 30.3: Searching for Life beyond Earth', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/30-3-searching-for-life-beyond-earth' },
    { title: 'Exoplanet Detection Techniques', by: 'D. A. Fischer et al.', year: 2014, url: 'https://arxiv.org/abs/1505.06869' },
    { title: 'Exoplanet and Candidate Statistics', by: 'NASA Exoplanet Archive', url: 'https://exoplanetarchive.ipac.caltech.edu/docs/counts_detail.html' },
    { title: 'Exoplanet Biosignatures: A Review of Remotely Detectable Signs of Life', by: 'E. W. Schwieterman et al.', year: 2018, url: 'https://doi.org/10.1089/ast.2017.1729' },
  ],
};
