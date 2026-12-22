export default {
  id: 'projectiles',
  title: 'Throws and falling curves',
  field: 'physics',
  simple: [
    'A thrown ball does two things at once. It moves forwards, and it falls. Neither motion disturbs the other.',
    'Forwards it keeps its speed. Downwards it gets faster and faster. Together they draw the well-known arc.',
    'The same curve is in every throw, every jump, the water of a fountain and the sparks of a grinder.',
  ],
  sections: [
    {
      title: 'Two motions that ignore each other',
      body: [
        '<p>Roll a marble off a table. At the edge it does not stop and then drop. It moves on and falls at the same time.</p>',
        '<p>Sideways, nothing pushes or pulls it once it has left the table. So it covers the same distance in every tenth of a second. Downwards, <span class="term" data-def="The pull of the Earth on everything near it.">gravity</span> pulls all the time. So the marble falls a little farther in every tenth of a second than in the one before.</p>',
        '<p>A marble that you drop from the edge at the same moment falls in exactly the same way. Both hit the floor together. The sideways speed changes where the marble lands, not when.</p>',
      ].join(''),
    },
    {
      title: 'The shape of a throw',
      body: [
        '<p>Even steps sideways and growing steps downwards add up to a curve called a <span class="term" data-def="The curve of a thrown ball or the jet of a fountain. Both sides are mirror images.">parabola</span>. A ball thrown upwards climbs, gets slower, stops climbing at the top, and falls. The way down is the mirror image of the way up.</p>',
        '<p>At the top the ball is not standing still. It has lost its upward speed for an instant, but it keeps all of its sideways speed.</p>',
        '<p>Anything that flies like this, without an engine and without wings, is called a <span class="term" data-def="Something that has been thrown or shot and then moves on without an engine.">projectile</span>.</p>',
      ].join(''),
    },
    {
      title: 'How to throw far',
      body: [
        '<p>To get far you need speed forwards and time in the air. A flat throw has the speed but no time. A steep throw has the time but no speed. In between lies the best angle: 45 degrees, if the ball lands at the height where it started.</p>',
        '<p>Most throws start at the height of a hand. Then a slightly flatter throw wins. People also throw harder when they throw flat. That is why shot putters use 30 to 40 degrees and long jumpers only about 20.</p>',
      ].join(''),
    },
    {
      title: 'When air joins in',
      body: [
        '<p>The mirror image is only perfect without air. <span class="term" data-def="The push of the air against anything that moves through it.">Air resistance</span> steals speed all the way. A steel ball hardly notices it, because it is heavy for its size. A table tennis ball loses half its speed within a few metres, and drops steeply at the end.</p>',
        '<p>A good arc also helps you hit a target from above. A basketball that comes down steeply finds a round, open ring. A flat one finds a narrow slit.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Split the starting speed <i>v</i> into two parts: <i>v</i> cos <i>θ</i> forwards and <i>v</i> sin <i>θ</i> upwards. Then <i>x</i> = <i>v</i> cos <i>θ</i> · <i>t</i> and <i>y</i> = <i>v</i> sin <i>θ</i> · <i>t</i> − ½<i>gt</i><sup>2</sup>. On flat ground the ball lands after <i>t</i> = 2<i>v</i> sin <i>θ</i> / <i>g</i>, at the distance <i>v</i><sup>2</sup> sin 2<i>θ</i> / <i>g</i>. The sine is largest when 2<i>θ</i> is 90 degrees.</p>',
        '<p>At 12 m/s and 45 degrees this gives 14.7 metres. A fall from 2 metres takes √(2<i>h</i>/<i>g</i>) = 0.64 seconds, whatever the sideways speed. For a hand at height <i>h</i> the best angle follows from tan <i>θ</i> = <i>v</i> / √(<i>v</i><sup>2</sup> + 2<i>gh</i>).</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>For a long time people drew the path of a cannonball as a straight line that ends in a steep fall. Probably in 1592, Guidobaldo del Monte and Galileo Galilei threw an inked ball across a steep board. Its marks showed an even curve, with both sides alike.</p>',
        '<p>In 1608 Galileo rolled balls down a ramp and off a table, and measured where they landed. The distances came close to what two independent motions should give. He published this idea in 1638.</p>',
        '<p>Evangelista Torricelli then worked out tables for gunners. In practice they were often wrong, because fast cannonballs are slowed strongly by the air. The first good measurements of that came from Benjamin Robins in the 1740s.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Throw far” the balls are drawn larger than they are. The air pushes only against the motion: spin, which can lift or bend a flight, is missing. For the athlete we use a rule measured with shot putters: 1.7 m/s less speed for every radian (57 degrees) of extra angle.</p>',
        '<p>“Dropped and fired” ignores the air altogether, and the start of both balls is exact. In “Free throw” the ball is a stiff ball without backspin, the shooter always aims 5 centimetres behind the middle of the ring, and all mistakes are random. A real shooter makes mistakes of their own kind, so the best angle differs from person to person.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The jet of a drinking fountain is a parabola that stands still in the air.',
    'A long jumper cannot change the path of the body after take-off, however much the legs move.',
    'Sprinklers throw their water at a slope of less than 45 degrees, because small drops are slowed by the air.',
    'If you drop a key in a moving train, it lands at your feet: it keeps the forward speed of the train.',
  ],
  misconception: {
    wrong: 'A ball that is shot sideways stays up longer, because its speed carries it.',
    right: 'Sideways speed does not hold anything up. A ball shot level falls just as fast as one that you drop; it only lands farther away.',
  },
  relation: {
    formula: '<i>x</i> = <i>v</i> cos <i>θ</i> · <i>t</i>, &nbsp; <i>y</i> = <i>h</i> + <i>v</i> sin <i>θ</i> · <i>t</i> − ½<i>gt</i><sup>2</sup>',
    meaning: 'Position after the time t for a throw with speed v at the angle θ from the height h. The two lines share only the time.',
  },
  tryThis: [
    'Press “Throw” and watch the arrows. The blue one keeps its length during the whole flight. The red one shrinks, turns over and grows.',
    'Set “Angle” to 30, then to 60. Two very different curves, nearly the same landing spot.',
    'Pull “Height of the hand” up to 2.4. The top of the graph moves to a flatter angle.',
    'Change “What flies” to “Table tennis ball” and raise “Speed” from 12 to 14. The ball gains only about one metre, because the air pushes back harder. The steel ball gains five.',
    'Choose “Dropped and fired” and switch on “On the Moon”. Everything takes longer, but the white bars stay level.',
    'Choose “Free throw” and press “Take 40 free throws” at 42, then at 57 degrees. Then make the hand steadier.',
  ],
  predict: {
    question: 'One ball is dropped. At the same moment another one is fired sideways from the same height. Which one touches the floor first?',
    options: ['The dropped ball', 'Both at the same time', 'The fired ball'],
    answer: 1,
    check: 'Choose “Dropped and fired” and press “Throw”. Try several speeds.',
    explain: 'Gravity pulls both balls down in the same way. The sideways speed takes the fired ball farther, but it does not change how quickly it falls.',
  },
  quiz: [
    {
      q: 'You throw a ball in a high arc to a friend. What is its speed at the very top of the arc?',
      options: ['Zero, it stops for a moment', 'The highest of the whole flight', 'Only the sideways part is left'],
      answer: 2,
      why: 'At the top the ball is neither climbing nor falling. But it still moves towards your friend with its sideways speed, which never changed.',
    },
    {
      q: 'Why does an athlete put the shot at less than 45 degrees?',
      options: ['The hand starts high and pushes harder on a flat throw', 'A heavy ball falls faster than a light one', 'The air would push a steep throw back'],
      answer: 0,
      why: 'Starting at shoulder height gives extra time in the air, and an arm can push harder when it does not have to lift. Both favour a flatter throw.',
    },
    {
      q: 'In a train at steady speed you throw a coin straight up. Where does it come down?',
      options: ['Behind you', 'In your hand', 'In front of you'],
      answer: 1,
      why: 'The coin has the forward speed of the train and keeps it while it flies. You move just as fast, so it lands in your hand.',
    },
  ],
  sources: [
    { title: 'College Physics 2e, section 3.4: Projectile Motion', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/3-4-projectile-motion' },
    { title: 'Optimum release angle in the shot put', by: 'N. P. Linthorne', year: 2001, url: 'https://doi.org/10.1080/02640410152006135' },
    { title: 'Optimum take-off angle in the long jump', by: 'N. P. Linthorne et al.', year: 2005, url: 'https://doi.org/10.1080/02640410400022011' },
    { title: 'The physics of an optimal basketball free throw', by: 'I. Barzykina', year: 2017, url: 'https://arxiv.org/abs/1702.07234' },
    { title: 'Hunting the White Elephant: When and How did Galileo Discover the Law of Fall?', by: 'J. Renn, P. Damerow, S. Rieger', year: 2000, url: 'https://doi.org/10.1017/s0269889700003859' },
  ],
};
