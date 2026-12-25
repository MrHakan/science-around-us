export default {
  id: 'wildfires',
  title: 'Wildfires',
  field: 'earth',
  simple: [
    'A wildfire spreads by heating and drying what lies ahead. Strong wind, dry plants and slopes make it fast.',
    'Some plants can live with fire now and then: with closed cones, thick bark or shoots from the root.',
    'Large fires are stopped by taking away their fuel. In very strong wind even that often fails.',
  ],
  sections: [
    {
      title: 'How a front moves',
      body: [
        '<p>Fresh wood does not burn at once. First its water has to go, then heat drives gases out of it, and these burn. A <span class="term" data-def="The moving edge of a wildfire where plants are just catching fire.">fire front</span> does this work for the next plants with its own heat. Dead needles and dry grass come first, because they are thin and warm up quickly.</p>',
        '<p>Why water puts out a fire, and where the wood goes, is told on the pages “Why does water put out a fire?” and “Where does the wood go when it burns?”. Here it is about what a fire does in the open. There wind, slope and dryness decide.</p>',
        '<p>Over longer distances <span class="term" data-def="Glowing bits of bark, cones or twigs that the wind carries ahead of a fire.">embers</span> are at work. In extreme fires they have been found to fly more than ten kilometres.</p>',
      ].join(''),
    },
    {
      title: 'Living with fire',
      body: [
        '<p>Around the Mediterranean it has burned for a very long time. The Turkish pine keeps some of its cones closed, which is called <span class="term" data-def="Keeping seeds in closed cones or fruits for years, until heat opens them.">serotiny</span>. On the Greek island of Thasos almost three times as many young pines stood in a burnt wood as in one that had not burned. They grew there too without fire, only fewer.</p>',
        '<p>All depends on the time between two fires. From about 15 or 16 years on, young Turkish pines carry enough seed to renew the wood. If it burns earlier, shrubs may take over. Then foresters have to sow or plant, and protect young woods most of all.</p>',
      ].join(''),
    },
    {
      title: 'Where the fires come from',
      body: [
        '<p>In Türkiye lightning caused about 12 of 100 forest fires from 1997 to 2024. The others are put down to people, by accident, carelessness or on purpose. But often nobody can prove it: from 2017 to 2022 the cause of about every second fire stayed unknown. In the United States people were behind 84 of 100 wildfires that had to be fought from 1992 to 2012. So most fires need not happen at all.</p>',
        '<p>Climate plays its part in how such fires develop. In the summer of 2025 hot, dry and windy weather came together in Türkiye, Greece and Cyprus. A team of researchers estimated that global warming made this kind of fire weather there about ten times more likely. That was a quick study, and it speaks of the weather and not of single fires.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Wind.</strong> In dry woods and shrubs a fire runs at about a tenth of the wind speed. That gives 4 km/h in a wind of 40. The rule was tested with 88 fast fires, and most came within 35 percent of it. In light wind or with damp fuel it gives far too much.</p>',
        '<p><strong>Slope.</strong> For every 10° uphill the speed doubles: ×2 at 10°, ×4 at 20°. This rule comes from Australia. In tests in the laboratory fires on slopes of 15° became only about 1.3 times as fast in many cases. So slope matters, but not equally everywhere.</p>',
        '<p><strong>Together.</strong> Wind of 30 km/h and 10° of slope: 0.1 · 30 · 2 = 6 km/h. That is a slow jog on level ground. Uphill, in smoke, few people keep that up for long.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The hillside.</strong> The rules for wind and slope are built into the lab, and so are the limits for damp fuel. The shape of the fire, the detours and the new fires ahead come from the calculation. The lab goes no faster than about 12.5 km/h, the fastest fire in the data behind the rule. A real fire makes its own wind, which can suddenly turn it. That is missing, and the lab is no help for predicting a real fire. Trees and engines are drawn much too large.</p>',
        '<p><strong>The wood.</strong> Every fire here kills all pines. In truth many fires leave patches alive. How many seeds come up depends on rain, soil and grazing animals too. Our numbers are chosen to fit the 15 years from the study.</p>',
        '<p><strong>The fuel break.</strong> How often embers start fires, how many a crew can put out, and how fast the backfire burns are our own estimates. “Of 20 such fires” counts only fires in this lab. Aircraft, water and roads are missing.</p>',
      ].join(''),
    },
    {
      title: 'Should one let small fires burn?', deeper: true,
      body: [
        '<p>In dry forests of the southwestern United States tree rings show a fire about every eleven years before 1880. They mostly burned along the ground. Since people have put out nearly all of them, much more has grown up. In 2024 a study also pointed out something simpler: whoever puts out all easy fires is left with the worst ones.</p>',
        '<p>So in some places trained people burn woods on cool, damp days, or let distant fires burn under watch. In shrubland and near villages that is no answer. There the fire was always strong and seldom, or people are at risk. Where goats and firewood once kept the ground clear in southern Europe, more grows today.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'On hot, dry and windy days many woods are closed or open fires forbidden. This is why.',
    'Cones close in damp air and open when it is dry. Closed cones of the Turkish pine wait for much greater heat.',
    'Beside railway lines and power lines one often sees cleared strips. They also keep fires from spreading.',
    'After a fire a hillside often turns green within weeks, from roots that stayed alive.',
  ],
  misconception: {
    wrong: 'A wide road or a river stops any wildfire.',
    right: 'It stops flames that creep along the ground. In strong wind embers fly across and start new fires. Such lines mainly help because crews can work there.',
  },
  relation: {
    formula: '<i>v</i> ≈ 0.1 · wind · 2<sup>slope / 10°</sup>',
    meaning: 'v is the speed of the front in dry woods with strong wind. It is a rule of thumb: a tenth of the wind speed, doubled for every ten degrees uphill.',
  },
  tryThis: [
    'Switch “Flying embers” off, set “Wind” to 30 and “Slope uphill” to 0, 10 and 20. Press “Start the clock” each time and compare “Speed of the front”.',
    'Raise “Water in dead needles and grass” step by step. From where on does the fire no longer spread?',
    'Choose “A wood with fires” and press “Let the years pass” with 40, 20, 15 and 10 years between fires. When does the wood vanish?',
    'Press “Heat the cone” and watch the scales and the seeds.',
    'Choose “How to stop it” and find out how strong the wind may be for a crew to hold half of the fires.',
  ],
  predict: {
    question: 'A pine wood by the Mediterranean burns every ten years instead of every forty. What happens to it?',
    options: ['It gets denser and denser', 'The pines disappear in the end', 'Nothing changes much'],
    answer: 1,
    check: 'Choose “A wood with fires”, set “Years between two fires” to 10 and press “Let the years pass”.',
    explain: 'Young pines need about 15 years until they carry enough ripe seed. If they burn before that, no new ones follow.',
  },
  quiz: [
    {
      q: 'Why does a fire run faster uphill?',
      options: ['It is always windier at the top', 'What lies above is closer to the flames', 'Wood on slopes contains more resin'],
      answer: 1,
      why: 'Flames and hot air reach the plants above, heat them and dry them out. So they catch fire sooner.',
    },
    {
      q: 'What does a fuel break mainly do in a strong fire?',
      options: ['It stops the embers in the air', 'It cools the fire down', 'It gives crews a place to work'],
      answer: 2,
      why: 'Embers fly across the strip. In a study fires stopped at such strips in nearly half of the cases, almost always because crews were there.',
    },
    {
      q: 'What starts most forest fires in Türkiye?',
      options: ['People', 'Lightning', 'Glass lying in the grass'],
      answer: 0,
      why: 'Lightning is behind only about 12 of 100 fires. The others are put down to people, by accident, carelessness or on purpose, though the cause of many is never found.',
    },
  ],
  sources: [
    { title: 'Evaluating the 10% Wind Speed Rule of Thumb for Estimating a Wildfire’s Forward Spread Rate', by: 'M. G. Cruz and M. E. Alexander', year: 2021, url: 'https://www.iawfonline.org/article/evaluating-the-10-wind-speed-rule-of-thumb-for-estimating-a-wildfires-forward-spread-rate/' },
    { title: 'Influence of Slope on Fire Spread Rate', by: 'B. W. Butler, W. R. Anderson and E. A. Catchpole', year: 2007, url: 'https://www.fs.usda.gov/rm/pubs/rmrs_p046/rmrs_p046_075_082.pdf' },
    { title: 'Long-term temporal trends in lightning-caused forest fire activity in Türkiye', by: 'M. Göltaş', year: 2026, url: 'https://dergipark.org.tr/en/download/article-file/6119953' },
    { title: 'İnsan faktörü ve iklim krizi bir araya gelince: orman yangınları (in Turkish)', by: 'B. Özyer, Istanbul Planning Agency', year: 2023, url: 'https://ipa.istanbul/uploads/insan-faktoru-ve-iklim-krizi-bir-araya-gelince-orman-yanginlari-40493-8ef2955f.pdf' },
    { title: 'Weather conditions leading to deadly wildfires in Türkiye, Cyprus and Greece made 10 times more likely due to climate change', by: 'World Weather Attribution', year: 2025, url: 'https://www.worldweatherattribution.org/weather-conditions-leading-to-deadly-wildfires-in-turkiye-cyprus-and-greece-made-10-times-more-likely-due-to-climate-change/' },
    { title: 'Human-started wildfires expand the fire niche across the United States', by: 'J. K. Balch et al.', year: 2017, url: 'https://doi.org/10.1073/pnas.1617394114' },
  ],
};
