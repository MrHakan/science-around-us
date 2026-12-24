export default {
  id: 'ageing',
  title: 'Growing old',
  field: 'biology',
  simple: [
    'With age a body repairs itself less and less well. How fast that goes differs enormously from animal to animal.',
    'Evolution hardly notices harm that comes late in life. That is one of the leading ideas why ageing exists.',
    'In skin the fibres that hold it firm get fewer. Folds that were smoothed out before now stay.',
  ],
  sections: [
    {
      title: 'Damage and repair',
      body: [
        '<p>In every body something breaks all the time: proteins, cells, pieces of DNA. As long as repair keeps up, nobody notices. <span class="term" data-def="The gradual loss of strength and repair with the years, so that the risk of dying rises.">Ageing</span> means that it no longer quite keeps up. There is not one single cause. Researchers know several changes that go together.</p>',
        '<p>One of them concerns the <span class="term" data-def="Caps at the ends of chromosomes that get a little shorter when a cell divides.">telomeres</span>, the end caps of the chromosomes. In many cells they get shorter with each division. If they are too short, the cell stops dividing. Mice bred with very long telomeres lived longer. But length alone does not decide: mice have far longer telomeres than people and live much shorter lives. And in some families very long telomeres go with a higher risk of cancer.</p>',
        '<p>Another is about <span class="term" data-def="A cell that has stopped dividing for good but stays alive and sends out signals.">senescent cells</span>. They have stopped dividing but stay and send out signals. When researchers removed many of them in mice, these lived about a quarter longer. In another mouse study the removal did harm, because some of these cells are needed. What this means for people is open.</p>',
      ].join(''),
    },
    {
      title: 'What evolution sees',
      body: [
        '<p>Why has evolution not put an end to ageing? Three ideas are discussed, and they do not exclude each other. In 1952 Peter Medawar pointed out that late harm is hardly weeded out. George Williams added that a gene may be useful early and harmful late. Thomas Kirkwood said that repair costs energy that could go into offspring.</p>',
        '<p>Experiments with flies support the basic idea. But not all living things follow it. Many plants show no sign of ageing, and some animals hardly do. So the theories explain a great deal, and not everything.</p>',
      ].join(''),
    },
    {
      title: 'Skin with a history',
      body: [
        '<p>The firmness of skin comes from its lower layer. <span class="term" data-def="A protein that forms strong ropes; it holds skin, tendons and bones together.">Collagen</span> makes it strong, elastic fibres make it springy. With age both get fewer, and the cells that build them have less hold. That gives fine lines. Years of strong sun add deeper folds and spots.</p>',
        '<p>Fingers that wrinkle in the bath are another matter. There nerves narrow the blood vessels, and after a while all is smooth again.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Few reach old age.</strong> If one in five dies each year whatever its age, 0.8<sup>10</sup> = 0.11 are left after ten years. That is 11 of 100, without any ageing.</p>',
        '<p><strong>The rule of size.</strong> For mammals the database AnAge gives a longest life of about 4.88 · <i>m</i><sup>0.153</sup> years, with the mass <i>m</i> in grams. A mouse of 20 grams comes to 8 years, an elephant of 4.8 tonnes to 51. If the mass is multiplied by ten, life gets longer by a factor of only 1.4.</p>',
        '<p><strong>The bat.</strong> For 7 grams the rule gives 6.6 years. The oldest known Brandt’s bat reached 41. That is 6.2 times as much.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The herd</strong> is invented. Each animal has a single parent and one gene for each year of life. How often faults arise and how much they harm is chosen so that something happens within 1,500 years. Free places are always taken by newborn ones. If a full herd harmed the old ones instead, more accidents need not bring earlier ageing.</p>',
        '<p><strong>The skin.</strong> That fibres get fewer, and faster in the sun, is measured. The percentages, the time for springing back and the depth of the folds are our own estimates. People differ widely. Creases also come from bone, fat and muscles, which are missing here.</p>',
        '<p><strong>The animals.</strong> The numbers are records, not the usual length of a life. For well-watched animals such as mice and people they are more certain than for a shark. In the wild most animals die long before.</p>',
      ].join(''),
    },
    {
      title: 'How do you ask a shark its age?', deeper: true,
      body: [
        '<p>Greenland sharks have no hard bones with yearly rings. But the centre of the eye lens forms before birth and hardly changes afterwards. In 2016 researchers measured the radioactive carbon in it. Atomic bomb tests around 1960 left a mark in the sea, and only small, young sharks carried it. For the big ones the method gives wide ranges.</p>',
        '<p>In bowhead whales a protein building block in the lens slowly flips into its mirror image. The older the whale, the more is flipped. There is a second clue: old stone and metal harpoon points were found in some whales. They had survived a hunt long ago.</p>',
        '<p>Very old does not mean untouched. In 2026 a study found that the hearts of Greenland sharks do show many marks of age. They seem to cope well with them.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Pinch the skin on the back of your hand and let go. In young people it is flat again at once, in old people it takes a little longer.',
    'Compare the skin of your face or hands with a place that never sees the Sun.',
    'Small pets have short lives: a hamster lives two or three years, a parrot can live for decades.',
    'Old people often know better than young ones how things hang together. Not everything declines with age.',
  ],
  misconception: {
    wrong: 'Animals age so that there is room for the young.',
    right: 'It may work out like that, but most researchers doubt that ageing evolved for this purpose. The usual view is that late harm slips past selection.',
  },
  relation: {
    formula: 'share alive = <i>s</i><sup><i>n</i></sup>',
    meaning: 's is the share that survives one year, n the number of years. With s = 0.8 only 11 of 100 are left after ten years. What happens to them then hardly counts for evolution.',
  },
  tryThis: [
    'Press “Let generations pass” and watch the red columns grow, first on the right.',
    'Set “Killed by accident every year” to 5 and then to 40, and let generations pass each time. When does old age begin?',
    'Choose “Skin and wrinkles”, press “Smile” at the age of 20 and again at 80.',
    'Switch on “A life with much sun” and move “Age of the skin” slowly up.',
    'Choose “Short and long lives”, press “Let 400 years pass” and see who is left at the end.',
  ],
  predict: {
    question: 'In the herd, faults arise equally often for every age. Which ones pile up over many generations?',
    options: ['Those that harm the young', 'Those that harm the old', 'All of them equally'],
    answer: 1,
    check: 'Press “Start with spotless genes”, then “Let generations pass”, and look at the red columns.',
    explain: 'Whoever carries a fault for early life has few offspring, and it dies out. A fault for late life has mostly been passed on before it does any harm.',
  },
  quiz: [
    {
      q: 'What makes skin smooth again after you smile?',
      options: ['The outer layer melts together', 'New cells grow at once', 'Springy fibres in the lower layer'],
      answer: 2,
      why: 'Elastic fibres pull the skin back like rubber bands. With age, and even more with much sun, they do this less and less well.',
    },
    {
      q: 'What do we know about removing old, senescent cells?',
      options: ['Mouse studies disagree', 'People live longer with it', 'It has never been tried'],
      answer: 0,
      why: 'In one study mice lived about a quarter longer. In another they fell ill, because such cells have tasks as well. For people the question is open.',
    },
    {
      q: 'A bat weighs less than a mouse but can live ten times as long. What does that show?',
      options: ['That weight decides everything', 'That size is only one part of the matter', 'That bats do not age'],
      answer: 1,
      why: 'Large animals live longer on average. But how well a body is kept in repair can differ greatly between animals of the same size.',
    },
  ],
  sources: [
    { title: 'Horizons in the evolution of aging', by: 'T. Flatt and L. Partridge', year: 2018, url: 'https://doi.org/10.1186/s12915-018-0562-z' },
    { title: 'Molecular Mechanisms of Dermal Aging and Antiaging Approaches', by: 'J. W. Shin et al.', year: 2019, url: 'https://doi.org/10.3390/ijms20092126' },
    { title: 'Naturally occurring p16Ink4a-positive cells shorten healthy lifespan', by: 'D. J. Baker et al.', year: 2016, url: 'https://doi.org/10.1038/nature16932' },
    { title: 'Defined p16High Senescent Cell Types Are Indispensable for Mouse Healthspan', by: 'L. Grosse et al.', year: 2020, url: 'https://doi.org/10.1016/j.cmet.2020.05.002' },
    { title: 'AnAge: The Animal Ageing and Longevity Database', by: 'Human Ageing Genomic Resources', url: 'https://genomics.senescence.info/species/index.html' },
  ],
};
