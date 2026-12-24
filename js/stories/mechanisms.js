export default [
  {
    slug: 'how-does-a-lock-know-its-key',
    q: 'How does a lock know its key?',
    path: ['mechanisms', 'springs', 'encryption'],
    answer: 'It measures it. In the lock stand several pins, each cut into two pieces. Springs press them down, and they block the round part that has to turn. The teeth of the right key lift every pin exactly so far that its cut lies at the edge of the turning part. Then nothing is in the way.',
    steps: [
      { title: 'A lock without a key', text: 'We look into a lock from the side. The round plug in the middle should turn, but five pins hold it. Each pin has two pieces, red below and blue above. Small springs press them down. So the blue pieces stick across the edge of the plug, partly in it and partly in the housing.', view: 'lock', set: { mode: 'lock', key: 'none', pins: 5 }, hold: 15, memos: [{ at: 'upper', title: 'In the way', text: 'As long as a blue pin sticks in the plug, it cannot turn.' }] },
      { title: 'The right key', text: 'Now the key is pushed in. The pins ride up and down over its teeth. When it is all the way in, each red pin stands in its own notch. The red pins are of different length, and the notches make up for exactly that.', view: 'pins', set: { key: 'right', inside: 100 }, ease: 7, hold: 15, memos: [{ at: 'gap', title: 'All cuts in one line', text: 'The gap between red and blue lies at the edge of the plug.' }] },
      { title: 'It turns', text: 'All five gaps now lie on the edge of the plug. The blue pins stay above, the red ones go along with the plug, and nothing jams. The plug turns and moves the bolt.', view: 'lock', act: 'turn', hold: 13, memos: [{ at: 'plug', title: 'Free', text: 'Turning back brings the pins together again.' }] },
      { title: 'A foreign key', text: 'This key fits into the slot, but its notches have other depths. Some pins stand too high, others too low. One single wrong pin is enough to stop the plug. So the lock compares five numbers at once.', view: 'pins', set: { key: 'wrong', inside: 100 }, act: 'turn', hold: 15, memos: [{ at: 'gap', title: 'Not in line', text: 'Too high or too low, both block.' }] },
      { title: 'How many keys?', text: 'If each notch can have eight depths, five pins allow 8 times 8 times 8 times 8 times 8 keys: 32,768. With every further pin there are eight times as many. In reality fewer are used, because very similar keys are left out.', view: 'lock', set: { key: 'right', pins: 6 }, hold: 14, memos: [{ at: 'lower', title: 'Six pins', text: 'Now there are 262,144 possible keys.' }] },
    ],
    sources: [
      { title: 'Linus Yale: Cylinder Lock', by: 'Lemelson-MIT Program', url: 'https://lemelson.mit.edu/resources/linus-yale' },
      { title: 'Yale & the Modern Pin-Tumbler Lock', by: 'Abetta Locksmiths', url: 'https://abetta.com.au/history-of-yale-pin-tumbler-lock/' },
    ],
  },
  {
    slug: 'why-does-a-bicycle-need-gears',
    q: 'Why does a bicycle need gears?',
    path: ['mechanisms', 'muscles', 'levers'],
    answer: 'Because legs work well only at a certain pace, about 60 to 100 turns a minute. But the road wants very different speeds. Gears translate between the two. Uphill a small gear moves you only a little for each turn, but it needs little force. On the flat a large gear lets you go fast without spinning like mad.',
    steps: [
      { title: 'Forty teeth and twenty', text: 'The big toothed wheel turns with the pedals, the small one with the back wheel. The chain passes on tooth for tooth. When the big one with 40 teeth has gone round once, the small one with 20 has gone round twice. The bicycle has rolled 4.2 metres.', view: 'chain', set: { mode: 'gears', cog: 20, slope: 0, power: 100 }, hold: 15, memos: [{ at: 'links', title: 'Tooth for tooth', text: 'Count the red dot’s turns against the crank’s.' }] },
      { title: 'On the flat', text: 'With 100 watts, a leisurely pace, you ride at about 22 kilometres an hour. Your legs turn 88 times a minute. That feels easy. In the chart the dot lies in the green band where most people like to pedal.', view: 'gears', hold: 13, memos: [{ at: 'rider', title: 'Comfortable', text: 'The feet push with less than 7 kilograms on average.' }] },
      { title: 'The hill comes', text: 'The road now climbs by 8 metres in 100. With the same 100 watts you manage only 5 kilometres an hour. In the same gear your legs would crawl round 20 times a minute and would have to push four times as hard. Hardly anyone can keep that up.', view: 'gears', set: { slope: 8 }, ease: 4, hold: 15, memos: [{ at: 'rider', title: 'Heavy going', text: 'Almost 29 kilograms on average, turn after turn.' }] },
      { title: 'A smaller gear', text: 'The chain moves to a back wheel with 40 teeth. Now one turn of the pedals rolls you only 2.1 metres. For that the push is halved. You are not faster than before: the power is the same, only force and way are shared out differently. At 40 turns it is still slow work.', view: 'chain', set: { cog: 40 }, ease: 2, hold: 15, memos: [{ at: 'back', title: 'As big as the front', text: 'One turn of the pedals, one turn of the wheel.' }] },
      { title: 'Nothing for nothing', text: 'A gear gives no extra power. It works like a long lever: half the force, twice the way. What it does is to let your muscles work at the pace that suits them. That is why cars with engines have gears as well, and many electric cars need only one.', view: 'gears', set: { slope: 0, cog: 14, power: 200 }, ease: 3, hold: 15, memos: [{ at: 'rider', title: 'Fast on the flat', text: 'Double the power, about 29 kilometres an hour.' }] },
    ],
    sources: [
      { title: 'Freely Chosen Cadence is Increased during Repeated Bouts of Submaximal Ergometer Pedalling', by: 'A. Schmidt et al.', year: 2022, url: 'https://doi.org/10.70252/PQEW7182' },
      { title: 'Understanding optimal cadence dynamics: a systematic analysis of the power-velocity relationship in track cyclists', by: 'A. K. Dunst et al.', year: 2024, url: 'https://doi.org/10.3389/fphys.2024.1343601' },
    ],
  },
  {
    slug: 'how-does-a-sewing-machine-make-a-stitch',
    q: 'How does a sewing machine make a stitch without reaching round the cloth?',
    path: ['mechanisms', 'friction', 'circular-motion'],
    answer: 'It uses two threads. The needle pushes a loop of the upper thread through the cloth. Below, a turning hook catches this loop and leads it once right round the bobbin with the lower thread. When the upper thread is pulled tight, the two threads are locked together in the cloth.',
    steps: [
      { title: 'Through the cloth', text: 'By hand you push the needle through and pull it out on the other side. A machine cannot do that. Its needle has the eye near the point. So it carries the red thread down through the cloth, and the machine never has to let go of it.', view: 'sew', set: { mode: 'sew', stitch: 40, pull: 50 }, ease: 3, hold: 14, memos: [{ at: 'needle', title: 'Eye at the point', text: 'That was the decisive idea.' }] },
      { title: 'A small loop', text: 'The needle rises a little again. The cloth holds the thread back, so it bulges out beside the needle and forms a small loop. At this very moment the point of the hook comes by and slips into it.', view: 'hook', set: { stitch: 51 }, ease: 3, hold: 14, memos: [{ at: 'loop', title: 'Now!', text: 'Hook and needle must meet to a fraction of a millimetre.' }] },
      { title: 'Round the bobbin', text: 'The hook turns on and widens the loop. One half of it passes in front of the bobbin, the other half behind. The bobbin with the green thread lies loose in its case, held by nothing that would stop the loop. So the red thread gets right round the whole supply of green.', view: 'hook', set: { stitch: 68 }, ease: 5, hold: 16, memos: [{ at: 'loop', title: 'Front and back', text: 'The bobbin goes through the loop, not the loop through the cloth.' }] },
      { title: 'Pull tight', text: 'The loop slips off the hook. Above, a lever pulls the red thread up, and the loop closes. It takes the green thread along into the cloth. There the two are hooked into each other. The cloth moves on by one stitch.', view: 'sew', set: { stitch: 100 }, ease: 4, hold: 15, memos: [{ at: 'knot', title: 'Locked', text: 'Neither thread can be pulled out by itself.' }] },
      { title: 'A whole seam', text: 'Now many stitches in a row, still far slower than real. Household machines make several hundred a minute. If the upper thread is pulled too weakly, the crossing slides to the underside. If it is pulled too hard, it comes up to the top.', view: 'sew', act: 'seam', hold: 16, memos: [{ at: 'cloth', title: 'On it goes', text: 'Red is seen above, green below.' }] },
    ],
    sources: [
      { title: '1846: Elias Howe Jr.’s Sewing Machine Patent Model', by: 'Smithsonian, National Museum of American History', url: 'https://www.si.edu/object/1846-elias-howe-jrs-sewing-machine-patent-model%3Anmah_630930' },
      { title: '1851: Allen B. Wilson’s Patent Model of a Sewing Machine', by: 'Smithsonian, National Museum of American History', url: 'https://www.si.edu/object/1851-allen-b-wilsons-patent-model-sewing-machine%3Anmah_1071027' },
    ],
  },
];
