export default [
  {
    slug: 'how-do-you-measure-the-way-to-a-star',
    q: 'How do you measure the way to a star?',
    path: ['star-distances', 'seasons', 'evidence'],
    answer: 'You look at it from two places. In January and in July the Earth stands on opposite sides of the Sun, 300 million kilometres apart. A nearby star then seems to shift a tiny bit in front of the far ones. From the angle and the distance between the two places you can work out how far it is.',
    steps: [
      { title: 'Hold out your thumb', text: 'Stretch out your arm and close one eye, then the other. Your thumb jumps to and fro in front of the tower. It does not move. You look at it from two different places.', view: 'thumb', set: { mode: 'parallax', where: 'thumb', reach: 65 }, ease: 0, memos: [{ at: 'finger', title: 'It seems to jump', text: 'Your eyes are about six centimetres apart.' }] },
      { title: 'Closer means a wider jump', text: 'Bring the thumb nearer to your face. The jump gets larger. So the jump tells you the distance, without any ruler that reaches to the thumb.', view: 'thumb', set: { reach: 22 }, ease: 5, hold: 11, memos: [{ at: 'towerFar', title: 'The far tower', text: 'It hardly moves. It is your fixed background.' }] },
      { title: 'Take the Earth’s path as eyes', text: 'For stars, six centimetres are far too little. So we use the longest way we have. Half a year after January the Earth stands 300 million kilometres farther on.', view: 'home', set: { where: 'space', star: 'proxima' }, hold: 12, memos: [{ at: 'january', title: 'First look', text: 'From this side of the Sun.' }, { at: 'july', title: 'Second look', text: 'Half a year later, from the other side.' }] },
      { title: 'The near star slides', text: 'In the telescope, Proxima draws a small oval in front of the far stars, once a year. It is really the Earth that moves. Half of this shift is called the parallax.', view: 'screen', hold: 13, memos: [{ at: 'eyepiece', title: 'Proxima', text: 'The nearest star to the Sun, 4.2 light years away.' }] },
      { title: 'A very small angle', text: 'The picture exaggerates. The true angle is 0.77 seconds of arc. That is how small a coin looks from seven kilometres away. This is why nobody could measure it until 1838.', view: 'home', hold: 12, memos: [{ at: 'near', title: 'Drawn much too close', text: 'If our path were as wide as a coin, the star would be three and a half kilometres away.' }] },
      { title: 'Farther away, smaller still', text: 'Now Vega, six times as far: the oval shrinks to a sixth. The space telescope Gaia measured more than a billion stars. For the brighter ones, it can make out angles thousands of times smaller than this.', view: 'screen', set: { star: 'vega' }, hold: 13, memos: [{ at: 'eyepiece', title: 'Vega, 25 light years', text: 'Double the distance, half the angle.' }] },
      { title: 'And beyond that? Brightness', text: 'For the farthest stars you need another trick. Light thins out: twice as far, a quarter of the light. If you know how bright a star really is, its faintness gives you the distance.', view: 'bright', set: { mode: 'bright', far: 3 }, ease: 6, hold: 14, memos: [{ at: 'patch', title: 'The same light, spread out', text: 'Three times as far: nine tiles share it.' }] },
    ],
    sources: [
      { title: 'The Gaia mission', by: 'Gaia Collaboration (T. Prusti et al.)', year: 2016, url: 'https://doi.org/10.1051/0004-6361/201629272' },
      { title: 'Astronomy 2e, section 19.2: Surveying the Stars', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/19-2-surveying-the-stars' },
      { title: 'Gaia Data Release 3: Summary of the content and survey properties', by: 'Gaia Collaboration (A. Vallenari et al.)', year: 2023, url: 'https://arxiv.org/abs/2208.00211' },
    ],
  },
  {
    slug: 'why-are-some-stars-red-and-others-blue',
    q: 'Why are some stars red and others blue?',
    path: ['star-distances', 'photons', 'stars'],
    answer: 'The colour shows how hot the surface is. Cooler stars, at about 3,000 degrees, glow orange-red like iron in a fire. The Sun, at 5,500 degrees, is white. Stars hotter than 10,000 degrees look bluish. How hot a star is depends mostly on its mass and its age.',
    steps: [
      { title: 'Two corners of Orion', text: 'In winter, find Orion in the southern sky. Look at the two brightest stars for a while: Betelgeuse at the upper left is reddish, Rigel at the lower right is bluish white.', view: 'sky', set: { mode: 'colour', thing: 'sky' }, memos: [{ at: 'betelgeuse', title: 'Reddish', text: 'Betelgeuse, about 3,300 degrees hot.' }, { at: 'rigel', title: 'Bluish', text: 'Rigel, about 12,000 degrees hot.' }] },
      { title: 'Iron in the fire', text: 'A smith can read the heat from the colour. At 600 °C iron glows dark red. Hotter, it turns orange, then yellow. Every hot, dense thing glows like this, whatever it is made of.', view: 'iron', set: { thing: 'iron', temp: 3.235 }, ease: 8, hold: 13, memos: [{ at: 'hotEnd', title: 'A thermometer of colour', text: 'Heat makes the particles jiggle, and jiggling charges give off light.' }] },
      { title: 'A cool star is red', text: 'Now a star with 3,000 kelvin. The curve below shows how much light of each colour it sends out. Most of it is infrared, which we feel as heat. From the visible part, we get mainly red.', view: 'star', set: { thing: 'star', temp: 3.477 }, ease: 2, hold: 12, memos: [{ at: 'ball', title: '3,000 kelvin', text: 'About as hot as the wire in an old light bulb.' }] },
      { title: 'A hot star is blue', text: 'Hotter gas sends out more light of every colour, and above all more blue. At 20,000 kelvin the peak lies in the ultraviolet. What we see looks bluish white.', view: 'star', set: { temp: 4.3 }, ease: 6, hold: 13, memos: [{ at: 'ball', title: '20,000 kelvin', text: 'One square metre of it shines as much as 140 of the Sun.' }] },
      { title: 'Sort the stars', text: 'Put real stars on a shelf: hot ones to the left, bright ones at the top. Most fall on one long band. The heavier such a star, the hotter, bluer and brighter it is. The Sun sits in the middle.', view: 'shelf', set: { mode: 'shelf', real: false, mass: 0 }, ease: 0, hold: 13, memos: [{ at: 'sunHere', title: 'The Sun', text: 'Nine out of ten stars lie on this band.' }] },
      { title: 'Red and bright means huge', text: 'Betelgeuse is cool, so each square metre shines weakly. Yet the star gives as much light as about a hundred thousand Suns. It must have an enormous surface. Here are the true sizes. The Sun has shrunk to a dot.', view: 'sizes', set: { real: true }, ease: 0, hold: 13, memos: [{ at: 'giant', title: 'Betelgeuse', text: 'In place of the Sun it would reach past the path of Mars.' }] },
    ],
    sources: [
      { title: 'Gaia Data Release 2: Observational Hertzsprung-Russell diagrams', by: 'Gaia Collaboration (C. Babusiaux et al.)', year: 2018, url: 'https://doi.org/10.1051/0004-6361/201832843' },
      { title: 'Astronomy 2e, section 17.2: Colors of Stars', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/17-2-colors-of-stars' },
      { title: 'Astronomy 2e, section 18.4: The H–R Diagram', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/18-4-the-h-r-diagram' },
    ],
  },
];
