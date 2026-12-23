export default [
  {
    slug: 'how-does-a-small-anchor-hold-a-huge-ship',
    q: 'How does a small anchor hold a huge ship?',
    path: ['anchoring', 'friction', 'forces-motion'],
    answer: 'The anchor does not hold the ship by its weight. Long, heavy chain lies on the sea floor and keeps the pull on the anchor level. A level pull drives the anchor’s points into the sand. If the pull points upwards, the anchor comes loose. So in bad weather, the crew lets out more chain.',
    steps: [
      { title: 'Small anchor, giant ship', text: 'This loaded tanker weighs about 52,000 tonnes. Its anchor weighs less than nine: six thousand times less. By its weight alone it could never hold the ship. We have cut the sea open to see what does.', view: 'home', set: { mode: 'ship', chain: 180, depth: 30, wind: 8, current: 0.3 }, act: 'again', hold: 12, memos: [{ at: 'anchor', title: 'The anchor', text: '8.7 tonnes, as much as six cars. Anchor and chain are drawn too thick, or you would not see them.' }] },
      { title: 'In light wind the chain is enough', text: 'Two thirds of the chain lie on the sea floor. Every metre weighs 117 kilograms and rubs on the sand. In this light wind that is enough. No pull arrives at the anchor at all.', view: 'floor', set: { wind: 8, current: 0.3 }, ease: 0, hold: 12, memos: [{ at: 'lying', title: 'Friction along the floor', text: 'Look at the readings: the chain takes all of the pull.' }] },
      { title: 'A spring made of weight', text: 'The wind gets up and the ship swings and drifts back. It lifts chain off the floor, link by link. The more chain hangs, the harder it pulls. So the ship is slowed down gently, without a jerk.', view: 'bow', set: { wind: 14 }, hold: 14, memos: [{ at: 'hanging', title: 'Hanging chain', text: 'Under its own weight it forms a curve called a catenary.' }] },
      { title: 'A level pull digs in', text: 'Now the anchor itself, just dropped. Near it the chain lies flat, so it pulls level. The two points, called flukes, tip down and dig in. Once buried in sand, this kind of anchor holds about three and a half times its weight.', view: 'anchor', set: { mode: 'anchor', wind: 18 }, act: 'drop', ease: 0.5, speed: 0.45, hold: 14, memos: [{ at: 'wedge', title: 'Sand in the way', text: 'To move, the flukes have to push all this sand aside.' }] },
      { title: 'Too little chain', text: 'With only 80 metres of chain, none of it lies down when the ship pulls hard. The pull points up. At 5 degrees the anchor loses about a quarter of its grip, at 15 degrees about half. It tears out, and the ship drags it along.', view: 'anchor', set: { chain: 80, wind: 18 }, ease: 0.5, hold: 14, memos: [{ at: 'ring', title: 'Pulled upwards', text: 'The chain lifts the shank, the long arm of the anchor.' }] },
      { title: 'More chain, not a bigger anchor', text: 'In rough weather the crew lets out more chain. A Japanese rule of thumb says: four times the depth plus 145 metres. Here that makes 265 metres. To leave, they do the opposite: they shorten the chain until it pulls straight up.', view: 'long', set: { mode: 'ship', chain: 265, wind: 14 }, act: 'again', ease: 0, hold: 15, memos: [{ at: 'lying', title: 'Lying down again', text: 'So the pull on the anchor stays level.' }] },
    ],
    sources: [
      { title: 'P&I Loss Prevention Bulletin: Dragging Anchor', by: 'Japan P&I Club', year: 2018, url: 'https://safety4sea.com/wp-content/uploads/2018/09/Japan-Club-Dragging-Anchor-2018_09.pdf' },
      { title: 'Analysis of Holding Force Acting on Anchored Vessels', by: 'S. Min, K. Oh', year: 2024, url: 'https://doi.org/10.3390/jmse12010095' },
      { title: 'Unified Requirement A1: Anchoring Equipment', by: 'IACS', year: 2021, url: 'https://ww2.eagle.org/content/dam/eagle/regulatory-news/2022/IACS-UR-A1.pdf' },
    ],
  },
  {
    slug: 'how-can-one-sailor-hold-a-ship-with-a-rope',
    q: 'How can one sailor hold a ship with a rope?',
    path: ['anchoring', 'friction', 'levers'],
    answer: 'By laying the rope a few times around an iron post, the bollard. The stretched rope presses on the iron, and friction holds back part of the pull. Every full turn leaves only a fraction of what the turn before had left. After six turns, one hand is enough for a pull of five tonnes.',
    steps: [
      { title: 'Five tonnes on a rope', text: 'Wind pushes this ship away from the quay. The rope pulls with 50 kilonewtons, as if five tonnes were hanging on it. We give the sailor 300 newtons, a good firm grip. The rope runs out through the hands.', view: 'rope', set: { mode: 'rope', pull: 50, turns: 0, grip: 0.15, drum: false }, act: 'again', ease: 0, hold: 12, memos: [{ at: 'load', title: 'The ship pulls here', text: 'More than 150 times as hard as the sailor can.' }] },
      { title: 'Once around the iron', text: 'One turn around the bollard, a post of cast iron. The stretched rope presses on it from all sides, and pressing makes friction. Each centimetre of rope holds back a little. After one turn, 19 of the 50 kilonewtons are left.', view: 'turns', set: { turns: 1 }, ease: 0.5, hold: 13, memos: [{ at: 'wraps', title: 'Pressing on the iron', text: 'Small green arrows: how hard the rope presses. Red rope pulls hard, pale rope hardly at all.' }] },
      { title: 'Each turn takes the same share', text: 'The second turn does not take away another 31. It takes away the same share. So 19 become 7.6, then 3, then 1.2. The bars below shrink quickly, and mathematicians call that exponential.', set: { turns: 3 }, ease: 2.5, hold: 13, memos: [{ at: 'wraps', title: 'Three turns', text: 'About two fifths of the pull are left after each one.' }] },
      { title: 'Six turns, one hand', text: 'After six turns only 175 newtons arrive at the free end: the weight of a full suitcase. One hand now holds the ship, and the bollard carries the rest. If the sailor lets go a little, the rope slips slowly, under control.', view: 'hand', set: { turns: 6 }, act: 'again', ease: 2.5, hold: 14, memos: [{ at: 'hands', title: 'The free end', text: 'The bollard pulls almost three hundred times as hard as the hand.' }] },
      { title: 'A slippery rope needs more turns', text: 'Many modern ropes are made of a slick plastic fibre. They are very strong, but slide easily on steel. The same six turns now leave over 1,100 newtons, and the rope runs. It takes more than eight turns to stop it.', view: 'turns', set: { grip: 0.1 }, hold: 13, memos: [{ at: 'wraps', title: 'Same turns, less friction', text: 'A small change in friction makes a big change at the free end.' }] },
      { title: 'Now let the post turn', text: 'On deck, a motor can turn the drum. The same friction now works for the crew: the drum winds the ship in with five tonnes of pull, and a hand only keeps the free end tight. Long ago, sailors turned such a drum by pushing long bars, a kind of lever.', view: 'rope', set: { grip: 0.15, drum: true }, act: 'again', ease: 0, hold: 14, memos: [{ at: 'drum', title: 'Capstan', text: 'Slacken the free end, and the drum slips round without pulling.' }] },
    ],
    sources: [
      { title: 'Friction Coefficients of Synthetic Ropes', by: 'W. E. Brown', year: 1977, url: 'https://archive.org/details/DTIC_ADA036718' },
      { title: 'Technical Bulletin: Coefficient of Friction', by: 'Samson Rope Technologies', year: 2019, url: 'https://www.samsonrope.com/docs/default-source/technical-bulletins/tb_coeffecient_of_friction.pdf' },
      { title: 'Capstan friction model for DNA ejection from bacteriophages', by: 'S. Ghosal', year: 2012, url: 'https://arxiv.org/abs/1301.1835' },
    ],
  },
];
