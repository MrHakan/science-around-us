export default {
  id: 'voice',
  title: 'How you make your voice',
  field: 'biology',
  simple: [
    'Air from your lungs makes two small folds in your throat beat, more than a hundred times a second. That is the buzz.',
    'Throat, tongue and lips form a passage that lets some tones of the buzz through and holds others back. That makes the vowels.',
    'You use both all day: one sets the melody of your speech, the other sets the words.',
  ],
  sections: [
    {
      title: 'A gate that beats',
      body: [
        '<p>Put a finger on your throat and hum. It trembles. Behind the hard edge that you feel lie the <span class="term" data-def="Two folds of muscle and soft skin across the windpipe; they beat when air is pushed through between them.">vocal folds</span>. When you breathe they stand open. When you speak, small muscles bring them together.</p>',
        '<p>Air from the lungs pushes them apart. They are elastic, so they swing back and touch, and the air pushes them open again. In this way a steady stream becomes a row of puffs. In men that happens about 100 to 150 times a second, in women 200 to 250, in children up to 350.</p>',
        '<p>A steady push alone could not keep them swinging. The trick is that the lower edge always moves a little ahead of the upper one. The air therefore pushes harder on the way out than on the way back, and every beat gets a small shove.</p>',
      ].join(''),
    },
    {
      title: 'Higher and louder',
      body: [
        '<p>How often the folds beat is the <span class="term" data-def="How high or low a tone sounds; it depends on how many times a second something swings.">pitch</span> of your voice. A small muscle can tilt the <span class="term" data-def="The box of cartilage at the top of the windpipe that holds the vocal folds; doctors call it the larynx.">voice box</span> and stretch the folds. Then they spring back faster and the voice climbs.</p>',
        '<p>Louder is something else. You press harder with your chest, the folds swing wider and shut more sharply. The pitch rises only a little.</p>',
        '<p>In a whisper the folds stay slightly apart and do not beat. The air only hisses.</p>',
      ].join(''),
    },
    {
      title: 'Why a voice breaks',
      body: [
        '<p>Up to the age of about eleven, boys and girls speak at nearly the same pitch. At puberty the voice box grows. In boys it grows much more: a man’s folds are about 17 millimetres long, a woman’s about 10, a child’s of eight to ten about 6. Longer folds beat more slowly.</p>',
        '<p>A boy’s voice drops by about an octave, fastest at about thirteen and a half. During that time the pitch slips and sometimes jumps up. Girls’ voices sink by only a few notes.</p>',
      ].join(''),
    },
    {
      title: 'From buzz to word',
      body: [
        '<p>The buzz contains many tones at once, all of them multiples of the pitch. Above the folds it runs through a passage of about 17 centimetres in a man. Like every hollow, this passage has tones at which it rings. They are called its <span class="term" data-def="A tone at which a hollow space or an object swings along strongly.">resonances</span>. Tones near them come out loud.</p>',
        '<p>The tongue is the tool that moves them. For “ah” it lies low and back, and the first two resonances are neighbours. For “ee” it goes up and forward, and they lie far apart. Your ear takes the vowel from these two. The pitch hardly matters, which is why you can sing any vowel on any note.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>The folds.</strong> Each fold is treated as two weights on springs, 0.125 and 0.025 grams. If the gap is <i>a</i><sub>1</sub> wide below and <i>a</i><sub>2</sub> above, the pressure on the lower weight is <i>P</i> · (1 − (<i>a</i><sub>min</sub>/<i>a</i><sub>1</sub>)²). It is large when the gap narrows upwards, and that happens just while it opens. With 8 centimetres of water this gives 136 beats a second.</p>',
        '<p><strong>The passage.</strong> An even pipe of the length <i>L</i>, closed below and open above, rings at <i>c</i>/4<i>L</i>, 3<i>c</i>/4<i>L</i>, 5<i>c</i>/4<i>L</i>. For 17.5 centimetres these are about 500, 1,500 and 2,500 hertz, the sound at the end of “sofa”. The lab cuts the passage into 22 short pipes of different width and works out how they ring together.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The folds</strong> are the classic model with two weights each, from 1972, with its published standard values. Real folds are soft all over and also move up and down. The gap that belongs to a whisper is our choice. “Stretch” changes springs and weights together.</p>',
        '<p><strong>The growing voice</strong> joins measured pitches and lengths by smooth curves of our own. They show averages; one boy starts at eleven, another at fifteen. The slips in the sentence are drawn by chance, more of them the faster the folds grow. That the muscles have to learn the new size is a likely explanation, not a proven one.</p>',
        '<p><strong>The mouth.</strong> The shapes for the five vowels start from typical ones. Then they were adjusted until the first resonances matched averages of 45 American men. Another person, another language or a new sentence shifts them. The way through the nose, needed for m and n, is closed. “Hear it” plays the calculated tones, so it sounds like a machine.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1854 the singing teacher Manuel García looked at his own beating folds with a dentist’s mirror and sunlight. Today cameras take several thousand pictures a second of them.</p>',
        '<p>That vowels depend on the hollow of the mouth was shown with talking machines. In 1791 Wolfgang von Kempelen described one made of bellows, a reed and a soft mouth, which could say words.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'With a cold the folds swell and get heavier. They beat more slowly, and your voice is deep and rough.',
    'After a gulp of helium the voice sounds like a duck’s. The folds beat as before, but the resonances of the passage lie higher.',
    'If you yawn while you talk, every vowel turns into “ah”, because the tongue lies flat.',
    'Hoarse after a football match? The folds have slapped together too hard and too often, and are swollen.',
  ],
  misconception: {
    wrong: 'Different vowels are made in the throat.',
    right: 'The throat makes the same buzz for all of them. Tongue and lips decide which of its tones get out, and that is the vowel. In a whisper it even works without the buzz.',
  },
  relation: {
    formula: '<i>f</i> = <i>c</i> / 4<i>L</i>',
    meaning: 'The lowest tone at which an even passage of length L rings, closed at the folds and open at the lips; c is the speed of sound. A shorter passage rings higher.',
  },
  tryThis: [
    'Press “Hear it”. Then raise “Stretch of the folds” to 2 and press it again.',
    'Lower “Push from the lungs” step by step. Below about three the folds stop beating, although air still flows.',
    'Choose “A voice that grows up” and press “Say a sentence” at the ages 9, 13.5 and 18. Compare the red lines.',
    'Choose “From buzz to vowel” and switch between “ah” and “ee”. Watch the tongue and the two red dots in the chart.',
    'Set “The throat gives” to “A whisper”. The bars vanish, but the vowel stays.',
  ],
  predict: {
    question: 'The vocal folds beat 120 times a second and the mouth says “ah”. Now they beat 240 times a second. What do you hear?',
    options: ['An “ah” on a higher note', 'An “ee” on the same note', 'Something between “ah” and “ee”'],
    answer: 0,
    check: 'Choose “From buzz to vowel”, move “Beats of the folds” from 120 to 240 and read the two resonances.',
    explain: 'The resonances do not move, because throat and mouth keep their shape. Only the bars of the buzz lie further apart. So the vowel stays and the note goes up by an octave.',
  },
  quiz: [
    {
      q: 'Why can you not whisper a melody?',
      options: ['A whisper is too soft for it', 'The folds do not beat, so there is no pitch', 'The tongue cannot move fast enough'],
      answer: 1,
      why: 'The pitch comes from the beat of the folds. In a whisper they only let air hiss through. The mouth can still shape vowels from that hiss, so words remain possible.',
    },
    {
      q: 'Why is a man’s voice usually lower than a woman’s?',
      options: ['Men press harder with their lungs', 'Men have more air in their chest', 'His vocal folds are longer and beat more slowly'],
      answer: 2,
      why: 'At puberty a boy’s folds grow to about 17 millimetres, a girl’s to about 10. Longer folds swing more slowly. More push makes a voice louder, not lower.',
    },
    {
      q: 'You sing one note and change from “oo” to “ee”. What do you change?',
      options: ['The shape of tongue and lips', 'The stretch of the vocal folds', 'The push of the lungs'],
      answer: 0,
      why: 'The note stays, so the folds do the same as before. Tongue and lips give the passage a new shape, and other tones of the same buzz come out strongly.',
    },
  ],
  sources: [
    { title: 'Mechanics of human voice production and control', by: 'Z. Zhang', year: 2016, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5412481/' },
    { title: 'Biomechanical simulation of vocal fold dynamics in adults based on laryngeal high-speed videoendoscopy', by: 'M. Döllinger et al.', year: 2017, url: 'https://doi.org/10.1371/journal.pone.0187486' },
    { title: 'Effect of sex hormones on human voice physiology: from childhood to senescence', by: 'V. Zamponi et al.', year: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8594207/' },
    { title: 'Contribution of laryngeal size to differences between male and female voice production', by: 'Z. Zhang', year: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8716178/' },
    { title: 'Speaking Voice in Children and Adolescents: Normative Data and Associations with BMI, Tanner Stage, and Singing Activity', by: 'T. Berger et al.', year: 2019, url: 'https://doi.org/10.1016/j.jvoice.2018.01.006' },
    { title: 'Acoustic characteristics of American English vowels', by: 'J. Hillenbrand et al.', year: 1995, url: 'https://doi.org/10.1121/1.411872' },
  ],
};
