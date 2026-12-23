export default [
  {
    slug: 'why-does-a-disc-shine-in-rainbow-colours',
    q: 'Why does a CD shine in rainbow colours?',
    path: ['wave-optics', 'light-color', 'thin-films'],
    answer: 'A CD holds its data in rows of tiny pits, only about three light waves apart. Light thrown back by neighbouring rows adds up in some directions and cancels in others. The right direction is different for every wavelength. So white light leaves the disc sorted by colour.',
    steps: [
      { title: 'Colour without dye', text: 'A lamp shines on a grey disc, and bands of rainbow colour appear. Move the lamp or your head, and they wander. A painted colour would stay where it is. So the colours must arise from the way light is thrown back.', view: 'shine', set: { mode: 'disc', track: 'cd', lamp: 20, tilt: 38 }, ease: 5, hold: 13, memos: [{ at: 'rainbow', title: 'Bands that move', text: 'Computed here for each point of the disc.' }] },
      { title: 'Rows finer than a hair', text: 'Enlarged 200,000 times, the surface shows long rows of pits. They store the music. On a CD the rows are 1.6 thousandths of a millimetre apart. About fifty of them would fit across a hair.', view: 'tracks', hold: 12, memos: [{ at: 'pits', title: 'Pits in rows', text: 'A light wave is about a third as long as this gap.' }] },
      { title: 'Waves that add up', text: 'Take two gaps instead of two rows, and watch the waves behind them. In some directions crest meets crest, and the light gets stronger. In between, crest meets trough, and it goes dark. Light is a wave, and this is the proof.', view: 'home', set: { mode: 'slits', count: 2, nm: 650, apart: 2, wide: 0.5 }, ease: 0, hold: 15, memos: [{ at: 'stripe', title: 'In step', text: 'The way from one gap is exactly one wave longer.' }, { at: 'dark', title: 'Out of step', text: 'Half a wave longer: they cancel.' }] },
      { title: 'Every colour has its own angle', text: 'Now the colour changes from red to blue. Blue waves are shorter, so a smaller slant is enough to bring them into step. The bright stripes move closer together.', view: 'above', set: { nm: 450 }, ease: 6, hold: 13, memos: [{ at: 'stripe', title: 'Blue moves inwards', text: 'The stripe wanders from 19 to 13 degrees.' }] },
      { title: 'White light gets sorted', text: 'On the disc hundreds of rows work together, and that makes each colour sharp. Red leaves at a wide angle, blue at a narrow one. Your eye looks at each part of the disc from another angle, so it catches another colour there.', view: 'tracks', set: { mode: 'disc', track: 'cd' }, ease: 0, hold: 14, memos: [{ at: 'fan', title: 'A fan of colours', text: 'The outer, weaker fan is the second time the waves fit.' }] },
      { title: 'Closer rows, other colours', text: 'On a DVD the rows lie half as far apart, and the fan opens much wider. On a Blu-ray disc they are closer together than light waves are long. Then hardly any angle is left, and the disc looks almost plain.', view: 'disc', set: { track: 'blu' }, ease: 0, hold: 14, memos: [{ at: 'pits', title: 'Blu-ray', text: 'Five times finer than a CD.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 3, section 4.4: Diffraction Gratings', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/4-4-diffraction-gratings' },
      { title: 'Measuring CD Pit Spacing with a Laser: Applying Fundamental Physics Principles and the Diffraction Grating Method', by: 'M. R. Naufal, M. Rodhiyah', year: 2025, url: 'https://doi.org/10.37251/sjpe.v6i4.2281' },
      { title: 'College Physics 2e, section 27.4: Multiple Slit Diffraction', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/27-4-multiple-slit-diffraction' },
    ],
  },
  {
    slug: 'how-do-sunglasses-remove-glare',
    q: 'How do some sunglasses make the glare on water vanish?',
    path: ['wave-optics', 'light-color', 'optics'],
    answer: 'Light swings sideways as it travels. Sunlight swings in all directions at once. But light thrown back by water swings mostly level with the surface. Polarising sunglasses let only upright swings pass. So they block most of the glare, while light from the fish below comes through.',
    steps: [
      { title: 'The fish are hidden', text: 'You stand at a pond on a bright day. You know there are fish, but you see only white glitter. Part of the sunlight bounces off the surface into your eyes, and it is far brighter than the light from the fish.', view: 'glare', set: { mode: 'glare', look: 53, filter: false, turn: 0 }, hold: 13, memos: [{ at: 'seen', title: 'What you see', text: 'Glare lies over everything.' }] },
      { title: 'Light swings', text: 'A light wave swings across its path, like a rope that is shaken. In sunlight all directions are mixed: upright, level and everything between. The blue arrows stand for the upright part, the red ones for the level part.', hold: 13, memos: [{ at: 'bounce', title: 'Before the water', text: 'Both parts are equally strong.' }] },
      { title: 'Water sorts the swings', text: 'The surface treats the two parts differently. At a slant of about 53 degrees the upright part goes into the water completely. Only level swings are thrown back. Such light is called polarised.', view: 'filter', hold: 14, memos: [{ at: 'level', title: 'Only level swings', text: 'The blue arrows have disappeared.' }] },
      { title: 'Put the sunglasses on', text: 'The film in the glasses is made of long molecules, all lying level. They swallow level swings and let upright ones pass. The glare is made of level swings, so it is gone.', view: 'pond', set: { filter: true }, ease: 0, hold: 13, memos: [{ at: 'seen', title: 'There they are', text: 'Light from the fish swings in all directions, so half of it passes.' }] },
      { title: 'Tilt your head', text: 'Turn the filter by a quarter, and it does the opposite: it lets the glare through. You can test your own sunglasses this way. If the glitter comes back when you tilt them, they are polarising.', view: 'glare', set: { turn: 90 }, ease: 5, hold: 14, memos: [{ at: 'glass', title: 'Turned round', text: 'Now the molecules stand upright and let level swings pass.' }] },
      { title: 'It depends on the angle', text: 'Look at the water at a very flat angle, and both parts are thrown back. The filter then removes only a part. Straight down it only darkens everything, glare and fish alike. Photographers walk around a pond to find the best place.', set: { turn: 0, look: 78 }, ease: 4, hold: 14, memos: [{ at: 'level', title: 'Both are back', text: 'The curves below meet at 90 degrees.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 27.8: Polarization', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/27-8-polarization' },
      { title: 'Brewster’s Angle as Never Seen Before', by: 'A. Doval, R. de la Fuente', year: 2022, url: 'https://doi.org/10.1119/5.0063687' },
      { title: 'Polarization vision – a uniform sensory capacity?', by: 'R. Wehner', year: 2001, url: 'https://doi.org/10.1242/jeb.204.14.2589' },
    ],
  },
  {
    slug: 'can-light-be-in-two-places-at-once',
    q: 'Can one bit of light go through two slits at once?',
    path: ['wave-optics', 'quantum', 'photons'],
    answer: 'In a way, yes. Send light portions through two slits one at a time, and each lands as a single dot. Yet thousands of dots build up stripes that need both slits open. If you find out which slit each one takes, the stripes vanish. What this means is still debated; the numbers are not.',
    steps: [
      { title: 'Light through two gaps', text: 'A laser shines on two narrow slits. Behind them, waves spread from both. Where they arrive in step, the screen is bright, where they cancel, it is dark. For waves this is quite normal.', view: 'home', set: { mode: 'slits', count: 2, nm: 650, apart: 2, wide: 0.5 }, hold: 12, memos: [{ at: 'middle', title: 'Bright stripe', text: 'Both ways are equally long.' }] },
      { title: 'Turn the light down', text: 'Now the source is so weak that only one portion of light, one photon, is on its way at any time. The screen counts them. Each photon makes one dot at one place. Nobody can say where the next will land.', view: 'one', set: { mode: 'one', rate: 3, watch: false }, act: 'clear', ease: 0, hold: 14, memos: [{ at: 'dot', title: 'One dot', text: 'Never half a dot here and half a dot there.' }] },
      { title: 'Wait for thousands', text: 'Dot by dot, stripes appear. No photon could have met another one, for they came one after the other. Each must have been guided by a wave that went through both slits.', set: { rate: 200 }, ease: 0, hold: 14, memos: [{ at: 'stripe', title: 'The stripes are back', text: 'The red curve is the wave pattern.' }] },
      { title: 'Look which way it goes', text: 'Now detectors stand at the slits. They notice every photon that passes on the left or on the right. It is always one or the other. But look at the screen: the stripes do not come any more.', set: { watch: true }, ease: 0, act: 'clear', hold: 15, memos: [{ at: 'detector', title: 'Detector', text: 'It flashes when a photon passes its slit.' }, { at: 'dark', title: 'No longer dark', text: 'Photons land here too.' }] },
      { title: 'It is not about clumsiness', text: 'One might think that the detector pushes the photon. But experiments with very gentle detectors give the same result. As soon as the way could be known, even if nobody reads it, the two ways stop adding up as waves.', set: { watch: false }, ease: 0, act: 'clear', hold: 14, memos: [{ at: 'slit', title: 'Way unknown again', text: 'And the stripes return.' }] },
      { title: 'Neither ball nor wave', text: 'The same works with electrons, atoms and even large molecules. The rules of quantum physics predict the pattern exactly. Whether the photon “was” in both slits is a question of words. No everyday picture fits it.', view: 'screen', hold: 14, memos: [{ at: 'stripe', title: 'Predicted exactly', text: 'Only the average, never the single dot.' }] },
    ],
    sources: [
      { title: 'Young’s double-slit experiment with single photons and quantum eraser', by: 'W. Rueckner, J. Peidle', year: 2013, url: 'https://doi.org/10.1119/1.4819882' },
      { title: 'Video recording true single-photon double-slit interference', by: 'R. S. Aspden et al.', year: 2016, url: 'https://doi.org/10.1119/1.4955173' },
      { title: 'University Physics Volume 3, section 6.6: Wave-Particle Duality', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/6-6-wave-particle-duality' },
    ],
  },
];
