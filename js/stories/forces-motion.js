export default [
  {
    slug: 'why-do-you-lurch-forward-when-a-bus-brakes',
    q: 'Why do you lurch forward when a bus brakes?',
    path: ['forces-motion', 'collisions', 'friction'],
    answer: 'Nothing pushes you forward. Your body is moving at the speed of the bus, and it keeps that speed until something slows it down. The brakes slow the bus and the floor slows your shoes, but the rest of you carries on.',
    steps: [
      { title: 'Everyone travels at 50', text: 'The bus drives at 50 kilometres per hour. So do you, and so does the suitcase. As long as the speed stays the same, you feel nothing. You could pour a cup of tea.', view: 'bus', set: { mode: 'bus', brake: 0, hold: false }, act: 'brake', speed: 0.5, hold: 10, memos: [{ at: 'luggage', title: 'Also at 50 km/h', text: 'It has the speed of the bus, although nothing pushes it.' }] },
      { title: 'The brakes only slow the bus', text: 'The driver brakes. The wheels grip the road and the bus gets slower. But nothing holds the suitcase, so it keeps its speed and rolls towards the front.', set: { brake: 3 }, act: 'brake', speed: 0.32, hold: 10, memos: [{ at: 'busbody', title: 'Slowing down', text: 'The road pushes back on the wheels.' }, { at: 'luggage', title: 'Still almost 50 km/h', text: 'In the bus it seems to shoot forward. In truth the bus falls back.' }] },
      { title: 'Your feet stop first', text: 'Your shoes grip the floor, so the floor slows your feet. Your chest and head are not held by anything. They carry on, and you tip forward over your own feet.', view: 'rider', act: 'brake', speed: 0.23, hold: 11.5, memos: [{ at: 'feet', title: 'The floor holds the feet', text: 'Grip pulls the shoes backwards.' }, { at: 'rider', title: 'The body goes on', text: 'No push from behind. It keeps the speed it had.' }] },
      { title: 'Hold on, and slow down too', text: 'To stay upright, your whole body has to slow down with the bus. That takes a backward pull, and the rail can give it. For a 70 kilogram person it is about as hard as holding up 21 kilograms.', set: { hold: true }, act: 'brake', speed: 0.45, hold: 11, memos: [{ at: 'rail', title: 'The rail pulls you back', text: 'About 210 newtons when the bus brakes at 3 m/s².' }] },
      { title: 'Emergency stop', text: 'Now the driver brakes as hard as the tyres allow. Holding on would take 490 newtons, more than many arms can manage. In a car, the seat belt does this job for you.', view: 'bus', set: { hold: false, brake: 7 }, act: 'brake', speed: 0.2, hold: 10, memos: [{ at: 'rider', title: 'No time to step', text: 'The speed difference grows faster than you can catch up.' }] },
      { title: 'Driving off, it is the other way', text: 'The bus stands, you stand. Then the floor pulls your feet forward, and your body stays behind. You tip backwards. It is the same rule: things keep the motion they have.', set: { brake: 3 }, act: 'go', speed: 0.3, hold: 11, memos: [{ at: 'rider', title: 'Left behind', text: 'The body is still at rest while the feet move off.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 1, section 5.2: Newton’s First Law', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/5-2-newtons-first-law' },
      { title: 'Human Response to Longitudinal Perturbations of Standing Passengers on Public Transport During Regular Operation', by: 'S. Krašna et al.', year: 2021, url: 'https://doi.org/10.3389/fbioe.2021.680883' },
      { title: 'Non-collision incidents on buses due to acceleration and braking manoeuvres leading to falling events among standing passengers', by: 'A. P. Silvano, M. Ohlin', year: 2019, url: 'https://doi.org/10.1016/j.jth.2019.04.006' },
    ],
  },
  {
    slug: 'how-does-a-rocket-push-in-empty-space',
    q: 'How can a rocket push itself in empty space?',
    path: ['forces-motion', 'collisions', 'gravity'],
    answer: 'A rocket does not push against air. It throws hot gas out of the back at great speed, and the gas pushes the rocket forward just as hard. It works like throwing a heavy ball away while you float.',
    steps: [
      { title: 'Nothing to push against', text: 'An astronaut floats beside a space station, out of reach. Swimming does not help, because there is no water and no air. But the astronaut holds some heavy balls.', view: 'astronaut', set: { mode: 'astronaut', ball: 5, toss: 8 }, hold: 9, memos: [{ at: 'astronaut', title: 'Floating still', text: 'Waving arms and legs only makes the body wriggle.' }] },
      { title: 'Throw one away', text: 'The hands push the ball to the left. At the same moment the ball pushes the hands to the right, just as hard. The ball flies off fast, and the heavy astronaut drifts slowly the other way. (Shown in slow motion.)', act: 'toss', speed: 0.075, hold: 12, memos: [{ at: 'ball', text: 'It is light, so it goes fast.' }, { at: 'astronaut', title: 'Heavy, so it goes slowly', text: 'About 0.4 metres per second.' }] },
      { title: 'A heavier ball, a harder throw', text: 'Twice the mass and one and a half times the speed: now a single throw gives three times as much. More mass thrown faster means a stronger push. Rocket builders want both.', set: { ball: 10, toss: 12 }, act: 'toss', speed: 0.32, hold: 11, memos: [{ at: 'astronaut', text: 'Now 1.2 metres per second.' }] },
      { title: 'Swap the balls for hot gas', text: 'Here is a rocket engine, cut open. Fuel burns and makes hot gas. Its tiny parts bang against every wall. In this closed chamber, front and back get the same push. The rocket goes nowhere.', view: 'chamber', set: { mode: 'rocket', open: false }, hold: 11, memos: [{ at: 'front', text: 'The gas pushes this wall forward…' }, { at: 'back', text: '…and this one backward, just as hard. The two cancel.' }] },
      { title: 'Open the back', text: 'Now there is a hole where the gas could push backwards. The gas shoots out, and the push on the front wall is no longer cancelled. That push drives the rocket. No air outside is needed.', view: 'rocket', set: { open: true }, act: 'fire', hold: 12, memos: [{ at: 'exhaust', title: 'Gas thrown backwards', text: 'These are the rocket’s “balls”: far too many to count, at about 3 kilometres per second.' }, { at: 'front', text: 'Nothing cancels this push now.' }] },
      { title: 'Engine off, still flying', text: 'Watch the chart. The rocket gains speed faster and faster, because it gets lighter as the fuel leaves. When the fuel is gone, the line goes flat. In empty space nothing slows the rocket, so it coasts on.', act: 'fire', hold: 19, memos: [{ at: 'exhaust', text: 'No more gas, no more push.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 1, section 9.7: Rocket Propulsion', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/9-7-rocket-propulsion' },
      { title: 'Rocket Thrust Equation', by: 'NASA Glenn Research Center', url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/rocket-thrust-equation/' },
      { title: 'University Physics Volume 1, section 5.5: Newton’s Third Law', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/5-5-newtons-third-law' },
    ],
  },
];
