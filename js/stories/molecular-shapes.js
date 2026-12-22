export default [
  {
    slug: 'why-is-water-bent',
    q: 'Why is a water molecule bent?',
    path: ['molecular-shapes', 'water', 'bonding'],
    answer: 'The oxygen atom has four pairs of electrons around it, but only two of them hold a hydrogen atom. All four push each other away as far as they can. The two pairs without an atom push the two hydrogens closer together, to an angle of 104.5 degrees.',
    steps: [
      { title: 'Three atoms with a kink', text: 'One oxygen atom, red, holds two hydrogen atoms. You might expect a straight row of three. Measured in real water vapour, the angle between the two bonds is 104.5 degrees.', view: 'home', set: { mode: 'shape', clouds: 4, lone: 2, look: 'clouds', also: 'angle' }, act: 'water', memos: [{ at: 'kink', title: 'The kink', text: 'The model gives almost the measured angle.' }] },
      { title: 'Two clouds hold nothing', text: 'Oxygen has four pairs of outer electrons, drawn as clouds. The two blue ones hold the hydrogens. The two orange ones hold no atom at all. Chemists call them lone pairs.', memos: [{ at: 'lonely', title: 'A lone pair', text: 'Invisible in the formula H₂O, but it takes up room.' }, { at: 'bond', title: 'A bond', text: 'Two electrons shared by two atoms.' }] },
      { title: 'All clouds push each other', text: 'Electrons are negative, and equal charges repel. Start with all four clouds bunched up on one side: the arrows show the push on each. They swing apart until every arrow points straight outwards.', set: { also: 'push' }, act: 'shake', speed: 0.45, hold: 13, memos: [{ at: 'middle', title: 'Tied to the middle', text: 'The clouds can swing around the oxygen, but not leave it.' }] },
      { title: 'Balloons do the same', text: 'Tie four balloons together at their necks and they settle in this very shape, called a tetrahedron. Balloons press on each other with rubber and air, clouds with electric charge. The best way to share the room is the same.', set: { look: 'balloons' }, act: 'shake', memos: [{ at: 'lonely', text: 'Orange stands for a lone pair, blue for a bond.' }] },
      { title: 'Take the lone pairs away', text: 'Now only two clouds are left. They end up exactly opposite each other, and the molecule is straight. Carbon dioxide is built like this. So it is the lone pairs that bend water.', set: { look: 'clouds', also: 'angle', clouds: 2, lone: 0 }, hold: 12, memos: [{ at: 'bond', title: '180 degrees', text: 'Two clouds: as far apart as possible is a straight line.' }] },
      { title: 'A bent molecule has two ends', text: 'Back to water. Oxygen pulls the shared electrons towards itself. Because of the bend, that leaves one side slightly negative and the other slightly positive. In a straight molecule the two pulls would cancel.', view: 'ends', set: { clouds: 4, lone: 2, also: 'charge' }, hold: 13, memos: [{ at: 'minus', text: 'More electron charge on the side of the oxygen.' }, { at: 'hydrogen', text: 'The hydrogens are left slightly positive.' }] },
      { title: 'That is why water sticks', text: 'Between charged plates the water molecules turn: positive end to the negative plate. In the same way they turn towards each other and hold on. Straight carbon dioxide has nothing to hold on with, and is a gas.', view: 'field', set: { mode: 'field', kind: 'water', volts: 3 }, hold: 14, memos: [{ at: 'turned', title: 'White side to the right', text: 'Hydrogen ends face the negative plate.' }] },
    ],
    sources: [
      { title: 'Chemistry 2e, section 7.6: Molecular Structure and Polarity', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/7-6-molecular-structure-and-polarity' },
      { title: 'Understanding valence-shell electron-pair repulsion (VSEPR) theory using origami molecular models', by: 'T. E. Saraswati et al.', year: 2017, url: 'https://doi.org/10.1088/1742-6596/795/1/012066' },
    ],
  },
  {
    slug: 'why-does-nothing-stick-to-a-non-stick-pan',
    q: 'Why does nothing stick to a non-stick pan?',
    path: ['molecular-shapes', 'polymers', 'surface-tension'],
    answer: 'The coat is Teflon: long carbon chains wrapped all round in fluorine atoms. Fluorine keeps its electrons so tightly that its surface hardly pulls on anything. Water and egg hold on to themselves better than to the pan, so they slide off.',
    steps: [
      { title: 'One egg, two pans', text: 'The left pan has a black non-stick coat, the right one is bare steel. Both eggs are cooked. Under the right one a brown crust has formed.', view: 'pans', set: { mode: 'pans', tilt: 0, cut: false }, memos: [{ at: 'egg', title: 'On the coat', text: 'Nothing holds it.' }, { at: 'stuck', title: 'On steel', text: 'Hot egg white has bonded to the metal.' }] },
      { title: 'Lift the handles', text: 'At a slope of about six degrees the egg on the coat starts to slide. The other egg does not move, however steep the pan gets.', view: 'slope', set: { tilt: 24 }, ease: 4, hold: 11, memos: [{ at: 'egg', text: 'Friction on this coat is among the lowest of any solid.' }, { at: 'stuck', text: 'You would need a scraper.' }] },
      { title: 'A splash of water on the coat', text: 'Now smaller than any microscope shows: every blue ball is one water molecule. The splash was flat a moment ago. The molecules pull on each other more than the floor pulls on them, so they gather into a bead.', view: 'coat', set: { mode: 'coat', floor: 'ptfe' }, act: 'splash', hold: 14, memos: [{ at: 'drop', title: 'A steep bead', text: 'It touches as little of the coat as it can.' }, { at: 'weak', text: 'The coat pulls with only about a third of that force.' }] },
      { title: 'Look at the coat itself', text: 'Teflon is made of long carbon chains, and each carbon carries two fluorine atoms. They twist around the chain and cover it completely. Whatever lands on the pan meets only fluorine.', view: 'chain', hold: 13, memos: [{ at: 'skin', title: 'Fluorine outside, carbon inside', text: 'Every bond has a charged end, but their pulls cancel around the chain.' }] },
      { title: 'The same water on bare metal', text: 'Metal is always covered with a thin skin of oxide, which pulls strongly on water. The bead sinks down and spreads. Egg white, which is mostly water and protein, does the same and then sets.', view: 'coat', set: { floor: 'metal' }, hold: 14, memos: [{ at: 'rim', title: 'Flat edge', text: 'The water would rather touch metal than itself.' }, { at: 'metal', text: 'Iron and oxygen atoms offer charged spots to hold.' }] },
      { title: 'How does the coat stick to the pan?', text: 'Not by chemistry. The metal is first sandblasted, and the coat is pressed and baked into the tiny pits. It is hooked in place. A metal spoon can tear it off.', view: 'layers', set: { mode: 'pans', tilt: 0, cut: true }, memos: [{ at: 'pit', title: 'A pit with a narrow neck', text: 'The hardened coat cannot slip out again.' }, { at: 'coating', text: 'The whole coat is thinner than a hair.' }] },
    ],
    sources: [
      { title: 'Recent Advances in Surface Activation of Polytetrafluoroethylene (PTFE) by Gaseous Plasma Treatments', by: 'G. Primc', year: 2020, url: 'https://doi.org/10.3390/polym12102295' },
      { title: 'Polytetrafluoroethylene: Synthesis and Characterization of the Original Extreme Polymer', by: 'G. J. Puts et al.', year: 2019, url: 'https://doi.org/10.1021/acs.chemrev.8b00458' },
    ],
  },
];
