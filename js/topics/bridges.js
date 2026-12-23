export default {
  id: 'bridges',
  title: 'Why buildings stand up',
  field: 'physics',
  simple: [
    'Everything on a building has weight, and the ground has to carry it in the end. The building is the way down.',
    'Its parts pass the weight on by pushing on their neighbours or by pulling at them. Stone is good at pushing, steel is good at both.',
    'A building stands when all pushes and pulls cancel at every point, and when its weight stays above its base.',
  ],
  sections: [
    {
      title: 'Push and pull',
      body: [
        '<p>Stand on a stool. Its legs are squeezed. Hang from a rope, and the rope is stretched. Those are the only two ways a straight bar can carry something. Engineers call the first <span class="term" data-def="The force in a part that is being squeezed from both ends.">compression</span> and the second <span class="term" data-def="The force in a part that is being pulled from both ends.">tension</span>.</p>',
        '<p>A beam that lies across a gap does both at once. It bends a little, so its upper side gets shorter and its lower side longer. The middle has almost nothing to do. That is why steel beams are shaped like the letter I, with most of the steel at the top and the bottom.</p>',
      ].join(''),
    },
    {
      title: 'The arch: only push',
      body: [
        '<p>Stone and brick bear a huge push, but tear at a small pull. An <span class="term" data-def="A curved row of stones or bricks that carries its load only by pushing.">arch</span> solves this with its shape. Each wedge presses on the next one, down to both banks, and nothing is pulled. The more weight on top, the more firmly the joints are pressed shut.</p>',
        '<p>The price is a push outwards at the feet. Something heavy has to stand there: a river bank, a thick wall, or the next arch of the row. Tall churches lean on extra supports outside for the same reason.</p>',
      ].join(''),
    },
    {
      title: 'The triangle: a shape that cannot fold',
      body: [
        '<p>Join four bars with pins and you get a square that folds at a touch. Join three, and the shape is fixed. To change it, you would have to stretch or squash a bar. So bridges, cranes, roofs and power pylons are built from triangles. Such a frame is called a <span class="term" data-def="A frame of straight bars joined into triangles, in which each bar is only pushed or pulled.">truss</span>.</p>',
        '<p>Each bar is only pushed or pulled along its length. That uses the steel far better than bending does. A frame of thin bars can carry as much as a solid beam many times its weight.</p>',
      ].join(''),
    },
    {
      title: 'Standing safely on the ground',
      body: [
        '<p>The whole weight of a thing acts as if it were gathered in one point, its <span class="term" data-def="The point where the whole weight of a thing seems to act.">centre of mass</span>. Drop a plumb line from there. If it meets the ground inside the base, the thing stands. If it falls outside, it tips over. A low centre and a wide base make it safe.</p>',
        '<p>For tall buildings the ground is often the weakest part. Soft clay gives way slowly, for years. That is what nearly brought down the tower of Pisa, whose plumb line was never close to the edge.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>A body stays at rest when the forces on it add up to zero, and so do their turning effects (force times distance from any chosen point). For a frame of bars this is applied to every joint. With <i>j</i> joints there are 2<i>j</i> equations, enough for 2<i>j</i> − 3 bars and three supports. The bridge in the lab has 12 joints, so 24 equations for 21 bars. The crane has 39 joints and stands on four supports: 78 equations for 74 bars.</p>',
        '<p>For the arch the lab looks for the line of push that keeps closest to the middle of the stones and is still in balance with all weights. If even the best line leaves the ring, the arch must fall. A half circle under its own weight needs a thickness of at least 0.107 of its radius.</p>',
        '<p>The tower: the plumb line lies <i>h</i> tan <i>θ</i> away from the middle of the base. With <i>h</i> = 22.6 m and a half width of 9.8 m, the limit is at 23.4 degrees.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>The Romans built by experience: the bridge of Alcántara in Spain was finished about the year 106 and carried road traffic until 2025, when a new bridge beside it took over. Around 1675 Robert Hooke found the rule behind it. A chain hangs in a curve in which every link is only pulled. Turn the curve upside down, he wrote, and you have an arch in which every stone is only pushed.</p>',
        '<p>In the 19th century railways needed long, cheap, strong bridges. Engineers such as Squire Whipple and Karl Culmann worked out how to calculate the force in every bar. Some companies did not bother, and dozens of early truss bridges fell down each year.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Stone bridge” the stones are endlessly hard, do not slip, and the sand on top only adds weight. In a real bridge the filling and the side walls also help to hold the ring in shape, so it is stronger than shown. The load acts on about three stones at once.</p>',
        '<p>“Bars and triangles” treats the frames as flat and all joints as free pins. Real joints are welded or riveted and also bend a little. Thin bars under push can buckle sideways, which the lab does not work out. In “Leaning tower” the tower topples on the clay at about 6 degrees. That is a rounded value. The engineers’ own calculation found no room left beyond the tilt of 1990. The early part of the curve of tilt is a rough guess between the few known points.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'An egg is a closed arch. Press it evenly at both ends and it is very hard to crush.',
    'A bookshelf without a back wall sways. One diagonal bar behind it cures that.',
    'A ladder truck puts out side legs before it lifts anybody, to make its base wider.',
    'The frame of a bicycle is made of two triangles.',
  ],
  misconception: {
    wrong: 'The mortar between the stones holds an arch together.',
    right: 'Many old arches were built without any mortar. The weight presses the stones against each other. Mortar only fills the gaps so that the stones touch evenly.',
  },
  relation: {
    formula: 'Σ<i>F</i> = 0 &nbsp; and &nbsp; Σ<i>F</i> · <i>d</i> = 0',
    meaning: 'In anything that stands still, all forces F cancel, and so do all their turning effects (force times distance d from any point).',
  },
  tryThis: [
    'Press “Drive across” and follow the orange line. It rises towards the lorry, but it stays inside the stones.',
    'Press “Take out the top stone”. The arch falls at once. Then press “Build the arch” and see what held it before.',
    'Switch “Bridge made of” to “One flat stone” and raise the load until it breaks. Which side tears?',
    'Choose “Bars and triangles” and move “Where the load is” slowly. Look for slanting bars that change from blue to orange.',
    'Switch off “With diagonals”. The bridge folds, although no bar has broken.',
    'Choose “Leaning tower”, switch on “On solid rock” and find the angle at which it falls.',
  ],
  predict: {
    question: 'An arch of loose stones carries a lorry. You take out the stone at the very top. What happens?',
    options: ['Nothing, the others are heavy enough', 'Only the stones next to it fall', 'The whole arch falls down'],
    answer: 2,
    check: 'Press “Take out the top stone”.',
    explain: 'Every stone is held by the push of its neighbours. If one is missing, the push has nowhere to go, and all the others lose their hold.',
  },
  quiz: [
    {
      q: 'A wooden shelf carries heavy books and bends. Which side of the board is being pulled apart?',
      options: ['The lower side', 'The upper side', 'Both sides equally'],
      answer: 0,
      why: 'The bent board is longer below than above. Its lower side is stretched and its upper side is squeezed. That is why boards crack from below.',
    },
    {
      q: 'You build a gate from four boards, and it sags into a slanted shape. What helps most?',
      options: ['Thicker boards of the same length', 'One more board from corner to corner', 'A second nail in the middle of each board'],
      answer: 1,
      why: 'A square can change its shape without any board getting longer. A diagonal turns it into two triangles, and these cannot fold.',
    },
    {
      q: 'Why is a racing car so low and wide?',
      options: ['So that it weighs less', 'So that it can carry more fuel', 'So that it does not tip over in bends'],
      answer: 2,
      why: 'With a low centre of mass and a wide base, the line of its weight and the push of the bend stay between the wheels, even in fast bends.',
    },
  ],
  sources: [
    { title: 'College Physics 2e, section 9.3: Stability', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/9-3-stability' },
    { title: 'University Physics Volume 1, section 12.2: Examples of Static Equilibrium', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/12-2-examples-of-static-equilibrium' },
    { title: 'ArchLab: a MATLAB tool for the Thrust Line Analysis of masonry arches', by: 'F. Marmo', year: 2021, url: 'https://doi.org/10.1515/cls-2021-0003' },
    { title: 'An update on the Tower of Pisa', by: 'N. Squeglia, C. Viggiani', year: 2022, url: 'https://doi.org/10.1201/9781003308867-49' },
    { title: 'Un viaducto pone fin a la circulación de vehículos por el puente romano de Alcántara (in Spanish)', by: 'The Objective', year: 2025, url: 'https://theobjective.com/economia/transporte/2025-10-20/viaducto-circulacion-puente-romano-alcantara/' },
  ],
};
