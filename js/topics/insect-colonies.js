export default {
  id: 'insect-colonies',
  title: 'Insect colonies',
  field: 'biology',
  simple: [
    'Bees and ants have no boss who gives orders. Each one follows a few simple rules and reacts to its neighbours.',
    'Bees report flowers with a dance. Ants mark their ways with scent, and the better way ends up with the most scent.',
    'Bees build round cells next to each other. The walls between them turn flat, and hexagons appear.',
  ],
  sections: [
    {
      title: 'Orders from nobody',
      body: [
        '<p>A colony of bees has tens of thousands of members. The queen lays eggs, but she does not direct the others. Still the colony finds food, builds and keeps itself warm. Researchers call this <span class="term" data-def="Order that arises from many simple reactions between neighbours, without a plan or a leader.">self-organisation</span>. Many simple reactions between neighbours add up to something that looks planned.</p>',
        '<p>It works through signals. Some are quick and personal, like a dance. Others stay in place and work on whoever comes by, like a trail of scent.</p>',
      ].join(''),
    },
    {
      title: 'A map in a dance',
      body: [
        '<p>The <span class="term" data-def="The dance with which honeybees report the direction and distance of a place to other bees.">waggle dance</span> of the honeybee gives a direction and a distance. The direction is an angle: Sun to flowers outside, straight up to dance line inside. The distance is a time: the longer the shaking, the farther away. Karl von Frisch worked this out in the first half of the 20th century and received a Nobel Prize for it in 1973.</p>',
        '<p>Bees are partly born with it and partly learn it. In an experiment, young bees that never could follow an older dancer danced untidily. Their angles got better with practice. Their distances stayed wrong for life.</p>',
      ].join(''),
    },
    {
      title: 'A memory on the ground',
      body: [
        '<p>Many ants lay a trail of <span class="term" data-def="A scent with which animals of one species send a message to each other.">pheromone</span>. Others follow it and add their own. So a small lead grows by itself. That is quick, but it has a price. Once a trail is strong, a better way found later has hardly a chance.</p>',
        '<p>Real colonies are not helpless, though. In a later study Argentine ants solved a maze in which ways were closed and new ones opened. It helped them that they had explored the maze before and left some scent everywhere.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Angle.</strong> Dance angle = direction of the flowers − direction of the Sun. Flowers at 200 degrees and the Sun at 150 give 50 degrees to the right of up.</p>',
        '<p><strong>Choice at the fork.</strong> With the scents <i>S</i> and <i>L</i> an ant takes the short way with the chance (<i>k</i> + <i>S</i>)² / ((<i>k</i> + <i>S</i>)² + (<i>k</i> + <i>L</i>)²). The square makes the stronger trail more attractive than its share. The rule comes from the study of 1989, with <i>k</i> = 20 there and 40 here.</p>',
        '<p><strong>Walls.</strong> A cell with the area 1 shares each wall with a neighbour. Then a triangle needs 2.28 of wall, a square 2.00 and a hexagon 1.86. No other way of dividing a surface into equal areas needs less than the hexagon.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The dance.</strong> One second for one kilometre is a rule of thumb. Real dances scatter, and the bees that follow take an average over several runs. The lab moves the Sun by 15 degrees every hour; in reality it speeds up around noon. For flowers very close to the hive the dance looks different.</p>',
        '<p><strong>The ants.</strong> A hundred ants, their pauses, five times the real speed and the rule of choice are our model. In 300 test runs with a way twice as long, 81 of 100 lab colonies chose the short one. The real ants did better, 14 of 14. The slider “Colony number” shows ten of these runs. Ants also use their eyes and memory, which is missing here.</p>',
        '<p><strong>The comb.</strong> The lab only shows the change from round to six-sided. It does not decide whether wax flows or bees push. The rear side of a real comb carries cells as well, and the wall is drawn too thick.</p>',
      ].join(''),
    },
    {
      title: 'The long quarrel about the hexagon', deeper: true,
      body: [
        '<p>Even in antiquity people wondered whether bees know geometry. In the 17th century Rasmus Bartholin guessed that the cells press against each other as every bee tries to make hers large. Later D’Arcy Thompson compared the wax with soap bubbles. In 2013 two groups came to opposite results. One saw round cells turn into hexagons and explained it by flowing wax. The other measured the heat and found the wax too cool for that.</p>',
        '<p>A review of 2016 calls the matter undecided. One thing holds in any case. Hexagons can only arise if every cell has six neighbours of the same size, and that is the work of the bees.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'An ant road across the terrace: wipe a stretch with a wet cloth, and the ants stop, search and take a while to join up again.',
    'Footpaths across a lawn arise like ant trails. Each walker makes the path a little clearer for the next.',
    'Honeycomb panels of cardboard or metal are found in doors, skis and aircraft. They are light and stiff.',
    'If one bee has found your lemonade, more soon come. Now you know who told them.',
  ],
  misconception: {
    wrong: 'The queen tells the others what to do.',
    right: 'The queen lays the eggs, and her scent holds the colony together. Nobody gives orders. Each insect reacts to scents, touches and what lies in front of it.',
  },
  relation: {
    formula: '<i>α</i> = flowers − Sun, &nbsp; <i>d</i> ≈ 1 km/s · <i>t</i>',
    meaning: 'α is the angle of the run against “up” on the comb. It equals the angle between the Sun and the flowers. The distance d grows with the time t of shaking, roughly a kilometre for a second.',
  },
  tryThis: [
    'Set “Flowers lie towards” to 150 at 10 o’clock. The flowers lie under the Sun, and the dance goes straight up.',
    'Move “Time of day” and watch: the flowers stay, but the dance turns.',
    'Choose “The ant trail”, press “Send out the ants”, and then try other values of “Colony number”. Do all of them choose the short way?',
    'Set “The long way is longer by” to 1. Now both ways are equal, and still one of them wins.',
    'Choose “Six-sided cells” and press “Finish the comb”, first with “Six neighbours”, then with “Four neighbours”.',
  ],
  predict: {
    question: 'The ants have used the long way for ten minutes because the short one was closed. Now it opens. What will they do?',
    options: ['Change over at once', 'Share themselves evenly between the two', 'Mostly stay on the long way'],
    answer: 2,
    check: 'Choose “The ant trail” and press “Open the short way late”. It has been closed for ten minutes then.',
    explain: 'The long way smells strongly, the short one of nothing. So nearly every ant chooses the old trail and makes it stronger still. No ant knows that the other way is shorter.',
  },
  quiz: [
    {
      q: 'A bee dances straight down on the comb. Where are the flowers?',
      options: ['In the opposite direction to the Sun', 'Under the hive', 'Exactly in the south'],
      answer: 0,
      why: 'Up on the comb stands for the direction of the Sun. So down means away from the Sun. Which point of the compass that is depends on the time of day.',
    },
    {
      q: 'Why does the short way win with the ants?',
      options: ['The queen has measured it', 'The first ants return sooner, so scent grows faster', 'Every ant tries out both ways and compares them'],
      answer: 1,
      why: 'Each ant only smells what is in front of it. The lead comes from time: the shorter way is walked back sooner and so is marked again sooner.',
    },
    {
      q: 'What do researchers agree on about the cells of bees?',
      options: ['Bees measure angles of 120 degrees', 'The wax boils into shape', 'The cells start round and have six neighbours'],
      answer: 2,
      why: 'Round beginnings and the tight packing are well observed. Whether warm wax flows or the bees press it flat is still being argued about.',
    },
  ],
  sources: [
    { title: 'A Method for Studying Social Signal Learning of the Waggle Dance in Honey Bees', by: 'S. Dong et al.', year: 2023, url: 'https://doi.org/10.21769/BioProtoc.4789' },
    { title: 'Self-organized shortcuts in the Argentine ant', by: 'S. Goss et al.', year: 1989, url: 'https://doi.org/10.1007/BF00462870' },
    { title: 'Optimisation in a natural system: Argentine ants solve the Towers of Hanoi', by: 'C. R. Reid et al.', year: 2011, url: 'https://doi.org/10.1242/jeb.048173' },
    { title: 'The hexagonal shape of the honeycomb cells depends on the construction behavior of bees', by: 'F. Nazzi', year: 2016, url: 'https://doi.org/10.1038/srep28341' },
    { title: 'The waggle dance', by: 'The Apiarist', year: 2021, url: 'https://theapiarist.org/the-waggle-dance/' },
  ],
};
