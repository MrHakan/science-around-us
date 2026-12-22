export default {
  id: 'circular-motion',
  title: 'Going round in circles',
  field: 'physics',
  simple: [
    'Left alone, everything moves straight on. To go round in a circle, a thing needs a push or pull towards the middle all the time.',
    'The faster it goes and the tighter the circle, the stronger that push must be. Twice the speed needs four times the push.',
    'You meet it in every bend of the road, on a carousel, in a spin dryer, and in the path of the Moon.',
  ],
  sections: [
    {
      title: 'Straight on is the normal way',
      body: [
        '<p>Swing a ball on a string and let go. It does not fly outwards from the middle. It leaves in the direction in which it was moving at that instant, along a straight line that only touches the circle.</p>',
        '<p>So the circle is not the natural path. It has to be made. The string pulls the ball aside, again and again, always towards your hand. Cut the string and the bending stops at once.</p>',
        '<p>A pull or push that points to the middle of the circle is called a <span class="term" data-def="A push or pull towards the middle of a circle, which bends a straight path into a round one.">centripetal force</span>. It is not a new kind of force. It is the job that some ordinary force has to do: a string for the ball, the grip of the tyres for a car, <span class="term" data-def="The pull between all things that have mass, such as the Earth and the Moon.">gravity</span> for the Moon.</p>',
      ].join(''),
    },
    {
      title: 'The push outwards that is not there',
      body: [
        '<p>In a car that turns left you feel pressed to the right. Look at it from the pavement: your body is going straight on, and the car turns into it. The door pushes you to the left, into the bend.</p>',
        '<p>Inside the car, nobody notices the bend. You compare yourself with the seat, and it looks as if something pulled you outwards. This seeming force has a name, <span class="term" data-def="The push outwards that you seem to feel when you move in a circle. It appears only when you judge from the turning thing itself.">centrifugal force</span>. It is a handy idea for people who ride along. For somebody standing still it does not exist.</p>',
      ].join(''),
    },
    {
      title: 'Speed counts twice',
      body: [
        '<p>Drive through the same bend twice as fast. In each second your direction must now turn twice as quickly, and there is also twice as much speed to turn. So the push must be four times as strong.</p>',
        '<p>The road can only push as hard as the tyres grip. A dry road manages nearly the weight of the car. Ice gives about a tenth of that. When the bend asks for more, the car slides on, almost straight.</p>',
      ].join(''),
    },
    {
      title: 'Putting it to work',
      body: [
        '<p>A spin dryer presses the washing against its drum with several hundred times its weight. The wall holds the cloth on the circle. At the holes nothing holds the water, so it leaves.</p>',
        '<p>Laboratories use the same trick to separate blood into red cells and clear plasma. Heavier parts need a stronger push to stay on the circle, do not get it from the liquid, and collect at the outside.</p>',
        '<p>In a looping roller coaster the track pushes the train down at the top. As long as it still has to push, nobody falls out, even upside down.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>A body with the speed <i>v</i> on a circle of radius <i>r</i> accelerates towards the middle with <i>a</i> = <i>v</i><sup>2</sup>/<i>r</i>. With the turning rate <i>ω</i> (angle per second) this is <i>a</i> = <i>ω</i><sup>2</sup><i>r</i>. The force is <i>F</i> = <i>mv</i><sup>2</sup>/<i>r</i>.</p>',
        '<p>Car: 25 km/h is 6.9 m/s. With <i>r</i> = 12 m that makes 4.0 m/s², or 0.41 of the weight. Dryer: 1,400 turns per minute give <i>ω</i> = 147 per second. With <i>r</i> = 0.24 m that is 5,200 m/s², about 530 times the weight.</p>',
        '<p>For the bucket the limit is reached when gravity alone is enough at the top: <i>v</i><sup>2</sup>/<i>r</i> = <i>g</i>. The time for one turn is then 2π√(<i>r</i>/<i>g</i>), which is 2.0 seconds for one metre.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Ancient thinkers took the circle for the natural motion of the sky. In the 1640s René Descartes argued that a free body moves in a straight line, and that a stone in a sling pulls at the hand because it wants to do so.</p>',
        '<p>Christiaan Huygens found the rule <i>v</i><sup>2</sup>/<i>r</i> in 1659 and gave the effect its name, centrifugal, “fleeing the centre”. Isaac Newton turned the view around: what matters is the force that seeks the centre. He called it centripetal, and showed that the pull that holds the Moon on its circle is the same one that makes an apple fall.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Car in a bend” the car is a single point with one value for the grip. A real car also leans, shifts its weight to the outer wheels and slides with the front or the rear first. The ball rolls and flies without any friction.</p>',
        '<p>In “Spin dryer” the drum is shown slowed down above 70 turns per minute, and it always starts at once. The curve of the water left is fitted to typical values for cotton, as printed on energy labels; synthetic cloth keeps far less. In “Bucket” the arm turns evenly. Real swings are faster at the bottom than at the top.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A salad spinner is a spin dryer turned by hand.',
    'Cyclists and motorcyclists lean into a bend, so that the push from the road goes through their middle and does not tip them over.',
    'Railway tracks and fast roads are tilted in bends. The road then pushes sideways as well as upwards.',
    'On a chairoplane the seats swing out farther the faster it turns, and the chains take over the job of pulling inwards.',
  ],
  misconception: {
    wrong: 'If you let go of a ball that you swing round, it flies outwards, away from the middle.',
    right: 'It flies straight on, in the direction it was moving at that moment. That line touches the circle and only then leads away from it.',
  },
  relation: {
    formula: '<i>F</i> = <i>m</i><i>v</i><sup>2</sup> ⁄ <i>r</i> = <i>m</i><i>ω</i><sup>2</sup><i>r</i>',
    meaning: 'Force towards the middle that keeps a mass m with the speed v (turning rate ω) on a circle of radius r.',
  },
  tryThis: [
    'Press “Let go of the ball” and follow the dots. They form a straight line, while the car goes on round the bend.',
    'Set “Look from” to “The car itself” and let the ball go again. Now it seems to be thrown out sideways in a curve.',
    'Find the highest “Speed of the car” that a wet road still allows. Then try an icy one.',
    'Choose “Spin dryer” and raise “Turns per minute” slowly from 40. Near 60 the washing stops falling down at the top.',
    'Choose “Bucket” and lengthen “Time for one turn” in small steps. Just above 2 seconds the first drops come out.',
    'Press “Let go of the bucket” and compare its path with the dotted circle.',
  ],
  predict: {
    question: 'A loose ball lies on the boot of a car that turns left. Suddenly nothing holds the ball any more. Which way does it go, seen from the street?',
    options: ['Outwards, away from the middle of the bend', 'Straight on, as it was moving', 'Round the bend with the car'],
    answer: 1,
    check: 'Press “Let go of the ball” and look at the dots on the ground from above.',
    explain: 'Without a push the ball keeps its direction. The car is the one that turns away. Only somebody in the car thinks that the ball was thrown outwards.',
  },
  quiz: [
    {
      q: 'You drive through a bend at 60 instead of 30 kilometres per hour. How much more grip do the tyres need?',
      options: ['Twice as much', 'Four times as much', 'The same, the bend has not changed'],
      answer: 1,
      why: 'The push towards the middle grows with the square of the speed. Twice the speed means four times the push, and the road has only a limited amount to give.',
    },
    {
      q: 'What keeps the Moon on its path round the Earth?',
      options: ['Its speed balances the pull of the Earth', 'There is no force so far out in space', 'The pull of the Earth, towards the middle'],
      answer: 2,
      why: 'Gravity bends the path of the Moon towards the Earth all the time. Without it the Moon would leave in a straight line. If forces were balanced, it would do the same.',
    },
    {
      q: 'Why does the water leave the washing in a spin dryer?',
      options: ['At the holes nothing pushes it into the circle', 'The fast air in the drum blows it out', 'Heat from the spinning turns it into steam'],
      answer: 0,
      why: 'The wall holds back the cloth, but a hole cannot hold back water. The drop keeps going straight on, and straight on leads out of the drum.',
    },
  ],
  sources: [
    { title: 'College Physics 2e, section 6.3: Centripetal Force', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/6-3-centripetal-force' },
    { title: 'Physics, section 6.2: Uniform Circular Motion', by: 'OpenStax', url: 'https://openstax.org/books/physics/pages/6-2-uniform-circular-motion' },
    { title: 'Centripetal acceleration: often forgotten or misinterpreted', by: 'C. Singh', year: 2009, url: 'https://doi.org/10.1088/0031-9120/44/5/001' },
    { title: 'Fabric properties and electric efficiency limits of mechanical moisture extraction from fabrics', by: 'A. M. Momen et al.', year: 2021, url: 'https://doi.org/10.1080/07373937.2021.2005620' },
  ],
};
