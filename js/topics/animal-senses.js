export default {
  id: 'animal-senses',
  title: 'Senses we do not have',
  field: 'biology',
  simple: [
    'Our senses show us only a part of the world. Other animals feel things that pass us by.',
    'A bat measures its prey with echoes, a rattlesnake feels the warmth of a mouse, and a robin reads the Earth’s magnetic field.',
    'Each sense began with a simple ability of cells, such as reacting to warmth, and was sharpened over millions of years.',
  ],
  sections: [
    {
      title: 'The bat: measuring with echoes',
      body: [
        '<p>Clap your hands in front of a cliff, and the echo comes back late. Near a wall it comes back at once. A bat uses this difference. It sends out short calls of <span class="term" data-def="Sound that is too high for human ears.">ultrasound</span> and waits for the echo. This is called <span class="term" data-def="Finding things by sending out sounds and listening to their echoes.">echolocation</span>.</p>',
        '<p>Sound covers a metre in about three thousandths of a second. If the echo is back after six, the moth is one metre away. The bat’s brain does not count. It feels near and far, much as you see near and far with two eyes.</p>',
        '<p>The echo of a moth is terribly faint. When the distance doubles, the echo becomes sixteen times weaker, and the air swallows some more. So a bat has to shout, and still it hears a moth only a few metres away. That is why it has to be a fast hunter.</p>',
      ].join(''),
    },
    {
      title: 'The snake: feeling heat from afar',
      body: [
        '<p>Hold your hand near a hot stove, and you feel it without touching. <span class="term" data-def="Invisible rays that every warm thing sends out. We feel strong ones as heat on the skin.">Heat rays</span> cross the gap. A mouse sends them out too, but far too weakly for your skin.</p>',
        '<p>Pit vipers, such as rattlesnakes, have an organ for them: a hollow on each side of the head with a skin inside that is much thinner than a hair. Because air lies on both sides, the skin warms up very easily. A few thousandths of a degree are enough.</p>',
        '<p>The nerve endings in it use a channel that opens in warmth, a relative of the ones that make us feel chilli or mustard. The opening of the pit works like a camera without a lens. The picture is blurred, but good enough to strike in the dark.</p>',
      ].join(''),
    },
    {
      title: 'The robin: reading the slope of a magnet',
      body: [
        '<p>In autumn many robins fly from northern Europe to the south, alone and at night. Even a young bird that has never made the trip knows the direction. One of its guides is the magnetic field of the Earth.</p>',
        '<p>A compass needle tells north from south. A robin cannot. It senses the <span class="term" data-def="The angle at which the Earth’s magnetic field dives into the ground. It is steep near the poles and level at the equator.">tilt</span> of the field lines. Where they slope down, there lies the nearer pole. Away from it lies the warm south, or on the other half of the Earth, the warm north.</p>',
        '<p>The sense works in blue and green light, but not in red. So researchers suspect a protein in the eye that reacts to light and magnetism together. This has been searched for over many years. It is likely, but not proved.</p>',
      ].join(''),
    },
    {
      title: 'And there is more',
      body: [
        '<p>Sharks and rays find fish that are hidden in the sand. Every muscle makes a weak electric field in the water, and pores on the shark’s snout pick it up. Bees see ultraviolet light, and many flowers have patterns in it that point the way to the nectar. To us, the same petals look plain yellow.</p>',
        '<p>None of these animals has magic powers. Each sense answers a question that matters in its life. It is easy to forget that ours are also a selection.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Distance from an echo: <i>d</i> = <i>v</i> · <i>t</i> / 2, with <i>v</i> = 343 m/s. The sound spreads on the way there and again on the way back, so the echo’s strength falls with 1/<i>d</i><sup>4</sup>. Air takes another 1.7 decibels per metre at 50 kilohertz. Together the echo from 3 m is 388 times weaker than from 1 m.</p>',
        '<p>Heat rays: every surface sends out <i>σT</i><sup>4</sup>. The lab takes the difference between the fur and the ground and multiplies it by the size of the mouse as seen from the pit. At 45 cm and 18 °C about 0.2 watts per square metre reach the membrane.</p>',
        '<p>Tilt <i>I</i> of the field of a simple bar magnet at latitude <i>φ</i>: tan <i>I</i> = 2 tan <i>φ</i>. At 50° north this gives 67°.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1790s Lazzaro Spallanzani saw that blinded bats fly well. Louis Jurine plugged the ears of others, and they lost their way. Nobody knew what they could be hearing. In 1938 the student Donald Griffin took bats to a physicist who had a microphone for ultrasound, and the silent animals turned out to be very loud.</p>',
        '<p>Wolfgang and Roswitha Wiltschko put robins into cages with coils that changed the magnetic field. The birds followed the changed field. In 1972 they reported the surprise: it was the tilt that counted, not north and south.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>Bat and moth are drawn about five times too large, and everything runs eighty times slower than in life. The calls are arcs on one level, but real ones spread like the beam of a torch and sweep through many pitches. How often the bat calls at each distance is a simple rule that we chose. It ends at 200 calls a second; up to 220 have been measured.</p>',
        '<p>For the snake, the warming of the membrane is fitted to measurements: 0.003 degrees at the weakest heat it notices. The depth of the pit, the size of the mouse and the warmth of its fur are chosen. The mouse is drawn too large. What the brain makes of the picture is unknown, so the board shows only what arrives in the pit.</p>',
        '<p>The robin hops at random around a preferred direction. How sure it is at each tilt is our choice, except that it is lost on level lines. The field of the Earth is taken as that of a simple bar magnet, which can be wrong by several degrees.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Some blind people click with the tongue and use the echo to notice walls, doors and trees.',
    'A parking sensor in a car works like a bat: it sends out ultrasound and times the echo.',
    'A heat camera of the fire brigade finds people in smoke, as a rattlesnake finds a mouse.',
    'A cat that sits in front of a wall may hear a mouse whose squeaks are too high for you.',
    'Photos taken with an ultraviolet camera show dark rings on yellow flowers that look plain to us.',
  ],
  misconception: {
    wrong: 'Bats are blind.',
    right: 'All bats have working eyes, and some see quite well at dusk. In full darkness many of them hunt by echoes because eyes no longer help.',
  },
  relation: {
    formula: '<i>d</i> = <i>v</i> · <i>t</i> / 2',
    meaning: 'The distance of the moth is half the way that sound travels until the echo is back. v is the speed of sound, t the waiting time.',
  },
  tryThis: [
    'Pull “Distance of the moth” from 4 m down to 0.5 m. The marks in the chart move together, and there are more of them.',
    'Press “Catch the moth” and watch the calls crowd together shortly before the end.',
    'Choose “Snake: heat” and pull “Opening of the pit” to its smallest value. The picture gets sharper, but too faint to notice.',
    'Raise “Air and ground” to 37 °C. The mouse disappears from the picture, although it is as warm as before.',
    'Choose “Robin: magnetism” and set “Where on Earth” to 50° south. The robin now hops to the north, away from its nearer pole.',
  ],
  predict: {
    question: 'In the robin’s cage, the magnetic field is made to run exactly backwards. The compass needle turns round. What does the robin do?',
    options: ['It turns round as well', 'It hops in all directions', 'It hops on in the same direction'],
    answer: 2,
    check: 'Choose “Robin: magnetism”, then “North and south swapped”, and count the hops.',
    explain: 'The robin does not notice which way the lines run, only how they slope. Swapping both directions leaves the slope as it was. Only when the tilt is turned over does the bird turn round.',
  },
  quiz: [
    {
      q: 'You shout towards a cliff, and the echo comes back after two seconds. How far away is the cliff?',
      options: ['About 340 metres', 'About 680 metres', 'About 170 metres'],
      answer: 0,
      why: 'In two seconds sound travels about 680 metres. But it has gone there and back, so the cliff is half as far away. A bat’s brain makes the same calculation.',
    },
    {
      q: 'When is a mouse hardest to find for a rattlesnake in the dark?',
      options: ['On an icy night', 'When the ground is as warm as the mouse', 'When the moon does not shine'],
      answer: 1,
      why: 'The heat pit notices differences. If the ground sends out as many heat rays as the mouse, there is no contrast. Moonlight plays no part for this sense.',
    },
    {
      q: 'Why does a robin fail to find its way by magnetism at the equator?',
      options: ['The magnetic field is missing there', 'It is too hot for the magnetic sense', 'The field lines lie level and give no slope to read'],
      answer: 2,
      why: 'A robin reads which way the lines slope. At the equator they are level, and both directions look the same to it. A compass needle would still work.',
    },
  ],
  sources: [
    { title: 'How the bat got its buzz', by: 'J. M. Ratcliffe et al.', year: 2013, url: 'https://doi.org/10.1098/rsbl.2012.1031' },
    { title: 'Molecular basis of infrared detection by snakes', by: 'E. O. Gracheva et al.', year: 2010, url: 'https://doi.org/10.1038/nature08943' },
    { title: 'Magnetoreception in birds', by: 'R. Wiltschko, W. Wiltschko', year: 2019, url: 'https://doi.org/10.1098/rsif.2019.0295' },
    { title: 'From Morphology to Neural Information: The Electric Sense of the Skate', by: 'M. F. Camperi et al.', year: 2007, url: 'https://doi.org/10.1371/journal.pcbi.0030113' },
    { title: 'Wild bees preferentially visit Rudbeckia flower heads with exaggerated ultraviolet absorbing floral guides', by: 'L. Horth et al.', year: 2014, url: 'https://doi.org/10.1242/bio.20146445' },
  ],
};
