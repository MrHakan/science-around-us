export default [
  {
    slug: 'how-do-you-make-your-voice',
    q: 'How do you make your voice?',
    path: ['voice', 'breathing', 'sound'],
    answer: 'With air and two small folds in your throat. When you speak, the folds close and air from the lungs pushes them apart. They are springy, swing shut and are pushed open again, more than a hundred times a second. So the stream of air is cut into puffs, and these puffs are the buzz from which your voice is made.',
    steps: [
      { title: 'A gate in the windpipe', text: 'We look into a throat that has been sawn open. Two folds of muscle and soft skin reach in from the sides. While you breathe quietly they stand wide apart, and the air passes without a sound.', view: 'folds', set: { mode: 'folds', gap: 'wide', air: 0.2, tight: 1 }, hold: 13, memos: [{ at: 'doctor', title: 'The same from above', text: 'So a doctor sees them with a small mirror.' }] },
      { title: 'The gate closes', text: 'Now you want to speak. Small muscles bring the folds together until only a narrow gap is left. The lungs press a little from below. At first nothing happens, because the push is still too weak.', view: 'gap', set: { gap: 'close', air: 1 }, hold: 13, memos: [{ at: 'left', title: 'Ready', text: 'You hold your voice like this just before the first word.' }] },
      { title: 'They start to beat', text: 'With more push the folds are driven apart, spring back, touch, and are driven apart again. Here this happens about 136 times a second, as in a man who speaks calmly. The lab shows it two hundred times slower.', view: 'gap', set: { air: 8 }, ease: 2, hold: 15, memos: [{ at: 'slit', title: 'Puff after puff', text: 'Every time the gap opens, a little air shoots through.' }] },
      { title: 'Why they do not stop', text: 'Watch the edges. The lower edge opens first, and the upper one follows. So the air pushes harder while the folds move apart than while they come back. Each beat gets a small shove, like a child on a swing. Their own springiness shuts them.', view: 'gap', speed: 0.6, hold: 16, memos: [{ at: 'left', title: 'Not sucked shut', text: 'Many books say the stream sucks them together. That plays only a small part.' }] },
      { title: 'Higher', text: 'To sing a higher note you stretch the folds. Tight folds spring back faster, like a tightened string. Now they beat more than 300 times a second. If the push stays the same, they swing less wide.', view: 'folds', set: { tight: 2.4 }, ease: 3, hold: 14, memos: [{ at: 'doctor', title: 'A small muscle', text: 'It tilts the voice box and pulls the folds longer.' }] },
      { title: 'Louder', text: 'For a louder voice the lungs press harder. The folds swing wider and slam shut more abruptly, and the puffs get stronger. That is the whole buzz. It sounds more like a comb and paper than like you. Throat and mouth do the rest.', view: 'folds', set: { tight: 1, air: 16 }, ease: 3, hold: 15, memos: [{ at: 'lungs', title: 'Twice the push', text: 'The pitch hardly changes, the swing does.' }] },
    ],
    sources: [
      { title: 'Mechanics of human voice production and control', by: 'Z. Zhang', year: 2016, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5412481/' },
      { title: 'Biomechanical simulation of vocal fold dynamics in adults based on laryngeal high-speed videoendoscopy', by: 'M. Döllinger et al.', year: 2017, url: 'https://doi.org/10.1371/journal.pone.0187486' },
      { title: 'Anatomy and Physiology 2e, section 22.1: Organs and Structures of the Respiratory System', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system' },
    ],
  },
  {
    slug: 'why-does-a-voice-break-at-puberty',
    q: 'Why does a voice break when you grow up?',
    path: ['voice', 'hormones', 'musical-sounds'],
    answer: 'The voice box grows, in boys within a few years and by a lot. Longer, heavier folds beat more slowly, so a boy’s voice drops by about an octave. While they grow, the pitch often slips or jumps, because the muscles no longer hit the note they are used to. Girls’ voices drop too, but only a little.',
    steps: [
      { title: 'Eight years old', text: 'This is the voice box of an eight-year-old. The part of the folds that swings is about six millimetres long, less than the width of a pencil. In ordinary talk such folds beat about 220 times a second.', view: 'grow', set: { mode: 'grow', age: 8, who: 'boy' }, hold: 13, memos: [{ at: 'ruler', title: 'Tiny', text: 'Boys and girls sound almost alike at this age.' }] },
      { title: 'Growing fast', text: 'Then puberty begins. In boys the hormone testosterone makes the voice box grow, and the front of the shield moves forward: an Adam’s apple appears. At about thirteen and a half the pitch falls fastest. In the lab the folds then gain about two and a half millimetres in a year.', view: 'box', set: { age: 13.5 }, ease: 6, hold: 16, memos: [{ at: 'shield', title: 'Adam’s apple', text: 'It is the front edge of the grown shield.' }] },
      { title: 'And then it breaks', text: 'The boy says a sentence. The dashed line in the chart is the melody he means, the red line is what comes out. It wavers, and now and then it jumps up into a much higher tone. That is the voice breaking.', view: 'grow', act: 'talk', hold: 14, memos: [{ at: 'person', title: 'Out of control', text: 'Probably the muscles still use the settings for the smaller folds.' }] },
      { title: 'Girls’ voices change too', text: 'The same age, but a girl. Her folds grow as well, only by less and more evenly. Her voice sinks by a few notes over the years. Hardly anybody notices, because it seldom slips.', view: 'grow', set: { who: 'girl' }, act: 'talk', hold: 14, memos: [{ at: 'ruler', title: 'About three millimetres less', text: 'At thirteen and a half, compared with the boy.' }] },
      { title: 'Grown up', text: 'At eighteen most of it is over. A man’s folds are about 17 millimetres long, a woman’s about 10. He speaks with a little over 100 beats a second, about an octave lower than as a child. Now the muscles have learned the new size.', view: 'grow', set: { who: 'boy', age: 18 }, act: 'talk', ease: 5, hold: 15, memos: [{ at: 'ruler', title: 'Three times as long', text: 'The grey lines show the folds at the age of eight.' }] },
    ],
    sources: [
      { title: 'Effect of sex hormones on human voice physiology: from childhood to senescence', by: 'V. Zamponi et al.', year: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8594207/' },
      { title: 'Speaking Voice in Children and Adolescents: Normative Data and Associations with BMI, Tanner Stage, and Singing Activity', by: 'T. Berger et al.', year: 2019, url: 'https://doi.org/10.1016/j.jvoice.2018.01.006' },
      { title: 'Contribution of laryngeal size to differences between male and female voice production', by: 'Z. Zhang', year: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8716178/' },
    ],
  },
  {
    slug: 'what-makes-an-ah-different-from-an-ee',
    q: 'What makes an “ah” different from an “ee”?',
    path: ['voice', 'resonance', 'hearing'],
    answer: 'Not the throat, but the mouth. The folds send up the same buzz for every vowel. It holds many tones at once. Throat and mouth form a passage that lets some of them through strongly, and tongue and lips decide which. An “ah” has its two strongest regions close together, an “ee” has them far apart.',
    steps: [
      { title: 'A buzz goes up', text: 'A head cut in half. At the bottom the vocal folds beat 120 times a second. Their buzz contains not one tone but dozens: 120, 240, 360 and so on. They are the green bars in the chart. The mouth is saying “ah”.', view: 'vowel', set: { mode: 'vowel', say: 'ah', source: 'buzz', pitch: 120, tract: 17.5 }, hold: 14, memos: [{ at: 'throat', title: 'The folds', text: 'They know nothing of the vowel.' }] },
      { title: 'The passage picks', text: 'Every hollow has tones at which it rings, as a bottle does when you blow across it. This passage has several. For “ah” the first two lie at about 770 and 1,330 hertz. Tones near them leave the lips loud, the others stay soft.', view: 'vowel', hold: 14, memos: [{ at: 'pipe', title: 'Straightened out', text: 'Narrow in the throat, wide in the mouth: that is an “ah”.' }] },
      { title: 'The tongue moves', text: 'Now the mouth says “ee”. The tongue has moved forward and up, almost to the palate, and the throat behind it is wide. The first loud region has dropped to about 340 hertz, the second has climbed above 2,300. That is all your ear needs.', view: 'tongue', set: { say: 'ee' }, hold: 15, memos: [{ at: 'tongue', title: 'High and in front', text: 'Say “ah, ee, ah, ee” slowly and feel it.' }] },
      { title: 'Sing it higher', text: 'The folds now beat twice as fast. The bars have moved apart, but the loud regions stay where they were, because the mouth has not changed. So it is still an “ee”, only on a higher note. Melody and vowel do not depend on each other.', view: 'vowel', set: { pitch: 240 }, ease: 3, hold: 14, memos: [{ at: 'lips', title: 'Same shape', text: 'Two settings: one in the throat, one in the mouth.' }] },
      { title: 'Whisper it', text: 'In a whisper the folds do not beat at all. Air only hisses through the gap between them. A hiss holds every pitch at once, and the mouth picks from it in the same way. That is why you can whisper an “ee” and an “ah”, but not a tune.', view: 'vowel', set: { source: 'hiss' }, hold: 14, memos: [{ at: 'throat', title: 'No beat', text: 'Put a finger on your throat: it does not tremble.' }] },
      { title: 'A small mouth', text: 'A child’s passage is much shorter, here 11 centimetres instead of 17.5. All loud regions lie higher. Yet you hear the same vowel, because the ear goes by how they lie to each other. That is partly why a child sounds like a child even when whispering.', view: 'vowel', set: { tract: 11 }, ease: 3, hold: 14, memos: [{ at: 'pipe', title: 'A shorter pipe', text: 'Shorter pipes ring higher, in an organ too.' }] },
    ],
    sources: [
      { title: 'Mechanics of human voice production and control', by: 'Z. Zhang', year: 2016, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5412481/' },
      { title: 'Speaker-Sex Discrimination for Voiced and Whispered Vowels at Short Durations', by: 'D. R. R. Smith', year: 2016, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5051627/' },
      { title: 'Acoustic characteristics of American English vowels', by: 'J. Hillenbrand et al.', year: 1995, url: 'https://doi.org/10.1121/1.411872' },
      { title: 'Vocal tract modes based on multiple area function sets from one speaker', by: 'B. H. Story', year: 2009, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2677261/' },
    ],
  },
];
