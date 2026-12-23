export default [
  {
    slug: 'why-cant-you-see-colours-in-the-dark',
    q: 'Why can’t you see colours in the dark?',
    path: ['vision', 'light-color', 'neurons'],
    answer: 'Because your colour sensors need more light. Your eyes hold two sorts of light-sensing cells. Cones come in three kinds and give you colour, but they fall silent in faint light. Rods still work then, but they are all of one kind, so they can only tell light from dark.',
    steps: [
      { title: 'A bright day', text: 'Below you see a magnified patch from the back of your eye. Coloured dots are packets of light raining onto it. The picture above is what your brain makes of the signals: full colour.', view: 'home', set: { mode: 'night', light: 3.8 }, hold: 11, memos: [{ at: 'cone', title: 'A cone', text: 'The thick, pointed cells need plenty of light.' }, { at: 'rod', title: 'A rod', text: 'The slim ones are overloaded by daylight.' }] },
      { title: 'Three kinds give colour', text: 'One kind of cone reacts best to long waves, from yellow-green to red, one to middle waves and one to short, blue ones. Your brain compares the three. If mainly the first kind answers, you see red.', view: 'patch', set: { light: 3.5 }, hold: 11, memos: [{ at: 'cone', title: 'One of three kinds', text: 'The colours here only tell the three kinds apart.' }] },
      { title: 'Dusk falls', text: 'Now only a street lamp is left. Fewer and fewer packets of light arrive. The cones get too little to work with, and colours turn pale. At the same time the rods wake up.', view: 'home', set: { light: 0.1 }, ease: 5, hold: 12, memos: [{ at: 'tomato', title: 'Fading red', text: 'Reds go first.' }] },
      { title: 'Moonlight: only rods', text: 'The cones have almost gone silent. Rods are so sensitive that one single packet of light can stir them. But they are all the same. A rod cannot say which colour hit it, only that something did.', view: 'patch', set: { light: -1.4 }, ease: 4, hold: 12, memos: [{ at: 'rod', title: 'Yes or no', text: 'A rod lights up yellow here when it catches light.' }] },
      { title: 'Red turns black, blue stays', text: 'Rods hardly react to red light at all, but well to blue and green. So at night a red tomato looks nearly black, and blue flowers look pale and bright. By day it is often the other way round.', view: 'fruit', set: { light: -1.2 }, hold: 11, memos: [{ at: 'tomato', title: 'Nearly black', text: 'Its red light does not stir the rods.' }, { at: 'cornflower', title: 'Surprisingly bright', text: 'Rods react well to its blue light.' }] },
      { title: 'Give your eyes time', text: 'Switch off a bright lamp, and at first you see nothing. The rods were flooded and must rebuild their light-catching molecules. That takes about half an hour. A look at a bright phone undoes part of it.', view: 'home', set: { light: 3.8 }, act: 'off', hold: 18, memos: [{ at: 'rod', title: 'Recovering', text: 'The blue line on the graph shows how these cells become more sensitive.' }] },
    ],
    sources: [
      { title: 'Responses of retinal rods to single photons', by: 'D. A. Baylor, T. D. Lamb, K.-W. Yau', year: 1979, url: 'https://doi.org/10.1113/jphysiol.1979.sp012716' },
      { title: 'Rod and cone pathway signaling and interaction under mesopic illumination', by: 'A. J. Zele, M. L. Maynard, B. Feigl', year: 2013, url: 'https://doi.org/10.1167/13.1.21' },
      { title: 'Energy, Quanta, and Vision', by: 'S. Hecht, S. Shlaer, M. H. Pirenne', year: 1942, url: 'https://doi.org/10.1085/jgp.25.6.819' },
    ],
  },
  {
    slug: 'why-do-screens-need-only-three-colours',
    q: 'How does a screen make every colour from three?',
    path: ['vision', 'light-color', 'semiconductors'],
    answer: 'By fooling your eye. You have three kinds of cones, and a colour is only the pattern of their three answers. A screen has tiny red, green and blue lights. If their mixture stirs your cones just as yellow light would, you see yellow, although no yellow light is there.',
    steps: [
      { title: 'One pure yellow', text: 'On the left a lamp sends light of a single wavelength, 580 nanometres. It is as yellow as light can be. On the right is a screen. Its pixels are not set yet.', view: 'screen', set: { mode: 'screen', wave: 580, red: 20, green: 20, blue: 60 }, hold: 10, memos: [{ at: 'lamp', title: 'Pure yellow light', text: 'One single wavelength and nothing else.' }] },
      { title: 'What your eye reports', text: 'The three glass shapes are your three kinds of cones. The left bar in each shows how strongly the lamp stirs it: the first two a lot, the third not at all. These three numbers are all your brain ever gets.', view: 'cones', hold: 12, memos: [{ at: 'trio', title: 'Two bars each', text: 'Left the lamp, right the screen. They differ, so you see two colours.' }] },
      { title: 'Turn up red and green', text: 'Now the screen raises red and green and turns blue off, until the right bars are nearly as high as the left ones. The two colours look almost the same to you.', view: 'screen', act: 'match', hold: 11, memos: [{ at: 'trio', title: 'A close match', text: 'Nearly the same bars, so nearly the same colour.' }] },
      { title: 'Look closely', text: 'Here are the pixels, magnified. There is no yellow anywhere. The dots are so small that your eye blends their light. A drop of water on your phone shows you the same thing.', view: 'pixels', hold: 11, memos: [{ at: 'pixel', title: 'Red beside green', text: 'From afar, the two stir your cones like yellow light.' }] },
      { title: 'Not quite every colour', text: 'Try a pure blue-green lamp of 500 nanometres. The screen comes close, but its green also stirs the first kind of cone, so it looks paler. The purest colours of a rainbow cannot be shown on any ordinary screen.', view: 'screen', set: { wave: 500 }, act: 'match', hold: 13, memos: [{ at: 'first', title: 'A small gap', text: 'The screen stirs this cone more than the lamp does, and that cannot be helped.' }] },
      { title: 'Made for human eyes', text: 'Three colours are enough only because you have three kinds of cones. Many birds have four. To them, a photo on your screen would probably look wrong, like a picture with one colour missing.', view: 'cones', set: { wave: 580 }, act: 'match', hold: 11, memos: [{ at: 'trio', title: 'Your three', text: 'A fourth kind of cone would see through the trick.' }] },
    ],
    sources: [
      { title: 'Organization of the Human Trichromatic Cone Mosaic', by: 'H. Hofer et al.', year: 2005, url: 'https://doi.org/10.1523/JNEUROSCI.2414-05.2005' },
      { title: 'The spectral sensitivities of the middle- and long-wavelength-sensitive cones derived from measurements in observers of known genotype', by: 'A. Stockman, L. T. Sharpe', year: 2000, url: 'https://doi.org/10.1016/S0042-6989(00)00021-3' },
      { title: 'Fruits, foliage and the evolution of primate colour vision', by: 'B. C. Regan et al.', year: 2001, url: 'https://doi.org/10.1098/rstb.2000.0773' },
    ],
  },
  {
    slug: 'do-you-have-a-blind-spot',
    q: 'Do you have a hole in your vision?',
    path: ['vision', 'neurons', 'evolution'],
    answer: 'Yes, one in each eye. Where the nerve leaves the eye there are no light-sensing cells, so you are blind there. The gap is about ten full moons wide. You do not notice it, because the other eye covers it, your eyes keep moving, and your brain fills it in.',
    steps: [
      { title: 'One eye, one card', text: 'This is a right eye, seen from above, with its top lifted off. The left eye is closed. It looks at a card with a cross and a red dot, and it stares firmly at the cross.', view: 'blind', set: { mode: 'blind', dist: 50, lines: false, octo: false }, hold: 11, memos: [{ at: 'centre', title: 'The sharpest place', text: 'The cross lands here, in the middle of the retina.' }] },
      { title: 'The way out', text: 'A million nerve fibres run across the inside of the eye and leave together through one opening. In that place there is no room for rods or cones. Light that lands there is lost.', view: 'disc', hold: 11, memos: [{ at: 'hole', title: 'No sensors here', text: 'About fifteen degrees from the centre, on the side of the nose.' }] },
      { title: 'Come closer', text: 'Move the card towards the eye. The picture of the dot wanders sideways across the retina. At about 29 centimetres it falls exactly on the opening, and the dot is gone.', view: 'blind', set: { dist: 29 }, ease: 5, hold: 13, memos: [{ at: 'dot', title: 'Still on the card', text: 'The dot has not moved. The eye just cannot see it.' }] },
      { title: 'Your brain fills the gap', text: 'You would expect a black hole. Instead you see plain paper. With stripes on the card, you even see the stripes run on. The brain guesses from what lies around the gap.', view: 'blind', set: { lines: true }, hold: 12, memos: [{ at: 'brainview', title: 'Made up', text: 'No light from this place reaches a sensor.' }] },
      { title: 'An octopus has no such hole', text: 'In its eye the nerve fibres start on the back of the retina, so nothing has to pass through. Our kind of eye began differently more than 500 million years ago, and evolution can only change what is there.', view: 'blind', set: { octo: true }, hold: 13, memos: [{ at: 'image', title: 'No gap', text: 'With the fibres behind, the dot is seen everywhere.' }] },
      { title: 'Test it yourself', text: 'Draw a cross and, eight centimetres to its right, a dot. Close your left eye, look at the cross, and move the paper slowly from arm’s length towards you. At about 30 centimetres the dot will vanish.', view: 'blind', set: { octo: false, lines: false, dist: 40 }, hold: 13, memos: [{ at: 'cross', title: 'Keep looking here', text: 'The dot must stay in the corner of your eye.' }] },
    ],
    sources: [
      { title: 'The neural mechanisms of perceptual filling-in', by: 'H. Komatsu', year: 2006, url: 'https://doi.org/10.1038/nrn1869' },
      { title: 'Perceptual filling in of artificially induced scotomas in human vision', by: 'V. S. Ramachandran, R. L. Gregory', year: 1991, url: 'https://doi.org/10.1038/350699a0' },
      { title: 'Evolution of the vertebrate eye: opsins, photoreceptors, retina and eye cup', by: 'T. D. Lamb, S. P. Collin, E. N. Pugh', year: 2007, url: 'https://doi.org/10.1038/nrn2283' },
    ],
  },
];
