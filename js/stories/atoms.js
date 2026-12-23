export default [
  {
    slug: 'why-can-you-smell-dinner-from-the-next-room',
    q: 'Why can you smell dinner from the next room?',
    path: ['atoms', 'membranes', 'vision'],
    answer: 'Hot food sends off tiny molecules. Air molecules knock them about in every direction, billions of times a second, and that endless jostling slowly carries some of them through the door to your nose.',
    steps: [
      { title: 'Dinner lets go of molecules', text: 'Food on the stove gives off smell molecules. They are far too small to see. Here they are orange, and the air molecules are pale.', view: 'rooms', set: { mode: 'smell', door: false }, act: 'reset', memos: [{ at: 'cook', title: 'Smell molecules', text: 'Heat shakes them loose from the food.' }] },
      { title: 'They get knocked around', text: 'Nobody steers them. Each one flies straight until it hits something, then sets off in a new direction. The orange cloud spreads out all by itself.', memos: [{ at: 'atom', title: 'A zigzag path', text: 'Real molecules bump into others billions of times a second.' }] },
      { title: 'Open the door', text: 'A few of them happen to wander through the opening. Nothing pulls them in. There are more of them on this side, so more cross that way than come back.', set: { door: true }, memos: [{ at: 'door', text: 'More orange on the left, so more cross to the right.' }] },
      { title: 'Some reach your nose', text: 'You notice dinner once enough molecules land on the sensors high up in your nose. In a real house, draughts help a great deal: moving air carries smells much faster than jostling alone.', view: 'nose', hold: 13, memos: [{ at: 'nose', title: 'Contact', text: 'To smell something, bits of it must touch you.' }] },
    ],
    sources: [
      { title: 'Olfactory navigation and the receptor nonlinearity', by: 'J. D. Victor et al.', year: 2019, url: 'https://doi.org/10.1523/JNEUROSCI.2512-18.2019' },
      { title: 'Chemistry 2e, section 9.4: Effusion and Diffusion of Gases', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/9-4-effusion-and-diffusion-of-gases' },
    ],
  },
  {
    slug: 'why-does-a-bicycle-pump-get-hot',
    q: 'Why does a bicycle pump get hot?',
    path: ['atoms', 'energy', 'engines'],
    answer: 'When you push the handle, the moving piston hits the air molecules and sends them off faster. Faster molecules mean hotter air. The work of your arm has turned into heat.',
    steps: [
      { title: 'Air is flying molecules', text: 'Inside the pump, air molecules race about and bounce off the walls. How fast they move on average is what a thermometer measures.', view: 'pump', set: { mode: 'pump', squeeze: 0 }, act: 'reset', memos: [{ at: 'gas', title: 'Air at room temperature', text: 'Molecules at roughly 500 metres per second.' }] },
      { title: 'Push the handle', text: 'The piston is now moving towards the molecules. Like a ball off a swinging bat, each one leaves faster than it arrived.', view: 'piston', set: { squeeze: 1 }, ease: 2.2, speed: 0.8, memos: [{ at: 'handle', title: 'Your arm does work', text: 'Pushing hard over a distance puts energy into the air.' }] },
      { title: 'Faster means hotter', text: 'All the molecules share the extra speed, so the whole gas is hotter. Squeeze it quickly to a third of its space and the air can pass 100 °C.', view: 'pump', speed: 0.35, memos: [{ at: 'gas', title: 'Hot air', text: 'Same molecules, less room, more speed.' }] },
      { title: 'Then the heat leaks away', text: 'The hot air warms the metal pump, and that is what your hand feels. Wait a little and it cools back down to room temperature.', hold: 11, memos: [{ at: 'box', text: 'Heat passes through the wall to your hand.' }] },
      { title: 'Let go', text: 'It works backwards too. When a gas pushes the piston out, its molecules bounce off more slowly and the gas cools. Air that rises high into the sky cools in the same way, and that is how most clouds form.', set: { squeeze: 0.05 }, ease: 2, memos: [{ at: 'handle', text: 'The gas now does the work, and pays for it with heat.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 2, section 3.6: Adiabatic Processes for an Ideal Gas', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/3-6-adiabatic-processes-for-an-ideal-gas' },
      { title: 'Cloud Development', by: 'US National Weather Service', url: 'https://www.weather.gov/source/zhu/ZHU_Training_Page/clouds/cloud_development/clouds.htm' },
      { title: 'The Feynman Lectures on Physics, Vol. I, ch. 1: Atoms in Motion', by: 'R. P. Feynman', url: 'https://www.feynmanlectures.caltech.edu/I_01.html' },
    ],
  },
];
