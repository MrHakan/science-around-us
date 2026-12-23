export default [
  {
    slug: 'how-can-a-poison-gas-make-table-salt',
    q: 'How can a poison gas and a burning metal make table salt?',
    path: ['bonding', 'periodic-table', 'redox'],
    answer: 'Because joining changes the atoms. Sodium is dangerous since it gives away one electron at the slightest chance, and chlorine since it grabs one. When they meet, the electron changes hands. What remains are two calm, charged particles that hold on to each other: salt.',
    steps: [
      { title: 'Two things you should not touch', text: 'On the spoon lies sodium, a metal so soft that a knife cuts it. It catches fire in water. Around it is chlorine, a yellow-green gas that burns the lungs. It was used as a weapon in the First World War.', view: 'jar', set: { mode: 'salt' }, act: 'again', memos: [{ at: 'lump', title: 'Sodium', text: 'A soft metal, never found pure in nature.' }, { at: 'gas', title: 'Chlorine', text: 'About two and a half times as heavy as air, so it creeps along the ground.' }] },
      { title: 'One too many, one missing', text: 'Here is one atom of each, still far apart. Sodium has a single electron in its outer layer and holds it loosely. Chlorine has seven there, with room for one more.', view: 'home', set: { mode: 'pair', pair: 'nacl', apart: 95 }, memos: [{ at: 'loose', title: 'The loose electron', text: 'Ten others sit deeper inside and stay put.' }, { at: 'right', title: 'Seven in the outer layer', text: 'An eighth would fill it.' }] },
      { title: 'The electron changes hands', text: 'Bring them closer. At four times their final distance, the electron crosses to chlorine. Now sodium is short of one electron and chlorine has one extra. Opposite charges attract, so the two fall together.', set: { apart: 0 }, ease: 7, hold: 15, memos: [{ at: 'right', title: 'Chloride', text: 'Bigger than before, and charged.' }, { at: 'valley', title: 'Down into the valley', text: 'Moving the electron over to chlorine costs some energy. The attraction pays it back several times over.' }] },
      { title: 'Light the sodium', text: 'In the jar this happens to billions of billions of atoms every second. The energy they lose comes out as a bright yellow flame. The white smoke is not ash: it is salt, settling on the glass floor.', view: 'salt', set: { mode: 'salt' }, act: 'burn', hold: 15, memos: [{ at: 'fire', title: 'Hot enough to glow', text: 'Making one gram of salt frees enough heat to bring 20 grams of cold water to the boil.' }, { at: 'crystal', title: 'A crystal grows', text: 'Each new pair finds its place.' }] },
      { title: 'A grid with no pairs in it', text: 'No sodium belongs to one particular chlorine. Each particle is pulled by all its neighbours of the other kind, six of them, up, down and to the sides. That is why salt is hard and melts only at 801 °C.', view: 'lattice', act: 'crystal', memos: [{ at: 'ion', title: 'One particle', text: 'Purple is sodium, green is chlorine. They always alternate.' }] },
      { title: 'Why you can eat it', text: 'The danger lay in the eagerness to trade an electron. That trade is over. Your nerves and muscles even need these particles. To turn salt back into metal and gas, factories melt it and send a strong electric current through.', view: 'jar', memos: [{ at: 'powder', title: 'Table salt', text: 'Same atoms, other electrons, another substance.' }] },
    ],
    sources: [
      { title: 'Understanding ionic bonding – a scan across the Croatian education system', by: 'R. Vladušić et al.', year: 2016, url: 'https://doi.org/10.1039/c6rp00040a' },
      { title: 'Chlorine Gas Inhalation: Human Clinical Evidence of Toxicity and Experience in Animal Models', by: 'C. W. White, J. G. Martin', year: 2010, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3136961/' },
      { title: 'Chemistry 2e, section 7.5: Strengths of Ionic and Covalent Bonds', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/7-5-strengths-of-ionic-and-covalent-bonds' },
    ],
  },
  {
    slug: 'why-is-diamond-hard-and-graphite-soft',
    q: 'Why is diamond hard but pencil lead soft?',
    path: ['bonding', 'carbon', 'materials'],
    answer: 'Both are pure carbon; only the way the atoms are joined differs. In diamond each atom is tied to four others in all directions, so nothing can give way. In graphite the atoms form flat sheets that hardly hold on to each other. Writing rubs the sheets off onto the paper.',
    steps: [
      { title: 'Same atoms, two stacks', text: 'Pencil lead contains no lead. It is graphite mixed with clay. Graphite and diamond consist of nothing but carbon atoms, drawn here as black balls. The sticks are pairs of shared electrons.', view: 'carbon', set: { mode: 'carbon', push: 0, mark: false }, act: 'again', memos: [{ at: 'gem', title: 'Diamond', text: 'A net in all directions.' }, { at: 'sheets', title: 'Graphite', text: 'A pile of flat sheets.' }] },
      { title: 'Diamond: held on all sides', text: 'Follow one atom in diamond. It shares electrons with four neighbours that sit at the corners of a pyramid. Each neighbour does the same, through the whole stone. There is no loose layer and no weak direction to slide along.', view: 'diamond', set: { mark: true }, hold: 13, memos: [{ at: 'four', title: 'Four strong ties', text: 'To shift this atom, you have to bend or break all of them.' }] },
      { title: 'Graphite: strong only in the sheet', text: 'In graphite each atom has three neighbours, all in the same flat sheet. The next sheet is more than twice as far away as a neighbour. Between sheets there is only a faint attraction.', view: 'graphite', hold: 13, memos: [{ at: 'three', title: 'Three strong ties', text: 'Each is even stronger than a tie in diamond.' }, { at: 'gap', title: 'Almost nothing here', text: '335 picometres of gap, against 142 inside a sheet.' }] },
      { title: 'Push both sideways', text: 'Now the same push acts on the top of each. The sheets of graphite slide over one another; a twentieth of this push is enough. The diamond leans by less than one percent and springs back afterwards.', view: 'carbon', set: { push: 3, mark: false }, hold: 13, memos: [{ at: 'top', title: 'It slides', text: 'Like cards in a deck.' }] },
      { title: 'That is what writing is', text: 'A pencil pressed over paper leaves thin flakes behind, each many sheets thick. The rough paper holds them. Graphite also makes locks and hinges run smoothly, helped by a little moisture from the air.', view: 'pencil', set: { push: 0 }, hold: 13, memos: [{ at: 'flake', title: 'Flakes of graphite', text: 'Grey and shiny, because electrons roam freely within each sheet.' }] },
      { title: 'Hard does not mean unbreakable', text: 'A diamond scratches glass and every other natural stone. But a sharp blow in the right direction splits it along a flat plane, which gem cutters use. And in a hot enough flame it burns, as carbon does.', view: 'cutter', hold: 13, memos: [{ at: 'tip', title: 'Diamond tip', text: 'The scratched glass then snaps along the line.' }] },
    ],
    sources: [
      { title: 'Measurement of the cleavage energy of graphite', by: 'W. Wang et al.', year: 2015, url: 'https://doi.org/10.1038/ncomms8853' },
      { title: 'Theoretical Strength and Cleavage of Diamond', by: 'R. H. Telling et al.', year: 2000, url: 'https://doi.org/10.1103/physrevlett.84.5160' },
      { title: 'Effect of Humidity on Friction and Wear—A Critical Review', by: 'Z. Chen et al.', year: 2018, url: 'https://doi.org/10.3390/lubricants6030074' },
      { title: 'Chemistry 2e, section 10.5: The Solid State of Matter', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/10-5-the-solid-state-of-matter' },
    ],
  },
];
