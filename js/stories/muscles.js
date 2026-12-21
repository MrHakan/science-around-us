export default [
  {
    slug: 'how-do-muscles-pull',
    q: 'How do muscles pull?',
    path: ['muscles', 'neurons', 'cell-energy'],
    answer: 'With millions of tiny heads. Inside each muscle fibre, thick strands carry small heads that grip thin strands beside them, swing, let go and grip again. The strands slide past each other and the muscle gets shorter. A nerve gives the start signal, and every swing costs a little fuel.',
    steps: [
      { title: 'It only works one way', text: 'When you bend your arm, the biceps gets shorter and thicker and pulls the forearm up. It cannot push it down again. To straighten the arm, the triceps on the other side has to pull.', view: 'home', set: { mode: 'arm', load: 5, back: true, bend: 100 }, ease: 4, hold: 11, memos: [{ at: 'biceps', title: 'Shorter and thicker', text: 'This muscle pulls the forearm up.' }, { at: 'triceps', title: 'Its partner', text: 'Now stretched. It pulls when the arm goes straight.' }] },
      { title: 'A muscle pulls hard', text: 'The biceps grabs the forearm close to the elbow, while the weight sits far out in your hand. So it must pull many times harder than the weight. In return, a small tug moves your hand a long way.', view: 'elbow', set: { bend: 15 }, ease: 3, hold: 11, memos: [{ at: 'elbow', title: 'Close to the joint', text: 'Four centimetres from the elbow, against thirty for the weight.' }] },
      { title: 'Look inside a fibre', text: 'This is a tiny piece of one muscle cell, about eight thousandths of a millimetre long. Violet strands and orange strands lie side by side. Nothing pulls yet. The muscle is soft.', view: 'fibre', set: { mode: 'fibre', signal: false, fuel: true }, hold: 9, memos: [{ at: 'heads', title: 'Small heads', text: 'They stick out from the thick violet strands.' }, { at: 'thin', title: 'Thin strands', text: 'They are anchored to the green walls.' }] },
      { title: 'The nerve says go', text: 'A pulse runs down the nerve, and stores around the strands spill out calcium. That uncovers the grip points on the orange strands. Heads that hold on turn red here.', view: 'fibre', set: { signal: true }, hold: 9, memos: [{ at: 'calcium', title: 'Calcium', text: 'The yellow dots are the start signal inside the cell.' }, { at: 'end', title: 'Getting shorter', text: 'The green walls move closer together.' }] },
      { title: 'Grip, swing, let go', text: 'Watch one head. It grips, swings towards the middle, lets go, and grips again further along. They do not move in step, so some are always holding on. That is why the pull is smooth.', view: 'head', set: { signal: true }, hold: 12, memos: [{ at: 'heads', title: 'One tiny pull', text: 'Each swing moves the strand by about a hundred-thousandth of a millimetre.' }] },
      { title: 'It takes fuel to let go', text: 'Every swing uses up one small molecule of fuel, and a head needs a fresh one to release its grip. With no fuel the strands lock together. That is why a dead body turns stiff.', view: 'head', set: { fuel: false }, hold: 11, memos: [{ at: 'heads', title: 'Locked', text: 'No fuel, so this head cannot let go.' }] },
    ],
    sources: [
      { title: 'Muscle Contraction', by: 'H. L. Sweeney, D. W. Hammers', year: 2018, url: 'https://doi.org/10.1101/cshperspect.a023200' },
      { title: 'Fifty years of muscle and the sliding filament hypothesis', by: 'H. E. Huxley', year: 2004, url: 'https://doi.org/10.1111/j.1432-1033.2004.04044.x' },
      { title: 'Single myosin molecule mechanics: piconewton forces and nanometre steps', by: 'J. T. Finer, R. M. Simmons, J. A. Spudich', year: 1994, url: 'https://doi.org/10.1038/368113a0' },
    ],
  },
  {
    slug: 'why-do-muscles-get-sore',
    q: 'Why are you sore two days after exercise?',
    path: ['muscles', 'immunity', 'cell-division'],
    answer: 'Because of repair work, not acid. Hard or unusual exercise tears some of the tiny pulling units inside your muscle fibres. Over the next days clean-up cells arrive, the muscle swells a little, and its nerve endings become touchy. The ache peaks after one to three days and then fades.',
    steps: [
      { title: 'Right after the walk', text: 'You have just come down a long, steep path. Your thigh muscles worked as brakes: they pulled while they were being stretched. In a few places the neat stripes inside the fibres have torn.', view: 'tear', set: { mode: 'sore', kind: 'down', before: false, day: 0 }, hold: 11, memos: [{ at: 'tear', title: 'A tiny tear', text: 'The stripes are out of line here. You hardly feel it yet.' }] },
      { title: 'It is not the acid', text: 'Hard exercise fills muscles with lactate, often called lactic acid. The yellow dots show it. But blood clears it away within an hour or two, long before the soreness begins.', view: 'sore', set: { day: 0.3 }, ease: 4, hold: 11, memos: [{ at: 'fibre', title: 'Already clear', text: 'After a few hours the lactate is gone.' }] },
      { title: 'The clean-up crew arrives', text: 'White blood cells leave the blood and gather at the torn places. They clear away broken pieces and call for repair. Fluid comes with them, so the muscle swells a little and feels stiff.', view: 'tear', set: { day: 1.4 }, ease: 4, hold: 12, memos: [{ at: 'guard', title: 'Clean-up cell', text: 'It came out of the blood vessel to remove the damage.' }] },
      { title: 'Day two: it hurts', text: 'The substances released during the clean-up make nerve endings more sensitive. Now an ordinary step or a light touch is enough to set them off. That is why sitting still is fine and stairs are not.', view: 'sore', set: { day: 2 }, ease: 2, hold: 12, memos: [{ at: 'ending', title: 'A touchy nerve ending', text: 'The same small stretch now counts as pain.' }] },
      { title: 'Mended', text: 'After a few days new building material goes in, and within a week the ache is gone. Light movement or a massage may ease it for a while, but nothing makes it vanish at once.', view: 'tear', set: { day: 5.5 }, ease: 4, hold: 12, memos: [{ at: 'mended', title: 'Repair', text: 'Cells beside the fibre help to rebuild it.' }] },
      { title: 'Next time hurts less', text: 'Do the same walk again within a few weeks, and there is far less damage. The muscle has adapted. So start a new sport gently and let it grow. Very strong pain, big swelling or dark urine is something else and needs a doctor.', view: 'sore', set: { before: true, day: 2 }, ease: 2, hold: 13, memos: [{ at: 'tear', title: 'Fewer tears', text: 'Same exercise, same day two, much less harm.' }] },
    ],
    sources: [
      { title: 'Delayed onset muscle soreness: Involvement of neurotrophic factors', by: 'K. Mizumura, T. Taguchi', year: 2016, url: 'https://doi.org/10.1007/s12576-015-0397-0' },
      { title: 'Muscle damage and inflammation during recovery from exercise', by: 'J. M. Peake et al.', year: 2017, url: 'https://doi.org/10.1152/japplphysiol.00971.2016' },
      { title: 'Is Lactic Acid Related to Delayed-Onset Muscle Soreness?', by: 'J. A. Schwane et al.', year: 1983, url: 'https://doi.org/10.1080/00913847.1983.11708485' },
      { title: 'Mechanisms and Mediators of the Skeletal Muscle Repeated Bout Effect', by: 'R. D. Hyldahl, T. C. Chen, K. Nosaka', year: 2017, url: 'https://doi.org/10.1249/JES.0000000000000095' },
    ],
  },
];
