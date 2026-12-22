export default [
  {
    slug: 'which-angle-throws-farthest',
    q: 'At what angle does a throw go farthest?',
    path: ['projectiles', 'gravity', 'drag'],
    answer: 'On flat ground and without air it is 45 degrees: half upwards, half forwards. Real throws go farthest at flatter angles. The hand starts above the ground, the arm pushes harder on a flat throw, and light balls are slowed by the air.',
    steps: [
      { title: 'Too flat', text: 'The launcher throws at 12 metres per second, but almost flat. The ball is fast sideways. It just has no time: after 0.7 seconds the ground is there.', view: 'home', set: { mode: 'throw', thing: 'steel', height: 0.4, speed: 12, angle: 15 }, ease: 0, act: 'clear', hold: 9, memos: [{ at: 'landing', title: 'Down too soon', text: 'Less than 9 metres.' }] },
      { title: 'Too steep', text: 'The same speed, pointed almost at the sky. Now the ball has plenty of time, but hardly any speed sideways. It lands about as far away as the flat one.', set: { angle: 75 }, ease: 0.5, hold: 10, memos: [{ at: 'peak', title: 'Lots of time', text: 'Nearly two and a half seconds in the air.' }] },
      { title: 'The middle wins', text: 'At 45 degrees the ball gets a fair share of both: time in the air and speed sideways. The curve below shows how far every other angle would go.', set: { angle: 45 }, ease: 0.5, hold: 10, memos: [{ at: 'landing', title: '15 metres', text: 'A few degrees more or less hardly matter: the top of the curve is flat.' }] },
      { title: 'Throwing from the height of a hand', text: 'Nobody throws from the ground. Starting two metres up, the ball gets extra time for free. So it pays to spend more of the push on speed sideways, and the best angle drops to about 41.', set: { height: 2.1, angle: 41 }, ease: 1, hold: 11, memos: [{ at: 'launcher', title: 'Higher start', text: 'The best angle in the graph moves to the left.' }] },
      { title: 'What athletes do', text: 'Shot putters release at 30 to 40 degrees. An arm pushes harder forwards than upwards, because on a steep throw it also has to lift the shot. Losing speed costs more than the better angle gains.', set: { thing: 'arm', angle: 35, speed: 13.5 }, ease: 0.5, hold: 11, memos: [{ at: 'athlete', title: 'The arm decides', text: 'Every athlete has a best angle of their own.' }] },
      { title: 'When the air pushes back', text: 'A table tennis ball weighs less than three grams. The air steals its speed, and the curve is no longer even: it climbs in a long slope and drops steeply. The best angle is lower again.', set: { thing: 'pong', angle: 45, speed: 12, height: 0.4 }, ease: 0.5, hold: 11, memos: [{ at: 'peak', title: 'Lopsided', text: 'Same speed at the start, less than half the distance.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 3.4: Projectile Motion', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/3-4-projectile-motion' },
      { title: 'The optimal angle of Release in Shot Put', by: 'A. Lenz, F. Rappl', year: 2010, url: 'https://arxiv.org/abs/1007.3689' },
      { title: 'Optimum release angle in the shot put', by: 'N. P. Linthorne', year: 2001, url: 'https://doi.org/10.1080/02640410152006135' },
    ],
  },
  {
    slug: 'does-a-fired-ball-fall-as-fast-as-a-dropped-one',
    q: 'Does a ball shot sideways fall as fast as one you drop?',
    path: ['projectiles', 'gravity', 'forces-motion'],
    answer: 'Yes. Gravity pulls both balls down equally, and it does not care how fast a ball moves sideways. If both start at the same height at the same moment, they land together. Only for very fast or very light things does the air spoil the result a little.',
    steps: [
      { title: 'Two balls, one moment', text: 'The yellow ball hangs in a clamp. The red one sits in a tube with a spring. At the same moment the clamp opens and the spring pushes.', view: 'top', set: { mode: 'pair', side: 3.5, moon: false, lines: true }, act: 'go', speed: 0.25, hold: 9, memos: [{ at: 'dropped', title: 'Dropped', text: 'It falls straight down.' }, { at: 'fired', title: 'Fired', text: 'It leaves sideways, at the speed of a runner.' }] },
      { title: 'Watch the white bars', text: 'The scene runs four times slower than real life. A bar joins the two balls at equal times. Every bar is level: both balls have fallen equally far.', view: 'pair', act: 'go', speed: 0.42, hold: 9, memos: [{ at: 'pairline', title: 'Always level', text: 'Farther apart, but at the same height.' }] },
      { title: 'They land together', text: 'Both reach the floor after 0.64 seconds. The red ball had a longer way to go, but it also had the sideways speed to do it.', act: 'go', hold: 10, memos: [{ at: 'dropped', title: 'Here', text: '0.64 seconds.' }, { at: 'fired', title: 'And here', text: '0.64 seconds.' }] },
      { title: 'A harder push', text: 'Now the red ball starts at 5 metres per second. It lands farther away, and still at the same moment. In the graph, the two height curves lie on top of each other.', set: { side: 5 }, ease: 0.4, act: 'go', hold: 10, memos: [{ at: 'fired', title: 'Two motions in one', text: 'Even steps sideways, growing steps downwards.' }] },
      { title: 'Why it must be so', text: 'Once the ball has left the tube, only gravity pulls on it, and gravity pulls straight down. Nothing pushes it sideways any more, so that speed stays as it is. Neither motion notices the other.', view: 'middle', act: 'go', speed: 0.27, hold: 12, memos: [{ at: 'pairline', title: 'Equal pull', text: 'Both balls get faster downwards by 9.8 metres per second, every second.' }] },
      { title: 'On the Moon', text: 'The Moon pulls six times less. Both balls fall more slowly, and still side by side. A bullet fired level from a rifle would also land with a dropped one, if air and the curve of the Earth did not interfere.', view: 'pair', set: { moon: true, side: 2.25 }, ease: 0.4, act: 'go', speed: 1.4, hold: 12, memos: [{ at: 'pairline', text: 'It takes longer, but the bars stay level.' }] },
    ],
    sources: [
      { title: 'Physics, section 5.3: Projectile Motion', by: 'OpenStax', url: 'https://openstax.org/books/physics/pages/5-3-projectile-motion' },
      { title: 'Projectile motion: experimental datasets and classroom exercises', by: 'F. B. Wadsworth et al.', year: 2025, url: 'https://doi.org/10.1088/1361-6552/add2c5' },
      { title: 'Accounting for variability in student responses to motion questions', by: 'B. W. Frank et al.', year: 2008, url: 'https://doi.org/10.1103/physrevstper.4.020102' },
    ],
  },
  {
    slug: 'how-does-a-basketball-find-the-hoop',
    q: 'Which basketball shot has the best chance?',
    path: ['projectiles', 'spin', 'evidence'],
    answer: 'A fairly high arc. Seen from a flat shot, the ring is a narrow slit that the ball hardly fits through. A very steep shot sees a wide ring, but it needs more speed, and small mistakes grow. Between about 50 and 60 degrees both problems stay small.',
    steps: [
      { title: 'More room than ball', text: 'The ring is 45 centimetres wide inside. The ball measures 24. Seen from straight above, nearly two balls would fit side by side.', view: 'ring', set: { mode: 'hoop', arc: 52, shaky: 1 }, act: 'clear', hold: 9, memos: [{ at: 'ring', title: 'The ring', text: '3.05 metres above the floor, a bit higher than a room.' }] },
      { title: 'A flat shot meets a slit', text: 'But the ball does not come from above. For a flat shot the ring looks squashed, like a coin seen from the side. The green oval shows it, the orange circle is the ball. It does not fit without touching.', set: { arc: 38 }, ease: 1, hold: 11, memos: [{ at: 'window', title: 'What the ball meets', text: 'Too low for a ball of 24 centimetres.' }] },
      { title: 'Steeper opens the ring', text: 'The higher the arc, the steeper the ball comes down, and the rounder the ring looks. At 68 degrees there is plenty of room.', view: 'high', set: { arc: 68 }, ease: 1.5, hold: 10, memos: [{ at: 'window', title: 'Wide open', text: 'But the ball now climbs to about five metres.' }] },
      { title: 'Forty flat throws', text: 'People are not machines. Here every throw differs a little: about one per cent in speed and one degree in angle. At 42 degrees most of them hit the front of the ring.', set: { arc: 42 }, ease: 0, view: 'hoop', act: 'many', hold: 14, memos: [{ at: 'shooter', title: 'Almost the same', text: 'You would not see the difference between two throws.' }] },
      { title: 'Forty throws at 57 degrees', text: 'The same shaky hand, a higher arc. Now most of them go in. The dots in the graph show both tries.', view: 'ring', set: { arc: 57 }, ease: 0, act: 'many', hold: 14, memos: [{ at: 'ring', title: 'Mistakes forgiven', text: 'A ball that is a little too long or too short still finds the opening.' }] },
      { title: 'No single perfect angle', text: 'Steeper still, and the chance sinks again: more speed makes every mistake bigger. Computer studies put the best free throw between 52 and 60 degrees. It depends on how tall and how steady you are.', view: 'hoop', set: { arc: 52 }, act: 'go', hold: 12, memos: [{ at: 'shooter', title: 'Professionals', text: 'Their average is about 53 degrees. Doing it the same way every time matters most.' }] },
    ],
    sources: [
      { title: 'The physics of an optimal basketball free throw', by: 'I. Barzykina', year: 2017, url: 'https://arxiv.org/abs/1702.07234' },
      { title: 'Optimal release conditions for the free throw in men’s basketball', by: 'C. M. Tran, L. M. Silverberg', year: 2008, url: 'https://doi.org/10.1080/02640410802004948' },
      { title: 'Optimal trajectory for the basketball free throw', by: 'G. R. Hamilton, C. Reinschmidt', year: 1997, url: 'https://doi.org/10.1080/026404197367137' },
    ],
  },
];
