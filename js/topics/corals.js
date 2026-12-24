export default {
  id: 'corals',
  title: 'Corals',
  field: 'biology',
  simple: [
    'Corals are small animals. They live together in colonies and build a skeleton of lime under themselves.',
    'Algae in their skin give them most of their energy. In water that is too warm they lose the algae and turn white.',
    'Reefs grow over thousands of years. Together with sinking islands and a rising and falling sea they can form rings.',
  ],
  sections: [
    {
      title: 'Animal, plant and stone in one',
      body: [
        '<p>A coral <span class="term" data-def="A single coral animal: a small sac with a mouth and a ring of tentacles.">polyp</span> is a small bag with a mouth and a ring of tentacles. It belongs to the same group as jellyfish and sea anemones. Under itself it lays down <span class="term" data-def="Calcium carbonate, the stuff of limestone, chalk, eggshells and sea shells.">lime</span>. Polyps divide and stay joined. So a single animal becomes a colony of thousands.</p>',
        '<p>In the skin of most reef corals live single-celled algae. Such a close life together is called <span class="term" data-def="A close partnership between two different kinds of living things.">symbiosis</span>. The algae make sugar from light and pass up to 90 percent of what they produce to the coral. The coral gives them shelter and fertiliser. That works well in clear tropical water, which contains little food.</p>',
        '<p>Reefs cover only a small part of the sea floor. Still they give shelter to a great many kinds of animals, and they break the waves in front of the coast.</p>',
      ].join(''),
    },
    {
      title: 'When the partnership breaks',
      body: [
        '<p>One degree above the usual summer maximum is enough to stress corals. What counts is how long it lasts. In strong light and heat the algae produce harmful forms of oxygen. The coral gets rid of them and turns white. This is called <span class="term" data-def="The loss of the algae or their colour from corals, so that the white skeleton shows through the skin.">bleaching</span>. How exactly it happens in the cells is not fully known.</p>',
        '<p>Worldwide bleaching was first recorded in 1998, then in 2010, from 2014 to 2017 and from 2023 to 2025. In the last case, heat of bleaching strength reached 84 percent of the reef area. That does not mean that 84 percent died. Some corals stood the heat, and researchers study why. The sea takes up carbon dioxide too, and becomes less alkaline. That makes building with lime harder.</p>',
      ].join(''),
    },
    {
      title: 'Rings in the sea',
      body: [
        '<p>An <span class="term" data-def="A ring-shaped reef, often with low sandy islands on it, around a lagoon.">atoll</span> is a ring of reef around a shallow lagoon. Often no rock is to be seen far and wide. Charles Darwin put reefs in a row in 1842. First they stand at the shore of a volcanic island, then at a distance from it, and in the end they surround only water.</p>',
        '<p>Drilling later proved him right in one point: there is volcanic rock deep below. But the row does not fit many islands. The newer view gives the ice ages the main part in shaping today’s atolls. The islands on the rim are of sand and broken coral, seldom more than a few metres high.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Animals on a dome.</strong> A half ball with a radius of 60 centimetres has a surface of 2π · 60² = 22,600 square centimetres. If each polyp takes 3 by 3 millimetres, about 250,000 fit on it.</p>',
        '<p><strong>Heat.</strong> Researchers add up degrees above the usual maximum, but only from 1 degree on, times weeks. Two degrees for five weeks make 10 degree-weeks. From about 4 on they expect clear bleaching, from about 8 on heavy bleaching and deaths.</p>',
        '<p><strong>Sinking.</strong> If the ground sinks by 150 metres in a million years, that is 0.15 millimetres a year. Corals that gain several millimetres a year keep up easily.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>Growth.</strong> Every colony in the lab grows evenly and nothing breaks it. In reality storms, fish, sponges and sea urchins take a lot away. The loss of light with depth and its effect on growth are chosen.</p>',
        '<p><strong>Heat.</strong> How fast algae leave and return and how long the reserves last is set by us, so that light bleaching heals and heavy bleaching kills. Kinds of coral differ greatly. The colour at the end stands for a film of seaweed.</p>',
        '<p><strong>The island.</strong> Speeds of sinking, growing and dissolving are chosen within a plausible range. The sea level follows a simple saw-tooth, the real curve is more ragged. The sinking takes three million years here, the ice ages half a million. The heights are drawn about eleven times too large. Rivers, storms and the sand islands on the rim are missing.</p>',
      ].join(''),
    },
    {
      title: 'What helps reefs', deeper: true,
      body: [
        '<p>The heat of the sea comes from the warming of the Earth. So the most important help is to put out less greenhouse gas. Clean water and fewer fishing pressures near the coast help corals to recover between two hot summers.</p>',
        '<p>In many places people raise coral pieces and plant them out. That can repair small areas. It cannot replace whole reefs as long as the heat keeps coming back.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'White beaches in the tropics are largely ground coral, shells and lime algae.',
    'When snorkelling, keep your fins and hands off corals. A touch can crush the thin living skin.',
    'In the Mediterranean live corals as well, such as the red coral that is made into jewellery. But they build no great reefs.',
    'Many limestone hills far from the sea were once reefs.',
  ],
  misconception: {
    wrong: 'A white coral is a dead coral.',
    right: 'A freshly bleached coral is alive and has lost its algae. If the water cools down soon, it can recover. It dies if the heat lasts too long.',
  },
  relation: {
    formula: 'heat = (<i>T</i> − <i>T</i><sub>summer</sub>) · weeks',
    meaning: 'The water temperature T above the usual summer maximum, multiplied by the time. It is counted only from 1 degree on. From about 4 degree-weeks corals bleach clearly, from about 8 many die.',
  },
  tryThis: [
    'Press “Let the years pass” and then move “Depth of the water” down. The colony stays small in the dark.',
    'Set “Colony” to “Branches”. They grow much faster than the dome.',
    'Choose “A hot summer” and press “Let the summer pass”. Then set “The heat lasts” to 10 weeks and press it again.',
    'Choose “A ring in the sea” and press “Let the island change”. Do it again with “The sea rises and falls”.',
    'With “The sea rises and falls”, set “The sea falls by up to” to 0. Does a ring still form?',
  ],
  predict: {
    question: 'A flat bank of limestone lies just under the water. The sea falls by 120 metres five times and rises again. What will it look like after that?',
    options: ['As flat as it was before', 'A ring with a hollow', 'A pointed cone in the sea'],
    answer: 1,
    check: 'Choose “A ring in the sea”, then “The sea rises and falls”, and press “Let the island change”.',
    explain: 'While the bank is dry, rain dissolves the limestone, most of all in the middle. When the sea returns, corals grow best on the rim. So a bowl with a raised edge develops.',
  },
  quiz: [
    {
      q: 'What gives a reef coral most of its energy?',
      options: ['Lime from the water', 'Fish that swim past', 'Algae that live in its skin'],
      answer: 2,
      why: 'The algae make sugar with light and give most of it away. The tentacles catch extra food. Lime is building material and no food.',
    },
    {
      q: 'The water has been too warm for two weeks and the corals look white. What is true?',
      options: ['They are alive but hungry', 'They are dead', 'They have grown a new skeleton'],
      answer: 0,
      why: 'The skin is still there, but without algae it is clear. Whether they survive depends on how soon the water cools.',
    },
    {
      q: 'What did drilling on the atoll Enewetak show?',
      options: ['The ring stands on sand', 'Under thick limestone lies volcanic rock', 'Atolls float'],
      answer: 1,
      why: 'More than 1,200 metres of limestone lie on volcanic rock. Reef corals live only in the light, so the ground must have sunk over a long time.',
    },
  ],
  sources: [
    { title: 'Corals tutorial: How do coral reefs form?', by: 'NOAA National Ocean Service', url: 'https://oceanservice.noaa.gov/education/tutorial_corals/coral04_reefs.html' },
    { title: 'World’s Fourth Mass Coral Bleaching Event Likely Ended in 2025', by: 'NOAA', year: 2026, url: 'https://www.nesdis.noaa.gov/news/worlds-fourth-mass-coral-bleaching-event-likely-ended-2025' },
    { title: 'Cellular mechanisms of Cnidarian bleaching: stress causes the collapse of symbiosis', by: 'V. M. Weis', year: 2008, url: 'https://doi.org/10.1242/jeb.009597' },
    { title: 'The Origin of Modern Atolls: Challenging Darwin’s Deeply Ingrained Theory', by: 'A. W. Droxler and S. J. Jorry', year: 2021, url: 'https://doi.org/10.1146/annurev-marine-122414-034137' },
    { title: 'Profiles of ocean island coral reefs controlled by sea-level history and carbonate accumulation rates', by: 'M. Toomey et al.', year: 2013, url: 'https://doi.org/10.1130/G34109.1' },
  ],
};
