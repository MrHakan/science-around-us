export default {
  id: 'surface-tension',
  title: 'Drops, bubbles and surface tension',
  field: 'physics',
  simple: [
    'Water molecules attract each other. At the surface this pull makes water behave as if it had a thin, stretched skin.',
    'The skin always shrinks as far as it can. That is why small drops and soap bubbles are round.',
    'For small things the skin is stronger than their weight. It carries insects, clumps cereal and lifts water into paper.',
  ],
  sections: [
    {
      title: 'Where the skin comes from',
      body: [
        '<p>Fill a glass of water to the brim and add a few more drops, one at a time. The water rises above the edge and still does not run over. Something is holding it in.</p>',
        '<p>Every water molecule pulls on its neighbours. Deep inside the glass it has neighbours all around, so the pulls cancel. At the surface there are none above it. The molecules there are pulled sideways and inwards. To make the surface bigger, you have to bring more molecules up against this pull, and that costs energy.</p>',
        '<p>We call this <span class="term" data-def="The pull along the surface of a liquid that makes it shrink to the smallest possible area.">surface tension</span>. It is not a real skin of a different material. It is ordinary water, and the molecules in it change all the time. But it behaves like a stretched rubber sheet.</p>',
      ].join(''),
    },
    {
      title: 'Why small things look round',
      body: [
        '<p>A surface that wants to be small makes round shapes, because a ball has the least surface for its volume. Mist, dew and drops of mercury are little balls. In a space station even a litre of water floats about as a wobbling ball.</p>',
        '<p>On Earth, gravity spoils this for bigger drops. A drop wider than a few millimetres sags and becomes flat, like a puddle. Falling raindrops are not shaped like tears either. Small ones are round, and big ones look like a bun, flat underneath, because the air pushes against them.</p>',
      ].join(''),
    },
    {
      title: 'Wet or dry',
      body: [
        '<p>Water can also cling to other things. On clean glass it spreads out, because the glass attracts it strongly. We say it <span class="term" data-def="A liquid wets a surface when it spreads out on it instead of forming beads.">wets</span> the glass. On wax, on a duck’s feather or on a lotus leaf it forms beads and rolls off.</p>',
        '<p>If water wets a narrow tube, it climbs up inside. The narrower the tube, the higher it goes. This is <span class="term" data-def="The climbing of a liquid in narrow tubes or gaps, caused by surface tension and by its grip on the walls.">capillary action</span>. It draws water into a paper towel and wax into a candle wick, and it helps plants to keep the threads of water in their stems from tearing.</p>',
      ].join(''),
    },
    {
      title: 'A force for the small',
      body: [
        '<p>Surface tension is weak. Along an edge one metre long it pulls with only 0.07 newtons, about the weight of two sugar cubes. For you it hardly matters. You come out of the bath with about half a litre of water on your skin and barely notice.</p>',
        '<p>For a wet fly this is a disaster. The film of water on it weighs more than the fly itself. When things get smaller, their weight shrinks much faster than their edges. Below a few millimetres, the skin of water rules.</p>',
        '<p>Soap weakens it. Soap molecules crowd into the surface and take the place of water molecules there. The tension falls to less than half, and water gets into fibres and corners that it could not reach before.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Sailors have known for a very long time that a little oil calms small waves. In 1774 Benjamin Franklin reported how he had poured a teaspoonful of oil on a pond in London, and how it spread over half an acre. Today we can work out what he saw: the film of oil was then about one molecule thick.</p>',
        '<p>In the 1880s Agnes Pockels, a young German woman without a university place, began to study dirty dishwater at her kitchen sink. She built a small trough with a movable strip of tin and measured how grease changes the tension of water. In 1891 the physicist Lord Rayleigh had her letter printed in the journal Nature. Her trough is the ancestor of instruments that laboratories still use.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The dents of the water strider are drawn much deeper and wider than they are, or you would not see them. The lab compares weight with the greatest pull of the surface along four feet. It assumes that a bigger insect keeps exactly the same shape and that soap wets the feet completely.</p>',
        '<p>The drop has 216 simple balls that attract each other. Real water molecules are not balls, and they hold together by hydrogen bonds. The wobble of the soap bubble is slowed down, and a real one also loses water and bursts.</p>',
        '<p>In the bowl of milk the pink tint for raised milk and the blue tint for dents are only there to help you see them. The pull between the rings reaches about twice as far as in reality, to save you waiting. The rule for the teapot is a simple balance between the grip of the edge and the speed of the tea. The strength of the grip was adjusted so that an ordinary rounded spout lets go at about 25 centimetres a second.</p>',
      ].join(''),
    },
    {
      title: 'How deep, how high', deeper: true,
      body: [
        '<p>Two numbers set the scale: the surface tension of water, γ = 0.072 newtons per metre, and its weight per volume, ρg = 9800 newtons per cubic metre. Together they give a length, √(γ/ρg) ≈ 2.7 millimetres. Things smaller than this are ruled by surface tension, bigger ones by gravity. Every dent and every little hill on water fades away over this distance.</p>',
        '<p>A foot of length <i>L</i> that lies on the water is held up by at most 2γ<i>L</i>, a pull along both sides. For four feet of 8 millimetres each that makes 0.0046 newtons. The strider weighs only 0.0001 newtons.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The hairs of a wet paintbrush stick together. Under water they spread out again, because there is no surface to pull on them.',
    'A tent keeps out rain because water does not squeeze through its tiny gaps. Touch it from inside and it may begin to drip there.',
    'Raindrops on a window sit still until they are heavy enough to tear themselves loose.',
    'A steel paper clip floats on water if you lay it down gently.',
  ],
  misconception: {
    wrong: 'A water strider floats because it is lighter than water, like a boat or a cork.',
    right: 'It does not float at all. It stands on the bent surface and stays dry. With soap in the water the same insect would sink.',
  },
  relation: {
    formula: 'Δ<i>p</i> = 4<i>γ</i> / <i>r</i>',
    meaning: 'The air in a soap bubble is under slightly higher pressure than the air outside. The smaller its radius r, the higher the pressure. γ is the surface tension of the soapy water. The film has two surfaces, hence the 4.',
  },
  tryThis: [
    'In “Water strider”, move “Length of the insect” up slowly. At about 7 cm the weight overtakes what the skin can carry.',
    'Switch on “Soap in the water” with the smallest insect. It sinks, although it weighs only 10 mg.',
    'In “Drop”, switch on “Cut the drop open”. Blue molecules have neighbours all around, yellow ones sit at the surface.',
    'In “Cereal in milk”, switch on “Keep the milk flat (impossible)” and press “Start again”. The rings no longer gather.',
    'In “Teapot”, find the speed at which the tea lets go. Then switch on “Sharp edge” and look again.',
  ],
  predict: {
    question: 'Tea dribbles down the outside of the spout when you pour slowly. What helps most, if you cannot change the pot?',
    options: [
      'Pour even more slowly',
      'Pour faster',
      'Hold the cup lower',
    ],
    answer: 1,
    check: 'Choose “Teapot” and move “Speed of the tea” from 17 up to 40 cm/s.',
    explain: 'The grip of the edge can only turn slow tea round the corner. Fast tea shoots past before the edge can bend it. With the rounded spout this happens above about 25 cm/s.',
  },
  quiz: [
    {
      q: 'Why is a small drop of water round?',
      options: [
        'The air presses it into shape from all sides',
        'Its surface shrinks to the smallest possible size',
        'Water molecules are round themselves',
      ],
      answer: 1,
      why: 'Molecules at the surface are pulled inwards by their neighbours, so the surface shrinks. The shape with the least surface for its volume is a ball.',
    },
    {
      q: 'What does soap do to the skin of water?',
      options: [
        'It makes the skin thicker and stronger',
        'It turns the surface into a solid film',
        'It weakens the pull between the molecules at the surface',
      ],
      answer: 2,
      why: 'Soap molecules push in between the water molecules at the surface. The surface tension falls to less than half, and water can wet things that it ran off before.',
    },
    {
      q: 'A giant water strider is ten times as long as a normal one, with the same shape. What happens on a pond?',
      options: [
        'It sinks: its weight has grown far more than its feet',
        'It stands better: its feet are ten times as long',
        'Nothing changes: weight and feet have grown equally',
      ],
      answer: 0,
      why: 'Ten times as long means a thousand times the weight, but only ten times the length of the feet. The surface can carry ten times more, and that is not enough.',
    },
  ],
  sources: [
    { title: 'College Physics 2e, section 11.8 — Cohesion and Adhesion in Liquids: Surface Tension and Capillary Action', url: 'https://openstax.org/books/college-physics-2e/pages/11-8-cohesion-and-adhesion-in-liquids-surface-tension-and-capillary-action' },
    { title: 'Chemistry 2e, section 10.2 — Properties of Liquids', url: 'https://openstax.org/books/chemistry-2e/pages/10-2-properties-of-liquids' },
    { title: 'The ‘Cheerios effect’ (Vella and Mahadevan, 2005)', url: 'https://arxiv.org/abs/cond-mat/0411688' },
    { title: 'Beating the teapot effect (Duez and colleagues, 2009)', url: 'https://arxiv.org/abs/0910.3306' },
  ],
};
