export default [
  {
    slug: 'how-do-kidneys-clean-your-blood',
    q: 'How do your kidneys clean your blood?',
    path: ['kidneys', 'membranes', 'blood'],
    answer: 'They do not pick out the dirt. Each kidney has about a million tiny sieves that squeeze water and all small molecules out of the blood, good and bad. Long tubes then take back almost everything useful. What nobody fetches back, mainly waste and a little water, becomes urine.',
    steps: [
      { title: 'Two fists of tissue', text: 'Your kidneys lie left and right of the spine, just under the ribs. They weigh about 300 grams together, yet a fifth of the blood your heart pumps goes to them. Blood comes in through the red vessel and leaves through the blue one.', view: 'body', set: { mode: 'day', back: true, sugar: 5 }, act: 'restart', memos: [{ at: 'kidneyPair', title: 'Two kidneys', text: 'Thin pipes lead from here down to the bladder.' }] },
      { title: 'One filter out of a million', text: 'Cut a kidney open and look at a speck of it. It is packed with filters like this one, about a million in each kidney. Every filter is a knot of vessels with a long tube attached.', view: 'home', set: { mode: 'tube' }, memos: [{ at: 'slice', title: 'Real scan', text: 'The black ring marks where our filter sits.' }] },
      { title: 'Squeezed through a sieve', text: 'The vessel leading in is wider than the one leading out, so the blood is under pressure in the knot. Water, salt, sugar and waste are pressed through fine holes. Blood cells and large proteins do not fit and stay behind.', view: 'sieve', memos: [{ at: 'tuft', title: 'Too big to pass', text: 'Red cells and violet proteins go round the knot and out again.' }, { at: 'blood', text: 'Wide on the way in, narrow on the way out.' }] },
      { title: 'The tube takes the good things back', text: 'Now the useful things are fetched home. Pumps in the wall of the tube carry back all the sugar and most of the salt, and water follows. Watch the yellow dots: none gets past the first bends. Half of the green waste stays in the tube.', view: 'tube', hold: 14, memos: [{ at: 'fetch', title: 'Back to the blood', text: 'Two thirds of the work is done in this first stretch.' }, { at: 'waste', title: 'Green stays', text: 'Urea, a waste product from protein.' }] },
      { title: 'A whole day of it', text: 'Together the sieves press out 180 litres a day, eighteen buckets full. All the liquid of your blood goes through about sixty times. Of those 180 litres, only one and a half end up in the bottle.', view: 'day', set: { mode: 'day' }, act: 'restart', hold: 15, memos: [{ at: 'buckets', title: 'Squeezed out', text: 'And all but a hundredth of it taken back.' }, { at: 'bottle', title: 'Urine', text: 'What is left over after a day.' }] },
      { title: 'If nothing came back', text: 'Switch the taking back off, and the first bucket is not even a third full when all the liquid of the blood is gone. That would take 24 minutes. It sounds wasteful to throw everything out first, but this way many unknown poisons leave as well.', set: { back: false }, act: 'restart', hold: 13, memos: [{ at: 'plasma', title: 'Running dry', text: 'The blood holds only about three litres of liquid.' }] },
    ],
    sources: [
      { title: 'Anatomy and Physiology 2e, ch. 25.5: Physiology of Urine Formation', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/25-5-physiology-of-urine-formation' },
      { title: 'Single-Nephron Glomerular Filtration Rate in Healthy Adults', by: 'A. Denic et al.', year: 2017, url: 'https://doi.org/10.1056/NEJMoa1614329' },
      { title: 'Your Kidneys & How They Work', by: 'National Institute of Diabetes and Digestive and Kidney Diseases', year: 2018, url: 'https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work' },
    ],
  },
  {
    slug: 'why-is-urine-darker-on-a-hot-day',
    q: 'Why is your urine darker on a hot day?',
    path: ['kidneys', 'homeostasis', 'water-cycle'],
    answer: 'You sweat, and your body is short of water. The brain notices and sends out a hormone that opens water gates in the kidneys, so more water goes back into the blood. The yellow dye of the day is then dissolved in much less water, and the urine looks darker.',
    steps: [
      { title: 'A mild day', text: 'This person drinks a little under two litres. They lose some water with the breath and the rest as urine, which fills the glass on the right. The strip beside it shows the colours urine can have. This one is pale yellow.', view: 'water', set: { mode: 'water', heat: 20, drink: 1.8 }, act: 'restart', memos: [{ at: 'jug', title: 'Always the same dye', text: 'The body makes about the same amount of yellow dye every day.' }] },
      { title: 'Then it gets hot', text: 'At 33 degrees the skin sweats away more than three litres a day. The person drinks as much as before. In the chart the water in the body sinks, and the blood gets slightly saltier.', set: { heat: 33 }, act: 'restart', hold: 13, memos: [{ at: 'sweat', title: 'Sweat', text: 'It cools you, but the water is gone.' }] },
      { title: 'The brain sends a message', text: 'Cells in the brain taste how salty the blood is. A change of one hundredth is enough. They release a hormone called ADH, drawn as violet dots, which travels with the blood to the last tubes of the kidney.', memos: [{ at: 'brain', title: 'Alarm: too salty', text: 'The same cells also make you thirsty.' }] },
      { title: 'The water gates open', text: 'In the wall of the tube the hormone opens more and more gates. The tissue around it is very salty, and water moves to where the salt is. So the water leaves the tube and returns to the blood. The dye cannot follow.', view: 'duct', hold: 12, memos: [{ at: 'pores', title: 'Only water fits', text: 'The gate is a channel so narrow that water passes in single file.' }] },
      { title: 'Less water, same dye', text: 'Half as much water is left for the same dye, so the urine is dark. The kidney can save a lot of water but it cannot make any. It needs at least half a litre a day to flush the waste out.', view: 'jug', speed: 1.6, memos: [{ at: 'jug', title: 'Dark amber', text: 'A sign to drink something.' }] },
      { title: 'Drink more, and it turns pale', text: 'Same heat, but now six litres to drink. The blood stays as it should be, hardly any hormone is sent, and most gates close. The extra water runs through, and the urine is pale again.', view: 'water', set: { drink: 6 }, act: 'restart', hold: 14, memos: [{ at: 'pores', title: 'Closed gates', text: 'What the body does not need stays in the tube.' }] },
    ],
    sources: [
      { title: 'Urine colour change as an indicator of change in daily water intake: a quantitative analysis', by: 'E. T. Perrier et al.', year: 2016, url: 'https://doi.org/10.1007/s00394-015-1010-2' },
      { title: 'Anatomy and Physiology 2e, ch. 26.2: Water Balance', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/26-2-water-balance' },
      { title: 'Aquaporins in the Kidney: From Molecules to Medicine', by: 'S. Nielsen et al.', year: 2002, url: 'https://doi.org/10.1152/physrev.00024.2001' },
    ],
  },
];
