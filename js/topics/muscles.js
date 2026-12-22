export default {
  id: 'muscles',
  title: 'Muscles and movement',
  field: 'biology',
  simple: [
    'Muscles can only pull. To bend your arm one muscle shortens, and to straighten it another one on the other side pulls back.',
    'Inside every muscle, millions of tiny heads grip thin strands and tug them along, like a team pulling on a rope.',
    'Soreness that comes a day or two after hard exercise is not acid. It is the ache of small tears being cleaned up and mended.',
  ],
  sections: [
    {
      title: 'Muscles come in pairs',
      body: [
        '<p>Bend your elbow and feel the bulge on your upper arm. That is the biceps getting shorter and thicker. It is tied to the forearm by a tough cord called a <span class="term" data-def="A tough cord that ties a muscle to a bone. It passes the pull on and hardly stretches.">tendon</span>, and it pulls the bone up.</p>',
        '<p>The biceps cannot push the arm straight again. No muscle can push. For that there is a second muscle at the back of the arm, the triceps. When it shortens, the biceps goes slack and is stretched out.</p>',
        '<p>Nearly every joint works this way, with a muscle on each side. More than 600 muscles move your skeleton, and you use dozens of them just to stand still.</p>',
      ].join(''),
    },
    {
      title: 'Why the biceps must pull so hard',
      body: [
        '<p>Hold a bag of 5 kilograms in your hand. The bag is about 30 centimetres from your elbow. The biceps pulls on the bone only about 4 centimetres from the joint. To balance the bag, it must pull seven times as hard or more.</p>',
        '<p>That sounds like a bad deal, but you gain speed and reach. The muscle shortens by a few centimetres, and your hand swings through half a metre.</p>',
      ].join(''),
    },
    {
      title: 'A tug of war with millions of hands',
      body: [
        '<p>A muscle is a bundle of long cells, the <span class="term" data-def="A single, very long muscle cell. It can run for many centimetres and is about as thick as a hair.">muscle fibres</span>. Each fibre is packed with two kinds of strands made of protein, thick ones and thin ones, lying side by side.</p>',
        '<p>The thick strands carry thousands of small heads. A head grips a thin strand, swings, and pulls it along by about a hundred-thousandth of a millimetre. Then it lets go and grips again further along. The strands themselves keep their length. They slide past each other, and the whole muscle gets shorter.</p>',
        '<p>One head pulls with almost no force at all. But a large muscle has many millions of millions of them, and together they can lift you off the ground.</p>',
      ].join(''),
    },
    {
      title: 'Start signal and fuel',
      body: [
        '<p>A muscle waits for a signal from a <span class="term" data-def="A bundle of long, thin cell threads that carries electrical signals between brain, spinal cord and body.">nerve</span>. When it arrives, tiny stores inside the fibre spill out calcium. The calcium uncovers the grip points on the thin strands, and the heads grab hold. When the signal ends, pumps collect the calcium again and the muscle goes soft.</p>',
        '<p>Every swing of a head costs one unit of fuel, a small molecule called <span class="term" data-def="Short for adenosine triphosphate, the small molecule that hands energy to almost every job in a cell.">ATP</span>. The surprise is where it is needed. A head must take up new fuel to let go. Without it, the grip stays locked. That is why a body goes stiff some hours after death.</p>',
      ].join(''),
    },
    {
      title: 'Why it hurts two days later',
      body: [
        '<p>Walking downhill is easy on your breath and hard on your thighs. Your muscles act as brakes: they pull while they are being stretched. That can tear some of the tiny pulling units inside the fibres.</p>',
        '<p>The tears themselves hardly hurt. In the following hours and days, clean-up cells move in, the tissue swells a little, and the nerve endings become more sensitive. The soreness usually peaks after one to three days and is gone within a week.</p>',
        '<p>Then the fibres are rebuilt a little tougher. Do the same walk again a week or two later, and it will hurt much less.</p>',
      ].join(''),
    },
    {
      title: 'Names for the parts', deeper: true,
      body: [
        '<p>The thick strands are made of <strong>myosin</strong>, the thin ones mostly of <strong>actin</strong>. One pulling unit, from one cross-wall to the next, is a <strong>sarcomere</strong>. It is about 2.5 thousandths of a millimetre long, so a fibre of ten centimetres has about 40,000 of them in a row. If each gets a fifth shorter, so does the whole fibre.</p>',
        '<p>The calcium is stored in the <strong>sarcoplasmic reticulum</strong>. It binds to <strong>troponin</strong>, which then moves a second protein, <strong>tropomyosin</strong>, away from the grip points on actin. One swing of a myosin head moves the strand by roughly 5 to 10 nanometres, with a force of a few piconewtons.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1954 two teams published the same idea in the same issue of <em>Nature</em>. Andrew Huxley and Rolf Niedergerke watched living fibres under a microscope. Hugh Huxley and Jean Hanson, who were not related to the first team, looked at isolated strands. Both saw that some stripes in a muscle get narrower when it shortens, while others keep their width. The strands had to be sliding.</p>',
        '<p>Forty years later, researchers held a single thin strand between two beads with laser light and brought it near one myosin head. They could measure the step and the pull of one molecule.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Arm” shows two muscles, and the whole force needed is given to one of them. In a real arm two more muscles help to bend the elbow, and both sides often pull a little at the same time to keep the joint steady.</p>',
        '<p>“Inside a fibre” shows three pulling units with a few hundred heads. A real unit has far more strands, and the model leaves out the springy protein titin that holds the thick strands in the middle. The heads move many times slower here than in life.</p>',
        '<p>“Sore muscle” follows average curves from studies. How sore you get, and when, differs a lot from person to person. Scientists still discuss how much of the ache comes from the fibres and how much from the tissue wrapped around them.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Going down a mountain makes your thighs sorer than going up, because the muscles brake while they are being stretched.',
    'Shivering is muscles working against each other, so that the energy turns into heat instead of movement.',
    'A cramp is a muscle that keeps pulling without being asked. Stretching it gently usually helps.',
    'Meat is muscle. The “grain” you cut across is made of its long fibres.',
  ],
  misconception: {
    wrong: 'Sore muscles two days after sport are full of lactic acid.',
    right: 'Lactate is cleared within an hour or two after exercise. The late soreness comes from small tears and the repair work that follows.',
  },
  relation: {
    formula: 'F(muscle) × d(muscle) = F(load) × d(load)',
    meaning: 'For a joint in balance, force times distance from the joint is equal on both sides. A muscle that pulls eight times closer to the elbow than the load must pull eight times as hard.',
  },
  tryThis: [
    'Drag “Bend the elbow” from 0° to 140°. The biceps gets short and thick while the triceps is stretched long, and then the other way round.',
    'Set “Weight in the hand” to 10 kg at 40°. The biceps has to pull as if it held about 60 kg.',
    'Bend the elbow to 120°, switch off “Triceps connected” and drag back to 0°. The arm stays up: the biceps cannot push it down.',
    'Choose “Inside a fibre” and switch on “Nerve signal”. Yellow calcium spills out, heads turn red as they grip, and the unit gets shorter.',
    'With the signal on, switch off “Fuel (ATP)”. The heads stay locked, even after you switch the nerve signal off.',
  ],
  predict: {
    question: 'Inside a fibre, the heads are pulling. What happens if the fuel suddenly runs out?',
    options: ['The heads let go and the muscle goes soft', 'The heads stay locked and the muscle goes stiff', 'The heads push the strands back apart'],
    answer: 1,
    check: 'Choose “Inside a fibre”, switch on “Nerve signal”, then switch off “Fuel (ATP)”. Now switch off the signal too.',
    explain: 'A head needs a new unit of fuel to let go. Without it, every grip stays closed, and the fibre can neither shorten nor relax. This is what makes a body stiff after death.',
  },
  quiz: [
    {
      q: 'You straighten your bent arm to push a door open. Which muscle does the work?',
      options: ['The biceps, which pushes the forearm away', 'The triceps, which pulls on the back of the elbow', 'Neither: the arm springs back by itself'],
      answer: 1,
      why: 'Muscles can only pull. The triceps is attached behind the elbow joint, so when it shortens, the forearm swings out straight.',
    },
    {
      q: 'When a muscle shortens, what happens to the strands inside it?',
      options: ['They slide past each other', 'They coil up like springs', 'They shrink as water is pressed out'],
      answer: 0,
      why: 'Thick and thin strands keep their length. Small heads pull them past each other, so they overlap more and the fibre gets shorter.',
    },
    {
      q: 'Which walk will most likely make your thighs sore two days later?',
      options: ['A long walk on flat ground', 'A steep climb up to a viewpoint', 'A long, steep way down'],
      answer: 2,
      why: 'On the way down your thigh muscles pull while they are being stretched. That causes many more small tears than shortening does.',
    },
  ],
  sources: [
    { title: 'Muscle Contraction (H. L. Sweeney, D. W. Hammers, 2018)', url: 'https://doi.org/10.1101/cshperspect.a023200' },
    { title: 'Fifty years of muscle and the sliding filament hypothesis (H. E. Huxley, 2004)', url: 'https://doi.org/10.1111/j.1432-1033.2004.04044.x' },
    { title: 'OpenStax Anatomy and Physiology 2e, section 10.3: Muscle Fiber Contraction and Relaxation', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/10-3-muscle-fiber-contraction-and-relaxation' },
    { title: 'Muscle damage and inflammation during recovery from exercise (J. M. Peake et al., 2017)', url: 'https://doi.org/10.1152/japplphysiol.00971.2016' },
  ],
};
