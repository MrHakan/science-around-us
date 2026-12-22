export default {
  id: 'flocking',
  title: 'Flocks, swarms and traffic',
  field: 'biology',
  simple: [
    'A flock has no leader: each bird follows a few simple rules and watches only its nearest neighbours.',
    'When many follow simple rules, patterns appear that nobody planned, such as turning flocks, common flashes and traffic jams.',
    'Because everyone reacts to the next one, a small change can die away or grow and run through the whole crowd.',
  ],
  sections: [
    {
      title: 'Order without a boss',
      body: [
        '<p>A cloud of starlings folds, stretches and turns in the evening sky. It looks like one big animal. Yet no bird gives orders, and no bird knows the shape of the whole flock.</p>',
        '<p>The pattern comes from many small reactions between neighbours. Scientists call this <span class="term" data-def="Order that arises by itself from many simple interactions, without a plan and without a leader.">self-organisation</span>. The whole does something that no single part does or even knows about. That is called <span class="term" data-def="The appearance of properties in a group that its single members do not have.">emergence</span>.</p>',
        '<p>You find the same idea in schools of fish, ant trails, clapping audiences and crowded roads.</p>',
      ].join(''),
    },
    {
      title: 'Three rules make a flock',
      body: [
        '<p>In a computer, three rules are enough. Keep a little distance, so that you do not bump. Fly in the same direction as your neighbours. Stay close to them.</p>',
        '<p>Real starlings pay attention to about six or seven <span class="term" data-def="In a flock: the birds nearest to one bird, whose movements it reacts to.">neighbours</span>. They count birds, not metres. That matters when the flock thins out. A bird that only looked, say, two metres far would soon see nobody and get lost. A bird that always watches the nearest seven stays connected.</p>',
        '<p>Through this net of neighbours news travels fast. When one bird turns away from danger, the turn passes from bird to bird like a wave in a stadium.</p>',
      ].join(''),
    },
    {
      title: 'When reactions make things worse',
      body: [
        '<p>Not every pattern is useful. On a busy road each driver also reacts to the one in front, but a little late. If one brakes softly, the next must brake harder. Farther back somebody has to stop.</p>',
        '<p>This is a <span class="term" data-def="A traffic jam without accident, roadworks or narrow place; it grows from a small disturbance in dense traffic.">phantom jam</span>. It moves backwards along the road, although every car in it wants to go forwards. Below a certain number of cars the same tap on the brake fades away.</p>',
        '<p>So the same system can be calm or unstable. What decides is how close the cars are and how smoothly the drivers react.</p>',
      ].join(''),
    },
    {
      title: 'Falling into step',
      body: [
        '<p>Fireflies organise themselves in time rather than in space. Each has an inner clock. When it sees a flash, it moves its own next flash forward a little. After many rounds the clocks agree. This is <span class="term" data-def="Two or more rhythms adjust to each other until they run in time.">synchronisation</span>.</p>',
        '<p>Your heart works in a similar way. Thousands of pacemaker cells each keep their own beat. Because they influence each other, they fire together, and the heart contracts as one.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1986 the programmer Craig Reynolds wanted animated birds for films. Drawing the path of every single bird was hopeless, so he gave each of them three rules. The result looked startlingly real. Later, physicists in Rome filmed starlings above the main railway station with several cameras at once. From the pictures they worked out the position of each bird in space, and found the rule of the nearest six or seven.</p>',
        '<p>For traffic the proof came in 2008. Researchers in Japan let 22 cars drive around a circle, and a jam formed although nothing was in the way.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The lab flock has a few hundred birds, while real ones often have tens of thousands. Its birds are too large for their distances, fly without wind and are gently steered back so that they stay in the picture. The turn is slowed down. In “Who turns first” one bird starts it by command, and each one follows when it sees a neighbour turn.</p>',
        '<p>On the ring road all drivers react alike, and nobody overtakes. The time runs five times faster than in reality. With 22 cars our drivers start at about 17 kilometres an hour, not at 30 as in the real experiment, because they want larger gaps before they drive that fast. The calm driver follows a simple recipe, a little like the computer-controlled car in the real experiment.</p>',
        '<p>The fireflies in the lab all see each other and flash at an even beat. Many real species flash in bursts with dark pauses between them, see only some of the others through the leaves, and most kinds of firefly do not flash in time at all.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'On a full motorway you crawl for ten minutes, then the road is free, and there was no accident to be seen.',
    'Applause sometimes falls into one common beat, although nobody in the hall gives a sign.',
    'Fish in a shoal swerve around a diver and close up again behind them.',
    'In a busy pedestrian street people form lanes without agreeing on it: each one just follows somebody who is going the same way.',
  ],
  misconception: {
    wrong: 'A flock follows a leader that decides when to turn.',
    right: 'Any bird can start a turn. The others copy their nearest neighbours, and the change spreads through the whole flock in a moment.',
  },
  relation: {
    formula: '<i>Φ</i> = |<b>u</b><sub>1</sub> + <b>u</b><sub>2</sub> + … + <b>u</b><sub><i>N</i></sub>| / <i>N</i>',
    meaning: 'Give each of the N birds an arrow u of length one in its flight direction and add them up. Φ is 1 when all fly the same way and close to 0 when they fly every which way. The lab shows it as “fly the same way”.',
  },
  tryThis: [
    'In “Starlings” set “Rules” to “Without same direction”. After about ten seconds far fewer than half of the birds fly the same way.',
    'Choose “Who turns first” and follow the colours: red birds began the turn, blue ones came last.',
    'Choose “Ring road” and press “One driver brakes”. With 22 cars a jam grows, with 14 the disturbance fades.',
    'Wait for the jam, then switch on “One calm driver”. After a while nobody has to stop, and the average speed rises.',
    'In “Fireflies” set “How strongly they follow each other” to 0, then to 100, and watch the dots in the chart.',
  ],
  predict: {
    question: 'Twenty-two cars drive around a ring, all at the same speed. One driver brakes for a moment. What happens next?',
    options: [
      'After a few seconds all drive evenly again',
      'A jam forms and moves backwards around the ring',
      'A jam forms and moves along with the cars',
    ],
    answer: 1,
    check: 'Choose “Ring road”, press “One driver brakes” and compare the red patch with the trees.',
    explain: 'Each driver reacts late and brakes harder than the one in front, so the disturbance grows. Cars leave the jam at its front and join it at its back, so the jam itself moves backwards.',
  },
  quiz: [
    {
      q: 'You film a flock of starlings in slow motion. What would you see when the flock turns?',
      options: [
        'All birds turn in exactly the same moment',
        'A few birds turn first, then the turn spreads',
        'The largest bird turns and the rest follow it',
      ],
      answer: 1,
      why: 'A turn begins with a few birds that are close to each other. Their neighbours copy them, and the change runs through a flock of a few hundred in about half a second.',
    },
    {
      q: 'You leave a jam on the motorway and find no accident and no roadworks. What is the best explanation?',
      options: [
        'The road was so full that a small slowdown grew',
        'All drivers got tired at the same place',
        'The jam was moving forward together with you',
      ],
      answer: 0,
      why: 'In dense traffic one touch of the brake can grow from car to car until somebody stops. The jam then wanders backwards, and at some point you reach its front.',
    },
    {
      q: 'Two fireflies hardly notice each other, and their clocks run at quite different speeds. What will happen?',
      options: [
        'They flash together after a few minutes',
        'The slower one stops flashing',
        'They stay out of step',
      ],
      answer: 2,
      why: 'Rhythms fall into step only if the pull between them is strong enough for the difference between their clocks. A weak pull cannot close a large gap.',
    },
  ],
  sources: [
    { title: 'Interaction ruling animal collective behavior depends on topological rather than metric distance: Evidence from a field study', by: 'M. Ballerini et al.', year: 2008, url: 'https://doi.org/10.1073/pnas.0711437105' },
    { title: 'Flocks, herds and schools: A distributed behavioral model', by: 'C. W. Reynolds', year: 1987, url: 'https://doi.org/10.1145/37401.37406' },
    { title: 'Traffic jams without bottlenecks—experimental evidence for the physical mechanism of the formation of a jam', by: 'Y. Sugiyama et al.', year: 2008, url: 'https://doi.org/10.1088/1367-2630/10/3/033001' },
    { title: 'Synchronization of Pulse-Coupled Biological Oscillators', by: 'R. E. Mirollo, S. H. Strogatz', year: 1990, url: 'https://doi.org/10.1137/0150098' },
  ],
};
