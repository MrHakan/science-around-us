export default [
  {
    slug: 'how-does-an-x-ray-show-your-bones',
    q: 'How does an X-ray show your bones?',
    path: ['medical-imaging', 'skeleton', 'photons'],
    answer: 'X-rays are light with so much energy that they pass through flesh. Bone holds calcium, which catches many more of them. Behind the body, bones therefore leave a shadow. The picture is this shadow, with dark and bright swapped.',
    steps: [
      { title: 'A lamp for shadows', text: 'The tube at the top sends out X-rays, drawn as yellow lines. They go through the knee and land on a flat detector, much like light from a torch throws the shadow of your hand on a wall.', view: 'home', set: { mode: 'xray', part: 'knee', kev: 60, dose: 4000 }, act: 'shoot', memos: [{ at: 'source', title: 'X-ray tube', text: 'It is switched on for less than a tenth of a second.' }, { at: 'plate', title: 'Detector', text: 'It counts the rays that arrive.' }] },
      { title: 'Some rays get caught', text: 'Each ray either passes or is swallowed by an atom, orange flash. Calcium atoms in bone are heavier than those in water, and they catch far more. So fewer rays arrive behind bone.', view: 'limb', memos: [{ at: 'limbNote', title: 'Bone', text: 'Per centimetre it takes out almost three times as many rays of this kind.' }] },
      { title: 'Read the shadow', text: 'Bright means that few rays arrived. You see the thigh bone, the shin bone and the kneecap. Where bones lie on top of each other, it is brightest: a shadow has no depth.', view: 'film', act: 'shoot', memos: [{ at: 'shadowSpot', title: 'Thick bone', text: 'The brighter the dot, the more bone was in the way.' }] },
      { title: 'Which rays are best?', text: 'Rays of high energy fly through everything, and the picture turns flat. Rays of low energy show bone clearly, but most of them stay in the body. Doctors choose something in between.', set: { kev: 140 }, ease: 4, hold: 12, memos: [{ at: 'shadowSpot', title: 'Little contrast', text: 'Bone and flesh now look more alike.' }] },
      { title: 'As few rays as possible', text: 'A swallowed ray can damage a cell, so nobody uses more than needed. With too few rays the picture gets grainy. A knee picture needs about as much radiation as you get from nature in a few hours.', set: { kev: 60, dose: 60 }, ease: 3, hold: 12, memos: [{ at: 'shadowSpot', title: 'Grain', text: 'Here only 60 rays were sent for each dot.' }] },
      { title: 'Shadows from all sides', text: 'One shadow cannot tell what lies in front and what behind. A CT scanner therefore turns the tube around the body and takes a shadow from every side, more than a hundred in one turn.', view: 'ct', set: { mode: 'ct', turns: 120, sharp: true }, act: 'scan', memos: [{ at: 'gantry', title: 'Tube on the ring', text: 'Its detectors sit on the opposite side and turn with it.' }] },
      { title: 'A slice appears', text: 'A computer spreads each shadow back across the body and adds them all up. Out of the stripes come ribs, spine and heart, and a small bright spot in one lung.', view: 'slice', act: 'scan', hold: 13, memos: [{ at: 'ghost', title: 'Computed, not photographed', text: 'Nobody has cut the body or looked at it from this side.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 30.4: X Rays: Atomic Origins and Applications', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/30-4-x-rays-atomic-origins-and-applications' },
      { title: 'Tables of X-Ray Mass Attenuation Coefficients and Mass Energy-Absorption Coefficients', by: 'J. H. Hubbell, S. M. Seltzer', year: 1995, url: 'https://doi.org/10.18434/T4D01F' },
      { title: 'Recent Development in X-Ray Imaging Technology: Future and Challenges', by: 'X. Ou et al.', year: 2021, url: 'https://doi.org/10.34133/2021/9892152' },
    ],
  },
  {
    slug: 'how-does-an-mri-look-inside-you',
    q: 'How can an MRI look inside you without any rays that harm?',
    path: ['medical-imaging', 'magnetism', 'water'],
    answer: 'An MRI uses a strong magnet and radio waves, like those of a radio station. Hydrogen nuclei in your body are tiny magnets. A radio push tips them, and as they turn they send a radio signal back. How fast it fades differs from tissue to tissue, and this makes the picture.',
    steps: [
      { title: 'Millions of tiny magnets', text: 'You are mostly water, and water holds hydrogen. Each hydrogen nucleus acts like a tiny magnet. Without a field they point anywhere, and their effects cancel.', view: 'mri', set: { mode: 'mri', field: false, te: 100, tr: 4000 }, act: 'again', memos: [{ at: 'spin', title: 'Hydrogen nuclei', text: 'A pinch of tissue, enormously enlarged.' }] },
      { title: 'A magnet brings order', text: 'The coil in the tube is a magnet, thirty thousand times stronger than the Earth’s field. In it the nuclei line up. Really only a few in a million do so, but a body has more than enough of them.', set: { field: true }, memos: [{ at: 'magnetSpot', title: 'Coil', text: 'Its wire is kept at minus 269 degrees, so that current flows without loss.' }] },
      { title: 'A push by radio', text: 'A short radio wave with just the right rhythm tips them all over. Now they turn together like spinning tops, sixty-four million times a second. This sends out a radio wave of its own.', view: 'spins', act: 'push', speed: 0.75, hold: 9, memos: [{ at: 'together', title: 'All together', text: 'As long as they turn in step, the signal is strong.' }] },
      { title: 'They fall out of step', text: 'Each nucleus feels its neighbours a little differently. Some get ahead, some fall behind, and the signal fades. In free water this takes seconds, in dense tissue less than a tenth of a second.', act: 'push', hold: 11, memos: [{ at: 'spin', title: 'No longer together', text: 'Follow the curve below as it dies away.' }] },
      { title: 'The waiting time makes the picture', text: 'Listen late, and only fluid still sends a signal: it glows white in the middle of this brain. Swellings hold much water, so doctors find them in this way.', view: 'head', set: { te: 160, tr: 5000 }, hold: 11, memos: [{ at: 'fluidSpot', title: 'Fluid', text: 'Chambers in the middle of the brain, filled with clear water.' }] },
      { title: 'Listen early instead', text: 'Now the machine pushes again before the fluid has recovered. Fluid turns black, and the inner white part of the brain is brightest. The same head, no cut, no harmful ray, and a different question answered.', set: { te: 10, tr: 400 }, ease: 4, hold: 12, memos: [{ at: 'brainNote', title: 'Inner and outer brain', text: 'Cables inside, thinking cells in the rim.' }] },
    ],
    sources: [
      { title: 'Magnetic Resonance Imaging: Principles and Techniques: Lessons for Clinicians', by: 'V. P. B. Grover et al.', year: 2015, url: 'https://doi.org/10.1016/j.jceh.2015.08.001' },
      { title: 'The principles and evolution of magnetic resonance imaging', by: 'M. Lakrimi et al.', year: 2011, url: 'https://doi.org/10.1088/1742-6596/286/1/012016' },
    ],
  },
  {
    slug: 'how-does-ultrasound-show-a-baby',
    q: 'How does ultrasound show a baby before birth?',
    path: ['medical-imaging', 'sound', 'embryo'],
    answer: 'A probe sends clicks of sound into the belly, far too high for our ears. At every border, for example between water and skull, a part of the sound bounces back. The time it takes tells the depth. Thousands of echoes a second make a moving picture.',
    steps: [
      { title: 'A click and its echo', text: 'The probe on the belly sends a click of sound downwards, blue. Wherever one tissue meets another, a little of it returns, red. The probe listens for these echoes.', view: 'womb', set: { mode: 'echo', mhz: 4, gel: true }, memos: [{ at: 'probe', title: 'Speaker and ear in one', text: 'A crystal that moves when current flows, and gives current when sound moves it.' }, { at: 'baby', text: 'About as long as a banana at this age.' }] },
      { title: 'Time tells the depth', text: 'Sound travels 1540 metres a second in the body. An echo from six centimetres deep is back after 78 millionths of a second. The computer draws a bright dot at that depth, line after line.', view: 'echo', hold: 12, memos: [{ at: 'image', title: 'The picture', text: 'Each line comes from one direction of the probe.' }] },
      { title: 'What you see on the screen', text: 'The skull is a bright ring, because bone throws back a lot. The water around the child is black: nothing in it changes, so nothing returns. Doctors measure the head to know the age.', view: 'screen', memos: [{ at: 'skullEcho', title: 'Skull', text: 'Bright where the sound hits it straight on.' }] },
      { title: 'Why the cold gel?', text: 'Without gel, a thin layer of air stays under the probe. Sound cannot get from air into the body: 99.9 percent of it bounces off. The screen stays dark.', view: 'echo', set: { gel: false }, hold: 11, memos: [{ at: 'gelSpot', title: 'Air here', text: 'Gel lets the sound pass, because it is like water.' }] },
      { title: 'High or low?', text: 'High sound shows finer detail, but the body swallows it faster. At 11 million hertz the lower half of the picture sinks into darkness. For a child deep inside, doctors take 3 to 5 million.', view: 'screen', set: { gel: true, mhz: 11 }, ease: 4, hold: 12, memos: [{ at: 'image', title: 'Too deep', text: 'Little of the sound comes back from here.' }] },
      { title: 'Only sound', text: 'Ultrasound does not break molecules as X-rays can. In fifty years of use no harm to children has been proven. Still, doctors keep the scans short and use them for a reason, since strong sound can warm tissue.', view: 'womb', set: { mhz: 4 }, memos: [{ at: 'baby', title: 'It hears nothing', text: 'The pitch is about 200 times too high.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 17.7: Ultrasound', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/17-7-ultrasound' },
      { title: 'Obstetric ultrasound: where are we and where are we going?', by: 'J. S. Abramowicz', year: 2020, url: 'https://doi.org/10.14366/usg.20088' },
      { title: 'Safety of ultrasonography in pregnancy: WHO systematic review of the literature and meta-analysis', by: 'M. R. Torloni et al.', year: 2009, url: 'https://doi.org/10.1002/uog.6328' },
    ],
  },
];
