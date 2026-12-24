export default {
  id: 'error-codes',
  title: 'Codes that repair themselves',
  field: 'physics',
  simple: [
    'Every line, every scratch and every weak signal changes a few signs, so machines send more than the bare message.',
    'One extra digit is enough to notice a slip; a few extra numbers, chosen by a rule, are enough to repair it.',
    'That is why a QR code can lose up to about a third of its tiles’ worth of numbers and still be read.',
  ],
  sections: [
    {
      title: 'Saying more than needed',
      body: [
        '<p>You can read a sentence with a few letters missing. Not every row of letters is a word, so your brain picks the word that lies closest. Language says more than it needs to. This surplus is called <span class="term" data-def="Everything in a message beyond the bare minimum. It lets the receiver notice and repair mistakes.">redundancy</span>.</p>',
        '<p>A bare number has none. If a 3 becomes an 8, the new number looks just as good as the old one. So a machine that wants to be safe has to add surplus by itself, following a rule that both sides know.</p>',
        '<p>The simplest rule is to say everything three times and let the majority win. It works, but it triples the cost. The art of good codes is to get the same safety for much less.</p>',
      ].join(''),
    },
    {
      title: 'Noticing: the check digit',
      body: [
        '<p>The last digit under a barcode is a <span class="term" data-def="An extra digit worked out from the others, so that a slip in reading or typing is noticed.">check digit</span>. Take the digits in turn once and three times, add everything up, and the sum must end in zero. If a single digit is wrong, it never does.</p>',
        '<p>The three has a purpose. If all digits counted the same, two swapped neighbours would leave the sum as it was. With the weights one and three, a swap shows, unless the two digits differ by exactly five.</p>',
        '<p>Such a digit only raises the alarm. It cannot say where the mistake is. At a till that is enough, because somebody can scan again.</p>',
      ].join(''),
    },
    {
      title: 'Repairing: every ball has its own pattern',
      body: [
        '<p>In 1950 Richard Hamming described how a machine can find the wrong place by itself. In the lab, four balls carry the message and three are guards. Each guard watches one ring: the number of dark balls in it must be even.</p>',
        '<p>Every ball lies in a different set of rings. So if one ball changes, the set of uneven rings names it like an address. Three rings can be even or uneven in eight ways. That is just enough for seven balls and for “all is well”.</p>',
        '<p>The number of places in which two correct messages differ is what counts. It is called their <span class="term" data-def="The number of places in which two messages of the same length differ.">distance</span>. In this code any two differ in at least three places. One mistake therefore stays closer to the right message than to any other. With two mistakes it can end up closer to a wrong one.</p>',
      ].join(''),
    },
    {
      title: 'Whole patches: the QR code',
      body: [
        '<p>A stain does not hit single tiles here and there. It wipes out a whole patch. So the tiles of a QR code are read in groups of eight, and each group is one number between 0 and 255. Whether one tile of a group is wrong or all eight, it counts as one damaged number.</p>',
        '<p>The extra numbers come from a rule by Irving Reed and Gustave Solomon. Think of points on a smooth curve. A few points fix the curve, and all further points must lie on it. If some lie beside it, you can still see which curve was meant, as long as enough of them are right. To repair one damaged number you need two spare ones.</p>',
        '<p>There are four levels to choose from. The strongest repairs about 30 per cent of the numbers, the weakest about 7. More spare numbers mean less room for text, or smaller tiles.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: [
        '<p><strong>The QR code</strong> is a real one: size 2, with 25 tiles on each side and mask pattern 0. It is built and read in the lab by the published rules, and other programs can read it. We treat all covered tiles as white. A real camera also has to deal with bad light, bent paper and blur. The strip of tiles that names the level could be damaged too; the lab ignores that. With “Few” spare tiles, 10 spare numbers repair only 4 instead of 5: the rules keep the last pair back, so that a wrong text is not taken for a right one. We say “not found” when more than three of the nine middle tiles of a big square are hidden, which is our guess at what a camera needs.</p>',
        '<p><strong>The barcode</strong> shows the thirteen digits used on goods around the world. The number is an example. Shorter barcodes and book numbers use the same kind of sum; bank accounts use a stronger one.</p>',
        '<p><strong>The three rings</strong> are Hamming’s code with four message signs and three guards. The curves assume that every ball changes by chance on its own. For a share <i>q</i> of changed balls, a message of seven goes wrong with the chance 1 − (1 − <i>q</i>)<sup>7</sup> − 7<i>q</i>(1 − <i>q</i>)<sup>6</sup>. Real mistakes often come in bursts, so phones shuffle the signs before sending them.</p>',
      ].join(''),
    },
    {
      title: 'A machine that gave up at weekends',
      body: [
        '<p>Hamming worked with a computer made of relays that ran by itself at night and at weekends. When it noticed a mistake, it dropped the job and went on to the next. He wanted it to repair the mistake instead.</p>',
        '<p>Two years earlier his colleague Claude Shannon had proved something surprising. Over any noisy line one can send with as few mistakes as one likes, if one does not go faster than a certain limit. He did not say how. It took more than forty years until codes came close to that limit, and today they are in every phone.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A QR code with a logo in the middle is a damaged code: the logo sits on tiles that the phone repairs.',
    'If you mistype a card or account number, the page often complains at once, without asking the bank.',
    'A lightly scratched disc still plays, because the player fills in what the scratch has hidden.',
    'On a bad phone line you say “B as in Berlin”. That is also a code with more surplus.',
    'Digital television is perfect until the signal gets too weak, and then it breaks up all at once: the limit of the code is reached.',
  ],
  misconception: {
    wrong: 'To send something safely you have to repeat it.',
    right: 'Repeating works, but it is wasteful. A few signs that follow a clever rule repair the same mistake with far less.',
  },
  relation: {
    formula: '2 × <i>damaged</i> ≤ <i>spare</i>',
    meaning: 'A QR code can repair its text as long as twice the number of damaged groups is not more than the number of spare groups.',
  },
  tryThis: [
    'Press “Stick it on slowly” and watch at how many damaged numbers the phone gives up.',
    'Set “Spare tiles” to “Few” and find the largest sticker that the code still survives.',
    'Choose “The digit under a barcode”, then “Two digits swapped”, and look for the places where the till notices nothing.',
    'Choose “Seven balls, three rings” and change two different balls. Whom do the rings accuse?',
  ],
  predict: {
    question: 'A QR code has 16 numbers of text and 28 spare numbers. How many damaged numbers can it repair at most?',
    options: ['28, one for each spare number', '14, half as many as the spare ones', '16, as many as the text has'],
    answer: 1,
    check: 'Set “Spare tiles” to “Most”, press “Stick it on slowly” and watch the bar and the line in the chart.',
    explain: 'For each damaged number the phone must find out two things: where it is and what it should be. So it needs two spare numbers for each, and 28 are enough for 14.',
  },
  quiz: [
    {
      q: 'The till beeps because the check digit does not fit. What does the till know?',
      options: ['Which digit is wrong', 'Only that something is wrong', 'What the right number would be'],
      answer: 1,
      why: 'The sum does not end in zero, that is all. Many different slips give the same leftover, so the till can only ask for another try.',
    },
    {
      q: 'All three rings are uneven. Which ball changed, if it was only one?',
      options: ['A ball in the outer ring', 'It cannot be known', 'The ball in the middle'],
      answer: 2,
      why: 'Only the middle ball lies in all three rings. Every other ball would make one or two rings uneven.',
    },
    {
      q: 'Why does a sticker on one of the three big squares stop a QR code from working?',
      options: ['The phone uses the squares to find and turn the code', 'The web address is stored there', 'The squares hold all the spare numbers'],
      answer: 0,
      why: 'The squares carry no text. They show where the code begins and how it is turned. Without them the reading does not even start.',
    },
  ],
  sources: [
    { title: 'Error Detecting and Error Correcting Codes', by: 'R. W. Hamming', year: 1950, url: 'https://archive.org/details/bstj29-2-147' },
    { title: 'A Mathematical Theory of Communication', by: 'C. E. Shannon', year: 1948, url: 'https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf' },
    { title: 'Error Correction Feature (QRcode.com)', by: 'DENSO WAVE', url: 'https://www.qrcode.com/en/about/error_correction.html' },
    { title: 'How to calculate a check digit manually', by: 'GS1', url: 'https://www.gs1.org/services/how-calculate-check-digit-manually' },
    { title: 'A History of Channel Coding in Aeronautical Mobile Telemetry and Deep-Space Telemetry', by: 'M. D. Rice', year: 2024, url: 'https://doi.org/10.3390/e26080694' },
    { title: 'Creating a QR Code step by step', by: 'Project Nayuki', url: 'https://www.nayuki.io/page/creating-a-qr-code-step-by-step' },
  ],
};
