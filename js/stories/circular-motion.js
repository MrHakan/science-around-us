export default [
  {
    slug: 'why-are-you-pushed-outwards-in-a-curve',
    q: 'Why do you feel pushed outwards in a curve?',
    path: ['circular-motion', 'forces-motion', 'friction'],
    answer: 'Nothing pushes you outwards. Your body wants to go straight on, while the car turns under you. The seat and the door push you inwards, into the curve. Because you compare yourself with the car, this feels as if something pulled you to the outside.',
    steps: [
      { title: 'Round the roundabout', text: 'An open car goes round at 25 kilometres per hour. The people in it lean to the outside, as if an invisible hand pulled at them. A loose ball is held on the boot lid.', view: 'front', set: { mode: 'bend', speed: 25, road: 'dry', from: 'street', forces: true }, speed: 0.32, hold: 10, memos: [{ at: 'passenger', title: 'Leaning outwards', text: 'You know the feeling from every bend.' }] },
      { title: 'Let the ball go, seen from above', text: 'Now nothing holds the ball. It does not fly outwards. It goes straight on, in the direction it had at that moment. It is the car that turns away.', view: 'above', act: 'free', speed: 0.42, hold: 9, memos: [{ at: 'ball', title: 'Straight on', text: 'No push, no curve.' }] },
      { title: 'The same, seen from the car', text: 'Ride along, and the picture changes. The car seems to stand still, and the ball seems to be thrown out to the side. The feeling is real, but the push is not there.', view: 'seat', set: { from: 'seat' }, act: 'free', speed: 0.27, hold: 10, memos: [{ at: 'ball', title: 'It only seems to be thrown', text: 'It is called centrifugal force.' }] },
      { title: 'The push that is really there', text: 'To turn, a car needs a push towards the middle of the curve. The road gives it, through the grip of the tyres. The seat passes it on to you. That is what you feel in your side.', view: 'front', set: { from: 'street' }, speed: 0.3, hold: 11, memos: [{ at: 'pull', title: 'Inwards, always', text: 'At this speed it is about four tenths of the weight.' }] },
      { title: 'When the road cannot push enough', text: 'On ice the tyres hardly grip. The road cannot bend the path of the car any more, and it does what the ball did: it goes almost straight on.', view: 'home', set: { road: 'ice' }, speed: 0.33, hold: 8, memos: [{ at: 'tyre', title: 'Sliding tyre', text: 'Steering does not help. The grip is missing.' }] },
      { title: 'A little faster, a lot more push', text: 'Twice the speed needs four times the push. On a dry road this roundabout ends at about 37 kilometres per hour. That is why speed limits drop so much before a tight bend.', set: { road: 'dry', speed: 40 }, ease: 0.2, speed: 0.38, hold: 9, memos: [{ at: 'car', title: 'Three more than the limit', text: 'In the graph, the curve has crossed the line of the grip.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 6.4: Fictitious Forces and Non-inertial Frames: The Coriolis Force', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/6-4-fictitious-forces-and-non-inertial-frames-the-coriolis-force' },
      { title: 'Identifying physics misconceptions at the circus: The case of circular motion', by: 'A. Volfson et al.', year: 2020, url: 'https://doi.org/10.1103/physrevphyseducres.16.010134' },
      { title: 'Students’ understanding of non-inertial frames of reference', by: 'S. Küchemann et al.', year: 2020, url: 'https://doi.org/10.1103/physrevphyseducres.16.010112' },
    ],
  },
  {
    slug: 'how-does-a-washing-machine-spin-clothes-dry',
    q: 'How does a washing machine spin clothes almost dry?',
    path: ['circular-motion', 'surface-tension', 'mixtures'],
    answer: 'The drum turns so fast that its wall presses the washing towards the middle with hundreds of times its weight. The wall has holes. Where there is a hole, nothing pushes the water into the circle, so it flies straight on and leaves the cloth.',
    steps: [
      { title: 'Washing: slow turns', text: 'We have taken the front off. At 50 turns per minute the drum lifts the washing, and gravity pulls it down again. It drops back over and over. That is how the dirt comes out.', view: 'drum', set: { mode: 'drum', rpm: 50 }, act: 'wash', hold: 11, memos: [{ at: 'cloth', title: 'Up and over', text: 'Too slow to stay on the wall.' }] },
      { title: 'Faster: nothing falls any more', text: 'From about 60 turns per minute the washing cannot drop at the top. Gravity cannot pull it down as fast as the wall curves away. It stays pressed against the drum.', set: { rpm: 100 }, ease: 2, hold: 10, memos: [{ at: 'cloth', title: 'Held on the circle', text: 'The green arrow: the wall pushes towards the middle.' }] },
      { title: 'The water misses the push', text: 'At 800 turns the wall holds the cloth back. But the wall is full of holes. A drop at a hole has nothing behind it, so it flies on in a straight line, off the circle.', view: 'wall', set: { rpm: 800 }, ease: 2, hold: 12, memos: [{ at: 'drop', title: 'Straight on', text: 'Nobody throws it. It is no longer held, that is all.' }] },
      { title: 'Down the drain', text: 'The drops hit the outer tub, which stands still. They run down its wall and are pumped away through the hose.', view: 'drum', act: 'wash', hold: 11, memos: [{ at: 'sump', title: 'The lowest point', text: 'Here the pump sucks the water out.' }] },
      { title: '500 times its weight', text: 'At 1,400 turns per minute the wall of the drum moves at 127 kilometres per hour. Every sock is pressed on as if it weighed 500 times as much.', set: { rpm: 1400 }, ease: 2, hold: 11, memos: [{ at: 'cloth', title: 'A heavy sock', text: '100 grams press like 50 kilograms.' }] },
      { title: 'Why it never gets quite dry', text: 'In the narrow gaps between the fibres, water clings so well that even this is not enough. The curve gets flatter and flatter. What is left has to evaporate, in the wind or in a dryer.', view: 'wall', act: 'wash', hold: 12, memos: [{ at: 'fibre', title: 'Caught between fibres', text: 'About 50 grams of water stay in 100 grams of cotton.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 6.2: Centripetal Acceleration', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/6-2-centripetal-acceleration' },
      { title: 'Fabric properties and electric efficiency limits of mechanical moisture extraction from fabrics', by: 'A. M. Momen et al.', year: 2021, url: 'https://doi.org/10.1080/07373937.2021.2005620' },
    ],
  },
  {
    slug: 'why-does-water-stay-in-a-swung-bucket',
    q: 'Why does the water stay in a bucket swung over your head?',
    path: ['circular-motion', 'gravity', 'orbits'],
    answer: 'The water does fall, even at the top. But it also moves sideways so fast that the bucket falls and turns along with it. As long as the bucket has to press the water into the curve, not a drop is lost. Swing too slowly, and it rains.',
    steps: [
      { title: 'Not a drop is lost', text: 'One turn takes 1.3 seconds. At the top the bucket is upside down, right over the head, and the water stays inside.', view: 'bucket', set: { mode: 'bucket', turn: 1.3, forces: true }, act: 'fill', hold: 8, memos: [{ at: 'crown', title: 'Upside down', text: 'Here you would expect a cold shower.' }] },
      { title: 'At the top, in slow motion', text: 'The water is not at rest up there. It rushes sideways at nearly 5 metres per second. Without the bucket it would shoot off along the blue arrow and only then fall.', view: 'top', act: 'fill', speed: 0.04, hold: 11, memos: [{ at: 'pail', title: 'Fast sideways', text: 'It has no time to drop out.' }] },
      { title: 'The bucket has to push', text: 'To follow the circle the water must bend its path downwards. Its weight helps, but it is not enough at this speed. The bottom of the bucket pushes down as well.', act: 'fill', speed: 0.038, hold: 11, memos: [{ at: 'crown', title: 'Two pushes down', text: 'Red: the weight. Green: the bottom of the bucket.' }] },
      { title: 'Too slow', text: 'Now one turn takes 2.4 seconds. At the top the weight alone bends the path of the water more than the circle does. The water falls away from the bucket, and it rains.', view: 'bucket', set: { turn: 2.4 }, ease: 0, act: 'fill', speed: 0.105, hold: 11, memos: [{ at: 'spill', title: 'No push left', text: 'In the graph the green line has touched zero.' }] },
      { title: 'The limit', text: 'With an arm and a bucket of one metre, the limit is a turn of 2 seconds. It does not depend on how much water there is: twice the water needs twice the push, but also weighs twice as much.', view: 'top', set: { turn: 1.95 }, ease: 0, act: 'fill', speed: 0.056, hold: 11, memos: [{ at: 'crown', title: 'Nearly weightless', text: 'At the top the water hardly touches the bottom.' }] },
      { title: 'Let go', text: 'Open the hand, and the circle is over at once. Bucket and water fly off together. The Moon moves like the water at the limit: it falls round the Earth, and only gravity holds it on its curve.', set: { turn: 1.3 }, view: 'bucket', ease: 0, act: 'drop', speed: 0.09, hold: 9, memos: [{ at: 'pail', title: 'Off in a straight line', text: 'Then it falls like any thrown thing.' }] },
    ],
    sources: [
      { title: 'Physics, section 6.2: Uniform Circular Motion', by: 'OpenStax', url: 'https://openstax.org/books/physics/pages/6-2-uniform-circular-motion' },
      { title: 'Liquid in accelerated motion', by: 'C.-O. Fägerlind, A.-M. Pendrill', year: 2015, url: 'https://doi.org/10.1088/0031-9120/50/6/648' },
      { title: 'Students making sense of motion in a vertical roller coaster loop', by: 'A.-M. Pendrill et al.', year: 2019, url: 'https://doi.org/10.1088/1361-6552/ab3f18' },
    ],
  },
];
