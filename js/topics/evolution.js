export default {
  id: 'evolution',
  title: 'Evolution by natural selection',
  field: 'biology',
  simple: [
    'Living things vary from one individual to the next, and parents pass many of those differences to their offspring.',
    'Individuals whose traits fit their surroundings better tend to leave more offspring, so helpful traits become more common each generation.',
    'This slow filtering explains camouflage in nature, why bacteria become resistant to antibiotics, and why flu vaccines change every year.',
  ],
  sections: [
    {
      title: 'How natural selection works',
      body: [
        '<p>Look closely at a flock of birds or a litter of puppies and no two are identical. When surroundings change, some individuals have a slight edge over the rest. <span class="term" data-def="The process by which individuals with traits better suited to their surroundings leave more surviving offspring, shifting the population over generations.">Natural selection</span> is not a plan or a goal. It is the inevitable outcome whenever four ordinary conditions hold:</p>',
        '<ul> <li><strong>Variation</strong> — individuals in a species differ in size, colour, chemistry and behaviour.</li> <li><strong>Inheritance</strong> — parents pass many of those differences to their offspring through DNA.</li> <li><strong>Overproduction</strong> — more offspring are born than the environment can feed or shelter.</li> <li><strong>Unequal survival</strong> — individuals whose traits fit local conditions slightly better leave more surviving offspring on average.</li> </ul>',
        '<p>Repeat those four steps over many generations. Useful traits spread through the population, while poorly suited ones dwindle. No individual chooses to change, yet the population’s average shifts automatically.</p>',
      ].join(''),
    },
    {
      title: 'Where new traits come from',
      body: [
        '<p>Natural selection can only sort variation that already exists. New variation enters a population through <span class="term" data-def="A random copying change in DNA that can create a new version of a trait.">mutation</span> — random copying changes in DNA.</p>',
        '<p>Sexual reproduction then shuffles those differences into fresh combinations. Most mutations are neutral or harmful. Every so often, one improves camouflage, speed or resistance to a toxin.</p>',
        '<p>If you set the mutation rate to zero in the lab, variation gradually shrinks. Eventually, natural selection has nothing left to sort.</p>',
      ].join(''),
    },
    {
      title: 'Selection versus pure luck',
      body: [
        '<p>Not every evolutionary change is a helpful <span class="term" data-def="A trait shaped by natural selection that helps an organism survive or reproduce in its surroundings.">adaptation</span>. In any finite group, sheer luck also matters — which individuals happen to escape a storm or find a mate.</p>',
        '<p>Biologists call this random wandering <span class="term" data-def="Random changes in how common traits are from one generation to the next, caused by chance rather than better survival.">genetic drift</span>. The smaller the population, or the weaker natural selection is (in the lab, how hard birds hunt), the bigger a role chance plays.</p>',
        '<p>Turn bird hunting strength down to zero in the lab. Watch the average moth shade wander on its own instead of tracking the bark.</p>',
      ].join(''),
    },
    {
      title: 'Evolution you can watch happen',
      body: [
        '<p>Evolution does not always take millions of years. When coal soot darkened birch trunks in Britain and killed pale lichen, birds easily spotted pale <span class="term" data-def="A moth species (Biston betularia) famous for shifting from pale to dark and back again as tree bark darkened with soot and later cleared.">peppered moths</span>. Within decades, dark moths became far more common. When cleaner air returned pale bark, pale moths became common again.</p>',
        '<p>The same mechanism drives <span class="term" data-def="The ability of bacteria to survive a medicine that used to kill them, spreading as sensitive bacteria die off.">antibiotic resistance</span> today. Inside a population of millions of bacteria, a few mutants survive a course of medicine. With their competitors gone, those resistant survivors multiply rapidly until the drug no longer works.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1858 Charles Darwin and Alfred Russel Wallace presented independent papers laying out natural selection, followed by Darwin’s <em>On the Origin of Species</em> in 1859. During the 19th-century Industrial Revolution in Britain, coal soot blackened birch trunks and killed pale lichen, shifting the peppered moth (<em>Biston betularia</em>) from mostly speckled white to mostly dark within decades — a shift that reversed after clean-air laws reduced soot in the late 20th century.</p>',
        '<p>Since Darwin and Wallace, independent lines of evidence have converged on <span class="term" data-def="The shared family tree linking all living species back to earlier ancestors.">common ancestry</span>: dated fossils showing transitional forms, shared bone patterns across vertebrate limbs, similarities in early embryos, the geographic distribution of island species, and DNA comparisons revealing that every living organism shares the same genetic code.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In real peppered moths, dark colour was controlled mainly by a single dominant allele rather than a smooth continuous dial, and sexual reproduction shuffles and combines alleles from two parents instead of cloning one survivor. The model also keeps population size fixed at 48 moths, ignores migration between nearby woodlands, and tracks only one trait rather than the trade-offs and speciation that unfold over thousands of generations.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Using antibiotics only when needed, and as prescribed, limits the selection pressure that lets resistant bacteria take over.',
    'Seasonal flu vaccines are updated each year because influenza viruses mutate quickly and strains that evade existing immunity spread.',
    'Weeds sprayed repeatedly with the same herbicide evolve resistance within a few growing seasons.',
    'Dog breeds, cabbages and modern wheat show how strong selection — guided by humans instead of predators — reshapes a species over generations.',
  ],
  misconception: {
    wrong: 'Individual organisms evolve by adapting their bodies to match a changing environment.',
    right: 'Individuals keep the genes they were born with. Populations evolve across generations as individuals with better-suited traits leave more offspring.',
  },
  relation: {
    formula: '<i>R</i> = <i>h</i><sup>2</sup> <i>S</i>',
    meaning: 'The breeder’s equation: the evolutionary shift R in one generation equals heritability h² (the fraction of variation due to genes) times selection S (how strongly survivors differ from the population average).',
  },
  tryThis: [
    'Click “Pollution” to darken the bark. Watch birds eat pale moths as dark moths take over across generations.',
    'Click “Clean air” to lighten the bark again, then click “+10 generations” to watch pale moths bounce back.',
    'Drag “Bird hunting strength” down to 0%. Survival becomes pure chance, so the average shade wanders instead of tracking the bark.',
    'Set “Mutation rate” to 0% once the moths look uniform, then click “Pollution” — without variety, evolution stalls.',
  ],
  predict: {
    question: 'The bark turns dark with soot. Over the next generations the moths get darker too. How does that happen?',
    options: [
      'Each moth slowly darkens its own wings',
      'Darker moths survive and leave more young',
      'Newborn moths take on the colour of the bark',
    ],
    answer: 1,
    check: 'Click “Pollution”, then “+10 generations”, and compare “Average moth shade” before and after.',
    explain: 'No moth changes colour during its life. Birds find pale moths on dark bark more easily, so dark moths leave more young and the average shade climbs.',
  },
  quiz: [
    {
      q: 'An antibiotic that once cured an infection stops working. What most likely happened?',
      options: [
        'Your body got used to the medicine',
        'A few resistant bacteria survived and multiplied',
        'The bacteria learned to dodge the medicine',
      ],
      answer: 1,
      why: 'Among millions of bacteria, a few carry a change that lets them survive the drug. With their rivals gone, they multiply until the drug no longer works. Your body did not change.',
    },
    {
      q: 'A frog lays thousands of eggs every spring, yet the number of frogs in the pond stays about the same. Why?',
      options: [
        'Most young die before they can breed',
        'The frogs lay fewer eggs the next year',
        'Most young frogs leave to find new ponds',
      ],
      answer: 0,
      why: 'More young are born than the pond can feed or shelter, so most die early. The ones whose traits fit slightly better are more likely to survive and breed.',
    },
    {
      q: 'A storm sweeps across a tiny island and kills most of its beetles, whichever happen to be in its path. What happens to the beetles’ traits?',
      options: [
        'Only the strongest beetles come through',
        'The mix of traits stays exactly as before',
        'The mix of traits shifts by pure chance',
      ],
      answer: 2,
      why: 'When survival is down to luck, the mix of traits changes by chance rather than by fit. Biologists call this genetic drift, and it matters most in small populations.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 18 — Evolution and the Origin of Species', url: 'https://openstax.org/books/biology-2e/pages/18-introduction' },
    { title: 'OpenStax Biology 2e, ch. 19 — The Evolution of Populations', url: 'https://openstax.org/books/biology-2e/pages/19-introduction' },
    { title: 'OpenStax Biology 2e, ch. 22 — Prokaryotes: Bacteria and Archaea', url: 'https://openstax.org/books/biology-2e/pages/22-introduction' },
  ],
};
