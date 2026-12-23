export default {
  id: 'photons',
  title: 'Light in packets',
  field: 'physics',
  simple: [
    'Light does not flow evenly. It comes in tiny portions, called photons.',
    'The shorter the waves, the larger the portion: one photon of blue light carries more energy than one of red light.',
    'Whether light can free an electron, give you sunburn or turn a pixel on depends on the single portion, not on the brightness.',
  ],
  sections: [
    {
      title: 'Why hot things glow',
      body: [
        '<p>Everything that is warm gives off light, you included. At room temperature this light is <span class="term" data-def="Light with waves longer than those of red light; invisible, but felt as warmth.">infrared</span>, and our eyes cannot see it. Heat a piece of iron, and it gives off more light with shorter waves. At about 500 degrees the first dull red appears. Then come orange, yellow and at last white.</p>',
        '<p>The colour depends only on the temperature. A brick and a nail in the same oven glow alike. That is why we can read the temperature of a star from its colour. Orange stars have about 4,000 kelvin, our Sun almost 5,800, and bluish stars more than 10,000.</p>',
      ].join(''),
    },
    {
      title: 'Energy in portions',
      body: [
        '<p>Around 1900 nobody could explain exactly how much light of each colour a hot oven gives off. The best formula of the time failed for long infrared waves. The older laws of heat and light do even worse. Taken strictly, they make every hot oven pour out endless amounts of ultraviolet light. It does not. The way out was an odd assumption: light energy can only be given and taken in portions.</p>',
        '<p>Such a portion is now called a <span class="term" data-def="The smallest portion of light of one colour; it is given off and taken in as a whole.">photon</span>. Its size depends on the length of the wave. A photon of violet light carries nearly twice as much energy as one of red light. To give off violet light, matter must gather a large portion in one place. In a lukewarm thing that hardly ever happens.</p>',
        '<p>In daily life we do not notice the portions, because there are so many. A candle sends out more than a billion billion photons every second.</p>',
      ].join(''),
    },
    {
      title: 'One photon, one electron',
      body: [
        '<p>Shine ultraviolet light on a zinc plate, and electrons fly out. This is the <span class="term" data-def="The release of electrons from a material by light. Each freed electron has taken up a single photon.">photoelectric effect</span>. With red light nothing happens, not even with the strongest lamp. If light were an even flow, an electron would only have to wait until it had gathered enough. But it does not work like that. One photon meets one electron. If it is too weak, its energy is lost as heat, and the next one starts from zero.</p>',
        '<p>So brightness and colour mean different things. More brightness means more photons. A shorter wave means stronger photons.</p>',
      ].join(''),
    },
    {
      title: 'Portions in skin and cameras',
      body: [
        '<p>Your skin follows the same rule. Red light warms it, but its photons are too weak to damage the DNA. The photons of short-wave <span class="term" data-def="Light with waves shorter than those of violet light; invisible and rich in energy.">ultraviolet</span> light are strong enough. They weld neighbouring building blocks of the DNA together. Cells can mend many of these spots, but too many make the skin red and sore, and over the years some faults remain. They can lead to skin cancer.</p>',
        '<p>In a camera chip the same effect is useful. Each photon frees one electron in a well of silicon, and the chip counts them. In the dark so few photons arrive that chance becomes visible. This is the grain in night pictures.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Energy of a photon: <i>E</i> = <i>h</i> · <i>f</i> = <i>h</i> · <i>c</i> / <i>λ</i>, with Planck’s constant <i>h</i> = 6.63 · 10<sup>−34</sup> joule seconds. In handy units, <i>E</i> = 1,240 / <i>λ</i> electronvolts, with <i>λ</i> in nanometres. Red light of 650 nanometres has 1.9, ultraviolet light of 300 nanometres 4.1 electronvolts.</p>',
        '<p>Electron from a metal: <i>E</i><sub>electron</sub> = <i>h</i> · <i>f</i> − <i>W</i>. For zinc <i>W</i> = 4.3 electronvolts. Light of 230 nanometres brings 5.4, so up to 1.1 electronvolts are left as movement.</p>',
        '<p>Glowing things are strongest at <i>λ</i> = 2.9 million nanometres / <i>T</i>, with the temperature <i>T</i> in kelvin. For the Sun, 2,900,000 / 5,772 = 502 nanometres. The total radiation grows with <i>T</i><sup>4</sup>.</p>',
        '<p>Random counts: with <i>N</i> photons on average, single pixels differ by about √<i>N</i>. For 9 photons that is a third, for 10,000 only one percent.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In October 1900 Max Planck in Berlin guessed a formula that fitted the measured light of hot ovens perfectly. New measurements in the infrared had set him to work. Many books say that he wanted to get rid of the endless ultraviolet light, but hardly anybody saw that problem yet. In December he could derive his formula, but only by cutting energy into portions. He took this for a calculating trick. In 1905 Albert Einstein took it seriously and used it to explain the photoelectric effect.</p>',
        '<p>Many doubted him. Robert Millikan spent ten years on experiments to prove Einstein wrong, and in 1916 had to report that the formula was right. Einstein received the Nobel Prize for 1921 for this work and not for relativity. The word photon was made popular in 1926 by the chemist Gilbert Lewis.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>Photons are drawn as small balls that fly along straight lines. They are not. On the way light behaves as a wave, and only when it is given off or caught does it show up as a portion. The colours of the glowing things are computed from Planck’s law and the response of the eye, but the great range of brightness is strongly squeezed to fit on a screen. The bar and the lamp wire are also drawn a little more yellow than computed, because very bright things look that way to the eye and to a camera. Shiny metals glow a little weaker than the ideal curve.</p>',
        '<p>At the metal plate in the lab, every second photon that is strong enough frees an electron. In bare copper it is fewer than one in a thousand. The others are thrown back or end as heat.</p>',
        '<p>In the skin one dot stands for a huge number of photons, and only a tiny part of real hits does harm. The sunburn curve is the one agreed on internationally. Real skin differs from person to person, and even light that does not burn at once can do damage. The curve for glass is that of an ordinary window pane.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A thermometer that measures fever in the ear reads the infrared light of your eardrum.',
    'The remote control of a television sends infrared light. Many phone cameras can see it as a pale spot.',
    'Old light bulbs turned more than nine tenths of their energy into invisible infrared light.',
    'Snow reflects ultraviolet light, so on a ski slope you can get sunburnt under your chin.',
  ],
  misconception: {
    wrong: 'Any light gives you sunburn if it is only bright enough.',
    right: 'Brightness means more photons, not stronger ones. Very bright light of any colour can burn by its heat, as a strong laser does. But sunburn is damage to the DNA, and only the strong photons of ultraviolet light do that, even when the light is weak.',
  },
  relation: {
    formula: '<i>E</i> = <i>h</i> · <i>f</i> = <sup><i>h</i> · <i>c</i></sup>/<sub><i>λ</i></sub>',
    meaning: 'The energy E of one photon is Planck’s constant h times the frequency f of the light. The shorter the wavelength λ, the larger the portion; c is the speed of light.',
  },
  tryThis: [
    'Slide the “Temperature” of the iron bar from 300 to 1,700 kelvin. Note where the first red appears and how the curve moves.',
    'Choose to heat the star and go to 12,000 kelvin. Switch on “What the older laws predict” and compare the two curves.',
    'Choose “Light knocks out electrons”. Turn the “Brightness” of red light up to 10: nothing. Now shorten the “Wavelength of the light” below 288 nanometres.',
    'Raise the “Braking voltage” until no electron reaches the other plate. It tells you how much energy they had.',
    'Choose “Camera” and lower the “Photons for each pixel”. The picture drowns in grain.',
  ],
  predict: {
    question: 'Red light falls on a zinc plate, and no electrons come out. You make the red light ten times as bright. What happens?',
    options: [
      'Still nothing happens',
      'A few slow electrons come out',
      'Ten times more electrons come out',
    ],
    answer: 0,
    check: 'Choose “Light knocks out electrons” with zinc at 650 nanometres and raise the “Brightness” to 10.',
    explain: 'Brighter means more photons, but each still brings only 1.9 electronvolts. An electron needs 4.3 to leave zinc, and it must get them from a single photon.',
  },
  quiz: [
    {
      q: 'Two electric hot plates glow, one dark red, the other orange. What do you know?',
      options: [
        'The red one is hotter, because red is a warm colour',
        'The orange one is hotter',
        'They are made of different metals',
      ],
      answer: 1,
      why: 'The hotter a thing, the shorter the waves it gives off. Orange light contains more short waves than dark red. The material hardly matters.',
    },
    {
      q: 'Why can weak ultraviolet light give you sunburn, while a strong red lamp cannot?',
      options: [
        'Ultraviolet light is much hotter than red light',
        'Red light is thrown back by the skin',
        'Each ultraviolet photon carries more energy than a red one',
      ],
      answer: 2,
      why: 'The DNA in a cell is damaged by one photon at a time. A red photon is too weak for that, no matter how many arrive. An ultraviolet photon is strong enough on its own.',
    },
    {
      q: 'Why is a photo taken in a dark room full of coloured specks?',
      options: [
        'Few photons arrive, and chance spreads them unevenly',
        'The cold makes the camera chip tremble',
        'The colour filters let the dark through',
      ],
      answer: 0,
      why: 'Photons arrive at random. If each pixel gets only a few, neighbours differ a lot, although the scene is even. With many photons the differences average out.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 3, section 6.1: Blackbody Radiation', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/6-1-blackbody-radiation' },
    { title: 'University Physics Volume 3, section 6.2: Photoelectric Effect', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/6-2-photoelectric-effect' },
    { title: 'Planck’s radiation law, the light quantum, and the prehistory of indistinguishability in the teaching of quantum mechanics', by: 'O. Passon, J. Grebe-Ellis', year: 2017, url: 'https://arxiv.org/abs/1703.05635' },
    { title: 'Early Events in UV Carcinogenesis—DNA Damage, Target Cells and Mutant p53 Foci', by: 'F. R. de Gruijl, H. G. Rebel', year: 2008, url: 'https://doi.org/10.1111/j.1751-1097.2007.00275.x' },
  ],
};
