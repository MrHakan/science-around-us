export default {
  id: 'teeth',
  title: 'Teeth',
  field: 'biology',
  simple: [
    'A tooth has a hard shell of mineral, a softer body with fine channels, and a living core with nerves and blood.',
    'The shell loses minerals to acid and gets some back from saliva. When loss wins for long, a hole forms.',
    'You get twenty small teeth first and up to thirty-two larger ones later. There is no third set.',
  ],
  sections: [
    {
      title: 'Three layers',
      body: [
        '<p>The white outside of a tooth is <span class="term" data-def="The hard, almost purely mineral outer layer of a tooth.">enamel</span>. It is the hardest substance your body makes, and nearly all of it is mineral. Because no cells live in it, it cannot heal like skin or bone.</p>',
        '<p>Below it lies <span class="term" data-def="The yellowish body of a tooth, softer than enamel and full of fine channels.">dentine</span>. It is a little like bone and gives when you bite, so that the brittle enamel does not crack so easily. In the middle sits the <span class="term" data-def="The soft core of a tooth with blood vessels, nerves and living cells.">pulp</span>, with blood vessels and nerves.</p>',
      ].join(''),
    },
    {
      title: 'A daily tug-of-war',
      body: [
        '<p>A sticky film of bacteria grows on teeth, called <span class="term" data-def="The film of bacteria that keeps growing on teeth.">plaque</span>. When you eat sugar or starch, the bacteria eat too and give off acid. The acid takes calcium and phosphate out of the enamel. Later, saliva thins and neutralises the acid and brings minerals back.</p>',
        '<p>This goes on every day in every mouth. It matters who wins in the long run. Long breaks between meals help the tooth. Many small snacks and sweet drinks help the acid.</p>',
        '<p><span class="term" data-def="A substance in most toothpastes that helps enamel to take minerals up again and to resist acid.">Fluoride</span> helps minerals to settle and makes enamel resist acid better. That is why dentists advise brushing with fluoride toothpaste twice a day.</p>',
      ].join(''),
    },
    {
      title: 'Two sets, and then no more',
      body: [
        '<p>Teeth come through from about half a year of age. By three, most children have all twenty <span class="term" data-def="The first, small teeth of a child; there are twenty.">milk teeth</span>. The second teeth form in the bone below them and behind them. The first of these come through at about six, the wisdom teeth between 17 and 21, if at all.</p>',
        '<p>Fish and reptiles mostly replace their teeth again and again. Mammals as a rule do so once or not at all. In return their upper and lower teeth fit together well, which helps with chewing. Whether that was the reason is still being studied.</p>',
      ].join(''),
    },
    {
      title: 'Why cold can hurt',
      body: [
        '<p>The channels in dentine are filled with fluid. Cold, a draught or something very sweet sets it moving. Nerve endings near the pulp notice that, and you feel a short stab of pain. With whole enamel and healthy gums this happens less, because the channels are covered.</p>',
        '<p>Pain that comes by itself or stays for a long time is something else. It can mean that the pulp is inflamed.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Acid.</strong> Enamel is mostly hydroxyapatite, Ca<sub>5</sub>(PO<sub>4</sub>)<sub>3</sub>OH. Acid binds its phosphate and hydroxide, and the crystal dissolves. The limit is usually given as pH 5.5. It is no fixed number: it depends on how much calcium and phosphate the saliva holds.</p>',
        '<p><strong>Cold.</strong> In a layer of thickness <i>d</i> cold needs a time of about <i>d</i>²/<i>D</i>. For 1 mm of enamel, with <i>D</i> = 0.45 mm²/s, that is about 2 seconds, and the first trace arrives far sooner. For 3 mm of dentine, with <i>D</i> = 0.2 mm²/s, it is about 45 seconds. So the fluid near the outside reacts long before the pulp cools.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The hole.</strong> The pH curve follows one well-known picture: a fall within minutes, 40 minutes until it is above 5.5 again. It differs between mouths and foods. We chose how fast minerals leave and return, how much brushing and fluoride change that, and that the surface breaks in when half the mineral is gone. So the months, and the number of snacks at which the balance tips, are examples and no advice. In real teeth a hole often takes years.</p>',
        '<p><strong>The jaw</strong> uses the middle of the ages in a dentists’ chart. Children differ by a year or more. Shapes and lengths are rough, and the roots of milk teeth do not dissolve here, as they do in reality. The alligator’s teeth all last exactly one year.</p>',
        '<p><strong>The cold tooth.</strong> Heat runs in one direction only, and only the shrinking of the fluid moves it. In a real tooth the walls also bend, which probably acts faster still. How strong a tug must be to hurt is our choice. The channels are drawn far too wide.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1940s Robert Stephan put fine probes on teeth and measured how the pH in plaque falls after a rinse with sugar. The curve still bears his name. The Swedish dentist Martin Brännström worked out the idea of the moving fluid in the 1960s.</p>',
        '<p>In 2021 a Japanese group blocked a certain protein in ferrets with an antibody, and an extra front tooth grew. Tests in people have begun. Whether anybody will get a third set in this way is not known.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'After a sweet drink your teeth feel rough: you are touching plaque with your tongue.',
    'Chewing gum without sugar makes saliva flow, and saliva is what brings minerals back.',
    'Milk teeth look whiter than the new ones beside them. Second teeth have a yellower tone.',
    'A sip of cold water after hot soup can sting, if the neck of a tooth lies bare.',
  ],
  misconception: {
    wrong: 'Sugar itself eats holes into teeth.',
    right: 'Sugar does nothing to enamel. It feeds bacteria, and their acid does the damage. That is why it matters how long sugar stays on the teeth, how often it comes and how much plaque there is.',
  },
  relation: {
    formula: 'Ca<sub>5</sub>(PO<sub>4</sub>)<sub>3</sub>OH + 4 H<sup>+</sup> → 5 Ca<sup>2+</sup> + 3 HPO<sub>4</sub><sup>2−</sup> + H<sub>2</sub>O',
    meaning: 'Acid (H⁺) takes the enamel mineral apart into calcium, phosphate and water. When there is less acid and enough calcium and phosphate, it runs the other way and mineral forms again.',
  },
  tryThis: [
    'Press “Let the months pass” and watch the groove on top: first a white spot, then a hole.',
    'Set “Something sweet, times a day” to 3 and press “Let the months pass” again. The enamel stays sound.',
    'Choose “Two sets of teeth” and press “Grow up”. Count the milk teeth at six and at twelve.',
    'Set “Jaw of” to “An alligator” and press “Grow up”. Every tooth is replaced about once a year.',
    'Choose “Ice cream on a tooth”, set “Enamel at this spot” to 0 and to 2.5 and press “Touch the tooth”. Compare the fluid in the first second.',
  ],
  predict: {
    question: 'Somebody hardly ever brushes and has something sweet eight times a day. What happens if it is only three times a day?',
    options: ['The hole comes just as fast', 'The hole comes later', 'The enamel can make up for the loss'],
    answer: 2,
    check: 'Set “Something sweet, times a day” to 3 and press “Let the months pass”.',
    explain: 'In this lab three acid attacks a day leave more than 22 hours for repair, and that is enough. In a real mouth much more plays a part. But long breaks help everywhere.',
  },
  quiz: [
    {
      q: 'Two children drink the same bottle of juice. One drinks it with lunch, the other in sips all afternoon. For whose teeth is that worse?',
      options: ['For the one who sips', 'For the one who drinks it with lunch', 'It is the same, the sugar counts'],
      answer: 0,
      why: 'With every sip the bacteria make acid again. The pH stays low for hours, and saliva has no time to bring minerals back.',
    },
    {
      q: 'Why does a filling have to be put into a hole?',
      options: ['The hole would fill up with bone', 'The filling kills the nerve', 'Enamel has no living cells that could rebuild it'],
      answer: 2,
      why: 'Skin and bone heal because living cells work in them. Enamel is finished mineral. Small losses under a closed surface can be made good from saliva, a hole cannot.',
    },
    {
      q: 'An alligator loses a tooth in a fight. What happens?',
      options: ['The gap stays for ever', 'The next tooth moves up from below', 'The old root grows a new crown'],
      answer: 1,
      why: 'Under each tooth the next one is already growing. In us the tissue that could make more teeth has mostly broken down after the second set.',
    },
  ],
  sources: [
    { title: 'The Tooth Decay Process: How to Reverse It and Avoid a Cavity', by: 'National Institute of Dental and Craniofacial Research', url: 'https://www.nidcr.nih.gov/health-info/tooth-decay/more-info/tooth-decay-process' },
    { title: 'Tooth Enamel Demineralization: Caries and Erosion from the Viewpoint of Chemistry', by: 'J. Enax et al.', year: 2026, url: 'https://doi.org/10.3390/dj14060387' },
    { title: 'The anatomy, neurophysiology, and cellular mechanisms of intradental sensation', by: 'E. A. Ronan et al.', year: 2024, url: 'https://doi.org/10.3389/fpain.2024.1376564' },
    { title: 'Specialized stem cell niche enables repetitive renewal of alligator teeth', by: 'P. Wu et al.', year: 2013, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3670376/' },
    { title: 'Eruption Charts', by: 'American Dental Association', url: 'https://www.mouthhealthy.org/all-topics-a-z/eruption-charts' },
  ],
};
