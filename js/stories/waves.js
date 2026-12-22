export default [
  {
    slug: 'how-do-noise-cancelling-headphones-work',
    q: 'How do noise-cancelling headphones make silence?',
    path: ['waves', 'sound'],
    answer: 'They add more sound. A small microphone listens to the noise, and the loudspeaker plays the same wave upside down. Where the noise squeezes the air, the headphones stretch it. The two waves cancel, and hardly anything is left for your ear. This works best for a low, steady hum.',
    steps: [
      { title: 'The hum gets through', text: 'You sit in a plane and wear headphones, still switched off. Foam and plastic keep out high tones well. But a low hum shakes the whole shell and passes. At 150 hertz, about 70 per cent of the sound pressure still arrives.', view: 'cancel', set: { mode: 'cancel', anc: false, noise: 150, delay: 50 }, hold: 13, memos: [{ at: 'outside', title: 'Noise', text: 'Dark: squeezed air. Pale: stretched air.' }] },
      { title: 'A microphone listens', text: 'On the outside sits a tiny microphone. It hears the noise a moment before your ear does. A chip works out what the wave will look like when it arrives inside.', hold: 11, memos: [{ at: 'mic', title: 'One step ahead', text: 'Sound needs only a fraction of a millisecond to get inside.' }] },
      { title: 'The opposite wave', text: 'Now switch on. The loudspeaker plays the same wave, but upside down. Orange is the noise inside, blue is the sound of the headphones. Whenever one squeezes the air, the other stretches it by the same amount.', view: 'cup', set: { anc: true }, hold: 14, memos: [{ at: 'speaker', title: 'More sound …', text: '… but exactly the opposite one.' }] },
      { title: 'Plus and minus make nothing', text: 'Waves in the same place add up. A crest and an equal trough give flat calm: the green line. The air at your ear hardly moves any more. That is why it feels so quiet all of a sudden.', hold: 13, memos: [{ at: 'ear', title: 'What is left', text: 'Real headphones take up to 30 decibels off a low hum.' }] },
      { title: 'High tones are too quick', text: 'The electronics have a limit. At 1000 hertz a crest turns into a trough within half a thousandth of a second. The smallest delay spoils the match. In tests, the electronics did most of the work up to about 500 hertz. Above that, foam and plastic kept the noise out.', set: { noise: 1000 }, hold: 15, memos: [{ at: 'speaker', title: 'Hard to keep up', text: 'If the padding is thin, voices and clatter still get in.' }] },
      { title: 'Too late is worse than nothing', text: 'What if the electronics were a whole thousandth of a second late? For this 500 hertz tone, crest would now meet crest. The waves add up, and it gets louder than with the electronics off.', set: { noise: 500, delay: 1000 }, hold: 13, memos: [{ at: 'ear', title: 'Twice as strong', text: 'Timing is everything here.' }] },
    ],
    sources: [
      { title: 'Convergence Time Measurement Method of Active Noise Cancelling Headphones', by: 'A. Zatorska et al.', year: 2024, url: 'https://doi.org/10.3390/acoustics6040060' },
      { title: 'Ten questions concerning active noise control in the built environment', by: 'B. Lam et al.', year: 2021, url: 'https://doi.org/10.1016/j.buildenv.2021.107928' },
      { title: 'College Physics 2e, section 16.10: Superposition and Interference', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/16-10-superposition-and-interference' },
    ],
  },
  {
    slug: 'why-does-an-ambulance-change-pitch',
    q: 'Why does an ambulance change pitch as it passes?',
    path: ['waves', 'sound', 'universe'],
    answer: 'The siren itself never changes. But the ambulance runs after the sound waves it sends forward, so they are squeezed together. More of them reach your ear each second, and you hear a higher note. Behind it the waves are stretched, and the note is lower. This is the Doppler effect.',
    steps: [
      { title: 'Here it comes', text: 'An ambulance drives towards you at 60 kilometres per hour. Its siren sings a steady 700 hertz. But at the roadside you hear about 735 hertz, clearly higher.', view: 'siren', set: { mode: 'siren', speed: 60, who: 'road' }, act: 'come', speed: 0.4, hold: 12, memos: [{ at: 'siren', title: 'Always the same note', text: 'Here the siren has only one tone, to keep it simple.' }, { at: 'listener', title: 'You hear more', text: 'More waves per second reach you.' }] },
      { title: 'Squeezed in front', text: 'The siren sends out one wave after another. Before the next one leaves, the ambulance has moved a little closer to you. So the waves in front follow each other more closely. Close waves mean a high note.', act: 'come', speed: 0.4, hold: 13, memos: [{ at: 'front', title: 'Close together', text: 'The squeeze is drawn five times stronger than it is.' }] },
      { title: 'The drop', text: 'Now it goes past. For a moment it neither comes closer nor moves away, and you hear the true note. Then the pitch falls. In the chart you can see the slide from high to low.', view: 'beside', act: 'come', hold: 13, memos: [{ at: 'listener', title: 'Nee-naw, nee-noo', text: 'The faster it passes, the bigger the drop.' }] },
      { title: 'Stretched behind', text: 'The ambulance now runs away from the waves that travel back to you. Each one starts from a little farther away. The waves are spread out, fewer reach you each second, and you hear only about 670 hertz.', view: 'siren', act: 'go', speed: 0.4, hold: 13, memos: [{ at: 'behind', title: 'Far apart', text: 'Long waves, low note.' }] },
      { title: 'Inside nothing changes', text: 'Now ride along. The siren and your ears move together, so the distance stays the same. The driver hears 700 hertz all the way and never notices the famous drop.', view: 'beside', set: { who: 'inside' }, act: 'come', speed: 0.6, hold: 12, memos: [{ at: 'siren', title: 'No drop here', text: 'Only a change of distance changes the note.' }] },
      { title: 'It works for stars too', text: 'Light also comes in waves. If a galaxy moves away from us, its light arrives stretched, and that makes it redder. If a star wobbles, its colour wobbles with it. In this way astronomers have found more than a thousand planets.', view: 'siren', set: { who: 'road' }, act: 'go', speed: 0.4, hold: 14, memos: [{ at: 'behind', title: 'Stretched means redder', text: 'Red light has longer waves than blue.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 17.4: Doppler Effect and Sonic Booms', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/17-4-doppler-effect-and-sonic-booms' },
      { title: 'University Physics Volume 1, section 17.7: The Doppler Effect', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/17-7-the-doppler-effect' },
      { title: 'Exoplanet and Candidate Statistics', by: 'NASA Exoplanet Archive', url: 'https://exoplanetarchive.ipac.caltech.edu/docs/counts_detail.html' },
      { title: 'Binary stars simulation using smartphones – A Doppler effect experiment', by: 'J. L. Di Laccio et al.', year: 2021, url: 'https://doi.org/10.1590/1806-9126-rbef-2021-0241' },
    ],
  },
];
