export default [
  {
    slug: 'why-does-a-straw-look-bent',
    q: 'Why does a straw look bent in a glass of water?',
    path: ['optics', 'light-color', 'waves'],
    answer: 'Light changes direction when it leaves the water, because it travels faster in air. Your brain assumes that light always comes in a straight line, so it puts the wet part of the straw higher than it really is. The two parts no longer line up, and the straw looks broken.',
    steps: [
      { title: 'An empty glass', text: 'A straight straw in an empty glass. Light from the straw flies to the eye in straight lines, so you see every part exactly where it is.', view: 'home', set: { mode: 'straw', fill: 'air', real: true }, memos: [{ at: 'eye', title: 'Your eye', text: 'It only notices from which direction light arrives.' }] },
      { title: 'Pour in water', text: 'Nothing happens to the straw. But light from its wet part now has to leave the water before it can reach you, and it turns a corner at the surface.', set: { fill: 'water' }, memos: [{ at: 'surface', title: 'The light turns here', text: 'It leaves flatter than it came: 38 degrees below, 55 degrees above.' }] },
      { title: 'Your brain draws a straight line', text: 'Your brain knows nothing about the corner. It follows the light straight back and puts the tip of the straw there. The blue straw is what you see, the red one is where it is.', view: 'surface', hold: 13, memos: [{ at: 'seen', title: 'Seems to be here', text: 'Straight back along the light that reached you.' }, { at: 'tip', title: 'Really here', text: 'Nearly twice as deep.' }] },
      { title: 'Look through the eye', text: 'This is the view from where the eye was. The dry part and the raised image of the wet part do not line up. That is the kink.', view: 'eye', set: { real: false }, ease: 0, memos: [{ at: 'kink', title: 'The kink', text: 'Always exactly at the surface of the water.' }] },
      { title: 'Why light turns at all', text: 'Light is slower in water: about three quarters of its speed in air. When a wave front arrives at a slant, one end is slowed first while the other still runs. The whole front swings round.', view: 'front', set: { mode: 'bend', way: 'aw', angle: 50 }, ease: 0, speed: 0.6, hold: 14, memos: [{ at: 'bent', title: 'One end slows first', text: 'Like a shopping trolley with one wheel in the grass.' }, { at: 'slow', title: 'Slower, so closer together', text: 'The fronts bunch up, but none is lost.' }] },
      { title: 'More bending in oil', text: 'Light is slower still in cooking oil, so the kink is bigger. A pool fools you in the same way: the bottom is always deeper than it looks.', view: 'home', set: { mode: 'straw', fill: 'oil', real: true }, ease: 0, memos: [{ at: 'seen', text: 'The slower the light, the higher the image.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 3, section 1.3: Refraction', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/1-3-refraction' },
      { title: 'Finding the water refractive index in a swimming pool using a ruler', by: 'J. L. P. Ribeiro', year: 2020, url: 'https://doi.org/10.1590/1806-9126-rbef-2020-0081' },
    ],
  },
  {
    slug: 'how-does-a-rainbow-form',
    q: 'How does a rainbow form?',
    path: ['optics', 'light-color', 'water-cycle'],
    answer: 'Sunlight enters a raindrop, and a small part of it bounces off the back and comes out again, split into colours. This light is brightest at an angle of about 42 degrees. So only the drops that lie 42 degrees away from the shadow of your head shine at you, and together they form an arc.',
    steps: [
      { title: 'Into one raindrop', text: 'A beam of sunlight meets a drop. It bends as it enters, bounces off the back, and bends again on the way out. It leaves roughly back the way it came.', view: 'drop', set: { mode: 'drop', hit: 0.86, crowd: false }, memos: [{ at: 'entry', title: 'In', text: 'The light slows down and turns.' }, { at: 'backwall', title: 'Bounce', text: 'Part of it is reflected here. The rest is lost out of the back.' }] },
      { title: 'The colours come apart', text: 'Water slows violet light a little more than red, so violet turns a little more. The colours leave the drop side by side. Here the gap between them is drawn three times too wide.', view: 'exit', hold: 11, memos: [{ at: 'exit', title: 'Red and violet part', text: 'Red leaves at 42.4 degrees, violet at 40.7.' }] },
      { title: 'Why 42 degrees?', text: 'Light hits the drop at every height, not only in one place. The rays leave in many directions, but they crowd together near 42 degrees. In that direction the drop is brightest.', view: 'drop', set: { crowd: true }, memos: [{ at: 'exit', title: 'The crowded edge', text: 'No ray that bounces once can come out at a larger angle.' }] },
      { title: 'Thousands of falling drops', text: 'Stand with the Sun behind you. Every drop sends out its colours, but only drops in a certain direction send them to your eye. Those are the coloured ones here.', view: 'bow', set: { mode: 'bow', sun: 12, cone: true }, ease: 0, hold: 12, memos: [{ at: 'bow', title: 'These drops shine at you', text: 'A moment later they have fallen on, and others take their place.' }] },
      { title: 'All at the same angle', text: 'The centre of the bow is the shadow of your own head. Everything 42 degrees away from it makes a circle, and the ground cuts it to an arc. The person beside you sees a bow of their own.', view: 'side', hold: 13, memos: [{ at: 'shadow', title: 'Straight away from the Sun', text: 'This line runs from the Sun through your head.' }] },
      { title: 'Let the Sun sink', text: 'The lower the Sun, the higher the bow. With the Sun above 42 degrees it is below the horizon, so in summer you will not see one at noon. Outside it, a paler second bow comes from light that bounced twice.', view: 'behind', set: { sun: 2 }, ease: 5, hold: 14, memos: [{ at: 'rim', title: 'The second bow', text: 'Its colours run the other way round.' }] },
    ],
    sources: [
      { title: 'The Secrets of the Best Rainbows on Earth', by: 'S. Businger', year: 2020, url: 'https://doi.org/10.1175/bams-d-20-0101.1' },
      { title: 'The rainbow', by: 'O. Davies et al.', year: 2006, url: 'https://doi.org/10.1051/epn:2006103' },
      { title: 'University Physics Volume 3, section 1.5: Dispersion', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/1-5-dispersion' },
    ],
  },
  {
    slug: 'why-does-a-mirror-swap-left-and-right',
    q: 'Why does a mirror seem to swap left and right?',
    path: ['optics', 'vision'],
    answer: 'It does not. A mirror swaps front and back: what is nearest to the glass stays nearest. Your raised right hand stays on the right. It only seems swapped because you compare the image with a person who has walked round to face you, and that turn is what swaps left and right.',
    steps: [
      { title: 'Raise your right hand', text: 'The hand in the mirror goes up straight in front of yours, on the same side. Nothing has moved from right to left.', view: 'mirror', set: { mode: 'mirror', hold: 'hand', twin: 0, axes: false }, memos: [{ at: 'hand', title: 'Your right hand', text: 'It is on the right.' }, { at: 'hand2', title: 'Its image', text: 'Also on the right.' }] },
      { title: 'What the mirror does swap', text: 'Follow the arrows. Up stays up and right stays right. Only the red arrow turns round: you point into the mirror, and your image points out of it.', view: 'top', set: { axes: true }, hold: 12, memos: [{ at: 'nose', title: 'Front and back', text: 'The closer something is to the glass, the closer its image is.' }] },
      { title: 'Now ask a twin over', text: 'Your twin raises the same right hand, then walks round to stand where the image is. To face you, the twin has to turn. Now the raised hand is on the other side.', view: 'mirror', set: { axes: false, twin: 180 }, ease: 6, hold: 13, memos: [{ at: 'twin', title: 'A real person facing you', text: 'This is what we are used to. We expect the image to match it.' }] },
      { title: 'And what about writing?', text: 'Hold a page so that you can read it. In the mirror you see only its back. To show the writing to the mirror, you have to turn the page.', view: 'page', set: { hold: 'page', twin: 0 }, ease: 0, memos: [{ at: 'page', title: 'A normal F', text: 'You can read it. The mirror cannot see it.' }] },
      { title: 'You turn it, not the mirror', text: 'You turn the page round sideways, like a door. That turn puts its left edge on your right. The mirror shows what is in front of it, and the F looks swapped.', set: { hold: 'side' }, hold: 11, memos: [{ at: 'page2', title: 'Left and right swapped', text: 'By your hands, a moment ago.' }] },
      { title: 'Tip it over instead', text: 'Now tip the page over from top to bottom. In the mirror the F stands on its head, but left and right are fine. The mirror did the same thing both times.', set: { hold: 'over' }, hold: 12, memos: [{ at: 'page2', title: 'Upside down', text: 'Which way it looks swapped depends on which way you turned.' }] },
    ],
    sources: [
      { title: 'Mirror reversal simply explained without recourse to psychological processes', by: 'T. Tabata, S. Okuda', year: 2000, url: 'https://doi.org/10.3758/bf03210737' },
      { title: 'Much ado about mirrors', by: 'M. C. Corballis', year: 2000, url: 'https://doi.org/10.3758/bf03210736' },
      { title: 'University Physics Volume 3, section 2.1: Images Formed by Plane Mirrors', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/2-1-images-formed-by-plane-mirrors' },
    ],
  },
];
