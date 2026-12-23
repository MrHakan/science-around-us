export default {
  id: 'aurora',
  title: 'Northern lights and Earth’s magnetic shield',
  field: 'earth',
  simple: [
    'The Sun blows a stream of tiny charged particles into space. Earth’s magnetic field makes most of them flow around us.',
    'Some of the energy still gets in. It hurls electrons down along the magnetic field, towards the poles.',
    'High up in the air the electrons hit oxygen and nitrogen, and these glow green, red and purple.',
  ],
  sections: [
    {
      title: 'A wind from the Sun',
      body: [
        '<p>The outer layer of the Sun is so hot that part of it escapes. Electrons and protons stream out in all directions, at about 400 kilometres per second. This is the <span class="term" data-def="A thin stream of charged particles, mostly electrons and protons, that flows out from the Sun all the time.">solar wind</span>. It is extremely thin: near the Earth, a space the size of a sugar cube holds only a few particles.</p>',
        '<p>Sometimes the Sun throws out a whole cloud at once, with billions of tonnes of gas and a magnetic field of its own. If such a cloud hits us, and its field points the right way, we get a magnetic storm, and with it the best northern lights.</p>',
      ].join(''),
    },
    {
      title: 'A magnet with a shield',
      body: [
        '<p>Deep inside the Earth, liquid iron churns around. Electric currents in it make a magnetic field that reaches far out into space. Charged particles cannot move freely across a magnetic field. They are turned aside. So the solar wind has to flow around the Earth, as a river flows around a stone.</p>',
        '<p>The space that the field keeps free is called the <span class="term" data-def="The region around a planet where its own magnetic field is stronger than the push of the solar wind.">magnetosphere</span>. Towards the Sun it reaches about ten Earth radii. On the night side the wind pulls it out into a long tail, far beyond the Moon.</p>',
      ].join(''),
    },
    {
      title: 'How the lights are lit',
      body: [
        '<p>The solar wind does not fall straight into the poles. It pulls and stretches the magnetic field, and the tail stores energy like a rubber band. When the band snaps back, electrons are sped up. They race down along the field lines and hit the air in a ring around each magnetic pole, the <span class="term" data-def="The ring around each magnetic pole of the Earth in which the northern and southern lights usually appear.">auroral oval</span>.</p>',
        '<p>When an electron hits an atom, the atom takes up some energy. A moment later it gives the energy back as light. Each kind of atom can only send out certain colours. A neon sign works in the same way.</p>',
      ].join(''),
    },
    {
      title: 'Reading the colours',
      body: [
        '<p>Green is the most common colour. It comes from oxygen, mostly 100 to 150 kilometres up. Oxygen can also glow red. But for that, the atom has to hold on to its energy for about two minutes. In thicker air another particle bumps into it first, and the energy is lost. So red appears only high up, above about 200 kilometres.</p>',
        '<p>Very fast electrons get down to 100 kilometres and less. There they make nitrogen glow pink to purple. That is the coloured hem which you can see on bright nights. Higher up, nitrogen can also glow blue.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1867 Anders Ångström split the light of an aurora with a prism. He found a single green line where a glowing solid body would show all colours. So the light had to come from thin gas. Which gas it was stayed a riddle until 1925, when John McLennan and Gordon Shrum produced the same green line with oxygen in their laboratory.</p>',
        '<p>Around 1900 Kristian Birkeland placed a magnetic ball in a glass chamber and shot electrons at it. They lit up two rings around its poles. Few believed that the same happens to the Earth, until satellites measured the solar wind and the currents above the poles in the 1960s and 1970s.</p>',
        '<p>How exactly the electrons gain their speed is still being studied. One way is to ride on magnetic waves, as a surfer rides on water. In 2021 this was shown in a laboratory for the first time.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Night sky” the height scale is squeezed: compared with the person, the lights should be far higher. A camera catches the colours better than your eyes. In weak light we see hardly any colour, so a faint aurora looks grey-white.</p>',
        '<p>In “One spot in the air” the atoms are drawn far too large and too close together. The red glow is sped up, so that you need not wait two minutes. An electron also hits many more atoms than you can see here.</p>',
        '<p>In “Earth’s magnetic shield” the distances are squeezed. The edge of the shield follows a simple rule for field strength and wind pressure. The lab leaves out the magnetic field that the solar wind carries with it. Its direction decides how much energy gets in, and whether you will see an aurora tonight.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Apps and websites forecast northern lights. They use satellites that measure the solar wind 1.5 million kilometres in front of the Earth.',
    'Strong magnetic storms can disturb satellite navigation and radio. In March 1989 one of them cut off the power in Quebec for hours.',
    'In neon signs, electrons hit gas atoms and make them glow, just as in the sky.',
    'A compass needle works because the same magnetic field also reaches down to the ground.',
  ],
  misconception: {
    wrong: 'Without its magnetic field, the Earth would quickly lose its air.',
    right: 'Venus has no field of its own, yet its air presses ninety times harder than ours. Measured losses from Venus, Earth and Mars are about equal. A field changes the ways out, but does not close them.',
  },
  relation: {
    formula: '<i>r</i> = 10 × (<i>B</i>² / <i>p</i>)<sup>1/6</sup>',
    meaning: 'How far the shield reaches towards the Sun, in Earth radii. B is the strength of the field and p the pressure of the solar wind, both compared with today. The small power of one sixth makes the shield tough.',
  },
  tryThis: [
    'In “Night sky”, drag “Electrons get down to” from 220 to 90 km. The sky changes from red to green, and a purple hem appears.',
    'Choose “One spot in the air” and set “Height above the ground” to 100, then to 280 km. Compare the bars below.',
    'Choose “Earth’s magnetic shield” and press “Solar storm”. The shield shrinks, and the ring of lights grows.',
    'Set “Pressure of the solar wind” to 15 times. TV satellites now lie outside the shield.',
    'Press “Field off” and watch where the solar wind goes now.',
  ],
  predict: {
    question: 'Today the magnetic shield reaches ten Earth radii towards the Sun. How far would it reach if the field had only a tenth of its strength?',
    options: [
      'About one Earth radius',
      'Almost five Earth radii',
      'Ten Earth radii, as before',
    ],
    answer: 1,
    check: 'Choose “Earth’s magnetic shield” and set “Strength of Earth’s magnetic field” to 10 %. Read “Colours or shield”.',
    explain: 'The field gets stronger very quickly as you come closer to the Earth. So even a weak field soon finds a place where it can stop the wind. A tenth of the strength still gives almost half the distance.',
  },
  quiz: [
    {
      q: 'Why do we see northern lights mostly in the far north?',
      options: [
        'The cold air there glows more easily',
        'The Sun shines there at a lower angle',
        'Magnetic field lines lead the electrons there',
      ],
      answer: 2,
      why: 'Electrons follow the lines of the magnetic field, and these come down near the magnetic poles. In the far south there is an equal ring of southern lights.',
    },
    {
      q: 'Why does red light from oxygen appear only very high up?',
      options: [
        'Only there do atoms have time to glow red',
        'Only there is any oxygen to be found',
        'Only there does sunlight reach the air at night',
      ],
      answer: 0,
      why: 'Oxygen needs about two minutes before it glows red. In thicker air another particle bumps into it long before that and takes the energy away.',
    },
    {
      q: 'What happens to the magnetic shield when the solar wind blows harder?',
      options: [
        'It breaks and has to grow again',
        'It is pressed closer to the Earth',
        'It gets larger and catches more wind',
      ],
      answer: 1,
      why: 'The edge lies where the push of the field equals the push of the wind. Stronger wind moves it inward, where the field is stronger. Afterwards it moves out again.',
    },
  ],
  sources: [
    { title: 'NOAA Space Weather Prediction Center — Aurora Tutorial', url: 'https://www.spaceweather.gov/content/aurora-tutorial' },
    { title: 'NASA Science — Auroras', url: 'https://science.nasa.gov/sun/auroras/' },
    { title: 'NOAA Space Weather Prediction Center — Earth’s Magnetosphere', url: 'https://www.swpc.noaa.gov/phenomena/earths-magnetosphere' },
    { title: 'OpenStax Astronomy 2e, section 15.4 — Space Weather', url: 'https://openstax.org/books/astronomy-2e/pages/15-4-space-weather' },
    { title: 'Gunell et al. 2018 — Why an intrinsic magnetic field does not protect a planet against atmospheric escape', url: 'https://doi.org/10.1051/0004-6361/201832934' },
  ],
};
