export default [
  {
    slug: 'why-cant-we-forecast-next-months-weather',
    q: 'Why can’t we forecast the weather a month ahead?',
    path: ['chaos', 'water-cycle', 'storms'],
    answer: 'Because the air is chaotic. No measurement is perfect, and in the air every small error grows, again and again. After about ten days the forecast is hardly better than a guess. Better instruments win us a few days more, but not a month.',
    steps: [
      { title: 'Twins that fall out', text: 'Two pendulums start almost alike. One hangs higher by the width of a hair. For some seconds they swing like one. Then they go completely different ways. No luck is involved: both follow the same exact rules.', view: 'home', set: { mode: 'pendulum', high: 120, gap: '0.01' }, act: 'go', speed: 1, hold: 12, memos: [{ at: 'blue', title: 'The first twin', text: 'It started just a hair’s width away from the other.' }, { at: 'orange', title: 'The second twin', text: 'The tiny difference has become as large as the swing itself.' }] },
      { title: 'Now with the weather', text: 'On the left is the real weather of a small model Earth. On the right is the forecast. It uses the same rules, but it starts from measurements that are wrong by one per cent. In the first days you see no difference.', view: 'weather', set: { mode: 'weather', error: '0.01', eight: false }, speed: 0.27, hold: 11, memos: [{ at: 'forecast', title: 'The forecast', text: 'Clouds and rain are where they really are.' }] },
      { title: 'The error keeps growing', text: 'In this model a small error doubles about every two days. Two becomes four, four becomes eight. During the second week whole rain areas are in the wrong place. After three weeks the forecast has nothing to do with the real weather.', speed: 1.15, hold: 11, memos: [{ at: 'wrong', title: 'Red means wrong', text: 'Here the forecast shows other weather than there really is.' }] },
      { title: 'Ten times better measurements', text: 'So we measure ten times more exactly. That helps, but it buys only one more week here. For the real air, experts have worked out about five days at most. Today’s forecasts are useful for around ten days.', set: { error: '0.001' }, speed: 1.3, hold: 12, memos: [{ at: 'wrong', title: 'Later, but not never', text: 'The same thing happens, only some days later.' }] },
      { title: 'Ask many times', text: 'Forecasters know this. They start the computer many times, each time with slightly different numbers. While all the answers agree, they can be trusted. When they go different ways, nobody knows. From this comes “60 per cent chance of rain”.', set: { error: '0.01', eight: true }, speed: 0.85, hold: 12, memos: [{ at: 'forecast', title: 'Eight answers', text: 'At first they are alike, then each has its own weather.' }] },
      { title: 'What can be known', text: 'Not everything is chaotic. If the twins start low, they stay together, and we could calculate them far ahead. Tides and eclipses are like this. And next July will be warmer than January, even if nobody can say on which day it will rain.', view: 'near', set: { mode: 'pendulum', high: 20, gap: '0.01' }, speed: 1, hold: 12, memos: [{ at: 'blue', title: 'Still together', text: 'Here the small difference stays small.' }] },
    ],
    sources: [
      { title: 'What Is the Predictability Limit of Midlatitude Weather?', by: 'F. Zhang, Y. Q. Sun, L. Magnusson, R. Buizza, S.-J. Lin, J.-H. Chen, K. Emanuel', year: 2019, url: 'https://doi.org/10.1175/jas-d-18-0269.1' },
      { title: 'Optimal Sites for Supplementary Weather Observations: Simulation with a Small Model', by: 'E. N. Lorenz, K. A. Emanuel', year: 1998, url: 'https://doi.org/10.1175/1520-0469(1998)055%3C0399:OSFSWO%3E2.0.CO;2' },
      { title: 'Predicting uncertainty in forecasts of weather and climate', by: 'T. N. Palmer', year: 2000, url: 'https://doi.org/10.1088/0034-4885/63/2/201' },
      { title: 'Chaos in a double pendulum', by: 'T. Shinbrot, C. Grebogi, J. Wisdom, J. A. Yorke', year: 1992, url: 'https://doi.org/10.1119/1.16860' },
    ],
  },
  {
    slug: 'is-a-coin-toss-really-random',
    q: 'Is a coin toss really random?',
    path: ['chaos', 'spin', 'evidence'],
    answer: 'Not really. A coin follows exact rules, and the same push always gives the same side. But it turns so often in the air that a tiny difference in the push decides. No hand can repeat a push that exactly, so for us it is as good as chance.',
    steps: [
      { title: 'A coin only follows rules', text: 'In the air a coin does two things. It flies up and down, and it turns. Both follow exact rules. Here two coins get exactly the same push. They make the same number of turns, so they land with the same side up.', view: 'coin', set: { mode: 'coin', up: 2.4, spin: 20, wobble: 0, more: 0 }, act: 'go', speed: 0.6, hold: 11, memos: [{ at: 'one', title: 'Heads', text: 'Gold is up, as at the start.' }, { at: 'two', title: 'Heads again', text: 'The same push gives the same result.' }] },
      { title: 'A little stronger', text: 'Now the second toss is three per cent stronger. You would never feel that in your thumb. But the coin flies a little longer and turns a little faster. It makes about half a turn more, and now the other side is up.', set: { more: 3 }, act: 'go', speed: 0.6, hold: 11, memos: [{ at: 'two', title: 'Tails', text: 'Half a turn more is enough to change the result.' }] },
      { title: 'A machine always gets heads', text: 'Researchers built a machine that tosses a coin with a spring. The push is the same every time, and the coin lands the same way every time. Here a hundred coins get such a push at once, as fast as in a normal toss.', view: 'hundred', set: { mode: 'hundred', hand: 'machine', up: 2.35, spin: 38, wobble: 0 }, speed: 0.75, hold: 11, memos: [{ at: 'coins', title: 'All heads', text: 'Not one of them is left to chance.' }] },
      { title: 'A hand is not a machine', text: 'Your thumb pushes a bit differently each time, by a few per cent. A normal toss makes about 18 turns, so a few per cent are already a whole turn more or less. Now each side comes up about half of the time.', set: { hand: 'hand' }, act: 'go', speed: 0.75, hold: 11, memos: [{ at: 'coins', title: 'All mixed up', text: 'Tiny differences in the push decided each one.' }] },
      { title: 'With practice it can be steered', text: 'If you toss low and slowly, the coin makes only a few turns, and small differences do not matter. In one study 13 doctors tried to get heads. All of them got more heads than tails, and the best one managed 68 in 100.', set: { hand: 'skilled', up: 1, spin: 10 }, act: 'go', speed: 0.5, hold: 11, memos: [{ at: 'coins', title: 'A low, slow toss', text: 'Only two turns, so nearly every coin shows heads.' }] },
      { title: 'As good as chance', text: 'Volunteers tossed coins 350,757 times. Heads and tails came equally often. But 50.8 per cent landed on the side they started on, as coins wobble a little. So let nobody see which side is up first, and a coin is fair enough.', set: { hand: 'hand', up: 2.4, spin: 38, wobble: 9 }, act: 'go', speed: 0.75, hold: 12, memos: [{ at: 'coins', title: 'Fair enough', text: 'Nobody can say beforehand which side will be up.' }] },
    ],
    sources: [
      { title: 'Fair Coins Tend to Land on the Same Side They Started: Evidence from 350,757 Flips', by: 'F. Bartoš, A. Sarafoglou, H. R. Godmann, A. Sahrani and others', year: 2025, url: 'https://doi.org/10.1080/01621459.2025.2516210' },
      { title: 'Dynamical Bias in the Coin Toss', by: 'P. Diaconis, S. Holmes, R. Montgomery', year: 2007, url: 'https://doi.org/10.1137/S0036144504446436' },
      { title: 'How random is the toss of a coin?', by: 'M. P. A. Clark, B. D. Westerberg', year: 2009, url: 'https://doi.org/10.1503/cmaj.091733' },
    ],
  },
];
