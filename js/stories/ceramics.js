export default [
  {
    slug: 'why-does-clay-turn-to-stone-in-the-fire',
    q: 'Why does clay turn to stone in the fire?',
    path: ['ceramics', 'crystals', 'soil'],
    answer: 'Clay is made of tiny plates with water in between, so it is soft. Heat drives out this water first. Above about 450 degrees water also leaves that was built into the plates themselves. From then on they can never become clay again. In greater heat the plates weld together, and a little melt glues them like glass.',
    steps: [
      { title: 'Wet clay', text: 'On the right we look into the clay, enlarged many thousand times. It consists of flat little plates. A film of water lies between them, and so they slide over one another. That is why you can shape clay, and it keeps the shape.', view: 'clay', set: { mode: 'fire', temp: 20 }, hold: 14, memos: [{ at: 'plates', title: 'Plates that slide', text: 'The blue dots are water between them.' }] },
      { title: 'Drying', text: 'At 120 degrees the water between the plates has gone. They move closer, and the bowl shrinks by about 6 percent. It looks solid, but it is not yet. Put it into water, and the plates slide apart again: mud.', view: 'fire', set: { temp: 120 }, ease: 9, hold: 14, memos: [{ at: 'bowl', title: 'Dry, not fired', text: 'This step can still be undone.' }] },
      { title: 'No way back', text: 'Between about 450 and 600 degrees something new happens. Water that was built into the crystals breaks loose and escapes. The plates are now a different substance. Even years in water do not turn it back into clay.', view: 'clay', set: { temp: 620 }, ease: 9, hold: 15, memos: [{ at: 'plates', title: 'A new substance', text: 'The small pale dots were water in the crystal.' }] },
      { title: 'Welded together', text: 'At 950 degrees the plates have grown together where they touch. This is earthenware, such as a flowerpot. It is hard, but full of fine pores, so it soaks up water. The iron in the clay often colours it red.', view: 'fire', set: { temp: 950 }, ease: 7, hold: 14, memos: [{ at: 'pores', title: 'Still open', text: 'More than a third of it is empty space.' }] },
      { title: 'A little glass', text: 'Above 1,000 degrees part of the clay melts. The melt creeps into the pores and hardens to glass when it cools. New needle-shaped crystals grow in it. The bowl shrinks once more, and now it is watertight: stoneware. Porcelain is made in a similar way from very pure clay.', view: 'clay', set: { temp: 1270 }, ease: 8, hold: 16, memos: [{ at: 'pores', title: 'Filled up', text: 'Melt has closed the gaps.' }] },
    ],
    sources: [
      { title: 'Firing Clay: The Lowdown on the Ceramic Firing Process', by: 'L. Bloomfield, Ceramic Arts Network', url: 'https://ceramicartsnetwork.org/daily/article/Firing-Clay-The-Lowdown-on-the-Ceramic-Firing-Process' },
      { title: 'Early pottery at 20,000 years ago in Xianrendong Cave, China', by: 'X. Wu et al.', year: 2012, url: 'https://doi.org/10.1126/science.1218643' },
    ],
  },
  {
    slug: 'how-does-sand-become-a-window-pane',
    q: 'How does sand become a window pane?',
    path: ['ceramics', 'materials', 'phase-changes'],
    answer: 'Sand is melted together with soda and lime at about 1,500 degrees. The melt flows onto a bath of liquid tin and floats on it. There it spreads out perfectly flat and stiffens while it cools. It goes so fast that the atoms find no order. Such a stiff disorder is called glass.',
    steps: [
      { title: 'Sand is crystal', text: 'Quartz sand consists of silicon and oxygen. On the board we see a flat picture of it: blue silicon, red oxygen, everything in regular rings. To break this order you would have to heat pure sand to about 1,700 degrees. That is hard for any furnace.', view: 'net', set: { mode: 'glass', soda: 0, heat: 1500 }, act: 'pour', hold: 15, memos: [{ at: 'ring', title: 'In rank and file', text: 'Rings of six, one like the other.' }] },
      { title: 'Soda helps', text: 'With soda in the mixture 1,500 degrees are enough. The sodium from the soda, drawn violet, pushes into the net and cuts some of its links. Lime is added as well, or the glass would dissolve in water. Broken old glass helps too, it melts more easily.', view: 'glass', set: { soda: 14 }, act: 'pour', speed: 0.7, hold: 15, memos: [{ at: 'sodium', title: 'Links are cut', text: 'So the net melts sooner.' }] },
      { title: 'Floating on tin', text: 'The melt runs onto a bath of liquid tin at about 1,100 degrees. Glass is lighter than tin and floats. A liquid surface is as flat as a mirror, and so both sides of the glass become smooth, without any grinding.', view: 'bath', act: 'pour', hold: 16, memos: [{ at: 'ribbon', title: 'It spreads by itself', text: 'Weight pulls it flat, like honey on a plate.' }] },
      { title: 'Stiff, not frozen', text: 'At about 600 degrees the glass is stiff enough for the rollers. The tin is still liquid, it freezes only at 232. In the glass the atoms wanted to line up, but the melt grew thick too quickly. They stopped where they were: rings of five, six and seven, all mixed.', view: 'net', hold: 16, memos: [{ at: 'ring', title: 'Order lost', text: 'A solid without a pattern.' }] },
      { title: 'Cool slowly', text: 'At the end the ribbon travels through a long cooling tunnel. If glass cools too fast, its outside and inside pull at each other, and it cracks easily. Then it is cut. This method was invented in England in the 1950s, and nearly all window glass is made this way.', view: 'glass', hold: 14, memos: [{ at: 'roll', title: 'An endless ribbon', text: 'It runs day and night for years.' }] },
    ],
    sources: [
      { title: 'Chemistry of glass', by: 'Pilkington', url: 'https://www.pilkington.com/en-us/united-states-and-canada/knowledge-hub-selection/architectural-and-technical-glass-knowledge-hub/learn-about-glass-technology/chemistry-of-glass' },
      { title: 'Float glass process: an overview', by: 'ScienceDirect Topics', url: 'https://www.sciencedirect.com/topics/engineering/float-glass-process' },
    ],
  },
  {
    slug: 'why-does-concrete-harden-under-water',
    q: 'Why does concrete harden even under water?',
    path: ['ceramics', 'reactions', 'water'],
    answer: 'Because it does not dry, it reacts. The cement in it takes up water and forms new crystals. They grow like fine hairs out of every grain and mat together. For that the cement needs water, and under water there is always enough. In dry air it may even stop hardening too early.',
    steps: [
      { title: 'A grey mud', text: 'Concrete is sand and gravel with cement and water. On the right we look into the paste: grey grains of cement, with water all round. After an hour hardly anything has happened. You can still pour it into any shape.', view: 'cement', set: { mode: 'cement', place: 'water', time: 0, ratio: 0.5 }, hold: 14, memos: [{ at: 'grain', title: 'Burnt stone', text: 'Cement is limestone and clay, burnt and ground.' }] },
      { title: 'Hairs on the grains', text: 'After some hours the grains begin to grow fur. Their surface dissolves in the water and comes back out as new, tiny crystals that contain water. The reaction gives off heat. A thick wall of concrete gets quite warm inside.', view: 'grains', set: { time: 38 }, ease: 6, hold: 15, memos: [{ at: 'hairs', title: 'Water becomes stone', text: 'It is built into the crystals.' }] },
      { title: 'Matted together', text: 'After a week the hairs from neighbouring grains have grown into each other. They also hold on to sand and gravel. The mud has become stone. In 28 days it has most of its strength, but it goes on gaining for months.', view: 'cement', set: { time: 57 }, ease: 6, hold: 15, memos: [{ at: 'felt', title: 'Like felt', text: 'Thousands of fine crystals hook together.' }] },
      { title: 'Too dry', text: 'The same block in hot, dry air. The water evaporates before the cement is done. The crystals stop growing, and the block stays weak. That is why builders keep fresh concrete wet or covered in summer.', view: 'cement', set: { place: 'dry', time: 72 }, ease: 5, hold: 15, memos: [{ at: 'block', title: 'Dry, but not strong', text: 'In this lab it reaches less than a fifth.' }] },
      { title: 'Stone for 2,000 years', text: 'The Romans built like this, with burnt lime and volcanic ash instead of our cement. For harbours they mixed it with sea water. Some of their buildings still stand. New crystals of lime have grown in cracks and pores there and closed them.', view: 'grains', set: { place: 'water', time: 100 }, ease: 5, hold: 15, memos: [{ at: 'felt', title: 'After a year', text: 'Hardly any gap is left between the grains.' }] },
    ],
    sources: [
      { title: 'Concrete: Scientific Principles', by: 'University of Illinois, Materials Science and Technology Teacher’s Workshop', url: 'https://matse1.matse.illinois.edu/concrete/prin.html' },
      { title: 'Hydration of Portland Cement', by: 'Pennsylvania State University', url: 'https://www.engr.psu.edu/ce/courses/ce584/concrete/library/construction/curing/Hydration.htm' },
      { title: 'Mineralized carbonates contribute to the millennial durability of Roman concrete', by: 'X. Zhu et al.', year: 2026, url: 'https://doi.org/10.1126/sciadv.aeb0754' },
    ],
  },
];
