export default {
  id: 'kidneys',
  title: 'Kidneys: the body’s filter',
  field: 'biology',
  simple: [
    'Your two kidneys squeeze the liquid of your blood through millions of tiny sieves, about sixty times a day.',
    'Long tubes then take back nearly all the water, salt and sugar. Waste stays in the tube and leaves as urine.',
    'The kidneys also keep the amount of water and salt in your body steady, whatever you eat or drink.',
  ],
  sections: [
    {
      title: 'Throw everything out, then fetch the good things back',
      body: [
        '<p>Imagine tidying a drawer. You could search it for rubbish. Or you could tip everything out and put back only what you want to keep. Your kidneys work the second way.</p>',
        '<p>Each kidney holds about a million filters, called <span class="term" data-def="One of about a million tiny units in each kidney: a sieve of blood vessels with a long tube attached.">nephrons</span>. At the start of each one sits a knot of fine blood vessels. The blood is under pressure there, and water with everything small dissolved in it is pressed out. Blood cells and big proteins are too large and stay behind.</p>',
        '<p>In a day this adds up to about 180 litres, the content of a full bathtub. Your blood holds only about three litres of liquid, so nearly all of it has to come back, and quickly.</p>',
      ].join(''),
    },
    {
      title: 'What the long tube does',
      body: [
        '<p>From the sieve the liquid runs into a tube about five centimetres long and thinner than a hair. Pumps in its wall carry sugar and salt back to the blood. The water follows the salt. This is <span class="term" data-def="The movement of water through a wall that lets water pass but holds dissolved things back, towards the saltier side.">osmosis</span>.</p>',
        '<p>The body’s waste is not pumped back. The most important one is <span class="term" data-def="A harmless-looking waste substance that the liver makes from used-up protein and the kidneys remove.">urea</span>, which the liver makes from worn-out protein. It leaves in the urine together with about one and a half litres of water.</p>',
        '<p>The pumps have a limit. If there is far too much sugar in the blood, as in untreated diabetes, they cannot catch it all. Sugar then appears in the urine and drags water along. That is why very thirsty people who pass a lot of water are tested for diabetes.</p>',
      ].join(''),
    },
    {
      title: 'Keeping the water steady',
      body: [
        '<p>On a hot day you lose litres of sweat. Your blood gets a little saltier. Cells in your brain notice a change of only one part in a hundred, make you thirsty and release a hormone called <span class="term" data-def="Antidiuretic hormone: a messenger from the brain that makes the kidneys hold water back.">ADH</span>. It opens water gates in the last part of the tubes, and more water returns to the blood.</p>',
        '<p>The yellow colour of urine comes from worn-out red blood cells. The daily amount of dye hardly changes. In less water it looks darker, in more water paler. Some foods, vitamins and medicines change the colour too.</p>',
        '<p>Drink more than you need and the opposite happens. The gates close, and an hour later you have to find a toilet.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The filters press out about 125 millilitres a minute. Over a day that is 125 ml × 1,440 = 180 litres. Divided by the 3 litres of liquid in the blood, everything passes 60 times.</p>',
        '<p>For sugar: 125 ml of liquid a minute with 0.9 milligrams of sugar in each millilitre bring about 110 milligrams a minute into the tubes. The pumps can carry about 375 at most. That limit is reached when the blood sugar is roughly two to three times as high as normal, and then sugar spills into the urine.</p>',
        '<p>For water: a person has to get rid of about 900 units of dissolved stuff a day (milliosmoles). The strongest urine a human kidney can make holds 1,200 of them per litre. So at least 0.75 litres are needed on a normal diet, and about half a litre when you eat little salt and protein.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1842 the English doctor William Bowman described the cup around each knot of vessels under the microscope. The German Carl Ludwig proposed at the same time that blood pressure presses liquid through it. Others thought that the tubes give off the urine as glands give off sweat.</p>',
        '<p>In the 1920s Alfred Newton Richards settled it. With a glass needle thinner than a hair he drew liquid from a single filter of a frog’s kidney. It contained sugar, while the urine did not. So the sugar had been taken back on the way. In 1943 Willem Kolff built the first machine that could do a kidney’s work for a while, using sausage skin as the sieve. In 1992 Peter Agre showed that a protein from red blood cells forms gates for water. It was the first one known. The gates that ADH opens are made of a close relative.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The dots do not show true proportions: for each sugar molecule there would be ten thousand water molecules. The tube is drawn much shorter and wider than it is, and the back flow of urea, which helps to make the tissue salty, is missing. Potassium, acids and medicines are also handled by the kidney and not shown.</p>',
        '<p>The day of water uses average values for an adult and a simple rule for sweat. Real sweat losses depend on work, sun, wind and training. The model is not a guide to how much you should drink.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The first urine in the morning is darker, because you have not drunk anything all night.',
    'After beetroot some people’s urine turns pink; the dye passes through the sieve and is not fetched back.',
    'Doctors look for sugar and protein in a urine sample, because a healthy kidney lets hardly any of them out.',
    'A person can live well with one kidney. That is why people can give one to a relative.',
  ],
  misconception: {
    wrong: 'The kidneys pick the waste out of the blood.',
    right: 'They first press out nearly everything that is small enough and then take the useful things back. The waste is what is left behind.',
  },
  relation: {
    formula: 'urine = filtered − taken back: 1.5 = 180 − 178.5 litres a day',
    meaning: 'What leaves the body is a small difference between two large streams. If one percent less is taken back, the urine more than doubles.',
  },
  tryThis: [
    'In “One filter”, follow a yellow sugar dot from the knot into the tube. It is back in the blood before the first straight stretch.',
    'Raise “Sugar in the blood” to 20. Now yellow dots reach the glass, and there is more urine.',
    'Choose “A whole day” and count the buckets. Then switch off “Take useful things back” and watch the blood run dry within minutes.',
    'Choose “A hot day” and move “Air temperature” from 20 to 35. The gates open and the urine gets darker.',
    'Press “Drink a litre now” on a mild day. The curve of the urine makes a hump, and the body is back in balance soon after.',
  ],
  predict: {
    question: 'How much liquid do your kidneys squeeze out of the blood in one day?',
    options: ['About as much as you pass as urine, 1.5 litres', 'About as much as your blood holds, 5 litres', 'About 180 litres, eighteen buckets'],
    answer: 2,
    check: 'Choose “A whole day” and watch the buckets fill until the clock shows 24 hours.',
    explain: 'All eighteen buckets fill. You do not notice it, because 99 of every 100 litres go straight back into the blood.',
  },
  quiz: [
    {
      q: 'A doctor finds sugar in a patient’s urine. What is the most likely reason?',
      options: ['There is more sugar in the blood than the tubes can fetch back', 'The patient’s kidneys have started to make sugar', 'The patient has not been drinking enough water'],
      answer: 0,
      why: 'Sugar always passes the sieve. Normally pumps carry all of it back. When the blood holds too much, the pumps are overloaded and the rest leaves with the urine.',
    },
    {
      q: 'You drink a litre of water in one go on a cool day. What do your kidneys do?',
      options: ['They store it for the next hot day', 'They work as before, so the blood stays thin', 'They close water gates and let the extra water out'],
      answer: 2,
      why: 'The blood gets slightly less salty, the brain sends less hormone, and the gates close. The water stays in the tubes. The body has no tank to store it.',
    },
    {
      q: 'Why are there normally no blood cells in urine?',
      options: ['They dissolve on their way through the tube', 'They are too big to pass through the sieve', 'They are pumped back into the blood'],
      answer: 1,
      why: 'A red blood cell is about a thousand times wider than the holes of the sieve. It goes round the knot of vessels and leaves with the rest of the blood.',
    },
  ],
  sources: [
    { title: 'Anatomy and Physiology 2e, ch. 25.5: Physiology of Urine Formation', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/25-5-physiology-of-urine-formation' },
    { title: 'Biology 2e, ch. 41.2: The Kidneys and Osmoregulatory Organs', by: 'OpenStax', year: 2018, url: 'https://openstax.org/books/biology-2e/pages/41-2-the-kidneys-and-osmoregulatory-organs' },
    { title: 'Aquaporins in the Kidney: From Molecules to Medicine', by: 'S. Nielsen et al.', year: 2002, url: 'https://doi.org/10.1152/physrev.00024.2001' },
    { title: 'Single-Nephron Glomerular Filtration Rate in Healthy Adults', by: 'A. Denic et al.', year: 2017, url: 'https://doi.org/10.1056/NEJMoa1614329' },
    { title: 'The Nobel Prize in Chemistry 2003: Popular information', by: 'The Royal Swedish Academy of Sciences', year: 2003, url: 'https://www.nobelprize.org/prizes/chemistry/2003/popular-information/' },
  ],
};
