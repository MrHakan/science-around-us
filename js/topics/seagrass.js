export default {
  id: 'seagrass',
  title: 'Seagrass meadows',
  field: 'biology',
  simple: [
    'Seagrasses are flowering plants that live under water. They have real roots, stems and leaves, unlike seaweeds.',
    'They need clear, bright water. Their leaves catch sand, shelter young fish and take force from the waves.',
    'The Mediterranean kind, Posidonia, spreads only a few centimetres a year. Damage takes decades to heal, if it heals at all.',
  ],
  sections: [
    {
      title: 'Plants that went back to the sea',
      body: [
        '<p>What lies dark on the sea floor near many Mediterranean beaches is mostly not seaweed. It is a meadow of <span class="term" data-def="A flowering plant that lives entirely under salt water, with roots, stems and leaves.">seagrass</span>. The most important kind there is <i>Posidonia oceanica</i>. It grows nowhere else in the world.</p>',
        '<p>A seaweed holds on to a rock and has neither roots nor flowers. Seagrass has both. Its creeping stem, the <span class="term" data-def="A stem that creeps along or under the ground and sends up shoots; the plant spreads with it.">rhizome</span>, runs through the sand and sends up bundles of ribbon leaves. Now and then it flowers, and its fruits float away.</p>',
        '<p>All this needs light. In cloudy water the light runs out sooner, and the lower edge of the meadow moves up.</p>',
      ].join(''),
    },
    {
      title: 'A floor that grows',
      body: [
        '<p>Between the leaves the water comes to rest and drops what it carries. The stems grow upwards through the new sand. What they leave behind becomes the <span class="term" data-def="The thick layer of old stems, roots and trapped sand under a Posidonia meadow; divers use the French word matte.">mat</span>, a layer of old stems, roots and sand. It can be several metres thick and thousands of years old.</p>',
        '<p>Because hardly any oxygen gets into the mat, little rots there. The carbon in it stays buried. How much that is worldwide was long put too high. Newer measurements give about a quarter of the old figure. That is still a lot for so small an area.</p>',
      ].join(''),
    },
    {
      title: 'Slow to heal',
      body: [
        '<p>Posidonia plants can become extremely old, because new pieces of stem keep growing while others die. Researchers have found the same plant, copied again and again, over kilometres. They estimate such plants at hundreds to thousands of years.</p>',
        '<p>The other side of this is slowness. The stems creep on by about 1 to 6 centimetres a year. An anchor tears out in a minute what needs decades to close. Cloudy water, building on the coast and dragged nets do harm as well.</p>',
        '<p>Meadows are worth the care. Fish and squid grow up in them. They slow waves and currents and hold the sand in front of the beach.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Light.</strong> Each metre of water takes away the same share: <i>I</i> = <i>I</i><sub>0</sub> · e<sup>−<i>kz</i></sup>. With <i>k</i> = 0.057 per metre a tenth is left at 40 metres, because ln 10 / 0.057 = 40. In murky water with <i>k</i> = 0.2 that happens at 11.5 metres.</p>',
        '<p><strong>The mat.</strong> Off Corsica the first metre was on average 1,656 years old, which is 0.6 millimetres a year. There 403.5 million cubic metres of mat hold about 15.6 million tonnes of carbon. That is 39 kilograms in each cubic metre, or 97 kilograms under each square metre of a mat 2.5 metres thick.</p>',
        '<p><strong>The scar.</strong> A strip of width <i>w</i> closes from both sides: <i>t</i> = <i>w</i> / (2<i>v</i>). For 1.6 metres and 3 centimetres a year that is 27 years.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The plant.</strong> That it needs a tenth of the light is our round figure. It is chosen so that the limit in clear water lies at 40 metres, as in nature. The clearness of the three kinds of water is chosen too. Temperature, storms and nutrients are left out, and the seasons as well.</p>',
        '<p><strong>The mat</strong> rises evenly in the lab. In reality it does so in fits and starts, and older studies give up to a metre in a century for some places. How fast it wears away after the meadow has died is a guess. Dead mats can also last for a very long time.</p>',
        '<p><strong>The scar</strong> closes with the same speed everywhere. Often it does not close at all, because currents wash out the bare sand and the hole grows. New plants from seeds or torn-off pieces are left out, they are rare.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>To see how old a mat is, researchers push long tubes into the sea floor and pull up a core. The layers are dated with radioactive carbon or lead. Sound waves show how thick the mat is where nobody has drilled.</p>',
        '<p>In November 2026 a team published 332 such cores from all over the world. On average seagrass buries 25 grams of carbon per square metre a year, or 44 grams, depending on how one averages. The old and often repeated figure of 138 grams rested on few and mixed data.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The brown banks of leaves on Mediterranean beaches are shed seagrass. They break the winter waves and hold the sand, so it is good to leave them.',
    'The fuzzy brown balls on the beach are rolled from fibres of old Posidonia leaves and stems.',
    'From a boat or a cliff you can tell them apart: bright patches are sand, dark ones are often seagrass.',
    'If you anchor, look for sand. In many bays there are buoys to tie up to.',
  ],
  misconception: {
    wrong: 'Seagrass is a kind of seaweed, and it grows back quickly.',
    right: 'It is a flowering plant with roots. Posidonia is among the slowest plants in the sea. A torn-out patch needs decades, and some never close.',
  },
  relation: {
    formula: '<i>I</i> = <i>I</i><sub>0</sub> · e<sup>−<i>kz</i></sup>',
    meaning: 'I is the light that is left at the depth z, I₀ the light at the surface. The number k says how cloudy the water is. The larger it is, the sooner it gets dark.',
  },
  tryThis: [
    'Press “Flower and fruit” and watch the fruits float away.',
    'Move “Depth” down until the plant starves. Then choose “A little cloudy” and find the new limit.',
    'Choose “The mat below the meadow” and press “Let the mat grow”, then “The meadow dies”.',
    'Set “Carbon buried” to 138, the old figure, and then to 25. Compare the carbon under each square metre.',
    'Choose “The scar of an anchor”, press “Let the years pass”, and do it again with “Another anchor every ten years”.',
  ],
  predict: {
    question: 'An anchor tears a bare strip 1.6 metres wide into the meadow. The stems grow 3 centimetres a year. How long until it has closed?',
    options: ['About 3 years', 'About 27 years', 'About 100 years'],
    answer: 1,
    check: 'Choose “The scar of an anchor” and press “Let the years pass”.',
    explain: 'The plants creep in from both sides, together 6 centimetres a year. 160 divided by 6 is about 27. In reality it can take much longer, or never happen.',
  },
  quiz: [
    {
      q: 'A harbour is being built, and mud clouds the water for years. The meadow nearby is not touched. What may happen?',
      options: ['Its lower edge dies, because it gets too dark', 'It grows faster on the mud', 'Nothing, plants under water need no light'],
      answer: 0,
      why: 'Seagrass lives on light like any green plant. In cloudy water the light runs out at a smaller depth. The deepest plants starve first.',
    },
    {
      q: 'Why do the old stems under the meadow hardly rot?',
      options: ['Salt water kills all microbes', 'The sea floor is too cold', 'There is almost no oxygen in the mat'],
      answer: 2,
      why: 'Most microbes that break down wood and leaves need oxygen. Packed in sand and mud the old stems get almost none, so they last for thousands of years.',
    },
    {
      q: 'You want to spend the night in a bay with your boat. Where should the anchor go?',
      options: ['Into the dark patches, they hold better', 'Onto a bright patch of sand', 'It makes no difference'],
      answer: 1,
      why: 'Dark patches are often seagrass. Pulling up an anchor there tears out whole plants with their stems, and they need decades to come back.',
    },
  ],
  sources: [
    { title: 'The necromass of the Posidonia oceanica seagrass meadow: fate, role, ecosystem services and vulnerability', by: 'C.-F. Boudouresque et al.', year: 2016, url: 'https://doi.org/10.1007/s10750-015-2333-y' },
    { title: 'Seagrass sediment organic carbon burial rates are globally significant', by: 'A. Arias-Ortiz et al.', year: 2026, url: 'https://doi.org/10.1038/s41467-026-79168-3' },
    { title: 'Sizing the carbon sink associated with Posidonia oceanica seagrass meadows using very high-resolution seismic reflection imaging', by: 'B. Monnier et al.', year: 2021, url: 'https://doi.org/10.1016/j.marenvres.2021.105415' },
    { title: 'Implications of Extreme Life Span in Clonal Organisms: Millenary Clones in Meadows of the Threatened Seagrass Posidonia oceanica', by: 'S. Arnaud-Haond et al.', year: 2012, url: 'https://doi.org/10.1371/journal.pone.0030454' },
    { title: 'Safeguarding Mediterranean Seagrass Blue Forests from Anchoring Damage', by: 'WWF', year: 2025, url: 'https://wwfeu.awsassets.panda.org/downloads/safeguarding-mediterranean-seagrass-blue-forests-from-anchoring-damage-full-report.pdf' },
  ],
};
