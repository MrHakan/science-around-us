export default {
  id: 'reactions',
  title: 'Reactions rearrange atoms',
  field: 'chemistry',
  simple: [
    'In a chemical reaction, atoms break old links and join into new combinations, making new substances.',
    'No atom is ever created or lost, so the total mass before and after a reaction stays exactly the same.',
    'Burning fuel, rusting iron, baking bread and turning food into energy are all atoms swapping partners.',
  ],
  sections: [
    {
      title: 'Atoms change partners, never vanish',
      body: [
        '<p>Strike a match, bake bread or leave an iron nail in the rain. What you end up with looks and acts completely differently from what you started with.</p>',
        '<p>In a <span class="term" data-def="A process where bonds between atoms break and the atoms join into new substances.">chemical reaction</span>, the links holding the starting substances break. Those starting substances are called <span class="term" data-def="The starting substances that enter a chemical reaction.">reactants</span>. Their atoms link up in new ways to form new substances called <span class="term" data-def="The new substances made by a chemical reaction.">products</span>.</p>',
        '<p>Melting ice is different. Each water molecule keeps its internal links and only loosens its grip on its neighbours. That is a physical change, not a chemical reaction.</p>',
        '<p>Through every chemical reaction, the atoms themselves survive unchanged. Every carbon, hydrogen, oxygen or iron atom that enters must come out on the other side. Nothing appears from nothing, and nothing vanishes.</p>',
      ].join(''),
    },
    {
      title: 'Why the total weight stays the same',
      body: [
        '<p>Because no atom is created or destroyed, the products always weigh the exact same amount as the reactants. Scientists call this the <span class="term" data-def="The rule that total mass never changes in a chemical reaction because every atom is kept.">law of conservation of mass</span>.</p>',
        '<p>Everyday life can hide this rule when invisible gases drift in or out. A campfire log turns into a light heap of ash only because most of its carbon and hydrogen floated away as carbon dioxide gas and water vapour.</p>',
        '<p>Rusting hides the rule in the opposite way. An iron beam grows heavier as it rusts because oxygen atoms from the air have bonded onto the metal.</p>',
      ].join(''),
    },
    {
      title: 'Counting whole molecules, not changing them',
      body: [
        '<p>A chemical equation is atom bookkeeping. The left side lists the reactants, the right side lists the products, and every kind of atom must match in number on both sides.</p>',
        '<p>To make the counts match, you only change how many whole molecules take part. The whole number placed in front of a molecule is a <span class="term" data-def="A whole number written in front of a chemical formula to show how many molecules take part.">coefficient</span>. Two hydrogen molecules plus one oxygen molecule make two water molecules: four hydrogens and two oxygens on each side.</p>',
        '<p>You may never change the small <span class="term" data-def="A small number inside a chemical formula showing how many atoms of each kind are built into one molecule.">subscript</span> numbers inside a formula. Adding a second oxygen atom inside a water molecule does not balance water — it turns drinking water into hydrogen peroxide, a harsh bleach.</p>',
        '<p>This same atom bookkeeping describes burning gas on a stove, iron turning to rust, making nitrogen fertiliser and the cycle of photosynthesis and breathing that powers living things.</p>',
      ].join(''),
    },
    {
      title: 'Five key reactions written out', deeper: true,
      body: [
        '<p>Writing H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O names the ingredients and the product, yet two oxygen atoms enter while only one appears on the right. Adjusting coefficients gives 2 H<sub>2</sub> + O<sub>2</sub> → 2 H<sub>2</sub>O. Changing the subscript to H<sub>2</sub>O<sub>2</sub> would instead produce hydrogen peroxide, a corrosive bleach.</p>',
        '<ul> <li><strong>Combustion</strong> — burning natural gas (CH<sub>4</sub> + 2 O<sub>2</sub> → CO<sub>2</sub> + 2 H<sub>2</sub>O) or propane (C<sub>3</sub>H<sub>8</sub> + 5 O<sub>2</sub> → 3 CO<sub>2</sub> + 4 H<sub>2</sub>O) in a stove rearranges fuel and oxygen into carbon dioxide and steam while releasing heat.</li> <li><strong>Rusting</strong> — iron slowly combines with oxygen (4 Fe + 3 O<sub>2</sub> → 2 Fe<sub>2</sub>O<sub>3</sub>, sped up by water and salt) into flaky iron oxide.</li> <li><strong>The Haber process</strong> — nitrogen from air and hydrogen react to make ammonia (N<sub>2</sub> + 3 H<sub>2</sub> → 2 NH<sub>3</sub>), the basis of modern nitrogen fertiliser.</li> <li><strong>Photosynthesis and respiration</strong> — plants assemble six CO<sub>2</sub> and six H<sub>2</sub>O molecules into one glucose sugar (C<sub>6</sub>H<sub>12</sub>O<sub>6</sub>) and six O<sub>2</sub>; animals and plants run the exact reverse equation to release usable energy.</li> </ul>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1770s, Antoine Lavoisier sealed tin in a glass vessel, heated it and weighed everything before and after. Some of the shiny metal had turned into a dull powder, yet the total weight was the same. When he broke the seal, air rushed in with a hiss. The metal had taken up part of the air inside, and that is why it had become heavier. This spoke against the older idea that a heated metal gives off a substance called phlogiston.</p>',
        '<p>Lavoisier published the principle in his 1789 <em>Traité Élémentaire de Chimie</em>. About fifteen years later, John Dalton explained it: matter is made of atoms, which no reaction makes or destroys, and they join in small whole numbers. That is why carbon dioxide holds exactly twice as much oxygen as carbon monoxide for each gram of carbon. A chemical equation counts atoms in the same way.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>A balanced equation records only the starting and ending inventory. It does not tell you how fast a reaction proceeds, whether it needs a spark or a catalyst to get going, whether it releases or absorbs heat, or whether it stops halfway in equilibrium. In “Atom by atom” the atoms leave their molecules one by one and fly across. In a real flame, molecules break up in many quick steps, through short-lived fragments. Iron and iron oxide are really large crystals, not small groups, and real rust also holds water.</p>',
        '<p>The burning log is counted as dry wood with 50 % carbon, 6 % hydrogen, 44 % oxygen and 1 % ash. Real firewood also holds water and gives off smoke, soot and some carbon monoxide. The molecules around the log are enlarged about a hundred million times. The dome starts out with 1.4 kilograms of pure oxygen, about a cubic metre, squeezed into much less space than it would need.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A candle seems to burn away to nothing, yet its wax plus oxygen from the air turns into an equal mass of carbon dioxide and water vapour — several times heavier than the wax alone.',
    'A wet iron skillet gains a tiny amount of weight as oxygen atoms from the air bond into rust.',
    'Baking soda and vinegar fizz because their atoms reshuffle into carbon dioxide gas, water and a dissolved salt.',
    'Every breath you exhale carries carbon atoms from your last meal, rearranged into carbon dioxide.',
  ],
  misconception: {
    wrong: 'Burning a log destroys matter, which is why only a small pile of ash is left behind.',
    right: 'No atoms are destroyed. If you trapped all the smoke, carbon dioxide and water vapour with the ash, their combined mass would equal the log plus the oxygen used from the air.',
  },
  relation: {
    formula: '∑ <i>m</i><sub>reactants</sub> = ∑ <i>m</i><sub>products</sub>',
    meaning: 'The total mass — and the count of every element’s atoms — before a reaction equals the total after it.',
  },
  tryThis: [
    'Press “React” and follow one red oxygen atom from the left tray to the right. It changes partners but stays the same atom.',
    'Set “Oxygen molecules” to 1 and press “React”. Burning gas needs two of them per fuel molecule, so everything comes out unchanged.',
    'Choose “Log on a scale” and press “Burn the log”. The needle falls almost to zero. Switch on “Catch the gases” and burn it again: now it stays still.',
    'Choose “Soda and vinegar”, set 10 g of soda and 50 ml of vinegar, and press “Tip the powder in”. Some powder is left over, because the acid runs out.',
  ],
  predict: {
    question: 'A log burns to ash on a scale, under a sealed glass dome that keeps every gas inside. What will the scale show at the end?',
    options: [
      'Much less, because the wood is gone',
      'Exactly the same as before',
      'A little more, because fire adds heat',
    ],
    answer: 1,
    check: 'Choose “Log on a scale”, switch on “Catch the gases”, press “Burn the log” and watch the needle.',
    explain: 'The needle does not move. The wood’s atoms are still under the dome, joined with oxygen in carbon dioxide and water vapour. Without the dome those gases drift away, and only then does the scale show less.',
  },
  quiz: [
    {
      q: 'A campfire log burns down to a small heap of ash. Where did most of the log’s mass go?',
      options: [
        'It was destroyed by the heat of the fire',
        'It became gases like carbon dioxide and water vapour',
        'It sank into the ground below the fire',
      ],
      answer: 1,
      why: 'Burning joins the log’s carbon and hydrogen with oxygen from the air, making carbon dioxide and water vapour that float away. Trap those gases with the ash and the total equals the log plus the oxygen used.',
    },
    {
      q: 'An iron gate rusts over many years. If you weighed all its metal and rust together, how would that compare with the new gate?',
      options: [
        'Heavier, because oxygen from the air has bonded on',
        'Lighter, because rust eats the metal away',
        'The same, because no atoms can ever be added',
      ],
      answer: 0,
      why: 'Rust forms when oxygen atoms from the air bond onto the iron. Those extra atoms add mass, so metal plus rust weighs more than the iron alone. Mass is still conserved: the air lost exactly that much.',
    },
    {
      q: 'A student writes H₂ + O₂ → H₂O and sees one oxygen too few on the right. How should she balance it?',
      options: [
        'Change H₂O to H₂O₂ so both oxygens fit',
        'Take one oxygen atom away from the left side',
        'Put a 2 in front of H₂O and in front of H₂',
      ],
      answer: 2,
      why: 'You may only change how many whole molecules take part. 2 H₂ + O₂ → 2 H₂O has four hydrogens and two oxygens on each side. Writing H₂O₂ would make hydrogen peroxide, a different substance.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 4.1: Writing and Balancing Chemical Equations', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/4-1-writing-and-balancing-chemical-equations' },
    { title: 'Chemistry 2e, section 4.2: Classifying Chemical Reactions', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/4-2-classifying-chemical-reactions' },
    { title: 'Chemistry 2e, section 2.1: Early Ideas in Atomic Theory', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/2-1-early-ideas-in-atomic-theory' },
    { title: 'Elements of Chemistry', by: 'A. Lavoisier, translated by R. Kerr', year: 1790, url: 'https://www.gutenberg.org/ebooks/30775' },
    { title: 'Nobel Prize in Chemistry 1918 — Fritz Haber', url: 'https://www.nobelprize.org/prizes/chemistry/1918/haber/facts/' },
  ],
};
