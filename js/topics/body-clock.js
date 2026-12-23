export default {
  id: 'body-clock',
  title: 'Sleep and the body clock',
  field: 'biology',
  simple: [
    'A clock in your brain runs on its own, close to 24 hours. Daylight nudges it each morning so it keeps step with the Sun.',
    'The longer you stay awake, the more a substance called adenosine gathers in your brain, and the heavier you feel.',
    'Coffee adds nothing. It sits where adenosine would land, so you stop noticing the tiredness for a few hours.',
  ],
  sections: [
    {
      title: 'The clock you cannot see',
      body: [
        '<p>Deep in your brain, just above the point where the nerves from your eyes cross, sits a knot of about twenty thousand cells. It keeps time. Inside each cell a few proteins build up and break down in a loop that takes roughly a day. This knot sets your <span class="term" data-def="The daily rhythm of your body: sleep, temperature, hormones and alertness, which repeats about every 24 hours.">body clock</span>, and almost every organ follows it.</p>',
        '<p>Left in dim light with no clocks, people keep sleeping and waking in a rhythm of about 24 hours and 11 minutes. That is close to a day, but not exact. Something has to correct it, and that something is light.</p>',
        '<p>Special cells in your eye report how bright it is, whatever you are looking at. Morning light shifts the clock earlier. Evening light shifts it later. In the middle of the day it does little. The clock also controls <span class="term" data-def="A hormone released in the evening. It does not force sleep, but it tells the body that night has begun.">melatonin</span>, which rises an hour or two before your usual bedtime, and bright light in the evening holds it back.</p>',
      ].join(''),
    },
    {
      title: 'Why a flight east is worse',
      body: [
        '<p>Fly from London to Tokyo in summer and the local clocks jump eight hours forward. Your own clock does not. For a few days it still says night when Tokyo says morning, and that mismatch is <span class="term" data-def="The tired, out-of-step feeling after a long flight, while your body clock still runs on the time of the place you left.">jet lag</span>.</p>',
        '<p>The clock can move, but slowly: about an hour a day, sometimes a little more. Going east you have to pull it earlier, and that is the harder direction, partly because the clock runs slightly longer than a day anyway. Going west you let it run late, which it does willingly, and about an hour and a half a day is normal.</p>',
        '<p>So eight hours east can take a week, while the same journey west takes five or six days. Daylight at the right hour is the strongest help. After eight hours east that means light from about midday on for the first days, and a little earlier each day after that. Early morning light would at first push the clock the wrong way. After flying west it is late afternoon and evening light that helps.</p>',
      ].join(''),
    },
    {
      title: 'Two things decide when you sleep',
      body: [
        '<p>The clock is only half the story. The other half is <span class="term" data-def="The urge to sleep, which grows the longer you have been awake and fades while you sleep.">sleep pressure</span>. While you are awake, a substance called adenosine collects in your brain and lands on docking sites on nerve cells. Cells that are holding adenosine fire more slowly. Enough of them, and you feel heavy.</p>',
        '<p>Sleep clears it away. That is a large part of why you wake fresh.</p>',
        '<p>Caffeine fits those same docking sites. It does not switch them on, it only takes the place. The adenosine is still there, and so is the tiredness, but fewer cells hear about it. Half the caffeine from a cup is still in you about five hours later, which is why an afternoon cup can still be working at bedtime.</p>',
      ].join(''),
    },
    {
      title: 'Names for the parts', deeper: true,
      body: [
        '<p>The knot of clock cells is the <strong>suprachiasmatic nucleus</strong>, or SCN. The light reports come from <strong>melanopsin</strong> in a small group of cells in the retina, which answer to blue light and work even in some blind people.</p>',
        '<p>The curve that says how much a flash of light shifts the clock, and in which direction, is the <strong>phase response curve</strong>. The model behind the lab, sleep pressure plus clock, is the <strong>two-process model</strong>: process S and process C. Caffeine works at the <strong>A1</strong> and <strong>A2A</strong> adenosine receptors, where it blocks without acting.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1729 the French astronomer Jean-Jacques d’Ortous de Mairan kept a sensitive plant in a dark cupboard. Its leaves went on opening and closing by day and night. The rhythm came from inside.</p>',
        '<p>In 1962 Michel Siffre spent two months alone in a cave with no clock and no daylight. He lost count of the days, and his own rhythm drifted. Later experiments found that his dim lamp had been shifting his clock, which made early estimates of the human period too long. Careful work in controlled light, published by Charles Czeisler and colleagues in 1999, settled it at 24.18 hours on average, in young and old alike.</p>',
        '<p>In 1982 Alexander Borbély’s two-process model showed that sleep timing follows from pressure and clock together. Work on fruit fly clock genes by Jeffrey Hall, Michael Rosbash and Michael Young won the Nobel Prize in 2017.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The globe always shows London, Tokyo and Los Angeles, whatever number of time zones you set. In “Jet lag” the clock moves at a fixed rate: an hour a day earlier, an hour and a half a day later, and less when you stay indoors. Real clocks move unevenly, and light at the wrong hour can push you the wrong way. After a shift of more than about ten hours some people swing round the other way instead. Meals, exercise and sleeping late all play a part as well.</p>',
        '<p>In “A whole day awake” the tube stands for adenosine in one brain. The rise and fall follow the two-process model with the usual constants, and bedtime comes when the line is crossed. Real sleep needs differ from person to person.</p>',
        '<p>“Where coffee acts” shows eighteen docking sites on one cell. In life there are many millions on many kinds of cell, and how strongly caffeine works depends on your genes, your age and how used to it you are. The time shown is modelled, not measured on anyone. In one study, twice this dose three hours before bed put sleep off by about twenty minutes.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'In an ordinary week you may wake a few minutes before the alarm. The clock has learned the hour.',
    'Hunger arrives at your usual lunchtime, even in a country where lunch is served two hours later.',
    'A bright screen late at night pushes the clock later, so the next morning feels earlier than it is.',
    'A strong coffee at four in the afternoon still has half its caffeine in you at nine in the evening.',
  ],
  misconception: {
    wrong: 'Coffee gives you energy.',
    right: 'It carries no fuel. It blocks the signal that says you are tired, and when it wears off the whole night’s worth of tiredness is still waiting.',
  },
  relation: {
    formula: 'days to adjust ≈ time zones ÷ shift per day (about 1 h east, about 1.5 h west)',
    meaning: 'Your clock can only move an hour or so a day, so the days you need are roughly the time zones you crossed, and fewer when you travel west.',
  },
  tryThis: [
    'Press “Fly east” and watch the lower dial. The city clock jumps; your body clock keeps the time you left.',
    'Press “A week there”, then “One more day”, and count the days on the graph until the two dials agree again.',
    'Switch “Daylight at the helpful hour” off, press “Start again”, then fly east and wait a week. Indoors the clock hardly moves.',
    'Fly west with the same number of zones. The gap closes about half as fast again.',
    'Choose “A whole day awake” and drag “Time of day” from morning to midnight. The tube fills quickly at first and then more and more slowly.',
    'Set “Coffee” to “Three hours before bed” and switch on “Large cup (200 mg)”. A white lid appears below the beads: that is the pressure you no longer feel.',
  ],
  predict: {
    question: 'Eight time zones east, or eight west. Which trip leaves you out of step for longer?',
    options: ['East, by about three days', 'West, because you lose a night', 'Both the same: eight hours is eight hours'],
    answer: 0,
    check: 'In “Jet lag” press “Fly east”, “A week there” and “One more day”, then “Start again”, “Fly west” and “A week there”. Compare the days on the graph.',
    explain: 'Going east your clock has to be pulled earlier, which it manages at about an hour a day. Going west it may run late, which it does at about an hour and a half.',
  },
  quiz: [
    {
      q: 'What keeps your body clock in step with the day?',
      options: ['Meal times', 'Light, especially in the morning', 'The temperature outside'],
      answer: 1,
      why: 'Cells in your eye report the brightness to the clock. Morning light pulls it earlier, evening light pushes it later.',
    },
    {
      q: 'What does caffeine actually do?',
      options: ['It takes the places where the tiredness signal lands', 'It adds energy to your cells', 'It makes your heart feed the brain faster'],
      answer: 0,
      why: 'Caffeine sits on the docking sites for adenosine without switching them on. The tiredness is still there; you just hear less of it.',
    },
    {
      q: 'Why do you feel sleepier the longer you stay awake?',
      options: ['Your muscles run out of sugar', 'The brain cools down hour by hour', 'Adenosine gathers and quietens nerve cells'],
      answer: 2,
      why: 'Adenosine builds up while you are awake and is cleared while you sleep. The fuller the docking sites, the heavier you feel.',
    },
  ],
  sources: [
    { title: 'Stability, Precision, and Near-24-Hour Period of the Human Circadian Pacemaker (C. A. Czeisler et al., 1999)', url: 'https://doi.org/10.1126/science.284.5423.2177' },
    { title: 'How to Travel the World Without Jet Lag (C. I. Eastman, H. J. Burgess, 2009)', url: 'https://doi.org/10.1016/j.jsmc.2009.02.006' },
    { title: 'Adenosine, caffeine, and sleep–wake regulation: state of the science and perspectives (C. F. Reichert, T. Deboer, H.-P. Landolt, 2022)', url: 'https://doi.org/10.1111/jsr.13597' },
    { title: 'Caffeine Effects on Sleep Taken 0, 3, or 6 Hours before Going to Bed (C. Drake et al., 2013)', url: 'https://doi.org/10.5664/jcsm.3170' },
    { title: 'OpenStax Psychology 2e, 4.2 Sleep and Why We Sleep', url: 'https://openstax.org/books/psychology-2e/pages/4-2-sleep-and-why-we-sleep' },
  ],
};
