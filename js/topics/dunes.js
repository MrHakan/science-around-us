export default {
  id: 'dunes',
  title: 'Dunes and singing sand',
  field: 'earth',
  simple: [
    'Wind does not carry sand far or high. It drives the grains along in small hops, close to the ground.',
    'A dune loses sand on its windward side and gains it on its sheltered side. So the whole hill moves.',
    'Ripples in dry sand grow where hopping grains strike. And in a few places sliding sand gives off a deep hum.',
  ],
  sections: [
    {
      title: 'Sand travels in hops',
      body: [
        '<p>Fine dust can float in the air for days. Sand is too heavy for that. In a strong wind a grain leaves the ground, flies about half a metre and comes down again at a low angle. This hopping is called <span class="term" data-def="The way sand travels in the wind: in long, low hops from the ground to the ground.">saltation</span>.</p>',
        '<p>On landing the grain bounces and knocks a few others out of the ground. Some of them are caught by the wind and hop along too. That is why blowing sand on a beach stings your shins but seldom your face.</p>',
      ].join(''),
    },
    {
      title: 'How a hill of sand moves',
      body: [
        '<p>On the gentle <span class="term" data-def="The side from which the wind blows.">windward side</span> the hopping grains climb to the crest. Behind it the air is calm. The sand drops and piles up until the slope is about 34 degrees steep. Then it slides down in small avalanches. This steep side is the <span class="term" data-def="The steep, sheltered side of a dune, on which sand slides down.">slip face</span>.</p>',
        '<p>So sand is taken away behind and added in front. The dune keeps its shape and moves on, while most of its grains lie still inside. A grain at the front is buried, waits for years and comes to light again at the back.</p>',
        '<p>Tall dunes are slow. They need more sand for each metre, but the wind brings them no more than it brings the small ones.</p>',
      ].join(''),
    },
    {
      title: 'Ripples are not small dunes',
      body: [
        '<p>Ripples in dry sand lie a hand’s width or so apart and are only millimetres high. They need no crest with calm air behind it. They come from the hail of grains that strikes at a slant. The side of a bump that faces the wind is hit more, throws more sand forward, and the bump grows.</p>',
        '<p>A bed of sand can be covered with them within minutes. A dune takes far longer. The ripples in shallow water look alike, but there the water itself moves the sand, not the splash of grains.</p>',
      ].join(''),
    },
    {
      title: 'When sand hums',
      body: [
        '<p>In some deserts a sand slide gives off a loud, deep tone. Travellers wrote about it many centuries ago. The <span class="term" data-def="How many times something swings back and forth in one second, measured in hertz.">frequency</span> mostly lies between 70 and 105 <span class="term" data-def="The unit of frequency: one swing a second.">hertz</span>, near the lowest notes of a man’s singing voice.</p>',
        '<p>Researchers agree that the sound comes from sliding, dry sand with grains of like size. The grains move in step, and the surface shakes the air. They do not agree on what makes them move in step and what chooses the note: the size of the grains, or the layers in the dune.</p>',
        '<p>Beach sand that squeaks under your feet is something else. Its tone is about ten times higher and very short.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Speed of a dune.</strong> The wind carries the volume <i>Q</i> of sand a year through each metre of width. In the simplest picture a dune of height <i>H</i> moves by <i>c</i> = <i>Q</i>/<i>H</i>. Measurements in Peru fit <i>c</i> = <i>Q</i>/(<i>H</i> + <i>H</i><sub>0</sub>) better. With <i>Q</i> = 85 m² a year and <i>H</i><sub>0</sub> = 1.8 m, a dune of 10 m moves 85/11.8 = 7.2 m a year.</p>',
        '<p><strong>Ripples.</strong> If <i>s</i> is the slope towards the wind and <i>β</i> the angle at which the grains come in, a place is hit 1 + <i>s</i>/tan <i>β</i> times as often as flat ground. At 12 degrees a slope of 1 in 20 already gets about a quarter more.</p>',
        '<p><strong>The hum.</strong> In sliding sand a grain of diameter <i>d</i> passes over its lower neighbours about <i>f</i> = 0.4 · √(<i>g</i>/<i>d</i>) times a second. For 0.18 mm that is 93 hertz.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The dune</strong> has a fixed, smooth shape and always the same wind. Its sizes and speeds follow measurements in Peru; real dunes scatter widely. The hopping grains are drawn hundreds of times too large, too slow and too high. Real dunes lose sand at their horns, collide and split. The lab lets the small one pass by.</p>',
        '<p><strong>The ripples</strong> are calculated from the slanting hail, the short hops and sand that rolls downhill. We chose how far the short hops go, how strongly the hail follows the slope, and how fast time runs, so that the distances fit measurements. The wind speeds are rough. The strike angle is about 10 to 15 degrees in nature. The other angles are there to test the idea.</p>',
        '<p><strong>The humming slope</strong> is a sketch. Sixty grains beat at a rate set by their size and pull each other towards a common beat. How strongly they do that is our choice, and so is the mixture at which the hum breaks down. The sound you hear is made from these sixty grains. It shows one of the two explanations, not the winner.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Ralph Bagnold, a British officer, drove through the Libyan desert in the years around 1930 and later built a wind tunnel for sand. His book of 1941, “The Physics of Blown Sand and Desert Dunes”, is still cited in new papers today.</p>',
        '<p>In 2007 a group in California listened to a dune with 96 sensors and explained the hum by a loose upper layer. In 2012 a group in Paris let sand from Morocco and Oman slide over a hard plate. It hummed as well, with no dune beneath it.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'On a windy beach your footprints are gone within minutes, and fresh ripples cover the place.',
    'Marram grass on the coast slows the wind near the ground. Sand settles in it, and the dune stays where it is.',
    'Roads and railways in deserts have to be cleared of sand, or fences are built to catch it.',
    'Slanting layers in many sandstone cliffs are the slip faces of dunes that wandered there long ago.',
  ],
  misconception: {
    wrong: 'The wind pushes the whole dune along like a sledge.',
    right: 'Only a thin skin of sand moves. It is taken from the back and laid down at the front. The sand inside lies still until the back of the dune reaches it.',
  },
  relation: {
    formula: '<i>c</i> = <i>Q</i> / (<i>H</i> + <i>H</i><sub>0</sub>)',
    meaning: 'The speed c of a dune is the sand Q that the wind carries through each metre of width in a year, divided by its height H plus a small constant length. Twice as much sand means twice the speed.',
  },
  tryThis: [
    'Press “Start again” and watch both dunes set off. The small one is well ahead after a few seconds.',
    'Turn on “Saw the dune open”. The slanting layers stay on the spot while the dune passes over them.',
    'Choose “Ripples in the sand”, press “Smooth the sand” and “Let it blow for ten minutes”. Read the distance from crest to crest.',
    'Do the same with “Grains come in at an angle of” at 60 degrees. The sand stays flat.',
    'Choose “The humming slope”, set “How mixed the sizes are” to 0 and then to 80, and press “Hear it” each time.',
  ],
  predict: {
    question: 'Two dunes start side by side in the same wind. One is 10 metres high, the other 3. Which one is further on after five years?',
    options: ['The tall one, it catches more wind', 'The small one', 'Neither, the wind moves both alike'],
    answer: 1,
    check: 'Press “Start again” and compare the speeds of the two dunes.',
    explain: 'The wind carries about the same amount of sand over each metre of both. The small dune needs less of it to move on by a metre. It makes about 18 metres a year here, the tall one 7.',
  },
  quiz: [
    {
      q: 'You bury a coin deep inside a wandering dune. What happens to it?',
      options: ['It travels along with the dune', 'It sinks to the ground within days', 'It stays there and comes to light at the back years later'],
      answer: 2,
      why: 'Only the surface moves. The inside of the dune lies still while the dune is taken apart at the back. When the windward side reaches the coin, it lies free.',
    },
    {
      q: 'Why is the sheltered side of a dune about 34 degrees steep?',
      options: ['Dry sand slides when the slope gets steeper', 'The wind presses it into that shape', 'The grains stick together at this angle'],
      answer: 0,
      why: 'Sand keeps falling on the upper edge and makes the slope steeper. At about 34 degrees friction between the grains no longer holds it, and it slides.',
    },
    {
      q: 'Two people hear a sand slide. One dune hums, the other only hisses. What is a likely reason?',
      options: ['The second dune is further from the sea', 'The grains of the second dune are of very mixed size', 'The first dune is hollow inside'],
      answer: 1,
      why: 'For a clear tone very many grains have to move in step. Grains of very different size do not manage that. Damp sand would be another reason.',
    },
  ],
  sources: [
    { title: 'The physics of wind-blown sand and dust', by: 'J. F. Kok et al.', year: 2012, url: 'https://arxiv.org/abs/1201.4353' },
    { title: 'Selection of dune shapes and velocities. Part 1: Dynamics of sand, wind and barchans', by: 'B. Andreotti et al.', year: 2002, url: 'https://arxiv.org/abs/cond-mat/0201103' },
    { title: 'Direct numerical simulations of aeolian sand ripples', by: 'O. Durán et al.', year: 2014, url: 'https://arxiv.org/abs/1411.1959' },
    { title: 'Singing-sand avalanches without dunes', by: 'S. Dagois-Bohy et al.', year: 2012, url: 'https://doi.org/10.1029/2012GL052540' },
    { title: 'Booming Sand Dunes', by: 'M. L. Hunt, N. M. Vriend', year: 2010, url: 'https://doi.org/10.1146/annurev-earth-040809-152336' },
  ],
};
