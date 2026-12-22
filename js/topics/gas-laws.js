export default {
  id: 'gas-laws',
  title: 'Gas laws: squeeze, heat, expand',
  field: 'physics',
  simple: [
    'A gas is a crowd of tiny particles that fly about and bounce off everything. Their hits on the walls are its pressure.',
    'Give them less room, make them faster, or add more of them, and the pressure rises.',
    'You meet these rules in bicycle tyres, spray cans, hot-air balloons, weather and in the lungs of a diver.',
  ],
  sections: [
    {
      title: 'Pressure is made of hits',
      body: [
        '<p>The air in a room seems to be at rest. In fact its molecules shoot about at some 500 metres per second. Every square centimetre of your skin is hit by an unimaginable number of them each second. Each hit is tiny. Together they feel like one steady force: the <span class="term" data-def="How hard a gas or a liquid pushes on each piece of a surface.">pressure</span> of the gas.</p>',
        '<p>In the lab such particles hold up a piston with weights on it. Nothing else is under it. When the weights push harder than the hits, the piston sinks until both are equal again.</p>',
      ].join(''),
    },
    {
      title: 'Three ways to raise the pressure',
      body: [
        '<ul> <li><strong>Less room.</strong> In half the space the particles reach the walls twice as often. The pressure doubles. This is how a bicycle pump works.</li> <li><strong>More heat.</strong> Warm particles fly faster. They hit more often, and each hit is harder. A tyre is firmer after a long drive.</li> <li><strong>More gas.</strong> Twice as many particles make twice as many hits. That is what you do when you pump up a ball.</li> </ul>',
        '<p>If the walls can give way, the gas takes more room instead. Heat a balloon, and it swells until the pressure inside matches the outside again.</p>',
      ].join(''),
    },
    {
      title: 'Counting from absolute zero',
      body: [
        '<p>Heat a gas from 10 to 20 degrees. Does its pressure double? No, it rises by only about 3.5 per cent. The Celsius scale starts at the freezing point of water, which means nothing to a gas.</p>',
        '<p>The right starting point is <span class="term" data-def="The lowest possible temperature, −273 °C, where particles have as little motion as nature allows.">absolute zero</span>, −273 °C, where the motion of the particles is as small as it can get. Counted from there, 10 degrees are 283 steps and 20 degrees are 293. Now the rule is easy: twice the temperature, twice the pressure. These steps have a name of their own, <span class="term" data-def="A temperature scale that starts at absolute zero. 0 °C is 273 kelvin.">kelvin</span>.</p>',
      ].join(''),
    },
    {
      title: 'When a gas meets a liquid',
      body: [
        '<p>A spray can and a diver show two cases where gas and liquid work together. Over a liquid like butane, more molecules escape as it gets warmer. So the pressure climbs much faster than that of a gas alone. That makes a hot spray can so dangerous.</p>',
        '<p>In the other direction, high pressure pushes gas into a liquid. Soda water is made that way, and in deep water the same happens to a diver’s blood. Take the pressure away, and the gas comes out as bubbles.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>All the rules fit into one line: <i>pV</i> = <i>nRT</i>. Double the pressure <i>p</i> at the same temperature, and the volume <i>V</i> halves (Boyle’s law). Double the temperature <i>T</i>, in kelvin, at the same pressure, and the volume doubles (Charles’s law).</p>',
        '<p>The density of the air follows at once: <i>ρ</i> = <i>pM</i>/<i>RT</i>. At 10 °C air weighs 1.25 kg per cubic metre, at 95 °C only 0.96. With 2,600 m³ the balloon in the lab therefore lifts about 750 kg.</p>',
        '<p>The pressure over a liquid grows roughly like exp(−<i>L</i>/<i>RT</i>), where <i>L</i> is the heat needed to evaporate it. For the mix in a spray can this gives 4 bar at 20 °C, 9 bar at 50 and 16 bar at about 75 °C.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1662 Robert Boyle published measurements with a bent glass tube. He trapped air behind mercury, added more and more of it, and found that pressure times volume stays the same. Around 1787 Jacques Charles, who had flown in one of the first gas balloons, saw that all gases swell equally when they are warmed.</p>',
        '<p>Why this is so became clear only when Daniel Bernoulli, and a century later James Clerk Maxwell and Ludwig Boltzmann, treated a gas as a crowd of flying particles. In 1908 John Scott Haldane tested on goats how fast one may come up from the deep. His idea of rising in stages still guides divers.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Piston” about 150 balls stand for about 5 × 10<sup>21</sup> molecules. They do not attract each other, which is nearly true for air at everyday pressures. The heat reaches all of them at once.</p>',
        '<p>In “Spray can” the bursting pressure of 16 bar is a rounded value close to the least that US rules allow for such cans. Real cans differ, and in a real fire the tin also gets soft in places. “Balloon” assumes the same temperature everywhere in the envelope and runs twice as fast as real. “Diver” uses a single middle value for how quickly tissue takes up nitrogen. Real dive computers work with a dozen or more, so do not plan any dive with this lab.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A bag of crisps blows up like a pillow on a mountain, because the air outside presses less.',
    'A plastic bottle closed in a warm room crumples in the fridge.',
    'Tyres should be checked when they are cold. After a drive the pressure reads too high.',
    'A cork jumps out of a warm, shaken bottle of sparkling wine much more easily than out of a cold one.',
  ],
  misconception: {
    wrong: 'Hot air rises because heat itself goes up.',
    right: 'Hot air needs more room, so the same space holds less of it. The cold, heavier air around it sinks and pushes it up.',
  },
  relation: {
    formula: '<i>pV</i> = <i>nRT</i>',
    meaning: 'Pressure p times volume V equals the amount of gas n times the temperature T in kelvin times the gas constant R, 8.314 J/(mol·K).',
  },
  tryThis: [
    'Raise “Weights on the piston” from 0 to 40. The gas gives way at first and then more and more slowly.',
    'Now raise “Temperature of the gas” to 180. The piston climbs with all its weights.',
    'Switch off “Piston can move” and heat again. This time the needle of the gauge climbs instead.',
    'Choose “Spray can” and raise “Temperature of the can” slowly. Compare “Only air” with “Liquid gas, as in a real one”.',
    'Choose “Balloon” and find the temperature at which it hovers with three people. Then add three more.',
    'Choose “Diver”, press “Dive: 30 m for 25 minutes”, then try “Come up fast” and “Come up slowly”.',
  ],
  predict: {
    question: 'A gas is trapped under a piston that cannot move. You heat it from 20 to 166 degrees Celsius. What happens to its pressure?',
    options: ['It rises by half', 'It becomes eight times as high', 'It stays the same, only the gas is hotter'],
    answer: 0,
    check: 'Switch off “Piston can move”, then raise “Temperature of the gas” to 166 and read the pressure before and after.',
    explain: 'Counted from absolute zero, 20 degrees are 293 kelvin and 166 degrees are 439. That is half as much again, and so is the pressure.',
  },
  quiz: [
    {
      q: 'You close an empty plastic bottle on a mountain top and drive down to the sea. What does it look like there?',
      options: ['Blown up and hard', 'Exactly as before', 'Squashed'],
      answer: 2,
      why: 'Down there the air outside presses harder than the thin mountain air inside. The bottle is squeezed until the pressures match.',
    },
    {
      q: 'Why does a hot-air balloon need an opening at the bottom?',
      options: ['So that cold air can push it up from below', 'So that part of the warm air can leave', 'So that the flame gets enough oxygen'],
      answer: 1,
      why: 'The heated air needs more room than the balloon has. What does not fit leaves below, and the rest weighs less than the cold air outside.',
    },
    {
      q: 'At which depth does a balloon from the surface shrink to half its size?',
      options: ['At 10 metres', 'At 20 metres', 'At 50 metres'],
      answer: 0,
      why: 'Ten metres of water press as hard as the whole atmosphere. Together that is twice the pressure at the surface, so the air takes half the room.',
    },
  ],
  sources: [
    { title: 'College Physics 2e, section 13.3: The Ideal Gas Law', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/13-3-the-ideal-gas-law' },
    { title: 'Chemistry 2e, section 9.2: Relating Pressure, Volume, Amount, and Temperature: The Ideal Gas Law', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/9-2-relating-pressure-volume-amount-and-temperature-the-ideal-gas-law' },
    { title: 'Chemistry 2e, section 9.5: The Kinetic-Molecular Theory', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/9-5-the-kinetic-molecular-theory' },
    { title: 'The Prevention of Compressed-air Illness', by: 'A. E. Boycott et al.', year: 1908, url: 'https://doi.org/10.1017/s0022172400003399' },
    { title: '49 CFR § 178.33-8 — Tests (US rules for aerosol cans)', by: 'Legal Information Institute', url: 'https://www.law.cornell.edu/cfr/text/49/178.33-8' },
  ],
};
