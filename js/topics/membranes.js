export default {
  id: 'membranes',
  title: 'Diffusion, osmosis and membranes',
  field: 'biology',
  simple: [
    'Molecules in liquids and gases jiggle at random, so crowded particles naturally spread into less crowded space.',
    'A cell’s thin outer skin lets water slip through while blocking salt, so water flows toward the saltier side.',
    'This explains why wilted salad crisps up in cold water, why hospital drips contain salt, and why seawater dehydrates you.',
  ],
  sections: [
    {
      title: 'Why molecules spread out on their own',
      body: [
        '<p>Drop a dot of ink into a glass of still water and it slowly clouds the whole glass with no one stirring. No force pushes the ink outward. Every molecule in a liquid or gas is constantly jiggling and colliding at random.</p>',
        '<p>Where ink molecules are crowded, more happen to wander out than wander back. That net drift from high concentration to low concentration is <span class="term" data-def="The natural spreading of molecules from where they are crowded to where they are less crowded, driven by random motion.">diffusion</span>.</p>',
        '<p>Diffusion never actually stops. Once the ink is spread evenly, molecules still bounce around as fast as ever. Equal numbers cross any boundary in both directions, so there is no further net change.</p>',
      ].join(''),
    },
    {
      title: 'A cell’s selective skin',
      body: [
        '<p>Every living cell wraps itself in a <span class="term" data-def="The thin, flexible outer skin around a cell that controls what enters and leaves.">plasma membrane</span>. It is a double sheet of <span class="term" data-def="A membrane-building molecule with a water-loving head and two oily, water-fearing tails.">phospholipids</span> — molecules with a water-loving head facing outward and two oily, water-fearing tails tucked inside.</p>',
        '<p>That oily core makes the membrane <span class="term" data-def="Allowing some small molecules, such as water, to pass through while blocking larger or electrically charged ones.">semi-permeable</span>. Small, uncharged molecules such as oxygen and carbon dioxide slip straight through. Water crosses rapidly through specialised protein pores called <span class="term" data-def="Special protein pores in a cell membrane that let water molecules pass through rapidly.">aquaporins</span>.</p>',
        '<p>Larger dissolved solutes and electrically charged salt particles, wrapped in sticky coats of water, are blocked. They can only cross when a dedicated protein channel escorts them.</p>',
      ].join(''),
    },
    {
      title: 'Why seawater dehydrates you',
      body: [
        '<p>When a semi-permeable membrane separates two fluids of different saltiness, salt cannot cross to balance the two sides. Water moves instead. <span class="term" data-def="The net flow of water across a semi-permeable membrane toward the side with more dissolved salt or other solutes.">Osmosis</span> is the net diffusion of water toward the saltier side, where free water molecules are less crowded.</p>',
        '<p>In an open tank like “Two tanks” in the lab above, water keeps crossing into the saltier side. The net flow stops only when the rising column of water pushes back hard enough to match the pull. Water molecules still cross both ways, in equal numbers.</p>',
        '<p>Your red blood cells hold about 0.9 % dissolved salt and solutes inside. Put a cell into three different fluids and osmosis controls its fate:</p>',
        '<ul> <li><strong>Fresher than 0.9 % (<span class="term" data-def="A fluid with less dissolved salt than the inside of a cell, causing water to rush in.">hypotonic</span>)</strong> — water rushes into the cell; it swells and can burst.</li> <li><strong>About 0.9 % salt (<span class="term" data-def="A fluid with the same salt level as the inside of a cell, so water crosses equally both ways.">isotonic</span>)</strong> — water crosses equally both ways, keeping the healthy dimpled disc shape. Hospital intravenous saline is mixed to 0.9 % for this reason.</li> <li><strong>Saltier than 0.9 % (<span class="term" data-def="A fluid with more dissolved salt than the inside of a cell, pulling water out so the cell shrivels.">hypertonic</span>)</strong> — water leaves the cell and it shrivels. Seawater is about 3.5 % salt, nearly four times saltier than blood. Drinking it pulls water out of your cells and forces your kidneys to spend even more water excreting the extra salt.</li> </ul>',
      ].join(''),
    },
    {
      title: 'Pumping molecules uphill',
      body: [
        '<p>Diffusion and osmosis are passive: molecules drift from high to low concentration for free. Sometimes a cell needs to push particles uphill, from low concentration to high.</p>',
        '<p>To do that, cells use <span class="term" data-def="Moving molecules across a membrane from low to high concentration using cellular energy.">active transport</span> powered by cell energy. Protein pumps in animal membranes push sodium out and pull potassium in. That pumping builds the charge difference that nerve and muscle cells rely on.</p>',
      ].join(''),
    },
    {
      title: 'Ions, bursting and the sodium–potassium pump', deeper: true,
      body: [
        '<p>Dissolved salt splits into electrically charged ions (Na<sup>+</sup> and Cl<sup>−</sup>), each surrounded by water molecules that keep it out of the oily membrane core. When a red blood cell swells past its limit in a hypotonic solution and bursts, biologists call that rupture <em>lysis</em>.</p>',
        '<p>The main engine of active transport in animal membranes is the <span class="term" data-def="A membrane protein pump that uses one ATP molecule to push three sodium ions out and two potassium ions in.">sodium–potassium pump</span>. It burns one ATP molecule per cycle to pump three sodium ions out and two potassium ions in against their concentration gradients.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Osmosis was noticed long before membranes were understood. In 1748 the French physicist Jean-Antoine Nollet closed a small glass of wine spirit with a piece of pig’s bladder and put it under water. After some hours the bladder bulged outwards, and when he pricked it, liquid shot out. Water had entered faster than alcohol could leave.</p>',
        '<p>In 1877 the German botanist Wilhelm Pfeffer measured osmotic pressure quantitatively with artificial membranes, and in 1887 Jacobus van ’t Hoff showed that dilute solutions obey a pressure law matching the ideal gas law — work that contributed to the first Nobel Prize in Chemistry in 1901.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The lab shows a few hundred particles instead of billions of billions, and it speeds up the flow so that you can see it settle within seconds. In “Two tanks” gravity is much too strong: with real seawater and a perfect wall, the salty side would have to rise more than 200 metres before the flow stopped. Real cell skins are also packed with proteins and cholesterol instead of evenly spaced gaps.</p>',
        '<p>“Drinking salt water” takes 23 grams of salt per litre as the most a kidney can manage. The real limit differs from person to person and also depends on the other waste that urine must carry. Textbooks give roughly 1.3 to 2 litres of urine for one litre of seawater.</p>',
        '<p>In “Wet fingertip” the folds follow a simple pattern, and only a few of the many vessels are drawn. “Salted food” has two made-up kinds of bacteria that stand for many. Real food safety also depends on temperature, acidity and time, so please do not use the sliders as a recipe.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Hospital drips use 0.9 % saline so red blood cells neither swell nor shrivel when fluid enters a vein.',
    'Wilted salad leaves crisp up again in cold fresh water as osmosis refills their cells.',
    'Sprinkling salt on sliced aubergine or cucumber draws water out onto the surface within minutes.',
    'Drinking seawater (about 3.5 % salt) leaves a castaway more dehydrated than drinking nothing at all.',
  ],
  misconception: {
    wrong: 'At equilibrium, water molecules stop crossing the membrane.',
    right: 'Water molecules never stop moving. At equilibrium, just as many water molecules cross from left to right each second as from right to left, so the net change is zero.',
  },
  relation: {
    formula: '<i>Π</i> = <i>cRT</i>',
    meaning: 'For a dilute solution, the osmotic pressure Π is proportional to the solute particle concentration c, the gas constant R and the absolute temperature T.',
  },
  tryThis: [
    'Watch “Two tanks”. The blue water dots slip through the gaps, the orange salt cannot, and the level on the saltier side climbs.',
    'Press “Like blood (0.9 %)”. Now both sides hold the same amount of salt. Water still crosses both ways, but the levels even out.',
    'Choose “Blood cell” and press “Seawater (3.5 %)”. Water moves out and the cell shrivels. Then press “Fresh water (0 %)”: it swells up like a ball and bursts.',
    'Choose “Drinking salt water” and slide “Salt in the drink” from 3.5 % down. At about 2.3 % you neither gain nor lose water.',
    'Choose “Wet fingertip” and slide “Minutes in warm water” to 30. Then switch “Nerve is working” off and watch the wrinkles vanish.',
  ],
  predict: {
    question: 'A red blood cell holds about 0.9 % salt. You drop it into seawater, which is about 3.5 % salt. What happens to the cell?',
    options: [
      'It swells as salt soaks into it',
      'It shrivels as water flows out of it',
      'It stays the same, since salt cannot get in',
    ],
    answer: 1,
    check: 'Choose “Blood cell”, then press “Seawater (3.5 %)” and watch the cell and the numbers below it.',
    explain: 'Salt cannot cross the cell’s skin, but water can. More water moves toward the saltier side than comes back, so the cell loses water and shrivels.',
  },
  quiz: [
    {
      q: 'You drop ink into a glass of still water. Nobody stirs it, yet the colour spreads through the whole glass. Why?',
      options: [
        'The water pushes the ink outward',
        'Ink molecules repel each other and fly apart',
        'Random jiggling carries more ink out than back',
      ],
      answer: 2,
      why: 'Every molecule jiggles and collides at random. Where ink is crowded, more molecules happen to wander out than wander back. No force pushes it; this net drift is diffusion.',
    },
    {
      q: 'A castaway is very thirsty. Why is drinking seawater worse than drinking nothing at all?',
      options: [
        'Its salt pulls water out of the body’s cells',
        'Its salt soaks into cells and makes them burst',
        'Its germs cause sickness that drains water',
      ],
      answer: 0,
      why: 'Seawater is nearly four times saltier than blood. Water leaves your cells toward the saltier fluid, and your kidneys must spend even more water to get rid of the extra salt.',
    },
    {
      q: 'Why do hospital drips use water with 0.9 % salt instead of pure water?',
      options: [
        'The salt stops germs growing in the bag',
        'Pure water would make blood cells swell and burst',
        'Salt makes the fluid flow more easily into veins',
      ],
      answer: 1,
      why: 'Blood cells hold about 0.9 % salt and solutes. Pure water is fresher, so water would rush into the cells until they swell and can burst. A 0.9 % drip lets water cross equally both ways.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 5.2: Passive Transport', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/5-2-passive-transport' },
    { title: 'Biology 2e, section 41.1: Osmoregulation and Osmotic Balance', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/41-1-osmoregulation-and-osmotic-balance' },
    { title: 'Chemistry 2e, section 11.4: Colligative Properties', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/11-4-colligative-properties' },
  ],
};
