export default [
  {
    slug: 'how-does-a-sand-dune-wander',
    q: 'How does a sand dune wander?',
    path: ['dunes', 'winds', 'rocks'],
    answer: 'Grain by grain. Wind drives sand up the gentle side in small hops. Behind the crest the air is calm, the sand drops, piles up and slides down a steep slope. So the dune is eaten away at the back and built up at the front. A dune 3 metres high wanders 15 to 60 metres a year, a tall one less.',
    steps: [
      { title: 'A dune in the shape of a crescent', text: 'The wind blows from the left, always from the same side. On firm ground it makes dunes like this one, 10 metres high and as long as a football pitch is wide. The two horns point the way it goes. One second here is about seven months.', view: 'walk', set: { mode: 'walk', tall: 10, flux: 85, saw: false }, act: 'again', hold: 14, memos: [{ at: 'horn', title: 'A horn', text: 'The low edges hold little sand, so they run ahead.' }] },
      { title: 'Grains that hop', text: 'A grain flies a few centimetres high and about half a metre far, strikes the ground and knocks others loose. So the sand on the windward side creeps up to the crest. The dots are far too large, or you would see nothing.', view: 'slope', act: 'again', hold: 14, memos: [{ at: 'back', title: 'Eaten away here', text: 'The windward side loses sand all the time.' }] },
      { title: 'The slope that slides', text: 'Behind the crest the wind no longer reaches the ground. The grains drop and pile up. Once the slope is steeper than about 34 degrees, it gives way and a tongue of sand slides down. Dry sand cannot stand any steeper.', view: 'slope', act: 'again', hold: 14, memos: [{ at: 'face', title: 'Built up here', text: 'Every small avalanche moves the front a little further.' }] },
      { title: 'Sawn open', text: 'Inside, almost nothing moves. The slanting lines are earlier slip faces. They stay where they are while the dune passes over them. The red grains lie buried and wait, until the back of the dune arrives and the wind picks them up again.', view: 'slope', set: { saw: true }, act: 'again', hold: 17, memos: [{ at: 'layers', title: 'Old slopes', text: 'You can find such slanting layers in many sandstones. They were dunes once.' }] },
      { title: 'Small ones are faster', text: 'The same wind carries the same amount of sand over both dunes. To move on by one metre, the large one needs much more sand. So it makes about 7 metres a year, and the small one 18. Small dunes catch up with large ones and run into them.', view: 'walk', set: { saw: false }, act: 'again', hold: 16, memos: [{ at: 'small', title: 'Only 3 metres high', text: 'It overtakes in its own lane here.' }] },
      { title: 'What stands in the way', text: 'With more sand in the wind everything goes faster. The dune does not push the tree and the hut over. It buries them and sets them free again years later. To stop a dune, people keep the wind off the sand, with fences, plants or stones.', view: 'walk', set: { flux: 200 }, act: 'again', hold: 16, memos: [{ at: 'hut', title: 'A hut', text: 'Sand fills it to the roof and beyond.' }] },
    ],
    sources: [
      { title: 'Selection of dune shapes and velocities. Part 1: Dynamics of sand, wind and barchans', by: 'B. Andreotti et al.', year: 2002, url: 'https://arxiv.org/abs/cond-mat/0201103' },
      { title: 'The physics of wind-blown sand and dust', by: 'J. F. Kok et al.', year: 2012, url: 'https://arxiv.org/abs/1201.4353' },
    ],
  },
  {
    slug: 'where-do-ripples-in-sand-come-from',
    q: 'Where do the ripples in dry sand come from?',
    path: ['dunes', 'winds', 'waves'],
    answer: 'From the splash of hopping grains. Wind-blown grains strike the sand at a low angle and knock out others, which jump a short way. A small bump is hit more on its windward side, so more sand is thrown up there and the bump grows. Why the crests lie as far apart as they do is still being argued about.',
    steps: [
      { title: 'A smooth bed', text: 'This is a tray of dry sand, 80 centimetres long, freshly smoothed. The wind blows from the left at 9 metres a second and drives grains over it. At first the sand looks flat. After a minute or two fine ripples show.', view: 'ripple', set: { mode: 'ripple', wind: 9, angle: 12 }, act: 'smooth', hold: 11, memos: [{ at: 'rain', title: 'Low and fast', text: 'The grains come in at about 12 degrees, like stones skimmed over water.' }] },
      { title: 'A grain strikes', text: 'Each grain that lands knocks out others. They hop only a short way, a centimetre or so. No place is quite flat. Where the ground rises a little towards the wind it is hit more often, and more sand jumps from there towards the crest.', view: 'bed', hold: 15, memos: [{ at: 'crest', title: 'The crest gets more', text: 'Sand arrives from the side that is hit.' }] },
      { title: 'After ten minutes', text: 'Now ten more minutes of wind in fast motion. Small ripples have joined into larger ones, about 13 centimetres from crest to crest and some 6 millimetres high. Then they hardly change, but wander slowly on. We draw their height three times too large.', view: 'ripple', act: 'blow', hold: 16, memos: [{ at: 'trough', title: 'In the lee', text: 'Fewer grains reach this side.' }] },
      { title: 'More wind, wider ripples', text: 'The same again in a wind of 12 metres a second. The grains that are knocked out jump further, and the crests move apart. Measurements in the desert and in a wind tunnel show this too. In a storm the ripples can be wiped out altogether, which this lab leaves out.', view: 'ripple', set: { wind: 12 }, act: ['smooth', 'blow'], hold: 15, memos: [{ at: 'crest', title: 'Further apart', text: 'About 20 centimetres here, instead of 13.' }] },
      { title: 'If sand fell steeply', text: 'A test that nature does not offer: we let the grains come down steeply. Now a bump is hit on both sides alike. Nothing makes it grow, and the bed stays smooth. So it is the slanting rain that builds the ripples.', view: 'ripple', set: { wind: 9, angle: 60 }, act: ['smooth', 'blow'], hold: 15, memos: [{ at: 'rain', title: 'Steep rain', text: 'Both sides of a bump get the same.' }] },
      { title: 'What is still open', text: 'That splash drives the ripples is agreed. But simple sums give crests only about a centimetre apart. A computer that followed single grains in 2014 found that some hops just fit the distance between the crests, and these do the work. Why storms wipe ripples out was still being argued about in 2026.', view: 'bed', set: { angle: 12 }, act: ['smooth', 'blow'], hold: 17, memos: [{ at: 'crest', title: 'An open question', text: 'Our lab is given the length of the short hops, it does not find it.' }] },
    ],
    sources: [
      { title: 'Direct numerical simulations of aeolian sand ripples', by: 'O. Durán et al.', year: 2014, url: 'https://arxiv.org/abs/1411.1959' },
      { title: 'Aeolian sand ripples: experimental study of saturated states', by: 'B. Andreotti et al.', year: 2005, url: 'https://arxiv.org/abs/cond-mat/0506758' },
      { title: 'The physics of wind-blown sand and dust', by: 'J. F. Kok et al.', year: 2012, url: 'https://arxiv.org/abs/1201.4353' },
      { title: 'Fragility of Aeolian Ripples', by: 'C. Rein et al.', year: 2026, url: 'https://arxiv.org/abs/2611.14739' },
    ],
  },
  {
    slug: 'why-do-some-sand-dunes-hum',
    q: 'Why do some sand dunes hum like a distant plane?',
    path: ['dunes', 'sound', 'resonance'],
    answer: 'When dry sand slides down a steep slope, its grains climb over one another again and again. If they do so in step, the surface moves up and down as one and pushes the air like a loudspeaker. That gives a deep hum. How the grains fall into step, and what sets the note, is still disputed.',
    steps: [
      { title: 'A slope that hums', text: 'Somebody slides down a tall dune and takes the sand along. A few seconds later there is a deep hum, like a distant plane. It can last for a minute or more. Such dunes are known from at least 40 places in the world.', view: 'song', set: { mode: 'song', grain: 0.18, mix: 15, damp: false }, act: 'slide', hold: 14, memos: [{ at: 'person', title: 'It sets off the slide', text: 'Without sliding sand there is no hum.' }] },
      { title: 'Under the magnifier', text: 'In the sliding layers each grain has to climb over the ones below, drop into the next gap and climb again. For grains of 0.18 millimetres that happens about 93 times a second. We show it about a hundred times slower.', view: 'grains', act: 'slide', hold: 15, memos: [{ at: 'lens', title: 'The lower layers rest', text: 'Only the upper ones slide.' }] },
      { title: 'They fall into step', text: 'At the start every grain climbs when it likes. That is a hiss. But the grains push each other, and after a few beats most of them rise and fall together. The curve below climbs, and the surface beats like a drum. You can press “Hear it”, best with headphones.', view: 'grains', act: 'slide', hold: 16, memos: [{ at: 'top', title: 'The loudspeaker', text: 'When all rise together, the whole surface pushes the air.' }] },
      { title: 'Grains of mixed size', text: 'Now the sand is badly mixed. Small grains beat fast and large ones slowly, so they never get into step for long. What is left is a hiss. In Oman a dune with mixed grains gives a rough sound of many notes. Its sieved sand gave a clear one in the laboratory.', view: 'grains', set: { mix: 80 }, act: 'slide', hold: 16, memos: [{ at: 'top', title: 'No common beat', text: 'One grain rises while its neighbour drops.' }] },
      { title: 'What sets the note?', text: 'With larger grains of 0.3 millimetres the beat is slower, and the note falls to 72 hertz. So says one group, which made such sand hum on a plate without any dune. Another group measured dunes in California and holds that a loose dry layer, one to two metres thick, chooses the note.', view: 'song', set: { mix: 15, grain: 0.3 }, act: 'slide', hold: 17, memos: [{ at: 'top', title: 'Two answers', text: 'This lab calculates with the first one.' }] },
      { title: 'Damp sand is silent', text: 'After rain, water sticks the grains together. Nothing flows and nothing hums. This much is agreed: the sand must be dry and slide down a steep slope, and in most humming dunes the grains are of like size. The rest is still being worked on.', view: 'song', set: { damp: true }, hold: 13, memos: [{ at: 'lens', title: 'Stuck', text: 'Water holds the grains like a weak glue.' }] },
    ],
    sources: [
      { title: 'Singing-sand avalanches without dunes', by: 'S. Dagois-Bohy et al.', year: 2012, url: 'https://doi.org/10.1029/2012GL052540' },
      { title: 'Solving the mystery of booming sand dunes', by: 'N. M. Vriend et al.', year: 2007, url: 'https://doi.org/10.1029/2007GL030276' },
      { title: 'Booming Sand Dunes', by: 'M. L. Hunt, N. M. Vriend', year: 2010, url: 'https://doi.org/10.1146/annurev-earth-040809-152336' },
    ],
  },
];
