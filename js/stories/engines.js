export default [
  {
    slug: 'how-does-a-fridge-make-cold',
    q: 'How does a fridge make cold?',
    path: ['engines', 'phase-changes', 'heat'],
    answer: 'A fridge does not make cold. It carries heat from the inside to the outside. A liquid boils in a cold pipe inside and soaks up heat. A compressor squeezes the vapour until it is hot, and at the back of the fridge it gives the heat to the kitchen.',
    steps: [
      { title: 'Warm food in a warm fridge', text: 'This fridge has just been filled and switched on. A closed loop of pipe runs from the back wall of the cabinet to a black pump, then through a grid and back. The grid belongs behind the fridge. We have moved it to the side.', view: 'fridge', set: { mode: 'fridge', comp: true, door: false }, act: 'warm', memos: [{ at: 'food', title: 'Too much heat', text: 'To cool the food, its heat has to go somewhere else.' }] },
      { title: 'Boiling at twenty below zero', text: 'The pipe in the back wall holds a special liquid. At the low pressure in there it boils at about −20 °C. Boiling takes heat, just as it does in a kettle. Here the heat comes from the air and the food.', view: 'inside', hold: 13, memos: [{ at: 'coldCoil', title: 'Liquid turns into gas', text: 'On its way down there are fewer and fewer close-packed balls.' }] },
      { title: 'Squeeze it, and it gets hot', text: 'The compressor sucks in the cold gas and squeezes it. Gas that is squeezed gets hot, as you can feel on a bicycle pump. Now it is at about 60 °C, much warmer than the kitchen.', view: 'outside', act: 'warm', hold: 12, memos: [{ at: 'compressor', title: 'The hum you hear', text: 'This is the only part that needs much electricity.' }] },
      { title: 'The heat leaves', text: 'Heat always flows from warm to cool. So the hot gas gives its heat to the kitchen air, cools down and turns back into a liquid. Hold your hand behind a running fridge and you can feel it.', act: 'warm', hold: 11, memos: [{ at: 'hotCoil', title: 'Gas turns into liquid', text: 'The balls crowd together again.' }] },
      { title: 'A narrow gap closes the circle', text: 'Now the liquid is pressed through a very thin tube. Behind it the pressure is low. Part of the liquid boils at once, the rest cools to −20 °C, and the round starts again.', view: 'valve', hold: 11, memos: [{ at: 'narrow', title: 'The narrow tube', text: 'High pressure on one side, low pressure on the other.' }] },
      { title: 'Can an open fridge cool the kitchen?', text: 'No, it warms it. The grid gives off all the heat taken from inside, plus the electricity used by the compressor. Watch the two curves: the inside stays warm and the kitchen gets warmer.', view: 'fridge', set: { door: true }, act: 'warm', hold: 16, memos: [{ at: 'kitchen', title: '208 watts out', text: '128 watts from inside and 80 watts of electricity.' }] },
    ],
    sources: [
      { title: 'University Physics Vol. 2, section 4.3: Refrigerators and Heat Pumps', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/4-3-refrigerators-and-heat-pumps' },
      { title: 'Exploring the influence of air fractions on the performance of a vapor compression refrigeration system: an energy, exergy, and environmental analysis', by: 'H. M. Ali et al.', year: 2025, url: 'https://doi.org/10.1007/s44189-025-00079-x' },
    ],
  },
  {
    slug: 'how-does-a-car-engine-work',
    q: 'How does an engine turn fuel into motion?',
    path: ['engines', 'reaction-energy', 'energy'],
    answer: 'A petrol engine burns a little fuel inside a closed cylinder. The gas gets very hot, its pressure shoots up, and it pushes a piston down. A crank turns this push into rotation. Most of the fuel’s energy still leaves as heat, through the exhaust and the radiator.',
    steps: [
      { title: 'One cylinder, cut open', text: 'A car engine usually has three or four cylinders like this one. A piston slides up and down in it. A rod links the piston to a crank, which turns. We run it more than a hundred times slower than on the motorway.', view: 'engine', set: { mode: 'engine', speed: 0.35, ratio: 10, spark: true }, act: 'again', memos: [{ at: 'piston', title: 'Piston', text: 'It moves up and down in the cylinder.' }, { at: 'crank', title: 'Crank', text: 'It makes the up and down go round.' }] },
      { title: 'First stroke: suck in', text: 'Now in very slow motion. The piston goes down, and the valve on the left opens. Air streams in with a fine mist of petrol, the green balls.', view: 'chamber', set: { speed: 0.02 }, act: 'suck', hold: 12, memos: [{ at: 'intake', title: 'Intake', text: 'The valve opens like a small mushroom pushed down from above.' }] },
      { title: 'Second stroke: squeeze', text: 'Both valves are shut. The piston comes up and squeezes everything into a tenth of the room. The gas gets hot from this alone, about 400 °C.', set: { speed: 0.03 }, act: 'squeeze', hold: 12, memos: [{ at: 'gas', title: 'Tightly packed', text: 'Squeezed gas gives a much stronger push when it burns.' }] },
      { title: 'Third stroke: spark and push', text: 'The spark plug lights the mixture. Within a few thousandths of a second the gas is at more than 2000 °C. Hot molecules hit the piston much harder than before and drive it down.', act: 'bang', set: { speed: 0.018 }, hold: 13, memos: [{ at: 'plug', title: 'Spark plug', text: 'One spark for every two turns of the crank.' }, { at: 'gas', title: 'Up to 50 times air pressure', text: 'This is the only one of the four strokes that drives the car.' }] },
      { title: 'Fourth stroke: blow out', text: 'The valve on the right opens and the piston pushes the used gas into the exhaust. Then everything starts anew. A heavy wheel on the crank carries the piston through the three strokes that give no push.', view: 'engine', set: { speed: 0.022 }, act: 'blow', hold: 13, memos: [{ at: 'wheel', title: 'Flywheel', text: 'Once it turns, it keeps going.' }, { at: 'exhaust', title: 'Still very hot', text: 'A large part of the energy leaves here.' }] },
      { title: 'Why the squeeze matters', text: 'With a weak squeeze the hot gas cannot expand as much, and more heat is wasted. The area inside the loop is the work done in one cycle, and it shrinks. A strong squeeze is better, but if it is too strong, petrol catches fire before the spark. This is called knocking.', set: { ratio: 5, speed: 0.35 }, act: 'again', ease: 4, hold: 14, memos: [{ at: 'gas', title: 'Squeezed to a fifth', text: 'Before, it was a tenth.' }] },
    ],
    sources: [
      { title: 'University Physics Vol. 2, section 4.2: Heat Engines', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/4-2-heat-engines' },
      { title: 'Internal Combustion Engine Basics', by: 'US Department of Energy', url: 'https://www.energy.gov/cmei/vehicles/articles/internal-combustion-engine-basics' },
      { title: 'Knocking combustion in spark-ignition engines', by: 'Z. Wang et al.', year: 2017, url: 'https://doi.org/10.1016/j.pecs.2017.03.004' },
    ],
  },
  {
    slug: 'how-can-a-heat-pump-beat-a-heater',
    q: 'How can a heat pump give more heat than the electricity it uses?',
    path: ['engines', 'heat', 'home-electricity'],
    answer: 'A heat pump does not make its heat out of electricity. It uses the electricity to move heat from the outdoor air into the house, like a fridge turned inside out. For each unit of electricity it brings in one to four more units from outside. No energy comes from nothing.',
    steps: [
      { title: 'Two houses, one hour', text: 'Both houses use the same electricity: one kilowatt-hour, drawn as a yellow cube. The heater on the left turns it into exactly one cube of heat. The heat pump on the right delivers more than three.', view: 'pump', set: { mode: 'pump', out: 5, flow: 45 }, act: 'again', memos: [{ at: 'onePile', title: 'One in, one out', text: 'No electric heater can do better.' }, { at: 'pile', title: 'One yellow, the rest orange', text: 'Orange is heat from outside.' }] },
      { title: 'There is heat in cold air', text: 'Air at 5 °C feels cold to you, but its molecules still race about. It is 278 degrees above the coldest possible temperature. So there is plenty of heat outside. It just never flows into a warmer house by itself.', view: 'unit', hold: 13, memos: [{ at: 'air', title: 'Heat from the air', text: 'Only a few degrees are taken from it.' }] },
      { title: 'A fridge turned inside out', text: 'In the outdoor unit a liquid boils in a pipe that is even colder than the air, so heat flows into it. A compressor squeezes the vapour until it is hotter than the radiators, and there the heat comes out again.', view: 'fridge', set: { mode: 'fridge', comp: true, door: false }, act: 'warm', hold: 14, memos: [{ at: 'coldCoil', title: 'Outdoors', text: 'Think of the garden instead of the food.' }, { at: 'hotCoil', title: 'Indoors', text: 'Think of a radiator.' }] },
      { title: 'A frosty night', text: 'At −15 °C the pump has to lift the heat over a bigger step, so it needs more electricity for each cube. The pile shrinks, but it is still about twice as high as that of the heater.', view: 'pump', set: { mode: 'pump', out: -15 }, ease: 4, hold: 13, memos: [{ at: 'pile', text: 'Field tests in cold countries still find about two for one.' }] },
      { title: 'Cooler radiators help', text: 'Large radiators or floor heating keep a room warm with water at only 32 °C. The step gets smaller, and the pump delivers more heat for the same electricity.', set: { out: 5, flow: 32 }, ease: 3, hold: 12, memos: [{ at: 'pile', title: 'Almost five for one', text: 'A small step costs little work.' }] },
    ],
    sources: [
      { title: 'Coming in from the cold: Heat pump efficiency at low temperatures', by: 'D. Gibb et al.', year: 2023, url: 'https://doi.org/10.1016/j.joule.2023.08.005' },
      { title: 'Air source heat pump in-situ performance', by: 'M. Chesser et al.', year: 2021, url: 'https://doi.org/10.1016/j.enbuild.2021.111365' },
      { title: 'University Physics Vol. 2, section 4.3: Refrigerators and Heat Pumps', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/4-3-refrigerators-and-heat-pumps' },
    ],
  },
];
