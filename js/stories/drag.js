export default [
  {
    slug: 'why-do-raindrops-not-hurt',
    q: 'Raindrops fall for kilometres, so why do they not hurt?',
    path: ['drag', 'gravity', 'water-cycle'],
    answer: 'The air stops them from getting faster. The faster a drop falls, the harder the air pushes back. After a few metres the push equals the weight, and from then on the speed stays the same: about 25 kilometres per hour for an ordinary drop.',
    steps: [
      { title: 'A drop starts to fall', text: 'We fall along with a raindrop, two millimetres wide. At first only its weight pulls. It gets faster, and the air streams past it more and more quickly.', view: 'home', set: { mode: 'rain', size: 2, air: true }, act: 'go', speed: 0.06, hold: 8, memos: [{ at: 'drop', title: 'Still slow', text: 'A real one weighs about four thousandths of a gram.' }] },
      { title: 'The air pushes back', text: 'Twice the speed means four times the push. After about one second the green arrow has caught up with the red one. Now nothing makes the drop faster any more.', view: 'drop', act: 'go', speed: 0.24, hold: 9, memos: [{ at: 'under', title: 'Air piles up here', text: 'The drop has to push it out of the way.' }] },
      { title: 'The same speed all the way down', text: 'Two kilometres of falling, and the speed no longer changes. The drop reached it within the first few metres. It arrives as slowly as a bicycle rides.', view: 'home', act: 'go', speed: 1, hold: 11, memos: [{ at: 'drop', title: '6.5 metres per second', text: 'This is its final speed. The curve in the graph has gone flat.' }] },
      { title: 'A soft landing', text: 'Here comes a fingertip, drawn to the same scale. The drop bursts on it. You feel a light tap, with the energy of a grain of rice dropped from 40 centimetres.', view: 'finger', act: 'land', speed: 1, hold: 9, memos: [{ at: 'fingertip', title: 'Fingertip', text: 'About seven drops wide.' }] },
      { title: 'Rain without air', text: 'Now we take the air away. Nothing holds the drop back, and it gets faster all the way. After two kilometres it would hit at 700 kilometres per hour, with 900 times the energy.', set: { air: false }, act: 'land', speed: 0.55, hold: 10, memos: [{ at: 'splash', title: 'A tiny bullet', text: 'An umbrella would not last long.' }] },
      { title: 'Why there are no giant drops', text: 'Bigger drops fall faster, but the air also presses them flat. Beyond five or six millimetres it blows them up like a bag and tears them to pieces. So rain has a built-in speed limit of about 35 kilometres per hour.', view: 'drop', set: { air: true, size: 5.5 }, ease: 0.4, act: 'go', speed: 1, hold: 12, memos: [{ at: 'under', title: 'Pressed flat', text: 'Like the top half of a bun, and never like a tear.' }] },
    ],
    sources: [
      { title: 'The Terminal Velocity of Fall for Water Droplets in Stagnant Air', by: 'R. Gunn, G. D. Kinzer', year: 1949, url: 'https://doi.org/10.1175/1520-0469(1949)006<0243:ttvoff>2.0.co;2' },
      { title: 'Raindrop fall velocities from an optical array probe and 2-D video disdrometer', by: 'V. Bringi et al.', year: 2018, url: 'https://doi.org/10.5194/amt-11-1377-2018' },
      { title: 'Single-drop fragmentation determines size distribution of raindrops', by: 'E. Villermaux, B. Bossa', year: 2009, url: 'https://doi.org/10.1038/nphys1340' },
    ],
  },
  {
    slug: 'how-does-a-parachute-slow-you-down',
    q: 'How does a parachute slow you down?',
    path: ['drag', 'forces-motion', 'flight'],
    answer: 'A big canopy has to push a lot of air aside. While you are fast, the air pushes back much harder than your weight, and you slow down. As you get slower the push shrinks, until both are equal again, now at a speed that your legs can take.',
    steps: [
      { title: 'Free fall', text: 'A skydiver lies flat on the air. The fall gets faster for about 12 seconds. Then the push of the air has grown as large as the weight, and the speed stays near 200 kilometres per hour.', view: 'diver', set: { mode: 'chute', pose: 'flat', canopy: 8.5, kilos: 90 }, act: 'go', speed: 0.75, hold: 10, memos: [{ at: 'jumper', title: 'Arms and legs out', text: 'The more air is caught, the slower the fall.' }] },
      { title: 'Head first', text: 'Narrow like an arrow, the same person needs much more speed before the air pushes hard enough. The balance now lies near 290 kilometres per hour.', set: { pose: 'dive' }, ease: 0, act: 'go', speed: 1.3, hold: 10, memos: [{ at: 'jumper', title: 'Less air in the way', text: 'About half as much as lying flat.' }] },
      { title: 'The parachute opens', text: 'A canopy more than eight metres wide unfolds. At this speed the air pushes against it with several times the weight. The green arrow is far longer than the red one, and the fall slows down.', view: 'chute', set: { pose: 'flat' }, ease: 0, act: 'open', speed: 0.075, hold: 10, memos: [{ at: 'canopy', title: 'It opens step by step', text: 'If it opened all at once, the jerk would be dangerous.' }] },
      { title: 'A new balance', text: 'The slower you get, the weaker the push. After a few seconds both arrows are equally long again. The weight is the same as before, but the speed is ten times lower.', act: 'open', speed: 0.55, hold: 11, memos: [{ at: 'lines', title: 'Still falling', text: 'A parachute does not carry you up. It only sets a lower speed.' }] },
      { title: 'Landing', text: 'You touch down at about 20 kilometres per hour, as if you had jumped from a wall 1.5 metres high. Jumpers bend their knees to make the stop longer.', view: 'landing', act: 'land', speed: 0.6, hold: 9, memos: [{ at: 'jumper', title: 'Knees bent', text: 'Modern wings can glide and brake, and land far more softly.' }] },
      { title: 'Size matters', text: 'A canopy half as wide has only a quarter of the area. The balance comes at twice the speed, and landing would break bones. That is why heavy loads hang from several parachutes.', view: 'chute', set: { canopy: 4 }, ease: 0, act: 'open', speed: 0.6, hold: 12, memos: [{ at: 'canopy', title: 'Too small', text: 'Balance at more than 40 kilometres per hour.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 5.2: Drag Forces', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/5-2-drag-forces' },
      { title: 'A dynamic model of a skydiver with validation in wind tunnel and free fall', by: 'A. Clarke, P.-O. Gutman', year: 2022, url: 'https://doi.org/10.1016/j.ifacsc.2022.100207' },
      { title: 'Nonlinear Dynamics of Skydiving with Variable Atmospheric Density and Gradual Parachute Deployment', by: 'B. L. Kosaido et al.', year: 2026, url: 'https://doi.org/10.70028/cpir.v2i2.109' },
    ],
  },
  {
    slug: 'why-do-cyclists-ride-in-a-line',
    q: 'Why do racing cyclists ride so close behind each other?',
    path: ['drag', 'flocking', 'energy'],
    answer: 'The first rider pushes the air aside. Right behind, the air is already moving along with the riders, so the next one has less to push. Close behind another rider, the air pushes only about half as hard, and that saves a third or more of the strength.',
    steps: [
      { title: 'Most of the work goes into air', text: 'At 40 kilometres per hour the first rider needs about 300 watts. Six in seven of them are used to push air out of the way. The bearings, chain and tyres need very little.', view: 'bikes', set: { mode: 'bikes', speed: 40, gap: 0.3 }, act: 'go', hold: 11, memos: [{ at: 'lead', title: 'Into the wind', text: 'The red arrow is the push of the air.' }] },
      { title: 'A shadow in the wind', text: 'Behind the first rider the air swirls and is dragged along. The orange lines are this slow air. Whoever rides in there has much less wind in the face.', view: 'second', hold: 11, memos: [{ at: 'wake', title: 'Slow, swirling air', text: 'It is called the slipstream.' }] },
      { title: 'More than a third saved', text: 'Tests in a wind tunnel found up to 49 per cent less push on the second rider. That makes about 110 watts less to pedal at the same speed. Even the first one gains a little.', view: 'above', hold: 11, memos: [{ at: 'second', title: 'In the shadow', text: 'The third rider is spared a little more.' }] },
      { title: 'Leave a gap, lose the gift', text: 'With more than two metres between the wheels, fast air has mixed into the slow air. The help shrinks by about a third. So racers ride a hand’s width apart, and need all their attention for it.', view: 'bikes', set: { gap: 2.5 }, hold: 11, memos: [{ at: 'wake', title: 'The shadow fades', text: 'Fast air has flowed in from the sides.' }] },
      { title: 'Taking turns', text: 'Nobody can ride in front for long. So the leader swings out, rolls back along the line and joins at the end. This way a team is faster than any of its riders alone.', view: 'above', set: { gap: 0.3 }, act: 'change', speed: 0.2, hold: 12, memos: [{ at: 'lead', title: 'In front', text: 'A minute or less, then the next one.' }] },
      { title: 'Speed makes it worth more', text: 'The push grows with the square of the speed, and the power even with its cube. At 20 kilometres per hour a slipstream hardly matters. At 55 it saves more than 250 watts.', view: 'bikes', set: { speed: 55 }, hold: 11, memos: [{ at: 'second', title: 'Without help', text: 'Hardly anybody could hold this speed alone for an hour.' }] },
    ],
    sources: [
      { title: 'The Effect of Spatial Position on the Aerodynamic Interactions between Cyclists', by: 'N. Barry et al.', year: 2014, url: 'https://doi.org/10.1016/j.proeng.2014.06.131' },
      { title: 'Aerodynamic drag in cycling team time trials', by: 'B. Blocken et al.', year: 2018, url: 'https://doi.org/10.1016/j.jweia.2018.09.015' },
      { title: 'Aerodynamic drag in cycling pelotons: New insights by CFD simulation and wind tunnel testing', by: 'B. Blocken et al.', year: 2018, url: 'https://doi.org/10.1016/j.jweia.2018.06.011' },
    ],
  },
];
