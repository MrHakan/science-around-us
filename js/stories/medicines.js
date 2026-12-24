export default [
  {
    slug: 'why-does-a-painkiller-say-every-eight-hours',
    q: 'Why does a painkiller say “every eight hours”?',
    path: ['medicines', 'kidneys', 'pain'],
    answer: 'A tablet does not stay in you. The liver takes it apart and the kidneys wash it out, and the amount left halves again and again. The interval is chosen so that the level stays in the band where the drug helps without getting too high.',
    steps: [
      { title: 'Swallow and wait', text: 'The tablet holds 400 milligrams. It falls apart in the stomach, but almost nothing crosses there. Only in the gut below does the drug go into the blood, over the next hour or so.', view: 'gut', set: { mode: 'blood', dose: 400, every: 8, half: 2, hour: 0.6 }, ease: 0, hold: 12, memos: [{ at: 'stomach', title: 'The stomach', text: 'A tablet needs some minutes to fall apart here.' }] },
      { title: 'Everywhere, not just where it hurts', text: 'From the gut the blood carries the drug through the whole body within minutes. Nothing steers it to the sore place. The green band in the chart is the level at which it helps.', view: 'body', set: { hour: 1.5 }, ease: 2, hold: 12, memos: [{ at: 'blood', title: 'Spread out', text: 'About 400 milligrams in roughly ten litres: 40 milligrams in each litre.' }] },
      { title: 'And out again', text: 'The liver takes the drug apart and the kidneys wash the pieces out. In each two hours half of what is left disappears. That time is called the half-life.', view: 'liver', set: { hour: 6 }, ease: 4, hold: 13, memos: [{ at: 'liver', title: 'The liver', text: 'It changes the drug into pieces that the kidneys can get rid of.' }] },
      { title: 'A whole day of tablets', text: 'One tablet every eight hours. Each one lifts the level, and between them it sinks. With this half-life the drug is nearly gone before the next tablet, so the pain comes back towards the end.', view: 'home', set: { hour: 26 }, ease: 7, hold: 15, memos: [{ at: 'blood', title: 'Up and down', text: 'The dots under the curve mark the tablets.' }] },
      { title: 'Closer together, steadier', text: 'Every four hours instead: the level never falls so far, and the gaps go away. But it also climbs higher, and the highest points come near the amount that does harm. That is why the packet names both the interval and the most you may take in a day.', view: 'home', set: { every: 4, hour: 30 }, ease: 4, hold: 15, memos: [{ at: 'blood', title: 'Higher as well', text: 'Twice the tablets mean about twice as much in the blood.' }] },
      { title: 'A long-lasting drug', text: 'Now a drug with a half-life of ten hours, taken every eight. Each dose arrives before the one before has gone. The level climbs for days until as much leaves as arrives. This is why some medicines take a week to work.', view: 'home', set: { every: 8, half: 10, hour: 44 }, ease: 6, hold: 15, memos: [{ at: 'blood', title: 'Piling up', text: 'The dashed curve shows where it is heading.' }] },
    ],
    sources: [
      { title: 'Pharmacokinetics and Bioavailability of a Fixed-Dose Combination of Ibuprofen and Paracetamol after Intravenous and Oral Administration', by: 'H. C. Atkinson et al.', year: 2015, url: 'https://doi.org/10.1007/s40261-015-0320-8' },
      { title: 'Effects of food on pharmacokinetics of immediate release oral formulations of aspirin, dipyrone, paracetamol and NSAIDs: a systematic review', by: 'R. A. Moore et al.', year: 2015, url: 'https://doi.org/10.1111/bcp.12628' },
    ],
  },
  {
    slug: 'how-does-a-painkiller-find-the-pain',
    q: 'How does a painkiller know where it hurts?',
    path: ['medicines', 'pain', 'enzymes'],
    answer: 'It does not. The drug goes everywhere in the body. But it blocks an enzyme that is busy only where tissue is hurt. In a healthy knee there is little for it to stop, so you notice nothing there. The effect appears where the alarm is being made.',
    steps: [
      { title: 'A knock on the knee', text: 'The knee is bruised. Hurt cells switch on an enzyme that makes small messengers. These make the nerve endings touchy, and that is a good part of the throbbing.', view: 'knee', set: { mode: 'pain', place: 'sore', pill: false }, hold: 12, memos: [{ at: 'sore', title: 'The sore place', text: 'Swollen, warm and tender.' }] },
      { title: 'The enzyme at work', text: 'Under the magnifier, one of those enzymes. A tunnel leads into it. The stuff it works on goes in, and a messenger of pain comes out. Here it is making about nine a second.', view: 'enzyme', hold: 13, memos: [{ at: 'cox', title: 'The enzyme', text: 'Called cyclooxygenase, COX for short.' }] },
      { title: 'The drug plugs the tunnel', text: 'The painkiller arrives with the blood, in every corner of the body. Its molecule fits the tunnel and sits in it. The enzyme can no longer reach its work, and the messengers become rare.', view: 'enzyme', set: { pill: true }, hold: 14, memos: [{ at: 'tunnel', title: 'Plugged', text: 'Ibuprofen and aspirin both do this, in slightly different ways.' }] },
      { title: 'The healthy knee feels nothing', text: 'The same drug, the same blood, but the other knee. Here the enzyme was hardly working, so blocking it changes almost nothing. The drug acts where something is being made, not where it is aimed.', view: 'enzyme', set: { place: 'well' }, hold: 14, memos: [{ at: 'cox', title: 'Quiet', text: 'A little of this enzyme works everywhere, all the time.' }] },
      { title: 'Why it can upset a stomach', text: 'That quiet work matters too. In the stomach the same kind of messengers keep the lining safe. Block them for weeks and the lining can be damaged. Every medicine works in the whole body, not only where you want it.', view: 'knee', set: { place: 'sore' }, hold: 14, memos: [{ at: 'knee', title: 'Both at once', text: 'Pain gone, protection weaker.' }] },
    ],
    sources: [
      { title: 'Variability in the Analgesic Response to Ibuprofen Is Associated With Cyclooxygenase Activation in Inflammatory Pain', by: 'K. N. Theken et al.', year: 2019, url: 'https://doi.org/10.1002/cpt.1446' },
      { title: 'Sensitization of TRPV1 by EP1 and IP reveals peripheral nociceptive mechanism of prostaglandins', by: 'T. Moriyama et al.', year: 2005, url: 'https://doi.org/10.1186/1744-8069-1-3' },
    ],
  },
  {
    slug: 'why-must-some-pills-be-swallowed-whole',
    q: 'Why must some pills be swallowed whole?',
    path: ['medicines', 'digestion'],
    answer: 'Because the tablet is more than the drug. A coat can hold it shut until it is past the stomach acid, and a slow-release tablet lets a whole day’s dose seep out over hours. Crushing either of them throws that away, and a slow-release tablet then gives its whole load at once.',
    steps: [
      { title: 'A plain tablet', text: 'This one has nothing to hold it back. It falls apart in the stomach, and the drug is in the blood within an hour. That is what you want for a headache.', view: 'tablets', set: { mode: 'whole', form: 'plain', crush: false, half: 2, hour: 1.2 }, ease: 0, hold: 12, memos: [{ at: 'pill', title: 'Nothing special', text: 'Powder pressed together, with a little glue and filler.' }] },
      { title: 'A tablet with a coat', text: 'The orange skin does not dissolve in acid. The tablet goes through the stomach shut and opens about an hour and a half later, in the gut. That protects the stomach, or protects the drug from the acid.', view: 'close', set: { form: 'coated', hour: 2.6 }, ease: 2, hold: 14, memos: [{ at: 'coat', title: 'The coat', text: 'Thin, hard and only soluble where it is less acid.' }] },
      { title: 'Crush it and the trick is gone', text: 'Crushed, the coat is in pieces. The drug meets the stomach acid at once. Some drugs are destroyed there; others now sting the stomach, which the coat was meant to prevent.', view: 'close', set: { crush: true, hour: 1.4 }, ease: 2, hold: 14, memos: [{ at: 'crushed', title: 'In pieces', text: 'The powder behaves like a plain tablet, or worse.' }] },
      { title: 'A slow tablet holds a day’s dose', text: 'This one is a sponge of plastic with 800 milligrams in it, a whole day’s worth. Whole, it seeps out over many hours, and the level stays in the helpful band.', view: 'close', set: { form: 'slow', crush: false, hour: 7 }, ease: 3, hold: 14, memos: [{ at: 'matrix', title: 'Slow release', text: 'The sponge stays whole and leaves the body later.' }] },
      { title: 'Crushed: the whole load at once', text: 'Now the same tablet in pieces. All 800 milligrams go into the blood within an hour. The peak shoots over the line where the drug does harm. This has killed people, which is why the pharmacist asks.', view: 'close', set: { crush: true, hour: 1.2 }, ease: 2, hold: 15, memos: [{ at: 'crushed', title: 'Everything at once', text: 'A day’s dose, but not a day’s time.' }] },
      { title: 'When swallowing is hard', text: 'Some people cannot swallow a tablet. Then there is usually another way: a liquid, a smaller tablet, a patch. Which tablets may be opened is written down for each drug. Asking takes a minute.', view: 'tablets', set: { form: 'plain', crush: false, hour: 2 }, ease: 2, hold: 13, memos: [{ at: 'spoon', title: 'Not by guesswork', text: 'The pharmacist has a list for exactly this.' }] },
    ],
    sources: [
      { title: 'Crushing tablets or sprinkling capsules: Implications for clinical strategy and study performance based on BE studies of rivaroxaban and deferasirox', by: 'J. Sus et al.', year: 2024, url: 'https://doi.org/10.1111/cts.13752' },
      { title: 'Drug loss while crushing tablets: Comparison of 24 tablet crushing devices', by: 'M. Y. Thong et al.', year: 2018, url: 'https://doi.org/10.1371/journal.pone.0193683' },
      { title: 'Oral Modified Release Multiple-Unit Particulate Systems: Compressed Pellets, Microparticles and Nanoparticles', by: 'N. Al-Hashimi et al.', year: 2018, url: 'https://doi.org/10.3390/pharmaceutics10040176' },
    ],
  },
];
