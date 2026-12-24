export default [
  {
    slug: 'how-does-a-shell-as-long-as-an-arm-stand-upright',
    q: 'How does a shell as long as an arm stand upright in the sand?',
    path: ['pen-shell', 'seagrass', 'levers'],
    answer: 'The noble pen shell sticks in the ground with its pointed end, a fifth to a third of its length deep. From there it spins 20,000 to 30,000 fine threads. They grip roots, pebbles and grains of sand like the guy ropes of a tent. So it holds against waves, although it stands up like a sail.',
    steps: [
      { title: 'The giant of the Mediterranean', text: 'Pinna nobilis, the noble pen shell, is the largest shell of the Mediterranean and lives nowhere else. This one is 60 centimetres long, about as long as an arm. The largest measure over a metre. We have cut the sand open in front, so that you see its pointed end.', view: 'stand', set: { mode: 'stand', flow: 0.6, deep: 33, byssus: true }, act: 'up', hold: 14, memos: [{ at: 'tip', title: 'The pointed end', text: 'A third of the shell is in the ground here.' }] },
      { title: 'Thousands of threads', text: 'With its foot it spins one thread after another and glues each to a root, a pebble or a grain of sand. There are 20,000 to 30,000 of them. A single thread is finer than a hair, and together they are like a root. They wear out, and it has to keep making new ones.', view: 'threads', hold: 14, memos: [{ at: 'tuft', title: 'The tuft', text: 'Each thread ends at something firm.' }] },
      { title: 'Without threads', text: 'We take the threads away and let the water flow faster. The shell stands up like a sail, and twice the speed means four times the push. In our estimate the sand alone lets go at about one metre a second. The shell falls over. Waves do tear some of them loose, and many of those die.', view: 'stand', set: { byssus: false, flow: 1.2 }, act: 'up', ease: 6, hold: 15, memos: [{ at: 'push', title: 'The push', text: 'It acts high up, like a hand at the end of a lever.' }] },
      { title: 'With threads', text: 'The same water, and the threads are back. Now the shell holds, in our estimate up to 1.7 metres a second. A heavy storm can still tear it out. An anchor or a careless hand can do so at any time.', view: 'stand', set: { byssus: true, flow: 1.2 }, act: 'up', hold: 14, memos: [{ at: 'tuft', title: 'They hold', text: 'Threads and sand share the pull.' }] },
    ],
    sources: [
      { title: 'Pinna nobilis, the Vanishing Giant: A Comprehensive Review on the Decline of a Mediterranean Icon', by: 'I. Azzena et al.', year: 2025, url: 'https://doi.org/10.3390/ani15142044' },
      { title: 'The byssus threads of Pinna nobilis: A histochemical and ultrastructural study', by: 'A. Diana et al.', year: 2017, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5695422/' },
      { title: 'Seagrass Meadows Modify Drag Forces on the Shell of the Fan Mussel Pinna nobilis', by: 'I. E. Hendriks et al.', year: 2011, url: 'https://doi.org/10.1007/s12237-010-9309-y' },
    ],
  },
  {
    slug: 'how-does-a-pen-shell-live-without-going-anywhere',
    q: 'How does a pen shell live without ever going anywhere?',
    path: ['pen-shell', 'animal-bodies', 'seagrass'],
    answer: 'It lets the sea come to it. Tiny hairs on its gills draw water in at the open end. Slime on the gills holds back fine bits: crumbs of dead plants, algae, pollen. They travel to the mouth, and the water flows out cleaner. A small shrimp or crab often lives between the gills.',
    steps: [
      { title: 'A look inside', text: 'We make the front half of the shell see-through. Two large pleated curtains fill most of it: the gills. The round piece is the muscle that can shut the shell. A pen shell can live for decades and stays in the same place all its life.', view: 'feed', set: { mode: 'feed', bits: 60, guest: 'shrimp' }, hold: 13, memos: [{ at: 'muscle', title: 'The muscle', text: 'It pulls, a springy band pushes the shell open again.' }] },
      { title: 'A sieve that breathes', text: 'Tiny beating hairs drive the water through the gills. It brings oxygen and food. The green bits are caught in slime and turn yellow here. They slide down to the mouth near the pointed end. What is left flows out on the other side.', view: 'inside', hold: 15, memos: [{ at: 'gill', title: 'Gills', text: 'Lungs and kitchen sieve in one.' }] },
      { title: 'What it eats', text: 'Researchers found that most of its food is detritus, crumbs of dead plants and animals. In a meadow much of that comes from the seagrass. We let one shell clean a tank of 200 litres. How much a wild one pumps is reported so differently that our 10 litres an hour are only an example.', view: 'feed', set: { bits: 100 }, hold: 16, memos: [{ at: 'water', title: 'Food drifts by', text: 'Nobody has to go and look for it.' }] },
      { title: 'A knock on the door', text: 'Something comes near. The muscle pulls, and the shell snaps shut. As long as it is shut, no water flows, and it neither eats nor breathes well. So it opens again soon. A diver who touches it costs it time and strength.', view: 'inside', act: 'touch', hold: 13, memos: [{ at: 'slot', title: 'Shut', text: 'After nine seconds here it opens again.' }] },
      { title: 'A lodger', text: 'Between the gills there often lives a small shrimp, Pontonia pinnophylax, or a small crab. In ancient Rome people told that the crab keeps watch for its host. That is a fable. What host and lodger really do for each other is poorly known.', view: 'inside', set: { guest: 'crab' }, hold: 15, memos: [{ at: 'guest', title: 'Safe in here', text: 'Two hard walls around it, and food floats in.' }] },
    ],
    sources: [
      { title: 'Pinna nobilis, the Vanishing Giant: A Comprehensive Review on the Decline of a Mediterranean Icon', by: 'I. Azzena et al.', year: 2025, url: 'https://doi.org/10.3390/ani15142044' },
      { title: 'Pinna nobilis. The IUCN Red List of Threatened Species 2019', by: 'D. Kersting et al.', year: 2019, url: 'https://www.iucnredlist.org/species/160075998/160081499' },
    ],
  },
  {
    slug: 'why-have-nearly-all-noble-pen-shells-died',
    q: 'Why have nearly all noble pen shells died since 2016?',
    path: ['pen-shell', 'microbes', 'immunity'],
    answer: 'In autumn 2016 a mass dying began on the coast of Spain. Within three years it reached the whole Mediterranean and killed 80 to 100 of 100 in most places. The main suspect is a one-celled parasite, Haplosporidium pinnae. Bacteria and a virus have been found too, and warm water plays a part. Some lagoons still have living shells.',
    steps: [
      { title: 'A bed of a hundred', text: 'Until 2016 the noble pen shell was common in many bays. Here is a bed of a hundred, as a model. The sea has 38 grams of salt per kilogram, as in much of the western Mediterranean, and stays above 13.5 degrees even in winter. The first yellow shells are a sign of what is coming.', view: 'near', set: { mode: 'ill', salt: 38, winter: 14, tough: 1 }, act: 'spread', speed: 0.05, hold: 13, memos: [{ at: 'healthy', title: 'A healthy shell', text: 'It stands a little open.' }] },
      { title: 'The parasite arrives', text: 'Haplosporidium pinnae was unknown to science before. It sits in the gut and the tissue around it, and currents carry it on. The yellow shells are ill, the pale ones dead. In real bays all shells were sometimes dead within three months. In this lab it takes a little longer.', view: 'ill', act: 'spread', speed: 1, hold: 17, memos: [{ at: 'field', title: 'From one to all', text: 'What is left are the few that can resist.' }] },
      { title: 'Warmth and salt', text: 'Researchers compared many places. The disease broke out mostly above 13.5 degrees and with 36.5 to 39.7 grams of salt. We set 30 grams, as near a river mouth. In the model hardly any shell falls ill. So people looked for survivors in deltas and lagoons, and found some.', view: 'ill', set: { salt: 30 }, act: 'spread', hold: 16, memos: [{ at: 'field', title: 'Less salt', text: 'The parasite does not get going.' }] },
      { title: 'Not the whole story', text: 'Other microbes were found in dying shells, bacteria and a virus that attacks their immune cells. Some researchers think that several of them together, and heat, bring the shells down. Yet in the Thau lagoon in France shells live on in water almost as salty as the open sea, although the parasite got there too in 2020. Why, nobody knows yet.', view: 'near', hold: 17, memos: [{ at: 'healthy', title: 'Still alive', text: 'The lab knows only salt and warmth. Nature knows more.' }] },
      { title: 'The last places', text: 'In summer 2025 divers counted in the Thau lagoon and estimated 1.4 million shells, in a density they call unprecedented. The Sea of Marmara was a refuge too. There the parasite was found in shells collected in November 2024. In the open sea off Spain only a few are left.', view: 'ill', set: { salt: 38, tough: 5 }, act: 'spread', hold: 17, memos: [{ at: 'field', title: 'A few resist', text: 'With five resistant shells of a hundred, five are left.' }] },
      { title: 'If you see one', text: 'Look, but do not touch. The noble pen shell is strictly protected and listed as critically endangered. If you find a living one, note the place and tell local researchers or a marine park. Almost half of the survivors known off Spain were found with the help of such reports.', view: 'near', set: { salt: 30 }, act: 'spread', speed: 0.2, hold: 14, memos: [{ at: 'healthy', title: 'Every one counts', text: 'Its young drift with the current and may settle elsewhere.' }] },
    ],
    sources: [
      { title: 'Pinna nobilis. The IUCN Red List of Threatened Species 2019', by: 'D. Kersting et al.', year: 2019, url: 'https://www.iucnredlist.org/species/160075998/160081499' },
      { title: 'Tracking a mass mortality outbreak of pen shell Pinna nobilis populations: A collaborative effort of scientists and citizens', by: 'M. Cabanellas-Reboredo et al.', year: 2019, url: 'https://doi.org/10.1038/s41598-019-49808-4' },
      { title: 'Surviving the collapse: unprecedented densities of the critically endangered fan mussel Pinna nobilis in a Mediterranean coastal lagoon', by: 'M. Foulquié et al.', year: 2026, url: 'https://doi.org/10.1038/s41598-026-48614-z' },
      { title: 'Population status of the Critically Endangered fan mussel Pinna nobilis in Thau Lagoon (France)', by: 'M. Foulquié et al.', year: 2024, url: 'https://www.int-res.com/articles/esr2024/55/n055p021.pdf' },
      { title: 'Haplosporidium pinnae infection confirmed in Pinna nobilis populations in the Sea of Marmara', by: 'U. Karadurmuş et al.', year: 2026, url: 'https://doi.org/10.3354/dao03912' },
      { title: 'Chasing Pinna nobilis Survivors: Current Status in Spanish Open Coastal Waters', by: 'F. Maresca et al.', year: 2025, url: 'https://doi.org/10.3390/ani15213075' },
    ],
  },
];
