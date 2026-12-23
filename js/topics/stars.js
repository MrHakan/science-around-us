export default {
  id: 'stars',
  title: 'The Sun and the stars',
  field: 'earth',
  simple: [
    'A star is a giant ball of hot gas pulled inward by gravity and pushed outward by energy made in its core.',
    'That energy comes from nuclear fusion, which squeezes hydrogen atoms together into helium and lights up the star.',
    'A star’s mass sets its colour, brightness and lifespan — and when stars die, they scatter the atoms that build planets and people.',
  ],
  sections: [
    {
      title: 'Why the Sun shines',
      body: [
        '<p>Step outside on a clear day and feel sunlight warm your face. That light left the Sun about 8 minutes and 20 seconds ago. Our Sun is a star about 4.6 billion years old and about 1.39 million kilometres across, wide enough to line up 109 Earths side by side.</p>',
        '<p>A star is not on fire. Ordinary burning needs oxygen and would use up the Sun in a few thousand years. Instead, gravity crushes the Sun’s centre to about 15 million degrees Celsius, where hydrogen nuclei slam together and join into helium. This process is called <span class="term" data-def="The joining of light atomic nuclei into heavier ones under extreme heat and pressure, releasing huge amounts of energy.">nuclear fusion</span>.</p>',
        '<p>Every second, the Sun fuses about 600 million tonnes of hydrogen into helium. About 4 million tonnes of that mass turns straight into energy that pushes outward against gravity and keeps the Sun steady.</p>',
      ].join(''),
    },
    {
      title: 'Colour shows temperature',
      body: [
        '<p>Watch an iron bar heat up in a furnace. First it glows dull red, then orange, then bright white as it gets hotter. Stars follow the exact same rule.</p>',
        '<p>Cool stars with surfaces near 3 000 kelvin shine red. The Sun’s surface is about 5 500 degrees Celsius (5 772 kelvin), so its light peaks in the middle of the visible range and looks white. Very hot stars above 10 000 kelvin give off far more short-wave light and shine blue-white.</p>',
        '<p>Even the closest star beyond the Sun, Proxima Centauri, lies about 4.2 <span class="term" data-def="The distance light travels in one year, about 9.5 trillion kilometres.">light-years</span> away. We cannot dip a thermometer into it, yet its colour alone tells us its surface temperature.</p>',
      ].join(''),
    },
    {
      title: 'Heavy stars live fast',
      body: [
        '<p>A small campfire burns gently for hours, while a huge bonfire blazes brightly and races through its wood. Stars behave in a similar way. A star’s mass decides almost everything about its life.</p>',
        '<p>A heavier star has stronger gravity, which squeezes its core much harder and makes fusion run far faster. A star with ten times the Sun’s mass shines thousands of times brighter than the Sun. Because it burns through its fuel so rapidly, it lasts only tens of millions of years, while the Sun will shine for about 10 billion years.</p>',
        '<p>Tiny red dwarfs do the opposite. They fuse hydrogen so slowly that they can keep glowing for hundreds of billions of years, the smallest for thousands of billions.</p>',
      ].join(''),
    },
    {
      title: 'How stars end — and build us',
      body: [
        '<p>Every star eventually runs short of hydrogen in its core. What happens next depends on its mass.</p>',
        '<p>A Sun-like star swells into a huge <span class="term" data-def="A swollen, cooler, very bright late stage in the life of a Sun-like star.">red giant</span>, blows off its outer gas, and leaves behind a dense, Earth-sized ember called a <span class="term" data-def="The hot, dense core left behind after a Sun-like star sheds its outer layers.">white dwarf</span>. Much heavier stars fuse heavier elements all the way to iron, then collapse and explode as a <span class="term" data-def="The violent explosion of a massive star when its core collapses at the end of its life.">supernova</span>. Their crushed cores become a <span class="term" data-def="An ultra-dense sphere of crushed matter left by a supernova, packing more mass than the Sun into a city-sized ball.">neutron star</span> or a black hole.</p>',
        '<p>Those deaths seed space with new elements. The carbon in your skin, the oxygen you breathe and the iron in your blood were forged inside earlier stars, while many elements heavier than iron came from supernovae and colliding neutron stars.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the nineteenth century, astronomers passed starlight through prisms and found dark lines at exact wavelengths. Matching those lines to heated gases in laboratories proved that distant stars contain the same elements found on Earth, and let scientists sort stars into types by their patterns of lines. In 1925 Cecilia Payne showed that stars are mostly hydrogen and helium, and that the different patterns come mainly from different surface temperatures.</p>',
        '<p>The Sun’s energy source remained a puzzle until Einstein showed that mass and energy are linked by <i>E</i> = <i>mc</i><sup>2</sup>. Physicists then worked out how nuclear fusion in hot stellar cores turns a small fraction of hydrogen’s mass into light and explains why massive stars burn through their fuel so quickly.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>For hydrogen-fusing stars on the main sequence, brightness (luminosity <i>L</i>) rises steeply with mass <i>M</i>: roughly <i>L</i> ≈ <i>M</i><sup>3.5</sup> in solar units, while radius grows more gently: roughly <i>R</i> ≈ <i>M</i><sup>0.8</sup> up to one solar mass and <i>R</i> ≈ <i>M</i><sup>0.57</sup> above it. Surface temperature <i>T</i> then follows from the radiation law <i>L</i> = 4π<i>R</i><sup>2</sup><i>σT</i><sup>4</sup>.</p>',
        '<p>Because a star’s fuel supply scales with <i>M</i> while its burn rate scales with <i>L</i>, its lifetime scales as <i>M</i> / <i>L</i> ≈ <i>M</i><sup>−2.5</sup> — about 10 billion years for the Sun. Peak wavelength shifts inversely with temperature according to Wien’s law, <i>λ</i><sub>peak</sub> = <i>b</i> / <i>T</i>.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Light’s journey” the Earth is much too close and too large. The light does not really stay the same on its way out of the Sun. It is swallowed and sent out again countless times, and each time it is split into more and weaker portions. Estimates for the trip range from a hundred thousand to a million years.</p>',
        '<p>In “In the core” the nuclei meet far too often. A real hydrogen nucleus in the Sun waits billions of years on average before it fuses. Even then it does not get over the repulsion. It slips through, thanks to the rules of the quantum world.</p>',
        '<p>“The Sun’s life” follows a published computer model. The last stages take only a short time, so the slider stretches them. In “Stardust” one single star makes everything. In reality your atoms come from many stars of different kinds, and some iron comes from exploding white dwarfs.</p>',
        '<p>“Other stars” uses simple rules for stars that fuse hydrogen steadily. Real stars differ a little, and they brighten and swell as they age. The spectrum is smooth. Real starlight has narrow dark lines in it, made by the gases in the star’s outer layers.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Every calorie in your food traces back to sunlight made by nuclear fusion in the Sun’s core.',
    'A red-hot stove burner and a white-hot welding spark show the same link between colour and temperature as cool and hot stars.',
    'On a clear dark night, some bright stars look noticeably warm orange-red while hotter ones shine crisp blue-white.',
    'The calcium in your bones and the iron in your blood were forged inside stars that lived and died before the Sun formed.',
  ],
  misconception: {
    wrong: 'Stars are giant balls of fire burning in space.',
    right: 'Fire is a chemical reaction with oxygen. Stars shine by nuclear fusion, squeezing hydrogen nuclei into helium deep in their hot cores.',
  },
  relation: {
    formula: '<i>λ</i><sub>peak</sub> = <sup><i>b</i></sup>⁄<sub><i>T</i></sub>',
    meaning: 'The peak wavelength λ_peak of a star’s light gets shorter (bluer) as surface temperature T rises. Wien’s constant b is about 2.9 × 10⁻³ m·K.',
  },
  tryThis: [
    'Follow the dots in “Light’s journey”. They stumble around inside the Sun, and only at the surface do they fly straight.',
    'Choose “In the core” and set “Temperature” to 2 million °C. The nuclei bounce off each other, and fusion almost stops.',
    'Choose “The Sun’s life” and drag “Age of the Sun” to the end. Watch Mercury, Venus and Earth.',
    'Choose “Stardust” and press “Explode the star”. Then switch “Share of each atom” to “By number”.',
    'Choose “Other stars” and press “10 Suns”, then “Red dwarf”. Compare the colour, the spectrum and the lifetime.',
  ],
  predict: {
    question: 'A star with 10 times the Sun’s mass has 10 times as much fuel. Compared with the Sun, how long will it shine?',
    options: [
      'About 10 times longer',
      'Hundreds of times shorter',
      'About as long as the Sun',
    ],
    answer: 1,
    check: 'Press “10 Suns” and read “It shines for”. Then press “The Sun” to compare.',
    explain: 'The heavy star has more fuel but shines thousands of times brighter, so it uses it up far faster. It lasts tens of millions of years instead of about 10 billion.',
  },
  quiz: [
    {
      q: 'What actually makes the Sun shine?',
      options: [
        'Gas burning with oxygen, like a fire',
        'Hydrogen nuclei fusing into helium',
        'Heat left over from when it formed',
      ],
      answer: 1,
      why: 'Gravity squeezes the Sun’s core to about 15 million °C, where hydrogen nuclei join into helium. Ordinary burning would have used up the Sun in a few thousand years.',
    },
    {
      q: 'On a dark night you see one orange-red star and one blue-white star. Which has the hotter surface?',
      options: [
        'The blue-white star',
        'The orange-red star',
        'Both are equally hot',
      ],
      answer: 0,
      why: 'Like heated iron going from red to white, hotter surfaces glow bluer. Cool stars near 3 000 kelvin look red; stars above 10 000 kelvin look blue-white.',
    },
    {
      q: 'Where did the iron in your blood first come from?',
      options: [
        'It formed deep inside the hot Earth',
        'It was all made in the Big Bang',
        'It was forged inside earlier stars',
      ],
      answer: 2,
      why: 'Stars fuse light elements into heavier ones, up to iron. When those stars died, they scattered that iron into space, where it later became part of Earth and of you.',
    },
  ],
  sources: [
    { title: 'OpenStax Astronomy 2e, section 16.1 — Sources of Sunshine', url: 'https://openstax.org/books/astronomy-2e/pages/16-1-sources-of-sunshine-thermal-and-gravitational-energy' },
    { title: 'OpenStax Astronomy 2e, section 17.3 — The Spectra of Stars', url: 'https://openstax.org/books/astronomy-2e/pages/17-3-the-spectra-of-stars-and-brown-dwarfs' },
    { title: 'OpenStax Astronomy 2e, section 18.4 — The H–R Diagram', url: 'https://openstax.org/books/astronomy-2e/pages/18-4-the-h-r-diagram' },
    { title: 'NASA Science — Our Sun', url: 'https://science.nasa.gov/sun/' },
    { title: 'NASA Science — Stars', url: 'https://science.nasa.gov/universe/stars/' },
  ],
};
