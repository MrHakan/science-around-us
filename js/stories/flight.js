export default [
  {
    slug: 'how-does-a-plane-stay-up',
    q: 'How does a heavy plane stay up?',
    path: ['flight', 'pressure-buoyancy', 'forces-motion'],
    answer: 'Its wings push air down, and the air pushes the wings up. The wing is slightly tilted and curved, so the air that flows round it leaves it on a downward path. An airliner sends about a hundred tonnes of air downwards every second. That is enough to carry its weight.',
    steps: [
      { title: 'Sixty-five tonnes in the air', text: 'This airliner weighs as much as fifty cars. The red arrow is its weight. Something must push up just as strongly, or it would fall. There is only one thing up here that can do it: air.', view: 'plane', set: { mode: 'plane', angle: 7, speed: 350 }, act: 'again', hold: 13, memos: [{ at: 'up', title: 'Lift', text: 'The push of the air, as large as the weight.' }, { at: 'down', title: 'Weight', text: 'The pull of gravity.' }] },
      { title: 'The plane throws air down', text: 'The dots are bits of air that hang still. Watch them once the wings have passed. They sink. Every second about 100 tonnes of air are set moving downwards, at some 20 kilometres per hour. Whoever pushes air down is pushed up in return.', hold: 14, memos: [{ at: 'wash', title: 'Air on its way down', text: 'Drawn about five times too steep.' }] },
      { title: 'How a wing bends the flow', text: 'Cut the wing open and blow smoke over it. Each column of dots started as a straight line. The wing is tilted a little, and the air follows its surface on both sides. At the sharp rear edge it leaves on a downward path.', view: 'wing', set: { mode: 'wing', angle: 7 }, act: 'again', hold: 14, memos: [{ at: 'tail', title: 'Turned downwards', text: 'The upper side does most of the turning.' }] },
      { title: 'Low pressure above, high below', text: 'To bend the air, the wing must pull it from above and press it from below. So the pressure falls over the wing, where the dots turn blue. It rises beneath it, where they turn orange. This difference is what lifts the metal.', hold: 14, memos: [{ at: 'over', title: 'Less pressure', text: 'The air races through here.' }, { at: 'under', title: 'More pressure', text: 'The air is slowed down.' }] },
      { title: 'A popular mistake', text: 'Many books say the air above hurries because it must meet its partner from below again at the rear edge. Look at the columns behind the wing. The upper part arrives first and stays ahead. They never meet again.', hold: 14, memos: [{ at: 'tail', title: 'Torn apart', text: 'Above and below no longer line up.' }] },
      { title: 'There is a limit', text: 'A slow plane must tilt its wings more to get the same lift. But beyond about 15 degrees the air above cannot follow any longer. It breaks away in whirls, and the lift drops. Pilots call this a stall and stay well clear of it.', set: { angle: 18 }, act: 'again', hold: 14, memos: [{ at: 'over', title: 'The flow lets go', text: 'Swirls instead of a smooth stream.' }] },
    ],
    sources: [
      { title: 'What is Lift?', by: 'NASA Glenn Research Center', url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/what-is-lift/' },
      { title: 'Bernoulli and Newton', by: 'NASA Glenn Research Center', url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/bernoulli-and-newton/' },
      { title: 'Misunderstanding Flight Part 1: A Century of Flight and Lift Education Literature', by: 'G. Wild', year: 2023, url: 'https://doi.org/10.3390/educsci13080762' },
    ],
  },
  {
    slug: 'how-can-a-boat-sail-into-the-wind',
    q: 'How can a sailing boat move towards the wind?',
    path: ['flight', 'forces-motion', 'pressure-buoyancy'],
    answer: 'It cannot sail straight into the wind, but it can sail at a slant to it. The sail works like a wing standing upright and is pushed sideways and a little forwards. The keel under the boat stops the sideways part. The forward part remains. By zigzagging, the boat gets ever closer to the wind.',
    steps: [
      { title: 'Straight ahead does not work', text: 'The wind blows from the back towards you. The boat points exactly into it. The sail flaps like a flag, because the wind passes it equally on both sides. Nothing pushes the boat forwards.', view: 'sail', set: { mode: 'sail', course: 0, keel: true, zig: false }, act: 'again', hold: 11, memos: [{ at: 'sail', title: 'Flapping', text: 'No bend in the wind, no push.' }] },
      { title: 'The sail is a wing', text: 'Now the boat turns 45 degrees away from the wind. The sail fills, takes the shape of a wing and bends the wind aside. The wind pushes back, as the orange arrow shows. Most of this push goes sideways, but a small part points ahead.', set: { course: 45 }, act: 'again', hold: 14, memos: [{ at: 'forward', title: 'The useful part', text: 'Only about a quarter of the push.' }] },
      { title: 'What the keel is for', text: 'Look from under water. A large, heavy fin hangs below the hull. To slip sideways, the boat would have to push all this water aside. Forwards, the fin cuts through with ease. So only the forward part of the push counts.', view: 'under', hold: 14, memos: [{ at: 'keel', title: 'Keel', text: 'It works like a rail in the water.' }] },
      { title: 'Without a keel', text: 'We take the fin away. The same wind blows into the same sail, but now the boat slides sideways and is carried off with the wind. Flat rafts have this trouble. They can hardly sail anywhere except with the wind.', set: { keel: false }, act: 'again', hold: 13, memos: [{ at: 'keel', title: 'Nothing to hold on to', text: 'The hull alone slips over the water.' }] },
      { title: 'Zigzag to the goal', text: 'The buoy lies exactly where the wind comes from. So the boat sails one leg slanting to the right, then turns its bow through the wind and sails one to the left. Sailors call this tacking. The chart shows its path from above.', view: 'above', set: { keel: true, zig: true }, act: 'again', speed: 1.2, hold: 17, memos: [{ at: 'bow', title: 'Always at a slant', text: 'The way is about 1.4 times as long.' }] },
      { title: 'Fastest with the wind from the side', text: 'With the wind straight behind, a boat like this can never outrun it. With the wind from the side, the sail keeps working as a wing, however fast the boat goes. That is why this is the quickest course. Light racing boats even beat the wind.', view: 'sail', set: { zig: false, course: 100 }, act: 'again', hold: 14, memos: [{ at: 'forward', title: 'Much more push ahead', text: 'And far less to the side.' }] },
    ],
    sources: [
      { title: 'The physics of sailing', by: 'B. D. Anderson, Physics Today', year: 2008, url: 'https://doi.org/10.1063/1.2883908' },
      { title: 'High-speed sailing', by: 'W. Püschl', year: 2018, url: 'https://doi.org/10.1088/1361-6404/aab982' },
      { title: 'Sailing and the physics of lift', by: 'A. W. Fliflet', year: 2008, url: 'https://doi.org/10.1063/1.4796949' },
    ],
  },
  {
    slug: 'why-does-a-spinning-ball-curve',
    q: 'Why does a spinning ball curve?',
    path: ['flight', 'spin'],
    answer: 'A spinning ball drags the air next to it along. On one side this air clings to the ball longer than on the other. So the air behind the ball is thrown off to one side, and the ball is pushed to the other. This is called the Magnus effect.',
    steps: [
      { title: 'A wall in the way', text: 'A free kick, 25 metres from the goal. Four players stand in line. The ball flies without spin. Aimed at the middle of the goal, it hits the wall. Aimed well past the wall, it misses the goal. Only a narrow gap is left between the two.', view: 'kick', set: { mode: 'kick', spin: 0, aim: 5, kick: 26 }, act: 'again', speed: 0.55, hold: 10, memos: [{ at: 'wall', title: 'The wall', text: 'It must stand 9.15 metres away.' }] },
      { title: 'With spin, round the corner', text: 'Now the foot hits the ball off its centre. It spins eight times a second. It starts to the right, past the wall, and seems to go wide. But it bends to the left all the way and lands in the goal.', set: { spin: 8, aim: 10 }, act: 'again', speed: 0.9, hold: 9, memos: [{ at: 'path', title: 'Four metres of bend', text: 'The thin grey line is the kick without spin.' }] },
      { title: 'A ball in the wind', text: 'To see why, we hold a ball still, look from above and let the air stream past from the left. Without spin the air lets go of the ball on both sides at the same place. Behind it a swirling trail runs straight back.', view: 'tunnel', set: { mode: 'tunnel', spin: 0 }, act: 'again', hold: 13, memos: [{ at: 'wake', title: 'Wake', text: 'Slow air full of whirls.' }] },
      { title: 'The skin of air turns too', text: 'Now the ball turns. Its surface takes a thin layer of air along. On the near side ball and wind run the same way, and the air clings to the ball longer. On the far side they run against each other, and the air lets go early.', set: { spin: 8 }, act: 'again', hold: 14, memos: [{ at: 'fast', title: 'With the wind', text: 'Fast air, low pressure.' }, { at: 'slow', title: 'Against the wind', text: 'Slow air, higher pressure.' }] },
      { title: 'Air one way, ball the other', text: 'So the trail leaves at a slant, towards the far side. The ball has thrown air to that side and is itself pushed to the near side. It is the same trade as with a wing: push the air, and the air pushes you.', hold: 14, memos: [{ at: 'wake', title: 'Thrown aside', text: 'The blue arrow shows the way of the air.' }, { at: 'ballforce', title: 'Pushed back', text: 'Here about three quarters of the ball’s weight.' }] },
      { title: 'Turn it round', text: 'With the opposite spin the ball bends to the right, and this shot goes far wide. Topspin in tennis makes a ball dive, backspin keeps it in the air longer. The faster a ball spins, the more it bends.', view: 'kick', set: { mode: 'kick', spin: -8, aim: 10 }, act: 'again', speed: 0.9, hold: 9, memos: [{ at: 'path', title: 'The other way', text: 'Same kick, opposite spin.' }] },
    ],
    sources: [
      { title: 'Measurements of the Flight Trajectory of a Spinning Soccer Ball and the Magnus Force Acting on It', by: 'T. Asai et al.', year: 2020, url: 'https://doi.org/10.3390/proceedings2020049088' },
      { title: 'The effect of surface geometry on the aerodynamic behaviour of a football', by: 'M. Ward et al.', year: 2023, url: 'https://doi.org/10.1007/s12283-023-00409-5' },
      { title: 'Ideal Lift of a Spinning Ball', by: 'NASA Glenn Research Center', url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/ideal-lift-of-a-spinning-ball/' },
    ],
  },
];
