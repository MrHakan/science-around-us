export default {
  id: 'hair',
  title: 'Hair',
  field: 'biology',
  simple: [
    'Hair grows only at its root in the skin. The part you see is dead.',
    'A bent root makes curly hair, a straight one straight hair. Pigment cells in the root give the colour.',
    'Each root has its own clock. It grows a hair for a while, rests, lets it fall and starts again.',
  ],
  sections: [
    {
      title: 'A factory in the skin',
      body: [
        '<p>Every hair stands in a narrow tube of skin, the <span class="term" data-def="The tube in the skin in which a hair grows, with the bulb at its lower end.">follicle</span>. At its lower end is the <span class="term" data-def="The thick lower end of a hair root, where cells divide and the hair is made.">bulb</span>. Cells divide there and are pushed upwards. They fill with <span class="term" data-def="A tough protein; hair, nails, wool, feathers and horn are made of keratins.">keratin</span>, stick together and die. What comes out of the skin is hard and lifeless. So cutting hair does not hurt.</p>',
        '<p>If the tube is curved, the hair sets in a curve. In curly hair the two sides of the root also work unequally. The hair itself is often a little flattened.</p>',
      ].join(''),
    },
    {
      title: 'Colour from a small reserve',
      body: [
        '<p>In the bulb sit <span class="term" data-def="Cells that make the pigment melanin and hand it on to skin and hair cells.">pigment cells</span>. They hand grains of melanin to the young hair. Two kinds of melanin, dark brown and reddish yellow, give all natural hair colours.</p>',
        '<p>With each new hair the pigment cells are replaced from a small reserve of stem cells. This reserve runs out sooner than the one for the hair itself. So hair goes on growing, but white. How the cells get lost was mostly studied in mice.</p>',
      ].join(''),
    },
    {
      title: 'Growing by the clock',
      body: [
        '<p>A hair grows for a time, then the root shrinks and rests. Later the old hair falls out, and a new one begins. On the head the growing time lasts several years, on the eyelid four to ten weeks. The final length is growing time times speed.</p>',
        '<p>On the head about 100 hairs a day fall out in the course of this, on some days more. Their roots stay and start again. If much more hair than usual falls out over some time, a doctor can look for the cause.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Length.</strong> At 0.35 millimetres a day a hair on the head gets 12.8 centimetres longer in a year. In four years that makes 51 centimetres. A lash with 0.13 millimetres a day and eight weeks reaches 7.3 millimetres.</p>',
        '<p><strong>Weight against curl.</strong> A hair with the curvature <i>k</i> resists straightening with a force of about <i>B</i> · <i>k</i>², where <i>B</i> is its stiffness. Below a point hangs a weight that grows with the length. A wave of 2 centimetres in radius gives way when about 20 centimetres of hair hang below. A curl of 3 millimetres would need about 9 metres.</p>',
        '<p><strong>The reserve.</strong> If each cell gets lost with the chance <i>p</i> at each new hair, on average (1 − <i>p</i>)<sup><i>n</i></sup> of them are left after <i>n</i> hairs.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>Curls.</strong> The lab gives the whole curl to the bend of the root. In reality the unequal sides of the hair count as well, and researchers do not agree on their shares. The stiffness of a hair is an ordinary estimate. Hairs in the lock do not touch or stick together. Water and damp air, which change hairstyles so much, are left out.</p>',
        '<p><strong>Grey hair.</strong> Twelve reserve cells, a new hair every five years and the limit of five cells are chosen. So is the loss, set so that the hundred hairs turn grey at common ages. Nobody can read off their own future from it.</p>',
        '<p><strong>The clocks.</strong> Rates and growing times are typical values, they differ from person to person. The resting times of 100 and 120 days are chosen within the known range. Hormones, illness and medicines can shift all of this.</p>',
      ].join(''),
    },
    {
      title: 'Hair as a diary', deeper: true,
      body: [
        '<p>Because hair grows about a centimetre a month, it keeps a record. A piece three centimetres from the skin was made about three months ago. In 2021 researchers in New York used this. They looked for single hairs that were dark in one part and white in another. Then they compared the places with what the 14 people remembered of good and bad months.</p>',
        '<p>Some hairs had really become dark again. The authors think that this is possible only for hairs close to the limit. A person who has been white for years will not become dark again through a holiday.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Hair on the arms stays short for the same reason as lashes: its growing time is short.',
    'Curly hair looks shorter than straight hair of the same length. Pull one curl straight and let go.',
    'A hairdresser’s perm breaks bonds inside the hair and joins them anew in another shape. New hair grows out as before.',
    'After a shave the stubble feels rough because the ends are cut off blunt. It is not thicker.',
  ],
  misconception: {
    wrong: 'Hair grows faster and thicker if you cut or shave it often.',
    right: 'The hair above the skin is dead and cannot send a message to the root. Blunt stubble only feels thicker.',
  },
  relation: {
    formula: '<i>L</i> = <i>v</i> · <i>T</i>',
    meaning: 'L is the greatest length of a hair, v the speed of growth, T the growing time. Hair on the head grows about three times as fast as a lash, but twenty-five times as long. So it is T that counts.',
  },
  tryThis: [
    'Move “Bend of the root” from 0 to 100 and watch the lock on the right.',
    'Set “Bend of the root” to 35 and “Length of the hair” first to 5, then to 60. The long waves hang almost straight.',
    'Choose “Turning grey” and press “Let the years pass”. Watch the violet reserve and the hundred hairs.',
    'Choose “Head and eyelash”, press “Let both grow”, and after a while “Cut both”.',
    'Set “A hair on the head grows for” to 1 year. How long can this hair ever get?',
  ],
  predict: {
    question: 'A lash has finished growing, a hair on the head is still in its growing time. Both are cut. What happens in the weeks after?',
    options: ['Both grow back at once', 'The hair goes on growing, the lash stays short', 'The lash grows faster to make up for it'],
    answer: 1,
    check: 'Choose “Head and eyelash”, press “Let both grow” and, once the lash is at rest, “Cut both”.',
    explain: 'The root does not notice the cut. If its growing time is still running, it goes on. If it is over, the short lash waits until it falls out and a new one grows.',
  },
  quiz: [
    {
      q: 'Somebody with curly hair cuts it all off. How will it grow back?',
      options: ['Curly, because the roots are still bent', 'Straight, because it is new', 'Straight at first, and curly after years'],
      answer: 0,
      why: 'The curl is made in the root, and scissors do not reach it. Over a lifetime, though, hair can change its shape, for example with hormones.',
    },
    {
      q: 'Why does a head of hair turn grey bit by bit?',
      options: ['The colour is washed out slowly', 'White spreads from hair to hair', 'Each root has its own reserve of colour cells'],
      answer: 2,
      why: 'Every root is supplied on its own. In some the reserve is used up early, in others late. A hair does not infect its neighbours.',
    },
    {
      q: 'What decides how long a hair can get?',
      options: ['How often it is cut and washed', 'Mostly the growing time', 'Mostly how thick it is'],
      answer: 1,
      why: 'Length is speed times time. The speeds differ by about three times, the growing times much more: weeks for a lash, years for the head.',
    },
  ],
  sources: [
    { title: 'The what, why and how of curly hair: a review', by: 'E. Cloete et al.', year: 2019, url: 'https://doi.org/10.1098/rspa.2019.0516' },
    { title: 'Unraveling hair graying: insights into melanocyte biology and the aging process', by: 'S.-Y. Chen et al.', year: 2026, url: 'https://doi.org/10.3389/fcell.2026.1815236' },
    { title: 'Quantitative mapping of human hair greying and reversal in relation to life stress', by: 'A. M. Rosenberg et al.', year: 2021, url: 'https://doi.org/10.7554/eLife.67437' },
    { title: 'Physiology, Hair (StatPearls)', by: 'E. Hoover et al.', year: 2023, url: 'https://www.ncbi.nlm.nih.gov/books/NBK499948/' },
    { title: 'The eyelash follicle features and anomalies: A review', by: 'S. Aumond and E. Bitton', year: 2018, url: 'https://doi.org/10.1016/j.optom.2018.05.003' },
  ],
};
