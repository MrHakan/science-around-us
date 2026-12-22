export default {
  id: 'learning',
  title: 'Learning and memory',
  field: 'biology',
  simple: [
    'Everything you learn changes your brain. Connections between nerve cells that are used together grow stronger, and unused ones fade.',
    'Practice works because you try, notice the mistake and try again. Each round adjusts the connections a little.',
    'You forget most new facts within days. Testing yourself a few times, with growing breaks in between, makes them last for months or years.',
  ],
  sections: [
    {
      title: 'A brain is a web that rewires itself',
      body: [
        '<p>Your brain holds about 86 billion nerve cells. Many of them are linked to thousands of others through tiny contact points called <span class="term" data-def="The contact point where one nerve cell passes its signal to the next, across a very narrow gap.">synapses</span>. A signal that arrives there releases a messenger substance, and the next cell picks it up.</p>',
        '<p>These contact points are not fixed. When two cells are often active at the same moment, the link between them gets stronger. The receiving side builds in more landing sites for the messenger, and the contact point grows. Links that are hardly used get weaker or disappear.</p>',
        '<p>No single cell holds the word “apple” or the way to ride a bicycle. A memory is a pattern of links, spread over many cells. To remember is to make the same pattern light up again.</p>',
      ].join(''),
    },
    {
      title: 'What happens when you practise',
      body: [
        '<p>The first time you try something new, many cells take part and most of them are of no use. You are slow, tense and clumsy. When a try goes well, the links that led to it are strengthened. When it goes wrong, they are weakened.</p>',
        '<p>After many rounds a clear path stands out. The movement gets faster and needs less attention. In much-used fibres the fatty sleeve around them, the <span class="term" data-def="A fatty layer wrapped around many nerve fibres. It lets their signals travel much faster.">myelin</span>, can grow thicker too, so signals arrive sooner and better in step.</p>',
        '<p>That is why repeating alone is not enough. If you never notice your mistakes, you train them in as well. Good practice aims at the part that does not work yet, slowly enough to get it right.</p>',
      ].join(''),
    },
    {
      title: 'Why you forget',
      body: [
        '<p>Learn a list of new words once, and about half may be gone by the next day. After that the loss slows down. This pattern is called the <span class="term" data-def="A graph of how much of something learned is still remembered as time passes: a steep drop first, then a slow one.">forgetting curve</span>.</p>',
        '<p>Forgetting is not a fault. A brain that kept every parking space and every shopping list would be hard to use. It keeps what comes up again, and lets the rest go. Often the trace is still there but hard to reach. That is why learning something a second time is quicker.</p>',
      ].join(''),
    },
    {
      title: 'How to make it last',
      body: [
        '<p>Two habits help more than most others, and hundreds of studies agree on them. The first is to spread your learning out. Five short rounds over three weeks beat five rounds in one evening by a wide margin.</p>',
        '<p>The second is to test yourself. Close the book and try to say it from memory. It feels harder than reading the page again, and that is the point. Every successful recall makes the memory stronger.</p>',
        '<p>Sleep belongs to the plan as well. While you sleep, your brain plays back parts of the day and settles what is new. A night without sleep makes it harder to keep what you learned, and harder to learn the day after.</p>',
      ].join(''),
    },
    {
      title: 'What changes at a synapse', deeper: true,
      body: [
        '<p>The best-studied change is called <strong>long-term potentiation</strong>. A special docking protein, the <strong>NMDA receptor</strong>, opens only if two things happen together: the messenger arrives, and the receiving cell is already active. Then calcium flows in and starts a chain of reactions. More <strong>AMPA receptors</strong>, the ordinary landing sites, move into the contact point. For a change that lasts for days, the cell must also build new proteins.</p>',
        '<p>Weak or badly timed use lets in only a little calcium. That has the opposite effect, <strong>long-term depression</strong>, and receptors are taken away.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1880s Hermann Ebbinghaus learned thousands of meaningless syllables by heart and tested himself after minutes, days and weeks. He was his only test person. When Jaap Murre and Joeri Dros repeated his experiment in 2015, they found nearly the same curve.</p>',
        '<p>In 1949 Donald Hebb proposed that cells which take part in firing one another become more strongly linked. In 1973 Timothy Bliss and Terje Lømo saw it happen in the brain of a rabbit: after a short burst of signals, a connection stayed stronger for hours. Eric Kandel traced such changes in a sea slug down to single molecules and shared the Nobel Prize in 2000.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Practice” 22 cells learn a task with four answers, by a simple rule of trial and error. The learning is real: nothing about the right keys is written in beforehand. But a real skill involves millions of cells in several parts of the brain, and also muscles and senses.</p>',
        '<p>“One connection” shows a growing contact point with one kind of landing site, and lets it fade far faster than in life.</p>',
        '<p>“Forgetting” uses a typical curve for loosely connected facts. How much you keep depends on the material, on how well you learned it and on what you already know. Meaningful things last far longer than lists. How large the gain from spreading and testing is also varies between studies; the lab shows a large one.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A melody you practised in the evening sometimes goes better the next morning, without another try.',
    'You still find your way around a childhood home, because those links were used thousands of times.',
    'Phone numbers have mostly left our heads, since the phone recalls them for us and we never have to.',
    'Flashcard apps show you a card again just before you would probably forget it.',
  ],
  misconception: {
    wrong: 'Reading a page again and again is the best way to learn it.',
    right: 'It feels easy, but it leaves little behind. Closing the book and trying to recall the content makes it last much longer.',
  },
  relation: {
    formula: 'R(t) = (1 + 0.235 · t / S)^(−1/2)',
    meaning: 'The chance R of remembering something falls with the time t since the last review: fast at first, then slowly. S is how stable the memory is, and it grows with every successful, well-spaced review.',
  },
  tryThis: [
    'Press “Try once” a few times. Signals run through many cells, and the pressed key is often the wrong one.',
    'Press “Practise 50 times” three times. Some connections grow thick and green, and right keys rise from 25 % to about 75 %.',
    'Press “Start again”, switch off “You notice mistakes” and practise 150 times. The result stays close to guessing.',
    'Choose “One connection” and press “Use the connection” three times. More violet landing sites appear and the bump grows.',
    'Choose “Forgetting”, press “Play five weeks” with “Learn once”, then with “Five times, spread out”. Compare the words left standing.',
  ],
  predict: {
    question: 'Five rounds of learning: all in one evening, or spread over three weeks. Which leaves more words after five weeks?',
    options: ['One evening, because it is fresh and intense', 'Spread out, by a wide margin', 'Both the same: five rounds are five rounds'],
    answer: 1,
    check: 'Choose “Forgetting”, set “Review plan” to “Five times in one evening”, press “Play five weeks”, then do the same with “Five times, spread out”.',
    explain: 'After five weeks about 6 of 30 words are left from the single evening, and about 27 with the spread plan. A review does most when you have just begun to forget.',
  },
  quiz: [
    {
      q: 'What changes in your brain when you learn something?',
      options: ['The connections between nerve cells', 'The number of thoughts it can hold', 'The size of each single nerve cell only'],
      answer: 0,
      why: 'Links that are used together get stronger, others get weaker. A memory is a pattern of such links.',
    },
    {
      q: 'You have a test in two weeks and three hours to prepare. What works best?',
      options: ['Three hours on the evening before', 'Three hours of reading the text aloud today', 'Six half hours on different days, testing yourself'],
      answer: 2,
      why: 'Spreading the time out and recalling from memory both make the knowledge last longer, for the same number of hours.',
    },
    {
      q: 'Why do you forget most of what you hear only once?',
      options: ['The brain is full after about thirty years', 'Unused links fade, which keeps the useful ones clear', 'Only children can form lasting memories'],
      answer: 1,
      why: 'Your brain keeps what comes up again and lets the rest fade. That is a sensible way to sort, not a defect.',
    },
  ],
  sources: [
    { title: 'Neuroplasticity Subserving Motor Skill Learning (E. Dayan, L. G. Cohen, 2011)', url: 'https://doi.org/10.1016/j.neuron.2011.10.008' },
    { title: 'Replication and Analysis of Ebbinghaus’ Forgetting Curve (J. M. J. Murre, J. Dros, 2015)', url: 'https://doi.org/10.1371/journal.pone.0120644' },
    { title: 'Improving Students’ Learning With Effective Learning Techniques (J. Dunlosky et al., 2013)', url: 'https://doi.org/10.1177/1529100612453266' },
    { title: 'NMDA Receptor-Dependent Long-Term Potentiation and Long-Term Depression (C. Lüscher, R. C. Malenka, 2012)', url: 'https://doi.org/10.1101/cshperspect.a005710' },
  ],
};
