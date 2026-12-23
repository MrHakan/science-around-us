export default {
  id: 'ship-loading',
  title: 'Loading a ship without breaking it',
  field: 'physics',
  simple: [
    'Water lifts a ship along its whole length. Cargo presses down only where it lies. The steel in between has to hold the difference.',
    'If the ends are heavy and the middle is light, or the other way round, the long hull bends. Too much of it breaks the ship.',
    'Marks on the side show how deep a ship may lie. They leave room for waves, and for water that is less salty.',
  ],
  sections: [
    {
      title: 'A ship is a beam',
      body: [
        '<p>Lay a ruler across your two hands and press on its middle: it sags. Now hold it in the middle and hang something on both ends: it bends the other way. A ship does the same in the water, only much less visibly.</p>',
        '<p>Two loads act on every metre of a ship. The steel, the engine and the cargo press down. The water pushes up, as strongly as the shape of the hull allows at that place. Over the whole ship the two are equal, or it would sink deeper. But they are not equal at each place, and the hull has to carry the difference from one place to the next.</p>',
        '<p>When the middle is too heavy, the hull hangs down there. Sailors call this <span class="term" data-def="Bending in which the middle of the ship hangs down and its ends point up.">sagging</span>. When the ends are too heavy, they hang down and the middle rises. This is <span class="term" data-def="Bending in which the middle of the ship is pushed up and its ends hang down.">hogging</span>, after the arched back of a pig. The strength of the bending is called the <span class="term" data-def="How strongly the loads try to bend a beam at one place: force times distance, added up along the beam.">bending moment</span>.</p>',
      ].join(''),
    },
    {
      title: 'Why the order of pumping matters',
      body: [
        '<p>A full tanker with an even load is safe, and so is an empty one with ballast. The danger lies on the way from one to the other. A pump can move thousands of tonnes in an hour. If it empties the wrong tanks first, a ship can be overloaded in a calm harbour, without a single wave.</p>',
        '<p>At sea the waves join in. A wave as long as the ship lifts its middle, and some seconds later its ends. So part of the strength must be kept free for the storm. This is why the limit in port is far below the point where the steel would break.</p>',
        '<p>An empty ship is not free of loads either. The engine and the bridge weigh on the stern, and the light bow rises out of the water. Ships therefore pump sea water into special tanks. This water is called <span class="term" data-def="Water or another weight that a ship carries only to lie deeper, more level and more stable.">ballast</span>.</p>',
      ].join(''),
    },
    {
      title: 'How deep may a ship lie?',
      body: [
        '<p>The depth of a ship under water is its <span class="term" data-def="How deep a ship reaches down into the water, from the water line to its lowest point.">draught</span>. The height of the side that stays dry is its <span class="term" data-def="The height from the water up to the deck of a loaded ship.">freeboard</span>. The freeboard is a reserve: when a wave rolls over the ship, this dry part goes under, pushes more water aside and lifts the ship again.</p>',
        '<p>The mark on the side sets the smallest freeboard that is allowed. The line through the ring counts for salt water in summer. In winter zones, where storms are worse, a lower line counts. In the calm tropics a higher one does.</p>',
        '<p>Fresh water is about 2.5 percent lighter than sea water. In a river the same ship must push more of it aside and lies deeper. For the small ship of this lab it is 13 centimetres. The line F allows for that, because the ship rises again when it comes to the sea.</p>',
      ].join(''),
    },
    {
      title: 'The most dangerous tank is empty',
      body: [
        '<p>Liquid oil does not burn. Its vapour does, if it is mixed with the right amount of air. With less than about 1 percent of vapour there is too little fuel. With more than about 10 percent there is too little oxygen. In between, a spark is enough.</p>',
        '<p>In a full tank there is no space for such a mixture. In an empty one there is, because the last oil on the walls and the floor goes on giving off vapour. Large tankers therefore let <span class="term" data-def="Gas that takes no part in burning. On tankers it is mostly cleaned exhaust gas, with very little oxygen.">inert gas</span> flow in while the oil is pumped out. The vapour is still there, but it finds no oxygen.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Let <i>w</i>(<i>x</i>) be the weight of each metre of the ship and <i>b</i>(<i>x</i>) the push of the water on it. Added up from the stern, their difference gives the shear force, <i>V</i> = ∫(<i>w</i> − <i>b</i>) d<i>x</i>. Added up once more it gives the bending moment, <i>M</i> = ∫<i>V</i> d<i>x</i>. At both ends of the ship <i>V</i> and <i>M</i> must be zero. The stress in the deck is <i>M</i>/<i>Z</i>, where <i>Z</i> is the section modulus, a measure of how much steel lies far from the middle of the section.</p>',
        '<p>Classification societies lay down a least value of <i>Z</i> and the largest wave moment to expect. For the lab’s ship (length 320 m, breadth 57.6 m, block coefficient 0.82) their rule S11 gives a wave moment of +9.9 or −10.6 GN·m and allows 175 N/mm² in ordinary steel. That leaves about 7.0 GN·m for hogging and 6.3 GN·m for sagging in calm water: the dashed lines of the chart.</p>',
        '<p>Load lines: for a summer draught <i>T</i>, the tropical line lies <i>T</i>/48 higher and the winter line <i>T</i>/48 lower. In fresh water the ship may lie deeper by Δ/(4 TPC) millimetres, with its mass Δ in tonnes and TPC, the tonnes that sink it by one centimetre. For the lab’s small ship: 6,560/(4 × 12.2) = 134 mm.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1870s many overloaded ships were lost, some of them insured for more than they were worth. The British member of parliament Samuel Plimsoll fought for a law, and the Merchant Shipping Act of 1876 made load lines compulsory. At first each owner could choose where to paint the line. The rules for its height came later. The first international convention dates from 1930, the present one from 1966.</p>',
        '<p>In July 1980 the tanker Energy Concentration broke in two at a jetty in Rotterdam. Her middle tanks had been emptied before those at the ends. Engineers later calculated the bending moment at that moment, about 17.9 GN·m, and used the accident to test their methods.</p>',
        '<p>In December 1969 three giant tankers, Marpessa, Mactra and Kong Haakon VII, exploded within 17 days while their empty tanks were being washed. After these accidents, inert gas came into use on large tankers. Today it is required on new tankers from 8,000 tonnes deadweight.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The tanker is a model ship, not a real one: 320 m long, with lines, steel weight and tank sizes chosen to be typical. Its breaking moment of 17.9 GN·m is the value of Energy Concentration, an older and slightly shorter ship. Modern tankers of this size hold more. The bend is drawn 40 times too large. Real hulls also twist, and the shear force can tear the side as well. The waves are treated as if they stood still at each moment, and pitching is left out.</p>',
        '<p>After the break the lab only draws the two halves; it does not calculate how they float. On real ships the cargo space is also divided lengthwise, and each tank has pumps and pipes of its own.</p>',
        '<p>The gas in the tank is a simple model of layers, and the speed at which vapour mixes upwards is chosen. The limits of burning are those used in practice for crude oil vapour. The lab puts the spark where the gas is closest to burning. It explains why the rules exist. It is no guide for work on a ship.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A long shelf with books only in the middle sags. The same books spread out hardly bend it.',
    'A loaded rowing boat lies lower in a lake than in the sea.',
    'A nearly empty petrol can may be more dangerous near a flame than a full one, because it can hold vapour and air.',
    'Two people who sit at the two ends of a rubber boat bend it upwards in the middle.',
    'Many harbours show the density of their water, so that officers can work out how deep a ship may load.',
  ],
  misconception: {
    wrong: 'As long as a ship is not too heavy in total, it does not matter where the cargo lies.',
    right: 'The place matters as much as the weight. With only a third of its cargo, but all of it at the two ends, the lab’s tanker breaks in calm water.',
  },
  relation: {
    formula: '<i>V</i> = ∫(<i>w</i> − <i>b</i>) d<i>x</i> &nbsp;·&nbsp; <i>M</i> = ∫<i>V</i> d<i>x</i>',
    meaning: 'Weight minus push of the water, added up along the ship, gives the shear force V. The shear force, added up again, gives the bending moment M that the hull must hold.',
  },
  tryThis: [
    'Choose “All tanks” and wait until they are full. The curves for weight and push of the water lie close together, and the bending stays between the dashed lines.',
    'Choose “End tanks”. The hull bends upwards, the curve crosses the red line, and the ship breaks. “Repair the ship” puts it together again.',
    'Choose “Middle tanks”, then raise “Height of the waves” to 9 m. In port the ship was beyond its limit but whole. Now it breaks.',
    'In “Load line marks”, set “Cargo on board” to 4,700 t and lower “Density of the water” to 1,000. The water climbs from the line S to the line F.',
    'In “Gas in a tank”, empty the tank with air and press “Make a spark”. Then do the same with “Inert gas”.',
  ],
  predict: {
    question: 'All tanks of a tanker are full. You pump out the middle ones first. What does the hull do?',
    options: ['The middle sags, because the ship is weaker there', 'The middle rises and the ends hang down', 'Nothing, because the ship gets lighter'],
    answer: 1,
    check: 'Choose “All tanks”, wait, then choose “End tanks” and watch the hull and the lowest curve.',
    explain: 'The middle has lost its load, but the water still pushes there. The full ends pull down. The ship is lighter, yet the bending grows far beyond the limit, and the hull breaks.',
  },
  quiz: [
    {
      q: 'A ship is loaded to its summer line in a sea port. It then sails up a river. What happens?',
      options: ['It rises, because the river carries it better', 'It sinks a little deeper, because fresh water is lighter', 'It stays the same, because its weight is the same'],
      answer: 1,
      why: 'The ship must push aside its own weight in water. Fresh water weighs less, so more of it is needed, and the ship lies deeper. The line F on its side allows for this.',
    },
    {
      q: 'Why may a ship use only a part of its strength while it is loaded in port?',
      options: ['Because waves at sea will bend it as well', 'Because steel is weaker in calm water', 'Because the port wants to load it quickly'],
      answer: 0,
      why: 'A long wave lifts first the middle and then the ends of the ship. This bending comes on top of the bending by the cargo, so room must be left for it.',
    },
    {
      q: 'An oil tank has just been emptied. Why is a spark in it so dangerous if air has flowed in?',
      options: ['The steel walls get hot when no oil cools them', 'The pumps leave a high pressure behind in the tank', 'Vapour from the last oil has mixed with oxygen'],
      answer: 2,
      why: 'Not the liquid but its vapour burns, and only with enough oxygen. An empty tank has room for both. A full tank has not, so the spark dies out.',
    },
  ],
  sources: [
    { title: 'Unified Requirement S11: Longitudinal Strength Standard', by: 'International Association of Classification Societies', url: 'https://eclass.uniwa.gr/modules/document/file.php/NAFP134/Presentations/UR_S11.pdf' },
    { title: 'Approximate Assessment of the Ultimate Longitudinal Strength of the Hull Girder', by: 'J. M. Gordo, C. Guedes Soares, D. Faulkner', year: 1996, url: 'https://doi.org/10.5957/jsr.1996.40.1.60' },
    { title: 'International Convention on Load Lines', by: 'International Maritime Organization', url: 'https://www.imo.org/en/About/Conventions/Pages/International-Convention-on-Load-Lines.aspx' },
    { title: 'Samuel Plimsoll and ship safety', by: 'Royal Museums Greenwich', url: 'https://www.rmg.co.uk/stories/maritime-history/samuel-plimsoll-ship-safety' },
    { title: 'Review of Cargo Operations on Crude Oil Tankers and Methods/Models Used for Optimisation and Improvement of Safety', by: 'M. Maljković et al.', year: 2022, url: 'https://doi.org/10.56080/jms220512' },
  ],
};
