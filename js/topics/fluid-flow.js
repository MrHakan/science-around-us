export default {
  id: 'fluid-flow',
  title: 'Flowing liquids and gases',
  field: 'physics',
  simple: [
    'Liquids and gases flow when the pressure behind them is higher than the pressure in front of them.',
    'Where a full pipe gets narrow, the same amount has to pass faster, and the pressure there drops.',
    'Every flow rubs against its walls and against itself. That is why honey creeps and a long hose gives a weak jet.',
  ],
  sections: [
    {
      title: 'What goes in must come out',
      body: [
        '<p>Water can hardly be squeezed. So if half a litre enters a full pipe each second, half a litre must leave it each second, and just as much must pass every place in between.</p>',
        '<p>In a narrow place there is less room side by side. The water has to hurry. Half the width means a quarter of the area, and four times the speed. You see it in rivers: slow and lazy where they are wide, fast in a gorge.</p>',
      ].join(''),
    },
    {
      title: 'Faster water presses less',
      body: [
        '<p>To make the water faster, something must push it forwards. That something is <span class="term" data-def="How hard a liquid or gas pushes on each piece of a surface.">pressure</span>: there is more of it before the narrow place than inside. So the fast water in the narrow part has less pressure left.</p>',
        '<p>Many people expect the opposite, because they think of water being squashed together. The upright tubes in the lab settle it. The water stands lowest where the pipe is narrow. This link between speed and pressure is known as <span class="term" data-def="In a steady flow the pressure is low where the speed is high, and high where the speed is low.">Bernoulli’s principle</span>.</p>',
      ].join(''),
    },
    {
      title: 'Rubbing costs pressure',
      body: [
        '<p>At the wall of a pipe the water stands still. Each layer farther in slides over the one beside it. This sliding costs pressure all along the pipe. How much depends on how thick or runny a liquid is. The word for that is <span class="term" data-def="How strongly a liquid resists flowing. Honey has a high one, water a low one.">viscosity</span>.</p>',
        '<p>In a garden hose the losses grow quickly with the speed. Put your thumb on the end, and less water flows, so less is lost. The saved pressure shoots the rest out fast.</p>',
        '<p>In honey the big sugar molecules hold on to each other. Warm them, and they let go more easily.</p>',
      ].join(''),
    },
    {
      title: 'A liquid as a messenger',
      body: [
        '<p>A liquid that is shut in passes any pressure on to every corner. That is how the brakes of a car work. A small piston presses on a special liquid, the brake fluid. At the wheels the same pressure acts on pistons that are much wider, and makes a much larger force there.</p>',
        '<p>Nothing is won for free. The small piston has to move a long way so that the large ones move a little. Diggers, car lifts and the flaps of an aeroplane use the same trick. It is called <span class="term" data-def="Using a liquid under pressure to pass on a force and make it larger.">hydraulics</span>.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Equal flow everywhere means <i>A</i><sub>1</sub><i>v</i><sub>1</sub> = <i>A</i><sub>2</sub><i>v</i><sub>2</sub>. Without rubbing, <i>p</i> + ½<i>ρv</i><sup>2</sup> + <i>ρgh</i> stays the same along the flow. In the lab, 0.5 litres per second in a pipe of 4 cm move at 0.4 m/s. In a waist of 2 cm it is 1.6 m/s, and the water in the tube stands (1.6² − 0.4²)/2<i>g</i> = 12 cm lower.</p>',
        '<p>A thick liquid in a thin pipe follows Poiseuille’s law: <i>Q</i> = π<i>r</i><sup>4</sup>Δ<i>p</i>/(8<i>μL</i>). Half the radius lets only a sixteenth through. That is why a slightly narrowed blood vessel matters so much.</p>',
        '<p>In the brake, <i>F</i><sub>2</sub>/<i>F</i><sub>1</sub> = <i>A</i><sub>2</sub>/<i>A</i><sub>1</sub>. Pistons of 54 and 22 mm give a factor of 6.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Blaise Pascal found around 1650 that a closed liquid passes pressure on in all directions. He is said to have burst a barrel by pouring a little water into a long thin tube on top of it. Daniel Bernoulli measured the pressure in flowing water with small side tubes, a method that doctors soon tried on arteries, and published his law in 1738.</p>',
        '<p>In 1797 Giovanni Battista Venturi described how a narrow waist sucks in liquid from the side. The French doctor Jean Poiseuille worked out the flow through thin tubes about 1840, because he wanted to understand how blood moves.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Narrow pipe” all water in a cross-section moves at one speed, and the pipe is drawn thicker than its scale. A small loss behind the waist is an estimate. In “Garden hose” the losses in the tap and in a hose 13 mm wide follow a rule of thumb, and the drops feel the air only a little.</p>',
        '<p>“Car brake” shows one wheel and treats all four alike. Real cars brake harder in front, and they have two separate brake circuits, so that one still works if the other leaks. In “Honey” the stickiness follows one rule for an average honey. Real honey differs a lot with its water content.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A shower curtain moves inwards. In a computer model the spray set the air whirling, and in the middle of the whirl the pressure was low.',
    'An old perfume sprayer with a rubber ball sucks the perfume up from its bottle with a jet of fast air.',
    'Many a dentist’s chair rises on a hydraulic piston.',
    'Motor oil comes in different grades, because it must not get too thick in winter or too thin in a hot engine.',
  ],
  misconception: {
    wrong: 'In a narrow part of a pipe the pressure is higher, because the water is squeezed together there.',
    right: 'The pressure is lower there. Water is hardly squeezed at all. It gets faster, and the pressure pays for that.',
  },
  relation: {
    formula: '<i>A</i><sub>1</sub><i>v</i><sub>1</sub> = <i>A</i><sub>2</sub><i>v</i><sub>2</sub>, &nbsp; <i>p</i> + ½<i>ρv</i><sup>2</sup> = constant',
    meaning: 'The same volume passes every cross-section A at the speed v; where the speed is higher, the pressure p is lower. ρ is the density. Level pipe, no friction.',
  },
  tryThis: [
    'Follow the red water. In the narrow part it stretches out and rushes, then it gathers again.',
    'Pull “Width of the narrow part” up to 100. All tubes stand almost equally high.',
    'Choose “Garden hose” and close “Opening the thumb leaves” step by step until the flowers get water.',
    'Set the opening back to 100 and “Length of the hose” to 2. The open end squirts almost twice as fast as with 15 metres.',
    'Choose “Car brake”, press with 100 N, then change “Width of the big pistons” and watch the last two bars of the graph.',
    'Choose “Honey”, set “Temperature of the honey” to 40 and press “Start again”. Count the seconds.',
  ],
  predict: {
    question: 'Water flows through a pipe with a narrow waist. In which of the upright tubes does it stand lowest?',
    options: ['In the one before the waist', 'In the one at the waist', 'In the one behind the waist'],
    answer: 1,
    check: 'Choose “Narrow pipe” and look at the red floats on top of the water.',
    explain: 'At the waist the water is fastest. Part of the pressure was used up to make it fast, so less is left to hold up the water in the tube.',
  },
  quiz: [
    {
      q: 'A river flows from a wide plain into a narrow gorge. What happens to the water?',
      options: ['It slows down, because it gets jammed', 'It keeps its speed and rises only a little', 'It speeds up, because the same amount must pass'],
      answer: 2,
      why: 'As much water must pass through the gorge each second as arrives from the plain. With less room, it has to go faster.',
    },
    {
      q: 'Why must there be no air in the pipes of a car brake?',
      options: ['Air can be squeezed and swallows the push', 'Air makes the fluid rust the pistons', 'Air makes the fluid flow too fast'],
      answer: 0,
      why: 'Brake fluid hands on the pressure because it can hardly be squeezed. A bubble gives way instead, so the pedal moves but little pressure arrives.',
    },
    {
      q: 'You want honey to run from the jar more quickly. What works best?',
      options: ['Stirring it with a cold spoon', 'Standing the jar in warm water', 'Pouring it from a greater height'],
      answer: 1,
      why: 'Warmth loosens the grip between the sugar molecules. From 20 to 40 degrees honey becomes about ten times runnier.',
    },
  ],
  sources: [
    { title: 'College Physics 2e, section 12.1: Flow Rate and Its Relation to Velocity', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/12-1-flow-rate-and-its-relation-to-velocity' },
    { title: 'College Physics 2e, section 12.2: Bernoulli’s Equation', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/12-2-bernoullis-equation' },
    { title: 'Student reasoning in hydrodynamics: Bernoulli’s principle versus the continuity equation', by: 'C. Schäfle, C. Kautz', year: 2021, url: 'https://doi.org/10.1103/physrevphyseducres.17.010147' },
    { title: 'An approach to the Venturi effect by historical instruments', by: 'A. Agliolo Gallitto et al.', year: 2021, url: 'https://doi.org/10.1088/1361-6552/abc8fa' },
    { title: 'College Physics 2e, section 11.5: Pascal’s Principle', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/11-5-pascals-principle' },
  ],
};
