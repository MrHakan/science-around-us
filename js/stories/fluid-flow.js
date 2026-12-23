export default [
  {
    slug: 'why-does-a-thumb-make-the-hose-squirt',
    q: 'Why does your thumb make the garden hose squirt farther?',
    path: ['fluid-flow', 'pressure-buoyancy', 'energy'],
    answer: 'Water rubs against the long wall of the hose and loses most of its pressure on the way. Your thumb lets less water through. It flows more slowly in the hose, loses less, and the pressure behind your thumb climbs. This pressure shoots the water out of the small gap much faster.',
    steps: [
      { title: 'Open hose, weak jet', text: 'The tap is fully open, but the water falls at your feet. The flowers stay dry. The tap pushes hard enough. Somewhere on the way the push gets lost.', view: 'hose', set: { mode: 'hose', open: 100, hose: 15 }, act: 'again', hold: 11, memos: [{ at: 'jet', title: 'Two metres per second', text: 'Hardly faster than you walk.' }] },
      { title: 'Lost in the hose', text: 'In a hose 15 metres long the water rubs against the wall all the way. The faster it flows, the more it loses. Of the pressure at the tap, almost nothing is left at the end.', view: 'thumb', hold: 11, memos: [{ at: 'inside', title: 'As fast as it goes', text: 'The rubbing eats up the pressure.' }] },
      { title: 'The thumb goes on', text: 'Now only a quarter of the opening is free. The water in the hose slows down, rubs less, and keeps its pressure. It bursts out of the gap three times as fast as before.', view: 'thumb', set: { open: 25 }, ease: 3, hold: 12, memos: [{ at: 'nozzle', title: 'A small gap', text: 'Behind it the pressure has climbed. You feel it push against your thumb.' }] },
      { title: 'The flowers get their water', text: 'The faster jet flies almost six times as far. There is a price: each minute a little less water comes out. Your thumb adds nothing, it only shares out the pressure in another way.', view: 'hose', hold: 11, memos: [{ at: 'jet', title: 'Fast and thin', text: 'About 7 metres per second.' }] },
      { title: 'With a very short hose', text: 'Test it: cut the hose to two metres. Now much less is lost on the way, and the open end squirts almost twice as fast. The narrow tap still costs pressure. With no loss at all, the thumb would not make the water any faster.', set: { hose: 2, open: 100 }, ease: 2, hold: 12, memos: [{ at: 'tap', title: 'Close to the tap', text: 'Hardly any wall to rub against.' }] },
      { title: 'Narrow does not mean more pressure', text: 'In a pipe where equally much water must pass everywhere, the narrow part makes the water faster, and its pressure drops. The missing pressure is what speeds the water up. The tube in the middle shows it.', view: 'home', set: { mode: 'pipe', flow: 0.5, neck: 50 }, hold: 13, memos: [{ at: 'tubelow', title: 'Lower in the middle', text: 'Fast water presses less on the wall.' }, { at: 'slug', text: 'The red water stretches out in the narrow part.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 12.2: Bernoulli’s Equation', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/12-2-bernoullis-equation' },
      { title: 'College Physics 2e, section 12.4: Viscosity and Laminar Flow; Poiseuille’s Law', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/12-4-viscosity-and-laminar-flow-poiseuilles-law' },
      { title: 'Student reasoning in hydrodynamics: Bernoulli’s principle versus the continuity equation', by: 'C. Schäfle, C. Kautz', year: 2021, url: 'https://doi.org/10.1103/physrevphyseducres.17.010147' },
    ],
  },
  {
    slug: 'how-can-one-foot-stop-a-car',
    q: 'How can one foot stop a two-tonne car?',
    path: ['fluid-flow', 'levers', 'friction'],
    answer: 'The push of your foot is multiplied three times. The pedal is a long lever. A booster adds its strength. And the brake fluid carries the pressure of one small piston to much larger ones at all four wheels. There, brake pads squeeze iron discs until the car stands.',
    steps: [
      { title: 'From pedal to wheel', text: 'On the left is the brake pedal, on the right one of the four wheels, cut open. A thin pipe joins them. It is full of a special liquid, the brake fluid. The iron disc turns with the wheel.', view: 'brake', set: { mode: 'brake', foot: 0, boost: true, wide: 54, bubble: false }, act: 'again', hold: 10, memos: [{ at: 'disc', title: 'Brake disc', text: 'Stop it, and the wheel stops.' }] },
      { title: 'The foot pushes a long lever', text: 'You press with 150 newtons, the weight of a full crate of bottles. The pedal turns around its upper end. Near that end it pushes four times as hard, and the booster behind it adds more.', set: { foot: 150 }, ease: 2, hold: 10, memos: [{ at: 'pedal', title: 'Four to one', text: 'A long way at the foot, a short way at the rod.' }] },
      { title: 'The liquid passes the pressure on', text: 'The small piston presses on the brake fluid. A liquid can hardly be squeezed, so it hands the pressure on to every corner, undiminished. In the pipe there are now more than 50 bar, as deep in the sea.', view: 'brake', hold: 11, memos: [{ at: 'master', title: 'Small piston', text: 'Two centimetres wide.' }, { at: 'oil', title: 'Same pressure everywhere', text: 'As 550 metres under water.' }] },
      { title: 'The same pressure on more area', text: 'The pistons at the wheel are wider and have six times the area. The same pressure pushes six times as hard there. Each pad now presses with the weight of a car. The price: the big pistons move only a hair’s breadth.', view: 'pads', hold: 12, memos: [{ at: 'caliper', title: 'Two big pistons', text: 'They squeeze the disc from both sides.' }] },
      { title: 'Standing in under four seconds', text: 'All four wheels brake at once, and the tyres pass the force to the road. The car drops from 100 to zero. Its energy of motion does not vanish. The rubbing pads turn it into heat, most of it in the iron discs.', view: 'brake', set: { foot: 200 }, act: 'again', speed: 0.38, hold: 11, memos: [{ at: 'disc', title: 'Hot iron', text: 'One stop warms the discs by some 60 degrees. On a long road downhill they can glow.' }] },
      { title: 'An air bubble spoils it all', text: 'Air can be squeezed. With a bubble in the pipe, the foot only presses the bubble together. The pedal sinks to the floor, and almost no pressure arrives. So a soft brake pedal means: garage, today.', set: { bubble: true, foot: 150 }, act: 'again', hold: 12, memos: [{ at: 'air', title: 'Bubble', text: 'It swallows the movement of the pedal.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 11.5: Pascal’s Principle', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/11-5-pascals-principle' },
      { title: 'The brake pedal force capability of adult females', by: 'R. W. Radlinski', year: 1970, url: 'https://doi.org/10.6028/nbs.tn.557' },
      { title: 'Validation of Hydraulic brakes for Electric Vehicles', by: 'V. Flores Sánchez et al.', year: 2019, url: 'https://doi.org/10.22161/ijaems.5.3.9' },
    ],
  },
  {
    slug: 'why-is-honey-so-slow',
    q: 'Why does honey pour so slowly?',
    path: ['fluid-flow', 'atoms', 'solubility'],
    answer: 'When a liquid flows, its layers slide past each other. In honey they cling together, because its many sugar molecules hold on to one another and to the little water between them. That makes it some ten thousand times as sticky as water. Warmth shakes the molecules loose, and honey runs.',
    steps: [
      { title: 'A race through two funnels', text: 'Two equal funnels, each with half a glass of liquid. The water is gone in about two seconds. The honey has only just begun.', view: 'honey', set: { mode: 'honey', warm: 20, look: 'honey' }, act: 'again', hold: 9, memos: [{ at: 'waterfall', title: 'Water', text: 'Already through.' }, { at: 'honeyfall', title: 'Honey', text: 'A thin thread. This will take about two minutes.' }] },
      { title: 'Flowing means sliding', text: 'Look into the neck of the water funnel. The layer at the glass sticks to it and stands still. Each layer farther in slides a bit faster. The arrows show how far each one gets.', view: 'layers', set: { look: 'water' }, act: 'again', hold: 12, memos: [{ at: 'wall', title: 'Stuck to the glass', text: 'This is true for every liquid.' }, { at: 'molecule', title: 'Small molecules', text: 'They slip past each other easily.' }] },
      { title: 'Honey holds hands', text: 'Honey is about four fifths sugar and one fifth water. Sugar molecules are big and knobbly, with many places that cling to others. The white lines show such links. For every step they must let go and grab again.', set: { look: 'honey' }, hold: 13, memos: [{ at: 'molecule', title: 'Sugar', text: 'Each molecule can hold on to many others at once.' }] },
      { title: 'Into warm water with the jar', text: 'At 40 degrees the molecules jiggle harder, and the links break more often. Honey is now ten times runnier than at 20 degrees. The same funnel is empty in about ten seconds.', view: 'honey', set: { warm: 40 }, ease: 1, act: 'again', hold: 12, memos: [{ at: 'honeyfall', title: 'Runny', text: 'Too much heat spoils the taste, so 40 degrees is enough.' }] },
      { title: 'From the fridge', text: 'At 5 degrees it is seven times stickier than at 20. You can turn the jar upside down and wait. Lava, ketchup and motor oil show how different liquids can be: some are a million times stickier than others.', set: { warm: 5 }, ease: 1, act: 'again', hold: 11, memos: [{ at: 'honeyfall', title: 'Almost solid', text: 'In the graph, each line upwards means ten times stickier.' }] },
    ],
    sources: [
      { title: 'Effect of Temperature on the Viscosity of Honey', by: 'D. Gómez-Díaz et al.', year: 2009, url: 'https://doi.org/10.1080/10942910701813925' },
      { title: 'Analytical Rheology of Honey: A State-of-the-Art Review', by: 'C. Faustino, L. Pinheiro', year: 2021, url: 'https://doi.org/10.3390/foods10081709' },
      { title: 'College Physics 2e, section 12.4: Viscosity and Laminar Flow; Poiseuille’s Law', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/12-4-viscosity-and-laminar-flow-poiseuilles-law' },
    ],
  },
];
