export default [
  {
    slug: 'what-happens-if-you-fall-into-a-black-hole',
    q: 'What would happen if you fell into a black hole?',
    path: ['black-holes', 'gravity', 'relativity'],
    answer: 'It depends on the size of the hole. A small one would pull your feet so much harder than your head that it would tear you apart long before the edge. Into a giant one you could fall unharmed and feel nothing at the edge. But you could never get out again, and at the centre it would end.',
    steps: [
      { title: 'It is not a vacuum cleaner', text: 'This black hole is as heavy as ten Suns, yet only 60 kilometres wide. From far away it pulls no harder than a star of the same mass. You could circle it safely. But now you let yourself fall.', view: 'fall', set: { mode: 'fall', hole: 'small', fall: 0.1, eyes: 'self' }, hold: 13, memos: [{ at: 'you', title: 'You, feet first', text: 'Falling freely feels like floating. For now, nothing hurts.' }, { at: 'edge', title: 'The edge', text: 'From behind this line nothing comes back.' }] },
      { title: 'Your feet are pulled harder', text: 'Gravity gets stronger the closer you come. Your feet are closer than your head, so they are pulled more strongly. It feels as if somebody were pulling at both ends of you.', view: 'tear', set: { fall: 0.36 }, ease: 6, hold: 14, memos: [{ at: 'feet', title: 'About 4,700 km away', text: 'Feet and head are pulled apart with nearly five times your weight.' }] },
      { title: 'Like spaghetti', text: 'At 1,700 kilometres the difference is a hundred times your weight. No body can stand that. You are pulled long and thin and torn to pieces, well before you reach the edge. Physicists really call this spaghettification.', set: { fall: 0.5 }, ease: 5, hold: 14, memos: [{ at: 'you', title: 'Long and thin', text: 'You are stretched further and further, until only a thin stream of atoms is left.' }] },
      { title: 'A giant hole is gentler', text: 'Now take the black hole in the middle of our Milky Way. It has the mass of 4 million Suns, and its edge is 13 million kilometres from the centre. Over that distance, your own length hardly matters.', view: 'body', set: { hole: 'giant', fall: 0.75 }, ease: 5, hold: 14, memos: [{ at: 'feet', title: 'Close to the edge', text: 'Feet and head are pulled almost equally. You feel nothing.' }] },
      { title: 'What your friend sees', text: 'A friend watches from far away. To them, your watch runs slower and slower. You get redder and dimmer, and you never quite reach the edge. In the end you fade from view.', set: { eyes: 'far', fall: 0.772 }, ease: 3, hold: 14, memos: [{ at: 'you', title: 'Red and slow', text: 'Your light loses energy as it struggles out. Weaker light is redder light.' }] },
      { title: 'Through the edge', text: 'For you nothing stops. You cross the edge without a bump. There is no wall. But now every way leads further in, and even your light cannot get out. About 28 seconds later you are at the centre.', set: { eyes: 'self', fall: 0.92 }, ease: 5, hold: 15, memos: [{ at: 'centre', title: 'What is here?', text: 'Just before the centre, this hole tears you apart too. What happens then, nobody knows.' }] },
    ],
    sources: [
      { title: 'Squashing and spaghettification in Newtonian gravitation', by: 'R. R. Machado et al.', year: 2020, url: 'https://doi.org/10.1590/1806-9126-rbef-2020-0278' },
      { title: 'Astronomy 2e, section 24.5: Black Holes', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/24-5-black-holes' },
      { title: 'Astronomy 2e, section 24.4: Time in General Relativity', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/24-4-time-in-general-relativity' },
    ],
  },
  {
    slug: 'how-do-you-photograph-a-black-hole',
    q: 'How do you photograph a black hole?',
    path: ['black-holes', 'light-color', 'signals'],
    answer: 'You photograph the glowing gas around it. The hole itself stays dark, but it bends the light of the gas into a bright ring with a black middle. To make out such a tiny ring, telescopes all over the Earth look at the same moment, and a computer joins their data into one picture.',
    steps: [
      { title: 'You can only see the outside', text: 'No light comes out of a black hole. But often gas falls towards it. The gas circles round and round, rubs, and gets so hot that it glows. Against this glow the hole stands out as a dark spot.', view: 'home', set: { mode: 'look', bend: 1, speed: true }, hold: 13, memos: [{ at: 'shadow', title: 'The shadow', text: 'From here, no light can reach you.' }] },
      { title: 'It is really a flat disc', text: 'The shape looks odd. So let us switch off the bending of light for a moment. Now you see how the gas really lies: as a thin, flat disc, like the rings of Saturn.', set: { bend: 0 }, ease: 6, hold: 13, memos: [{ at: 'front', title: 'Glowing gas', text: 'The inner gas moves at half the speed of light.' }] },
      { title: 'Gravity bends the light', text: 'Now we switch it on again. The light from the back of the disc wanted to pass above the hole. Its path is bent, and it comes to us after all. So we see the back of the disc above the hole and below it.', set: { bend: 1 }, ease: 8, hold: 14, memos: [{ at: 'behind', title: 'This is behind the hole', text: 'The strip below shows the bent rays from the side.' }] },
      { title: 'One side is brighter', text: 'The gas moves very fast. On one side it comes towards us, and its light is pressed together and gets brighter. On the other side it moves away and looks dimmer. Real pictures show this too.', view: 'above', hold: 13, memos: [{ at: 'bright', title: 'Coming towards you', text: 'You know this from an ambulance: its siren sounds higher as it comes closer.' }] },
      { title: 'As small as an orange on the Moon', text: 'The galaxy M87 is 55 million light-years away. The ring around its black hole looks as small to us as an orange on the Moon. To make it out, a radio telescope would have to be as large as the Earth.', view: 'dishes', set: { mode: 'dishes', scopes: 2, hours: 1 }, hold: 14, memos: [{ at: 'screen', title: 'Two telescopes', text: 'One pair alone gives only a few blurred spots.' }] },
      { title: 'Many telescopes, one picture', text: 'So in 2017, telescopes on several continents watched M87 at the same time. Each pair caught one piece of the picture. As the Earth turned, the pairs saw it from new angles. Computers then joined all the pieces.', set: { scopes: 5, hours: 9 }, ease: 9, hold: 16, memos: [{ at: 'ring', title: 'A ring with a dark middle', text: 'The real picture was shown in 2019. It looks much like this one.' }, { at: 'dish', title: 'The Earth turns', text: 'Some telescopes lose sight of M87 while others gain it.' }] },
    ],
    sources: [
      { title: 'First M87 Event Horizon Telescope Results. I. The Shadow of the Supermassive Black Hole', by: 'Event Horizon Telescope Collaboration', year: 2019, url: 'https://doi.org/10.3847/2041-8213/ab0ec7' },
      { title: 'First M87 Event Horizon Telescope Results. II. Array and Instrumentation', by: 'Event Horizon Telescope Collaboration', year: 2019, url: 'https://doi.org/10.3847/2041-8213/ab0c96' },
      { title: 'First M87 Event Horizon Telescope Results. IV. Imaging the Central Supermassive Black Hole', by: 'Event Horizon Telescope Collaboration', year: 2019, url: 'https://doi.org/10.3847/2041-8213/ab0e85' },
      { title: 'First M87 Event Horizon Telescope Results. V. Physical Origin of the Asymmetric Ring', by: 'Event Horizon Telescope Collaboration', year: 2019, url: 'https://doi.org/10.3847/2041-8213/ab0f43' },
    ],
  },
];
