export default {
  id: 'semiconductors',
  title: 'Chips, LEDs and solar cells',
  field: 'physics',
  simple: [
    'Metal lets electricity through and glass blocks it. Silicon is in between, and we can choose how well it conducts.',
    'A pinch of other atoms gives silicon spare electrons, or empty places for them. Where two such pieces meet, charge can pass in one direction only.',
    'This one-way border turns light into electricity in solar cells and electricity into light in LEDs. With a voltage as a switch, it does the sums in every chip.',
  ],
  sections: [
    {
      title: 'Between metal and glass',
      body: [
        '<p>In a metal, countless electrons are free to move, so electricity flows easily. In glass every electron is held tight, and nothing flows. A <span class="term" data-def="A material that conducts electricity much worse than metal and much better than glass. Silicon is the best known.">semiconductor</span> lies between the two. The most important one is silicon, which makes up about a quarter of the Earth’s crust. Sand is full of it.</p>',
        '<p>In a silicon crystal each atom has four neighbours. It shares its four outer electrons with them, so every electron has a job. In pure silicon hardly any are left over to carry a current. But a little energy, from warmth or light, can tear one free.</p>',
        '<p>Behind it stays an empty place, called a <span class="term" data-def="An empty place in a crystal where an electron is missing. It wanders through the crystal like a positive charge.">hole</span>. A neighbouring electron can slip into it, and then the empty place is one step further. So holes wander through the crystal as well, like the gap in a sliding puzzle.</p>',
      ].join(''),
    },
    {
      title: 'A pinch of something else',
      body: [
        '<p>Swap one silicon atom in five million for phosphorus. Phosphorus has five outer electrons, and only four are needed. The fifth is free. That tiny change makes the crystal conduct several hundred thousand times better. Adding foreign atoms on purpose is called <span class="term" data-def="Adding a tiny, exact amount of other atoms to a semiconductor to give it free electrons or holes.">doping</span>.</p>',
        '<p>Boron has only three outer electrons. Each boron atom leaves a hole. So there are two kinds of doped silicon: one with free electrons and one with free holes. Both are neutral as a whole, because the foreign atoms carry the matching charge in their cores.</p>',
      ].join(''),
    },
    {
      title: 'The one-way border',
      body: [
        '<p>Things get useful where the two kinds touch. At the border, free electrons and holes meet and cancel. What remains is a thin zone with a built-in push. It drives electrons to one side and holes to the other. A part with one such border is called a <span class="term" data-def="An electric part that lets current through in one direction and blocks it in the other.">diode</span>.</p>',
        '<p>Connect a battery one way round, and it overcomes the push: current flows. Turn the battery, and it adds to the push: nothing flows. Chargers use this to turn the back-and-forth current from the wall into the steady current that a phone needs.</p>',
        '<p>In a solar cell, light tears electrons free near the border. The two layers sort them. The front layer lets electrons through but hardly any holes, and the back layer does the opposite. So electrons gather at the front and holes at the back. If you join the two sides by a wire, the electrons run back through it. That is the current from the panel. One cell gives only about half a volt, so a panel links sixty or more in a row.</p>',
      ].join(''),
    },
    {
      title: 'Light without a hot wire',
      body: [
        '<p>An <span class="term" data-def="Light-emitting diode: a diode made of a crystal in which electrons give off light when they drop into holes.">LED</span> is a solar cell run backwards. A battery pushes electrons and holes towards the border. When an electron drops into a hole, it loses energy, and this energy leaves as light. The crystal decides how much energy that is, and so it decides the colour.</p>',
        '<p>An old bulb heats a wire until it glows. That works, but nearly everything it sends out is heat. An LED needs no hot wire. It gets warm as well, but it wastes far less, so it needs about one eighth of the power for the same light. Silicon itself is bad at making light. LEDs use other crystals, such as gallium nitride for blue.</p>',
      ].join(''),
    },
    {
      title: 'Switches that switch switches',
      body: [
        '<p>A <span class="term" data-def="A tiny electric switch without moving parts. A voltage at one contact decides whether current flows between two others.">transistor</span> is a piece of silicon with three contacts. A voltage on the middle one, the gate, opens or closes the way between the other two. Nothing in it has to move, so it can switch billions of times a second, and it wears out only very slowly.</p>',
        '<p>The way out of one transistor can feed the gate of the next. This lets switches control switches. A few of them can answer a question such as “are both inputs on?”. A few dozen can add. If on means 1 and off means 0, everything a computer does comes down to such steps, done very many times and very fast.</p>',
        '<p>All the transistors of a chip are made at once. Light prints the pattern through a mask, layer after layer, like a photograph. That is why ten billion of them can cost less than a pair of shoes.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1874 Ferdinand Braun noticed that some crystals let current through in one direction only. Nobody could explain it for more than sixty years. Quantum physics described electrons in crystals around 1930, and in 1938 Boris Davydov, Nevill Mott and Walter Schottky each explained the one-way effect. In 1940 Russell Ohl at Bell Labs shone a light on a cracked piece of silicon and measured a surprising voltage. The crack happened to separate two kinds of silicon: he had found the border.</p>',
        '<p>At the same company, John Bardeen and Walter Brattain built the first transistor in December 1947, in a group led by William Shockley. The first practical solar cell followed in 1954 and turned 6 % of the sunlight into electricity. In 1958 Jack Kilby put several parts on one piece of crystal, the first integrated circuit.</p>',
        '<p>Red LEDs came in 1962. Blue took thirty years longer, because good crystals of gallium nitride were so hard to grow. Isamu Akasaki, Hiroshi Amano and Shuji Nakamura managed it, and received the Nobel Prize in 2014.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Solar cell” the slice is drawn several hundred times too thick, and the upper layer more than ten thousand times: really it is less than a thousandth of a millimetre thin. The lab shows one electron for about a billion billion real ones. In the lab each one finds its way. In a real cell a few in a hundred are lost, and glass and metal send some light back. Current and voltage are calculated for a cell of 16 by 16 centimetres that turns about 21 % of full sunlight into electricity.</p>',
        '<p>“Inside an LED” shows height as energy, not as a place. Real LEDs have very thin extra layers in the middle that trap electrons and holes together. The numbers in “Two lamps” are typical values. Very good LEDs need only half as much.</p>',
        '<p>“One switch” is a simple flat transistor. In the newest chips the gate wraps around thin fins or sheets of silicon. The “Adding machine” follows a real circuit of 28 transistors per column, but slowed down more than ten billion times.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A solar calculator runs on the light of a desk lamp.',
    'The remote control of a television sends its commands with an LED that shines in invisible infrared.',
    'The camera in a phone is a chip in which light sets electrons free, millions of tiny spots side by side.',
    'A phone charger contains diodes that turn alternating current from the wall into direct current.',
    'LED traffic lights need so little power that they can keep running on a battery during a power cut.',
  ],
  misconception: {
    wrong: 'A solar panel works with the heat of the Sun, so it is best on the hottest days.',
    right: 'It works with light, not with heat. A warm panel even gives a little less power. A cold, clear day in spring is ideal.',
  },
  relation: {
    formula: '<i>E</i> = <i>h</i> <i>c</i> / <i>λ</i>',
    meaning: 'The energy E of one packet of light depends on its wavelength λ (h and c are constants). In electronvolts it is about 1,240 divided by the wavelength in nanometres. Silicon needs at least 1.12 electronvolts to free an electron, so light longer than about 1,100 nanometres passes through.',
  },
  tryThis: [
    'In “Solar cell”, change the “Kind of light” to “Long heat rays”. The rays go straight through the slice and the lamp goes out.',
    'Pull “Strength of the light” down to 50 %. The current halves, but the voltage hardly changes.',
    'Choose “Silicon crystal” and compare “Phosphorus” with “Boron”. One leaves an electron over, the other an empty place that wanders.',
    'Choose “Inside an LED” and switch the “Battery” to “Wrong way round”. The step between the two sides grows, and the light goes out.',
    'In “Adding machine”, set both numbers to 7. Count the lamps: 8 + 4 + 2 = 14.',
  ],
  predict: {
    question: 'A solar cell gives almost 10 amperes in full sunlight. A thin cloud cuts the light to half. What happens to the current and the voltage?',
    options: [
      'Both drop to half',
      'The current halves, the voltage hardly changes',
      'The voltage halves, the current hardly changes',
    ],
    answer: 1,
    check: 'Choose “Solar cell” and pull “Strength of the light” from 100 % to 50 %. Read the current and the voltage.',
    explain: 'Half as many packets of light free half as many electrons, so the current halves. The voltage comes from the border between the two layers, and that stays almost the same.',
  },
  quiz: [
    {
      q: 'Why do makers add one phosphorus atom to millions of silicon atoms?',
      options: [
        'It brings a spare electron that can carry current',
        'It makes the crystal harder, so it does not break',
        'It gives the chip its dark blue colour',
      ],
      answer: 0,
      why: 'Phosphorus has five outer electrons, but the crystal needs only four. The fifth is free to move. Even one such atom in five million changes how well silicon conducts by several hundred thousand times.',
    },
    {
      q: 'What sets the colour of a red or a blue LED?',
      options: [
        'The colour of its plastic cover',
        'How hot the crystal gets',
        'How much energy an electron loses in the crystal',
      ],
      answer: 2,
      why: 'Each electron drops across the same energy gap and gives off one packet of light with that energy. A small gap gives red, a big gap gives blue. Many LEDs have a clear cover and still shine in one colour.',
    },
    {
      q: 'A chip has no moving parts. How does a transistor switch a current on?',
      options: [
        'Heat melts a tiny bridge between the contacts',
        'A voltage on the gate gathers electrons into a path',
        'Light shines on the silicon and makes it conduct',
      ],
      answer: 1,
      why: 'A positive gate attracts electrons to the surface just below it. They form a thin conducting path between the two contacts. When the voltage goes away, the path disappears at once.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 3, section 9.6: Semiconductors and Doping', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/9-6-semiconductors-and-doping' },
    { title: 'University Physics Volume 3, section 9.7: Semiconductor Devices', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/9-7-semiconductor-devices' },
    { title: 'The Nobel Prize in Physics 1956', by: 'Nobel Prize Outreach', url: 'https://www.nobelprize.org/prizes/physics/1956/summary/' },
    { title: 'The Nobel Prize in Physics 2014: Popular information', by: 'Nobel Prize Outreach', url: 'https://www.nobelprize.org/prizes/physics/2014/popular-information/' },
    { title: 'The Nobel Prize in Physics 2000: Popular information', by: 'Nobel Prize Outreach', url: 'https://www.nobelprize.org/prizes/physics/2000/popular-information/' },
  ],
};
