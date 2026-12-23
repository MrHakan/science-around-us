export default [
  {
    slug: 'how-does-a-power-station-make-electricity',
    q: 'How does a power station make electricity?',
    path: ['induction', 'magnetism', 'energy'],
    answer: 'It turns a big magnet between coils of wire. Whenever the magnetic field through a coil changes, the electrons in the wire are pushed along, and that is an electric current. Steam, falling water or wind only has the job of keeping the magnet turning. Solar cells are the big exception: they need no magnet.',
    steps: [
      { title: 'It all starts with a wheel', text: 'A power station looks complicated, but its heart is simple. Here water is boiled, and the hot steam rushes through a wheel with blades, the turbine. The turbine turns a shaft, and the shaft turns the generator.', view: 'station', set: { mode: 'station', drive: 'steam', rpm: 3000, towns: 2 }, hold: 13, memos: [{ at: 'jet', title: 'Steam', text: 'Pushed out of the boiler by its own pressure.' }] },
      { title: 'The trick: a magnet and a coil', text: 'What happens in the generator, you can try at home. Move a magnet in and out of a coil of wire. The needle swings one way, then the other. The moving magnet pushes the electrons in the copper to and fro.', view: 'home', set: { mode: 'push', turns: 200, power: 1, pace: 0.5, place: -11 }, act: 'push', ease: 0, hold: 15, memos: [{ at: 'meter', title: 'Voltmeter', text: 'Left, right, left, right.' }, { at: 'coil', title: 'Coil', text: 'Blue dots are electrons, pushed along the wire.' }] },
      { title: 'Only change counts', text: 'Now leave the magnet inside the coil. Its field there is as strong as it can be, and yet the needle goes back to zero. A field that stays the same pushes no electrons. It has to grow, shrink or turn.', act: 'stop', hold: 12, memos: [{ at: 'magnet', title: 'Strong but still', text: 'No movement, no electricity.' }, { at: 'meter', title: 'Zero volts', text: 'The needle rests in the middle.' }] },
      { title: 'Round and round is easier', text: 'Moving something heavy to and fro is hard work, so a generator lets the magnet spin. Each coil sees a north pole, then a south pole, then north again. So the current also runs to and fro, usually 50 or 60 times a second.', view: 'generator', set: { mode: 'station' }, ease: 0, hold: 14, memos: [{ at: 'rotor', title: 'Turning magnet', text: 'Shown much slower than it really is.' }, { at: 'stator', title: 'Fixed coil', text: 'Here the electricity comes out.' }] },
      { title: 'Water and wind do the same', text: 'A dam needs no fire. Falling water hits the wheel, and the rest stays the same. In a wind turbine it is moving air. Coal, gas, nuclear fuel, water and wind are different ways to turn the same kind of magnet.', view: 'station', set: { drive: 'water' }, ease: 0, hold: 13, memos: [{ at: 'jet', title: 'Water from the lake', text: 'It arrives fast, because it fell a long way.' }] },
      { title: 'On its way to you', text: 'A transformer raises the voltage, because then less energy is lost on the long way. Near your home it is lowered again. And when people switch on more things, the magnet gets harder to turn at once, so more water or steam has to flow.', view: 'grid', set: { towns: 4 }, ease: 2, hold: 14, memos: [{ at: 'trafo', title: 'Transformer', text: 'Two coils and one changing field between them.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 23.5: Electric Generators', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/23-5-electric-generators' },
      { title: 'University Physics Volume 2, section 13.1: Faraday’s Law', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/13-1-faradays-law' },
      { title: 'The birth of the electric machines: a commentary on Faraday (1832) ‘Experimental researches in electricity’', by: 'J. Al-Khalili', year: 2015, url: 'https://doi.org/10.1098/rsta.2014.0208' },
    ],
  },
  {
    slug: 'how-does-wireless-charging-work',
    q: 'How does wireless charging work?',
    path: ['induction', 'signals', 'batteries'],
    answer: 'The pad and the phone each hide a flat coil of wire. A current that swings very fast to and fro in the pad makes a magnetic field that keeps changing. This field reaches through the plastic into the coil of the phone and pushes the electrons there. That current charges the battery.',
    steps: [
      { title: 'Two coils that never touch', text: 'Here you can look through a phone lying on a charging pad. In the pad is a flat coil of copper, and just above it, in the back of the phone, is a second one. No wire joins them.', view: 'pad', set: { mode: 'pad', kind: 'ac', lift: 4, shift: 0 }, hold: 12, memos: [{ at: 'padcoil', title: 'Two flat coils', text: 'One in the pad, one in the phone, millimetres apart.' }, { at: 'battery', title: 'Battery', text: 'This is where the energy has to go.' }] },
      { title: 'A current makes a magnetic field', text: 'When current flows around the coil of the pad, the coil becomes a magnet. Its field, drawn in violet, goes straight through plastic and glass and also through the coil of the phone.', view: 'coils', hold: 12, memos: [{ at: 'fieldline', title: 'Magnetic field', text: 'It passes through the plastic or glass back as if it were air.' }] },
      { title: 'A steady field is no use', text: 'If the current in the pad were steady, the field would just stand there. Then nothing would happen in the phone. A magnetic field pushes electrons along a wire only while it changes.', set: { kind: 'dc' }, hold: 12, memos: [{ at: 'phonecoil', title: 'Coil of the phone', text: 'The electrons stay where they are.' }] },
      { title: 'So the pad keeps it changing', text: 'The pad sends its current to and fro more than 100,000 times a second. The field grows, shrinks and turns over just as often, and each change pushes the electrons in the phone. A small chip makes this into a steady current for the battery.', set: { kind: 'ac' }, hold: 14, memos: [{ at: 'phonecoil', title: 'Now they move', text: 'Slowed down here more than 200,000 times.' }] },
      { title: 'Close and centred is best', text: 'Push the phone aside, and much of the field misses its coil. Less energy arrives, and soon the phone stops charging. That is why some phones and pads have magnets that pull them into the right place.', view: 'pad', set: { shift: 26 }, ease: 2, hold: 13, memos: [{ at: 'phonecoil', title: 'Off centre', text: 'Only a few field lines go through here.' }] },
      { title: 'Handy, but a little wasteful', text: 'Even in the best position, about a quarter of the energy turns to heat, more than with a cable. That is why the phone gets warm. The same trick charges electric toothbrushes, and it works with cars that park above a big coil.', set: { shift: 0 }, ease: 2, hold: 13, memos: [{ at: 'battery', title: 'It charges again', text: 'About three quarters of the energy arrives.' }] },
    ],
    sources: [
      { title: 'Wireless Charging Technologies: Fundamentals, Standards, and Network Applications', by: 'X. Lu et al.', year: 2016, url: 'https://doi.org/10.1109/COMST.2015.2499783' },
      { title: 'A Review of Wireless Power Transfer Systems for Electric Vehicle Battery Charging with a Focus on Inductive Coupling', by: 'I. Okasili et al.', year: 2022, url: 'https://doi.org/10.3390/electronics11091355' },
      { title: 'University Physics Volume 2, section 13.7: Applications of Electromagnetic Induction', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/13-7-applications-of-electromagnetic-induction' },
    ],
  },
];
