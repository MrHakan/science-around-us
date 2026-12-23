export default {
  id: 'circulation',
  title: 'Heart, blood and breathing',
  field: 'biology',
  simple: [
    'Your heart, blood and lungs work together to carry oxygen and food to every cell and clear away waste.',
    'The heart is two pumps side by side: one sends blood to the lungs for oxygen, the other sends it round your body.',
    'When you run or climb stairs, your heart beats faster and you breathe harder to keep your working muscles supplied.',
  ],
  sections: [
    {
      title: 'Two pumps working side by side',
      body: [
        '<p>Press two fingers against the side of your neck and you feel a steady thump. Every beat pushes blood through two loops that meet inside your chest.</p>',
        '<p>Your heart is really two pumps sitting side by side. The right side pushes oxygen-poor blood a short distance to your lungs. The left side takes oxygen-rich blood back from the lungs and pumps it through your whole body, from your brain down to your toes.</p>',
        '<p>Blood leaves the heart through thick-walled tubes called <span class="term" data-def="Strong blood vessels that carry blood away from the heart under high pressure.">arteries</span> and returns through wider vessels called <span class="term" data-def="Blood vessels with one-way valves that carry blood back toward the heart.">veins</span>. Between them lies a dense web of tiny vessels called <span class="term" data-def="Microscopic blood vessels, thinner than a human hair, where oxygen, nutrients and waste pass in and out of tissues.">capillaries</span>, each thinner than a human hair. Their thin walls let oxygen and food pass into cells while waste moves out.</p>',
      ].join(''),
    },
    {
      title: 'How lungs load oxygen into blood',
      body: [
        '<p>Breathe out on a cold window and you see warm, damp air leave your lungs. Every breath pulls fresh air down branching airways into hundreds of millions of tiny air sacs called <span class="term" data-def="Hundreds of millions of tiny, thin-walled air sacs in the lungs where oxygen enters the blood and carbon dioxide leaves.">alveoli</span>.</p>',
        '<p>Spread flat, all those tiny air sacs would cover more than a hundred square metres, about half a tennis court. That huge, thin surface lets oxygen slip quickly into the capillaries wrapped around each sac.</p>',
        '<p>Inside red blood cells, oxygen binds to an iron-rich protein called <span class="term" data-def="The iron-containing red protein in red blood cells that picks up oxygen in the lungs and releases it to body tissues.">haemoglobin</span>, turning the blood bright red. At the same time, waste carbon dioxide leaves the blood to be breathed out. The air you breathe in is about 21 percent oxygen; the air you breathe out still has about 16 percent oxygen and about 4 percent carbon dioxide.</p>',
      ].join(''),
    },
    {
      title: 'Why your heart speeds up when you run',
      body: [
        '<p>Sprint for a bus and within seconds your chest is pounding and your breath comes fast. Working muscles burn more food for energy, so they need much more oxygen and produce much more carbon dioxide.</p>',
        '<p>At rest, an adult heart beats about 60 to 100 times a minute and pumps about 70 millilitres with each beat. That comes to about 5 litres every minute — roughly your entire blood supply circling your body once a minute — while you take about 12 to 20 breaths a minute.</p>',
        '<p>During hard exercise, your heart both beats faster and squeezes out more blood per beat, multiplying the flow several times over.</p>',
        '<p>You also breathe faster and deeper. That order seems to come mostly from the brain itself, as it starts the movement, and from sensors in the working muscles. The carbon dioxide in the blood leaving your lungs hardly rises, because the faster breathing blows it off. When you hold your breath, though, it builds up and becomes the main signal to breathe.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>For over a thousand years, doctors followed the ancient idea that the liver constantly made fresh blood and that tissues soaked it up like fuel. In 1628 the English physician William Harvey overturned that view in his book <em>De Motu Cordis</em>.</p>',
        '<p>Harvey estimated how much blood the heart pushes with every beat and multiplied by the beats in an hour. The total was far more than a person eats or drinks in a day, so the same blood had to be travelling round in a closed loop. By tying a band round a volunteer’s arm and pressing on the bulging veins, he also showed that one-way valves let blood flow only back toward the heart. Harvey predicted tiny connections must link arteries to veins; thirty years later, Marcello Malpighi saw capillaries through a microscope.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The lab sends all blood through one muscle. Real blood splits into parallel routes for the brain, kidneys, gut, skin and muscles, and the body widens some and narrows others. The model also leaves out blood pressure. The pale one-way valves are drawn, but they do not open and close here; in life you hear them snap shut as your heartbeat. The numbers are for a healthy adult of about 70 kg; yours will differ.</p>',
        '<p>In “One air sac” a few hundred balls stand for about a hundred thousand billion molecules, and holding your breath takes longer to show in real blood, because the lungs hold a store of air.</p>',
        '<p>“Vein under skin” follows red, green and blue light as if the skin were of one even kind, although its layers are drawn. Real skin also has hair and different amounts of brown pigment, and published measurements of how skin treats light vary a lot. How strong the blue looks also depends on the size of the vein and on the lamp.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Feeling your pulse in your wrist counts the pressure wave each time the left side of your heart squeezes.',
    'Holding your breath gets uncomfortable quickly because carbon dioxide builds up in your blood, not because oxygen has run out.',
    'Standing up too fast can make you briefly dizzy while your heart and blood vessels adjust pressure to keep blood reaching your brain.',
    'Flushed cheeks after a brisk walk happen as tiny vessels near your skin widen to carry extra heat away.',
  ],
  misconception: {
    wrong: 'Blood in your veins is blue until it touches air.',
    right: 'Blood is always red — bright scarlet when full of oxygen and dark crimson when it has given some up. Veins look bluish because skin above them sends back less red light than the skin beside them.',
  },
  relation: {
    formula: 'Cardiac output = <i>HR</i> × <i>SV</i>',
    meaning: 'Cardiac output (blood pumped per minute) equals heart rate HR (beats per minute) times stroke volume SV (blood pumped per beat). At rest, about 70 beats/min × 70 mL ≈ 4.9 L/min.',
  },
  tryThis: [
    'Watch the blood cells in “Heart and loops”. They turn bright red in the lungs and darker after passing through the muscle.',
    'Press “Run”. The heart beats faster, the flow more than triples and the cells leave the muscle much darker.',
    'Switch off “Heart may speed up” while running. The muscle turns grey because too little oxygen arrives.',
    'Switch on “Trained heart” and compare the beats per minute at the same speed: it needs fewer.',
    'Choose “One air sac” and switch off “Keep breathing”. The oxygen runs low, and after about half a minute the blood leaves dark.',
  ],
  predict: {
    question: 'You start to run, but your heart is held at its resting pace. Do the muscles get enough oxygen?',
    options: [
      'Yes: they take more from each drop of blood',
      'No: they run short, however much they take',
      'Yes: working muscles need less oxygen once warm',
    ],
    answer: 1,
    check: 'Press “Run”, then switch off “Heart may speed up”. Watch the muscle and read the oxygen line.',
    explain: 'The muscle does take more from each drop, up to about four fifths of its oxygen. That gives three times the resting supply, but running needs about ten times. More blood has to come.',
  },
  quiz: [
    {
      q: 'Blood coming back from your toes enters the right side of your heart. Where does that side pump it next?',
      options: [
        'Straight back out round the body',
        'To the lungs, to pick up oxygen',
        'To the liver, to be cleaned and refilled',
      ],
      answer: 1,
      why: 'Your heart is two pumps side by side. The right side sends oxygen-poor blood a short way to the lungs. The left side then pumps the oxygen-rich blood from the lungs round your whole body.',
    },
    {
      q: 'Compared with the air you breathe in, what does the air you breathe out contain?',
      options: [
        'Still about 16 percent oxygen, and more carbon dioxide',
        'Only carbon dioxide, with no oxygen left',
        'The same mix of gases, just warmer and damper',
      ],
      answer: 0,
      why: 'Your lungs take only part of the oxygen. Air breathed in is about 21 percent oxygen; air breathed out still has about 16 percent oxygen and about 4 percent carbon dioxide.',
    },
    {
      q: 'You hold your breath, and after a while the urge to breathe becomes very strong. What mainly causes that urge?',
      options: [
        'Your blood running completely out of oxygen',
        'Your lungs slowly shrinking as air leaks out',
        'Carbon dioxide building up in your blood',
      ],
      answer: 2,
      why: 'Rising carbon dioxide in your blood is the main signal that tells your brain to breathe. It builds up quickly while you hold your breath, well before your blood runs short of oxygen.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 40.3: Mammalian Heart and Blood Vessels', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/40-3-mammalian-heart-and-blood-vessels' },
    { title: 'Biology 2e, section 39.2: Gas Exchange across Respiratory Surfaces', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/39-2-gas-exchange-across-respiratory-surfaces' },
    { title: 'NHLBI — How the Heart Works', url: 'https://www.nhlbi.nih.gov/health/heart' },
    { title: 'What makes a good lung?', by: 'E. R. Weibel', year: 2009, url: 'https://doi.org/10.4414/smw.2009.12270' },
    { title: 'Anatomy and Physiology 2e, section 22.6: Modifications in Respiratory Functions', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/22-6-modifications-in-respiratory-functions' },
  ],
};
