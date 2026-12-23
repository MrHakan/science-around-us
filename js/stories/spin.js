export default [
  {
    slug: 'why-does-a-skater-spin-faster',
    q: 'Why does a skater spin faster with arms pulled in?',
    path: ['spin', 'energy', 'gravity'],
    answer: 'The amount of spin stays the same, because on slippery ice nothing takes it away. Arms stretched out carry much of it round on a wide circle. When they come in, the same spin has to fit into a narrow body, and that means more turns per second.',
    steps: [
      { title: 'Arms wide, slow turns', text: 'A skater turns on the ice with both arms stretched out, a little more than one turn every two seconds. The skates hardly rub on the ice, so nothing slows the turning down. The amount of spin stays as it is.', view: 'home', set: { mode: 'skater', reach: 85, weights: false }, speed: 0.4, hold: 10, memos: [{ at: 'body', title: 'Turning freely', text: 'Nothing speeds it up, nothing slows it down.' }] },
      { title: 'The hands take the long way', text: 'Follow one hand. It goes round a circle of more than five metres in every turn, while the body in the middle hardly moves. So a large part of the spin sits in the arms, although they are light.', view: 'hands', speed: 0.4, hold: 11, memos: [{ at: 'circle', title: 'A wide circle', text: 'What is far out counts most.' }] },
      { title: 'Now pull the arms in', text: 'Close to the body, the hands have only a short way to go. But the spin is still the same, so everything must go round more often. The skater speeds up from 0.6 to 1.4 turns per second, without any push from outside.', view: 'home', set: { reach: 20 }, speed: 0.35, hold: 11, memos: [{ at: 'hand', title: 'A short way now', text: 'The same spin, more than twice as many turns.' }] },
      { title: 'It is hard work', text: 'Try it on an office chair: the hands want to fly outwards, and you have to pull them in with your muscles. This work goes into the motion. The skater has more than twice as much energy of motion afterwards.', view: 'hands', set: { reach: 20 }, speed: 0.4, hold: 11, memos: [{ at: 'pull', title: 'Muscles pull', text: 'Without this pull the arms would fly out.' }] },
      { title: 'Heavy hands, stronger effect', text: 'With three kilograms in each hand there is much more spin out there. Pull the weights in, and the turning gets almost five times faster. On a chair, better start very slowly.', view: 'home', set: { weights: true, reach: 20 }, speed: 0.4, hold: 11, memos: [{ at: 'hand', title: 'Nearly three turns a second', text: 'It began with only 0.6.' }] },
      { title: 'Stars do it too', text: 'To stop, the skater opens the arms again and slows down at once. The same rule works in space. When gravity pulls a huge, slowly turning cloud of gas together into a star, the cloud spins faster and faster as it shrinks.', set: { weights: false, reach: 85 }, speed: 0.4, hold: 12, memos: [{ at: 'hand', title: 'Out again, slow again', text: 'Nothing was lost.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 1, section 11.3: Conservation of Angular Momentum', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/11-3-conservation-of-angular-momentum' },
      { title: 'Up in the air: the efficacy of weighted gloves in figure skating jumps', by: 'S. T. Ridge et al.', year: 2022, url: 'https://doi.org/10.1080/14763141.2022.2046844' },
    ],
  },
  {
    slug: 'why-does-a-cat-land-on-its-feet',
    q: 'How does a falling cat land on its feet?',
    path: ['spin', 'gravity', 'muscles'],
    answer: 'It bends in the middle and turns its front half and back half round their own axes. While they turn one way, the whole bent body turns back a little the other way. The total spin stays zero, but in the end the feet point down.',
    steps: [
      { title: 'Upside down in the air', text: 'A cat falls from a shelf with its back towards the ground. It does not turn at all at the start. In the air there is nothing to push against. How can it get its feet down in less than half a second?', view: 'cat', set: { mode: 'cat', bend: 90, height: 1.2 }, act: 'drop', speed: 0.06, hold: 11, memos: [{ at: 'cat', title: 'No spin', text: 'And nothing here that could give it any.' }] },
      { title: 'A stiff cat has no chance', text: 'Here the cat keeps its back straight. If it twisted one way, the rest of it would turn just as far the other way. So a stiff body stays as it is and lands on its back.', set: { bend: 0 }, act: 'drop', speed: 0.5, hold: 11, memos: [{ at: 'waist', title: 'Straight as a board', text: 'The belly still points up.' }] },
      { title: 'First it bends', text: 'A real cat bends its back sharply. Now it is made of two halves that point in different directions. Strong muscles along the spine turn the front half and the back half, each round its own length, both the same way.', set: { bend: 90 }, act: 'drop', speed: 0.21, hold: 11, memos: [{ at: 'waist', title: 'A very bendy back', text: 'Cats have loose joints in the spine.' }] },
      { title: 'One turns, the other turns back', text: 'To keep the total spin at zero, the whole bent cat swings back the other way. But it is spread out now, like a skater with open arms, so it turns back only a little. The halves win, and the belly comes round.', act: 'drop', speed: 0.31, hold: 12, memos: [{ at: 'whole', title: 'Turning back', text: 'Slower, because so much of the cat is far out.' }] },
      { title: 'Legs out, soft landing', text: 'When the belly points down, the cat straightens its back and stretches its legs. All turning stops at once, because there was no spin to get rid of. The legs bend on landing and make the stop softer.', act: 'drop', speed: 0.62, hold: 11, memos: [{ at: 'legs', title: 'Ready', text: 'Bending legs work like springs.' }] },
      { title: 'It needs time to fall', text: 'From only 30 centimetres, our model cat has no time to finish. A fall from a chair can end worse than one from a table. Do not test it: real cats do get hurt, and high windows are dangerous for them.', set: { height: 0.3 }, act: 'drop', speed: 0.5, hold: 11, memos: [{ at: 'cat', title: 'Not finished', text: 'The floor came too soon.' }] },
    ],
    sources: [
      { title: 'A dynamical explanation of the falling cat phenomenon', by: 'T. R. Kane, M. P. Scher', year: 1969, url: 'https://doi.org/10.1016/0020-7683(69)90086-9' },
      { title: 'Free Will and Falling Cats', by: 'F. Wilczek', year: 2024, url: 'https://arxiv.org/abs/2405.04565' },
      { title: 'Inertial Tail Effects during Righting of Squirrels in Unexpected Falls: From Behavior to Robotics', by: 'T. Fukushima et al.', year: 2021, url: 'https://doi.org/10.1093/icb/icab023' },
    ],
  },
  {
    slug: 'why-does-a-bicycle-stay-up',
    q: 'Why does a moving bicycle stay up?',
    path: ['spin', 'forces-motion', 'friction'],
    answer: 'Because it steers. When a rolling bicycle tips to one side, its front wheel turns to that side too. The wheels roll back under the weight, and the bicycle comes upright again. Usually the rider helps, but at the right speed it can even do this alone.',
    steps: [
      { title: 'A push from the side', text: 'This bicycle rolls at 18 kilometres per hour. The figure on it sits still and does not touch the handlebar. Then it gets a push from the left and tips to the right. A standing bicycle would fall now.', view: 'bike', set: { mode: 'bike', speed: 18, steer: 'free' }, act: 'push', speed: 0.06, hold: 10, memos: [{ at: 'rider', title: 'Hands off', text: 'A stiff dummy, like in the computer model of the researchers.' }] },
      { title: 'The front wheel answers', text: 'Look at the front wheel. As the frame leans to the right, the wheel turns to the right as well, all by itself. The shape of the front fork, its weight and the spinning of the wheel all play a part.', act: 'push', speed: 0.08, hold: 10, memos: [{ at: 'front', title: 'It turns into the fall', text: 'Nobody touches it.' }] },
      { title: 'Back under the weight', text: 'It works like balancing a broom on your hand. You move your hand to where the broom falls. The bicycle rolls its wheels to where its weight falls, and that pushes it up again. After a few wobbles it runs straight.', act: 'push', speed: 0.36, hold: 12, memos: [{ at: 'track', title: 'The track', text: 'A soft curve towards the falling side.' }] },
      { title: 'Lock the handlebar', text: 'Now the front wheel cannot turn. The speed is the same, and the wheels spin just as fast. Still the bicycle falls over, as quickly as if it stood still. So it is the steering that saves it.', view: 'behind', set: { steer: 'lock' }, act: 'push', speed: 0.1, hold: 10, memos: [{ at: 'rider', title: 'No steering, no rescue', text: 'Fast wheels alone do not help.' }] },
      { title: 'Too slow is hard', text: 'At 9 kilometres per hour the wheel turns too much and too late. The bicycle swings from side to side, more each time, and falls. That is why children wobble so much when they start to ride.', view: 'bike', set: { steer: 'free', speed: 9 }, act: 'push', speed: 0.18, hold: 10, memos: [{ at: 'front', title: 'Too much, too late', text: 'The swing gets bigger instead of smaller.' }] },
      { title: 'What you do without thinking', text: 'With a rider, the slow bicycle stays up too. Small turns of the handlebar bring the wheels back under the body, again and again. You learned this once, and you cannot explain how you do it. Researchers are still working on the details.', set: { steer: 'rider' }, act: 'push', speed: 0.12, hold: 12, memos: [{ at: 'rider', title: 'Always a little steering', text: 'Even when you think you ride straight.' }] },
    ],
    sources: [
      { title: 'Linearized dynamics equations for the balance and steer of a bicycle: a benchmark and review', by: 'J. P. Meijaard et al.', year: 2007, url: 'https://doi.org/10.1098/rspa.2007.1857' },
      { title: 'A Bicycle Can Be Self-Stable Without Gyroscopic or Caster Effects', by: 'J. D. G. Kooijman et al.', year: 2011, url: 'https://doi.org/10.1126/science.1201959' },
      { title: 'History of thoughts about bicycle self-stability', by: 'J. P. Meijaard, J. Papadopoulos, A. Ruina, A. L. Schwab', year: 2011, url: 'https://ecommons.cornell.edu/handle/1813/22497' },
    ],
  },
];
