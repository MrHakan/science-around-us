export default [
  {
    slug: 'how-can-you-split-water',
    q: 'How can you split water into two gases?',
    path: ['electrolysis', 'water', 'clean-power'],
    answer: 'Put two pieces of metal into water and connect them to a battery. On the plus side, water molecules lose electrons and fall apart into oxygen. On the minus side, electrons turn hydrogen ions into hydrogen gas. You get twice as much hydrogen as oxygen.',
    steps: [
      { title: 'Water with two metal strips', text: 'Two glass tubes are full of water, and their taps are closed. A thin strip of platinum hangs in each. The power supply is still off, and nothing happens. A little acid in the water will help the current to flow.', view: 'home', set: { mode: 'split', volts: 0, acid: true }, act: 'again', memos: [{ at: 'meter', title: 'No current', text: 'The pointer rests at zero.' }, { at: 'reservoir', title: 'Open at the top', text: 'Water that is pushed out of the tubes can rise here.' }] },
      { title: 'Switch it on', text: 'Four volts push electrons through the wires, from the plus strip round to the minus strip. Bubbles leave both strips at once. The gas gathers under the taps and pushes the water down. One second here is one minute in the lab.', set: { volts: 4 }, memos: [{ at: 'left', title: 'Hydrogen', text: 'The lightest of all gases.' }, { at: 'right', title: 'Oxygen', text: 'The gas in the air that you need to breathe.' }] },
      { title: 'Always two to one', text: 'Read the two scales. However long you wait, there is twice as much hydrogen. Every water molecule holds two hydrogen atoms and one oxygen atom, and equal numbers of gas molecules fill equal space.', view: 'levels', speed: 0.3, memos: [{ at: 'right', text: 'Half the volume of the tube on the left.' }] },
      { title: 'Plus: water comes apart', text: 'Now look closely at the plus strip. The metal pulls electrons out of the water molecules, and they fall apart. Two oxygen atoms pair up and leave as gas. The hydrogen atoms stay in the water without their electrons. They are now ions.', view: 'plus', act: 'again', memos: [{ at: 'lensPlus', title: 'Oxygen', text: 'Two water molecules make one pair of oxygen atoms.' }] },
      { title: 'Minus: hydrogen is made', text: 'The hydrogen ions drift through the water to the other strip. There, electrons come out of the metal. Each ion takes one, two atoms join, and a hydrogen molecule bubbles off.', view: 'minus', act: 'again', memos: [{ at: 'lensMinus', title: 'Ion meets electron', text: 'Orange: hydrogen ions. Yellow: electrons.' }] },
      { title: 'Too weak a push', text: 'Turn the voltage down to one volt, and the bubbles stop. Water holds together well. Tearing it apart costs energy, at least 1.23 volts for every electron, and in practice more. Burn the hydrogen later, and that energy comes back.', view: 'home', set: { volts: 1 }, ease: 2, act: 'again', memos: [{ at: 'meter', title: 'Below 1.23 volts', text: 'No water is split, however long you wait.' }] },
    ],
    sources: [
      { title: 'Chemistry 2e, section 17.7: Electrolysis', by: 'OpenStax', year: 2019, url: 'https://openstax.org/books/chemistry-2e/pages/17-7-electrolysis' },
      { title: 'Hydrogen production by PEM water electrolysis – A review', by: 'S. Shiva Kumar, V. Himabindu', year: 2019, url: 'https://doi.org/10.1016/j.mset.2019.03.002' },
    ],
  },
  {
    slug: 'how-does-a-hydrogen-car-work',
    q: 'How does a hydrogen car turn gas into motion and drip only water?',
    path: ['electrolysis', 'batteries', 'electric-motors'],
    answer: 'It is an electric car that makes its own electricity. In a fuel cell, hydrogen from the tank and oxygen from the air join to form water. The electrons have to take a detour through a wire, and there they drive the motor.',
    steps: [
      { title: 'An electric car with a gas tank', text: 'The car is cut open. The yellow tanks hold about five kilograms of hydrogen, enough for some 600 kilometres. There is no engine. Between the front wheels sits a box that makes electricity.', view: 'car', set: { mode: 'car', speed: 90, air: true }, act: 'again', memos: [{ at: 'tankAt', title: 'Hydrogen', text: 'Squeezed to 700 times the pressure of the air around you.' }, { at: 'airIn', title: 'Air', text: 'The car takes the oxygen it needs from outside.' }] },
      { title: 'Hundreds of thin cells', text: 'The box is a pile of fuel cells. One cell gives less than one volt, so 330 of them are connected in a row. Orange cables bring the current to the motor at the back wheels.', view: 'stack', memos: [{ at: 'stackAt', title: 'Fuel cells', text: 'Each one is about as thin as a coin.' }] },
      { title: 'Hydrogen is taken apart', text: 'This is one cell, seen from the side. Hydrogen comes in on the left. Grains of platinum split it into hydrogen ions and electrons. The skin in the middle lets the ions through. It stops the electrons.', view: 'cell', memos: [{ at: 'membrane', title: 'A plastic skin', text: 'Thinner than a hair. Only hydrogen ions can cross it.' }, { at: 'wireTop', title: 'The detour', text: 'Electrons must take the wire. On the way they do the work.' }] },
      { title: 'Oxygen collects the pieces', text: 'On the right waits oxygen from the air. It takes the electrons that arrive through the wire and the ions that came through the skin. Together they become water. This is the splitting of water, run backwards.', memos: [{ at: 'oxygenIn', title: 'New water', text: 'One oxygen molecule, four hydrogen ions, four electrons: two water molecules.' }] },
      { title: 'Water on the road', text: 'The water leaves through a pipe under the floor. At this speed it adds up to about six litres every hundred kilometres. No soot and no carbon dioxide leave the car.', view: 'drip', memos: [{ at: 'waterOut', title: 'The exhaust', text: 'Clean water, partly as steam.' }] },
      { title: 'Cut off the air', text: 'Without oxygen nothing takes the electrons, and they stop moving. The tank is still full, but the car rolls to a halt. The hydrogen also has to come from somewhere. Today nearly all of it is made from natural gas and coal, and that does release carbon dioxide.', view: 'car', set: { air: false }, hold: 14, memos: [{ at: 'motorAt', title: 'The motor', text: 'No electrons arrive, so it no longer turns.' }] },
    ],
    sources: [
      { title: 'Automotive fuel cell stack and system efficiency and fuel consumption based on vehicle testing on a chassis dynamometer at minus 18 °C to positive 35 °C temperatures', by: 'H. Lohse-Busch et al.', year: 2020, url: 'https://www.osti.gov/pages/biblio/1606353' },
      { title: 'Proton Exchange Membrane Fuel Cells (PEMFCs): Advances and Challenges', by: 'M. M. Tellez-Cruz et al.', year: 2021, url: 'https://doi.org/10.3390/polym13183064' },
      { title: 'Global Hydrogen Review 2025: Executive summary', by: 'International Energy Agency', year: 2025, url: 'https://www.iea.org/reports/global-hydrogen-review-2025/executive-summary' },
    ],
  },
  {
    slug: 'how-is-a-spoon-silver-plated',
    q: 'How does a cheap spoon get its silver skin?',
    path: ['electrolysis', 'redox', 'metals'],
    answer: 'It hangs in a bath of dissolved silver and is connected to the minus pole. Electrons flow into the spoon, and every silver ion that touches it takes one and becomes solid silver. A silver bar on the plus pole dissolves and keeps the bath full.',
    steps: [
      { title: 'A copper spoon in a bath', text: 'The spoon is made of cheap metal. Across from it hangs a bar of pure silver. The liquid looks like water, but silver is dissolved in it. The power is off, and the spoon stays copper.', view: 'silver', set: { mode: 'silver', amps: 0, minutes: 0 }, memos: [{ at: 'spoonAt', title: 'The spoon', text: 'Connected to the minus pole.' }, { at: 'barAt', title: 'The silver bar', text: 'Connected to the plus pole.' }] },
      { title: 'Silver within seconds', text: 'Switch on one ampere. The colour changes almost at once. A layer of a few hundred silver atoms is enough to hide the copper completely. You would rub such a thin skin off with a cloth.', view: 'spoon', set: { amps: 1, minutes: 1 }, ease: 5, memos: [{ at: 'spoonAt', title: 'After one minute', text: 'Less than a thousandth of a millimetre of silver.' }] },
      { title: 'One electron, one atom', text: 'In the liquid swim silver ions. Those are silver atoms that have lost one electron each. At the spoon an electron is waiting. The ion takes it, turns back into a metal atom and settles down next to the others.', memos: [{ at: 'atomsAt', title: 'Layer on layer', text: 'Silver grows on copper. Every layer drawn here stands for thousands.' }] },
      { title: 'The bar pays for it', text: 'On the other side the opposite happens. Silver atoms leave the bar, give their electron to the wire and swim off as ions. The bath never runs out of silver. The bar gets thinner instead.', view: 'silver', set: { minutes: 15 }, ease: 5, memos: [{ at: 'barAt', title: 'Losing silver', text: 'Exactly as much as the spoon gains.' }, { at: 'ion', title: 'Silver ions', text: 'They drift towards the minus pole.' }] },
      { title: 'Time buys thickness', text: 'Current times time tells you how many electrons have arrived, and so how many atoms. Forty minutes give a layer about a third as thick as a hair. It lasts for years and holds under three grams of silver.', set: { minutes: 40 }, ease: 6, memos: [{ at: 'meter2', title: 'Counting electrons', text: 'Twice the current or twice the time: twice the silver.' }] },
    ],
    sources: [
      { title: 'Chemistry 2e, section 17.7: Electrolysis', by: 'OpenStax', year: 2019, url: 'https://openstax.org/books/chemistry-2e/pages/17-7-electrolysis' },
      { title: 'Electroplating for Decorative Applications: Recent Trends in Research and Development', by: 'W. Giurlani et al.', year: 2018, url: 'https://doi.org/10.3390/coatings8080260' },
      { title: 'Photography and electroplate in 1840s Birmingham', by: 'Science Museum Group Journal', url: 'https://journal.sciencemuseum.ac.uk/article/photography-and-electroplate-in-1840s-birmingham/' },
    ],
  },
];
