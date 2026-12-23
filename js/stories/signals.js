export default [
  {
    slug: 'why-does-wifi-fade-behind-walls',
    q: 'Why does Wi-Fi fade behind walls?',
    path: ['signals', 'waves', 'light-color'],
    answer: 'Wi-Fi is a radio wave, a relative of light. It spreads out and gets weaker with distance. Every wall then sends part of it back, turns part of it into a trace of heat and lets only the rest through. Two thick concrete walls can leave less than a hundredth.',
    steps: [
      { title: 'Waves from the router', text: 'The router sends out radio waves, the same kind of wave as light but much longer. In a flat without walls they reach every corner, and the phone shows a full signal.', view: 'home', set: { mode: 'wifi', wall: 'none', band: 'low', dist: 7, shares: false }, memos: [{ at: 'router', title: 'Router', text: 'One wave is about 12 centimetres long. Here it is drawn longer.' }] },
      { title: 'Distance alone weakens it', text: 'Walk up to the router and the signal is strongest. The waves spread over a larger and larger area as they travel, so each step away leaves less for the phone. Twice as far means a quarter of the power.', set: { dist: 2 }, ease: 4, hold: 12, memos: [{ at: 'phone', title: 'Close by', text: 'Here the power is twelve times that at seven metres.' }] },
      { title: 'Now put up brick walls', text: 'A wall splits the wave in three. A little bounces back, some is swallowed by the brick, and the rest goes on. After one brick wall, less than half is left.', view: 'walls', set: { wall: 'brick', shares: true, dist: 7 }, ease: 0, hold: 13, memos: [{ at: 'back', title: 'Sent back', text: 'About a tenth.' }, { at: 'through', title: 'Goes on', text: 'About four tenths.' }] },
      { title: 'Concrete swallows more', text: 'Concrete is thicker, and it conducts electricity a little, because it always holds some water. The wave drives tiny currents in it, and its energy ends up as heat. You could never feel it: it is far too little.', set: { wall: 'concrete' }, hold: 13, memos: [{ at: 'wall', title: 'Inside the concrete', text: 'About four fifths of the wave ends here, as heat.' }, { at: 'through', title: 'What is left', text: 'Three or four hundredths.' }] },
      { title: 'Two walls multiply', text: 'The second wall takes the same share of what is left. A few hundredths of a few hundredths is almost nothing. The phone still works, because its receiver can pick up extremely weak waves.', view: 'home', set: { shares: false }, memos: [{ at: 'phone', title: 'Two bars', text: 'About one five-hundredth of the power it had without walls.' }] },
      { title: 'The faster band fades sooner', text: 'Switch to 5 gigahertz. This band carries more data, but its shorter waves lose more in concrete, and the signal is gone. A router in the middle of the home, high up and in the open, has fewer walls to cross.', set: { band: 'high' }, hold: 14, memos: [{ at: 'phone', title: 'No bars', text: 'The same walls, a wave half as long.' }, { at: 'doorway', title: 'Open doorway', text: 'Here the wave slips through without crossing a wall.' }] },
    ],
    sources: [
      { title: 'Recommendation P.2040: Effects of building materials and structures on radiowave propagation', by: 'International Telecommunication Union', url: 'https://www.itu.int/rec/R-REC-P.2040/en' },
      { title: 'Experimental Assessment of the Effects of Building Materials on Wi-Fi Signal 2.4 GHz and 5 GHz', by: 'S. Bytyqi, B. Jashari', year: 2024, url: 'https://doi.org/10.4236/jcc.2024.125001' },
      { title: 'See through walls with WiFi!', by: 'F. Adib, D. Katabi', year: 2013, url: 'https://doi.org/10.1145/2486001.2486039' },
    ],
  },
  {
    slug: 'how-does-a-microwave-heat-food',
    q: 'How does a microwave oven heat food?',
    path: ['signals', 'water', 'heat'],
    answer: 'The oven fills its metal box with radio waves. Their electric field changes direction billions of times a second and pulls at the water molecules in the food. The molecules try to turn with it, bump into their neighbours, and that motion is heat. It works in the outer two or three centimetres; the middle warms up later.',
    steps: [
      { title: 'A metal box full of waves', text: 'A tube in the side of the oven sends out waves 12 centimetres long, close to those of Wi-Fi but thousands of times stronger. The metal walls throw them back and forth.', view: 'oven', set: { mode: 'oven', turn: false, field: true }, act: 'cook', speed: 0.4, memos: [{ at: 'magnetron', title: 'Source of the waves', text: 'This tube is called a magnetron.' }] },
      { title: 'They grab water molecules', text: 'A water molecule has a slightly positive and a slightly negative side. The electric field of the wave pulls at both. When the field flips, the molecule tries to turn round, nearly five billion times a second.', view: 'water', set: { mode: 'water', state: 'liquid' }, ease: 0, hold: 13, memos: [{ at: 'arrow', title: 'Electric field', text: 'Shown billions of times slower than it is.' }] },
      { title: 'Turning becomes heat', text: 'In a liquid, molecules are packed close. Each one that turns drags and pushes its neighbours. The orderly turning quickly becomes a disorderly jostling, and that is what heat is.', view: 'close', memos: [{ at: 'bump', title: 'Bump', text: 'Every push passes energy on to a neighbour.' }] },
      { title: 'Ice hardly warms', text: 'Freeze the water and each molecule is locked into place by its neighbours. It can only twitch. That is why frozen food warms slowly, until a first patch melts and then soaks up most of the waves.', view: 'water', set: { state: 'ice' }, memos: [{ at: 'molecule', title: 'Locked in', text: 'It cannot turn with the field.' }] },
      { title: 'Hot spots and cold spots', text: 'Back to the meal, with the plate standing still. Waves that bounce back and forth add up in some places and cancel in others. So the food gets hot spots, with cold food in between.', view: 'food', set: { mode: 'oven', field: false, turn: false }, act: 'cook', ease: 0, speed: 1.6, hold: 14, memos: [{ at: 'hot', title: 'Hot spot', text: 'The next one is about half a wave away.' }] },
      { title: 'Why the plate turns', text: 'Start again with the plate turning. Each part of the meal now passes through strong and weak places, and the spots smear into rings. The cut shows the rest: the outside is hot, the inside still cold. Let it stand and the heat spreads.', set: { turn: true }, act: 'cook', speed: 1.6, hold: 16, memos: [{ at: 'crust', title: 'Not from the inside out', text: 'The waves fade within two or three centimetres.' }] },
    ],
    sources: [
      { title: 'Physics of the microwave oven', by: 'M. Vollmer', year: 2004, url: 'https://doi.org/10.1088/0031-9120/39/1/006' },
      { title: 'Microwave Heating of Water, Ice and Saline Solution: Molecular Dynamics Study', by: 'M. Tanaka, M. Sato', year: 2006, url: 'https://arxiv.org/abs/cond-mat/0607766' },
      { title: 'Mechanistic and Machine Learning Modeling of Microwave Heating Process in Domestic Ovens: A Review', by: 'R. Yang, J. Chen', year: 2021, url: 'https://doi.org/10.3390/foods10092029' },
    ],
  },
];
