export default {
  id: 'signals',
  title: 'Radio, phones and Wi-Fi',
  field: 'physics',
  simple: [
    'Radio, Wi-Fi and phone signals are the same kind of wave as light, only with much longer waves.',
    'A transmitter changes the wave in a pattern, its height or its timing, and a receiver reads the pattern back as sound or data.',
    'These long waves cannot break molecules apart, unlike ultraviolet light, X-rays and gamma rays.',
  ],
  sections: [
    {
      title: 'Light you cannot see',
      body: [
        '<p>Your phone and your Wi-Fi router send and receive invisible waves, and a car radio picks them up. These are not a strange new kind of thing. They are the same kind of wave as light: an <span class="term" data-def="A ripple of electric and magnetic fields that travels through space at the speed of light. Light and radio are both examples.">electromagnetic wave</span>.</p>',
        '<p>In empty space, and almost exactly so in air, all electromagnetic waves travel at the same speed, about 300 000 kilometres per second. That is fast enough to circle the Earth seven times in one second. They differ in one thing only: how long each wave is.</p>',
        '<p>The distance from one crest to the next is the <span class="term" data-def="The distance from one crest of a wave to the next, like the gap between two ocean swells.">wavelength</span>. The number of waves passing each second is the <span class="term" data-def="How many waves pass a point each second, measured in hertz (Hz). One megahertz (MHz) is a million waves a second.">frequency</span>. Short waves come with a high frequency, and long waves with a low one.</p>',
      ].join(''),
    },
    {
      title: 'One family, many uses',
      body: [
        '<p>Line up all electromagnetic waves by wavelength and you get the <span class="term" data-def="The full range of electromagnetic waves, from long radio waves to very short gamma rays.">electromagnetic spectrum</span>. Radio waves are the longest. Then come microwaves, infrared, visible light, ultraviolet, X-rays and gamma rays.</p>',
        '<p>The light you can see is a tiny slice in the middle. Its waves are about 400 to 700 billionths of a metre long, far thinner than a hair. FM radio waves are about 3 metres long, the length of a small car. AM radio waves are hundreds of metres long.</p>',
        '<p>Wi-Fi uses waves about 12 or 6 centimetres long. GPS satellites send waves about 19 centimetres long, the length of a pencil. A microwave oven uses waves about 12 centimetres long, very close to Wi-Fi.</p>',
      ].join(''),
    },
    {
      title: 'How a wave carries a message',
      body: [
        '<p>A plain, steady wave carries no news. To send sound or data, the transmitter changes the wave in a pattern, and the receiver reads that pattern back. Changing a wave to carry a message is called <span class="term" data-def="Changing a steady wave, its height or its timing, in a pattern that carries a message.">modulation</span>.</p>',
        '<p>In AM radio, the height of the wave rises and falls with the sound. In FM radio, the height stays fixed, and the waves bunch up and spread out with the sound. FM is less bothered by crackle, because electrical noise mostly changes the height of a wave.</p>',
        '<p>Phones and Wi-Fi send digital data. The wave switches between a few set shapes, and each shape stands for a pattern of 0s and 1s. At higher frequencies there is more room. A sender can use a wider strip of frequencies there, and so send more data each second. But these waves pass less easily through walls and around hills.</p>',
      ].join(''),
    },
    {
      title: 'Is this radiation dangerous?',
      body: [
        '<p>The word radiation sounds scary, but it covers all of these waves, including the light from a lamp. What matters is whether the radiation is <span class="term" data-def="Able to knock electrons off atoms, which can break molecules such as DNA.">ionising</span>.</p>',
        '<p>Radio waves, microwaves, infrared and visible light are not ionising. Radio waves and microwaves cannot break molecules apart, because their energy comes in packets that are far too small. Infrared and visible light can split only a few loosely bound ones, such as ozone. But all these waves can warm things if they are strong, which is how a microwave oven heats food. Phone and Wi-Fi signals are far weaker than an oven.</p>',
        '<p>Ultraviolet, X-rays and gamma rays have much shorter waves, and each of their packets carries more energy. X-rays and gamma rays are ionising, and so is the highest-frequency ultraviolet. Even the gentler ultraviolet in sunlight, which is not ionising, can damage skin cells. That damage is what sunburn is.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Speed equals frequency times wavelength: <i>c</i> = <i>f</i> × <i>λ</i>, with <i>c</i> ≈ 3.00 × 10<sup>8</sup> m/s. So <i>λ</i> = <i>c</i> / <i>f</i>. FM at 100 MHz: 3.00 m. Wi-Fi at 2.4 GHz: 12.5 cm. The GPS L1 signal at 1575.42 MHz: 19.0 cm. Green light of 550 nm has a frequency of about 5.5 × 10<sup>14</sup> Hz.</p>',
        '<p>Light comes in packets called photons, each with energy <i>E</i> = <i>h f</i>, where <i>h</i> = 6.63 × 10<sup>−34</sup> J s. A 2.4 GHz photon carries about 10<sup>−5</sup> electronvolts. Knocking an electron off an atom takes roughly 10 electronvolts, about a million times more. That is why ionising radiation starts in the ultraviolet, near 2.4 × 10<sup>15</sup> Hz (about 125 nm). A stronger radio signal sends more photons, not stronger ones.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1860s James Clerk Maxwell worked out that electric and magnetic fields can ripple through space together at the speed of light, and concluded that light itself is such a wave. In 1887 Heinrich Hertz made and detected radio waves in his laboratory and showed that they reflect and bend like light. In 1901 Guglielmo Marconi reported a faint radio signal from across the Atlantic. Many doubted it, but two months later he received stronger ones in front of witnesses.</p>',
        '<p>Ships were among the first users, because radio let them call for help far from land. Salt water still limits radio at sea: it absorbs radio waves strongly, so signals to submerged submarines need very low frequencies, with waves many kilometres long.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Wi-Fi at home” the waves are drawn about eight times too long, and their height shows the signal on a compressed scale, or you would see nothing behind the first wall. The lab follows the straight line from the router and the way round through the doorways. In a real room the waves also bounce off walls, floor and furniture, so the signal changes from one hand’s width to the next. The loss in each wall comes from an international table for typical materials; your own wall may differ a lot.</p>',
        '<p>The pattern of hot spots in “Microwave oven” is a simplified one. In a real oven it depends on the shape of the oven and of the food. The meal keeps its water and never boils dry, and it is shown twelve times faster than real time. In “Water molecules” there is far too much room between the molecules, and the field changes billions of times too slowly.</p>',
        '<p>The edges between the bands of the spectrum are conventions: in nature they blur and overlap. In “Sending a message” the wave is far too slow: a real AM station makes about a thousand waves for each wiggle of a sound, and Wi-Fi about ten thousand or more for each of its shapes. Real digital radio changes both the height and the timing of the wave to pack several bits into each shape, and adds checks to fix errors.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The FM dial on a car radio, 88 to 108, counts megahertz: millions of waves each second.',
    'A TV remote flashes infrared light. You cannot see it, but many phone cameras can.',
    'The metal mesh in a microwave oven door has holes far smaller than its 12-centimetre waves, so the waves stay inside while light gets out.',
    'Satnav in a car or on a ship listens to GPS satellites sending at about 1.6 GHz.',
  ],
  misconception: {
    wrong: 'Wi-Fi and phone signals are a different kind of thing from light, and all radiation is dangerous.',
    right: 'They are the same kind of wave as light, with much longer waves. Their energy comes in packets far too small to break molecules. Strong ones mainly warm things.',
  },
  relation: {
    formula: '<i>c</i> = <i>f</i> × <i>λ</i>',
    meaning: 'The speed of light c (about 300 000 km/s) equals the frequency f (waves per second) times the wavelength λ (metres). Double the frequency and the wavelength halves.',
  },
  tryThis: [
    'In “Wi-Fi at home”, change “Walls” from “None” to “Brick”, “Concrete” and “Metal foil”. Count the bars on the phone.',
    'Keep “Concrete” and switch “Wi-Fi band” to “5 GHz”. The two bars are gone.',
    'Press “Heat a cold meal” with “Turn the plate” off, wait, then do it again with it on. Spots turn into rings.',
    'Press “FM radio”: one wave is as long as a very small car. Then press “X-rays”: now it is as small as an atom, and the readout says “Ionising”.',
    'Choose “Sending a message” and compare “AM”, “FM” and “Digital”. Watch how each one changes the wave.',
  ],
  predict: {
    question: 'Wi-Fi at 2.4 GHz uses waves about 12.5 cm long. What happens to the wavelength on the 5 GHz Wi-Fi band?',
    options: [
      'It gets longer, about 26 cm',
      'It gets shorter, about 6 cm',
      'It stays the same',
    ],
    answer: 1,
    check: 'Press “Wi-Fi”, then slide “Waves per second” up to about 5 GHz and read the length.',
    explain: 'Frequency times wavelength always equals the speed of light. About double the frequency means about half the wavelength: 5 GHz waves are about 6 cm long.',
  },
  quiz: [
    {
      q: 'Your car radio is tuned to 100 MHz on FM. About how long is each radio wave?',
      options: [
        'About 3 millimetres',
        'About 3 metres',
        'About 3 kilometres',
      ],
      answer: 1,
      why: 'The waves travel about 300 million metres each second. Shared among 100 million waves a second, each wave is about 3 metres long: the length of a small car.',
    },
    {
      q: 'A friend worries that Wi-Fi breaks the DNA in our cells, the way X-rays can. What is the best reply?',
      options: [
        'Wi-Fi energy comes in packets far too small to break DNA',
        'Wi-Fi is safe only because walls block most of it',
        'Wi-Fi is not a wave at all, so it is harmless',
      ],
      answer: 0,
      why: 'To break a molecule, a single packet of energy must be big enough. The packets of X-rays are, and even those of the ultraviolet in sunlight. A packet of Wi-Fi carries more than a hundred thousand times too little.',
    },
    {
      q: 'Why does FM radio usually sound cleaner than AM radio during a thunderstorm?',
      options: [
        'FM waves travel faster than AM waves',
        'FM stations always use stronger transmitters',
        'FM carries the sound in timing, not height',
      ],
      answer: 2,
      why: 'Electrical noise mostly adds to the height of a wave. AM carries the sound in that height, so it picks up the crackle. FM carries it in how the waves bunch and spread.',
    },
  ],
  sources: [
    { title: 'NASA Science — Tour of the electromagnetic spectrum', url: 'https://science.nasa.gov/ems/' },
    { title: 'NASA Science — Radio waves', url: 'https://science.nasa.gov/ems/05_radiowaves/' },
    { title: 'OpenStax College Physics 2e, 24.3 — The electromagnetic spectrum', url: 'https://openstax.org/books/college-physics-2e/pages/24-3-the-electromagnetic-spectrum' },
    { title: 'GPS.gov — New civil signals', url: 'https://www.gps.gov/new-civil-signals' },
    { title: 'WHO — Radiation: electromagnetic fields (questions and answers)', url: 'https://www.who.int/news-room/questions-and-answers/item/radiation-electromagnetic-fields' },
  ],
};
