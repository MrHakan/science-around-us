export default {
  id: 'maps',
  title: 'Maps: a round world on flat paper',
  field: 'earth',
  simple: [
    'A ball cannot be pressed flat without stretching it. So every map of the world is wrong somewhere, and somebody chose where.',
    'Hiking maps show height with lines: each joins places of the same height, and where they crowd together it is steep.',
    'Maps also leave things out. How long a coast is depends on how closely you look.',
  ],
  sections: [
    {
      title: 'No peel lies flat',
      body: [
        '<p>Peel an orange and press the peel on the table. It tears. The skin of a ball and a sheet of paper are bent in different ways, and no trick makes one into the other. If you do not want tears, you have to stretch.</p>',
        '<p>A <span class="term" data-def="A rule that gives every point of the globe its place on a flat map.">projection</span> is the rule for this stretching. There are hundreds. Some keep directions, some keep sizes, some keep neither and look pleasant. None keeps everything.</p>',
      ].join(''),
    },
    {
      title: 'The map that lies about size',
      body: [
        '<p>The map most of us know was made by Gerhard Mercator in 1569 for sailors. On it a steady compass course is a straight line, and small shapes keep their form. The price is size. The nearer to the poles, the more everything grows.</p>',
        '<p>At 60 degrees north areas are drawn four times too large, at 72 degrees about ten times. That is why Greenland seems as large as Africa, although it covers only about 7 per cent as much. The poles do not fit on the map at all.</p>',
        '<p>An <span class="term" data-def="A map on which every country has its right share of the area.">equal-area map</span> shows sizes truly and bends shapes instead. For comparing countries that is the honest choice.</p>',
      ].join(''),
    },
    {
      title: 'Height drawn as lines',
      body: [
        '<p>On a hiking map mountains have to become flat too. The trick is the <span class="term" data-def="A line on a map that joins places of the same height above the sea.">contour line</span>. Think of a lake that rises step by step. After every fifty metres you draw its shore. The drawings on top of each other are the map.</p>',
        '<p>So the distance between two lines tells you how steep it is. Close together means steep, far apart means gentle. Closed rings, one inside the other, are a hilltop. Lines that point uphill like a V mark a valley with a stream.</p>',
      ].join(''),
    },
    {
      title: 'Small maps, short coasts',
      body: [
        '<p>The <span class="term" data-def="How many times smaller the map is than the land: at 1 : 25,000 four centimetres stand for one kilometre.">scale</span> says how much smaller the map is. A small scale must leave things out: bends in a road, little bays, single houses. That is not a mistake, or nobody could read the map.</p>',
        '<p>But it changes what you measure. Each finer map shows new bays, and the coast gets longer. The area hardly changes. A coast has a size of land behind it, but no fixed length.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Mercator.</strong> At the latitude <i>φ</i> the circle round the Earth is shorter than the equator by the factor cos <i>φ</i>. The map draws all circles equally long, so it stretches by 1/cos <i>φ</i> from west to east. To keep shapes, it does the same from south to north. Areas grow by 1/cos² <i>φ</i>: 1 at the equator, 4 at 60°, 10 at 72°.</p>',
        '<p><strong>Coasts.</strong> If the length grows by the same factor each time the ruler is halved, then <i>L</i> is proportional to <i>r</i><sup>1−<i>D</i></sup>. For a smooth line <i>D</i> is 1. For the west coast of Britain it is about 1.25, for Australia 1.13, and for the island in the lab about 1.2.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The world.</strong> The Earth is taken as a perfect ball. The coastlines are coarse, and we cut the map off at 77 degrees. The globe does not really unroll like this: the lab stretches and unbends it at the same time, to show where each place goes. The area of Africa is counted in squares of one degree.</p>',
        '<p><strong>The mountain</strong> is invented, and its heights are drawn one and a half times too large. “Steepest stretch” is a mean over a short piece of the path.</p>',
        '<p><strong>The island</strong> is invented too. It is made by bending every stretch of a line at its middle, nine times over. Real coasts are shaped by waves, ice and rivers, and some are rougher than others. Below three kilometres we stop.</p>',
      ].join(''),
    },
    {
      title: 'Who decides?', deeper: true,
      body: [
        '<p>In 1569 nobody meant to make Africa small. The map was a tool for ships. It became a picture of the world later, on the walls of schools, and there it gave a wrong idea of who is large.</p>',
        '<p>In 2018 three map makers published the “Equal Earth” map, which the lab uses for true sizes. In 2026 the General Assembly of the United Nations asked, by 164 votes to 1, for maps of this kind wherever the sizes of continents matter.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Zoom out far on a map app. The bar that shows 1,000 kilometres changes its length when you move north.',
    'On a flat map Alaska looks larger than Mexico. It is smaller.',
    'A weather map uses the same trick as a hiking map: its lines join places of the same air pressure.',
    'Sea charts have lines too, for places of the same depth.',
    'The longer your ruler, the shorter your walk: an app that marks your place only once a minute cuts all the corners.',
  ],
  misconception: {
    wrong: 'A good map shows the world as it is.',
    right: 'Every flat map of the world is stretched somewhere. A good map is right in what you need it for: directions at sea, sizes when you compare countries, height when you hike.',
  },
  relation: {
    formula: '<i>k</i> = 1 / cos² <i>φ</i>',
    meaning: 'How many times too large areas are drawn on Mercator’s map at the latitude φ. At the equator k is 1, at 60 degrees it is 4, at the poles it has no limit.',
  },
  tryThis: [
    'Press “Unroll the globe” and watch what happens to the red land at the top.',
    'Move “Slide Greenland south to” down to the equator. How many times would it fit into Africa now?',
    'Switch “The map keeps” from “Directions” to “Sizes” and compare Greenland again.',
    'Choose “A mountain on paper” and move “Water up to”. The shore runs along the brown lines.',
    'Choose “The length of a coast” and press “Take a shorter ruler” until it stops. Watch both the coast and the land inside.',
  ],
  predict: {
    question: 'Greenland looks about as large as Africa on this map. You slide it down to the equator. How large will it look then?',
    options: ['As large as before', 'About half as large as Africa', 'About 7 per cent of Africa'],
    answer: 2,
    check: 'Move “Slide Greenland south to” from “where it is” down to the equator and read the second number.',
    explain: 'At the equator the map does not stretch. There Greenland has its true size, a fourteenth of Africa. Up in the north every part of it is drawn about ten times too large, or even more.',
  },
  quiz: [
    {
      q: 'On a hiking map your path crosses five brown lines within one centimetre, then none for three. What will you meet?',
      options: ['First a flat stretch, then a steep one', 'First a steep stretch, then a level one', 'Five streams, then dry ground'],
      answer: 1,
      why: 'Each line is a step in height. Five lines close together mean a steep climb or drop. Where no line is crossed, the height hardly changes.',
    },
    {
      q: 'You want to show in class which countries have the most forest. Which world map is best?',
      options: ['One that keeps areas right', 'One that keeps compass directions right', 'Any, they all show the same world'],
      answer: 0,
      why: 'You compare areas, so areas must be true. On a sailors’ map Canada and Russia would look far too large next to Brazil or Congo.',
    },
    {
      q: 'Two books give different lengths for the same coast. What is the most likely reason?',
      options: ['One of the books has copied wrongly', 'The sea has risen in between', 'They measured with maps of different detail'],
      answer: 2,
      why: 'A finer map shows more bays, and following them makes the coast longer. Both numbers can be right, each for its own ruler.',
    },
  ],
  sources: [
    { title: 'Map Projections: A Working Manual (USGS Professional Paper 1395)', by: 'J. P. Snyder', year: 1987, url: 'https://pubs.usgs.gov/pp/1395/report.pdf' },
    { title: 'What different world maps get right - and what they get wrong', by: 'J. Lukiv (BBC News)', year: 2026, url: 'https://www.bbc.com/news/articles/cly5r60v4mro' },
    { title: 'Topographic Map Symbols', by: 'USGS', url: 'https://pubs.usgs.gov/gip/TopographicMapSymbols/topomapsymbols.pdf' },
    { title: 'Fractal dimension of coastline of Australia', by: 'A. Husain et al.', year: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7973742/' },
    { title: 'How Long Is the Coast of Britain? Statistical Self-Similarity and Fractional Dimension', by: 'B. Mandelbrot', year: 1967, url: 'https://doi.org/10.1126/science.156.3775.636' },
  ],
};
