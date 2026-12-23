export default [
  {
    slug: 'why-does-a-compass-point-north',
    q: 'Why does a compass point north?',
    path: ['magnetism', 'navigation', 'plate-tectonics'],
    answer: 'A compass needle is a small magnet that can turn freely, and it lines up with any magnetic field around it. The Earth has such a field, made by moving liquid iron deep inside. In most places it runs roughly from south to north, so the needle does too.',
    steps: [
      { title: 'A needle is a small magnet', text: 'The big compass here lies close to a bar magnet. Its red tip does not point to the north of the room. It points towards the blue end of the magnet, because opposite poles pull at each other.', view: 'home', set: { mode: 'field', setup: 'bar', angle: 0 }, hold: 12, memos: [{ at: 'compass', title: 'Compass needle', text: 'A light magnet that turns on a pin.' }, { at: 'south', title: 'South pole', text: 'It pulls the red tip.' }] },
      { title: 'It follows the field', text: 'Turn the magnet, and every needle on the table turns along. Around the magnet there is a magnetic field. The curved lines show which way it runs, and each needle lies along the line at its place.', set: { angle: 70 }, ease: 3, memos: [{ at: 'compass', title: 'It turned too', text: 'Nothing touched it. The field did that.' }] },
      { title: 'The Earth is a magnet, too', text: 'The field of the Earth looks much like that of a bar magnet hidden inside, a little tilted. Its lines come out in the far south, run around the globe, and go back in near the North Pole.', view: 'earth', set: { mode: 'earth', inside: 'bar', lat: 20, era: 'now' }, ease: 0, hold: 14, memos: [{ at: 'needle', title: 'Compass', text: 'It lies along the field, so it shows north.' }] },
      { title: 'Two poles, not one', text: 'The magnetic pole is not at the North Pole. For the perfect magnet in this picture it lies in the far north of Canada, about 1,000 kilometres away. The real one has wandered towards Siberia and is now about 470 kilometres away. So a compass is often some degrees off, and maps show how much.', view: 'arctic', set: { inside: 'globe', lat: 50 }, hold: 14, memos: [{ at: 'truenorth', title: 'North Pole', text: 'Here the axis comes out of the Earth.' }, { at: 'magpole', title: 'Magnetic pole', text: 'The needle turns towards this side.' }] },
      { title: 'Moving iron makes the field', text: 'There is no real bar magnet inside, it is far too hot for that. But 2,900 kilometres down begins a layer of liquid iron. It rises, sinks and swirls, and that motion drives electric currents. Currents make magnetic fields.', view: 'core', set: { inside: 'core' }, ease: 0, hold: 14, memos: [{ at: 'outer', title: 'Liquid iron', text: 'Hot parts rise, cooler parts sink, all in swirls.' }] },
      { title: 'Once, needles would have pointed south', text: 'The iron never rests, so the field changes. The magnetic poles wander every year, and now and then the whole field turns over. The last time was about 780,000 years ago. Before that, the red tip would have pointed south.', view: 'earth', set: { inside: 'globe', lat: 20, era: 'then' }, ease: 0, hold: 14, memos: [{ at: 'needle', title: 'The wrong way round', text: 'Rocks from that time still keep this direction.' }] },
    ],
    sources: [
      { title: 'An Overview of the Earth’s Magnetic Field', by: 'British Geological Survey', url: 'https://geomag.bgs.ac.uk/education/earthmag.html' },
      { title: 'Wandering of the Geomagnetic Poles', by: 'NOAA National Centers for Environmental Information', url: 'https://www.ncei.noaa.gov/products/wandering-geomagnetic-poles' },
      { title: 'Turbulent geodynamo simulations: a leap towards Earth’s core', by: 'N. Schaeffer et al.', year: 2017, url: 'https://doi.org/10.1093/gji/ggx265' },
      { title: 'Robustness of characteristics of the Matuyama-Brunhes geomagnetic field reversal found in global models', by: 'A. N. Mahgoub et al.', year: 2024, url: 'https://doi.org/10.3389/feart.2024.1443095' },
    ],
  },
  {
    slug: 'why-does-a-magnet-stick-to-a-fridge',
    q: 'Why does a magnet stick to a fridge but not to a can?',
    path: ['magnetism', 'atomic-structure', 'materials'],
    answer: 'A fridge door is made of steel, which is mostly iron. Iron is full of tiny magnetic patches. A magnet nearby lines them up, so the door itself becomes a magnet and the two attract. Most drink cans are aluminium. Its atoms have no lasting magnetism that could line up, so nothing pulls.',
    steps: [
      { title: 'Two magnets, two metals', text: 'Hold a magnet to a fridge and another one to a drink can, and let go. One stays, the other falls. Both things are shiny metal, so the difference must be hidden inside.', view: 'fridge', set: { mode: 'fridge', metal: 'aluminium', paper: 0 }, act: 'close', hold: 13, memos: [{ at: 'doormagnet', title: 'It sticks', text: 'The pull is far stronger than its weight.' }, { at: 'canmagnet', title: 'It falls', text: 'The can hardly pulls at all.' }] },
      { title: 'Steel is full of small magnets', text: 'Every iron atom is a tiny magnet. Neighbours point the same way and form patches, each far smaller than a grain of sand. But the patches point in all directions. So their pulls cancel, and the door alone is no magnet.', view: 'door', act: 'away', hold: 14, memos: [{ at: 'steel', title: 'One patch, one colour', text: 'Same colour means same direction.' }] },
      { title: 'The magnet lines them up', text: 'Now the magnet comes close. Its field makes the patches that already fit grow, and turns the others. In a moment all arrows spread out from the magnet in order. The door has become a magnet itself.', act: 'close', hold: 14, memos: [{ at: 'steel', title: 'In order', text: 'Now the arrows run outward from the magnet.' }] },
      { title: 'And so they pull at each other', text: 'The side that forms in the door is always the opposite pole, so it always attracts, whichever side of the magnet you use. The pull fades fast with distance. Behind 25 sheets of paper it is too weak, and the magnet slides down.', view: 'fridge', set: { paper: 25 }, act: 'close', ease: 0, hold: 14, memos: [{ at: 'sheets', title: '25 sheets of paper', text: 'Only 2.5 millimetres, but too much.' }] },
      { title: 'Aluminium has nothing to line up', text: 'In aluminium the electrons are paired or shared in such a way that the atoms are not lasting magnets. A strong field has a tiny effect, but it is many thousands of times weaker than in iron. You cannot feel it.', view: 'can', set: { paper: 0, metal: 'aluminium' }, act: 'away', ease: 0, hold: 14, memos: [{ at: 'alu', title: 'Aluminium atoms', text: 'No arrows, because there is no lasting direction.' }] },
      { title: 'Not every can is the same', text: 'Many food cans are steel with a thin coat of tin, and there the magnet sticks. Recycling plants use this to pull steel cans out of the rubbish. And some fridges of stainless steel hold no magnets, because their iron atoms are arranged in another way.', view: 'can', set: { metal: 'steel' }, act: 'close', ease: 0, hold: 14, memos: [{ at: 'canmagnet', title: 'Steel food can', text: 'Here the magnet holds.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 22.2: Ferromagnets and Electromagnets', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/22-2-ferromagnets-and-electromagnets' },
      { title: 'University Physics Volume 2, section 12.7: Magnetism in Matter', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/12-7-magnetism-in-matter' },
      { title: 'Progress in magnetic domain observation by advanced magneto-optical microscopy', by: 'J. McCord', year: 2015, url: 'https://doi.org/10.1088/0022-3727/48/33/333001' },
    ],
  },
];
