export default [
  {
    slug: 'why-can-you-hear-round-a-corner',
    q: 'Why can you hear round a corner but not see round it?',
    path: ['sound', 'waves', 'light-color'],
    answer: 'Waves spread out behind an edge. How much they do so depends on their length. Sound waves are centimetres to metres long, about as big as doors and houses, and swing round corners easily. Light waves are about two million times shorter, so light goes practically straight past.',
    steps: [
      { title: 'Heard, but out of sight', text: 'Someone calls on one side of a house, and you stand on the other. You cannot see them. But their voice reaches you. On the ground you see the sound: orange is squeezed air, blue is stretched air.', view: 'corner', set: { mode: 'corner', what: 'sound', call: 260 }, act: 'again', hold: 13, memos: [{ at: 'caller', title: 'The caller', text: 'Behind the house for you.' }, { at: 'listener', title: 'You', text: 'The chart shows the pressure at your ear.' }] },
      { title: 'Light goes straight', text: 'Now the caller switches on a lamp. Its light also runs in all directions, but it keeps to straight lines. Behind the house lies a sharp shadow, and you stand in it.', set: { what: 'light' }, hold: 11, memos: [{ at: 'shade', title: 'In the dark', text: 'No straight line leads from the lamp to here.' }] },
      { title: 'Follow a single clap', text: 'One clap makes one ring. Watch the end of it that slides along the wall. When the wall stops, the squeezed air there pushes into the space behind the corner. The ring swings round, a little weaker.', view: 'listener', set: { what: 'sound', call: 260 }, act: 'clap', speed: 0.3, hold: 14, memos: [{ at: 'edge', title: 'Like a new source', text: 'From here the wave spreads out again.' }] },
      { title: 'It is a matter of size', text: 'A wave bends well round things that are not much bigger than itself. This call has waves 1.3 metres long. Waves of light measure about half a thousandth of a millimetre. They bend at the corner too, but far too little for you to notice.', view: 'corner', act: 'again', hold: 14, memos: [{ at: 'edge', title: 'Big or small?', text: 'For this call the house is about three waves wide. For light it is millions of waves wide.' }] },
      { title: 'High notes bend less', text: 'Now the call is much higher and its waves are only 43 centimetres long. Behind the house it is 8 decibels quieter than in full view. A deep hum of 120 hertz loses only about 1. That is why you first hear the drum when a brass band comes round the corner.', view: 'listener', set: { call: 800 }, act: 'again', hold: 14, memos: [{ at: 'listener', title: 'Weaker here', text: 'In real streets, echoes from other houses help as well.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 27.2: Huygens’s Principle: Diffraction', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/27-2-huygenss-principle-diffraction' },
      { title: 'Sound Wave Diffraction at the Edge of a Sound Barrier', by: 'J. Piechowicz', year: 2011, url: 'https://doi.org/10.12693/aphyspola.119.1040' },
      { title: 'College Physics 2e, section 17.2: Speed of Sound, Frequency, and Wavelength', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/17-2-speed-of-sound-frequency-and-wavelength' },
    ],
  },
  {
    slug: 'why-does-your-voice-sound-odd-on-a-recording',
    q: 'Why does your voice sound odd on a recording?',
    path: ['sound', 'neurons'],
    answer: 'When you talk, you hear yourself in two ways: through the air and through the bones of your head. Bone adds low and middle tones but hardly any high ones, so your voice seems fuller to you. A recording contains only the sound in the air. That is how everyone else has always heard you.',
    steps: [
      { title: 'Is that really me?', text: 'You leave a voice message and listen to it. It sounds thin, higher, and somehow wrong. Let us look into a head that is talking. The buzz begins in the throat, where two folds beat against each other.', view: 'voice', set: { mode: 'voice', listen: 'live', plug: false }, hold: 12, memos: [{ at: 'folds', title: 'Vocal folds', text: 'They beat 100 to 250 times a second.' }, { at: 'phone', title: 'The phone', text: 'It listens too.' }] },
      { title: 'The way through the air', text: 'The sound leaves your mouth. Part of it reaches the phone. Another part runs round your cheek, into your ear and on to the eardrum. This is the way in which other people hear you too.', hold: 12, memos: [{ at: 'air', title: 'Out and back in', text: 'From the mouth to your own ear.' }] },
      { title: 'The way through the bone', text: 'But the folds also shake your throat, your jaw and your skull. This shaking runs straight to the inner ear, without going through the air. Bone passes on low and middle tones much better than high ones. In the chart it adds the brown parts.', view: 'ear', hold: 14, memos: [{ at: 'bone', title: 'A private channel', text: 'Only you can hear this part.' }, { at: 'snail', title: 'Both ways meet', text: 'Your inner ear adds them up.' }] },
      { title: 'The recording lacks one part', text: 'Now you listen to the message. The phone has picked up only the sound in the air. Nothing comes through the bone, and the brown parts are gone. So your voice sounds thinner than you know it.', view: 'voice', set: { listen: 'record' }, hold: 13, memos: [{ at: 'phone', title: 'Air only', text: 'The recording is not wrong. It is just incomplete for you.' }] },
      { title: 'Try it with your fingers', text: 'Close both ears with your fingers and hum. The way through the air is blocked now. But your voice does not go quiet. It booms inside your head. What you hear is almost only sound from the bones.', view: 'ear', set: { listen: 'live', plug: true }, hold: 13, memos: [{ at: 'bone', title: 'Still open', text: 'Fingers cannot block this way.' }] },
      { title: 'Everyone else is used to it', text: 'To your friends the recording sounds just like you. In an experiment, people told their own voice from others’ more easily when it was played to them through bone vibrations. If you hear your recordings often, they stop sounding strange.', view: 'voice', set: { listen: 'record', plug: false }, hold: 13, memos: [{ at: 'air', title: 'What others hear', text: 'This has always been your voice for them.' }] },
    ],
    sources: [
      { title: 'Bone conduction facilitates self-other voice discrimination', by: 'P. Orepić et al.', year: 2023, url: 'https://doi.org/10.1098/rsos.221561' },
      { title: 'Hearing one’s own voice during phoneme vocalization—Transmission by air and bone conduction', by: 'S. Reinfeldt et al.', year: 2010, url: 'https://doi.org/10.1121/1.3458855' },
      { title: 'Auditory traits of “own voice”', by: 'M. Kimura, Y. Yotsumoto', year: 2018, url: 'https://doi.org/10.1371/journal.pone.0199443' },
      { title: 'How Do We Hear?', by: 'NIDCD', url: 'https://www.nidcd.nih.gov/health/how-do-we-hear' },
    ],
  },
];
