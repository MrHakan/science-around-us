export default [
  {
    slug: 'why-does-a-pendulum-keep-time',
    q: 'Why does a pendulum keep time?',
    path: ['springs', 'gravity', 'body-clock'],
    answer: 'Because a small swing and a slightly larger one take the same time. On a longer way the ball is also pulled back harder and moves faster. The mass of the ball makes no difference either. Only the length of the pendulum and the pull of the Earth set the rhythm.',
    steps: [
      { title: 'Two ticks for each tooth', text: 'This clock has a pendulum almost one metre long. It needs one second each way. A steel anchor swings with it. At every tick it lets the brass wheel move on by half a tooth. So one swing there and back makes a whole tooth.', view: 'escape', set: { mode: 'clock', len: 99, swing: 10, bob: 1, moon: false }, act: 'go', hold: 12, memos: [{ at: 'anchor', title: 'Anchor', text: 'It counts the swings. In return the wheel gives the pendulum a tiny push.' }] },
      { title: 'A pendulum of your own', text: 'Beside the clock hangs a plain ball on a thread, equally long. It swings in step with the clock. Now make the ball five times as heavy.', view: 'clock', set: { bob: 5 }, ease: 1, act: 'go', hold: 12, memos: [{ at: 'bobs', title: 'Heavier, same rhythm', text: 'Gravity pulls five times as hard, but there is five times as much to move.' }] },
      { title: 'A wider swing', text: 'Let it swing 25 degrees instead of 10. It has far more way to go, yet it stays nearly in step. In the graph both lines lie almost on top of each other.', view: 'bobs', set: { bob: 1, swing: 25 }, ease: 1, act: 'go', hold: 13, memos: [{ at: 'gravity', title: 'Farther out, harder pull', text: 'The ball hurries more when it has a longer way.' }] },
      { title: 'Too wide', text: 'At 60 degrees the trick no longer works. The pull back does not grow enough any more, and the ball falls behind by 7 per cent. Clocks therefore swing only a few degrees.', view: 'clock', set: { swing: 60 }, ease: 0.5, act: 'go', hold: 15, memos: [{ at: 'bobs', title: 'Late', text: 'The red line lags behind the clock a little more with each swing.' }] },
      { title: 'Length sets the rhythm', text: 'A quarter of the length swings twice as fast. To set a clock, you turn a small nut under the disc: a millimetre longer, and it loses about 40 seconds a day.', set: { swing: 10, len: 25 }, ease: 0.5, act: 'go', hold: 13, memos: [{ at: 'bobs', title: '25 centimetres', text: 'Half a second each way.' }] },
      { title: 'It needs gravity', text: 'On the Moon the ball is pulled back six times more weakly, and the same clock ticks two and a half times more slowly. A clock with a pendulum measures time only for the place it was set for.', set: { len: 99, moon: true }, ease: 0.5, act: 'go', hold: 14, memos: [{ at: 'dial', title: 'Late on the Moon', text: 'After one hour it would show 24 minutes.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 16.4: The Simple Pendulum', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/16-4-the-simple-pendulum' },
      { title: 'An approximate expression for the large angle period of a simple pendulum', by: 'R. R. Parwani', year: 2003, url: 'https://doi.org/10.1088/0143-0807/25/1/006' },
      { title: 'Synchronization of clocks', by: 'M. Kapitaniak et al.', year: 2012, url: 'https://doi.org/10.1016/j.physrep.2012.03.002' },
    ],
  },
  {
    slug: 'how-does-a-car-swallow-bumps',
    q: 'How does a car swallow the bumps in the road?',
    path: ['springs', 'energy', 'resonance'],
    answer: 'Between each wheel and the car sits a spring. The light wheel jumps over the bump, and the spring gives way before the heavy car has time to follow. A shock absorber, a piston in oil, then stops the swinging by turning it into heat.',
    steps: [
      { title: 'Without springs', text: 'We have cut a car open and look at a front wheel from the inside. Here a solid steel bar joins the wheel to the car. Every speed bump goes straight through to the driver.', view: 'car', set: { mode: 'car', way: 'bump', speed: 30, coil: false, damp: 45 }, act: 'go', hold: 12, memos: [{ at: 'driver', title: 'Thrown about', text: 'Jolts of more than twice the weight.' }] },
      { title: 'A spring gives way', text: 'Now a spring sits in between. The wheel weighs little and jumps over the bump. The heavy car needs much longer to start moving, and by then the bump is over.', view: 'strut', set: { coil: true }, act: 'go', hold: 12, memos: [{ at: 'strut', title: 'Squeezed', text: 'It takes up the push and gives it back gently.' }, { at: 'tyre', text: 'The wheel follows the road.' }] },
      { title: 'But springs swing back', text: 'With the shock absorber worn out, the car keeps bouncing after every bump, more than once a second. That is uncomfortable, and dangerous too: a bouncing wheel grips badly.', view: 'car', set: { damp: 0 }, act: 'go', speed: 1.3, hold: 13, memos: [{ at: 'driver', title: 'Up and down', text: 'The red line goes on long after the bump.' }] },
      { title: 'The shock absorber', text: 'Inside the coil sits a tube full of oil. A piston has to press the oil through small holes. That brakes every movement and turns it into heat. Now the car swings once and is calm.', view: 'strut', set: { damp: 45 }, act: 'go', hold: 12, memos: [{ at: 'damper', title: 'Piston in oil', text: 'After a long rough road the tube is warm.' }] },
      { title: 'Stiff as a racing car', text: 'More braking is not always better. If the oil hardly flows, small bumps get through again. Racing cars accept that for better grip. Family cars look for the middle.', view: 'car', set: { damp: 100, way: 'cobbles' }, act: 'go', hold: 12, memos: [{ at: 'driver', title: 'Every stone', text: 'A stiff absorber passes on the quick jolts.' }] },
      { title: 'The wrong rhythm', text: 'Long waves in the road are harmless, until you meet them in the own rhythm of the car. At 36 kilometres per hour each wave adds to the last. Worn absorbers make it far worse.', set: { damp: 5, way: 'waves', speed: 36 }, act: 'go', speed: 1.6, hold: 15, memos: [{ at: 'bump', title: 'Low waves', text: 'Only 6 centimetres from top to bottom.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 1, section 15.5: Damped Oscillations', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/15-5-damped-oscillations' },
      { title: 'Design of passive vehicle suspensions for maximal least damping ratio', by: 'M. C. Smith, S. Swift', year: 2016, url: 'https://doi.org/10.1080/00423114.2016.1145242' },
      { title: 'Improving ride comfort by optimizing the parameters of a quarter car model with a power law damper', by: 'V. Paliwal et al.', year: 2021, url: 'https://doi.org/10.1088/1757-899x/1116/1/012098' },
    ],
  },
  {
    slug: 'how-does-a-bungee-rope-save-you',
    q: 'How does a bungee rope catch you without hurting you?',
    path: ['springs', 'energy', 'polymers'],
    answer: 'It stretches. The rubber rope grows to more than twice its length and pulls a little harder with every metre. So the fall is braked over more than 20 metres instead of a few, and the force stays at about three times your weight.',
    steps: [
      { title: 'The jump', text: 'The bridge is 60 metres above the river. The rubber rope is 18 metres long and hangs loose. It does nothing at first: for almost two seconds the jumper falls freely.', view: 'bungee', set: { mode: 'bungee', cord: 'rubber', body: 75, slack: 18 }, act: 'go', speed: 0.32, hold: 9, memos: [{ at: 'jumper', title: 'Free fall', text: 'After 18 metres that makes 65 kilometres per hour.' }] },
      { title: 'The rope begins to pull', text: 'Now it is tight. At first it pulls less than the weight, so the jumper still gets faster. Only when the green arrow is as long as the red one does the braking begin.', act: 'go', speed: 0.47, hold: 9, memos: [{ at: 'rope', title: 'Twice as far, twice as hard', text: 'The pull grows evenly with the stretch.' }] },
      { title: 'The lowest point', text: 'About 41 metres down, the fall ends. The rope pulls with three times the weight. That feels like a tight loop in a roller coaster: strong, but a healthy body can take it.', view: 'low', act: 'go', speed: 0.76, hold: 9, memos: [{ at: 'jumper', title: 'A long way to stop', text: 'The rope has grown by 23 metres.' }] },
      { title: 'With a rope that does not give', text: 'A climbing rope stretches much less. The same fall would end within about 5 metres, with more than eight times the weight. The shorter the way to stop, the harder the pull.', view: 'bungee', set: { cord: 'climb' }, act: 'go', speed: 0.8, hold: 10, memos: [{ at: 'jumper', title: 'Stopped too fast', text: 'A steel cable would be deadly.' }] },
      { title: 'Back up, but not all the way', text: 'The stretched rubber holds the energy of the fall and throws the jumper up again. But rubber gets warm when it is stretched and let go. Each bounce is smaller, and after a minute it is over.', set: { cord: 'rubber' }, act: 'go', speed: 1.5, hold: 14, memos: [{ at: 'rope', title: 'Warm rubber', text: 'It returns only a part of the energy.' }] },
      { title: 'Why they weigh you first', text: 'With 100 kilograms on the same rope the fall goes 5 metres deeper. On a lower bridge that would be the river. So the crew weighs every jumper and chooses a thicker or a thinner rope.', set: { body: 100 }, act: 'go', speed: 0.85, hold: 10, memos: [{ at: 'river', title: 'The river', text: 'The red mark above it shows the lowest point.' }] },
    ],
    sources: [
      { title: 'Understanding the physics of bungee jumping', by: 'A. Heck et al.', year: 2009, url: 'https://doi.org/10.1088/0031-9120/45/1/007' },
      { title: 'A Lagrangian approach to bungee jumping', by: 'A. Heck, P. Uylings', year: 2020, url: 'https://doi.org/10.1088/1361-6552/ab5cdc' },
      { title: 'College Physics 2e, section 16.1: Hooke’s Law: Stress and Strain Revisited', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/16-1-hookes-law-stress-and-strain-revisited' },
    ],
  },
];
