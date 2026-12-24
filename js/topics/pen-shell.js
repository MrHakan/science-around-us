export default {
  id: 'pen-shell',
  title: 'The noble pen shell',
  field: 'biology',
  simple: [
    'The noble pen shell is the largest shell of the Mediterranean. It stands upright in the sand and stays there all its life.',
    'It holds on with thousands of fine threads and feeds on tiny bits that it sieves from the water.',
    'Since 2016 a disease has killed nearly all of them. Only some lagoons and a few scattered places still have living ones.',
  ],
  sections: [
    {
      title: 'A tent peg with a sieve inside',
      body: [
        '<p>In a seagrass meadow a brown fan sometimes stands between the leaves, as long as an arm. It is <i>Pinna nobilis</i>, the noble pen shell. Its pointed end is stuck in the ground. A tuft of fine threads, the <span class="term" data-def="A tuft of strong threads with which mussels and pen shells hold on to rock, roots or sand.">byssus</span>, ties it to roots and grains.</p>',
        '<p>It is a <span class="term" data-def="An animal with two shell halves joined by a hinge, such as a mussel, an oyster or a clam.">bivalve</span> like a mussel. Its <span class="term" data-def="Folded, thin-walled organs with which animals take up oxygen from water; in bivalves they also sieve out food.">gills</span> do two jobs. They take up oxygen, and they sieve food from the water. Most of that food is fine dead stuff, much of it from the meadow around.</p>',
        '<p>Sponges, worms and other shells settle on it. On a floor of sand and leaves it is a small reef of its own.</p>',
      ].join(''),
    },
    {
      title: 'The dying since 2016',
      body: [
        '<p>In early autumn 2016 divers in Spain found many dead pen shells at once. By 2019 the dying had reached nearly the whole Mediterranean. In most places 80 to 100 of every 100 were dead. In the same year the species was listed as critically endangered.</p>',
        '<p>In the dead and dying shells researchers found a new one-celled <span class="term" data-def="A living thing that lives in or on another one and harms it.">parasite</span>, <i>Haplosporidium pinnae</i>. It is held to be the main cause. But it was later found in other shells too, some of them collected years before the dying began. Bacteria and a virus turned up in many sick animals as well. How much each of them adds is still being argued about.</p>',
      ].join(''),
    },
    {
      title: 'Where some live on',
      body: [
        '<p>The disease breaks out above all in warm water with the usual salt of the open sea. In deltas and lagoons with more or less salt, or with cool winters, shells were spared at first. Some of these beds have died since.</p>',
        '<p>The Thau lagoon in France is the best news so far. The parasite reached it too, and in 2020 many shells died in one part of it. But young ones have come up since, and counts from summer 2025 point to more than a million living shells. Elsewhere it looks worse. In April 2026 the parasite was confirmed for the southern Sea of Marmara, which had been seen as a refuge.</p>',
        '<p>Such news changes from year to year. What is written here is as of the end of 2026.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>The push of the water</strong> is <i>F</i> = ½ · <i>ρ</i> · <i>C</i> · <i>A</i> · <i>v</i>². With an area of 0.07 square metres, <i>C</i> = 1.2 and water at 0.6 metres a second that is about 16 newtons, like the weight of 1.6 kilograms. At twice the speed it is four times as much.</p>',
        '<p><strong>The disease.</strong> Every day each healthy shell falls ill with a chance that grows with the number of ill ones. If each ill shell infects more than one other before it dies, the disease runs through the bed. If it infects fewer, it fades away. In the lab that depends on warmth and salt.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>Standing.</strong> How firmly sand and threads hold is our estimate; nobody has measured it in this way. The threads are drawn too thick and far too few. A seagrass meadow brakes a steady current, but in waves large shells inside a meadow were pushed even harder in one experiment. The lab leaves that out.</p>',
        '<p><strong>Feeding.</strong> The 10 litres an hour and the catch of 8 in 10 bits are chosen. Published figures for how much a pen shell pumps lie very far apart. The front half of the shell is drawn see-through.</p>',
        '<p><strong>The dying</strong> is a simple model with one parasite. How fast it spreads and kills is chosen so that most shells die within months, as reported. The limits for warmth and salt come from a study of 2019. Bacteria, viruses, young shells drifting in and all differences between places are missing. The model cannot explain the Thau lagoon.</p>',
      ].join(''),
    },
    {
      title: 'Sea silk', deeper: true,
      body: [
        '<p>The threads can be cleaned, combed and spun. They give a very fine cloth that shines golden brown in the sun: <span class="term" data-def="A rare fabric made from the threads of the noble pen shell.">sea silk</span>. In recent centuries it was made above all in Taranto in southern Italy and on Sardinia. It was rare and costly. A traveller of 1793 reports that a pound of raw threads gave about three ounces of fine yarn.</p>',
        '<p>Shells were collected for it, for food and for decoration. Since 1992 the species has been protected in the European Union. In 2016 a few women in Sant’Antioco on Sardinia still knew the craft and showed it on a very small scale.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Snorkelling over seagrass you may see brown fans standing upright. Today most of them are empty.',
    'Large pen shells in old houses and shops mostly come from times when collecting was still allowed.',
    'The mussels on harbour walls hold on in the same way, with threads that they spin themselves.',
    'Apps and web pages of marine parks take reports of living shells. A photo and the place are enough.',
  ],
  misconception: {
    wrong: 'A shell is a thing that lies about on the beach.',
    right: 'A shell is the house of a living animal, with gills, a heart and muscles. The noble pen shell can live for decades and needs its place in the sand for all that time.',
  },
  relation: {
    formula: '<i>F</i> = ½ · <i>ρ</i> · <i>C</i> · <i>A</i> · <i>v</i>²',
    meaning: 'F is the push of the water, ρ its density, A the area that stands in the way, v the speed. C depends on the shape. Because of the square, a storm counts for much more than a breeze.',
  },
  tryThis: [
    'Turn off “With its threads” and raise “Speed of the water” until the shell falls. Then press “Stand it up again” and try with threads.',
    'Set “Part in the sand” to 20 and to 50 and compare how fast the water may flow.',
    'Choose “Inside the shell” and press “Startle it”. The shell shuts, and no water flows.',
    'Choose “The great dying” and press “The parasite arrives”. Do it again with “Salt in the water” at 30.',
    'Set “Shells that can resist” to 10 and press “The parasite arrives”. Count how many are left after a year.',
  ],
  predict: {
    question: 'The parasite comes into two beds of pen shells, one in the open sea with 38 grams of salt, one near a river mouth with 30. What happens in the lab?',
    options: ['Both beds die', 'The bed near the river mouth is mostly spared', 'The bed in the open sea is mostly spared'],
    answer: 1,
    check: 'Choose “The great dying”, press “The parasite arrives” with “Salt in the water” at 38 and then at 30.',
    explain: 'The disease was seen to break out mostly between 36.5 and 39.7 grams of salt. That is what the lab uses. In reality low salt has not protected every place, and other causes play a part.',
  },
  quiz: [
    {
      q: 'What do the thousands of threads of the pen shell do?',
      options: ['They catch small fish and shrimps', 'They tie the shell to the ground', 'They warn it of enemies nearby'],
      answer: 1,
      why: 'Each thread is glued to a root, a pebble or a grain. Together they work like guy ropes. Food comes in another way, with the water through the gills.',
    },
    {
      q: 'You find a living noble pen shell while snorkelling. What is right?',
      options: ['Leave it alone and report the place', 'Bring it to deeper water, where it is safer', 'Take it out to look for the parasite'],
      answer: 0,
      why: 'Shells that are torn loose often die. It is strictly protected. For research a photo and the exact place are worth a great deal.',
    },
    {
      q: 'What is known about the cause of the dying since 2016?',
      options: ['It was only the heat of the sea', 'Nothing is known at all', 'A parasite is the main suspect'],
      answer: 2,
      why: 'The parasite Haplosporidium pinnae was found in most dying beds. Bacteria and a virus were found too. How they work together with warmth and salt is still being studied.',
    },
  ],
  sources: [
    { title: 'Pinna nobilis, the Vanishing Giant: A Comprehensive Review on the Decline of a Mediterranean Icon', by: 'I. Azzena et al.', year: 2025, url: 'https://doi.org/10.3390/ani15142044' },
    { title: 'Pinna nobilis. The IUCN Red List of Threatened Species 2019', by: 'D. Kersting et al.', year: 2019, url: 'https://www.iucnredlist.org/species/160075998/160081499' },
    { title: 'Surviving the collapse: unprecedented densities of the critically endangered fan mussel Pinna nobilis in a Mediterranean coastal lagoon', by: 'M. Foulquié et al.', year: 2026, url: 'https://doi.org/10.1038/s41598-026-48614-z' },
    { title: 'Haplosporidium pinnae infection confirmed in Pinna nobilis populations in the Sea of Marmara', by: 'U. Karadurmuş et al.', year: 2026, url: 'https://doi.org/10.3354/dao03912' },
    { title: 'Landscape of Sea-Silk: Traces of traditional production around the Mediterranean Sea', by: 'F. Maeder', year: 2016, url: 'https://costume.mini.icom.museum/wp-content/uploads/sites/10/2018/12/Milan_2016_Proceedings_-_Maeder.pdf' },
  ],
};
