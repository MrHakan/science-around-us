export default {
  id: 'pain',
  title: 'Pain, warmth and cold',
  field: 'biology',
  simple: [
    'Pain is an alarm. Bare nerve endings report heat, pressure and injury, and the brain turns the report into a feeling.',
    'On the way, the signal passes a gate in the spinal cord. Rubbing the skin partly closes it, so a bump hurts less.',
    'Skin does not measure degrees. It reports change, and after a while it gets used to warm or cold water.',
  ],
  sections: [
    {
      title: 'An alarm that you need',
      body: [
        '<p>You stub your toe, and for a moment nothing else matters. That is what pain is for. Bare nerve endings in the skin, called <span class="term" data-def="A nerve ending that reports heat, pressure or chemicals strong enough to harm the body.">pain sensors</span>, answer when something is strong enough to do harm. Crushed cells also spill chemicals that set them off.</p>',
        '<p>A few people are born without this sense, because one channel in their nerves does not work. It sounds like a gift, but it is a danger. They may walk on a broken bone or bite their own tongue without noticing, and some die young from accidents.</p>',
        '<p>The signal in the nerve is not yet pain. It becomes a feeling only in the brain. So the same injury can hurt more or less, depending on what else is going on.</p>',
      ].join(''),
    },
    {
      title: 'Why rubbing helps',
      body: [
        '<p>The pain fibre from your knee does not reach the brain. It ends in the <span class="term" data-def="The thick bundle of nerves inside the backbone that links the body with the brain.">spinal cord</span>, where it hands its message to a relay cell. This cell decides how much is passed on.</p>',
        '<p>Touch has its own fibres. They are thick and fast, and they end close by. There they also wake up small cells whose job is to hold back. Signals from these <span class="term" data-def="A nerve cell whose signals make other nerve cells fire less often.">gate cells</span> make the relay cell fire less often. Rub the bump, and fewer pain signals leave for the brain.</p>',
        '<p>In experiments, people were pricked with a short pulse of laser heat. The same pulse hurt less while something touched the skin near it. The effect was strongest close by, so it matters where you rub.</p>',
      ].join(''),
    },
    {
      title: 'Your skin is a poor thermometer',
      body: [
        '<p>Put one hand into cold and one into warm water. Wait some minutes, then put both into the same lukewarm bowl. The water feels warm to one hand and cold to the other.</p>',
        '<p>Two kinds of nerve fibres are at work, one for cool and one for warm. Both fire most while the temperature is changing. When it stays the same, they calm down. This is called <span class="term" data-def="Getting used to something: a sense reports less and less while nothing changes.">adaptation</span>. That is why a pool feels cold only at first.</p>',
        '<p>It works between about 28 and 37 degrees on the forearm. Outside this range you never get fully used to the water. Ice water stays cold, and a bath that is too hot stays hot.</p>',
      ].join(''),
    },
    {
      title: 'When the alarm is set too early',
      body: [
        '<p>Heat pain starts with a tiny gate in the nerve ending, a <span class="term" data-def="A protein in the wall of a cell that can open and let charged atoms through.">channel</span> that opens at about 43 degrees. Charged atoms rush in, and the nerve fires. Chilli opens the same channel, which is why it burns.</p>',
        '<p>Injured or sunburnt skin makes messengers called <span class="term" data-def="Small messengers made by damaged tissue. They make nerve endings more sensitive and help to cause fever and swelling.">prostaglandins</span>. They change the channels, and now these open some degrees earlier. A warm shower is enough to hurt. This makes sense: a sore place wants to be left alone until it has healed. Painkillers such as ibuprofen stop the body from making these messengers.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The relay cell in the lab is a leaky counter, a standard simple model of a nerve cell. Each pain signal adds a push, and between signals the sum leaks away with a time of 30 milliseconds. At a sum of 1 the cell fires and starts again at zero. Each touch signal sets a brake that fades within about 30 milliseconds. A brake of strength <i>b</i> makes every push smaller by the factor 1/(1 + <i>b</i>).</p>',
        '<p>For the hands, the lab first lets the skin approach the temperature of the water, with a time of 25 seconds. The zero point of the feeling follows the skin with a time of 4 minutes, but only between 28 and 37.5 °C. The feeling is the difference between the two, plus a part that depends on how fast the skin is changing.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1690 the philosopher John Locke wrote that the same water may feel cold to one hand and warm to the other. He used it to argue that warmth, as we feel it, is in us and not in the water.</p>',
        '<p>In 1965 Ronald Melzack and Patrick Wall proposed that a gate in the spinal cord decides how much pain gets through. Much of their wiring diagram had to be corrected later, but the central idea, that touch can hold back pain there, has lasted.</p>',
        '<p>In the late 1990s David Julius and his team used chilli to look for the heat sensor. They tested a huge library of genes in cells that normally do not react to chilli, until one gene made them react. Its protein also opened when it got hot. For this Julius shared the Nobel Prize in 2021.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “A bumped knee” ten pain fibres, one gate cell and one relay cell stand for many thousands. The number of signals and the strength of the brake are chosen so that rubbing well halves the pain. In life the effect differs from person to person, and part of it arises in the brain, not in the spinal cord. The slice is drawn far too large, and the lines from the knee run through the air so that you can see them.</p>',
        '<p>In “Three bowls” the times and the words for the feelings are rounded values. The dots show which kind of fibre is busier, not real numbers of signals.</p>',
        '<p>In “Sunburn” the pain limits come from measurements on volunteers: about 44 °C for healthy skin and 2.6 to 4.5 °C less after a sunburn twice as strong as the first reddening. The other steps of the slider and the effect of the painkiller are our estimates. So is the number of open channels. Pain limits differ by several degrees between people.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A sea at 20 degrees feels icy at first and fine after ten minutes, although you are losing heat all the time.',
    'Shaking a pinched finger or holding it under cool running water works like rubbing.',
    'Scratching an itch uses a similar trick: one signal in the spinal cord holds back another.',
    'Dentists sometimes wiggle your cheek during an injection, so that touch competes with the prick.',
    'Fingers that are stiff with cold cannot judge hot water, so warm them in lukewarm water.',
  ],
  misconception: {
    wrong: 'The skin tells the brain how many degrees something has.',
    right: 'It tells the brain mostly how its own temperature is changing. The same water can feel warm or cold, depending on where your hand was before.',
  },
  relation: {
    formula: 'feeling ≈ <i>T</i><sub>skin</sub> − <i>T</i><sub>used to</sub>',
    meaning: 'What you feel depends on the difference between the skin’s temperature now and the temperature it has got used to over the last minutes.',
  },
  tryThis: [
    'Press “Bump the knee”, then pull “Rubbing” up to “firmly”. Fewer lines appear in the row “to the brain”, although the pain fibres are as busy as before.',
    'Switch off “Gate cell at work”. The hand goes on rubbing, but it no longer helps.',
    'Choose “Three bowls”, wait until the lines in the chart are nearly flat, and then choose “Both in the middle”.',
    'Set “Water in the middle bowl” to 28 °C, then to 36 °C. At 28 only the hand from the warm water feels a change, at 36 only the other one.',
    'Choose “Sunburn” and raise “Water of the shower” step by step. Burnt skin starts to hurt between 40 and 41 degrees, healthy skin at 44.',
  ],
  predict: {
    question: 'One hand was in cold water, the other in warm water. Now both go into the same lukewarm bowl. What do they feel?',
    options: ['Both feel lukewarm', 'The cold hand feels warm, the warm hand feels cold', 'The cold hand still feels cold, the warm one warm'],
    answer: 1,
    check: 'Choose “Three bowls”, wait half a minute, and then choose “Both in the middle”.',
    explain: 'Each hand reports how its own temperature changes. The cold hand is warmed up, the warm hand is cooled down. After some minutes both have adapted, and they agree again.',
  },
  quiz: [
    {
      q: 'You bang your elbow and rub it without thinking. What does the rubbing change?',
      options: ['Fewer pain signals get through to the brain', 'The bruise in the elbow heals faster', 'The pain fibres at the elbow stop firing'],
      answer: 0,
      why: 'The elbow sends as many alarms as before. In the spinal cord, signals of touch hold back the cell that passes them on.',
    },
    {
      q: 'You come in from the snow and hold your hands under lukewarm water. Why does it feel hot?',
      options: ['Cold skin conducts heat better than warm skin', 'The water really is hotter than it looks', 'Your skin has got used to the cold and reports a strong warming'],
      answer: 2,
      why: 'The nerves have adapted to a low temperature. Lukewarm water warms the skin fast, and it is this change that they report.',
    },
    {
      q: 'Why can a sunburnt shoulder hurt under water that feels pleasant to the rest of the body?',
      options: ['The sun has left heat inside the skin', 'Its heat alarm now goes off at a lower temperature', 'The water is hotter where it hits the red skin'],
      answer: 1,
      why: 'Damaged skin makes messengers that act on the heat channels in the nerve endings. These channels then open some degrees earlier than usual.',
    },
  ],
  sources: [
    { title: 'Pain relief by touch: a quantitative approach', by: 'F. Mancini et al.', year: 2014, url: 'https://doi.org/10.1016/j.pain.2013.12.024' },
    { title: 'Thermal touch', by: 'L. Jones, Scholarpedia', year: 2009, url: 'https://doi.org/10.4249/scholarpedia.7955' },
    { title: 'Understanding the genetic basis of congenital insensitivity to pain', by: 'I. Drissi et al.', year: 2020, url: 'https://doi.org/10.1093/bmb/ldaa003' },
    { title: 'The Nobel Prize in Physiology or Medicine 2021: press release', by: 'Nobel Assembly', year: 2021, url: 'https://www.nobelprize.org/prizes/medicine/2021/press-release/' },
    { title: 'An Essay Concerning Humane Understanding, volume 1 (book II, chapter 8)', by: 'J. Locke', year: 1690, url: 'https://www.gutenberg.org/ebooks/10615' },
  ],
};
