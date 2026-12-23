export default {
  id: 'lightning',
  title: 'Thunder and lightning',
  field: 'earth',
  simple: [
    'In a thundercloud, bits of ice bump into each other. This pulls plus and minus charge apart, as rubbing a balloon does.',
    'When too much charge has gathered, the air can no longer hold it back. A giant spark jumps: lightning.',
    'The spark heats the air so suddenly that it explodes. That is thunder. It reaches you later, because sound is slower than light.',
  ],
  sections: [
    {
      title: 'A cloud that charges itself',
      body: [
        '<p>Walk over a carpet, touch a door handle, and a tiny spark jumps. Two things touched, a little charge changed sides, and it wanted to go back. A thundercloud does the same with ice.</p>',
        '<p>A thundercloud is ten kilometres high, and most of it is colder than freezing. Fast rising air holds up lumps of <span class="term" data-def="Soft hail: ice crystals that have gathered frozen droplets until they are crumbly white lumps a few millimetres wide.">soft hail</span>. Tiny ice crystals fly past and bounce off them. The crystals leave with a positive charge, the hail keeps the negative one.</p>',
        '<p>Then the wind sorts them. Light crystals go to the top, heavy hail stays below. After half an hour there can be a hundred million volts between the parts of the cloud.</p>',
      ].join(''),
    },
    {
      title: 'How the spark finds its way',
      body: [
        '<p>Air is an <span class="term" data-def="A material that hardly lets electric current pass, such as rubber, glass or dry air.">insulator</span>, but only up to a point. When the electric push gets too strong, it makes the few loose electrons in the air so fast that they knock out more and more others. Then the air conducts.</p>',
        '<p>First a dim channel grows out of the cloud, called the <span class="term" data-def="The dim, branching channel that grows through the air in jumps and prepares the way for the bright flash.">leader</span>. It moves in jumps and branches again and again. Near the ground, sparks from trees and roofs reach up to it. The first one that touches it closes the way. Now the charge pours through, and the whole channel lights up from the bottom to the top.</p>',
        '<p>Often the same channel lights up three or four times. That is why lightning seems to tremble. About three out of four flashes never leave the clouds.</p>',
      ].join(''),
    },
    {
      title: 'Where thunder comes from',
      body: [
        '<p>The channel is about as thin as a thumb. Within a few millionths of a second the air in it becomes almost 30,000 °C hot, five times as hot as the surface of the Sun. It cannot expand quietly in so short a time. It bursts apart, and this blow travels through the air as thunder.</p>',
        '<p>Light comes to you at once. Sound takes about three seconds for each kilometre. So count the seconds and divide by three. Beyond some 15 or 20 kilometres you usually see the flash but hear nothing.</p>',
      ].join(''),
    },
    {
      title: 'Safe and unsafe places',
      body: [
        '<p>Lightning looks for an easy way to the ground, and tall things help it. So keep away from single trees, hilltops, open fields and water. If you can hear thunder, the next bolt can reach you.</p>',
        '<p>A house with wires and pipes is safe. So is a car with a metal roof. The metal leads the current round you, and inside a metal shell there is no electric push. This is called a <span class="term" data-def="A closed shell or net of metal. The charges in the metal shift until no electric push is left inside.">Faraday cage</span>.</p>',
        '<p>Somebody who was struck does not carry any charge afterwards. You can touch them at once, and quick help with heart massage often saves their life.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1750 Benjamin Franklin proposed a test: put a pointed iron rod high up under a storm cloud and see whether you can draw sparks from it. In May 1752 this was done in a garden at Marly-la-Ville near Paris, and it worked. Lightning was electricity. A year later Georg Wilhelm Richmann was killed in Saint Petersburg while he measured the charge from such a rod.</p>',
        '<p>In 1836 Michael Faraday built a room of wire mesh and metal foil, charged it until sparks flew from the outside, and sat in it with his instruments. They showed nothing at all. In the 20th century laboratories let ice crystals bounce off soft hail and measured the charge of single collisions.</p>',
        '<p>One riddle is left. The electric push that balloons measure in clouds is about ten times too weak to start a spark in air. How a flash really begins is still a matter of research.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>In the cloud:</strong> the pieces of ice are drawn many thousand times too large, and there are far too few of them. The charging takes seconds and not half an hour. Real clouds often have a third, smaller zone with positive charge near the bottom. The flash is slowed down about a hundred times, it lights up only once, and the tower is too tall.</p>',
        '<p><strong>Flash and thunder:</strong> time runs at the true speed, and the distances are real. The figure, the trees and the houses are much too large. Wind and layers of warm and cold air, which bend the sound, are left out.</p>',
        '<p><strong>Hit a car:</strong> the electric push is worked out on a grid, in one plane through the middle of the car, as it is before the strike. The windows count as part of the metal shell. In a real car a little of the push gets in through the glass, but not enough to harm you. The yellow dots only show the way of the current. It really lasts less than a second.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The spark at the door handle in winter is lightning in miniature, and its crackle is a tiny thunder.',
    'Tall buildings have a metal rod on the roof and a thick wire to the ground, so that the current takes this way.',
    'Aeroplanes are hit about once a year. The metal skin leads the current round the passengers.',
    'A microwave oven is a Faraday cage the other way round. Its metal walls keep the waves in.',
  ],
  misconception: {
    wrong: 'Lightning never strikes the same place twice.',
    right: 'It does. Tall towers are hit dozens of times each year, and a single flash often runs through the same channel three or four times.',
  },
  relation: {
    formula: '<i>d</i> ≈ <i>t</i> / 3',
    meaning: 'd is the distance of the lightning in kilometres, t the time between flash and thunder in seconds. Sound covers 343 metres each second in air at 20 °C, which is close to one third of a kilometre.',
  },
  tryThis: [
    'Watch the blue curve in “In the cloud”. Each time the charge gets near the dashed line, the air breaks down and most of the charge is gone.',
    'Turn “Rising air” down to 5 m/s. The hail falls out of the cloud, and there is no more lightning.',
    'Choose “Flash and thunder” and move “Distance of the lightning”. Press “Lightning!” and count along until you hear the thunder.',
    'Change “Air temperature” from −10 °C to 40 °C. The thunder comes a little sooner in warm air.',
    'Choose “Hit a car”, switch on “Show the electric push” and change “The body is made of”. Look at the arrows in the car.',
  ],
  predict: {
    question: 'You see a flash and count twelve seconds until you hear the thunder. How far away was the lightning?',
    options: ['About 1 km', 'About 4 km', 'About 12 km'],
    answer: 1,
    check: 'Choose “Flash and thunder”, set “Distance of the lightning” to 4 km and press “Lightning!”.',
    explain: 'Sound needs about three seconds for each kilometre, and twelve divided by three is four. The light itself needs no time worth counting. At 4 km you are well within reach of the next bolt.',
  },
  quiz: [
    {
      q: 'What charges a thundercloud?',
      options: [
        'Raindrops that rub against the air',
        'Sunlight that falls on the top of the cloud',
        'Ice crystals that bounce off soft hail',
      ],
      answer: 2,
      why: 'At each collision a little charge changes sides. The rising air then carries the light crystals up and leaves the heavy hail below.',
    },
    {
      q: 'Why does thunder rumble for many seconds, although the flash is so short?',
      options: [
        'Sound from the far parts of the long bolt arrives later',
        'The air keeps on exploding for a while after the flash',
        'Thunder is made by clouds that bump together',
      ],
      answer: 0,
      why: 'A bolt is kilometres long. All of it makes sound at the same moment, but the sound has different distances to travel to your ear.',
    },
    {
      q: 'What protects you in a car that is hit by lightning?',
      options: [
        'The rubber tyres',
        'The metal shell round you',
        'The speed of the car',
      ],
      answer: 1,
      why: 'The current stays in the metal skin and then jumps past the tyres to the ground. A car with a plastic body would not protect you, although it has the same tyres.',
    },
  ],
  sources: [
    { title: 'The physics of lightning', by: 'J. R. Dwyer, M. A. Uman', year: 2014, url: 'https://doi.org/10.1016/j.physrep.2013.09.004' },
    { title: 'Severe Weather 101: Lightning Basics', by: 'NOAA National Severe Storms Laboratory', year: 2025, url: 'https://www.nssl.noaa.gov/education/svrwx101/lightning/' },
    { title: 'What is Lightning?', by: 'US National Weather Service, Melbourne', url: 'https://www.weather.gov/mlb/what_is_lightning' },
    { title: 'On the initiation of lightning in thunderclouds', by: 'A. Chilingarian et al.', year: 2017, url: 'https://doi.org/10.1038/s41598-017-01288-0' },
    { title: 'Lightning Safety Tips and Resources', by: 'US National Weather Service', year: 2024, url: 'https://www.weather.gov/safety/lightning' },
  ],
};
