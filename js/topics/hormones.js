export default {
  id: 'hormones',
  title: 'Hormones: messages in the blood',
  field: 'biology',
  simple: [
    'A hormone is a messenger. A gland gives it to the blood, and the blood carries it to every part of the body.',
    'Only cells with a fitting lock can read the message. The same hormone can mean different things to different cells.',
    'Tiny amounts are enough to change the pulse, the sugar in the blood, sleep, mood and growth.',
  ],
  sections: [
    {
      title: 'Letters to everyone, read by a few',
      body: [
        '<p>Your body has two ways to send news. Nerves work like a telephone: fast, and to one place. <span class="term" data-def="A messenger substance that a gland releases into the blood and that changes how distant cells work.">Hormones</span> work like a notice on every door in town. They are slower but they reach everybody.</p>',
        '<p>They are made in <span class="term" data-def="An organ or group of cells that makes a substance and gives it off.">glands</span>, for example in the thyroid gland in the neck, in the pancreas or in the ovaries and testicles. A gland as small as a pea at the base of the brain, the pituitary, directs several of the others.</p>',
        '<p>Every cell meets the hormones in the blood, but it notices only those for which it has a <span class="term" data-def="A protein on or in a cell that a particular messenger fits, as a key fits a lock.">receptor</span>. That is a protein with a shape that fits, like a lock for one key. What happens next depends on the cell. Adrenaline makes the heart beat faster, and at the same time it calms the gut.</p>',
      ].join(''),
    },
    {
      title: 'Ready in a minute',
      body: [
        '<p>A dog barks behind you. Your heart leaps before you have understood why. Nerves do that. A few seconds later adrenaline from the glands above the kidneys arrives and keeps the alarm going. Pulse, breath and blood sugar rise, the pupils widen, and blood moves from the gut to the muscles.</p>',
        '<p>This prepares you to fight or to run, and it helped our ancestors to survive. It also comes before an exam or a speech, when there is nobody to run from. Moving about, breathing slowly and a little time help. The adrenaline breaks down by itself.</p>',
      ].join(''),
    },
    {
      title: 'Growing, and stopping',
      body: [
        '<p>Long bones grow at the <span class="term" data-def="A layer of cartilage near the end of a bone in young people, where the bone grows longer.">growth plates</span>. Growth hormone keeps them busy through childhood. At puberty sex hormones join in and the pace nearly doubles for a year or two. In girls this happens at about 12 on average, in boys at about 14. Starting two years earlier or later is normal.</p>',
        '<p>The same hormones also close the plates. Once they have turned into bone, no food, sport or medicine can add height. The final height depends mostly on the parents, and also on food, illness and sleep during childhood.</p>',
      ].join(''),
    },
    {
      title: 'The body steers itself',
      body: [
        '<p>Many hormones watch over their own effect. If there is enough thyroid hormone in the blood, the pituitary gland stops asking for more. This works like the thermostat of a heating system and is called <span class="term" data-def="A loop in which the result of a process slows the process down and so keeps it steady.">negative feedback</span>. It keeps most hormones at a steady level for years.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>A hormone that is broken down at a steady rate has a half-life. For adrenaline it is about two minutes: <i>A</i>(<i>t</i>) = <i>A</i><sub>0</sub> · ½<sup><i>t</i>/2 min</sup>. After ten minutes only 1/32 is left. Cortisol lasts for more than an hour and thyroid hormone for about a week.</p>',
        '<p>The amounts are tiny. At rest a litre of blood holds about 0.05 millionths of a gram of adrenaline. That is like a pinch of salt in an Olympic swimming pool.</p>',
        '<p>The growth curves in the lab follow a formula by Michael Preece and Mary Jane Baines with five numbers: the final height, a height and an age shortly after the peak, and a slow and a fast pace of growth. The lab uses their averages for 35 boys and 23 girls from England.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1849 Arnold Berthold took the testicles out of young cocks. They grew no comb and did not crow. When he put a testicle back into the belly, away from all its nerves, they became normal cocks. Something in the blood had to carry the message.</p>',
        '<p>In 1901 Jōkichi Takamine and Keizo Uenaka purified adrenaline. In 1902 William Bayliss and Ernest Starling found a substance from the gut that makes the pancreas work, and Starling then coined the word hormone from the Greek for “I set in motion”. In 1994 doctors described a man of 28 who was still growing. His body could not read oestrogen. So it became clear that oestrogen closes the growth plates in men too.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The numbers for the fright are rounded. In one study adrenaline doubled while people gave a speech. The dog in the lab is a stronger fright, with about six times the resting level. How strongly a person reacts differs a lot, and the model does not show breathing, sweat or trembling. One dot stands for billions of molecules. The three round windows are not to scale.</p>',
        '<p>In “Who listens?” each cell carries only three locks, while a real cell carries thousands of them, of many kinds. The table shows the main effects and is far from complete: gut and bone cells, for example, have some locks for insulin too. The growth curves are averages. They cannot tell how tall you will be, and only a doctor can judge whether a child grows normally.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Your heart pounds in a horror film although you sit safely on a sofa.',
    'People with asthma breathe in a relative of adrenaline that widens the airways.',
    'Trousers that fitted in spring are too short in autumn: a growth spurt.',
    'Growth hormone comes in bursts, and most of it is released at night during deep sleep.',
  ],
  misconception: {
    wrong: 'Hormones are something that only teenagers have.',
    right: 'Everybody has dozens of them from before birth to old age. They steer sugar, water, sleep, growth and much more. In puberty only some of them rise.',
  },
  relation: {
    formula: '<i>A</i>(<i>t</i>) = <i>A</i><sub>0</sub> · ½<sup><i>t</i>/<i>T</i></sup>',
    meaning: 'What is left of a hormone after time t if half of it disappears in the time T. For adrenaline T is about two minutes, for cortisol more than an hour.',
  },
  tryThis: [
    'Press “Woof!” and watch the chart. The pulse climbs first, the adrenaline a few seconds later.',
    'Switch on “Block the locks on the heart” and press “Woof!” again. The pupil still widens, but the pulse stays low.',
    'Choose “Who listens?” and go through “Hormone in the blood”. Find the two cells that hardly react to insulin.',
    'Choose “Growing up” and press “Let the years pass”. Watch the plate in the window when the curve reaches its peak.',
    'Switch “Average” between “Girl” and “Boy” at the age of 12. Who is taller?',
  ],
  predict: {
    question: 'Adrenaline reaches every organ with the blood. What does it do to the vessels in the gut?',
    options: ['It widens them, as in the muscles', 'It makes them narrow', 'Nothing, the gut cannot notice it'],
    answer: 1,
    check: 'Press “Woof!” and compare the two round windows with vessels.',
    explain: 'The gut vessels carry another kind of lock than those of the leg muscles. The same key makes them narrow, and the blood goes where it is needed for running.',
  },
  quiz: [
    {
      q: 'Insulin floats past a cell and nothing happens. Why?',
      options: ['The cell has no fitting receptor for it', 'The insulin came from the wrong gland', 'The blood was flowing too fast'],
      answer: 0,
      why: 'A hormone reaches all cells, but only those with a fitting receptor can react. For the others it is a letter in a foreign language.',
    },
    {
      q: 'Why does your heart keep pounding for minutes after a near miss on the road?',
      options: ['The nerves have been damaged by the shock', 'The heart needs to finish the beats it has started', 'Adrenaline is still in the blood and fades slowly'],
      answer: 2,
      why: 'The nerve signal is over quickly. The hormone stays. About half of it disappears every two minutes.',
    },
    {
      q: 'Why can a 25-year-old not grow taller by taking growth hormone?',
      options: ['Adults have no blood flow in their bones', 'The growth plates have already turned into bone', 'Growth hormone only works in children’s muscles'],
      answer: 1,
      why: 'Length is added only at the growth plates. When they are closed the hormone finds nothing there to work on. In adults too much of it thickens bones and is harmful.',
    },
  ],
  sources: [
    { title: 'Biology 2e, ch. 37.1: Types of Hormones', by: 'OpenStax', year: 2018, url: 'https://openstax.org/books/biology-2e/pages/37-1-types-of-hormones' },
    { title: 'Anatomy and Physiology 2e, ch. 17.6: The Adrenal Glands', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/17-6-the-adrenal-glands' },
    { title: 'Pubertal growth and epiphyseal fusion', by: 'K. S. Shim', year: 2015, url: 'https://doi.org/10.6065/apem.2015.20.1.8' },
    { title: 'Estrogen Resistance Caused by a Mutation in the Estrogen-Receptor Gene in a Man', by: 'E. P. Smith et al.', year: 1994, url: 'https://doi.org/10.1056/NEJM199410203311604' },
    { title: 'Plasma catecholamines in stress and exercise', by: 'J. E. Dimsdale, J. Moss', year: 1980, url: 'https://doi.org/10.1001/jama.1980.03300300018017' },
  ],
};
