export default {
  id: 'thin-films',
  title: 'Bubbles, butterflies and shimmering colours',
  field: 'physics',
  simple: [
    'Some things are colourful without any dye: soap bubbles, oil on a wet road, peacock feathers and blue butterflies.',
    'Light bounces off two surfaces that lie very close together. The two reflected waves add up for some colours and cancel for others.',
    'Which colours are left depends on the thickness and on where you stand. That is why such colours shimmer.',
  ],
  sections: [
    {
      title: 'Two ways to be colourful',
      body: [
        '<p>Most things get their colour from a <span class="term" data-def="A substance that swallows some colours of light and sends back the others, such as the red in a tomato.">dye or pigment</span>. The red of a tomato is a substance. It swallows the other colours and sends red back. Mash the tomato, and it is still red.</p>',
        '<p>A soap bubble is different. It is made of clear water with a little soap, yet it glows pink, green and blue. No part of it swallows any light. Its colour comes from its shape: from how thin it is. This is called <span class="term" data-def="Colour made by the tiny shape of a surface, not by a dye. It often changes with the viewing angle.">structural colour</span>.</p>',
        '<p>Tilting is a first test. A dye looks the same from every side. If the colour changes as you move your head, it is structural. That shimmer is called <span class="term" data-def="Colours that change when you tilt the object or move your head, as on a soap bubble or a beetle.">iridescence</span>. But not every structural colour shimmers. The blue of a jay’s feather is made by tiny air gaps, and it looks much the same from every side.</p>',
      ].join(''),
    },
    {
      title: 'When two waves meet',
      body: [
        '<p>Light is a wave, and each colour has its own <span class="term" data-def="The distance from one crest of a wave to the next. For visible light it is less than a thousandth of a millimetre.">wavelength</span>. Red waves are the longest that we see, violet waves the shortest. Even a red wave is about a hundred times shorter than a hair is thick.</p>',
        '<p>When light hits a thin film, a little bounces off the front. Some of the rest bounces off the back. So two waves leave the film, and the second has travelled a little further. If crest meets crest, the two waves add up and that colour looks bright. If crest meets trough, they cancel and the colour is missing.</p>',
        '<p>Adding up and cancelling is called <span class="term" data-def="What happens when waves overlap: they add up where crest meets crest and cancel where crest meets trough.">interference</span>. Water waves and sound do it too. For light you only see it when the two surfaces are extremely close, about as far apart as one or two waves are long.</p>',
      ].join(''),
    },
    {
      title: 'Reading a bubble like a map',
      body: [
        '<p>White sunlight holds all colours. A film of one thickness cancels green, and what is left looks pink. A slightly thicker film cancels red and looks blue-green. So every band of colour on a bubble marks one thickness, like a height line on a hiking map.</p>',
        '<p>Water in the bubble’s skin keeps sinking. The top gets thinner, and the bands slide down. At the end the top turns silvery and then black, because the film is far thinner than a wave of light. A black patch means that the bubble is about to burst.</p>',
        '<p>Oil on a wet road works in the same way. A drop of oil spreads into a film as thin as a bubble, and rings of colour show where it is thicker or thinner.</p>',
      ].join(''),
    },
    {
      title: 'Blue wings, clear shelves',
      body: [
        '<p>Few animals can make a blue dye. Many blue animals build their colour instead. The Morpho butterfly carries scales with rows of tiny shelves. The shelves are clear and about 200 millionths of a millimetre apart. At that distance, blue waves reflected by all the shelves arrive in step.</p>',
        '<p>One film reflects only a few hundredths of the light. A stack of eight or ten reflects most of the blue. A dark layer below swallows the other colours, so the blue looks deep and pure.</p>',
        '<p>Engineers use the same trick. Thin layers on glasses and camera lenses are chosen so that the two reflections cancel. The glass reflects less, and more light gets through. What little is left often looks faintly green or purple.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1660s Robert Hooke studied soap bubbles, thin flakes of mica and peacock feathers under his microscope. He saw that the colours came from thin transparent layers. Isaac Newton then measured the thickness of the air gap between two pieces of glass and found that each colour returned at regular steps of thickness. He did not think of light as a wave, so he could not say why.</p>',
        '<p>The answer came from Thomas Young. In a lecture in 1801 he explained the colours by two waves that add up or cancel, and used Newton’s own measurements to work out how long the waves of each colour are. It was one of the strongest arguments that light is a wave. The shelves on the Morpho’s scales became visible only with the electron microscope, in the 1940s.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>A soap film sends back at most about 8 % of the light. In “Soap bubble” the colours are shown some twelve times brighter, against a dark curtain and under an evenly white sky. The way the film flows is a simple pattern and not a simulation of the water. The thickness and the colour that belongs to it are calculated. Light that bounces off the far side of the bubble is left out.</p>',
        '<p>“Inside the film” shows one slanted ray of one pure colour. The two reflections are drawn as strong as the light that comes in, though each holds only about 2 % of it, and they are moved apart so that you can tell them from each other.</p>',
        '<p>“Butterfly” and “Shelves on the wing” treat the shelves as eight even layers. Real shelves are narrow and uneven. That spreads the light, so the wing looks blue from many directions and not only from one, unlike a bubble.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A drop of petrol on a puddle makes coloured rings, although petrol and water are both clear.',
    'Glasses with an anti-reflection coating show a faint green or purple glint.',
    'A peacock feather is brown when you crush it. Its blue and green come from tiny rods inside.',
    'The rainbow colours on overheated steel come from a thin film of rust-like oxide.',
  ],
  misconception: {
    wrong: 'A soap bubble or a blue butterfly must contain coloured dye.',
    right: 'The bubble is clear water, and the blue of the Morpho is made by clear shelves. The colour comes from light waves that add up or cancel.',
  },
  relation: {
    formula: '2 <i>n</i> <i>d</i> = (<i>m</i> + ½) <i>λ</i>',
    meaning: 'A soap film of thickness d looks brightest for the wavelength λ that fits this rule, seen straight on. n is 1.33 for water and m is 0, 1, 2 and so on. The ½ is there because the front reflection turns the wave upside down.',
  },
  tryThis: [
    'Slide “Thickness of the film” slowly from 0 to 1000. The bubble goes from black to silver, then through brown, blue, yellow and pink. After that, green and pink take turns and get paler.',
    'Press “Let it drain and burst”. The bands slide down, and the top turns black before the bubble bursts.',
    'Choose “Inside the film” and set the thickness to 460 with “Green”. The two green waves cancel. Now switch to “Blue”: they do not.',
    'Choose “Shelves on the wing” and compare “Blue” and “Red”. Only the blue crests line up.',
    'Choose “Butterfly” and put “Alcohol” between the shelves. The wing turns green.',
  ],
  predict: {
    question: 'The wing of a blue Morpho butterfly gets wet with clear alcohol, which fills the tiny gaps in its scales. What happens to its colour?',
    options: [
      'It stays blue',
      'It turns green',
      'The blue washes out into the alcohol',
    ],
    answer: 1,
    check: 'Choose “Butterfly” and switch “Between the shelves” from “Air” to “Alcohol”.',
    explain: 'There is no dye that could wash out. Light travels more slowly in alcohol than in air, so now the longer green waves fit between the shelves. When the alcohol dries, the blue comes back.',
  },
  quiz: [
    {
      q: 'You find a shiny blue feather. How could you test whether its blue comes from a dye?',
      options: [
        'Hold it under a warm lamp for a while',
        'Weigh it before and after washing',
        'Crush a bit of it and see whether the blue is lost',
      ],
      answer: 2,
      why: 'Crushing destroys the fine structure, and the blue goes with it. A dye would stay. Tilting alone is not enough: the blue of a jay’s feather is not a dye, yet it hardly changes with the angle.',
    },
    {
      q: 'The coloured bands on a soap bubble slowly slide downwards. What does that tell you?',
      options: [
        'The film is getting thinner from the top',
        'The dye in the soap is sinking down',
        'The bubble is getting warmer from the top',
      ],
      answer: 0,
      why: 'Each band marks one thickness. Water sinks in the film, so the top gets thinner and every thickness is found lower down than before. There is no dye in the soap that could sink.',
    },
    {
      q: 'Why does a thin film of oil on a puddle show colours, but a deep layer of oil does not?',
      options: [
        'Deep oil swallows all the colours of light',
        'Only surfaces a wave or two apart make clear colours',
        'Only thin oil can float on the water',
      ],
      answer: 1,
      why: 'In a thin film, few colours cancel and the rest shows. In a thick layer very many narrow bits of the spectrum cancel, spread over all colours, so the mix looks white again.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 3, section 3.4: Interference in Thin Films', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/3-4-interference-in-thin-films' },
    { title: 'Coherence effects on the interference colors of soap films', by: 'N. S. Lalli, A. Giusti', year: 2023, url: 'https://doi.org/10.1063/5.0158178' },
    { title: 'Coloration mechanisms and phylogeny of Morpho butterflies', by: 'M. A. Giraldo et al.', year: 2016, url: 'https://doi.org/10.1242/jeb.148726' },
    { title: 'Spatially modulated structural colour in bird feathers', by: 'A. J. Parnell et al.', year: 2015, url: 'https://doi.org/10.1038/srep18317' },
    { title: 'On the theory of light and colours (Bakerian Lecture)', by: 'T. Young', year: 1802, url: 'https://doi.org/10.1098/rstl.1802.0004' },
  ],
};
