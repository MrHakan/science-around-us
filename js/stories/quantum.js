export default [
  {
    slug: 'why-does-a-neon-sign-glow-red',
    q: 'Why does a neon sign glow red but a sodium lamp glows orange?',
    path: ['quantum', 'atomic-structure', 'light-color'],
    answer: 'The electrons in an atom stand on fixed energy steps. Electricity bumps them up, and when they fall back they give off light. The size of the fall sets the colour. In neon, many falls have a size that makes red light. In sodium, the main fall is slightly bigger and makes orange-yellow light.',
    steps: [
      { title: 'Electricity through a gas', text: 'A neon sign is a glass tube with a little neon gas. Switch on the electricity and the whole tube glows red-orange. The glass is clear, and without electricity so is the gas.', view: 'home', set: { mode: 'tube', gas: 'Ne', white: false }, memos: [{ at: 'tube', title: 'Neon gas', text: 'Glowing by itself, not lit from outside.' }] },
      { title: 'Bump', text: 'Look inside. Electricity drives fast electrons, the small blue balls, through the gas. When one hits an atom hard enough, the atom takes up energy. A moment later it gives the energy back as a flash of light.', view: 'gas', hold: 13, memos: [{ at: 'hit', title: 'Just hit', text: 'This atom is holding extra energy.' }] },
      { title: 'A fall makes red light', text: 'Inside the atom, an electron was pushed up an energy stair. It can stand on a step, but not in between. When it falls down one step, the lost energy leaves as a packet of light. This fall in neon makes red.', view: 'ladder', set: { mode: 'ladder', atom: 'Ne' }, ease: 0, hold: 14, memos: [{ at: 'electron', title: 'Electron', text: 'It is lifted, waits a moment, and falls.' }] },
      { title: 'Sodium has other stairs', text: 'A sodium atom has other steps. Its main fall is a little deeper, 2.1 units of energy instead of 1.9. More energy means a shorter wave, and that light is orange-yellow.', set: { atom: 'Na' }, hold: 13, memos: [{ at: 'electron', title: 'A deeper fall', text: 'One tenth more energy, a different colour.' }] },
      { title: 'Every element has its barcode', text: 'A prism sorts the light. Sodium sends out almost only one colour, a pair of lines very close together. Neon has a whole crowd of red and orange lines. No two elements share a pattern.', view: 'home', set: { mode: 'tube', gas: 'Na' }, ease: 0, hold: 13, memos: [{ at: 'lines', title: 'Sodium line', text: 'Nearly all the visible light of the lamp is here.' }] },
      { title: 'Reading the stars', text: 'Send white light through cool sodium gas, and exactly this colour is missing. The rainbow of the Sun has the same dark line. So there is sodium in the Sun, and nobody had to go there to find out.', view: 'screen', set: { white: true }, hold: 14, memos: [{ at: 'lines', title: 'Dark line', text: 'The gas takes out the colour that it can also make.' }] },
    ],
    sources: [
      { title: 'Astronomy 2e, section 5.5: Formation of Spectral Lines', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/5-5-formation-of-spectral-lines' },
      { title: 'Identifying student and teacher difficulties in interpreting atomic spectra using a quantum model of emission and absorption of radiation', by: 'F. Savall-Alemany et al.', year: 2016, url: 'https://doi.org/10.1103/physrevphyseducres.12.010132' },
      { title: 'Atomic Spectra Database', by: 'National Institute of Standards and Technology', url: 'https://www.nist.gov/pml/atomic-spectra-database' },
    ],
  },
  {
    slug: 'what-makes-laser-light-special',
    q: 'What makes laser light different from a torch?',
    path: ['quantum', 'light-color', 'waves'],
    answer: 'In a torch, every bit of light is made on its own: many colours, many directions, out of step. In a laser, light that passes a lifted atom calls out a second, identical wave. Two mirrors repeat this again and again. The result is one colour, one direction, all waves in step.',
    steps: [
      { title: 'A wide patch and a tiny dot', text: 'Shine both at a wall. The light of the torch spreads into a wide patch. The laser makes one small dot. Even across a large hall it hardly gets bigger.', view: 'beam', set: { mode: 'beam' }, memos: [{ at: 'torch', title: 'Torch', text: 'The farther away, the wider and paler.' }, { at: 'pointer', title: 'Laser', text: 'All the light on one spot.' }] },
      { title: 'A crowd and a marching band', text: 'Enlarge the light until you see waves. The torch sends a mix of colours. Each wave starts when it likes and goes its own way. The laser waves have one length and one direction, and their crests travel side by side.', view: 'waves', hold: 14, memos: [{ at: 'mixed', title: 'Torch: a crowd', text: 'Every wave for itself.' }, { at: 'instep', title: 'Laser: in step', text: 'Crest beside crest.' }] },
      { title: 'Inside a laser: lift the atoms', text: 'A laser begins with atoms between two mirrors. Electricity or bright light lifts their electrons to a higher energy step. The yellow atoms here are lifted and ready to give off light.', view: 'laser', set: { mode: 'laser', pump: 70 }, act: 'clear', ease: 0, speed: 0.6, hold: 11, memos: [{ at: 'lifted', title: 'Lifted atom', text: 'It holds one packet of light in store.' }] },
      { title: 'One wave calls out its twin', text: 'A lifted atom can let its light go in any direction. But if a wave of the right colour passes by, the atom adds its light to that wave: same colour, same direction, in step. One becomes two, two become four.', view: 'twin', speed: 0.5, hold: 15, memos: [{ at: 'twin', title: 'A twin is born', text: 'Einstein predicted this in 1917.' }] },
      { title: 'Mirrors do the rest', text: 'Light that runs exactly along the tube is thrown back and forth and grows with every pass. Light in any other direction is lost through the side. One mirror lets a part through, and that part is the beam.', view: 'laser', hold: 14, memos: [{ at: 'mirror', title: 'Mirror', text: 'Sends the light through the atoms once more.' }, { at: 'exit', title: 'The beam leaves here', text: 'Half goes out, half goes back.' }] },
      { title: 'Too little power, no beam', text: 'Turn the power down. Now too few atoms are lifted. Light is lost faster than twins are made, and the beam dies. Above a certain power it starts by itself.', set: { pump: 5 }, ease: 2, hold: 14, memos: [{ at: 'exit', title: 'Hardly any light left', text: 'Only a stray flash now and then.' }] },
      { title: 'Why you must not look into it', text: 'Because the light stays together, it can read a disc, cut steel or reach a mirror on the Moon. It also means that the lens of your eye focuses all of it on one tiny point. Never point a laser at a face.', view: 'beam', set: { mode: 'beam' }, ease: 0, hold: 13, memos: [{ at: 'pointer', title: 'A few thousandths of a watt', text: 'At the back of your eye it would outshine the Sun.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 3, section 8.6: Lasers', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/8-6-lasers' },
      { title: 'Short history of laser development', by: 'J. Hecht', year: 2010, url: 'https://doi.org/10.1117/1.3483597' },
    ],
  },
  {
    slug: 'why-do-glow-in-the-dark-stars-fade',
    q: 'Why do glow-in-the-dark stars fade?',
    path: ['quantum', 'light-color', 'reaction-rates'],
    answer: 'Lamp light lifts electrons inside the plastic’s crystal powder, and some get stuck in traps. Warmth shakes them free one by one. Each one that falls back gives off a flash of green light. At first many are ready to go, later only a few in deep traps are left, so the glow gets weaker.',
    steps: [
      { title: 'Charge it with light', text: 'A star on the wall soaks up light while the lamp is on. You do not see it glow yet, because the lamp is far brighter.', view: 'stars', set: { mode: 'stars', lamp: true, temp: 20 }, act: 'charge', memos: [{ at: 'star', title: 'Not only plastic', text: 'Mixed into it is a powder of tiny crystals.' }] },
      { title: 'Lights off', text: 'Now the room is dark and the star glows green. The energy comes from the lamp, stored for a while. In here, forty seconds pass in every second.', act: 'dark', memos: [{ at: 'star', title: 'Stored lamp light', text: 'Nothing burns, and there is no battery.' }] },
      { title: 'Inside the crystal', text: 'This landscape shows the energy of electrons in the crystal. Light had lifted them out of the deep green wells. Many then dropped into a small hollow on the way: a trap. There they sit.', view: 'traps', act: 'charge', hold: 13, memos: [{ at: 'trap', title: 'A trap', text: 'Too deep to climb out at once.' }, { at: 'centre', title: 'The well it came from', text: 'An atom of the metal europium.' }] },
      { title: 'Shaken free by warmth', text: 'Everything in the crystal jiggles with heat. Now and then a jolt is strong enough to throw an electron out of its trap. It wanders on, falls into a deep well, and gives off a flash of green light.', act: 'dark', speed: 0.5, hold: 15, memos: [{ at: 'moving', title: 'On its way', text: 'Its fall will make green light.' }] },
      { title: 'Fewer left, less light', text: 'The shallow traps empty first, within minutes. Then only the deep ones are left, and their electrons escape rarely. So the glow drops fast in the beginning and then drags on for hours.', view: 'stars', speed: 3, hold: 13, memos: [{ at: 'star', title: 'Fading', text: 'Look at the curve below: steep, then flat.' }] },
      { title: 'The freezer test', text: 'Put a charged star into the freezer. The jolts get weaker, few electrons escape, and it glows very faintly. Take it out and warm it: the glow comes back. The light was saved, not lost.', set: { temp: -20 }, act: 'dark', ease: 0, hold: 14, memos: [{ at: 'star', title: 'At −20 °C', text: 'The traps stay full for longer.' }] },
    ],
    sources: [
      { title: 'Persistent Luminescence in Strontium Aluminate: A Roadmap to a Brighter Future', by: 'D. Van der Heggen et al.', year: 2022, url: 'https://doi.org/10.1002/adfm.202208809' },
      { title: 'Persistent Luminescence in Eu2+-Doped Compounds: A Review', by: 'K. Van den Eeckhout et al.', year: 2010, url: 'https://doi.org/10.3390/ma3042536' },
      { title: 'Persistent phosphor SrAl2O4:Eu,Dy in outdoor conditions: saved by the trap distribution', by: 'J. Botterman, P. F. Smet', year: 2015, url: 'https://doi.org/10.1364/oe.23.00a868' },
    ],
  },
];
