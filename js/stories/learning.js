export default [
  {
    slug: 'why-does-practice-make-you-better',
    q: 'Why does practice make you better?',
    path: ['learning', 'neurons', 'body-clock'],
    answer: 'Because it rebuilds your brain a little each time. Whenever a try works, the connections between the nerve cells that led to it grow stronger. Wrong paths fade. After many rounds one clear, fast path is left, and the movement runs almost by itself.',
    steps: [
      { title: 'The first try', text: 'Imagine a simple piece of music: a coloured lamp lights up, and you must press the key of the same colour. At first you can only guess. The signal spreads through many nerve cells and none of the paths stands out.', view: 'home', set: { mode: 'practice', ear: true }, act: ['reset', 'once'], hold: 9, memos: [{ at: 'lamp', title: 'You see this', text: 'One lamp lights up.' }, { at: 'key', title: 'You press that', text: 'Often the wrong key.' }] },
      { title: 'A hundred tries later', text: 'After a right key, the connections that led to it are made a bit stronger. After a wrong one, a bit weaker. Slowly some links stand out, and you hit the right key more and more often.', view: 'home', act: ['more', 'more'], hold: 15, memos: [{ at: 'link', title: 'A strong link', text: 'Thick and green: this one has proved useful.' }] },
      { title: 'Look at one link', text: 'This is a contact point between two nerve cells. A pulse from the upper cell releases a messenger, which lands on the lower cell. If both are active together, more landing sites are built in.', view: 'gap', set: { mode: 'synapse', both: true }, act: ['use', 'use'], hold: 15, memos: [{ at: 'dock', title: 'Landing sites', text: 'More of them means a stronger signal next time.' }, { at: 'bulb', title: 'Messenger', text: 'Stored here in tiny packets.' }] },
      { title: 'You need your mistakes', text: 'Now the learner cannot tell right from wrong. A hundred and fifty tries later the result is still close to guessing. Repeating is not enough. You must notice what went wrong, so slow down and listen.', view: 'keys', set: { mode: 'practice', ear: false }, act: ['reset', 'more', 'more', 'more'], hold: 17, memos: [{ at: 'key', title: 'Still guessing', text: 'Without a signal for right or wrong, no path is preferred.' }] },
      { title: 'Rest is part of it', text: 'While you sleep, cells that worked together during the day fire together again. This seems to settle what you have learned. Many people play a new piece a little better the next morning.', view: 'web', set: { ear: true }, act: ['reset', 'more', 'more', 'more', 'sleep'], hold: 10, memos: [{ at: 'cell', title: 'Replay', text: 'During sleep such cells fire again without any lamp.' }] },
      { title: 'It runs by itself', text: 'Now the right links are strong. The movement is quick and needs little attention, so you can think about the music. Skills like these last. You can ride a bicycle after years without one.', view: 'home', act: ['more', 'more'], hold: 13, memos: [{ at: 'link', title: 'The learned path', text: 'Nobody drew it in. It grew from right and wrong keys.' }] },
    ],
    sources: [
      { title: 'Neuroplasticity Subserving Motor Skill Learning', by: 'E. Dayan, L. G. Cohen', year: 2011, url: 'https://doi.org/10.1016/j.neuron.2011.10.008' },
      { title: 'NMDA Receptor-Dependent Long-Term Potentiation and Long-Term Depression (LTP/LTD)', by: 'C. Lüscher, R. C. Malenka', year: 2012, url: 'https://doi.org/10.1101/cshperspect.a005710' },
      { title: 'It’s Practice, with Sleep, that Makes Perfect: Implications of Sleep-Dependent Learning and Plasticity for Skill Performance', by: 'M. P. Walker, R. Stickgold', year: 2005, url: 'https://doi.org/10.1016/j.csm.2004.11.002' },
      { title: 'A new mechanism of nervous system plasticity: activity-dependent myelination', by: 'R. D. Fields', year: 2015, url: 'https://doi.org/10.1038/nrn4023' },
    ],
  },
  {
    slug: 'why-do-you-forget-what-you-learned',
    q: 'Why do you forget, and how can you remember more?',
    path: ['learning', 'neurons', 'evidence'],
    answer: 'Your brain lets go of what does not come up again. That keeps the useful things easy to find. New facts fade fastest in the first days. To keep them, recall them from memory a few times, with longer and longer breaks. That beats learning everything in one evening by far.',
    steps: [
      { title: 'Thirty new words', text: 'You have just learned thirty words of a new language. Every card on the table is one word. As long as it stands, you can recall it. Right now all of them stand.', view: 'forget', set: { mode: 'forget', plan: 'once', how: 'test', day: 0 }, hold: 9, memos: [{ at: 'word', title: 'One word', text: 'It stands while you can bring it back.' }] },
      { title: 'A week later', text: 'About twenty words have fallen, and many were gone after the first day. After that the loss gets slower. The curve was first measured more than a hundred years ago, and later studies found nearly the same shape.', view: 'forget', set: { day: 7 }, ease: 6, hold: 13, memos: [{ at: 'fallen', title: 'Slipped away', text: 'Not always gone for good. Learning it again takes less time.' }] },
      { title: 'Why let things go?', text: 'A link between nerve cells that is not used is slowly taken down again. That is useful: old parking spaces and shopping lists would only get in the way. Your brain keeps what it meets again.', view: 'gap', set: { mode: 'synapse', both: false }, act: ['use', 'use'], hold: 14, memos: [{ at: 'dock', title: 'Taken away', text: 'Landing sites disappear from a link that is not needed.' }] },
      { title: 'All in one evening', text: 'So you repeat the words five times in a row. It feels good, because they are still fresh. But a review does little when nothing has been forgotten yet. After five weeks only a handful is left.', view: 'forget', set: { mode: 'forget', plan: 'cram', day: 35 }, ease: 5, hold: 13, memos: [{ at: 'fallen', title: 'Gone again', text: 'Five rounds in one evening bought only a few extra days.' }] },
      { title: 'The same five rounds, spread out', text: 'Now review after 1, 4, 10 and 20 days. Each time you have just started to forget. Bringing a word back at that moment makes it far more stable, so the next break can be longer.', view: 'forget', set: { plan: 'spread', day: 0 }, act: 'weeks', hold: 17, memos: [{ at: 'review', title: 'Same effort', text: 'Five rounds again, but most words still stand.' }] },
      { title: 'Test yourself', text: 'Close the book and try to say it. If you only read the page again, you recognise everything and learn little. Trying to recall is harder, and that is what makes it stick. A mistake is fine if you check it.', view: 'cards', set: { how: 'test', day: 35 }, hold: 12, memos: [{ at: 'word', title: 'Say it first, then look', text: 'Cover the answer, recall it, then check.' }] },
    ],
    sources: [
      { title: 'Replication and Analysis of Ebbinghaus’ Forgetting Curve', by: 'J. M. J. Murre, J. Dros', year: 2015, url: 'https://doi.org/10.1371/journal.pone.0120644' },
      { title: 'Distributed practice in verbal recall tasks: A review and quantitative synthesis', by: 'N. J. Cepeda et al.', year: 2006, url: 'https://doi.org/10.1037/0033-2909.132.3.354' },
      { title: 'Test-Enhanced Learning', by: 'H. L. Roediger, J. D. Karpicke', year: 2006, url: 'https://doi.org/10.1111/j.1467-9280.2006.01693.x' },
      { title: 'Forgetting as a form of adaptive engram cell plasticity', by: 'T. J. Ryan, P. W. Frankland', year: 2022, url: 'https://doi.org/10.1038/s41583-021-00548-3' },
    ],
  },
];
