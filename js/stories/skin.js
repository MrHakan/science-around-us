export default [
  {
    slug: 'why-does-the-sun-make-you-brown',
    q: 'Why does the Sun make you brown?',
    path: ['skin', 'photons', 'cells'],
    answer: 'Ultraviolet light damages the genetic material in your skin cells. The injured cells call for help, and pigment cells answer by making more melanin, brown grains that settle over the cell nuclei like a parasol. A tan is therefore a sign that the skin has been hurt. It protects only a little.',
    steps: [
      { title: 'A look into the outer skin', text: 'Here is the outermost tenth of a millimetre of your skin, hugely enlarged. On top lie flat dead flakes, below them living cells with violet nuclei. The green cells with arms at the bottom are pigment cells.', view: 'cells', set: { mode: 'sun', type: 2, uv: 0, mins: 0, cream: false }, act: 'days', memos: [{ at: 'pigment', title: 'Pigment cell', text: 'It passes brown grains of melanin to its neighbours.' }, { at: 'nucleus', title: 'Nucleus', text: 'The plan of the cell, written in DNA.' }] },
      { title: 'Ultraviolet light gets through', text: 'It is a sunny summer day. Violet streaks are packets of ultraviolet light, which your eyes cannot see. The dead flakes stop most of them. A few reach the living cells and hit a nucleus.', set: { uv: 8, mins: 30 }, hold: 12, memos: [{ at: 'ray', title: 'One packet', text: 'It carries enough energy to break a bond between atoms.' }, { at: 'hurt', title: 'A hit', text: 'A red mark: the DNA is damaged here.' }] },
      { title: 'The injured cells send a call', text: 'A hit cell notices the damage. It repairs most of it within a day or two and sends signals to the pigment cells. They start to make more melanin. That takes time, so a real tan shows only after two or three days.', hold: 13, memos: [{ at: 'grains', title: 'Small parasols', text: 'The grains gather above the nucleus, on the side of the sun.' }] },
      { title: 'After a week, browner', text: 'The hand on the right shows how the whole skin looks. The brown curve in the chart climbs for days. The red one, the damage, never quite goes away as long as you go on. The tan has not stopped it.', view: 'sun', speed: 1.5, hold: 14, memos: [{ at: 'grains', title: 'Not much of a shield', text: 'A tan works like a sun cream with factor three or four.' }] },
      { title: 'Dark skin, same number of cells', text: 'People with dark skin have about as many pigment cells as people with light skin. Theirs make more and larger grains from birth. The deep cells are far better covered, but strong sun can hurt dark skin too.', view: 'cells', set: { type: 6 }, memos: [{ at: 'grains', title: 'A full parasol', text: 'Up to four times better protected than very light skin.' }] },
      { title: 'Stop the light before it arrives', text: 'Back to light skin, now with sun cream. The white film catches the packets before they reach a cell. Few hits, hardly any tan. Shade and clothes work even better, above all when the UV index is three or higher.', view: 'sun', set: { type: 2, cream: true }, memos: [{ at: 'ray', title: 'Caught on top', text: 'Only a few get past the film.' }] },
    ],
    sources: [
      { title: 'UV Radiation and the Skin', by: 'J. D’Orazio et al.', year: 2013, url: 'https://doi.org/10.3390/ijms140612222' },
      { title: 'The Protective Role of Melanin Against UV Damage in Human Skin', by: 'M. Brenner, V. J. Hearing', year: 2008, url: 'https://doi.org/10.1111/j.1751-1097.2007.00226.x' },
      { title: 'Ultraviolet radiation', by: 'World Health Organization', year: 2022, url: 'https://www.who.int/news-room/fact-sheets/detail/ultraviolet-radiation' },
    ],
  },
  {
    slug: 'how-can-you-feel-a-hair',
    q: 'How can you feel a single hair on your arm?',
    path: ['skin', 'neurons', 'electric-charge'],
    answer: 'The hair itself feels nothing, but it works as a lever. Its root sits deep in the skin with nerve endings wound round it. When the tip is touched, the root tilts a little, and that stretches the nerve endings. They send a volley of signals to the brain for as long as the hair moves.',
    steps: [
      { title: 'Something bends a hair', text: 'A thin stick pushes one hair over, as an insect would. The stick never touches the skin. All the same, red signals run along the yellow nerve towards the brain.', view: 'home', set: { mode: 'touch', what: 'hair' }, memos: [{ at: 'hairTip', title: 'A lever', text: 'You feel things that are still half a centimetre away.' }] },
      { title: 'The nerve is at the root', text: 'The part you see is dead. But the hair is rooted two or three millimetres deep, and there fine nerve endings form a cage around it. When the hair tilts, they are pulled, tiny channels open, and the nerve fires.', view: 'root', hold: 13, memos: [{ at: 'plexus', title: 'Nerve endings', text: 'A tilt of less than one degree is enough.' }] },
      { title: 'Only movement counts', text: 'Look at the first line of the chart. The signals come while the hair is bent and again when it jumps back. In between the hair is bent but still, and the nerve is silent. That is why you do not notice your sleeve after a while.', view: 'home', hold: 12, memos: [{ at: 'nerve', title: 'To the spinal cord', text: 'All signals leave through this cable.' }] },
      { title: 'A balloon without a touch', text: 'Rub a balloon on a jumper and it gets an electric charge. It pulls on the hairs, and they rise towards it. You feel a faint tickle although nothing has touched you.', view: 'lift', set: { what: 'balloon' }, hold: 12, memos: [{ at: 'hairTip', title: 'Pulled upwards', text: 'Unlike charges attract, and hair is light enough to follow.' }] },
      { title: 'Other sensors for other things', text: 'Now a finger presses steadily. The hair nerves stay quiet and a different sensor answers: small discs under the outer skin that keep firing as long as you press. Each kind of touch has its own nerve.', view: 'deep', set: { what: 'press' }, hold: 12, memos: [{ at: 'disc', title: 'Pressure discs', text: 'They tell you about edges and shapes.' }, { at: 'papilla', title: 'Tap sensor', text: 'It answers when the skin moves.' }] },
      { title: 'You feel it, but where exactly?', text: 'On the forearm one nerve looks after a wide patch. Two points two centimetres apart feel like one. On a fingertip the patches are tiny, and you can tell points apart that are only two or three millimetres from each other.', view: 'two', set: { mode: 'two', place: 'arm', apart: 20 }, memos: [{ at: 'fields', title: 'Large patches', text: 'Sensitive to a hair, but a poor judge of place.' }] },
    ],
    sources: [
      { title: 'The Sensory Neurons of Touch', by: 'V. E. Abraira, D. D. Ginty', year: 2013, url: 'https://doi.org/10.1016/j.neuron.2013.07.051' },
      { title: 'The mechanosensory neurons of touch and their mechanisms of activation', by: 'A. Handler, D. D. Ginty', year: 2021, url: 'https://doi.org/10.1038/s41583-021-00489-x' },
      { title: 'Whole-body mapping of spatial acuity for pain and touch', by: 'F. Mancini et al.', year: 2014, url: 'https://doi.org/10.1002/ana.24179' },
    ],
  },
  {
    slug: 'why-do-you-get-goosebumps',
    q: 'Why do you get goosebumps?',
    path: ['skin', 'evolution', 'homeostasis'],
    answer: 'Each hair has its own tiny muscle. In the cold, or when you are frightened, nerves make these muscles tighten. The hair stands up and the skin around it bulges. For an animal with thick fur this keeps warm air in and makes it look bigger. We have inherited the reflex but lost the fur.',
    steps: [
      { title: 'A warm day', text: 'Hairs do not grow straight out of the skin. They lie at a slant. A small muscle runs from the root of each hair to the outer skin. At 24 degrees it is slack.', view: 'muscle', set: { mode: 'cold', temp: 24, coat: 'human' }, memos: [{ at: 'erector', title: 'Hair muscle', text: 'A few millimetres long. You cannot move it at will.' }] },
      { title: 'It gets cold', text: 'Cold air reaches the skin. Without asking you, the brain sends a signal along the nerves, and all these muscles tighten at once. They pull the roots over, and the hairs stand up.', set: { temp: 6 }, ease: 3, memos: [{ at: 'erector', title: 'Short and thick', text: 'One end hangs on the root, the other under the skin.' }, { at: 'bump', title: 'The bump', text: 'The skin around the hair is pushed up.' }] },
      { title: 'It hardly helps us', text: 'Standing hairs could hold a layer of still air, which keeps warmth in. But on your arm there are far too few of them. The wind blows between them, and only a few percent of the heat is saved.', view: 'cold', memos: [{ at: 'heat', title: 'Heat gets away', text: 'The red arrows hardly get shorter.' }] },
      { title: 'A cat gains a lot', text: 'The same muscles sit in the skin of a cat. When its dense fur rises, the layer of still air becomes about twice as thick, and the heat loss drops by almost half.', set: { coat: 'cat' }, hold: 12, memos: [{ at: 'air', title: 'Trapped air', text: 'It hardly moves here, and still air is a poor carrier of heat.' }] },
      { title: 'And when you are scared?', text: 'In a fright the body releases adrenaline, and the hair muscles react to that as well. A cat with raised fur looks larger to an enemy. We only get bumps. Music can do it too, and nobody fully knows why.', view: 'cold', set: { temp: 24 }, act: 'scare', speed: 0.6, hold: 11, memos: [{ at: 'air', title: 'It is warm now', text: 'The hairs still rise: the signal comes from the nerves, not from the skin.' }] },
      { title: 'A leftover from our ancestors', text: 'Our distant ancestors had fur. Over a very long time the hairs became short and thin, but the muscles and nerves stayed. They may still be of use: in mice they help to start the growth of new hair.', set: { coat: 'human', temp: 6 }, memos: [{ at: 'bump', text: 'A reflex that has outlived its fur.' }] },
    ],
    sources: [
      { title: 'Cell Types Promoting Goosebumps Form a Niche to Regulate Hair Follicle Stem Cells', by: 'Y. Shwartz et al.', year: 2020, url: 'https://doi.org/10.1016/j.cell.2020.06.031' },
      { title: 'Physiological correlates and emotional specificity of human piloerection', by: 'M. Benedek, C. Kaernbach', year: 2011, url: 'https://doi.org/10.1016/j.biopsycho.2010.12.012' },
      { title: 'Anatomy and Physiology 2e, ch. 5.2: Accessory Structures of the Skin', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/5-2-accessory-structures-of-the-skin' },
    ],
  },
];
