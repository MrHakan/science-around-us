export default [
  {
    slug: 'why-does-stopping-take-so-long',
    q: 'Why does stopping take four times as long at twice the speed?',
    path: ['motion-graphs', 'friction', 'energy'],
    answer: 'Brakes take away the same bit of speed every second. At twice the speed you need twice as many seconds to stop, and during all that time you are also moving faster. Twice the time at twice the average speed makes four times the braking distance.',
    steps: [
      { title: 'A ball rolls onto the road', text: 'The blue car drives at 30 kilometres per hour, the red one at 60. Both cross the white line at the same moment, and both drivers see the ball.', view: 'line', set: { mode: 'stop', slow: 30, fast: 60, react: 1, wet: false }, act: 'go', speed: 0.12, hold: 9, memos: [{ at: 'ball', title: 'The ball', text: '15 metres ahead, about the length of a bus and a car.' }] },
      { title: 'First, nothing happens', text: 'We give both drivers one second to see the ball, decide and press the pedal. That is quick: a surprised driver often needs one and a half. The cars roll on at full speed. The blue tape shows how far.', view: 'line', act: 'go', speed: 0.18, hold: 9, memos: [{ at: 'react', title: 'Driving while thinking', text: 'Twice the speed, twice the distance: 17 metres instead of 8.' }] },
      { title: 'Now both brake equally hard', text: 'Every second the brakes take away about 25 kilometres per hour from each car. In the graph both lines fall equally steeply, but the red one starts higher and needs twice as long.', view: 'stop', act: 'go', speed: 0.37, hold: 11, memos: [{ at: 'brake', title: 'Braking distance', text: 'The orange tape starts where the brakes begin to grip.' }] },
      { title: 'Four pieces instead of one', text: 'Both cars stand. The orange tape of the blue car fits four times into that of the red car: twice the time to stop, at twice the average speed. Two times two is four.', view: 'marks', set: { react: 1 }, act: 'go', speed: 0.62, hold: 11, memos: [{ at: 'tiles', title: 'One piece', text: 'About 5 metres.' }, { at: 'brake', title: 'Four such pieces', text: 'About 20 metres. In the graph, the red triangle has four times the area.' }] },
      { title: 'Where the slow car stands still', text: 'With this quick driver the blue car stops just before the ball. The red car has not even begun to brake there. It meets the ball at 60. That is why towns set 30 near schools.', view: 'line', act: 'go', speed: 0.3, hold: 11, memos: [{ at: 'fastcar', title: 'Still at full speed', text: 'It passes the ball before the driver’s foot reaches the brake.' }] },
      { title: 'Rain makes it longer still', text: 'Wet tyres grip less, so the brakes take away less speed each second. Both braking distances grow by about half, and the red car still needs four times as much as the blue one.', view: 'stop', set: { wet: true }, act: 'go', speed: 0.6, hold: 11, memos: [{ at: 'brake', title: 'On a wet road', text: 'About 31 metres of braking instead of 20.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 2.5: Motion Equations for Constant Acceleration in One Dimension', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/2-5-motion-equations-for-constant-acceleration-in-one-dimension' },
      { title: '“How Long Does It Take to Stop?” Methodological Analysis of Driver Perception-Brake Times', by: 'M. Green', year: 2000, url: 'https://doi.org/10.1207/sthf0203_1' },
      { title: 'The Effect of Tire Age and Anti-Lock Braking System on the Coefficient of Friction and Braking Distance', by: 'V. Lorenčič', year: 2023, url: 'https://doi.org/10.3390/su15086945' },
    ],
  },
  {
    slug: 'how-does-average-speed-control-work',
    q: 'How can two cameras prove that you drove too fast?',
    path: ['motion-graphs', 'evidence', 'signals'],
    answer: 'Each camera notes your number plate and the exact time. The distance between them is known. Distance divided by time gives your average speed. If it is above the limit, you must have been above the limit somewhere on the way, whatever you did at the cameras.',
    steps: [
      { title: 'Braking for the camera', text: 'The limit is 90. The driver of the red car knows the camera, slows down to 70, and passes it like a model citizen.', view: 'first', set: { mode: 'cameras', cruise: 120, trick: true }, act: 'go', speed: 0.17, hold: 8, memos: [{ at: 'gate1', title: 'First camera', text: 'It does not measure speed here. It reads the number plate and the clock.' }] },
      { title: 'Then the pedal goes down', text: 'Out of sight, the red car speeds up to 120. The green car keeps exactly to 90 all the way. It is falling behind.', view: 'cameras', act: 'go', speed: 0.7, hold: 10, memos: [{ at: 'driver', title: '120 between the cameras', text: 'Nobody sees it. But the clock is running.' }] },
      { title: 'The second camera', text: 'Two kilometres on, the driver slows down again, passes the second camera at a harmless 70, and feels clever.', view: 'second', act: 'late', speed: 0.45, hold: 9, memos: [{ at: 'gate', title: 'Same plate, new time', text: 'The computer now knows the distance and the time.' }] },
      { title: 'Too early is too fast', text: 'At 90, two kilometres take 80 seconds. The red car needed only about 67. That makes 107 kilometres per hour on average. No detail of the drive is needed to prove it.', view: 'cameras', act: 'late', speed: 0.8, hold: 12, memos: [{ at: 'pace', title: 'The honest clock', text: 'A car that arrives before the green one was too fast somewhere.' }] },
      { title: 'The graph shows it at once', text: 'In a distance graph, steep means fast. The red line has flat pieces at both ends, but it reaches two kilometres to the left of the green line. The dotted line is its average.', act: 'late', speed: 0.8, hold: 12, memos: [{ at: 'gate', title: 'Steep in the middle', text: 'The time won there is more than the time lost at the cameras.' }] },
      { title: 'The trick that works', text: 'Drive at 90 and the lines lie on top of each other. Reviews of such road sections find more even driving and fewer serious crashes, though the size of the effect is uncertain.', set: { cruise: 90, trick: false }, act: 'late', speed: 0.8, hold: 12, memos: [{ at: 'driver', title: 'Side by side', text: 'Steady driving also saves fuel.' }] },
    ],
    sources: [
      { title: 'Effects of average speed enforcement on speed compliance and crashes: A review of the literature', by: 'D. W. Soole et al.', year: 2013, url: 'https://doi.org/10.1016/j.aap.2013.01.018' },
      { title: 'Effectiveness Evaluation of Section Speed Control in Czech Motorway Work Zones', by: 'J. Ambros et al.', year: 2020, url: 'https://doi.org/10.3390/safety6030038' },
      { title: 'Physics, section 2.3: Position vs. Time Graphs', by: 'OpenStax', url: 'https://openstax.org/books/physics/pages/2-3-position-vs-time-graphs' },
    ],
  },
];
