export default [
  {
    slug: 'why-does-glue-stick-to-one-thing-and-not-another',
    q: 'Why does glue stick to one thing and not to another?',
    path: ['glue', 'surface-tension', 'atoms'],
    answer: 'Glue holds by tiny attractions between molecules, and these reach hardly further than a molecule itself. So it must flow into every valley of a surface before it hardens. It does so only if the surface attracts it strongly. Glass does. A non-stick pan attracts it so weakly that the glue pulls itself together and leaves air underneath.',
    steps: [
      { title: 'A drop on glass', text: 'A drop of glue lies on clean glass. It spreads until it is quite flat. The glass attracts it more strongly than the glue attracts itself. On the right you see the same surface cut open and hugely enlarged, with a plate glued on top.', view: 'wet', set: { mode: 'wet', base: 'glass', grease: false, wait: 2 }, hold: 14, memos: [{ at: 'drop', title: 'Almost flat', text: 'A flat drop is a good sign for a joint.' }] },
      { title: 'Down into the valleys', text: 'What feels smooth is a landscape of hills and valleys. Now the glue has forty seconds to creep in. It sinks into the valleys and pushes the air out, until it touches nearly the whole surface.', view: 'valley', set: { wait: 40 }, ease: 6, hold: 14, memos: [{ at: 'valley', title: 'Close enough', text: 'The attraction reaches only about a millionth of a millimetre.' }] },
      { title: 'Pull', text: 'Now the plate is pulled up. The glue holds on to the glass so well that the glass keeps its share. In the end the glue itself tears in the middle. A joint can never be stronger than the glue in it.', view: 'valley', act: 'pull', hold: 14, memos: [{ at: 'plate', title: 'Torn in the glue', text: 'Both sides are still coated.' }] },
      { title: 'On a non-stick pan', text: 'The coating of a pan attracts other molecules only weakly. The drop stays round, with an edge that rises at about seventy degrees. In the cut the glue bridges the valleys and shuts air in. It touches only about a third of the surface.', view: 'wet', set: { base: 'teflon' }, hold: 15, memos: [{ at: 'pocket', title: 'Trapped air', text: 'Here nothing touches, so nothing holds.' }] },
      { title: 'It comes off clean', text: 'Pull again. The plate gives way at less than a quarter of the force needed on glass, and the surface underneath is bare. Plastic bags are not much better. That is why factories first treat such plastics with a flame or with sparks.', view: 'valley', act: 'pull', hold: 14, memos: [{ at: 'plate', title: 'Let go', text: 'The glue is whole, only the contact was poor.' }] },
      { title: 'Grease spoils everything', text: 'Back to glass, but with a trace of grease from a finger. The glue now meets the grease and not the glass, and it holds only about a third as well. So the most important step comes before the gluing: wipe the surface clean and let it dry.', view: 'wet', set: { base: 'glass', grease: true }, hold: 15, memos: [{ at: 'drop', title: 'No longer flat', text: 'The drop shows the dirt that you cannot see.' }] },
    ],
    sources: [
      { title: 'Adhesion and Cohesion', by: 'J. A. von Fraunhofer', year: 2012, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3296218/' },
      { title: 'Critical Surface Tension and Contact Angle with Water for Various Polymers', by: 'Diversified Enterprises', url: 'https://www.accudynetest.com/polytable_01.html' },
      { title: 'Innovations in Bonding to Low Surface Energy Surfaces', by: '3M', url: 'https://multimedia.3m.com/mws/media/755526O/innovations-in-bonding-to-low-surface-energy-white-paper.pdf' },
    ],
  },
  {
    slug: 'how-does-superglue-set-so-fast',
    q: 'How can superglue set within seconds?',
    path: ['glue', 'polymers', 'reaction-rates'],
    answer: 'It does not dry, it reacts. In the tube it consists of small, freely moving molecules. As soon as they touch the thin film of water that lies on nearly every surface, one hooks on to the next. Long chains grow through the layer within seconds, and the liquid turns into hard plastic. In the closed tube no water starts them.',
    steps: [
      { title: 'Liquid in the tube', text: 'Superglue between two plates, enlarged some million times. Every ball is one small molecule. They all move freely, so the glue is thin like water. Here the plates are perfectly dry, as in the tube, and nothing happens.', view: 'set', set: { mode: 'set', water: 0, thick: 2 }, hold: 13, memos: [{ at: 'molecule', title: 'A single molecule', text: 'It has one bond that can open and take hold of a neighbour.' }] },
      { title: 'A little water is enough', text: 'Real plates carry a thin film of water from the air. These are the blue specks. Each of them can open the first molecule. That one takes hold of the next and opens it in turn. The red ball marks the open end of each chain.', view: 'chain', set: { water: 14 }, speed: 0.35, hold: 14, memos: [{ at: 'speck', title: 'The start', text: 'Water is not used up as glue. It only gives the signal.' }] },
      { title: 'Chains through the whole layer', text: 'The chains grow from both plates towards the middle and grow past each other. In the lab each colour is one chain. After about six seconds nine out of ten molecules are tied up. Nothing can flow any more. The glue is hard.', view: 'set', act: 'press', hold: 14, memos: [{ at: 'gap', title: 'An open end', text: 'It goes on until no free molecule is left nearby.' }] },
      { title: 'More glue holds worse', text: 'Many people take too much. In a thick layer the ends have a longer way to the middle, because the water sits only on the plates. The outside is hard, the middle still liquid. So press the parts together and use one small drop.', view: 'set', set: { thick: 5 }, act: 'press', speed: 0.6, hold: 15, memos: [{ at: 'middle', title: 'Still loose', text: 'Pale balls are molecules without a chain.' }] },
      { title: 'Very dry air', text: 'In dry winter air there are fewer specks of water. Then fewer chains start and each has more to do. The glue takes about four times as long. The chains get longer, though: the same molecules are shared out among fewer of them.', view: 'set', set: { thick: 2, water: 4 }, act: 'press', hold: 16, memos: [{ at: 'gap', title: 'A long chain', text: 'Breathing on the part before gluing helps.' }] },
      { title: 'Why fingers stick so well', text: 'Skin is always damp, so there superglue finds water everywhere and sets at once. If your fingers are stuck, do not tear them apart. Warm soapy water and patience loosen them. For eyes and lips, call a doctor.', view: 'set', set: { water: 30 }, act: 'press', hold: 14, memos: [{ at: 'speck', title: 'Plenty of water', text: 'Hard after about three seconds in the lab.' }] },
    ],
    sources: [
      { title: 'Radical Polymerization of Alkyl 2-Cyanoacrylates', by: 'C. Duffy et al.', year: 2018, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6017548/' },
      { title: 'Cyanoacrylate Chemistry and Polymerization Mechanisms', by: 'H. S. Samuel et al.', year: 2024, url: 'https://www.pcbiochemres.com/article_192843.html' },
    ],
  },
  {
    slug: 'how-does-a-sticky-note-come-off-again',
    q: 'How does a sticky note come off again without a trace?',
    path: ['glue', 'friction', 'polymers'],
    answer: 'Its glue is not a film but a scatter of tiny soft balls. Pressed on, each ball flattens a little and holds, but most of the paper touches nothing. When you peel, only a narrow line has to let go at a time. The balls stay on their paper and spring back. Dust on them ends the game after many uses.',
    steps: [
      { title: 'Under the paper', text: 'The end of a sticky note, enlarged about fifty times. Under the strip there is no layer of glue but a scatter of soft balls, about as wide as a hair. Pressed against the page, each ball becomes a little flatter.', view: 'note', set: { mode: 'note', kind: 'balls', angle: 90, uses: 0 }, hold: 13, memos: [{ at: 'ball', title: 'Only here', text: 'In the lab about a sixth of the paper touches the page.' }] },
      { title: 'Line by line', text: 'Now the note is peeled off. It does not let go everywhere at once. Only the balls at the bend are being torn away, one row after the other. They spring back into shape and stay on the note.', view: 'front', act: 'peel', hold: 15, memos: [{ at: 'edge', title: 'The edge moves', text: 'Behind it all is free, before it all still sticks.' }] },
      { title: 'Compare parcel tape', text: 'Parcel tape carries a smooth film of soft glue. It touches the page nearly everywhere, and at the edge the glue is drawn out into threads. The pull needed is more than five times larger, and the paper often tears before the glue does.', view: 'front', set: { kind: 'film' }, hold: 14, memos: [{ at: 'edge', title: 'Threads', text: 'Stretching them costs most of the work.' }] },
      { title: 'The angle counts', text: 'Back to the sticky note, but now pulled at a flat angle. Now it holds seven times better than when you pull straight up. That is why a note stays on the wall although it hangs there all day: its weight pulls along the paper.', view: 'note', set: { kind: 'balls', angle: 30 }, ease: 3, hold: 15, memos: [{ at: 'paper', title: 'Along the wall', text: 'The top edge of the note carries the glue.' }] },
      { title: 'After twenty times', text: 'Each time you use it, dust and fibres stay on the balls. A dusty ball touches less. In the lab only about six per cent of the paper is left after twenty uses, and soon the note falls down by itself.', view: 'note', set: { angle: 90, uses: 20 }, ease: 4, hold: 14, memos: [{ at: 'ball', title: 'Grey with dust', text: 'The glue is still good, only dirty.' }] },
      { title: 'An answer without a question', text: 'In 1968 Spencer Silver was looking for a strong glue and found this weak one. For years nobody knew what it was good for. In 1974 his colleague Art Fry wanted bookmarks that stay in a hymn book and still come out.', view: 'note', set: { uses: 0 }, act: 'peel', hold: 14, memos: [{ at: 'paper', title: 'In the shops', text: 'Throughout the United States from 1980.' }] },
    ],
    sources: [
      { title: 'Sticky Notes (Chemical & Engineering News)', by: 'B. Halford', year: 2004, url: 'https://cen.acs.org/articles/82/i14/STICKY-NOTES.html' },
      { title: 'How Do Sticky Notes Work?', by: 'A. Lam', url: 'https://sciencefocus.hkust.edu.hk/how-do-sticky-notes-work' },
      { title: 'Spring Contact Model of Tape Peeling: A Combination of the Peel-Zone Approach and the Kendall Approach', by: 'Y. Li et al.', year: 2018, url: 'https://www.frontiersin.org/articles/10.3389/fmech.2018.00022/full' },
    ],
  },
];
