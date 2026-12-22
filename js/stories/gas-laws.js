export default [
  {
    slug: 'why-can-a-spray-can-explode',
    q: 'Why must you never throw a spray can into a fire?',
    path: ['gas-laws', 'atoms', 'phase-changes'],
    answer: 'A spray can holds liquid gas under pressure. Heat drives more and more molecules out of the liquid, so the pressure climbs steeply. At about 80 degrees an ordinary can bursts. All the liquid then turns into gas at once and catches fire. Even an “empty” can still holds some.',
    steps: [
      { title: 'Inside a spray can', text: 'We have cut the can open. Below is liquid gas, a mix of butane and propane. Above it the same gas flies about and presses on the walls, with about four times the pressure of the air outside.', view: 'liquid', set: { mode: 'can', fill: 'liquid', heat: 20 }, act: 'again', hold: 12, memos: [{ at: 'liquid', title: 'Liquid gas', text: 'It stays liquid only because of the pressure.' }, { at: 'gas', title: 'Gas', text: 'It pushes the spray out when you press the button.' }] },
      { title: 'First only air', text: 'Imagine a can with nothing but air at the same pressure. Heat makes its particles hit harder. From 20 to 130 degrees the pressure climbs from 4 to under 6. The tin can take that.', view: 'can', set: { fill: 'gas', heat: 130 }, ease: 4, hold: 11, memos: [{ at: 'gas', title: 'Faster particles', text: 'Heating by a third more, counted from absolute zero, gives a third more pressure.' }] },
      { title: 'Now with liquid gas', text: 'The liquid changes everything. The warmer it is, the more molecules break free and join the gas. More particles, and faster ones too. At 60 degrees the pressure has already more than doubled.', view: 'liquid', set: { fill: 'liquid', heat: 60 }, ease: 3, hold: 12, memos: [{ at: 'gas', title: 'It fills up', text: 'Count the orange balls: far more than at the start.' }] },
      { title: 'The bottom turns inside out', text: 'The bottom of a can is hollow. That is no decoration. When the pressure gets too high, it snaps outwards and gives the gas a little more room. It is the last warning.', view: 'bottom', set: { heat: 68 }, ease: 3, hold: 10, memos: [{ at: 'floor', title: 'Pushed out', text: 'From here on it is only a matter of seconds.' }] },
      { title: 'In the fire', text: 'The tin tears. Without the pressure, all the liquid boils in an instant and swells to more than 200 times its size. The flames light the cloud. The can flies off like a rocket.', view: 'can', act: 'fire', speed: 0.86, hold: 11, memos: [{ at: 'cloudburst', title: 'Burning cloud', text: 'In real life several metres wide.' }] },
      { title: 'Empty does not mean empty', text: 'When no spray comes any more, gas and a few drops of liquid are still inside. That is enough. So the label warns of heat above 50 degrees, and a car in summer can reach that.', view: 'can', set: { heat: 50 }, ease: 1, hold: 11, memos: [{ at: 'gas', title: 'At 50 degrees', text: 'Twice the pressure of a cool day.' }] },
    ],
    sources: [
      { title: 'Chemistry 2e, section 10.3: Phase Transitions', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/10-3-phase-transitions' },
      { title: 'Boiling liquid expanding vapour explosions (BLEVEs): A brief review', by: 'R. K. Eckhoff', year: 2014, url: 'https://doi.org/10.1016/j.jlp.2014.06.008' },
      { title: 'Isobutane: phase change data (NIST Chemistry WebBook)', by: 'NIST', url: 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C75285&Mask=4' },
    ],
  },
  {
    slug: 'how-does-a-hot-air-balloon-fly',
    q: 'How does a hot-air balloon fly?',
    path: ['gas-laws', 'pressure-buoyancy', 'heat'],
    answer: 'Warm air needs more room than cold air. When the burner heats the air in the balloon, part of it is pushed out at the bottom. What stays inside is lighter than the cold air it replaces. If the difference is greater than the weight of basket, cloth and people, the balloon rises.',
    steps: [
      { title: 'A house full of air', text: 'This balloon holds 2,600 cubic metres. At 10 degrees that much air weighs over three tonnes, more than two cars. Now the air inside is as cold as outside, and nothing lifts.', view: 'balloon', set: { mode: 'balloon', inner: 10, outer: 10, crew: 3 }, act: 'again', hold: 11, memos: [{ at: 'inside', title: 'Cold inside', text: 'As many particles as in the air around it.' }] },
      { title: 'The burner makes room', text: 'Hot particles fly faster and push each other farther apart. The balloon cannot grow, but it is open at the bottom. So a part of the air is pushed out, and fewer particles stay inside.', view: 'basket', set: { inner: 70 }, ease: 9.5, hold: 12, memos: [{ at: 'burner', title: 'Burner', text: 'Its flame is as tall as two people.' }, { at: 'skin', title: 'Open below', text: 'The pressure stays the same inside and outside.' }] },
      { title: 'Lighter than the air it replaces', text: 'At 95 degrees the air inside weighs about 750 kilograms less than the cold air that would fill the same space. The surrounding air lifts the balloon just as water lifts a cork.', view: 'balloon', set: { inner: 95 }, ease: 2, hold: 11, memos: [{ at: 'lift', title: 'Lift against weight', text: 'Green is longer than red. Up it goes.' }] },
      { title: 'Hover, climb, sink', text: 'There is no rudder for height, only the burner. Let the air cool to about 78 degrees and the balloon hovers. A little less, and it sinks. Pilots plan ahead, because it reacts slowly.', set: { inner: 78 }, ease: 2, hold: 12, memos: [{ at: 'inside', title: 'Just enough', text: 'Lift and weight are nearly equal.' }] },
      { title: 'Why they fly in the morning', text: 'On a hot afternoon the air outside is thinner already. The same flame then lifts far less: at 30 degrees outside, only 550 instead of 750 kilograms. Cool, calm mornings are best.', set: { inner: 95, outer: 30 }, ease: 3, hold: 12, memos: [{ at: 'outside', title: 'Warm air outside', text: 'The difference between inside and outside is what counts.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 13.3: The Ideal Gas Law', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/13-3-the-ideal-gas-law' },
      { title: 'Mathematical Model of Hot-Air Balloon Steady-State Vertical Flight Performance', by: 'N. E. Daidzic', year: 2021, url: 'https://doi.org/10.3846/aviation.2021.15330' },
    ],
  },
  {
    slug: 'why-must-divers-come-up-slowly',
    q: 'Why must divers come up slowly?',
    path: ['gas-laws', 'blood', 'breathing'],
    answer: 'Deep down, the high pressure presses extra nitrogen from the breathing air into the blood. If the diver rises slowly, it leaves through the lungs. If the pressure drops too fast, it forms bubbles in blood and joints, like soda water when you open the bottle. That can be deadly.',
    steps: [
      { title: 'Pressure squeezes air', text: 'Every ten metres of water press as hard as all the air above us. At 30 metres the pressure is four times that at the surface. A balloon from above keeps only a quarter of its size.', view: 'diver', set: { mode: 'diver', depth: 30 }, act: 'again', ease: 0, hold: 11, memos: [{ at: 'ball', title: 'The same air', text: 'Four times the pressure, a quarter of the room.' }] },
      { title: 'Nitrogen goes into the blood', text: 'A diver breathes air at the pressure of the water. More gas then dissolves in the blood, minute by minute. Oxygen is used up. Nitrogen, four fifths of the air, is not, and collects.', view: 'blood', act: 'down', speed: 2.6, hold: 13, memos: [{ at: 'vessel', title: 'Blue dots: nitrogen', text: 'Still dissolved and invisible, and harmless as long as the pressure stays.' }] },
      { title: 'Up like a cork', text: 'After 25 minutes the diver shoots to the surface. The pressure is gone, but the nitrogen is still in the blood, far more than it can hold now. It comes out as bubbles.', view: 'diver', act: 'fast', speed: 0.9, hold: 11, memos: [{ at: 'bubbles', title: 'Bubbles', text: 'You see the same when you open a bottle of soda water.' }] },
      { title: 'What bubbles do', text: 'They block small vessels and press on nerves. Joints hurt so badly that divers bend over, which gave it the name “the bends”. The cure is pressure: in a steel chamber the bubbles shrink and dissolve again.', view: 'blood', speed: 0.8, hold: 12, memos: [{ at: 'vessel', title: 'A blocked road', text: 'The blood flows more slowly behind it.' }] },
      { title: 'The slow way', text: 'The same dive again. This time the diver rises slowly and waits at five metres. The nitrogen leaves the blood through the lungs, breath by breath. Hardly any bubbles form.', view: 'diver', act: 'slow', speed: 1.1, hold: 15, memos: [{ at: 'diver', title: 'Waiting', text: 'A small computer on the wrist tells how long.' }] },
      { title: 'Never hold your breath', text: 'One more rule follows from the same law. Air in the lungs swells on the way up: from ten metres to the surface it doubles. A diver who holds the breath can tear the lungs.', set: { depth: 0 }, speed: 0.7, hold: 11, memos: [{ at: 'ball', title: 'Full size again', text: 'The last ten metres make the biggest change.' }] },
    ],
    sources: [
      { title: 'Decompression illness', by: 'R. D. Vann et al.', year: 2011, url: 'https://doi.org/10.1016/s0140-6736(10)61085-9' },
      { title: 'The Prevention of Compressed-air Illness', by: 'A. E. Boycott et al.', year: 1908, url: 'https://doi.org/10.1017/s0022172400003399' },
      { title: 'Dive Risk Factors, Gas Bubble Formation, and Decompression Illness in Recreational SCUBA Diving: Analysis of DAN Europe DSL Data Base', by: 'D. Cialoni et al.', year: 2017, url: 'https://doi.org/10.3389/fpsyg.2017.01587' },
      { title: 'Chemistry 2e, section 11.3: Solubility', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/11-3-solubility' },
    ],
  },
];
