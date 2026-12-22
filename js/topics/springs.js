export default {
  id: 'springs',
  title: 'Springs and pendulums',
  field: 'physics',
  simple: [
    'A spring or a pendulum has a place of rest. Move it away and something pulls it back: its own stiffness, or gravity.',
    'On the way back it gathers speed, shoots past the resting place, and is pulled back again. So it swings.',
    'Each has its own rhythm, which hardly depends on how far it swings. Clocks, cars and bungee ropes make use of that.',
  ],
  sections: [
    {
      title: 'Twice as far, twice as hard',
      body: [
        '<p>Hang a bag of sugar on a spring and it gets longer. Hang on two bags, and it stretches twice as far. A spring pulls back exactly as hard as you have stretched it, up to a limit. Then it bends for good.</p>',
        '<p>How hard a spring pulls for each centimetre is its <span class="term" data-def="How hard a spring pulls or pushes for each centimetre that it is stretched or squeezed.">stiffness</span>. The spring in a ballpoint pen is soft, the one under a car needs the weight of three people to give way by ten centimetres.</p>',
        '<p>This even rule makes springs useful for weighing. A kitchen scale measures how far a spring, or a small piece of metal, gives way.</p>',
      ].join(''),
    },
    {
      title: 'Why it swings',
      body: [
        '<p>Pull the weight down and let go. The spring now pulls harder than gravity, and the weight speeds up. At its resting place the two are equal, but the weight is fast by now and cannot stop there. It climbs on, gets slower, turns round, and comes back.</p>',
        '<p>One complete swing there and back takes a time called the <span class="term" data-def="The time that one complete swing takes, there and back.">period</span>. More mass is harder to move, so it makes the period longer. A stiffer spring pulls harder and makes it shorter.</p>',
        '<p>The surprise is what does not matter: how far you pull. From farther out the way is longer, but the pull is stronger as well. Both cancel out.</p>',
      ].join(''),
    },
    {
      title: 'The pendulum',
      body: [
        '<p>In a <span class="term" data-def="A weight that hangs on a thread or a rod and swings to and fro.">pendulum</span>, gravity does the job of the spring. The farther out the ball is, the more strongly it is pulled back towards the lowest point.</p>',
        '<p>A heavy ball is pulled harder, but it also has more mass to move. So the mass cancels out too. Only the length counts, and the strength of gravity. Four times the length swings half as fast. A pendulum of one metre takes about one second each way.</p>',
      ].join(''),
    },
    {
      title: 'Letting the swing die',
      body: [
        '<p>Left alone, every swing gets smaller. Air and friction take away its energy and turn it into heat. That is called <span class="term" data-def="Everything that takes energy out of a swing, so that it gets smaller and stops.">damping</span>.</p>',
        '<p>A clock must fight it, with a small push at every tick. A car wants it: without shock absorbers it would bounce on for a long time after each bump. A bungee rope brings its own damping, because rubber gives back only a part of the energy that was put into it.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Hooke’s law says <i>F</i> = −<i>kx</i>: the force is proportional to the stretch <i>x</i> and points back. With <i>F</i> = <i>ma</i> this gives a swing in the shape of a sine curve with the period <i>T</i> = 2π√(<i>m</i>/<i>k</i>). For 0.2 kg on 20 N/m that is 0.63 s.</p>',
        '<p>For a pendulum of length <i>L</i> and small angles, <i>T</i> = 2π√(<i>L</i>/<i>g</i>), or 2.00 s for 0.994 m. At larger angles the pull grows a little less than the way, and the period gets longer: by 0.2 % at 10 degrees, 1.2 % at 25 and 7 % at 60.</p>',
        '<p>A bungee rope of the length <i>L</i> stretches until the energy of the fall is stored in it: <i>mg</i>(<i>L</i> + <i>x</i>) = ½<i>kx</i><sup>2</sup>. The greatest pull follows as <i>F</i> = <i>mg</i>(1 + √(1 + 2<i>kL</i>/<i>mg</i>)). A stiff rope makes it large.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Galileo Galilei noticed around 1602 that wide and narrow swings of a pendulum take nearly the same time, and near the end of his life he sketched a clock driven by one. Christiaan Huygens built it in 1656. Clocks that had been wrong by a quarter of an hour a day were now wrong by less than a minute.</p>',
        '<p>In 1672 Jean Richer took a pendulum clock to Cayenne, close to the equator. It lost two and a half minutes a day. The Earth pulls a little less there, which showed that it is not a perfect ball. Robert Hooke published the rule for springs in 1678, after hiding it for two years in a Latin puzzle.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The springs in “Springs” have no mass of their own and run at half speed. In “Pendulum” the thread weighs nothing, there is almost no friction, and the clock always swings evenly. In “Car” only one wheel is worked out, with 320 kg on its spring; a real car also nods and rolls. Heights are drawn 1.6 times too large.</p>',
        '<p>In “Bungee” the rubber follows an even rule. Real rubber is stiff at first, softer in the middle and stiff again at the end. The weight of the rope, which makes the fall a little faster at the start, is left out as well.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A mattress is a field of springs that push harder where you press harder.',
    'The arms of a tree swing in their own rhythm in the wind, thin twigs quickly and thick branches slowly.',
    'Quartz watches swing as well: a tiny fork of crystal, 32,768 times a second.',
    'A trampoline throws you higher only if you bend your knees in its rhythm.',
  ],
  misconception: {
    wrong: 'A heavier ball makes a pendulum swing faster, because it is pulled down harder.',
    right: 'It is pulled harder, but it is also harder to move, in exactly the same measure. Only the length and the strength of gravity count.',
  },
  relation: {
    formula: '<i>F</i> = −<i>kx</i>, &nbsp; <i>T</i> = 2π√(<i>m</i> ⁄ <i>k</i>), &nbsp; <i>T</i> = 2π√(<i>L</i> ⁄ <i>g</i>)',
    meaning: 'Pull of a spring with the stiffness k at the stretch x; period T of a mass m on that spring; period of a pendulum of length L where gravity is g.',
  },
  tryThis: [
    'Drag the right weight down with the mouse, or press “Pull and let go”. Both weights bob in step, because they are equal.',
    'Raise “Mass on the right spring” to 400. The spring gets longer, and the right weight swings more slowly.',
    'Change only “How far you pull”. The waves in the graph get higher, but not longer.',
    'Choose “Pendulum” and move “Mass of the ball” from end to end. Then change the length by five centimetres. Which one spoils the rhythm?',
    'Choose “Car”, set “Shock absorber” to 0 and find the speed at which “Long waves” shake the car most.',
    'Choose “Bungee” and compare the highest pull of a rubber cord with that of a steel cable.',
  ],
  predict: {
    question: 'Two pendulums of the same length swing side by side. You make one ball five times as heavy. What happens to its rhythm?',
    options: ['It swings faster', 'It swings more slowly', 'It stays in step with the other'],
    answer: 2,
    check: 'Choose “Pendulum”, set the length to 99 and drag “Mass of the ball” to 5.',
    explain: 'Gravity pulls five times as hard on the heavy ball, but there is five times as much mass to move. Both effects cancel, and the rhythm does not change.',
  },
  quiz: [
    {
      q: 'A grandfather clock runs a little too slowly. What helps?',
      options: ['Hanging a heavier disc on the pendulum', 'Moving the disc of the pendulum up a little', 'Giving the pendulum a harder push'],
      answer: 1,
      why: 'Moving the disc up makes the pendulum shorter, so it swings faster. Its mass does not change the rhythm, and a harder push hardly does.',
    },
    {
      q: 'A car goes on rocking long after a speed bump. What is worn out?',
      options: ['The springs', 'The tyres', 'The shock absorbers'],
      answer: 2,
      why: 'The springs do their job, they swing. The shock absorbers should take the energy out of the swing and turn it into heat.',
    },
    {
      q: 'Why does a rubber rope stop a fall more gently than a steel cable of the same length?',
      options: ['It stops you over a longer way', 'It is lighter than steel', 'It weakens the pull of gravity'],
      answer: 0,
      why: 'The energy of the fall has to be taken up in both cases. Spread over twenty metres, a small force is enough. Within a few centimetres it must be enormous.',
    },
  ],
  sources: [
    { title: 'Physics, section 5.5: Simple Harmonic Motion', by: 'OpenStax', url: 'https://openstax.org/books/physics/pages/5-5-simple-harmonic-motion' },
    { title: 'College Physics 2e, section 16.4: The Simple Pendulum', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/16-4-the-simple-pendulum' },
    { title: 'University Physics Volume 1, section 15.5: Damped Oscillations', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/15-5-damped-oscillations' },
    { title: 'Understanding the physics of bungee jumping', by: 'A. Heck et al.', year: 2009, url: 'https://doi.org/10.1088/0031-9120/45/1/007' },
  ],
};
