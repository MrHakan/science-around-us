export default [
  {
    slug: 'why-do-a-guitar-and-a-flute-sound-different',
    q: 'Why does a guitar sound different from a flute on the same note?',
    path: ['musical-sounds', 'sound', 'hearing'],
    answer: 'Each instrument plays the note together with a whole set of higher, quieter tones, its overtones. The mixture is different for each: a plucked string is rich in them, a flute has few. The start matters as well. A guitar note begins with a snap and fades, a flute note swells and stays.',
    steps: [
      { title: 'The same note', text: 'Both instruments play an A. The air swings 440 times a second for both, so they have the same pitch. Yet the two waves below do not look alike. The orange one from the guitar has more corners and wiggles.', view: 'both', set: { mode: 'both', over: 100 }, act: 'pluck', hold: 13, memos: [{ at: 'guitarWave', title: 'Guitar', text: 'Three swings of the note, side by side.' }, { at: 'fluteWave', title: 'Flute', text: 'Just as many swings, but rounder.' }] },
      { title: 'A string swings in many ways', text: 'Look at one string. It is held at both ends, so only certain shapes can last: one bow, two bows, three bows. When you pluck it, it does all of them at the same time. On the dark board they are drawn apart.', view: 'home', set: { mode: 'string', fret: 0, kind: 'low', pull: 70, place: 0.2 }, act: 'pluck', ease: 0, hold: 15, memos: [{ at: 'patterns', title: 'Patterns', text: 'Two bows swing twice as fast, three bows three times.' }] },
      { title: 'Where you pluck changes the mix', text: 'Pluck in the middle, and every second pattern is missing, because it needs the middle to stand still. The sound gets soft and hollow. Near the bridge, the high patterns grow strong and the sound turns sharp.', set: { place: 0.5 }, act: 'pluck', ease: 0, hold: 15, memos: [{ at: 'plectrum', title: 'Plucked in the middle', text: 'Compare the bars below: every second one is gone.' }] },
      { title: 'A flute swings air instead', text: 'In the flute nothing swings but the air. It squeezes together in the middle and spreads out again. Here too, one, two or three bows fit in. But a gentle breath mostly wakes the first one.', view: 'pipe', set: { mode: 'pipe', holes: 0, blow: 1, stop: false }, ease: 0, hold: 14, memos: [{ at: 'air', title: 'Air in the pipe', text: 'Blue means squeezed together.' }, { at: 'jet', title: 'Your breath', text: 'It flips in and out at the edge.' }] },
      { title: 'Two recipes for one note', text: 'The bars show how strong each tone is. The first bar is the note you name. The others are overtones. The guitar has many of them, the flute only a few. Your ear hears no single tones, but one sound with its own colour.', view: 'both', set: { mode: 'both', over: 100 }, act: 'pluck', ease: 0, hold: 14, memos: [{ at: 'guitarBars', title: 'A long row', text: 'Many strong overtones.' }, { at: 'fluteBars', title: 'A short one', text: 'After three bars hardly anything is left.' }] },
      { title: 'Take the overtones away', text: 'Now only the first bar is left, and the two waves look the same. One difference remains: the guitar starts with a jerk and fades. Listeners often mistake one instrument for another when the start of the note is cut off.', set: { over: 0 }, act: 'pluck', ease: 2, hold: 14, memos: [{ at: 'guitarWave', title: 'It fades', text: 'The flute goes on as long as somebody blows.' }] },
    ],
    sources: [
      { title: 'Music in Our Ears: The Biological Bases of Musical Timbre Perception', by: 'K. Patil et al.', year: 2012, url: 'https://doi.org/10.1371/journal.pcbi.1002759' },
      { title: 'Analyzing Timbres of Various Musical Instruments Using FFT and Spectral Analysis', by: 'E. Jannereth, L. Esch', year: 2021, url: 'https://doi.org/10.47611/jsrhs.v10i1.1292' },
      { title: 'Flute acoustics: an introduction', by: 'J. Wolfe, University of New South Wales', url: 'https://newt.phys.unsw.edu.au/jw/fluteacoustics.html' },
      { title: 'University Physics Volume 1, section 17.5: Sources of Musical Sound', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/17-5-sources-of-musical-sound' },
    ],
  },
  {
    slug: 'how-does-one-string-play-many-notes',
    q: 'How can one string play so many notes?',
    path: ['musical-sounds', 'waves', 'springs'],
    answer: 'The pitch of a string depends on three things: its length, its tension and its weight. Press it down on the neck, and only the shorter part swings, which is faster and sounds higher. Half the length sounds exactly one octave higher. Tightening the string raises the note too, and thick strings swing more slowly than thin ones.',
    steps: [
      { title: 'The whole string', text: 'The lowest string of a guitar is 65 centimetres long from end to end. Plucked, it swings about 82 times a second and gives a deep E. Here it is slowed down so much that you can follow it.', view: 'home', set: { mode: 'string', fret: 0, kind: 'low', pull: 70, place: 0.2 }, act: 'pluck', hold: 12, memos: [{ at: 'string', title: 'Low E', text: '82 swings in every second.' }] },
      { title: 'Press it, and it gets shorter', text: 'A finger presses the string against a thin metal bar on the neck, a fret. Now only the part between the fret and the bridge can swing. A wave has less way to run there and back, so the string swings faster.', view: 'frets', set: { fret: 5 }, ease: 0, act: 'pluck', hold: 14, memos: [{ at: 'capo', title: 'Fifth fret', text: '110 swings a second: the note A.' }] },
      { title: 'Half the string, one octave', text: 'The twelfth fret sits exactly in the middle. Half the length swings twice as fast. We hear that as the same note, one octave higher. This is true for every string, long or short.', view: 'home', set: { fret: 12 }, ease: 0, act: 'pluck', hold: 13, memos: [{ at: 'capo', title: 'The middle', text: '32.5 centimetres are left.' }] },
      { title: 'Why the frets crowd together', text: 'Each fret shortens the string by the same share, about one eighteenth of what is left. So the steps get smaller and smaller towards the body. Twelve equal steps lead from one note to its octave.', view: 'frets', set: { fret: 1 }, ease: 0, act: 'pluck', hold: 13, memos: [{ at: 'capo', title: 'The first step is the widest', text: 'About 3.6 centimetres.' }] },
      { title: 'Tighter means higher', text: 'Turn a peg, and the string is pulled harder. A tight string springs back faster. That is how a guitar is tuned. Players also push a string sideways to bend a note upwards.', view: 'home', set: { fret: 0, pull: 100 }, ease: 4, hold: 13, memos: [{ at: 'bridgeEnd', title: 'Pulled with 100 newtons', text: 'About as much as a full bucket of water weighs.' }] },
      { title: 'Heavy strings are slow', text: 'With the same length and the same pull, a thin string swings four times as fast as the thick one. It weighs sixteen times less. So six strings of different weight and one hand cover more than three octaves.', set: { kind: 'high', pull: 70 }, ease: 0, act: 'pluck', hold: 13, memos: [{ at: 'string', title: 'High E', text: '330 swings a second, two octaves up.' }] },
    ],
    sources: [
      { title: 'String Theory - The Physics of String-Bending and Other Electric Guitar Techniques', by: 'D. R. Grimes', year: 2014, url: 'https://doi.org/10.1371/journal.pone.0102088' },
      { title: 'Teaching Fourier Analysis and Wave Physics with the Bass Guitar', by: 'M. Courtney, N. Althausen', year: 2006, url: 'https://arxiv.org/abs/physics/0605154' },
      { title: 'University Physics Volume 1, section 16.6: Standing Waves and Resonance', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/16-6-standing-waves-and-resonance' },
    ],
  },
];
