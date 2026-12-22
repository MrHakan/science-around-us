export default [
  {
    slug: 'how-do-you-know-a-medicine-works',
    q: 'How do you know if a medicine really works?',
    path: ['evidence', 'immunity', 'scale'],
    answer: 'Many sick people get well without help. So you need two groups that chance has made alike: one gets the medicine, the other an identical dummy pill. Only a difference too big to be luck counts, and to see that you need many people.',
    steps: [
      { title: 'Someone takes a pill and gets well', text: 'A sick person swallows a pill. A week later they are on their feet. Did the pill do it? You cannot know, because you never see what would have happened without it.', view: 'one', set: { mode: 'trial', size: 25, effect: 0, fair: true }, act: 'run', hold: 12, memos: [{ at: 'someone', title: 'Up again', text: 'Because of the pill, or because time passed?' }] },
      { title: 'Watch a second group', text: 'The group on the right gets a dummy pill with nothing in it. In our made-up illness, about 4 in 10 people recover without any medicine. This group shows us that.', view: 'home', act: 'run', hold: 13, memos: [{ at: 'dummy', title: 'A dummy pill', text: 'Doctors call it a placebo.' }, { at: 'barB', text: 'These got well without any medicine.' }] },
      { title: 'Never let people choose', text: 'Here the patients pick their own side, and the strong ones in yellow mostly take the medicine. That side does better, although this medicine does nothing at all.', set: { size: 50, fair: false }, ease: 0, act: 'run', hold: 14, memos: [{ at: 'groupA', title: 'Mostly strong people', text: 'They would have recovered faster anyway.' }, { at: 'groupB', title: 'Mostly weak people' , text: 'Behind before the test began.' }] },
      { title: 'Let chance decide', text: 'Now a coin toss puts each person in a group. Strong and weak end up on both sides. The pills look alike, and nobody knows who has which until the end, so hope cannot tip the result.', set: { fair: true }, act: 'run', hold: 14, memos: [{ at: 'pills', title: 'All pills look the same', text: 'Neither patients nor doctors know which is which.' }] },
      { title: 'Small trials fool you', text: 'Repeat a trial with only 10 people per group 200 times, still with a useless medicine. Each ball is one trial. Luck alone often makes the medicine look very good or very bad.', view: 'luck', set: { mode: 'luck', size: 10, effect: 0 }, ease: 0, hold: 14, memos: [{ at: 'edge', title: 'Looks like a wonder drug', text: 'Pure luck. Publish only this one and everybody is misled.' }] },
      { title: 'Big trials tell the truth', text: 'With 100 people per group, good and bad luck nearly cancel. This medicine really helps 20 more people in every 100, and now the whole heap of trials stands clear of “no difference”.', set: { size: 100, effect: 20 }, ease: 0, hold: 14, memos: [{ at: 'hill', title: 'A real effect', text: 'Almost every big trial finds it.' }, { at: 'zero', text: 'Hardly any trial lands here now.' }] },
    ],
    sources: [
      { title: 'Understanding randomised controlled trials', by: 'A. K. Akobeng', year: 2005, url: 'https://doi.org/10.1136/adc.2004.058222' },
      { title: 'Understanding controlled trials: Why are randomised controlled trials important?', by: 'B. Sibbald, M. Roland', year: 1998, url: 'https://doi.org/10.1136/bmj.316.7126.201' },
      { title: 'Placebo interventions for all clinical conditions', by: 'A. Hróbjartsson, P. C. Gøtzsche', year: 2010, url: 'https://doi.org/10.1002/14651858.CD003974.pub3' },
    ],
  },
  {
    slug: 'why-do-two-measurements-never-agree',
    q: 'Why do two measurements of the same thing never quite agree?',
    path: ['evidence', 'scale'],
    answer: 'Every measurement is pushed about by many tiny errors: a thumb a moment late, an eye a moment early. Each time they add up differently. Averaging many readings cancels most of these errors, but it cannot repair a faulty instrument.',
    steps: [
      { title: 'Time one swing', text: 'This pendulum needs exactly two seconds to swing over and back. Try to catch that with a stopwatch, and you will rarely read 2.00.', view: 'watch', set: { mode: 'measure', swings: 1, faulty: false }, act: ['clear', 'once'], hold: 11, memos: [{ at: 'watch', title: 'Start, wait, stop', text: 'Your thumb has to hit the right moment twice.' }, { at: 'bob', text: 'It swings the same way every time.' }] },
      { title: 'A path of tiny nudges', text: 'Each reading is a ball falling past many pegs. Every peg is one small error that shifts the reading a little up or a little down. No two balls take the same path.', view: 'pegs', act: ['clear', 'many'], speed: 0.45, hold: 13, memos: [{ at: 'peg', title: 'One small error', text: 'A thumb a moment late, a blink, a slightly wrong angle of view.' }] },
      { title: 'A hill appears', text: 'After dozens of readings there is order in the mess. Most balls land near the true value, because errors up and errors down mostly cancel. Far-off readings need bad luck many times in a row.', view: 'measure', act: 'many', hold: 14, memos: [{ at: 'pile', title: 'The usual spread', text: 'Tests with real timekeepers found about a tenth of a second.' }] },
      { title: 'The average is better', text: 'The red arrow marks the average of all readings. It is far closer to the truth than a single reading usually is. Four times as many readings make it about twice as good.', act: 'many', hold: 13, memos: [{ at: 'avg', title: 'Average', text: 'The short red bar shows how far off it may still be.' }] },
      { title: 'Make the errors count less', text: 'Time ten swings in one go and divide by ten. The thumb is just as clumsy, but its error is now shared out over ten swings. All readings fall almost into one slot.', set: { swings: 10 }, ease: 0, hold: 14, memos: [{ at: 'peg', title: 'Ten times smaller nudges', text: 'Same thumb, better method.' }] },
      { title: 'A faulty clock fools everyone', text: 'This stopwatch runs a little fast. The readings agree with each other just as well as before, yet they are all wrong in the same way. No averaging can show you that. Only a better clock can.', set: { swings: 1, faulty: true }, ease: 0, hold: 15, memos: [{ at: 'truth', title: 'The true time' , text: 'It lies outside the middle of the hill.' }, { at: 'pile', text: 'Neat, but in the wrong place.' }] },
    ],
    sources: [
      { title: 'Manual timing in physics experiments: Error and uncertainty', by: 'D. A. Faux, J. Godolphin', year: 2019, url: 'https://doi.org/10.1119/1.5085437' },
      { title: 'College Physics 2e, section 1.3: Accuracy, Precision, and Significant Figures', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/1-3-accuracy-precision-and-significant-figures' },
      { title: 'Impact of a course transformation on students’ reasoning about measurement uncertainty', by: 'B. Pollard et al.', year: 2020, url: 'https://doi.org/10.1103/PhysRevPhysEducRes.16.020160' },
    ],
  },
];
