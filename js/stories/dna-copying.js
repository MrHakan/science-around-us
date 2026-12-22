export default [
  {
    slug: 'how-does-a-cell-copy-its-dna',
    q: 'How does a cell copy three billion letters almost without a mistake?',
    path: ['dna-copying', 'dna-protein', 'cell-division'],
    answer: 'It unzips the DNA ladder and builds a new half onto each side. Each letter fits only one partner, so the old half dictates the new one. The copying enzyme checks every letter it adds, and a repair crew checks again. About one mistake in a billion letters is left.',
    steps: [
      { title: 'Unzip the ladder', text: 'DNA is a twisted ladder. Every rung is a pair of letters, and only two pairs fit: A with T, G with C. A ring of proteins pulls the ladder open. Now both halves show which letters are missing.', view: 'home', set: { mode: 'fork', checks: 'proof', speed: 1 }, memos: [{ at: 'unzip', title: 'The unzipper', text: 'It opens some 30 rungs every second.' }] },
      { title: 'Fill in the missing half', text: 'A copying enzyme slides along each half and adds the matching letters. In the end there are two ladders, each half old and half new (orange).', view: 'fork', memos: [{ at: 'lead', title: 'The copier', text: 'It can only add to one end of a strand. The golden ring keeps it from falling off.' }] },
      { title: 'One side goes in pieces', text: 'The two halves run in opposite directions, but a copier can work in only one of them. On the lower side it has to move away from the fork, jump back and start again. Another enzyme glues the pieces together.', view: 'pieces', hold: 15, memos: [{ at: 'lag', title: 'Working backwards', text: 'Real pieces are 100 to 200 letters long. Here they have eight.' }, { at: 'glue', title: 'The glue', text: 'It closes the gap to the piece before.' }] },
      { title: 'A wrong letter does not fit', text: 'Now and then a wrong letter slips in. It sits badly, and the copier feels that. It stops, takes one step back, cuts the letter out and tries again.', view: 'fork', act: 'slip', speed: 0.4, hold: 11, memos: [{ at: 'error', title: 'Out with it', text: 'This is called proofreading. It catches about 99 of 100 slips.' }] },
      { title: 'A thousand books, no checks', text: 'Written out, your DNA fills about a thousand thick books. Without any checks, a cell would leave about 31 misprints in every single one, each time it divides.', view: 'library', set: { mode: 'library', checks: 'none' }, memos: [{ at: 'book', title: 'Four letters, nothing else', text: 'Reading one letter per second, day and night, would take you almost a hundred years.' }] },
      { title: 'One misprint in the library', text: 'Proofreading brings it down to one in every third book. Then a repair crew runs its hands over the new copy and mends what still sticks out. About one misprint is left in the whole library.', view: 'shelf', set: { checks: 'both' }, hold: 15, memos: [{ at: 'stray', title: 'The one that got away', text: 'Most do nothing. A few cause disease, and over many generations, some drive evolution.' }] },
    ],
    sources: [
      { title: 'DNA Replication Fidelity', by: 'T. A. Kunkel', year: 2004, url: 'https://doi.org/10.1074/jbc.R400006200' },
      { title: 'Fidelity of DNA replication—a matter of proofreading', by: 'A. Bębenek, I. Ziuzia-Graczyk', year: 2018, url: 'https://doi.org/10.1007/s00294-018-0820-1' },
      { title: 'Biology 2e, section 14.5: DNA Replication in Eukaryotes', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/14-5-dna-replication-in-eukaryotes' },
    ],
  },
  {
    slug: 'how-can-a-hair-solve-a-crime',
    q: 'How can a single hair lead to a criminal?',
    path: ['dna-copying', 'evidence', 'inheritance'],
    answer: 'The root of a hair holds a few cells with DNA. A machine copies chosen places in it until there are billions of them. Then their lengths are compared with those of a suspect. If about twenty places agree, no other person on Earth is likely to match, except an identical twin.',
    steps: [
      { title: 'A hair on a jacket', text: 'The hair itself is dead material with hardly any usable DNA. But a hair that was pulled out has a root, and the root has living cells. Even so, there is far less than a millionth of a gram to work with.', view: 'hair', set: { mode: 'pcr', cycles: 0, minutes: 0, places: 5 }, memos: [{ at: 'root', title: 'The root', text: 'Each cell holds six millionths of a millionth of a gram of DNA.' }] },
      { title: 'Heat splits it, cold starts it', text: 'So we copy it. At 95 °C the two halves of the DNA come apart. At 60 °C short starters (orange) find the place we are interested in. At 72 °C an enzyme fills in the missing half. One has become two.', view: 'pcr', set: { cycles: 0.98 }, ease: 10, hold: 15, memos: [{ at: 'block', title: 'Hot, cool, warm', text: 'The enzyme comes from a bacterium in hot springs. It survives the heat.' }, { at: 'primer', title: 'A starter', text: 'It fits only at this place, so only this place is copied.' }] },
      { title: 'Two, four, eight', text: 'Every round doubles the number. Ten rounds make a thousand, twenty a million, thirty a billion. After two hours there is plenty of DNA.', set: { cycles: 30 }, ease: 8, hold: 14, memos: [{ at: 'crowd', title: 'A billion copies', text: 'All of the same few places. The rest of the DNA was never copied.' }] },
      { title: 'A race through jelly', text: 'At the chosen places, a short word is repeated, and the number of repeats differs from person to person. More repeats make a longer piece. Electricity pulls the pieces through a jelly, and short ones run ahead.', view: 'gel', set: { mode: 'gel', minutes: 30 }, ease: 8, hold: 15, memos: [{ at: 'lanes', title: 'The hair', text: 'Two bands for each place: one from the mother, one from the father.' }] },
      { title: 'Who fits?', text: 'Each colour is one place. Suspect C agrees with the hair everywhere. B agrees in some places: he is C’s brother and got some of the same pieces. A shares a band or two by pure chance.', view: 'bands', set: { minutes: 50 }, memos: [{ at: 'match', title: 'Same height, same length', text: 'The green lines help you compare.' }, { at: 'other', title: 'No match', text: 'One clear difference is enough to clear A.' }] },
      { title: 'How sure is sure?', text: 'One place alone proves little: about one stranger in thirteen would match. But the chances multiply. With 13 places, a stranger matches in fewer than one of a million billion cases. It still only shows whose hair it is, not how it got there.', view: 'gel', set: { places: 13 }, ease: 5, hold: 16, memos: [{ at: 'suspect', title: 'It is C’s hair', text: 'C may have hung the jacket next to it an hour before. DNA cannot tell.' }] },
    ],
    sources: [
      { title: 'The future of forensic DNA analysis', by: 'J. M. Butler', year: 2015, url: 'https://doi.org/10.1098/rstb.2014.0252' },
      { title: 'PCR in Forensic Science: A Critical Review', by: 'C. McDonald et al.', year: 2024, url: 'https://doi.org/10.3390/genes15040438' },
      { title: 'Biology 2e, section 17.1: Biotechnology', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/17-1-biotechnology' },
    ],
  },
];
