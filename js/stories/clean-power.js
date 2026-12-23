export default [
  {
    slug: 'how-does-a-wind-turbine-work',
    q: 'How much wind can a wind turbine catch?',
    path: ['clean-power', 'induction', 'flight'],
    answer: 'At most 59 percent of its energy. To take energy out of the wind, the blades must slow it down. But if they slowed it completely, the air would pile up and go round the turbine. The best bargain is to slow it by a third at the blades. Good machines reach about 45 to 50 percent.',
    steps: [
      { title: 'A net for wind', text: 'This turbine sweeps a circle 160 metres wide. That is as long as one and a half football pitches. In a fresh breeze about 150 tonnes of air pass through the circle every second.', view: 'home', set: { mode: 'turbine', speed: 9, across: 160, brake: 33 }, ease: 0, memos: [{ at: 'rotorTip', title: 'Tip of a blade', text: 'It moves at more than 250 kilometres per hour.' }] },
      { title: 'The blades are wings', text: 'The wind does not just push the blades. Each blade is shaped like the wing of a plane. Air flows round it and pulls it sideways, and so the rotor turns. In the head a generator makes electricity from the turning.', view: 'rotor', hold: 13, memos: [{ at: 'blade', title: 'A twisted wing', text: 'The same lift that carries a plane.' }] },
      { title: 'The wind pays for it', text: 'Look at the air behind the rotor. Its colour has changed from blue to orange: it is slower now. It has given part of its energy to the blades. Slow air needs more room, so the stream gets wider.', view: 'behind', hold: 14, memos: [{ at: 'before', title: 'Before: 9 m/s', text: 'Fast and narrow.' }, { at: 'after', title: 'After: 3 m/s', text: 'Slow and wide.' }] },
      { title: 'Why not take everything?', text: 'Let the blades brake harder. The air behind nearly stands still and blocks the way, so more and more wind goes round the turbine. The share that is caught falls again. The best possible is 59 percent, as Albert Betz worked out in 1920.', set: { brake: 45 }, ease: 4, hold: 16, memos: [{ at: 'after', title: 'Nearly still', text: 'Air that cannot leave makes no room for new wind.' }] },
      { title: 'Twice the wind, eight times the power', text: 'Now the wind grows from 5 to 10 metres per second. Twice as much air arrives, and each kilogram carries four times the energy. That makes eight times the power. So turbines stand on hills, on coasts and far out at sea.', view: 'home', set: { brake: 33 }, act: 'gust', hold: 16, memos: [{ at: 'before', title: 'Every bit counts', text: 'Even ten percent more wind gives a third more energy.' }] },
      { title: 'Too much of a good thing', text: 'In a storm the turbine protects itself. Above 25 metres per second the blades turn their edges to the wind, and the rotor nearly stops. Such storms are rare, so little energy is lost.', view: 'rotor', set: { speed: 27 }, ease: 3, hold: 13, memos: [{ at: 'blade', title: 'Edge to the wind', text: 'The storm slips past the blades.' }] },
    ],
    sources: [
      { title: 'Wind Turbine Power: The Betz Limit and Beyond', by: 'M. Huleihil, G. Mazor', year: 2012, url: 'https://doi.org/10.5772/52580' },
      { title: 'Wind Turbines Theory - The Betz Equation and Optimal Rotor Tip Speed Ratio', by: 'M. Ragheb, A. M. Ragheb', year: 2011, url: 'https://doi.org/10.5772/21398' },
      { title: 'How Do Wind Turbines Work?', by: 'US Department of Energy', url: 'https://www.energy.gov/eere/wind/how-do-wind-turbines-work' },
    ],
  },
  {
    slug: 'how-can-we-keep-sunshine-for-the-night',
    q: 'How can we keep sunshine for the night?',
    path: ['clean-power', 'batteries', 'energy'],
    answer: 'By turning it into another kind of energy at noon and back again in the evening. Batteries do this with chemistry. Mountain lakes do it with height: spare electricity pumps water up, and at night the water runs down through a turbine. About four fifths of the energy comes back.',
    steps: [
      { title: 'Noon: more than enough', text: 'A town with a field of solar panels and two wind turbines. At one in the afternoon the Sun gives more than twice as much power as the town needs. Without a store, more than half of it is wasted.', view: 'town', set: { mode: 'town', hour: 13, panels: 40, mills: 2, store: 0 }, ease: 0, memos: [{ at: 'field', title: 'Solar panels', text: 'Best at noon, useless at night.' }] },
      { title: 'Evening: not enough', text: 'At nine in the evening people cook, wash and switch on their lamps. The town needs more than at noon, but the Sun is gone. The little wind there is can light only a few houses.', set: { hour: 21 }, ease: 5, hold: 14, memos: [{ at: 'windows', title: 'Dark windows', text: 'In the chart: the gap below what the town needs.' }] },
      { title: 'Lift water while there is plenty', text: 'One way out is a lake on a mountain. While there is too much electricity, a machine in the rock pumps water up from the lower lake. The electricity is gone, but the water now lies 400 metres higher.', view: 'lake', set: { mode: 'lake', way: 'pump', full: 15, high: 400 }, ease: 0, hold: 15, memos: [{ at: 'machine', title: 'The pump', text: 'It takes electricity from the line.' }, { at: 'upper', title: 'Slowly filling', text: 'One bathtub of water up here can run a lamp for a day.' }] },
      { title: 'Let it fall when you need it', text: 'In the evening the valves open. The water rushes down, and the same machine turns the other way and makes electricity. It can start within a minute. Of 100 parts of energy put in, about 80 come back.', set: { way: 'run', full: 90 }, ease: 0, hold: 14, memos: [{ at: 'machine', title: 'Now a turbine', text: 'The yellow dots show which way the electricity goes.' }] },
      { title: 'The lights stay on', text: 'Back in the town. Now it has more panels, two more turbines and a store of batteries. It is nine in the evening again. What was saved at noon and what the wind gives are enough together.', view: 'town', set: { mode: 'town', hour: 21, panels: 60, mills: 4, store: 120 }, ease: 0, hold: 14, memos: [{ at: 'batteries', title: 'The store', text: 'The green bars get shorter through the night.' }, { at: 'mill', title: 'Wind helps', text: 'It often blows when the Sun does not shine.' }] },
      { title: 'A night is easy, a winter is hard', text: 'Let a whole day pass. Now the store is never empty. But some weeks are dark and calm. For those, countries need long power lines, large lakes, other power stations, or fuel made with spare electricity.', act: 'day', hold: 17, memos: [{ at: 'batteries', title: 'Hours, not months', text: 'Batteries of today are made to cover a few hours.' }] },
    ],
    sources: [
      { title: 'A Review of Pumped Hydro Storage Systems', by: 'N. C. Papadakis et al.', year: 2023, url: 'https://doi.org/10.3390/en16114516' },
      { title: '100% renewable energy with pumped-hydro-energy storage in Nepal', by: 'S. P. Lohani, A. Blakers', year: 2021, url: 'https://doi.org/10.1093/ce/zkab011' },
      { title: 'Pumped Storage Hydropower', by: 'International Hydropower Association', url: 'https://www.hydropower.org/factsheets/pumped-storage' },
      { title: 'Renewable Energy and Energy Storage Systems', by: 'E. T. Sayed et al.', year: 2023, url: 'https://doi.org/10.3390/en16031415' },
    ],
  },
];
