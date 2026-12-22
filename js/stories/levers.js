export default [
  {
    slug: 'why-is-a-door-handle-far-from-the-hinge',
    q: 'Why is a door handle far from the hinge?',
    path: ['levers', 'forces-motion'],
    answer: 'What turns a door is your push multiplied by its distance from the hinge. Far out, a light push is enough. Close to the hinge you would have to push many times harder. In return, your hand travels a longer way at the handle.',
    steps: [
      { title: 'Push at the handle', text: 'This door has a spring that wants to keep it shut. The visitor pushes at the handle, 80 centimetres from the hinge, about as hard as you would push to hold up a 3 kilogram bag. It opens.', view: 'door', set: { mode: 'door', reach: 80, push: 30 }, act: 'open', hold: 11, memos: [{ at: 'hinge', title: 'The hinge', text: 'The door can only turn around this line.' }, { at: 'hand', text: 'A light push of 30 newtons.' }] },
      { title: 'Now push near the hinge', text: 'The same visitor gives the same push, but only 10 centimetres from the hinge. Nothing happens. Pushing equally hard is not enough. It also matters where you push.', view: 'hinge', set: { reach: 10 }, act: 'open', hold: 10, memos: [{ at: 'hand', title: 'Same push, no result', text: 'Only one eighth of the distance.' }] },
      { title: 'Push times distance', text: 'The blue column shows the turning effect: the push multiplied by the distance. It has to rise above the red mark to beat the spring. Halfway across the door, 30 newtons do not quite reach it.', view: 'door', set: { reach: 40 }, act: 'open', hold: 11, memos: [{ at: 'closer', title: 'The spring pushes back', text: 'With a turning effect of 18 newton-metres.' }] },
      { title: 'You can force it', text: 'At 10 centimetres, the visitor has to push with more than 180 newtons. That is like holding up an 18 kilogram suitcase, only to open a door.', view: 'hinge', set: { reach: 10, push: 200 }, act: 'open', hold: 11, memos: [{ at: 'hand', title: 'Now it moves', text: 'With almost seven times the push.' }] },
      { title: 'What you pay for a light push', text: 'Look at the blue line on the floor. At the handle, your hand goes more than a metre to open the door. Near the hinge it goes only about 15 centimetres. A light push over a long way does the same job as a hard push over a short way.', view: 'door', set: { reach: 80, push: 30 }, act: 'open', hold: 12, memos: [{ at: 'path', title: 'The way of your hand', text: 'Less force, more distance. You never get both for free.' }] },
      { title: 'The same rule on a seesaw', text: 'A child of 20 kilograms sits 3 metres from the middle. A parent of 60 kilograms sits 1 metre away. A third of the weight, three times the distance: they balance.', view: 'home', set: { mode: 'seesaw', ma: 20, da: 3, mb: 60, db: 1 }, hold: 11, memos: [{ at: 'left', text: 'Light, but far out.' }, { at: 'right', text: 'Heavy, but close in.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 9.5: Simple Machines', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/9-5-simple-machines' },
      { title: 'University Physics Volume 1, section 10.6: Torque', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/10-6-torque' },
    ],
  },
  {
    slug: 'how-could-you-lift-a-car-with-one-hand',
    q: 'How can a jack or a long bar lift a car by hand?',
    path: ['levers', 'energy'],
    answer: 'Both trade distance for force. Your hand moves a long way with a gentle push while the car rises only a little, with a great force. A long bar does it by its two unequal ends, a jack by the gentle slope of its screw.',
    steps: [
      { title: 'Too heavy for almost anyone', text: 'To lift the front of this small car by its bumper you need about 3,600 newtons. That is like lifting five grown-ups at once. Your arms cannot do it, but a tool can.', view: 'nose', set: { mode: 'car', tool: 'bar', arm: 0.5 }, hold: 9, memos: [{ at: 'bumper', title: 'About 3,600 newtons', text: 'The back wheels carry the rest of the car.' }] },
      { title: 'A short bar is not enough', text: 'A steel bar rests on a wooden block close to the car. With only half a metre of bar, you would still need 1,440 newtons. That is more than you weigh. You could hang on it and nothing would move.', act: 'lift', hold: 10, memos: [{ at: 'block', title: 'The pivot', text: 'Twenty centimetres from the car.' }, { at: 'grip', text: 'Two and a half times farther out. Not enough yet.' }] },
      { title: 'Take a longer bar', text: 'Now your end is 3 metres long and the car’s end is 20 centimetres. That is 15 times as long, so you need only a fifteenth of the force: 240 newtons. The car rises.', view: 'car', set: { arm: 3 }, act: 'lift', hold: 11, memos: [{ at: 'grip', title: 'Only 240 newtons', text: 'Like holding up a 24 kilogram bag.' }] },
      { title: 'The price is distance', text: 'Your hands went down by more than a metre. The car went up by about 7 centimetres, one fifteenth of that. A lever gives you force, but it takes distance.', act: 'lift', hold: 10, memos: [{ at: 'barend', text: 'More than a metre here…' }, { at: 'bumper', text: '…and only 7 centimetres here.' }] },
      { title: 'A jack does it in small bites', text: 'This jack is a screw. A screw is a long, gentle slope wound around a rod. In one turn your hand goes round a circle of 1.26 metres, and the car climbs one thread: 4 millimetres.', view: 'jack', set: { tool: 'jack' }, act: 'turn', hold: 13, memos: [{ at: 'thread', title: 'A slope, wound up', text: 'The car is pushed up this ramp, a little with every turn.' }] },
      { title: 'A light push, twenty turns', text: 'About 40 newtons on the handle will do. Without rubbing in the thread it would be only 12. But that rubbing is useful: it stops the screw from turning back. Still, never crawl under a car that stands only on a jack.', act: 'turn', hold: 14, memos: [{ at: 'handle', title: 'One hand is enough', text: 'It needs 20 turns, 25 metres of hand travel, for 8 centimetres.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 9.5: Simple Machines', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/9-5-simple-machines' },
      { title: 'University Physics Volume 1, section 12.1: Conditions for Static Equilibrium', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/12-1-conditions-for-static-equilibrium' },
    ],
  },
];
