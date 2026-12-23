export default {
  id: 'eclipses',
  title: 'Eclipses',
  field: 'earth',
  simple: [
    'In an eclipse of the Sun, the Moon’s shadow falls on the Earth. In an eclipse of the Moon, the Moon passes through Earth’s shadow.',
    'It does not happen every month, because the Moon’s path is tilted and its shadow usually misses us.',
    'An eclipsed Moon glows red, because a little sunlight is bent around the Earth by our air.',
  ],
  sections: [
    {
      title: 'Three bodies in a line',
      body: [
        '<p>The Sun lights the Earth and the Moon, so both of them throw a shadow into space. These shadows always point away from the Sun. An <span class="term" data-def="An event in which one body in space passes through the shadow of another, or hides it from view.">eclipse</span> happens when one body moves into the shadow of the other.</p>',
        '<p>At new Moon, the Moon stands between us and the Sun. If its shadow falls on the Earth, people there see an eclipse of the Sun. At full Moon, the Earth stands in the middle. If the Moon then moves through Earth’s shadow, we see an eclipse of the Moon.</p>',
        '<p>So eclipses of the Sun come only at new Moon, and eclipses of the Moon only at full Moon. The two often come as a pair, two weeks apart.</p>',
      ].join(''),
    },
    {
      title: 'Why not every month?',
      body: [
        '<p>The Moon circles the Earth once a month. If its path lay in the same plane as Earth’s path around the Sun, we would have two eclipses every month. But it is tilted by about 5 degrees. That sounds little, yet over the distance to the Moon it adds up to 34,000 kilometres. At most new Moons the shadow passes far above or far below the Earth.</p>',
        '<p>The Moon crosses the plane of Earth’s path at two points, called <span class="term" data-def="One of the two points where the Moon’s tilted path crosses the plane of Earth’s path around the Sun.">nodes</span>. An eclipse needs a new or full Moon close to a node. The Sun lines up with a node about twice a year. Each time there is an <span class="term" data-def="A period of about five weeks, roughly twice a year, in which eclipses can happen.">eclipse season</span> of about five weeks. That is why every year has at least four eclipses, but never one each month.</p>',
      ].join(''),
    },
    {
      title: 'When the Sun goes dark',
      body: [
        '<p>The Sun is 400 times wider than the Moon, but also about 400 times farther away. So the two look almost equally big in the sky. That is chance, and it makes total eclipses possible.</p>',
        '<p>The dark core of the Moon’s shadow is called the <span class="term" data-def="The dark inner part of a shadow, where the light source is completely hidden.">umbra</span>. Where it touches the Earth it is usually less than 270 kilometres wide. If the Sun stands low, the shadow falls at a slant and can be much wider. Inside it the day turns to dusk for a few minutes, and the faint outer air of the Sun, the corona, becomes visible. Around it lies the <span class="term" data-def="The lighter outer part of a shadow, where the light source is only partly hidden.">penumbra</span>, thousands of kilometres wide. There the Moon covers only part of the Sun.</p>',
        '<p>The Moon’s distance changes during the month. When it is far away it looks slightly smaller than the Sun, and a bright ring stays visible around it.</p>',
        '<p><strong>Never look at the Sun without proper eclipse glasses.</strong> Even a thin sliver of it can burn your eyes. Only while the Sun is completely covered is it safe to look.</p>',
      ].join(''),
    },
    {
      title: 'When the Moon turns red',
      body: [
        '<p>Earth’s shadow is much wider than the Moon, so an eclipse of the Moon can last for hours. Everybody on the night side of the Earth can watch it, and it is safe to look at.</p>',
        '<p>Deep in the shadow the Moon does not go black. It glows in a dark red. This light has passed through the thin shell of air around the Earth. On the way the air scatters the blue light to all sides, just as at sunset. The red light that is left is bent inward by the air and reaches the Moon. How bright it is depends on clouds and dust in our air.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Astronomers in Babylon kept lists of eclipses for centuries. They noticed that similar eclipses return after about 18 years and 11 days, a rhythm now called the saros. After that time the Sun, the Moon and the nodes are back in almost the same places.</p>',
        '<p>In the 4th century BC, Aristotle pointed out that the edge of Earth’s shadow on the Moon is always curved. Only a ball throws a round shadow from every side. Old records of eclipses are still useful: they show that the Earth turned slightly faster in the past.</p>',
        '<p>Today astronomers use eclipses of the Moon as a rehearsal. The red light carries the marks of the oxygen and water vapour it passed through. In the same way we can search for air around planets of other stars.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “One year” the Sun, the Earth and the Moon are far too large and too close together, and the tilt is drawn four times too steep. The dates are real: they follow the movements of the Sun and the Moon in 2028. The lab leaves out the faint eclipses in which the Moon only touches the half-shadow.</p>',
        '<p>In “Eclipse of the Sun” the dark spot is drawn three times too wide, and the Earth does not turn. In “Eclipse of the Moon” the air is drawn far too thick. Real light is bent by only about one degree, but the real Moon is much farther away, so the result is the same.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'During a partial eclipse of the Sun, the small gaps between leaves throw hundreds of little crescent Suns on the ground.',
    'In a total eclipse it gets noticeably colder within minutes, and birds may go to roost.',
    'The red of an eclipsed Moon is the same red as in an evening sky.',
  ],
  misconception: {
    wrong: 'An eclipse of the Moon is the same as a new Moon: Earth’s shadow covers it.',
    right: 'At new Moon we look at the Moon’s own night side, and Earth’s shadow points the other way. An eclipse of the Moon can only happen at full Moon.',
  },
  relation: {
    formula: '<i>h</i> = <i>d</i> × sin 5.1°',
    meaning: 'How high the Moon can stand above or below the plane of Earth’s path. With the Moon’s distance d of 384 400 kilometres, h is about 34 000 kilometres, almost three Earth widths.',
  },
  tryThis: [
    'Watch “One year” run. The strip below shows every new and full Moon of 2028. Only the ones inside the band are eclipses.',
    'Set “Tilt of the Moon’s path” to 0°. Now there are 12 eclipses of the Sun and 13 of the Moon in one year.',
    'Choose “Eclipse of the Sun” and press “Middle of the eclipse”. Then pull “Distance of the Moon” to 406: a ring of Sun stays visible.',
    'Move “You stand beside the path” to 1,500 km. Now the Moon covers only a part of the Sun.',
    'Choose “Eclipse of the Moon” and press “Middle of the eclipse”. Switch “Earth has air” off, and the red Moon turns black.',
  ],
  predict: {
    question: 'Imagine the Moon’s path were not tilted at all. How many eclipses of the Sun would there be in a year?',
    options: [
      'Still about two, as today',
      'One at every new Moon, about twelve',
      'None, because the Moon would never be in line',
    ],
    answer: 1,
    check: 'Choose “One year” and set “Tilt of the Moon’s path” to 0°. Then read “In this year”.',
    explain: 'Without the tilt, every new Moon would stand exactly between us and the Sun, and its shadow would hit the Earth each time. The tilt of 5 degrees is the only reason why eclipses are rare.',
  },
  quiz: [
    {
      q: 'An eclipse of the Sun is announced for tomorrow. What phase is the Moon in?',
      options: [
        'Full Moon, opposite the Sun',
        'Half Moon, beside the Sun',
        'New Moon, in front of the Sun',
      ],
      answer: 2,
      why: 'The Moon can only cover the Sun when it stands between the Sun and the Earth. Then its lit side faces away from us, and that is new Moon.',
    },
    {
      q: 'Why is a totally eclipsed Moon red and not black?',
      options: [
        'Earth’s air bends red sunlight into the shadow',
        'The Moon glows red because it is still hot',
        'City lights on the Earth shine on the Moon',
      ],
      answer: 0,
      why: 'Sunlight that grazes the Earth passes through a lot of air. The blue part is scattered away, and the red part is bent into the shadow and lights the Moon.',
    },
    {
      q: 'Your friend 3,000 km away sees a total eclipse of the Sun. What do you most likely see?',
      options: [
        'The same total eclipse, at the same time',
        'A Sun with only a small part covered',
        'A red Sun with a bright ring around it',
      ],
      answer: 1,
      why: 'The dark spot is usually less than 270 km wide. The half-shadow around it reaches about 3,500 km farther. Near its edge the Moon covers only a small part of the Sun.',
    },
  ],
  sources: [
    { title: 'OpenStax Astronomy 2e — 4.7 Eclipses of the Sun and Moon', url: 'https://openstax.org/books/astronomy-2e/pages/4-7-eclipses-of-the-sun-and-moon' },
    { title: 'NASA Science — Why Do Eclipses Happen?', url: 'https://science.nasa.gov/eclipses/geometry/' },
    { title: 'NASA — Lunar Eclipses: 2021 – 2030', url: 'https://eclipse.gsfc.nasa.gov/LEdecade/LEdecade2021.html' },
    { title: 'NASA — Eclipses and the Saros', url: 'https://eclipse.gsfc.nasa.gov/SEsaros/SEsaros.html' },
    { title: 'A. García Muñoz et al. (2012), Glancing Views of the Earth: From a Lunar Eclipse to an Exoplanetary Transit', url: 'https://doi.org/10.1088/0004-637x/755/2/103' },
  ],
};
