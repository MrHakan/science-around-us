export default [
  {
    slug: 'what-if-one-bacterium-kept-doubling',
    q: 'What if one bacterium could double for two days?',
    path: ['populations', 'microbes', 'scale'],
    answer: 'With a doubling every twenty minutes, one bacterium would become a heap thousands of times heavier than the Earth. It never happens, because food and room run out after a few hours. Doubling starts out small and harmless, and that is what makes it so easy to underestimate.',
    steps: [
      { title: 'One becomes two', text: 'This is one gut bacterium, a thousandth of a millimetre wide. With plenty of food and warmth it splits in two about every twenty minutes. Then the two become four, and the four become eight.', view: 'home', set: { mode: 'double', hours: 1.02, tau: 20, flask: false }, ease: 7, hold: 12, memos: [{ at: 'heap', title: 'After an hour: eight', text: 'It looks harmless.' }] },
      { title: 'The first hours: nothing to see', text: 'After eight hours there are 17 million. Together they are as big as a grain of salt. If you had looked away until now, you would have missed nothing.', set: { hours: 8 }, ease: 6, hold: 12, memos: [{ at: 'twin', title: 'A grain of salt', text: 'The picture zooms out, so that the heap still fits.' }] },
      { title: 'Next morning, a house', text: 'After 24 hours, one bacterium would have become a heap taller than a house. Every new doubling adds more than everything that was there before.', set: { hours: 22.8 }, ease: 8, hold: 14, memos: [{ at: 'twin', title: 'The house shrinks', text: 'Twenty minutes later it would be only 80 % as big beside the heap.' }] },
      { title: 'After 43 hours, a planet', text: 'Before the second day is over, the heap is as big as the Earth. By hour 48 it would weigh over 3,000 Earths. The bacterium has done nothing special. It only kept doubling, 144 times.', set: { hours: 43 }, ease: 8, hold: 15, memos: [{ at: 'twin', title: 'The Earth', text: 'The curve below has steps of a million billion. On an ordinary scale it would look like a wall.' }] },
      { title: 'What really happens', text: 'Now we give it one litre of broth, and nothing else. The number grows as before, then stops after about fourteen hours: the food is gone. The heap is as big as a sugar cube. In nature the brake usually comes much sooner.', set: { flask: true, hours: 20 }, ease: 5, hold: 15, memos: [{ at: 'heap', title: 'Full stop', text: 'Two thousand billion bacteria, and no food for more.' }] },
      { title: 'An island without wolves', text: 'It works the same with large animals. In 1944, people brought 29 reindeer to an island in the Bering Sea. Nineteen years later there were 6,000, and they had eaten the lichen bare. Then came a hard winter. When researchers returned in 1966, they counted 42.', view: 'island', set: { mode: 'island', food: 'lichen', hard: true, year: 1966 }, ease: 11, hold: 18, memos: [{ at: 'bones', title: 'The food was gone', text: 'Some researchers think that the weather played the larger part.' }] },
    ],
    sources: [
      { title: 'Biology 2e, section 45.3: Environmental Limits to Population Growth', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/45-3-environmental-limits-to-population-growth' },
      { title: 'The Introduction, Increase, and Crash of Reindeer on St. Matthew Island', by: 'D. R. Klein', year: 1968, url: 'https://doi.org/10.2307/3798981' },
      { title: 'St. Matthew Island reindeer crash revisited: Their demise was not nigh—but then, why did they die?', by: 'F. L. Miller et al.', year: 2005, url: 'https://doi.org/10.7557/2.25.4.1783' },
      { title: 'When Reindeer Paradise Turned to Purgatory', by: 'N. Rozell, Geophysical Institute, University of Alaska Fairbanks', url: 'https://www.gi.alaska.edu/alaska-science-forum/when-reindeer-paradise-turned-purgatory-0' },
    ],
  },
  {
    slug: 'will-the-number-of-people-stop-growing',
    q: 'Will the number of people on Earth ever stop growing?',
    path: ['populations', 'ecosystems', 'evidence'],
    answer: 'Probably yes, within this century. Families have become much smaller almost everywhere. The UN expects a peak of about 10.3 billion people in the 2080s, followed by a slow decline. How high it goes depends mostly on how many children people will have.',
    steps: [
      { title: 'All of us in 1950', text: 'Here stand all the people of the year 1950, 2.5 billion. One figure is 50 million people. Children are in front, very old people at the back. Many were born, but many also died young, so the rows thin out quickly.', view: 'people', set: { mode: 'people', time: 1950, kids: 2.05 }, memos: [{ at: 'babies', title: 'Many children', text: 'A woman had five children on average.' }] },
      { title: 'Today: eight billion', text: 'Vaccines, clean water and more food let far more children grow up. For a time families stayed large all the same. So the number of people more than tripled within 75 years.', set: { time: 2025 }, ease: 8, hold: 14, memos: [{ at: 'parents', title: 'The parents', text: 'Never before have there been so many people of this age.' }] },
      { title: 'Families have shrunk', text: 'Look at the front row: it is no longer wider than the one behind it. Women now have about 2.2 children on average. School, jobs for women and children who survive are the main reasons. The number of babies has already stopped growing.', view: 'people', set: { time: 2028 }, memos: [{ at: 'babies', title: 'No more growth here', text: 'About 130 million babies are born each year. The number has stopped rising.' }] },
      { title: 'Why it still goes up', text: 'The UN expects the crowd to grow for almost sixty more years, because the back rows fill up. Those who are young today grow old, and every row they leave is filled again. That is momentum, like a ship that has stopped its engine.', set: { time: 2075 }, ease: 9, hold: 15, memos: [{ at: 'elders', title: 'Growth at the back', text: 'By 2080 there will be more people over 65 than children under 18.' }] },
      { title: 'Half a child more', text: 'Now you choose. With 2.5 children per woman there would be more than 13 billion people in 2100, and still growing. A small number, passed on through three generations.', set: { time: 2100, kids: 2.5 }, ease: 5, hold: 14, memos: [{ at: 'parents', title: 'They count twice', text: 'More daughters today mean more mothers tomorrow.' }] },
      { title: 'Half a child less', text: 'With 1.5 children per woman the number peaks around 2050 and falls to about 7 billion. Many countries are already below that. Nobody knows which way it will go, but nearly all forecasts agree: the time of fast growth is over.', set: { kids: 1.5 }, ease: 5, hold: 15, memos: [{ at: 'row', title: 'Top-heavy', text: 'Fewer young people have to care for more old ones.' }] },
    ],
    sources: [
      { title: 'World Population Prospects 2024', by: 'United Nations, Population Division', year: 2024, url: 'https://population.un.org/wpp/' },
      { title: 'Human population growth and the demographic transition', by: 'J. Bongaarts', year: 2009, url: 'https://doi.org/10.1098/rstb.2009.0137' },
      { title: 'The world population explosion: causes, backgrounds and projections for the future', by: 'J. Van Bavel', year: 2013, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3987379/' },
    ],
  },
];
