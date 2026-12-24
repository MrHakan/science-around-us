export default {
  id: 'machine-learning',
  title: 'How machines learn',
  field: 'physics',
  simple: [
    'A learning machine gets no rules. It gets examples with the right answers and turns its many dials until its own answers fit.',
    'What it can do later depends on its examples. It finds patterns in them, and nobody tells it what a digit or a cat is.',
    'You meet it when your phone unlocks at the sight of your face, sorts photos, translates or suggests your next word.',
  ],
  sections: [
    {
      title: 'Examples instead of rules',
      body: [
        '<p>Try to write down how one recognises a 3. Two arcs, open to the left? Then what about a slanted one, a fat one, one with a gap? You can read them all, but you cannot say how. So nobody can put it into a program as a list of rules.</p>',
        '<p>The way out is to let the machine find its own rules. You show it thousands of threes, each marked as a 3, and the other digits as well. This is called <span class="term" data-def="A way of making programs in which the machine adjusts itself to many examples instead of following rules written by people.">machine learning</span>.</p>',
      ].join(''),
    },
    {
      title: 'Turning dials',
      body: [
        '<p>The machine in the lab is a small <span class="term" data-def="Many simple adders in layers; each multiplies its inputs by its own dials, adds them up and passes the sum on.">neural network</span>. It takes the 144 dots of a picture, multiplies each by a dial and adds up. Sixteen cells do this, each with its own dials. Ten more add up what the cells say. The largest sum wins.</p>',
        '<p>At first all dials stand by chance, and the machine guesses. After each picture one can work out for every dial: would a bit more have made the answer better or worse? Then all are turned a tiny step in the better direction. That is the whole of <span class="term" data-def="Showing the machine examples and adjusting its dials after each one.">training</span>. Repeated thousands of times, it leads from guessing to reading.</p>',
        '<p>The name comes from the brain, but do not take it too far. The cells are nothing but sums, and a child does not need thousands of pictures to know a 3.</p>',
      ].join(''),
    },
    {
      title: 'Sure of itself, and wrong',
      body: [
        '<p>The machine finds what helps with its examples. That need not be what you mean. If all the photos of cows were taken on meadows, it may learn the meadow. Then a cow on a beach is no cow.</p>',
        '<p>It also has no feeling for nonsense. Specks that hardly bother you can flip its answer, if they are aimed at its sums. And its “99 per cent sure” only means that one sum was much larger than the others. It does not mean that it is right 99 times in a hundred.</p>',
      ].join(''),
    },
    {
      title: 'The next word',
      body: [
        '<p>A chat program rests on a <span class="term" data-def="A network trained on huge amounts of text to work out which word is likely to come next.">language model</span>. Its exercise is always the same: here is a piece of text, what comes next? The right answer stands in the text, so nobody has to mark anything. That is why it can practise on enormous amounts.</p>',
        '<p>When you ask it something, it goes on with your text word by word. Each time it works out chances and draws. To do that well it has to pick up a great deal: grammar, facts, the tone of a letter. How much of this one should call understanding is disputed.</p>',
        '<p>It is made to produce likely text. A made-up fact can be very likely text.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>A cell</strong> forms <i>a</i> = tanh(<i>w</i><sub>1</sub><i>x</i><sub>1</sub> + … + <i>w</i><sub>144</sub><i>x</i><sub>144</sub> + <i>b</i>). The ten sums at the end become shares of 100 per cent, each e<sup>sum</sup> divided by all of them together.</p>',
        '<p><strong>Learning.</strong> The error is measured by <i>E</i> = −ln(share of the right answer). For each dial <i>w</i> one works out how <i>E</i> changes, starting at the answers and going back layer by layer. Then <i>w</i> is changed by −<i>η</i> · d<i>E</i>/d<i>w</i>. The step <i>η</i> is 0.06 in the lab and gets smaller. Think of a hiker in fog who always takes a small step downhill.</p>',
        '<p><strong>Aimed specks</strong> use the same calculation, but for the dots instead of the dials, and uphill.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The digits</strong> are not real handwriting. The lab draws them from ten patterns and bends, tilts and thickens them by chance. That is easier than real writing, so 96 of 100 is no record. Machines for real digits and photos have many layers and look at small patches first. But the training runs live in your browser and is the real thing.</p>',
        '<p><strong>The specks</strong> must be quite strong here, because 144 dots are few. In photos with a million dots, changes too faint to see can be enough.</p>',
        '<p><strong>The next word</strong> is found by counting, not by a network. The machine knows 58 words and 60 sentences, all written for this page. Real programs cut text into pieces that are often shorter than a word, and they weigh the whole text before, not only the last four words. After their basic training people also teach them how to answer politely and usefully. “Daring” is called temperature by experts.</p>',
      ].join(''),
    },
    {
      title: 'An old idea with new muscles', deeper: true,
      body: [
        '<p>Claude Shannon played the game of the next word in 1948, with nothing but a book. He opened it at random, read on until his last word came up, and took the word after it. Then he opened another page. The sentences sounded like English and meant nothing.</p>',
        '<p>Networks with dials were built in the 1950s, and the way to turn dials in several layers became widely known in 1986. For a long time they were weak. What changed after 2010 were three things: far more examples, far faster chips, and better ways to connect the cells.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The keyboard of your phone suggests three words. It has learned them from a lot of text, and a little from you.',
    'When a website asks you to click on all pictures with traffic lights, your clicks can serve as right answers for a machine.',
    'A program that sorts job letters can learn unfairness: if people were chosen unfairly in the past, that is in its examples.',
    'Doctors use such machines to look for spots on X-ray pictures, together with their own eyes.',
  ],
  misconception: {
    wrong: 'A chat program looks up its answers, so they are checked.',
    right: 'By itself it looks up nothing. It goes on with the text in a likely way. Some programs can search the web in addition, but the sentences are still made in the same way, and may be wrong.',
  },
  relation: {
    formula: '<i>w</i> → <i>w</i> − <i>η</i> · d<i>E</i>/d<i>w</i>',
    meaning: 'The rule of learning: every dial w is moved a small step η in the direction in which the error E gets smaller. This is done for all dials after each example.',
  },
  tryThis: [
    'Press “Learn from the start” and watch the noise in the cells turn into patterns.',
    'Choose 4 for “Cells in the middle”. How many of 100 does it get right now?',
    'Choose “Fooling the machine” and switch between “Aimed specks” and “Random specks”.',
    'With “Aimed specks” find the smallest “Strength of the specks” that changes the answer.',
    'Choose “The next word”, set “Daring” to 0 and press “Write a sentence”. Then try 50 and 100.',
  ],
  predict: {
    question: 'A machine reads a 3 correctly. Specks chosen by chance and specks of the same strength aimed at its weak points are put on it. What happens?',
    options: ['Only the aimed ones change its answer', 'Both change its answer', 'Neither does, a 3 stays a 3'],
    answer: 0,
    check: 'Choose “Fooling the machine” and compare “Random specks” with “Aimed specks” at the same strength.',
    explain: 'Random specks push the sums up and down, and that cancels out. Aimed specks push all in one direction. The many small pushes add up, and the machine is suddenly sure of another digit.',
  },
  quiz: [
    {
      q: 'A machine is to tell wolves from dogs. All photos of wolves show snow. What is the danger?',
      options: ['It learns too slowly because of the white', 'It learns to look for snow instead of wolves', 'It cannot see wolves in snow'],
      answer: 1,
      why: 'It uses whatever separates its examples. Snow does so perfectly. A dog in the snow would then be a wolf. Good examples must differ in everything that does not matter.',
    },
    {
      q: 'Why is a machine tested on pictures that it has not studied?',
      options: ['Because the old pictures are used up', 'To give it some more practice', 'To see whether it has learned more than its examples by heart'],
      answer: 2,
      why: 'With enough dials a machine can remember every single example. That helps with nothing new. Only unknown pictures show whether it has found patterns that hold in general.',
    },
    {
      q: 'You ask a chat program the same question twice and get two different answers. Why?',
      options: ['It draws each word by chance from the likely ones', 'It has learned something new in between', 'It looks up a different book each time'],
      answer: 0,
      why: 'For every word it has a list of chances and draws from it. One different word early on can lead to a quite different text.',
    },
  ],
  sources: [
    { title: 'CS231n: Neural Networks Part 1, Setting up the Architecture', by: 'Stanford University', url: 'https://cs231n.github.io/neural-networks-1/' },
    { title: 'CS231n: Optimization, Stochastic Gradient Descent', by: 'Stanford University', url: 'https://cs231n.github.io/optimization-1/' },
    { title: 'Explaining and Harnessing Adversarial Examples', by: 'I. J. Goodfellow et al.', year: 2014, url: 'https://arxiv.org/abs/1412.6572' },
    { title: 'Shortcut Learning in Deep Neural Networks', by: 'R. Geirhos et al.', year: 2020, url: 'https://arxiv.org/abs/2004.07780' },
    { title: 'Language Models are Few-Shot Learners', by: 'T. B. Brown et al.', year: 2020, url: 'https://arxiv.org/abs/2005.14165' },
    { title: 'A Mathematical Theory of Communication', by: 'C. E. Shannon', year: 1948, url: 'https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf' },
  ],
};
