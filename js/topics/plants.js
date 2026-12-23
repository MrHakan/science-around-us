export default {
  id: 'plants',
  title: 'How plants drink, grow and turn',
  field: 'biology',
  simple: [
    'A tree has no pump. Water evaporating from its leaves pulls whole threads of water up the trunk, held together by the water itself.',
    'A shoot leans towards light because the shaded side grows faster. A growing substance gathers there and makes those cells stretch.',
    'Autumn colours are mostly uncovering, not painting. The green is taken apart, and the yellow underneath comes out.',
  ],
  sections: [
    {
      title: 'Drinking without a pump',
      body: [
        '<p>Water leaves a plant through tiny pores in its leaves. There are hundreds on every square millimetre, and they have to open to let carbon dioxide in. Water vapour goes out through the same gaps. This loss is called <span class="term" data-def="The evaporation of water from a plant, mostly through the small pores in its leaves.">transpiration</span>, and a big tree can lose a few hundred litres on a hot day.</p>',
        '<p>Inside the trunk, water stands in millions of narrow pipes, the <span class="term" data-def="The woodwork of fine pipes that carries water from the roots to the leaves. Most of the pipes are thinner than a hair.">xylem</span>. Most of these pipes are thinner than a hair, and the water in them forms unbroken threads from root to leaf. Water molecules cling to one another, so a thread can be pulled like a rope.</p>',
        '<p>When a molecule evaporates at the top, the rest of the thread is drawn up behind it. No pump is needed. That matters, because suction has a limit: however hard you suck on a straw, the air outside can push the water up no more than about ten metres. A hundred-metre tree beats that ten times over, and the water in its trunk is under a pull of nearly twenty atmospheres.</p>',
      ].join(''),
    },
    {
      title: 'Leaning into the light',
      body: [
        '<p>Put a seedling on a windowsill and within hours it leans outwards. It does not pull itself over. One side grows longer than the other, and the stem curves.</p>',
        '<p>Which side grows is decided by <span class="term" data-def="A substance plants make in their tips. It travels downwards and makes cells stretch, so the side with more of it grows longer.">auxin</span>. Blue light is caught by receptors near the tip, and the auxin is then moved sideways, away from the light. About two thirds of it ends up on the shaded side. Cells there stretch more, that flank grows longer, and the tip turns towards the window.</p>',
        '<p>Nothing is lost by it. The leaves end up facing the light they live on. Turn the pot round and the plant will patiently bend back the other way over the next day.</p>',
      ].join(''),
    },
    {
      title: 'Taking a leaf apart',
      body: [
        '<p>A leaf is expensive. It holds a good share of the tree’s nitrogen, most of it in proteins, and many of these are packed together with the green <span class="term" data-def="The green substance in leaves that catches sunlight for photosynthesis. It is taken apart before the leaf falls.">chlorophyll</span>. Before winter, the tree takes the chlorophyll apart to get at the proteins, and carries their nitrogen back into its branches. The remains of the chlorophyll stay in the leaf, almost without colour.</p>',
        '<p>As the green goes, yellow and orange pigments that were there all summer are left behind. They helped catch light and protect the leaf, and the green had been hiding them.</p>',
        '<p>Red is a different story. Many trees make a fresh pigment in autumn, an <span class="term" data-def="A red or purple pigment made fresh in autumn leaves, probably as a sunscreen while the leaf is being emptied.">anthocyanin</span>, in the last weeks of the leaf. It appears most strongly after bright days and cold nights, and it seems to act as a sunscreen while the leaf is being emptied. Then a layer of cells at the stalk weakens, and the leaf lets go.</p>',
      ].join(''),
    },
    {
      title: 'Names for the parts', deeper: true,
      body: [
        '<p>The explanation for the climbing water is the <strong>cohesion–tension theory</strong>: cohesion holds the thread together, tension pulls it up. The pull is measured as a negative pressure, in <strong>megapascals</strong>. One atmosphere is about 0.1 MPa.</p>',
        '<p>The pores are <strong>stomata</strong>, each framed by two guard cells. When a thread snaps under too much tension, an air bubble takes its place: that is <strong>cavitation</strong>, and the blocked pipe is an <strong>embolism</strong>.</p>',
        '<p>Bending towards light is <strong>phototropism</strong>; the blue-light receptors are <strong>phototropins</strong>, and auxin is moved sideways by <strong>PIN</strong> carriers. The leaf’s autumn programme is <strong>senescence</strong>, and the parting layer is the <strong>abscission zone</strong>.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Around 1890 Eduard Strasburger killed a tall plant with poison and found that water still rose, so living cells were not doing the lifting. Henry Dixon and John Joly proposed the cohesion–tension explanation in 1894, and Dixon set it out in full in 1914. It was long doubted, because water under such tension is a strange state: it is stretched, and ready to snap.</p>',
        '<p>In 2008 Tobias Wheeler and Abraham Stroock built a synthetic tree from a water-holding gel and watched it lift water at negative pressure, as the theory says.</p>',
        '<p>Charles Darwin and his son Francis showed in 1880 that it is the tip of a seedling that senses light. Frits Went caught the signal in 1926 by letting tips stand on little blocks of agar, then placing the blocks on cut stumps, which bent as if a tip were there.</p>',
        '<p>In 2004 George Koch and colleagues climbed the tallest redwoods, measured the tension in their topmost leaves, and worked out that trees run out of water somewhere between about 122 and 130 metres.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Water up a tree” the trunk holds three wide pipes instead of millions of fine ones, and water loss is taken as five litres a day for every metre of height, since a taller tree carries a larger crown. The pull shown is the weight of the column plus about as much again for friction, which is the right size for a flowing tree but not a measurement of any one of them. Threads do break in dry spells, and the lab never shows that.</p>',
        '<p>In “Leaning to the light” the whole bend is drawn as one smooth curve and growth is left out, so the seedling never gets taller. A real shoot grows while it bends, and roots do the opposite: they turn away from light and down towards gravity.</p>',
        '<p>In “Autumn colours” the pigments follow smooth curves of a typical kind, with a single cell standing for the whole leaf. Real trees differ by species, by year and by tree, and frost or a gale can end the show early.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A pot plant by the window leans outwards, and you turn it round every few weeks.',
    'Cut flowers drink from the vase: the thread of water is pulled on from the petals above.',
    'Dry air and wind empty a watering can faster, and they do the same to a tree.',
    'Autumn is yellower in a dull, cloudy year and redder after bright days with cold nights.',
  ],
  misconception: {
    wrong: 'Roots push water up to the leaves.',
    right: 'Roots can push a little, which is why some plants drip at the leaf edges at dawn. The lift itself comes from the leaves: evaporation pulls on the water thread from above.',
  },
  relation: {
    formula: 'pull at the top ≈ 0.01 MPa × height in metres, and about as much again for friction',
    meaning: 'Every metre of water weighs on the column. A hundred-metre tree therefore needs roughly 1 MPa to hold the water up, and about 2 MPa to keep it moving.',
  },
  tryThis: [
    'Drag “Height of the tree” from 5 m to 120 m. The pull at the top grows with the height, and the red ring marks how far suction could lift it.',
    'Switch off “Pores in the leaves open”. The water stops moving and the pull falls by half, but the tree is no longer feeding itself either.',
    'Press “A dry, windy hour”. Water leaves the pores faster, and the pull at the top rises with it.',
    'In “Leaning to the light”, press “Two more hours” twice and watch the stem. Then press “Move the lamp” and wait: it bends back the other way.',
    'In “Autumn colours”, drag “Days since 1 September” to 45. Switch “Tree” to “Birch”: the same green goes, but almost no red is made.',
  ],
  predict: {
    question: 'A pump at the top of a hundred-metre tree sucks on a pipe that reaches down to the ground, as hard as it can. Could it lift water to the top?',
    options: ['Yes, if it is strong enough', 'No: sucking tops out at about ten metres', 'Only through wider pipes'],
    answer: 1,
    check: 'In “Water up a tree” set “Height of the tree” to 100 m and find the red ring near the ground, marked “what suction can lift”.',
    explain: 'A sucking pump can only lower the pressure to nothing, and the air outside then pushes water up about ten metres. The tree instead pulls on an unbroken thread, which can take far more.',
  },
  quiz: [
    {
      q: 'What lifts water to the top of a tall tree?',
      options: ['Pressure from the roots pushes it up', 'Evaporation at the leaves pulls it up', 'Tiny pumps along the trunk move it'],
      answer: 1,
      why: 'Water evaporating from the leaves pulls the thread up behind it. Water molecules hold together well enough to carry that pull.',
    },
    {
      q: 'Why does a seedling bend towards a window?',
      options: ['The lit side shrinks away from the light', 'The whole stem leans under its own weight', 'The shaded side grows longer than the lit side'],
      answer: 2,
      why: 'Auxin gathers on the shaded side, cells there stretch more, and the longer flank curves the stem towards the light.',
    },
    {
      q: 'Where does the yellow of an autumn leaf come from?',
      options: ['It was there all summer, hidden by the green', 'It is made fresh when the nights turn cold', 'It is the colour of the dead cell walls'],
      answer: 0,
      why: 'Carotenoids sit in the leaf all year. You only see them once the chlorophyll has been taken apart.',
    },
  ],
  sources: [
    { title: 'The limits to tree height (G. W. Koch, S. C. Sillett, G. M. Jennings, S. D. Davis, 2004)', url: 'https://doi.org/10.1038/nature02417' },
    { title: 'The theory of the rise of sap in trees: some historical and conceptual remarks (H. R. Brown, 2013)', url: 'https://arxiv.org/abs/1404.3066' },
    { title: 'The transpiration of water at negative pressures in a synthetic tree (T. D. Wheeler, A. D. Stroock, 2008)', url: 'https://doi.org/10.1038/nature07226' },
    { title: 'Plant Phototropic Growth (C. Fankhauser, J. M. Christie, 2015)', url: 'https://doi.org/10.1016/j.cub.2015.03.020' },
    { title: 'A Cellular Timetable of Autumn Senescence (J. Keskitalo et al., 2005)', url: 'https://doi.org/10.1104/pp.105.066845' },
  ],
};
