export default {
  id: 'dyes',
  title: 'Dyes, pigments and bleach',
  field: 'chemistry',
  simple: [
    'A thing looks coloured when its molecules swallow part of the white light. You see the part that comes back.',
    'Molecules with a long row of alternating bonds swallow visible light. The longer the row, the redder the light they can swallow.',
    'Break such a row, and the colour is gone although the atoms are still there. That is how bleach works.',
  ],
  sections: [
    {
      title: 'Colour is what is left over',
      body: [
        '<p>White light is a mix of all colours. A white shirt sends all of them back to your eye. A carrot does not. It swallows violet, blue and some green. Your eye gets the rest and sees orange.</p>',
        '<p>So a colour tells you which light is missing. Things that swallow orange and red look blue, like jeans. Things that swallow violet look yellow. This is the opposite of a coloured lamp, which makes its own light.</p>',
        '<p>A substance that gives colour in this way is a <span class="term" data-def="A coloured substance that dissolves, at least for a while, and then holds on to cloth, hair or food.">dye</span> if it dissolves, and a <span class="term" data-def="A coloured powder that does not dissolve. It is stirred into paint, ink or plastic as tiny grains.">pigment</span> if it stays a powder. Food colour and hair colour are dyes. The colours in wall paint are pigments.</p>',
      ].join(''),
    },
    {
      title: 'Long rows of bonds',
      body: [
        '<p>Most molecules are colourless. Water, sugar and fat swallow no visible light, because their electrons are held too tightly. It takes the high energy of ultraviolet light to move them.</p>',
        '<p>In a dye some electrons have more room. The orange dye of the carrot, <span class="term" data-def="The orange dye of carrots, apricots and autumn leaves: a chain of 40 carbon atoms with eleven double bonds in a row.">beta-carotene</span>, is a chain of carbon atoms joined by single and double bonds in turn. Chemists call such a row <span class="term" data-def="Having single and double bonds in turn, so that some electrons are shared along the whole row.">conjugated</span>. Its electrons are shared by the whole row, a little like water in a long bathtub that sloshes slowly.</p>',
        '<p>The longer the row, the less energy is needed. Three double bonds in a row still need ultraviolet light, so the molecule has no colour. With seven it swallows violet and looks pale yellow. With eleven it swallows blue and looks orange or red. A plant makes its dyes in just this way: it starts with a colourless chain and adds double bonds step by step.</p>',
        '<p>The amount matters too. A little carotene makes butter yellow, a lot of it makes a carrot orange.</p>',
      ].join(''),
    },
    {
      title: 'How to get a dye into cloth',
      body: [
        '<p>A good dye for clothes must do two things that do not go together. In the dye bath it has to dissolve, so that it can swim into the cloth. In the washing machine it must not dissolve any more.</p>',
        '<p>Indigo, the blue of jeans, solves this with a trick. The blue form does not dissolve in water. If it takes up two extra electrons, it turns yellow and does dissolve. Cotton yarn soaks it up. As soon as the yarn is lifted into the air, oxygen takes the electrons back, and the blue form is trapped between the fibres.</p>',
        '<p>Yarn for jeans is dipped only for seconds, several times. So only its outside turns blue. Rubbing uncovers the white core. That is why old jeans show pale knees and edges.</p>',
      ].join(''),
    },
    {
      title: 'What bleach does',
      body: [
        '<p><span class="term" data-def="A substance that takes the colour out of others, mostly by pulling electrons away from them.">Bleach</span> is greedy for electrons. In the long row of a dye they are easy to get. The bleach takes them, and the chain breaks. The pieces have short rows, and these swallow only ultraviolet light. To your eye the stain is gone.</p>',
        '<p>Bleach also cuts dyes that you want to keep, and in time it weakens the cotton itself. Sunlight does something similar, only slowly. That is why curtains and posters fade.</p>',
        '<p><strong>Use bleach alone.</strong> Mixed with vinegar, limescale remover or an ammonia cleaner, chlorine bleach gives off poisonous gases.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>People have dyed cloth with indigo for about 6000 years. The oldest known pieces were found in Peru. For most of this time blue came from plants, and the dyers knew the vat by its smell, not by its chemistry.</p>',
        '<p>In 1856 William Henry Perkin, 18 years old, tried to make a medicine against malaria and got a black sludge. Alcohol drew a purple dye out of it. It became mauve, the first dye from a factory. Chemists now wanted to know how dyes are built. Adolf von Baeyer worked on indigo for almost twenty years and wrote down its structure in 1883. In 1897 the first factory indigo came on the market, and within twenty years most of the indigo fields of India were gone.</p>',
        '<p>Why long rows of bonds have colour was explained only with quantum physics. In the 1940s Hans Kuhn treated the shared electrons like waves in a box. The longer the box, the closer together its energy steps lie.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Light comes in portions of energy <i>E</i> = <i>hc</i>/<i>λ</i>. For blue light of 450 nanometres that is 2.76 electronvolts, for ultraviolet light of 286 nanometres 4.34. A molecule swallows a portion if it fits the gap between two of its energy steps.</p>',
        '<p>For simple chains the measured values are: ethene with one double bond 171 nanometres, butadiene with two 217, hexatriene with three 258. The carotenes in the lab, dissolved in hexane, follow the same line: 286 for three double bonds (their side groups add a little), then 348, 400, 440 and 470 for eleven. In beta-carotene the outer two double bonds sit in rings that are twisted out of line, so it swallows at 450.</p>',
        '<p>The colour of the carrot, the yarn and the cloth comes from the law of Kubelka and Munk. With <i>k</i> for swallowing divided by scattering, the share of light that comes back is 1 + <i>k</i> − √(<i>k</i>² + 2<i>k</i>). For <i>k</i> = 0.1 that is 64 per cent, for <i>k</i> = 8 only 6.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>A light wave is about 150 times longer than the carotene molecule. The lab draws the waves far too small, but in the right proportion to each other. In the carrot the dye sits in tiny crystals, which moves its colour towards red; the lab shifts the curve by a fixed 7 per cent for this. A real carrot also holds alpha-carotene.</p>',
        '<p>A real vat needs something alkaline, and the yarn stays yellow for only a minute or so. The amount of dye after each dip is a typical value. How fast jeans fade depends on the cloth and on you. Bleach cuts a dye at several places, not only in the middle, and how long it takes depends on its strength and temperature: the half-lives in the lab, 1.2 minutes for chlorine bleach and 9 for oxygen bleach, are examples.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A plastic box turns orange after tomato soup: the red dye likes the plastic more than water.',
    'Flamingos are pink because of carotenes in the small animals and algae they eat.',
    'New jeans rub off blue on a white sofa. Their dye sits on the outside and is only wedged in.',
    'Autumn leaves turn yellow when the green dye breaks down and the carotenes that were there all along show up.',
    'Your body cuts beta-carotene in half to make vitamin A, which your eyes need to see.',
  ],
  misconception: {
    wrong: 'Bleach washes the colour out of the cloth.',
    right: 'It breaks the dye molecules on the spot. The pieces are colourless, but at first most of them are still in the cloth.',
  },
  relation: {
    formula: '<i>E</i> = <i>hc</i> / <i>λ</i>',
    meaning: 'The energy of a portion of light is large when its wavelength λ is short. A dye swallows light whose energy fits the step its electrons can make. A longer row of alternating bonds means a smaller step and a longer wavelength.',
  },
  tryThis: [
    'In “Carrot”, drag “Double bonds in a row” down to 3. The cloud of shared electrons shrinks, the curve moves into the ultraviolet, and the carrot turns white.',
    'Set it back to 11 and switch off “Ends closed into rings”. The curve moves a little to the right, and the orange carrot turns red like a tomato.',
    'Drag “Dye in the carrot” to 5. The same molecule now gives only a pale colour.',
    'In “Indigo vat”, switch off “Oxygen in the air” and press “Dip the yarn”. It comes out yellow and stays yellow until you let the oxygen back in.',
    'In “Bleach a stain”, choose “Oxygen bleach” and press “Bleach it”. Count how many minutes it needs, then compare with chlorine bleach.',
  ],
  predict: {
    question: 'You bleach a red tomato stain until the T-shirt is white. What has happened to the red dye?',
    options: ['It was washed out of the cotton', 'Its molecules were cut into colourless pieces', 'It was covered with something white'],
    answer: 1,
    check: 'Choose “Bleach a stain”, press “Bleach it” and watch the chains in the magnifying glass.',
    explain: 'Each chain is cut in the middle. The pieces swallow only ultraviolet light, so you cannot see them. They are still on the fibres until you rinse.',
  },
  quiz: [
    {
      q: 'A blue T-shirt lies in the sun. What does its dye do with the light?',
      options: ['It swallows blue and sends back the other colours', 'It turns white light into blue light', 'It swallows orange and red and sends back blue'],
      answer: 2,
      why: 'You see what is left over. A blue dye takes orange and red out of the white light. It does not make any light itself.',
    },
    {
      q: 'A dye bath is yellow, and the yarn comes out yellow. In the air it turns blue. Why?',
      options: ['Oxygen changes the dye into its blue form', 'The yellow water drips off the blue dye', 'The dye gets darker because it dries'],
      answer: 0,
      why: 'Indigo dissolves only in its yellow form, which carries extra electrons. Oxygen from the air takes them away, and the blue form comes back.',
    },
    {
      q: 'Which change turns a coloured molecule into a colourless one?',
      options: ['Dissolving it in a lot of water', 'Cutting its long row of alternating bonds', 'Adding more double bonds to its row'],
      answer: 1,
      why: 'Short rows swallow only ultraviolet light. More water makes the colour paler, but each molecule keeps it. More double bonds move the colour towards red.',
    },
  ],
  sources: [
    { title: 'Organic Chemistry, section 14.9: Conjugation, Color, and the Chemistry of Vision', by: 'OpenStax', url: 'https://openstax.org/books/organic-chemistry/pages/14-9-conjugation-color-and-the-chemistry-of-vision' },
    { title: 'Organic Chemistry, section 14.8: Interpreting Ultraviolet Spectra: The Effect of Conjugation', by: 'OpenStax', url: 'https://openstax.org/books/organic-chemistry/pages/14-8-interpreting-ultraviolet-spectra-the-effect-of-conjugation' },
    { title: 'Indigo Ring Dyeing of Cotton Warp Yarns for Denim Fabric', by: 'M. G. Uddin', year: 2014, url: 'https://doi.org/10.13189/cme.2014.020701' },
    { title: 'Early pre-Hispanic use of indigo blue in Peru', by: 'J. C. Splitstoser et al.', year: 2016, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5023320/' },
    { title: 'Potent antioxidative activity of lycopene: A potential role in scavenging hypochlorous acid', by: 'S. Pennathur et al.', year: 2010, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3416054/' },
  ],
};
