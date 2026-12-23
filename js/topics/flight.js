export default {
  id: 'flight',
  title: 'How wings and sails work',
  field: 'physics',
  simple: [
    'A wing bends the air that flows past it and sends it downwards. In return the air pushes the wing up.',
    'A sail does the same standing upright. It bends the wind sideways, and the keel lets the boat go only forwards.',
    'A spinning ball throws the air behind it to one side and is pushed to the other. That is why it curves.',
  ],
  sections: [
    {
      title: 'Air is heavier than it looks',
      body: [
        '<p>Air seems like nothing. Yet a cubic metre of it weighs about 1.2 kilograms, as much as a full bottle of water. The air in a school hall weighs several tonnes. If you push against something that heavy, it pushes back.</p>',
        '<p>You can feel it in a car. Hold your flat hand out of the window and tilt its front edge up a little. The wind is turned down, and your hand is lifted. A wing does nothing else, only much better.</p>',
      ].join(''),
    },
    {
      title: 'How a wing gets its lift',
      body: [
        '<p>Air clings to surfaces and follows them if they bend gently. So the flow above the wing comes down along its back. The flow below is pressed down by the tilted underside. Behind the wing all this air moves downwards. The upward push that comes in return is called <span class="term" data-def="The part of the push of the air on a wing that is at right angles to the flow.">lift</span>.</p>',
        '<p>You can tell the same story with pressure. Above the wing the air is fast and its pressure low. Below it is slower and its pressure higher. Both stories are true at once. Bending the air and making a pressure difference are two views of one thing.</p>',
        '<p>Lift grows fast with speed: twice as fast means four times the lift. It also grows with the tilt, which pilots call the <span class="term" data-def="The angle between the wing and the air that comes towards it.">angle of attack</span>. But if the tilt gets too large, the air breaks away from the upper side. The wing <span class="term" data-def="The wing loses much of its lift because the air no longer follows its upper side.">stalls</span>.</p>',
      ].join(''),
    },
    {
      title: 'Sails and keels',
      body: [
        '<p>Turn a wing on its end and you have a sail. The wind pushes it mostly sideways and a little forwards. Under the boat sits a fin, the keel. It is a second wing, this time in water, and it holds the boat against the sideways push. What is left drives the boat ahead.</p>',
        '<p>Closer than about 40 degrees to the wind, most sails begin to flap. To reach a place upwind, sailors therefore zigzag. Old ships with square sails managed only 60 to 70 degrees and often had to wait for days for a better wind.</p>',
      ].join(''),
    },
    {
      title: 'Wings that turn',
      body: [
        '<p>The blades of a helicopter are long, thin wings that go round. So are the blades of a fan, a ship’s propeller and a wind turbine. In a turbine the wind does the pushing, and we take the energy out.</p>',
        '<p>A ball has no wing shape at all. But when it spins, it takes a thin layer of air along with it, and this too bends the flow. The sideways push is called the <span class="term" data-def="The sideways push on a spinning body that moves through air or water.">Magnus effect</span>.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1799 the English engineer George Cayley drew a machine with fixed wings for lift and something separate to push it forwards. Until then most people had tried to flap. Otto Lilienthal measured the lift of curved wings and made some 2,000 glides near Berlin in the 1890s. In 1901 Wilbur and Orville Wright tested about 200 small wings in a home-made wind tunnel. Two years later they flew with an engine.</p>',
        '<p>The mathematics came a little later. Martin Kutta and Nikolai Joukowski showed between 1902 and 1906 how to calculate lift. Their trick was that the air must leave the sharp rear edge smoothly. The curving ball bears the name of Heinrich Gustav Magnus, who studied spinning cylinders in 1852. Newton had already wondered about it when he watched tennis.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The smoke picture uses Joukowski’s formula for a wing without ends in air without friction. Real air sticks to the surface, and this causes drag. The whirls of the stall and behind the ball are only suggested; they are not calculated. Real wings also have ends, where air curls round the tips.</p>',
        '<p>Behind the plane, the air is drawn sinking about five times too steeply, otherwise you would hardly see it. The plane is an airliner of 65 tonnes near the ground, with no flaps. With flaps it could fly much more slowly.</p>',
        '<p>The boat always sets its sail in the best way by itself. Its numbers fit a small yacht in a wind of 22 kilometres per hour. Waves are missing. The football is drawn four times too large and flies three times slower than in reality. A very smooth ball can even bend the other way.</p>',
      ].join(''),
    },
    {
      title: 'A plane in numbers', deeper: true,
      body: [
        '<p>Take a plane of 65 tonnes with a wing span of 34 metres, flying at 350 kilometres per hour near the ground. As a rule of thumb, it grips all the air in a tube as wide as its span. That makes about 106 tonnes each second.</p>',
        '<p>To carry the weight, this air must get a downward speed of 65,000 × 9.8 / 106,000, or about 6 metres per second. That is about 22 kilometres per hour, the speed of a bicycle. A longer wing grips more air and needs to push it less. That is why gliders have such long, thin wings.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A table fan is a set of small wings. Each blade pushes air forwards and is pushed back.',
    'Geese fly in a V. Each bird makes use of air that rises beside the wing tips of the one ahead.',
    'Racing cars carry wings upside down. The air presses the car to the road, so it grips better in bends.',
    'A table tennis ball with strong topspin dives onto the table as if someone had pulled it down.',
  ],
  misconception: {
    wrong: 'Air above a wing is faster because it has a longer way and must meet the air from below again.',
    right: 'Nothing makes the two parts meet again. The upper air arrives earlier. Even flat wings give lift, if they are tilted.',
  },
  relation: {
    formula: '<i>L</i> = <i>c</i> × ½ <i>ρ</i> <i>v</i>² <i>A</i>',
    meaning: 'Lift L grows with the density of the air ρ, the wing area A and the square of the speed v. The number c depends on shape and tilt.',
  },
  tryThis: [
    'In “Plane”, slow down from 350 to 280 km/h. The plane sinks. Now tilt the wing to 12° and it flies level again.',
    'In “Wing in smoke”, raise the tilt step by step to 18°. Above 15° the smoke breaks away, and the lift falls.',
    'In “Sailing boat”, try the courses 0°, 45°, 100° and 180°. Which one is the fastest?',
    'Take away the keel at a course of 45° and see where the boat goes.',
    'In “Free kick”, score with a spin of 8 and an aim of 10° to the right. Then try the same without spin.',
  ],
  predict: {
    question: 'A plane slows down to half its speed and does not tilt its wings any further. How much of its lift is left?',
    options: ['All of it, the wing has not changed', 'About half', 'About a quarter'],
    answer: 2,
    check: 'Choose “Plane”, leave the tilt at 7° and compare the lift under “Forces” at 400 and at 200 km/h.',
    explain: 'At half the speed the wing meets only half as much air per second, and it also pushes this air down only half as fast. Half of a half is a quarter. So slow planes need more tilt or larger wings.',
  },
  quiz: [
    {
      q: 'What happens to the air behind a flying plane?',
      options: ['It moves downwards', 'It stays exactly where it was', 'It moves upwards', 'It disappears into the engines'],
      answer: 0,
      why: 'The wings send air downwards all the time. The push that comes in return carries the plane.',
    },
    {
      q: 'What does the keel do when a boat sails at a slant to the wind?',
      options: ['It pulls the boat towards the wind', 'It makes the boat lighter', 'It hardly lets the boat slip sideways'],
      answer: 2,
      why: 'The sail is pushed mostly sideways. The keel would have to move a lot of water in that direction, so the boat goes forwards instead.',
    },
    {
      q: 'A ball spins and throws the air behind it to the right. Where does the ball go?',
      options: ['Also to the right', 'To the left', 'Straight on, spin has no effect'],
      answer: 1,
      why: 'Whoever pushes something to the right is pushed to the left. The wing and the ball follow the same rule.',
    },
  ],
  sources: [
    { title: 'Bernoulli and Newton (NASA Glenn Research Center)', url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/bernoulli-and-newton/' },
    { title: 'College Physics 2e, section 12.2 — Bernoulli’s Equation', url: 'https://openstax.org/books/college-physics-2e/pages/12-2-bernoullis-equation' },
    { title: 'Misunderstanding Flight Part 1: A Century of Flight and Lift Education Literature (Wild, 2023)', url: 'https://doi.org/10.3390/educsci13080762' },
    { title: 'High-speed sailing (Püschl, 2018)', url: 'https://doi.org/10.1088/1361-6404/aab982' },
  ],
};
