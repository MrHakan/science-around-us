export default [
  {
    slug: 'how-do-fish-breathe-under-water',
    q: 'How do fish breathe under water?',
    path: ['animal-bodies', 'breathing', 'membranes'],
    answer: 'They let water flow over their gills. Gills are thin red plates full of blood, and oxygen that is dissolved in the water passes through their skin. The trick is that blood and water flow in opposite directions. That way a fish can catch about four fifths of the oxygen.',
    steps: [
      { title: 'Water in, water out', text: 'A fish opens its mouth, closes it again and presses the water out past its gills. It does not breathe the water itself. It takes out the oxygen gas that is dissolved in it, a little like the gas in a fizzy drink.', view: 'cover', set: { mode: 'gill', way: 'against', flow: 100, area: 100 }, memos: [{ at: 'mouth', title: 'In here', text: 'A litre of water holds about thirty times less oxygen than a litre of air.' }, { at: 'arch', title: 'Out here', text: 'Past thousands of thin red plates.' }] },
      { title: 'One plate, enlarged', text: 'Water runs above, blood below. Between them lies a skin some twenty times thinner than a hair. Oxygen (blue dots) wanders through it, from where there is more to where there is less.', view: 'plate', memos: [{ at: 'cross', title: 'Down the slope', text: 'Nothing pumps the oxygen. It only drifts from much to little.' }] },
      { title: 'Side by side: only half', text: 'First we let both flow the same way. At the start the difference is large and oxygen rushes over. Soon blood and water hold equally much, and then nothing moves any more. Half of the oxygen leaves again with the water.', set: { way: 'with' }, hold: 15, memos: [{ at: 'waterOut', title: 'Wasted', text: 'The two curves below meet in the middle.' }] },
      { title: 'Against the stream', text: 'Now the blood runs the other way, as it does in a real fish. Blood that is already well filled meets the freshest water, and even that has a little more to give. So there is a slope all the way along.', set: { way: 'against' }, hold: 15, memos: [{ at: 'bloodOut', title: 'Almost full', text: 'The blood leaves with more oxygen than the water still has at its exit.' }] },
      { title: 'Why it matters', text: 'With small gills the fish would catch far less. A tuna, which swims fast all its life, has many times more gill surface than a slow fish of the same weight.', set: { area: 30 }, ease: 4, memos: [{ at: 'cross', title: 'Less surface', text: 'Then even the best direction of flow helps little.' }] },
      { title: 'Why a fish suffocates in air', text: 'There is plenty of oxygen in air. But without water to hold them up, the thin plates stick together like wet hair, and dry out. Our own body uses the same trick of opposite streams elsewhere: in the kidneys.', view: 'cover', set: { area: 100 }, memos: [{ at: 'arch', title: 'Made for water', text: 'Water holds the plates apart.' }] },
    ],
    sources: [
      { title: 'Gill function in an early arthropod and the widespread adoption of the countercurrent exchange mechanism', by: 'J. Hou et al.', year: 2023, url: 'https://doi.org/10.1098/rsos.230341' },
      { title: 'Biology 2e, section 39.1: Systems of Gas Exchange', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/39-1-systems-of-gas-exchange' },
    ],
  },
  {
    slug: 'how-does-a-caterpillar-become-a-butterfly',
    q: 'How does a caterpillar become a butterfly?',
    path: ['animal-bodies', 'hormones', 'embryo'],
    answer: 'The butterfly is planned inside the caterpillar from the beginning, as small groups of sleeping cells. When a youth hormone disappears, the caterpillar makes a chrysalis. Many of its old parts are taken apart, and the sleeping cells use the material to build wings, long legs and new eyes.',
    steps: [
      { title: 'An eating machine', text: 'A monarch caterpillar hatches after four days and then does one thing: it eats. In two weeks it becomes about two thousand times heavier. Its skin cannot grow, so it sheds it four times.', view: 'twig', set: { mode: 'change', day: 12, young: false }, ease: 5, hold: 13, memos: [{ at: 'eater', title: 'Stripes as a warning', text: 'It eats poisonous milkweed and becomes poisonous itself.' }] },
      { title: 'The butterfly is already there', text: 'On the right you look inside. Between the caterpillar’s own cells sit small groups that take no part in anything. They are waiting. Each has its task: this one a wing, that one a leg, another an eye.', view: 'room', set: { day: 15 }, memos: [{ at: 'disc', title: 'A wing to be', text: 'As long as the youth hormone is high, it stays asleep.' }] },
      { title: 'One hormone fades', text: 'Before every new skin there is a short burst of moulting hormone. As long as youth hormone is around, the next skin is a caterpillar’s again. Now it is gone. The caterpillar stops eating, looks for a twig and hangs itself up.', view: 'twig', set: { day: 18.4 }, ease: 5, hold: 14, memos: [{ at: 'eater', title: 'The last caterpillar skin', text: 'Under it, the chrysalis is ready.' }] },
      { title: 'Taken apart and built anew', text: 'In the chrysalis, most muscles and the old gut are broken down. The sleeping groups wake and grow fast. It never turns into plain soup: nerves, the heart and the fine air tubes remain and are rebuilt.', view: 'room', set: { day: 25 }, ease: 9, hold: 16, memos: [{ at: 'pod', title: 'Building material', text: 'The old cells become food for the new ones.' }] },
      { title: 'Out into the air', text: 'After about ten days the shell turns clear and the wings show through. The butterfly climbs out, small and crumpled, and pumps fluid into its wings. After an hour or two they are dry and hard.', view: 'twig', set: { day: 31.7 }, ease: 7, hold: 14, memos: [{ at: 'wing', title: 'Unfolding', text: 'If they dry while still crumpled, it will never fly.' }] },
      { title: 'The test: youth without end', text: 'Researchers have given caterpillars extra youth hormone. They did not make a chrysalis. They shed their skin once more and became giant caterpillars. So the plan for the butterfly is there, but the hormone holds it back.', set: { young: true, day: 24 }, ease: 3, hold: 15, memos: [{ at: 'eater', title: 'Still a child', text: 'Some insecticides work in just this way: the insects never grow up.' }] },
    ],
    sources: [
      { title: 'Metamorphosis revealed: time-lapse three-dimensional imaging inside a living chrysalis', by: 'T. Lowe et al.', year: 2013, url: 'https://doi.org/10.1098/rsif.2013.0304' },
      { title: 'The Developmental Control of Size in Insects', by: 'H. F. Nijhout et al.', year: 2013, url: 'https://doi.org/10.1002/wdev.124' },
      { title: 'The ‘dance’ of life: visualizing metamorphosis during pupation in the blow fly Calliphora vicina by X-ray video imaging and micro-computed tomography', by: 'M. J. R. Hall et al.', year: 2017, url: 'https://doi.org/10.1098/rsos.160699' },
    ],
  },
  {
    slug: 'how-can-a-bird-fly-over-the-himalaya',
    q: 'How can a goose fly over the Himalaya?',
    path: ['animal-bodies', 'flight', 'breathing'],
    answer: 'Birds have a lung through which fresh air flows in one direction, even while they breathe out. The bar-headed goose also has blood that grips oxygen very tightly, larger lungs and strong flight muscles. It stays as low as it can and mostly crosses through the passes, usually below 6,000 metres.',
    steps: [
      { title: 'Over the highest mountains', text: 'Twice a year bar-headed geese fly between India and Mongolia, right across the Himalaya. They do it by flapping, not by soaring, in about eight hours, and often at night.', view: 'goose', set: { mode: 'goose', height: 2000, kind: 'bar', ours: false }, memos: [{ at: 'flying', title: 'Bar-headed goose', text: 'About as heavy as a cat. The heads carry two black bars.' }] },
      { title: 'Half as much of everything', text: 'We follow them up to 5,500 metres. The box of air stays the same size, but only a little more than half of the molecules are left. That means less oxygen, and also less air for the wings to push against.', set: { height: 5500 }, ease: 7, hold: 14, memos: [{ at: 'boxAt', title: 'Thin air', text: 'Flying costs about a third more power here.' }] },
      { title: 'Our lung: in and out', text: 'Our lungs are bags with one entrance. Fresh air goes in, used air comes out the same way, and some stale air (grey) always stays behind. So the blood never meets quite fresh air.', view: 'lung', set: { ours: true }, hold: 14, memos: [{ at: 'tubes', title: 'A mixture', text: 'Nearly a third of each breath never reaches the exchange surface.' }] },
      { title: 'A goose lung: one way', text: 'A bird sends air through its lung like through a pipe. It first goes into bags at the back, then through fine tubes in the lung, then into bags at the front, and out. Fresh air reaches the blood when it breathes in and when it breathes out.', set: { ours: false }, hold: 17, memos: [{ at: 'sacs', title: 'Bags at the back', text: 'They work like bellows. No oxygen is taken up here.' }, { at: 'tubes', title: 'The real lung', text: 'Stiff tubes, wrapped in fine blood vessels.' }] },
      { title: 'Blood with a firm grip', text: 'Compare the two curves below. At this height the blood of a greylag goose is only two thirds loaded. The bar-headed goose still fills four fifths. A tiny change in its haemoglobin makes the difference.', view: 'flyer', set: { kind: 'grey' }, hold: 15, memos: [{ at: 'boxAt', title: 'Same air for both', text: 'Only the blood differs.' }] },
      { title: 'As low as possible', text: 'Geese with small transmitters showed how they really do it. They hug the ground, up and down with every ridge, and cross where it is lowest. One flew at 7,290 metres for a moment. That one flew over the top of Everest is a story nobody has measured.', view: 'goose', set: { kind: 'bar', height: 7000 }, ease: 5, hold: 17, memos: [{ at: 'pass', title: 'Down to thicker air', text: 'Going down again saves more than staying high.' }] },
    ],
    sources: [
      { title: 'The paradox of extreme high-altitude migration in bar-headed geese Anser indicus', by: 'L. A. Hawkes et al.', year: 2013, url: 'https://doi.org/10.1098/rspb.2012.2114' },
      { title: 'High thermal sensitivity of blood enhances oxygen delivery in the high-flying bar-headed goose', by: 'J. U. Meir, W. K. Milsom', year: 2013, url: 'https://doi.org/10.1242/jeb.085282' },
      { title: 'Biology 2e, section 39.1: Systems of Gas Exchange', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/39-1-systems-of-gas-exchange' },
    ],
  },
];
