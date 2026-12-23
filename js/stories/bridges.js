export default [
  {
    slug: 'why-do-old-bridges-have-arches',
    q: 'Why have stone arches stood for two thousand years?',
    path: ['bridges', 'materials', 'forces-motion'],
    answer: 'Stone can carry enormous pushes, but it tears easily when it is pulled. In an arch every stone is only pressed against its neighbours, and nothing pulls anywhere. The load itself holds the stones together. No glue and no steel is needed that could wear out.',
    steps: [
      { title: 'A flat stone is a bad bridge', text: 'One long stone lies across the river. Under the load it bends a little: its upper side is squeezed, its lower side is pulled apart. Stone bears the first easily and the second badly.', view: 'home', set: { mode: 'arch', form: 'beam', thick: 0.8, load: 20, place: 1 }, hold: 11, memos: [{ at: 'under', title: 'Pulled apart', text: 'Here the first crack will open.' }] },
      { title: 'It breaks from below', text: 'Twice the load, and the stone tears in the middle. Rock can carry about ten times more push than pull. Long gaps cannot be bridged like this.', set: { load: 40 }, ease: 1.6, hold: 9, memos: [{ at: 'under', title: 'Torn', text: 'Without any warning. Stone does not bend first.' }] },
      { title: 'The builders’ trick', text: 'Wedge-shaped stones are laid on a wooden scaffold, from both sides up to the middle. As long as the ring is open, the wood carries everything. Then the last stone goes in, and the scaffold can go.', view: 'ring', set: { form: 'arch', thick: 0.6, load: 20 }, act: 'build', speed: 0.6, hold: 12, memos: [{ at: 'crown', title: 'Keystone', text: 'It closes the ring. Every stone is now held by its neighbours.' }] },
      { title: 'Nothing but push', text: 'The orange line shows how the weight travels from stone to stone, down to both banks. It stays inside the ring. So every joint is pressed shut, even without mortar.', view: 'home', act: 'drive', hold: 12, memos: [{ at: 'line', title: 'Line of push', text: 'It moves with the lorry, but it stays within the stones.' }] },
      { title: 'The banks must hold', text: 'An arch pushes its feet not only down but also outwards. It needs solid ground or thick walls on both sides. If the feet give way, the arch sinks and falls.', view: 'foot', set: { place: -40 }, hold: 11, memos: [{ at: 'footpush', title: 'Outwards and down', text: 'Here about two thirds of the weight of bridge and lorry together.' }] },
      { title: 'Where it would fail', text: 'Make the stones thin and put a heavy load to one side. The line of push swings out of the ring. There the stones tip over their edges, and the arch folds up. Old builders played safe and made them thick.', view: 'home', set: { thick: 0.2, load: 40, place: -55 }, ease: 2.6, hold: 9, memos: [{ at: 'crown', title: 'The line leaves the stone', text: 'It is the shape that fails, long before the stone is crushed.' }] },
    ],
    sources: [
      { title: 'A review of experimental investigations and assessment methods for masonry arch bridges', by: 'V. Sarhosis et al.', year: 2016, url: 'https://doi.org/10.1080/15732479.2015.1136655' },
      { title: 'ArchLab: a MATLAB tool for the Thrust Line Analysis of masonry arches', by: 'F. Marmo', year: 2021, url: 'https://doi.org/10.1515/cls-2021-0003' },
      { title: 'University Physics Volume 1, section 12.3: Stress, Strain, and Elastic Modulus', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/12-3-stress-strain-and-elastic-modulus' },
    ],
  },
  {
    slug: 'why-are-cranes-made-of-triangles',
    q: 'Why are cranes and bridges full of triangles?',
    path: ['bridges', 'levers', 'materials'],
    answer: 'A triangle is the only shape made of bars that cannot change without a bar getting longer or shorter. A square folds flat at its corners. In a frame of triangles each bar is only pushed or pulled along its length, and thin bars are very good at that.',
    steps: [
      { title: 'Two frames, one push', text: 'Four bars with a pin at every corner make a square. The right frame has one more bar across. Both carry the same stone and get the same push from the side.', view: 'frame', set: { mode: 'truss', what: 'frame' }, act: 'push', speed: 0.14, hold: 8, memos: [{ at: 'triangle', title: 'One extra bar', text: 'It cuts the square into two triangles.' }] },
      { title: 'The square folds', text: 'The bars of the square turn around their pins. None of them gets longer or shorter, so nothing resists. A triangle can only change if one of its bars is stretched or squeezed, and steel fights that very hard.', act: 'push', speed: 0.5, hold: 10, memos: [{ at: 'square', title: 'Flat on its side', text: 'No bar is broken. Only the corners have turned.' }] },
      { title: 'A bridge of triangles', text: 'A lorry drives over. Every bar now has its own job. The upper ones are squeezed, the lower ones are stretched, much like in a flat beam, but with most of the steel left out.', view: 'truss', set: { what: 'bridge', brace: true, load: 40, place: 5 }, act: 'drive', speed: 0.72, hold: 11, memos: [{ at: 'chordtop', title: 'Orange: squeezed', text: 'Short, thick bars, so they do not buckle.' }, { at: 'chordlow', title: 'Blue: stretched', text: 'Thin bars are enough.' }] },
      { title: 'The diagonals pass it on', text: 'The slanting bars hand the load on, from joint to joint, to the banks. As the lorry moves, they change jobs: a bar that was stretched can be squeezed a moment later.', view: 'middle', act: 'drive', speed: 0.75, hold: 12, memos: [{ at: 'diagonal', title: 'Changing jobs', text: 'Watch its colour while the lorry passes.' }] },
      { title: 'Take the diagonals away', text: 'Without them the bridge is a row of squares. Each one folds a little, and the whole bridge sinks into the river. The missing bars weigh only a small part of the steel.', view: 'truss', set: { brace: false, place: 4 }, hold: 10, memos: [{ at: 'bars', title: 'Still in one piece', text: 'The bars are unhurt. The shape has lost its hold.' }] },
      { title: 'The arm of a crane', text: 'Here the arm reaches out on one side only. Its upper bars pull it back, its lower bars prop it up. A block of concrete on the short side keeps the mast from being bent too far.', view: 'crane', set: { what: 'crane', brace: true, lift: 6, place: 50 }, hold: 12, memos: [{ at: 'jib', title: 'Squeezed from below', text: 'The farther out the load, the stronger the forces.' }, { at: 'ballast', text: 'Counterweight: 12 tonnes.' }] },
    ],
    sources: [
      { title: 'Engineering Mechanics: Statics', by: 'L. Osgood et al.', year: 2021, url: 'https://doi.org/10.32393/engnmech' },
      { title: 'College Physics 2e, section 9.4: Applications of Statics, Including Problem-Solving Strategies', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/9-4-applications-of-statics-including-problem-solving-strategies' },
      { title: 'Design–Build–Test in a First-Year Civil Engineering Laboratory: A Thin-Cardboard Truss Bridge Case Study', by: 'G. Ţăranu', year: 2026, url: 'https://doi.org/10.1061/jceecd.eieng-2550' },
    ],
  },
  {
    slug: 'why-does-the-leaning-tower-not-fall',
    q: 'Why does the Leaning Tower of Pisa not fall over?',
    path: ['bridges', 'levers', 'soil'],
    answer: 'A plumb line from its centre of mass still meets the ground well inside its base, so its own weight does not tip it. The real danger was the soft clay below, which gave way more and more. Around 2000, engineers took soil away on the high side and set it a little straighter.',
    steps: [
      { title: 'Five and a half degrees', text: 'The tower weighs as much as ten thousand cars. The red ball is its centre of mass: the whole weight acts as if it sat there. A plumb line from it meets the ground inside the base.', view: 'tower', set: { mode: 'tower', lean: 5.5, rock: false }, hold: 11, memos: [{ at: 'mass', title: 'Centre of mass', text: 'About 23 metres up, because the lower walls are the thickest.' }] },
      { title: 'How far it could lean on rock', text: 'Put it on solid rock and tilt it. The plumb line wanders outwards. As long as it meets the base, the weight pulls the tower back onto its foot.', set: { rock: true, lean: 20 }, ease: 5, hold: 11, memos: [{ at: 'plumb', title: 'Still inside', text: 'A metre and a half before the edge.' }] },
      { title: 'Past the edge', text: 'Beyond 23 degrees the plumb line leaves the base. Now the weight turns the tower over its edge, and nothing can stop it. The same rule holds for a cup, a lorry and you on one leg.', set: { lean: 25 }, ease: 0.5, speed: 0.55, hold: 9, memos: [{ at: 'mass', title: 'Outside', text: 'From here on the weight works against the tower.' }] },
      { title: 'The real trouble: soft clay', text: 'But Pisa is not built on rock. Under the low side the clay is pressed almost twice as hard as in the middle, and it yields. More tilt means more pressure, and more pressure means more tilt.', view: 'base', set: { rock: false, lean: 5.5 }, ease: 0, hold: 12, memos: [{ at: 'clay', title: 'Pressed hardest here', text: 'The long blue arrows show the push of the ground.' }] },
      { title: 'Eight hundred years on soft clay', text: 'Building began in 1173. The tower started to lean clearly a hundred years later, when more storeys went on top. Long breaks gave the clay time to grow firmer. That saved it. Still, in 1990 it was close to falling over: with a little more tilt, the soft clay could no longer have held it.', view: 'tower', act: 'years', speed: 0.74, hold: 17, memos: [{ at: 'edge', title: 'The low side', text: 'The foundation has sunk about three metres into the ground.' }] },
      { title: 'Saved by digging', text: 'From 1999 to 2001, thin drills took soil away under the high side, a little every day. The tower settled back by half a degree, about 40 centimetres at the top. It has been calm since then.', view: 'base', act: 'dig', hold: 12, memos: [{ at: 'drills', title: 'Drills on the high side', text: 'Slow and careful: a wrong move could have tipped it.' }] },
    ],
    sources: [
      { title: 'The Stabilisation of the Leaning Tower of Pisa', by: 'J. B. Burland et al.', year: 2003, url: 'https://doi.org/10.3208/sandf.43.5_63' },
      { title: 'An update on the Tower of Pisa', by: 'N. Squeglia, C. Viggiani', year: 2022, url: 'https://doi.org/10.1201/9781003308867-49' },
      { title: 'College Physics 2e, section 9.3: Stability', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/9-3-stability' },
    ],
  },
];
