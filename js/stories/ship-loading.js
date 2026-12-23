export default [
  {
    slug: 'how-can-loading-break-a-ship',
    q: 'How can loading a ship the wrong way break it in two?',
    path: ['ship-loading', 'bridges', 'materials'],
    answer: 'Water lifts a ship along its whole length, but cargo presses down only where it lies. If the ends are full and the middle is empty, the ends hang down and the middle is pushed up. A long hull bends like a ruler, and if the difference is too great, the steel tears.',
    steps: [
      { title: 'An even load', text: 'This tanker is 320 metres long, about three football pitches. We have opened its side. Oil flows into all six rows of tanks. It weighs down everywhere, and the water pushes up everywhere. So the steel in between has little to hold.', view: 'home', set: { mode: 'load', plan: 'all', waves: 0 }, hold: 12, memos: [{ at: 'down', title: 'Weight', text: 'Red: tonnes that press on each metre of the ship.' }, { at: 'keel', title: 'Push of the water', text: 'Green: how strongly each metre is lifted.' }] },
      { title: 'Only the middle is full', text: 'Now only the two middle rows are full. There the weight is far greater than the push of the water below. The empty ends are pushed up. The hull hangs down in the middle. Sailors call this sagging.', set: { plan: 'middle' }, hold: 12, memos: [{ at: 'tankMid', title: 'Too heavy here', text: 'The bend is drawn 40 times too large. In reality it is about 15 centimetres.' }] },
      { title: 'Only the ends are full', text: 'The other way round is worse. The middle is empty and floats up, the heavy ends hang down. This is called hogging. The deck is stretched and the bottom is squeezed, until the steel gives way.', set: { plan: 'ends' }, hold: 14, memos: [{ at: 'crack', title: 'The deck tears first', text: 'It lies on the outside of the bend, where the steel is stretched most.' }] },
      { title: 'It really happened', text: 'In July 1980 the tanker Energy Concentration broke in two at a jetty in Rotterdam, in calm water. The middle tanks had been emptied before those at the front and the back. This lab breaks its ship at the same bending that engineers worked out for that accident.', view: 'middle', hold: 12, memos: [{ at: 'crack', title: 'Broken in port', text: 'No storm was needed, only the wrong order of pumping.' }] },
      { title: 'At sea the waves join in', text: 'Here the load is even again, but the waves are eight metres high and as long as the ship. When a crest is in the middle, it lifts the middle. Then the crests lift the ends. The hull must carry this as well, so in port only a part of its strength may be used.', view: 'home', set: { plan: 'all', waves: 8 }, hold: 13, memos: [{ at: 'sea', title: 'A long wave', text: 'It bends the ship up and down, again and again.' }] },
      { title: 'Even an empty ship needs a plan', text: 'With no oil on board, the engine and the bridge at the stern press down and the light bow rises. So an empty tanker takes sea water into special tanks as ballast. Before any pumping, officers let a computer add up all the loads along the hull.', set: { plan: 'ballast', waves: 0 }, hold: 12, memos: [{ at: 'keel', title: 'Low and level again', text: 'Ballast water lies between the oil tanks and the outer hull.' }] },
    ],
    sources: [
      { title: 'Sinking oil tanker closes Rotterdam port', by: 'The Christian Science Monitor', year: 1980, url: 'https://csmonitor.com/1980/0723/072324.html' },
      { title: 'Approximate Assessment of the Ultimate Longitudinal Strength of the Hull Girder', by: 'J. M. Gordo, C. Guedes Soares, D. Faulkner', year: 1996, url: 'https://doi.org/10.5957/jsr.1996.40.1.60' },
      { title: 'Unified Requirement S11: Longitudinal Strength Standard', by: 'International Association of Classification Societies', url: 'https://eclass.uniwa.gr/modules/document/file.php/NAFP134/Presentations/UR_S11.pdf' },
    ],
  },
  {
    slug: 'what-are-the-lines-on-a-ships-side-for',
    q: 'What are the lines painted on a ship’s side for?',
    path: ['ship-loading', 'pressure-buoyancy', 'ocean'],
    answer: 'They show how deep the ship may lie in the water. The line through the ring counts for salt water in summer. Higher lines are for calm tropical seas and for fresh water, lower ones for winter storms. A ship whose line is under water carries too much and may not sail.',
    steps: [
      { title: 'A ring and a ladder of lines', text: 'Amidships on both sides, almost every cargo ship at sea carries this mark: a ring with a line through it, and a small ladder of lines beside it. They are welded on, so that nobody can paint them higher.', view: 'marks', set: { mode: 'marks', cargo: 3500, salt: 1025, zone: 'S' }, hold: 11, memos: [{ at: 'ring', title: 'The load line mark', text: 'The ring is 30 centimetres wide.' }, { at: 'numbers', title: 'Draught marks', text: 'They show how many metres of the ship are under water.' }] },
      { title: 'Cargo pushes the ship down', text: 'As cargo comes on board, the ship sinks deeper, and the water climbs up its side. With 4,700 tonnes it reaches the line marked S, for summer. This is the limit: the side above it is a reserve that must stay dry.', view: 'ring', set: { cargo: 4700 }, ease: 5, hold: 12, memos: [{ at: 'surface', title: 'Exactly on the line', text: 'One centimetre deeper takes about 12 tonnes more.' }] },
      { title: 'What the reserve is for', text: 'The height from the water up to the deck is called the freeboard. Waves need this room. If the ship is loaded too deep, they run over the deck, and the hull has less left above water to lift it.', view: 'marks', set: { cargo: 5400, zone: 'WNA' }, hold: 12, memos: [{ at: 'deckline', title: 'The deck', text: 'The freeboard is measured down from here.' }] },
      { title: 'Winter asks for more', text: 'W stands for winter. This line lies 12 centimetres lower, so the ship must leave some cargo behind. Small ships that cross the North Atlantic in winter get a line lower still. For the calm tropics there is a higher one, T.', view: 'ring', set: { cargo: 4400, zone: 'W' }, hold: 12, memos: [{ at: 'winter', title: 'The winter line', text: 'Bigger waves, more height above the water.' }] },
      { title: 'A river lets the ship sink', text: 'The cargo is up to the summer limit again, but now the ship lies in a river. Fresh water is lighter than sea water, so the ship must push more of it aside and lies 13 centimetres deeper. The line F allows this. At sea it rises back to S.', set: { cargo: 4700, zone: 'S', salt: 1000 }, ease: 4, hold: 13, memos: [{ at: 'fresh', title: 'F for fresh water', text: 'Same ship, same cargo, lighter water.' }] },
      { title: 'A line that saves lives', text: 'In the 1870s many overloaded ships were lost, and the British politician Samuel Plimsoll fought for a law against it. Sailors still call the ring the Plimsoll mark. Today the same rules hold almost everywhere, and an inspector can see from a boat whether a ship keeps them.', view: 'marks', set: { salt: 1025, cargo: 4600 }, hold: 12, memos: [{ at: 'reader', title: 'One look is enough', text: 'She reads the draught and compares it with the mark.' }] },
    ],
    sources: [
      { title: '46 CFR Subpart 42.13: General Rules for Determining Load Lines', by: 'U.S. Coast Guard', url: 'https://www.law.cornell.edu/cfr/text/46/part-42/subpart-42.13' },
      { title: '46 CFR § 42.20-75: Minimum freeboards', by: 'U.S. Coast Guard', url: 'https://www.law.cornell.edu/cfr/text/46/42.20-75' },
      { title: 'University Physics Volume 1, section 14.4: Archimedes’ Principle and Buoyancy', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/14-4-archimedes-principle-and-buoyancy' },
    ],
  },
  {
    slug: 'why-can-an-empty-tank-be-more-dangerous',
    q: 'Why can an empty oil tank be more dangerous than a full one?',
    path: ['ship-loading', 'reaction-energy', 'gas-laws'],
    answer: 'It is not the liquid oil that explodes but its vapour, and only when it is mixed with the right amount of air. A full tank has hardly any room for air. An empty one is full of air and of vapour from the last drops. Tankers therefore fill empty tanks with gas that contains almost no oxygen.',
    steps: [
      { title: 'A full tank', text: 'This is one tank of a large tanker, as high as a nine-storey house and full of crude oil. Only a thin layer of gas is left on top. It holds so much oil vapour and so little oxygen that a spark dies out in it.', view: 'tank', set: { mode: 'tank', gas: 'air', oil: 98 }, act: 'spark', hold: 11, memos: [{ at: 'oilTop', title: 'Too much vapour', text: 'The liquid itself does not burn. Only its vapour does.' }] },
      { title: 'The oil goes, air comes', text: 'Pumps bring the oil ashore, and here air flows in to take its place. The surface of the oil, and later the wet walls, give off vapour. It is heavier than air, stays low and slowly mixes upwards.', set: { oil: 0 }, ease: 8, hold: 14, memos: [{ at: 'layer', title: 'Vapour from the last drops', text: 'Orange: oil vapour. Red: oxygen from the air.' }] },
      { title: 'A single spark', text: 'Now the tank is empty of oil but full of the wrong mixture. Between 1 and 10 percent of vapour in air can burn. A spark is enough, and the flame runs through the whole mixture. The hot gas has no room, so it bursts the deck open.', act: 'spark', speed: 0.8, hold: 11, memos: [{ at: 'roof', title: 'The steel deck', text: 'The hot gas pushes from below with many times its usual pressure.' }] },
      { title: 'Three ships in one month', text: 'In December 1969 three giant tankers exploded within 17 days. All of them were empty, and their crews were washing the tanks. One of them, the Marpessa, sank. Sparks from electric charge in the spray of the washing jets probably lit the gas.', hold: 11, memos: [{ at: 'roof', title: 'Torn open', text: 'On the Kong Haakon VII the blast tore up the middle of the deck.' }] },
      { title: 'Take away the oxygen', text: 'The same tank is emptied again, but now inert gas flows in: cleaned exhaust gas from the ship’s boiler, mostly nitrogen, with less than 5 percent oxygen. The vapour is still there. A flame would also need oxygen, and there is too little of it.', set: { gas: 'inert', oil: 0 }, ease: 0.5, hold: 14, memos: [{ at: 'gasIn', title: 'Inert gas', text: 'Inert means that it takes no part in burning.' }] },
      { title: 'The spark dies out', text: 'The same spark in the same tank, and nothing happens. The chart shows why: every layer of the gas lies below 11 percent oxygen, where no mixture burns. The rule for tankers is stricter still: at most 8 percent. People must never go into such a tank, for they cannot breathe either.', act: 'spark', hold: 12, memos: [{ at: 'flame', title: 'No fire', text: 'Fuel and spark are here, oxygen is missing.' }] },
    ],
    sources: [
      { title: 'Flammability Composition Diagram', by: 'Cult of Sea', url: 'https://cultofsea.com/tanker/flammability-composition-diagram/' },
      { title: 'Review of Cargo Operations on Crude Oil Tankers and Methods/Models Used for Optimisation and Improvement of Safety', by: 'M. Maljković et al.', year: 2022, url: 'https://doi.org/10.56080/jms220512' },
      { title: 'T/T Kong Haakon VII', by: 'Auke Visser’s International Super Tankers', url: 'https://aukevisser.nl/supertankers/VLCC-K/id1027.htm' },
    ],
  },
];
