export default [
  {
    slug: 'why-does-the-moon-change-shape',
    q: 'Why does the Moon change shape — and why are there tides?',
    path: ['moon-tides', 'gravity', 'seasons'],
    answer: 'The Sun always lights half of the Moon. As the Moon circles the Earth, we see that lit half from different sides: that is all a phase is. The Moon’s pull also stretches the sea into two bulges. As the Earth turns, each coast passes through them, and the water rises and falls.',
    steps: [
      { title: 'Half of the Moon is always lit', text: 'Sunlight comes from the right. The half of the Moon that faces the Sun is bright, the other half has night. That stays true on every day of the month.', view: 'home', set: { mode: 'phases', run: true, age: 4.5 }, act: 'reset', memos: [{ at: 'moon', title: 'Day and night on the Moon', text: 'One side in the light, one in the dark, like on Earth.' }, { at: 'seen', title: 'What you see', text: 'The same Moon, as it looks from Earth.' }] },
      { title: 'New Moon', text: 'Now the Moon is between us and the Sun. Its bright half faces away from us, and we look at the dark one. The Moon is there, but we do not see it.', view: 'home', act: 'fresh', memos: [{ at: 'moon', text: 'The lit side is turned away from Earth.' }] },
      { title: 'It grows until it is full', text: 'As the Moon moves on, we see more and more of the bright half. After two weeks it stands opposite the Sun, and all of the lit side faces us. Earth’s shadow has nothing to do with it.', view: 'home', set: { age: 14.8 }, ease: 8, hold: 15, memos: [{ at: 'seen', title: 'From crescent to full', text: 'Then it shrinks again. The whole round takes 29 and a half days.' }] },
      { title: 'The Moon also pulls on the sea', text: 'Its pull is strongest on the side of Earth that faces it and weakest on the far side. The difference is too weak to lift the sea, but it makes water flow together into two bulges. They are drawn millions of times too high.', view: 'coast', set: { mode: 'tides', pull: true, sun: true }, hold: 14, memos: [{ at: 'near', title: 'Near side', text: 'Pulled harder than the rest of the Earth.' }, { at: 'far', title: 'Far side', text: 'Pulled less than the rest of the Earth.' }] },
      { title: 'Twice a day, high water', text: 'Earth turns under the bulges. The red harbour passes through both of them each day, so its boats rise and sink twice. The Moon moves on meanwhile, so high water comes about 50 minutes later every day.', view: 'tides', set: { run: true }, hold: 15, memos: [{ at: 'harbour', title: 'A harbour', text: 'High water in a bulge, low water in between.' }] },
      { title: 'When Sun and Moon disagree', text: 'The Sun raises a tide too, almost half as strong. At new and full Moon the two add up. At half Moon the Sun pulls at right angles, and the tides are smallest.', view: 'above', set: { run: false, age: 22.1 }, ease: 3, hold: 13, memos: [{ at: 'near', title: 'Neap tide', text: 'The waves under the scene show it: small ranges at half Moon.' }] },
    ],
    sources: [
      { title: 'Astronomy 2e, section 4.5: Phases and Motions of the Moon', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/4-5-phases-and-motions-of-the-moon' },
      { title: 'Astronomy 2e, section 4.6: Ocean Tides and the Moon', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/4-6-ocean-tides-and-the-moon' },
      { title: 'Avoiding tidal misconceptions – a teacher guide', by: 'A. J. P. Heck, P. H. M. Uylings', year: 2026, url: 'https://doi.org/10.1088/1742-6596/3280/1/012020' },
      { title: 'The pre-service teachers understanding about moon phase', by: 'N. Saenpuk, C. Ruangsuwan', year: 2017, url: 'https://doi.org/10.1088/1742-6596/901/1/012117' },
    ],
  },
  {
    slug: 'why-do-we-see-only-one-side-of-the-moon',
    q: 'Why do we only ever see one side of the Moon?',
    path: ['moon-tides', 'gravity', 'spin'],
    answer: 'The Moon turns around itself exactly once in each trip around the Earth, so the same side always points at us. That is no accident. Long ago the Moon spun faster, and Earth’s pull on its slightly stretched body braked it until spin and orbit were in step.',
    steps: [
      { title: 'Always the same face', text: 'People have looked up at the same dark patches for as long as there have been people. The flag marks the middle of that side. The big Moon shows what we see from Earth.', view: 'turn', set: { mode: 'turn', run: true, grip: true }, act: 'reset', memos: [{ at: 'seen', title: 'The near side', text: 'Nobody saw the other side until a space probe took photos of it in 1959.' }] },
      { title: 'It does spin', text: 'Watch the flag. When the Moon is on the right, it points left. When the Moon is on the left, it points right. So the Moon turns around itself once in every trip around the Earth.', view: 'over', hold: 13, memos: [{ at: 'flag', title: 'Pointing at Earth', text: 'It can only do that because the Moon keeps turning.' }] },
      { title: 'What if it did not?', text: 'Here the Moon does not turn at all. The flag keeps pointing the same way in space, and within one month we would see the Moon from every side.', view: 'turn', set: { grip: false }, act: 'still', hold: 13, memos: [{ at: 'seen', title: 'A changing face', text: 'The far side comes into view.' }] },
      { title: 'It once spun faster', text: 'When the Moon was young it turned faster. But Earth’s pull stretches it a little, like the sea in the tides. The pull on the near end of that bulge held it back on every turn.', view: 'turn', set: { grip: true }, act: 'fast', hold: 14, memos: [{ at: 'body', title: 'Slightly stretched', text: 'Drawn far too strongly here. The rock flexes and warms, and that eats up the spin.' }] },
      { title: 'Until it was in step', text: 'After a few last swings the long end stays pointed at Earth. From then on it turns once per trip. Most large moons in the Solar System face their planet in this way.', hold: 14, speed: 1.4, memos: [{ at: 'flag', title: 'Locked', text: 'Push it a little, and Earth’s pull brings it back.' }] },
      { title: 'The far side is not dark', text: 'At new Moon the side we never see is in full sunlight. And the Moon brakes the Earth in turn: our days grow longer by about two thousandths of a second per century.', view: 'home', act: 'fresh', set: { mode: 'phases' }, hold: 12, memos: [{ at: 'moon', title: 'Noon on the far side', text: 'It gets just as much sunlight as the near side.' }] },
    ],
    sources: [
      { title: 'Tidal Locking', by: 'NASA Science', url: 'https://science.nasa.gov/moon/tidal-locking/' },
      { title: 'Astronomy 2e, section 9.1: General Properties of the Moon', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/9-1-general-properties-of-the-moon' },
      { title: 'Tidal Locking of Habitable Exoplanets', by: 'R. Barnes', year: 2017, url: 'https://arxiv.org/abs/1708.02981' },
      { title: 'Synchronous Locking of Tidally Evolving Satellites', by: 'B. Gladman et al.', year: 1996, url: 'https://doi.org/10.1006/icar.1996.0117' },
      { title: 'Measurement of the Earth’s rotation: 720 BC to AD 2015', by: 'F. R. Stephenson et al.', year: 2016, url: 'https://doi.org/10.1098/rspa.2016.0404' },
    ],
  },
];
