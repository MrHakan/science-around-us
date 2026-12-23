export default [
  {
    slug: 'how-does-a-cut-stop-bleeding',
    q: 'How does a cut stop bleeding?',
    path: ['blood', 'skin', 'enzymes'],
    answer: 'Blood carries its own repair kit. Tiny scraps of cells, the platelets, stick to the torn edge and to each other and plug the hole within a minute or two. At the same time proteins in the blood join into long threads called fibrin. They tie the plug together until it holds. Later it dries to a scab.',
    steps: [
      { title: 'A cut in the skin', text: 'A knife has gone through the skin and opened a small blood vessel. You see it from the side, cut away. Red cells stream along the vessel, and some escape through the hole and up to the surface.', view: 'home', set: { mode: 'cut', minute: 0.15, plate: 100, factor: true }, memos: [{ at: 'stream', title: 'Blood under pressure', text: 'The heart pushes, so the blood takes every way out.' }, { at: 'rim', text: 'Torn tissue: fibres show that are normally covered.' }] },
      { title: 'Platelets stick to the edge', text: 'The small violet scraps in the stream are platelets. Smooth walls leave them cold. But where they touch torn fibres they grow spikes, hold on and give off substances that call more platelets. So the plug grows faster and faster.', view: 'plug', set: { minute: 1.4 }, ease: 6, hold: 13, memos: [{ at: 'platelet', title: 'Spiky and sticky', text: 'A platelet is only two thousandths of a millimetre wide.' }] },
      { title: 'A net to hold it', text: 'A plug of loose scraps would be washed away. In the liquid of the blood about a dozen proteins now switch each other on, one after the other. The last step makes fibrin, long sticky threads. They lace the plug together and catch red cells.', set: { minute: 3 }, ease: 6, hold: 14, memos: [{ at: 'fibrin', title: 'Fibrin threads', text: 'Each step switches on many copies of the next, so a small start ends in a flood.' }] },
      { title: 'Closed after a few minutes', text: 'The red curve has reached the bottom: nothing leaks any more. In this model one or two millilitres were lost, less than a teaspoon. The net now pulls itself tight, dries on top and becomes a scab. Under it new skin grows.', view: 'home', set: { minute: 6 }, ease: 5, memos: [{ at: 'pool', title: 'Less than it looks', text: 'A few drops spread out can look like a lot of blood.' }] },
      { title: 'If one protein is missing', text: 'In people with haemophilia one of the clotting proteins is missing. The platelets do their work, but there is hardly any net. The plug stays loose, tears again and goes on leaking. Today the missing protein can be given as a medicine.', view: 'plug', set: { factor: false, minute: 7 }, ease: 5, hold: 13, memos: [{ at: 'platelet', title: 'A plug without a net', text: 'It trembles in the stream and never quite closes.' }] },
      { title: 'And why not all the time?', text: 'A clot in the wrong place blocks a vessel. In the heart or in the brain that is deadly. So the smooth wall of a healthy vessel keeps the platelets away, and other proteins dissolve fibrin again. Clotting is always a balance.', view: 'home', set: { factor: true, minute: 10 }, ease: 2, memos: [{ at: 'stream', title: 'Still flowing', text: 'The plug fills the hole, not the vessel.' }] },
    ],
    sources: [
      { title: 'Anatomy and Physiology 2e, ch. 18.5: Hemostasis', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/18-5-hemostasis' },
      { title: 'Platelet secretion: From haemostasis to wound healing and beyond', by: 'E. M. Golebiewska, A. W. Poole', year: 2015, url: 'https://doi.org/10.1016/j.blre.2014.10.003' },
      { title: 'Mechanisms of Thrombus Formation', by: 'B. Furie, B. C. Furie', year: 2008, url: 'https://doi.org/10.1056/NEJMra0801082' },
    ],
  },
  {
    slug: 'why-can-the-wrong-blood-kill-you',
    q: 'Why can the wrong blood kill you?',
    path: ['blood', 'immunity', 'inheritance'],
    answer: 'Red blood cells carry marks on their skin, called A and B. Your blood also holds antibodies against the marks that you do not have. If foreign cells with such a mark arrive, the antibodies tie them into clumps and break them open. That can block vessels and damage the kidneys. So hospitals test every bag first.',
    steps: [
      { title: 'Marks on red cells', text: 'A patient of group A is given blood of group A. Look into the round window: darker cells belong to the patient, brighter ones come from the bag. All of them carry the same orange marks. They mix and nothing happens.', view: 'groups', set: { mode: 'groups', donor: 'A', rec: 'A' }, act: 'give', memos: [{ at: 'bag', title: 'Half a litre', text: 'Given by a volunteer in about ten minutes.' }, { at: 'badge', title: 'Mark A', text: 'A short chain of sugars on the skin of the cell.' }] },
      { title: 'Antibodies lie in wait', text: 'The grey Y shapes are antibodies. A patient of group A has antibodies with blue tips. They fit only the mark B. They have nothing to do here. You get them as a baby, because some harmless gut bacteria carry similar marks.', view: 'clump', act: 'give', memos: [{ at: 'antibody', title: 'Many hands', text: 'Drawn as one Y. Most real ones against A and B are five Ys joined in a star.' }] },
      { title: 'The wrong bag', text: 'Now blood of group B flows in. The blue tips grab the blue marks. As each antibody has several arms, it ties one cell to the next. In seconds the foreign cells stick together in clumps.', set: { donor: 'B' }, act: 'give', hold: 13, memos: [{ at: 'clot', title: 'Tied together', text: 'Only the bright cells clump. The patient’s own have no mark B.' }] },
      { title: 'Cells burst', text: 'The antibodies also call other proteins that punch holes into the cells. The red dye spills into the blood, and in the kidneys it harms and clogs the fine tubes. Fever, shock and kidney failure can follow within hours. That is what makes the wrong blood so dangerous.', act: 'give', hold: 24, memos: [{ at: 'clot', title: 'Empty shells', text: 'Pale cells have lost their red dye.' }] },
      { title: 'Group O can help almost anyone', text: 'Cells of group O carry neither mark, so antibodies against A and B find nothing to grab. In an emergency, O without the rhesus factor can be given to nearly everybody. A patient of group O, however, has both kinds of antibodies and can only take O.', set: { donor: 'O', rec: 'B' }, act: 'give', hold: 12, memos: [{ at: 'antibody', title: 'Nothing to grab', text: 'The antibody against A drifts past.' }] },
      { title: 'A test on a small card', text: 'The table shows all sixteen pairs. Before every transfusion a drop is mixed with antibodies: if it clumps, the mark is there. A third mark, the rhesus factor, is tested too. Your group is fixed by the genes you got from your parents.', view: 'groups', set: { donor: 'AB', rec: 'AB' }, act: 'give', memos: [{ at: 'badge', title: 'AB', text: 'Both marks, no antibodies: these patients can take every group.' }] },
    ],
    sources: [
      { title: 'Biological and clinical aspects of ABO blood group system', by: 'E. Hosoi', year: 2008, url: 'https://doi.org/10.2152/jmi.55.174' },
      { title: 'Karl Landsteiner and his major contributions to haematology', by: 'H. P. Schwarz, F. Dorner', year: 2003, url: 'https://doi.org/10.1046/j.1365-2141.2003.04295.x' },
      { title: 'Anatomy and Physiology 2e, ch. 18.6: Blood Typing', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/18-6-blood-typing' },
      { title: 'Clinical profile and outcome of pigment-induced nephropathy', by: 'R. Sakthirajan et al.', year: 2018, url: 'https://doi.org/10.1093/ckj/sfx121' },
      { title: 'What happens on the day', by: 'NHS Blood and Transplant', url: 'https://www.blood.co.uk/the-donation-process/what-happens-on-the-day/' },
    ],
  },
];
