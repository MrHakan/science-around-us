export default {
  id: 'homeostasis',
  title: 'Homeostasis and feedback',
  field: 'biology',
  simple: [
    'Your body keeps internal conditions — such as temperature, blood acidity and blood sugar — inside narrow safe limits even as the outside world changes.',
    'It works like a home thermostat: whenever a level drifts too high or too low, the body senses the drift and pushes back.',
    'You feel this balancing act whenever you sweat on a hot day, shiver in a cold breeze, or get thirsty after salty food.',
  ],
  sections: [
    {
      title: 'Steady inside a changing world',
      body: [
        '<p>You can eat a large dinner, sprint for a bus, or sleep all night, yet your insides stay remarkably steady. Core body temperature hovers near 37 °C, blood pH stays between 7.35 and 7.45, and blood glucose stays roughly between 4 and 7 mmol/L.</p>',
        '<p>Every enzyme in your body works best inside a narrow comfort zone. Keeping internal conditions steady despite outside swings is called <span class="term" data-def="The body\'s active process of keeping internal conditions, such as temperature and blood sugar, within narrow healthy limits.">homeostasis</span>.</p>',
        '<p>Homeostasis is not frozen stillness. Blood sugar climbs after lunch and dips during a long walk, then slides back toward its target. Your body stays stable because it constantly measures where it is and pushes back against drift.</p>',
      ].join(''),
    },
    {
      title: 'How negative feedback pushes back',
      body: [
        '<p>The engine behind homeostasis is <span class="term" data-def="A control loop where any drift away from a target triggers a response that pushes the level back toward the target.">negative feedback</span>. When a level strays from its set point, the body triggers a push in the opposite direction.</p>',
        '<p>A household thermostat works the same way. When a room cools below its setting, the heater turns on. Once the room warms back up, the heater shuts off.</p>',
        '<p>Your brain uses negative feedback to regulate body temperature. If you overheat during a run, blood vessels near your skin widen and sweat glands release water that cools you as it evaporates. Step into freezing wind, and skin vessels narrow to keep heat in your core while muscles shiver to generate warmth.</p>',
      ].join(''),
    },
    {
      title: 'Insulin, glucagon and diabetes',
      body: [
        '<p>Blood sugar is controlled by two opposing hormones made in the pancreas. After a carbohydrate-rich meal, glucose enters the bloodstream from the gut. Cells in the pancreas sense the rise and release <span class="term" data-def="A hormone made by the pancreas that signals muscle, fat and liver cells to absorb glucose from the blood.">insulin</span>.</p>',
        '<p>Insulin signals muscle, fat and liver cells to take glucose in and store the surplus as <span class="term" data-def="A stored form of glucose packed inside the liver and muscles for later use.">glycogen</span>. As blood sugar falls back toward about 5 mmol/L, insulin release slows down.</p>',
        '<p>Hours later, or during exercise, blood sugar starts to dip. Other pancreas cells release <span class="term" data-def="A hormone made by the pancreas that tells the liver to break down stored glycogen and release glucose into the blood.">glucagon</span>. It tells the liver to turn glycogen back into glucose and release it into the blood.</p>',
        '<p>Diabetes happens when this control loop breaks down. In <span class="term" data-def="A condition in which the immune system destroys the pancreas cells that make insulin, so insulin must be supplied from outside.">type 1 diabetes</span>, the immune system destroys the insulin-making cells, so insulin must be supplied from outside. In <span class="term" data-def="A condition in which body cells respond weakly to insulin and the pancreas struggles to keep blood sugar down.">type 2 diabetes</span>, body cells respond weakly to insulin — called <span class="term" data-def="When muscle, fat and liver cells stop responding strongly to insulin, leaving blood sugar high after meals.">insulin resistance</span>. The pancreas gradually struggles to keep up, leaving blood sugar elevated for hours after meals.</p>',
      ].join(''),
    },
    {
      title: 'When feedback amplifies instead',
      body: [
        '<p>A few body processes do the opposite. In <span class="term" data-def="A feedback loop where a change triggers even more of the same change until an event finishes.">positive feedback</span>, a change triggers even more of the same change until an event finishes.</p>',
        '<p>When a blood vessel tears, platelets stick to the wound and release chemical signals that attract even more platelets until a clot seals the leak. During childbirth, contractions trigger the hormone oxytocin, which drives stronger contractions until the baby is born.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Inside the pancreas, specialised beta cells sense rising blood glucose and release insulin, while neighbouring alpha cells sense falling glucose and release glucagon.</p>',
        '<p>In 1878 the French physiologist Claude Bernard wrote that a steady internal environment is the condition for free, independent life. He had been calling it the <em>milieu intérieur</em> for years. In 1926 the American physiologist Walter Cannon gave this active balancing act the name “homeostasis”. A few years earlier, in 1921 and 1922, Frederick Banting, Charles Best, James Collip and John Macleod isolated insulin in Toronto and showed that injecting it could rapidly bring dangerously high blood sugar back down in people with type 1 diabetes.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Body heat” treats the body as two stores of heat, a core and a skin, for a 70 kg adult standing in still air. Real hands and feet cool far faster than the chest, and wind, wet clothes, age and body size change everything. The strength of shivering follows a published formula for young men at rest.</p>',
        '<p>“Blood sugar” is a small balance of sugar from gut and liver, insulin and uptake by cells. It leaves out stress hormones, treats every meal as the same, and lets the liver never run dry. Each ball stands for an enormous number of molecules. Without any insulin a real body also breaks down fat so fast that the blood turns acid, which is dangerous. The model shows the idea and must never be used to work out a dose.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Sweating on a humid afternoon and shivering in a cold breeze are opposite arms of the same temperature feedback loop.',
    'When you skip lunch, glucagon tells the liver to release stored glucose, so your blood sugar hardly falls.',
    'Walking for twenty minutes after a meal lowers blood sugar because contracting muscles pull glucose in even without extra insulin.',
    'Thirst and darker urine after salty food reflect your kidneys and brain balancing blood water concentration.',
  ],
  misconception: {
    wrong: 'Negative feedback means a bad or harmful response in the body.',
    right: '“Negative” only describes the direction of the push: it opposes change and brings a drifting value back toward its target.',
  },
  relation: {
    formula: 'Response = −<i>k</i> (<i>G</i> − <i>G</i><sub>0</sub>)',
    meaning: 'In negative feedback, the corrective push opposes the error (G − G₀) between current glucose G and its set point G₀ (about 5 mmol/L); k is the feedback strength.',
  },
  tryThis: [
    'Choose “Blood sugar” and press “Eat a meal”. Sugar climbs past 7, violet insulin follows, and within two hours the level is back near 5.',
    'Set “Body” to “Type 2 diabetes” and eat again. The peak is about twice as high and comes down much more slowly.',
    'Set “Body” to “Type 1 diabetes” and eat. The doors stay almost shut. Then press “Inject insulin” and watch them open.',
    'Choose “Body heat” and press “Step into the cold”. The vessels under the skin narrow, and the muscles begin to shiver.',
    'Switch off “Muscles may shiver” at 0 °C and watch the core thermometer sink. Then put on the “Winter coat”.',
  ],
  predict: {
    question: 'A healthy body eats a meal and its blood sugar climbs above 7. What happens next?',
    options: [
      'It stays high until you exercise it off',
      'Insulin rises and brings it back to about 5',
      'Glucagon rises and brings it back to about 5',
    ],
    answer: 1,
    check: 'Choose “Blood sugar”, press “Eat a meal” and follow the solid sugar line and the dashed insulin line on the graph.',
    explain: 'Insulin surges as sugar climbs. It makes cells take sugar in and store it, so the level slides back to about 5 mmol/L within about two hours. That push back toward the target is negative feedback.',
  },
  quiz: [
    {
      q: 'You start sweating halfway through a run on a warm day. What is your body doing?',
      options: [
        'Flushing toxins out through the skin',
        'Cooling you as the sweat evaporates',
        'Losing control of its temperature',
      ],
      answer: 1,
      why: 'Sweating is negative feedback. Your brain senses the rising temperature, and sweat glands release water that carries heat away as it evaporates, pulling you back toward 37 °C.',
    },
    {
      q: 'After a big bowl of pasta, your blood sugar rises. Which hormone brings it back down?',
      options: [
        'Insulin, which helps cells take in glucose',
        'Glucagon, which helps cells take in glucose',
        'Adrenaline, which burns off the extra sugar',
      ],
      answer: 0,
      why: 'The pancreas senses the rise and releases insulin, which signals muscle, fat and liver cells to take glucose in and store it. Glucagon does the opposite job: it raises blood sugar when it dips.',
    },
    {
      q: 'A friend with type 1 diabetes injects insulin before meals. Why does their body need it from outside?',
      options: [
        'Years of sugary food wore out their pancreas',
        'Their cells have stopped responding to insulin',
        'Their immune system destroyed their insulin-making cells',
      ],
      answer: 2,
      why: 'In type 1 diabetes the immune system destroys the pancreas cells that make insulin, so it must be supplied from outside. Cells that respond weakly to insulin describe type 2 diabetes.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 33.3: Homeostasis', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/33-3-homeostasis' },
    { title: 'Biology 2e, section 41.5: Hormonal Control of Osmoregulatory Functions', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/41-5-hormonal-control-of-osmoregulatory-functions' },
  ],
};
