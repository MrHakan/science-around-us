export default [
  {
    slug: 'why-does-hot-metal-glow-red-then-white',
    q: 'Why does hot metal glow red, then yellow, then white?',
    path: ['photons', 'heat', 'star-distances'],
    answer: 'Everything warm gives off light, but at first only infrared, which we cannot see. The hotter it gets, the more light it gives and the shorter the waves become. At about 500 °C the first red appears. With more heat, yellow, green and blue join in, and all colours together look white.',
    steps: [
      { title: 'Cold iron, hot iron', text: 'A smith pulls a bar out of the fire. At 700 °C its end glows dark red. The cooler part shines too, but in infrared light that our eyes cannot see. You would feel it as warmth on your face.', view: 'bar', set: { mode: 'glow', thing: 'bar', kelvin: 975, old: false }, hold: 13, memos: [{ at: 'bar', title: 'Dark red', text: 'Around 975 kelvin.' }, { at: 'coals', title: 'Coals', text: 'Hotter, and so more orange.' }] },
      { title: 'Turn up the heat', text: 'Now it warms to 1,400 °C. Red turns to orange and then to yellow. Smiths have judged the heat by this colour for thousands of years. It does not matter what the thing is made of. Iron, stone and clay glow alike.', set: { kelvin: 1670 }, ease: 8, hold: 15, memos: [{ at: 'bar', title: 'Only heat counts', text: 'Not the material.' }] },
      { title: 'A hill that wanders', text: 'The curve shows how much light of each wavelength is given off. For the wire in a lamp at 2,400 °C, the hill lies in the infrared, and only its edge reaches into the visible colours: much red, less green, little blue.', view: 'wire', set: { thing: 'wire', kelvin: 2700 }, ease: 3, hold: 15, memos: [{ at: 'wire', title: 'Warm white', text: 'Only 7 percent of what the wire radiates is visible light.' }] },
      { title: 'What the older laws say', text: 'Taken strictly, the laws known before Planck say that short waves should carry more and more energy, without end. Even a warm oven would blind you with ultraviolet light. That is the dashed curve. It is plainly wrong.', view: 'home', set: { old: true }, ease: 0, hold: 14, memos: [{ at: 'wire', title: 'No such flash', text: 'Real light stops at short waves.' }] },
      { title: 'Planck’s way out', text: 'In 1900 Max Planck found the right curve. He had to assume that light energy is exchanged only in portions, and that the portions of short waves are large. A cool thing can seldom afford a large portion. So blue is missing until it gets very hot.', set: { old: false }, ease: 0, hold: 16, memos: [{ at: 'bar', title: 'Small change only', text: 'A blue portion costs about one and a half times as much as a red one.' }] },
      { title: 'Reading the stars', text: 'The same rule works in the sky. A star of 4,000 kelvin looks orange, our Sun with 5,772 is white, and one of 11,000 is bluish. So the colour tells us how hot a star is, without a thermometer.', view: 'star', set: { thing: 'star', kelvin: 11000 }, ease: 8, hold: 15, memos: [{ at: 'star', title: 'From orange to blue', text: 'Blue is hotter than red, unlike on water taps.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 3, section 6.1: Blackbody Radiation', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/6-1-blackbody-radiation' },
      { title: 'Planck’s radiation law, the light quantum, and the prehistory of indistinguishability in the teaching of quantum mechanics', by: 'O. Passon, J. Grebe-Ellis', year: 2017, url: 'https://arxiv.org/abs/1703.05635' },
      { title: 'Planck’s blackbody radiation law: Presentation in different domains and determination of the related dimensional constants', by: 'G. Kramm, N. Mölders', year: 2009, url: 'https://arxiv.org/abs/0901.1863' },
    ],
  },
  {
    slug: 'why-can-you-not-get-sunburn-through-glass',
    q: 'Why does ultraviolet light give you sunburn when bright red light cannot?',
    path: ['photons', 'ozone', 'skin'],
    answer: 'Light arrives in portions, and one portion must do the damage alone. A portion of ultraviolet light has enough energy to break or weld bonds in the DNA of your skin cells. A portion of red light has less than half of it. However many arrive, none is strong enough.',
    steps: [
      { title: 'A lot of red light', text: 'Here is a piece of skin, cut open and enlarged. Bright red light shines on it. It goes deep, down to the blood vessels, and warms the skin a little. Then nothing more happens, even after hours.', view: 'skin', set: { mode: 'skin', ray: 650, many: 10, pane: false }, act: 'reset', ease: 0, hold: 13, memos: [{ at: 'deep', title: 'Red goes deep', text: 'That is why your fingers glow red in front of a torch.' }] },
      { title: 'A little ultraviolet', text: 'Now far fewer portions arrive, but they are ultraviolet. They do not get deep. The living cells of the outer skin swallow them, and again and again one of these cells is hurt.', set: { ray: 295, many: 3 }, ease: 0, hold: 15, memos: [{ at: 'layer', title: 'Hurt cells', text: 'Marked red. Most of them will be repaired or replaced.' }] },
      { title: 'One portion, one electron', text: 'Metal shows most clearly what counts. Red light falls on a zinc plate. As bright as it may be, no electron comes out. Each photon meets one electron alone, and its energy is too small.', view: 'photo', set: { mode: 'photo', metal: 'zn', wave: 650, many: 10, brake: 0 }, ease: 0, hold: 14, memos: [{ at: 'plate', title: 'Needs 4.3 electronvolts', text: 'A red photon brings 1.9.' }] },
      { title: 'Weak but ultraviolet', text: 'Turn the brightness down and the wavelength to ultraviolet, and electrons fly off at once. Albert Einstein explained this in 1905: light consists of portions, and the shorter the wave, the larger the portion. For this he received the Nobel Prize.', set: { wave: 230, many: 3 }, ease: 0, hold: 15, memos: [{ at: 'free', title: 'Set free', text: 'What the photon has left over becomes speed.' }] },
      { title: 'In the DNA', text: 'In skin the portion hits the DNA. It welds two neighbouring building blocks together, and the thread gets a kink. The cell can cut such places out and mend them. If there are too many, it dies, and the skin turns red and hot: sunburn.', view: 'gene', set: { mode: 'skin', ray: 295, many: 10, pane: false }, ease: 0, hold: 16, memos: [{ at: 'spot', title: 'Welded together', text: 'Here the cell can no longer read or copy its plan.' }] },
      { title: 'Glass stops the worst', text: 'Window glass swallows the short ultraviolet waves that burn most. That is why you hardly get sunburn indoors. The longer ultraviolet waves pass. They burn a thousand times less but go deeper, and over the years they make the skin old.', view: 'skin', set: { pane: true }, act: 'heal', ease: 0, hold: 16, memos: [{ at: 'glass', title: 'Window pane', text: 'Lets nearly nothing through below 315 nanometres.' }] },
    ],
    sources: [
      { title: 'Wavelength dependence of pyrimidine dimer formation in DNA of human skin irradiated in situ with ultraviolet light', by: 'S. E. Freeman et al.', year: 1989, url: 'https://doi.org/10.1073/pnas.86.14.5605' },
      { title: 'Implication for photosensitive patients of ultraviolet A exposure in vehicles', by: 'P. J. Hampton et al.', year: 2004, url: 'https://doi.org/10.1111/j.1365-2133.2004.06098.x' },
      { title: 'University Physics Volume 3, section 6.2: Photoelectric Effect', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/6-2-photoelectric-effect' },
    ],
  },
  {
    slug: 'how-does-a-camera-catch-light',
    q: 'How does a phone camera catch light?',
    path: ['photons', 'semiconductors', 'vision'],
    answer: 'Behind the lens lies a chip with millions of tiny wells of silicon. Every portion of light that is caught frees one electron, and each well collects its own. After a fraction of a second the chip counts them. Many electrons mean a bright spot, few mean a dark one.',
    steps: [
      { title: 'Rain on a field of cups', text: 'This is a tiny piece of the chip, enlarged about ten thousand times. Portions of light, photons, fall on it like rain. Each square is one pixel. A phone has 12 million of them or more on an area as small as a fingernail.', view: 'camera', set: { mode: 'camera', beam: 'white', dose: 2.6 }, hold: 13, memos: [{ at: 'pixels', title: 'Tiny lens', text: 'It bundles the light into the middle of its pixel.' }] },
      { title: 'One photon, one electron', text: 'In the silicon each photon gives its energy to one electron and sets it free. The electrons stay in the well below their pixel. This is the same effect as in a solar cell. Red light is strong enough, and even a little infrared.', view: 'pixel', hold: 14, memos: [{ at: 'well', title: 'Collected electrons', text: 'The chip counts them after each picture.' }] },
      { title: 'Silicon is colour-blind', text: 'An electron does not remember which colour freed it. So every pixel carries a filter: red, green or blue. Under red light only the red ones fill up. The phone works out the missing two colours of each pixel from its neighbours.', set: { beam: 'red' }, ease: 0, hold: 15, memos: [{ at: 'filter', title: 'Colour filters', text: 'Half of them are green, because our eyes see finest in green.' }] },
      { title: 'Why night pictures are grainy', text: 'In dim light only a few photons reach each pixel. They come at random, like the first drops of rain. One pixel gets two, its neighbour seven, though both should be the same. We see this as grain. It lies in the light itself.', view: 'screen', set: { beam: 'white', dose: 0.7 }, ease: 0, hold: 16, memos: [{ at: 'photo', title: 'Five photons each', text: 'Chance decides how bright a spot becomes.' }] },
      { title: 'More light, less grain', text: 'With about 1,600 photons per pixel, chance hardly matters any more. So cameras gather more light: with a wider lens, a larger chip or a longer exposure. The night mode of a phone takes many pictures quickly and adds them up.', set: { dose: 3.2 }, ease: 5, hold: 14, memos: [{ at: 'photo', title: 'Clean', text: 'About 1,600 photons, give or take forty.' }] },
    ],
    sources: [
      { title: 'A Review of the Pinned Photodiode for CCD and CMOS Image Sensors', by: 'E. R. Fossum, D. B. Hondongwa', year: 2014, url: 'https://doi.org/10.1109/jeds.2014.2306412' },
      { title: 'Accurate smartphone camera simulation using 3D scenes', by: 'Z. Lyu et al.', year: 2022, url: 'https://arxiv.org/abs/2201.07411' },
      { title: 'University Physics Volume 3, section 6.2: Photoelectric Effect', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/6-2-photoelectric-effect' },
    ],
  },
];
