export default {
  id: 'electrolysis',
  title: 'Electrolysis and fuel cells',
  field: 'chemistry',
  simple: [
    'An electric current can force a reaction to run backwards. It can split water into hydrogen and oxygen, for example.',
    'A fuel cell does the opposite. It lets hydrogen and oxygen join to form water, and it catches the energy as electricity.',
    'The same trick moves metals: it puts silver on spoons, gold on plugs and pulls aluminium out of its ore.',
  ],
  sections: [
    {
      title: 'Pushing a reaction uphill',
      body: [
        '<p>Hydrogen burns in air with a hot flame, and the only thing that remains is water. This happens by itself, because water holds together better than the two gases do. Energy is left over, and it comes out as heat. The flame itself is so pale that you can hardly see it in daylight.</p>',
        '<p>To get the gases back, somebody has to pay that energy again. A battery can do it. You put two pieces of metal into water, called <span class="term" data-def="A piece of metal or carbon where an electric current enters or leaves a liquid.">electrodes</span>, and connect them to the two poles. Bubbles rise from both. Splitting a substance with a current is called <span class="term" data-def="Using an electric current to drive a chemical reaction that would not happen by itself.">electrolysis</span>.</p>',
        '<p>Water alone hardly conducts. It needs a few <span class="term" data-def="An atom or molecule with an electric charge, because it has lost or gained electrons.">ions</span>, charged particles that carry the current through the liquid. A little acid or salt provides them.</p>',
      ].join(''),
    },
    {
      title: 'Electrons are counted, one by one',
      body: [
        '<p>At the plus side, water molecules lose electrons and break up. Oxygen gas leaves, and hydrogen ions stay behind. At the minus side, hydrogen ions take electrons and leave as hydrogen gas. Nothing goes missing, so there is always twice as much hydrogen as oxygen.</p>',
        '<p>The amount of gas depends on one thing: how many electrons have gone through. Twice the current gives twice the gas. So does twice the time. A chemist can work out from an ammeter and a clock how much has been made, without looking at the bubbles.</p>',
        '<p>The voltage is a different matter. It says how much energy each electron brings. If it is too low, the current stays away, no matter how long you wait.</p>',
      ].join(''),
    },
    {
      title: 'Downhill again: the fuel cell',
      body: [
        '<p>A <span class="term" data-def="A device that turns a fuel and oxygen directly into electricity, without burning them.">fuel cell</span> lets the same reaction run in its natural direction, but without a flame. Hydrogen flows along one side of a thin plastic skin, air along the other. Only hydrogen ions can pass through the skin. The electrons have to go round through a wire, and on this detour they drive a motor.</p>',
        '<p>A battery carries its chemicals inside and goes flat. A fuel cell runs for as long as you feed it. It turns more than half of the energy in the hydrogen into electricity. A petrol engine turns about a third of the energy in its fuel into motion at its best, and less than a quarter in everyday driving.</p>',
        '<p>Hydrogen is not a source of energy, because there are no hydrogen wells to speak of. Someone has to make it first. Today almost all of it comes from natural gas and coal, and that sets carbon dioxide free. Made with wind or solar power it would be clean, but this is still rare and expensive.</p>',
      ].join(''),
    },
    {
      title: 'Carrying metal from here to there',
      body: [
        '<p>Many metals dissolve as ions too. When such an ion takes electrons at the minus side, it turns back into solid metal and sticks there. This is <span class="term" data-def="Covering an object with a thin layer of metal by means of an electric current.">electroplating</span>. It puts silver on spoons, zinc on steel sheets and gold on the contacts of a plug.</p>',
        '<p>The layer is thinner than a hair, and still it protects what lies below. The same method cleans copper for electric cables, and all the aluminium in the world is made by electrolysis.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>A mole of electrons carries a charge of 96,485 coulombs, called the Faraday constant, <i>F</i>. One ampere is one coulomb per second. So a current <i>I</i> that flows for a time <i>t</i> delivers <i>I</i> × <i>t</i> / <i>F</i> moles of electrons.</p>',
        '<p>Two electrons make one hydrogen molecule. One ampere for one minute is 60 coulombs, or 0.00031 moles of hydrogen, which fill 7.5 millilitres at 20 °C. Four electrons belong to one oxygen molecule, so you get half as much, 3.7 millilitres.</p>',
        '<p>A silver ion needs only one electron. One mole of silver weighs 107.9 grams. One ampere for one hour is 3,600 coulombs and brings 4.0 grams of silver. Spread over the 100 square centimetres of a spoon, this makes a layer 0.038 millimetres thick.</p>',
        '<p>Splitting water needs at least 1.23 volts. A fuel cell can never give more than that, and a working one gives 0.6 to 0.9 volts. The rest turns into heat.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In spring 1800 Alessandro Volta described the first battery. Within weeks, William Nicholson and Anthony Carlisle in London put its wires into water and saw bubbles of hydrogen and oxygen. In 1807 Humphry Davy sent a current through molten potash and soda. Shiny drops of two unknown metals appeared: potassium and sodium.</p>',
        '<p>Michael Faraday measured carefully how much is made by how much charge, and published his laws in 1834. He also brought the words electrode, electrolysis and ion into use. A few years later William Grove noticed that the two gases gave him a current back. That was the first fuel cell. It stayed a curiosity until the 1960s, when space ships needed light power plants that also made drinking water.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Split water” runs sixty times faster than a real apparatus. The voltage and the current follow a rule of thumb for platinum strips in dilute acid. A small part of the oxygen dissolves in the water, so in a real experiment you find a little less than half. The hydrogen ions are drawn as single balls, but in water each one rides on water molecules.</p>',
        '<p>“Hydrogen car” drives at a steady speed on a flat road. Real cars also have a small battery that helps with accelerating and stores energy from braking. The drops on the road fall more slowly and in smaller numbers than they would, and part of the water leaves as steam.</p>',
        '<p>“Silver bath” treats all parts of the spoon alike. In reality edges get more silver than hollows. The bath usually holds silver bound to cyanide, which is very poisonous, so this is not an experiment for the kitchen. Too strong a current makes the layer dull and rough.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A phone or laptop has gold-plated contacts. The layer is thin, but gold does not rust, so the plug still works after years.',
    'Submarines and the space station make oxygen for their crews by splitting water with electricity.',
    'Shiny taps are brass under a thin skin of nickel and chromium, laid on by a current.',
    'Hydrogen buses drive through many cities, and in cold weather you can see white steam behind them.',
  ],
  misconception: {
    wrong: 'A hydrogen car burns hydrogen in an engine, and hydrogen is a clean source of energy.',
    right: 'Its fuel cells make electricity without a flame, and a motor drives the wheels. Hydrogen only stores energy. How clean it is depends on how it was made.',
  },
  relation: {
    formula: '<i>n</i> = <i>I</i> <i>t</i> / (<i>z</i> <i>F</i>)',
    meaning: 'The amount n that is made at an electrode, in moles, is the current I times the time t, divided by the number z of electrons for each particle and the Faraday constant F = 96,485 coulombs per mole.',
  },
  tryThis: [
    'Wait and watch the two tubes fill. The scale on the left always shows twice as much as the one on the right.',
    'Drag “Voltage” slowly down from 6. The bubbles get fewer, and below about 1.5 volts you see none.',
    'Set the voltage back to 6 and switch off “A little acid in the water”. The bubbling stops, because pure water has hardly any ions.',
    'Choose “Hydrogen car” and raise “Speed” from 90 to 160. The car needs more than twice as much hydrogen for every kilometre.',
    'Choose “Silver bath” and drag “Time in the bath”. The spoon is silver almost at once, but a thick layer takes most of an hour.',
  ],
  predict: {
    question: 'You split water until the oxygen tube shows 20 millilitres. How much is then in the hydrogen tube?',
    options: ['10 millilitres', '20 millilitres', '40 millilitres'],
    answer: 2,
    check: 'Press “Start again” and compare the two numbers above the tubes while the gas collects.',
    explain: 'Every water molecule has two hydrogen atoms and one oxygen atom. Both gases have molecules of two atoms, and equal numbers of molecules fill the same space. So there is twice as much hydrogen.',
  },
  quiz: [
    {
      q: 'A goldsmith plates a ring for ten minutes. The gold layer is too thin. What will double the amount of gold?',
      options: ['Doubling the size of the bath', 'Leaving the ring in for twenty minutes', 'Swapping the two wires'],
      answer: 1,
      why: 'The gold that arrives depends on how many electrons flow: current times time. Swapping the wires would dissolve the gold again.',
    },
    {
      q: 'Why does a fuel cell not go flat like a battery?',
      options: ['Its fuel keeps coming in from outside', 'It recharges itself while driving', 'It holds many more electrons'],
      answer: 0,
      why: 'A battery carries its chemicals inside, and they get used up. A fuel cell gets hydrogen from a tank and oxygen from the air, for as long as both keep flowing.',
    },
    {
      q: 'A company makes hydrogen with electricity from a coal power station. Is a car that runs on it clean?',
      options: ['Yes, because only water leaves the car', 'Yes, because hydrogen contains no carbon', 'No, because carbon dioxide was released earlier'],
      answer: 2,
      why: 'The car itself gives off only water. But hydrogen has to be made first, and here burning coal supplied the energy. The carbon dioxide came out at the power station.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 17.7: Electrolysis', by: 'OpenStax', year: 2019, url: 'https://openstax.org/books/chemistry-2e/pages/17-7-electrolysis' },
    { title: 'Chemistry 2e, section 17.5: Batteries and Fuel Cells', by: 'OpenStax', year: 2019, url: 'https://openstax.org/books/chemistry-2e/pages/17-5-batteries-and-fuel-cells' },
    { title: 'Automotive fuel cell stack and system efficiency and fuel consumption based on vehicle testing on a chassis dynamometer at minus 18 °C to positive 35 °C temperatures', by: 'H. Lohse-Busch et al.', year: 2020, url: 'https://www.osti.gov/pages/biblio/1606353' },
    { title: 'Proton Exchange Membrane Fuel Cells (PEMFCs): Advances and Challenges', by: 'M. M. Tellez-Cruz et al.', year: 2021, url: 'https://doi.org/10.3390/polym13183064' },
    { title: 'Global Hydrogen Review 2025: Executive summary', by: 'International Energy Agency', year: 2025, url: 'https://www.iea.org/reports/global-hydrogen-review-2025/executive-summary' },
  ],
};
