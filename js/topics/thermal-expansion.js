export default {
  id: 'thermal-expansion',
  title: 'Warm things grow',
  field: 'physics',
  simple: [
    'Almost everything grows a little when it gets warmer and shrinks when it gets colder.',
    'The reason is that hot atoms shake harder and keep a slightly larger distance from each other.',
    'The change is tiny, but nearly nothing can hold it back. It bends rails, drives thermostats and breaks glass.',
  ],
  sections: [
    {
      title: 'A tiny change with great force',
      body: [
        '<p>Heat a steel rod of one metre by 100 degrees, and it gets 1.2 millimetres longer. You would not see it. But try to stop it: a rod as thick as your thumb would push with the weight of eight tonnes.</p>',
        '<p>This is called <span class="term" data-def="The growth of a body when it gets warmer.">thermal expansion</span>. How much a material grows depends on what it is made of. Aluminium grows twice as much as steel. Glass for the oven grows about a quarter as much. Liquids grow far more than solids, and that is why the liquid in a thermometer climbs.</p>',
      ].join(''),
    },
    {
      title: 'Why atoms need more room',
      body: [
        '<p>In a solid the atoms sit in fixed places, but they never stand still. The hotter it is, the harder they shake. Now something matters that you can feel with your own hands: pressing two atoms together is much harder than pulling them a little apart. So a shaking atom swings farther outwards than inwards. On average, the distance grows.</p>',
        '<p>The atoms themselves do not get bigger. Only the space between them does.</p>',
      ].join(''),
    },
    {
      title: 'Holes grow as well',
      body: [
        '<p>What happens to the hole in a metal ring when you heat it? Many people think that the metal grows into the hole and makes it smaller. It is the other way round. Everything grows as in an enlarged photograph, the hole too.</p>',
        '<p>You can use this in the kitchen. If the metal lid of a jar will not turn, hold it under hot water. The lid grows more than the glass and comes loose. Wheels for railways are fitted in the same way: the hot steel tyre slips over the wheel, cools and grips it for years.</p>',
      ].join(''),
    },
    {
      title: 'Room to move, or put to work',
      body: [
        '<p>Builders must leave room. Bridges have joints, long pipes have loops, and power lines hang lower in summer. Railway tracks today are often welded without gaps. There, heavy sleepers and stones hold the rails so firmly that they cannot move, and the steel has to bear the strain.</p>',
        '<p>Others put the effect to work. A <span class="term" data-def="Two different metals joined into one strip. It bends when its temperature changes.">bimetal strip</span> bends when it gets hot and moves a switch or a pointer. You find it in irons, ovens and circuit breakers.</p>',
        '<p>Trouble starts when one part of a body is hot and another cold. Then the parts pull on each other. This strain is called <span class="term" data-def="The strain in a material when its parts want to grow or shrink by different amounts.">thermal stress</span>, and it can crack a glass in a second.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The growth in length is Δ<i>L</i> = <i>αL</i>Δ<i>T</i>. For steel <i>α</i> is about 12 millionths per degree. A bridge of 100 m that warms by 65 degrees gains 0.000012 × 100 × 65 = 0.078 m.</p>',
        '<p>If it cannot grow, the stress is <i>σ</i> = <i>Eα</i>Δ<i>T</i>. With <i>E</i> = 210,000 N/mm² that is 2.5 N/mm² for each degree. At 35 degrees too much, a steel section of 0.3 m² pushes with 26 million newtons, the weight of 2,700 tonnes.</p>',
        '<p>A bimetal strip of thickness <i>h</i> bends with the curvature 3 Δ<i>α</i> Δ<i>T</i>/(2<i>h</i>), when both halves are equally thick and stiff. In a glass wall the cold layer is pulled with <i>Eα</i>/(1 − <i>ν</i>) times the difference to the average temperature, 0.83 N/mm² per degree in ordinary glass.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Clockmakers were among the first who had to care. In summer the rod of a pendulum gets longer, and the clock runs slow. In 1726 John Harrison built a pendulum from rods of brass and steel whose growth cancelled out. For his ship’s clocks he later used a strip of the same two metals, an early bimetal.</p>',
        '<p>In 1896 Charles Édouard Guillaume found that steel with 36 per cent nickel hardly grows at all. He called it invar, and it earned him the Nobel Prize in Physics in 1920. The formula for the bending strip in our iron was published by Stephen Timoshenko in 1925.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Ball and ring” the growth is drawn 15 times too large, and the picture of the atoms shows it even larger. In “Bridge” the whole bridge has one temperature. A real one is warmer on top than below and bends a little.</p>',
        '<p>In “Iron” time runs six times faster than real, and the strip is drawn too large and bends twice as far. In “Glass” the wall breaks at a fixed pull of 40 newtons per square millimetre. A new glass may take twice as much, a badly scratched one half. And water between 0 and 4 degrees breaks the rule of this page: it shrinks when it gets warmer.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Roofs and wooden floors creak in the evening, because they shrink while they cool.',
    'The Eiffel Tower has 300 metres of iron. By this rule it is about 14 centimetres taller at 40 °C than at 0 °C.',
    'Dentists choose fillings that grow about as much as the tooth, or hot tea would work them loose.',
    'A full tank of petrol can run over when the car stands in the sun.',
  ],
  misconception: {
    wrong: 'The atoms themselves get bigger when a thing gets hot.',
    right: 'The atoms keep their size. They shake harder and stay a little farther apart, so the whole thing grows.',
  },
  relation: {
    formula: 'Δ<i>L</i> = <i>α</i> · <i>L</i> · Δ<i>T</i>',
    meaning: 'The growth ΔL equals the length L times the change of temperature ΔT times α, a number for each material (steel: 0.000012 per degree).',
  },
  tryThis: [
    'Raise “Temperature of the ball” to 400. The ball gets stuck on the ring.',
    'Now raise “Temperature of the ring” to 400 as well. The hole has grown, and the ball slips through.',
    'Choose “Bridge” and move “Temperature of the bridge” from −20 to 50. Read the ruler at the red pointer.',
    'Switch on “Joint jammed with stones” and make it hot.',
    'Choose “Iron” and watch the graph. Compare it with “Damp shirt” switched on.',
    'Choose “Glass” and press “Pour water into the glass”. Find a thickness and a temperature at which ordinary glass survives.',
  ],
  predict: {
    question: 'A ball just fits through a metal ring. Now you heat only the ring. What happens to the hole?',
    options: ['It gets smaller, the metal grows inwards', 'It gets wider', 'It stays the same, only the outer edge grows'],
    answer: 1,
    check: 'Raise “Temperature of the ring” to 400 and watch the hole, or the blue line in the graph.',
    explain: 'All distances in the ring grow, also those around the hole. Think of the ring as a bent rod: when it gets longer, the circle gets wider.',
  },
  quiz: [
    {
      q: 'Why does the strip in an iron bend when it gets hot?',
      options: ['One of its two metals grows more than the other', 'Hot metal gets soft and gives way', 'The electric current pulls it upwards'],
      answer: 0,
      why: 'The two metals are joined and cannot slide. The side that grows more ends up on the outside of the curve.',
    },
    {
      q: 'Which glass breaks most easily when you pour boiling water into it?',
      options: ['A thin one made of oven glass', 'A thin one made of ordinary glass', 'A thick one made of ordinary glass'],
      answer: 2,
      why: 'In a thick wall one side is hot while the other is still cold for a long time. The difference makes the glass pull itself apart.',
    },
    {
      q: 'A steel bridge is twice as long as another. How much more does it grow on the same hot day?',
      options: ['The same amount', 'Twice as much', 'Four times as much'],
      answer: 1,
      why: 'Every metre of steel grows by the same small amount. Twice as many metres give twice the growth.',
    },
  ],
  sources: [
    { title: 'College Physics 2e, section 13.2: Thermal Expansion of Solids and Liquids', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/13-2-thermal-expansion-of-solids-and-liquids' },
    { title: 'University Physics Volume 2, section 1.3: Thermal Expansion', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/1-3-thermal-expansion' },
    { title: 'Analysis of Bi-Metal Thermostats', by: 'S. Timoshenko', year: 1925, url: 'https://doi.org/10.1364/josa.11.000233' },
    { title: 'Tempered glass and thermal shock of ceramic materials', by: 'L. R. Bunnell', year: 1992, url: 'https://ntrs.nasa.gov/citations/19920021022' },
  ],
};
