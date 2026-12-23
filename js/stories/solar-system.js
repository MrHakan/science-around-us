export default [
  {
    slug: 'why-do-planets-go-round-the-same-way',
    q: 'Why do all the planets go round the same way?',
    path: ['solar-system', 'gravity', 'spin'],
    answer: 'Because they were made from one spinning cloud. When the cloud fell together, its grains kept colliding. Movements in opposite directions cancelled, and only the common spin was left. The cloud became a flat disc, all turning one way. The planets grew in that disc and still move with it.',
    steps: [
      { title: 'Eight planets, one direction', text: 'Look down on the Solar System from above the North Pole. All eight planets go round the Sun counterclockwise. If the Sun had caught them one by one, about half would go the other way.', view: 'home', set: { mode: 'planets', pace: 0.8, comet: true }, hold: 13, memos: [{ at: 'jupiter', title: 'The trail shows the direction', text: 'The distances are squeezed here. In reality Neptune is 30 times as far out as the Earth.' }] },
      { title: 'And almost one plane', text: 'From the side their paths look like one flat plate. Something must have put all of them into the same plane, moving the same way.', view: 'side', set: { pace: 0.4 }, hold: 12, memos: [{ at: 'comet', title: 'An outsider', text: 'Halley’s Comet goes round the other way. Comets come from far out and can arrive from any side.' }] },
      { title: 'It began as a cloud', text: 'Go back 4.6 billion years. There is only a huge cloud of gas and dust that turns very slowly. Most grains drift along with the spin (orange), some move against it (blue).', view: 'cloud', set: { mode: 'cloud', spin: 0.55, bump: false }, act: 'cloud', speed: 0.45, hold: 12, memos: [{ at: 'grains', title: 'Grains in a crowd', text: 'Every grain is pulled to the middle and has its own path.' }] },
      { title: 'Collisions make it flat', text: 'Grains that go opposite ways bump into each other, and their movements cancel. The same happens to the movement up and down. What cannot cancel is the spin they all share. So a flat disc is left.', view: 'mid', set: { bump: true }, speed: 1.15, hold: 15, memos: [{ at: 'middle', title: 'The young Sun', text: 'In reality nearly all of the cloud ends up here.' }] },
      { title: 'Test: no collisions', text: 'Now the grains pass by each other without touching. Gravity alone does not make the cloud flat. It stays a round swarm with paths in all directions, like the stars in some old star clusters.', view: 'cloud', set: { bump: false }, act: 'cloud', speed: 1.4, hold: 13, memos: [{ at: 'against', title: 'Blue ones remain', text: 'Nothing stops them, so the swarm stays thick.' }] },
      { title: 'Planets grow in the disc', text: 'In the disc, grains stick together and sweep up what lies on their way. The planets that grow there keep the direction of the disc. Telescopes see such discs today around stars that are just being born.', view: 'disc', act: 'skip', speed: 0.6, hold: 14, memos: [{ at: 'grown', title: 'A young planet', text: 'It moves with the disc that feeds it.' }, { at: 'middle', title: 'The Sun turns the same way', text: 'It comes from the same cloud.' }] },
    ],
    sources: [
      { title: 'Astronomy 2e, section 14.3: Formation of the Solar System', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/14-3-formation-of-the-solar-system' },
      { title: 'Dynamics of Protoplanetary Disks', by: 'P. J. Armitage', year: 2011, url: 'https://arxiv.org/abs/1011.1496' },
      { title: 'First Results from High Angular Resolution ALMA Observations Toward the HL Tau Region', by: 'ALMA Partnership et al.', year: 2015, url: 'https://arxiv.org/abs/1503.02649' },
    ],
  },
  {
    slug: 'what-would-you-weigh-on-mars',
    q: 'How high could you jump on Mars?',
    path: ['solar-system', 'gravity', 'muscles'],
    answer: 'About two and a half times as high as at home. Mars pulls on you with only 38 percent of Earth’s pull. If your legs push as hard as on Earth, a jump of 45 centimetres becomes one of almost 1.2 metres. A heavy space suit would take back a good part of that.',
    steps: [
      { title: 'First, a jump at home', text: 'You bend your knees and push off. On Earth your feet rise about 45 centimetres, and after 0.6 seconds you are back. Four people jump here at the same moment, each on another world.', view: 'jump', set: { mode: 'jump', lift: 45, suit: 0 }, act: 'jump', speed: 0.5, hold: 12, memos: [{ at: 'earthman', title: 'On Earth', text: 'The yellow bar marks how high the feet got.' }] },
      { title: 'What the scales would say', text: 'A bathroom scale measures how hard you press on it. On Earth it shows 70 kg for this person, on Mars only 26 kg. Nothing of you is missing. Mars is smaller than the Earth and pulls less.', hold: 12, memos: [{ at: 'martian', title: '26 kg on the scale', text: 'Your body still has 70 kg. Only the pull is weaker.' }, { at: 'giant', title: '165 kg on the scale', text: 'At the cloud tops of Jupiter, on the equator. Standing there would be hard work.' }] },
      { title: 'The jump on Mars', text: 'Your legs give the same push, but the pull that stops you is weaker. So you rise for longer and get higher: 1.2 metres. You are in the air for 1.6 seconds, as if in slow motion.', view: 'mars', act: 'jump', speed: 0.45, hold: 13, memos: [{ at: 'martian', title: 'Mars', text: 'High enough to land on a table without using your hands.' }] },
      { title: 'Even higher on the Moon', text: 'The Moon pulls with only a sixth of Earth’s strength. The same jump takes you 2.7 metres up, higher than the ceiling of most rooms. You land after almost four seconds.', view: 'jump', act: 'jump', speed: 0.5, hold: 13, memos: [{ at: 'moonman', title: 'On the Moon', text: 'Slow up, slow down. You land no harder than you took off.' }] },
      { title: 'But you need a suit', text: 'The air on Mars is far too thin to breathe. A suit with its backpack can have a mass of 80 kg, more than you. Your legs must lift it too, and the jump shrinks to about 55 centimetres.', view: 'mars', set: { suit: 80 }, act: 'jump', speed: 0.5, hold: 13, memos: [{ at: 'martian', title: 'Twice the load', text: 'The same push must now move more than twice the mass.' }] },
      { title: 'And weaker legs', text: 'The trip takes more than half a year without weight. Muscles shrink on the way, even with daily training. So the first jump on Mars may be a modest one. Tests also show that people walk differently there and like to hop.', set: { lift: 30 }, act: 'jump', speed: 0.5, hold: 14, memos: [{ at: 'martian', title: 'After the trip', text: 'With the suit and weaker legs, less than 40 cm.' }] },
    ],
    sources: [
      { title: 'Planetary Fact Sheet', by: 'NASA', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' },
      { title: 'Human Locomotion under Reduced Gravity Conditions: Biomechanical and Neurophysiological Considerations', by: 'F. Sylos Labini et al.', year: 2014, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4163425/' },
      { title: 'Human Locomotion in Hypogravity: From Basic Research to Clinical Applications', by: 'F. Lacquaniti et al.', year: 2017, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5682019/' },
    ],
  },
];
