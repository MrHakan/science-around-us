export default {
  id: 'spin',
  title: 'Spinning things',
  field: 'physics',
  simple: [
    'A thing that spins goes on spinning by itself until something slows it down.',
    'The amount of spin stays the same. If the weight moves closer to the middle, the thing has to turn faster.',
    'Skaters, falling cats, wheels, planets and whole galaxies all follow this one rule.',
  ],
  sections: [
    {
      title: 'Spin does not stop by itself',
      body: [
        '<p>Give a spinning top a good twist and it turns for a long time. Nobody keeps pushing it. It slows down only because its tip rubs on the table and the air drags on it. In empty space it would never stop.</p>',
        '<p>The Earth is the best example. It has been turning for more than four billion years. The tides brake it, but very slowly. In a century the day grows longer by about two thousandths of a second.</p>',
        '<p>To start a spin, to stop it or to tilt it, you need a push that acts off-centre, a <span class="term" data-def="A push or pull that acts to one side of the middle and so makes a thing turn.">turning force</span>. A push that points straight at the middle moves a thing along, but does not turn it.</p>',
      ].join(''),
    },
    {
      title: 'It matters where the weight is',
      body: [
        '<p>Take a long stick by its middle and twist it to and fro. Then hold it upright and roll it between your palms. It is the same stick, but the first way is much harder. The ends are far from the middle, and they have a long way to go in every turn.</p>',
        '<p>How hard it is to start or stop a spin depends on the mass and on how far out that mass sits. Distance counts twice over: at double the distance, the same mass is four times harder to turn. This is called the <span class="term" data-def="How hard it is to start or stop the turning of a thing. It grows with the mass and even more with its distance from the middle.">moment of inertia</span>.</p>',
        '<p>So a tightrope walker carries a long pole. It is slow to turn, and that gives time to find the balance again.</p>',
      ].join(''),
    },
    {
      title: 'The amount of spin is kept',
      body: [
        '<p>Every spinning thing carries an amount of spin. It grows with the speed of the turning and with the moment of inertia. Its proper name is <span class="term" data-def="The amount of spin: moment of inertia times the speed of turning. It stays the same as long as no turning force acts.">angular momentum</span>. As long as nothing outside twists the thing, this amount cannot change.</p>',
        '<p>This is what makes the skater faster. The arms come in, the weight sits closer to the middle, and the same amount of spin needs more turns per second. The skater’s muscles do work to pull the arms in, and this work appears as extra energy of motion.</p>',
        '<p>The rule even holds when the amount is zero. A falling cat has no spin, and it never gets any. Yet it can turn over, because one part of its body can turn one way while the rest turns the other way.</p>',
      ].join(''),
    },
    {
      title: 'Spinning wheels are stubborn',
      body: [
        '<p>A spinning wheel resists being tilted. Push against its side, and it turns away in an unexpected direction, at a right angle to your push. A spinning top does not fall over for this reason. Its upper end slowly draws a circle instead.</p>',
        '<p>A bicycle uses a little of this. When it leans, the spinning front wheel tends to turn towards the falling side. But this is only one of several effects. What keeps a bicycle up is the steering itself: the wheels roll back under the weight.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1609 Johannes Kepler found that a planet moves faster when it is closer to the Sun. This was the first sign of the rule. Leonhard Euler and Daniel Bernoulli wrote it down for turning bodies in the 1740s.</p>',
        '<p>The falling cat puzzled scientists for a long time. In 1894 Étienne-Jules Marey photographed a falling cat many times a second. The pictures showed that it started without any spin and still turned over. In 1969 Thomas Kane and M. P. Scher described the cat as two joined cylinders and calculated how it does this.</p>',
        '<p>The riddle of the bicycle is just as old. In 2007 a group of researchers collected all earlier equations and checked them against each other. In 2011 the same group built a bicycle without the effect of spinning wheels, and it still balanced itself.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The skater turns without any friction, and the arms count as simple rods. Real skaters start a spin with one leg stretched out as well, and pull that in too. The best reach five or six turns per second.</p>',
        '<p>The cat is made of two equal cylinders that bend by the angle you choose and turn at a fixed rate. The total spin is kept at zero in every moment, as in the calculation of 1969. Real cats also use their legs and tail, and turn the front half before the back half. Air is left out.</p>',
        '<p>The bicycle follows the equations of the “benchmark bicycle” of 2007, with a stiff rider. Rider and frame together weigh 85 kilograms. The equations are exact only for small angles. Once it leans too far, the lab draws a plain fall. Leaning and steering are drawn twice as strong as they are. “The rider” is a simple rule that steers towards the fall, not a model of a human.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'On an office chair you turn faster when you pull in your legs and arms. Start slowly.',
    'Water running out of a bath swirls faster the closer it gets to the drain.',
    'A diver curls up tightly for a somersault and stretches out to stop turning before the water.',
    'A thrown frisbee keeps its tilt because it spins. Without spin it tumbles.',
  ],
  misconception: {
    wrong: 'A bicycle stays up because its spinning wheels hold it upright like a top.',
    right: 'The spinning helps only a little. With a locked handlebar the wheels spin just as fast, and the bicycle still falls. Steering under the weight keeps it up.',
  },
  relation: {
    formula: '<i>L</i> = <i>I</i> · <i>ω</i>',
    meaning: 'The amount of spin L is the moment of inertia I times the speed of turning ω. If nothing twists the body, L stays the same. Halve I, and ω doubles.',
  },
  tryThis: [
    'Press “Arms in or out” and watch the curve. In: more than twice as many turns per second. Out: back to the old value.',
    'Switch on “Weights in the hands” and do it again. The skater now goes from 0.6 to 2.8 turns per second.',
    'Choose “Falling cat” and set “Bend of the back” to 0. Without bending, the cat cannot turn at all.',
    'Set the bend back to 90° and make “Drop height” smaller step by step. Below about half a metre the cat no longer finishes its turn.',
    'Choose “Bicycle”, press “Push the bicycle sideways” at 18 km/h, then again with “Handlebar locked”.',
  ],
  predict: {
    question: 'A bicycle rolls at 18 km/h with nobody steering. It gets a push from the side. What happens if the handlebar is locked?',
    options: [
      'It stays up, because the wheels still spin fast',
      'It falls over within about a second',
      'It rolls on in a wide curve',
    ],
    answer: 1,
    check: 'Choose “Bicycle”, set “Who steers” to “Handlebar locked” and press “Push the bicycle sideways”.',
    explain: 'It falls at once, although the wheels spin as fast as before. A bicycle stays up because its front wheel can turn towards the falling side and roll back under the weight.',
  },
  quiz: [
    {
      q: 'You sit on a turning office chair and hold two heavy books close to your chest. What happens when you stretch out your arms?',
      options: [
        'You turn more slowly',
        'You turn faster',
        'Nothing changes, because the books weigh the same',
      ],
      answer: 0,
      why: 'The books are now far from the middle and take a long way in every turn. The amount of spin stays the same, so there are fewer turns per second.',
    },
    {
      q: 'Why does a tightrope walker carry a long pole?',
      options: [
        'It makes the walker lighter on the rope',
        'It pushes against the air like a wing',
        'It makes tipping over slower',
      ],
      answer: 2,
      why: 'Much of the pole’s mass is far from the middle, so it is hard to turn quickly. The walker tips more slowly and has time to correct it.',
    },
    {
      q: 'A cat falls without any spin and lands on its feet. How much total spin did it have in the middle of the turn?',
      options: [
        'As much as it needed for half a turn',
        'None, because its parts turned against each other',
        'A little, which it took from the air',
      ],
      answer: 1,
      why: 'In the air nothing can give the cat any spin. The two halves of its body turn one way, and the bent body as a whole turns back the other way. Together this is always zero.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 1, section 11.3: Conservation of Angular Momentum', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/11-3-conservation-of-angular-momentum' },
    { title: 'University Physics Volume 1, section 11.4: Precession of a Gyroscope', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/11-4-precession-of-a-gyroscope' },
    { title: 'A dynamical explanation of the falling cat phenomenon', by: 'T. R. Kane, M. P. Scher', year: 1969, url: 'https://doi.org/10.1016/0020-7683(69)90086-9' },
    { title: 'Linearized dynamics equations for the balance and steer of a bicycle: a benchmark and review', by: 'J. P. Meijaard et al.', year: 2007, url: 'https://doi.org/10.1098/rspa.2007.1857' },
    { title: 'Measurement of the Earth’s rotation: 720 BC to AD 2015', by: 'F. R. Stephenson, L. V. Morrison, C. Y. Hohenkerk', year: 2016, url: 'https://doi.org/10.1098/rspa.2016.0404' },
  ],
};
