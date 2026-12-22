export default [
  {
    slug: 'why-are-cars-built-to-crumple',
    q: 'Why are cars built to crumple?',
    path: ['collisions', 'energy', 'materials'],
    answer: 'A crash hurts because you stop so suddenly. A front that folds up lets the car stop over a longer distance and a longer time, so the force on the people inside is much smaller. The cabin around them must stay stiff.',
    steps: [
      { title: 'Fifty kilometres per hour', text: 'A car drives into a wall at 50 kilometres per hour. That is as fast as if it had fallen from about ten metres, the third floor of a house. Car and dummy both have to lose all this speed.', view: 'crash', set: { mode: 'crash', kmh: 50, crumple: 60, belt: true }, act: 'crash', speed: 0.12, hold: 10, memos: [{ at: 'person', title: 'Moves with the car', text: 'The dummy has exactly the same speed.' }] },
      { title: 'The front folds up', text: 'The bumper stops at once. Behind it, the front folds up like a paper lantern, and that lets the rest of the car roll on for another 60 centimetres. The box around the people is much stiffer and keeps its shape.', act: 'crash', speed: 0.29, hold: 11, memos: [{ at: 'zone', title: 'Made to break', text: 'Bending metal uses up the energy of motion.' }, { at: 'cabin', title: 'Must not break', text: 'Room to survive.' }] },
      { title: 'Slow is soft', text: 'Now look at the dummy. The seat belt stretches a little and holds it back. The stop takes about 120 thousandths of a second, roughly a blink of an eye. The belt pulls with 12 times the dummy’s weight. That hurts, but most people survive it.', view: 'dummy', act: 'crash', speed: 0.27, hold: 12, memos: [{ at: 'person', title: 'Held by the belt', text: 'It ties the body to the slowly stopping cabin.' }] },
      { title: 'A front of solid steel', text: 'Old cars were often stiff at the front. Here only 10 centimetres give way. The car looks far better after the crash, but the stop takes less than half the time, and the force on the dummy more than doubles.', view: 'crash', set: { crumple: 10 }, act: 'crash', speed: 0.21, hold: 11, memos: [{ at: 'zone', title: 'Hardly bent' , text: 'So the people take the blow.' }, { at: 'person', text: 'Now 28 times its own weight.' }] },
      { title: 'Without a belt', text: 'The crumple zone is back, but the belt is open. The car slows down and the dummy does not. It flies on until it hits the dashboard, and that stops it within a few centimetres. The force is eight times higher than with the belt.', view: 'dummy', set: { crumple: 60, belt: false }, act: 'crash', speed: 0.31, hold: 11, memos: [{ at: 'person', title: 'Too late', text: 'The slow stop of the car did not help.' }] },
      { title: 'The same loss, spread out', text: 'In every crash the dummy loses the same momentum, which is its mass times its speed. Nobody can change that. But engineers can choose how long it takes. More time means less force: that is the whole idea of crumple zones, belts, airbags and helmets.', view: 'crash', set: { crumple: 100, belt: true }, act: 'crash', speed: 0.36, hold: 12, memos: [{ at: 'person', title: 'Eight times its weight', text: 'With a full metre of crumple zone.' }] },
    ],
    sources: [
      { title: 'Investigation of Functionality of Vehicle Crumple Zones Recovered after a Traffic Accident', by: 'V. Lukoševičius et al.', year: 2023, url: 'https://doi.org/10.3390/app13031686' },
      { title: 'Analytical Approach for Vehicle Body Structures Behaviour Under Crash at Aspects of Overloading and Crumple Zone Length', by: 'D. Kurpisz et al.', year: 2023, url: 'https://doi.org/10.2478/ama-2023-0008' },
      { title: 'University Physics Volume 1, section 9.2: Impulse and Collisions', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/9-2-impulse-and-collisions' },
    ],
  },
  {
    slug: 'why-does-a-newtons-cradle-keep-count',
    q: 'How does Newton’s cradle know how many balls to throw?',
    path: ['collisions', 'energy', 'waves'],
    answer: 'It does not count. What comes in must go out: the same momentum and the same energy of motion. One fast ball could carry the momentum of two, but it would need twice the energy. Only two balls at the old speed get both right.',
    steps: [
      { title: 'One in, one out', text: 'Five steel balls hang in a row and touch each other. Lift the first one and let go. It hits the row and stops dead. At the other end, one ball flies off, as fast as the first one came in.', view: 'cradle', set: { mode: 'cradle', lift: 1, slow: false, cheat: false }, act: 'swing', speed: 0.17, hold: 11, memos: [{ at: 'firstball', title: 'Stops', text: 'It has given everything away.' }, { at: 'lastball', title: 'Goes', text: 'With the same speed.' }] },
      { title: 'Two in, two out', text: 'Now let two balls go. This time two leave on the other side. It looks as if the row could count. But there is nobody in there who knows how many balls came.', set: { lift: 2 }, act: 'swing', speed: 0.17, hold: 11, memos: [{ at: 'lastball', title: 'A pair again', text: 'Both at the old speed.' }] },
      { title: 'A push runs through the row', text: 'Here the hit is slowed down several hundred times. Each ball is squashed by a tiny bit, springs back and pushes the next one. The push runs through the steel in far less than a thousandth of a second.', view: 'hit', set: { lift: 1, slow: true }, act: 'swing', speed: 0.28, hold: 11, memos: [{ at: 'middle', title: 'Orange: squeezed', text: 'Each ball only passes the push on.' }] },
      { title: 'Why not one ball, twice as fast?', text: 'Let us cheat. Two balls come in, but only one flies out, with double speed. Its momentum fits: half the mass, twice the speed. But the energy does not fit. Twice the speed means four times the energy per ball, so the total has doubled.', view: 'cradle', set: { lift: 2, slow: false, cheat: true }, act: 'swing', speed: 0.17, hold: 12, memos: [{ at: 'momentum', title: 'Fits', text: 'The same as before the hit.' }, { at: 'energy', title: 'Does not fit', text: 'Where should the red part come from?' }] },
      { title: 'Three in, three out', text: 'Without the trick, both columns fit again. With three balls something odd happens: the middle ball comes in with the first group and leaves with the second. It never stops, because only that gives the right momentum and the right energy.', set: { lift: 3, cheat: false }, act: 'swing', speed: 0.165, hold: 11, memos: [{ at: 'middle', title: 'In and out', text: 'This ball belongs to both groups.' }] },
      { title: 'The cradle slowly forgets', text: 'Listen to a real cradle: every click carries a little energy away, and the balls get slightly warm. After many hits the trick falls apart. In the end all five balls swing gently together, and then they rest.', set: { lift: 1 }, act: 'swing', speed: 2.6, hold: 13, memos: [{ at: 'lastball', title: 'All together now', text: 'The clicks have become soft.' }] },
    ],
    sources: [
      { title: 'Rocking Newton’s cradle', by: 'S. Hutzler et al.', year: 2004, url: 'https://doi.org/10.1119/1.1783898' },
      { title: 'University Physics Volume 1, section 9.4: Types of Collisions', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/9-4-types-of-collisions' },
      { title: 'Stokes’s Cradle: Newton’s Cradle with Liquid Coating', by: 'C. M. Donahue, C. M. Hrenya, R. H. Davis', year: 2010, url: 'https://doi.org/10.1103/physrevlett.105.034501' },
    ],
  },
];
