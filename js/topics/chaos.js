export default {
  id: 'chaos',
  title: 'Chaos: why some things can’t be predicted',
  field: 'physics',
  simple: [
    'Some things follow exact rules, and still nobody can say what they will do later.',
    'The reason is small differences. In a chaotic thing they do not stay small: they double, and double again.',
    'The weather is like this. So a forecast is good for some days, but never for a certain day next month.',
  ],
  sections: [
    {
      title: 'Exact rules, surprising results',
      body: [
        '<p>A falling stone, a swinging pendulum and the moving air all follow fixed rules. If you know exactly how things stand now, the rules tell you what comes next. There is no room for luck.</p>',
        '<p>The trouble is the word “exactly”. Nobody can measure anything perfectly. A length is known to a hair’s width, a temperature to a tenth of a degree. There is always a small error left.</p>',
        '<p>Often that does not matter. If you throw a ball a tiny bit harder, it lands a tiny bit further away. But in some things the small error grows without end. Scientists call them <span class="term" data-def="Behaviour that follows exact rules but cannot be predicted for long, because tiny differences at the start grow quickly.">chaotic</span>. In daily life chaos means a mess. Here it means something else: strict order that nobody can calculate far ahead.</p>',
      ].join(''),
    },
    {
      title: 'Doubling is stronger than you think',
      body: [
        '<p>Take two pendulums, each with a joint in the middle. Start them almost alike. At first you see only one movement. But the distance between them doubles, then doubles again. After ten doublings it is a thousand times larger. A hair’s width has become as wide as a hand.</p>',
        '<p>This is why better measuring helps so little. If you start with a thousandth of the error, you win only ten doublings. In the lab that is a few seconds. The time for which you can look ahead is called the <span class="term" data-def="How far ahead something can be predicted before small errors have grown so large that the forecast is useless.">prediction limit</span>. It grows very slowly, however hard you work.</p>',
        '<p>Small swings are different. Start both pendulums low, and they stay together. So the same thing can be tame or chaotic. It depends on how strongly it moves.</p>',
      ].join(''),
    },
    {
      title: 'Why the weather is so hard',
      body: [
        '<p>The air is one large chaotic thing. Stations, balloons, ships and satellites measure it all day long. Still there are gaps between them, and each number has a small error. The computer starts with these errors, and they grow with every day of the forecast.</p>',
        '<p>Today a forecast for a certain day is useful for about ten days. With ten times better measurements it could be up to five days more. After that comes a wall that no computer can climb, as far as we know.</p>',
        '<p>Forecasters make the best of it. They calculate the same days many times, each time with slightly different numbers. This is called an <span class="term" data-def="Many forecasts for the same days, each started with slightly different numbers. Their spread shows how sure the forecast is.">ensemble</span>. If all the results agree, the forecast is safe. If they go apart, the honest answer is a chance, such as 60 per cent for rain.</p>',
      ].join(''),
    },
    {
      title: 'What stays predictable',
      body: [
        '<p>Not everything is chaos. Tides and eclipses can be calculated for centuries ahead. The Moon and the Earth do move chaotically in the end, but that takes many millions of years.</p>',
        '<p>Even in chaos there are limits. The weather in one place changes every day, but it stays within the range that belongs to the place and the season. This long-term average is the climate. You cannot know if it will rain on the third of July. You can know that July will be warmer than January.</p>',
        '<p>And sometimes chaos is useful. A coin, a die or the balls in a lottery drum turn tiny differences into a result that nobody can foresee. That is what makes them fair.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Around 1890 Henri Poincaré studied how three bodies, such as Sun, Earth and Moon, pull on each other. He saw that tiny differences could lead to completely different paths. Without computers hardly anybody could follow this up.</p>',
        '<p>In 1961 the meteorologist Edward Lorenz repeated a computer run of a simple model of the weather. To save time he typed in a number with three decimals instead of six. At first the new run followed the old one. Then it went its own way. He published what he had learned in 1963. The title of a talk of 1972 made it famous: can the flap of a butterfly’s wings in Brazil set off a tornado in Texas?</p>',
        '<p>In 1992 researchers let a real double pendulum swing again and again from almost the same start. The distance between the runs grew about as fast as the calculation said. The coin had to wait until 2007. Persi Diaconis, Susan Holmes and Richard Montgomery filmed tosses with a fast camera. They worked out that a coin should land on its starting side about 51 times in 100. Later volunteers tossed coins 350,757 times and found 50.8.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>In a chaotic system a small distance grows on average like <i>d</i> = <i>d</i><sub>0</sub> · e<sup><i>λt</i></sup>. The number <i>λ</i> is called the Lyapunov exponent. The time for one doubling is 0.69/<i>λ</i>. For the double pendulum in the experiment of 1992, <i>λ</i> was about 7.5 per second, so the distance doubled every tenth of a second.</p>',
        '<p>If the largest error you accept is <i>D</i>, the prediction limit is <i>T</i> = ln(<i>D</i>/<i>d</i><sub>0</sub>)/<i>λ</i>. A start that is ten times better adds only 2.3/<i>λ</i>. It never multiplies the time. In the real air it is even harder. Small whirls grow much faster than large ones, so each further improvement wins less than the one before.</p>',
        '<p>A coin tossed upwards with speed <i>u</i> comes back to the hand after 2<i>u</i>/<i>g</i> and turns 2<i>uω</i>/<i>g</i> times, if <i>ω</i> counts turns per second. This gives the curved stripes below the lab. The faster the toss, the narrower they get.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The pendulums swing without friction and have weightless arms of half a metre each. Real ones slow down and come to rest. The two are drawn one behind the other, but they do not touch.</p>',
        '<p>The model Earth is a famous toy. Edward Lorenz invented it to study forecasts. It knows only 40 places on a circle round the globe and one number for each. The lab draws high numbers as clouds and rain. There are no mountains, oceans or seasons, and the clouds are only a picture. In this toy, errors double in about two days, much as large weather patterns do. But it has no small whirls. So ten times better measurements win a whole week, more than in the real air.</p>',
        '<p>The coin flies without air resistance and is caught flat, without bouncing. The tosses of the “ordinary hand” differ by 6 per cent in speed and in spin. That is a guess close to filmed tosses. The coins fly seven times slower than real.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A weather app that shows rain for a day three weeks from now is only guessing.',
    'Two leaves dropped side by side into a stream soon float far apart.',
    'In pool or billiards nobody can plan more than a few bounces ahead.',
    'Lottery machines mix the balls with air, so that no one can foresee the numbers.',
  ],
  misconception: {
    wrong: 'The butterfly effect means that one butterfly causes a storm.',
    right: 'No single flap makes a storm. It means that tiny differences grow until nobody can say how things would have gone. Countless other small things matter just as much.',
  },
  relation: {
    formula: '<i>d</i> = <i>d</i><sub>0</sub> · 2<sup><i>t</i>/<i>T</i></sup>',
    meaning: 'A small difference d₀ at the start has grown to d after the time t, if it doubles in every period T. After ten periods it is a thousand times larger, after twenty a million times.',
  },
  tryThis: [
    'In “Twin pendulums”, change “Difference at the start” from 1° to 0.001°. A thousand times less, and yet they part only about four seconds later.',
    'Set “Height of the start” to 20°. Now the twins stay together for as long as you like to watch.',
    'Choose “Weather” and try 10 %, 1 % and 0.1 % for “Error of the measurements”. Note the day from which the forecast is no use.',
    'Choose “A hundred coins” and compare “A machine” with “An ordinary hand”. Press “Start again” a few times and watch the percentage.',
    'Set “Wobble of the coin” to 50° and toss. The coin seems to tumble, but it never turns over. Some tricks work like this.',
  ],
  predict: {
    question: 'A forecast starts with an error of 1 %. Then we measure ten times better. For how much longer will the forecast in the lab be useful?',
    options: [
      'Ten times as long',
      'About one week longer',
      'For ever',
    ],
    answer: 1,
    check: 'Choose “Weather” and compare 1 % with 0.1 % under “Error of the measurements”.',
    explain: 'The error doubles about every two days. A tenth of the error only means a little more than three doublings, about a week. Then it is as large as before.',
  },
  quiz: [
    {
      q: 'Why can eclipses be calculated for centuries ahead, but not the rain for next month?',
      options: [
        'Small errors grow slowly for the Moon, but fast in the air',
        'The Moon follows exact rules, but the air does not',
        'Nobody has measured the air so far',
      ],
      answer: 0,
      why: 'Both follow exact rules, and both are measured with small errors. For the Moon these errors hardly grow in a thousand years. In the air they double within days.',
    },
    {
      q: 'Why do weather services calculate the same forecast many times?',
      options: [
        'To make the computer faster with each run',
        'To choose the result with the best weather',
        'To see how sure the forecast is',
      ],
      answer: 2,
      why: 'Each run starts with slightly different numbers. If all of them end alike, the small errors do not matter much that day. If they go apart, the forecast is unsure.',
    },
    {
      q: 'You toss a coin very low, with only one or two turns. Is that still a fair choice?',
      options: [
        'Yes, a coin has two sides and each has the same chance',
        'Not quite, because the result can be steered',
        'Yes, but only with a heavy coin',
      ],
      answer: 1,
      why: 'With few turns, small differences in the push do not change the side. With some practice you can get the side you want. Only a fast, high toss mixes well.',
    },
  ],
  sources: [
    { title: 'Deterministic Nonperiodic Flow', by: 'E. N. Lorenz', year: 1963, url: 'https://doi.org/10.1175/1520-0469(1963)020%3C0130:DNF%3E2.0.CO;2' },
    { title: 'What Is the Predictability Limit of Midlatitude Weather?', by: 'F. Zhang, Y. Q. Sun, L. Magnusson, R. Buizza, S.-J. Lin, J.-H. Chen, K. Emanuel', year: 2019, url: 'https://doi.org/10.1175/jas-d-18-0269.1' },
    { title: 'Fact sheet: Ensemble weather forecasting', by: 'European Centre for Medium-Range Weather Forecasts', year: 2017, url: 'https://www.ecmwf.int/en/about/media-centre/focus/2017/fact-sheet-ensemble-weather-forecasting' },
    { title: 'Chaos in a double pendulum', by: 'T. Shinbrot, C. Grebogi, J. Wisdom, J. A. Yorke', year: 1992, url: 'https://doi.org/10.1119/1.16860' },
    { title: 'Dynamical Bias in the Coin Toss', by: 'P. Diaconis, S. Holmes, R. Montgomery', year: 2007, url: 'https://doi.org/10.1137/S0036144504446436' },
  ],
};
