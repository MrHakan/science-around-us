export default [
  {
    slug: 'why-doesnt-a-ship-tip-over',
    q: 'Why doesn’t a ship tip over in a storm?',
    path: ['ship-stability', 'levers', 'pressure-buoyancy'],
    answer: 'When a ship leans, the push of the water moves to the low side, while its weight keeps pulling in the middle. Together they turn the ship back upright. This works as long as the heavy things sit low and no water gets in.',
    steps: [
      { title: 'A ship that will not fall', text: 'Waves six metres high roll under a cargo ship. Each one tilts it, and each time it swings back. No motor and no sailor does that. We have cut the ship open to find out what turns it.', view: 'storm', set: { mode: 'storm', waves: 6, cargo: 8, beam: 20 }, speed: 0.7, hold: 11, memos: [{ at: 'crest', title: 'The water is a slope', text: 'It lifts one side of the ship before the other.' }] },
      { title: 'Two forces in balance', text: 'In calm water two forces act on the ship. Its weight pulls down. The water pushes up, exactly as strongly. The push acts in the middle of the part under water. Both forces lie on one line, so nothing turns.', view: 'home', set: { mode: 'lean', heel: 0 }, speed: 0.5, hold: 11, memos: [{ at: 'weight', title: 'Weight', text: 'Here is the balance point of the ship.' }, { at: 'push', title: 'Push of the water', text: 'Here is the middle of the underwater part.' }] },
      { title: 'Now the ship leans', text: 'The right side dips in deeper, the left side comes out. So the middle of the underwater part moves to the right, and the push of the water moves with it. The weight stays where it was, as nothing on board has moved.', set: { heel: 25 }, speed: 0.5, hold: 12, memos: [{ at: 'push', title: 'It has moved', text: 'Towards the side that is deep in the water.' }] },
      { title: 'A turn back upright', text: 'One force pulls down in the middle, the other pushes up at the low side. Like two hands on a steering wheel, they turn the ship back. It swings past the middle, comes back again and slowly settles.', act: 'go', speed: 0.13, hold: 10, memos: [{ at: 'lever', title: 'The righting lever', text: 'The wider this gap, the stronger the turn.' }] },
      { title: 'Heavy cargo up high', text: 'Now the same boxes stand up on the deck. The balance point is much higher. When the ship leans, the weight swings out further than the push of the water. Now the two forces turn the ship over instead of back.', view: 'face', set: { cargo: 14.5, heel: 15 }, act: 'go', speed: 0.12, hold: 10, memos: [{ at: 'cargo', title: 'Too high', text: 'Not heavier than before, only higher.' }, { at: 'lever', title: 'The wrong way round', text: 'Red: this gap tips the ship over.' }] },
      { title: 'Heavy low, light high', text: 'So officers plan where every heavy box goes, and strict rules say how strong the turn back must be. With its weight down low, the ship takes even eight metre waves. It rolls a lot, and it comes back every time.', view: 'storm', set: { mode: 'storm', waves: 8, cargo: 5 }, speed: 0.8, hold: 12, memos: [{ at: 'cargo', title: 'Deep in the hull', text: 'The best place for heavy things.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 1, section 14.4: Archimedes’ Principle and Buoyancy', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/14-4-archimedes-principle-and-buoyancy' },
      { title: 'International Code on Intact Stability, 2008 (resolution MSC.267(85))', by: 'International Maritime Organization', url: 'https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.267(85).pdf' },
    ],
  },
  {
    slug: 'why-is-loose-water-on-a-ship-dangerous',
    q: 'Why is loose water inside a ship so dangerous?',
    path: ['ship-stability', 'pressure-buoyancy', 'sea-waves'],
    answer: 'Because it runs to the wrong side. When the ship leans a little, all the water flows to the low side and pulls it down further. This works against the push of the sea that would turn the ship back. Even water that is only knee-deep can tip a big ship over.',
    steps: [
      { title: 'Water on the car deck', text: 'A car ferry has one long, open deck from front to back. Sea water has come in through a door. It is only 40 centimetres deep, but on a deck as large as this that is almost 800 tonnes.', view: 'deck', set: { mode: 'water', flood: 40, walls: false }, act: 'calm', speed: 0.2, hold: 11, memos: [{ at: 'pool', title: 'Knee-deep', text: 'It weighs as much as 500 cars.' }] },
      { title: 'It runs to the low side', text: 'A small wave tilts the ferry a little. All the water runs to that side at once. Its weight pulls this side down, more water follows, and the ship leans more. It does not come back upright any more.', act: 'gust', speed: 0.8, hold: 11, memos: [{ at: 'pool', title: 'All of it is here now', text: 'Exactly where it does most harm.' }] },
      { title: 'Why cargo is harmless and water is not', text: 'Cars that are tied down stay where they are when the ship leans. Then the push of the sea wins and turns the ship back. Loose water moves along with every lean. It takes away the lever that should save the ship.', speed: 0.5, hold: 12, memos: [{ at: 'weight', title: 'The weight has moved too', text: 'It followed the water to the low side.' }] },
      { title: 'And then very quickly', text: 'With a metre and a half of water there is no angle at which the ship is safe. It leans, cars begin to slide, and it goes over. In 1987 the ferry Herald of Free Enterprise sailed with its bow door open. It capsized within minutes, and 193 people died.', set: { flood: 150 }, act: 'calm', speed: 0.55, hold: 12, memos: [{ at: 'low', title: 'Going under', text: 'The low side is pulled down further and further.' }] },
      { title: 'Walls stop the run', text: 'Two walls divide the deck. The same water is on board, but now it can only run a short way in each part. The ship leans hardly at all. For this reason tanks have walls inside, and are kept either full or empty.', set: { flood: 40, walls: true }, act: 'calm', speed: 0.8, hold: 11, memos: [{ at: 'pool', title: 'Three small pools', text: 'Each one stays almost where it is.' }] },
      { title: 'Keep the sea outside', text: 'The best protection is a dry deck. Today a light on the bridge shows whether the big doors are shut, and openings in the side let water run off. A ship can carry a heavy load safely, as long as the load stays in its place.', set: { flood: 0 }, act: 'calm', speed: 0.6, hold: 11, memos: [{ at: 'bridge', title: 'The bridge', text: 'Here the officers can see if a door is open.' }] },
    ],
    sources: [
      { title: 'Flooding and subsequent capsize of ro-ro passenger ferry Herald of Free Enterprise with loss of 193 lives', by: 'Marine Accident Investigation Branch', url: 'https://www.gov.uk/maib-reports/flooding-and-subsequent-capsize-of-ro-ro-passenger-ferry-herald-of-free-enterprise-off-the-port-of-zeebrugge-belgium-with-loss-of-193-lives' },
      { title: 'Process, methods and tools for ship damage stability and flooding risk assessment', by: 'D. Vassalos, D. Paterson, F. Mauro, M. P. Mujeeb-Ahmed, E. Boulougouris', year: 2022, url: 'https://doi.org/10.1016/j.oceaneng.2022.113062' },
      { title: 'International Code on Intact Stability, 2008 (resolution MSC.267(85))', by: 'International Maritime Organization', url: 'https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.267(85).pdf' },
    ],
  },
];
