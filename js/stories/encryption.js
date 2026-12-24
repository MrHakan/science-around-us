export default [
  {
    slug: 'how-can-you-share-a-secret-while-everybody-listens',
    q: 'How can you share a secret while everybody listens?',
    path: ['encryption', 'internet'],
    answer: 'Let the other person send you an open padlock. You snap it shut around your secret, and only the one who holds the key can open it. On the internet the padlock is a pair of numbers. Everybody may know them, but nobody can work out the key from them in any useful time.',
    steps: [
      { title: 'A postcard has no secrets', text: 'Ada wants to tell Ben a number. She writes it on a card, and the card goes past a listener. On the internet every message passes many machines on its way, and each of them could read along.', view: 'letter', set: { mode: 'letter', how: 'card', m: 1234 }, act: 'send', hold: 11, memos: [{ at: 'listener', title: 'Reads everything', text: 'We assume the worst: a listener who sees and copies all that passes.' }] },
      { title: 'A key has to travel too', text: 'So Ada locks her box. But Ben needs the key, and the key goes the same way. The listener makes a copy, waits for the box and opens it. For two thousand years this was the weak point of secret writing.', view: 'letter', set: { how: 'key' }, act: 'send', hold: 15, memos: [{ at: 'key', title: 'Copied', text: 'Whoever sees the key can also open the box.' }] },
      { title: 'Send the lock, keep the key', text: 'Now Ben sends an open padlock instead. Anyone may look at it. Ada snaps it shut around the box, and from this moment not even she can open it. The listener can shake the box, and that is all.', view: 'letter', set: { how: 'lock' }, act: 'send', hold: 16, memos: [{ at: 'benKey', title: 'Never sent', text: 'The key stays with Ben. That is the whole trick.' }] },
      { title: 'A lock made of numbers', text: 'In the lab the open lock is the pair 3,233 and 17. Ada multiplies seventeen times her 1,234 together and keeps what is left after dividing by 3,233: the number 2,183. Ben reverses this with his key, 2,753.', view: 'middle', act: 'send', speed: 0.8, hold: 16, memos: [{ at: 'box', title: 'Scrambled', text: 'Real locks use numbers with more than six hundred digits.' }] },
      { title: 'What the thief would need', text: 'Whoever can split 3,233 into two factors can work out the key. Here is a smaller example. The computer lays 899 tiles in rows of 2, 3, 5 and so on. As long as red tiles are left over, it is not a factor.', view: 'tiles', set: { mode: 'tiles', n: '899' }, act: 'lay', hold: 14, memos: [{ at: 'rest', title: 'The last row', text: 'The tenth try fits: 31 full rows of 29.' }] },
      { title: 'Easy one way, hopeless back', text: 'Multiplying 29 by 31 takes seconds. Finding them again takes many tries, and each extra digit makes it worse. For 60 digits this simple search would take hundreds of millions of years. Cleverer ways exist, but for 617 digits none is known that is fast enough.', view: 'tiles', set: { long: 60 }, ease: 5, hold: 15, memos: [{ at: 'square', title: 'No proof', text: 'Nobody has shown that a fast way cannot exist. It has only never been found.' }] },
    ],
    sources: [
      { title: 'A Method for Obtaining Digital Signatures and Public-Key Cryptosystems', by: 'R. L. Rivest et al.', year: 1978, url: 'https://people.csail.mit.edu/rivest/Rsapaper.pdf' },
      { title: 'New Directions in Cryptography', by: 'W. Diffie, M. E. Hellman', year: 1976, url: 'https://ee.stanford.edu/~hellman/publications/24.pdf' },
      { title: 'Comparing the difficulty of factorization and discrete logarithm: a 240-digit experiment', by: 'F. Boudot et al.', year: 2020, url: 'https://eprint.iacr.org/2020/697' },
    ],
  },
  {
    slug: 'what-does-the-padlock-in-the-browser-do',
    q: 'What does the little padlock in the browser do?',
    path: ['encryption', 'internet'],
    answer: 'It says two things: nobody on the way can read along, and the site at the other end really owns this address. Your browser and the site agree on a secret in public within a tenth of a second. The padlock does not say that the owner is honest.',
    steps: [
      { title: 'A café with free Wi-Fi', text: 'Without protection your password goes through the air like this card. The owner of the Wi-Fi could read it, and so could every machine on the way. The padlock means that the site and your browser scramble everything first.', view: 'letter', set: { mode: 'letter', how: 'card', m: 1234 }, act: 'send', hold: 11, memos: [{ at: 'listener', title: 'Someone in between', text: 'You never know who is listening.' }] },
      { title: 'A secret mixed in public', text: 'But the two have never met. How do they agree on a secret? Think of paint. Both start with the same yellow, which anybody may know. Each adds a secret colour behind a screen and tells nobody about it.', view: 'mix', set: { mode: 'mix', ada: 590, ben: 1590 }, act: 'stir', speed: 0.55, hold: 10, memos: [{ at: 'public', title: 'Known to all', text: 'It is even written in the rules of the internet.' }] },
      { title: 'Only mixtures cross over', text: 'Now they swap the mixtures in the open: Ada’s orange and Ben’s green. The listener takes a sample of each. But from orange nobody can pour the red back out, just as numbers mixed in this way cannot be taken apart.', view: 'cups', act: 'stir', hold: 11, memos: [{ at: 'board', title: 'Samples', text: 'The listener now has everything that was sent.' }] },
      { title: 'The same colour at both ends', text: 'Each adds their own secret colour once more. Now both have yellow, red and blue in the pot, and so the same shade. The listener can only mix the samples, and there is too much yellow in it. The shade is wrong.', view: 'mix', act: 'stir', hold: 17, memos: [{ at: 'left', title: 'Same shade', text: 'In the readings below, both work out the same number.' }] },
      { title: 'Is it really the shop?', text: 'One hole is left: a thief could pretend to be Ben. So the site shows a certificate, signed by an office that your browser trusts and that has checked the address. If the signature does not fit, you see a warning.', view: 'mix', hold: 14, memos: [{ at: 'right', title: 'Who are you?', text: 'The signature uses Ben’s kind of lock the other way round: only he can make it, all can check it.' }] },
      { title: 'What the padlock does not say', text: 'A swindler can get a certificate too, for an address of their own. Then your line to the swindler is perfectly private. So look at the address itself, letter by letter. Some browsers now show another sign instead of a padlock.', view: 'letter', set: { mode: 'letter', how: 'lock' }, act: 'send', hold: 15, memos: [{ at: 'ben', title: 'Private is not honest', text: 'The lock protects the way, not the goal.' }] },
    ],
    sources: [
      { title: 'RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3', by: 'E. Rescorla', year: 2018, url: 'https://www.rfc-editor.org/rfc/rfc8446' },
      { title: 'New Directions in Cryptography', by: 'W. Diffie, M. E. Hellman', year: 1976, url: 'https://ee.stanford.edu/~hellman/publications/24.pdf' },
      { title: 'An Update on the Lock Icon', by: 'Chromium Blog', year: 2023, url: 'https://blog.chromium.org/2023/05/an-update-on-lock-icon.html' },
    ],
  },
  {
    slug: 'why-is-a-long-password-better-than-a-complicated-one',
    q: 'Why is a long password better than a complicated one?',
    path: ['encryption', 'chance'],
    answer: 'A thief’s computer tries out passwords one after another. Strange signs give each place more choices, but every extra place multiplies the work again. Sixteen random small letters are far harder to guess than ten of the wildest signs. A password that others use too is worthless, however long it is.',
    steps: [
      { title: 'A wheel for every letter', text: 'Eight wheels with 26 letters each: 200 thousand million possible words. The thief has stolen a badly guarded list and lets one fast graphics card guess. We turn the wheels slowly. The card is through half of them in less than a second.', view: 'lock', set: { mode: 'lock', kind: 'lower', len: 8, who: 'fast', known: false }, hold: 13, memos: [{ at: 'thief', title: 'No magic', text: 'It scrambles guess after guess and compares with the stolen list.' }] },
      { title: 'More signs help a little', text: 'Now each wheel has 94 signs: capitals, digits, brackets. That makes thirty thousand times more passwords, and the thief needs about five hours. For somebody asleep in bed that is still no protection.', view: 'wheels', set: { kind: 'all' }, hold: 12, memos: [{ at: 'last', title: '94 instead of 26', text: 'We drew only some of the signs.' }] },
      { title: 'More wheels help a lot', text: 'Back to simple letters, but sixteen of them. Every new wheel multiplies the work by 26. Now the same card needs more than four thousand years, and you do not need a single odd sign.', view: 'lock', set: { kind: 'lower', len: 16 }, ease: 4, hold: 14, memos: [{ at: 'first', title: 'Hardly ever moves', text: 'It turns one letter further only when all the others have been round.' }] },
      { title: 'Words are easier to keep in mind', text: 'Take six words instead, drawn by dice from a list of 7,776. The thief may know the list and still needs over twenty thousand years. It must be the dice that choose. A line from a song is quickly guessed.', view: 'lock', set: { kind: 'words', len: 6 }, hold: 14, memos: [{ at: 'wheel', title: 'Not letters but words', text: 'Each word counts like one wheel with 7,776 places.' }] },
      { title: 'Everybody’s favourite', text: 'This password is as long as before, but it stands on a list of passwords that were stolen elsewhere. Thieves try these lists first. It is gone in a moment. The same happens if you use one password for many sites and one of them is robbed.', view: 'lock', set: { known: true }, hold: 14, memos: [{ at: 'thief', title: 'Known ones first', text: 'Lists with thousands of millions of real passwords go round.' }] },
      { title: 'How the site can help', text: 'At the login page nobody can try millions: after a hundred wrong tries it should lock. And a careful site stores its list so that every single guess costs a lot of work. Then even eight small letters last for days.', view: 'lock', set: { known: false, kind: 'lower', len: 8, who: 'slow' }, hold: 14, memos: [{ at: 'thief', title: 'A million times slower', text: 'The same kind of machine, but the list is well guarded.' }] },
    ],
    sources: [
      { title: 'Digital Identity Guidelines: Authentication and Authenticator Management (SP 800-63B-4)', by: 'National Institute of Standards and Technology', year: 2025, url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' },
      { title: 'New Wordlists for Random Passphrases', by: 'J. Bonneau, Electronic Frontier Foundation', year: 2016, url: 'https://www.eff.org/deeplinks/2016/07/new-wordlists-random-passphrases' },
      { title: 'The 2026 Password Table: How Fast Can a Hacker Crack Your Password?', by: 'Hive Systems', url: 'https://www.hivesystems.com/blog/are-your-passwords-in-the-green' },
    ],
  },
];
