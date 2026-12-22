export default [
  {
    slug: 'how-does-your-ear-turn-air-into-sound',
    q: 'How does your ear turn trembling air into sound?',
    path: ['hearing', 'sound', 'neurons'],
    answer: 'The trembling air shakes the eardrum. Three tiny bones pass the shaking on to a coiled tube of fluid, the snail. In it a wave runs along a thin membrane and swings most at a place that depends on the pitch. Hair cells at that place bend and send signals to the brain.',
    steps: [
      { title: 'Air that trembles', text: 'A loudspeaker pushes and pulls the air in front of it. The air does not travel to you, it only swings to and fro and passes the push on. The outer ear catches it and the ear canal leads it inside.', view: 'home', set: { mode: 'ear', tone: 0.52, level: 70 }, memos: [{ at: 'air', title: 'Slow motion', text: 'In reality this tone swings 700 times a second.' }] },
      { title: 'A drum and three bones', text: 'The air shakes the eardrum, a skin as thin as paper. Hammer, anvil and stirrup are fixed to it and rock along. The stirrup pushes on a window twenty times smaller than the drum, so the pressure there is about twenty times higher.', view: 'middle', hold: 14, memos: [{ at: 'drum', title: 'Moves almost nothing', text: 'In a talk: a millionth of a millimetre, a few atoms wide.' }, { at: 'stirrup', title: 'Stirrup', text: 'Smaller than a grain of rice. It works like a piston.' }] },
      { title: 'Into the snail', text: 'Behind the window lies the snail, a coiled tube full of fluid. Fluid is hard to shake, and that is why the bones have to press so firmly. The red glow shows the place that answers. For this higher tone it lies nearer to the entrance.', view: 'inner', set: { tone: 0.78 }, ease: 4, memos: [{ at: 'spot', title: 'Here it swings', text: 'Change the pitch and the place moves.' }] },
      { title: 'Unroll it, and you see the wave', text: 'Now the tube is laid out straight. A membrane runs through it, narrow and stiff at the entrance, wide and soft at the far end. A wave runs along it, grows, and dies out. This low tone travels almost the whole way.', view: 'wave', set: { mode: 'wave', tone: 0.3, pair: false, amp: true }, ease: 3, hold: 14, memos: [{ at: 'peak', title: 'The place is the pitch', text: 'Only the nerve fibres from here fire strongly.' }] },
      { title: 'Two tones, two places', text: 'Add a second tone, more than two octaves higher. Both waves run at once and each stops at its own place. The ear sorts sounds by pitch, as a prism sorts light by colour. So you can hear two voices in one room.', set: { pair: true, tone: 0.42 }, memos: [{ at: 'peak', text: 'The lower tone. The higher one swings further left.' }] },
      { title: 'Cells that push along', text: 'Three rows of hair cells do not only listen. They stretch and shrink in time with the tone and drive the wave. Here they are switched off, and the swing is weak and blurred. That is what is lost first in a damaged ear.', set: { pair: false, amp: false }, hold: 12, memos: [{ at: 'outer', title: 'Living amplifier', text: 'The dashed line in the chart shows the swing with their help.' }] },
    ],
    sources: [
      { title: 'Mechanics of the Mammalian Cochlea', by: 'L. Robles, M. A. Ruggero', year: 2001, url: 'https://doi.org/10.1152/physrev.2001.81.3.1305' },
      { title: 'A cochlear frequency-position function for several species—29 years later', by: 'D. D. Greenwood', year: 1990, url: 'https://doi.org/10.1121/1.399052' },
      { title: 'Integrating the active process of hair cells with cochlear function', by: 'A. J. Hudspeth', year: 2014, url: 'https://doi.org/10.1038/nrn3786' },
    ],
  },
  {
    slug: 'why-do-you-get-dizzy-after-spinning',
    q: 'Why is the world still turning after you stop spinning?',
    path: ['hearing', 'spin', 'brain'],
    answer: 'Your inner ear has three rings filled with fluid. When you start to turn, the fluid lags behind and bends a soft flap: you feel the turn. If you go on, the fluid catches up. When you stop, it runs on for a while and bends the flap the other way, so you feel a turn that is not there.',
    steps: [
      { title: 'The chair starts to turn', text: 'Someone sits on a swivel chair with closed eyes. The green arrow shows the real turning, the orange one what the person feels. At the start both agree.', view: 'spin', set: { mode: 'spin', turn: 120 }, act: 'again', hold: 9, memos: [{ at: 'chairMan', title: 'Eyes closed', text: 'So only the organ in the ear can tell.' }] },
      { title: 'A ring full of fluid', text: 'On the right you see one of the three rings, hugely enlarged. The ring turns with the head, but the fluid inside is slow to follow, like coffee in a cup that you turn. It presses on a soft flap and bends it.', view: 'canal', act: 'again', speed: 0.22, hold: 11, memos: [{ at: 'flap', title: 'The flap', text: 'Tiny hairs in it bend too, and the nerve fires faster.' }, { at: 'fluidRing', title: 'As thin as a pencil line', text: 'The real ring is six millimetres wide.' }] },
      { title: 'Keep turning, and the feeling fades', text: 'The chair turns on evenly. After about half a minute the fluid has caught up and the flap is straight again. The orange curve falls to zero, although the green one stays up. The person would swear that the chair has stopped.', view: 'spin', hold: 13, memos: [{ at: 'chairMan', title: 'Only changes count', text: 'The organ notices starting and stopping, not turning itself.' }] },
      { title: 'Stop!', text: 'The chair stands still, but the fluid runs on and pushes the flap the other way. The orange arrow turns round. The person sits quietly and feels a spin in the opposite direction.', act: 'stop', speed: 0.6, hold: 10, memos: [{ at: 'felt', title: 'Turning at rest', text: 'The nerve reports a turn that does not exist.' }] },
      { title: 'Why the room slides past', text: 'The brain uses this signal to steer your eyes. When you turn your head, the eyes turn back and the picture stays still. Now they correct a turn that is not there, so the room seems to slide. After a while the flap springs back and the room stops.', view: 'canal', act: 'stop', speed: 0.22, hold: 13, memos: [{ at: 'flap', title: 'Bent the wrong way', text: 'It takes a quarter of a minute until the signal has faded.' }] },
    ],
    sources: [
      { title: 'Semicircular canal biomechanics in health and disease', by: 'R. D. Rabbitt', year: 2019, url: 'https://doi.org/10.1152/jn.00708.2018' },
      { title: 'The functional significance of velocity storage and its dependence on gravity', by: 'J. Laurens, D. E. Angelaki', year: 2011, url: 'https://doi.org/10.1007/s00221-011-2568-4' },
      { title: 'Biology 2e, ch. 36.4: Hearing and Vestibular Sensation', by: 'OpenStax', year: 2018, url: 'https://openstax.org/books/biology-2e/pages/36-4-hearing-and-vestibular-sensation' },
    ],
  },
  {
    slug: 'why-do-loud-concerts-ruin-your-ears',
    q: 'Why can one loud concert ruin your ears for ever?',
    path: ['hearing', 'sound', 'cells'],
    answer: 'You hear with about 15,000 hair cells in each ear. Very loud sound shakes their fine tufts so hard that they go limp, break or tear off, and the cells die. In humans they never grow back. Most concerts dull your hearing for a day or two, but close to the loudspeakers one evening can be enough for lasting harm.',
    steps: [
      { title: 'A quiet talk', text: 'This is a patch from inside the snail, thousands of times enlarged. Each cell carries a tuft of stiff hairs. In a talk they sway by less than their own width, and the cells in front send signals down the nerves.', view: 'hair', set: { mode: 'loud', level: 65, hours: 3, nights: 1, plugs: false }, memos: [{ at: 'cilia', title: 'Hair cell', text: 'The hairs stand like a staircase, joined by fine threads.' }] },
      { title: 'The concert begins', text: 'At 100 decibels the air trembles more than fifty times as strongly as in the talk. The tufts are thrown about for three hours. Little by little they lose their stiffness and flop over.', view: 'bundle', set: { level: 100 }, act: 'party', hold: 11, memos: [{ at: 'cilia', title: 'Limp hairs', text: 'They no longer open their gates properly.' }] },
      { title: 'Cotton wool in the ears', text: 'On the way home everything sounds dull, and your ears may ring. The red line in the chart is a hearing test: high tones have to be much louder to be heard. After two days of rest most tufts stand up again.', view: 'hair', act: 'rest', hold: 11, memos: [{ at: 'cilia', title: 'Recovered', text: 'This time. The line climbs back.' }] },
      { title: 'Right beside the loudspeaker', text: 'Now 120 decibels, a hundred times the power of before. Tufts tear off and cells die within one evening. Where they stood, only scars remain. No rest brings them back, and that part of your hearing is gone.', set: { level: 120, hours: 2 }, act: 'party', hold: 13, memos: [{ at: 'dead', title: 'A gap', text: 'Fish and birds can replace these cells. Humans cannot.' }] },
      { title: 'Harm that no test shows', text: 'Back to 100 decibels, on six evenings, and then two days of rest. The violet dots are contacts between cells and nerves. Studies in animals show that many of them vanish before a single cell dies. The hearing test may still look fine, but it gets hard to follow a talk in a noisy room.', view: 'hair', set: { level: 100, hours: 3, nights: 6 }, ease: 0, act: 'rest', hold: 13, memos: [{ at: 'contacts', title: 'Contacts missing', text: 'Fewer violet dots, although the tufts look fine.' }] },
      { title: 'Three ways out', text: 'Simple earplugs take away about twenty decibels. Then the same evening is safe for a whole day instead of fifteen minutes. Stepping back from the loudspeakers and taking breaks help too: three decibels less double the safe time.', view: 'hair', set: { plugs: true, nights: 1 }, act: 'party', hold: 11, memos: [{ at: 'cilia', text: 'The music is still there, only softer.' }] },
    ],
    sources: [
      { title: 'Cellular mechanisms of noise-induced hearing loss', by: 'A. Kurabi et al.', year: 2017, url: 'https://doi.org/10.1016/j.heares.2016.11.013' },
      { title: 'Adding Insult to Injury: Cochlear Nerve Degeneration after “Temporary” Noise-Induced Hearing Loss', by: 'S. G. Kujawa, M. C. Liberman', year: 2009, url: 'https://doi.org/10.1523/JNEUROSCI.2845-09.2009' },
      { title: 'Noise-Induced Hearing Loss', by: 'N. Natarajan et al.', year: 2023, url: 'https://doi.org/10.3390/jcm12062347' },
      { title: 'Deafness and hearing loss: Safe listening', by: 'World Health Organization', url: 'https://www.who.int/news-room/questions-and-answers/item/deafness-and-hearing-loss-safe-listening' },
    ],
  },
];
