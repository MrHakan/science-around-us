export default {
  id: 'black-holes',
  title: 'Black holes',
  field: 'earth',
  simple: [
    'A black hole is a place where so much matter is packed so tightly that nothing can get out, not even light.',
    'From far away it pulls like any other body of the same mass. Only close up does it become dangerous.',
    'We see black holes by what they do to their surroundings: gas glows, stars circle, and light is bent.',
  ],
  sections: [
    {
      title: 'Too heavy for light',
      body: [
        '<p>Throw a ball up and it falls back. Throw it at 11 kilometres per second and it leaves the Earth for good. This is the Earth’s <span class="term" data-def="The speed something needs to get away from a body for good, without any further push.">escape speed</span>. A heavier body needs a higher one. So does a body of the same mass that is packed into a smaller ball. If you squeeze a body more and more, at some point the escape speed reaches the speed of light. Nothing can go faster than that, so nothing gets away any more. You have made a black hole.</p>',
        '<p>The limit where this happens is the <span class="term" data-def="The edge of a black hole. Whatever crosses it can never come back, and no light from behind it reaches us.">event horizon</span>, the edge of the black hole. For the mass of the Sun it lies only 3 kilometres from the centre. For the mass of the Earth it is 9 millimetres. The edge is not a surface. There is nothing there that you could touch.</p>',
      ].join(''),
    },
    {
      title: 'They do not suck',
      body: [
        '<p>From a distance, a black hole pulls like any other body of the same mass. If the Sun turned into a black hole tonight, the Earth would keep circling as before. It would only get dark and very cold.</p>',
        '<p>Things change when you get close. There the pull rises so steeply that your feet are drawn much harder than your head. Such differences in pull are called <span class="term" data-def="Forces that stretch a body because gravity pulls harder on its near side than on its far side. They also make the tides of the sea.">tidal forces</span>, because the Moon raises the tides of the sea in the same way. Near a small black hole they would tear you apart. At the edge of a giant one you would feel nothing of them, because you are tiny compared with it.</p>',
      ].join(''),
    },
    {
      title: 'Small ones and giants',
      body: [
        '<p>When a very heavy star has used up its fuel, its core collapses. If enough mass is left, no known force can stop the fall, and a black hole is born. It weighs a few times to some dozens of times as much as the Sun. The Milky Way must hold millions of them.</p>',
        '<p>The giants sit in the middle of galaxies. Ours has 4 million times the Sun’s mass. The one in the galaxy M87 has 6.5 billion. How they could grow so large so early in the universe is still an open question.</p>',
      ].join(''),
    },
    {
      title: 'How to see something black',
      body: [
        '<p>Gas that comes too close does not fall straight in. It circles, like water round a drain, and forms a flat, glowing <span class="term" data-def="A flat ring of hot gas that circles a heavy body and slowly spirals inward.">accretion disc</span>. It can shine brighter than all the stars of a galaxy together.</p>',
        '<p>The hole’s gravity also bends light. Rays from the back of the disc curve over the top and reach us anyway. So we see a ring of light around a dark area, the black hole’s shadow. In 2019 a network of radio telescopes showed the first picture of one.</p>',
        '<p>Other black holes give themselves away by the stars that race around an empty spot. And when two of them crash together, space itself trembles. Detectors on Earth have picked up such <span class="term" data-def="Tiny stretches and squeezes of space that spread at the speed of light when very heavy bodies speed around each other.">gravitational waves</span> hundreds of times.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>John Michell wrote about “dark stars” as early as 1783. In 1916 Karl Schwarzschild found the exact solution of Einstein’s new equations around a ball of mass, and with it the radius that bears his name. For decades most physicists took it for a mere calculation. Roger Penrose showed in 1965 that collapse to a black hole follows from Einstein’s theory under very general conditions.</p>',
        '<p>The first good candidate was recognised in the early 1970s: Cygnus X-1, a strong source of X-rays. Teams led by Reinhard Genzel and Andrea Ghez followed stars around the centre of the Milky Way for decades. One of them circles an invisible mass of 4 million Suns every 16 years. Penrose, Genzel and Ghez shared the Nobel Prize in Physics in 2020.</p>',
        '<p>In September 2015 the LIGO detectors measured gravitational waves from two merging black holes for the first time. In April 2017 the Event Horizon Telescope recorded the data for the picture of M87, and in 2022 it showed the black hole in our own galaxy.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The picture in “What it looks like” is computed. For every point the lab follows a ray of light back through curved space, by the same equation that physicists use for a hole that does not spin. Real black holes do spin, and that dents the shadow slightly. The gas is a simple model, and its colours are chosen freely.</p>',
        '<p>In “Falling in” the distances are squeezed: each mark on the scale is ten times closer than the one before. The yellow line stands for the edge. In reality the dark area that you see is 2.6 times as wide as the edge itself. The pull is calculated with Newton’s formula. For someone who falls straight in, Einstein’s theory gives the same result.</p>',
        '<p>In “Taking the picture” the lab computes what each pair of telescopes would measure for a ring like that of M87. Then it builds the picture only from that. Real data are noisy and blurred by the air, so several teams worked on them independently, with different methods.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The tides at the seaside come from the same effect that would stretch you near a black hole, only much weaker.',
    'Satellite navigation has to allow for gravity slowing down time. Near a black hole the same effect becomes enormous.',
    'In a dark summer night, look towards the constellation Sagittarius. There, hidden behind dust, sits the Milky Way’s giant black hole.',
  ],
  misconception: {
    wrong: 'Black holes suck in everything around them like giant vacuum cleaners.',
    right: 'From far away, a black hole pulls no harder than a star of the same mass. You can circle it for ever, as the Earth circles the Sun.',
  },
  relation: {
    formula: '<i>r</i> = 2<i>GM</i> / <i>c</i>²',
    meaning: 'The radius r of the edge grows in step with the mass M. G is the constant of gravity and c the speed of light. Each solar mass adds about 3 kilometres.',
  },
  tryThis: [
    'In “What it looks like”, drag “Gravity bends light” down to 0. The arch over the hole sinks, and a flat disc remains.',
    'Turn the scene with your finger or mouse, until you look at the disc from above and then from its edge.',
    'Choose “Falling in” and press “Let go”. Then set “Mass of the hole” to 4 million Suns and press it again.',
    'Set “Mass of the hole” to 4 million Suns and “Who is watching” to “A friend far away”, then press “Let go”. You turn red and never get through the edge.',
    'Choose “Taking the picture”, set “Telescopes” to 2 and press “Watch for one night”. Repeat it with 5 and with 7.',
  ],
  predict: {
    question: 'You fall into a small black hole of 10 Suns, or into a giant one of 4 million Suns. Which one tears you apart before you reach its edge?',
    options: [
      'The small one',
      'The giant one',
      'Both of them do',
    ],
    answer: 0,
    check: 'Choose “Falling in” and press “Let go”, once for each mass. Read “Feet against head”.',
    explain: 'What counts is the difference in pull between your feet and your head. The giant’s edge is so far from its centre that your own length hardly matters. The small hole tears you apart more than a thousand kilometres before its edge.',
  },
  quiz: [
    {
      q: 'Suppose the Sun became a black hole with the same mass. What would the Earth do?',
      options: [
        'Fall in within a few days',
        'Circle on the same path as now',
        'Fly off into empty space',
      ],
      answer: 1,
      why: 'The pull depends only on the mass and the distance, and neither has changed. The Earth would keep circling, only in the dark and the cold.',
    },
    {
      q: 'You watch from far away as a friend falls towards the edge of a black hole. What do you see?',
      options: [
        'They get slower, redder and dimmer',
        'They speed up and vanish in a flash',
        'They bounce back from the edge',
      ],
      answer: 0,
      why: 'Near the edge time runs slower as seen from outside, and light loses energy on its way out. Your friend seems to freeze at the edge and fades away.',
    },
    {
      q: 'Why do pictures of black holes show a bright ring?',
      options: [
        'The surface of the hole glows with heat',
        'Light escapes from the edge of the hole',
        'Light from the hot gas nearby is bent around the hole',
      ],
      answer: 2,
      why: 'The hole itself sends out no light. The ring is the light of hot gas around it, bent by gravity. The dark middle is where no rays can reach us from.',
    },
  ],
  sources: [
    { title: 'OpenStax Astronomy 2e, section 24.5 — Black Holes', url: 'https://openstax.org/books/astronomy-2e/pages/24-5-black-holes' },
    { title: 'OpenStax Astronomy 2e, section 27.2 — Supermassive Black Holes: What Quasars Really Are', url: 'https://openstax.org/books/astronomy-2e/pages/27-2-supermassive-black-holes-what-quasars-really-are' },
    { title: 'Event Horizon Telescope 2019 — The Shadow of the Supermassive Black Hole', url: 'https://doi.org/10.3847/2041-8213/ab0ec7' },
    { title: 'Press release: The Nobel Prize in Physics 2020', url: 'https://www.nobelprize.org/prizes/physics/2020/press-release/' },
    { title: 'LIGO, Virgo and KAGRA 2026 — GWTC-4.0: Updating the Gravitational-wave Transient Catalog', url: 'https://doi.org/10.3847/2041-8213/ae2c74' },
  ],
};
