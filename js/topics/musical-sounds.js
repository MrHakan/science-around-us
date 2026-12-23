export default {
  id: 'musical-sounds',
  title: 'The physics of music',
  field: 'physics',
  simple: [
    'A string that is held at both ends can only swing in certain shapes: one bow, two bows, three bows and so on.',
    'It swings in many of these shapes at once. The slowest gives the note, the others give the sound its colour.',
    'Shorter, tighter and lighter strings sound higher. Shorter pipes do too.',
  ],
  sections: [
    {
      title: 'Only some shapes fit',
      body: [
        '<p>Pluck a guitar string. Its two ends are held tight, so they cannot move. Everything between them can. A wave runs along the string, bounces back at the end and meets itself. Most waves cancel themselves out in this way. Only those that fit exactly between the ends stay alive.</p>',
        '<p>The simplest one is a single bow that swings up and down. The next has two bows with a still point between them, then three, and so on. Such a pattern seems to stand in place, so it is called a <span class="term" data-def="A wave between two ends that swings in place and has points that never move.">standing wave</span>.</p>',
        '<p>Two bows swing twice as fast as one, three bows three times as fast. How often something swings per second is its <span class="term" data-def="How many times something swings in one second, measured in hertz.">frequency</span>. We hear it as pitch: the faster, the higher.</p>',
      ].join(''),
    },
    {
      title: 'One note is many tones',
      body: [
        '<p>A plucked string swings in all these patterns at the same time. The slowest one gives the note that we name. The faster ones are called <span class="term" data-def="Higher tones that sound together with the lowest tone of a note.">overtones</span>. Most are quieter, but in low notes of a bassoon some are even stronger than the slowest one. You do not hear them one by one. Your ear blends them into a single sound with its own colour.</p>',
        '<p>Each instrument has its own mixture. A plucked string has many strong overtones and sounds bright. A softly blown flute has few and sounds round. Even one guitar can change its colour. Plucked near the bridge it sounds sharp, plucked over the hole it sounds warm.</p>',
        '<p>The mixture is not everything. How a sound begins and ends tells us just as much. A piano recording played backwards is hard to recognise, although all its tones are still there.</p>',
      ].join(''),
    },
    {
      title: 'How to change the note',
      body: [
        '<p>Three things decide how fast a string swings. A shorter string swings faster, because the wave has less way to go. A tighter string springs back faster. A heavier string is slower to move.</p>',
        '<p>Players use all three. They shorten a string with a finger, tune it with a peg, and choose between thick and thin strings. On a guitar, the metal bars across the neck, the <span class="term" data-def="Metal bars across the neck of a guitar that set how short a pressed string becomes.">frets</span>, mark the right places. Half the length always gives the same note one octave higher.</p>',
      ].join(''),
    },
    {
      title: 'Pipes and drums',
      body: [
        '<p>In a flute the air itself swings to and fro. It moves most at the open ends, and the pressure changes most in the middle. Open a finger hole, and the pipe ends there as far as the sound can tell, so the note gets higher. Blow harder, and the air jumps to its second pattern, one octave up.</p>',
        '<p>A drum skin is held all round its edge. It has its own patterns, circles and slices, but their speeds do not fit together as neatly as those of a string. They are 1.59, 2.14 or 2.30 times as fast as the lowest. That is why most drums give a thud and not a clear note.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>String: <i>f</i><sub>n</sub> = <i>n</i> / (2<i>L</i>) · √(<i>T</i> / <i>µ</i>). <i>L</i> is the length, <i>T</i> the tension in newtons and <i>µ</i> the mass of one metre of string. For the low E, <i>L</i> = 0.65 m, <i>T</i> = 70 N and <i>µ</i> = 0.0061 kg/m. The wave runs at √(70 / 0.0061) = 107 metres per second, and <i>f</i><sub>1</sub> = 107 / 1.3 = 82.4 hertz.</p>',
        '<p>Frets: twelve equal steps make an octave, so every step multiplies the frequency by 2<sup>1/12</sup> = 1.0595. Fret <i>n</i> leaves the length <i>L</i> · 2<sup>−<i>n</i>/12</sup>.</p>',
        '<p>Pipe open at both ends: <i>f</i><sub>n</sub> = <i>n</i> · <i>c</i> / (2<i>L</i>), with the speed of sound <i>c</i> = 343 m/s. A pipe of 58.4 cm gives 294 hertz, the note D. Closed at one end, it sounds an octave lower and only the odd patterns 1, 3, 5 fit. Many organ pipes and the clarinet work like that.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In ancient Greece the followers of Pythagoras knew that a string stopped at one half or at two thirds of its length sounds well together with the whole string. Around 1636 Marin Mersenne in Paris measured how pitch depends on length, tension and weight, using ropes long enough to count their swings.</p>',
        '<p>Around 1787 Ernst Chladni sprinkled sand on metal plates and drew a violin bow along the edge. The sand gathered on the still lines and made patterns, which he showed all over Europe. In the 1860s Hermann von Helmholtz used hollow glass and brass balls to pick single overtones out of a sound and so explained why instruments sound different.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>All swings are drawn much larger and hundreds of times slower than they are. The bars for the guitar show how strongly the string shakes the bridge. The wooden body then makes some tones louder and others quieter, and the lab leaves that out. The mixture for the flute is a typical one for soft playing.</p>',
        '<p>Real flutes sound a little lower than the simple formula says, because the air just outside the ends swings along. The drum skin has no air beneath it here; in a real drum the air shifts the pitches. The two sound buttons play sums of pure tones and are only a rough copy of real instruments.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Blow across the top of a bottle: the less air is left in it, the higher the note.',
    'Your voice works in the same way. You shape your mouth, and other overtones grow strong: that makes an “ah” or an “ee”.',
    'A phone can tell which song is playing, because it compares the pattern of tones with a huge list.',
    'Kettledrums are built so that some of their patterns do fit together. That is why they can play notes.',
  ],
  misconception: {
    wrong: 'An instrument that plays one note makes one single tone.',
    right: 'It makes a whole row of tones at once. The lowest gives the note its name, the others make it sound like a guitar, a flute or a voice.',
  },
  relation: {
    formula: '<i>f</i> = <sup>1</sup>/<sub>2<i>L</i></sub> · √(<i>T</i> / <i>µ</i>)',
    meaning: 'The pitch f of a string rises when its length L gets smaller, when the tension T grows, and when a metre of it weighs less (µ).',
  },
  tryThis: [
    'Move “Press the string at fret” from none to 12. The swinging part gets shorter and the pitch climbs from 82 to 165 hertz.',
    'Set “Pluck it at” to the middle. In the graph every second bar disappears. Then try 5 % from the bridge.',
    'Press “Hear the guitar” and “Hear the flute” to compare the two mixtures with your own ears. Turn the volume down first.',
    'Choose “Flute” and open one hole after another with “Open holes”. Then choose to blow “Harder”: the air splits into two parts.',
    'Choose “Drum” and change the “Pattern”. The sand wanders to the lines that stand still.',
  ],
  predict: {
    question: 'You press a guitar string down at the twelfth fret, exactly in its middle, and pluck it. What happens to the pitch?',
    options: [
      'It falls, because less string can swing',
      'It rises to twice the frequency',
      'It rises to four times the frequency',
    ],
    answer: 1,
    check: 'Move “Press the string at fret” to 12 and compare the pitch with that of the open string.',
    explain: 'The wave has only half the way to run, so it comes back twice as often. The pitch goes from 82 to 165 hertz. We hear the same note, one octave higher.',
  },
  quiz: [
    {
      q: 'A piano and a violin play the same note equally loud. How can you still tell them apart?',
      options: [
        'The violin note has a higher frequency',
        'The sound of the piano travels faster through the air',
        'Their overtones and the start of the note are different',
      ],
      answer: 2,
      why: 'The same note means the same basic frequency, and all sounds travel equally fast in air. What differs is the mixture of overtones and the way the sound begins and dies away.',
    },
    {
      q: 'Why are the bass strings of a guitar wound with metal wire?',
      options: [
        'The extra weight makes them swing more slowly',
        'The metal makes them louder and brighter',
        'It keeps them from stretching out of tune',
      ],
      answer: 0,
      why: 'A heavier string swings more slowly at the same tension and length, so it sounds deeper. Without the extra weight, bass strings would have to be much longer or very slack.',
    },
    {
      q: 'You open a hole in the side of a flute, and the note gets higher. Why?',
      options: [
        'More air flows through the flute',
        'The swinging column of air gets shorter',
        'The breath hits the hole and whistles',
      ],
      answer: 1,
      why: 'For the sound, the pipe ends at the first open hole. A shorter column of air swings faster, just as a shorter string does.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 1, section 17.5: Sources of Musical Sound', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/17-5-sources-of-musical-sound' },
    { title: 'University Physics Volume 1, section 16.6: Standing Waves and Resonance', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/16-6-standing-waves-and-resonance' },
    { title: 'Strings, standing waves and harmonics', by: 'J. Wolfe, University of New South Wales', url: 'https://newt.phys.unsw.edu.au/jw/strings.html' },
    { title: 'Double reed acoustics: oboe, bassoon and others', by: 'J. Wolfe, University of New South Wales', url: 'https://newt.phys.unsw.edu.au/jw/double-reed-acoustics.html' },
    { title: 'Teaching Fourier Analysis and Wave Physics with the Bass Guitar', by: 'M. Courtney, N. Althausen', year: 2006, url: 'https://arxiv.org/abs/physics/0605154' },
  ],
};
