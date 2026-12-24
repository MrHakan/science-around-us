export default {
  id: 'digital-images',
  title: 'A photo made of numbers',
  field: 'physics',
  simple: [
    'A digital photo is a grid of points, and each point is three numbers: how much red, green and blue.',
    'A JPEG file leaves out fine ripples that your eye hardly sees, square by square, so it needs a tenth of the room.',
    'Packing without any loss works only where something repeats, as in a drawing or a text.',
  ],
  sections: [
    {
      title: 'Points and steps',
      body: [
        '<p>Lay a fine grid over a picture and note one colour for each field. That is a digital photo. Each field is a <span class="term" data-def="One point of a digital picture. It has one colour and no detail inside.">pixel</span>. A phone photo has about twelve million of them, a large television eight million.</p>',
        '<p>Each point gets three numbers, one each for red, green and blue. Each number runs from 0 to 255, because eight binary digits, a <span class="term" data-def="Eight binary digits. A byte can stand for 256 different values.">byte</span>, can tell 256 steps apart. All three at 255 make white, all three at 0 make black. Together there are almost 17 million colours.</p>',
        '<p>So a photo has two kinds of fineness. How many points there are decides about detail. How many steps there are decides whether a sky looks smooth or breaks into bands.</p>',
      ].join(''),
    },
    {
      title: 'Leaving out what nobody misses',
      body: [
        '<p>Thirty-six million bytes for each photo would fill a phone quickly. But neighbouring points are usually alike, and the eye is bad at very fine ripples. It is even worse at fine changes of colour than of brightness. The JPEG method uses all of this.</p>',
        '<p>It cuts the picture into squares of eight by eight points. Each square is described as a mix of 64 wave patterns, from plain to finely chequered. So far nothing is lost: it is only another way of writing the same square.</p>',
        '<p>Then every share is rounded, and this is where something is lost. The fine patterns are rounded roughly, so most of them become zero. Long rows of zeros can be written very briefly. The quality setting of a camera says how rough the rounding is.</p>',
        '<p>If it is too rough, only the plain pattern and one or two slopes are left in each square. Neighbouring squares are rounded without regard to each other, and their edges show.</p>',
      ].join(''),
    },
    {
      title: 'Packing without loss',
      body: [
        '<p>Some things must come back exactly: a text, a bank statement, a program. For them there are two old tricks. The first is to write repetitions briefly: not the thing again, but “the same as before, forty times”.</p>',
        '<p>The second is to give frequent signs short names and rare signs long ones. Morse did this for letters: E is a single dot. In 1952 David Huffman found the best way to choose such names, and his method is still in every PNG, ZIP and JPEG file.</p>',
        '<p>Claude Shannon showed that there is a floor. The more surprising a message is, the less it can be shrunk. Numbers drawn by lot are nothing but surprise. This measure of surprise is called <span class="term" data-def="A measure of how much surprise a message holds. It sets the limit for packing without loss.">entropy</span>, like its relative in the study of heat.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: [
        '<p><strong>The photo</strong> is a made-up one. The lab calculates a lighthouse with clouds, waves and grass, 72 by 48 points. In a real camera each point of the sensor sees only one colour through a tiny filter, and the two missing numbers are guessed from the neighbours.</p>',
        '<p><strong>The JPEG</strong> follows the real steps: brightness and two colour parts, the colours at half the fineness, blocks of eight by eight, the usual rounding tables of the standard, and the best Huffman code for the result. We compared it with a common program. The sizes differ by a few per cent. We leave out the header of the file, about 340 bytes, which hardly matters for a large photo but would for this tiny one.</p>',
        '<p>A share <i>F</i> of a pattern is stored as the whole number nearest to <i>F</i>/<i>q</i>. The step <i>q</i> is 16 for the coarsest pattern and about 100 for the finest at quality 50.</p>',
        '<p>Newer formats such as HEIC, WebP and AVIF guess each square from its neighbours and store only the difference. They need a quarter to a half less room and smooth the seams afterwards.</p>',
        '<p><strong>The rods</strong> use a simple packing: runs in each row and one Huffman code for colours and one for lengths. PNG and ZIP also find longer repeated patterns, and PNG first subtracts neighbours from each other. Real photos shrink a little in this way, to about half.</p>',
      ].join(''),
    },
    {
      title: 'A baby, 176 points wide',
      body: [
        '<p>In 1957 Russell Kirsch in the United States built a machine that scanned a small photo into a computer. The picture showed his three-month-old son. It had 176 points on each side.</p>',
        '<p>From such experiments came satellite pictures, scanners in hospitals and barcodes. The JPEG standard was agreed in 1992. It was made for telephone lines and early computers, and it is still the most common way to store a photo.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Messenger apps squeeze every photo again before sending it, so a picture passed on many times looks worn.',
    'A photo of a page of text is larger than the text itself by a factor of a thousand.',
    'Zooming into a photo with two fingers makes the points larger, but it never adds detail.',
    'A screenshot saved as PNG has clean letters, as JPEG it has grey smudges around them.',
    'A dark sky in a film sometimes shows steps instead of a smooth change: too few steps from dark to light.',
  ],
  misconception: {
    wrong: 'More megapixels always make a better photo.',
    right: 'More points only help if the lens is sharp and enough light falls on each point. Small points collect little light, and the picture gets grainy.',
  },
  relation: {
    formula: 'bytes = width × height × 3',
    meaning: 'Without squeezing, every point needs three bytes, one each for red, green and blue. Everything beyond that is clever writing.',
  },
  tryThis: [
    'Set “Points across” to 9 and guess what the picture shows. Then go up step by step.',
    'Pull “Pull the colours apart” to the right and look for the red bands of the tower in the blue picture.',
    'Choose “Squeezed as a JPEG” and press “Squeeze harder and harder”. At what quality do you first see squares?',
    'Choose “Packed without loss” and compare “A drawing” with “Pure chance”.',
  ],
  predict: {
    question: 'You squeeze the photo from quality 90 down to 75. What happens to the size of the file and to the picture?',
    options: ['Half the size, clearly worse', 'Much smaller, hardly any difference', 'Hardly smaller, hardly any difference'],
    answer: 1,
    check: 'Choose “Squeezed as a JPEG” and pull “Quality” from 90 to 75. Watch the bytes and the picture.',
    explain: 'The file shrinks by about two fifths. What goes are the finest patterns, and the eye hardly sees them. Only far below that do squares appear.',
  },
  quiz: [
    {
      q: 'A photo is too small. Can a program bring back the detail by adding points?',
      options: ['No, it can only guess what might have been there', 'Yes, the detail is hidden in the file', 'Yes, but only from a JPEG'],
      answer: 0,
      why: 'What was never recorded is not in the file. A program can fill in smooth or likely points, but these are inventions, even if they look good.',
    },
    {
      q: 'Where does a JPEG lose something?',
      options: ['When the picture is cut into squares', 'When the squares are written as patterns', 'When the shares of the patterns are rounded'],
      answer: 2,
      why: 'Cutting and rewriting can be undone exactly. Rounding cannot: once a share has become zero, nobody knows what it was.',
    },
    {
      q: 'Which of these can be packed best without any loss?',
      options: ['A photo of a meadow', 'A plan in five plain colours', 'A list of numbers drawn by lot'],
      answer: 1,
      why: 'In a plan long rows of points are exactly equal, and one can say them once. Grass and chance hardly ever repeat.',
    },
  ],
  sources: [
    { title: 'Computer Networks: A Systems Approach, section 7.2: Multimedia Data', by: 'L. Peterson, B. Davie', url: 'https://book.systemsapproach.org/data/multimedia.html' },
    { title: 'Digital Compression and Coding of Continuous-Tone Still Images (Recommendation T.81)', by: 'International Telecommunication Union', year: 1992, url: 'https://www.w3.org/Graphics/JPEG/itu-t81.pdf' },
    { title: 'Portable Network Graphics (PNG) Specification (Third Edition)', by: 'World Wide Web Consortium', year: 2025, url: 'https://www.w3.org/TR/png-3/' },
    { title: 'RFC 1951: DEFLATE Compressed Data Format Specification', by: 'P. Deutsch', year: 1996, url: 'https://www.rfc-editor.org/rfc/rfc1951' },
    { title: 'A Mathematical Theory of Communication', by: 'C. E. Shannon', year: 1948, url: 'https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf' },
    { title: 'Fiftieth Anniversary of First Digital Image Marked', by: 'National Institute of Standards and Technology', year: 2007, url: 'https://www.nist.gov/news-events/news/2007/05/fiftieth-anniversary-first-digital-image-marked' },
  ],
};
