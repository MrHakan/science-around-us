export default {
  id: 'ship-stability',
  title: 'Why ships stay upright',
  field: 'physics',
  simple: [
    'A floating ship feels two forces. Its weight pulls down through one point, and the water pushes up through another.',
    'When the ship leans, the push from the water moves toward the low side. The two forces then turn the ship back upright.',
    'Heavy cargo stacked high, or liquid sloshing in a half-full tank, weakens that turn. Too much of either, and the ship tips over.',
  ],
  sections: [
    {
      title: 'Two forces, two points',
      body: [
        '<p>A ship at sea feels two big forces. Its <span class="term" data-def="The pull of gravity on an object. For a ship it counts the hull, engines, fuel, cargo and crew together.">weight</span> pulls it down. The water pushes it up with a force called <span class="term" data-def="The upward push a liquid gives anything floating or sunk in it. It equals the weight of the liquid pushed aside.">buoyancy</span>. For a floating ship, the two forces are exactly the same size.</p>',
        '<p>Each force acts as if it pulled at a single point. Weight acts at the <span class="term" data-def="The one point where the whole weight of an object seems to act. In the lab a red ball marks it.">centre of gravity</span>, the balance point of everything on board. Buoyancy acts at the <span class="term" data-def="The middle of the underwater part of the hull, where the push of the water acts. In the lab a blue ball marks it.">centre of buoyancy</span>, the middle of the underwater part of the hull.</p>',
        '<p>When the ship floats upright, the two points sit one above the other. The pull down and the push up are in line, so nothing turns the ship.</p>',
      ].join(''),
    },
    {
      title: 'What happens when a ship leans',
      body: [
        '<p>A gust of wind or a wave makes the ship <span class="term" data-def="To lean over to one side, as a ship does in wind or waves. The angle of lean is called the heel angle.">heel</span>. The low side dips deeper into the water, and the high side lifts out. The underwater part of the hull changes shape, so the centre of buoyancy slides toward the low side.</p>',
        '<p>Now the push up no longer lines up with the pull down. The two forces form a turning pair, like your two hands on a steering wheel. On a stable ship, the push acts further toward the low side than the weight does. So the pair turns the ship back upright.</p>',
        '<p>The sideways gap between the two forces is the <span class="term" data-def="The sideways gap between the line of the weight and the line of buoyancy when a ship heels. Sailors call it GZ.">righting lever</span>. It works like the distance from the pivot on a seesaw. A longer righting lever turns the ship back harder.</p>',
      ].join(''),
    },
    {
      title: 'Why high cargo is dangerous',
      body: [
        '<p>Loading a ship moves its centre of gravity. Cargo stacked high on deck lifts it. So does ice building up on masts and rails, or a crowd of passengers on an upper deck.</p>',
        '<p>A higher centre of gravity shortens the righting lever. Raise it far enough and the weight acts further toward the low side than the push from the water. The turning pair then tips the ship further over instead of back. Such a ship cannot float upright: it leans to one side and stays there, or it capsizes.</p>',
        '<p>The shape of the hull matters too. When a wide ship heels, its centre of buoyancy moves a long way sideways. That is why a wide, flat barge is so hard to tip over. Officers sum all this up in one number, the <span class="term" data-def="How far the centre of gravity sits below the metacentre, a point set by the hull shape. Sailors call it GM.">metacentric height</span>. A wider hull raises it, and a higher centre of gravity lowers it.</p>',
        '<p>Too much stability brings its own trouble. A very stable ship snaps back so fast that its rolls jerk cargo and crew about. A ship with a small metacentric height rolls slowly and gently. Officers load the cargo to land between the two.</p>',
      ].join(''),
    },
    {
      title: 'Water sloshing in a tank',
      body: [
        '<p>A half-full tank of fuel or water is a hidden danger. When the ship heels, the liquid runs to the low side. That moves weight toward the low side, which works against the turning pair.</p>',
        '<p>Sailors call this the <span class="term" data-def="The loss of stability caused by liquid running to the low side in a partly filled tank or on a flooded deck.">free surface effect</span>. The ship behaves as if its centre of gravity were higher than it really is. A full tank or an empty one has no such effect, because nothing can slosh.</p>',
        '<p>The width of the tank matters most. A tank twice as wide has about eight times the effect. Water spread across the whole width of a car deck can capsize a ferry in minutes.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Upright, the centre of buoyancy B lies straight below the centre of gravity G. Heeled by a small angle <i>θ</i>, the vertical line through the moved B crosses the centreline at the metacentre M. The righting lever is then GZ ≈ GM sin <i>θ</i>, and the righting moment is Δ<i>g</i> × GZ, where Δ is the ship’s mass, its displacement.</p>',
        '<p>Measured up from the keel K, GM = KB + BM − KG. Here BM = <i>I</i>/<i>V</i>: <i>I</i> is the second moment of the waterplane area about the centreline and <i>V</i> the underwater volume. For a box of beam <i>B</i> floating at draught <i>T</i>, KB = <i>T</i>/2 and BM = <i>B</i>²/(12<i>T</i>). The lab ship, 20 m wide at a 6 m draught, has KB = 3.00 m and BM = 5.56 m.</p>',
        '<p>A slack tank of length <i>l</i> and breadth <i>b</i> raises G virtually by <i>i</i>/<i>V</i>, with <i>i</i> = <i>l b</i>³/12 (for sea water in the tank). The roll period in seconds is roughly 2<i>CB</i>/√GM, with <i>C</i> about 0.41 for the lab ship. At large angles no short formula works, so the lab finds B from the real underwater shape at every angle.</p>',
      ].join(''),
    },
    {
      title: 'The rules, and a ferry that capsized', deeper: true,
      body: [
        '<p>Since 1 July 2010 the International Code on Intact Stability (2008 IS Code) has been mandatory for cargo and passenger ships 24 m long and over. Its basic rules: GM at least 0.15 m; GZ at least 0.20 m at a heel of 30° or more; the largest GZ at 25° or more; and an area under the GZ curve of at least 0.055 m·rad up to 30°, 0.09 m·rad up to 40° and 0.03 m·rad between the two. The curve under the lab is this same GZ curve, drawn for the ship you have loaded. A separate weather rule covers wind and rolling.</p>',
        '<p>On 6 March 1987 the car ferry Herald of Free Enterprise left Zeebrugge in Belgium with her bow door open. The sea flooded the open vehicle deck, and the free surface effect destroyed her stability. Within minutes she lay on her side, and 193 people died. Seamanship manuals still use her as the standard example of the free surface effect.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The lab ship is a plain box 100 m long and 12 m deep, floating 6 m deep in sea water. The picture shows a slice of about 30 m, and its superstructure is only drawn on. Real hulls have rounded edges, a pointed bow and openings that let water in when the ship leans far. Half of the lab ship’s mass (hull, engines, fuel) sits 6 m above the keel; the cargo is the other half. A wider lab ship floats at the same depth, so it also carries more.</p>',
        '<p>The waves are long swells from the side. The lab treats each one as a tilted flat surface, and the friction that calms the rolling is an estimate. Real storm waves are steeper, break over the deck and also throw the ship up and down. Time runs three times faster than real. On the car deck the water always stays level and none runs out. In a real accident more keeps coming in, and cars and cargo break loose.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A canoe tips easily when you stand up in it, because you raise the centre of gravity.',
    'Container ships stow the heaviest boxes low down and the lighter ones on top.',
    'Fishing crews in icy seas knock ice off masts and rails, because ice up high can capsize a boat.',
    'A wide, flat raft is very hard to tip over, while a round log rolls at a touch.',
    'Ships keep tanks full or empty where they can, so that liquid cannot slosh.',
  ],
  misconception: {
    wrong: 'A ship stays upright because its bottom is heavy, like a weighted toy that always pops back up.',
    right: 'A ship’s centre of gravity often sits above its centre of buoyancy. It stays upright because, when it leans, the hull’s shape moves the water’s push toward the low side.',
  },
  relation: {
    formula: 'GM = KB + BM − KG &nbsp;·&nbsp; GZ ≈ GM sin <i>θ</i>',
    meaning: 'The metacentric height GM is the height of the metacentre above the keel (KB + BM) minus the height of the centre of gravity (KG). For small heel angles θ, the righting lever GZ is about GM times sin θ.',
  },
  tryThis: [
    'In “Lean the ship”, move Lean from 20° to 40°. The blue ball slides further towards the low side, and the righting lever grows from about 0.6 m to 1.6 m.',
    'Set Height of the cargo to 14.5 m and press “Let the ship go”. The bar between the two lines turns red, and the ship goes over.',
    'Set Width of the ship to 14 m and press “Let the ship go”: it capsizes. Then lower Height of the cargo to 4 m and try again. Now it comes back upright.',
    'Choose “Storm” with waves of 8 m. With the cargo at 4 m the ship snaps back after every wave. At 11 m it rolls slowly and lazily. At 14 m it goes over.',
    'Choose “Water on the car deck” and press “Gust of wind”. The ship leans and stays there. Now switch on Walls on the deck and send the same gust.',
  ],
  predict: {
    question: 'The ship is heeled 20°. You move the cargo from deep in the hold up onto the deck. What happens to the righting lever that turns it back?',
    options: [
      'It gets longer',
      'It gets shorter',
      'It stays the same',
    ],
    answer: 1,
    check: 'Move Height of the cargo from 4 m to 11 m and read the righting lever.',
    explain: 'Raising the cargo lifts the centre of gravity. The weight line moves toward the low side, closer to the push from the water. So the righting lever shrinks, even though the ship weighs exactly the same.',
  },
  quiz: [
    {
      q: 'Two people in a small rowing boat both stand up at once. Why does the boat become much easier to tip over?',
      options: [
        'Their centre of gravity rises, so the righting lever shrinks',
        'The boat becomes heavier when the people stand up',
        'Standing pushes the boat deeper, so water can pour in',
      ],
      answer: 0,
      why: 'Standing raises the centre of gravity of the boat and the people. When the boat leans, the weight then acts closer to the push from the water, so the turn back upright is weaker. Their weight has not changed.',
    },
    {
      q: 'Why do ship’s officers try to keep each tank either full or empty, rather than half full?',
      options: [
        'A half-full tank is too heavy for the hull',
        'Liquid sloshing to the low side weakens the turn back upright',
        'Half-full tanks leak more easily in rough seas',
      ],
      answer: 1,
      why: 'In a half-full tank the liquid runs to the low side as the ship heels, working against the righting push. A full or an empty tank cannot slosh, so it has no such effect.',
    },
    {
      q: 'Two boats have their centre of gravity at the same height. One hull is wide and flat, the other narrow and deep. Which is harder to tip over?',
      options: [
        'The narrow one, because it sits deeper in the water',
        'Neither: with the same centre of gravity they are equal',
        'The wide one, because its buoyancy moves further sideways',
      ],
      answer: 2,
      why: 'When a wide hull heels, its centre of buoyancy moves a long way toward the low side, so the righting lever grows fast. A narrow hull’s buoyancy moves only a little.',
    },
  ],
  sources: [
    { title: 'IMO — International Code on Intact Stability, 2008 (resolution MSC.267(85))', url: 'https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.267(85).pdf' },
    { title: 'MAIB — Capsize of the ro-ro ferry Herald of Free Enterprise off Zeebrugge', url: 'https://www.gov.uk/maib-reports/flooding-and-subsequent-capsize-of-ro-ro-passenger-ferry-herald-of-free-enterprise-off-the-port-of-zeebrugge-belgium-with-loss-of-193-lives' },
    { title: 'OpenStax University Physics Vol. 1, 14.4 — Archimedes’ Principle and Buoyancy', url: 'https://openstax.org/books/university-physics-volume-1/pages/14-4-archimedes-principle-and-buoyancy' },
    { title: 'Wikipedia — Metacentric height', url: 'https://en.wikipedia.org/wiki/Metacentric_height' },
    { title: 'Wikipedia — MS Herald of Free Enterprise', url: 'https://en.wikipedia.org/wiki/MS_Herald_of_Free_Enterprise' },
  ],
};
