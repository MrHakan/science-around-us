export default {
  id: 'acids-bases',
  title: 'Acids, bases and pH',
  field: 'chemistry',
  simple: [
    'Acids give away tiny hydrogen ions in water, while bases take them up.',
    'The pH scale runs from 0 to 14 with pure water at 7, and every single step means ten times more or fewer hydrogen ions.',
    'From lemon juice and stomach acid to blood, soap and seawater, small pH shifts can make a huge difference.',
  ],
  sections: [
    {
      title: 'Proton givers and proton takers',
      body: [
        '<p>Sour lemon juice and slippery soap feel like opposites. Inside the water, they really are chemical opposites.</p>',
        '<p>An <span class="term" data-def="A substance that gives away hydrogen ions (single bare protons) when dissolved in water.">acid</span> is a substance that donates a hydrogen ion — a single bare proton. A <span class="term" data-def="A substance that accepts hydrogen ions, taking them away from acids or from water.">base</span> is a substance that accepts it.</p>',
        '<p>In water, a loose proton never floats alone for long. It quickly sticks onto a water molecule. Dissolving an acid boosts the number of these extra-proton water ions. Dissolving a base pulls protons off water molecules instead, leaving behind extra oxygen-hydrogen partners.</p>',
        '<p>Even pure water holds a tiny, equal trace of both kinds because water molecules occasionally swap protons with one another. Push one kind up, and the other drops in lockstep.</p>',
      ].join(''),
    },
    {
      title: 'Each pH step is ten times',
      body: [
        '<p>Hydrogen-ion levels stretch across fourteen powers of ten from strong acid to strong base. To keep those huge swings readable, scientists use the <span class="term" data-def="A 0-to-14 scale measuring how acidic or basic a water solution is; each whole unit is a tenfold change in hydrogen ions.">pH</span> scale.</p>',
        '<p>Pure water sits at 7, which is neutral. Acids sit below 7, and bases sit above 7.</p>',
        '<p>Every whole step on the scale is a factor of ten. Lemon juice at pH 2 has ten times more hydrogen ions than vinegar at pH 3. It has 100 000 times more than pure water at pH 7.</p>',
        '<p>Everyday liquids span almost the whole scale. Car battery acid sits around 0 to 1, stomach acid at 1.5 to 3.5, lemon juice near 2 and black coffee around 5. Human blood is held tightly between 7.35 and 7.45, surface seawater sits near 8.1, baking soda solution around 8.3 and household bleach near 12.5.</p>',
      ].join(''),
    },
    {
      title: 'Cancelling out and reading colour',
      body: [
        '<p>Mix an acid with a base and they undergo <span class="term" data-def="A reaction between an acid and a base that cancels their acidity and makes water and a salt.">neutralisation</span>. The acid ions and base ions combine back into plain water, leaving behind a dissolved salt.</p>',
        '<p>In a <span class="term" data-def="Slowly adding a measured base drop by drop to an acid (or vice versa) to find the exact point where they cancel out.">titration</span>, adding a measured base drop by drop barely nudges the pH at first. Right as the last drops of acid are used up, the pH leaps sharply upward.</p>',
        '<p>Colour-changing dyes called <span class="term" data-def="A dye that changes colour at different pH values, letting you see acidity by eye.">indicators</span> let you watch that jump by eye. Their molecules absorb different colours of light when they hold a proton versus when they let it go.</p>',
      ].join(''),
    },
    {
      title: 'Why a 0.1 pH drop matters in the oceans',
      body: [
        '<p>Because each step on the pH scale multiplies by ten, a small-looking shift hides a big chemical change. Since the start of the industrial revolution, Earth’s oceans have absorbed a substantial share of the carbon dioxide released by burning fossil fuels.</p>',
        '<p>Dissolved carbon dioxide reacts with water to form carbonic acid. That has lowered average surface seawater pH from about 8.2 to less than 8.1.</p>',
        '<p>A drop of 0.1 looks tiny on paper, yet it means about a quarter more hydrogen ions. Surface seawater already holds 30 to 40 percent more of them than it did two centuries ago. Those extra protons bind to carbonate ions that corals, oysters and microscopic plankton need to build calcium carbonate shells.</p>',
      ].join(''),
    },
    {
      title: 'The ions and the log scale', deeper: true,
      body: [
        '<p>Under the <span class="term" data-def="The 1923 definition describing acids as proton (H⁺) donors and bases as proton acceptors.">Brønsted–Lowry</span> definition, a bare proton (H<sup>+</sup>) in water attaches to H<sub>2</sub>O to form a <span class="term" data-def="A water molecule holding an extra proton (H₃O⁺), increased whenever an acid dissolves in water.">hydronium ion</span> (H<sub>3</sub>O<sup>+</sup>), while a base removes a proton from water to leave a <span class="term" data-def="A negatively charged oxygen-hydrogen ion (OH⁻) left behind when water loses a proton.">hydroxide ion</span> (OH<sup>−</sup>).</p>',
        '<p>Pure water self-ionises via 2 H<sub>2</sub>O ⇌ H<sub>3</sub>O<sup>+</sup> + OH<sup>−</sup>. At 25 °C, <em>K</em><sub>w</sub> = [H<sub>3</sub>O<sup>+</sup>][OH<sup>−</sup>] = 10<sup>−14</sup>, so pure water holds 10<sup>−7</sup> moles per litre of each ion. Because pH = −log<sub>10</sub>[H<sub>3</sub>O<sup>+</sup>], a 0.1 drop multiplies [H<sub>3</sub>O<sup>+</sup>] by 10<sup>0.1</sup> ≈ 1.26 — about a quarter more hydrogen ions. Indicators are weak acids whose protonated and deprotonated forms absorb different wavelengths of light.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Danish chemist Søren Sørensen introduced the pH scale in 1909 at the Carlsberg Laboratory in Copenhagen while working out how acidity controls enzymes during brewing. In 1923, Johannes Brønsted and Thomas Lowry independently defined acids as proton donors and bases as proton acceptors.</p>',
        '<p>In 1934, Arnold Beckman built the first practical glass-electrode pH meter for a former classmate who tested lemon juice for California’s fruit growers. Older glass electrodes gave such a weak signal that they had to be large, and they kept breaking. Beckman amplified the signal, a voltage that changes in step with the pH. Today, open-ocean monitoring stations measure both dissolved CO<sub>2</sub> and pH year after year, directly tracking ocean acidification in real time.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>No screen can draw 10<sup>14</sup> ions to scale. The cube in “pH scale” is so small that the ions in it can be counted, and the curves show the powers of ten. Real cabbage juice holds a mix of dyes that also fade in strong bases, so your own colours will differ a little.</p>',
        '<p>In “Red cabbage” we show the core of one dye without its sugars. A few drops of vinegar change the pH more or less depending on how much cabbage is in the pan. In “Stomach” one second stands for two minutes, and the stomach always makes acid at the same rate. Real stomachs speed up during a meal.</p>',
        '<p>“Sea” uses the real balance for average surface water at 18 °C. It leaves out currents, rivers and living things. The orange hydrogen ions are drawn far too many: in the real sea there are more than ten thousand carbonate ions for each one of them.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Antacid tablets contain mild bases, such as calcium carbonate, that neutralise excess stomach acid.',
    'Red cabbage juice is a natural indicator: it turns pink in vinegar, purple in water and blue-green in baking soda.',
    'Baking soda reacts with acidic buttermilk or lemon juice to release carbon dioxide bubbles that make pancakes rise.',
    'Even a 0.1 drop in ocean pH means about a quarter more hydrogen ions because every unit on the pH scale is a factor of ten.',
  ],
  misconception: {
    wrong: 'A solution at pH 3 is only slightly more acidic than one at pH 5, and basic solutions contain no hydrogen ions at all.',
    right: 'Because every pH step is tenfold, pH 3 has 100 times more hydrogen ions than pH 5. And water’s balance means even strong bases still hold a tiny trace of hydrogen ions.',
  },
  relation: {
    formula: 'pH = −log<sub>10</sub>[H<sub>3</sub>O<sup>+</sup>], &ensp; [H<sub>3</sub>O<sup>+</sup>][OH<sup>−</sup>] = 10<sup>−14</sup>',
    meaning: 'Brackets denote concentration in moles per litre (M). At 25 °C, pH + pOH always equals 14.',
  },
  tryThis: [
    'In “pH scale”, drag “pH” from 5 to 2. The cube fills up: one hydrogen ion becomes a thousand.',
    'Go on to 11. The hydrogen ions are gone, and their opposites, the blue hydroxide ions, fill the cube.',
    'Choose “Red cabbage”, stir in “Vinegar”, then “Baking soda”. Watch the dye molecule lose two of its hydrogens.',
    'Choose “Stomach”, press “Swallow an antacid” and wait. The pH jumps up, stays there for a while and sinks again.',
    'Choose “Sea” and drag “Carbon dioxide in the air” to 800. The sea stays basic, but half of the carbonate for shells is gone.',
  ],
  predict: {
    question: 'A solution goes from pH 5 to pH 3. How many hydrogen ions does it hold now, compared with before?',
    options: [
      'Only slightly more',
      'About twice as many',
      'About 100 times as many',
    ],
    answer: 2,
    check: 'Choose “pH scale”, drag “pH” from 5 to 3 and read “Hydrogen ions”.',
    explain: 'The cube held one hydrogen ion at pH 5 and holds 100 at pH 3. Each pH step is a factor of ten, so two steps make ten times ten.',
  },
  quiz: [
    {
      q: 'Heartburn happens when stomach acid creeps up into your throat. Why does swallowing an antacid tablet help?',
      options: [
        'It adds acid to balance things out',
        'It holds a base that cancels some acid',
        'It dilutes the acid with extra water',
      ],
      answer: 1,
      why: 'Antacids contain mild bases such as calcium carbonate. A base takes up hydrogen ions from the acid, so much of the acid is turned into water and a salt, and the pH rises.',
    },
    {
      q: 'Surface seawater has gone from about pH 8.2 to less than pH 8.1. What does that small-looking change mean?',
      options: [
        'At least a quarter more hydrogen ions',
        'About 1 percent more hydrogen ions',
        'The ocean has turned into an acid',
      ],
      answer: 0,
      why: 'Each pH step is a factor of ten, so even a 0.1 drop adds about a quarter more hydrogen ions. Seawater has gone a little further, to 30 to 40 percent more. It is still above pH 7, so still basic.',
    },
    {
      q: 'Household bleach has a pH of about 12.5. Does it hold any hydrogen ions at all?',
      options: [
        'None at all, since it is a base',
        'About the same as pure water',
        'A tiny trace, far fewer than water',
      ],
      answer: 2,
      why: 'Water molecules keep swapping a few protons, so every water solution holds some hydrogen ions. A strong base pushes their number far below that of pure water, but never down to zero.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 14.1: Brønsted-Lowry Acids and Bases', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/14-1-bronsted-lowry-acids-and-bases' },
    { title: 'Chemistry 2e, section 14.2: pH and pOH', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/14-2-ph-and-poh' },
    { title: 'NOAA — What is Ocean Acidification?', url: 'https://oceanservice.noaa.gov/facts/acidification.html' },
    { title: 'Biology 2e, section 2.2: Water', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/2-2-water' },
    { title: 'Origins: Making Lemonade From Lemons: The Birth of the pH Meter', by: 'L. Oliwenstein', year: 2015, url: 'https://calteches.library.caltech.edu/5040/' },
  ],
};
