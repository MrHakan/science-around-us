export default [
  {
    slug: 'why-is-some-hair-curly-and-some-straight',
    q: 'Why is some hair curly and some straight?',
    path: ['hair', 'skin', 'springs'],
    answer: 'The shape is made in the skin. A straight root that stands upright gives straight hair. A curved root, bent like a hook at the bottom, gives curly hair, because the hair hardens while it is still inside. Its two sides are also built a little differently. How bent the roots are is mostly inherited.',
    steps: [
      { title: 'A straight root', text: 'We have cut a piece of skin open. Down in the bulb, cells divide and are pushed upwards. On the way up they fill with a hard protein, keratin, and die. This root stands straight in the skin, and the hair comes out straight. The lock on the right has grown from sixty such roots.', view: 'shape', set: { mode: 'shape', bend: 5, long: 20 }, hold: 15, memos: [{ at: 'bulb', title: 'Made down here', text: 'The part above the skin is dead and does not grow.' }] },
      { title: 'A bent root', text: 'Now the root is curved, and the bulb sits askew. The young hair is still soft when it goes round the bend. By the time it leaves the skin it is hard and keeps the shape. The more the root is bent, the tighter the curl.', view: 'root', set: { bend: 80 }, ease: 6, hold: 15, memos: [{ at: 'sheath', title: 'The bend', text: 'The hair sets in it like plaster in a mould.' }] },
      { title: 'Two unequal sides', text: 'In a bent root the two sides do not work alike. On one side cells go on dividing higher up, and some proteins lie more on one side. In wool, researchers measured longer cells on the outside of the curl. How exactly this plays together in people is not fully known.', view: 'root', hold: 14, memos: [{ at: 'bulb', title: 'A lopsided bulb', text: 'Drawn here with more cells on one side.' }] },
      { title: 'Short curls, long waves', text: 'We let the hair grow to 50 centimetres. Loose waves are pulled almost straight by their own weight, at least near the top. Tight curls hardly give way. That is why curly hair looks much shorter than it is.', view: 'lock', set: { bend: 35, long: 50 }, ease: 6, hold: 15, memos: [{ at: 'lock', title: 'Weight pulls', text: 'At the top it carries all the hair below.' }] },
      { title: 'A parasol of curls', text: 'Is there any use in curls? Researchers put wigs on a heated dummy and shone a lamp on it like the Sun. Every wig kept heat off the scalp, and tightly curled hair did it best. It may have helped early humans to keep a cool head. That is a likely idea, not a proof.', view: 'lock', set: { bend: 95, long: 30 }, ease: 5, hold: 16, memos: [{ at: 'lock', title: 'Tight curls', text: 'They keep the Sun farther from the skin.' }] },
    ],
    sources: [
      { title: 'The what, why and how of curly hair: a review', by: 'E. Cloete et al.', year: 2019, url: 'https://doi.org/10.1098/rspa.2019.0516' },
      { title: 'Intrinsic curvature in wool fibres is determined by the relative length of orthocortical and paracortical cells', by: 'D. P. Harland et al.', year: 2018, url: 'https://doi.org/10.1242/jeb.172312' },
      { title: 'Human scalp hair as a thermoregulatory adaptation', by: 'T. Lasisi et al.', year: 2023, url: 'https://doi.org/10.1073/pnas.2301760120' },
    ],
  },
  {
    slug: 'why-does-hair-turn-grey',
    q: 'Why does hair turn grey?',
    path: ['hair', 'light-color', 'cell-division'],
    answer: 'Special cells in the root hand grains of colour to the growing hair. For every new hair they are supplied afresh from a small reserve of stem cells. With age this reserve runs out. Then the hair grows on without colour and looks white. Mixed with dark hairs it looks grey.',
    steps: [
      { title: 'Where the colour comes from', text: 'This root belongs to a person of 30. Around the tip of the bulb sit dark pigment cells. They pass grains of colour to the cells that become hair. The hair itself does nothing more. What is dark once stays dark until it bleaches or falls out.', view: 'bulb', set: { mode: 'grey', age: 30, loss: 14 }, hold: 14, memos: [{ at: 'pigment', title: 'Pigment cells', text: 'They make the colour and give it away.' }] },
      { title: 'A small reserve', text: 'After some years a hair falls out, and the root builds a new one. The pigment cells for it come from stem cells in a bulge of the sheath, drawn violet here. Each time some of them are lost or get stuck in the wrong place. That was seen in mice.', view: 'bulb', set: { age: 46 }, ease: 7, hold: 15, memos: [{ at: 'reserve', title: 'The reserve', text: 'Twelve at the start in this lab, fewer with every new hair.' }] },
      { title: 'White, not grey', text: 'Now too few are left. The new hair gets no colour. It is white, because it scatters all the light. Single hairs that are really grey are rare: grey is mostly what we see when white and dark ones stand side by side.', view: 'grey', set: { age: 60 }, ease: 5, hold: 14, memos: [{ at: 'white', title: 'Without colour', text: 'As strong as before, but clear and pale.' }] },
      { title: 'One by one', text: 'A hundred hairs, and each root has its own supply. So the change comes slowly. An old rule says that at 50 half of all people are half grey. A survey of more than 4,000 people found far fewer, 6 to 23 of 100. When it starts depends much on the family.', view: 'tuft', act: 'age', speed: 0.6, hold: 17, memos: [{ at: 'tuft', title: 'Salt and pepper', text: 'Every root turns at its own time.' }] },
      { title: 'And stress?', text: 'In mice, strong stress emptied the reserve of many roots within five days. In people it is less clear. In a small study of 14 people some single hairs turned grey and later dark again, a few of them in step with stressful and calm times. Whole heads do not turn back like that.', view: 'bulb', set: { age: 46 }, hold: 16, memos: [{ at: 'reserve', title: 'Close to the edge', text: 'A few hairs near the limit may go either way.' }] },
    ],
    sources: [
      { title: 'Dedifferentiation maintains melanocyte stem cells in a dynamic niche', by: 'Q. Sun et al.', year: 2023, url: 'https://doi.org/10.1038/s41586-023-05960-6' },
      { title: 'Greying of the human hair: a worldwide survey, revisiting the 50 rule of thumb', by: 'S. Panhard et al.', year: 2012, url: 'https://doi.org/10.1111/j.1365-2133.2012.11095.x' },
      { title: 'Hyperactivation of sympathetic nerves drives depletion of melanocyte stem cells', by: 'B. Zhang et al.', year: 2020, url: 'https://doi.org/10.1038/s41586-020-1935-3' },
      { title: 'Quantitative mapping of human hair greying and reversal in relation to life stress', by: 'A. M. Rosenberg et al.', year: 2021, url: 'https://doi.org/10.7554/eLife.67437' },
    ],
  },
  {
    slug: 'why-do-eyelashes-stop-growing',
    q: 'Why do eyelashes stop growing and the hair on your head goes on?',
    path: ['hair', 'body-clock', 'skin'],
    answer: 'Every hair has a clock in its root. It grows for a while, rests, falls out, and a new one starts. On the head the growing time lasts for years, on the eyelid only four to ten weeks. So a lash is done at about a centimetre. Cutting changes nothing, because the root does not notice.',
    steps: [
      { title: 'Two roots', text: 'On the left a root from the head, on the right one from the eyelid. We start both on the same day. Mind the rulers: centimetres on the left, millimetres on the right. The head hair grows about 0.35 millimetres a day, the lash about 0.13.', view: 'clock', set: { mode: 'clock', years: 4, weeks: 8 }, act: 'grow', speed: 0.12, hold: 14, memos: [{ at: 'lash', title: 'From the eyelid', text: 'It grows more slowly, but that is not the main thing.' }] },
      { title: 'The lash is done', text: 'After eight weeks the clock in the lash root strikes. The bulb shrinks and lets go of its supply. The finished lash stays in place for some months and rests. On the head nothing of the kind has happened: there the root goes on for years.', view: 'lash', act: 'grow', speed: 0.28, hold: 15, memos: [{ at: 'lash', title: 'Time is up', text: 'Seven millimetres, and it stops.' }] },
      { title: 'New ones all the time', text: 'Then the old lash falls out and a new one grows, several times in one hair of the head. After four years the head hair will be 51 centimetres long, and its time will be up as well. It is always only a few at once, so nobody goes bald.', view: 'clock', act: 'grow', speed: 2, hold: 17, memos: [{ at: 'head', title: 'Still growing', text: 'On the head most roots are in their growing time.' }] },
      { title: 'We cut both', text: 'Snip. The head hair goes on growing, because its time is not up yet. It is dead above the skin and cannot tell the root about the cut. So it does not grow faster or thicker after a shave either. A lash that is done stays short until the next one comes.', view: 'clock', act: 'cut', speed: 0.5, hold: 15, memos: [{ at: 'nerve', title: 'Cut off', text: 'No nerve leads into a hair.' }] },
      { title: 'As long as useful', text: 'Short lashes are no accident. In 22 kinds of mammals the lashes measure about a third of the width of the eye. In a wind tunnel this length kept most dust and drying wind away from the eye. Longer ones led the air towards it.', view: 'lash', set: { weeks: 10 }, act: 'grow', speed: 0.3, hold: 15, memos: [{ at: 'lash', title: 'Ten weeks', text: 'About nine millimetres. Longer than twelve is rare.' }] },
    ],
    sources: [
      { title: 'The eyelash follicle features and anomalies: A review', by: 'S. Aumond and E. Bitton', year: 2018, url: 'https://doi.org/10.1016/j.optom.2018.05.003' },
      { title: 'Physiology, Hair (StatPearls)', by: 'E. Hoover et al.', year: 2023, url: 'https://www.ncbi.nlm.nih.gov/books/NBK499948/' },
      { title: 'Eyelashes divert airflow to protect the eye', by: 'G. J. Amador et al.', year: 2015, url: 'https://doi.org/10.1098/rsif.2014.1294' },
    ],
  },
];
