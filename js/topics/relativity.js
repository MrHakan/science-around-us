export default {
  id: 'relativity',
  title: 'Space, time and the speed of light',
  field: 'physics',
  simple: [
    'Light always travels at the same top speed in empty space, no matter how fast you or the light source move.',
    'Because everyone measures the same speed of light in empty space, time ticks slower and lengths shrink for anything moving fast past you.',
    'The effect is tiny at everyday speeds, but the clocks of GPS satellites must be corrected for it, or they would soon be wrong.',
  ],
  sections: [
    {
      title: 'One speed limit for everyone',
      body: [
        '<p>Walk forward at 5 kilometres per hour inside a train travelling at 100 kilometres per hour. Someone standing on the platform sees you moving at 105 kilometres per hour. Everyday speeds add together.</p>',
        '<p>Light refuses to obey that rule. Shine a torch from a parked car, a jet plane or a spacecraft racing at half the speed of light. Every person who measures that beam in empty space gets the exact same speed: about 299 792 kilometres per second.</p>',
        '<p>If light’s speed can never change, something else has to give way. That something is space and time themselves.</p>',
      ].join(''),
    },
    {
      title: 'Why moving clocks run slow',
      body: [
        '<p>Look at the two clocks in the lab above. Each of them is a <span class="term" data-def="An imaginary clock made of two parallel mirrors with a pulse of light bouncing back and forth between them.">light clock</span>: a pulse of light bouncing between two flat mirrors. Each bounce counts one tick.</p>',
        '<p>In the stationary clock on Earth, the pulse goes straight up and down. Now watch the same kind of clock in a fast spaceship. While the light is in flight, the mirrors move sideways too. From Earth, you see the pulse trace a longer diagonal zig-zag path.</p>',
        '<p>Light cannot speed up to make up for the extra distance. Because it covers a longer path at the exact same speed, each bounce takes longer. At everyday speeds this slowdown is far too small to notice. At 87 percent of light speed, the moving clock runs at half speed.</p>',
        '<p>This slowdown is called <span class="term" data-def="The slowing down of time on a moving object compared with a clock at rest.">time dilation</span>. It is not a flaw in the mirrors. Every process on the ship — atomic vibrations, heartbeats and ageing — slows down by the exact same amount.</p>',
      ].join(''),
    },
    {
      title: 'Shrinking lengths and a cosmic speed limit',
      body: [
        '<p>Time is not the only thing that bends to keep light’s speed constant. Any object moving past you also measures shorter along its direction of motion — an effect called <span class="term" data-def="The shortening of a moving object along its direction of travel, as measured by someone at rest.">length contraction</span>. Its height across the motion does not change, so the two mirrors stay the same distance apart.</p>',
        '<p>Pushing anything with mass closer to light speed takes more and more energy without limit. You can try this with an electron in the lab, under “Race against light”. Nothing with mass can ever reach the speed of light. That same energy link shows that mass itself is a concentrated store of energy, tapped in nuclear reactors and in the core of the Sun.</p>',
      ].join(''),
    },
    {
      title: 'Where it shows up in real life',
      body: [
        '<p>This is not only about imaginary spaceships. Time dilation shows up in nature and in your pocket:</p>',
        '<ul> <li><strong>Particles from space</strong> — High-energy particles hitting the upper atmosphere create unstable <span class="term" data-def="Tiny, short-lived particles created when high-energy space radiation hits Earth’s upper atmosphere.">muons</span> about 10 to 15 kilometres above the ground. At rest, a muon lasts about 2.2 microseconds — enough time to travel only about 660 metres even near light speed. Yet about 10 000 of them reach every square metre at sea level each minute. On average they move at more than 99.9 percent of light speed. From Earth’s view their internal clocks then run dozens of times slower, giving them time to finish the trip. From the muon’s own view, the atmosphere shrinks to a thin layer.</li> <li><strong>GPS in your phone</strong> — GPS satellites orbit about 20 200 kilometres up at nearly 3.9 kilometres per second. Their speed slows their atomic clocks by about 7 microseconds each day. Meanwhile, their height above the Earth speeds them up by about 45 microseconds each day — an effect of <span class="term" data-def="Einstein’s theory of gravity. Among other things it shows that clocks tick slightly faster the higher they are above the Earth.">general relativity</span>. That leaves a net gain of about 38 microseconds per day. Because light travels 300 metres in a single microsecond, ignoring relativity would make the measured distances wrong by about 11 more kilometres every day.</li> </ul>',
      ].join(''),
    },
    {
      title: 'The maths: Lorentz factor and E = mc²', deeper: true,
      body: [
        '<p>In empty space, the speed of light is written <em>c</em> = 299 792 kilometres per second (about 3.00 × 10<sup>8</sup> metres per second). In the light clock, the mirrors sit a height <em>L</em> apart, so a stationary tick takes <em>L</em> / <em>c</em>. When the clock moves sideways at speed <em>v</em>, Pythagoras’s theorem on the diagonal light path gives the slowdown factor, called the <span class="term" data-def="The factor γ = 1 / √(1 − v²/c²) that sets how much moving clocks slow down and moving lengths shrink.">Lorentz factor</span>: <em>γ</em> = 1 / √(1 − <em>v</em><sup>2</sup>/<em>c</em><sup>2</sup>).</p>',
        '<p>At everyday speeds, <em>γ</em> is indistinguishable from 1; at 87 % of light speed, <em>γ</em> reaches 2. Moving lengths shrink along the motion by the same factor <em>γ</em>. In 1905 Einstein also asked what happens to a body that sends out light, and found that it must lose a little mass. This led to his famous equation <em>E</em> = <em>mc</em><sup>2</sup>, linking mass directly to stored energy.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1887, Albert Michelson and Edward Morley built a delicate optical interferometer to detect Earth’s motion through light’s supposed medium, and found no difference in light speed in any direction. In 1905, Albert Einstein published special relativity, which explains why. How much the experiment had helped him is still debated, because he gave different accounts of it himself. General relativity followed in 1915.</p>',
        '<p>In 1940–41, Bruno Rossi and David Hall measured cosmic-ray muon survival at different altitudes on Mount Evans and in Denver, Colorado, confirming time dilation directly. In 1971, Joseph Hafele and Richard Keating flew caesium atomic clocks around the world on commercial jets and matched both special and general relativistic predictions. In 1962, William Bertozzi timed electrons over 8.4 metres and showed that they never overtake light, however hard they are pushed. Today, particle accelerators and satellite navigation test relativity to many decimal places every day.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The two light clocks show special relativity only: steady speed, no gravity, no acceleration. The light in them is slowed down enormously, and no real clock has mirrors as far apart as this. You see where things are at each moment. What an eye would see is different, because light from the far end of a ship arrives later and colours shift.</p>',
        '<p>The orbits of the satellites are drawn to scale, but not the satellites. They circle more slowly here than the days pass. The pin on the map moves by the full error of one measured distance. In reality all satellite clocks would run fast together, and a phone cancels nearly all of such a shared error. Your place on the map would hardly change, but the time that GPS sends out would be wrong. The satellites’ slightly oval orbits and the turning of the Earth bring in further, smaller corrections.</p>',
        '<p>In the race, light takes 28 billionths of a second for its 8.4 metres. The lab stretches this to more than three seconds. Real electrons fly in bunches of many millions inside an empty tube.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The clocks in GPS satellites are set a tiny bit slow before launch, because up in orbit they would gain 38 microseconds a day.',
    'Cosmic-ray muons pass through your hand right now because time dilation stretches their 2.2 microsecond lifetime.',
    'Gold gets its yellow tint partly because inner electrons in heavy gold atoms move fast enough for relativity to shift the light they absorb.',
    'Hospital PET scanners detect pairs of gamma photons produced when antimatter electrons annihilate via E = mc².',
  ],
  misconception: {
    wrong: 'Time dilation is an optical illusion caused by light taking time to reach your eyes.',
    right: 'Even after you account for light-travel delays, the moving clock genuinely ticks fewer times. Atomic clocks flown on aircraft and GPS satellites really do record a different elapsed time.',
  },
  relation: {
    formula: '<i>γ</i> = 1 / √(1 − <i>v</i><sup>2</sup>/<i>c</i><sup>2</sup>)',
    meaning: 'The Lorentz factor γ compares elapsed time in the rest frame to elapsed time on a clock moving at speed v, where c ≈ 299 792 km/s is the speed of light in a vacuum.',
  },
  tryThis: [
    'In “Two light clocks”, set “Speed of the ship” to 87%. Earth’s clock finishes two ticks for every tick on the ship.',
    'Set the speed to 99%. The way of the light becomes almost flat, the ship shrinks to a seventh of its length, and its clock hardly ticks.',
    'Change “Seen from” to “the ship”. Now the Earth moves, and its clock is the slow one.',
    'In “Satellite clocks”, lower the satellites to 3,200 km. There speed and gravity cancel, and the pin stays put.',
    'In “Race against light”, give the electron 1, then 15 million volts. Compare with “Show what the old rule says”.',
  ],
  predict: {
    question: 'The ship speeds up from rest to 87% of light speed. Seen from Earth, how fast does the ship’s light clock tick now?',
    options: [
      'At the same rate as Earth’s clock',
      'About half as fast as Earth’s clock',
      'About twice as fast as Earth’s clock',
    ],
    answer: 1,
    check: 'Choose “Two light clocks”, set “Speed of the ship” to 87%, press “Start again” and compare the ticks of Earth and ship in the chart.',
    explain: 'Earth’s clock counts about two ticks for every ship tick. The ship’s light pulse runs a longer zig-zag path at the same speed, so each of its ticks takes about twice as long.',
  },
  quiz: [
    {
      q: 'A car drives toward you at 100 kilometres per hour with its headlights on. Compared with light from a parked car, how fast does its light reach you?',
      options: [
        'Faster, by the car’s own speed',
        'At exactly the same speed',
        'Faster at first, then slowing down',
      ],
      answer: 1,
      why: 'Light’s speed does not depend on how fast its source moves. Everyone measures the same value, about 299 792 kilometres per second in empty space. Speeds of people and trains add up; light’s speed does not.',
    },
    {
      q: 'One twin stays on Earth while the other makes a long trip on a spaceship moving close to light speed. When they meet again, what is true?',
      options: [
        'They are exactly the same age',
        'The traveller has aged more',
        'The traveller has aged less',
      ],
      answer: 2,
      why: 'On the fast ship every process runs slow, from atomic vibrations to heartbeats and ageing. The traveller really has lived through less time. It is not an illusion: atomic clocks flown on aircraft show the same effect.',
    },
    {
      q: 'Your phone measures its distance to GPS satellites with the help of their clocks. What would happen if engineers ignored relativity?',
      options: [
        'The distances would be wrong by kilometres after a day',
        'Nothing, since the effect is far too small',
        'The satellites would slowly fall out of orbit',
      ],
      answer: 0,
      why: 'The satellite clocks gain about 38 microseconds a day, and light travels 11 kilometres in that time. A phone can cancel an error that all satellites share, but the time that GPS sends out would be wrong too.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 3, section 5.3: Time Dilation', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/5-3-time-dilation' },
    { title: 'Cosmic Rays (Review of Particle Physics)', by: 'Particle Data Group', year: 2020, url: 'https://pdg.lbl.gov/2020/reviews/rpp2020-rev-cosmic-rays.pdf' },
    { title: 'Richard Pogge (Ohio State) — Real-World Relativity: The GPS Navigation System', url: 'https://www.astronomy.ohio-state.edu/pogge.1/Ast162/Unit5/gps.html' },
    { title: 'Inside the box: GPS and relativity', by: 'P. Misra, GPS World', year: 2023, url: 'https://www.gpsworld.com/inside-the-box-gps-and-relativity/' },
    { title: 'On the role of the Michelson-Morley experiment: Einstein in Chicago', by: 'J. van Dongen', year: 2009, url: 'https://arxiv.org/abs/0908.1545' },
  ],
};
