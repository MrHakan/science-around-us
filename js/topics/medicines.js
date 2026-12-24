export default {
  id: 'medicines',
  title: 'What a pill does in you',
  field: 'biology',
  simple: [
    'A swallowed tablet falls apart, crosses the gut wall and travels in the blood through the whole body.',
    'The liver takes it apart and the kidneys wash it out, so the amount left halves again and again. That time is its half-life.',
    'It helps between too little and too much. The dose and the interval on the packet are chosen to keep you in that band.',
  ],
  sections: [
    {
      title: 'The journey of a tablet',
      body: [
        '<p>A tablet is mostly filler. The drug in it may be a few hundred milligrams, pressed together with something that holds the shape and something that makes it fall apart again.</p>',
        '<p>In the stomach it breaks up, but hardly anything crosses there into the <span class="term" data-def="The way a drug takes from the gut into the blood, and from there through the whole body.">bloodstream</span>. The drug goes on into the small intestine, whose huge inner surface lets it into the blood over the next hour or two. Food in the stomach slows this down: the peak comes about twice as late and is lower.</p>',
        '<p>From there the blood carries it everywhere within minutes. A painkiller reaches your toes as surely as your sore knee.</p>',
      ].join(''),
    },
    {
      title: 'Why “every eight hours”',
      body: [
        '<p>The body is also taking the drug away all the time. The liver changes it into pieces that dissolve in water, and the kidneys pass them into the urine. The share that goes in a given time stays the same, so the amount left halves again and again.</p>',
        '<p>The time for one halving is the <span class="term" data-def="The time in which half of the drug in the body disappears.">half-life</span>. For ibuprofen it is about two hours, for paracetamol about two and a half.</p>',
        '<p>There is a band in which a drug works: above the level where it helps, below the level where it harms. The interval on the packet is chosen to keep you in that band. Take the tablets closer together and the level climbs; leave a long gap and the pain comes back before the next one.</p>',
        '<p>If the interval is shorter than the half-life, each dose arrives before the one before has gone, and the level climbs for days until as much leaves as arrives. That is why some medicines need a week to show what they do.</p>',
      ].join(''),
    },
    {
      title: 'How a painkiller finds the pain',
      body: [
        '<p>It does not look for it. The drug is everywhere, but it blocks an <span class="term" data-def="A protein that speeds up one chemical step in the body. A drug that plugs it stops that step.">enzyme</span>, called cyclooxygenase that is only busy where tissue is hurt.</p>',
        '<p>Damaged cells switch this enzyme on. It makes small messengers that turn up the sensitivity of nerve endings. Ibuprofen and aspirin sit in its tunnel, so fewer messengers are made, and the sore place quietens down. In a healthy knee that enzyme is hardly working, so nothing much changes there.</p>',
        '<p>The same enzyme family also keeps the lining of the stomach safe. Blocking it for weeks can damage that lining. No drug works only where you want it.</p>',
      ].join(''),
    },
    {
      title: 'Why some tablets must be swallowed whole',
      body: [
        '<p>The shape around the drug does a job. A hard <span class="term" data-def="A thin skin around a tablet that does not dissolve in acid, so the tablet opens only in the gut.">coat</span> survives the stomach acid and opens only further down. It protects a drug that acid would destroy, or protects the stomach from the drug.</p>',
        '<p>A slow-release tablet holds a whole day’s dose in a sponge that lets it seep out over hours. Crush it, and the whole load enters the blood within an hour. The peak can be several times the safe one. People have died this way.</p>',
        '<p>Which tablets may be crushed or opened is written down for every drug. If swallowing is hard, a pharmacist can usually find a liquid or another form.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The lab uses the simplest model that works: the drug leaves the gut at a rate proportional to what is left there, spreads at once through a volume <i>V</i>, and leaves the blood at a rate <i>k</i><sub>e</sub> = ln 2 / <i>t</i><sub>½</sub>. In symbols, d<i>A</i>/d<i>t</i> = −<i>k</i><sub>a</sub><i>A</i> and <i>V</i> d<i>C</i>/d<i>t</i> = <i>k</i><sub>a</sub><i>A</i> − <i>k</i><sub>e</sub><i>VC</i>.</p>',
        '<p>With doses every <i>τ</i> hours the level piles up by the factor 1/(1 − ½<sup><i>τ</i>/<i>t</i>½</sup>). For eight hours and a half-life of two, that is 1.07: almost nothing. For eight hours and a half-life of ten, it is 2.6.</p>',
        '<p>The lab takes <i>V</i> = 10 litres and a helpful band of 10 to 50 milligrams per litre, which fit ibuprofen.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1937 a company sold a sulfa drug dissolved in sweet-tasting antifreeze. More than a hundred people died, most of them children. The next year the United States gave its medicines agency the power to demand proof of safety before a sale. Europe followed after the thalidomide disaster of 1961.</p>',
        '<p>Measuring what a drug does in the body became its own field, pharmacokinetics, in the 1950s and 1960s, when blood samples could be analysed in small amounts. Today a new medicine is measured in this way long before it is tested for effect.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The drug is a painkiller of the ibuprofen kind. Its half-life, the volume it spreads in and the helpful band fit measurements, but every person differs: age, weight, the kidneys and other medicines all change the picture. The dots in the body stand for milligrams, not molecules.</p>',
        '<p>The model has one compartment and ignores the liver’s first pass, which removes part of many drugs before they ever reach the rest of the body. The coat opens after a fixed 1.6 hours; in life that depends on the stomach and on food. The dumped dose from a crushed slow tablet is our estimate.</p>',
        '<p>The enzyme scene shows one enzyme standing for millions, and the counts are chosen. Nothing here is advice: read the leaflet, and ask a pharmacist before crushing anything.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Antibiotics are given at fixed hours so the level never falls far enough for the bacteria to recover.',
    'A patch on the skin lets the drug in slowly, which keeps the level flat for a whole day.',
    'Grapefruit juice blocks an enzyme in the gut wall, so some drugs reach much higher levels than intended.',
    'Caffeine has a half-life of about five hours, which is why an afternoon coffee can still keep you awake.',
    'A medicine for a child is dosed by weight, because a small body spreads the drug through less water.',
  ],
  misconception: {
    wrong: 'A painkiller goes to the place that hurts.',
    right: 'It is carried everywhere by the blood. It only has more to do where tissue is damaged, because the enzyme it blocks is busy there.',
  },
  relation: {
    formula: '<i>C</i>(<i>t</i>) = <i>C</i><sub>0</sub> · ½<sup><i>t</i>/<i>t</i>½</sup>',
    meaning: 'After every half-life, half of the drug that was in the body has gone. After four half-lives about a sixteenth is left.',
  },
  tryThis: [
    'Pull “Hours since the first tablet” to the right and watch the level rise and fall with every tablet.',
    'Set “A tablet every” to 4 hours and then to 12. Compare how long the curve stays in the green band.',
    'Set “Half-life in the body” to 10 hours. The curve climbs from tablet to tablet instead of coming back down.',
    'Choose “How it finds the pain” and switch “Painkiller in the blood” off and on. Then look at the healthy knee.',
    'Choose “Swallow it whole”, set “Kind of tablet” to “Slow release” and switch on “Crushed before swallowing”.',
  ],
  predict: {
    question: 'A drug has a half-life of ten hours and is taken every eight hours. What happens to the amount in the blood over two days?',
    options: ['It stays about the same from the first tablet', 'It climbs from tablet to tablet, then levels off', 'It falls to nothing between the tablets'],
    answer: 1,
    check: 'Set “Half-life in the body” to 10 hours, leave “A tablet every” at 8, and pull “Hours since the first tablet” to 48.',
    explain: 'Each dose arrives before the one before has gone, so the level climbs. It stops climbing when as much leaves in eight hours as one tablet brings in.',
  },
  quiz: [
    {
      q: 'A painkiller with a half-life of two hours. You take it at eight o’clock. How much is left at noon?',
      options: ['About a quarter', 'About a half', 'Almost nothing'],
      answer: 0,
      why: 'Four hours are two half-lives. Half, then half again: a quarter is left. After eight hours it is about a sixteenth.',
    },
    {
      q: 'Why does a painkiller not numb your whole body, although the blood carries it everywhere?',
      options: ['It is too weak away from the sore place', 'The sore place pulls it out of the blood', 'It blocks an enzyme that is only busy where tissue is hurt'],
      answer: 2,
      why: 'The drug reaches every corner. It changes something only where that enzyme is making the messengers of pain, which happens in damaged tissue.',
    },
    {
      q: 'Your grandmother cannot swallow her slow-release tablet. Why should it not simply be crushed?',
      options: ['A day’s dose would then enter the blood at once', 'The crushed powder would taste bitter', 'The drug would no longer dissolve'],
      answer: 0,
      why: 'The sponge is what makes the release slow. In pieces it gives everything within an hour, and the peak can reach a harmful level. A pharmacist knows the alternatives.',
    },
  ],
  sources: [
    { title: 'Pharmacokinetics and Bioavailability of a Fixed-Dose Combination of Ibuprofen and Paracetamol after Intravenous and Oral Administration', by: 'H. C. Atkinson et al.', year: 2015, url: 'https://doi.org/10.1007/s40261-015-0320-8' },
    { title: 'Effects of food on pharmacokinetics of immediate release oral formulations of aspirin, dipyrone, paracetamol and NSAIDs: a systematic review', by: 'R. A. Moore et al.', year: 2015, url: 'https://doi.org/10.1111/bcp.12628' },
    { title: 'Variability in the Analgesic Response to Ibuprofen Is Associated With Cyclooxygenase Activation in Inflammatory Pain', by: 'K. N. Theken et al.', year: 2019, url: 'https://doi.org/10.1002/cpt.1446' },
    { title: 'Crushing tablets or sprinkling capsules: Implications for clinical strategy and study performance', by: 'J. Sus et al.', year: 2024, url: 'https://doi.org/10.1111/cts.13752' },
    { title: 'Oral Modified Release Multiple-Unit Particulate Systems: Compressed Pellets, Microparticles and Nanoparticles', by: 'N. Al-Hashimi et al.', year: 2018, url: 'https://doi.org/10.3390/pharmaceutics10040176' },
  ],
};
