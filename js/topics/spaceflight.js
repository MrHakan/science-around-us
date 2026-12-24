export default {
  id: 'spaceflight',
  title: 'Up into space and back',
  field: 'earth',
  simple: [
    'A rocket is almost all fuel. It throws away empty tanks and engines so as not to carry them along.',
    'On the way home the air is the brake. It is squeezed in front of the capsule and glows with heat.',
    'Some rocket parts come back and land upright. Their engine must stop them exactly at the ground.',
  ],
  sections: [
    {
      title: 'The trouble with the weight',
      body: [
        '<p>To stay in an <span class="term" data-def="A path round the Earth on which a thing falls all the time without ever hitting the ground.">orbit</span> a ship needs almost 8 kilometres a second. On the way up air and gravity cost extra, so a rocket has to be able to win about 9.4. The fuel for that is heavy. And fuel that is burnt later has to be lifted first, by still more fuel.</p>',
        '<p>So the weight grows out of all proportion. Rockets are therefore built in <span class="term" data-def="A part of a rocket with its own tanks and engines that is dropped when it is empty.">stages</span>. Each has its own tanks and engines. When one is empty, it is dropped. The Saturn V, which took people to the Moon, had three.</p>',
      ].join(''),
    },
    {
      title: 'Braking with air',
      body: [
        '<p>Whoever comes back has to lose all this speed again. The energy in each kilogram would be enough to melt it several times over. Most of it must therefore go somewhere else: into the air.</p>',
        '<p>In front of the capsule a <span class="term" data-def="A thin layer in which air is suddenly squeezed because something moves through it faster than sound.">shock wave</span> forms. The air there is squeezed so hard that it glows. A blunt front pushes this hot layer ahead of itself. That is why capsules come back with their broad side first. What heat still arrives is taken up by the <span class="term" data-def="A layer on the front of a spacecraft that keeps heat away, often by charring and wearing off.">heat shield</span>.</p>',
      ].join(''),
    },
    {
      title: 'Landing on a flame',
      body: [
        '<p>For a long time dropped stages were lost. Since 2015 first stages have come back from launches of satellites and landed on their own engines. They can fly again. That saves building a new one each time, but some fuel has to be kept for the landing.</p>',
        '<p>An empty booster is light, and its engine is strong. Even throttled down it pushes harder than the booster weighs. So it cannot hang in the air and settle slowly. It must reach the ground at the very moment when its speed is zero.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Rocket equation.</strong> The speed won is Δ<i>v</i> = <i>u</i> · ln(<i>m</i><sub>before</sub> / <i>m</i><sub>after</sub>). Here <i>u</i> is the speed of the exhaust. For the first part: 2.8 km/s · ln(2808 / 770) = 3.6 km/s. All three parts together make 12.3. In one piece it would be 8.4.</p>',
        '<p><strong>Energy.</strong> At 7.8 kilometres a second each kilogram carries ½ · 7800² = 30 million joules. From the Moon, at 11, it is 60 million.</p>',
        '<p><strong>Braking.</strong> To stop from the speed <i>v</i> with the braking <i>a</i> takes the way <i>v</i>² / (2<i>a</i>). From 250 metres a second with 18 metres a second squared that is about 1,700 metres.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The rocket.</strong> Weights are rounded values of the Saturn V. The exhaust speeds are averages. Air and gravity are not worked out, they only appear in the line for the orbit. In truth a rocket built in one piece would be designed differently from the start.</p>',
        '<p><strong>The capsule.</strong> Its glow is an estimate with a formula for blunt bodies, and the path is simplified. On the way from the Moon the lab stays below the 2,500 degrees and more that were reached at the edge of the Apollo shield. For the pointed shape the numbers are rougher still. The Sun’s light and the glow of the air itself are left out.</p>',
        '<p><strong>The booster.</strong> Weight, fuel and thrust are chosen so that they are similar to a real one. Real boosters brake with several burns, the first of them high up. The wind here is a gentle rocking to and fro. The lab runs twice as fast as reality.</p>',
      ].join(''),
    },
    {
      title: 'From fireworks to the Moon', deeper: true,
      body: [
        '<p>The rocket equation was worked out by several people independently. It is mostly named after Konstantin Tsiolkovsky, a Russian teacher who published it in 1903. He also described rockets in several parts.</p>',
        '<p>In the 1950s nobody knew how to bring people home through the heat. Pointed models melted in tests. Julian Allen showed that a blunt shape is better, because the shock wave then stands off from the body. All capsules since then have been built this way.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A bicycle pump gets warm when you pump fast. That is squeezed air, as in front of a capsule.',
    'Shooting stars glow for the same reason. They are mostly grains no larger than a pea.',
    'Balance a broom on your hand: you have to move the hand under it all the time. The engine of a booster does the same.',
    'On a long hike it pays to eat the heavy food first. Then you carry less for the rest of the way.',
  ],
  misconception: {
    wrong: 'A capsule glows because the air rubs along it.',
    right: 'The heat comes mainly from air that is squeezed in front of it. Friction along the sides plays a small part.',
  },
  relation: {
    formula: 'Δ<i>v</i> = <i>u</i> · ln(<i>m</i><sub>before</sub> / <i>m</i><sub>after</sub>)',
    meaning: 'Δv is the speed the rocket wins, u the speed of its exhaust. What counts is how many times heavier it is before burning than after. Dropping empty parts makes the lower number smaller.',
  },
  tryThis: [
    'Press “Launch”. Then turn off “Empty parts are dropped” and launch again. Compare the speed won.',
    'Raise “Load at the top” to 120. Can the rocket still reach the Moon?',
    'Choose “Coming home” and press “Enter the air”, first with “Blunt”, then with “Pointed”.',
    'Choose “Landing upright”, set “Engine starts at” to 1500 and press “Let it land”. Then find the lowest height that still works.',
    'Turn off “It balances itself” and press “Let it land”.',
  ],
  predict: {
    question: 'The engine of the falling booster starts at 1,200 metres instead of 2,200. What happens in the lab?',
    options: ['It lands softly and saves fuel', 'It hits the ground too fast', 'It hovers above the ground'],
    answer: 1,
    check: 'Choose “Landing upright”, set “Engine starts at” to 1200 and press “Let it land”.',
    explain: 'The engine pushes with full force, but the way is too short. To save fuel you would start as late as possible, but not a moment later.',
  },
  quiz: [
    {
      q: 'Why does the rocket drop its empty first part?',
      options: ['It would only be dead weight', 'It could catch fire', 'It has to land first'],
      answer: 0,
      why: 'Tanks and engines of the first part weigh more than 130 tonnes. Without them the remaining fuel gives far more speed.',
    },
    {
      q: 'Which side of a capsule goes first when it returns?',
      options: ['The pointed top', 'It does not matter', 'The broad, blunt side'],
      answer: 2,
      why: 'The blunt side holds the hot, squeezed air at a distance. A point would run into it and get far hotter.',
    },
    {
      q: 'Why can such a booster not hover above the ground?',
      options: ['Its legs are much too short', 'Even its weakest thrust is too strong', 'The air there is too thin'],
      answer: 1,
      why: 'Empty, the booster is light. Even the weakest thrust is more than its weight. If it stopped too high, it would start to rise again.',
    },
  ],
  sources: [
    { title: 'Ideal Rocket Equation', by: 'NASA Glenn Research Center', url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/ideal-rocket-equation/' },
    { title: 'Saturn Launch Vehicles (press information)', by: 'NASA', url: 'https://www.nasa.gov/wp-content/uploads/static/history/alsj/02_Saturn_Launch_Vehicles_pp8-14.pdf' },
    { title: 'Core Area of Expertise: Entry Systems', by: 'NASA Ames Research Center', url: 'https://www.nasa.gov/ames/core-area-of-expertise-entry-systems/' },
    { title: 'Autonomous Precision Landing of Space Rockets', by: 'L. Blackmore', year: 2016, url: 'https://www.nae.edu/164334/Autonomous-Precision-Landing-of-Space-Rockets' },
  ],
};
