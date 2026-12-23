export default [
  {
    slug: 'do-you-use-only-ten-percent-of-your-brain',
    q: 'Do you really use only ten percent of your brain?',
    path: ['brain', 'neurons', 'evidence'],
    answer: 'No. All regions of the brain are at work all day and even at night. Pictures from brain scanners show only the small extra effort of the moment, so the rest looks idle. The brain uses a fifth of your energy, and damage to almost any part of it is noticed. There is no spare ninety percent.',
    steps: [
      { title: 'Somebody waves a hand', text: 'The person on the left waves. The brain on the right is a real scan, seen from the side. Every region glows a little, because every region is working. The strip that moves the muscles glows more, and so does the small brain at the back.', view: 'home', set: { mode: 'map', task: 'hand', extra: false, off: 'none', open: false }, memos: [{ at: 'hot', title: 'A little more here', text: 'Movements start in this strip.' }, { at: 'whole', title: 'Busy everywhere', text: 'The other regions have not stopped.' }] },
      { title: 'What a scanner picture shows', text: 'Scientists compare a scan with waving to a scan without it and draw only the difference. Now most of the brain looks grey and useless. Pictures like this are in every newspaper, and they are easy to misread.', view: 'side', set: { extra: true }, hold: 12, memos: [{ at: 'hot', title: 'Only the difference', text: 'Grey means as busy as before, not switched off.' }] },
      { title: 'The work underneath', text: 'Look at the bars below. The pale part is always there. It keeps you breathing, watches the room, sorts memories. A task adds about a twentieth. All together the brain needs twenty watts, a fifth of what your resting body uses, although it is only a fiftieth of your weight.', view: 'lamp', set: { extra: false }, hold: 14, memos: [{ at: 'lamp20', title: 'Twenty watts', text: 'No body would pay this for an organ that is mostly idle.' }] },
      { title: 'Other tasks, other regions', text: 'Now the person talks to a friend. The temple lobe understands words, the forehead lobe forms sentences, the movement strip steers the tongue. During a normal day you use every corner of the brain, though not every corner at full power.', view: 'home', set: { task: 'talk' }, memos: [{ at: 'hot', title: 'Words', text: 'In most people the left side does more of this.' }] },
      { title: 'Silence one region', text: 'If nine tenths did nothing, most injuries would go unnoticed. But they do not. Here the back lobe is silent, as after a stroke. The eyes are healthy, and yet the person sees nothing. Doctors know such losses for nearly every part of the brain.', view: 'behind', set: { task: 'see', off: 'occipital' }, hold: 13, memos: [{ at: 'quiet', title: 'Dark, and blind', text: 'Pictures from the eyes arrive here and find nobody.' }] },
      { title: 'What is true about it', text: 'At any single moment only about one in a hundred nerve cells is firing strongly. That is no waste. It saves energy, and the pattern of firing and silent cells is the message. If all of them fired at once, you would not be a genius. You would have a seizure.', view: 'home', set: { off: 'none', task: 'rest' }, memos: [{ at: 'whole', title: 'Even while daydreaming', text: 'The brain needs almost as much energy as during hard thinking.' }] },
    ],
    sources: [
      { title: 'Appraising the brain’s energy budget', by: 'M. E. Raichle, D. A. Gusnard', year: 2002, url: 'https://doi.org/10.1073/pnas.172399499' },
      { title: 'Neuromyths in Education: Prevalence and Predictors of Misconceptions among Teachers', by: 'S. Dekker et al.', year: 2012, url: 'https://doi.org/10.3389/fpsyg.2012.00429' },
      { title: 'The Cost of Cortical Computation', by: 'P. Lennie', year: 2003, url: 'https://doi.org/10.1016/S0960-9822(03)00135-0' },
    ],
  },
  {
    slug: 'what-does-your-brain-do-while-you-sleep',
    q: 'What does your brain do while you sleep?',
    path: ['brain', 'body-clock', 'learning'],
    answer: 'It works through a programme. Every ninety minutes or so it passes from light to deep sleep and then to dreams. In deep sleep slow waves roll over it, and memories of the day are played back and stored. In dream sleep it is almost as busy as when you are awake, while the muscles are switched off.',
    steps: [
      { title: 'Lights out', text: 'It is eleven at night. Electrodes on the head pick up tiny voltages, drawn at the very bottom. In the awake brain the waves are small and quick, because the cells all do different things. Now they slow down.', view: 'night', set: { mode: 'night', hour: 0.2, alarm: false }, memos: [{ at: 'dreamer', title: 'Dozing off', text: 'Wake somebody now, and they will say they were not asleep.' }] },
      { title: 'Deep sleep', text: 'Half an hour later huge slow waves roll across the brain, about one a second, mostly from the forehead to the back. Millions of cells fire together and then rest together. It is hard to wake somebody now.', view: 'inside', set: { hour: 0.8 }, ease: 3, hold: 13, memos: [{ at: 'waves', title: 'Watch the glow travel', text: 'Each wave crosses the brain in a fraction of a second.' }] },
      { title: 'The day is played again', text: 'The hippocampus has kept the memories of the day. In deep sleep it plays them back in fast motion, and the yellow dots carry them to the cortex. There they are built in for longer. People who sleep after learning remember more.', set: { hour: 1.1 }, hold: 13, memos: [{ at: 'seahorse', title: 'Hippocampus', text: 'In rats the same cells fire in the same order as during the day.' }] },
      { title: 'Rinsing the brain?', text: 'Clear fluid, the blue dots, seeps along the blood vessels and may wash waste away. In 2013 a study in mice found much more of this during sleep. A study from 2024 found less. The question is open.', set: { hour: 2.4 }, ease: 2, hold: 12, memos: [{ at: 'relay', title: 'Still debated', text: 'Good research also means testing a beautiful idea again.' }] },
      { title: 'Dream sleep', text: 'About every ninety minutes the picture turns round. The waves are small and quick again. The regions for sight and feelings are very busy, and the forehead lobe, which would doubt the story, is quiet. The eyes dart about, and the muscles are switched off.', view: 'night', set: { hour: 4.6 }, ease: 3, hold: 14, memos: [{ at: 'dreamer', title: 'Eyes under the lids', text: 'Hence the name REM, rapid eye movement.' }] },
      { title: 'The alarm after five hours', text: 'Deep sleep comes mainly in the first half of the night, dreams mainly in the second. Cut the night short and you lose most of the dream sleep. Teenagers need eight to ten hours, and their inner clock runs late.', set: { alarm: true, hour: 5 }, ease: 2, memos: [{ at: 'dreamer', title: 'Woken too early', text: 'The red bars on the right of the chart are missing.' }] },
    ],
    sources: [
      { title: 'About Sleep’s Role in Memory', by: 'B. Rasch, J. Born', year: 2013, url: 'https://doi.org/10.1152/physrev.00032.2012' },
      { title: 'The Sleep Slow Oscillation as a Traveling Wave', by: 'M. Massimini et al.', year: 2004, url: 'https://doi.org/10.1523/JNEUROSCI.1318-04.2004' },
      { title: 'Sleep Drives Metabolite Clearance from the Adult Brain', by: 'L. Xie et al.', year: 2013, url: 'https://doi.org/10.1126/science.1241224' },
      { title: 'Brain clearance is reduced during sleep and anesthesia', by: 'A. Miao et al.', year: 2024, url: 'https://doi.org/10.1038/s41593-024-01638-y' },
    ],
  },
];
