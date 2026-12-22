export default [
  {
    slug: 'why-is-milk-white',
    q: 'Why is milk white?',
    path: ['colloids', 'light-color', 'mixtures'],
    answer: 'Nothing in milk is white. It is water full of tiny droplets of fat and lumps of protein. Each of them throws light of every colour in all directions. The light is passed from droplet to droplet until it comes out again, and all colours together look white.',
    steps: [
      { title: 'Nothing in it is white', text: 'Milk is almost nine tenths water. The rest is sugar, fat and protein. Pure fat is yellowish and clear when it is warm, sugar dissolves without a trace. Still, the tank in this black box is as white as snow.', view: 'home', set: { mode: 'light', fill: 'milk', amount: 4 }, memos: [{ at: 'beamAt', title: 'Whole milk', text: 'A lamp shines in from the left. You cannot see its beam.' }, { at: 'dropAt', title: 'A droplet of fat', text: 'About one thirtieth as wide as a hair.' }] },
      { title: 'Sugar water stays clear', text: 'First, water with a lot of sugar. The light goes straight through and makes a bright spot on the card. You see nothing of the beam in between, because no light leaves it on the way to your eye.', set: { fill: 'sugar', amount: 4 }, ease: 1, memos: [{ at: 'waveAt', title: 'Light walks past', text: 'A sugar molecule is hundreds of times smaller than a wave of light.' }] },
      { title: 'One drop of milk', text: 'Now clear water with a single drop of milk in a glass. The beam lights up. Fat droplets are larger than a wave of light, so they stand in its way and throw it aside. Some of it reaches your eye.', set: { fill: 'milk', amount: 0.6 }, ease: 1, memos: [{ at: 'beamAt', title: 'A visible beam', text: 'You see the droplets, not the light itself.' }, { at: 'dropAt', title: 'In all directions', text: 'Red, green and blue leave in equal shares.' }] },
      { title: 'From droplet to droplet', text: 'Pour in more and more milk. In whole milk, light meets a droplet about every hundredth of a millimetre. It zigzags and soon comes out again on the side where it came in. No colour gets lost on the way, and all colours together are white.', view: 'beam', set: { amount: 4 }, ease: 6, memos: [{ at: 'cardAt', title: 'Dark card', text: 'Hardly any light reaches the other end.' }] },
      { title: 'Skimmed milk is a little blue', text: 'Take out the fat, and only lumps of protein are left. They are smaller than the waves. Small things scatter blue light more strongly than red. So the liquid looks bluish, and the light that gets through is orange. The blue sky and the red sunset come about in the same way.', view: 'home', set: { fill: 'skim', amount: 2 }, ease: 1.5, hold: 16, memos: [{ at: 'dropAt', title: 'Blue is ahead', text: 'The blue arrows are the longest.' }, { at: 'cardAt', title: 'A small sunset', text: 'Red and yellow light come through best.' }] },
      { title: 'White without milk', text: 'You find the same cause in many white things. Fog and clouds are droplets of water in air. Snow, foam and ground glass are full of tiny surfaces. None of the materials is white. Each of them only sends all the light back.', view: 'fog', set: { mode: 'fog', wet: 0.16, mist: 14 }, ease: 5, memos: [{ at: 'roadAt', title: 'Fog', text: 'Clear water and clear air. Together they hide a whole street.' }] },
    ],
    sources: [
      { title: 'Dependency of the optical scattering properties of human milk on casein content and common sample preparation methods', by: 'C. Veenstra et al.', year: 2020, url: 'https://doi.org/10.1117/1.JBO.25.4.045001' },
      { title: 'Chemistry 2e, section 11.5: Colloids', by: 'OpenStax', year: 2019, url: 'https://openstax.org/books/chemistry-2e/pages/11-5-colloids' },
    ],
  },
  {
    slug: 'what-holds-mayonnaise-together',
    q: 'What holds mayonnaise together?',
    path: ['colloids', 'soap', 'cooking'],
    answer: 'Egg yolk. Its molecules have one end that likes water and one that likes oil. They wrap themselves around every oil droplet, so the droplets cannot flow together. And there are so many droplets that they jam each other. That makes it stiff.',
    steps: [
      { title: 'Oil and vinegar part again', text: 'Whisk oil into a little vinegar, and you get a cloudy mix of fine droplets. But wait a moment. Whenever two droplets touch, they flow together. They get larger and larger, and soon the oil is back on top.', view: 'mayo', set: { mode: 'mayo', yolk: false, oil: 70, drop: 6 }, act: 'whisk', speed: 0.7, memos: [{ at: 'crowdAt', title: 'Droplets merge', text: 'Two small ones become a large one.' }, { at: 'bowlAt', title: 'Separated', text: 'A yellow layer of oil.' }] },
      { title: 'Now with an egg yolk', text: 'The same oil, the same vinegar, and one egg yolk. Whisk again. This time the droplets stay small. They touch and push, but they no longer flow together.', set: { yolk: true }, ease: 0.5, act: 'whisk', memos: [{ at: 'crowdAt', title: 'Side by side', text: 'Every droplet keeps its own shape.' }] },
      { title: 'A coat with two sides', text: 'Look closely at a droplet. It is covered with molecules from the yolk, above all lecithin and proteins. Their tails like fat and stick into the oil. Their heads like water and point outwards. So every droplet shows only heads to its neighbours.', view: 'oil', set: { oil: 45 }, ease: 2, memos: [{ at: 'coatNear', title: 'Lecithin', text: 'Blue: the head. Brown: the tail in the oil. Drawn hundreds of times too large.' }] },
      { title: 'Why it gets stiff', text: 'Both oil and vinegar are runny. Yet the more oil you beat in, the stiffer the mix becomes. From about 64 percent oil on, the droplets have no room left. To move one, you have to push all its neighbours. The spoonful on the plate now stands up.', view: 'mayo', set: { oil: 78 }, ease: 5, memos: [{ at: 'whiskAt', title: 'It keeps its shape', text: 'Three quarters oil, and still not runny.' }, { at: 'crowdAt', title: 'A traffic jam', text: 'The droplets press against each other and get flat sides.' }] },
      { title: 'Smaller droplets, firmer mayonnaise', text: 'Strong whisking tears the oil into smaller droplets. Small droplets are harder to squash, so the mix gets even stiffer. It also turns paler, because small droplets scatter more light. This is why you add the oil slowly and never stop beating.', set: { drop: 3 }, ease: 3, memos: [{ at: 'crowdAt', title: 'Half the size', text: 'Twice as stiff, with the same amount of oil.' }] },
    ],
    sources: [
      { title: 'Elasticity of Compressed Emulsions', by: 'T. G. Mason et al.', year: 1995, url: 'https://doi.org/10.1103/PhysRevLett.75.2051' },
      { title: 'Chemistry 2e, section 11.5: Colloids', by: 'OpenStax', year: 2019, url: 'https://openstax.org/books/chemistry-2e/pages/11-5-colloids' },
      { title: 'Physicochemical Properties, Stability and Texture of Soybean-Oil-Body-Substituted Low-Fat Mayonnaise: Effects of Thickeners and Storage Temperatures', by: 'W. Wang et al.', year: 2022, url: 'https://doi.org/10.3390/foods11152201' },
    ],
  },
];
