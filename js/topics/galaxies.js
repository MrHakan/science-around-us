export default {
  id: 'galaxies',
  title: 'Galaxies and dark matter',
  field: 'earth',
  simple: [
    'A galaxy is a huge island of stars, gas and dust. All of it circles a common centre, and gravity holds it together.',
    'The Sun is one of a few hundred billion stars in our own galaxy, the Milky Way. The pale band across a dark sky is that galaxy seen from inside.',
    'Stars at the edge move too fast for the matter we can see to hold them. Most of the pull comes from something unseen, called dark matter.',
  ],
  sections: [
    {
      title: 'An island of stars',
      body: [
        '<p>Go somewhere truly dark on a clear summer night and you can see a pale band across the sky. It looks like mist. A small telescope shows that it is made of stars, far too many and too faint to tell apart by eye.</p>',
        '<p>That band is our <span class="term" data-def="A huge collection of stars, gas, dust and dark matter held together by its own gravity.">galaxy</span>, the Milky Way, seen from the inside. It is a flat, round disc. When you look along the disc you see star behind star. When you look out of it, you see only a few.</p>',
        '<p>The disc is about 100,000 <span class="term" data-def="The distance light travels in one year: about 9.5 million million kilometres.">light years</span> across. Light itself needs that many years to cross it. The Sun sits about halfway from the centre to the edge, one star among a few hundred billion.</p>',
      ].join(''),
    },
    {
      title: 'Everything goes round',
      body: [
        '<p>Nothing in a galaxy stands still. The Sun moves around the centre at about 230 kilometres every second, and carries the planets along. That is fast enough to go around the Earth in three minutes.</p>',
        '<p>Even so, one lap takes about 230 million years. The last time the Sun was where it is now, the first dinosaurs were alive.</p>',
        '<p>The stars do not fall into the centre for the same reason that the Moon does not fall on Earth. They move sideways fast enough to keep missing it. This is an <span class="term" data-def="The path of an object that keeps falling towards another one but moves sideways fast enough to keep missing it.">orbit</span>. A faster star needs a stronger pull to hold it, so speeds tell us how strong the pull is, and the pull tells us how much matter is there.</p>',
      ].join(''),
    },
    {
      title: 'The stars at the edge are too fast',
      body: [
        '<p>Most of a galaxy’s light comes from its middle. If most of its matter were there too, stars far out would feel a weaker pull and would have to move more slowly. The planets do exactly that: Neptune crawls around the Sun at about a ninth of Mercury’s speed.</p>',
        '<p>Stars do not. In galaxy after galaxy, the outer stars and gas clouds move about as fast as those much closer in. The matter we can see is far too little to hold them.</p>',
        '<p>So something else must be pulling. We call it <span class="term" data-def="Matter that gives off no light and is known only by its gravity. Nobody knows yet what it is made of.">dark matter</span>. It seems to form a big round cloud, with the bright disc sitting in the middle of it. It gives off no light and blocks none, and nobody has caught a piece of it yet.</p>',
        '<p>Its pull shows up in other places as well. Clusters of galaxies hold together too tightly, and light bends more than it should on its way past them. All this evidence points to about five times as much dark matter as ordinary matter.</p>',
      ].join(''),
    },
    {
      title: 'Galaxies meet and merge',
      body: [
        '<p>Stars are tiny compared with the gaps between them. Galaxies are not. Andromeda, our nearest big neighbour, is only about 25 times the width of the Milky Way away. Over billions of years, many galaxies meet.</p>',
        '<p>When they do, the stars pass each other without touching. The shapes do not survive. Each galaxy pulls harder on the near side of the other than on its far side, and long tails of stars are flung out. After a few passes the two settle into one bigger galaxy.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Until the 1920s many astronomers thought the Milky Way was the whole universe. In 1923 Edwin Hubble found a star of known brightness in the Andromeda nebula. It was so faint that Andromeda had to lie far outside the Milky Way: a galaxy of its own.</p>',
        '<p>In 1933 Fritz Zwicky saw that the galaxies in the Coma cluster move too fast to stay together, and suggested unseen matter. Few took it seriously. In the 1970s Vera Rubin and Kent Ford measured how the stars and gas of Andromeda and other spiral galaxies turn. Radio astronomers followed the gas even farther out. The speeds refused to drop, and the missing matter became one of the big open questions of physics.</p>',
        '<p>Some physicists have tried another way out: perhaps gravity itself works differently when it is very weak. That idea describes single galaxies well, but it has trouble with clusters of galaxies and with the pattern in the oldest light. Most astronomers therefore think dark matter is real.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>Each dot stands for a great many stars. The dots feel the smooth pull of the whole galaxy but not of each other, so the model cannot make new spiral arms, and the arms it starts with wind up after a few turns. In a real galaxy the arms are kept alive by the gravity of the disc.</p>',
        '<p>The faint gas and the pink knots of star birth are only drawn: they do not press on each other, and no new stars form. When two galaxies meet in the lab, their centres follow a simplified law of friction, tuned so that they merge in a short time. The halo is drawn as a violet glow only to mark its place: real dark matter has no colour at all. The colours of the “Doppler shift” setting are exaggerated hundreds of times.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'On a dark night, the misty band across the sky is the Milky Way: the light of billions of stars in our own disc.',
    'Andromeda is the farthest thing most people can see without a telescope. Its light set out about 2.5 million years ago.',
    'Every star you can pick out by eye belongs to the Milky Way, and most are within a few thousand light years.',
    'Since the day you were born, the Sun has carried you billions of kilometres around the centre of the galaxy.',
  ],
  misconception: {
    wrong: 'Dark matter is dark gas, dust or burnt-out stars that telescopes have missed.',
    right: 'Dust and gas block light or glow in some colour, so we can measure them, and there is far too little. Burnt-out stars would bend the light of stars behind them and make them flare up. Astronomers have watched millions of stars for this, and it happens far too rarely. Dark matter shows itself only by its pull.',
  },
  relation: {
    formula: '<i>v</i>² = <i>G M</i>(<i>r</i>) / <i>r</i>',
    meaning: 'The speed v of a star on a circle of radius r tells how much mass M lies inside that circle (exactly so for a round cloud of matter). If v stays the same as r grows, M must keep growing too, even where there is hardly any light. G is the constant of gravity.',
  },
  tryThis: [
    'Press “Find the Sun”. A yellow marker shows the Sun’s distance from the centre and its lap around the galaxy.',
    'Switch “Dark matter” off and watch the rim: the disc spreads out, because visible matter alone cannot hold the fast stars.',
    'Set “Colour by” to “Doppler shift”. The half that comes towards you turns blue and the half that moves away turns red.',
    'Choose “Two that meet”. The galaxies pass through each other, throw out long tails, fall back and merge.',
  ],
  predict: {
    question: 'You switch the dark matter off and only the matter we can see is left. What happens to the galaxy?',
    options: [
      'Nothing, because dark matter is only a name',
      'Its outer stars drift away and the disc spreads out',
      'The stars fall into the centre one by one',
    ],
    answer: 1,
    check: 'Press “Start again”, switch “Dark matter” off and watch the outer stars for about ten seconds.',
    explain: 'The outer stars move at about 225 km/s, but the visible matter could only hold stars of about 145 km/s out there. Without the extra pull they swing outwards and the disc spreads.',
  },
  quiz: [
    {
      q: 'You see a pale, misty band across a very dark sky. What are you looking at?',
      options: [
        'A thin cloud lit from below by distant cities',
        'Dust left behind along the path of the Sun',
        'Our own galaxy, seen from the inside',
      ],
      answer: 2,
      why: 'We live inside a flat disc of stars. Looking along the disc, we see so many faint stars behind each other that they blur into a band.',
    },
    {
      q: 'Stars near the edge of a galaxy move as fast as stars farther in. Why does that surprise astronomers?',
      options: [
        'The visible matter pulls too weakly to hold them',
        'Stars near the edge are older and should be tired',
        'Nothing in space should move that fast',
      ],
      answer: 0,
      why: 'Fast stars need a strong pull to keep them on their path. The stars and gas we can see give far too little pull out there, so something unseen must add the rest.',
    },
    {
      q: 'Two galaxies, each with billions of stars, run into each other. How many stars crash together?',
      options: [
        'About half of them, mostly near the middle',
        'Almost none, because stars are so far apart',
        'Nearly all of them, in one great explosion',
      ],
      answer: 1,
      why: 'If the Sun were a grain of sand, the next star would be kilometres away. The stars slip past each other. It is the shapes of the galaxies that are torn and rebuilt.',
    },
  ],
  sources: [
    { title: 'Astronomy 2e, section 25.3: The Mass of the Galaxy', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/25-3-the-mass-of-the-galaxy' },
    { title: 'Rotation Curves of Spiral Galaxies', by: 'Y. Sofue, V. Rubin', year: 2001, url: 'https://arxiv.org/abs/astro-ph/0010594' },
    { title: 'The Circular Velocity Curve of the Milky Way from 5 to 25 kpc', by: 'A.-C. Eilers et al.', year: 2019, url: 'https://arxiv.org/abs/1810.09466' },
    { title: 'Review of Observational Evidence for Dark Matter in the Universe', by: 'K. Freese', year: 2009, url: 'https://arxiv.org/abs/0812.4005' },
    { title: 'Dark Matter', by: 'NASA Science', url: 'https://science.nasa.gov/dark-matter/' },
  ],
};
