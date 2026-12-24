export default [
  {
    slug: 'why-does-pollen-make-you-sneeze',
    q: 'Why does pollen make you sneeze?',
    path: ['allergies', 'immunity', 'pain'],
    answer: 'Pollen is harmless. In hay fever the immune system has made antibodies against it all the same. These sit on alarm cells in the nose. When pollen lands, the cells empty small bags of histamine, and histamine makes the nose run, itch and sneeze.',
    steps: [
      { title: 'A walk through tall grass', text: 'Grass in flower sends out pollen, and you breathe some in with every breath. Of the 150 grains in a cubic metre of this air, about one every two minutes sticks in your nose.', view: 'home', set: { mode: 'hay', pollen: 150, ige: 'many', pill: false }, act: 'again', hold: 12, memos: [{ at: 'grain', title: 'A grain of pollen', text: 'It only wants to reach another grass flower.' }] },
      { title: 'Alarm cells with antennae', text: 'The magnifier shows the lining of the nose. Under it sit purple alarm cells, full of small bags. On their surface stand Y-shaped antennae, made earlier against exactly this pollen.', view: 'lining', hold: 13, memos: [{ at: 'mast', title: 'Alarm cell', text: 'A mast cell. Everybody has them; not everybody has these antennae.' }] },
      { title: 'Two antennae, one bridge', text: 'Here is one cell, hugely enlarged. A protein from the pollen fits two antennae at once and bridges them. That is the signal. Within seconds the bags move outwards and empty.', view: 'cell', set: { mode: 'cell' }, hold: 14, memos: [{ at: 'arm', title: 'Bridged', text: 'One antenna alone does nothing.' }, { at: 'bags', title: 'Ready-made', text: 'The histamine was packed long before.' }] },
      { title: 'What histamine does', text: 'The orange dots drift to the blood vessel and dock there. The vessel widens and lets fluid through, so the lining swells and runs. Other dots reach nerve endings: that is the itch and the sneeze.', view: 'vessel', hold: 14, memos: [{ at: 'dock', title: 'Docks', text: 'Each one that is taken makes the vessel leak a little more.' }] },
      { title: 'A tablet takes the docks', text: 'An antihistamine does not stop the alarm. It sits in the docks before the histamine gets there. The dots still arrive, but most of them find no place, and the sneezing dies down.', view: 'vessel', set: { pill: true }, hold: 14, memos: [{ at: 'dock', title: 'Taken', text: 'Blue: blocked by the tablet.' }] },
      { title: 'And hours later', text: 'The first alarm also calls other white cells to the nose. They arrive hours afterwards and make the nose block up in the evening, long after the walk. Tablets help less against this second wave.', view: 'home', set: { mode: 'hay', pill: false }, hold: 14, memos: [{ at: 'wall', title: 'Swollen', text: 'The dashed line in the chart is highest after about four hours.' }] },
    ],
    sources: [
      { title: 'Allergic Rhinitis: A Clinical and Pathophysiological Overview', by: 'S. M. Nur Husna et al.', year: 2022, url: 'https://doi.org/10.3389/fmed.2022.874114' },
      { title: 'Allergic rhinitis', by: 'P. Small, P. K. Keith, H. Kim', year: 2018, url: 'https://doi.org/10.1186/s13223-018-0280-7' },
      { title: 'Antihistaminic, anti-inflammatory, and antiallergic properties of the nonsedating second-generation antihistamine desloratadine: a review of the evidence', by: 'G. W. Canonica, M. Blaiss', year: 2011, url: 'https://doi.org/10.1097/WOX.0b013e3182093e19' },
    ],
  },
  {
    slug: 'why-can-a-peanut-be-dangerous',
    q: 'Why can a peanut be dangerous for some people?',
    path: ['allergies', 'blood', 'immunity'],
    answer: 'For about one person in fifty, the immune system treats peanut protein as an enemy. Eaten peanut reaches the blood and sets off alarm cells all over the body at once. Vessels everywhere leak, blood pressure falls and the airways tighten. Adrenaline turns this round within minutes.',
    steps: [
      { title: 'A biscuit with peanuts', text: 'A biscuit, one bite, about 120 milligrams of peanut protein: half a peanut. For almost everybody that is food. Here it is not.', view: 'table', set: { mode: 'peanut', dose: 120, shot: false }, act: 'bite', hold: 11, memos: [{ at: 'gut', title: 'Into the blood', text: 'Whole protein pieces cross the lining of the gut.' }] },
      { title: 'The whole body at once', text: 'The hay fever cells sat in the nose. Now the alarm cells of the skin, the gut and the vessels fire together. Red weals come up on the skin, lips and eyelids swell.', view: 'face', hold: 13, memos: [{ at: 'face', title: 'Swelling', text: 'The same leaking vessels as in the nose, but everywhere.' }] },
      { title: 'Blood pressure falls', text: 'That is the real danger. When vessels all over the body widen and leak, the blood no longer fills them. The curve drops below the line. Little blood reaches the brain, and the person feels faint.', view: 'table', hold: 14, memos: [{ at: 'heart', title: 'Not enough pressure', text: 'The heart beats fast, and still too little arrives.' }] },
      { title: 'The pen into the thigh', text: 'Adrenaline is the body’s own emergency signal. The pen drives a short needle into the thigh muscle. The vessels tighten again, the airways open, and within a few minutes the pressure is back.', view: 'pen', set: { shot: true }, hold: 15, memos: [{ at: 'thigh', title: 'Into the muscle', text: 'Through clothes if need be. Then call an ambulance.' }] },
      { title: 'A crumb may be enough', text: 'Back to the start, now with five milligrams, a crumb. That is enough here for an itchy mouth and a rash, and for some people for much more. This is why labels warn of traces.', view: 'table', set: { dose: 5, shot: false }, act: 'bite', hold: 13, memos: [{ at: 'gut', title: 'Hardly anything', text: 'The smallest amount that sets a reaction off differs from person to person.' }] },
      { title: 'Why some people and not others', text: 'A sore, dry skin in the first year of life, with peanut dust in the house, seems to teach the body wrongly. Giving babies peanut as food early, on the other hand, makes the allergy much less likely. Never try this alone: ask a doctor.', view: 'table', set: { dose: 120 }, act: 'again', hold: 15, memos: [{ at: 'face', title: 'Not a fault of the parents', text: 'The genes of the skin play a part too.' }] },
    ],
    sources: [
      { title: 'The global burden of illness of peanut allergy: A comprehensive literature review', by: 'J. A. Lieberman et al.', year: 2021, url: 'https://doi.org/10.1111/all.14666' },
      { title: 'Epinephrine: the drug of choice for anaphylaxis — a statement of the World Allergy Organization', by: 'S. F. Kemp et al.', year: 2008, url: 'https://doi.org/10.1097/wox.0b013e31817c9338' },
      { title: 'Atopic dermatitis increases the effect of exposure to peanut antigen in dust on peanut sensitization and likely peanut allergy', by: 'H. A. Brough et al.', year: 2015, url: 'https://doi.org/10.1016/j.jaci.2014.10.007' },
      { title: 'Primary prevention of food allergy: beyond early introduction', by: 'E. S. Chan et al.', year: 2024, url: 'https://doi.org/10.1186/s13223-024-00924-5' },
    ],
  },
  {
    slug: 'why-does-the-first-spring-not-make-you-sneeze',
    q: 'Why does an allergy start only after years of meeting a thing?',
    path: ['allergies', 'immunity', 'microbes'],
    answer: 'The first meeting makes no symptoms. It only teaches part of the immune system to build antibodies against that harmless thing, and these then sit on the alarm cells. Only when the same pollen or food comes again do the cells have something to fire at.',
    steps: [
      { title: 'The first spring', text: 'A child walks through the same grass. There are no antennae on the alarm cells yet. The pollen lands, is cleared away, and nothing happens at all.', view: 'lining', set: { mode: 'hay', pollen: 200, ige: 'none', pill: false }, act: 'again', hold: 12, memos: [{ at: 'mast', title: 'Bare cells', text: 'Full of histamine, but with nothing to set them off.' }] },
      { title: 'A wrong lesson', text: 'In some people the immune system treats the pollen as an enemy. It orders antibodies of the kind called IgE, and the first antennae appear on the alarm cells. A few of them give a tickle at most.', view: 'cell', set: { mode: 'cell', ige: 'few' }, hold: 14, memos: [{ at: 'arm', title: 'IgE', text: 'Made against a thing that does no harm.' }] },
      { title: 'The next spring', text: 'More springs, more antennae. Now the pollen finds plenty of them, bridges them, and the bags empty. The nose runs and the eyes itch. Nothing about the pollen has changed. The body has.', view: 'cell', set: { ige: 'many' }, hold: 13, memos: [{ at: 'cell', title: 'Now it fires', text: 'More antennae mean a stronger answer.' }] },
      { title: 'How far it goes', text: 'Set the antennae to “a few” and the symptoms are mild. Many people are in between: they have the antibodies in the blood but hardly notice them. A test alone is not an allergy.', view: 'home', set: { mode: 'hay', ige: 'few' }, hold: 13, memos: [{ at: 'sneeze', title: 'A little', text: 'Only part of those who test positive have real symptoms.' }] },
      { title: 'Why some people and not others', text: 'Allergies run in families, but they have also become more common in cities in a few decades, which genes alone cannot explain. Children on farms, with animals and dust, get fewer of them. Nobody has the whole answer yet.', view: 'home', set: { ige: 'many' }, hold: 14, memos: [{ at: 'cloud', title: 'Still open', text: 'Germs, dust and food in the first years all seem to matter.' }] },
    ],
    sources: [
      { title: 'Allergic Rhinitis: A Clinical and Pathophysiological Overview', by: 'S. M. Nur Husna et al.', year: 2022, url: 'https://doi.org/10.3389/fmed.2022.874114' },
      { title: 'Overview on the pathomechanisms of allergic rhinitis', by: 'R. Pawankar et al.', year: 2011, url: 'https://doi.org/10.5415/apallergy.2011.1.3.157' },
      { title: 'The atopic march: progression from atopic dermatitis to allergic rhinitis and asthma', by: 'T. Zheng et al.', year: 2011, url: 'https://doi.org/10.4168/aair.2011.3.2.67' },
    ],
  },
];
