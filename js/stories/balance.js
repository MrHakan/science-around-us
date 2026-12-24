export default [
  {
    slug: 'why-does-reading-in-a-car-or-ship-make-you-sick',
    q: 'Why does reading in a car or on a ship make you sick?',
    path: ['balance', 'sea-waves', 'hearing'],
    answer: 'Your inner ear feels every push of the car or the ship. Your eyes see a book and a seat that move along with you, and report that nothing moves. The brain gets two reports that do not fit together. If this goes on, above all with slow swaying, many people feel sick. A look at the horizon makes the reports agree.',
    steps: [
      { title: 'A calm sea', text: 'A passenger sits below deck and reads. The ship lies still, and so does the horizon in the round window. The model on the right is a tiny pad from the inner ear, enormously enlarged. Ear and eyes report the same: nothing moves.', view: 'ride', set: { mode: 'ride', push: 0, wave: 6, gaze: 'book' }, hold: 14, memos: [{ at: 'reader', title: 'All at rest', text: 'The book, the table and the reader.' }] },
      { title: 'The ear feels the swell', text: 'Now a swell lifts and lowers the ship once in six seconds. On the pad lie heavy grains of chalk. When the ship pushes the head up, they lag behind and drag the fine hairs down. Nerve cells report every push, even with closed eyes.', view: 'pad', set: { push: 1 }, ease: 2, hold: 15, memos: [{ at: 'chalk', title: 'Chalk on hairs', text: 'A crystal in the ear is far smaller than a grain of sand.' }] },
      { title: 'The eyes see none of it', text: 'The reader looks at the book. Book, table and wall go up and down together with the eyes, so nothing in the picture changes. The green arrow of the ear swings, the orange arrow of the eyes stays at zero. This contradiction is what makes people sick.', view: 'home', hold: 15, memos: [{ at: 'signs', title: 'Two reports', text: 'One says: we move. The other says: we do not.' }] },
      { title: 'Slow is worse than fast', text: 'Now the pushes are just as strong, but there is one every second, as in a shaking bus. Hardly anyone gets sick from that. The curve below shows it: worst are movements that take about six seconds to come back.', view: 'home', set: { wave: 1 }, ease: 3, hold: 15, memos: [{ at: 'reader', title: 'Shaken, not sick', text: 'Walking shakes you too, about twice a second.' }] },
      { title: 'Look at the horizon', text: 'The slow swell is back, but the reader has looked up. The horizon does not take part in the movement, so it slides up and down behind the window. Now the eyes report the same push as the ear, and most people feel better.', view: 'cabin', set: { wave: 6, gaze: 'window' }, ease: 2, hold: 15, memos: [{ at: 'outside', title: 'Something that stays put', text: 'In a car, look at the road far ahead.' }] },
      { title: 'And in the car?', text: 'There it is the bends and the braking that push you, sideways and forwards. Drivers are rarely sick, because they know what comes next. People whose balance organs do not work do not get seasick. Why the body answers with nausea, of all things, is still debated.', view: 'home', set: { gaze: 'book' }, hold: 15, memos: [{ at: 'signs', title: 'In a car or on a screen', text: 'A film from a moving car can do the reverse: the eyes move, the ear does not.' }] },
    ],
    sources: [
      { title: 'Motion sickness: an overview', by: 'A. K. C. Leung, K. L. Hon', year: 2019, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7048153/' },
      { title: 'Moving in a Moving World: A Review on Vestibular Motion Sickness', by: 'G. Bertolini, D. Straumann', year: 2016, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4753518/' },
      { title: 'The Otolith Organs: The Utricle and Sacculus (Neuroscience, 2nd edition)', by: 'D. Purves et al.', year: 2001, url: 'https://www.ncbi.nlm.nih.gov/books/NBK10792/' },
    ],
  },
  {
    slug: 'why-can-you-read-while-shaking-your-head',
    q: 'Why can you read while shaking your head, but not a shaking page?',
    path: ['balance', 'vision', 'neurons'],
    answer: 'When your head turns, a ring of fluid in the ear notices it and turns the eyes the other way within about a hundredth of a second. The word stays in place on the back of the eye. When the page moves, the eyes must first see the movement and then follow. That takes ten times as long, and the word smears.',
    steps: [
      { title: 'Shake your head', text: 'This head is sawn open at the height of the eyes. It turns ten degrees to each side, twice a second, while a page stands still in front of it. The board shows what the eye sees: the word stays sharp.', view: 'head', set: { mode: 'head', moves: 'head', rate: 2, swing: 10, organ: true }, hold: 14, memos: [{ at: 'word', title: 'Try it now', text: 'Shake your head and go on reading.' }] },
      { title: 'The eyes turn the other way', text: 'Look at the pupils. When the head turns left, the eyes turn right by nearly the same angle. So the two orange lines of sight always end on the word, whatever the head does.', view: 'section', speed: 0.4, hold: 14, memos: [{ at: 'eyeball', title: 'Against the head', text: 'Watch the pupils of somebody who looks at you and shakes the head.' }] },
      { title: 'A wire from ear to eye', text: 'The order does not come from what you see. In each ear a ring of fluid bends a flap as soon as the head turns. Only a few nerve cells lie between this flap and the muscles of the eye. The whole way takes less than a hundredth of a second.', view: 'section', speed: 0.4, hold: 15, memos: [{ at: 'ring', title: 'The sensor', text: 'It measures the turn of the head directly.' }, { at: 'nerve', title: 'The short wire', text: 'It crosses the brain stem, without your thinking.' }] },
      { title: 'Now shake the page', text: 'The head is still and the page swings, by the same angle and just as fast. No ear can feel that. The eyes have to see first that the word is slipping away, and only then can they follow. They always come too late.', view: 'head', set: { moves: 'page' }, ease: 1, hold: 15, memos: [{ at: 'word', title: 'Smeared', text: 'Seeing takes about a tenth of a second.' }] },
      { title: 'Slowly it works', text: 'If the page swings only once in five seconds, the eyes keep up without trouble. That is how you follow a bird or a ball. The brain even guesses where the thing will be next.', view: 'head', set: { rate: 0.2 }, ease: 3, hold: 13, memos: [{ at: 'page', title: 'A slow swing', text: 'The slip is far below the limit for clear sight.' }] },
      { title: 'Without the ear', text: 'Some people lose their balance organs, for example through a medicine or an illness. Then the eyes have only what they see to go by. When such a person shakes the head or walks, the world jumps and signs become unreadable.', view: 'head', set: { moves: 'head', rate: 2, organ: false }, ease: 1.6, hold: 14, memos: [{ at: 'ring', title: 'Silent', text: 'The flap no longer reports anything.' }] },
    ],
    sources: [
      { title: 'Vestibulo-Ocular Responses and Dynamic Visual Acuity During Horizontal Rotation and Translation', by: 'C. Ramaioli et al.', year: 2019, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6467074/' },
      { title: 'Cerebellar Motor Learning: When Is Cortical Plasticity Not Enough?', by: 'J. Porrill, P. Dean', year: 2007, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2041974/' },
      { title: 'Gain Control in Predictive Smooth Pursuit Eye Movements: Evidence for an Acceleration-Based Predictive Mechanism', by: 'L. Brostek et al.', year: 2017, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5446489/' },
    ],
  },
  {
    slug: 'how-do-you-stand-on-one-leg-with-closed-eyes',
    q: 'How do you stand on one leg with your eyes closed?',
    path: ['balance', 'muscles', 'homeostasis'],
    answer: 'You never stand still. You keep falling a little, and your foot keeps pushing you back. To do that in time, the brain must know where your body is. It asks the eyes, the balance organs and the ankle and sole. Without the eyes the report gets shakier. Young adults then last about nine seconds on average.',
    steps: [
      { title: 'Standing means falling', text: 'A person on one leg looks calm, but the blue mark in the middle of the body wanders all the time. On the enlarged sole you see the same mark, and below it in red the spot where the foot presses.', view: 'stand', set: { mode: 'stand', eyes: true, foam: false, finger: false, organ: true }, act: 'stand', hold: 14, memos: [{ at: 'middle', title: 'Never at rest', text: 'The lean is drawn three times too large.' }] },
      { title: 'The foot chases the body', text: 'If the body drifts to one side, the foot must press even further out on that side. Only then is the body pushed back. So the red dot always has to overtake the blue one. But it cannot go past the edge of the foot.', view: 'foot', hold: 14, memos: [{ at: 'sole', title: 'Seven centimetres', text: 'That is about all the room there is from edge to edge.' }] },
      { title: 'Close your eyes', text: 'Now the eyes are shut. The brain still has the ear, the ankle and the skin of the sole, but its picture is less exact. The foot corrects too much or too late, the swings grow, and soon the other foot has to come down.', view: 'stand', set: { eyes: false }, act: 'stand', hold: 18, memos: [{ at: 'middle', title: 'About nine seconds', text: 'That was the average for people under 40 in a study.' }] },
      { title: 'Take away the floor', text: 'A soft mat gives way under the foot. The ankle still bends, but that no longer says how the body leans. With closed eyes only the ear is left, and after about three seconds it is over. Doctors use such mats to test the ear.', view: 'stand', set: { foam: true }, act: 'stand', hold: 16, memos: [{ at: 'mat', title: 'A floor that lies', text: 'Foot and ankle report nonsense.' }] },
      { title: 'One fingertip is enough', text: 'Back on firm ground, eyes still closed, but now one fingertip touches the wall. It presses far too lightly to hold anybody. It only feels which way the body is moving. That is news, and it is worth nearly as much as open eyes.', view: 'stand', set: { foam: false, finger: true }, act: 'stand', hold: 16, memos: [{ at: 'wall', title: 'Not a support', text: 'It presses with about 40 grams, less than the weight of an egg.' }] },
      { title: 'It changes with age', text: 'In the same study people in their seventies managed about two seconds with closed eyes. Senses and muscles both get weaker with the years. Practice can bring back some of it. Do it beside something you can hold on to.', view: 'stand', set: { finger: false }, act: 'stand', hold: 14, memos: [{ at: 'middle', title: 'Three senses', text: 'If one gets weaker, the others count for more.' }] },
    ],
    sources: [
      { title: 'Normative values for the unipedal stance test with eyes open and closed', by: 'B. A. Springer et al.', year: 2007, url: 'https://geriatrictoolkit.missouri.edu/balance/Normative_Values_for_the_Unipedal_Stance_Test_Springer-JGPT.pdf' },
      { title: 'The Importance of Being in Touch', by: 'J. R. Lackner', year: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8160084/' },
      { title: 'Sensorimotor integration in human postural control', by: 'R. J. Peterka', year: 2002, url: 'https://doi.org/10.1152/jn.2002.88.3.1097' },
    ],
  },
];
