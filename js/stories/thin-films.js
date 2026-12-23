export default [
  {
    slug: 'why-are-soap-bubbles-colourful',
    q: 'Why are soap bubbles so colourful?',
    path: ['thin-films', 'waves', 'soap'],
    answer: 'Soapy water has no colour. But light bounces off both sides of the thin film, and the two reflected waves meet. Depending on the thickness, some colours add up and others cancel, so a different mix is left at every spot. The colours flow because the water in the film is flowing.',
    steps: [
      { title: 'Colours from clear water', text: 'Blow a bubble and bands of pink, green and blue drift over it. The soapy water itself is as clear as in your glass. The colours must come from something else.', view: 'home', set: { mode: 'bubble', thick: 420 }, act: 'fresh', memos: [{ at: 'skin', title: 'A very thin skin', text: 'Under half a thousandth of a millimetre, more than a hundred times thinner than a hair.' }] },
      { title: 'Light bounces off twice', text: 'Look inside the film. A little light bounces off the front. A little more goes in, bounces off the back and comes out again. Two waves now travel to your eye, one behind the other.', view: 'film', set: { mode: 'film', thick: 575, hue: 'green' }, ease: 0, hold: 14, memos: [{ at: 'front', title: 'Bounce one', text: 'This wave is turned upside down.' }, { at: 'back', title: 'Bounce two', text: 'This wave has a longer way.' }] },
      { title: 'In step, they add up', text: 'This film has a thickness at which green light arrives in step: crest meets crest. The two waves make one strong green wave.', memos: [{ at: 'sum', title: 'Both together', text: 'Four times as bright as one reflection alone.' }] },
      { title: 'Out of step, they vanish', text: 'Make the film a little thinner. Now the crest of one green wave meets the trough of the other, and nothing is left. Green light is not sent back at all.', set: { thick: 460 }, ease: 5, hold: 13, memos: [{ at: 'sum', title: 'Almost nothing', text: 'This light is not lost. It goes through the film instead.' }] },
      { title: 'White without green is pink', text: 'Sunlight holds all colours. Where the film cancels green, the rest looks pink. A bit thicker or thinner and another colour is missing. So the bubble shows a map of its own thickness.', view: 'skin', set: { mode: 'bubble', thick: 420 }, act: 'fresh', ease: 0, hold: 13, memos: [{ at: 'band', title: 'One band, one thickness', text: 'Like a height line on a map.' }] },
      { title: 'The bands sink', text: 'Water runs down inside the film, so the top gets thinner and the bands slide down. You are watching the film drain.', view: 'home', set: { thick: 600 }, act: 'drain', ease: 0, hold: 11, memos: [{ at: 'under', title: 'Thick at the bottom', text: 'The water collects down here.' }] },
      { title: 'Black, and then it bursts', text: 'At last the top is far thinner than any wave of light. The two reflections are then almost exactly opposite, for every colour at once. The film turns black, and soon after it bursts.', view: 'crown', act: 'last', ease: 0, memos: [{ at: 'crown', title: 'Black film', text: 'Less than about 25 millionths of a millimetre thick.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 3, section 3.4: Interference in Thin Films', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/3-4-interference-in-thin-films' },
      { title: 'Coherence effects on the interference colors of soap films', by: 'N. S. Lalli, A. Giusti', year: 2023, url: 'https://doi.org/10.1063/5.0158178' },
      { title: 'Color and thickness of soap films', by: 'M. Carlà et al.', year: 2025, url: 'https://doi.org/10.1119/5.0275602' },
    ],
  },
  {
    slug: 'how-can-a-butterfly-be-blue-without-blue-dye',
    q: 'How can a butterfly be blue without any blue dye?',
    path: ['thin-films', 'light-color', 'evolution'],
    answer: 'The wings of a Morpho butterfly are covered in scales with tiny shelves of clear material, stacked about 200 millionths of a millimetre apart. Light reflected by one shelf after another is in step only if it is blue. The other colours cancel or are swallowed by a dark layer below.',
    steps: [
      { title: 'A flash of blue', text: 'The Morpho butterfly of Central and South America flashes bright blue with every beat of its wings. Yet there is no blue dye in it. Crush the scales of the wing finely and the blue is gone.', view: 'butterfly', set: { mode: 'butterfly', liquid: 'air', flap: true }, memos: [{ at: 'wing', title: 'Blue without dye', text: 'Tiny scales cover the wing like roof tiles.' }] },
      { title: 'The underside is plain brown', text: 'Below, the wing is brown, coloured by an ordinary dye. In flight the blue flashes on and off. This may help Morphos to spot each other from far away, and make them hard for a bird to follow.', view: 'low', memos: [{ at: 'border', title: 'Brown dye below', text: 'It looks the same from every side. The blue does not.' }] },
      { title: 'Zoom into one scale', text: 'Enlarge a scale fifty thousand times and you find ridges with shelves on both sides, like tiny fir trees. They are made of chitin, the clear stuff of insect shells.', view: 'shelf', set: { mode: 'ridges', hue: 'blue' }, ease: 0, hold: 13, memos: [{ at: 'ridge', title: 'A shelf', text: 'About a thousand times thinner than a hair.' }, { at: 'gap', title: 'Air in between', text: 'The spacing sets the colour.' }] },
      { title: 'Blue comes back in step', text: 'Every shelf sends back a little light. Light is slower inside the shelves, so its waves are shorter there. One whole blue wave then fits into the way down to the next shelf and back. So all the reflected waves line up and make one strong wave.', view: 'ridges', hold: 13, memos: [{ at: 'instep', title: 'Crests line up', text: 'The dots mark the crests. They rise together.' }] },
      { title: 'Red does not', text: 'A red wave is longer. From shelf to shelf the reflections fall out of step, and together they come to almost nothing. Most red light passes through and is swallowed by the dark layer below.', set: { hue: 'red' }, hold: 13, memos: [{ at: 'total', title: 'Hardly any red', text: 'Crests and troughs cancel.' }, { at: 'dark', title: 'Dark layer', text: 'It keeps the blue pure.' }] },
      { title: 'The test: wet the wing', text: 'Put a drop of alcohol on the wing. It fills the gaps, light travels more slowly there, and now green light is in step. The wing turns green, and blue again when it dries. No dye could do that.', view: 'butterfly', set: { mode: 'butterfly', liquid: 'alcohol', flap: false }, ease: 0, hold: 14, memos: [{ at: 'wing', title: 'Green while wet', text: 'Nothing was added but a clear liquid.' }] },
    ],
    sources: [
      { title: 'Coloration mechanisms and phylogeny of Morpho butterflies', by: 'M. A. Giraldo et al.', year: 2016, url: 'https://doi.org/10.1242/jeb.148726' },
      { title: 'Demonstration of higher colour response with ambient refractive index in Papilio blumei as compared to Morpho rhetenor', by: 'W. Wang et al.', year: 2014, url: 'https://doi.org/10.1038/srep05591' },
      { title: 'Theoretical and experimental analysis of the structural pattern responsible for the iridescence of Morpho butterflies', by: 'R. H. Siddique et al.', year: 2013, url: 'https://doi.org/10.1364/oe.21.014351' },
      { title: 'On the perception, production and function of blue colouration in animals', by: 'K. D. L. Umbers', year: 2012, url: 'https://doi.org/10.1111/jzo.12001' },
    ],
  },
];
