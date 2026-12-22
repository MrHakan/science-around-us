export default [
  {
    slug: 'why-does-gps-need-einstein',
    q: 'Why does GPS need Einstein?',
    path: ['relativity', 'gravity', 'light-color'],
    answer: 'GPS measures how long radio signals travel from satellites to your phone, and for that all clocks must agree. But the clocks up there run a little fast, because gravity is weaker. Their speed slows them only slightly. Without a correction from Einstein’s theory, distances would be wrong by eleven more kilometres every day.',
    steps: [
      { title: 'How your phone finds itself', text: 'Each satellite keeps calling out: this is the time, and this is where I am. The signal travels at the speed of light. Your phone sees how late it arrives and so knows how far away the satellite is. With four satellites it can work out its place.', view: 'gps', set: { mode: 'gps', height: 20200, cause: 'both', fix: true }, act: 'again', hold: 14, memos: [{ at: 'sat', title: 'Satellite', text: '20,200 kilometres up, with atomic clocks on board.' }, { at: 'phone', title: 'Your phone', text: 'It only listens.' }] },
      { title: 'Everything hangs on the clocks', text: 'Light covers 300 metres in a millionth of a second. If a satellite’s clock is wrong by that much, the phone measures 300 metres too many or too few. So these clocks must agree to a few billionths of a second.', hold: 12, memos: [{ at: 'sat', title: 'On its way', text: 'Each signal takes about a fourteenth of a second.' }] },
      { title: 'Moving clocks tick slowly', text: 'Two equal clocks, in which light bounces between mirrors. On the flying ship the light must follow the mirrors, so its way is longer. It cannot hurry, so each tick takes longer. The satellites fly at 3.9 kilometres per second. That costs them 7 millionths of a second a day.', view: 'clock', set: { mode: 'clock', v: 87, eyes: 'earth', trace: true }, act: 'again', speed: 0.6, hold: 13, memos: [{ at: 'way', title: 'The longer way', text: 'Drawn for a ship at 87 percent of light speed.' }] },
      { title: 'Up there, time runs faster', text: 'Einstein also found that gravity slows clocks down. High above the Earth gravity is weaker, and clocks tick a little faster than on the ground. For the satellites this makes 45 millionths of a second a day. It is far more than their speed takes away.', view: 'gps', set: { mode: 'gps', cause: 'gravity', fix: false }, act: 'again', hold: 13, memos: [{ at: 'orbit', title: 'Weaker gravity', text: 'Here it is only a seventeenth of that on the ground.' }] },
      { title: 'Eleven kilometres a day', text: 'Both effects together leave the clocks 38 millionths of a second fast after one day. That sounds like nothing. But light travels more than 11 kilometres in this time. The map would soon put you in the next town, and the day after even farther away.', view: 'map', set: { cause: 'both' }, act: 'again', hold: 14, memos: [{ at: 'pin', title: 'Where the map puts you', text: 'It drifts farther every day.' }] },
      { title: 'Einstein is built in', text: 'So the clocks are set a tiny bit slow before launch. Up in orbit they then keep pace with the ground. In 1977 some engineers still had doubts, and the first test satellite got a switch for the correction. After three weeks it was clear that Einstein was right.', set: { fix: true }, act: 'again', hold: 14, memos: [{ at: 'pin', title: 'Now it stays with you', text: 'Every phone map relies on this.' }] },
    ],
    sources: [
      { title: 'Relativity in the Global Positioning System', by: 'N. Ashby', year: 2003, url: 'https://doi.org/10.12942/lrr-2003-1' },
      { title: 'The global positioning system, relativity, and extraterrestrial navigation', by: 'N. Ashby, R. A. Nelson', year: 2009, url: 'https://doi.org/10.1017/s174392130999010x' },
      { title: 'GPS and Relativity', by: 'R. W. Pogge, Ohio State University', url: 'https://www.astronomy.ohio-state.edu/pogge.1/Ast162/Unit5/gps.html' },
    ],
  },
  {
    slug: 'why-cant-anything-go-faster-than-light',
    q: 'Why can’t anything go faster than light?',
    path: ['relativity', 'energy', 'light-color'],
    answer: 'Because the faster a thing already moves, the less a further push adds to its speed. To reach the speed of light, anything with mass would need endless energy. Only light and other things without mass travel at this speed. It is less a wall than a rule of how space and time are made.',
    steps: [
      { title: 'A race against light', text: 'A flash of light and an electron start together. Electrons are among the lightest things there are, so they are easy to speed up. This one got a push of 100,000 volts. It reaches 55 percent of the speed of light. The flash is there long before it.', view: 'race', set: { mode: 'race', volts: 0.1, rule: false }, act: 'again', speed: 0.5, hold: 12, memos: [{ at: 'electron', title: 'Electron', text: 'Still 164,000 kilometres in one second.' }] },
      { title: 'Ten times more push', text: 'Now the push is ten times as strong. By the old rule of Newton, the electron should fly almost twice as fast as light. The pale ball shows this, and it has already arrived. The real electron reaches 94 percent and stays behind the flash.', set: { volts: 1, rule: true }, act: 'again', speed: 0.3, hold: 13, memos: [{ at: 'oldrule', title: 'What we would expect', text: 'No experiment has ever seen this.' }] },
      { title: 'Fifteen times more again', text: 'With 15 million volts the electron flies beside the flash. After 8.4 metres it is only half a centimetre behind. An American physicist, William Bertozzi, ran such a race in 1962. However hard he pushed, light was never beaten.', view: 'finish', set: { volts: 15, rule: false }, act: 'again', speed: 0.35, hold: 13, memos: [{ at: 'electron', title: '99.95 percent', text: 'Close, but not equal.' }] },
      { title: 'Where does the energy go?', text: 'It is not lost. The electron hits the end of the track with the full force of all its volts. It carries more and more energy, but hardly gets any faster. At the CERN laboratory, protons gain fifteen times more energy in the last ring and less than a thousandth of a percent in speed.', view: 'race', act: 'again', speed: 0.4, hold: 14, memos: [{ at: 'finish', title: 'Metal plate', text: 'Bertozzi measured how much it warmed up.' }] },
      { title: 'Chasing light does not help', text: 'Could you fly after light and catch up? However fast you go, light still runs away from you at its full speed. Space and time change so that this is always true. At 99 percent of light speed, your clock ticks seven times more slowly for people on Earth.', view: 'clock', set: { mode: 'clock', v: 99, eyes: 'earth', trace: true }, act: 'again', speed: 0.5, hold: 13, memos: [{ at: 'ship', title: 'Almost standing still', text: 'At the speed of light it would never tick again.' }] },
      { title: 'A rule that keeps things in order', text: 'Seen from the ship, the Earth flies past and its clock is the slow one. So people in motion do not agree on what happens at the same time. If a message could outrun light, some of them would see it arrive before it was sent. Nobody has ever seen such a thing.', set: { v: 87, eyes: 'ship' }, act: 'again', speed: 0.6, hold: 13, memos: [{ at: 'earthclock', title: 'Now this one is slow', text: 'Both views are equally right.' }] },
    ],
    sources: [
      { title: 'Speed and Kinetic Energy of Relativistic Electrons', by: 'W. Bertozzi', year: 1964, url: 'https://doi.org/10.1119/1.1970770' },
      { title: 'University Physics Volume 3, section 5.9: Relativistic Energy', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/5-9-relativistic-energy' },
      { title: 'Teaching and learning special relativity theory in secondary and lower undergraduate education: A literature review', by: 'P. Alstein et al.', year: 2021, url: 'https://doi.org/10.1103/physrevphyseducres.17.023101' },
    ],
  },
];
