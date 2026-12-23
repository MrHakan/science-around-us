export default {
  id: 'evidence',
  title: 'How we know: measuring and testing',
  field: 'physics',
  simple: [
    'Every measurement wobbles a little, so careful people measure several times and use the average.',
    'A fair test changes only one thing and compares it with a group that did not get the change.',
    'Small groups differ by luck alone, so a gap between two groups is only good evidence if the groups are big.',
  ],
  sections: [
    {
      title: 'Every measurement wobbles a little',
      body: [
        '<p>Step on a bathroom scale three times. You may see three slightly different numbers. Time the same runner twice and the times differ too. Nothing is broken: every measurement has some <span class="term" data-def="How far a measured value might be from the true value. It is often written as plus or minus a number.">uncertainty</span>.</p>',
        '<p>So careful people rarely trust one reading. They measure several times and take the <span class="term" data-def="Add up all the readings, then divide by how many there are. Also called the mean.">average</span>. The average of many readings is more trustworthy than any one of them. How far the readings spread tells you how much to trust it.</p>',
        '<p>More readings help, but slowly. Four times as many readings make the uncertainty of the average about half as big. And no amount of averaging fixes a faulty tool. If a scale shows 1 kg with nobody on it, every reading is 1 kg too high.</p>',
      ].join(''),
    },
    {
      title: 'A fair test changes one thing',
      body: [
        '<p>Suppose you want to know if a new plant food works. You feed one plant and leave another alone. A month later, the fed plant is taller. Does the food work?</p>',
        '<p>You cannot tell yet. Maybe the fed plant got more sun, or was a stronger seedling to begin with. A <span class="term" data-def="A test that changes only one thing and keeps everything else the same, so any difference comes from that one change.">fair test</span> changes only one thing and keeps everything else the same: same soil, same pots, same water, same window.</p>',
        '<p>It also needs a <span class="term" data-def="The group that does not get the change being tested. It shows what happens without it.">control group</span>: plants that get no food at all. The control group shows what happens anyway. Only the difference between the two groups can be credited to the food.</p>',
      ].join(''),
    },
    {
      title: 'Small groups fool you',
      body: [
        '<p>Plants differ, even when they are treated exactly alike. So two groups almost never end up the same height, even if the food does nothing. Luck alone makes one group a bit taller.</p>',
        '<p>With three plants in each group, luck can make a big gap. With a hundred plants, the lucky and unlucky ones balance out. The lab shows the same thing with patients. Give them a medicine that does nothing, and repeat the trial 200 times with small groups. Large gaps appear again and again, in both directions.</p>',
        '<p>So a good test asks a sharp question. Is this gap bigger than the gaps that luck alone produces? If not, the test has not shown anything yet.</p>',
      ].join(''),
    },
    {
      title: 'Testing medicines fairly',
      body: [
        '<p>New medicines are tested the same way, in a <span class="term" data-def="A medical study in which volunteers are put into groups by chance, and the groups get different treatments.">clinical trial</span>. Volunteers are put into groups by chance, as if by a coin toss. One group gets the new medicine. The control group gets the usual treatment or a <span class="term" data-def="A dummy treatment, such as a sugar pill, that looks like the real one but has no medicine in it.">placebo</span>.</p>',
        '<p>Some people feel better after any treatment they believe in. That is why the best trials are <span class="term" data-def="Run so that people do not know which group they are in. In a double-blind trial, the doctors do not know either.">blind</span>. Nobody knows who got the real pill until the end, so hopes and guesses cannot tip the result.</p>',
        '<p>Watch out for things that rise together. Ice-cream sales and drownings both go up in summer. Ice cream does not cause drowning: hot weather drives both. Two things moving together is a clue, not proof.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1747 James Lind, a naval surgeon on HMS <i>Salisbury</i>, tested six remedies for scurvy on twelve sick sailors, two per remedy. He chose men whose cases were as alike as he could find, kept them in one place and fed them the same food. The two given oranges and lemons recovered fastest; one was fit for duty after six days. His trial had no untreated control group, and the Royal Navy did not issue citrus juice until 1795.</p>',
        '<p>Two ideas made later trials much stronger. Putting people into groups by chance stops anyone from picking the healthier patients for the new treatment. Keeping the trial blind stops hopes from shaping the results.</p>',
      ].join(''),
    },
    {
      title: 'The maths of uncertainty', deeper: true,
      body: [
        '<p>If single readings spread by about <i>s</i> (the standard deviation), the average of <i>N</i> readings has an uncertainty of about <i>s</i> / √<i>N</i>. Four readings halve it; a hundred readings cut it to a tenth. This shrinks <em>random</em> error only. A <em>systematic</em> error, such as a scale that is not zeroed, shifts every reading the same way and survives any amount of averaging.</p>',
        '<p>The gap between two averages, each with uncertainty <i>u</i>, has an uncertainty of about √2 × <i>u</i>. A rough rule: a gap smaller than about twice its own uncertainty could easily be luck. Real trials use statistical tests that turn this idea into a probability, and they fix the group size before they start.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The illness is made up. Strong patients recover without help 6 times in 10 and weak ones 2 times in 10, and the medicine helps both kinds equally. Real patients differ in many more ways. A real medicine can help some people and harm others, and real trials also count side effects and people who drop out. Differences beyond 60 in 100 are put in the last slot.</p>',
        '<p>The stopwatch board gives every reading sixteen equal nudges. Real errors come in different sizes, though many small ones together still make much the same hill. A spread of 0.1 seconds is what tests with real timekeepers found; yours may differ.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Builders say “measure twice, cut once”: a second reading catches a slip that one reading would miss.',
    'A kitchen scale has a zero or “tare” button, which removes a systematic error before you weigh.',
    'In a blind taste test, the labels are hidden so that the brand cannot sway your opinion.',
    'Most new medicines are approved only after trials that compare them with a placebo or with another treatment.',
  ],
  misconception: {
    wrong: 'If the treated group did better than the untreated group, the treatment works.',
    right: 'Two groups almost always differ a little by luck. A gap is good evidence only when it is much bigger than the gaps luck makes, and that needs large, fair tests.',
  },
  relation: {
    formula: 'uncertainty of an average ≈ <i>s</i> / √<i>N</i>',
    meaning: 's is the spread of single readings and N is the number of readings. Four times as many readings halve the uncertainty. Averaging shrinks random error, not systematic error.',
  },
  tryThis: [
    'Press “Run the trial” a few times. The medicine does nothing, yet the two groups almost never end up equal.',
    'Switch off “Chance decides who gets what” and run it again. The strong patients in yellow pick the medicine, and it looks like a great success.',
    'Set “Show” to “Repeat it 200 times” and drag “People per group” from 10 to 100. The wide heap squeezes in towards “no difference”.',
    'Set the medicine to help 20 more in 100, with 10 people per group. About one trial in four misses the effect or gets it backwards.',
    'Set “Show” to “Stopwatch” and switch on “Stopwatch runs fast”. The readings still agree with each other, but the average settles near 2.15 seconds.',
  ],
  predict: {
    question: 'Each group has 10 people, and the medicine truly does nothing. You repeat the trial 200 times. What will you see?',
    options: [
      'The two groups nearly always come out equal',
      'Often one group does clearly better, by luck',
      'The medicine group nearly always does a bit better',
    ],
    answer: 1,
    check: 'Choose “Repeat it 200 times” and set “People per group” to 10. Look how far the balls spread.',
    explain: 'With only ten people in each group, luck decides a lot. Differences of 20 or 30 in 100 are common in both directions, although the medicine does nothing. Bigger groups make these chance differences shrink.',
  },
  quiz: [
    {
      q: 'You weigh a parcel three times and get 2.04 kg, 2.10 kg and 2.07 kg. What is the best single value to write down?',
      options: [
        '2.07 kg, the average of the three',
        '2.10 kg, the largest reading',
        '2.04 kg, the first reading',
      ],
      answer: 0,
      why: 'Each reading wobbles a little by chance. The average of several readings is more trustworthy than any single one, and the spread shows how far to trust it.',
    },
    {
      q: 'Your friend ran faster on the day she tried a new energy drink. Is that good evidence that the drink works?',
      options: [
        'Yes, because her time clearly improved',
        'No, because nothing was compared fairly',
        'Yes, if she also felt more awake',
      ],
      answer: 1,
      why: 'Her time could change for many reasons: sleep, weather, practice or luck. A fair test compares groups that differ only in the drink, ideally without anyone knowing who got it.',
    },
    {
      q: 'In summer, ice-cream sales and drownings both go up. What is the best explanation?',
      options: [
        'Eating ice cream makes swimming risky',
        'Drownings make people buy ice cream',
        'Hot weather brings more of both',
      ],
      answer: 2,
      why: 'Two things that rise together are not proof that one causes the other. Hot days send more people to buy ice cream and more people into the water.',
    },
  ],
  sources: [
    { title: 'OpenStax College Physics 2e, 1.3 — Accuracy, precision and significant figures', url: 'https://openstax.org/books/college-physics-2e/pages/1-3-accuracy-precision-and-significant-figures' },
    { title: 'Understanding Science — University of California, Berkeley', url: 'https://undsci.berkeley.edu/' },
    { title: 'NHS — Clinical trials', url: 'https://www.nhs.uk/tests-and-treatments/clinical-trials/' },
    { title: 'The James Lind Library — James Lind and scurvy: 1747 to 1795', url: 'https://www.jameslindlibrary.org/articles/james-lind-and-scurvy-1747-to-1795/' },
    { title: 'Clinical Trial Evidence Supporting FDA Approval of Novel Therapeutic Agents, 2005–2012', by: 'N. S. Downing et al.', year: 2014, url: 'https://doi.org/10.1001/jama.2013.282034' },
  ],
};
