export default [
  {
    slug: 'how-does-a-touchscreen-feel-your-finger',
    q: 'How does a touchscreen feel your finger?',
    path: ['capacitors', 'electric-charge', 'signals'],
    answer: 'Under the glass lies a grid of tiny capacitors, places that can hold a little electric charge. Your finger conducts, so it draws part of their electric field to itself. The phone measures every crossing of the grid about a hundred times a second and finds the spot where some charge is missing.',
    steps: [
      { title: 'A capacitor holds charge', text: 'Two metal plates face each other and never touch. A supply pulls electrons off one and pushes them onto the other. They cannot cross the gap, so they wait there. The violet arrows show the electric field between them.', view: 'between', set: { mode: 'plates', link: true, volts: 100, gap: 2, fill: 'air' }, hold: 13, memos: [{ at: 'plus', title: 'Electrons missing', text: 'So this plate is positive.' }, { at: 'minus', title: 'Electrons crowded', text: 'So this one is negative.' }] },
      { title: 'Your phone has hundreds of them', text: 'Here a piece of a phone is pulled apart. Over the picture lie see-through strips, some lengthwise and some crosswise. Wherever two strips cross, they form a tiny capacitor.', view: 'touch', set: { mode: 'touch', tip: 'finger', high: 15, fx: 0.35, lines: true }, ease: 0, hold: 12, memos: [{ at: 'grid', title: 'One crossing', text: 'It holds only about a millionth of a millionth of a farad.' }] },
      { title: 'The finger steals some field', text: 'The field between the strips bulges up through the glass. Your finger is full of salty water and conducts. Bring it close, and some field lines end on your skin instead of on the strip below.', view: 'under', set: { high: 0 }, ease: 3.5, hold: 14, memos: [{ at: 'steal', title: 'Lines go astray', text: 'About a quarter less charge is left at this crossing.' }] },
      { title: 'The chip draws a map', text: 'The phone sends a quick pulse down one strip after another and measures what arrives at the others. Each tile stands for one crossing. From the bright patch it works out the middle, far more finely than the grid itself.', view: 'map', set: { fx: -0.9 }, ease: 5, hold: 14, memos: [{ at: 'cross', title: 'Here is the finger', text: 'Exact to a fraction of a millimetre.' }] },
      { title: 'Why it ignores a glove', text: 'Wool keeps the finger a few millimetres away, and the effect fades quickly with distance. Many phones no longer react. A plastic pen does nothing at all, because plastic does not conduct.', view: 'touch', set: { tip: 'glove', fx: 0.35 }, ease: 0, hold: 12, memos: [{ at: 'screen', title: 'Only noise', text: 'No crossing has lost enough charge.' }] },
      { title: 'It does not feel pressure', text: 'The screen never notices how hard you press. It notices something large that conducts, close to the glass. That is why a sausage works as well, and why water drops can confuse it.', set: { tip: 'finger', fx: 0.9 }, ease: 2, hold: 12, memos: [{ at: 'finger', title: 'Close is enough', text: 'With a sensitive setting, even without touching.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 2, section 8.1: Capacitors and Capacitance', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/8-1-capacitors-and-capacitance' },
      { title: 'Electrostatic Simulation Methodology for Capacitive Touch-Screen Panels', by: 'B. Cannon, C. Brennan', year: 2014, url: 'https://doi.org/10.1049/cp.2014.0688' },
      { title: 'Capacitive Heart-Rate Sensing on Touch Screen Panel with Laterally Interspaced Electrodes', by: 'J. Kim et al.', year: 2020, url: 'https://doi.org/10.3390/s20143986' },
    ],
  },
  {
    slug: 'how-does-a-defibrillator-restart-a-heart',
    q: 'How does a defibrillator bring back a heartbeat?',
    path: ['capacitors', 'circulation', 'neurons'],
    answer: 'It does not start a heart that stands still. It stops one whose cells fire in a muddle. A capacitor sends a short, strong current through the chest, and nearly all heart cells react at the same moment. Then all rest together, and the heart’s own pacemaker can take over again.',
    steps: [
      { title: 'One wave for each beat', text: 'Every heartbeat is an electrical wave. It starts at a small patch at the top, waits a moment, and then sweeps over the big chambers. Cells pull together where the wave (bright red) passes.', view: 'heart', set: { mode: 'defib', joule: 150 }, act: 'reset', hold: 13, memos: [{ at: 'node', title: 'Pacemaker cells', text: 'They set the beat, about once a second.' }] },
      { title: 'The beat falls apart', text: 'After a heart attack or an electric shock, waves can break up and chase each other in circles. This is called fibrillation. Every bit of muscle twitches for itself, and no blood is pumped. Within minutes the brain takes damage.', act: 'chaos', hold: 15, memos: [{ at: 'heart', title: 'Waves without a leader', text: 'Each one keeps starting the next.' }] },
      { title: 'A capacitor collects the energy', text: 'The box holds a small battery. It is far too slow to give a strong shock. So for a few seconds it fills a capacitor, until 150 joules are stored at about 1,700 volts. That is the energy of a full school bag dropped from two metres.', view: 'device', act: 'fill', hold: 14, memos: [{ at: 'store', title: 'Filled in seconds', text: 'Emptied in about a hundredth of a second.' }] },
      { title: 'Too weak is no use', text: 'A small shock reaches only some of the cells. The waves in between survive and soon fill the heart again. The shock has to catch nearly all cells at once.', view: 'heart', set: { joule: 60 }, act: 'shock', ease: 0, hold: 12, memos: [{ at: 'apex', title: 'Some waves survive', text: 'And they spread again.' }] },
      { title: 'All at once', text: 'Now a strong one: more than 20 amperes for a few thousandths of a second. Every cell fires together, then every cell has to rest. For a moment the heart is silent.', act: ['reset', 'chaos', 'shock'], set: { joule: 150 }, ease: 0, speed: 0.35, hold: 11, memos: [{ at: 'pads', title: 'Two sticky pads', text: 'The current passes through the chest between them.' }] },
      { title: 'The pacemaker takes over', text: 'Into that silence the pacemaker cells send their next wave, and this time nobody disturbs it. Every minute counts: pressing hard on the chest keeps some blood moving until the device is there. It tells you what to do, and it only shocks if it finds a rhythm that a shock can stop.', view: 'defib', act: 'reset', hold: 16, memos: [{ at: 'heart', title: 'One wave again', text: 'With each beat, blood moves.' }] },
    ],
    sources: [
      { title: 'Mechanisms of Defibrillation', by: 'D. J. Dosdall et al.', year: 2010, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3984906/' },
      { title: 'Impact of Bystander Automated External Defibrillator Use on Survival and Functional Outcomes in Shockable Observed Public Cardiac Arrests', by: 'R. A. Pollack et al.', year: 2018, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5953778/' },
      { title: 'University Physics Volume 2, section 8.3: Energy Stored in a Capacitor', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/8-3-energy-stored-in-a-capacitor' },
    ],
  },
];
