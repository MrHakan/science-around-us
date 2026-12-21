export default {
  id: 'mixtures',
  title: 'Mixtures and solutions',
  field: 'chemistry',
  simple: [
    'A mixture combines two or more substances whose particles mingle without joining into new substances.',
    'In a solution, a liquid pulls a solid apart particle by particle until it spreads evenly and disappears from sight.',
    'You meet mixtures every day in sweet tea, seawater, air, metal alloys and soapy dishwater.',
  ],
  sections: [
    {
      title: 'Where does the sugar go?',
      body: [
        '<p>Stir a spoonful of sugar into hot tea and the white grains vanish. Yet the tea tastes sweet, and a kitchen scale shows the cup got heavier by the exact weight of the sugar.</p>',
        '<p>Dissolve 10 grams of sugar in 200 grams of water and you get 210 grams of sweet water. Nothing vanished. Water molecules bumped into the sugar crystals, pulled single molecules loose, and surrounded them.</p>',
        '<p>A clear, even blend like sweet tea is a <span class="term" data-def="A mixture where one substance is spread evenly, particle by particle, through another.">solution</span>. The substance that dissolves is the <span class="term" data-def="The substance that breaks apart and dissolves inside a liquid.">solute</span>, and the liquid that does the dissolving is the <span class="term" data-def="The liquid that dissolves another substance to make a solution.">solvent</span>.</p>',
      ].join(''),
    },
    {
      title: 'Why oil and water stay apart',
      body: [
        '<p>Not everything dissolves in water. Shake oil and water in a jar, set it down, and they separate into two layers within minutes.</p>',
        '<p>Water molecules have slightly positive and negative ends, so they pull strongly on other charged or lopsided particles like salt and sugar. Oil molecules are balanced and uncharged. Water molecules cling to each other instead, pushing oil out of the way. Chemists sum this up as “like dissolves like”.</p>',
        '<p>Soap solves that problem in your sink. Each soap molecule has a water-loving head and an oil-loving tail. Its tails grab onto grease while its heads face the water, carrying the dirt down the drain.</p>',
      ].join(''),
    },
    {
      title: 'How much can dissolve?',
      body: [
        '<p>Keep adding sugar to cold water and eventually extra crystals sit stubbornly on the bottom. The water has reached its limit and is now a <span class="term" data-def="A solution holding the maximum amount of dissolved solute at that temperature.">saturated</span> solution.</p>',
        '<p>Temperature changes that limit dramatically for some solids and barely at all for others. At 20 °C, 100 grams of water holds about 200 grams of sugar, rising to about 490 grams at 100 °C. Table salt barely budges: about 36 grams at 20 °C and about 39 grams at 100 °C.</p>',
        '<p>Gases behave in the opposite way. Warm water holds less dissolved gas than cold water. That is why a warm fizzy drink goes flat quickly and why hot summer rivers can leave fish short of oxygen.</p>',
      ].join(''),
    },
    {
      title: 'Mixtures all around you, and how to separate them',
      body: [
        '<p>Pure substances contain only one kind of particle, such as distilled water or pure gold. Almost everything else is a <span class="term" data-def="Two or more substances mingled together without forming new chemical bonds.">mixture</span>. Air is about 78 percent nitrogen, 21 percent oxygen, 0.9 percent argon and about 0.04 percent carbon dioxide. Seawater is about 3.5 percent salt, or 35 grams per kilogram. Even solid metals like brass and steel are mixtures called <span class="term" data-def="A solid mixture made by blending two or more metals, or a metal with carbon.">alloys</span>.</p>',
        '<p>Because the particles in a mixture stay separate, physical tricks can split them back apart:</p>',
        '<ul> <li><strong>Filtering</strong> traps solid grains like sand or coffee grounds in fine paper while water passes through.</li> <li><strong>Evaporating</strong> leaves dissolved salt behind as water turns to vapour.</li> <li><strong>Distilling</strong> boils water and cools the steam back into fresh water, a method ships use to make drinking water from the sea.</li> <li><strong>Chromatography</strong> lets water creep up paper and separate the different dyes hidden inside black ink.</li> </ul>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Careful weighing showed that dissolving a solid never destroys mass: the weight of the final solution always equals the water plus everything stirred into it. Evaporating that solution gave back the exact same mass of dry crystals, proving the solute never turned into a new substance.</p>',
        '<p>Measuring how much salt or sugar dissolves at each degree from freezing to boiling produced solubility tables still used in kitchens and factories today. Later, understanding the electrical pull between water molecules explained why salts and sugars dissolve easily while oils stay separate.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In a real beaker, dissolving takes time and stirring; here the solution settles toward its equilibrium limit within a second or two so you can see the effect of temperature right away. Water molecules are drawn as a smooth liquid background rather than billions of individual colliding particles, and the small volume expansion when hundreds of grams of sugar dissolve is shown gently rather than calculated to the exact millilitre.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Hot tea dissolves far more sugar than iced tea before crystals start collecting at the bottom.',
    'A warm bottle of sparkling water goes flat faster than a chilled one because gases dissolve less well in warm water.',
    'Soap lifts cooking oil off plates because one end of each soap molecule binds grease while the other binds water.',
    'Sea salt is harvested by letting sunlight evaporate shallow ponds of seawater until salt crystals remain.',
  ],
  misconception: {
    wrong: 'When sugar dissolves in water, it disappears and is gone.',
    right: 'The sugar is still there, broken into separate molecules spread between water molecules. Its taste and full mass stay in the cup.',
  },
  relation: {
    formula: '<i>c</i> = <i>m</i> / <i>V</i>',
    meaning: 'Concentration c equals the mass of dissolved solute m divided by the volume of solution V (for example, grams per litre).',
  },
  tryThis: [
    'Raise the Water temperature slider from 20 °C to 60 °C. Watch the sugar crystals on the bottom shrink as they dissolve.',
    'Cool the water back down to 10 °C. Extra sugar leaves the liquid and piles up as crystals again.',
    'Click Add spoonful several times and check Total mass. It rises by the exact weight added, whether dissolved or not.',
    'Switch Substance to Table salt and drag Water temperature from 0 °C to 100 °C. Salt’s limit barely moves.',
  ],
  predict: {
    question: 'The beaker holds 100 g of water. You stir in a 25 g spoonful of sugar and it all dissolves. What does the scale read?',
    options: [
      '100 g, since the sugar has disappeared',
      '125 g, the water plus the sugar',
      'A little under 125 g, as some sugar is lost',
    ],
    answer: 1,
    check: 'With Substance on Sugar, click “Empty”, then “Add spoonful (+25 g)” once, and read “Total mass (scale)”.',
    explain: 'The scale reads 125 g. The sugar breaks into single molecules spread between the water molecules, so you cannot see it, but all of its mass is still there.',
  },
  quiz: [
    {
      q: 'You shake a jar of oil and water hard, then set it down. Within minutes they separate into two layers. Why?',
      options: [
        'Oil is too thick to spread through water',
        'Water molecules cling together and push the oil out',
        'The jar was not shaken hard enough',
      ],
      answer: 1,
      why: 'Water molecules have slightly charged ends and pull strongly on each other. Balanced, uncharged oil molecules cannot join in, so the water squeezes them into their own layer.',
    },
    {
      q: 'An open bottle of sparkling water goes flat faster on a warm table than in the fridge. Why?',
      options: [
        'Warm water holds less dissolved gas',
        'Heat burns up the gas in the drink',
        'The bottle leaks more when it is warm',
      ],
      answer: 0,
      why: 'Gases dissolve less well in warm water than in cold. As the drink warms, gas comes out of the water as bubbles and escapes, leaving it flat.',
    },
    {
      q: 'A ship at sea needs fresh drinking water. How can the crew get it from seawater?',
      options: [
        'Pour it through fine filter paper',
        'Let it stand until the salt sinks',
        'Boil it and cool the steam back into water',
      ],
      answer: 2,
      why: 'Dissolved salt is spread out as single particles, so it slips through filters and never settles. Boiling sends off pure water as steam, which cools back into fresh water.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 11 — Solutions and Colloids', url: 'https://openstax.org/books/chemistry-2e/pages/11-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 3 — Composition of Substances and Solutions', url: 'https://openstax.org/books/chemistry-2e/pages/3-introduction' },
  ],
};
