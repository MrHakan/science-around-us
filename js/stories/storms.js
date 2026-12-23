export default [
  {
    slug: 'why-do-hurricanes-spin',
    q: 'Why do hurricanes spin?',
    path: ['storms', 'spin', 'ocean'],
    answer: 'Over warm sea, air rises and leaves low pressure below. Air streams in from hundreds of kilometres around to fill it. But the Earth is turning under this air, so it misses the middle and circles round it. The closer it gets, the faster it goes, like a skater pulling in both arms.',
    steps: [
      { title: 'A wheel of cloud', text: 'From above, a hurricane is a wheel of cloud several hundred kilometres wide, with a hole in the middle: the eye. This one stands over the Atlantic, and the wind blows at nearly 190 km/h.', view: 'home', set: { mode: 'storm', sea: 29, lat: 18, open: false, land: false }, memos: [{ at: 'eyeAnchor', title: 'The eye', text: 'In here it is almost calm, and you may even see blue sky.' }] },
      { title: 'Warm sea is the fuel', text: 'Now the front half is taken away. The warm sea feeds vapour into the air. In the ring of cloud round the eye this air shoots up, and the vapour turns into drops. That sets heat free, so the air rises even faster and pulls in more from below.', view: 'cut', set: { open: true }, hold: 17, memos: [{ at: 'inflow', title: 'In at the bottom', text: 'It warms up and gets moist on the way.' }, { at: 'wall', title: 'Up at the eyewall', text: 'Here wind and rain are worst.' }] },
      { title: 'If the Earth stood still', text: 'Let us look from space and stop the turning of the Earth. Two places have low pressure. Air runs straight in from all sides and fills them up. Nothing circles, and there would be no hurricane.', view: 'earth', set: { mode: 'earth', turning: false }, hold: 14, memos: [{ at: 'centre', title: 'Low pressure', text: 'The white lines show the way the air has come.' }] },
      { title: 'Now it turns', text: 'The orange arrows show the ground moving east. Air on its way to the low tries to go straight on while the ground turns under it. Seen from the ground, every stream drifts to the right in the north, whichever side it comes from. So all of it misses the middle and begins to circle.', set: { turning: true }, hold: 18, memos: [{ at: 'north', title: 'Like a merry-go-round', text: 'Under this storm the ground turns to the left. The curve below shows how fast it turns at each latitude.' }] },
      { title: 'A mirror image in the south', text: 'In the north the storm turns anticlockwise, in the south clockwise. Right on the equator the air gets no such twist. Hardly any hurricane is ever born within five degrees of it, although the sea is warm there.', hold: 16, memos: [{ at: 'south', title: 'The other way round', text: 'Same air, same sea. Only the side of the equator is different.' }] },
      { title: 'Closer in means faster', text: 'Pull in your arms on a turning office chair and you speed up. Air does the same. Coming from 500 km away to 50 km from the middle, it would reach 400 km/h. Rubbing on the sea keeps it at about half of that.', view: 'eye', set: { mode: 'storm', open: true }, hold: 17, memos: [{ at: 'wall', title: 'Fastest here', text: 'Inside this ring the wind suddenly drops.' }] },
    ],
    sources: [
      { title: '100 Years of Progress in Tropical Cyclone Research', by: 'K. Emanuel', year: 2018, url: 'https://doi.org/10.1175/AMSMONOGRAPHS-D-18-0016.1' },
      { title: 'How Do We Understand the Coriolis Force?', by: 'A. Persson', year: 1998, url: 'https://doi.org/10.1175/1520-0477(1998)079%3C1373:HDWUTC%3E2.0.CO;2' },
      { title: 'Paradigms for tropical cyclone intensification', by: 'M. T. Montgomery, R. K. Smith', year: 2014, url: 'https://doi.org/10.22499/2.6401.005' },
      { title: 'Can tropical cyclones exist near the Equator?', by: 'M. Li, R. Toumi', year: 2025, url: 'https://doi.org/10.1002/qj.70014' },
      { title: 'Clouds in Tropical Cyclones', by: 'R. A. Houze', year: 2010, url: 'https://doi.org/10.1175/2009MWR2989.1' },
    ],
  },
  {
    slug: 'does-water-drain-backwards-in-australia',
    q: 'Does water drain the other way in Australia?',
    path: ['storms', 'evidence', 'spin'],
    answer: 'Not in your bathroom. There the water keeps the swirl it got from the tap or from your hand, and that is about a thousand times stronger than the push from the turning Earth. Only in a wide tank left alone for a day does the Earth win: anticlockwise in Boston, clockwise in Sydney.',
    steps: [
      { title: 'A washbasin in Sydney', text: 'We pull the plug, and the water turns as it runs out. Many people have heard that it always turns one way north of the equator and the other way south of it. Let us test that.', view: 'basin', set: { mode: 'basin', basin: 'sink', place: 'sydney', filled: 'left', wait: 0 }, act: 'pull', hold: 14, memos: [{ at: 'cross', title: 'Watch the cross', text: 'In this basin it turns anticlockwise.' }] },
      { title: 'Turn the tap the other way', text: 'Same basin, same city, but now the tap sent the water to the right. The whirl turns clockwise. So it is not the city that decides. The water still remembers how it came in.', set: { filled: 'right' }, act: 'pull', hold: 15, memos: [{ at: 'tap', title: 'The real cause', text: 'A jet that hits one side sets the whole basin turning.' }] },
      { title: 'A small swirl grows', text: 'Before you pull the plug, the water may turn once in two minutes, too slowly to notice. As it moves in towards the hole it turns faster and faster, like a skater who pulls in both arms. Right at the hole it soon goes round once in two seconds, and in the end even faster.', view: 'drain', act: 'pull', hold: 17, memos: [{ at: 'hole', title: 'Faster and faster', text: 'The hole does not make the swirl. It only makes it visible.' }] },
      { title: 'And the Earth?', text: 'The basin does turn with the Earth. In Boston this makes one turn in about 36 hours. The swirl from the tap is a thousand times faster. After a few hours it dies down, but in a small basin a draught or the pull on the plug is still stronger than the Earth.', view: 'basin', set: { place: 'boston', filled: 'left', wait: 3 }, act: 'pull', hold: 17, memos: [{ at: 'rim', title: 'No chance', text: 'Whatever moved the water last decides the direction.' }] },
      { title: 'The careful experiment', text: 'In 1962 Ascher Shapiro filled a tank 1.8 metres wide near Boston, covered it and waited a whole day. Then he opened a hole as small as a pea. For many minutes nothing turned. Near the end a small floating cross was turning anticlockwise, each time he worked with this much care.', set: { basin: 'tank', wait: 24 }, act: 'pull', hold: 20, memos: [{ at: 'cross', title: 'The Earth at work', text: 'Now there is no other swirl left that could hide it.' }] },
      { title: 'The answer from Sydney', text: 'Three years later a team in Sydney did the same. Their water turned clockwise. So the story has a true core, but you need a big tank and a day of patience. A hurricane is hundreds of kilometres wide and lasts for days. There the Earth always wins.', set: { place: 'sydney' }, act: 'pull', hold: 20, memos: [{ at: 'cross', title: 'Clockwise', text: 'Same tank, other side of the equator.' }] },
    ],
    sources: [
      { title: 'Bath-Tub Vortex', by: 'A. H. Shapiro', year: 1962, url: 'https://doi.org/10.1038/1961080b0' },
      { title: 'The Bath-Tub Vortex in the Southern Hemisphere', by: 'L. M. Trefethen et al.', year: 1965, url: 'https://doi.org/10.1038/2071084a0' },
      { title: 'How Do We Understand the Coriolis Force?', by: 'A. Persson', year: 1998, url: 'https://doi.org/10.1175/1520-0477(1998)079%3C1373:HDWUTC%3E2.0.CO;2' },
    ],
  },
];
