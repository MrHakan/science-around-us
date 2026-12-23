const term = (word, def) => `<span class="term" data-def="${def}">${word}</span>`;

export default {
  id: 'flowers',
  title: 'Flowers, seeds and pollinators',
  field: 'biology',
  simple: [
    'A flower is where a plant makes seeds. Pollen from one flower has to reach the egg cells of another.',
    'Plants cannot walk, so wind, bees, birds and bats carry the pollen for them, often in return for food.',
    'A seed is a small plant with a packed lunch. It waits until water, warmth and the season are right.',
  ],
  sections: [
    {
      title: 'What a flower is for',
      body: [
        `<p>Look into a tulip. In the middle stands the ${term('pistil', 'The part in the middle of a flower: a sticky tip on a neck, with the egg cells in a chamber below.')}, with a sticky tip on top and egg cells in the chamber below. Around it stand the ${term('stamens', 'The parts of a flower that make pollen: thin threads with sacks at the end.')}, thin threads with sacks full of yellow dust. The dust is pollen, and it brings the plant’s sperm cells.</p>`,
        '<p>The way from sack to tip is only a few centimetres. Even so, many plants refuse their own pollen. Seeds made with a partner carry a fresh mix of genes, and that pays off when diseases or dry years come. So the pollen has to travel.</p>',
        '<p>Grasses, rye, oaks and pines leave it to the wind. They make enormous amounts, and people with hay fever notice. Most other flowering plants hire a carrier.</p>',
      ].join(''),
    },
    {
      title: 'A trade with bees',
      body: [
        `<p>Colour and scent are signs that say “food here”. A bee drinks ${term('nectar', 'Sugar water that flowers make to attract insects, birds or bats.')} and collects pollen to feed its young. Some of the dust stays in its hair. At the next flower a few grains rub off on the sticky tip. This is called pollination.</p>`,
        '<p>Each grain then grows a thin tube, right down to an egg cell. Where one arrives, a seed forms. The chamber around the seeds swells and becomes a fruit. An apple with a flat side usually had too few visitors: on that side there are no pips.</p>',
        '<p>About three quarters of our most important crops give more or better fruit thanks to animals. Wheat, rice and maize do not need them. Without bees, flies and other visitors we would not starve, but we would have far less fruit, nuts, coffee and chocolate.</p>',
      ].join(''),
    },
    {
      title: 'A seed that waits',
      body: [
        '<p>A ripe seed is dry and almost at rest. Inside lies a tiny plant beside a store of starch, fat and protein. It may wait for a year, or for a century. A date seed from a fortress by the Dead Sea sprouted after about 2,000 years.</p>',
        `<p>Two ${term('hormones', 'Chemical messengers that tell cells in other places what to do.')} decide when the wait is over. One, called ABA, says wait. The other, called GA, says go. In many plants of cold countries, only weeks of damp cold break down enough ABA. So the seed cannot mistake a warm week in October for spring.</p>`,
        '<p>After that it adds up water and warmth. When the sum is full, the root breaks out first and heads down. Then comes the shoot. Until its leaves open, the young plant lives on what its mother packed.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>For many seeds, the time to sprout follows a simple rule. Take how much wetter the soil is than the seed’s own threshold, and multiply by how much warmer it is than its lowest temperature. That product, times the number of days, always gives the same sum. Twice the warmth above the threshold means half the time.</p>',
        '<p>Hormones act on the water threshold. More ABA means that the seed demands wetter soil than there is. Experiments with tomato mutants that lack ABA or GA showed this in the 1990s. Each seed of a batch has a slightly different threshold, and so they sprout one after another.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1694 Rudolf Jakob Camerarius separated male and female plants and found that they set no seed. He concluded that plants, too, have two sexes. In the century that followed, Joseph Kölreuter and Christian Konrad Sprengel described how insects carry pollen. Sprengel called his book “The Secret of Nature Revealed”, and hardly anyone read it until Darwin did.</p>',
        '<p>Charles Darwin once received an orchid with a nectar tube thirty centimetres long. He predicted a moth with a tongue of that length. It was found in Madagascar in 1903, after his death.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Inside a flower” shows a made-up flower with eight egg cells and time running fast. Real plants usually need a day or two from pollen to egg cell. The fastest take a quarter of an hour, some oaks about a year. In true flowers each tube brings two sperm cells: one makes the young plant, the other its food store.</p>',
        '<p>“Bees and strawberries” uses measured shares: about 53 per cent of the pips are fertilised without help, 67 with wind and 91 with insects. Which pips are missed is invented. The weights follow another trial: with bees 11 per cent more than with wind alone, and 30 per cent more than without help. The grams are a usual size, not measured.</p>',
        '<p>“A seed wakes up” uses the sum rule with numbers for an invented wild plant. Beans and peas from the shop have no winter lock, because farmers have chosen seeds without one for thousands of years. Some small seeds also need light.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A lopsided apple or a crooked strawberry had too few visits by insects.',
    'A sneeze in spring is often wind pollen from birch or grass that missed its target.',
    'Tomato growers keep bumblebees in the greenhouse: their buzzing shakes the pollen loose.',
    'Gardeners keep some seeds in the fridge for weeks, so that they believe winter is over.',
  ],
  misconception: {
    wrong: 'Bees visit flowers in order to pollinate them.',
    right: 'Bees come for food. Pollination happens by the way, and the flower is built so that it does.',
  },
  relation: {
    formula: '<i>t</i> = θ ⁄ [(ψ − ψ<sub>0</sub>) (<i>T</i> − <i>T</i><sub>0</sub>)]',
    meaning: 'Time to sprout t is short when the soil is much wetter (ψ) and warmer (T) than the seed’s thresholds ψ<sub>0</sub> and T<sub>0</sub>. θ is a fixed sum for each kind of seed. The hormone ABA raises ψ<sub>0</sub>.',
  },
  tryThis: [
    'Press “Play” and watch the tubes grow down through the cut flower. The grey ones, from the flower’s own pollen, stop halfway.',
    'Set “Pollen grains from another plant” to 3 and play again. Only three seeds form, and the fruit stays small.',
    'Choose “Bees and strawberries” and set “Visits by bees” to 0, then raise it slowly. The berry on the right fills out.',
    'Choose “A seed wakes up”, set “Weeks of winter before” to 0 and drag the days to 20. Wet and warm, and still nothing sprouts.',
    'Give it 12 weeks of winter and compare a “Soil temperature” of 8 °C with one of 20 °C.',
  ],
  predict: {
    question: 'Seeds have had no winter, but they lie in soil that is perfectly warm and wet. What happens within three weeks?',
    options: ['They sprout at once', 'They sprout, but more slowly', 'They do not sprout'],
    answer: 2,
    check: 'Choose “A seed wakes up”, set “Weeks of winter before” to 0, and press “Play”.',
    explain: 'The hormone ABA still holds them back. Only weeks of damp cold break it down. This keeps a wild plant from sprouting in autumn and freezing in winter.',
  },
  quiz: [
    {
      q: 'An apple is round on one side and flat on the other, and the flat side has no pips. What went wrong?',
      options: ['It hung in the shade on that side', 'Too few pollen grains reached the flower', 'The tree had too little water'],
      answer: 1,
      why: 'The flesh grows around fertilised seeds. Where no pollen tube arrived there is no pip, and that side stays small.',
    },
    {
      q: 'Why do grasses have small green flowers without scent?',
      options: ['Their pollen travels with the wind', 'They make no seeds', 'They bloom only at night'],
      answer: 0,
      why: 'Wind does not need to be attracted. Colour, scent and nectar would be a waste for a grass. It invests in huge amounts of light pollen.',
    },
    {
      q: 'What does a sprouting bean live on before its leaves open?',
      options: ['Minerals from the soil', 'Sunlight that shines through the soil', 'Food stored inside the seed'],
      answer: 2,
      why: 'The thick halves of the bean are its store. Soil gives water and minerals, but no energy. Light only helps once there are green leaves.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 32.2: Pollination and Fertilization', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/32-2-pollination-and-fertilization' },
    { title: 'Bee pollination improves crop quality, shelf life and commercial value', by: 'B. K. Klatt et al.', year: 2014, url: 'https://doi.org/10.1098/rspb.2013.2440' },
    { title: 'Components of Pollination of Commercial Strawberries in Michigan', by: 'L. J. Connor, E. C. Martin', year: 1973, url: 'https://doi.org/10.21273/hortsci.8.4.304' },
    { title: 'Importance of pollinators in changing landscapes for world crops', by: 'A.-M. Klein et al.', year: 2007, url: 'https://doi.org/10.1098/rspb.2006.3721' },
    { title: 'Germination and Dormancy of Abscisic Acid- and Gibberellin-Deficient Mutant Tomato (Lycopersicon esculentum) Seeds', by: 'B.-R. Ni, K. J. Bradford', year: 1993, url: 'https://doi.org/10.1104/pp.101.2.607' },
  ],
};
