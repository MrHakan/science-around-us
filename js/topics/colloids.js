export default {
  id: 'colloids',
  title: 'Milk, mayonnaise and fog',
  field: 'chemistry',
  simple: [
    'Milk, mayonnaise and fog are mixtures of tiny droplets in something else. You cannot see the droplets, and they do not settle.',
    'The droplets are big enough to throw light in all directions. That is why so many of these mixtures look white or cloudy.',
    'Droplets of oil like to flow together. A thin coat of the right molecules keeps them apart for months.',
  ],
  sections: [
    {
      title: 'Between dissolved and lumpy',
      body: [
        '<p>Stir sugar into water, and it falls apart into single molecules. The water stays clear for ever. Stir in sand, and you see grains that soon sink to the bottom. Between the two lies a third kind of mixture. Its pieces are far larger than a molecule and far smaller than a grain of sand.</p>',
        '<p>Such a mixture is called a <span class="term" data-def="A mixture in which tiny droplets, bubbles or grains, too small to see, float in another material without settling.">colloid</span>. Its droplets are so light that the constant pushing of the water molecules keeps them floating. A thousand of them side by side would be about as wide as a pinhead or less.</p>',
        '<p>Many things in the kitchen are colloids. Milk and mayonnaise are droplets in a liquid, which is called an <span class="term" data-def="Tiny droplets of one liquid in another one with which it does not mix, such as oil in water.">emulsion</span>. Whipped cream is gas in a liquid, jelly is water in a net of protein. Fog is water in air, and smoke is soot in air.</p>',
      ].join(''),
    },
    {
      title: 'You can see the light beam',
      body: [
        '<p>Shine a torch through a glass of salt water, and you see no beam. Add a drop of milk, and the beam glows. The droplets throw some of the light sideways into your eyes. This is called <span class="term" data-def="The way small pieces throw light in all directions, so that it no longer goes straight on.">scattering</span>. You know it from headlights in fog and from sunbeams in a dusty room.</p>',
        '<p>How a droplet scatters depends on its size. Droplets larger than a wave of light scatter all colours alike. So fog, clouds and whole milk are white. Very small pieces scatter blue more than red. So skimmed milk has a touch of blue, and thin smoke from a stick of incense does too.</p>',
      ].join(''),
    },
    {
      title: 'Keeping droplets apart',
      body: [
        '<p>Oil and water do not mix. If two oil droplets meet, they join. After a while there is one layer of oil and one of water. To prevent this, you need an <span class="term" data-def="A substance that settles on the surface of droplets and stops them from flowing together, such as lecithin or soap.">emulsifier</span>. One end of its molecules likes water, the other likes oil. So they settle exactly where oil and water meet.</p>',
        '<p>In egg yolk this is lecithin, together with proteins. In milk it is a skin of proteins and lecithin around every fat droplet. Mustard helps too. Soap works in the same way, but nobody would want it in a salad.</p>',
      ].join(''),
    },
    {
      title: 'When a colloid breaks',
      body: [
        '<p>Colloids do not last for ever. Fresh milk from the cow forms cream on top overnight, because its largest fat droplets slowly rise. Dairies press the milk through fine nozzles. The droplets become so small that they stay where they are.</p>',
        '<p>Shaking cream breaks the skin of the droplets, and they clump together to butter. Acid makes the proteins of milk stick to each other: that is how yoghurt and cheese begin. Waterworks do the same on purpose. They make fine mud clump together, so that it sinks.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Oil that is broken into droplets gets an enormous surface. A ball of diameter <i>d</i> has the surface π<i>d</i>² and the volume π<i>d</i>³/6. So one litre of oil in droplets of diameter <i>d</i> has the total surface 6/<i>d</i> times one litre. For droplets of 6 thousandths of a millimetre this makes 1,000 square metres. All of it must be coated, and one egg yolk can do that.</p>',
        '<p>Balls of one size that are poured into a box fill about 64 percent of the space. With more oil than that, the droplets are squashed. The stiffness then grows like (σ/<i>r</i>) φ (φ − 0.64). Here φ is the share of oil, <i>r</i> the radius of the droplets and σ the tension of their surface.</p>',
        '<p>In fog, the sight is about 3.9 divided by the total shadow area of the droplets in each cubic metre, counted twice. With the same amount of water, droplets of half the size block twice as much light.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1857 Michael Faraday made red gold. It was water with grains of gold much smaller than a wave of light. He noticed that a beam of light becomes visible in it. John Tyndall studied this more closely in the 1860s, and the effect is named after him. Thomas Graham gave colloids their name in 1861, from the Greek word for glue.</p>',
        '<p>Lord Rayleigh explained in 1871 why very small pieces scatter blue light best. In 1908 Gustav Mie worked out the exact solution for balls of any size, because he wanted to understand the colours of gold in water. The lab uses his formulas. In 1995 physicists measured how stiff emulsions become when their droplets are crowded, and found the rule that is behind the mayonnaise here.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Light in milk” uses one droplet size for each kind of milk. In real milk they range from one ten-thousandth to one hundredth of a millimetre. The colours are calculated for one red, one green and one blue. The brightness of the beam is squeezed, much as your eye does it, so that faint beams can be seen.</p>',
        '<p>“Mayonnaise” shows one layer of droplets, and the pins of the coat are far too large. Real yolk forms a coat of proteins and small granules as well as lecithin. The stiffness rule holds for droplets of one size. In the kitchen salt, mustard and temperature matter too.</p>',
        '<p>“Fog” assumes that all droplets have the same size and that the fog is equally thick everywhere. The small floating dots near you are only a hint. Real fog has hundreds of droplets in every thimble of air.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Body lotion, hand cream and most sunscreens are emulsions. That is why they look white.',
    'Butter is the reverse of milk: small droplets of water in fat.',
    'If mayonnaise curdles, start again with a fresh yolk and beat the broken mix into it drop by drop.',
    'High beams make fog worse, because the droplets throw the light back at you. Low beams shine below most of them.',
  ],
  misconception: {
    wrong: 'Milk is white because it contains something white, like a dye.',
    right: 'All its parts are clear or slightly yellow. It is white because countless small droplets send light of every colour back to you.',
  },
  relation: {
    formula: '<i>I</i> = <i>I</i><sub>0</sub> e<sup>−μ<i>x</i></sup>',
    meaning: 'A beam loses the same share of its light in every centimetre. I₀ is its strength at the start and x the way it has gone. μ tells how much is scattered: almost 0 for sugar water, several hundred per centimetre for whole milk.',
  },
  tryThis: [
    'Choose Sugar and pull “How much of it” all the way to the right. The water stays clear, and the beam stays invisible.',
    'Choose Whole milk and raise the amount slowly from 0.01 percent. First a beam appears, then the whole tank glows, and in the end it is white.',
    'Choose Skimmed milk at 1 percent and look at the card. The light that gets through is orange.',
    'Choose “Mayonnaise” and move “Oil in the mix” from 50 to 80. Below 64 percent the spoonful spreads out, above it stands up.',
    'Choose “Fog” and make the droplets smaller, without changing the water. You see less far, although there is no more water in the air.',
  ],
  predict: {
    question: 'Mayonnaise is about three quarters oil. You beat in even more oil. What happens to it?',
    options: ['It gets runnier, because oil is runny', 'It gets stiffer', 'It stays as it is'],
    answer: 1,
    check: 'Choose “Mayonnaise”, raise “Oil in the mix” and watch the spoonful on the plate.',
    explain: 'With more oil the droplets have less room. They press against each other, and none can move without pushing its neighbours. So a mix of two runny liquids becomes stiff.',
  },
  quiz: [
    {
      q: 'You shine a laser pointer through two glasses. In one you see a red line, in the other nothing. What do you know?',
      options: ['The glass without a line holds pure water', 'The glass with the line holds tiny floating pieces', 'The glass with the line holds red dye'],
      answer: 1,
      why: 'The line shows that something scatters the light. The other glass need not be pure water. It could hold salt or sugar, whose pieces are too small to scatter much.',
    },
    {
      q: 'Why is homogenised milk from the shop a little whiter than milk straight from the cow?',
      options: ['Its fat droplets are smaller, so they scatter more', 'The dairy adds a white colour to it', 'The cream has been taken out completely'],
      answer: 0,
      why: 'The dairy breaks the fat into many smaller droplets. The same amount of fat then scatters more light. Nothing white has been added.',
    },
    {
      q: 'What does the egg yolk do in mayonnaise?',
      options: ['It thickens the vinegar like flour', 'It binds the oil chemically to the water', 'It coats the oil droplets, so they stay apart'],
      answer: 2,
      why: 'Lecithin and proteins settle on the surface of every droplet. Oil and water themselves do not change and could be separated again.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 11.5: Colloids', by: 'OpenStax', year: 2019, url: 'https://openstax.org/books/chemistry-2e/pages/11-5-colloids' },
    { title: 'Dependency of the optical scattering properties of human milk on casein content and common sample preparation methods', by: 'C. Veenstra et al.', year: 2020, url: 'https://doi.org/10.1117/1.JBO.25.4.045001' },
    { title: 'Elasticity of Compressed Emulsions', by: 'T. G. Mason et al.', year: 1995, url: 'https://doi.org/10.1103/PhysRevLett.75.2051' },
    { title: 'Microphysics and Optical Attenuation in Fog: Observations from Two Coastal Sites', by: 'S. Wang et al.', year: 2021, url: 'https://doi.org/10.1007/s10546-021-00675-5' },
  ],
};
