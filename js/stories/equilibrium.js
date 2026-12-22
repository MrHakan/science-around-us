export default [
  {
    slug: 'why-does-a-fizzy-drink-go-flat',
    q: 'Why does a fizzy drink go flat?',
    path: ['equilibrium', 'mixtures', 'surface-tension'],
    answer: 'Because nothing pushes the gas back in. In a closed bottle, gas leaves the drink all the time, but just as much returns. Open the cap and the gas above it escapes. Now molecules only leave: first in bubbles, then slowly through the surface, until almost nothing is left.',
    steps: [
      { title: 'A quiet bottle', text: 'This bottle is closed. It holds three grams of carbon dioxide, dissolved between the water molecules. Nothing seems to happen.', view: 'bottle', set: { mode: 'soda', cap: true, drink: 20 }, act: 'again', memos: [{ at: 'dissolved', title: 'Carbon dioxide', text: 'The same gas you breathe out. We draw it far too large.' }, { at: 'top', title: 'Packed tight', text: 'More than three times the normal pressure of air.' }] },
      { title: 'It is busier than it looks', text: 'At the surface, molecules keep jumping out of the drink. But the gas above is so crowded that just as many dive back in. The numbers stay the same, although no molecule stays put.', view: 'neck', hold: 12, memos: [{ at: 'surface', title: 'Both arrows are equal', text: 'As much returns as leaves. This is called a balance, or equilibrium.' }] },
      { title: 'Psst!', text: 'Twist off the cap. The packed gas rushes out of the neck. Molecules still leave the drink as before, but now there is almost nobody left to come back.', set: { cap: false }, hold: 9, memos: [{ at: 'surface', title: 'One arrow is gone', text: 'Ordinary air holds very little carbon dioxide.' }] },
      { title: 'Bubbles need a starting point', text: 'The drink holds more gas than it can keep. The gas gathers at tiny scratches and specks of dust, where it need not push the water apart from nothing. There it grows into bubbles.', view: 'bottle', hold: 12, memos: [{ at: 'start', title: 'A tiny scratch', text: 'One bubble after another starts at the same place.' }, { at: 'bubble', title: 'Growing', text: 'More gas joins it on the way up.' }] },
      { title: 'Close it again', text: 'Put the cap back on. Gas leaves the drink until the neck is packed again, and then the balance is back. That costs a little fizz each time. The emptier the bottle, the more it costs.', set: { cap: true }, speed: 1.4, hold: 12, memos: [{ at: 'top', title: 'Filling up again', text: 'All this gas comes out of the drink.' }] },
      { title: 'Left open, it goes flat', text: 'Without a cap the drink keeps losing gas. After a while the bubbles stop, and the rest creeps out through the surface over many hours. In the warm it goes faster, because warm water holds less gas.', set: { cap: false }, speed: 4, hold: 13, memos: [{ at: 'surface', title: 'Four hours later', text: 'Most of the fizz has drifted off into the room.' }] },
    ],
    sources: [
      { title: 'How Many CO2 Bubbles in a Glass of Beer?', by: 'G. Liger-Belair, C. Cilindre', year: 2021, url: 'https://doi.org/10.1021/acsomega.1c00256' },
      { title: 'Bubble Growth in Supersaturated Liquids', by: 'R. K. N. Maloth et al.', year: 2022, url: 'https://doi.org/10.3390/fluids7120365' },
      { title: 'Chemistry 2e, section 11.3: Solubility', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/11-3-solubility' },
    ],
  },
  {
    slug: 'how-is-fertiliser-made-from-air',
    q: 'How is fertiliser made out of air?',
    path: ['equilibrium', 'reaction-rates', 'ecosystems'],
    answer: 'Air is mostly nitrogen, but plants cannot use it as it is. In a factory, nitrogen and hydrogen are pressed over hot iron and join into ammonia. Only part of it reacts each time, so the ammonia is taken out and the rest goes round again. Fertiliser made this way helps to feed about half of all people.',
    steps: [
      { title: 'Hungry plants, full air', text: 'Plants need nitrogen to grow. Four fifths of the air around them is nitrogen, but they cannot touch it. This factory turns it into something they can eat.', view: 'plant', set: { mode: 'plant', heat: 450, press: 50 }, memos: [{ at: 'air', title: 'Nitrogen comes in', text: 'Blue atoms, always in pairs that hold each other very tightly. White is hydrogen.' }, { at: 'plants', title: 'Maize', text: 'It takes up nitrogen only through its roots.' }] },
      { title: 'Iron breaks the pairs', text: 'The gases stream through a bed of hot iron grains. On the iron, the nitrogen pairs break apart. Each nitrogen atom then takes three hydrogen atoms. The result is ammonia.', view: 'reactor', hold: 13, memos: [{ at: 'iron', title: 'The catalyst', text: 'Iron holds the atoms for a moment and lets go of the ammonia. It is not used up.' }] },
      { title: 'It also runs backwards', text: 'Ammonia can fall apart again. The hotter it is, the more of it does. At 600 °C almost nothing is left. But when it is too cool, the reaction takes for ever.', set: { heat: 600 }, ease: 5, hold: 14, memos: [{ at: 'iron', title: 'Too hot', text: 'Look at the curve: only a few percent of the nitrogen gets through as ammonia.' }] },
      { title: 'Squeeze it', text: 'So factories choose about 450 °C and high pressure. Four molecules of gas become only two of ammonia, and two need less room. Squeezing the gas pushes it towards ammonia.', set: { heat: 450, press: 200 }, ease: 5, hold: 14, memos: [{ at: 'iron', title: '200 times normal pressure', text: 'About a quarter of the nitrogen now turns into ammonia on each trip.' }] },
      { title: 'Take it out, go round again', text: 'Behind the reactor the gas is cooled. Ammonia becomes liquid and runs into the tank. Nitrogen and hydrogen stay gases, and a pump sends them back for another try.', view: 'plant', hold: 14, memos: [{ at: 'ammonia', title: 'Liquid ammonia', text: 'Taking it away means it cannot fall apart again.' }, { at: 'loop', title: 'The way back', text: 'After many rounds nearly all the nitrogen is used.' }] },
      { title: 'From gas to grain', text: 'Ammonia is made into white grains and spread on fields. About half of all people eat food grown with it. It has a price: one to two percent of the world’s energy, and nitrogen that washes into rivers.', view: 'field', hold: 14, memos: [{ at: 'plants', title: 'Nitrogen on your plate', text: 'It becomes protein in the plant, and then in you.' }] },
    ],
    sources: [
      { title: 'Development and Recent Progress on Ammonia Synthesis Catalysts for Haber–Bosch Process', by: 'J. Humphreys, R. Lan, S. Tao', year: 2020, url: 'https://doi.org/10.1002/aesr.202000043' },
      { title: 'Current and future role of Haber–Bosch ammonia in a carbon-free energy landscape', by: 'C. Smith, A. K. Hill, L. Torrente-Murciano', year: 2020, url: 'https://doi.org/10.1039/c9ee02873k' },
      { title: 'How a century of ammonia synthesis changed the world', by: 'J. W. Erisman et al.', year: 2008, url: 'https://doi.org/10.1038/ngeo325' },
      { title: 'Chemistry 2e, section 13.3: Shifting Equilibria: Le Châtelier’s Principle', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/13-3-shifting-equilibria-le-chateliers-principle' },
    ],
  },
];
