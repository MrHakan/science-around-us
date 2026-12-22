export default {
  id: 'equilibrium',
  title: 'Dynamic equilibrium',
  field: 'chemistry',
  simple: [
    'Many chemical reactions run both ways at once: starting molecules turn into products while products turn back again.',
    'At equilibrium the forward and reverse speeds match, so overall amounts stop changing even though molecules keep flipping.',
    'Disturb a settled reaction — by adding ingredients, removing products or changing temperature — and it shifts to counter the push.',
  ],
  sections: [
    {
      title: 'Reactions that run both ways',
      body: [
        '<p>Picture a sealed bottle of fizzy water sitting on a table. Carbon dioxide molecules keep escaping from the drink into the space at the top, while gas from that space dissolves back in at the same rate, so the closed bottle looks perfectly still.</p>',
        '<p>Many chemical reactions work the same way. They are <span class="term" data-def="A reaction that can run both forward (making products) and backward (turning products back into reactants).">reversible</span>: reactants turn into products at the same time as products turn back into reactants.</p>',
        '<p>Imagine starting with a box full of reactants and no product yet. At first the forward reaction runs fast while the reverse reaction has not started. As reactants get used up, the forward speed slows down. As products build up, the reverse speed picks up, until the two speeds meet.</p>',
      ].join(''),
    },
    {
      title: 'Balanced, not stopped',
      body: [
        '<p>Once the forward and reverse speeds match, the total amounts stop changing. Yet the reaction has not stopped at all. Individual molecules keep switching back and forth every second, in equal numbers each way.</p>',
        '<p>Scientists call this state <span class="term" data-def="A steady balance where a forward reaction and its reverse reaction run at the same speed, so overall amounts stay constant.">dynamic equilibrium</span>. Think of a shop where three customers walk in every minute and three walk out. The number of people inside stays steady, even though the crowd keeps turning over.</p>',
        '<p>At any given temperature, the settled mix always reaches the same ratio of products to reactants. That fixed number is the <span class="term" data-def="The fixed ratio of products to reactants once a reversible reaction settles at a given temperature.">equilibrium constant</span>. It does not have to be fifty-fifty — some reactions settle mostly as products, while others settle mostly as reactants.</p>',
      ].join(''),
    },
    {
      title: 'Push a balance, and it shifts back',
      body: [
        '<p>Disturb a reaction at equilibrium and it shifts in the direction that partly counters your push. Nothing mysterious is going on — it follows straight from the forward and reverse speeds.</p>',
        '<ul> <li><strong>Add more reactant</strong> — The forward speed jumps right away because there is more reactant to convert. Extra product forms until the reverse speed catches up and restores the same target ratio.</li> <li><strong>Remove product</strong> — The reverse speed drops, so the forward reaction runs ahead and replaces some of the missing product.</li> <li><strong>Change temperature</strong> — Unlike adding or removing matter, temperature changes the target ratio itself. For a reaction that releases heat in the forward direction, warming shifts the balance backward toward reactants, while cooling shifts it forward toward products.</li> </ul>',
      ].join(''),
    },
    {
      title: 'Equilibrium in fertiliser, blood and oceans',
      body: [
        '<p>Reversible chemistry powers both industry and life. Fertiliser plants turn nitrogen from air and hydrogen into ammonia, helping feed about half of the world’s population. Because making ammonia releases heat, low temperatures give a higher yield, yet run far too slowly. Engineers compromise around 400 to 450 °C with high pressure, an iron catalyst and continuous removal of ammonia so the balance keeps pulling forward.</p>',
        '<p>Inside your body, haemoglobin binds oxygen in your lungs where oxygen is high, and releases it in working muscles where oxygen is scarce. It is the same reversible equilibrium shifting in opposite directions.</p>',
        '<p>In both your blood and Earth’s oceans, dissolved carbon dioxide sits in equilibrium with carbonic acid and bicarbonate ions. That balance acts as a <span class="term" data-def="A mixture that resists sudden swings in acidity by shifting a reversible reaction.">chemical buffer</span>, though rising carbon dioxide in the air is gradually acidifying seawater.</p>',
      ].join(''),
    },
    {
      title: 'Q, K and Le Chatelier’s principle', deeper: true,
      body: [
        '<p>Chemists write reversible reactions with a double harpoon arrow, A ⇌ B. They compare the equilibrium constant (<em>K</em>) with the current ratio, called the <span class="term" data-def="The current ratio of products to reactants at any moment; when it equals the equilibrium constant, the mixture is at equilibrium.">reaction quotient</span> (<em>Q</em>). If <em>Q</em> &lt; <em>K</em>, the mixture makes more product; if <em>Q</em> &gt; <em>K</em>, it runs in reverse until <em>Q</em> = <em>K</em> again.</p>',
        '<p>In 1884, the French chemist Henry Louis Le Chatelier summarised how settled mixtures counter disturbances — now known as Le Chatelier’s principle. In an <span class="term" data-def="A reaction that gives off heat as it runs forward.">exothermic</span> reaction such as the <span class="term" data-def="The industrial reversible reaction that combines nitrogen from air and hydrogen to make ammonia for fertiliser.">Haber–Bosch process</span> (N<sub>2</sub> + 3 H<sub>2</sub> ⇌ 2 NH<sub>3</sub> + heat), raising temperature lowers <em>K</em> and shifts equilibrium backward.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1864, Norwegian scientists Cato Maximilian Guldberg and Peter Waage formulated the law of mass action, showing that equilibrium reflects a balance of opposing reaction rates. Later, isotopic labelling proved that settled mixtures are still active: inject a small trace of radioactive or heavy-isotope reactant into a system already at equilibrium, and although total concentrations never budge, the tagged atoms soon show up in the product. Fritz Haber received the 1918 Nobel Prize in Chemistry for turning ammonia equilibrium into a working industrial synthesis.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The brown gas follows its real balance between pairs and singles, but we show only about a hundred molecules, so the numbers keep wobbling. In a real flask with 10<sup>23</sup> of them you would see no wobble at all. At room temperature real gas splits and pairs up about a million times faster.</p><p>In the bottle, one second stands for six minutes, and the molecules are drawn far too large. Real drinks lose their gas faster or slower depending on the shape of the glass, on dust and on shaking. A part of the dissolved gas turns into carbonic acid, which we leave out.</p><p>The ammonia plant uses a formula for ideal gases and one typical speed for the catalyst. Real plants pass the gas over several beds of iron with cooling in between, and they make the hydrogen on the spot, mostly from natural gas.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A sealed bottle of fizzy water reaches equilibrium between dissolved carbon dioxide and pressurised gas above it; opening the cap drops the pressure and sends gas fizzing out.',
    'Haemoglobin loads up with oxygen in your lungs and unloads it in oxygen-hungry muscles by shifting one reversible equilibrium.',
    'In a closed jar with water at the bottom, evaporation and condensation run at equal rates once the air above is saturated.',
    'Ammonia plants continuously cool and remove ammonia from the gas stream to pull the equilibrium toward more product.',
  ],
  misconception: {
    wrong: 'At chemical equilibrium, the reaction has stopped and reactants and products sit in equal 50–50 amounts.',
    right: 'Equilibrium means the forward and reverse speeds are equal, not that the reaction has stopped and not that amounts are 50–50. The ratio K can strongly favour products or reactants.',
  },
  relation: {
    formula: '<i>K</i> = [B]<sub>eq</sub> / [A]<sub>eq</sub> = <i>k</i><sub>f</sub> / <i>k</i><sub>r</sub>',
    meaning: 'At equilibrium, the ratio of product to reactant concentration equals the ratio of the forward and reverse rate constants k<sub>f</sub> and k<sub>r</sub>.',
  },
  tryThis: [
    'Wait until the two curves run level. Then watch the cylinder: molecules keep pairing up and splitting, although the numbers hardly change.',
    'Drag “Temperature” up to 90 °C. The gas turns deep brown, because heat splits the pairs.',
    'Drag “Room for the gas” down to 25 %. The brown singles are crowded together and pair up more often.',
    'Choose “Fizzy drink” and switch “Cap on” off. The arrow for the returning gas shrinks to almost nothing.',
    'Choose “Fertiliser from air” and look for the reactor temperature that makes the most ammonia per round.',
  ],
  predict: {
    question: 'The cylinder starts with pairs only. You wait until the numbers of singles and pairs stop changing. What are the molecules doing then?',
    options: [
      'They have stopped reacting altogether',
      'They keep splitting and pairing at equal speeds',
      'They have settled at exactly half singles, half pairs',
    ],
    answer: 1,
    check: 'Choose “Both ways”, press “Start again”, wait until both curves run level, then read how many pairs split and form each second.',
    explain: 'About five pairs split every second and five new ones form, so the numbers stay the same. At 25 °C the mix settles at about 20 singles and 50 pairs, not half and half.',
  },
  quiz: [
    {
      q: 'A sealed bottle of fizzy water sits still on a shelf. What is happening to the carbon dioxide inside?',
      options: [
        'Nothing, because the gas has stopped moving',
        'Gas leaves and dissolves back at equal rates',
        'Gas slowly escapes until the drink is flat',
      ],
      answer: 1,
      why: 'In the closed bottle, carbon dioxide keeps leaving the drink and dissolving back in at the same rate. The amounts stay steady, so the bottle looks still, but molecules keep moving both ways.',
    },
    {
      q: 'Ammonia factories keep cooling the gas and taking ammonia out as soon as it forms. Why does that help?',
      options: [
        'The reaction makes more to replace it',
        'It makes the iron catalyst work harder',
        'Cold gas makes every reaction run faster',
      ],
      answer: 0,
      why: 'Taking product away slows the reverse reaction, so the forward reaction runs ahead and replaces some of the missing ammonia. The balance keeps being pulled toward more product.',
    },
    {
      q: 'Making ammonia from nitrogen and hydrogen gives off heat. What would running the reaction at a lower temperature do?',
      options: [
        'Give less ammonia, but much faster',
        'Give the same amount, just more slowly',
        'Give more ammonia, but far too slowly',
      ],
      answer: 2,
      why: 'Because the forward reaction releases heat, cooling shifts the balance toward ammonia. But cold molecules react slowly, so factories settle on about 400 to 450 °C as a compromise.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 13.1: Chemical Equilibria', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/13-1-chemical-equilibria' },
    { title: 'Chemistry 2e, section 13.3: Shifting Equilibria: Le Châtelier’s Principle', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/13-3-shifting-equilibria-le-chateliers-principle' },
    { title: 'Nobel Prize in Chemistry 1918 — Fritz Haber', url: 'https://www.nobelprize.org/prizes/chemistry/1918/haber/facts/' },
    { title: 'NOAA — What is Ocean Acidification?', url: 'https://oceanservice.noaa.gov/facts/acidification.html' },
  ],
};
