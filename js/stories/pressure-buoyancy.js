export default [
  {
    slug: 'why-does-a-steel-ship-float',
    q: 'Why does a steel ship float but a steel nail sinks?',
    path: ['pressure-buoyancy', 'forces-motion', 'atoms'],
    answer: 'Water pushes up with a force equal to the weight of the water that is moved aside. A solid piece of steel moves too little water aside to carry its weight. A hollow hull made of the same steel moves far more, so the water can hold it up.',
    steps: [
      { title: 'Solid steel', text: 'Here is a solid block of steel: one cubic metre, nearly eight tonnes. A nail is the same thing in small. It goes straight down.', view: 'home', set: { mode: 'block', hollow: false, density: 7850, fluid: 1000, push: true }, act: 'steel', memos: [{ at: 'block', title: 'Eight times too heavy', text: 'Steel is about eight times as heavy as the same amount of water.' }] },
      { title: 'The water does push back', text: 'Even now the water pushes up, because it presses harder on the bottom of the block than on its top. But the green arrow is far shorter than the red one.', view: 'floor', hold: 11, memos: [{ at: 'under', title: 'Pushing up', text: 'Worth the weight of one cubic metre of water: about one tonne.' }] },
      { title: 'Beat the same steel into a hull', text: 'Not a gram is added. The steel is only spread out into thin walls around a lot of empty space.', view: 'home', set: { hollow: true }, ease: 0, memos: [{ at: 'block', title: 'Mostly air inside', text: 'Same steel, twelve times the room.' }] },
      { title: 'Now it moves more water aside', text: 'The hull sinks in until the water it has pushed away weighs as much as the whole ship. Then the two arrows are equally long, and it stays there.', view: 'below', hold: 11, memos: [{ at: 'under', title: 'A bigger push', text: 'A wide, deep bottom gives the water far more to push on.' }] },
      { title: 'Salt water lifts it higher', text: 'Salt water is a little heavier, so less of it needs to be moved aside. The same ship rides higher in the sea than in a river, and higher still in the Dead Sea.', view: 'home', set: { fluid: 1240 }, memos: [{ at: 'side', text: 'Ships carry painted marks to show how deep they may sit in each kind of water.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 1, section 14.4: Archimedes’ Principle and Buoyancy', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/14-4-archimedes-principle-and-buoyancy' },
      { title: 'Volume Integral of the Pressure Gradient and Archimedes’ Principle', by: 'G. T. Pickett', year: 2014, url: 'https://arxiv.org/abs/1407.7562' },
      { title: 'Is the Archimedes principle a law of nature?', by: 'O. Dahl et al.', year: 2020, url: 'https://doi.org/10.1088/1361-6552/aba733' },
    ],
  },
  {
    slug: 'why-do-your-ears-hurt-underwater',
    q: 'Why do your ears hurt when you dive?',
    path: ['pressure-buoyancy', 'atmosphere', 'sound'],
    answer: 'Water pushes harder the deeper you go, but the air trapped behind your eardrum stays at its old pressure. The water bends the eardrum inwards, and that hurts. Swallowing opens a small tube that lets fresh air in and evens things out.',
    steps: [
      { title: 'Inside your ear', text: 'This is a cut through an ear. The canal on the left ends at the eardrum. Behind the drum is a small room full of air.', view: 'ear', set: { mode: 'ear', depth: 0 }, memos: [{ at: 'drum', title: 'The eardrum', text: 'A skin about as thin as paper.' }, { at: 'pocket', title: 'Trapped air', text: 'At the same pressure as the air outside, for now.' }] },
      { title: 'Go down four metres', text: 'Each metre adds the weight of one more metre of water. It fills the canal and pushes on the drum, while the air behind it has not changed.', view: 'drum', set: { depth: 4 }, ease: 4, hold: 13, memos: [{ at: 'canal', title: 'Pressure outside goes up', text: 'Each metre of water adds one tenth of the air’s normal pressure.' }] },
      { title: 'The drum bends inwards', text: 'The push from outside is now stronger than the push from inside. The stretched eardrum hurts. That is a warning: go on, and it can tear.', memos: [{ at: 'drum', title: 'Ouch', text: 'Most people feel it within the first two or three metres.' }] },
      { title: 'Swallow', text: 'A narrow tube joins the air room to your throat. It is normally shut. Swallowing, or blowing gently against a pinched nose, opens it for a moment.', view: 'ear', act: 'equalise', hold: 12, memos: [{ at: 'tube', title: 'The tube opens', text: 'Air flows in from the throat until both sides push equally.' }] },
      { title: 'Ears in balance again', text: 'The drum is flat and the pain is gone. Divers do this every metre or so on the way down, before it hurts. Your ears pop in a plane or lift for the same reason.', memos: [{ at: 'drum', text: 'Equal push on both sides: no strain.' }] },
    ],
    sources: [
      { title: 'Middle ear barotrauma in diving', by: 'O. H. Lindfors et al.', year: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8313771/' },
      { title: 'University Physics Volume 1, section 14.1: Fluids, Density, and Pressure', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure' },
    ],
  },
  {
    slug: 'how-does-a-submarine-sink-and-rise',
    q: 'How does a submarine sink and rise again?',
    path: ['pressure-buoyancy', 'forces-motion'],
    answer: 'By changing its weight. A submarine lets sea water into tanks around its hull until it is slightly heavier than the water it pushes aside, and sinks. To come up, it blows the water out again with compressed air.',
    steps: [
      { title: 'Floating', text: 'With its tanks full of air, a submarine is lighter than the water it would push aside. It floats with its back above the surface.', view: 'sub', set: { mode: 'sub', ballast: 0 }, memos: [{ at: 'subTop', title: 'Tanks empty', text: 'Lighter than water overall, so it floats like any ship.' }] },
      { title: 'Let the sea in', text: 'Valves open at the top of the tanks. Air rushes out and sea water flows in from below. The boat keeps its size but gains weight.', view: 'ballast', set: { ballast: 78 }, ease: 1, hold: 10, memos: [{ at: 'tank', title: 'Ballast tanks', text: 'They wrap around the crew’s hull and fill with plain sea water.' }] },
      { title: 'Going down', text: 'Now the red arrow is a little longer than the green one. A small difference is enough to sink slowly.', view: 'sub', memos: [{ at: 'subBottom', text: 'The push from the water no longer grows with depth: the whole boat is already under.' }] },
      { title: 'Hover', text: 'Pump a little water out until weight and buoyancy match exactly, and the submarine hangs still. Fish do this with a gas-filled bladder.', set: { ballast: 74.9 }, ease: 1, hold: 10, memos: [{ at: 'tank', title: 'Balance', text: 'Neither sinking nor rising.' }] },
      { title: 'Blow the tanks', text: 'Compressed air pushes the water out. The boat gets lighter, the push from the water wins, and up it goes.', set: { ballast: 10 }, ease: 1, hold: 12, memos: [{ at: 'subBottom', title: 'Out with the water', text: 'Air stored in bottles does the pushing.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 1, section 14.4: Archimedes’ Principle and Buoyancy', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/14-4-archimedes-principle-and-buoyancy' },
      { title: 'Development and Experiments of an Electrothermal Driven Deep-Sea Buoyancy Control Module', by: 'J. Hou et al.', year: 2020, url: 'https://doi.org/10.3390/mi11111017' },
    ],
  },
];
