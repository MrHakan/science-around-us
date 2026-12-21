export default [
  {
    slug: 'why-cant-a-roller-coaster-climb-higher-than-it-started',
    q: 'Why can’t a roller coaster climb higher than it started?',
    path: ['energy', 'gravity', 'friction'],
    answer: 'At the top of the first hill, the train has all the energy it will ever get. On the way it only swaps height for speed and back again. Friction takes a share and turns it into heat, so every later hill must be lower.',
    steps: [
      { title: 'One big gift at the start', text: 'A motor has pulled the train up to 30 metres. That took energy, and the train now carries it as height. The glass column on the right shows it in blue. From here on, nobody pushes.', view: 'home', set: { mode: 'coaster', start: 30, hill: 24, rub: 0.03, mass: 1000 }, act: 'go', speed: 0.06, hold: 10, memos: [{ at: 'starttop', title: 'All the energy it will get', text: 'About 300 kilojoules for a train of one tonne.' }, { at: 'column', text: 'Full to the top. Watch the colours, not the level.' }] },
      { title: 'Down: height becomes speed', text: 'Gravity pulls the train down the slope. The blue part of the column shrinks, and the yellow part, the energy of motion, grows by the same amount. At the bottom the train does about 80 kilometres per hour.', act: 'go', speed: 0.26, hold: 11, memos: [{ at: 'train', text: 'Lower, but faster.' }, { at: 'motion', text: 'Energy of motion.' }] },
      { title: 'Up: speed becomes height', text: 'Now it goes the other way. The train climbs and gets slower, because motion turns back into height. The second hill is lower than the first, so a little speed is left at the top.', view: 'hill', act: 'go', speed: 0.5, hold: 11, memos: [{ at: 'second', title: 'Over the top', text: 'What is left of the motion carries it across.' }] },
      { title: 'Friction takes its share', text: 'Wheels, bearings and air rub against the moving train. This makes heat, shown in red, and heat cannot lift the train again. The blue line shows how high the train could still climb. It sinks all the time.', view: 'home', set: { rub: 0.08 }, act: 'go', speed: 0.85, hold: 12, memos: [{ at: 'level', title: 'Still possible', text: 'No hill may reach above this line.' }, { at: 'heat', text: 'Heat from rubbing.' }] },
      { title: 'A hill that is too high', text: 'Here the second hill is 34 metres high, four metres higher than the start. The train slows down, stops before the top and rolls back. No trick with the shape of the track can change that.', set: { hill: 34, rub: 0.03 }, act: 'go', speed: 0.55, hold: 11, memos: [{ at: 'second', title: 'Out of reach', text: 'It would need energy that nobody gave it.' }] },
      { title: 'Nothing is lost, but it is spent', text: 'The train rolls back and forth in the valley until it stands still. The column is as full as at the start, only now it is all heat and a bit of height. Heavy or light, a train cannot get around this.', set: { rub: 0.1, hill: 34 }, act: 'go', speed: 2.6, hold: 15, memos: [{ at: 'heat', title: 'Warm wheels and rails', text: 'The energy is still there, spread out where it is no use.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 1, section 8.3: Conservation of Energy', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/8-3-conservation-of-energy' },
      { title: 'Student investigations of the forces in a roller coaster loop', by: 'A.-M. Pendrill', year: 2013, url: 'https://doi.org/10.1088/0143-0807/34/6/1379' },
      { title: 'Students making sense of motion in a vertical roller coaster loop', by: 'A.-M. Pendrill et al.', year: 2019, url: 'https://doi.org/10.1088/1361-6552/ab3f18' },
    ],
  },
  {
    slug: 'why-does-a-ball-stop-bouncing',
    q: 'Why does a ball stop bouncing?',
    path: ['energy', 'heat', 'collisions'],
    answer: 'At every bounce the ball is squashed and springs back, but not all of its energy returns to motion. Some stays inside as jiggling of its tiniest parts, which is heat. So each bounce is lower, until all the energy has become heat.',
    steps: [
      { title: 'Each bounce is lower', text: 'A tennis ball drops from 2.5 metres and rises to 1.36 metres, then to 74 centimetres, then to 40. It always comes back to a bit more than half of its last height.', view: 'bounce', set: { mode: 'bounce', ball: 'tennis', height: 2.5 }, act: 'drop', speed: 0.36, hold: 11, memos: [{ at: 'peak', title: 'After the first bounce', text: 'About 55 percent of the drop height.' }] },
      { title: 'Look inside a ball', text: 'Now we slow everything down and cut the ball open. While it falls, all its tiny parts move down together, side by side. This orderly motion is what we call speed.', view: 'inside', set: { mode: 'inside' }, act: 'drop', speed: 0.12, hold: 10, memos: [{ at: 'beads', title: 'All in step', text: 'Every part moves the same way.' }] },
      { title: 'It lands and is squashed', text: 'The floor stops the lowest parts first, and the rest crowd in from above. The ball becomes flat like a pressed spring. For a real tennis ball this takes only about five thousandths of a second.', act: 'drop', speed: 0.21, hold: 11, memos: [{ at: 'contact', title: 'Squashed', text: 'Now the motion is stored like in a spring.' }] },
      { title: 'It springs back, but not fully', text: 'The ball jumps up again. But the squeezing has bent and rubbed its parts against each other, and now they jiggle in all directions. That jiggling is heat. It cannot help to lift the ball.', act: 'drop', speed: 0.33, hold: 11, memos: [{ at: 'beads', title: 'Out of step', text: 'More jiggling means a warmer ball.' }, { at: 'heat', text: 'This part never comes back.' }] },
      { title: 'Good bouncers and bad ones', text: 'A lump of clay squashes and stays flat. All its motion turns into heat in a single hit. A good bouncy ball loses only about a fifth of its energy each time, so it hops for much longer.', view: 'bounce', set: { mode: 'bounce', ball: 'clay' }, act: 'drop', speed: 0.5, hold: 10, memos: [{ at: 'ball', title: 'Splat', text: 'No spring in it at all.' }] },
      { title: 'Where did it all go?', text: 'The bouncy ball comes to rest in the end too. The column is full of red: ball and floor are now a little warmer, by about a hundredth of a degree. You could never feel it, but nothing is missing.', set: { ball: 'super' }, act: 'drop', speed: 1.75, hold: 12, memos: [{ at: 'heat', title: 'All heat now', text: 'The same amount of energy as at the start.' }] },
    ],
    sources: [
      { title: 'Behaviour of a bouncing ball', by: 'R. Cross', year: 2015, url: 'https://doi.org/10.1088/0031-9120/50/3/335' },
      { title: 'Distinguishing energy conservation from mechanical energy conservation using a bouncing ball: undergraduate laboratory experiment', by: 'D. Horvat, R. Petkovšek', year: 2026, url: 'https://doi.org/10.1088/1361-6552/ae7889' },
      { title: 'University Physics Volume 1, section 8.3: Conservation of Energy', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/8-3-conservation-of-energy' },
    ],
  },
];
