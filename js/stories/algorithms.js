export default [
  {
    slug: 'how-does-a-route-planner-find-the-fastest-way',
    q: 'How does a route planner find the fastest way?',
    path: ['algorithms', 'navigation'],
    answer: 'It does not try all ways, there are far too many. It spreads out from the start like a stain and always goes on from the crossing that can be reached soonest. Each crossing remembers where it was reached from. When the stain touches the goal, the fastest way is certain.',
    steps: [
      { title: 'Too many ways', text: 'You want to go from the start, bottom left, to the station, top right. Through this small town alone there are almost 14,000 ways, even if you allow only four streets more than needed. For a whole country nobody could ever try them all.', view: 'route', set: { mode: 'route', goal: 'station', look: 0, aim: false, jam: false }, ease: 0, hold: 12, memos: [{ at: 'start', title: 'Trying all is hopeless', text: 'So one needs a better recipe.' }] },
      { title: 'A stain that spreads', text: 'The computer begins at the start and always goes on from the crossing that can be reached soonest. Blue crossings are minutes away, green ones farther. On the wide avenues the stain runs ahead, because one drives faster there.', view: 'route', set: { look: 45 }, ease: 7, hold: 13, memos: [{ at: 'edgeOf', title: 'Settled', text: 'No quicker way to this crossing can turn up any more.' }] },
      { title: 'Over the bridge', text: 'Every crossing notes one thing: from which neighbour it was reached soonest. More is not needed. The computer never keeps a list of ways, only one note for each crossing, and that is why it is so quick.', view: 'bridge', set: { look: 62 }, ease: 4, hold: 13, memos: [{ at: 'bridge', title: 'Only two bridges', text: 'Whoever wants to cross has to pass here or in the south.' }] },
      { title: 'Reached', text: 'After 83 crossings the station is settled, 17.7 minutes from the start. Now the computer follows the notes backwards, from neighbour to neighbour, and there is the way. It is surely the fastest, not just a good one.', view: 'route', set: { look: 100 }, ease: 5, hold: 14, memos: [{ at: 'goal', title: 'Backwards', text: 'Each crossing says: you came from there.' }] },
      { title: 'A jam on the bridge', text: 'Now the northern bridge is jammed. The map has not changed, only the time for this one street. The same recipe finds a new way over the other bridge, about two and a half minutes longer.', view: 'route', set: { jam: true }, ease: 1, hold: 14, memos: [{ at: 'bridge', title: 'Jam', text: 'Planners learn of it from the phones that creep along here.' }] },
      { title: 'With a sense of direction', text: 'The stain also spreads the wrong way, where nobody wants to go. If the computer prefers crossings that lie closer to the goal, it settles 72 instead of 83 and finds the same way. With notes prepared beforehand it takes a thousandth of a second for a whole continent.', view: 'route', set: { jam: false, aim: true }, ease: 1, hold: 15, memos: [{ at: 'path', title: 'The same way', text: 'It may only guess too low, never too high.' }] },
    ],
    sources: [
      { title: 'A Note on Two Problems in Connexion with Graphs', by: 'E. W. Dijkstra', year: 1959, url: 'https://ir.cwi.nl/pub/9256' },
      { title: 'Route Planning in Transportation Networks', by: 'H. Bast et al.', year: 2015, url: 'https://arxiv.org/abs/1504.05140' },
      { title: 'Algorithms, 4th edition, section 4.4: Shortest Paths', by: 'R. Sedgewick, K. Wayne', url: 'https://algs4.cs.princeton.edu/44sp/' },
    ],
  },
  {
    slug: 'why-does-some-sorting-take-forever',
    q: 'Why does one way of sorting take a blink and another an hour?',
    path: ['algorithms', 'growth'],
    answer: 'Because the work grows differently. If you push each card into its place one by one, twice as many cards mean four times the work. If you merge sorted piles, twice as many mean only a little more than twice the work. With twenty cards you hardly notice. With a million it is minutes against a blink.',
    steps: [
      { title: 'Two ways, the same cards', text: 'In both rows lie the same 16 cards in the same wrong order. In both one step means comparing two cards, shown in red. We count these steps, because a computer needs its time for them.', view: 'sort', set: { mode: 'sort', cards: '16', begin: 'mixed', step: 0 }, ease: 0, hold: 11, memos: [{ at: 'fast', title: 'A fair race', text: 'One comparison in each row at the same time.' }] },
      { title: 'One by one', text: 'In the back row each new card is compared with its left neighbour and moves on until it fits. This is how most people sort a hand of cards. The longer the sorted part, the longer the way for the next card.', view: 'sort', set: { step: 24 }, ease: 9, hold: 13, memos: [{ at: 'cardA', title: 'Moving left', text: 'Card after card has to be passed.' }] },
      { title: 'Pile by pile', text: 'In the front row, single cards become sorted pairs, pairs become fours, fours become eights. Merging two sorted piles is easy: compare only the two front cards and take the smaller one. No card is ever compared with all the others.', view: 'front', set: { step: 40 }, ease: 8, hold: 14, memos: [{ at: 'cardB', title: 'Only the front cards', text: 'The rest of each pile is already in order.' }] },
      { title: 'The front row is done', text: 'The piles are finished, and the back row is still at work. With 16 cards the lead is small. With only eight cards there would be none at all: 16 comparisons against 15.', view: 'sort', set: { step: 60 }, ease: 5, hold: 12, memos: [{ at: 'fast', title: 'Finished', text: 'The last merge put eight and eight together.' }] },
      { title: 'Twice as many cards', text: 'Now 32 cards. Pile by pile needs 121 comparisons instead of 45, one by one 281 instead of 88. The two curves in the chart drift apart faster and faster.', view: 'sort', set: { cards: '32', step: 150 }, ease: 6, hold: 14, memos: [{ at: 'slow', title: 'Not even two thirds done', text: 'The other row has finished long ago.' }] },
      { title: 'A million', text: 'Both are done at last. Now think of a million cards. One by one takes a fast computer four minutes, pile by pile two hundredths of a second. No faster computer makes up for that. Only a better recipe does.', view: 'sort', set: { step: 290 }, ease: 5, hold: 13, memos: [{ at: 'slow', title: 'Finished too', text: 'After more than twice the work.' }] },
      { title: 'It depends on the task', text: 'If the cards are nearly in order from the start, one by one wins. Hardly a card has to move, and the piles are merged for nothing. So good programs look first and then choose, or mix both ways.', view: 'sort', set: { begin: 'nearly', step: 45 }, ease: 3, hold: 13, memos: [{ at: 'slow', title: 'This time the first', text: 'It needs only one look at most cards.' }] },
    ],
    sources: [
      { title: 'Algorithms, 4th edition, section 2.1: Elementary Sorts', by: 'R. Sedgewick, K. Wayne', url: 'https://algs4.cs.princeton.edu/21elementary/' },
      { title: 'Algorithms, 4th edition, section 2.2: Mergesort', by: 'R. Sedgewick, K. Wayne', url: 'https://algs4.cs.princeton.edu/22mergesort/' },
    ],
  },
  {
    slug: 'how-can-you-find-one-name-among-a-million',
    q: 'How can you find one name among a million in twenty looks?',
    path: ['algorithms', 'growth'],
    answer: 'If the names are in order, open the list in the middle. Your name comes before or after, so half of the list is out at once. Do the same with the rest. Each look halves what is left, and after twenty halvings of a million only one name remains.',
    steps: [
      { title: 'A cabinet with 1,024 drawers', text: 'You are looking for drawer number 700, but the numbers are inside, and you see them only when you open one. If you open them one after another from the first, you need 700 looks.', view: 'find', set: { mode: 'find', who: 700, looks: 0 }, ease: 0, hold: 12, memos: [{ at: 'cabinet', title: 'In order', text: 'The numbers rise from drawer to drawer. That is all you know.' }] },
      { title: 'First look: the middle', text: 'Open the one in the middle. It says 512, and you want 700. So the whole upper half of the cabinet is out, 512 drawers, with a single look.', view: 'find', set: { looks: 1 }, ease: 0, hold: 12, memos: [{ at: 'half', title: 'It must be here', text: 'The yellow drawers are still possible.' }] },
      { title: 'Again the middle', text: 'Now the middle of the rest, 768. That is too high, so the lower part goes. Then 640, too low. After three looks only 128 drawers are left of more than a thousand.', view: 'find', set: { looks: 3 }, ease: 2, hold: 12, memos: [{ at: 'half', title: 'An eighth', text: 'Half of a half of a half.' }] },
      { title: 'Ten looks', text: 'After ten looks a single drawer is left, and it is number 700. It works for every number in the cabinet. Twice as many drawers would cost just one look more.', view: 'find', set: { looks: 10 }, ease: 5, hold: 13, memos: [{ at: 'drawer', title: 'Found', text: 'Ten halvings of 1,024 make one.' }] },
      { title: 'The order pays', text: 'Twenty looks are enough for a million names, thirty-three for all people on Earth. But it works only if the list is sorted. That is why computers spend so much time on sorting: they do it once and find quickly ever after.', view: 'find', set: { who: 37 }, ease: 2, hold: 14, memos: [{ at: 'drawer', title: 'Another one', text: 'Ten looks again, wherever it is.' }] },
    ],
    sources: [
      { title: 'Algorithms, 4th edition, section 1.1: Basic Programming Model (binary search)', by: 'R. Sedgewick, K. Wayne', url: 'https://algs4.cs.princeton.edu/11model/' },
      { title: 'Algorithms, 4th edition, section 3.1: Symbol Tables', by: 'R. Sedgewick, K. Wayne', url: 'https://algs4.cs.princeton.edu/31elementary/' },
    ],
  },
];
