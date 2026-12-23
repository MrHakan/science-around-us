export default {
  id: 'lenses',
  title: 'Lenses, mirrors and optical instruments',
  field: 'physics',
  simple: [
    'A lens is a piece of glass with curved sides. It bends light so that rays from one point meet again in another point.',
    'Where they meet, a picture appears: on the skin at the back of your eye, in a camera or on a screen.',
    'Glasses shift this meeting point. Telescopes and microscopes use two lenses, one to make a picture and one to look at it closely.',
  ],
  sections: [
    {
      title: 'How a lens makes a picture',
      body: [
        '<p>Every point of a lit thing sends light in all directions. Hold a sheet of paper in front of a window, and light from everywhere lands everywhere. The paper stays white. A lens brings order into this. It gathers all the light from one point of the scene and sends it to one point of the paper.</p>',
        '<p>It can do this because light bends when it passes from air into glass and out again. A lens that is thicker in the middle bends the outer rays more than the inner ones. Rays that arrive side by side then meet in one point, the <span class="term" data-def="The point where a lens or mirror brings together light that arrives in parallel rays.">focus</span>. The distance from the lens to this point is the <span class="term" data-def="The distance from a lens or mirror to its focus; short for strong lenses.">focal length</span>. Strong, bulging lenses have a short one.</p>',
        '<p>The picture stands upside down, because the rays cross on their way. The closer the thing, the further behind the lens its picture lies. If the thing stands closer than the focus, the rays never meet. Look through the lens, and you see it enlarged and upright. That is a magnifying glass.</p>',
      ].join(''),
    },
    {
      title: 'Your eye and its helpers',
      body: [
        '<p>Your eye has two lenses. The curved front skin does most of the bending. A soft lens behind it does the fine work: a ring of muscle makes it rounder when you look at something near.</p>',
        '<p>For a sharp view the rays must meet exactly on the <span class="term" data-def="The light-sensitive skin at the back of the eye.">retina</span>. If the eye has grown a little too long, they meet too early, and far things blur. This is called short sight. Glasses that are thinner in the middle spread the light first and set it right. If the eye is too short, glasses that are thicker in the middle help.</p>',
        '<p>About one person in three is short-sighted, and the number is rising. Children who spend more time outdoors become short-sighted less often. With age, the soft lens of every eye stiffens, and then reading glasses are needed.</p>',
      ].join(''),
    },
    {
      title: 'Seeing far away',
      body: [
        '<p>A telescope has a wide lens or hollow mirror at the front. It makes a small picture of the Moon inside the tube. A little lens at the other end, the eyepiece, enlarges this picture like a magnifying glass.</p>',
        '<p>Any telescope can be made to magnify more by changing the eyepiece. But a picture that is not sharp does not get any better. What counts is the width of the front lens. A wide one gathers more light, so faint stars appear. It also shows finer details, because light spreads a little behind every opening, and it spreads less behind a wide one.</p>',
        '<p>All large telescopes use mirrors. A hollow mirror collects light just as a lens does, but it sends all colours to the same point, and it can be supported from behind.</p>',
      ].join(''),
    },
    {
      title: 'Light on a leash',
      body: [
        '<p>Light that travels inside glass and meets the wall at a flat angle cannot get out. All of it is thrown back. This is called <span class="term" data-def="The complete reflection of light at the border of a clear material when it hits the border at a flat angle from inside.">total reflection</span>. It happens in cut diamonds, which sparkle for this reason, and in glass fibres. A fibre leads light round every gentle bend. With amplifiers along the way, the signals cross whole oceans. For decades doctors looked into the stomach through bundles of them. Today a tiny camera at the tip of the tube does this, and the fibres bring it light.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Thin lens or hollow mirror: 1/<i>f</i> = 1/<i>o</i> + 1/<i>i</i>. <i>f</i> is the focal length, <i>o</i> the distance of the thing and <i>i</i> that of its image. The image is <i>i</i>/<i>o</i> times as large. Example: <i>f</i> = 12 cm and <i>o</i> = 30 cm give 1/<i>i</i> = 1/12 − 1/30 = 1/20. The image stands at 20 cm and has two thirds of the size.</p>',
        '<p>Opticians use the strength <i>D</i> = 1/<i>f</i> with <i>f</i> in metres. A lens of −3 dioptres has a focal length of a third of a metre and spreads the light.</p>',
        '<p>Telescope: magnification = <i>f</i><sub>front</sub> / <i>f</i><sub>eyepiece</sub>, so 800 mm / 25 mm = 32. The finest detail it can show is about 138 / <i>D</i> seconds of arc, with the width <i>D</i> in millimetres. The Moon is about 1,870 of these seconds wide.</p>',
        '<p>Total reflection starts at the angle with sin <i>α</i> = <i>n</i><sub>outside</sub> / <i>n</i><sub>glass</sub>: for glass with 1.48 in air, at 42.5 degrees.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Around the year 1000 Ibn al-Haytham in Cairo showed that we see because light enters the eye, and he studied hollow mirrors and glass balls. Glasses for reading appeared in Italy shortly before 1300. In 1608 spectacle makers in the Netherlands put two lenses into a tube. From 1609 on Galileo Galilei pointed such a tube at the sky. He saw mountains on the Moon and, in January 1610, four moons of Jupiter.</p>',
        '<p>Isaac Newton built the first working mirror telescope in 1668. Glass fibres were long too cloudy for messages. In 1966 Charles Kao worked out that the fault lay in impurities and not in the glass itself. He received the Nobel Prize in Physics in 2009.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The bench uses the rule for thin lenses. Real lenses also have faults: they bring outer rays and different colours to slightly different points. Good cameras combine many lenses to correct this. The eye is a simple model with one bending surface and a length of 22.3 millimetres; differences in length are drawn three times too large.</p>',
        '<p>In the cut-open telescope the angles are far too large. The blur in the round picture is drawn three times too strong, because the picture is so much smaller than the view of a real eye. Differences in brightness are drawn much weaker than they are. The air above a real telescope also trembles and blurs the view. The glass rod stands for a fibre. In the thinnest fibres light behaves as a wave and fills the whole core, so that single zigzag rays no longer describe it well.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A phone camera packs five to eight tiny lenses into a few millimetres.',
    'A drop of water on a screen works as a lens: it shows the coloured dots of the pixels.',
    'A make-up mirror is slightly hollow. Close up it enlarges your face, from far away it shows the room upside down.',
    'The peephole in a door uses a spreading lens, so that you see the whole hallway, only smaller.',
  ],
  misconception: {
    wrong: 'The most important thing about a telescope is how much it magnifies.',
    right: 'What counts is the width of the front lens or mirror. It decides how much light arrives and how fine the details are. Magnifying a blurred picture only makes a larger blur.',
  },
  relation: {
    formula: '<sup>1</sup>/<sub><i>f</i></sub> = <sup>1</sup>/<sub><i>o</i></sub> + <sup>1</sup>/<sub><i>i</i></sub>',
    meaning: 'f is the focal length of the lens, o the distance of the thing from the lens and i the distance of its image. The image is i divided by o times as large as the thing.',
  },
  tryThis: [
    'Move the “Distance of the figure” from 50 down to 16 centimetres. The image runs away from the lens and grows.',
    'Go on to 8 centimetres. The image jumps to the other side, large and upright: you have a magnifying glass.',
    'Choose “Hollow mirror”. The same rule holds, but the light stays on one side.',
    'Choose “Eye and glasses” and change the “Strength of the glasses” until the picture is sharp. Then press “Find the right glasses” to check.',
    'Choose “Telescope”, set the “Focal length of the eyepiece” to 5 and make the “Width of the front lens” small and large.',
    'Choose “Glass fibre” and make the “Bends” sharper. Watch where the light slips out.',
  ],
  predict: {
    question: 'A figure stands in front of a lens with a focal length of 12 cm. You move it from 30 to 20 cm away. What happens to its image?',
    options: [
      'It moves away from the lens and grows',
      'It moves closer to the lens and shrinks',
      'It stays where it is, because the lens is the same',
    ],
    answer: 0,
    check: 'Move the “Distance of the figure” from 30 to 20 centimetres and watch the screen behind the lens.',
    explain: 'The closer the figure, the more its rays spread when they reach the lens. The lens then needs a longer way to bring them together: 30 instead of 20 centimetres. The image is larger there.',
  },
  quiz: [
    {
      q: 'Someone sees the blackboard blurred but can read a book without glasses. What kind of glasses help with the blackboard?',
      options: [
        'Glasses that collect the light, thicker in the middle',
        'Glasses that spread the light, thinner in the middle',
        'Plain dark glasses that dim the bright light',
      ],
      answer: 1,
      why: 'This eye is too long, so light from far away meets too early. A lens that spreads the light a little lets the rays meet later, on the retina.',
    },
    {
      q: 'Two telescopes both magnify 100 times. One has a front lens of 60 mm, the other of 150 mm. What do you see?',
      options: [
        'Both show the Moon equally well',
        'The narrow one is sharper, because less stray light gets in',
        'The wide one shows a brighter and more detailed Moon',
      ],
      answer: 2,
      why: 'The magnification only says how large the picture is. The wide lens gathers about six times more light, and light spreads less behind a wide opening, so finer details appear.',
    },
    {
      q: 'Why does light stay inside a glass fibre?',
      options: [
        'It hits the wall at a flat angle and is thrown back completely',
        'The fibre is coated with a thin layer of silver',
        'The glass pulls the light along like water in a pipe',
      ],
      answer: 0,
      why: 'Leaving the glass at a flat angle is impossible for light. The border of the glass acts as a perfect mirror. In very sharp bends the angle gets too steep, and some light escapes.',
    },
  ],
  sources: [
    { title: 'College Physics 2e, section 25.6: Image Formation by Lenses', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/25-6-image-formation-by-lenses' },
    { title: 'University Physics Volume 3, section 2.5: The Eye', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/2-5-the-eye' },
    { title: 'University Physics Volume 3, section 2.8: Microscopes and Telescopes', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/2-8-microscopes-and-telescopes' },
    { title: 'Global Prevalence of Myopia and High Myopia and Temporal Trends from 2000 through 2050', by: 'B. A. Holden et al.', year: 2016, url: 'https://doi.org/10.1016/j.ophtha.2016.01.006' },
  ],
};
