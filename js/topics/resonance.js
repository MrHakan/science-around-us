export default {
  id: 'resonance',
  title: 'Swings, strings and resonance',
  field: 'physics',
  simple: [
    'Many things have their own rhythm: a swing, a string, a glass, even a skyscraper. Disturb them, and they move in this rhythm.',
    'If small pushes come in exactly this rhythm, they add up to a big swing. That is resonance.',
    'Friction takes energy away with every swing. It decides how big the swing can get.',
  ],
  sections: [
    {
      title: 'Everything that swings has a rhythm',
      body: [
        '<p>Pluck a guitar string, tap a glass, nudge a hanging lamp. Each of them moves to and fro, and each one does it in its own time. Pull it a little and it goes back, overshoots, and comes back again. We call such a movement an <span class="term" data-def="A movement to and fro around a resting position, again and again.">oscillation</span>.</p>',
        '<p>How fast it goes depends on two things: how strongly something pulls it back, and how sluggish it is. A tight, thin string is quick. A long, heavy one is slow. For a swing only the length of the ropes counts. With ropes of two metres it takes a little under three seconds, whether a child or a grown-up sits on it.</p>',
        '<p>The number of swings per second is called the <span class="term" data-def="The number of swings per second that a thing makes when it is left to itself.">natural frequency</span>. It is measured in hertz.</p>',
      ].join(''),
    },
    {
      title: 'Pushes that add up',
      body: [
        '<p>One finger can bring a heavy church bell to ring. It only takes patience and the right rhythm. Each small pull adds a little energy, and the bell keeps most of it until the next one comes.</p>',
        '<p>If the pulls come at the wrong moment, some of them work against the movement. They take away what the others have given. That is why the rhythm matters so much. When pushes and natural frequency match, the swing grows. This is <span class="term" data-def="The build-up of a strong swing when pushes come in the natural rhythm of a thing.">resonance</span>.</p>',
      ].join(''),
    },
    {
      title: 'Useful resonance',
      body: [
        '<p>Musical instruments live on it. A string alone is hardly audible. The wooden body and the air inside swing along with it and pass the sound to the room. In a flute, the air in the tube swings and steers the player’s breath in and out of the mouth hole. So every puff comes at the right moment and keeps the note going.</p>',
        '<p>A radio does the same with electric oscillations. Hundreds of stations shake its antenna at once. A circuit inside swings along with only one of them. In your inner ear, different places answer to different pitches, and so you can tell high from low.</p>',
      ].join(''),
    },
    {
      title: 'When it gets dangerous',
      body: [
        '<p>In 1831 a troop of 60 to 74 soldiers (reports differ) marched in step across a hanging bridge at Broughton in England. It began to bounce, a bolt gave way, and the bridge collapsed. British soldiers have broken step on bridges ever since.</p>',
        '<p>Engineers have two ways out. They can choose a natural frequency that nobody will hit. Or they can add <span class="term" data-def="Anything that takes energy out of a swing, for example friction or thick oil.">damping</span>: something that swallows the energy, such as rubber, oil or a heavy ball on ropes. Cars have shock absorbers for this reason.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Around 1602 Galileo found that a pendulum takes about the same time for a wide swing as for a narrow one. A swinging lamp in the cathedral of Pisa is said to have given him the idea as a student. In 1638 he also described how small breaths, well timed, can set a heavy pendulum swinging, and how one string can make another one sound.</p>',
        '<p>In the 1860s Hermann von Helmholtz built hollow brass and glass balls that each answer to one note only. Held to the ear, they let him pick out the single tones hidden in a voice or a violin.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The child on the swing is a simple pendulum in the calculation. Leaning acts as a turning push on it. A real child also moves up and down a little along the ropes, and that adds more energy, above all at great height.</p>',
        '<p>The glass swings hundreds of times a second. In the lab you see about one and a half swings per second, and they are drawn far too big. The build-up is shown eight times slower. The rings of sound are drawn much closer together than they are. That it breaks at 105 decibels is taken from one real case; other glasses need far more.</p>',
        '<p>The tower is reduced to one slow swing, four times faster than real, and its sway on the left is exaggerated about a hundred times. The strength of wind and earthquake is chosen so that you can see the effect. The movement of the ball in its room is drawn to scale.</p>',
      ].join(''),
    },
    {
      title: 'The time of a pendulum', deeper: true,
      body: [
        '<p>For a small swing, the time for one trip to and fro is <i>T</i> = 2π√(<i>L</i>/<i>g</i>). With ropes of 2.24 metres and <i>g</i> = 9.8 metres per second squared this gives 3.0 seconds. The mass does not appear at all. To double the time, you need ropes four times as long.</p>',
        '<p>How sharp a resonance is can be told by its quality factor, roughly the number of swings until the movement has almost died away. A swing has some tens, a good wine glass several hundred. The higher it is, the more exactly the rhythm must fit, and the larger the build-up.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A lorry passes and a single window pane buzzes: the engine has hit its note.',
    'A cup of coffee spills because your steps match the rhythm in which the coffee sloshes.',
    'A washing machine shakes hardest for a moment while the drum speeds up. Then it is past its resonance.',
    'Hold a sea shell to your ear: the air inside picks out some tones from the noise around you.',
  ],
  misconception: {
    wrong: 'You need a very strong push to make something swing strongly.',
    right: 'Small pushes are enough if they come in the right rhythm. A strong push at the wrong moment can even stop the swing.',
  },
  relation: {
    formula: '<i>T</i> = 2π √(<i>L</i> / <i>g</i>)',
    meaning: 'Time T for one swing to and fro of a pendulum: it depends on its length L and on gravity g, but not on its mass.',
  },
  tryThis: [
    'In “Swing”, let “Someone pushes” and move “Time between pushes” to 3 s. The swing climbs to more than 30 degrees.',
    'Now choose 2.2 s and press “Start again”. The same pushes hardly do anything.',
    'In “Singer and glass”, set the voice to 556 Hz and the loudness to 104 dB. Then raise it by 1 or 2 dB.',
    'Switch on “Thick everyday glass” and sing at full loudness. The glass does not care.',
    'In “Skyscraper”, set the gusts to 6.8 s and switch “Let the ball swing” off and on. Watch the chart.',
  ],
  predict: {
    question: 'A swing takes 3 seconds to and fro. Someone gives it one gentle push every 1.5 seconds, always forwards. What happens?',
    options: [
      'It goes twice as high, because it gets twice the pushes',
      'It hardly moves, because every second push brakes it',
      'It starts to swing twice as fast',
    ],
    answer: 1,
    check: 'Choose “Swing” and “Someone pushes”, set “Time between pushes” to 1.5 s and press “Start again”.',
    explain: 'After 1.5 seconds the swing is on its way back. The push now meets it head-on and takes away what the one before has given. Only pushes in the rhythm of the swing add up.',
  },
  quiz: [
    {
      q: 'A light and a heavy child sit on two equal swings. Who needs longer for one swing to and fro?',
      options: [
        'The heavy child, by far',
        'The light child, by far',
        'Both need nearly the same time',
      ],
      answer: 2,
      why: 'Gravity pulls harder on the heavy child, but the heavy child is also harder to move. Both effects cancel. The time depends on the length of the ropes.',
    },
    {
      q: 'What must a singer do to break a thin wine glass?',
      options: [
        'Sing exactly the note of the glass, very loudly',
        'Sing the highest note possible',
        'Sing many different notes in quick succession',
      ],
      answer: 0,
      why: 'Only at its own note does the swing of the glass build up from wave to wave. And it takes about 105 decibels at the glass, which few people can reach.',
    },
    {
      q: 'What does the heavy ball in a skyscraper do?',
      options: [
        'It makes the tower heavier, so that wind cannot move it',
        'It swings a little later than the tower and pulls it back',
        'It generates electricity from the wind',
      ],
      answer: 1,
      why: 'The ball has the same rhythm as the tower but lags behind. So it always pulls against the movement, and pistons turn its energy into heat. Its extra weight alone would change little.',
    },
  ],
  sources: [
    { title: 'College Physics 2e, section 16.8 — Forced Oscillations and Resonance', url: 'https://openstax.org/books/college-physics-2e/pages/16-8-forced-oscillations-and-resonance' },
    { title: 'University Physics Volume 1, section 15.6 — Forced Oscillations', url: 'https://openstax.org/books/university-physics-volume-1/pages/15-6-forced-oscillations' },
    { title: 'Vibration serviceability of footbridges under human-induced excitation: a literature review', by: 'S. Živanović, A. Pavic, P. Reynolds', year: 2005, url: 'https://doi.org/10.1016/j.jsv.2004.01.019' },
    { title: 'Adaptive resonance and pumping a swing (Glendinning, 2020)', url: 'https://doi.org/10.1088/1361-6404/ab6a63' },
  ],
};
