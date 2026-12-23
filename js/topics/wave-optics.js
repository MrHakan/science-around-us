export default {
  id: 'wave-optics',
  title: 'Light is a wave: diffraction and polarisation',
  field: 'physics',
  simple: [
    'Light spreads out behind a very narrow gap, just as water waves do behind a gap in a harbour wall.',
    'Where two light waves meet in step it gets brighter. Where they meet out of step it gets dark.',
    'Light swings sideways as it travels. Some sunglasses let only one direction of swing pass and so remove glare.',
  ],
  sections: [
    {
      title: 'Light that goes round corners',
      body: [
        '<p>Shadows have sharp edges, so light seems to run straight. But send it through a slit thinner than a hair, and something odd happens. The narrower the slit, the wider the patch of light behind it. This spreading behind narrow gaps is called <span class="term" data-def="The spreading of a wave behind a narrow gap or an edge.">diffraction</span>.</p>',
        '<p>Every wave does it. Water waves fan out behind a harbour entrance. Sound comes through an open door and fills the next room. It happens strongly when the gap is about as wide as the wave is long. Sound waves are as long as a door is wide. Light waves are only about half a thousandth of a millimetre long. That is why we hardly ever notice them bend.</p>',
      ].join(''),
    },
    {
      title: 'Light plus light can make darkness',
      body: [
        '<p>Open two narrow slits side by side. Behind them, two waves overlap. In some places crest meets crest, and the light is strong. In others crest meets trough, and nothing is left. A screen shows bright and dark stripes. Such adding and cancelling is called <span class="term" data-def="The adding or cancelling of waves that meet.">interference</span>.</p>',
        '<p>Where the stripes lie depends on the length of the wave, its <span class="term" data-def="The distance from one crest of a wave to the next; for visible light it decides the colour.">wavelength</span>, and for light that means its colour. Red waves are longer than blue ones, so red stripes lie further apart. With hundreds of slits instead of two, each colour leaves in its own sharp direction. The rows of pits on a CD work this way. So do the instruments with which astronomers take starlight apart.</p>',
      ].join(''),
    },
    {
      title: 'The direction of the swing',
      body: [
        '<p>Shake a rope up and down, and an upright wave runs along it. Shake it from side to side, and the wave lies level. Light has the same freedom. In sunlight and lamplight all directions are mixed. Light with only one direction is called <span class="term" data-def="Light in which all waves swing in one direction across their path.">polarised</span>.</p>',
        '<p>Water, wet roads and other level surfaces throw back mostly the level part. That is the glare that blinds you. A polarising filter lets only upright swings pass, so it takes the glare away and leaves the rest. Bees and ants can see the direction of the swing with the naked eye. The blue sky is partly polarised, and they use it as a compass.</p>',
      ].join(''),
    },
    {
      title: 'One portion at a time',
      body: [
        '<p>Light comes in portions, called <span class="term" data-def="The smallest portion of light of one colour; it is always taken in as a whole.">photons</span>. Turn a lamp down until only one photon at a time passes the two slits. Each one makes a single dot on the screen. But the dots gather in stripes, as if every photon knew about both slits.</p>',
        '<p>Find out which slit each photon takes, and the stripes disappear. The mathematics describes this exactly. What really happens on the way is a question on which physicists still disagree.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Two slits or a grating with the distance <i>d</i> are bright in the directions with <i>d</i> · sin <i>α</i> = <i>m</i> · <i>λ</i>, where <i>λ</i> is the wavelength and <i>m</i> = 0, 1, 2 … For a CD, <i>d</i> = 1,600 nanometres. Green light of 530 nanometres leaves at sin <i>α</i> = 530 / 1,600 = 0.33, which is 19 degrees.</p>',
        '<p>A single slit of the width <i>a</i> is dark at sin <i>α</i> = <i>λ</i> / <i>a</i>. The narrower the slit, the wider the light spreads.</p>',
        '<p>Glare: at the angle with tan <i>α</i> = <i>n</i>, water (<i>n</i> = 1.33) throws back no upright swings at all. That is at 53 degrees from the upright, called Brewster’s angle. A filter turned by the angle <i>φ</i> lets the share cos² <i>φ</i> of polarised light pass.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Isaac Newton thought that light was a stream of particles, Christiaan Huygens held it for a wave. In 1803 Thomas Young split a thin sunbeam with a card and saw coloured stripes. In 1818 Augustin Fresnel sent a wave theory of light to a competition in Paris. Siméon Poisson, one of the judges, objected: then there would have to be a bright spot in the middle of the shadow of a round disc. François Arago looked, and the spot was there.</p>',
        '<p>In 1808 Étienne-Louis Malus looked through a crystal at the evening sun in a window of the Luxembourg Palace in Paris and discovered that reflected light is polarised. In 1909 Geoffrey Taylor photographed stripes with light so weak that hardly two photons were on their way at once. The exposure took three months.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The tank is only a hundredth of a millimetre long, and real screens stand much further away. The wave is slowed down by a factor of about a million billion. The rings that run from the slits while a photon is under way are a picture of the probability wave. Nobody has ever seen a photon travel.</p>',
        '<p>The slits are treated as open lines in a perfectly thin plate. The colours of the disc come from the rows only; the pits within a row scatter some light as well. The pond is smooth in the calculation, while real ripples send glare from many angles at once.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Look at a street lamp through a fine curtain or an umbrella at night: you see a cross of coloured spots.',
    'The security pictures on banknotes and bank cards are fine rows of grooves.',
    'Tilt your head in front of a car display with polarising sunglasses on, and it may go black.',
    'In many 3D cinemas each eye gets its own kind of polarised light.',
  ],
  misconception: {
    wrong: 'Light always travels in straight lines.',
    right: 'It only looks that way, because light waves are so short. Behind a gap about as narrow as a wavelength, light spreads out in all directions.',
  },
  relation: {
    formula: '<i>d</i> · sin <i>α</i> = <i>m</i> · <i>λ</i>',
    meaning: 'd is the distance between neighbouring slits or tracks, α the direction of a bright stripe, λ the wavelength and m = 1, 2, 3 … counts by how many whole waves one way is longer than the other.',
  },
  tryThis: [
    'Slide the “Colour (wavelength)” from 680 down to 420 nanometres. The waves get shorter, and the bright stripes move together.',
    'Set “Slits” to one and make the “Width of a slit” smaller. The patch of light on the screen gets wider, not narrower.',
    'Choose “One photon at a time”. Wait for single dots, then raise “Photons per second” to 200. Switch on “Detector at the slits”.',
    'Choose “CD” and use “Move the lamp”. Compare a CD, a DVD and a Blu-ray disc.',
    'Choose “Glare on water”, switch on “Polarising sunglasses” and then “Turn the filter” to 90 degrees.',
  ],
  predict: {
    question: 'Light passes through one slit onto a screen. You make the slit much narrower. What happens to the patch of light?',
    options: [
      'It gets narrower, like the slit',
      'It stays as wide, but gets darker',
      'It gets wider',
    ],
    answer: 2,
    check: 'Set “Slits” to one. Slide the “Width of a slit” from 2 down to 0.3 and watch the screen.',
    explain: 'A wide slit sends out many waves side by side that cancel in all directions but straight ahead. A very narrow slit is like a single point: its wave spreads to all sides.',
  },
  quiz: [
    {
      q: 'Why can you hear someone round a corner but not see them?',
      options: [
        'Sound is faster than light near walls',
        'Sound waves are long and bend round corners, light waves are tiny',
        'Light is stopped by the air behind the corner',
      ],
      answer: 1,
      why: 'Waves spread strongly behind an edge or gap that is about as large as their wavelength. Sound waves are up to metres long. Light waves are a million times shorter, so doors and corners give sharp shadows.',
    },
    {
      q: 'You look at a pond with polarising sunglasses, and the glare is gone. Then you lie down on your side. What happens?',
      options: [
        'The glare comes back',
        'The fish disappear in the dark',
        'Nothing changes at all',
      ],
      answer: 0,
      why: 'The glare swings level with the water. Your glasses have turned with your head, so they now let level swings through. Upright filters stop glare, sideways ones do not.',
    },
    {
      q: 'What makes the colours on a CD?',
      options: [
        'A thin layer of coloured lacquer',
        'Sunlight that heats the plastic',
        'Light waves from fine rows that add up or cancel',
      ],
      answer: 2,
      why: 'The disc has no colour of its own. Light from neighbouring rows of pits is in step only in certain directions, and the direction is different for each colour.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 3, section 3.1: Young’s Double-Slit Interference', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/3-1-youngs-double-slit-interference' },
    { title: 'University Physics Volume 3, section 4.1: Single-Slit Diffraction', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/4-1-single-slit-diffraction' },
    { title: 'University Physics Volume 3, section 1.7: Polarization', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/1-7-polarization' },
    { title: 'Polarization vision – a uniform sensory capacity?', by: 'R. Wehner', year: 2001, url: 'https://doi.org/10.1242/jeb.204.14.2589' },
  ],
};
