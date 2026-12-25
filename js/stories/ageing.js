export default [
  {
    slug: 'why-do-we-age-at-all',
    q: 'Why do we age at all?',
    path: ['ageing', 'evolution', 'cells'],
    answer: 'Nobody knows the whole answer. A leading idea says: evolution hardly notices harm that comes late. In the wild few animals live long enough to grow old. So genes that only do damage in old age are not weeded out. And a body that puts its strength into young ones now may have less left for repair later.',
    steps: [
      { title: 'A herd without age', text: 'Here is a herd of 240 invented animals, sorted by age. On the left stand the newborn. Nobody ages yet. But every year accidents, hunters and hunger take one in five, young or old. So there are fewer and fewer towards the right.', view: 'herd', set: { mode: 'herd', risk: 20 }, act: 'fresh', hold: 14, memos: [{ at: 'few', title: 'Hardly anyone', text: 'Few get this far, although nobody ages.' }] },
      { title: 'Small faults in the genes', text: 'We let generations pass. Now and then a young one is born with a new fault. Each fault does its harm only from a certain age on. If it strikes early, its bearer has few young, and the fault dies out with it.', view: 'genes', act: 'evolve', speed: 0.12, hold: 15, memos: [{ at: 'bars', title: 'Red means faults', text: 'The higher the column, the more animals carry one for this age.' }] },
      { title: 'Late harm slips through', text: 'Faults for a great age hardly matter. By then most animals are dead anyway, or have had their young long before. So these faults are passed on and pile up. After many hundred years the red columns on the right are high, and those on the left stay low.', view: 'genes', act: 'evolve', speed: 1.4, hold: 16, memos: [{ at: 'bars', title: 'Piled up', text: 'Selection hardly sees what happens here.' }] },
      { title: 'Now the herd ages', text: 'Nobody planned it, but now the old ones die sooner than the young ones. That is ageing. In this lab, more accidents bring it on earlier. In real animals it is not always so, it depends on what keeps their number in check.', view: 'herd', set: { risk: 35 }, act: 'evolve', speed: 1.4, hold: 16, memos: [{ at: 'middle', title: 'Few are left', text: 'With more accidents old age begins sooner here.' }] },
      { title: 'More than one theory', text: 'Two other ideas belong to this one. A gene may help when young and harm when old. And repair costs strength that is then missing for offspring. All this fits many animals, but not every living thing. The little water animal Hydra shows no signs of ageing in the lab.', view: 'herd', set: { risk: 5 }, act: 'evolve', speed: 1, hold: 16, memos: [{ at: 'middle', title: 'Few accidents', text: 'A safe life lets this herd grow old.' }] },
    ],
    sources: [
      { title: 'Horizons in the evolution of aging', by: 'T. Flatt and L. Partridge', year: 2018, url: 'https://doi.org/10.1186/s12915-018-0562-z' },
      { title: 'Extrinsic mortality and senescence: a guide for the perplexed', by: 'C. de Vries et al.', year: 2022, url: 'https://doi.org/10.1101/2022.01.27.478060' },
      { title: 'Diversity of ageing across the tree of life', by: 'O. R. Jones et al.', year: 2014, url: 'https://doi.org/10.1038/nature12789' },
    ],
  },
  {
    slug: 'why-does-skin-get-wrinkles',
    q: 'Why does skin get wrinkles?',
    path: ['ageing', 'skin', 'springs'],
    answer: 'Under the surface lies a net of strong ropes, the collagen, and of springy fibres. They pull the skin smooth again after every smile. With the years the cells there make fewer new ones, and old ones break. So folds stay. Sunlight speeds this up a great deal. Wrinkles from bathing are something else and vanish by themselves.',
    steps: [
      { title: 'Young skin', text: 'We have cut out a piece of skin and enlarged it. On top is a thin, rather stiff layer. Below lies the thick, soft one with pale ropes of collagen and yellow springy fibres. Violet cells sit in between and build both.', view: 'skin', set: { mode: 'skin', age: 22, sun: false }, hold: 14, memos: [{ at: 'collagen', title: 'Ropes', text: 'They make the skin firm.' }] },
      { title: 'A smile', text: 'Muscles push the skin together, and it lays itself in folds. Then they let go. The springy fibres pull, and at once the skin is smooth again. This happens many times on every single day.', view: 'fibres', act: 'smile', hold: 13, memos: [{ at: 'spring', title: 'Like rubber bands', text: 'They bring the skin back into shape.' }] },
      { title: 'Fifty years later', text: 'The cells now build less, and broken ropes are not all replaced. The net has holes, and fewer springs pull. After a smile the skin takes longer to come back. Where it is folded again and again, a line stays.', view: 'fibres', set: { age: 72 }, act: 'smile', ease: 4, hold: 15, memos: [{ at: 'fold', title: 'A line stays', text: 'It tells where this skin has often moved.' }] },
      { title: 'With much sun', text: 'The same age, but a life in strong sun. Its ultraviolet light reaches into the soft layer. There it sets off reactions that cut collagen. The springy fibres do not just get fewer, they clump together and no longer pull. Such skin has deep folds.', view: 'fibres', set: { sun: true }, ease: 4, hold: 16, memos: [{ at: 'clump', title: 'Clumps', text: 'A lot of material, but no spring in it.' }] },
      { title: 'Look at your own arm', text: 'Ask an older person whether you may compare. The skin on the inner side of the upper arm sees little sun, and it is often much smoother than on the back of the hand. Both are equally old. Wrinkles are no illness. They belong to a long life.', view: 'skin', set: { sun: false }, act: 'smile', ease: 4, hold: 15, memos: [{ at: 'fold', title: 'Little sun', text: 'As old as before, but with finer folds.' }] },
    ],
    sources: [
      { title: 'Molecular Mechanisms of Dermal Aging and Antiaging Approaches', by: 'J. W. Shin et al.', year: 2019, url: 'https://doi.org/10.3390/ijms20092126' },
      { title: 'Decreased collagen production in chronologically aged skin', by: 'J. Varani et al.', year: 2006, url: 'https://doi.org/10.2353/ajpath.2006.051302' },
      { title: 'Skin aging as a mechanical phenomenon: The main weak links', by: 'I. L. Kruglikov and P. E. Scherer', year: 2018, url: 'https://doi.org/10.3233/NHA-170037' },
    ],
  },
  {
    slug: 'why-do-some-animals-live-for-centuries',
    q: 'Why do some animals live for centuries and others only a year?',
    path: ['ageing', 'evolution', 'animal-bodies'],
    answer: 'Large animals mostly live longer than small ones, but there is more to it. What counts is how well a body keeps itself in repair, and evolution has set that differently. Animals that are seldom eaten often have long lives, such as whales and bats. Where life is short anyway, as in a puddle that dries up, everything has to go fast.',
    steps: [
      { title: 'Eight animals', text: 'Each stand shows how long such an animal can live at most. Far left is one year, far right 400, and every step to the right means many times more. The higher the stand, the heavier the animal. They are not drawn to the same scale.', view: 'span', set: { mode: 'span', years: 0, who: 'mouse' }, hold: 14, memos: [{ at: 'line', title: 'The rule of size', text: 'On the green line lies what one expects for mammals.' }] },
      { title: 'A year and four years', text: 'The turquoise killifish lives in African puddles that dry up. It has to grow up in weeks and is old within months. A house mouse has reached four years at most, in safety. Outside it is mostly eaten in its first year.', view: 'span', set: { who: 'killi', years: 4 }, ease: 5, hold: 15, memos: [{ at: 'pick', title: 'In a hurry', text: 'Its eggs wait in dry mud for the next rain.' }] },
      { title: 'Small, but old', text: 'A Brandt’s bat weighs seven grams, less than a mouse. Yet one with a ring on its arm was found again after 41 years. The naked mole-rat reaches 31. Bats can fly away, mole-rats live in safe burrows. That fits the idea that safe animals evolve long lives.', view: 'span', set: { who: 'bat', years: 40 }, ease: 5, hold: 16, memos: [{ at: 'pick', title: 'Forty-one years', text: 'Six times as long as the rule of size says.' }] },
      { title: 'More than 200 years', text: 'The bowhead whale swims in Arctic waters. Its age is read from its eye lens. Researchers found in 2025 that its cells mend broken DNA especially well. That was seen in cells in the lab, so it is a clue and not yet the full reason.', view: 'old', set: { who: 'whale', years: 200 }, ease: 5, hold: 15, memos: [{ at: 'pick', title: 'Good at repair', text: 'A hundred tonnes of cells, and still little cancer.' }] },
      { title: 'The oldest of all', text: 'The Greenland shark holds the record among animals with a backbone. The largest one studied was about 392 years old, give or take 120. So it was somewhere between 272 and 512. It lives in icy water, grows very slowly, and is said to have young only after about 150 years.', view: 'old', set: { who: 'shark', years: 390 }, ease: 5, hold: 16, memos: [{ at: 'giant', title: 'A wide range', text: 'At least 272 years. The rest is estimate.' }] },
    ],
    sources: [
      { title: 'AnAge: The Animal Ageing and Longevity Database', by: 'Human Ageing Genomic Resources', url: 'https://genomics.senescence.info/species/index.html' },
      { title: 'Eye lens radiocarbon reveals centuries of longevity in the Greenland shark', by: 'J. Nielsen et al.', year: 2016, url: 'https://doi.org/10.1126/science.aaf1703' },
      { title: 'Evidence for improved DNA repair in the long-lived bowhead whale', by: 'D. Firsanov et al.', year: 2025, url: 'https://doi.org/10.1038/s41586-025-09694-5' },
      { title: 'Recurrent evolution of extreme longevity in bats', by: 'G. S. Wilkinson and D. M. Adams', year: 2019, url: 'https://doi.org/10.1098/rsbl.2018.0860' },
    ],
  },
];
