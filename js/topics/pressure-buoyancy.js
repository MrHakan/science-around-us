export default {
  id: 'pressure-buoyancy',
  title: 'Pressure and buoyancy',
  field: 'physics',
  simple: [
    'Pressure is how concentrated a push is. In water, pressure grows deeper down because of the weight of the water above.',
    'Because water pushes harder on an object’s bottom than on its top, it gives an upward push called buoyancy.',
    'An object floats if its average density is lower than the liquid’s — which is why a hollow steel ship floats while solid steel sinks.',
  ],
  sections: [
    {
      title: 'Why pressure grows with depth',
      body: [
        '<p>Push a thumbtack into a corkboard. Your thumb gives the same modest force at both ends. The wide head barely presses your skin, while the sharp point easily pushes into the board.</p>',
        '<p>The difference is <span class="term" data-def="How concentrated a force is — the force divided by the area it presses on, measured in pascals.">pressure</span>, which is force spread over an area, measured in pascals. A fluid — any liquid or gas — pushes equally in all directions against every surface it touches.</p>',
        '<p>Dive to the bottom of a deep pool and you feel <span class="term" data-def="The pressure inside a still fluid caused by the weight of all the fluid sitting above.">hydrostatic pressure</span> squeezing your ears. Every deeper layer must hold up the weight of all the water sitting above it. Every 10 metres of water adds about 98 kilopascals — nearly one full extra atmosphere on top of the 101 kilopascals of air pressure at the surface.</p>',
      ].join(''),
    },
    {
      title: 'Why water pushes things up',
      body: [
        '<p>Drop a block into water. Water pushes inward on its sides, downward on its top face, and upward on its bottom face. Because the bottom sits deeper than the top, the upward pressure underneath is always stronger than the downward pressure on top.</p>',
        '<p>That extra upward push is called <span class="term" data-def="The upward push a fluid gives to any object placed in it, equal to the weight of the displaced fluid.">buoyancy</span>. Its size follows a clean rule: the upward buoyant push equals the weight of the fluid the object pushes out of the way.</p>',
        '<p>Whether an object floats depends on its <span class="term" data-def="How much mass is packed into a given space — total mass divided by total volume.">density</span>, how tightly its mass is packed. If an object’s average density is lower than the fluid’s, it sinks only until the displaced water weighs as much as the object, and then floats. If its average density is higher, even full submersion cannot match its weight, so it sinks to the floor.</p>',
      ].join(''),
    },
    {
      title: 'Why steel ships float and submarines dive',
      body: [
        '<p>Solid steel has a density of about 7850 kilograms per cubic metre — nearly eight times denser than fresh water (1000 kilograms per cubic metre). A solid steel cube drops straight to the bottom.</p>',
        '<p>Shape that exact same mass of steel into a wide, hollow <span class="term" data-def="The watertight outer body of a ship, enclosing air so the ship’s average density drops below water.">hull</span> filled with air, and it displaces far more water. Its average density drops below 1000 kilograms per cubic metre, so the steel ship floats comfortably.</p>',
        '<p>Because seawater is denser than fresh water (about 1025 kilograms per cubic metre versus 1000), a ship needs to displace slightly less volume at sea and rides higher than in a river. Every large cargo ship carries <span class="term" data-def="Marks painted on a ship’s side showing how deep the loaded ship may safely sit in the water, with separate marks for fresh water, tropical seas and winter seas.">Plimsoll load lines</span> painted on its side to show how deep the loaded ship may safely sit in fresh water, tropical seawater, and cold winter seas. Submarines use the same idea in reverse: flooding ballast tanks with seawater raises their average density so they dive, and blowing the tanks clear with compressed air lowers it so they rise.</p>',
      ].join(''),
    },
    {
      title: 'The maths: pressure and Archimedes’ principle', deeper: true,
      body: [
        '<p>Pressure is written <i>p</i> = <i>F</i>/<i>A</i>, force in newtons divided by area in square metres (pascals). Inside a still liquid, hydrostatic pressure increases with depth as <i>p</i> = <i>ρgh</i>, where <i>ρ</i> is fluid density, <i>g</i> is gravity (about 9.8 m/s²), and <i>h</i> is depth.</p>',
        '<p>The exact law of buoyancy is <span class="term" data-def="The rule that the upward buoyant force on any submerged or floating object equals the weight of the fluid it displaces.">Archimedes’ principle</span>: the upward force equals the weight of the displaced fluid, <i>F</i><sub>b</sub> = <i>ρ</i><sub>fluid</sub><i>V</i><sub>disp</sub><i>g</i>. Dividing total mass by enclosed volume gives the object’s average density.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Around 250 BCE the Greek mathematician Archimedes of Syracuse worked out the law of buoyancy in his treatise <em>On Floating Bodies</em>. According to the famous account recorded by Vitruvius, Archimedes used water displacement to check whether a royal gold crown had been adulterated with lighter silver without melting it down.</p>',
        '<p>In 1586 the Flemish engineer Simon Stevin worked out that hydrostatic pressure depends only on depth and fluid density, not on the shape of the container. Blaise Pascal explained it with vessels of different shapes, in a book printed in 1663, a year after his death. In the 1870s the British reformer Samuel Plimsoll campaigned for mandatory load-line markings on merchant vessels — enacted in 1876 — after many overloaded, unseaworthy “coffin ships” foundered in heavy seas.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The tank tracks vertical motion only and omits tilting, capsizing stability, water pouring over the rim of a low hull, surface tension, and the slight compressibility of water at extreme ocean depths. Still, it uses real densities and exact Archimedes forces, so the submerged fraction, waterline shift between fresh and salty water, and the hollow-hull contrast match real physics.</p>',
        '<p>The submarine is drawn stouter than a real one, so that you can see into its ballast tanks. After you swallow, the tube in the ear stays open for some seconds; in reality it opens only for a moment.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Icebergs float with roughly 90 % of their volume underwater because ice (about 917 kg/m³) is just under the density of seawater (about 1025 kg/m³).',
    'Swimmers float noticeably higher in the very salty Dead Sea (about 1240 kg/m³) than in a freshwater pool (1000 kg/m³).',
    'Your ears pop when you dive to the bottom of a deep swimming pool because hydrostatic pressure rises quickly with depth.',
    'A steel spoon sinks, yet a 100 000-tonne steel container ship floats because its hollow hull encloses a huge volume of air.',
  ],
  misconception: {
    wrong: 'Heavy things sink and light things float.',
    right: 'Floating depends on average density, not total weight. A massive steel ship floats because its hollow hull has a lower average density than water, whereas a tiny pebble sinks.',
  },
  relation: {
    formula: '<i>F</i><sub>b</sub> = <i>ρ</i><sub>fluid</sub> <i>V</i><sub>disp</sub> <i>g</i>',
    meaning: 'The upward buoyant force F<sub>b</sub> equals the fluid density ρ<sub>fluid</sub> times the displaced volume V<sub>disp</sub> times gravitational acceleration g (about 9.8 m/s²).',
  },
  tryThis: [
    'Press “Steel”. The block sinks straight to the bottom: its weight is almost eight times the push of the water it moves aside.',
    'Now switch on “Hollow hull (same mass)”. The very same steel rises and floats, with about two thirds of the hull under water.',
    'With the hull afloat, change “Fluid” from fresh water to seawater to the Dead Sea. It rides higher each time.',
    'Choose “Diver’s ear” and dive to 4 metres. Then press “Swallow (open the tube)” and watch the eardrum straighten.',
    'Choose “Submarine” and let water into the ballast tanks. Find the amount at which it neither sinks nor rises.',
  ],
  predict: {
    question: 'A solid steel block sinks to the floor. You reshape the same steel into a hollow hull. What does the hull do?',
    options: [
      'It still sinks, because steel is too heavy',
      'It floats, about two-thirds under water',
      'It floats right on top of the water',
    ],
    answer: 1,
    check: 'Click “Steel”, then switch on “Hollow hull (same mass)” and compare “Average density or depth” and “Under water” below the lab.',
    explain: 'The hull holds the same 7850 kg of steel but encloses 12 m³, so its average density is about 654 kg/m³. That is less than water, so it floats about 65 % submerged.',
  },
  quiz: [
    {
      q: 'At the bottom of a deep pool your ears hurt, but near the surface they feel fine. Why?',
      options: [
        'The colder water at the bottom squeezes harder',
        'More water above you presses down with its weight',
        'Deep water pushes only downward, onto your head',
      ],
      answer: 1,
      why: 'Each deeper layer holds up the weight of all the water above it, so pressure grows with depth. Every 10 metres adds about 98 kilopascals, and the water pushes on you from every direction.',
    },
    {
      q: 'A big wooden log floats on a lake, yet a small pebble sinks. What decides which one floats?',
      options: [
        'Which one weighs less in total',
        'Which one has the bigger flat underside',
        'How tightly each one packs its mass',
      ],
      answer: 2,
      why: 'Floating depends on density, not total weight. The log packs its mass loosely, so it is less dense than water. Stone is denser than water, so even a tiny pebble sinks.',
    },
    {
      q: 'A loaded cargo ship sails from a river out into the sea. What happens to how deep it sits?',
      options: [
        'It rises a little higher in the water',
        'It sinks deeper, because seawater is heavier',
        'It stays at exactly the same depth',
      ],
      answer: 0,
      why: 'Seawater is denser than river water, about 1025 versus 1000 kilograms per cubic metre. The ship needs to push aside slightly less of it to match its weight, so it rides higher.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 1, ch. 14 — Fluid Mechanics', url: 'https://openstax.org/books/university-physics-volume-1/pages/14-introduction' },
    { title: 'University Physics Volume 1, section 14.1: Fluids, Density, and Pressure', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure' },
    { title: 'University Physics Volume 1, section 14.4: Archimedes’ Principle and Buoyancy', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/14-4-archimedes-principle-and-buoyancy' },
    { title: 'Apparatus for showing the hydrostatic paradox', by: 'Museo Galileo', url: 'https://catalogue.museogalileo.it/object/ApparatusForShowingHydrostaticParadox.html' },
  ],
};
