export default {
  id: 'light-color',
  title: 'Light and color',
  field: 'physics',
  simple: [
    'Light is a wave of electric and magnetic fields that travels through empty space from the Sun to Earth.',
    'Its colour depends on the spacing between wave crests. Radio waves, microwaves and X-rays are the same kind of wave with different spacings.',
    'Air scatters short blue light waves much more than long red ones, which is why the daytime sky is blue and sunsets turn red.',
  ],
  sections: [
    {
      title: 'Light is a travelling wave',
      body: [
        '<p>Step outside on a sunny day and you feel warmth from a star 150 million kilometres away. That sunlight crosses empty space at about 300 000 kilometres per second.</p>',
        '<p>Unlike sound or water ripples, light needs no air or material to move through. It is an <span class="term" data-def="A travelling ripple of electric and magnetic fields that moves through empty space at the speed of light.">electromagnetic wave</span> made of electric and magnetic fields rippling forward together.</p>',
        '<p>The colour of light depends on its <span class="term" data-def="The distance from one wave crest to the next.">wavelength</span>. Our eyes see only a narrow slice, from about 380 nanometres for violet to about 750 nanometres for red. A nanometre is one billionth of a metre, so roughly one to two hundred waves of green light fit across a human hair.</p>',
      ].join(''),
    },
    {
      title: 'One family of waves, from radio to gamma rays',
      body: [
        '<p>Radio waves, microwaves, infrared, visible light, ultraviolet, X-rays and gamma rays are all the exact same kind of wave. They differ only in wavelength and <span class="term" data-def="How many wave crests pass a point each second.">frequency</span>.</p>',
        '<p>Every electromagnetic wave travels at the same speed in empty space. Shorter waves therefore pack more crests into each second, and each packet of light, called a <span class="term" data-def="A single tiny packet of light energy.">photon</span>, carries more energy.</p>',
        '<ul> <li><strong>Radio and microwaves</strong> — wavelengths from kilometres down to millimetres. They carry broadcast signals, Wi-Fi and mobile data.</li> <li><strong>Infrared</strong> — waves longer than red light. You feel them as warmth from a radiator, a toaster or your own skin.</li> <li><strong>Visible light</strong> — 380 to 750 nanometres. This is the band where sunlight is brightest and Earth’s air is mostly clear.</li> <li><strong>Ultraviolet, X-rays and gamma rays</strong> — waves shorter than violet. Each photon packs enough energy to cause sunburn or pass through soft tissue.</li> </ul>',
      ].join(''),
    },
    {
      title: 'White light and why objects look coloured',
      body: [
        '<p>Sunlight looks white because it blends all visible wavelengths together. Pass a narrow beam of sunlight through a glass prism and the glass bends shorter waves slightly more than longer ones, fanning the white beam into a rainbow. Send that rainbow through a second prism and it merges back into white light, showing that colour belongs to the light, not the glass.</p>',
        '<p>Everyday objects look coloured because their pigments soak up some wavelengths and bounce back the rest. A green leaf absorbs red and blue light to make food and reflects green to your eyes.</p>',
        '<p>Inside your eye, three kinds of light-sensitive cone cells compare the incoming mix of short (blue), medium (green) and long (red) wavelengths. Your brain turns that mix into every colour you see.</p>',
      ].join(''),
    },
    {
      title: 'Why the sky is blue and sunsets are red',
      body: [
        '<p>Nitrogen and oxygen molecules in the air are far smaller than a wavelength of light. When sunlight hits them, they bounce short wavelengths sideways much more strongly than long ones. Scientists call this <span class="term" data-def="The scattering of light by particles much smaller than a wavelength, which sends short blue waves sideways far more strongly than red ones.">Rayleigh scattering</span>.</p>',
        '<p>Violet light at 400 nanometres scatters about 9 times more strongly than red light at 700 nanometres. Blue light at 450 nanometres scatters about 6 times more. During the day, that scattered blue light bounces across the sky and reaches your eyes from every direction.</p>',
        '<p>Why is the sky blue rather than violet? Two reasons: sunlight contains less violet than blue, and human eyes are much less sensitive to violet.</p>',
        '<p>Near sunset, the Sun sits low on the horizon, so its light crosses a much thicker slant of air — nearly 38 times thicker right at the horizon than straight overhead. Along that long path, most blue and green light scatters sideways before reaching you, leaving warm orange and red light for the Sun and low clouds.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1666, Isaac Newton used two glass prisms to split sunlight into a rainbow and recombine it into white light. In 1800, William Herschel placed a thermometer beyond the red end of a solar rainbow and saw it warm up, discovering infrared light. A year later, Johann Ritter found ultraviolet beyond violet by its darkening effect on silver chloride paper.</p>',
        '<p>In 1865, James Clerk Maxwell showed that electric and magnetic fields travel as waves at the measured speed of light, revealing that light itself is an electromagnetic wave. In 1887, Heinrich Hertz built a spark transmitter that sent and detected radio waves across his laboratory. Meanwhile, in 1871, Lord Rayleigh worked out the 1 / <em>λ</em><sup>4</sup> scattering law — and with the long way of the light through the air at sunset, this explains both blue skies and red sunsets.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The colours of the sky come from the real scattering law, sunlight of about 5 500 °C, a little ozone and a little haze. But each bit of light is scattered only once, while in real air it may bounce several times. Big droplets and thick dust, which make a sky pale or white, are missing. The brightness is adjusted as your eyes would do it.</p>',
        '<p>Light does not travel as coloured balls: they mark how much of each colour is on its way. Many of the scattered ones are aimed at the person’s eye so that you can see some arrive. In “Path through the air” the layer of air is drawn about a hundred times too thick, but the colours use the real amount of air.</p>',
        '<p>“Into the sea” uses the measured absorption of pure water with a trace of algae, as in the clear open ocean, and leaves out the mirror image of the sky on the surface.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A red swimsuit looks dull and brownish a few metres under water, because the red light has already been soaked up.',
    'On the Moon, where there is almost no air to scatter light, the daytime sky stays pitch black even with the Sun overhead.',
    'Distant mountain ridges look hazy and bluish because the air between you and the peaks scatters blue sunlight toward you.',
    'A glass of milk looks white because fat droplets are larger than light waves and scatter all visible colours roughly equally.',
    'A microwave oven heats food with 12 cm electromagnetic waves — the same family as visible light, about 200 000 times longer.',
  ],
  misconception: {
    wrong: 'The sky is blue because it reflects the blue colour of the oceans.',
    right: 'Air molecules scatter blue sunlight in all directions. The sky is equally blue over deserts far from any ocean, and oceans look blue partly because water absorbs red light and partly because they reflect the sky.',
  },
  relation: {
    formula: '<i>c</i> = <i>f</i><i>λ</i>',
    meaning: 'Every electromagnetic wave travels in a vacuum at speed c ≈ 2.998 × 10⁸ m/s, equal to its frequency f times its wavelength λ. Molecular scattering scales as 1 / λ⁴.',
  },
  tryThis: [
    'Press “Sunset”. The Sun turns orange, the horizon glows, and “Blue light left” drops to about 2 %.',
    'Press “No air (Moon)”. The sky turns black although the Sun still shines, because nothing sends light sideways any more.',
    'Choose “Path through the air” and drag “Height of the Sun” down from 90° to 0°. The beam gets longer and its end turns from white to orange.',
    'Choose “Into the sea” and lower the plate and the red fish. The plate turns blue and the fish turns nearly black.',
    'Choose “The wave” and go through the kinds of light. The wave keeps its shape; only the size of the things beside it changes.',
  ],
  predict: {
    question: 'You take away all the air, as on the Moon, and keep the Sun high in the sky. What colour will the daytime sky be?',
    options: [
      'Still blue, just a little paler',
      'Black, even with the Sun up',
      'White, like a cloudy day',
    ],
    answer: 1,
    check: 'Press “No air (Moon)” and look at the sky around the Sun.',
    explain: 'With no air, nothing scatters sunlight sideways toward you, so the sky turns black. The blue sky comes from air molecules scattering blue light, not from the oceans.',
  },
  quiz: [
    {
      q: 'A leaf looks green in sunlight. What is the leaf doing with the light?',
      options: [
        'Soaking up green light and giving it off',
        'Reflecting green and absorbing red and blue',
        'Making green light inside its cells',
      ],
      answer: 1,
      why: 'Sunlight holds every colour. The leaf soaks up red and blue light to make food and bounces the green back to your eyes.',
    },
    {
      q: 'Why does the setting Sun look orange-red when it looked white-yellow at noon?',
      options: [
        'Its light crosses more air, which scatters blue away',
        'The Sun itself cools down every evening',
        'Evening air adds a red tint to sunlight',
      ],
      answer: 0,
      why: 'Near the horizon, sunlight crosses many times more air. Most blue and green light scatters sideways on the way, leaving mainly orange and red. The Sun itself does not change.',
    },
    {
      q: 'Your Wi-Fi router and a desk lamp both send out waves. What is the real difference between them?',
      options: [
        'Wi-Fi uses sound waves, the lamp uses light',
        'Wi-Fi waves travel much faster than light',
        'Same kind of wave, much longer wavelength',
      ],
      answer: 2,
      why: 'Wi-Fi and visible light are both electromagnetic waves and travel at the same speed. Wi-Fi waves are centimetres long, while light waves are less than a thousandth of a millimetre.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 3, section 1.5: Dispersion', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/1-5-dispersion' },
    { title: 'University Physics Volume 2, section 16.5: The Electromagnetic Spectrum', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/16-5-the-electromagnetic-spectrum' },
    { title: 'NASA Science — The Sun', url: 'https://science.nasa.gov/sun/' },
  ],
};
