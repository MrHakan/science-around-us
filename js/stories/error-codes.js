export default [
  {
    slug: 'why-does-a-qr-code-work-when-part-of-it-is-covered',
    q: 'Why does a QR code still work when part of it is covered?',
    path: ['error-codes', 'internet'],
    answer: 'Because it says more than it needs to. Besides the text, the pattern holds extra numbers that are worked out from the text by a rule. If some of the numbers are damaged, there is only one text that fits the rest. The phone works it out. Up to about a third of a code can be repaired in this way.',
    steps: [
      { title: 'A pattern of numbers', text: 'This is a real QR code. Its tiles spell 44 numbers, and only 16 of them carry the text. The other 28 are spare. Your own phone could read this board: it says “Hello, world!”.', view: 'qr', set: { mode: 'qr', dirt: 0, spot: 'low', level: 'H' }, hold: 12, memos: [{ at: 'reader', title: 'Read and checked', text: 'The phone tests whether all 44 numbers obey the rule.' }] },
      { title: 'A sticker goes on', text: 'Now a sticker covers twelve per cent of the tiles. All the hidden tiles are read as white, so the numbers they belong to come out wrong. We painted those red. The phone still reads the text.', view: 'close', set: { dirt: 12 }, ease: 4, hold: 13, memos: [{ at: 'sticker', title: 'Red means damaged', text: 'One wrong tile spoils the whole number of eight tiles.' }] },
      { title: 'How it finds the mistakes', text: 'The phone does not know which numbers are wrong. It only sees that they do not fit together. Then it looks for the smallest change that makes all of them fit again. As long as few are damaged, there is exactly one answer.', view: 'qr', hold: 14, memos: [{ at: 'reader', title: 'Like a misspelt word', text: 'You read “elephnat” correctly, because no other word is so close.' }] },
      { title: 'Too much', text: 'The sticker grows to a quarter of the pattern. Now more than 14 numbers are damaged, and that is the limit for this code. There is no longer one clear answer, and the phone gives up.', view: 'qr', set: { dirt: 25 }, ease: 5, hold: 14, memos: [{ at: 'sticker', title: 'Past the limit', text: 'Watch the bar in the chart cross the line.' }] },
      { title: 'Fewer spare numbers', text: 'Every code can be printed with more or fewer spare numbers. With few of them there is room for a longer text, but the code repairs only 4 damaged numbers. Then a small sticker is already too much.', view: 'qr', set: { level: 'L', dirt: 12 }, ease: 2, hold: 13, memos: [{ at: 'tiles', title: 'Same text', text: 'The pattern looks different, because the spare numbers are different.' }] },
      { title: 'The one thing you must not cover', text: 'Back to most spare numbers, and a small sticker on one of the big squares. The text is not even touched, and still nothing works. The three squares tell the phone where the code begins. Without them it does not start reading.', view: 'qr', set: { level: 'H', spot: 'eye', dirt: 5 }, ease: 2, hold: 14, memos: [{ at: 'sticker', title: 'Not repairable', text: 'That is why logos sit in the middle and not on a corner.' }] },
    ],
    sources: [
      { title: 'Error Correction Feature (QRcode.com)', by: 'DENSO WAVE', url: 'https://www.qrcode.com/en/about/error_correction.html' },
      { title: 'Creating a QR Code step by step', by: 'Project Nayuki', url: 'https://www.nayuki.io/page/creating-a-qr-code-step-by-step' },
      { title: 'History of QR Code', by: 'DENSO WAVE', url: 'https://www.qrcode.com/en/history/' },
    ],
  },
  {
    slug: 'what-is-the-last-digit-under-a-barcode-for',
    q: 'What is the last digit under a barcode for?',
    path: ['error-codes', 'evidence'],
    answer: 'It is a guard. The last digit is worked out from the twelve before it, so that a certain sum always ends in zero. If a digit is misread or typed wrongly, the sum no longer fits and the till beeps. It cannot say which digit is wrong, only that something is.',
    steps: [
      { title: 'Cubes for every digit', text: 'Each digit is turned into cubes: the first digit counts once, the second three times, the third once again, and so on. Together this barcode makes 90 cubes, exactly nine full rows of ten. That is no accident.', view: 'bar', set: { mode: 'bar', slip: 'none' }, hold: 13, memos: [{ at: 'check', title: 'The last digit', text: 'It was chosen so that the last row is full.' }] },
      { title: 'One digit is wrong', text: 'The bars are smudged and the cashier types the number. The eighth digit goes wrong. Now two cubes are left over, shown in red. The till does not know the right number, but it knows that this one cannot be right.', view: 'cubes', set: { slip: 'one', place: 8 }, hold: 13, memos: [{ at: 'left', title: 'Left over', text: 'No single wrong digit can ever escape.' }] },
      { title: 'Two neighbours change places', text: 'People often swap two digits when they type. If every digit counted the same, the sum would not change and nobody would notice. That is why every second digit counts three times. The swap shows.', view: 'bar', set: { slip: 'swap', place: 3 }, hold: 13, memos: [{ at: 'typed', title: 'Swapped here', text: 'A 0 and a 6 have changed places.' }] },
      { title: 'A gap in the guard', text: 'But it is not perfect. If two neighbours differ by exactly five, like this 3 and 8, a swap changes the sum by ten. The rows stay full, and the till accepts a wrong number.', view: 'cubes', set: { place: 5 }, hold: 13, memos: [{ at: 'left', title: 'Nothing left over', text: 'Of all possible swaps of different digits, one in nine slips through.' }] },
      { title: 'Noticing is cheap', text: 'One extra digit catches almost every slip, and scanning again costs nothing. Bank accounts, books, tickets and credit cards have such digits too. When nobody can ask again, one needs a code that also repairs.', view: 'bar', set: { slip: 'none' }, hold: 13, memos: [{ at: 'bars', title: 'Two ways to read', text: 'The bars and the digits below say the same.' }] },
    ],
    sources: [
      { title: 'How to calculate a check digit manually', by: 'GS1', url: 'https://www.gs1.org/services/how-calculate-check-digit-manually' },
      { title: 'Error Detecting and Error Correcting Codes', by: 'R. W. Hamming', year: 1950, url: 'https://archive.org/details/bstj29-2-147' },
    ],
  },
  {
    slug: 'how-can-a-machine-repair-a-message-it-has-never-seen',
    q: 'How can a machine repair a message it has never seen?',
    path: ['error-codes', 'internet'],
    answer: 'The sender hides a rule in the message. Here three rings must each hold an even number of dark balls. If one ball changes on the way, some rings become uneven, and only one ball lies in just those rings. So the machine knows which ball to turn back, without knowing what was sent.',
    steps: [
      { title: 'Four balls and three guards', text: 'Balls 1 to 4 are the message, dark for one and light for zero. Balls 5, 6 and 7 are guards. The sender picks their colours so that every ring holds an even number of dark balls. All rings are green.', view: 'rings', set: { mode: 'rings', word: 6, flip: 0, flip2: 0 }, hold: 13, memos: [{ at: 'ring', title: 'Count the dark ones', text: 'Two in this ring, or four, or none.' }] },
      { title: 'One ball changes', text: 'On the way a spark, a scratch or a weak signal changes ball 3. Now two rings are uneven and turn red, one stays green. Only one ball lies in both red rings but not in the green one.', view: 'rings', set: { flip: 3 }, hold: 13, memos: [{ at: 'badball', title: 'It must be this one', text: 'Each ball has its own pattern of rings.' }] },
      { title: 'Turned back', text: 'A ball can only be dark or light. So once the place is known, the repair is easy: turn it round. All rings are green again. The machine never asked the sender and never knew the message.', view: 'ball', act: 'fix', hold: 12, memos: [{ at: 'badball', title: 'Repaired', text: 'It works in the same way if a guard changes.' }] },
      { title: 'Two mistakes are too many', text: 'Now two balls change, 3 and 6. The rings point to a third ball that is innocent. The machine would turn it and make things worse. Every code has such a limit, and it must fit the noise.', view: 'rings', set: { flip2: 6 }, hold: 13, memos: [{ at: 'badball', title: 'Wrong suspect', text: 'For two mistakes one needs more guards.' }] },
      { title: 'Clever instead of loud', text: 'You could also send every ball three times and let the majority decide. That takes twelve balls instead of seven. With little noise it protects a bit better, but it costs far more. The chart compares them.', view: 'rings', set: { flip2: 0, noise: 2 }, ease: 3, hold: 14, memos: [{ at: 'middle', title: 'In all three rings', text: 'Three red rings would point here.' }] },
      { title: 'From far away', text: 'When Voyager 2 flew past Uranus and Neptune, its pictures were protected by stronger codes of this kind. A signal from Neptune needs four hours, so asking again was no use. Films, phones and memory cards use such codes too.', view: 'rings', set: { word: 11, flip: 5 }, hold: 14, memos: [{ at: 'badball', title: 'Every second', text: 'Radio links repair masses of small mistakes without your noticing.' }] },
    ],
    sources: [
      { title: 'Error Detecting and Error Correcting Codes', by: 'R. W. Hamming', year: 1950, url: 'https://archive.org/details/bstj29-2-147' },
      { title: 'A History of Channel Coding in Aeronautical Mobile Telemetry and Deep-Space Telemetry', by: 'M. D. Rice', year: 2024, url: 'https://doi.org/10.3390/e26080694' },
      { title: 'A Mathematical Theory of Communication', by: 'C. E. Shannon', year: 1948, url: 'https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf' },
    ],
  },
];
