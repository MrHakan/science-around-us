export default {
  id: 'mechanisms',
  title: 'Clever mechanisms',
  field: 'physics',
  simple: [
    'A mechanism is a set of parts that pass on and change movement. Locks, gears and sewing machines are full of them.',
    'Gears trade force for way: half the push means twice as many turns.',
    'Timing matters too. In a sewing machine a hook has to catch a loop of thread at exactly the right moment.',
  ],
  sections: [
    {
      title: 'Parts that work hand in hand',
      body: [
        '<p>Machines are built of simple helpers: levers, wheels, screws, springs. A <span class="term" data-def="Parts joined so that the movement of one forces a certain movement of the others.">mechanism</span> joins them so that one movement leads to another. Turn a crank, and a needle goes up and down. Push in a key, and five pins rise.</p>',
        '<p>No mechanism gives you energy for nothing. It can turn a small force over a long way into a large force over a short way, or the other way round. Some of the energy always goes into friction.</p>',
      ].join(''),
    },
    {
      title: 'Reading a shape',
      body: [
        '<p>A <span class="term" data-def="A lock in which spring-loaded pins in two pieces block a turning plug until a key lifts them to the right height.">pin tumbler lock</span> reads the shape of its key. The idea is about 4,000 years old. In ancient Egypt large wooden locks had pins that fell into a bolt. In the 19th century Linus Yale and his son of the same name made it small and precise. The flat key with teeth dates from the 1860s.</p>',
        '<p>What the lock checks is a row of heights. That makes it a relative of the password. More pins mean more possible keys.</p>',
      ].join(''),
    },
    {
      title: 'Translating a movement',
      body: [
        '<p>In a bicycle a chain links two toothed wheels. The ratio of their teeth is the <span class="term" data-def="How many times one wheel turns for one turn of the other; for toothed wheels the ratio of their teeth.">gear ratio</span>. It says how often the back wheel turns for one turn of the pedals. The rider chooses it so that the legs keep a good pace.</p>',
        '<p>The same trick sits in clocks, drills, cars and wind turbines. There the slow wings turn a fast generator.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Keys.</strong> With <i>n</i> pins and 8 depths each there are 8<sup><i>n</i></sup> keys: 512 for three pins, 32,768 for five.</p>',
        '<p><strong>Gears.</strong> With 40 teeth in front and 20 behind, the wheel turns 40/20 = 2 times for each turn of the pedals. With 2.1 metres around the wheel that is 4.2 metres. With 40 teeth behind it is 2.1 metres and needs half the push.</p>',
        '<p><strong>Power.</strong> The power <i>P</i> is the push <i>F</i> times the way of the pedal in a second. At 88 turns a minute and cranks of 17 centimetres the pedal moves 1.57 metres in a second. 100 watts then need 64 newtons, like a weight of 6.5 kilograms.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The lock</strong> is simplified. Real locks have grooves along the key, special pins and other safeguards. They also use fewer keys than the lab counts, because some combinations are weak or too alike.</p>',
        '<p><strong>The bicycle.</strong> Rider and bicycle weigh 85 kilograms together. There is no wind. The chain loses nothing, while a real one turns a few percent into heat. In reality you do not push evenly: the force is large when the pedal goes down and small at the top and bottom. The band of 60 to 100 turns is a rule of thumb.</p>',
        '<p><strong>The sewing machine.</strong> The parts are drawn large and far apart so that the loop can be seen. A real hook is wrapped closely around the bobbin case and turns twice for each stitch in many machines. The first round makes the stitch, the second runs empty.</p>',
      ].join(''),
    },
    {
      title: 'Who invented the sewing machine?', deeper: true,
      body: [
        '<p>No single person did. In 1846 Elias Howe patented a machine in the USA whose needle had its eye at the point. A shuttle carried a second thread through the loop. Others had had similar ideas before him. The courts later upheld his claim to this combination.</p>',
        '<p>In 1851 Allen Wilson replaced the shuttle by a turning hook. A year later came the bobbin that stays in its place while the loop goes round it. Many machines still sew like this today.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Look at your door key: the depths of its notches are the number that the lock checks.',
    'Shift to an easier gear before the hill, not in the middle of it. Under full load the chain changes badly.',
    'If a seam has loops on the underside, the upper thread is usually too loose or badly threaded.',
    'A hand whisk or a salad spinner has gears too: one turn of the crank makes several turns of the basket.',
  ],
  misconception: {
    wrong: 'In a low gear you need less energy to climb a hill.',
    right: 'You need the same energy, and the same power for the same speed. The low gear only shares it out: a smaller push, but more turns.',
  },
  relation: {
    formula: '<i>i</i> = <i>z</i><sub>front</sub> / <i>z</i><sub>back</sub>',
    meaning: 'z is the number of teeth. The ratio i says how often the back wheel turns for one turn of the pedals. The larger it is, the farther you roll and the harder you push.',
  },
  tryThis: [
    'Set “Key” to “Another one” and press “Turn the key”. Look at which pins stand too high or too low.',
    'Take the right key and move “Key pushed in” slowly from 0 to 100. The pins ride over the teeth.',
    'Choose “Bicycle gears”, set “The road climbs by” to 8 and find a gear with which your legs turn faster than 35 times a minute.',
    'Now raise “You put in” to 200 watts. Which gear feels right?',
    'Choose “A sewing machine” and move “One stitch” slowly from 40 to 100. Follow the red loop.',
  ],
  predict: {
    question: 'You ride uphill with 100 watts and change to a gear that is half as large. What happens in the lab?',
    options: ['You ride twice as fast', 'You ride at half the speed', 'The speed stays, the push is halved'],
    answer: 2,
    check: 'Choose “Bicycle gears”, set “The road climbs by” to 8 and change “Teeth on the back wheel” from 20 to 40.',
    explain: 'The speed depends on your power and the hill. The gear only shares out the power differently: twice as many turns with half the push.',
  },
  quiz: [
    {
      q: 'Four of five pins stand at the right height, the fifth a little too high. What does the plug do?',
      options: ['It stays blocked', 'It turns with a little more force', 'It turns four fifths of the way'],
      answer: 0,
      why: 'The fifth pin sticks across the edge of the plug like a bolt. One is enough. So the lock asks for all heights at the same time.',
    },
    {
      q: 'What happens to the loop of the upper thread in a sewing machine?',
      options: ['It is tied by a tiny gripper', 'It is led once round the bobbin', 'It is glued to the cloth'],
      answer: 1,
      why: 'The hook widens the loop and leads it round the loose bobbin. After that the lower thread lies inside the loop, and pulling tight locks both.',
    },
    {
      q: 'The chain runs over 40 teeth in front and 10 behind. How often does the back wheel turn for one turn of the pedals?',
      options: ['A quarter of a turn', 'Once', 'Four times'],
      answer: 2,
      why: 'The chain passes on tooth for tooth. Forty teeth in front move forty behind, and that is four rounds with ten teeth each.',
    },
  ],
  sources: [
    { title: 'Linus Yale: Cylinder Lock', by: 'Lemelson-MIT Program', url: 'https://lemelson.mit.edu/resources/linus-yale' },
    { title: '1846: Elias Howe Jr.’s Sewing Machine Patent Model', by: 'Smithsonian, National Museum of American History', url: 'https://www.si.edu/object/1846-elias-howe-jrs-sewing-machine-patent-model%3Anmah_630930' },
    { title: '1851: Allen B. Wilson’s Patent Model of a Sewing Machine', by: 'Smithsonian, National Museum of American History', url: 'https://www.si.edu/object/1851-allen-b-wilsons-patent-model-sewing-machine%3Anmah_1071027' },
    { title: 'Freely Chosen Cadence is Increased during Repeated Bouts of Submaximal Ergometer Pedalling', by: 'A. Schmidt et al.', year: 2022, url: 'https://doi.org/10.70252/PQEW7182' },
  ],
};
