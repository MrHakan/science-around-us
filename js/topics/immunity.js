export default {
  id: 'immunity',
  title: 'Immunity and epidemics',
  field: 'biology',
  simple: [
    'Tiny germs like bacteria and viruses can make you sick, and your immune system fights them with fast barriers and custom weapons.',
    'After meeting a germ — or a safe vaccine — your body keeps memory cells that stop it much faster next time.',
    'When enough people in a town are immune, each sick person infects fewer than one other, so the outbreak dies out and shields most people who are not protected.',
  ],
  sections: [
    {
      title: 'Bacteria and viruses work very differently',
      body: [
        '<p>Most microbes living on and inside you are harmless or helpful, yet a small fraction cause disease. Two main kinds of germ work in very different ways.</p>',
        '<p><span class="term" data-def="Tiny, complete single-celled living things that feed and divide on their own.">Bacteria</span> are complete single cells that feed and divide on their own. Under ideal lab conditions, <em>E. coli</em> can divide about every 20 minutes. That rapid doubling turns one cell into millions in a single day.</p>',
        '<p><span class="term" data-def="A tiny package of genetic instructions inside a protein coat that must hijack a living cell to copy itself.">Viruses</span> are far smaller packages of genetic material inside a protein coat. They cannot reproduce alone. A virus must hijack a living host cell and turn it into a virus factory.</p>',
        '<p>That difference matters when you feel ill. Antibiotics attack parts that bacteria have and human cells lack, such as bacterial cell walls. Viruses do not have those parts, so antibiotics cannot cure a viral cold or flu. Overusing antibiotics also speeds up the evolution of drug-resistant bacteria.</p>',
      ].join(''),
    },
    {
      title: 'Two layers of defence',
      body: [
        '<p>A scraped knee gets red and warm within minutes, while a cold takes days to clear. That is because your immune system fights infections in two overlapping layers.</p>',
        '<p>The <span class="term" data-def="Your body’s fast, built-in first line of defence, including skin, mucus, fever and patrolling white blood cells.">innate immune system</span> acts within minutes. Skin and mucus block germs from entering, fever slows some pathogens, and white blood cells swallow intruders on sight. It responds the same way to every threat.</p>',
        '<p>If a germ gets past those walls, the <span class="term" data-def="The slower, custom-built branch of your immune system that targets a specific germ and remembers it afterward.">adaptive immune system</span> builds a custom response over several days. B cells make Y-shaped proteins called <span class="term" data-def="Y-shaped proteins made by B cells that latch onto a specific germ and flag it for destruction.">antibodies</span>. Antibodies latch onto specific shapes on the microbe and flag it for destruction. Meanwhile, T cells hunt down body cells already hijacked by viruses.</p>',
        '<p>Once the infection clears, long-lived <span class="term" data-def="Long-lived immune cells left behind after an infection or vaccine, ready to respond fast if the germ returns.">memory cells</span> remain behind. If the same germ returns years later, your body recognises it right away. It mounts a faster, stronger defence before you feel ill.</p>',
      ].join(''),
    },
    {
      title: 'Vaccines and herd immunity',
      body: [
        '<p>A <span class="term" data-def="A safe training dose — such as a weakened, killed or partial germ — that teaches your immune system to fight a disease.">vaccine</span> trains that immune memory safely. It uses a weakened, killed or partial piece of a pathogen, or genetic instructions to make one harmless surface protein. Your body builds antibodies and memory cells without risking full-blown disease.</p>',
        '<p>Vaccines also protect people who cannot be vaccinated. How contagious a germ is can be measured by how many people one sick person infects, on average, when everyone is at risk. Measles passes to about 12 to 18 people on average, while a milder infection might pass to about 2.</p>',
        '<p>When enough residents are immune, most people a sick person meets are already protected. Once each case causes fewer than one new case on average, chains of spread die out. That tipping point is the <span class="term" data-def="The share of a community that must be immune so an outbreak shrinks and dies out.">herd-immunity threshold</span>.</p>',
        '<p>The more contagious a germ is, the higher that bar sits. Measles needs about 92 to 95 percent immunity to stop outbreaks. A milder infection that passes to about 2 people needs about 50 percent.</p>',
      ].join(''),
    },
    {
      title: 'The maths of spread', deeper: true,
      body: [
        '<p>Epidemiologists measure how contagious a germ is with its <span class="term" data-def="The average number of people one infected person passes a germ to when nobody is immune.">basic reproduction number</span>, <em>R</em><sub>0</sub>. When a fraction <em>p</em> of the community is immune, effective spread falls to <em>R</em><sub>eff</sub> = <em>R</em><sub>0</sub>(1 − <em>p</em>). Outbreaks die out once <em>R</em><sub>eff</sub> &lt; 1, which sets the herd-immunity threshold at 1 − 1/<em>R</em><sub>0</sub>.</p>',
        '<p>Inside the lab, the curves solve an <em>SIR</em> model that tracks Susceptible (at risk), Infected (sick) and Recovered residents alongside Vaccinated people. The rapid doubling of bacteria in ideal lab conditions, described above, is an example of <em>exponential growth</em>, and some antibiotics also target bacterial ribosomes rather than cell walls.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1796 the English physician Edward Jenner tested the countryside observation that milkmaids who caught mild cowpox rarely got smallpox. Inoculating a young boy with cowpox fluid protected him against smallpox and launched vaccination.</p>',
        '<p>In the late 1800s Louis Pasteur and Robert Koch proved that specific microbes cause specific diseases. In 1927 William Kermack and Anderson McKendrick wrote down the SIR differential equations used in this lab to explain why epidemics peak and fade even while many people remain uninfected. Global vaccination campaigns led the World Health Organization to declare smallpox eradicated in 1980.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The classic SIR model assumes every person in the town mixes evenly with everyone else, vaccines give complete sterilising immunity that never fades, and nobody changes behaviour or stays home when cases rise. Real epidemics also have an incubation period before people become contagious, vary across age groups, and often spread in bursts through crowded events.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Doctors avoid prescribing antibiotics for viral colds because antibiotics only disrupt bacterial cells and encourage resistant strains.',
    'Swollen lymph nodes in your neck during a throat infection are packed with dividing immune cells preparing antibodies.',
    'A high childhood measles vaccination rate protects newborns who are still too young for their own shot.',
    'Washing hands with soap breaks apart the fatty outer envelope of many viruses and rinses microbes away.',
  ],
  misconception: {
    wrong: 'Every single person in a community has to be vaccinated before an outbreak can stop.',
    right: 'Outbreaks shrink once enough people are immune that each sick person passes the germ to fewer than one neighbour on average.',
  },
  relation: {
    formula: '<i>p</i><sub>c</sub> = 1 − <sup>1</sup>⁄<sub><i>R</i><sub>0</sub></sub>',
    meaning: 'The herd-immunity threshold p_c is the fraction of a population that must be immune so that effective spread R_eff = R₀(1 − p) drops below 1.',
  },
  tryThis: [
    'Click Reach herd immunity and watch the red infection wave flatten so most unvaccinated neighbours stay healthy.',
    'Click Reset, then slowly drag Vaccinated up past 67 %. The outbreak fades once you cross the threshold mark on the bar.',
    'Switch Disease preset to Measles. Notice how high the immunity bar jumps — about 93 % must be immune to halt spread.',
    'Drag left or right across the graph to step through the outbreak day by day.',
  ],
  predict: {
    question: 'A COVID-like germ reaches a town. How many people must be vaccinated before the outbreak fades on its own?',
    options: [
      'Every single person',
      'About two in three people',
      'About one in ten people',
    ],
    answer: 1,
    check: 'Click “Reach herd immunity” and watch the red curve and the “Ever infected” readout.',
    explain: 'At about 68 % vaccinated, each case infects fewer than one other on average. The red wave stays flat, and most unvaccinated people never get sick.',
  },
  quiz: [
    {
      q: 'You have a cold caused by a virus. Will a course of antibiotics help you get better faster?',
      options: [
        'Yes, antibiotics kill all kinds of germs',
        'No, they attack parts that viruses lack',
        'Yes, if you start taking them early',
      ],
      answer: 1,
      why: 'Antibiotics attack parts that bacteria have and human cells lack, such as cell walls. Viruses have no such parts, so antibiotics cannot cure a cold, and overuse breeds resistant bacteria.',
    },
    {
      q: 'Why does a germ you fought off years ago usually not make you ill a second time?',
      options: [
        'Memory cells recognise it and react fast',
        'The germ has grown weaker over the years',
        'Your skin now stops that germ getting in',
      ],
      answer: 0,
      why: 'Long-lived memory cells stay behind after an infection. When the same germ returns, they recognise it and mount a fast, strong defence before you feel ill.',
    },
    {
      q: 'Measles spreads far more easily than a mild infection. How much of a town must be immune to stop measles outbreaks?',
      options: [
        'About half, as for a mild infection',
        'Fewer people, since measles is rarer',
        'About 92 to 95 in every 100 people',
      ],
      answer: 2,
      why: 'The more people one case infects, the higher the bar. One measles case infects about 12 to 18 others, so about 92 to 95 percent must be immune.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 42 — The Immune System', url: 'https://openstax.org/books/biology-2e/pages/42-introduction' },
    { title: 'OpenStax Biology 2e, ch. 21 — Viruses', url: 'https://openstax.org/books/biology-2e/pages/21-introduction' },
    { title: 'OpenStax Biology 2e, ch. 22 — Prokaryotes: Bacteria and Archaea', url: 'https://openstax.org/books/biology-2e/pages/22-introduction' },
    { title: 'World Health Organization — Herd immunity, lockdowns and COVID-19', url: 'https://www.who.int/news-room/questions-and-answers/item/herd-immunity-lockdowns-and-covid-19' },
  ],
};
