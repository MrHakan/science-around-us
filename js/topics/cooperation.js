export default {
  id: 'cooperation',
  title: 'Helping each other',
  field: 'biology',
  simple: [
    'Animals often help relatives. Relatives share genes, so a gene for helping can spread in this way.',
    'Among strangers help lasts where they meet again, or can choose their partner. Then cheating has consequences.',
    'Different species work together when each gives what the other needs. Both sides look after their own gain.',
  ],
  sections: [
    {
      title: 'Help that costs something',
      body: [
        '<p>Much that looks like help is useful for both at once. Lions hunt together because together they catch more. It becomes a riddle when an animal gives something up for another. Biologists call this <span class="term" data-def="In biology: an action that costs the doer offspring and brings another animal more offspring.">altruism</span>. How can such a trait survive if it costs offspring?</p>',
        '<p>One answer is <span class="term" data-def="Selection that favours traits because they help relatives, who carry the same genes.">kin selection</span>. Copies of the helper’s genes also sit in its relatives. In mammals a child shares half its genes with its mother by descent, a sister’s child a quarter, a cousin an eighth.</p>',
        '<p>Worker bees and ants are the most extreme case. They raise sisters and mostly have no young themselves. Relatedness plays a part there, but so does the safe nest. Researchers still argue over how much weight each has.</p>',
      ].join(''),
    },
    {
      title: 'Help among strangers',
      body: [
        '<p>Where animals meet again and again, help can be paid back. This is called <span class="term" data-def="Help that is given because, or as long as, it is returned.">reciprocity</span>. In theory it works well. In nature good evidence is rare, for an animal must recognise others and remember what they did.</p>',
        '<p>The best-known case are vampire bats. A bat that found no blood is fed by others. In one study what a bat had received before counted 8.5 times as much as relatedness. Two of three such pairs were unrelated. But in 2013 the same researchers warned that the final proof was missing, and in 2020 it still was. Nobody had clearly shown that bats give less when nothing comes back.</p>',
      ].join(''),
    },
    {
      title: 'Partners from two species',
      body: [
        '<p>A partnership that helps both sides is a <span class="term" data-def="A relation between two species from which both gain.">mutualism</span>. Flowers and bees have one, and so do corals and their algae. In parts of Africa a wild bird, the greater honeyguide, leads people to bees’ nests. The people open the nest and take the honey, and the bird eats the wax.</p>',
        '<p>In Mozambique honey hunters use a special call. With it a bird led them in 66 of 100 cases, with other sounds in 33. In Tanzania people use another call, and the birds there respond to that one. So it seems the birds learn it.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Hamilton’s rule.</strong> Helping can spread if <i>r</i> · <i>b</i> &gt; <i>c</i>. Here <i>r</i> is the relatedness, <i>b</i> the gain for the one who is helped, <i>c</i> the cost for the helper, both counted in surviving young.</p>',
        '<p><strong>The squirrel.</strong> In the lab each of two young survives with a chance of 0.465. With a third it is 0.432 for each. So her own two lose 2 · (0.465 − 0.432) = 0.065. The orphan gains 0.432. If it is a sister’s child, that counts a quarter: 0.108. This is more than 0.065, so it pays. With four of her own the cost is 0.113 and the gain 0.094.</p>',
        '<p><strong>The game.</strong> If both help, each gets 3 points. If both cheat, each gets 1. A cheat facing a helper gets 5, the helper 0. In a single round cheating is always better, whatever the other does. Over many rounds 3 each time is more than one 5 and then only ones.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The nest.</strong> The chances to survive are chosen by us, so that one can see the rule tip over. In the real study they came from years of counting. The cost of milk for the mother herself is missing.</p>',
        '<p><strong>The game.</strong> The points are the ones used in the famous tournament. Real animals have more than two choices, do not move in rounds, and their gains are hard to measure. That better players have more young, how strongly, and that one young in a hundred plays at random, is our assumption. Studies found hardly any clear cases of this game between animals.</p>',
        '<p><strong>The reef.</strong> One bite each second, slime worth three parasites, a bitten fish always leaves: all chosen. Real clients that live nearby chase the cleaner instead. Towards predators cleaners are honest almost without exception.</p>',
      ].join(''),
    },
    {
      title: 'A quarrel about a rule', deeper: true,
      body: [
        '<p>In 2010 Martin Nowak, Corina Tarnita and Edward O. Wilson wrote that the idea of kin selection had brought little for understanding insect colonies. Ordinary natural selection was enough, they said. In 2011 a large group of researchers replied that this rested on misunderstandings. In 2020 a review looked at 43 models that claimed to do without relatedness. In every one of them relatives met more often than strangers.</p>',
        '<p>So the dispute is less about whether relatives matter. It is about which way of calculating is clearer, and whether the simple rule holds when costs and gains do not add up neatly.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Two cats lick each other’s heads, at the spot where each cannot reach its own.',
    'Bees in the garden take nectar and carry pollen. Neither side does it as a favour.',
    'Crows and gulls call loudly when a hawk appears. All birds around make use of it.',
    'Two dogs that play take turns at lying below. If one bites too hard, the other stops playing.',
  ],
  misconception: {
    wrong: 'Animals help each other so that their species survives.',
    right: 'Selection does not look ahead for the species. Help persists when the genes behind it are passed on, through relatives or because the helper gains as well.',
  },
  relation: {
    formula: '<i>r</i> · <i>b</i> &gt; <i>c</i>',
    meaning: 'Relatedness r times the gain b must be larger than the cost c. For a full sister’s child r is a quarter, so the gain must be more than four times the cost.',
  },
  tryThis: [
    'Raise “Her own young in the nest” one by one. From how many on does it no longer pay to take in a sister’s child?',
    'Choose “Two that meet again”, set both birds to tit for tat and “Mistakes” to 0, then to 5, and press “Play 40 rounds”.',
    'Choose “A whole flock” and press “Let generations pass”. Which colour grows first, and which one later?',
    'Try several values of “Flock number” with 5 % mistakes. In how many flocks do cheats come back?',
    'Choose “The cleaner fish” and find out which share of bites brings the most food, with and without “Other fish are watching”.',
  ],
  predict: {
    question: 'Four kinds of birds start equally often in a flock: always helping, always cheating, tit for tat and forgiving. Which grows most at first?',
    options: ['Those that always cheat', 'Those that always help', 'They all stay equally common'],
    answer: 0,
    check: 'Choose “A whole flock”, set “Flock number” to 5 and press “Let generations pass”.',
    explain: 'At first there are enough birds that help blindly, and the cheats live off them. Once these get rare, the cheats sink as well.',
  },
  quiz: [
    {
      q: 'A sister’s child shares a quarter of a mother’s genes by descent. When does it pay to take it in?',
      options: ['Always, for it is family', 'Never, for it is not her own', 'If the gain is over four times the cost'],
      answer: 2,
      why: 'Hamilton’s rule says r times b must be larger than c. With r of a quarter the gain must be more than four times as large as the cost.',
    },
    {
      q: 'What is the weak point of tit for tat?',
      options: ['It is always cheated', 'One mistake can start a long quarrel', 'It never helps first'],
      answer: 1,
      why: 'Two birds with this rule pay back each slip, again and again. A rule that forgives now and then gets out of it.',
    },
    {
      q: 'Why does a cleaner fish mostly eat parasites, although it likes slime better?',
      options: ['Because bitten clients leave and others see it', 'Because slime is poisonous to it', 'Because it feels sorry for the clients'],
      answer: 0,
      why: 'Clients swim off or chase it, and those who wait avoid a cleaner that bites. That makes honest work the better deal for the cleaner.',
    },
  ],
  sources: [
    { title: 'Adopting kin enhances inclusive fitness in asocial red squirrels', by: 'J. C. Gorrell et al.', year: 2010, url: 'https://doi.org/10.1038/ncomms1022' },
    { title: 'The evolution of altruism and the serial rediscovery of the role of relatedness', by: 'T. Kay, L. Keller and L. Lehmann', year: 2020, url: 'https://doi.org/10.1073/pnas.2013596117' },
    { title: 'Food sharing in vampire bats: reciprocal help predicts donations more than relatedness or harassment', by: 'G. G. Carter and G. S. Wilkinson', year: 2013, url: 'https://doi.org/10.1098/rspb.2012.2573' },
    { title: 'Does food sharing in vampire bats demonstrate reciprocity?', by: 'G. Carter and G. Wilkinson', year: 2013, url: 'https://doi.org/10.4161/cib.25783' },
    { title: 'Reciprocal signaling in honeyguide-human mutualism', by: 'C. N. Spottiswoode, K. S. Begg and C. M. Begg', year: 2016, url: 'https://doi.org/10.1126/science.aaf4885' },
  ],
};
