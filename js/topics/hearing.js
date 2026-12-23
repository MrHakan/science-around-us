export default {
  id: 'hearing',
  title: 'Hearing and balance',
  field: 'biology',
  simple: [
    'Sound is trembling air. The ear passes the trembling on to a coiled tube of fluid, where hair cells turn it into nerve signals.',
    'Each pitch shakes its own place along the tube, so the brain can tell high tones from low ones.',
    'The same organ holds rings of fluid that notice when your head turns. They keep you upright.',
  ],
  sections: [
    {
      title: 'From air to fluid',
      body: [
        '<p>Hold a balloon in front of a loudspeaker and you can feel it tremble. Your <span class="term" data-def="A thin, stretched skin at the end of the ear canal that vibrates with the air.">eardrum</span> does the same at the end of the ear canal. In a normal talk it moves by about a millionth of a millimetre.</p>',
        '<p>Behind it lies a small room full of air with the three smallest bones of your body, the hammer, the anvil and the stirrup. They pass the movement on to a window in the inner ear. There is fluid behind that window, and fluid is much harder to move than air. The bones solve this by pressing the force of a wide drum onto a tiny spot.</p>',
        '<p>A narrow tube leads from the small room to your throat. It opens when you swallow. That is the pop in your ears on a mountain road.</p>',
      ].join(''),
    },
    {
      title: 'A tube that sorts by pitch',
      body: [
        '<p>The inner ear looks like a snail shell and is called the <span class="term" data-def="The coiled, fluid-filled tube of the inner ear where sound is turned into nerve signals; its name is Latin for snail.">cochlea</span>. Unrolled it would be 35 millimetres long. A membrane runs through it, narrow and stiff at the entrance and wide and soft at the tip.</p>',
        '<p>A tone sends a wave along the membrane. A high tone makes the stiff start swing, and the wave ends there. A low tone runs almost to the tip. The brain knows which nerve fibre comes from which place. That tells it the pitch. For low and middle tones it also uses the rhythm of the signals.</p>',
        '<p>On the membrane sit about 15,000 <span class="term" data-def="Sensor cells with a tuft of fine stiff hairs; when the tuft bends, the cell sends a signal.">hair cells</span>. When their tufts bend, tiny gates open and the cell sends a signal. This works within a few hundred-thousandths of a second, a thousand times faster than in the eye.</p>',
      ].join(''),
    },
    {
      title: 'Loudness has a limit',
      body: [
        '<p>We measure loudness in <span class="term" data-def="A unit for the strength of sound; every 10 decibels more mean ten times the power.">decibels</span>. Ten decibels more mean ten times the power, although it only sounds about twice as loud. From about 85 decibels on, time counts: eight hours a day are the limit advised for work. With every three decibels more, the safe time is cut in half. At 100 decibels it is a quarter of an hour.</p>',
        '<p>Too much sound first tires the hair cells and then kills them. Humans get no new ones. The high tones usually go first, and with them the s, f and t in speech.</p>',
      ].join(''),
    },
    {
      title: 'The organ of balance',
      body: [
        '<p>Next to the cochlea are three rings of fluid at right angles to each other, one for each way you can turn your head. When the head turns, the fluid lags behind and bends a flap with hair cells in it. Two small pads with grains of chalk on them tell you which way is down.</p>',
        '<p>The brain compares this with what the eyes and the muscles report. When they disagree, as below deck on a rolling ship, many people feel sick.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The sound level is <i>L</i> = 20 log<sub>10</sub>(<i>p</i> / 20 µPa) decibels. The softest sound that young ears hear has a pressure of 20 millionths of a pascal, five billion times less than the pressure of the air. At 120 decibels it is a million times stronger.</p>',
        '<p>Which place answers to which pitch was worked out by Donald Greenwood: <i>f</i> = 165.4 · (10<sup>2.1<i>x</i></sup> − 0.88) hertz, where <i>x</i> runs from 0 at the tip to 1 at the entrance. Equal steps along the membrane are nearly equal musical steps, about five millimetres to an octave.</p>',
        '<p>Middle ear: the drum has about 55 square millimetres, the foot of the stirrup 3.2. With the lever of the bones this gives 17 × 1.3 ≈ 22 times the pressure.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the nineteenth century Hermann von Helmholtz thought of the inner ear as a piano whose strings tremble along with a tone. Georg von Békésy opened the ears of dead people, strewed silver dust on the membrane and watched it with flashing light. He saw a running wave. He received the Nobel Prize in 1961.</p>',
        '<p>His waves were broad and weak, because the ears were dead. In 1978 David Kemp found that a living ear gives off faint sounds itself. The outer hair cells work like tiny motors. Today this echo is used to test the hearing of newborn babies.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>All movements are enlarged millions of times and slowed down, or nothing would be visible. The drum and the bones are drawn larger than the outer ear. The wave comes from a simplified equation of a long, straight tube; the real one is coiled and has three channels.</p>',
        '<p>The safe times follow the rule for workplaces. How many cells and contacts are lost is a rough estimate. It shows what goes first, not a measured average. Ears differ, and nobody can say in advance how much yours will stand. In the balance scene the fluid is shown flowing freely. In fact the flap closes the ring and the fluid moves only a tiny bit. The lab runs three times too fast there.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Your own voice sounds deeper to you, because it also reaches the inner ear through the bones of the head.',
    'Dogs hear up to about 45,000 hertz. That is why a dog whistle is silent to you.',
    'A figure skater feels less dizzy after years of training, because the brain learns to ignore part of the signal.',
    'After a flight with a cold your ears can hurt, because the tube to the throat is swollen shut.',
  ],
  misconception: {
    wrong: 'If my ears stop ringing the next day, nothing has happened.',
    right: 'The dull feeling passes when the tufts recover. Contacts between hair cells and nerves may be lost all the same, and after many loud evenings the cells die too.',
  },
  relation: {
    formula: '<i>f</i> = 165.4 · (10<sup>2.1<i>x</i></sup> − 0.88) Hz',
    meaning: 'The pitch f to which each place x of the inner ear answers; x is 0 at the tip and 1 at the entrance. High tones belong to the entrance, low ones to the tip.',
  },
  tryThis: [
    'In “The whole ear”, move “Pitch” from left to right. The red spot wanders from the middle of the snail outwards.',
    'Lower “Loudness” to 0 and read how far the drum moves. It is less than the width of an atom.',
    'Choose “Inside the snail” and switch on “Add a second, higher tone”. Two places swing at once.',
    'Choose “A loud evening”, set “Loudness” to 120 and press “Start the evening”. Then try the same with “Wear earplugs”.',
    'Choose “Balance”, wait until the orange curve has fallen to zero, then press “Stop the chair”.',
  ],
  predict: {
    question: 'You sit on a chair that turns evenly for a minute. Your eyes are closed. What do you feel at the end of the minute?',
    options: ['The same turning as at the start', 'Almost no turning at all', 'A turning that gets faster and faster'],
    answer: 1,
    check: 'Choose “Balance”, press “Turn again from rest” and compare the orange curve with the green one.',
    explain: 'The fluid in the ring catches up with the head and the flap straightens. The orange curve falls to zero while the green one stays up. Only a change of speed is felt.',
  },
  quiz: [
    {
      q: 'An older person hears a deep voice well but no longer hears birds. Which part of the inner ear has suffered?',
      options: ['The part near the entrance', 'The part at the tip of the snail', 'The whole length to the same degree'],
      answer: 0,
      why: 'High tones are picked up near the entrance. The hair cells there are usually lost first. Researchers still discuss why they are the more fragile ones.',
    },
    {
      q: 'What are the three small bones in the ear good for?',
      options: ['They keep the eardrum from tearing', 'They store the sound for a moment', 'They press strongly enough to move the fluid behind them'],
      answer: 2,
      why: 'Fluid is much harder to shake than air. Without the bones nearly all the sound would bounce off. They gather the force of the drum on a small window.',
    },
    {
      q: 'A machine makes 88 decibels instead of 85. What does this mean for your ears?',
      options: ['Hardly any difference, it is only three more', 'You may stay only half as long', 'It becomes harmful at once'],
      answer: 1,
      why: 'Three decibels more mean twice the power. So the safe time is halved, from eight hours to four.',
    },
  ],
  sources: [
    { title: 'Anatomy and Physiology 2e, ch. 14.1: Sensory Perception', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/14-1-sensory-perception' },
    { title: 'Mechanics of the Mammalian Cochlea', by: 'L. Robles, M. A. Ruggero', year: 2001, url: 'https://doi.org/10.1152/physrev.2001.81.3.1305' },
    { title: 'A cochlear frequency-position function for several species—29 years later', by: 'D. D. Greenwood', year: 1990, url: 'https://doi.org/10.1121/1.399052' },
    { title: 'Deafness and hearing loss', by: 'World Health Organization', url: 'https://www.who.int/news-room/fact-sheets/detail/deafness-and-hearing-loss' },
    { title: 'Preventing Occupational Hearing Loss: 50 Years of Research and Recommendations from the National Institute for Occupational Safety and Health', by: 'C. L. Themann et al.', year: 2023, url: 'https://doi.org/10.1055/s-0043-1769499' },
  ],
};
