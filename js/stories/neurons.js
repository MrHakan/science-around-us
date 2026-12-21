export default [
  {
    slug: 'why-do-you-pull-back-before-it-hurts',
    q: 'Why do you pull your hand back before it hurts?',
    path: ['neurons', 'muscles'],
    answer: 'Because the order to pull back does not come from your brain. The warning from your hand reaches the spinal cord in under a tenth of a second, and a short connection there sends the order straight back to your arm. The message to your brain takes longer to become a feeling of pain.',
    steps: [
      { title: 'A hand on a hot pan', text: 'The skin of your hand holds nerve endings that react to heat above about 45 degrees. The moment you touch the pan, they fire. Everything here runs about thirty times slower than in life.', view: 'pan', set: { mode: 'reflex', short: true }, act: 'touch', hold: 3, memos: [{ at: 'palm', title: 'Alarm', text: 'Nerve endings in the skin fire when it gets too hot.' }] },
      { title: 'Up the arm', text: 'The warning runs along a nerve fibre at about 15 metres a second, faster than a sprinter. After less than a tenth of a second it reaches the spinal cord in your neck.', view: 'cord', act: 'touch', hold: 2.4, memos: [{ at: 'cord', title: 'The spinal cord', text: 'Here the message splits: one part to the arm, one to the brain.' }] },
      { title: 'The shortcut', text: 'In the cord, one or a few small nerve cells link the warning to the nerve that drives your arm muscle. The order goes out while the other half of the message is still climbing to your brain.', view: 'reflex', act: 'touch', hold: 4.3, memos: [{ at: 'muscle', title: 'Pull!', text: 'The muscle tightens about a tenth of a second after the touch.' }] },
      { title: 'Now it hurts', text: 'The hand is already away. Only after about a third of a second has your brain turned the message into a feeling: a sharp sting. You notice the movement and the pain almost together.', view: 'cord', act: 'touch', hold: 9, memos: [{ at: 'brain', title: 'Ouch', text: 'Working out what hurts, and where, takes the brain extra time.' }] },
      { title: 'And then the slow ache', text: 'A second set of fibres is much thinner and has no fatty sleeve. It carries signals at walking pace. That is why a dull, burning ache arrives a second or so after the sting.', view: 'reflex', act: 'touch', hold: 13, memos: [{ at: 'slow', title: 'The slow messengers', text: 'About one metre a second: more than a second from hand to brain.' }] },
      { title: 'What if the brain had to decide?', text: 'Switch the shortcut off and the arm must wait for the brain. The hand stays on the pan about three times as long, and the burn goes deeper. The brain can still step in, though: you can hold on to a hot cup if you must.', view: 'pan', set: { short: false }, act: 'touch', hold: 7.5, memos: [{ at: 'palm', title: 'Still on the pan', text: 'Every tenth of a second lets more heat into the skin.' }] },
    ],
    sources: [
      { title: 'The lower limb flexion reflex in humans', by: 'G. Sandrini et al.', year: 2005, url: 'https://doi.org/10.1016/j.pneurobio.2005.11.003' },
      { title: 'Investigations into an overlooked early component of painful nociceptive withdrawal reflex responses in humans', by: 'O. Thorell et al.', year: 2023, url: 'https://doi.org/10.3389/fpain.2022.1112614' },
      { title: 'Cortical representation of first and second pain sensation in humans', by: 'M. Ploner et al.', year: 2002, url: 'https://doi.org/10.1073/pnas.182272899' },
      { title: 'Anatomy and Physiology 2e, section 14.3: Motor Responses', by: 'OpenStax', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/14-3-motor-responses' },
    ],
  },
  {
    slug: 'why-does-your-foot-fall-asleep',
    q: 'Why does your foot “fall asleep”?',
    path: ['neurons', 'circulation'],
    answer: 'Because you squeezed a nerve. Pressure on the nerve and on the tiny vessels that feed it stops its signals, so your foot goes numb. When you stand up, the nerve recovers, but for a few minutes it fires on its own. Your brain feels that as pins and needles.',
    steps: [
      { title: 'A busy line', text: 'Your foot reports to your brain all the time: floor, sock, cold, warm. The reports travel as short electrical pulses along a nerve in your leg, a cable made of thousands of living fibres.', view: 'foot', set: { mode: 'foot', sit: false }, act: 'stand', hold: 7, memos: [{ at: 'toes', title: 'Start', text: 'Touch, pressure and temperature all begin here.' }, { at: 'nerve', title: 'The nerve', text: 'Each fibre needs oxygen from tiny blood vessels.' }] },
      { title: 'You sit on your leg', text: 'Now one leg presses on the other. The nerve is pinched, and so are the small vessels that supply it. For the first ten or fifteen minutes you notice little, because the fibres live on their reserves.', view: 'squeeze', set: { sit: true }, hold: 6, memos: [{ at: 'numb', title: 'Pinched', text: 'Hardly any fresh blood gets into this stretch.' }] },
      { title: 'The foot goes numb', text: 'Pumps in each fibre must keep it charged like a small battery. Without oxygen they slow down, and pulses die at the pinched spot. The foot itself is fine. Its messages just do not arrive.', view: 'foot', hold: 15, memos: [{ at: 'numb', title: 'End of the line', text: 'Signals from the foot stop here.' }] },
      { title: 'Stand up: pins and needles', text: 'Blood returns and the pumps start again, but the balance of charged particles is still upset. The recovering stretch is jumpy and fires on its own, without any touch at all.', view: 'squeeze', act: 'stand', hold: 5, memos: [{ at: 'spark', title: 'False alarms', text: 'Red pulses start here, in the leg, not in the foot.' }] },
      { title: 'Your brain is fooled', text: 'A brain only knows which fibre a pulse came along. It has always meant the foot, so you feel prickling in your toes. Within a few minutes everything settles, and no harm is done.', view: 'foot', set: { sit: false }, hold: 3, memos: [{ at: 'toes', title: 'Felt here', text: 'The tingling seems to come from the toes, yet it starts higher up.' }] },
    ],
    sources: [
      { title: 'Mechanisms of paresthesias arising from healthy axons', by: 'I. Mogyoros, H. Bostock, D. Burke', year: 2000, url: 'https://doi.org/10.1002/(SICI)1097-4598(200003)23:3%3C310::AID-MUS2%3E3.0.CO;2-A' },
      { title: 'Changes in human sensory axonal excitability induced by focal nerve compression', by: 'S. E. Han et al.', year: 2010, url: 'https://doi.org/10.1113/jphysiol.2010.188169' },
      { title: 'Changes in excitability and accommodation of human motor axons following brief periods of ischaemia', by: 'H. Bostock et al.', year: 1991, url: 'https://doi.org/10.1113/jphysiol.1991.sp018765' },
    ],
  },
];
