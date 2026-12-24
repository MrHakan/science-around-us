export default {
  id: 'encryption',
  title: 'Secrets in the open: encryption',
  field: 'physics',
  simple: [
    'A lock on the internet is made of numbers: everybody may see it and close it, but only one person has the key.',
    'It is safe because some sums are easy in one direction and hopeless in the other.',
    'A password is as strong as the number of guesses it needs, and every extra place multiplies that number.',
  ],
  sections: [
    {
      title: 'Hiding a message',
      body: [
        '<p>To <span class="term" data-def="To change a message by a rule so that only someone with the right key can read it.">encrypt</span> a message means to scramble it by a rule. The rule may be known to everybody. What must stay secret is the <span class="term" data-def="The secret number that scrambles a message or makes it readable again.">key</span>, a number that decides how the rule works.</p>',
        '<p>Caesar moved each letter three places along the alphabet. There are only 25 such keys, so a child can try them all. A modern key has 128 or 256 binary digits. Trying all of them is out of the question, even with every computer on Earth.</p>',
        '<p>For most of history both sides needed the same key. Somebody had to carry it from one to the other, and whoever caught the carrier could read everything. With millions of people who have never met, that does not work.</p>',
      ].join(''),
    },
    {
      title: 'A lock without a carrier',
      body: [
        '<p>In 1976 Whitfield Diffie and Martin Hellman described a way out. Two people who have never met can agree on a secret, although every word between them is overheard. It works like mixing paint: easy to mix, hopeless to separate.</p>',
        '<p>Soon after, Ronald Rivest, Adi Shamir and Leonard Adleman built an open padlock out of numbers. Such a lock has two parts. The <span class="term" data-def="The part of a lock that everybody may know. It can only scramble a message, not make it readable.">public key</span> closes it and may hang on every wall. The private key opens it and is never sent.</p>',
        '<p>The lock is built from two secret primes, numbers that only divide by one and by themselves. Their product is public. Whoever finds the two primes again has the key. For small numbers that takes seconds, but the work grows enormously with the number of digits.</p>',
      ].join(''),
    },
    {
      title: 'The sign in your browser',
      body: [
        '<p>When a page address begins with https, your browser first agrees on a fresh key with the site, by a method like the mixing of paint. Then a fast rule with that one key scrambles everything. The key is thrown away afterwards, so an old recording cannot be opened later.</p>',
        '<p>The site must also prove who it is. It shows a <span class="term" data-def="A signed statement that a certain public key belongs to a certain web address.">certificate</span>, signed by an office that your browser trusts. A signature is the padlock used in reverse. Only the owner of the private key can make it, and anyone can check it with the public one.</p>',
        '<p>Two things stay visible: which site you visit and about how much you load. And the sign tells you nothing about the owner. A false shop can have a perfectly private line.</p>',
      ].join(''),
    },
    {
      title: 'Why length beats tricks',
      body: [
        '<p>A good site does not store your password. It stores a scrambled form, called a <span class="term" data-def="A scrambled fingerprint of a password. It can be worked out from the password but not turned back.">hash</span>, that cannot be turned back. A thief who steals the list has to guess: scramble a word, compare, try the next.</p>',
        '<p>One fast graphics card can test 160 thousand million guesses a second if the site used a quick old rule. If the site used a rule that is slow on purpose, the same card manages less than ten thousand a second. For eight small letters that is the difference between a blink and several months.</p>',
        '<p>What you can do is make the pile of possible passwords larger. A richer set of signs makes each place count more. An extra place multiplies everything again. All this holds only if chance has chosen. People choose names, years and football clubs, and thieves know it.</p>',
        '<p>So let a password manager draw long random ones, a different one for each site. And switch on the second step, a code on your phone, where it is offered.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: [
        '<p><strong>The box and the paint</strong> show the real rules with tiny numbers. The lock is the textbook example of 61 × 53 with the pair 3,233 and 17. The message <i>m</i> becomes <i>m</i><sup>17</sup>, divided by 3,233, and only the remainder travels. The mixing uses powers of 2, divided by 2,579. Any phone could break both at once. Real locks also add random padding, which we leave out.</p>',
        '<p>Colours can in truth be measured and unmixed; the numbers cannot, as far as anybody knows. The colours in the lab are worked out from the secret numbers only to look at.</p>',
        '<p><strong>The tiles</strong> show the simplest search, prime after prime. We assume a million million tries a second. The best known methods are far better: a record published in 2020 split a number of 240 digits. It took as much work as one processor core does in about a thousand years. That is why real locks have 617 digits or more, or use curves instead of primes.</p>',
        '<p>A large quantum computer could split such numbers quickly. None that can do it exists yet. New locks that should withstand it were published as standards in 2024, and browsers have begun to use them.</p>',
        '<p><strong>The password lab</strong> counts blind guessing at 1.6 × 10<sup>11</sup> or 1.4 × 10<sup>5</sup> tries a second. The first is measured for one graphics card and an old rule, the second for sixteen cards and a slow one. Clever thieves try likely words first, so a password made up by a person falls much sooner than the lab says.</p>',
      ].join(''),
    },
    {
      title: 'Who had the idea first?',
      body: [
        '<p>For a long time secret writing belonged to armies and embassies. In 1883 Auguste Kerckhoffs wrote down what a good method needs: it must stay safe even if the enemy knows it, as long as the key is secret. That is still the first rule.</p>',
        '<p>The open lock was in fact invented twice. James Ellis and Clifford Cocks worked for the British secret service and had it by 1973. The public heard of this only in 1997.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A bank card proves who it is with a secret number that never leaves the chip.',
    'Messenger apps with end-to-end encryption lock on your phone and open on your friend’s, so even the company cannot read along.',
    'A car key sends a fresh code each time, so that a recorded one does not open the door again.',
    'If a site can send you your old password by mail, it has stored it badly.',
    'A warning about a certificate in the browser often means only that it has expired, but on a bank’s site you should stop.',
  ],
  misconception: {
    wrong: 'A site with a padlock can be trusted.',
    right: 'The padlock says that nobody on the way can read along and that the address is genuine. It says nothing about the people behind it.',
  },
  relation: {
    formula: '<i>N</i> = <i>s</i><sup><i>n</i></sup>',
    meaning: 'With s different signs and n places there are N possible passwords. The number of places sits in the exponent, so it counts far more than the number of signs.',
  },
  tryThis: [
    'Choose “With a key sent first” and press “Send the box”. Watch the listener open it on the way.',
    'Choose “With an open padlock” and pull “Ada’s secret number” to another value. Compare what travels with what Ben reads.',
    'Choose “A secret mixed in public” and change both secret colours. Both ends still get the same shade.',
    'Choose “Guessing a password” and find the shortest length at which small letters last for a year.',
  ],
  predict: {
    question: 'Two random passwords: ten places with all 94 signs, or sixteen small letters. Which one keeps the thief’s computer busy for longer?',
    options: ['The ten wild signs', 'The sixteen small letters', 'Both about the same'],
    answer: 1,
    check: 'Choose “Guessing a password”. Set “All signs” and 10, then “Small letters” and 16, and read the time.',
    explain: 'Ten places with 94 signs last about five years. Sixteen with 26 letters last more than four thousand. Six more wheels outweigh the richer signs.',
  },
  quiz: [
    {
      q: 'Everybody can see Ben’s open padlock. Why is the box still safe?',
      options: ['The lock closes the box but cannot open it', 'The listener is not allowed to touch it', 'Ben sends a new key every minute'],
      answer: 0,
      why: 'The public part of the lock only scrambles. To undo it one needs the private key, and that never leaves Ben.',
    },
    {
      q: 'What does the padlock in the browser promise?',
      options: ['That the shop is honest', 'That the page has no viruses', 'That nobody on the way can read along'],
      answer: 2,
      why: 'It protects the line between you and the address shown. Whether the owner of this address is honest is another question.',
    },
    {
      q: 'You add one random small letter to your password. How much longer does guessing take?',
      options: ['Twice as long', '26 times as long', 'Ten minutes longer'],
      answer: 1,
      why: 'For every password that was possible before there are now 26. The work is multiplied, not added.',
    },
  ],
  sources: [
    { title: 'New Directions in Cryptography', by: 'W. Diffie, M. E. Hellman', year: 1976, url: 'https://ee.stanford.edu/~hellman/publications/24.pdf' },
    { title: 'A Method for Obtaining Digital Signatures and Public-Key Cryptosystems', by: 'R. L. Rivest et al.', year: 1978, url: 'https://people.csail.mit.edu/rivest/Rsapaper.pdf' },
    { title: 'RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3', by: 'E. Rescorla', year: 2018, url: 'https://www.rfc-editor.org/rfc/rfc8446' },
    { title: 'Comparing the difficulty of factorization and discrete logarithm: a 240-digit experiment', by: 'F. Boudot et al.', year: 2020, url: 'https://eprint.iacr.org/2020/697' },
    { title: 'Digital Identity Guidelines: Authentication and Authenticator Management (SP 800-63B-4)', by: 'National Institute of Standards and Technology', year: 2025, url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' },
    { title: 'NIST Releases First 3 Finalized Post-Quantum Encryption Standards', by: 'National Institute of Standards and Technology', year: 2024, url: 'https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards' },
    { title: 'The Story of Non-Secret Encryption', by: 'J. H. Ellis', year: 1997, url: 'https://cryptome.org/jya/ellisdoc.htm' },
    { title: 'La cryptographie militaire', by: 'A. Kerckhoffs', year: 1883, url: 'https://www.petitcolas.net/kerckhoffs/index.html' },
  ],
};
