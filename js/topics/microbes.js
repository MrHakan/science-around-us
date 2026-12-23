export default {
  id: 'microbes',
  title: 'Microbes: bacteria, viruses and fungi',
  field: 'biology',
  simple: [
    'Microbes are living things too small to see without a microscope, including bacteria, yeasts and other single-celled organisms.',
    'Most microbes are harmless or helpful: they make bread rise, turn milk into yoghurt, digest fibre in your gut and recycle dead matter.',
    'Bacteria multiply by splitting in two, as often as every twenty minutes in warm, food-rich places, which is why fridges slow food spoilage.',
  ],
  sections: [
    {
      title: 'An invisible world all around you',
      body: [
        '<p>Wipe a finger across a kitchen table, a garden leaf or your own skin. Even when a surface looks spotless, it is home to millions of <span class="term" data-def="A living thing too small to see with the naked eye, such as a bacterium or a yeast cell.">microbes</span>.</p>',
        '<p>The most familiar microbes are <span class="term" data-def="Single-celled microbes that have no nucleus and reproduce by splitting in two.">bacteria</span>. A typical bacterium is a single tiny cell without a nucleus, about one to five thousandths of a millimetre across. Around twenty of them laid end to end would span the width of a human hair.</p>',
        '<p>Other microbes include archaea, single-celled <span class="term" data-def="A kingdom of living things that feed by breaking down organic matter, including mushrooms, moulds and single-celled yeasts.">fungi</span> such as baker’s yeast, and tiny pond-dwelling protists. <span class="term" data-def="A tiny packet of genetic material inside a protein coat that can only copy itself by taking over a living cell.">Viruses</span> are much smaller still and are not cells at all. A virus cannot eat or divide on its own; it must hijack a living host cell to make copies of itself.</p>',
      ].join(''),
    },
    {
      title: 'Mostly helpful, not harmful',
      body: [
        '<p>Many people hear the word microbe and think of disease. In fact, only a tiny fraction of microbes make humans sick. Most are harmless or vital for life.</p>',
        '<p>Inside your large intestine live trillions of helpful bacteria. They break down plant fibre that your own body cannot digest and make nutrients such as vitamin K. All told, your body carries roughly as many bacterial cells as human cells.</p>',
        '<p>Microbes also shape our food and our planet. Yeast eats sugar and releases carbon dioxide gas that makes bread dough rise, and it ferments fruit juice into alcohol. Bacteria turn milk into yoghurt and cheese, while soil microbes recycle dead leaves and turn nitrogen from the air into plant food.</p>',
      ].join(''),
    },
    {
      title: 'Splitting in two, again and again',
      body: [
        '<p>Leave cooked rice on a warm kitchen counter overnight and it can spoil by morning. Bacteria reproduce by growing and splitting in two. Under warm, food-rich conditions, a gut bacterium can double about every twenty minutes.</p>',
        '<p>One cell becomes two, then four, then eight, then sixteen. That pattern is <span class="term" data-def="Growth where a quantity doubles in a fixed time, rising slowly at first and then very steeply.">exponential growth</span>. In about seven hours, a single cell can become two million.</p>',
        '<p>A growing culture moves through four stages. First comes a short pause while cells adjust, then fast doubling, then a flat stage as food runs out, and finally decline. A fridge at about 4 °C slows bacteria to a crawl without killing them, while thorough cooking above 70 °C kills most of them.</p>',
      ].join(''),
    },
    {
      title: 'Why antibiotics do not cure everything',
      body: [
        '<p>Medicines called <span class="term" data-def="Medicines that kill bacteria or stop them from growing, without harming human cells.">antibiotics</span> target bacterial structures such as their cell walls or protein factories. Because viruses do not have cells or walls of their own, antibiotics cannot harm viruses at all.</p>',
        '<p>That is why antibiotics help with a bacterial ear or throat infection, but do nothing for a common cold or flu. Using antibiotics when they are not needed also has a dangerous side effect. If a few bacteria happen to carry a change that lets them survive the drug, those resistant cells keep dividing once their rivals are wiped out.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1670s and 1680s the Dutch lensmaker Antonie van Leeuwenhoek peered through tiny handmade glass beads at pond water, pepper water and tooth scrapings, becoming the first person to see bacteria. Two centuries passed before scientists connected microbes to illness.</p>',
        '<p>Between the 1860s and 1880s, Louis Pasteur and Robert Koch proved the germ theory of disease, showing that specific microbes cause specific infections and spoil food. In 1928 Alexander Fleming noticed that a mould contaminating a petri dish killed nearby bacteria, leading to penicillin, the first widely used antibiotic.</p>',
        '<p>Modern estimates by Ron Sender, Shai Fuchs and Ron Milo in 2016 revised older claims and found that a typical human body carries about 1.3 bacterial cells for every human cell — roughly equal numbers.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The dish holds one kind of gut bacterium with a smooth temperature curve and food for about 380 cells. A real dish feeds billions. Real microbes vary hugely: some thrive in hot springs or icy seas, and they divide in anything from twenty minutes to many hours. Some, such as <em>Listeria</em>, even keep growing slowly in a fridge. In the lab, exactly one resistant cell appears by chance once the dish has grown. In reality this depends on luck, and a sick body also has an immune system that helps clear the survivors.</p>',
        '<p>In “Milk to yoghurt” the protein balls and the bacteria do not share one scale: real yoghurt bacteria are about ten times as long as a protein ball is wide. Milk is also heated before the starter goes in, which makes the net firmer. The lab skips that step.</p>',
        '<p>“Count your cells” uses estimates for one average man. In women, who have less blood, and in babies the bacteria may be about twice as many as the human cells.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Keeping leftovers in a fridge at about 4 °C slows bacterial doubling to a crawl, though it does not kill them.',
    'Baker’s yeast releases tiny bubbles of carbon dioxide gas that lift bread dough before baking.',
    'Live bacteria ferment milk sugar into lactic acid, thickening milk into yoghurt and giving it a tangy taste.',
    'Washing hands with soap lifts microbes off skin before they can reach your mouth or food.',
  ],
  misconception: {
    wrong: 'Antibiotics cure colds and flu.',
    right: 'Colds and flu are caused by viruses, not bacteria. Antibiotics target bacterial cells and have no effect on viruses.',
  },
  relation: {
    formula: '<i>N</i> = <i>N</i><sub>0</sub> × 2<sup><i>t</i> / <i>t</i><sub>d</sub></sup>',
    meaning: 'During unrestricted growth, the cell count N equals the starting count N<sub>0</sub> multiplied by 2 raised to the number of doubling times t<sub>d</sub> that have passed in time t.',
  },
  tryThis: [
    'Watch the dish at 37 °C. Each rod grows, splits in two and pushes its neighbours aside. The curve below starts flat and then shoots up, until the dish is full.',
    'Press “Start again” and then “Fridge (4 °C)”. The curve goes flat. Slide “Temperature” back to 37 °C and growth picks up again: the cold did not kill them.',
    'Slide “Temperature” to 60 °C. The heat kills them within a short time.',
    'At 37 °C, let the dish pass 100 bacteria and press “Add antibiotic”. The green ones die. A few pink, resistant ones survive and take over the dish.',
    'Choose “Milk to yoghurt” and slide “Hours that have passed” to 5. The milk turns sour, its protein clumps, and the jar no longer flows when it tilts.',
  ],
  predict: {
    question: 'Bacteria on the dish are doubling fast at body temperature. You put the dish into a fridge at 4 °C. What happens to them?',
    options: [
      'The cold kills them all',
      'They stop growing but stay alive',
      'They keep growing just as fast',
    ],
    answer: 1,
    check: 'Press “Fridge (4 °C)” and watch the curve and the number of bacteria. Then slide “Temperature” back to 37 °C.',
    explain: 'The curve goes flat and the count holds steady. Cold slows bacteria to a crawl without killing them, so they start growing again once it is warm.',
  },
  quiz: [
    {
      q: 'You have a bad cold and ask your doctor for antibiotics. Why will they not help?',
      options: [
        'A cold is too mild for strong medicine',
        'Colds are caused by viruses, which have no cells',
        'Antibiotics take weeks to start working',
      ],
      answer: 1,
      why: 'Colds are caused by viruses. Antibiotics attack bacterial parts such as cell walls, and viruses have no cells or walls of their own, so the drug has nothing to hit.',
    },
    {
      q: 'Cooked rice sits on a warm counter. One bacterium on it doubles every 20 minutes. Roughly how many could there be after seven hours?',
      options: [
        'About 21 cells',
        'About 2 000 cells',
        'About 2 million cells',
      ],
      answer: 2,
      why: 'Seven hours holds 21 doublings: 2, 4, 8, 16 and on. That exponential growth turns one cell into about two million, which is why rice left out overnight can spoil.',
    },
    {
      q: 'Your gut is home to trillions of bacteria. What are most of them doing there?',
      options: [
        'Digesting plant fibre and making vitamin K',
        'Waiting for a chance to make you ill',
        'Nothing, since they are leftovers from meals',
      ],
      answer: 0,
      why: 'Most gut bacteria are helpful. They break down plant fibre that your own body cannot digest, and they make nutrients such as vitamin K.',
    },
  ],
  sources: [
    { title: 'Microbiology, section 1.3: Types of Microorganisms', by: 'OpenStax', url: 'https://openstax.org/books/microbiology/pages/1-3-types-of-microorganisms' },
    { title: 'Biology 2e, section 22.5: Beneficial Prokaryotes', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/22-5-beneficial-prokaryotes' },
    { title: 'Revised Estimates for the Number of Human and Bacteria Cells in the Body', by: 'R. Sender, S. Fuchs, R. Milo', year: 2016, url: 'https://doi.org/10.1371/journal.pbio.1002533' },
    { title: 'Biology 2e, section 21.1: Viral Evolution, Morphology, and Classification', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/21-1-viral-evolution-morphology-and-classification' },
    { title: 'World Health Organization — Antimicrobial resistance', url: 'https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance' },
  ],
};
