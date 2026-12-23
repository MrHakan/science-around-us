export default {
  id: 'propellers',
  title: 'Propellers, rudders and stopping',
  field: 'physics',
  simple: [
    'A propeller is a set of turning wings under water. It throws water backwards, and so the ship is pushed forwards.',
    'Where the blades move too fast, the pressure falls so low that cold water boils. The bubbles collapse and eat holes into the metal.',
    'A ship has no brakes. A large tanker at full speed needs kilometres to stop, even with its propeller turning backwards.',
  ],
  sections: [
    {
      title: 'Wings that turn',
      body: [
        '<p>Hold your flat hand out of the window of a moving car and tilt it a little. The air pushes it up. A propeller blade does the same under water. It has the shape of a wing and cuts through the water at a small angle. The water pushes on it, and most of this push points forward.</p>',
        '<p>Seen from outside, the propeller takes in water from the front and sends it away faster behind. A large tanker throws back more than 500 tonnes each second. Newton’s third law does the rest: what pushes water back is itself pushed forward. This push is called <span class="term" data-def="The force with which a propeller or an engine pushes a ship or an aircraft forward.">thrust</span>.</p>',
        '<p>The blades are twisted. Near the middle they move slowly and stand steep, at the tips they are fast and lie almost flat. A screw of this shape would move about 7 metres through wood with each turn. This way is called the <span class="term" data-def="The way that a propeller would move forward in one turn if it cut through something solid.">pitch</span>. In water it gets less far, because the water gives way. The missing part is the <span class="term" data-def="The difference between the way a propeller would move in something solid and its real way through the water.">slip</span>.</p>',
      ].join(''),
    },
    {
      title: 'When cold water boils',
      body: [
        '<p>Water boils at 100 °C only under normal air pressure. At low pressure it boils while it is cold. On the front side of a fast blade the pressure can fall that far. Bubbles of vapour appear, without any heat. This is called <span class="term" data-def="The forming of vapour bubbles in a liquid where the pressure is very low, and their collapse where it rises again.">cavitation</span>.</p>',
        '<p>The bubbles are carried on to places where the pressure is normal. There they collapse within a fraction of a thousandth of a second. Close to metal, the water cannot flow in evenly from all sides. A thin jet shoots through the bubble and strikes the metal, and a pressure wave follows. One blow does almost nothing. Millions of them wear pits into the hardest bronze.</p>',
        '<p>Cavitation also makes noise and shakes the ship. The cure is a propeller that is large, turns slowly, has wide blades and lies deep in the water.</p>',
      ].join(''),
    },
    {
      title: 'Stopping without brakes',
      body: [
        '<p>A car stops quickly because its tyres hold on to the road. A ship floats. Only the water slows it, and the propeller if it is turned backwards. For a loaded tanker both forces together are on average about as strong as the push of its propeller at full speed. But they must stop more than 300,000 tonnes. So each second takes away only a tiny part of the speed.</p>',
        '<p>From 29 km/h, the speed of a good cyclist, the tanker in this lab needs more than 5 kilometres and 24 minutes. International rules allow 15 ship lengths for such a stop, and up to 20 for very large ships.</p>',
        '<p>With a hard turn of the rudder the same ship is already at a right angle to its old course after about one kilometre. The <span class="term" data-def="The upright plate behind the propeller that turns the ship by sending the water to one side.">rudder</span> pushes the stern sideways, the ship slides through the bend, and this costs speed as well. At sea there is often more room to turn than to stop.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Treat the propeller as a thin disc of area <i>A</i>. Water arrives with the speed <i>v</i><sub>A</sub> and leaves far behind with <i>v</i><sub>A</sub> + <i>w</i>. At the disc it has gained just half of this. The thrust is mass per second times gain in speed, <i>T</i> = <i>ρA</i>(<i>v</i><sub>A</sub> + <i>w</i>/2)<i>w</i>. The useful share of the power is at best 1/(1 + <i>w</i>/2<i>v</i><sub>A</sub>). For the tanker at 15.5 knots: 1025 × 76.4 × (5.2 + 1.9) × 3.8 = 2.1 MN and 73 %. The larger the disc, the smaller <i>w</i> and the loss.</p>',
        '<p>An empty bubble of radius <i>R</i> far from any wall collapses in the time 0.915 <i>R</i>√(<i>ρ</i>/<i>p</i>), as Lord Rayleigh found in 1917. For 1 mm at normal pressure that is 0.09 thousandths of a second. The speed of the jet scales with √(<i>p</i>/<i>ρ</i>), here about 10 m/s, times 12 to 17 close to a wall.</p>',
        '<p>Stopping: with the mass <i>m</i> = 3.2 × 10<sup>8</sup> kg and the speed <i>v</i> = 8 m/s, the energy of motion is ½<i>mv</i>² = 10<sup>10</sup> J. Divided by a force of 2 MN this is a way of 5 km. The lab integrates <i>m</i> d<i>v</i>/d<i>t</i> with a drag that changes with speed.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1836 Francis Pettit Smith in England and the Swede John Ericsson both took out patents for ship propellers. In 1845 the British navy tied two steamers of similar size stern to stern. The Rattler with her propeller towed the Alecto with her paddle wheels away backwards, though her engine also gave more power in that contest.</p>',
        '<p>In the 1890s Charles Parsons built the Turbinia, a small ship with steam turbines. Her fast propeller made mostly bubbles and little push. Parsons studied this in a water tank, the first cavitation tunnel, and then fitted several smaller propellers. In 1917 Lord Rayleigh calculated how an empty bubble collapses. In 1971 Milton Plesset and Richard Chapman used a computer to show the jet that forms beside a wall.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The propeller has the diameter, the pitch and the measured thrust curve of the test tanker KVLCC2. The lab treats it as an ideal disc, so the efficiency it shows is an upper limit. Real propellers lose more by friction and by the swirl of the water. The shape of the blades and the wake of the hull are simplified. The rudder force is estimated. In the cut view the blade is drawn twice as thick as it is.</p>',
        '<p>How deep the pressure falls on a blade is a model value, chosen so that the loaded tanker at normal speed just avoids cavitation. The shapes of the collapsing bubble were calculated for an empty bubble in water without friction. After the jet has struck, the scene is only drawn. The pits are far too large, and the wear is a slider, not a prediction.</p>',
        '<p>The turning circle uses the published coefficients of the same tanker in deep, calm water. The lab gets 3.6 ship lengths ahead for a right angle, as the authors do. The pull astern of 1.5 MN is a typical value, chosen for the lab. A ship that goes astern usually also swings to one side, which is left out. Wind, current and shallow water change all of this.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A table fan does the same in air: it pushes air away and would roll backwards on wheels.',
    'A swimmer moves forward by pushing water back with hands and feet.',
    'The hiss of a kettle before it boils comes from bubbles that collapse in cooler water.',
    'Doctors break kidney stones with pressure waves, and small collapsing bubbles help.',
    'On ice a car becomes a little like a ship: it needs a very long way to stop.',
  ],
  misconception: {
    wrong: 'A propeller pulls a ship through the water like a screw that turns into wood.',
    right: 'Water gives way. The propeller works like a set of wings: it speeds water up towards the stern, and the reaction pushes the ship. It works even when the ship is tied up at the quay.',
  },
  relation: {
    formula: '<i>T</i> = <i>ṁ</i> <i>w</i>',
    meaning: 'The thrust T equals the mass of water ṁ that passes the propeller each second, times the speed w that this water gains. Much water with a small gain gives the same push for less power.',
  },
  tryThis: [
    'In “How it pushes”, move “Turns of the propeller” from 40 to 90. The stream behind turns from pale to orange, and the thrust grows.',
    'Set “Speed of the ship” to 0. The propeller now gives its strongest push, but all of it is slip.',
    'Switch on “Cut one blade” and change the turns. More turns mean a larger angle and a longer green arrow.',
    'Choose “Bubbles on the blades”. White threads trail from the tips. Now move “Depth of the propeller” from 6 to 15 m, or turn more slowly, until they vanish.',
    'In “Stop or turn”, try “Full astern” from 15.5 knots and then from 8 knots. Read how many ship lengths each stop takes.',
  ],
  predict: {
    question: 'A loaded tanker sails at 29 km/h. The engine is put to full astern. How far does it still go?',
    options: ['About 50 metres', 'About 500 metres', 'About 5 kilometres'],
    answer: 2,
    check: 'In “Stop or turn”, choose “Full astern” and wait until the flag is reached.',
    explain: 'The pull astern is large, but the mass is enormous. Each second the ship loses only about two hundredths of a kilometre per hour. So it goes on for 24 minutes and more than 5 kilometres.',
  },
  quiz: [
    {
      q: 'Why do large ships have one very large, slow propeller rather than a small, fast one?',
      options: ['It gives much water a gentle push, which wastes less power', 'It looks for a better grip, like a screw in hard wood', 'It is lighter and needs less bronze than a small one'],
      answer: 0,
      why: 'Thrust is mass of water times gain in speed, but the wasted power grows with the square of that gain. Moving more water more gently costs less. It also avoids cavitation.',
    },
    {
      q: 'The bubbles on a fast propeller blade are filled with what?',
      options: ['Air that is sucked down from the surface', 'Steam from water that the blade has heated', 'Vapour of cold water at very low pressure'],
      answer: 2,
      why: 'Where the blade moves fast, the pressure falls so low that water boils without being warm. When the pressure rises again, the vapour vanishes and the bubble collapses.',
    },
    {
      q: 'A small motor boat crosses close in front of a loaded tanker. Why is this so risky?',
      options: ['The tanker’s bow wave always sinks small boats', 'The tanker cannot stop or turn away within several hundred metres', 'The tanker sucks in everything that floats ahead of it'],
      answer: 1,
      why: 'Its mass is hundreds of thousands of tonnes, and its forces are small. A stop takes kilometres, and even a hard turn needs about one kilometre of sea ahead.',
    },
  ],
  sources: [
    { title: 'Introduction of MMG standard method for ship maneuvering predictions', by: 'H. Yasukawa, Y. Yoshimura', year: 2015, url: 'https://doi.org/10.1007/s00773-014-0293-y' },
    { title: 'Resolution MSC.137(76): Standards for Ship Manoeuvrability', by: 'International Maritime Organization', year: 2002, url: 'https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.137(76).pdf' },
    { title: 'Collapse of an initially spherical vapour cavity in the neighbourhood of a solid boundary', by: 'M. S. Plesset, R. B. Chapman', year: 1971, url: 'https://doi.org/10.1017/S0022112071001058' },
    { title: 'Cavitation and Bubble Dynamics', by: 'C. E. Brennen', year: 1995, url: 'https://authors.library.caltech.edu/25017/' },
  ],
};
