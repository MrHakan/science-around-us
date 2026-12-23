export default [
  {
    slug: 'why-does-a-balloon-make-your-hair-stand-up',
    q: 'Why does a rubbed balloon make your hair stand up?',
    path: ['electric-charge', 'atomic-structure'],
    answer: 'Where the balloon touches your hair, electrons change sides. The balloon ends up with too many and is negative. The hair is left with too few and is positive. Opposite charges attract, so the hair reaches for the balloon. And all the positive hairs push each other away, so they spread out.',
    steps: [
      { title: 'Rub', text: 'Slide a balloon back and forth on dry hair. Nothing seems to happen, but blue dots gather on the balloon. They are electrons, tiny negative parts of atoms. Red marks hairs that have lost some.', view: 'balloon', set: { mode: 'balloon', damp: 25, rubs: 15 }, act: 'rub', hold: 11, memos: [{ at: 'balloonnote', title: 'Extra electrons', text: 'Here they pile up.' }] },
      { title: 'Where they touch', text: 'Come closer, down to the atoms. Before they meet, both sides are neutral: every plus has its minus. Then hair and rubber touch, and the rubber pulls harder on some electrons. They go across and stay there when the two part.', view: 'touch', set: { mode: 'touch' }, ease: 0, hold: 15, memos: [{ at: 'moved', title: 'This one changes sides', text: 'Rubbing only makes more places touch.' }] },
      { title: 'Opposites attract', text: 'No charge was made. It was only shared out unequally. Now the balloon is negative and the hair is positive, and the two pull on each other through the air, without touching.', view: 'balloon', set: { mode: 'balloon', rubs: 15, away: 14 }, ease: 0, hold: 12, memos: [{ at: 'tips', title: 'Positive tips', text: 'Hair is light, so even a weak pull lifts it.' }, { at: 'gapair', title: 'Only air here', text: 'The electric field reaches across.' }] },
      { title: 'Hairs that avoid each other', text: 'Take the balloon away. The hair does not fall flat. Each hair is positive, and equal charges push each other apart. So every hair moves as far from its neighbours as it can.', view: 'hair', set: { rubs: 20, away: 80 }, ease: 2, hold: 13, memos: [{ at: 'tips', title: 'Plus against plus', text: 'Each hair keeps its distance from the others.' }] },
      { title: 'Damp air spoils it', text: 'On a humid day the trick hardly works. A very thin film of water covers hair and balloon, and the charge creeps away along it. Dry winter air is best.', view: 'balloon', set: { damp: 80, away: 14 }, ease: 2, hold: 12, memos: [{ at: 'balloonnote', title: 'Almost no charge left', text: 'The water film has led it away.' }] },
      { title: 'The same force holds you together', text: 'This pull is not special to balloons. In every atom, electrons are held by the positive core in the same way. You rarely notice it, because plus and minus almost always balance. Rubbing upsets the balance by a tiny bit.', view: 'home', set: { mode: 'field', pair: 'opposite', gap: 32, test: 1 }, ease: 0, hold: 13, memos: [{ at: 'middle', title: 'The field between them', text: 'Lines run from plus to minus.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 18.1: Static Electricity and Charge: Conservation of Charge', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/18-1-static-electricity-and-charge-conservation-of-charge' },
      { title: 'The Mosaic of Surface Charge in Contact Electrification', by: 'H. T. Baytekin et al.', year: 2011, url: 'https://doi.org/10.1126/science.1201512' },
      { title: 'A Review of Contact Electrification at Diversified Interfaces and Related Applications on Triboelectric Nanogenerator', by: 'J. Hu, M. Iwamoto, X. Chen', year: 2023, url: 'https://doi.org/10.1007/s40820-023-01238-8' },
    ],
  },
  {
    slug: 'why-do-you-get-a-shock-from-a-door-handle',
    q: 'Why do you get a shock from a door handle?',
    path: ['electric-charge', 'lightning', 'circuits'],
    answer: 'Each step on a carpet moves a little charge between the carpet and your shoes. In dry air it stays on you and can reach several thousand volts. When your finger comes within a few millimetres of metal, the push is so strong that the air itself starts to conduct. The charge jumps across as a tiny spark.',
    steps: [
      { title: 'Collecting charge with your feet', text: 'Walk across a carpet in dry air. With each step, the sole touches the carpet and lifts off again. Each time some electrons change sides. Here they go to the person, and the carpet stays behind with too few.', view: 'walk', set: { mode: 'walk', damp: 25 }, ease: 0, hold: 12, memos: [{ at: 'soles', title: 'Touch and lift', text: 'With other shoes it can go the other way round.' }] },
      { title: 'Thousands of volts, and you feel nothing', text: 'The rubber soles do not let the charge back to the floor. So it spreads over the whole body. After a few steps the body can be at several thousand volts. You do not notice, because nothing flows.', hold: 12, memos: [{ at: 'body', title: 'Charge on the skin', text: 'The electrons keep apart from each other.' }] },
      { title: 'The handle feels you coming', text: 'Now you reach out. In metal, electrons can move freely. Your negative finger pushes them to the back of the handle, and its front becomes positive. Finger and handle now pull at the charge across the gap.', view: 'spark', set: { mode: 'spark', kv: 8, near: 6, key: false }, ease: 0, hold: 13, memos: [{ at: 'finger', title: 'Too many electrons', text: 'They crowd at the fingertip.' }, { at: 'face', title: 'Too few', text: 'The front of the handle has turned positive.' }] },
      { title: 'The air gives way', text: 'The closer you get, the stronger the field. At about 3,000 volts for each millimetre, it makes the few loose electrons in the air so fast that they knock out more and more others. For a moment the air conducts like a wire, and the charge jumps. This is lightning in miniature, with a tiny crack of thunder.', act: 'reach', hold: 13, memos: [{ at: 'arc', title: 'Spark', text: 'Jumps when the gap is about 2 millimetres.' }] },
      { title: 'Why it stings but does not harm', text: 'High voltage sounds dangerous. But there is very little charge, and it is gone in less than a millionth of a second. The energy is about that of a coin that drops by five centimetres. A wall socket is different: its current does not stop.', set: { kv: 8, near: 2.5 }, hold: 14, memos: [{ at: 'finger', title: 'One tiny point', text: 'It hurts because all of it enters here.' }] },
      { title: 'Let a key take the spark', text: 'Hold a key and touch the handle with its tip. The spark now jumps to the metal. The charge still leaves your body, but it spreads over the skin that holds the key, and you feel almost nothing.', set: { key: true, near: 6 }, act: 'reach', ease: 0, hold: 13, memos: [{ at: 'keytip', title: 'The spark hits the key', text: 'Damp air or bare feet also help.' }] },
    ],
    sources: [
      { title: 'Electrostatics comfort in buildings and offices: Some experiences and basic rules', by: 'P. Llovera-Segovia et al.', year: 2021, url: 'https://doi.org/10.1016/j.elstat.2021.103650' },
      { title: 'Modelling the electrostatic potential and capacitances of a human walking', by: 'P. Llovera-Segovia et al.', year: 2025, url: 'https://doi.org/10.1016/j.elstat.2025.104195' },
      { title: 'University Physics Volume 2, section 5.2: Conductors, Insulators, and Charging by Induction', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/5-2-conductors-insulators-and-charging-by-induction' },
    ],
  },
];
