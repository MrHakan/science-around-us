export default {
  id: 'solubility',
  title: 'Dissolving and falling out again',
  field: 'chemistry',
  simple: [
    'A liquid can hold only so much of a dissolved substance. When it is full, the rest stays solid.',
    'How much fits depends on the substance and on the temperature. Cool a full solution and crystals grow out of it.',
    'You meet this in grainy honey, in the white crust in the kettle and in a pack that turns ice cold.',
  ],
  sections: [
    {
      title: 'When water is full',
      body: [
        '<p>Stir salt into a glass of water, spoon after spoon. At first every grain disappears. Then, at about 36 grams in 100 grams of water, it stops. More salt only sinks to the bottom, however long you stir. The water is <span class="term" data-def="Holding as much of a dissolved substance as it can at this temperature.">saturated</span>.</p>',
        '<p>It looks as if nothing more happens, but a lot does. Particles still leave the crystals every moment, and others come back. In a full solution both happen equally often. The largest amount that dissolves is called the <span class="term" data-def="The largest amount of a substance that dissolves in a certain amount of liquid at a certain temperature.">solubility</span>.</p>',
      ].join(''),
    },
    {
      title: 'Heat changes the limit',
      body: [
        '<p>Saltpetre is a salt that was once used in gunpowder. In hot water it dissolves very well, in cold water badly. Let a hot, full solution cool, and the water has to let go of most of it. Long needles grow on the bottom of the beaker. Many substances are cleaned in this way, because the dirt stays behind in the water.</p>',
        '<p>Table salt hardly cares about temperature. Sugar cares a lot. And a few substances, such as limestone, dissolve worse in hot water. A graph with one curve for each substance shows all of this at a glance.</p>',
        '<p>Cooling does not always work at once. A solution can hold more than its limit for days or months if no first crystal forms. It is then <span class="term" data-def="Holding more of a dissolved substance than it can keep for ever. A small crystal is enough to start the change.">supersaturated</span>. Honey is like that from the day it leaves the hive.</p>',
      ].join(''),
    },
    {
      title: 'Why some salts make water cold',
      body: [
        '<p>To dissolve a crystal, its particles must be pulled apart, and that costs energy. Then water molecules gather around each particle, and that gives energy back. The two amounts are almost equal, but not quite.</p>',
        '<p>If the water gives back less than the crystal costs, the missing energy is taken from the heat of the water. The solution gets cold. This happens in a cold pack. If the water gives back more, the solution gets hot, and you have a hot pack.</p>',
        '<p>You may wonder why a salt dissolves at all if it costs energy. The reason is that loose particles can spread out in countless ways, while in a crystal they have only one. Mixing wins, as long as the price is small.</p>',
      ].join(''),
    },
    {
      title: 'Stone in the kettle',
      body: [
        '<p>Tap water contains a little dissolved limestone. Rain brings it along from the ground, helped by carbon dioxide from the soil. Together they form a substance that dissolves well.</p>',
        '<p>In a hot kettle the carbon dioxide escapes. What is left can no longer stay dissolved. It comes out as a solid, a so-called <span class="term" data-def="A solid that forms inside a liquid and falls out of it.">precipitate</span>, and coats the hot plate. Water that carries a lot of limestone is called hard. Hard water is healthy to drink but troublesome for kettles, washing machines and shower heads.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Joseph Louis Gay-Lussac published the first solubility curves in 1819. He drew the amount that dissolves against the temperature, just as the lab does. Until then, tables had listed single numbers without saying how warm the water was.</p>',
        '<p>Around 1900 Walther Nernst found the rule behind salts that hardly dissolve: at the limit, the product of the amounts of both kinds of charged particles is a constant. It is called the solubility product. Add more of one kind and the other falls out. Hospitals use this when patients drink barium sulfate before an X-ray: so little of it dissolves that the poisonous barium does no harm.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Heat and cool” the limits are measured values, but the speed at which crystals grow is chosen for viewing; real crystals take minutes to days. The enlarged boxes hold about 140 particles instead of billions of billions.</p>',
        '<p>In “Cold pack” the energies are measured values, and heat flows in as through a thin bag lying on a table. The first seconds run seven times faster than real, later ones faster still.</p>',
        '<p>In “Honey” the shape of the curve comes from how overfull and how stiff the honey is; the height is fitted to typical times. Real honey also depends on pollen, stirring and how it was filled. In “Kettle” we assume that half of the limestone sticks to the plate.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Rock candy is made by letting a very sweet, hot syrup cool with a string in it.',
    'A cold drink stays fizzy longer, because cold water holds more carbon dioxide.',
    'The salt on your skin after a swim in the sea falls out when the water has dried.',
    'Ice cream feels sandy when milk sugar has crystallised out of it.',
  ],
  misconception: {
    wrong: 'Everything dissolves better in hot water.',
    right: 'Most solids do, but gases dissolve worse, and so does limestone. That is why a kettle gets its crust at the hottest place.',
  },
  relation: {
    formula: '<i>q</i> = <i>n</i> · Δ<i>H</i><sub>solution</sub>',
    meaning: 'The heat q taken in or given out is the amount n of dissolved substance in moles times its heat of solution. For ammonium nitrate it is +25.7 kJ per mole (gets cold), for calcium chloride −81 kJ per mole (gets hot).',
  },
  tryThis: [
    'Press “Let it cool”. The dot slides down the curve, and needles of saltpetre fill the beaker.',
    'Choose “Table salt” and move the temperature from 5 to 95 °C. Almost nothing changes, because its curve is nearly flat.',
    'In “Cold pack”, set 80 g and press “Squeeze the pack”. The curve dives below the freezing point of water. The salt keeps the water liquid.',
    'In “Honey”, drag “Temperature of the jar” to 14 °C, then to −18 °C, and watch the dot on the curve: fast, then almost nothing.',
    'In “Kettle”, press “Boil the kettle” with 100 and then with 500 mg/L of chalk, and compare the crusts.',
  ],
  predict: {
    question: 'You dissolve 100 g of saltpetre in 100 g of hot water, then cool it to 10 °C. How much of it stays dissolved?',
    options: ['All of it, once dissolved it stays', 'Less than a quarter', 'None of it, cold water dissolves nothing'],
    answer: 1,
    check: 'Set “Stirred into 100 g of water” to 100 g, heat it to 80 °C, and press “Let it cool”.',
    explain: 'At 10 °C only about 22 g fit into 100 g of water. The other 78 g grow out as needles. Cold water still holds some, but much less.',
  },
  quiz: [
    {
      q: 'At the bottom of a glass of salt water lie a few grains that will not dissolve. What is happening there?',
      options: ['Grains dissolve and form again at the same rate', 'Nothing moves any more, the water has stopped working', 'The grains are a different kind of salt'],
      answer: 0,
      why: 'In a saturated solution particles still leave the crystal, but just as many come back. So the amount of solid stays the same.',
    },
    {
      q: 'Your grandmother’s honey has turned white and grainy. What should she do if she wants it runny again?',
      options: ['Throw it away, it has gone off', 'Put it into the fridge for a while', 'Warm the jar gently in a water bath'],
      answer: 2,
      why: 'The grains are glucose, one of honey’s own sugars. Warm water can hold more of it, so the crystals dissolve. Cold makes them come sooner.',
    },
    {
      q: 'A sealed pack of salt and water gets ice cold when squeezed. Where did its heat go?',
      options: ['It escaped through the plastic into the air', 'It was used to pull the salt crystals apart', 'It was destroyed by the cold salt'],
      answer: 1,
      why: 'Heat is not lost. Pulling the particles of the crystal apart costs more than the water gives back, and the difference comes from the warmth of the water.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 11.3: Solubility', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/11-3-solubility' },
    { title: 'Chemistry 2e, section 15.1: Precipitation and Dissolution', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/15-1-precipitation-and-dissolution' },
    { title: 'Honey crystallization: Mechanism, evaluation and application', by: 'R. Krishnan et al.', year: 2021, url: 'https://doi.org/10.22271/tpi.2021.v10.i5sd.6213' },
  ],
};
