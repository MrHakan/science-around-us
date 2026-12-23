export default [
  {
    slug: 'what-does-adrenaline-do-to-you',
    q: 'What does a fright do to your body?',
    path: ['hormones', 'circulation', 'neurons'],
    answer: 'Within a second nerves set your heart racing. Then two small glands above the kidneys pour adrenaline into the blood, and it reaches every organ in about a minute. Heart and muscles get ready, the gut has to wait, and the liver gives out sugar. All this helps you to run or to fight. After some minutes it fades.',
    steps: [
      { title: 'A quiet afternoon', text: 'Someone is standing on the grass. The skin is see-through, so you can look at the heart, the liver, the kidneys and the brain. The pulse is about 70 beats a minute. A few orange dots of adrenaline are always in the blood.', view: 'home', set: { mode: 'fright', fear: 80, block: false }, act: 'calm', memos: [{ at: 'adrenal', title: 'Adrenal glands', text: 'Two orange caps on the kidneys, each as small as a walnut.' }] },
      { title: 'A dog barks', text: 'The ear reports danger, and the brain does not wait for you to think. Red signals race down the nerves. They reach the heart in less than a second, and its beat quickens at once. One second here is several real ones.', act: 'scare', speed: 0.45, hold: 10, memos: [{ at: 'brainNote', title: 'First the nerves', text: 'Fast like a phone call, and just as quickly over.' }] },
      { title: 'Now the glands join in', text: 'The same nerves end at the adrenal glands. These pour adrenaline into the passing blood. It is a hormone, a messenger that travels with the blood. The heart pumps it everywhere, and it works for minutes.', view: 'glands', act: 'scare', speed: 0.8, hold: 11, memos: [{ at: 'adrenal', title: 'Adrenaline', text: 'Its amount in the blood rises to several times the usual.' }, { at: 'heartNote', text: 'It beats faster and harder.' }] },
      { title: 'One hormone, many effects', text: 'The pupils open wide and let in more light. Vessels in the leg muscles widen and get more blood. Vessels in the gut become narrow, because digestion can wait. White dots of sugar leave the liver as fuel.', view: 'effects', hold: 12, memos: [{ at: 'eyeNote', title: 'Wide open', text: 'This is why your eyes look large and dark.' }, { at: 'gutNote', title: 'Nearly shut', text: 'You get a strange feeling in the belly.' }] },
      { title: 'Block the locks on the heart', text: 'Cells notice a hormone only if they carry a lock that it fits. Here the locks on the heart are blocked, as some heart medicines do. The same fright, the same adrenaline: the pulse hardly rises, but eyes and muscles still react.', view: 'home', set: { block: true }, act: 'scare', hold: 12, memos: [{ at: 'heartNote', title: 'Deaf to it', text: 'The message is there, but the heart cannot read it.' }] },
      { title: 'It takes a while to calm down', text: 'The dog has long gone. Half of the adrenaline disappears every two minutes, and the heart slows down again. A second hormone, cortisol, rises only now. It keeps sugar in the blood in case the danger comes back.', set: { block: false }, act: 'scare', speed: 3, hold: 14, memos: [{ at: 'liverNote', title: 'Clearing up', text: 'Liver, nerves and other cells take the adrenaline out of the blood.' }] },
    ],
    sources: [
      { title: 'Adrenaline: insights into its metabolic roles in hypoglycaemia and diabetes', by: 'A. J. M. Verberne et al.', year: 2016, url: 'https://doi.org/10.1111/bph.13458' },
      { title: 'Anatomy and Physiology 2e, ch. 17.6: The Adrenal Glands', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/17-6-the-adrenal-glands' },
      { title: 'Anatomy and Physiology 2e, ch. 15.1: Divisions of the Autonomic Nervous System', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/15-1-divisions-of-the-autonomic-nervous-system' },
      { title: 'Plasma catecholamines in stress and exercise', by: 'J. E. Dimsdale, J. Moss', year: 1980, url: 'https://doi.org/10.1001/jama.1980.03300300018017' },
    ],
  },
  {
    slug: 'why-do-teenagers-shoot-up',
    q: 'Why do teenagers suddenly shoot up?',
    path: ['hormones', 'skeleton', 'cell-division'],
    answer: 'Bones grow at soft layers of cartilage near their ends. At the start of puberty the body makes sex hormones and also more growth hormone. Together they make the cells in these layers divide faster, and children grow seven to nine centimetres a year. The same hormones later turn the layers into bone, and growing ends.',
    steps: [
      { title: 'Ten years old', text: 'This girl is of average height. For years she has grown five or six centimetres a year. The curve below shows how fast children grow at each age, not how tall they are.', view: 'grow', set: { mode: 'grow', age: 10, who: 'girl', sex: true }, act: 'reset', memos: [{ at: 'ruler', title: 'Marks on the door', text: 'The average. Many healthy children are ten centimetres above or below it.' }] },
      { title: 'Where a bone grows', text: 'A bone cannot stretch like rubber. It grows at a thin layer of cartilage near each end. The window shows this layer in the shin bone, just below the knee. Cells divide at the top, pile up in columns and swell.', view: 'plate', hold: 13, memos: [{ at: 'column', title: 'Stacks of cells', text: 'Every new cell lifts the end of the bone a little further.' }, { at: 'fresh', title: 'New bone', text: 'At the bottom the old cells die and bone takes their place.' }] },
      { title: 'The spurt begins', text: 'Blue dots appear: sex hormones, above all oestrogen in girls. They make the brain give out more growth hormone, the green dots. Now the cells divide faster and the columns grow quickly. At the peak this makes seven or eight centimetres in one year.', set: { age: 11.9 }, ease: 5, hold: 13, memos: [{ at: 'plateNote', title: 'Full speed', text: 'Growth hormone comes in bursts, most of it during deep sleep.' }] },
      { title: 'Boys start later', text: 'In boys the spurt comes about two years later. For a while many girls are taller than boys of the same age. But the boys have grown two years longer by then, and their peak is higher. That makes most of the difference between men and women.', view: 'grow', set: { who: 'boy', age: 14.2 }, ease: 3, hold: 13, memos: [{ at: 'person', title: 'Boy, 14', text: 'He grows more than eight centimetres in this year.' }] },
      { title: 'The door closes', text: 'The hormones that start the spurt also end it. Under oestrogen the layer gets thinner and thinner. Boys make some oestrogen too. In the end the cartilage has turned into bone, and nothing can make the person taller any more.', view: 'plate', set: { age: 18.5 }, ease: 6, hold: 14, memos: [{ at: 'plateNote', title: 'Closed', text: 'In X-ray pictures only a fine line is left.' }] },
      { title: 'Without sex hormones', text: 'A test that only a model can do: the sex hormones never come. There is no spurt, but the layer does not close either, and the person goes on growing slowly for years. A few people with a rare gene change have shown this in real life.', set: { sex: false }, ease: 2, hold: 13, memos: [{ at: 'plateNote', title: 'Still open at 18', text: 'The dashed line in the chart is the usual spurt.' }] },
    ],
    sources: [
      { title: 'Pubertal growth and epiphyseal fusion', by: 'K. S. Shim', year: 2015, url: 'https://doi.org/10.6065/apem.2015.20.1.8' },
      { title: 'Estrogen Resistance Caused by a Mutation in the Estrogen-Receptor Gene in a Man', by: 'E. P. Smith et al.', year: 1994, url: 'https://doi.org/10.1056/NEJM199410203311604' },
      { title: 'Nutrition and pubertal development', by: 'A. Soliman et al.', year: 2014, url: 'https://doi.org/10.4103/2230-8210.145073' },
      { title: 'A new family of mathematical models describing the human growth curve', by: 'M. A. Preece, M. J. Baines', year: 1978, url: 'https://doi.org/10.1080/03014467800002601' },
    ],
  },
];
