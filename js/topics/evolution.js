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
        '<p>Choose “Never a dark one” in the lab. The bark turns black and the birds hunt as before, yet the moths stay pale. Without variation, natural selection has nothing to sort.</p>',
      ].join(''),
    },
    {
      title: 'Selection versus pure luck',
      body: [
        '<p>Not every evolutionary change is a helpful <span class="term" data-def="A trait shaped by natural selection that helps an organism survive or reproduce in its surroundings.">adaptation</span>. In any finite group, sheer luck also matters — which individuals happen to escape a storm or find a mate.</p>',
        '<p>Biologists call this random wandering <span class="term" data-def="Random changes in how common traits are from one generation to the next, caused by chance rather than better survival.">genetic drift</span>. The smaller the population, or the weaker natural selection is (in the lab, how hard birds hunt), the bigger a role chance plays.</p>',
        '<p>In the lab, choose “Only 60, half dark”, set the soot to “Never” and “How hard birds hunt” to 0. The share of dark moths wanders up and down although nothing favours either colour.</p>',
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
        '<p>Since Darwin and Wallace, independent lines of evidence have converged on <span class="term" data-def="The shared family tree linking all living species back to earlier ancestors.">common ancestry</span>: dated fossils showing transitional forms, shared bone patterns across vertebrate limbs, similarities in early embryos, the geographic distribution of island species, and DNA comparisons revealing that all living things share the same genetic code, with only tiny variations.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Moths on bark” shows 46 moths as a sample of a large population. The strength of selection is set so that the curve roughly follows the counts from the Manchester area; the year-by-year soot is a simple guess. Real peppered moths rest more often on branches than on trunks, never sit this close together, and there are also shades in between.</p>',
        '<p>“Bacteria” shows a couple of hundred cells instead of billions, and starts with one resistant cell so that you can see it. Its bacteria double in about five hours. Well-fed ones in a dish can do it in half an hour. In a real infection your immune system fights too. “The giant plate” follows the size and the doses of the real experiment, but where and when a mutant appears is drawn by lot, and the colours are only there to tell the families apart.</p>',
        '<p>The lab also follows one trait at a time. Real species face many trade-offs at once, and new species arise only over far longer times.</p>',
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
    'Press “Play” in “Moths on bark”. The dark moths take over after 1848, and in clean air the pale ones come back.',
    'Choose “Never a dark one” and press “Play” again. The bark turns black, but without variety nothing can evolve.',
    'Choose “Only 60, half dark”, set the soot to “Never” and “How hard birds hunt” to 0. Now only luck moves the curve.',
    'In “Bacteria” compare 0 and 1 for “Resistant ones at the start”. With 0 the medicine wins, with 1 it fails.',
    'In “The giant plate” compare “Step by step” with “All at once”. Without the steps no bacteria reach the middle.',
  ],
  predict: {
    question: 'The bark turns dark with soot. Over the next generations the moths get darker too. How does that happen?',
    options: [
      'Each moth slowly darkens its own wings',
      'Darker moths survive and leave more young',
      'Newborn moths take on the colour of the bark',
    ],
    answer: 1,
    check: 'Press “Play” in “Moths on bark” and compare “Result” around 1850 and around 1890. Then repeat it with “Never a dark one”.',
    explain: 'No moth changes colour during its life. Birds find pale moths on dark bark more easily, so dark moths leave more young. If there is no dark moth to begin with, nothing changes at all.',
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
    { title: 'Biology 2e, section 18.1: Understanding Evolution', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/18-1-understanding-evolution' },
    { title: 'Biology 2e, section 19.3: Adaptive Evolution', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/19-3-adaptive-evolution' },
    { title: 'Biology 2e, section 22.4: Bacterial Diseases in Humans', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/22-4-bacterial-diseases-in-humans' },
  ],
};
