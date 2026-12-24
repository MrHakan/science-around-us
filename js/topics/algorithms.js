export default {
  id: 'algorithms',
  title: 'Recipes for machines: algorithms',
  field: 'physics',
  simple: [
    'An algorithm is a recipe so exact that a machine can follow it without understanding anything.',
    'Different recipes for the same task can differ so much that no faster computer makes up for it.',
    'The best ones avoid work: they throw away half of the choices at once, or never look at the same thing twice.',
  ],
  sections: [
    {
      title: 'What makes a recipe exact',
      body: [
        '<p>A cookbook may say “a pinch of salt”. A computer cannot do anything with that. It needs steps in which nothing is left open, and it must be certain that they come to an end. Such a list of steps is called an <span class="term" data-def="A list of exact steps that solves every case of a task and comes to an end.">algorithm</span>.</p>',
        '<p>Good recipes work for every case, not just for one. The one for long division, which you learned at school, divides any two numbers. And they come with a reason why the result is right. Trying a few examples is not enough.</p>',
        '<p>Most tasks have more than one recipe. To compare them, one does not take the time, because that depends on the machine. One counts steps, and asks how their number grows when the task gets larger.</p>',
      ].join(''),
    },
    {
      title: 'The fastest way',
      body: [
        '<p>In 1959 Edsger Dijkstra published a page and a half on how to find the shortest way through a net. Imagine water that spreads through the streets from the start, at the speed at which one could drive. Wherever it arrives first is settled: no quicker way to that crossing can turn up later. When the water reaches the goal, you are done.</p>',
        '<p>The recipe looks at each crossing only once. So the work grows with the size of the map and not with the number of ways, which is beyond all counting.</p>',
        '<p>If you also know roughly how far each crossing is from the goal, the water can be pulled in the right direction. This works without mistakes as long as the guess is never too high. Real route planners go further. They prepare the map beforehand and mark the important long roads. After that a way across a whole continent takes them about a thousandth of a second.</p>',
      ].join(''),
    },
    {
      title: 'Sorting and finding',
      body: [
        '<p>Most people sort a hand of cards one by one. For ten cards that is fine. For <i>n</i> mixed cards it takes about <i>n</i>²/4 comparisons. Ten times as many cards mean a hundred times the work.</p>',
        '<p>Merging piles is better. Two sorted piles are quickly made into one, because you only ever compare the two front cards. A pile of a thousand is reached after just ten rounds of doubling, and each round touches every card once. This idea is called <span class="term" data-def="To split a task into smaller ones of the same kind, solve these, and put the results together.">divide and conquer</span>.</p>',
        '<p>Sorting pays because it makes finding cheap. In a sorted list you look in the middle and drop the wrong half. This <span class="term" data-def="To find something in a sorted list by looking in the middle again and again and dropping the half that cannot hold it.">binary search</span> needs 20 looks for a million names. In an unsorted list you would need half a million on average.</p>',
      ].join(''),
    },
    {
      title: 'What computers cannot do quickly',
      body: [
        '<p>Not every task has a good recipe. A van has to visit 30 customers and come home: which round is the shortest? Nobody knows a way that is always right and always fast. In practice one is content with a round that is nearly the shortest.</p>',
        '<p>Many such tasks are linked. If somebody found a fast recipe for one of them, all the others would become easy as well. Whether that is possible is one of the great open questions of mathematics. Most researchers believe it is not.</p>',
        '<p>And some things computers now do well have no recipe that anybody wrote down. Recognising a cat in a photo is one. There the steps are written by people, but the numbers inside are learned from millions of examples.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: [
        '<p><strong>The town</strong> has 96 crossings, and we made it up. One allows 30 kilometres an hour in the streets, 50 on the avenues and 80 on the northern road, and each crossing costs 15 seconds. The jam makes the bridge fourteen times slower. A real map has one-way streets, bans on turning and times that change with the hour, and Europe has many millions of crossings.</p>',
        '<p>The ways are counted for at most four streets more than the fewest possible, and no crossing is passed twice. With more detours the number grows very fast.</p>',
        '<p>The sense of direction in the lab takes the straight distance at 80 kilometres an hour as its guess. Nobody can be faster, so the guess is never too high. This variant is called A*.</p>',
        '<p><strong>The race</strong> counts comparisons only. Moving the cards costs time as well. For a million cards we assume a thousand million comparisons a second. One by one takes <i>n</i>²/4 on average, pile by pile a little less than <i>n</i> log<sub>2</sub> <i>n</i>. No recipe that only compares can do much better than that.</p>',
        '<p><strong>The cabinet</strong> has 2<sup>10</sup> drawers, so ten looks always do. For eight thousand million people one needs 33, because 2<sup>33</sup> is a little more.</p>',
      ].join(''),
    },
    {
      title: 'An old word',
      body: [
        '<p>The word goes back to the scholar al-Khwarizmi, who worked in Baghdad in the ninth century. His book on reckoning with the Indian digits came to Europe in Latin, and his name became the name of the art. The recipes themselves are older. Euclid described how to find the largest common divisor of two numbers more than 2,200 years ago.</p>',
        '<p>In the 1840s Ada Lovelace published a list of steps for a machine that was never finished. It is often called the first computer program. Merging was among the first things written for the computers of the 1940s, by John von Neumann. Dijkstra found his route on a café terrace in Amsterdam, in about twenty minutes and without pencil or paper, as he told it later.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'When you guess a number between 1 and 100 and hear “higher” or “lower”, start with 50: seven guesses are always enough.',
    'A teacher sorts a stack of tests fastest by making small piles first and merging them.',
    'Parcels go by a planned round that is good but not proved to be the best.',
    'A search box suggests words after two letters because its list is sorted.',
    'If a program becomes slow with more data, usually the recipe is the reason and not the computer.',
  ],
  misconception: {
    wrong: 'If a program is too slow, buy a faster computer.',
    right: 'A machine twice as fast halves the time once. A better recipe can turn an hour into a blink, and its lead grows with the size of the task.',
  },
  relation: {
    formula: '<i>n</i>² / 4 against <i>n</i> log<sub>2</sub> <i>n</i>',
    meaning: 'For n mixed cards, sorting one by one takes about n²/4 comparisons, merging piles at most n times the number of doublings that lead to n.',
  },
  tryThis: [
    'Press “Plan the way” and watch the colour. Then switch on “Search towards the goal first” and press it again.',
    'Switch on “Traffic jam on the north bridge” and compare the time of the fastest way before and after.',
    'Choose “A race of sorting” with 32 cards and press “Start the race”. Then choose “Backwards” and race again.',
    'Choose “One drawer of 1,024” and set “The drawer you want” to your favourite number. It never takes more than ten looks.',
  ],
  predict: {
    question: 'A sorted list has 1,000 names, and you need 10 looks to find one. The list grows to 2,000 names. How many looks do you need now?',
    options: ['20 looks', '11 looks', '15 looks'],
    answer: 1,
    check: 'Choose “One drawer of 1,024” and look at the chart: each look halves the drawers, so doubling adds one look.',
    explain: 'The first look in the longer list throws out 1,000 names. Then you are back at the old list, which takes ten looks.',
  },
  quiz: [
    {
      q: 'Why does the route planner not simply try all ways?',
      options: ['It would have to drive them', 'Maps do not contain all streets', 'There are far too many of them'],
      answer: 2,
      why: 'Even in the small town of the lab there are thousands of ways with hardly a detour. The number grows so fast that no computer could go through them for a country.',
    },
    {
      q: 'You sort cards one by one. Now you get ten times as many. How much more work is it?',
      options: ['About a hundred times', 'About ten times', 'About twenty times'],
      answer: 0,
      why: 'There are ten times as many cards to place, and each has to pass about ten times as many others. Ten times ten is a hundred.',
    },
    {
      q: 'When does looking in the middle not work?',
      options: ['When the list is very long', 'When the list is not sorted', 'When the name stands at the end'],
      answer: 1,
      why: 'Without order the name in the middle tells you nothing about where yours could be. Then you have to go through one after another.',
    },
  ],
  sources: [
    { title: 'A Note on Two Problems in Connexion with Graphs', by: 'E. W. Dijkstra', year: 1959, url: 'https://ir.cwi.nl/pub/9256' },
    { title: 'Route Planning in Transportation Networks', by: 'H. Bast et al.', year: 2015, url: 'https://arxiv.org/abs/1504.05140' },
    { title: 'Oral History Interview with Edsger W. Dijkstra', by: 'P. L. Frana, Charles Babbage Institute', year: 2001, url: 'https://conservancy.umn.edu/server/api/core/bitstreams/7a97387c-e045-4647-925c-d6d94a312f6e/content' },
    { title: 'Algorithms, 4th edition, section 2.2: Mergesort', by: 'R. Sedgewick, K. Wayne', url: 'https://algs4.cs.princeton.edu/22mergesort/' },
    { title: 'Algorithms, 4th edition, section 2.1: Elementary Sorts', by: 'R. Sedgewick, K. Wayne', url: 'https://algs4.cs.princeton.edu/21elementary/' },
    { title: 'Algorithms, 4th edition, section 4.4: Shortest Paths', by: 'R. Sedgewick, K. Wayne', url: 'https://algs4.cs.princeton.edu/44sp/' },
  ],
};
