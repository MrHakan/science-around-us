export default [
  {
    slug: 'why-is-venus-hotter-than-mercury',
    q: 'Why is Venus hotter than Mercury, though it is farther from the Sun?',
    path: ['other-worlds', 'greenhouse', 'atmosphere'],
    answer: 'Venus wears a blanket. Its air is about 90 times as heavy as ours and consists almost entirely of carbon dioxide, which lets hardly any heat out. Mercury has no air at all: it gets very hot by day and loses the heat again at night.',
    steps: [
      { title: 'Noon on Mercury', text: 'You stand on the planet nearest to the Sun. The ground is 430 °C hot, enough to melt lead. The sky is black, because there is no air that could spread the light.', view: 'home', set: { mode: 'stand', world: 'mercury' }, memos: [{ at: 'visitor', title: 'No air', text: 'Nothing to breathe, no wind, no sound.' }] },
      { title: 'Venus is hotter still', text: 'Venus is almost twice as far from the Sun. But here it is 464 °C, by day and by night, even at the poles. The air presses as hard as water 900 metres deep in the sea.', view: 'home', set: { world: 'venus' }, memos: [{ at: 'special', title: 'A lander from 1982', text: 'It sent pictures for two hours. Then the heat had won.' }] },
      { title: 'Most sunlight never gets in', text: 'Here are both planets as cut blocks. Bright clouds throw back three quarters of the light. In the end, Venus takes in less sunlight per square metre than the Earth does.', view: 'oven', set: { mode: 'oven', air: 100, night: false }, ease: 0, memos: [{ at: 'clouds', title: 'Clouds of acid', text: 'From outside they make Venus the brightest planet in our sky.' }] },
      { title: 'But the heat cannot get out', text: 'The warm ground gives off infrared light, shown as red dots. Carbon dioxide catches it and sends it on in any direction, again and again. So the ground must get very hot before enough heat escapes at the top.', view: 'trapped', hold: 13, memos: [{ at: 'heat', title: 'Caught again', text: 'On its way up, heat is swallowed and given off many times.' }] },
      { title: 'Test: take the gas away', text: 'Without the greenhouse gas, but with the same bright clouds, Venus would cool down to about 45 degrees below zero. The blanket makes a difference of 500 degrees.', view: 'oven', set: { air: 0 }, ease: 5, hold: 13, memos: [{ at: 'venusT', title: 'Colder than Antarctica', text: 'Same Sun, same distance, same clouds.' }] },
      { title: 'Now let night fall', text: 'Mercury’s bare ground loses its heat straight into space and drops to 180 degrees below zero. Venus, with its gas back, does not even notice the night.', view: 'oven', set: { air: 100, night: true }, ease: 1, hold: 13, memos: [{ at: 'mercuryT', title: '600 degrees colder', text: 'Hot by day, freezing at night.' }, { at: 'venusT', text: 'Still 464 °C.' }] },
    ],
    sources: [
      { title: 'Comparison of the greenhouse effect between Earth and Venus using multiple atmospheric layer models', by: 'W. S. Liu', year: 2020, url: 'https://doi.org/10.1051/e3sconf/202016704002' },
      { title: 'Astronomy 2e, section 10.3: The Massive Atmosphere of Venus', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/10-3-the-massive-atmosphere-of-venus' },
      { title: 'Venus Fact Sheet', by: 'NASA', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html' },
    ],
  },
  {
    slug: 'did-mars-have-rivers',
    q: 'Did Mars once have rivers?',
    path: ['other-worlds', 'rivers', 'rocks'],
    answer: 'Yes. More than three and a half billion years ago water flowed on Mars, filled lakes and built deltas. The dry valleys, the layers of mud and round pebbles are still there. Later most of the air escaped into space, and what water was left froze or dried up.',
    steps: [
      { title: 'A desert with a strange shape', text: 'This is Jezero crater on Mars, simplified. It is dry, dusty and far below freezing. But at the end of a valley lies a fan of sand and mud, just like the delta of a river on Earth.', view: 'river', set: { mode: 'river', era: 1, cut: false }, ease: 0, memos: [{ at: 'fan', title: 'A delta without a river', text: 'Seen from space, it was the reason to land here.' }, { at: 'robot', text: 'The rover Perseverance has explored it since 2021.' }] },
      { title: 'Turn back 3.8 billion years', text: 'Water comes down the valley, breaks through the crater wall and fills a lake. Where the river runs into still water, it slows down and drops its sand and mud.', view: 'river', set: { era: 0.45 }, ease: 7, hold: 13, memos: [{ at: 'channel', title: 'The river', text: 'It carried stones and mud from the hills outside.' }] },
      { title: 'Layer upon layer', text: 'Cut open, the delta shows how it grew. Sloping beds slid down into the lake, one in front of the other. Flat beds settled on top. Only flowing water that meets a lake makes this pattern.', view: 'delta', set: { era: 0.66, cut: true }, ease: 3, hold: 13, memos: [{ at: 'layers', title: 'Sloping beds', text: 'The rover found them in the cliffs, just as geologists know them from Earth.' }] },
      { title: 'Stones that were rolled', text: 'Back to today. In some rocks there are round pebbles, stuck together by old mud. Wind cannot lift stones like that. They got their shape while a river rolled them along.', view: 'rover', set: { era: 1, cut: false }, ease: 3, hold: 12, memos: [{ at: 'pebbles', title: 'Smooth and round', text: 'Like pebbles in a stream bed on Earth.' }] },
      { title: 'Why it dried up', text: 'Mars is small. It lost its magnetic shield early, and little by little the solar wind carried most of its air away. Today the air is so thin that a puddle would boil and freeze at once.', view: 'home', set: { mode: 'stand', world: 'mars' }, hold: 12, memos: [{ at: 'visitor', title: 'Less than one percent', text: 'Without the suit your body would swell and you would faint within seconds.' }] },
    ],
    sources: [
      { title: 'Perseverance rover reveals an ancient delta-lake system and flood deposits at Jezero crater, Mars', by: 'N. Mangold et al.', year: 2021, url: 'https://doi.org/10.1126/science.abl4051' },
      { title: 'The Pace of Fluvial Meanders on Mars and Implications for the Western Delta Deposits of Jezero Crater', by: 'M. G. A. Lapôtre, A. Ielpi', year: 2020, url: 'https://doi.org/10.1029/2019AV000141' },
      { title: 'Astronomy 2e, section 10.5: Water and Life on Mars', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/10-5-water-and-life-on-mars' },
    ],
  },
  {
    slug: 'what-are-saturns-rings',
    q: 'What are Saturn’s rings made of?',
    path: ['other-worlds', 'orbits', 'comets'],
    answer: 'Of countless pieces of nearly pure water ice, from the size of a grain to that of a house. Each piece circles Saturn on its own orbit like a small moon. The rings are 280,000 kilometres wide, but in most places only about ten metres thick.',
    steps: [
      { title: 'Wide as a road to the Moon', text: 'From one edge of the rings to the other it is 280,000 kilometres, two thirds of the way from here to the Moon. They look like a solid disc with grooves, like an old record.', view: 'rings', set: { mode: 'rings', place: 'far', solid: false }, act: 'mark', memos: [{ at: 'ring', title: 'Is it one piece?', text: 'The gravity of Saturn gives the answer.' }] },
      { title: 'Test: one solid plate', text: 'Suppose it were one stiff plate. All of it would turn at the same rate. Then the inner edge would be too slow to stay up, and the outer edge so fast that it flies off. The plate would break at once.', view: 'band', set: { solid: true }, act: 'mark', hold: 13, memos: [{ at: 'innerEdge', title: 'Too slow', text: 'It would fall towards Saturn.' }, { at: 'outerEdge', title: 'Too fast', text: 'It would fly outwards.' }] },
      { title: 'Each piece goes its own way', text: 'So let every piece keep its own orbit. We mark a straight line in red. The inner pieces move at 23 kilometres per second, the outer ones at 17. In a few hours the line winds up into a spiral.', view: 'rings', set: { solid: false }, act: 'mark', hold: 13, memos: [{ at: 'line', title: 'Overtaken on the inside', text: 'The nearer to Saturn, the faster.' }] },
      { title: 'Fly in among them', text: 'Close up, the rings are a crowd of snowballs. Neighbours move almost together. They bump into each other softly, at a few millimetres per second. Speed is not a problem here, as long as you go along with them.', view: 'near', set: { place: 'near' }, hold: 12, memos: [{ at: 'ice', title: 'Water ice', text: 'With a little dust, which gives some rings a tan.' }, { at: 'suitNear', text: 'You, for comparison.' }] },
      { title: 'Seen from the side, almost gone', text: 'Soft bumps have pressed the crowd flat. The rings are only about ten metres thick. A sheet of paper with the same proportions would be nearly three kilometres wide.', view: 'edge', set: { place: 'far' }, act: 'mark', hold: 12, memos: [{ at: 'thin', title: 'Exactly from the side', text: 'About every 15 years we see them like this from the Earth.' }] },
      { title: 'A moon that came too close?', text: 'Near a planet, its pull stretches a moon until it breaks. The pieces spread along their orbits and become a ring. How and when it happened to Saturn is not settled: guesses range from 100 million to more than four billion years ago.', view: 'rings', act: 'moon', hold: 15, memos: [{ at: 'crumbs', title: 'Torn apart', text: 'The near side is pulled harder than the far side.' }] },
    ],
    sources: [
      { title: 'The Composition of Saturn’s Rings', by: 'K. E. Miller et al.', year: 2024, url: 'https://doi.org/10.1007/s11214-024-01104-y' },
      { title: 'Astronomy 2e, section 12.5: Planetary Rings (and Enceladus)', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/12-5-planetary-rings-and-enceladus' },
      { title: 'Compositional Evolution of Saturn’s Rings Due to Meteoroid Bombardment', by: 'J. N. Cuzzi, P. R. Estrada', year: 1998, url: 'https://doi.org/10.1006/icar.1997.5863' },
    ],
  },
];
