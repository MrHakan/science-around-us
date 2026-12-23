export default {
  id: 'skeleton',
  title: 'Bones and joints',
  field: 'biology',
  simple: [
    'Bones hold you up, protect soft organs and give muscles something to pull on.',
    'They are alive. Cells in them break down old bone and build new bone all the time, and more of it where you use it.',
    'Where two bones meet, smooth cartilage and a little fluid let them slide with almost no friction.',
  ],
  sections: [
    {
      title: 'A living building material',
      body: [
        '<p>A skeleton in a museum looks like dead stone. Yours is not. It has blood vessels, nerves and cells, and it bleeds and hurts when it breaks. In ten years most of it is replaced by new bone.</p>',
        '<p>Bone is a mixture of two things. Fibres of <span class="term" data-def="A tough, rope-like protein that gives skin, tendons and bone their hold.">collagen</span>, a tough protein, make it hard to tear. Tiny crystals of a calcium salt make it hard to squash. Take out the crystals with vinegar, and a chicken bone bends like rubber. Burn out the fibres, and it crumbles like chalk. Together they are both stiff and tough.</p>',
      ].join(''),
    },
    {
      title: 'Strong where it needs to be',
      body: [
        '<p>Roll one sheet of paper into a wide tube and another into a thin, tight stick: the tube takes far more bending. When something bends, one side is stretched and the other is squeezed, while the middle has almost nothing to do. Your long bones are therefore tubes, and their hollow is filled with <span class="term" data-def="Soft tissue inside bones; the red kind makes blood cells, the yellow kind stores fat.">marrow</span>.</p>',
        '<p>Near the joints the tube widens, and a web of thin struts fills it. This is <span class="term" data-def="The light, open web of fine struts inside the ends of bones.">spongy bone</span>. The struts run along the lines of force, like the bars of a crane.</p>',
        '<p>Nobody drew a plan for this. Cells in the bone feel how much it is strained. Where the strain is high they add bone, and where it is low they let it go. The racket arm of a tennis player has thicker bones than the other arm.</p>',
      ].join(''),
    },
    {
      title: 'How a break mends',
      body: [
        '<p>A broken bone first bleeds and forms a clot. Within weeks a soft lump, the <span class="term" data-def="The lump of new tissue that bridges a broken bone, soft at first and then hard.">callus</span>, bridges the gap. Over the next months it hardens. Then it is trimmed for a year or more until the old shape is back. The doctor’s part is to set the ends in line and hold them still.</p>',
      ].join(''),
    },
    {
      title: 'Where bones meet',
      body: [
        '<p>Shoulders and hips are balls in a socket and turn in every direction. Knees and fingers work like hinges. The first two bones of the neck turn on a peg when you shake your head. The plates of the skull are locked together and do not move at all.</p>',
        '<p>In a moving <span class="term" data-def="The place where two bones meet, usually able to move.">joint</span> the bones do not touch as long as it is healthy. Smooth cartilage covers their ends, and a slippery fluid lies between. Tough bands, the ligaments, keep the bones from sliding off. Cartilage has no blood vessels, and that is one reason why it hardly heals.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>How much a beam resists bending depends on its material and on the second moment of its area. For a tube this is <i>I</i> = π/4 · (<i>R</i>⁴ − <i>r</i>⁴), with the outer radius <i>R</i> and the inner radius <i>r</i>. The fourth power is the point: a rod twice as wide has four times the bone but is sixteen times as stiff. The same bit of bone counts four times as much when it lies twice as far out.</p>',
        '<p>Take the shaft of a thigh bone, 27 mm wide with a hollow of half that width. A solid rod with the same amount of bone would be only 23 mm wide. The tube is 1.7 times as stiff and breaks at 1.44 times the load. In the lab you can read this as 332 against 230 kilograms.</p>',
        '<p>The same law explains the thick callus. The soft new bone is weak, but because it sits far out it helps far more than its strength suggests.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1638 Galileo drew the bone of a giant next to a normal one and showed that a large animal needs thicker bones than a scaled-up small one. In 1866 the anatomist Hermann von Meyer showed his drawings of the struts in the hip to the engineer Karl Culmann. Culmann saw the lines of force that he calculated for cranes. In 1892 the surgeon Julius Wolff wrote that bone shapes itself to its load.</p>',
        '<p>Why knuckles crack has been studied since 1947. In 2015 a team pulled the fingers of a volunteer inside an MRI scanner and filmed the hollow as it opened.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The struts in the lab lie in one flat slice, while real ones form a net in space. Their growth follows a simple rule: thicker above a certain strain, thinner below it. Real bone needs changing loads, and hormones, age and food matter as well. The model runs through half a year in each second.</p>',
        '<p>The healing times are typical for the shin of a healthy adult. The strength is calculated from the size and hardness of the lump, not measured. Children heal faster, and small bones faster than large ones. The beams bend in a simple way and break at a fixed stress. In the knuckle the pull at which it cracks is an average, and the fluid film is drawn thicker than it is.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'You are about a centimetre taller in the morning, because the soft discs between the bones of your back fill with water at night.',
    'Babies have some 270 bones and adults 206, because many grow together.',
    'Birds have thin-walled, hollow bones, often braced with struts like the wing of an aeroplane.',
    'Bicycle frames are made of tubes for the same reason as your legs.',
  ],
  misconception: {
    wrong: 'Bones are dead, hard supports, like the beams of a house.',
    right: 'Bones are living tissue with blood and nerves. They mend breaks, grow thicker where they are loaded and lose material where they are not.',
  },
  relation: {
    formula: '<i>I</i> = π/4 · (<i>R</i>⁴ − <i>r</i>⁴)',
    meaning: 'Resistance to bending of a tube with outer radius R and inner radius r. Bone far from the middle counts most, so a hollow costs little.',
  },
  tryThis: [
    'Press “Watch it heal” and follow the point on the green curve through one year in about twenty seconds.',
    'Switch off “Held still by a cast” and move “Weeks after the break” to 20. The bridge stays soft and pale.',
    'Choose “Inside the hip” and turn on “Show push and pull”. Blue struts are squeezed, red ones are pulled.',
    'Set “Direction of the load” to 45° and wait. The green bars in the chart shift towards the dashed line.',
    'Choose “Tube or rod” and raise “Weight in the middle” slowly. Note the order in which the three beams give way.',
    'Choose “Knuckle” and press “Crack the knuckle” twice. The second time nothing cracks, until you press “Wait 20 minutes”.',
  ],
  predict: {
    question: 'A steel rod, a solid bone rod and a bone tube all have the same weight. Which one carries the most in the middle?',
    options: ['The steel rod, because steel is the strongest material', 'The solid bone rod, because it has no hollow', 'The bone tube, because its material sits far out'],
    answer: 2,
    check: 'Choose “Tube or rod” and raise “Weight in the middle” to 250 kilograms.',
    explain: 'Steel is stronger but also four times as heavy, so for the same weight the rod is thin and folds first. The tube has as much bone as the rod, only further out, and holds the most.',
  },
  quiz: [
    {
      q: 'An astronaut floats in space for six months. What happens to the bones of the hip?',
      options: ['They lose material, because nothing presses on them', 'They rest and grow stronger', 'They stay the same, because bone does not change in adults'],
      answer: 0,
      why: 'Bone is kept up where it is loaded. In space the legs carry nothing, so more bone is broken down than built. That is why astronauts train for about two hours a day.',
    },
    {
      q: 'What does a plaster cast do for a broken arm?',
      options: ['It presses the bone together until it sticks', 'It holds the ends still so new bone can bridge them', 'It gives calcium to the broken place'],
      answer: 1,
      why: 'The body does the mending. If the ends keep moving, the young tissue tears again and never hardens. The cast keeps the place quiet.',
    },
    {
      q: 'You crack a knuckle and try again at once. Nothing happens. Why?',
      options: ['The bones have slipped into a new position', 'The joint fluid has been used up', 'The gas from the first crack has not dissolved yet'],
      answer: 2,
      why: 'The hollow filled with gas is still there, so the bones can move apart without tearing the fluid. After about twenty minutes the gas is dissolved again.',
    },
  ],
  sources: [
    { title: 'Anatomy and Physiology 2e, section 6.3: Bone Structure', by: 'OpenStax', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/6-3-bone-structure' },
    { title: 'Biology 2e, ch. 38.3: Joints and Skeletal Movement', by: 'OpenStax', year: 2018, url: 'https://openstax.org/books/biology-2e/pages/38-3-joints-and-skeletal-movement' },
    { title: 'Biomechanics and Mechanobiology of Trabecular Bone: A Review', by: 'R. Oftadeh et al.', year: 2015, url: 'https://doi.org/10.1115/1.4029176' },
    { title: 'Fracture healing: mechanisms and interventions', by: 'T. A. Einhorn, L. C. Gerstenfeld', year: 2015, url: 'https://doi.org/10.1038/nrrheum.2014.164' },
    { title: 'Physiology, Bone', by: 'S. A. Kamel-ElSayed et al.', year: 2024, url: 'https://www.ncbi.nlm.nih.gov/books/NBK441968/' },
  ],
};
