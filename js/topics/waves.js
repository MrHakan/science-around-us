export default {
  id: 'waves',
  title: 'Waves carry energy, not matter',
  field: 'physics',
  simple: [
    'A wave is a travelling pattern that carries energy and information, while the water or air itself only wobbles in place.',
    'Every wave has a height, a spacing between crests, and a number of crests passing each second. Its speed depends on what it travels through.',
    'When two waves overlap, they add up or cancel out — creating ripple patterns, musical beats, and noise-cancelling headphones.',
  ],
  sections: [
    {
      title: 'What moves when a wave passes',
      body: [
        '<p>Drop a pebble into a still pond and rings of ripples race toward the bank. Yet a cork floating on the water does not ride the ripple to shore. It bobs up and down in almost the same spot and settles back once the rings pass.</p>',
        '<p>Every <span class="term" data-def="A travelling disturbance that carries energy and information without carrying the material along with it.">wave</span> in a material works that way, from ocean swells to earthquake tremors and sound. The pattern carries energy and information from place to place, while the material itself stays put.</p>',
      ].join(''),
    },
    {
      title: 'Height, spacing, and crests per second',
      body: [
        '<p>Four plain numbers describe any regular wave:</p>',
        '<ul> <li><strong><span class="term" data-def="The greatest distance the material moves from its resting spot. Taller ripples and louder sounds have larger amplitudes.">Amplitude</span></strong> — how far the material moves from its resting spot. Taller ripples and louder sounds have larger amplitudes.</li> <li><strong><span class="term" data-def="The distance from one wave crest to the next crest, or one squashed zone to the next.">Wavelength</span></strong> — the distance from one crest to the next crest.</li> <li><strong><span class="term" data-def="How many full wave cycles pass a point each second, measured in hertz.">Frequency</span></strong> — how many full cycles pass a point each second, measured in hertz.</li> <li><strong>Wave speed</strong> — how fast a crest moves forward, set by the material carrying it.</li> </ul>',
        '<p>Sound in dry air at room temperature travels at about 343 metres per second. Human ears hear frequencies from about 20 hertz up to 20 000 hertz. That corresponds to sound wavelengths from about 17 metres for a deep bass note down to about 1.7 centimetres for the highest tones that young ears can hear.</p>',
      ].join(''),
    },
    {
      title: 'Sideways shake or back-and-forth push',
      body: [
        '<p>Waves shake their material in two main ways. In a <span class="term" data-def="A wave where the material shakes sideways, across the direction the wave is moving.">transverse wave</span>, the material shakes sideways — across the direction the wave travels. Ripples on a taut guitar string are transverse.</p><p>Light and radio waves are transverse, too. But in them no material shakes. Electric and magnetic fields swing sideways instead, so these waves can also cross empty space.</p>',
        '<p>In a <span class="term" data-def="A wave where the material pushes and pulls back and forth along the same line the wave travels.">longitudinal wave</span>, the material pushes and pulls back and forth along the travel line. That creates moving squashed zones (compressions) and stretched zones (rarefactions). Sound in air is longitudinal: each small portion of air sways only a tiny distance while the pressure pulse crosses the room.</p>',
      ].join(''),
    },
    {
      title: 'When waves overlap',
      body: [
        '<p>Unlike solid objects, two waves can occupy the same place at the same time and pass straight through each other. Wherever they overlap, their heights add together — a rule called <span class="term" data-def="The rule that when two waves meet at the same spot, their heights add together.">superposition</span>.</p>',
        '<p>When two crests arrive together, they build a taller crest. When a crest meets an equal trough, they cancel to flat calm. That adding and cancelling is called <span class="term" data-def="The pattern formed when overlapping waves build each other up in some places and cancel out in others.">interference</span>.</p>',
        '<p>In a two-source ripple tank, the spots where waves always cancel line up into steady calm streaks called nodal lines. When two sound waves have slightly different frequencies, they drift in and out of step, making a pulsing loudness called beats. Musicians listen for beats when tuning strings, and noise-cancelling headphones use wave cancellation to quiet cabin hum.</p>',
      ].join(''),
    },
    {
      title: 'Speed, frequency, and wave patterns', deeper: true,
      body: [
        '<p>Because each full cycle advances a wave by one wavelength, wave speed <i>v</i> always equals frequency <i>f</i> multiplied by wavelength <i>λ</i> (<i>v</i> = <i>fλ</i>). Frequency is measured in hertz (Hz), where 1 Hz is one cycle per second, and 20 000 Hz is 20 kHz.</p>',
        '<p>When overlapping crests add to make a taller crest, physicists call it constructive interference. When a crest and an equal trough cancel out, they call it destructive interference.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1678, Christiaan Huygens explained reflection and refraction by picturing every wave front as a row of overlapping circular ripples. A century later, in 1787, Ernst Chladni dusted metal plates with sand and bowed their edges; the sand collected along quiet nodal lines, making wave interference visible. In 1803, Thomas Young held a thin strip of card in a narrow sunbeam. Stripes appeared inside its shadow, where the light from both sides overlapped. When he blocked one side, they vanished. In his lectures, printed in 1807, he described the same test with two small openings: the same arrangement as the two dippers in the ripple tank of the lab. Light, too, behaves as a wave.</p><p>In 1842 Christian Doppler claimed that a moving source changes the pitch of its waves. Three years later Buys Ballot tested it in the Netherlands. He let horn players ride past on a train, and trained musicians beside the track heard the note drop.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>Real water ripples weaken quickly as they spread, and their speed depends on wavelength and water depth (an effect called dispersion). This ripple tank uses ideal circular waves with a single speed of 24 centimetres per second, shown five times slower, and walls that do not reflect waves back. The height of the ripples is exaggerated.</p>',
        '<p>In the headphones the waves are drawn far shorter than they are. The hum of a plane has waves of two metres and more, so the whole cup is squeezed and stretched at once. The numbers for foam and electronics are typical values, not those of one model.</p>',
        '<p>For the ambulance, the squeezing of the waves is drawn five times stronger than it is. The pitches in the readouts are the true ones. A real siren also switches between two tones.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A buoy bobs up and down as boat wakes roll past, returning to nearly the same spot once the water calms.',
    'Active noise-cancelling headphones listen to cabin hum and play an opposite-phase sound wave to cancel it out.',
    'Plucking two slightly out-of-tune guitar strings together produces a slow wah-wah beat whose rate equals the frequency difference.',
    'You see a distant firework burst before you hear the bang because light travels nearly a million times faster than sound in air.',
  ],
  misconception: {
    wrong: 'Sound travels across a room because air blown from the speaker flies all the way to your ear.',
    right: 'Each small portion of air only sways back and forth by a tiny distance. Only the pressure pattern — the wave — travels across the room.',
  },
  relation: {
    formula: '<i>v</i> = <i>f</i><i>λ</i>',
    meaning: 'Wave speed v equals frequency f (cycles per second, Hz) multiplied by wavelength λ (distance between consecutive crests, m).',
  },
  tryThis: [
    'In “Ripple tank”, watch the red cork beside its post. It bobs up and down while the crests run on.',
    'Increase “Distance between the dippers”. Count how extra calm lines fan out across the tank.',
    'Turn on “Flip one dipper (half a cycle)”. The red cork in the middle now sits on a calm line.',
    'In “Headphones”, choose 500 Hz and raise “Delay of the electronics” to 1000 µs. The noise gets louder instead of quieter.',
    'In “Ambulance”, press “Ambulance comes” and compare the pitch at the roadside with the one in the ambulance.',
  ],
  predict: {
    question: 'Rings run across a tank of water, and a cork floats in their way. What does the cork do as the crests pass?',
    options: [
      'It rides along with the crests to the edge',
      'It bobs up and down in the same spot',
      'It is pushed slowly away from the dipper',
    ],
    answer: 1,
    check: 'Choose “Ripple tank”, switch “Second dipper” off and compare the red cork with the post beside it.',
    explain: 'The cork only bobs up and down beside its post. The crests keep moving, but the water does not travel with them. The wave carries energy, not the material.',
  },
  quiz: [
    {
      q: 'At a stadium, fans stand up and sit down in turn, and a “wave” races around the stands. What actually travels around the stadium?',
      options: [
        'The fans themselves, seat by seat',
        'The pattern of standing and sitting',
        'A gust of air above the crowd',
      ],
      answer: 1,
      why: 'Each fan stays in their own seat and only stands and sits. The pattern passes from fan to fan, just as a water wave moves on while the water bobs in place.',
    },
    {
      q: 'A singer slides from a deep note to a high note in the same room. What happens to the sound waves?',
      options: [
        'Their wavelength gets shorter',
        'They travel faster through the air',
        'They carry more air to your ear',
      ],
      answer: 0,
      why: 'The air sets the speed, so every note travels at about 343 metres per second. A high note sends more waves each second, so each wave must be shorter to keep the same speed.',
    },
    {
      q: 'Two guitar strings are almost in tune. Played together, the sound swells and fades in a slow wah-wah. What causes this?',
      options: [
        'The strings brush against each other',
        'The sound bounces back off the walls',
        'The two waves drift in and out of step',
      ],
      answer: 2,
      why: 'The two notes have slightly different frequencies, so their waves keep sliding in and out of step. In step they add up to a loud sound, and out of step they cancel. That pulsing is called beats.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 1, section 16.1: Traveling Waves', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/16-1-traveling-waves' },
    { title: 'University Physics Volume 1, section 17.1: Sound Waves', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/17-1-sound-waves' },
    { title: 'University Physics Volume 2, section 16.1: Maxwell’s Equations and Electromagnetic Waves', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/16-1-maxwells-equations-and-electromagnetic-waves' },
    { title: 'Experiments and calculations relative to physical optics (Bakerian Lecture)', by: 'T. Young', year: 1804, url: 'https://doi.org/10.1098/rstl.1804.0001' },
  ],
};
