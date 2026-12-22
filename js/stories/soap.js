export default [
  {
    slug: 'how-does-soap-clean-greasy-hands',
    q: 'How does soap clean greasy hands?',
    path: ['soap', 'water', 'mixtures'],
    answer: 'A soap molecule has two ends. Its long tail slips into grease, its head holds on to water. Many of them surround the grease, roll it up into tiny balls and keep these floating in the water. Rubbing loosens them, and rinsing carries them away.',
    steps: [
      { title: 'Water alone slides past', text: 'Here is a bit of skin with grease in its grooves. Run water over it, and nothing happens. Water molecules hold on to each other, and grease has nothing for them to grip. So the water flows past and the grease stays.', view: 'patch', set: { mode: 'skin', soapy: false, rub: false, flow: true }, act: 'again', memos: [{ at: 'stuck', title: 'Grease', text: 'Oil from food, and from your own skin.' }] },
      { title: 'A molecule with two ends', text: 'Soap can do both. One end has oxygen atoms and an electric charge, and water clings to it. The rest is a long chain of carbon and hydrogen. It is built like fat, and mixes with fat.', view: 'one', set: { mode: 'water', amount: 0.6, hard: false }, ease: 0, memos: [{ at: 'head', title: 'Head', text: 'Loves water.' }, { at: 'tail', title: 'Tail', text: 'Avoids water, loves grease.' }] },
      { title: 'Tails in hiding', text: 'In water the tails are a nuisance, so soap gets them out of the way. First it covers the surface, tails up in the air. When that is full, the molecules gather in little balls with all tails inside. These balls are called micelles.', view: 'home', set: { amount: 5 }, ease: 5, hold: 12, memos: [{ at: 'film', title: 'The surface', text: 'This layer lets water spread and form bubbles.' }, { at: 'core', title: 'A micelle', text: 'About sixty molecules in real life, 26 here.' }] },
      { title: 'Into the grease', text: 'Then the soap meets the grease, and that is an even better hiding place. The tails push in, the heads stay outside in the water. Soon the grease wears a coat that water can hold on to.', view: 'drop', set: { mode: 'skin', soapy: true, rub: false, flow: false }, ease: 0, act: 'again', hold: 10, memos: [{ at: 'dip', title: 'Tail in, head out', text: 'The same molecule holds grease and water.' }] },
      { title: 'It rolls up and lets go', text: 'Under its coat the grease draws in its edges. A flat patch becomes a ball that touches the skin at one point only. Rub your hands, and it comes off. The balls do not join up again, because all heads carry the same charge.', view: 'patch', set: { rub: true }, hold: 11, memos: [{ at: 'loose', title: 'A loose drop', text: 'Oil that now floats in water.' }] },
      { title: 'And off it goes', text: 'Now the water has something to grip, and carries the balls down the drain, with dirt and germs that were stuck in the grease. That is why the order matters: first soap and rubbing, then rinsing.', view: 'patch', set: { flow: true }, hold: 12, memos: [{ at: 'ridge', title: 'Clean grooves', text: 'Your skin’s own oil is gone too. That is why hands get dry.' }] },
    ],
    sources: [
      { title: 'Detergency mechanisms and cellulosic surfaces: A review', by: 'M. A. Hubbe et al.', year: 2022, url: 'https://doi.org/10.15376/biores.17.4.hubbe' },
      { title: 'Surfactants and Detergents', by: 'A. K. Dutta', year: 2019, url: 'https://doi.org/10.5772/intechopen.77548' },
      { title: 'Chemistry 2e, section 11.5: Colloids', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/11-5-colloids' },
    ],
  },
  {
    slug: 'how-does-soap-destroy-a-virus',
    q: 'How does soap destroy a virus?',
    path: ['soap', 'microbes', 'membranes'],
    answer: 'Many viruses, such as flu and corona, are wrapped in a thin fatty film. The tails of soap molecules push into it, and it can tear. Soap also covers the spikes and makes viruses clump. Viruses without such a film survive soap, but they are washed off with the water.',
    steps: [
      { title: 'A virus in a fatty coat', text: 'This is a virus of the flu or corona kind, cut open. Its outer wrapping is a double layer of fat-like molecules, taken from the cell in which it was built. With the spikes in this wrapping it gets into the next cell.', view: 'coat', set: { mode: 'virus', kind: 'coated', soapy: false, flow: false }, act: 'again', memos: [{ at: 'envelope', title: 'Envelope', text: 'Held together only by dislike of water.' }, { at: 'spike', title: 'Spike', text: 'Its key to your cells.' }] },
      { title: 'Soap pushes in', text: 'The molecules of the envelope have a head and tails, much like soap. So a soap molecule fits in between them. One does no harm. But more and more squeeze in, and the wrapping loses its hold.', view: 'coat', set: { soapy: true }, ease: 0, hold: 7, memos: [{ at: 'wedge', title: 'Soap in the envelope', text: 'Tail inside, head outside.' }] },
      { title: 'The envelope gives way', text: 'With enough soap the envelope tears. Pieces curl up into small balls of fat and soap. Without wrapping and spikes, the rest can no longer enter a cell. Under the microscope researchers have also seen viruses that clumped together.', view: 'germ', hold: 13, memos: [{ at: 'piece', title: 'A scrap of envelope', text: 'Fat and soap in one ball.' }, { at: 'plan', title: 'The building plan', text: 'Useless on its own.' }] },
      { title: 'Not every soap is equal', text: 'In a lab test, one natural soap made coronaviruses over 100,000 times less infectious. A common detergent managed only about ten times. Researchers still discuss how much is due to torn envelopes and how much to blocked spikes. Either way, soap needs time to get everywhere.', view: 'germ', hold: 12, memos: [{ at: 'piece', title: 'Twenty seconds', text: 'Time to reach between fingers and under nails.' }] },
      { title: 'Some viruses do not mind', text: 'Norovirus, which causes stomach flu, has no fatty coat. Its shell is made of protein, tightly fitted together. The tails of soap find nothing to slip into, and the virus stays whole.', view: 'germ', set: { kind: 'bare', soapy: true, flow: false }, ease: 0, act: 'again', hold: 10, memos: [{ at: 'shell', title: 'Protein shell', text: 'No fat, no way in.' }] },
      { title: 'But the water takes them all', text: 'Soap loosens the grease on your skin, and with it whatever sticks there. Rubbing and running water do the rest. In a test with volunteers, washing removed more than 99 percent of both kinds of virus. That is why it helps against every germ.', view: 'germ', set: { flow: true }, hold: 6, memos: [{ at: 'clean', title: 'Clean skin', text: 'The virus is still whole, but it goes down the drain.' }] },
    ],
    sources: [
      { title: 'Differential mechanisms of SARS-CoV-2 inactivation by anionic surfactants: a comparative study of fatty acid salts and synthetic surfactants', by: 'A. Yamamoto et al.', year: 2026, url: 'https://doi.org/10.1038/s41598-026-36858-8' },
      { title: 'Investigating the Efficacy of Various Handwashing Methods against Enveloped and Non-Enveloped Viruses', by: 'C. E. Anderson et al.', year: 2023, url: 'https://doi.org/10.4269/ajtmh.22-0287' },
      { title: 'Effect of surfactants on SARS-CoV-2: Molecular dynamics simulations', by: 'M. Domingo, J. Faraudo', year: 2023, url: 'https://doi.org/10.1063/5.0135251' },
      { title: 'Soap, water, and severe acute respiratory syndrome coronavirus 2 (SARS-CoV-2): an ancient handwashing strategy for preventing dissemination of a novel virus', by: 'M. K. Ijaz et al.', year: 2021, url: 'https://doi.org/10.7717/peerj.12041' },
    ],
  },
];
