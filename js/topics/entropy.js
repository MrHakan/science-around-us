export default {
  id: 'entropy',
  title: 'Heat flows and disorder grows',
  field: 'physics',
  simple: [
    'Heat always spreads from warm things to cooler ones on its own, and never gathers back into a hot spot by itself.',
    'This happens because there are vastly more ways for particles and energy to spread out evenly than to stay bunched up.',
    'It explains why coffee cools, ice melts, engines always waste some heat, and everyday time runs in one direction.',
  ],
  sections: [
    {
      title: 'Why heat only goes one way',
      body: [
        '<p>Leave a mug of hot coffee on a table and it cools to room temperature. Drop an ice cube into water and it melts. Neither ever runs backwards on its own. A lukewarm mug never steals warmth from the room to boil itself, even though energy conservation alone would allow it.</p>',
        '<p>That one-way rule is the <span class="term" data-def="The rule of physics that heat spreads from hot to cold on its own and total entropy never drops in an isolated system.">second law of thermodynamics</span>. In any isolated system, heat spreads from warmer places to cooler ones. A quantity called <span class="term" data-def="A measure of how many microscopic arrangements of particles look the same from the outside.">entropy</span> climbs until everything reaches a steady balance called <span class="term" data-def="The steady state when two touching objects reach the same temperature and no net heat flows between them.">thermal equilibrium</span>.</p>',
      ].join(''),
    },
    {
      title: 'Why spreading out wins by sheer numbers',
      body: [
        '<p>People often call entropy “disorder”, but a clearer picture is counting arrangements. Imagine gas molecules bouncing inside a box split into a left half and a right half.</p>',
        '<p>With 10 particles, there is only 1 arrangement where all 10 sit on the left out of 1 024 equally likely ways. With 60 particles, the chance of finding all of them on the left drops to 1 in about 1.2 × 10<sup>18</sup> — over a billion billion. A real room holds roughly 10<sup>27</sup> air molecules, so evenly spread arrangements outnumber the crowded one by a margin too huge to write down.</p>',
        '<p>Heat flows for the same reason. Fast molecules on the hot side strike the dividing wall and make its atoms jiggle harder, which kicks slower molecules on the cold side. Sharing energy broadly across all molecules can happen in vastly more ways than hoarding it on one side, so the two temperatures meet.</p>',
      ].join(''),
    },
    {
      title: 'Why engines always waste some heat',
      body: [
        '<p>Because heat flows naturally from hot to cold, you can tap that flow to do useful work. That is how a power station spins a turbine or a car engine pushes a piston.</p>',
        '<p>Yet no engine working between a hot source and a cold sink can turn all incoming heat into work. Some heat must always leave into cooler surroundings so total entropy does not decrease. Power plants need cooling towers and cars need radiators because some waste heat is a tax charged by the second law, not just poor engineering.</p>',
      ].join(''),
    },
    {
      title: 'The arrow of time',
      body: [
        '<p>Every single collision between two atoms works equally well played backwards or forwards. Yet the everyday world has a clear <span class="term" data-def="The one-way direction of everyday events, from neat and concentrated toward mixed and spread out.">arrow of time</span>: smoke disperses, eggs scramble, perfume fills a room and people grow older.</p>',
        '<p>That one-way direction comes from probability and from our universe starting in a remarkably low-entropy state. The second law draws the line between what can happen on its own and what needs work from outside.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>The second law grew out of efforts to get more work from steam engines. In 1824, French engineer Sadi Carnot showed that the best possible efficiency of an ideal, friction-free engine depends only on the temperatures of its hot and cold sides. In the 1850s, Lord Kelvin and Rudolf Clausius turned this into the limit 1 − <em>T</em><sub>cold</sub> / <em>T</em><sub>hot</sub> (with temperatures in kelvin). In 1854, Clausius also stated that heat cannot flow spontaneously from cold to hot, and coined “entropy” in 1865. In the 1870s, Ludwig Boltzmann linked entropy to atomic motion with <em>S</em> = <em>k</em><sub>B</sub> ln <em>W</em>, carved on his gravestone in Vienna.</p>',
        '<p>In a famous 1959 lecture, physicist and novelist C. P. Snow said asking an educated person to describe the second law was like asking if they had ever read Shakespeare. Every heat engine, fridge and chemical reaction obeys it. In 2002, an experiment with a single microscopic bead in a laser trap even saw brief, tiny dips in entropy. A rule from the 1990s, the fluctuation theorem, predicts them.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Hot coffee”, energy moves only by hopping from ball to ball, and the room is a closed box not much bigger than the mug. A real mug also cools because warm air rises, steam escapes and the mug glows with invisible heat radiation. A real room is so large that it hardly gets warmer.</p>',
        '<p>“Gas in a box” has at most 200 particles instead of the roughly 10<sup>23</sup> molecules in a real container. They meet the walls and are knocked aside at random, but they do not attract each other. With so few particles, the counts on both sides wobble a lot.</p>',
        '<p>In “Stirring an egg” the whisk moves the egg by an exact rule that can be run backwards, plus a small random step for every ball. In “Boiling an egg”, nine short chains stand for the many kinds of protein in egg white, which unfold one after another between about 60 and 85 °C.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A hot pan left on a stove cools while warming the air around it until both reach the same temperature.',
    'A drop of food colouring in still water spreads into an even tint and never gathers back into a neat drop.',
    'A fridge cools food inside only by using electricity to pump even more heat out through the warm coils at the back.',
    'Opening a perfume bottle lets scent molecules wander across the room through random collisions alone.',
  ],
  misconception: {
    wrong: 'Living things build ordered bodies and cells, so life violates the second law of thermodynamics.',
    right: 'Living things are not isolated systems. They take in concentrated energy from sunlight or food and release more entropy as heat and waste into their surroundings, so total entropy still rises.',
  },
  relation: {
    formula: '<i>S</i> = <i>k</i><sub>B</sub> ln <i>W</i>',
    meaning: 'Boltzmann’s entropy formula: entropy S grows with the logarithm of W, the number of microscopic particle arrangements that match the same large-scale state. k<sub>B</sub> is Boltzmann’s constant, 1.38 × 10⁻²³ J/K.',
  },
  tryThis: [
    'In “Hot coffee”, press “Start again” and watch the two curves meet. Then raise “Hops per second” to 8. The packets hop wildly, yet the temperatures stay the same.',
    'Choose “Gas in a box” and set “Number of particles” to 3. Count how often all three are back on the left within a minute.',
    'Raise “Number of particles” to 30 and read the odds: 1 in more than a billion.',
    'Switch on “Wall in the middle” when the gas has spread. The wall traps whatever happens to be on each side.',
    'In “Stirring an egg”, press “Stir”, then “Stir backwards”. Try the same with “Random jiggling” switched off.',
  ],
  predict: {
    question: 'Packets of energy hop from ball to ball by pure chance, outwards as easily as inwards. What happens to the hot coffee?',
    options: [
      'It stays hot, because hops in and out cancel',
      'It cools until coffee and room are equally warm',
      'It sometimes cools and sometimes gets hotter',
    ],
    answer: 1,
    check: 'Choose “Hot coffee”, press “Start again” and compare the packets that hopped out with those that hopped back in.',
    explain: 'Each packet is as likely to hop in as out. But at first there are far more packets inside, so more cross outwards. The flow only balances when both sides hold the same share.',
  },
  quiz: [
    {
      q: 'You put an ice-cold can of soda on a warm kitchen table. Which way does energy move between them?',
      options: [
        'Cold flows out of the can into the table',
        'Heat flows from the table into the can',
        'Cold and heat both flow and meet in the middle',
      ],
      answer: 1,
      why: 'Heat always spreads on its own from warmer things to cooler ones. Cold is not something that flows: the can warms up because it takes in heat from the table and the air.',
    },
    {
      q: 'Could engineers one day build a car engine that turns all of its fuel’s heat into motion?',
      options: [
        'Yes, once friction is completely removed',
        'Yes, with better fuels and materials',
        'No, some heat must always be dumped as waste',
      ],
      answer: 2,
      why: 'Any engine driven by heat must let some heat flow out into cooler surroundings, so total entropy does not fall. That waste is a rule of nature, not poor engineering, which is why cars need radiators.',
    },
    {
      q: 'Perfume from an open bottle spreads through a closed room. Why does the scent never gather back into the bottle?',
      options: [
        'Spread-out arrangements vastly outnumber the gathered one',
        'The perfume molecules get used up by the air',
        'Air pressure keeps the molecules away from the bottle',
      ],
      answer: 0,
      why: 'The molecules keep moving at random. There are vastly more ways for them to be spread through the room than packed into the bottle, so a return is too unlikely to ever happen.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 2, section 4.7: Entropy on a Microscopic Scale', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/4-7-entropy-on-a-microscopic-scale' },
    { title: 'Chemistry 2e, section 16.2: Entropy', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/16-2-entropy' },
    { title: 'Feynman Lectures on Physics, Vol. I, ch. 44 — The Laws of Thermodynamics', url: 'https://www.feynmanlectures.caltech.edu/I_44.html' },
    { title: 'Experimental Demonstration of Violations of the Second Law of Thermodynamics for Small Systems and Short Time Scales', by: 'G. M. Wang et al.', year: 2002, url: 'https://doi.org/10.1103/PhysRevLett.89.050601' },
  ],
};
