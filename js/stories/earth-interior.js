export default [
  {
    slug: 'how-do-we-know-what-is-inside-the-earth',
    q: 'How do we know what is inside the Earth?',
    path: ['earth-interior', 'waves', 'plate-tectonics'],
    answer: 'From earthquakes. Their waves run right through the Earth and are written down by instruments all over the world. The waves bend, speed up or vanish on the way, and from their arrival times we can work out what they passed: a solid rocky mantle, a liquid iron core and a solid ball of iron in the middle.',
    steps: [
      { title: 'Nobody has been down there', text: 'The deepest hole ever drilled reaches twelve kilometres. The centre of the Earth is 6,371 kilometres away. On this model the hole is thinner than the dark line of the crust. Something else has to go down for us.', view: 'home', set: { mode: 'rays', minute: 0, wave: 'both', inside: 'real', place: 60 }, ease: 0, memos: [{ at: 'hole', title: 'Deepest hole: 12 km', text: 'Less than two thousandths of the way.' }, { at: 'focus', title: 'An earthquake', text: 'It sends out waves in all directions.' }] },
      { title: 'Two kinds of waves', text: 'Every quake makes both. P waves squeeze and stretch the rock and run ahead. S waves shake it up and down and come later. Each station writes down when they arrive.', view: 'shake', set: { mode: 'shake', km: 100, stuff: 'rock' }, act: 'quake', hold: 15, memos: [{ at: 'swave', title: 'S wave', text: 'The grid is bent sideways. Only something stiff springs back like this.' }, { at: 'drum', title: 'Seismograph', text: 'The heavy weight stays still; the paper shakes.' }] },
      { title: 'The waves run in curves', text: 'Back to the whole Earth. After eight minutes the waves are deep in the mantle. They bend upwards, because rock gets stiffer with depth and the waves run faster there. Light bends in glass by the same law.', view: 'home', set: { mode: 'rays', wave: 'both', minute: 8 }, ease: 6, hold: 14, memos: [{ at: 'front', title: 'S waves lag behind', text: 'Blue: P waves. Yellow: S waves, a little more than half as fast.' }] },
      { title: 'S waves never get through', text: 'On the far side of the Earth no station ever receives an S wave on the direct way. They all end at the same depth, 2,900 kilometres down. S waves cannot cross a liquid. So the core must be liquid.', view: 'front', set: { wave: 's', minute: 22, place: 150 }, ease: 5, hold: 15, memos: [{ at: 'farside', title: 'Silence', text: 'About two fifths of the globe get no S waves.' }, { at: 'core', title: 'Molten iron', text: 'Heavy and liquid. Its flow makes the magnetic field.' }] },
      { title: 'A ring without P waves', text: 'P waves can cross the liquid, but they slow down in it and bend sharply. This leaves a ring on the globe where they do not arrive. Its width tells us the size of the core: a little more than half the width of the Earth.', set: { wave: 'p', minute: 25, place: 118 }, ease: 5, hold: 15, memos: [{ at: 'silent', title: 'The shadow', text: 'From about 100 to 143 degrees from the quake.' }, { at: 'bend', title: 'Bent like light in water', text: 'The wave is slower in liquid iron.' }] },
      { title: 'A whisper in the shadow', text: 'In 1936 the Danish scientist Inge Lehmann found weak P waves inside the ring, where there should be none. Something in the middle of the liquid core had to turn them aside: an inner core. Much later it was shown to be solid.', view: 'home', set: { place: 135, minute: 19 }, ease: 2, hold: 15, memos: [{ at: 'inner', title: 'Solid inner core', text: 'Iron too, but squeezed so hard that it is solid.' }, { at: 'station', title: 'Weak, but there', text: 'The small wiggle in the chart below.' }] },
    ],
    sources: [
      { title: 'Preliminary reference Earth model', by: 'A. M. Dziewonski, D. L. Anderson', year: 1981, url: 'https://doi.org/10.1016/0031-9201(81)90046-7' },
      { title: 'Inge Lehmann’s paper: “P’” (1936)', by: 'M. Kölbl-Ebert', year: 2001, url: 'https://doi.org/10.18814/epiiugs/2001/v24i4/007' },
      { title: 'Revisiting Seismological Discoveries of the Inner Core', by: 'A. T. Ringler et al.', year: 2025, url: 'https://doi.org/10.1785/0220250069' },
      { title: 'Seismic Shadow Zone: Basic Introduction', by: 'IRIS / EarthScope Consortium', url: 'https://www.iris.edu/hq/inclass/animation/seismic_shadow_zone_basic_introduction' },
      { title: 'University Physics Volume 1, section 16.1: Traveling Waves', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/16-1-traveling-waves' },
    ],
  },
  {
    slug: 'how-strong-is-a-magnitude-seven-earthquake',
    q: 'How much stronger is a magnitude 7 earthquake than a 6?',
    path: ['earth-interior', 'plate-tectonics', 'scale'],
    answer: 'The ground swings about ten times as far, and the waves carry about 32 times as much energy. Every whole step on the scale means the same again, so an 8 has about a thousand times the energy of a 6. How bad it is for you also depends on how near, how deep and how well built.',
    steps: [
      { title: 'One step on the scale', text: 'Six and seven sound almost the same. To see the difference we use spaghetti. One strand stands for breaking the rock in a quake of magnitude 5. On the left you see a 6, on the right a 7.', view: 'size', set: { mode: 'size', small: 6, big: 7 }, ease: 0, memos: [{ at: 'left', title: '32 strands', text: 'Easy to snap with two hands.' }, { at: 'right', title: '1,000 strands', text: 'As thick as a mug.' }] },
      { title: 'Ten times the swing', text: 'The scale was made to fit very small and very large quakes on one ruler. Each whole step means that the ground swings ten times as far, at the same distance. Look at the two traces in the chart.', view: 'ends', hold: 12, memos: [{ at: 'right', title: 'Count them', text: 'The chart below compares swing and energy.' }] },
      { title: 'Thirty-two times the energy', text: 'Energy grows even faster than the swing. Break both bundles: the right one takes about 32 times the work. Its waves carry as much energy as a city of a million people uses as electricity in two months.', view: 'size', act: 'snap', hold: 12, memos: [{ at: 'right', title: 'One step: × 32', text: 'Two steps: 32 × 32, about a thousand.' }] },
      { title: 'A larger piece breaks', text: 'A quake is a crack in the Earth’s crust that slips. In a 6 a patch of about 10 by 10 kilometres breaks. In a 7 it is about 50 by 20, and the two sides slip more than a metre.', view: 'board', hold: 13, memos: [{ at: 'patch', title: 'The broken patch', text: 'Ten times the area and three times the slip: together about 32.' }] },
      { title: 'Now an 8', text: 'The left bundle is still the 6. The right one is an 8: a thousand times the energy. This is why many small quakes cannot take the place of a big one. You would need a thousand sixes for one eight.', view: 'size', set: { big: 8 }, ease: 5, hold: 14, memos: [{ at: 'right', title: '32,000 strands', text: 'A bundle as wide as a large pizza.' }] },
      { title: 'Distance matters too', text: 'The number tells how strong the quake is, not how strong you feel it. Waves get weaker on their way. A shallow 6 under a city can do more harm than an 8 far out at sea. Good buildings save the most lives.', view: 'shake', set: { mode: 'shake', km: 40, stuff: 'rock' }, act: 'quake', speed: 0.55, hold: 15, memos: [{ at: 'cottage', title: 'Close to the quake', text: 'Here the shaking is strong and comes at once.' }] },
    ],
    sources: [
      { title: 'A moment magnitude scale', by: 'T. C. Hanks, H. Kanamori', year: 1979, url: 'https://doi.org/10.1029/JB084iB05p02348' },
      { title: 'The energy release in great earthquakes', by: 'H. Kanamori', year: 1977, url: 'https://doi.org/10.1029/JB082i020p02981' },
      { title: 'Earthquake Magnitude, Energy Release, and Shaking Intensity', by: 'US Geological Survey', url: 'https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity' },
    ],
  },
];
