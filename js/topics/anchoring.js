export default {
  id: 'anchoring',
  title: 'Anchors and ropes',
  field: 'physics',
  simple: [
    'An anchor holds a ship by digging into the sea floor, not by its weight. For that, the chain has to pull it sideways, not upwards.',
    'Long, heavy chain lies on the sea floor. It rubs, it keeps the pull level, and it gives way softly like a spring.',
    'A rope laid a few times around a post holds a ship with one hand. Friction takes away most of the pull, turn by turn.',
  ],
  sections: [
    {
      title: 'What really holds the ship',
      body: [
        '<p>The anchor of a big ship looks tiny next to the hull. A loaded tanker weighs thousands of times more. Still, the anchor and its chain can hold the ship against wind and current, because they do not have to carry its weight. The water does that. They only have to stop it from drifting.</p>',
        '<p>Sailors let out much more <span class="term" data-def="The chain between ship and anchor. On a big ship one link is as thick as an arm and nearly half a metre long.">chain</span> than the sea is deep. The end near the ship hangs in a curve. The rest lies on the sea floor and rubs on the sand. In a light wind this friction alone holds the ship, and the anchor has nothing to do.</p>',
      ].join(''),
    },
    {
      title: 'Why the pull must be level',
      body: [
        '<p>When the wind gets stronger, the pull reaches the anchor. A ship’s anchor has a long arm, the <span class="term" data-def="The long straight arm of an anchor. The chain is fastened to its end.">shank</span>, and two broad points, the <span class="term" data-def="The broad points of an anchor that dig into the sea floor. They can tip down on a hinge.">flukes</span>. Pull the shank along the ground, and the flukes tip down and cut into the sand. To move any further, they would have to push a whole heap of sand aside.</p>',
        '<p>Pull the shank upwards, and the opposite happens. The flukes lose their bite. At an angle of 5 degrees about a quarter of the grip is gone, and at 15 degrees about half. The anchor breaks loose and <span class="term" data-def="An anchor drags when it slides over the sea floor instead of holding. The ship then drifts with it.">drags</span>.</p>',
        '<p>So the chain on the floor has a second job, more important than rubbing. As long as some of it lies there, the pull at the anchor is level. That is also how a crew gets the anchor back. A winch, the <span class="term" data-def="The strong winch at the bow that hauls in the anchor chain.">windlass</span>, shortens the chain until it hangs straight down, and then the anchor comes out easily.</p>',
      ].join(''),
    },
    {
      title: 'A spring made of weight',
      body: [
        '<p>A ship at anchor never lies quite still. It swings from side to side, and gusts push it back. Each time it drifts back, it has to lift more chain. The chain pulls harder and harder and slows the ship down without a jerk. When the gust is over, the chain sinks back to the floor.</p>',
        '<p>A short, tight chain cannot do this. It stops the ship with a jerk that may break the chain or tear out the anchor. This is why officers let out more chain when bad weather is coming. In a real storm even that may not be enough, and the ship has to leave for the open sea.</p>',
      ].join(''),
    },
    {
      title: 'One hand against tonnes',
      body: [
        '<p>In harbour, ropes hold the ship. The sailor lays the rope around a thick iron post, a <span class="term" data-def="A short, thick post on a quay or a deck. Ropes from ships are laid around it.">bollard</span>. The stretched rope squeezes the iron, and where things are squeezed together there is <span class="term" data-def="The force that holds back two surfaces when one slides, or tries to slide, over the other.">friction</span>. Every piece of rope holds back a small part of the pull.</p>',
        '<p>The important thing is that each turn takes away the same share, not the same amount. If one turn leaves two fifths, two turns leave two fifths of two fifths, and so on. After six turns, five tonnes have shrunk to the weight of a suitcase. Knots, too, hold because the rope squeezes itself.</p>',
        '<p>A tight rope stores a lot of energy. If it breaks, the end whips back and can kill. On deck, nobody should stand where it could hit them.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>A chain that hangs freely forms a catenary. Let <i>H</i> be the level pull, <i>w</i> the weight of one metre of chain under water and <i>y</i> the height from the sea floor to the bow. With <i>a</i> = <i>H</i>/<i>w</i>, the pull at the anchor stays level as long as the chain is at least √(<i>y</i>² + 2<i>ay</i>) long. The lab’s chain has bars 73 mm thick. It weighs 117 kg per metre in air and about 102 kg in water, so <i>w</i> is 1.0 kN per metre. With 190 kN and a height of 36 m, 123 m of chain hang. The rest lies down.</p>',
        '<p>What lies down rubs with about 0.75 times its weight. The anchor, dug into sand, holds 3.5 times its weight under water: 260 kN for 8.7 tonnes. If the chain pulls up at an angle <i>θ</i>, the lab divides this by 1 + 3.5 tan <i>θ</i>.</p>',
        '<p>The pull in a rope falls along the bollard by the factor e<sup>−<i>μφ</i></sup>. Here <i>μ</i> is the friction number and <i>φ</i> the angle wound, 6.28 for each turn. The thickness of the bollard does not matter. For <i>μ</i> = 0.15 and six turns, the pull shrinks 285 times.</p>',
      ].join(''),
    },
    {
      title: 'Rules and measurements', deeper: true,
      body: [
        '<p>The size of a ship’s anchors is laid down by a rule of the International Association of Classification Societies. It assumes a current of 2.5 m/s, a wind of 25 m/s and chain at least six times as long as the water is deep. The rule also says what this gear is for: waiting for a while in a harbour or in sheltered water. It is not made to hold a ship off an open coast in rough weather.</p>',
        '<p>For the length of chain, Japanese textbooks give 3 × depth + 90 m in fine weather and 4 × depth + 145 m in rough weather. These are starting points. Good holding ground, the shape of the ship and the room to swing all matter.</p>',
        '<p>The friction of ropes has been measured on real iron posts. In a US Navy test of 1977, wet and dry ropes of nylon and manila gave friction numbers from 0.12 to 0.22. A rope maker gives about 0.07 to 0.13 for slick modern fibres on steel. So the lab’s 0.15 is a middle value.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The ship is an ordinary loaded tanker, 183 m long. Anchor and chain have the size that the rule asks for, but in the wide picture they are drawn too thick. Time runs forty times faster. The push of the wind is worked out from the ship’s side and front. The push of the current, the angle to which the ship swings and the damping are chosen by us. There are no waves, although waves often cause the strongest jerks.</p>',
        '<p>The sea floor is even sand. In soft mud other numbers hold, and on bare rock an anchor finds hardly any grip. How quickly the flukes dig in is also our choice.</p>',
        '<p>In the rope scene, time runs ten times faster, the 300 newtons for the sailor’s hand are chosen, and the friction number stays the same all the time. Real ropes slip sooner when they are hot, icy or oily.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Climbers hold a falling partner because the rope runs around metal in a small device on their belt.',
    'Turn a dog’s lead twice around a railing, and even a strong dog is easy to hold.',
    'A tent peg also holds best when the cord pulls sideways and not up.',
    'A small boat needs a few metres of chain between rope and anchor, so that the pull stays low.',
    'Shoelaces and screw caps hold by the same squeeze and friction.',
  ],
  misconception: {
    wrong: 'An anchor holds a ship because it is so heavy.',
    right: 'It is thousands of times lighter than the ship. It holds because its points dig into the sea floor, and they do that only while the chain pulls it along the ground.',
  },
  relation: {
    formula: '<i>T</i><sub>hand</sub> = <i>T</i><sub>ship</sub> · e<sup>−<i>μφ</i></sup>',
    meaning: 'The pull at the free end of a rope is the pull of the ship, divided by the same factor for every bit of angle around the post. μ is the friction number, φ the angle in radians (6.28 for one turn).',
  },
  tryThis: [
    'Press “Let a gale blow” and watch the green and the red line under the picture. The ship swings, and each time more chain leaves the floor.',
    'Set Wind to 15 m/s and pull Chain paid out down to 80 m. No chain lies on the floor any more, the anchor is pulled upwards, and it drags.',
    'Choose “In the sand”, press “Let a gale blow” and then “Drop it again”. The flukes tip down and cut in as soon as the pull reaches them.',
    'Press “Heave the anchor up”. The chain gets shorter until it hangs straight down, and the anchor breaks out.',
    'Choose “Rope and bollard” and take away one turn after the other. At five turns the sailor can no longer hold the rope.',
  ],
  predict: {
    question: 'The wind blows at 15 m/s. The crew hauls in chain, from 180 m to 80 m, in water 30 m deep. What will the anchor do?',
    options: [
      'Hold better, because the chain is tight',
      'Hold just as well, as it is the same anchor',
      'Tear out and drag over the sea floor',
    ],
    answer: 2,
    check: 'Set Wind to 15 m/s and Chain paid out to 80 m. Wait for a swing of the ship.',
    explain: 'With 80 m, no chain is left on the floor. The pull at the anchor points upwards, and the flukes lose their bite. The same anchor held before, because lying chain kept the pull level.',
  },
  quiz: [
    {
      q: 'You are camping and the wind pulls at the tent. How should the cord pull on the peg so that it holds best?',
      options: [
        'Steeply upwards',
        'As flat along the ground as possible',
        'It makes no difference',
      ],
      answer: 1,
      why: 'A peg is a small anchor. A flat pull presses it against the soil. A steep pull lifts it out, however heavy or long the peg is.',
    },
    {
      q: 'One turn around a post leaves half of the pull. How much is left after three turns?',
      options: [
        'One eighth',
        'One sixth',
        'Nothing at all',
      ],
      answer: 0,
      why: 'Each turn takes the same share of what is left: a half, then a quarter, then an eighth. The pull shrinks fast, but it never quite reaches zero.',
    },
    {
      q: 'Bad weather is coming. The captain lets out more chain, although the sea is no deeper. What is that good for?',
      options: [
        'The ship can move out of the wind',
        'The extra weight pushes the bow down and steadies the ship',
        'More of it lies on the floor, so the anchor is pulled level',
      ],
      answer: 2,
      why: 'In strong wind the ship lifts more chain. With enough of it, some still lies on the floor. The pull at the anchor then stays level, and the flukes stay in the sand.',
    },
  ],
  sources: [
    { title: 'P&I Loss Prevention Bulletin: Dragging Anchor', by: 'Japan P&I Club', year: 2018, url: 'https://safety4sea.com/wp-content/uploads/2018/09/Japan-Club-Dragging-Anchor-2018_09.pdf' },
    { title: 'Unified Requirement A1: Anchoring Equipment', by: 'IACS', year: 2021, url: 'https://ww2.eagle.org/content/dam/eagle/regulatory-news/2022/IACS-UR-A1.pdf' },
    { title: 'Analysis of Holding Force Acting on Anchored Vessels', by: 'S. Min, K. Oh', year: 2024, url: 'https://doi.org/10.3390/jmse12010095' },
    { title: 'Friction Coefficients of Synthetic Ropes', by: 'W. E. Brown', year: 1977, url: 'https://archive.org/details/DTIC_ADA036718' },
    { title: 'Capstan equation', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Capstan_equation' },
  ],
};
