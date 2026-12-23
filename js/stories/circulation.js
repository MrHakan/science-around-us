export default [
  {
    slug: 'why-does-your-heart-beat-faster-when-you-run',
    q: 'Why does your heart beat faster when you run?',
    path: ['circulation', 'cell-energy', 'homeostasis'],
    answer: 'Running muscles need about ten times as much oxygen as resting ones, and only blood can bring it. So your brain tells the heart to beat faster and squeeze harder. The blood goes round several times as fast, and each drop gives up more of its oxygen.',
    steps: [
      { title: 'At rest', text: 'Your heart sends blood round two loops: to the lungs for oxygen, then to the body to deliver it. At rest it beats about 70 times a minute. All your blood, some five litres, goes round about once a minute.', view: 'home', set: { mode: 'loop', speed: 0, boost: true, fit: false }, hold: 13, memos: [{ at: 'lung', title: 'Loading', text: 'Dark cells pick up oxygen here and turn bright red.' }, { at: 'muscle', title: 'Unloading', text: 'Cells give oxygen to the muscle and turn darker.' }] },
      { title: 'Now run', text: 'Muscles make their energy from food and oxygen. At ten kilometres an hour your body uses about ten times as much oxygen as at rest. The cells leave the muscle far darker, because it takes much more from each one.', view: 'muscle', set: { speed: 10 }, ease: 3, hold: 13, memos: [{ at: 'veinBack', title: 'Nearly emptied', text: 'At rest a cell gives up a quarter of its oxygen. Now it is about three quarters.' }] },
      { title: 'More beats, bigger beats', text: 'On its own that would not be enough, so more blood comes too. The heart goes up to about 170 beats a minute and pushes out more with each one. Nearly 18 litres now go round every minute.', view: 'heart', hold: 12, memos: [{ at: 'heart', title: 'Squeeze', text: 'About half a teacup of blood leaves with every beat.' }] },
      { title: 'What if it could not speed up?', text: 'Here the heart is held at its resting pace while the legs keep running. The blood comes back almost empty and the muscle still goes short. It turns grey here. You would have to stop within a minute or two.', view: 'muscle', set: { boost: false, speed: 12 }, hold: 14, memos: [{ at: 'muscle', title: 'Too little oxygen', text: 'The muscle gets less than a third of what it needs.' }] },
      { title: 'Who gives the order?', text: 'The heart has its own pacemaker, a patch of cells that starts every beat. Nerves from the brain hold it back at rest. When you start to run, the brain lets go of that brake within seconds and then adds an accelerator.', view: 'heart', set: { boost: true, speed: 9 }, hold: 14, memos: [{ at: 'node', title: 'The pacemaker', text: 'Left alone, it would beat about 100 times a minute.' }] },
      { title: 'A trained heart', text: 'Months of training make the heart larger, so each beat moves more blood. At the same running speed it needs fewer beats. That is why many athletes have a resting pulse of 50 or less.', view: 'home', set: { fit: true, speed: 9 }, hold: 12, memos: [{ at: 'heart', title: 'More per beat', text: 'Twice as much blood with every squeeze as an untrained heart at rest.' }] },
    ],
    sources: [
      { title: 'Autonomic neural control of heart rate during dynamic exercise: revisited', by: 'D. W. White, P. B. Raven', year: 2014, url: 'https://doi.org/10.1113/jphysiol.2014.271858' },
      { title: 'Regulation of stroke volume during submaximal and maximal upright exercise in normal man', by: 'M. B. Higginbotham et al.', year: 1986, url: 'https://doi.org/10.1161/01.RES.58.2.281' },
      { title: 'Anatomy and Physiology 2e, section 19.4: Cardiac Physiology', by: 'OpenStax', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology' },
    ],
  },
  {
    slug: 'why-do-veins-look-blue',
    q: 'Blood is red, so why do veins look blue?',
    path: ['circulation', 'light-color', 'vision'],
    answer: 'Because of what skin does with light. Blue light bounces back from the skin before it reaches the vein. Red light goes deeper, and above a vein much of it is swallowed. So that stripe of skin sends back less red than its neighbours, and your brain reads that as blue.',
    steps: [
      { title: 'The blood is dark red', text: 'Here is a block of skin, cut open. The round thing is a vein, about two millimetres wide. The blood inside has given away some oxygen, so it is dark red. It is never blue.', view: 'skin', set: { mode: 'skin', depth: 0.6, light: 'none', card: false }, memos: [{ at: 'vein', title: 'A vein', text: 'Cut open, it is dark red, like the blood in a sample tube.' }] },
      { title: 'Red light goes deep', text: 'Daylight is a mixture of colours. Red light wanders for millimetres through skin, bouncing from fibre to fibre, and much of it comes out again. Where it runs into the vein, the blood swallows a good part.', view: 'paths', set: { light: 'red' }, hold: 14, memos: [{ at: 'photon', title: 'One path of red light', text: 'A black dot marks the place where the light is swallowed.' }] },
      { title: 'Blue light turns back early', text: 'Blue light bounces much sooner and is swallowed much faster. It either returns from the top of the skin or not at all. It hardly ever reaches the vein, so the vein makes no difference to it.', view: 'paths', set: { light: 'blue' }, hold: 12, memos: [{ at: 'photon', title: 'Blue light', text: 'It rarely gets deeper than half a millimetre.' }] },
      { title: 'Look at the skin from above', text: 'The model counts the red, green and blue light coming back at every spot and mixes the skin colour from that. Above the vein about a third of the red is missing, and a bluish stripe appears.', view: 'stripe', set: { light: 'none' }, hold: 13, memos: [{ at: 'stripe', title: 'Less red', text: 'As much blue as beside it, but far less red.' }] },
      { title: 'Now cover the skin beside it', text: 'On its own the stripe is a dull greyish pink. Nothing blue is left. Your brain judges a colour by its surroundings, and next to rosy skin a greyish stripe looks blue.', view: 'stripe', set: { card: true }, hold: 12, memos: [{ at: 'stripe', title: 'The same stripe', text: 'Only the skin around it has been covered.' }] },
      { title: 'Deep veins cannot be seen', text: 'Move the vein three millimetres down. Most red light now turns back before it gets there, and the stripe is gone. Nurses can use infrared light to find such veins, because it goes deeper still.', view: 'skin', set: { card: false, depth: 3, light: 'red' }, ease: 3, hold: 13, memos: [{ at: 'top', text: 'No stripe: the same amount of red comes back everywhere.' }] },
    ],
    sources: [
      { title: 'Elucidating the contribution of Rayleigh scattering to the bluish appearance of veins', by: 'S. R. Van Leeuwen, G. V. G. Baranoski', year: 2018, url: 'https://doi.org/10.1117/1.JBO.23.2.025001' },
      { title: 'The Role of Subtractive Color Mixing in the Perception of Blue Nevi and Veins—Beyond the Tyndall Effect', by: 'M. L. Shive et al.', year: 2016, url: 'https://doi.org/10.1001/jamadermatol.2016.2201' },
      { title: 'Optical properties of human skin', by: 'T. Lister et al.', year: 2012, url: 'https://doi.org/10.1117/1.JBO.17.9.090901' },
    ],
  },
];
