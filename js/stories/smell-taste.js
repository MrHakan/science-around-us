export default [
  {
    slug: 'why-does-food-taste-of-nothing-with-a-cold',
    q: 'Why does food taste of nothing when you have a cold?',
    path: ['smell-taste', 'atoms', 'brain'],
    answer: 'Most of what we call taste is smell. The tongue tells only five things apart. The rest comes from scent that rises from the mouth to the top of the nose, behind the palate. With a cold the nose is swollen and full of slime, so the scent does not get there. The tongue still works.',
    steps: [
      { title: 'A bite of strawberry', text: 'A head, cut down the middle. Bits of strawberry lie on the tongue. The tongue reports sweet and a little sour, and that is all it can say. The chart on the left shows its five kinds of answer.', view: 'home', set: { mode: 'eat', food: 'strawberry', where: 'mouth', cold: false }, memos: [{ at: 'tongueNote', title: 'Five words', text: 'Sweet, sour, salty, bitter, umami. There is no word for strawberry.' }] },
      { title: 'Scent takes the back door', text: 'Chewing sets scent free, drawn here as violet dots. When you breathe out, the air carries them round the back of the palate and up into the nose. You do not notice this. To you it seems to happen on the tongue.', view: 'nose', hold: 13, memos: [{ at: 'back', title: 'The back door', text: 'Mouth and nose are connected here.' }] },
      { title: 'Millions of sensors, hundreds of kinds', text: 'At the top of the nose lies a small patch of nerve cells with about 400 kinds of sensors. Strawberry excites a certain pattern of them. The brain puts this pattern together with sweet and sour and says: strawberry.', memos: [{ at: 'patch', title: 'Smell sensors', text: 'Each food leaves its own pattern in the chart on the right.' }] },
      { title: 'Now with a cold', text: 'The lining of the nose swells and thick slime fills the gaps. The scent still leaves the mouth, but it cannot reach the patch. Only sweet and sour are left. A cold can also disturb the sensors themselves for a while.', set: { cold: true }, hold: 13, memos: [{ at: 'swollen', title: 'No way through', text: 'Slime and swollen walls.' }, { at: 'bits', text: 'The tongue reports the same as before.' }] },
      { title: 'Is this an apple?', text: 'Without smell even an onion seems mild and rather sweet. What still sets it apart from an apple is mainly its bite. Try it: hold your nose, close your eyes and let someone put a small piece in your mouth. Then let go of the nose.', set: { food: 'onion' }, memos: [{ at: 'bits', title: 'Onion', text: 'It holds sugar too, a little less than half as much as an apple.' }] },
      { title: 'How a scent is recognised', text: 'A sensor is a protein with a pocket. A molecule that fits sends off a signal. One scent fits several sensors and each sensor accepts several scents. So a few hundred kinds are enough for a huge number of smells.', view: 'sensor', set: { mode: 'sensor', scent: 'banana', cold: false }, hold: 14, memos: [{ at: 'pocket', title: 'A pocket', text: 'Like a lock that takes several keys.' }, { at: 'lamps', title: 'A pattern', text: 'Not one lamp but the group means banana.' }] },
    ],
    sources: [
      { title: 'Smell images and the flavour system in the human brain', by: 'G. M. Shepherd', year: 2006, url: 'https://doi.org/10.1038/nature05405' },
      { title: 'Just how much of what we taste derives from the sense of smell?', by: 'C. Spence', year: 2015, url: 'https://doi.org/10.1186/s13411-015-0040-2' },
      { title: 'Combinatorial Receptor Codes for Odors', by: 'B. Malnic et al.', year: 1999, url: 'https://doi.org/10.1016/S0092-8674(00)80581-4' },
    ],
  },
  {
    slug: 'why-are-chillies-hot',
    q: 'Why do chillies feel hot, and mint feels cold?',
    path: ['smell-taste', 'neurons', 'heat'],
    answer: 'Nerve endings in the mouth carry a tiny gate that opens in real heat and warns the brain of a burn. A substance in chillies, capsaicin, opens the same gate at normal body temperature. Menthol from mint does this to the gate for cold. The brain cannot tell the difference.',
    steps: [
      { title: 'Two gates in a nerve', text: 'In the round window you see the skin of a nerve ending in the tongue, enlarged millions of times. Two proteins sit in it, one for heat and one for cold. At 35 degrees both are shut and the nerves are quiet.', view: 'hot', set: { mode: 'hot', temp: 35, chilli: 0, mint: 0 }, memos: [{ at: 'hotGate', title: 'Heat gate', text: 'It is called TRPV1.' }, { at: 'coldGate', title: 'Cold gate', text: 'It is called TRPM8.' }] },
      { title: 'Tea that is too hot', text: 'At 50 degrees the heat gate springs open again and again. Charged particles, the yellow dots, rush into the nerve and set off a signal. That is useful: it makes you spit the tea out before it burns you.', view: 'gates', set: { temp: 50 }, ease: 4, memos: [{ at: 'hotGate', title: 'Open', text: 'From about 43 °C on, the point at which heat begins to do harm.' }] },
      { title: 'Now a chilli, at 35 degrees', text: 'The orange molecules are capsaicin from the chilli. They dock on the side of the gate and hold it open. The mouth is no warmer than before, yet the gate opens even more often than in very hot tea.', set: { temp: 35, chilli: 100 }, ease: 3, hold: 13, memos: [{ at: 'hotGate', title: 'Held open', text: 'In the chart the red curve has moved to lower temperatures.' }] },
      { title: 'The brain gets the same message', text: 'The nerve only knows one word, and it means burning. So the brain feels fire, the face turns red and you begin to sweat. Nothing is really burnt. Chilli is not a taste but a false alarm for pain.', view: 'hot', hold: 12, memos: [{ at: 'nerveHot', title: 'Burning!', text: 'The same signals as for real heat.' }, { at: 'pepper', title: 'Why the plant does it', text: 'It keeps mammals away. Birds have a gate that ignores capsaicin.' }] },
      { title: 'Mint plays the same trick', text: 'Menthol fits the cold gate. It normally opens below about 25 degrees, but with mint it opens at the warmth of your mouth. A mint sweet has not cooled anything. It has only spoken to the cold nerve.', view: 'gates', set: { chilli: 0, mint: 100, temp: 33 }, ease: 3, hold: 13, memos: [{ at: 'coldGate', title: 'Fooled as well', text: 'The blue curve has moved to warmer temperatures.' }] },
      { title: 'What helps against the fire?', text: 'Chilli again, and a sip of iced water. While the mouth is cold the gate stays shut, but the capsaicin is still there and the burning comes back. It does not dissolve in water. Milk carries it away, because milk holds fat and protein.', view: 'hot', set: { mint: 0, chilli: 100, temp: 6 }, ease: 4, hold: 13, memos: [{ at: 'hotGate', title: 'Shut for a moment', text: 'It opens again as soon as the mouth warms up.' }] },
    ],
    sources: [
      { title: 'The capsaicin receptor: a heat-activated ion channel in the pain pathway', by: 'M. J. Caterina et al.', year: 1997, url: 'https://doi.org/10.1038/39807' },
      { title: 'Identification of a cold receptor reveals a general role for TRP channels in thermosensation', by: 'D. D. McKemy et al.', year: 2002, url: 'https://doi.org/10.1038/nature719' },
      { title: 'The principle of temperature-dependent gating in cold- and heat-sensitive TRP channels', by: 'T. Voets et al.', year: 2004, url: 'https://doi.org/10.1038/nature02732' },
    ],
  },
];
