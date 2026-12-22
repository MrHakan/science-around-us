export default {
  id: 'earth-interior',
  title: 'Inside the Earth',
  field: 'earth',
  simple: [
    'The Earth is built like a peach: a thin skin of rock, a thick layer of hot rock, and a heavy core of iron.',
    'We know this from earthquakes. Their waves run through the whole planet and carry news of what they have passed.',
    'The magnitude tells how strong a quake is. One step more means ten times the swing and about 32 times the energy.',
  ],
  sections: [
    {
      title: 'A planet in layers',
      body: [
        '<p>We live on the <span class="term" data-def="The thin outer layer of solid rock: about 7 km thick under the sea, 30 to 70 km under the continents.">crust</span>. Compared with the whole Earth it is thinner than the shell of an egg. Below lies the <span class="term" data-def="The thick layer of hot, solid rock between the crust and the core.">mantle</span>, 2,900 kilometres of hot rock. It is solid, but over millions of years it creeps, a little like very stiff dough.</p>',
        '<p>Then comes the <span class="term" data-def="The middle of the Earth, made mostly of iron: liquid outside, solid inside.">core</span>. It is made mostly of iron, and it is about as hot as the surface of the Sun. The outer part is liquid. The inner part is even hotter, and yet it is solid, because the weight of the whole planet squeezes it together.</p>',
      ].join(''),
    },
    {
      title: 'Seeing with earthquakes',
      body: [
        '<p>Knock on a melon and you hear whether it is ripe. Earthquakes knock on the Earth. Their waves run through it and shake the ground on the other side by less than a hair’s breadth. Thousands of instruments called <span class="term" data-def="An instrument that writes down how the ground shakes.">seismographs</span> feel them.</p>',
        '<p>There are two kinds of waves in the deep rock. P waves squeeze and stretch the rock, like a push that runs through a queue of people. S waves shake it from side to side, like a wave in a rope. P waves are faster. S waves need something stiff, so they cannot cross a liquid.</p>',
        '<p>On the far side of the Earth the S waves are missing. Something liquid is in their way: the outer core. P waves get through, but they bend as they enter the core, and so there is a ring where they do not arrive either. From the width of this ring we know how large the core is.</p>',
      ].join(''),
    },
    {
      title: 'How far away was it?',
      body: [
        '<p>You can tell how far away a storm is by counting the seconds between lightning and thunder. The same trick works for earthquakes. The P wave comes first and the S wave follows. For quakes that are not too far away, every second between them stands for about eight kilometres.</p>',
        '<p>One station gives only the distance. Three stations give three circles on the map, and the quake is where the circles meet.</p>',
      ].join(''),
    },
    {
      title: 'What the magnitude tells you',
      body: [
        '<p>The <span class="term" data-def="A number for the size of an earthquake. One step more means ten times the swing of the ground.">magnitude</span> is one number for one quake, wherever you stand. A step of one means that the ground swings ten times as far. The energy grows by about 32 times. Two steps make a thousand.</p>',
        '<p>What you feel is another matter. It depends on how near and how deep the quake is, on the ground under your house, and on the house itself. Soft wet ground shakes much more than rock.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1889 an instrument in Potsdam, near Berlin, wrote down an earthquake that had happened in Japan. So waves could cross the whole Earth. In 1906 Richard Oldham saw that they are held up in the middle: the Earth has a core. Harold Jeffreys showed in 1926 that the core must be liquid. Ten years later Inge Lehmann explained some faint waves with an inner core, in which waves run faster. That it is solid was shown only in 1971, from the way the whole Earth rings after great quakes.</p>',
        '<p>Charles Richter made the first magnitude scale in 1935 for quakes in California. For large quakes it no longer works well. Since 1979 seismologists use the moment magnitude, which comes from the size of the broken patch, the slip and the stiffness of the rock. Newspapers still like to say “Richter scale”.</p>',
        '<p>In 2021 the same method showed that Mars has a liquid core as well. A single seismograph, carried there by the InSight lander, was enough.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Through the Earth” uses PREM, a model in which the Earth is the same in all directions. It shows direct waves only. Real records are full of echoes from the core, the surface and other layers, and part of an S wave turns into a P wave at the core and back again. Some P waves also creep round the edge of the core into the shadow. The surface waves in the chart are placed by a simple rule.</p>',
        '<p>In “Two kinds of waves” the ground is one kind of rock, and its swinging is drawn about a hundred thousand times too large. In “How strong?” a strand of spaghetti stands for a quake of magnitude 5; only the comparison is meant, not the real force. The broken patch and the slip are averages; real quakes of the same magnitude differ a lot.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Some phones warn you of an earthquake: they feel the fast P wave some seconds before the slower S wave arrives.',
    'Engineers send small waves into the ground to look for water, oil or a firm place for a bridge.',
    'Doctors do much the same with ultrasound: echoes show what is inside without cutting.',
    'Hot springs and volcanoes bring up a little of the heat from below.',
  ],
  misconception: {
    wrong: 'Under the crust the Earth is an ocean of glowing liquid rock.',
    right: 'The mantle is solid rock. S waves run right through it, and they could not cross a liquid. Only the outer core is liquid, and it is iron.',
  },
  relation: {
    formula: '<i>r</i> · sin <i>i</i> ⁄ <i>v</i> = constant',
    meaning: 'Snell’s law for a round Earth. Along one ray, the distance r from the centre times the sine of its angle to the vertical, divided by the wave speed v, stays the same. Where v grows with depth, the ray curves back up.',
  },
  tryThis: [
    'In “Through the Earth”, press “Start an earthquake” and follow the blue P waves and the yellow S waves.',
    'Drag “Station, distance from the quake” from 5° to 180° and watch P and S in the chart. S disappears beyond about 100°.',
    'Set “Inside the Earth” to “The same rock everywhere”. The rays become straight and there is no silent place left.',
    'Choose “Two kinds of waves”, set the ground to “Rock, then liquid” and press “Shake the ground”. Only the P wave goes on.',
    'Choose “How strong?” and drag “Magnitude, right” from 6 to 8.',
  ],
  predict: {
    question: 'You move the station to the far side of the Earth, 150° from the quake. Which waves will it write down on the direct way?',
    options: ['P waves only', 'S waves only', 'P waves and S waves'],
    answer: 0,
    check: 'In “Through the Earth”, set “Station, distance from the quake” to 150° and look at the chart.',
    explain: 'The way there leads through the outer core. It is liquid, so S waves end at its edge. P waves can cross it.',
  },
  quiz: [
    {
      q: 'You feel a light jolt, and ten seconds later the strong shaking begins. About how far away is the quake?',
      options: ['About 10 kilometres', 'About 80 kilometres', 'About 800 kilometres'],
      answer: 1,
      why: 'The jolt was the P wave, the shaking the S wave. Each second between them means about eight kilometres.',
    },
    {
      q: 'Why do we think that the outer core is liquid?',
      options: ['A drill brought up some melted iron', 'Volcanoes throw it out as lava', 'S waves do not come through it'],
      answer: 2,
      why: 'S waves need something stiff. They stop at the core. Lava comes from much closer, from the upper mantle and the crust, and it is rock, not iron.',
    },
    {
      q: 'Town A had a quake of magnitude 5, town B one of magnitude 7. How do their energies compare?',
      options: ['B has about 1,000 times as much', 'B has about 100 times as much', 'B has a little more than A'],
      answer: 0,
      why: 'Each step means about 32 times the energy. Two steps make 32 × 32, about a thousand. The ground swings 100 times as far.',
    },
  ],
  sources: [
    { title: 'Preliminary reference Earth model', by: 'A. M. Dziewonski, D. L. Anderson', year: 1981, url: 'https://doi.org/10.1016/0031-9201(81)90046-7' },
    { title: 'Revisiting Seismological Discoveries of the Inner Core', by: 'A. T. Ringler et al.', year: 2025, url: 'https://doi.org/10.1785/0220250069' },
    { title: 'Seismic detection of the martian core', by: 'S. C. Stähler et al.', year: 2021, url: 'https://doi.org/10.1126/science.abi7730' },
    { title: 'A moment magnitude scale', by: 'T. C. Hanks, H. Kanamori', year: 1979, url: 'https://doi.org/10.1029/JB084iB05p02348' },
    { title: 'Earthquake Magnitude, Energy Release, and Shaking Intensity', by: 'US Geological Survey', url: 'https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity' },
  ],
};
