export default [
  {
    slug: 'why-does-sugar-disappear-in-tea',
    q: 'Why does sugar disappear in tea?',
    path: ['mixtures', 'water', 'atoms'],
    answer: 'It does not go away; it comes apart. Water molecules tug at the sugar crystals and pull off one sugar molecule after another. The single molecules spread out between the water molecules. They are far too small to see, but you can still taste and weigh them.',
    steps: [
      { title: 'Sugar on the bottom', text: 'Fifty grams of sugar have just dropped into 200 grams of light tea. The grains lie on the bottom, white and clear to see. The scale shows 250 grams.', view: 'glass', set: { mode: 'sugar', solid: 'sugar', grams: 50, temp: 20, stir: false }, memos: [{ at: 'scale', title: '250 grams', text: 'Water plus sugar.' }] },
      { title: 'Water pulls molecules loose', text: 'Here one corner of a grain is enlarged. Each pair of pale balls is a sugar molecule. Water molecules, red and white, bump into it and cling to it until it lets go of its neighbours.', view: 'crystal', hold: 13, memos: [{ at: 'grain', title: 'The crystal', text: 'Its corners and edges go first: molecules there have fewer neighbours to hold them.' }, { at: 'loose', title: 'Set free', text: 'Wrapped in water, it drifts away.' }] },
      { title: 'Gone from sight, not from the cup', text: 'Now every molecule floats on its own. One is about a millionth of a millimetre across, so light passes straight through and the tea looks clear. Yet the scale still shows 250 grams.', view: 'home', set: { temp: 60 }, memos: [{ at: 'tea', title: 'Sweet everywhere', text: 'The sugar spreads until every sip holds the same share.' }, { at: 'scale', text: 'Not one gram is missing.' }] },
      { title: 'Hot and stirred is faster', text: 'More sugar, this time in hot tea with a spoon going round. Hot water molecules knock harder. Stirring carries the sweet water away from the grains and brings fresh water to them.', view: 'glass', set: { grams: 250, temp: 80, stir: true }, ease: 1, speed: 0.35, hold: 12, memos: [{ at: 'tea', title: 'Fresh water arrives', text: 'Without a spoon, sweet water would sit around the grains and slow things down.' }] },
      { title: 'A cup can be full', text: 'In ice-cold tea the same amount of water takes far less. Beyond about 360 grams the rest stays on the bottom. Molecules still leave the crystals, but just as many settle back.', view: 'home', set: { grams: 600, temp: 2, stir: true }, ease: 1, speed: 3, hold: 15, memos: [{ at: 'grain', title: 'Leaving and returning', text: 'Both at the same pace, so the heap no longer shrinks.' }] },
    ],
    sources: [
      { title: 'Structural Comparison between Sucrose and Trehalose in Aqueous Solution', by: 'C. Olsson, J. Swenson', year: 2020, url: 'https://doi.org/10.1021/acs.jpcb.9b09701' },
      { title: 'Role of Water in Sucrose, Lactose, and Sucralose Taste: The Sweeter, The Wetter?', by: 'C. Maiuri et al.', year: 2019, url: 'https://doi.org/10.1021/acsomega.9b02794' },
      { title: 'Chemistry 2e, section 11.3: Solubility', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/11-3-solubility' },
    ],
  },
  {
    slug: 'how-do-you-make-seawater-drinkable',
    q: 'How do you turn seawater into drinking water?',
    path: ['mixtures', 'membranes', 'water'],
    answer: 'You have to take the water away from the salt. Either you boil it and collect the steam, or you press it through a plastic skin with gaps so fine that water passes and salt does not. Most new plants press, because that takes far less energy.',
    steps: [
      { title: 'Salt hides among the water', text: 'A litre of seawater holds about 35 grams of salt. It is split into single charged particles, purple and green here. They slip through any paper filter, so filtering does not help.', view: 'flask', set: { mode: 'boil', heat: false }, memos: [{ at: 'flask', title: 'Dissolved salt', text: 'Drinking it would make you thirstier: your body needs more water to flush the salt out.' }] },
      { title: 'Boil it', text: 'Heat gives water molecules enough speed to fly off as steam. Salt particles are held far too tightly to follow. In a cold pipe the steam turns back into drops, and those are fresh water.', view: 'boil', set: { heat: true }, hold: 14, memos: [{ at: 'steam', title: 'Steam', text: 'Water only.' }, { at: 'left', title: 'Salt stays', text: 'What remains gets saltier and saltier.' }] },
      { title: 'It costs a lot of heat', text: 'Turning 1,000 litres into steam takes about 630 kilowatt-hours, as much as a home may use in two months. Big plants use the same heat again and again, but there is another way.', memos: [{ at: 'caught', title: 'Fresh water', text: 'Ships have made their drinking water like this for a long time.' }] },
      { title: 'Or press it through a skin', text: 'On the left, a piston pushes seawater against a thin plastic film. Water squeezes through gaps less than a millionth of a millimetre wide. The salt, dressed in its coat of water, is held back.', view: 'press', set: { mode: 'press', bar: 60 }, hold: 14, memos: [{ at: 'membrane', title: 'The membrane', text: 'How exactly water travels through it is still being worked out.' }, { at: 'fresh', title: 'Drinkable', text: 'About 99 percent of the salt stays behind.' }] },
      { title: 'Let go, and it runs back', text: 'Without pressure the water flows the wrong way: into the salt. This is osmosis. To beat it you must push with more than 27 bar, the pressure 270 metres down in the sea. Real plants use about 60.', view: 'skin', set: { bar: 0 }, ease: 1, hold: 13, memos: [{ at: 'ion', title: 'Salt draws water in', text: 'The saltier side always gains water.' }] },
      { title: 'Cheaper, but not free', text: 'Pressing 1,000 litres takes about 3 to 4 kilowatt-hours. What is left is water nearly twice as salty as the sea. It has to be mixed back in with care, so that sea life is not harmed.', view: 'press', set: { bar: 60 }, ease: 1, memos: [{ at: 'piston', title: 'Saltier and harder', text: 'The more water leaves, the harder you have to push for the next drop.' }] },
    ],
    sources: [
      { title: 'Water transport in reverse osmosis membranes is governed by pore flow, not a solution-diffusion mechanism', by: 'L. Wang et al.', year: 2023, url: 'https://doi.org/10.1126/sciadv.adf8488' },
      { title: 'Recent Desalination Technologies by Hybridization and Integration with Reverse Osmosis: A Review', by: 'J. J. Feria-Díaz et al.', year: 2021, url: 'https://doi.org/10.3390/w13101369' },
      { title: 'Chemistry 2e, section 11.4: Colligative Properties', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/11-4-colligative-properties' },
    ],
  },
  {
    slug: 'why-does-salad-dressing-separate',
    q: 'Why does salad dressing split into layers?',
    path: ['mixtures', 'water', 'soap'],
    answer: 'Water molecules hold on to each other much more strongly than to oil. So the oil is squeezed out into drops, and the drops join until all of it lies on top. Egg yolk or mustard can stop this: their molecules coat the drops and keep them apart.',
    steps: [
      { title: 'Two layers', text: 'Oil lies on vinegar, which is mostly water. The oil is on top because it is about a tenth lighter. The border between them is sharp.', view: 'oil', set: { mode: 'oil', yolk: false }, act: 'again', memos: [{ at: 'layer', title: 'Oil', text: 'Lighter than water, so it floats.' }] },
      { title: 'Shake it', text: 'Shaking tears the oil into drops. For a moment it looks mixed. But the drops rise, the big ones fastest: twice as wide means four times the speed. Where two meet, they become one.', view: 'jar', act: 'shake', speed: 0.6, hold: 13, memos: [{ at: 'drop', title: 'A drop of oil', text: 'It grows each time it swallows another.' }] },
      { title: 'Water prefers water', text: 'Look at the border up close. Water molecules hold hands with their neighbours (blue links). An oil chain has nothing to offer them, so they close ranks and leave it out.', view: 'border', hold: 13, memos: [{ at: 'cling', title: 'Water clings to water', text: 'Every oil molecule in here would break some of these links.' }, { at: 'chain', title: 'Oil', text: 'It does not flee from water. It is crowded out.' }] },
      { title: 'Add a go-between', text: 'Egg yolk brings go-between molecules such as lecithin. Its head likes water, its two tails like oil. So it lines up exactly at the border and belongs to both sides.', set: { yolk: true }, hold: 11, memos: [{ at: 'yolk', title: 'Lecithin', text: 'Head in the water, tails in the oil.' }] },
      { title: 'Shake again: mayonnaise', text: 'Now each drop gets a coat, and coated drops bounce off each other instead of joining. They stay small, and small drops rise very slowly. The mix turns thick and creamy and keeps for weeks.', view: 'oil', act: 'shake', hold: 14, memos: [{ at: 'drop', title: 'A coated drop', text: 'In real mayonnaise most are thinner than a hair.' }] },
    ],
    sources: [
      { title: 'Water-Mediated Hydrophobic Interactions', by: 'D. Ben-Amotz', year: 2016, url: 'https://doi.org/10.1146/annurev-physchem-040215-112412' },
      { title: 'Egg Yolk, a Multifunctional Emulsifier: New Insights on Factors Influencing and Mechanistic Pathways in Egg Yolk Emulsification', by: 'R. Suhag', year: 2024, url: 'https://doi.org/10.3390/app14219692' },
      { title: 'Chemistry 2e, section 11.5: Colloids', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/11-5-colloids' },
    ],
  },
];
