export default [
  {
    slug: 'why-does-hot-coffee-always-cool',
    q: 'Why does hot coffee always cool down, never heat up?',
    path: ['entropy', 'heat', 'energy'],
    answer: 'Nothing pushes the heat out. The energy in the coffee moves about at random, and there are far more places for it in the room than in the mug. So it spreads. All of it gathering in the mug again is not forbidden, but so unlikely that it never happens.',
    steps: [
      { title: 'A mug full of energy', text: 'Every ball stands for a tiny bit of coffee or air. Heat is energy, and we have split the extra energy of the hot coffee into equal packets. Red balls hold three or more packets, pale balls have none. For the moment, nothing moves on.', view: 'coffee', set: { mode: 'coffee', pace: 0, trail: false }, act: 'again', memos: [{ at: 'mug', title: '80 °C', text: 'Five packets for each ball at the start.' }, { at: 'room', title: '20 °C', text: 'No spare packets yet.' }] },
      { title: 'Follow one packet', text: 'When balls bump into each other, packets change hands. The dark line follows one of them. It hops to any neighbour, up, down or sideways, by pure chance. It does not know where it is warm or cold.', view: 'mug', set: { pace: 1.2, trail: true }, act: 'again', hold: 12, memos: [{ at: 'hop', title: 'Here it is now', text: 'It is as likely to hop back as to hop on.' }] },
      { title: 'More go out than come in', text: 'A single hop is as likely outwards as inwards. But at first there are many packets inside the mug and few outside. So more of them cross the rim outwards. That is all it takes to cool the coffee.', view: 'coffee', set: { pace: 0.8 }, act: 'again', hold: 13, memos: [{ at: 'rim', title: 'Leaving', text: 'Watch the count of packets out and back under the picture.' }] },
      { title: 'Everywhere the same', text: 'After a while the packets are spread evenly. They still hop just as much, but as many enter the mug as leave it. The coffee now has the temperature of the room, and it stays that way.', set: { pace: 8 }, hold: 13, memos: [{ at: 'mug', title: 'Lukewarm', text: 'Hot spots still come and go, but only tiny ones.' }] },
      { title: 'Could it ever go back?', text: 'Look at a simpler case: four balls that fly about in a box. By chance, all four are in the left half one time in sixteen. If you wait a little, you will see it.', view: 'box', set: { mode: 'box', n: 4, wall: false }, act: 'again', hold: 15, memos: [{ at: 'left', title: '1 in 16', text: 'Each ball has two choices: 2 × 2 × 2 × 2.' }] },
      { title: 'A hundred balls never do', text: 'With 100 balls the chance is 1 in 10<sup>30</sup>. If you had looked a billion times a second since the universe began, you would still not have seen it. A mug holds not a hundred molecules but about ten million billion billion.', set: { n: 100 }, act: 'again', hold: 15, memos: [{ at: 'middle', title: 'Always about half and half', text: 'This is why heat only spreads.' }] },
    ],
    sources: [
      { title: 'University Physics Vol. 2, section 4.7: Entropy on a Microscopic Scale', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/4-7-entropy-on-a-microscopic-scale' },
      { title: 'Entropy and the Second Law of Thermodynamics—The Nonequilibrium Perspective', by: 'H. Struchtrup', year: 2020, url: 'https://doi.org/10.3390/e22070793' },
      { title: 'The meanings of entropy', by: 'J.-B. Brissaud', year: 2005, url: 'https://doi.org/10.3390/e7010068' },
    ],
  },
  {
    slug: 'why-cant-you-unscramble-an-egg',
    q: 'Why can’t you unscramble an egg?',
    path: ['entropy', 'cooking', 'atoms'],
    answer: 'There is only one way for yolk and white to be neatly apart, but countless ways to be mixed. Every small jiggle leads to one of the mixed ones. Heating adds a second change: the egg’s proteins unfold and tangle into a solid net, and cooling does not undo it.',
    steps: [
      { title: 'A fresh egg in a bowl', text: 'The yolk sits in the middle, the white all around it. This is a very special arrangement. If you threw the balls into the bowl at random, you would never get it.', view: 'egg', set: { mode: 'egg', jiggle: true }, act: 'again', memos: [{ at: 'yolk', title: 'All the yolk in one place', text: 'Neat, and therefore rare.' }] },
      { title: 'Stir', text: 'The whisk pulls the yolk into long strips, folds them over and pulls again. The strips get thinner with every round. Soon there is yolk everywhere.', act: 'stir', speed: 0.6, hold: 12, memos: [{ at: 'strip', title: 'Stretch and fold', text: 'Bakers knead dough in the same way.' }] },
      { title: 'Now stir backwards', text: 'The whisk goes back along exactly the same path. It does not help. While we stirred, every bit of egg also jiggled about a little at random. These tiny steps were never written down, so nobody can undo them.', act: 'back', speed: 0.6, hold: 14, memos: [{ at: 'strip', title: 'Still mixed', text: 'Every stir is taken back. The mixing stays.' }] },
      { title: 'Without the jiggling', text: 'Here is a test that only a computer can do. We switch off the random jiggling, stir, and stir back. This time the yolk comes together again. So it is the countless small random steps that cannot be reversed.', set: { jiggle: false }, act: ['again', 'back'], hold: 20, memos: [{ at: 'yolk', title: 'Back together', text: 'Real molecules never stop jiggling, so this never happens in a kitchen.' }] },
      { title: 'Then comes the heat', text: 'Look much closer, at the protein in the egg white. Each chain is neatly folded. Above about 60 °C the chains shake open. Sticky parts that were hidden inside now catch hold of other chains, and a net forms. The egg turns solid.', view: 'protein', set: { mode: 'protein', temp: 88 }, act: 'again', ease: 3, hold: 16, memos: [{ at: 'tangle', title: 'Tangled up', text: 'The net traps the water between the chains.' }] },
      { title: 'Cooling does not help', text: 'Back at 20 °C the net is still there. The chains would have to let go of each other and find their old shape. In 2015 chemists did manage this with one protein from boiled egg white. They used a strong chemical and a fast-spinning tube, not a spoon.', set: { temp: 20 }, ease: 2, hold: 15, memos: [{ at: 'tangle', text: 'Undoing it takes work from outside.' }] },
    ],
    sources: [
      { title: 'University Physics Vol. 2, section 4.7: Entropy on a Microscopic Scale', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/4-7-entropy-on-a-microscopic-scale' },
      { title: 'Shear-Stress-Mediated Refolding of Proteins from Aggregates and Inclusion Bodies', by: 'T. Z. Yuan et al.', year: 2015, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4388321/' },
      { title: 'Thermal Aggregation of Hen Egg White Proteins in the Presence of Salts', by: 'K. Iwashita et al.', year: 2015, url: 'https://doi.org/10.1007/s10930-015-9612-3' },
      { title: 'Frontiers of chaotic advection', by: 'H. Aref et al.', year: 2017, url: 'https://doi.org/10.1103/RevModPhys.89.025007' },
    ],
  },
];
