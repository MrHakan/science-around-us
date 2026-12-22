export default [
  {
    slug: 'how-can-a-vaccine-protect-everyone',
    q: 'How can a vaccine protect people who never got it?',
    path: ['immunity', 'microbes'],
    answer: 'A germ needs a chain of people to travel along. A vaccinated person usually does not catch it and so does not pass it on. When enough people are vaccinated, most chains break after a few links, and the germ dies out before it reaches babies or sick people who cannot be vaccinated.',
    steps: [
      { title: 'One sick person comes to town', text: 'Here live 196 people, and one of them is ill. With this germ each sick person infects about three others, as long as nobody is protected. The small figures are babies, too young for the vaccine.', view: 'home', set: { mode: 'town', vacc: 0, r0: 3, day: 1 }, memos: [{ at: 'zero', title: 'The first case', text: 'The flying red dots are contacts close enough to infect.' }] },
      { title: 'Without a vaccine', text: 'One becomes three, three become nine. After about two weeks many are ill at once, and that is hard on hospitals. In the end 181 of 196 people have had it. Blue figures have recovered.', set: { day: 17 }, ease: 9, hold: 14, memos: [{ at: 'wave', title: 'Red: sick right now', text: 'The curve below shows the whole wave.' }] },
      { title: 'Half of the town is vaccinated', text: 'Green figures are vaccinated. The germ still finds a way through, but it has to search. This time 34 people fall ill instead of 181, although nobody else has changed anything.', set: { vacc: 50, day: 30 }, ease: 6, hold: 14, memos: [{ at: 'blocked', title: 'A dead end', text: 'A germ that lands here gets no further.' }] },
      { title: 'Enough to break the chains', text: 'Now 72 in 100 are vaccinated. Each sick person infects less than one other on average. A few cases still occur, then it is over. Most babies and other unprotected people never meet the germ.', view: 'street', set: { vacc: 72, day: 34 }, ease: 7, hold: 15, memos: [{ at: 'small', title: 'Protected by the others', text: 'This is called herd immunity.' }] },
      { title: 'Measles needs more', text: 'Some germs spread much better. One person with measles infects about fifteen others. With the same 72 in 100, nearly everyone without the vaccine catches it: 53 of 55. Only with about 95 in 100 do the chains break.', view: 'home', set: { r0: 15, day: 12 }, ease: 7, hold: 15, memos: [{ at: 'wave', title: 'It finds the gaps', text: 'That is why a small drop in measles vaccination quickly leads to outbreaks.' }] },
      { title: 'It does not work for every vaccine', text: 'Some vaccines protect mainly against severe illness, and people can still pass the germ on. Then the shield for others is weak. And tetanus comes from soil, not from people, so there everybody needs their own protection.', set: { vacc: 95, day: 12 }, ease: 5, hold: 14, memos: [{ at: 'blocked', title: 'Seen in real life', text: 'After girls were vaccinated against HPV, unvaccinated women also had fewer infections.' }] },
    ],
    sources: [
      { title: '“Herd Immunity”: A Rough Guide', by: 'P. Fine, K. Eames, D. L. Heymann', year: 2011, url: 'https://doi.org/10.1093/cid/cir007' },
      { title: 'Population-level impact and herd effects following the introduction of human papillomavirus vaccination programmes: updated systematic review and meta-analysis', by: 'M. Drolet et al.', year: 2019, url: 'https://doi.org/10.1016/S0140-6736(19)30298-3' },
      { title: 'Herd immunity, lockdowns and COVID-19', by: 'World Health Organization', url: 'https://www.who.int/news-room/questions-and-answers/item/herd-immunity-lockdowns-and-covid-19' },
    ],
  },
  {
    slug: 'why-do-you-get-a-fever',
    q: 'Why do you get a fever when you are ill?',
    path: ['immunity', 'homeostasis', 'enzymes'],
    answer: 'Your body makes the fever itself. When white blood cells find germs, they send messengers to the brain, and it sets the body’s thermostat higher. In the extra warmth many germs multiply more slowly, and white blood cells work faster. When the danger is over, the brain sets it back, and you sweat.',
    steps: [
      { title: 'A thermostat in the brain', text: 'Deep in your brain a tiny region watches the warmth of your blood and compares it with a target, like the thermostat of a heater. Normally the target is about 37 °C. The orange ring shows it.', view: 'fever', set: { mode: 'fever', hour: 0, pill: false }, memos: [{ at: 'stat', title: 'The target is set here', text: 'It can make you shiver, sweat or look for a blanket.' }] },
      { title: 'The alarm', text: 'In the drop of blood on the right, white blood cells have found germs. They release messengers, violet here, which travel with the blood to the brain. There the target is raised.', set: { hour: 3.6 }, ease: 5, hold: 14, memos: [{ at: 'target', title: 'Target: higher', text: 'The body itself is still at about 37 °C.' }] },
      { title: 'Why you freeze and shiver', text: 'Now the body is colder than the brain wants. So you feel cold, although you are warm. Your muscles shiver to make heat, and less blood flows through the skin to keep it in.', set: { hour: 4.2 }, ease: 4, hold: 14, memos: [{ at: 'shiver', title: 'Heating up', text: 'Shivering stops as soon as the new target is reached.' }] },
      { title: 'What the warmth is good for', text: 'At 39 °C many germs multiply more slowly than at 37 °C. White blood cells move and hunt faster. Fever is an old trick: even a sick lizard looks for a warmer stone.', view: 'blood', set: { hour: 12 }, ease: 7, hold: 15, memos: [{ at: 'white', title: 'Faster in the heat', text: 'It swallows germs whole.' }] },
      { title: 'Sweat means it is ending', text: 'Few germs are left and the messengers stop. The brain lowers the target back to 37 °C. Now you are too warm, so you kick off the blanket and sweat. As the sweat dries, it cools you.', view: 'head', set: { hour: 18.5 }, ease: 6, hold: 15, memos: [{ at: 'sweat', title: 'Cooling down', text: 'Drink enough, because fever and sweat cost a lot of water.' }] },
      { title: 'What fever medicine does', text: 'Fever has a price: each extra degree costs about a tenth more energy. Medicine blocks the messenger signal in the brain, so the target drops for some hours. That makes you feel better, but it does not kill any germs.', view: 'fever', set: { pill: true, hour: 12 }, ease: 4, hold: 16, memos: [{ at: 'mercury', title: 'Lower for a while', text: 'A young baby with fever, or a fever that lasts for days, should be seen by a doctor.' }] },
    ],
    sources: [
      { title: 'Fever and the thermal regulation of immunity: the immune system feels the heat', by: 'S. S. Evans, E. A. Repasky, D. T. Fisher', year: 2015, url: 'https://doi.org/10.1038/nri3843' },
      { title: 'The pathophysiological basis and consequences of fever', by: 'E. J. Walter et al.', year: 2016, url: 'https://doi.org/10.1186/s13054-016-1375-5' },
      { title: 'Thermal Restriction as an Antimicrobial Function of Fever', by: 'A. Casadevall', year: 2016, url: 'https://doi.org/10.1371/journal.ppat.1005577' },
    ],
  },
  {
    slug: 'why-do-colds-keep-coming-back',
    q: 'Why can you catch a cold again and again?',
    path: ['immunity', 'evolution', 'microbes'],
    answer: 'Because “the cold” is not one illness. More than 200 different viruses cause it. After each cold your body remembers that one virus, but its antibodies hardly fit the others. There are so many types that you keep meeting new ones, and some come back when the memory in your nose has faded.',
    steps: [
      { title: 'One name, many viruses', text: 'Every ball on this board is a different type of rhinovirus, the most common cause of colds. More than 160 are known. Other families of viruses give you colds too, so the real board would be bigger still.', view: 'wall', set: { mode: 'cold', age: 5, type: 'new' }, memos: [{ at: 'types', title: 'Never met', text: 'Coloured balls are types this five-year-old has not had yet.' }] },
      { title: 'How a cold begins', text: 'A virus lands on the lining of your nose. If it finds a dock that fits, the cell lets it in. Within hours the cell is making new viruses. Your body fights back, and you notice that as a runny nose and a sore throat.', view: 'dock', hold: 17, memos: [{ at: 'cell', title: 'A cell of the nose', text: 'Rhinoviruses like it cool: they grow best at about 33 °C, the temperature inside your nose.' }] },
      { title: 'The body learns', text: 'After about a week you have antibodies, small proteins shaped like a Y. If the same type comes back, they cover it all over. It cannot dock any more, and you stay well.', set: { type: 'old' }, ease: 1, hold: 16, memos: [{ at: 'virus', title: 'Wrapped up', text: 'The tips of the Y fit exactly on this surface.' }] },
      { title: 'But the next one looks different', text: 'The orange type has another surface. The old antibodies bump into it and find no hold. For your body it is a new enemy, and learning starts from the beginning. So you catch a cold again.', set: { type: 'new' }, ease: 1, hold: 16, memos: [{ at: 'ypsi', title: 'No match', text: 'Made for violet, useless against orange.' }] },
      { title: 'Sixty years of colds', text: 'Small children have six to eight colds a year, adults two or three. The green rings mark types that this person has met by the age of sixty. The board is still far from full.', view: 'wall', set: { age: 60 }, ease: 9, hold: 14, memos: [{ at: 'known', title: 'Already met', text: 'Older people have fewer colds, partly because their list is longer.' }] },
      { title: 'Why there is no vaccine yet', text: 'A vaccine would have to teach your body more than a hundred types at once. Besides, protection in the nose fades after some months or years, and the viruses slowly change. Washing your hands remains one of the best defences.', view: 'cold', hold: 14, memos: [{ at: 'types', title: 'Still waiting', text: 'Antibiotics do not help: they work against bacteria, not viruses.' }] },
    ],
    sources: [
      { title: 'Rhinovirus Biology, Antigenic Diversity, and Advancements in the Design of a Human Rhinovirus Vaccine', by: 'C. C. Stobart, J. M. Nosek, M. L. Moore', year: 2017, url: 'https://doi.org/10.3389/fmicb.2017.02412' },
      { title: 'Recent advances in understanding rhinovirus immunity', by: 'S. Makris, S. Johnston', year: 2018, url: 'https://doi.org/10.12688/f1000research.15337.1' },
      { title: 'Human Rhinoviruses', by: 'S. E. Jacobs et al.', year: 2013, url: 'https://doi.org/10.1128/CMR.00077-12' },
    ],
  },
];
