export default [
  {
    slug: 'what-uses-the-most-electricity-at-home',
    q: 'What uses the most electricity in a home?',
    path: ['home-electricity', 'circuits', 'energy'],
    answer: 'Anything that makes heat, if it runs for long: electric heaters, water heaters, ovens and dryers. After them comes the fridge. It needs little power, but it runs day and night. Lamps and phone chargers hardly matter. What counts is always power multiplied by time.',
    steps: [
      { title: 'A day at home, in cubes', text: 'Here are nine things from a home. Next to each lies the energy it uses in one day, as cubes. The biggest heap belongs to the electric heater, though it runs for only three hours.', view: 'home', set: { mode: 'day', pick: 'heater', hours: 3 }, hold: 12, memos: [{ at: 'heater', title: 'Heater', text: '6 kilowatt-hours in one evening.' }] },
      { title: 'Making heat is expensive', text: 'Red cubes belong to things that make heat. A litre of water has to take up a lot of energy before it is hot. In European homes, more than three quarters of all energy, from every source, goes into warm rooms and warm water.', hold: 13, memos: [{ at: 'cubes', title: 'Water heater', text: 'Two hours of heating for the daily showers.' }] },
      { title: 'Strong and short, weak and long', text: 'Now stand the same day on a clock. The height is the power, the length is the time. The kettle is a tall, thin post. The fridge is a low bar that runs from midnight to midnight.', view: 'time', set: { mode: 'time', pick: 'kettle' }, ease: 0, hold: 14, memos: [{ at: 'kettlebox', title: 'Kettle', text: '2,000 watts, a quarter of an hour.' }, { at: 'fridgebox', title: 'Fridge', text: '50 watts on average, 24 hours.' }] },
      { title: 'The area is what you pay for', text: 'Multiply power by time and you get energy, the area of each shape. The kettle comes to half a kilowatt-hour, the fridge to 1.2. So this quiet, older fridge uses more than twice as much as the roaring kettle. A new, thrifty one needs about half a kilowatt-hour a day.', set: { pick: 'fridge' }, hold: 13, memos: [{ at: 'fridgebox', title: 'Low but long', text: 'The area is bigger than that of the kettle.' }] },
      { title: 'Small things add up slowly', text: 'Five LED lamps for a whole evening need a single cube. A router and a few sleeping devices need about two, because they never stop. Switching them off helps a little. Turning the heater down helps a lot.', view: 'small', set: { mode: 'day', pick: 'light' }, ease: 0, hold: 13, memos: [{ at: 'lights', title: 'Five lamps', text: 'One cube for five hours of light.' }] },
      { title: 'Look for heat and hours', text: 'Leave the heater on for eight hours, and it uses more than everything else together. To find the big users in your home, ask two questions: does it make heat, and how long does it run?', view: 'home', set: { pick: 'heater', hours: 8 }, ease: 2, hold: 13, memos: [{ at: 'heater', title: '16 kilowatt-hours', text: 'All the others together use about 8.' }] },
    ],
    sources: [
      { title: 'Energy consumption in households', by: 'Eurostat, Statistics Explained', url: 'https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Energy_consumption_in_households' },
      { title: 'Characterization of the household electricity consumption in the EU, potential energy savings and specific policy recommendations', by: 'A. de Almeida et al.', year: 2011, url: 'https://doi.org/10.1016/j.enbuild.2011.03.027' },
      { title: 'Fridges and freezers: ecodesign and energy label', by: 'European Commission', url: 'https://energy-efficient-products.ec.europa.eu/ecodesign-and-energy-label/product-list/fridges-and-freezers_en' },
      { title: 'College Physics 2e, section 20.4: Electric Power and Energy', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/20-4-electric-power-and-energy' },
    ],
  },
  {
    slug: 'why-does-a-fuse-blow',
    q: 'Why does a fuse blow?',
    path: ['home-electricity', 'circuits', 'heat'],
    answer: 'A fuse holds a thin wire that all the current must pass. Current heats a wire, and twice the current makes four times the heat. If too many appliances run at once, or two wires touch, the thin wire gets so hot that it melts. The circuit is cut before the wires in the wall can start a fire.',
    steps: [
      { title: 'Everything goes through one thin wire', text: 'A kettle boils. Its electricity comes from the street, passes the fuse, and runs along the wall to the socket. The fuse is drawn far too big here, so that you can look inside.', view: 'sockets', set: { mode: 'fuse', kettle: true, heater: false, iron: false, guard: 'yes' }, memos: [{ at: 'fusenote', title: 'Fuse', text: 'A wire in a small tube, made to melt in time.' }] },
      { title: 'Current makes wires warm', text: 'Electrons bump into the atoms of the metal and shake them, so every wire gets warmer when current flows. For the kettle, 10 amperes flow. The fuse wire reaches almost 70 degrees: too hot to touch, but far from melting.', view: 'fuse', hold: 12, memos: [{ at: 'thin', title: 'Thin wire', text: 'The warmest place in the wiring. Only the heater inside the kettle is hotter.' }] },
      { title: 'More appliances, more current', text: 'Now switch on the heater and the iron as well. Each takes its own current, and in the fuse they all add up: almost 29 amperes. The fuse is made for 16.', view: 'sockets', set: { heater: true, iron: true }, speed: 0.4, hold: 11, memos: [{ at: 'plugs', title: 'Three at once', text: 'Each is harmless on its own.' }] },
      { title: 'Hot, red, gone', text: 'Three times the current means nine times the heat. The thin wire starts to glow and melts. Now there is a gap, the current stops, and all three appliances go off. The fuse gave itself up for the house.', view: 'fuse', act: 'renew', set: { kettle: true, heater: true, iron: true }, ease: 0, speed: 0.5, hold: 17, memos: [{ at: 'thin', title: 'The weakest point', text: 'It melts here, not inside your wall.' }] },
      { title: 'When two wires touch', text: 'Worse is a short circuit: a damaged cable, and two bare wires meet. The current skips the appliance and hardly anything holds it back. Hundreds of amperes flow. The fuse melts in about a hundredth of a second.', view: 'sockets', act: 'short', ease: 0, hold: 12, memos: [{ at: 'fault', title: 'Short circuit', text: 'The short way round, past the heater.' }] },
      { title: 'Never bridge a fuse', text: 'Some people replace a blown fuse with thick wire. Then nothing gives way any more, and the wires in the wall get hot instead, next to wood and plastic. A modern circuit breaker does the same job as a fuse, but you can switch it on again.', set: { kettle: true, heater: true, iron: true, guard: 'no' }, ease: 0, speed: 3, hold: 14, memos: [{ at: 'wall', title: 'Now this wire is in danger', text: 'Drawn red where it is too hot for its plastic cover.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 23.8: Electrical Safety: Systems and Devices', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/23-8-electrical-safety-systems-and-devices' },
      { title: 'University Physics Volume 2, section 10.6: Household Wiring and Electrical Safety', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/10-6-household-wiring-and-electrical-safety' },
      { title: 'Classification and Prevention of Electrical Fires: A Comprehensive Review', by: 'G. Li et al.', year: 2025, url: 'https://doi.org/10.3390/fire8040154' },
    ],
  },
];
