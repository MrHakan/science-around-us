export default {
  id: 'home-electricity',
  title: 'Electricity at home',
  field: 'physics',
  simple: [
    'Every appliance has a power in watts: how fast it uses energy while it is switched on.',
    'Your bill counts energy, which is power multiplied by time, so a small device left on all day can cost more than a big one used briefly.',
    'Breakers stop too much current from overheating the wires, and a safety switch cuts the power if current leaks through a person.',
  ],
  sections: [
    {
      title: 'Power and energy are not the same',
      body: [
        '<p>Look at the label on a kettle. It might say 2000 W. That number is the kettle\'s <span class="term" data-def="How fast an appliance uses energy. It is measured in watts (W); 1000 watts make one kilowatt.">power</span>: how fast it uses energy while it is on. An LED bulb might say 8 W. It uses energy about 250 times more slowly.</p>',
        '<p>The energy used depends on power and on time. A kettle is powerful, but it runs for only a few minutes a day. A fridge has a small power, but it runs all day and all night. Over a whole day, the fridge can use more energy than the kettle.</p>',
      ].join(''),
    },
    {
      title: 'What your meter counts',
      body: [
        '<p>Your electricity meter counts energy in <span class="term" data-def="The energy used by something with a power of 1000 watts running for one hour. Electricity bills count these units.">kilowatt-hours</span>, written kWh. One kilowatt-hour is what a 1000 W heater uses in one hour. Your bill is the number of kilowatt-hours times the price of one kilowatt-hour.</p>',
        '<p>A 2000 W kettle running for 3 minutes uses 0.1 kilowatt-hours. An 8 W LED bulb on for 5 hours uses 0.04 kilowatt-hours, less than half as much. A 2000 W heater on for 5 hours uses 10 kilowatt-hours. That is as much as boiling the kettle a hundred times.</p>',
        '<p>So the big users are the things that heat or cool. Heaters, kettles, ovens, tumble driers, air conditioners and water heaters top the list. Chargers and devices on <span class="term" data-def="Switched off with a remote or button but still plugged in and ready, using a little power.">standby</span> use little each, but they use it all day.</p>',
      ].join(''),
    },
    {
      title: 'Why the breaker trips',
      body: [
        '<p>Wall sockets in Türkiye and the rest of Europe supply about 230 volts. The <span class="term" data-def="How much electric charge flows through a wire each second, measured in amperes (A).">current</span> an appliance draws is its power divided by the voltage. So a 2000 W kettle draws about 9 amperes.</p>',
        '<p>Wires warm up when current flows through them. Too much current can make them hot enough to start a fire. So every circuit has a <span class="term" data-def="An automatic switch that cuts the power when too much current flows, so the wires cannot overheat. A fuse does the same job by melting.">circuit breaker</span> or a fuse. Socket circuits often have a 16 A breaker. That allows about 3700 watts at once: too little for a kettle, a heater and an iron together.</p>',
      ].join(''),
    },
    {
      title: 'Staying safe from shocks',
      body: [
        '<p>A circuit breaker protects the wires, not you. A current far too small to trip it can still kill. About a tenth of an ampere through the chest can stop the heart from beating properly.</p>',
        '<p>That is why modern homes also have an <span class="term" data-def="Residual-current device (in Türkiye: kaçak akım rölesi). It cuts the power when current leaks out of a circuit, for example through a person.">RCD</span>. Many older homes do not. It compares the current going out to an appliance with the current coming back. If they differ, some current is leaking somewhere, perhaps through a person. An RCD made to protect people trips when about 30 thousandths of an ampere leak away. It cuts the power in a fraction of a second.</p>',
        '<p>An RCD has a limit, too. If someone touches both wires of a circuit at once, no current is missing, and it may stay on. So switch the power off before any repair.</p>',
        '<p>Appliances with metal cases also have an <span class="term" data-def="A wire that joins the metal case of an appliance to the ground, giving leaking current a safe path away from people.">earth wire</span>. If a fault connects the live wire to the case, current rushes down the earth wire instead of through you. The breaker or the RCD then cuts the power.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Energy is power times time: <i>E</i> = <i>P</i> × <i>t</i>. With power in kilowatts and time in hours, the answer is in kilowatt-hours. A 2000 W kettle for 3 minutes: 2 kW × 0.05 h = 0.1 kWh. One kilowatt-hour is 3.6 million joules.</p>',
        '<p>Current is power divided by voltage: <i>I</i> = <i>P</i> / <i>V</i>. A 2000 W kettle at 230 V draws 2000 / 230 ≈ 8.7 A. A 16 A breaker allows 16 × 230 ≈ 3700 W. Three 2000 W appliances together need about 26 A, so the breaker trips, usually within minutes. It bears a small excess, such as 17 A, for a long time.</p>',
        '<p>Mains electricity is alternating current. In Europe and Türkiye it swings to and fro 50 times a second, so it changes direction 100 times. In North America it swings 60 times a second, at 120 V. The 230 V is an average (rms) value; the voltage actually swings to about 325 V each way.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “One day at home” the powers are typical values. The fridge and the washing machine use averages, because their motors and heaters switch on and off all the time. Your own devices may differ a lot. The fridge here is an older one, with about 440 kilowatt-hours a year; new ones in Europe need about 180 on average. A heat pump needs far less than the heater. Real prices can change with the time of day and often include a fixed daily charge.</p>',
        '<p>“Sockets and fuse” puts everything on one 16 A circuit. The kettle there has 2200 watts and the iron 2400, so with the heater they draw almost 29 amperes. Real homes split their sockets and lights into several circuits, and cookers or water heaters often get one of their own. The temperature of the fuse wire is calculated for copper. Real fuses use silver or other metals, and sand in the tube puts out the spark. Fuses and breakers bear a small excess for a long time, and trip faster the bigger it is. The wires in the wall are treated simply, too.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A kettle, a heater and an iron on the same socket circuit trip the breaker: together they need far more than 16 amperes.',
    'The RCD in your fuse box has a test button marked T. Pressing it should make the RCD switch off at once.',
    'Energy labels on fridges give their yearly use in kilowatt-hours, so you can compare running costs before you buy.',
    'A phone charger uses only a few watts, but an electric heater left on all evening can be the biggest item on the bill.',
  ],
  misconception: {
    wrong: 'The most powerful appliance in the home always costs the most to run.',
    right: 'Cost depends on power times time. A kettle is powerful but runs for minutes; a fridge uses little power but runs all day, so over a day it can use more energy.',
  },
  relation: {
    formula: '<i>E</i> = <i>P</i> × <i>t</i>, &nbsp; <i>I</i> = <i>P</i> / <i>V</i>',
    meaning: 'Energy E (kWh) is power P (kW) times time t (hours). Current I (amperes) is power P (watts) divided by voltage V (volts): 2000 W at 230 V is about 8.7 A.',
  },
  tryThis: [
    'Raise “Hours a day” for the heater from 3 to 8. Its energy grows from 6 to 16 kilowatt-hours, more than all the others together.',
    'Choose “Power and time” and compare the kettle, tall and thin, with the fridge, low and long.',
    'Set “Price of 1 kilowatt-hour” to the price on your own bill and read what a month costs.',
    'Choose “Sockets and fuse” and switch on heater and iron as well. Watch the thin wire glow and melt.',
    'Switch the iron off and press “Put in a new fuse”. Then press “Cause a short circuit”: the fuse melts before you see it glow.',
  ],
  predict: {
    question: 'A 2000 W kettle runs for 15 minutes a day. A fridge uses about 50 W on average, all day long. Which uses more energy in a day?',
    options: [
      'The kettle, because its power is much higher',
      'The fridge, because it runs for 24 hours',
      'They use about the same',
    ],
    answer: 1,
    check: 'In “One day at home”, compare the numbers beside the kettle and the fridge.',
    explain: 'The kettle uses 2 kW for a quarter of an hour: 0.5 kWh. The fridge uses 0.05 kW for 24 hours: 1.2 kWh. Energy is power times time, so the fridge uses more.',
  },
  quiz: [
    {
      q: 'You switch on a kettle, a heater and an iron of 2000 W each on the same 16 A circuit. What happens?',
      options: [
        'All three run, only a little more slowly',
        'The breaker trips and cuts the power',
        'The kettle borrows power from the others',
      ],
      answer: 1,
      why: 'Together they need about 6000 W. At 230 V that is about 26 amperes, far more than the 16 A breaker allows, so it cuts the circuit before the wires overheat.',
    },
    {
      q: 'Your electricity bill says you used 300 kWh this month. What is it counting?',
      options: [
        'The energy you used over the month',
        'The most power you used at one time',
        'The current that flowed into your home',
      ],
      answer: 0,
      why: 'A kilowatt-hour is an amount of energy: 1000 watts for one hour. The meter adds up power times time, so small devices running for long can count as much as big ones used briefly.',
    },
    {
      q: 'Someone touches a faulty lamp, and a small current flows through them to the ground. Which device is there to protect them?',
      options: [
        'The 16 A circuit breaker',
        'The on-off switch on the plug',
        'The RCD in the fuse box',
      ],
      answer: 2,
      why: 'A current big enough to hurt a person is far too small to trip a 16 A breaker. The RCD notices that some current is not coming back and cuts the power in a fraction of a second.',
    },
  ],
  sources: [
    { title: 'OpenStax College Physics 2e, 20.4 — Electric power and energy', url: 'https://openstax.org/books/college-physics-2e/pages/20-4-electric-power-and-energy' },
    { title: 'OpenStax College Physics 2e, 20.5 — Alternating current versus direct current', url: 'https://openstax.org/books/college-physics-2e/pages/20-5-alternating-current-versus-direct-current' },
    { title: 'OpenStax College Physics 2e, 20.6 — Electric hazards and the human body', url: 'https://openstax.org/books/college-physics-2e/pages/20-6-electric-hazards-and-the-human-body' },
    { title: 'OpenStax College Physics 2e, 23.8 — Electrical safety: systems and devices', url: 'https://openstax.org/books/college-physics-2e/pages/23-8-electrical-safety-systems-and-devices' },
    { title: 'BEAMA — The RCD Handbook (guide to residual current devices)', url: 'https://www.beama.org.uk/static/dd77ff1b-da20-440a-bc338a083127ca46/RCD_GUIDE.pdf' },
  ],
};
