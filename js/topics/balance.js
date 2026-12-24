export default {
  id: 'balance',
  title: 'Keeping your balance',
  field: 'biology',
  simple: [
    'Your brain finds out how you move and lean from three sources: the inner ear, the eyes, and the feeling in ankles and soles.',
    'It compares the reports all the time. If one is missing you sway more; if they contradict each other you can feel sick.',
    'You meet this when you stand on one leg, read in a car, or look at a sign while running.',
  ],
  sections: [
    {
      title: 'A pad with chalk on it',
      body: [
        '<p>Deep in each ear sit two tiny pads of <span class="term" data-def="Sensor cells with a tuft of fine stiff hairs; when the tuft bends, the cell sends a signal.">hair cells</span>. The hairs stick in a jelly, and on the jelly lie grains of chalk. The grains are heavier than everything around them. So they are what lags behind when the head starts to move.</p>',
        '<p>One pad lies nearly flat and notices pushes to the side. The other stands upright and notices up and down. Together with three rings of fluid, which feel every turn, they form the <span class="term" data-def="The part of the inner ear that feels turning, pushing and the direction of gravity.">balance organ</span>.</p>',
        '<p>The pads have a weakness. A steady push and a tilt of the head pull the chalk in the same way. With closed eyes you cannot tell them apart. That is why you lean back into the seat when a plane speeds up, and it feels like climbing.</p>',
      ].join(''),
    },
    {
      title: 'When the reports do not match',
      body: [
        '<p>Below deck the ear feels every wave. The eyes see a cabin that moves along, and report that all is still. The brain knows from experience which reports belong together, and these do not. If that goes on, many people turn pale and tired and then feel sick. The usual name for it is <span class="term" data-def="Dizziness, tiredness and nausea caused by real or seen movement that the senses report in different ways.">motion sickness</span>.</p>',
        '<p>Slow movements are the worst. The peak lies at about one swing in six seconds, which is typical for a ship in a swell. A car on a winding road also pushes you in this slow way, but sideways. Quick shaking hardly matters.</p>',
        '<p>What helps is a view that moves as you do: the horizon at sea, the road ahead in a car. Drivers seldom feel sick, because they know what is coming.</p>',
      ].join(''),
    },
    {
      title: 'Eyes on a leash',
      body: [
        '<p>Read this line and shake your head. The words stay sharp. The ring of fluid in the ear reports the turn, and the eyes turn the other way by nearly the same angle. This <span class="term" data-def="An answer of the body that runs without thinking, over a short path of nerves.">reflex</span> needs less than a hundredth of a second.</p>',
        '<p>Now shake the page instead. The eyes have to see the movement first, and seeing takes about a tenth of a second. At two swings a second they are hopelessly late. The picture slips over the back of the eye and smears.</p>',
      ].join(''),
    },
    {
      title: 'Standing is falling and catching yourself',
      body: [
        '<p>Nobody stands still. The body tips a little, and the foot pushes it back. For that the pressure under the foot must move further out than the middle of the body. On one leg there are only a few centimetres to work with.</p>',
        '<p>Signals from the foot to the brain and orders back to the calf take more than a tenth of a second. So the correction always comes late. It works as long as the brain knows well enough where the body is and where it is heading.</p>',
        '<p>Each sense makes this knowledge better. In one study people under 40 stood on one leg for 43 of 45 possible seconds with open eyes. With closed eyes it was about nine. A fingertip on the wall, far too light to hold you, brings most of the calm back.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>One leg.</strong> The lab treats the body as a rod with its middle at the height <i>h</i> = 0.95 m. If the middle is at <i>x</i> and the foot presses at <i>p</i>, then the acceleration is <i>g</i>/<i>h</i> · (<i>x</i> − <i>p</i>). Without a correction every error grows about threefold in a third of a second. Once <i>x</i> + <i>v</i>·√(<i>h</i>/<i>g</i>) lies outside the foot, the ankle cannot save you any more.</p>',
        '<p><strong>Seasickness.</strong> A standard for vibration, ISO 2631-1, gives an estimate for going up and down: the share of people who vomit is about one third of <i>a</i>·√<i>T</i> per cent. Here <i>a</i> is the average push, weighted by how much its rhythm matters, and <i>T</i> the time in seconds. With pushes of up to 1 m/s² every six seconds this gives about 20 of 100 people after two hours.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>Below deck</strong> the chalk pad moves thousands of times more than in reality, and the ship’s rise is drawn smaller than the cabin. The number of sick people is for up and down only. A real ship also rolls and pitches, and people differ a lot. How much the horizon helps is not calculated.</p>',
        '<p><strong>The shaking head</strong> swings evenly. The share of the turn that the eyes make up for, 98 per cent, is our choice within the range measured in healthy people. How well eyes follow a swinging page is a rough curve through two measured points. Real eyes also catch up in jumps. The limits for “sharp” and “blurred” are simplified.</p>',
        '<p><strong>On one leg</strong> only the ankle works, and only sideways. You also use hips, arms and the other leg. How much each sense is worth was fitted, so that the average times come close to those of the study with open and closed eyes, and to what was seen in people without balance organs. The fingertip was measured in people who stood heel to toe; that it helps as much on one leg is our assumption. The lean is drawn three times too large.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'In a lift you feel only the start and the stop. In between, ear and eyes agree that nothing happens.',
    'On a film shot from a roller coaster your eyes move and your ears do not. That can make you sick on a sofa.',
    'After a few days at sea most people get used to it, and then the harbour seems to sway.',
    'If you get up at night in the dark, touch the wall with a finger. You will sway less.',
    'In space the chalk no longer weighs anything. Up to eight in ten astronauts feel sick in the first three days.',
  ],
  misconception: {
    wrong: 'The balance organ in the ear keeps you upright on its own.',
    right: 'It is one of three advisers. Feet and ankles and the eyes count just as much. With closed eyes on a soft mat, when only the ear is left, you last a few seconds on one leg.',
  },
  relation: {
    formula: '<i>a</i> = (<i>g</i> / <i>h</i>) · (<i>x</i> − <i>p</i>)',
    meaning: 'The middle of the body, at height h and position x, is pushed away from the point p where the foot presses. To bring it back, the foot must press further out than the body has drifted.',
  },
  tryThis: [
    'Move “Time from wave to wave” from 6 down to 1 and watch how many people would be sick.',
    'Set “The eyes are on” to “The horizon” and compare the two arrows.',
    'Choose “A head that shakes”, then set “What shakes” to “The page”. The word turns into a grey smear.',
    'Choose “On one leg” and switch on “Eyes open”. The average climbs from about 9 seconds to more than 40.',
    'Switch on “A soft mat under the foot” with “Eyes open” off. Hardly anybody lasts longer than a few seconds.',
  ],
  predict: {
    question: 'Someone stands on one leg with closed eyes. Now one fingertip touches the wall, far too lightly to lean on. How long do they last in the lab?',
    options: ['As long as before, the finger holds nothing', 'A little longer', 'Several times as long'],
    answer: 2,
    check: 'Choose “On one leg”, note the average, then switch on “One fingertip touches the wall” and compare.',
    explain: 'The finger carries no weight, but it feels which way the body drifts. That news is nearly as good as open eyes. The average rises from about 9 seconds to more than 40.',
  },
  quiz: [
    {
      q: 'You feel sick on the lower deck of a ferry. What is most likely to help?',
      options: ['Going up and looking at the horizon', 'Reading to take your mind off it', 'Watching the lamp that swings on the ceiling'],
      answer: 0,
      why: 'The horizon does not take part in the movement. So your eyes report the same pushes as your ears. A book or a lamp in the cabin moves with you.',
    },
    {
      q: 'You jog towards a sign and can read it. Why does it not jump up and down?',
      options: ['The brain takes only one picture per step', 'The sign is too far away to jump', 'The ear turns your eyes against every movement of the head'],
      answer: 2,
      why: 'Your head goes up and down with each step. The balance organ reports this at once and the eyes turn against it. People without this reflex see the world jump while walking.',
    },
    {
      q: 'Why is it harder to stand on one leg on a soft mattress than on the floor?',
      options: ['The mattress pushes you upwards', 'The ankle no longer tells the brain how the body leans', 'You are higher above the ground'],
      answer: 1,
      why: 'On firm ground the bend of the ankle shows the lean of the body. On a soft surface the foot tilts by itself, and this report becomes worthless.',
    },
  ],
  sources: [
    { title: 'The Otolith Organs: The Utricle and Sacculus (Neuroscience, 2nd edition)', by: 'D. Purves et al.', year: 2001, url: 'https://www.ncbi.nlm.nih.gov/books/NBK10792/' },
    { title: 'Moving in a Moving World: A Review on Vestibular Motion Sickness', by: 'G. Bertolini, D. Straumann', year: 2016, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4753518/' },
    { title: 'Self-motion perception without sensory motion', by: 'A. J. C. Reuten et al.', year: 2022, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9510117/' },
    { title: 'Vestibulo-Ocular Responses and Dynamic Visual Acuity During Horizontal Rotation and Translation', by: 'C. Ramaioli et al.', year: 2019, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6467074/' },
    { title: 'Normative values for the unipedal stance test with eyes open and closed', by: 'B. A. Springer et al.', year: 2007, url: 'https://geriatrictoolkit.missouri.edu/balance/Normative_Values_for_the_Unipedal_Stance_Test_Springer-JGPT.pdf' },
    { title: 'The Importance of Being in Touch', by: 'J. R. Lackner', year: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8160084/' },
  ],
};
