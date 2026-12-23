export default [
  {
    slug: 'how-does-grape-juice-become-wine-and-vinegar',
    q: 'How does grape juice become wine, and wine become vinegar?',
    path: ['organic-families', 'microbes', 'cell-energy'],
    answer: 'Yeast eats the sugar in the juice and turns it into alcohol and carbon dioxide. If air gets in later, bacteria turn the alcohol into acetic acid. The two carbon atoms stay the same. Only the group of atoms at the end changes.',
    steps: [
      { title: 'A barrel of sweet juice', text: 'The front of this barrel is cut away. Inside is pressed grape juice. Every litre holds about 200 grams of sugar, as much as fifty sugar cubes. The skins of the grapes brought along a few living cells of yeast.', view: 'wine', set: { mode: 'wine', day: 0, air: false, warm: 25 }, memos: [{ at: 'juice', title: 'Grape juice', text: 'Sweet, without any alcohol.' }] },
      { title: 'Yeast goes to work', text: 'Yeast is a tiny fungus of a single cell. It lives on sugar and does not need air. From each sugar molecule it makes two molecules of alcohol and two of carbon dioxide. The gas rises in bubbles, and the yeast multiplies.', view: 'germs', set: { day: 4 }, ease: 4, memos: [{ at: 'germ', title: 'A yeast cell', text: 'Sugar goes in on the left. Alcohol and gas come out on the right.' }] },
      { title: 'The sugar is gone', text: 'After about a week the bubbles stop. The sugar is used up, and the juice has become wine with about 12 percent alcohol. The yeast sinks to the bottom. A bent tube with water lets the gas out, but no air in.', view: 'barrel', set: { day: 12 }, ease: 5, memos: [{ at: 'bung', title: 'One-way door', text: 'As long as no air gets in, wine stays wine.' }] },
      { title: 'Now leave it open', text: 'Pull out the plug, and air reaches the wine. With the air come bacteria that settle on the surface and form a pale skin. Winemakers dread them. Vinegar makers grow them on purpose.', view: 'barrel', set: { air: true, day: 32 }, ease: 5, memos: [{ at: 'film', title: 'A skin of bacteria', text: 'People call it the mother of vinegar.' }] },
      { title: 'Alcohol turns sour', text: 'These bacteria take alcohol and oxygen from the air and make acetic acid and water. That gives them energy to live. After some weeks most of the alcohol is gone, and the wine tastes sour. It is vinegar.', view: 'germs', set: { day: 50 }, ease: 5, memos: [{ at: 'germ', title: 'Acetic acid bacteria', text: 'Alcohol and oxygen go in. Acid and water come out.' }] },
      { title: 'Only the end has changed', text: 'Compare the molecules. Both have two dark carbon atoms. In alcohol, an oxygen atom with one hydrogen sits at the end. In acetic acid there is a second oxygen atom. This small group makes the difference between wine and vinegar.', view: 'group', set: { mode: 'kit', chain: 2, group: 'acid' }, hold: 15, memos: [{ at: 'groupAt', title: 'The acid group', text: 'One carbon atom, two oxygen atoms, one hydrogen atom.' }] },
    ],
    sources: [
      { title: 'Biology 2e, section 7.5: Metabolism without Oxygen', by: 'OpenStax', year: 2018, url: 'https://openstax.org/books/biology-2e/pages/7-5-metabolism-without-oxygen' },
      { title: 'Acetic Acid Bacteria and the Production and Quality of Wine Vinegar', by: 'A. Mas et al.', year: 2014, url: 'https://doi.org/10.1155/2014/394671' },
    ],
  },
  {
    slug: 'why-does-a-banana-smell-like-a-banana',
    q: 'What makes a banana smell like a banana?',
    path: ['organic-families', 'smell-taste', 'carbon'],
    answer: 'Mostly a molecule called isoamyl acetate. The ripening fruit builds it from an alcohol and an acid. Molecules of this kind are called esters. If one of the two parts is exchanged, the smell changes to pineapple, apple or orange.',
    steps: [
      { title: 'Something leaves the fruit', text: 'A ripe banana gives off molecules all the time. When some of them reach your nose, you smell banana. The large model above is the most important one, isoamyl acetate.', view: 'scent', set: { mode: 'scent', acid: 'acetic', alcohol: 'isoamyl' }, memos: [{ at: 'fruitAt', title: 'Ripe banana', text: 'A tiny amount in the air is enough for your nose.' }, { at: 'esterAt', title: 'Isoamyl acetate', text: 'Seven carbon atoms, two oxygen atoms and hydrogen.' }] },
      { title: 'Two parts that do not smell nice', text: 'The molecule is made of two halves. One is acetic acid, the sour part of vinegar. The other is an alcohol with five carbon atoms. It smells harsh, a little like cheap whisky.', view: 'build', act: 'join', speed: 0.12, memos: [{ at: 'acidAt', title: 'Acid', text: 'It bites your nose, like vinegar.' }, { at: 'alcoholAt', title: 'Alcohol', text: 'Larger than the alcohol in wine.' }] },
      { title: 'They join and lose water', text: 'When the two meet with some help, they join. An oxygen atom and two hydrogen atoms are left over and leave as water. The new molecule is an ester. It smells of neither of its parts.', act: 'join', memos: [{ at: 'waterAt', title: 'Left over', text: 'One water molecule for every ester.' }, { at: 'esterAt', title: 'The new link', text: 'Here an oxygen atom ties the two halves together.' }] },
      { title: 'Swap the parts', text: 'Take the acid of rancid butter and the alcohol of wine instead. Two parts that nobody would want in a fruit salad become the smell of pineapple. The table below shows eight combinations.', view: 'scent', set: { acid: 'butyric', alcohol: 'ethyl' }, act: 'join', speed: 1.3, memos: [{ at: 'fruitAt', title: 'Ethyl butyrate', text: 'Pineapple. It is also in many fruit sweets.' }] },
      { title: 'How the banana does it', text: 'A green banana hardly smells. When it ripens, it breaks down some of its own protein and fat into small alcohols and acids, and an enzyme joins them. Dozens of esters form together. Banana sweets often contain only one, so they smell of banana, but a bit too simple.', view: 'fruit', set: { acid: 'acetic', alcohol: 'isoamyl' }, act: 'join', speed: 1.3, hold: 16, memos: [{ at: 'fruitAt', title: 'A small perfume factory', text: 'The smell tells animals that the fruit is ready to eat.' }] },
    ],
    sources: [
      { title: 'Functional Characterization of Enzymes Forming Volatile Esters from Strawberry and Banana', by: 'J. Beekwilder et al.', year: 2004, url: 'https://doi.org/10.1104/pp.104.042580' },
      { title: 'Comparative Study of Volatile Compounds in the Fruit of Two Banana Cultivars at Different Ripening Stages', by: 'X. Zhu et al.', year: 2018, url: 'https://doi.org/10.3390/molecules23102456' },
      { title: 'Chemistry 2e, section 20.3: Aldehydes, Ketones, Carboxylic Acids, and Esters', by: 'OpenStax', year: 2019, url: 'https://openstax.org/books/chemistry-2e/pages/20-3-aldehydes-ketones-carboxylic-acids-and-esters' },
    ],
  },
  {
    slug: 'why-is-butter-hard-and-oil-runny',
    q: 'Why is butter hard but olive oil runny?',
    path: ['organic-families', 'phase-changes', 'nutrition'],
    answer: 'Both are made of long chains of carbon atoms. In butter most chains are straight. They lie close together like pencils in a box and hold each other. In olive oil most chains have a bend, so they do not fit together and stay liquid at room temperature.',
    steps: [
      { title: 'Butter from the fridge', text: 'At 5 °C butter is firm. The magnifying glass shows why. Many of its molecules stand side by side in neat ranks. Each rod is one chain of carbon atoms, about two millionths of a millimetre long.', view: 'fat', set: { mode: 'fat', fat: 'butter', temp: 5, hydro: false }, memos: [{ at: 'crowd', title: 'Small crystals of fat', text: 'About half of the fat is solid. The rest is liquid in between.' }] },
      { title: 'Straight and bent chains', text: 'These two chains are almost the same. The upper one is common in butter, the lower one in olive oil. In the middle of the lower one, two carbon atoms are joined by a double bond. It is stiff, and it puts a bend into the chain.', view: 'twins', memos: [{ at: 'straight', title: 'Straight', text: 'Palmitic acid. Chemists call such fat saturated.' }, { at: 'bent', title: 'Bent', text: 'Oleic acid, an unsaturated fat.' }] },
      { title: 'Bent chains do not stack', text: 'Now the same view of olive oil at room temperature. More than eight of ten chains are bent. They cannot lie close together over their whole length, so they hold each other only weakly. They tumble about, and the oil flows.', view: 'fat', set: { fat: 'olive', temp: 20 }, memos: [{ at: 'crowd', title: 'No order', text: 'Green: bent. Yellow: straight.' }, { at: 'foodAt', title: 'Olive oil', text: 'Clear and runny.' }] },
      { title: 'Oil in the freezer', text: 'Cool the oil far enough, and it gets hard after all. At −15 °C the chains have too little energy to break free, and even bent ones find a pattern in which they fit. Try it with a small glass in your freezer.', set: { temp: -15 }, ease: 4, memos: [{ at: 'crowd', title: 'Ranks of bent chains', text: 'They pack less tightly, so they melt at a lower temperature.' }] },
      { title: 'Butter on your tongue', text: 'Warm butter to body temperature, and its ranks break up. Butter melts in your mouth, not in your hand on a cool day. It has many different chains, so it does not melt at one point like ice. It gets softer little by little.', set: { fat: 'butter', temp: 36 }, ease: 4, memos: [{ at: 'foodAt', title: 'Almost all liquid', text: 'Half of the fat is liquid even in the fridge. The last crystals go at about 35 °C.' }] },
      { title: 'Oil made hard', text: 'Factories can add hydrogen to oil. The double bonds disappear, the chains become straight, and the oil turns solid. If this is stopped halfway, some bent chains flip into straight trans fats. These are bad for the heart, and many countries have banned them.', set: { fat: 'olive', temp: 20, hydro: true }, ease: 1, hold: 16, memos: [{ at: 'crowd', title: 'All chains straight', text: 'The same oil, now hard even at 40 °C.' }] },
    ],
    sources: [
      { title: 'Biology 2e, section 3.3: Lipids', by: 'OpenStax', year: 2018, url: 'https://openstax.org/books/biology-2e/pages/3-3-lipids' },
      { title: 'Binary Phase Behavior of Saturated-Unsaturated Mixed-Acid Triacylglycerols—A Review', by: 'L. Zhang et al.', year: 2018, url: 'https://doi.org/10.5650/jos.ess17263' },
      { title: 'Lipase-catalyzed alcoholysis of butter for acid value reduction: a comparative study with lipase-catalyzed hydrolysis', by: 'X. Guo et al.', year: 2026, url: 'https://doi.org/10.1016/j.fochx.2026.104753' },
      { title: 'Trans fat', by: 'World Health Organization', url: 'https://www.who.int/news-room/fact-sheets/detail/trans-fat' },
    ],
  },
];
