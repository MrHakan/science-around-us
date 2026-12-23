export default {
  id: 'scale',
  title: 'Size and scale',
  field: 'physics',
  simple: [
    'Nature stretches across a vast range of sizes, from tiny particles inside atoms to the observable universe.',
    'Scientists step through sizes by factors of ten and use geometry to see how shape changes strength.',
    'Scale explains why ants lift many times their own weight and why elephants need thick legs.',
  ],
  sections: [
    {
      title: 'Counting in steps of ten',
      body: [
        '<p>Look at the width of your fingernail, then look up at the night sky. Nature covers sizes so different that ordinary words like big and tiny stop helping.</p>',
        '<p>To keep track, scientists step up or down by multiplying by ten. Each step is a <span class="term" data-def="A number formed by multiplying ten by itself a set number of times, such as 100 or 1000.">power of ten</span>. One step up makes something ten times wider. One step down makes it a tenth as wide.</p>',
        '<p>Writing very large or tiny numbers this way is called <span class="term" data-def="A short way to write huge or tiny numbers using a small number multiplied by a power of ten.">scientific notation</span>. It prevents a common mistake: treating a million and a billion as roughly similar. Count them in seconds instead. A million seconds is about 11.6 days, while a billion seconds is about 31.7 years.</p>',
      ].join(''),
    },
    {
      title: 'From protons to galaxies',
      body: [
        '<p>Start with a single human hair. It is about 50 to 100 micrometres wide, roughly a tenth of a millimetre. Zoom in ten times and you see a red blood cell, about 7 to 8 micrometres across.</p>',
        '<p>Keep zooming down. A typical bacterium is about 1 to 5 micrometres long, and a virus is roughly ten times smaller again. Far smaller still is a single atom, about a ten-millionth of a millimetre across. Deep inside that atom sits a proton, about 100 000 times smaller than the atom itself.</p>',
        '<p>Now zoom outward from a person, about 1.7 metres tall. Earth is about 12 742 kilometres across. The Sun lies about 150 million kilometres away, a distance astronomers call one astronomical unit.</p>',
        '<p>Beyond our solar system, even millions of kilometres feel cramped. Astronomers switch to the <span class="term" data-def="The distance light travels in one year, about 9.46 million million kilometres.">light-year</span>, the distance light travels in one year. Our Milky Way galaxy is about 100 000 light-years across. The observable universe stretches about 93 billion light-years from edge to edge.</p>',
      ].join(''),
    },
    {
      title: 'Why scaling up changes how things work',
      body: [
        '<p>Drop an ant off a table and it walks away unharmed. A large animal falling from the same height would be badly hurt. Bigger things are not scaled-up copies of smaller things.</p>',
        '<p>The reason is the <span class="term" data-def="When you scale a shape up evenly so every length doubles, its surface area grows four times while its volume and weight grow eight times.">square–cube law</span>. Double the side length of a cube and its surface area grows four times, because area depends on length times width. Its volume and weight grow eight times, because volume depends on length, width and height.</p>',
        '<p>This simple ratio shapes every living body. Muscle and bone strength grow roughly with cross-sectional area, while body weight grows with volume. An ant is tiny, so its muscles easily lift many times its own weight. An elephant is huge, so it needs thick, pillar-like legs to hold up its heavy body.</p>',
        '<p>The same rule controls body heat. Heat escapes through an animal’s skin. A tiny mouse has a large surface area for its small volume, so it loses heat rapidly and eats almost constantly. A whale has far less surface per tonne of body, helping it stay warm in cold seas.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Comparing sizes across the world needs shared measuring sticks. Modern science uses the <span class="term" data-def="The International System of Units, built on base units including the metre, kilogram and second.">SI</span>, built on base units such as the metre for length, the kilogram for mass and the second for time. Prefixes like milli-, micro-, nano- and kilo- mark steps of a thousand.</p>',
        '<p>New tools opened each layer of scale. Microscopes revealed cells and bacteria in the seventeenth century. In the twentieth century, X-rays and particle beams measured atoms and protons, while space telescopes mapped distances across billions of light-years. Long before that, in 1638, Galileo Galilei used the square–cube law to explain why giant animals could not keep the same slim leg shapes as small ones.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>Every object in “Steps of ten” is drawn at one typical size and at a made-up place beside the next one. Real viruses, bacteria, people and galaxies come in a range of sizes, and no single camera or microscope could follow the whole dive. Colours are invented wherever things are smaller than light waves, and the electron cloud and the inside of a proton are only sketches.</p>',
        '<p>In “Giant ant” we assume legs that can hold 50 times the weight of a five-millimetre ant, and we ignore everything else: joints, balance, breathing and blood flow. The number 50 is a round guess. A different number moves the size at which the legs give way, but not the result that they do.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A human hair is about a tenth of a millimetre wide, yet roughly ten times wider than a red blood cell.',
    'Small potatoes cook faster than large ones because they have more surface area for their volume.',
    'Crushed ice chills a drink faster than one big ice cube for the same reason: more surface touches the liquid.',
    'A million seconds passes in less than two weeks, while a billion seconds takes more than thirty years.',
  ],
  misconception: {
    wrong: 'A million and a billion are close to the same size.',
    right: 'A billion is a thousand millions. In seconds, a million is about 11.6 days, while a billion is about 31.7 years.',
  },
  relation: {
    formula: '<i>A</i> ∝ <i>L</i><sup>2</sup>, &nbsp; <i>V</i> ∝ <i>L</i><sup>3</sup>',
    meaning: 'When a shape’s linear size L is multiplied by a factor, its surface area A grows as the square of L and its volume V grows as the cube of L.',
  },
  tryThis: [
    'Drag “Zoom” slowly to the left. The person grows too big for the view, and then an apple, an ant, a hair and a blood cell appear.',
    'Press “Atom”, then drag “Zoom” down to 10⁻¹⁴ m. You pass through empty space before the nucleus appears.',
    'Press “Milky Way”, then “Person”. The view flies through about 21 steps of ten.',
    'Set “Show” to “Bigger cubes” and raise “Side length” from 1× to 3×. Now 27 cubes stand on 9 tiles.',
    'Set “Show” to “Giant ant” and make the ant longer. Just past 50× its legs fold. Then raise “Leg thickness” until it stands again.',
  ],
  predict: {
    question: 'You make a cube twice as long, twice as wide and twice as high. How many times heavier does it get?',
    options: [
      'Twice as heavy',
      'Four times as heavy',
      'Eight times as heavy',
    ],
    answer: 2,
    check: 'Set “Show” to “Bigger cubes”, set “Side length” to 2× and count the small cubes.',
    explain: 'It takes eight small cubes, because length, width and height all double. But they stand on only four tiles, so every tile now carries two cubes instead of one.',
  },
  quiz: [
    {
      q: 'You count one number every second, day and night. Roughly how long until you reach a billion?',
      options: [
        'About 12 days',
        'About 32 years',
        'About 3 years',
      ],
      answer: 1,
      why: 'A billion is a thousand millions. A million seconds is about 11.6 days, so a billion seconds is about 31.7 years.',
    },
    {
      q: 'Under a microscope, a red blood cell lies next to a human hair. How do their widths compare?',
      options: [
        'The cell is wider than the hair',
        'They are about the same width',
        'The hair is about ten times wider',
      ],
      answer: 2,
      why: 'A hair is about 50 to 100 micrometres wide, while a red blood cell is about 7 to 8 micrometres across. The hair is roughly ten times wider.',
    },
    {
      q: 'A mouse eats almost all day, while a whale needs far less food for its size. Why?',
      options: [
        'It has lots of skin for its size, so it loses heat fast',
        'Its stomach is too small to hold a full meal',
        'Small animals run around more than big ones',
      ],
      answer: 0,
      why: 'Heat escapes through skin. A mouse has a lot of surface for its small volume, so it loses heat quickly and must keep eating. A whale has far less surface per tonne.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 1, section 1.1: The Scope and Scale of Physics', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/1-1-the-scope-and-scale-of-physics' },
    { title: 'BIPM — Measurement Units (the SI)', url: 'https://www.bipm.org/en/measurement-units' },
  ],
};
