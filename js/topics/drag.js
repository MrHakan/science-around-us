export default {
  id: 'drag',
  title: 'Falling and riding through air',
  field: 'physics',
  simple: [
    'Air is made of matter. Whatever moves through it has to push it aside, and the air pushes back.',
    'The faster you go, the harder it pushes. Twice the speed means about four times the push.',
    'So everything that falls or rides reaches a speed where the push is as strong as the drive. There it stays.',
  ],
  sections: [
    {
      title: 'Air is in the way',
      body: [
        '<p>Hold your hand out of the window of a moving car. At walking speed you feel nothing. On a fast road the air shoves your arm back. This push against anything that moves is called <span class="term" data-def="The push of air or water against something that moves through it. It always points backwards.">drag</span>.</p>',
        '<p>Three things decide how strong it is. The first is speed: twice as fast means that you hit twice as much air in every second, and hit it twice as hard. So the push is four times as strong. The second is size, seen from the front. The third is shape.</p>',
        '<p>A smooth, <span class="term" data-def="Shaped so that air flows around it smoothly and closes behind it, like a fish or a glider.">streamlined</span> body lets the air close behind it. A blunt one leaves swirling air at its back, and that costs extra strength.</p>',
      ].join(''),
    },
    {
      title: 'Why falling things stop getting faster',
      body: [
        '<p>A drop begins to fall. Its weight pulls it down, and it gets faster. With the speed the push of the air grows. At some point both are equal. Then nothing is left to make the drop faster, and nothing slows it down either. It falls on at a steady speed, its <span class="term" data-def="The steady speed of a falling thing once the push of the air has grown as strong as its weight.">terminal velocity</span>.</p>',
        '<p>Balanced forces do not mean standing still. They mean that the speed does not change.</p>',
        '<p>Small, light things have little weight for their size, so they reach the balance soon and stay slow. Fog droplets sink so slowly that they seem to float. Raindrops do 2 to 9 metres in a second. A skydiver does about 55.</p>',
      ].join(''),
    },
    {
      title: 'A second balance under the parachute',
      body: [
        '<p>A parachute makes the diver’s front almost a hundred times larger. The air now pushes much harder than gravity pulls, and the diver slows down. But a slower fall means a weaker push. After a few seconds there is a new balance, at about 20 kilometres per hour.</p>',
        '<p>The weight is the same as before, and the push of the air is too. Only the speed at which they match has changed.</p>',
      ].join(''),
    },
    {
      title: 'Riding in the wind shadow',
      body: [
        '<p>A cyclist on a flat road works mostly against the air. The first rider of a group sets it in motion. Right behind, in the <span class="term" data-def="The zone of slowed, swirling air right behind something that moves.">slipstream</span>, the next one meets air that is already on its way, and needs far less strength.</p>',
        '<p>In the middle of a big group, riders feel only a small part of the wind that a single rider would. Racing cars and swimmers use the same trick. Migrating birds in a V use another one: each flies to the side of the bird ahead, where the air is rising.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>For most everyday things the push is <i>F</i> = ½<i>ρ</i><i>C</i><sub>d</sub><i>Av</i><sup>2</sup>. Here <i>ρ</i> is the density of the air (1.2 kg/m³), <i>A</i> the area seen from the front, and <i>C</i><sub>d</sub> a number for the shape: about 0.05 for a glider wing, 0.3 for a car, 0.5 for a ball, 0.8 for a round parachute.</p>',
        '<p>Set <i>F</i> equal to the weight <i>mg</i>, and the terminal velocity is <i>v</i> = √(2<i>mg</i>/<i>ρC</i><sub>d</sub><i>A</i>). For 90 kg and a round canopy 8.5 m wide, in the thinner air about a kilometre up (1.12 kg/m³), this gives 5.9 m/s, or 21 km/h.</p>',
        '<p>Power is force times speed, so it grows with the cube of the speed. A cyclist who wants to go 25 per cent faster needs almost twice the power. For tiny droplets below a tenth of a millimetre the push grows with <i>v</i> instead of <i>v</i><sup>2</sup>, because there the stickiness of the air matters most.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1710 Isaac Newton had glass balls dropped inside St Paul’s Cathedral in London, filled with mercury or with nothing but air. The light ones arrived four seconds later. From such tests he found that the resistance grows with the square of the speed.</p>',
        '<p>André-Jacques Garnerin jumped with a parachute from a balloon over Paris in 1797. It swung wildly until somebody thought of cutting a hole into its top. In 1949 Ross Gunn and Gilbert Kinzer let single charged raindrops fall through metal rings and timed them. Their table of drop speeds is still used to read rain radars.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Raindrop” the fall begins at rest at 2,000 metres, and the air is equally dense all the way. Real drops grow, merge and break up on their way down. The shape follows a simple rule for how flat a drop of each size is; real big drops also wobble.</p>',
        '<p>In “Parachute” everything runs three times faster than real, and only the up and down motion is worked out, not the swinging. In “Cyclists” the riders’ savings follow wind tunnel tests. The moving lines of air are a sketch and are not calculated from the full laws of flow.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Dandelion seeds carry their own parachute and sink so slowly that a light wind takes them for kilometres.',
    'A badminton shuttlecock starts faster than any tennis ball and is slow after a few metres.',
    'On the motorway a car works mostly against the air, and a roof box makes it worse.',
    'A cat that falls from a high window reaches only about half the speed of a human.',
  ],
  misconception: {
    wrong: 'At terminal velocity there is no force on a falling thing any more.',
    right: 'Both forces are still there and as strong as ever: weight downwards and the push of the air upwards. They cancel, so the speed stays the same.',
  },
  relation: {
    formula: '<i>F</i> = ½ <i>ρ</i> <i>C</i><sub>d</sub> <i>A</i> <i>v</i><sup>2</sup>',
    meaning: 'Push of the air on a body with the front area A and the shape number C<sub>d</sub> at the speed v; ρ is the density of the air.',
  },
  tryThis: [
    'Press “Let it fall” and watch the green arrow grow until it is as long as the red one. From then on the speed stays.',
    'Set “Size of the drop” to 0.5 and then to 5. Compare the final speeds in the graph on the right.',
    'Switch “Air” off and press “Skip to the landing”. The splash of the same drop is far wilder.',
    'Choose “Parachute” and press “Open the parachute”. The push of the air jumps up and then settles at the weight again.',
    'Change “Mass with all the gear” from 60 to 120 under the open canopy. The heavier jumper lands faster.',
    'Choose “Cyclists” and pull “Gap between the wheels” from 0.1 to 2.5. Watch the watts of the second rider climb.',
  ],
  predict: {
    question: 'A skydiver falls at a steady 200 kilometres per hour. How strong is the push of the air compared with the diver’s weight?',
    options: ['Weaker, or the diver would stop', 'Exactly as strong', 'Stronger, because the speed is so high'],
    answer: 1,
    check: 'Choose “Parachute”, press “Let it fall” and wait until the speed no longer changes. Compare both arrows.',
    explain: 'If the push were weaker, the diver would get faster. If it were stronger, the diver would slow down. At a steady speed both are equal.',
  },
  quiz: [
    {
      q: 'You ride a bicycle at 15 and then at 30 kilometres per hour. How does the push of the air change?',
      options: ['It is twice as strong', 'It stays about the same', 'It is about four times as strong'],
      answer: 2,
      why: 'At twice the speed you meet twice as much air each second, and you hit it twice as hard. So the push is about four times as strong.',
    },
    {
      q: 'A sheet of paper sinks slowly. Crumpled into a ball it drops quickly. Why?',
      options: ['The ball has less air in its way', 'The ball is heavier than the sheet', 'The sheet is lifted by warm air'],
      answer: 0,
      why: 'The weight is the same. But the flat sheet has to push much more air aside, so its push of the air matches the weight at a much lower speed.',
    },
    {
      q: 'Why do big raindrops fall faster than small ones?',
      options: ['Big drops start from higher clouds', 'Weight grows faster with size than the push of the air', 'Big drops are shaped like a tear'],
      answer: 1,
      why: 'A drop twice as wide weighs eight times as much but has only four times the front area. It needs more speed until the air pushes hard enough.',
    },
  ],
  sources: [
    { title: 'College Physics 2e, section 5.2: Drag Forces', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/5-2-drag-forces' },
    { title: 'University Physics Volume 1, section 6.4: Drag Force and Terminal Speed', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/6-4-drag-force-and-terminal-speed' },
    { title: 'Raindrop fall velocities from an optical array probe and 2-D video disdrometer', by: 'V. Bringi et al.', year: 2018, url: 'https://doi.org/10.5194/amt-11-1377-2018' },
    { title: 'Aerodynamic drag in cycling team time trials', by: 'B. Blocken et al.', year: 2018, url: 'https://doi.org/10.1016/j.jweia.2018.09.015' },
    { title: 'Upwash exploitation and downwash avoidance by flap phasing in ibis formation flight', by: 'S. J. Portugal et al.', year: 2014, url: 'https://doi.org/10.1038/nature12939' },
  ],
};
