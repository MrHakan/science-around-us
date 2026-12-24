export default {
  id: 'allergies',
  title: 'Allergies: a false alarm',
  field: 'biology',
  simple: [
    'An allergy is the immune system fighting something harmless: pollen, a peanut, a cat.',
    'Alarm cells in the skin and linings carry antibodies against that thing. When it arrives, they spill histamine within seconds.',
    'Histamine makes vessels leak and nerves itch. That is the running nose, the rash and, at its worst, a fall in blood pressure.',
  ],
  sections: [
    {
      title: 'Fighting the wrong enemy',
      body: [
        '<p>Grass pollen cannot hurt you. It is plant dust on its way to another flower. Still, about one person in five sneezes through the summer because of it.</p>',
        '<p>The immune system learns which things to attack. Sometimes it learns wrongly. It then makes an antibody called <span class="term" data-def="A Y-shaped protein of the immune system. It sticks to alarm cells and sets them off when it meets its target.">IgE</span> against the harmless thing. The IgE sits on <span class="term" data-def="A cell packed with small bags of histamine. It sits in the skin, the gut and the linings and fires within seconds.">mast cells</span> in the nose, the gut and the skin, and waits, sometimes for months.</p>',
        '<p>So the first meeting passes quietly. It only leaves the antibodies behind. The second one has something to fire at. That is why an allergy can begin after years of eating or breathing the same thing.</p>',
      ].join(''),
    },
    {
      title: 'What histamine does',
      body: [
        '<p>A mast cell needs two antibodies to be bridged by the same particle. Then its bags merge with the wall and empty outwards. The best known of their contents is <span class="term" data-def="A small molecule that widens blood vessels, makes them leak and sets off itching.">histamine</span>, which was packed long before.</p>',
        '<p>Histamine fits into docks on nearby blood vessels and nerves. The vessels widen and let fluid out, so the tissue swells and the nose runs. The nerves report itching, and a sneeze clears the nose.</p>',
        '<p>An <span class="term" data-def="A tablet that sits in the docks for histamine, so that histamine itself finds no place.">antihistamine</span> does not stop the alarm. It fills the docks first. The histamine still arrives and finds most of them taken.</p>',
        '<p>Hours later a second wave comes: other white cells, called in by the first alarm, arrive and make the nose block. Tablets help less against this one.</p>',
      ].join(''),
    },
    {
      title: 'When it goes too far',
      body: [
        '<p>In the nose this is a nuisance. If the same thing reaches the blood, the alarm cells of the whole body fire at once. Vessels everywhere widen and leak, the blood no longer fills them, and the pressure falls. The airways tighten too. This is called <span class="term" data-def="A sudden allergic reaction of the whole body, with falling blood pressure and tight airways. It is an emergency.">anaphylaxis</span>, and it can kill within minutes.</p>',
        '<p>The treatment is adrenaline, the body’s own emergency signal, from a pen into the thigh muscle. It tightens the vessels again and opens the airways. Then the ambulance, because the reaction can come back.</p>',
        '<p>Food is the usual cause in children, above all peanut, tree nuts, milk and egg. For some people a crumb is enough, which is why labels warn of traces.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Pollen counts are given in grains per cubic metre of air. You breathe in about 7 litres a minute, and the lab lets 60 % of the grains stick in the nose. At 150 grains per cubic metre that is about one grain breathed in every minute, and one caught every hundred seconds. That is enough, because one grain carries many thousands of allergen molecules.</p>',
        '<p>In the lab the histamine follows the share of cells that fire. They empty and fill up again with a time of about 25 minutes, so a steady cloud of pollen gives a burst first and a lower, steady level after it. The late swelling is a bell curve that peaks about four hours after the first alarm.</p>',
        '<p>For the peanut the fall in blood pressure follows dose/(dose + 60 mg), up to 70 mmHg at the worst. Adrenaline takes back nine tenths of it within about six minutes.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1902 Charles Richet and Paul Portier tried to make dogs used to the poison of a sea anemone with small doses. A second dose weeks later killed the dogs within minutes. They called it anaphylaxis, the opposite of protection, and Richet received a Nobel Prize for it in 1913.</p>',
        '<p>IgE itself was found only in 1966, by Kimishige and Teruko Ishizaka and, independently, by Gunnar Johansson and Hans Bennich. It is the rarest antibody in the blood, which is why it took so long.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The lining of the nose shows 40 alarm cells for many millions, and the pollen grains in the air are drawn far too large. Time runs 160 times faster. How strongly a grain sets off a cell, how fast the cells fill up again and how much an antihistamine helps are our values, chosen so that the picture matches what people describe. Real hay fever differs from person to person and from day to day.</p>',
        '<p>Only histamine is shown. Mast cells also release other messengers, and these cause much of the blockage and most of the trouble in asthma. The cell scene shows 16 antennae for hundreds of thousands.</p>',
        '<p>The peanut scene is a model, not a forecast. The dose at which a person reacts, how fast and how far the pressure falls, and how well adrenaline works all vary widely. Nothing here is medical advice.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Hay fever is worse on a dry, windy day and better after rain, which washes the pollen out of the air.',
    'A mosquito bite itches and swells for the same reason: mast cells in the skin spill histamine.',
    'Many hay fever tablets used to make people sleepy, because the older ones also reached the brain.',
    'A nettle sting works like an allergy without one: the hairs inject histamine directly.',
    'Cat allergy is not caused by the hair but by a protein from the cat’s saliva that dries on it.',
  ],
  misconception: {
    wrong: 'You can only be allergic to something you have never met before.',
    right: 'The opposite is true. The first meetings teach the immune system to make the antibodies. The symptoms start once they are there.',
  },
  relation: {
    formula: 'allergen + two IgE → mast cell fires → histamine',
    meaning: 'One particle has to bridge two antibodies on the same cell. Only then do the bags of histamine empty, within seconds.',
  },
  tryThis: [
    'Set “Pollen in the air” to 400. The red line jumps, the alarm cells turn red, and the person sneezes.',
    'Switch “IgE antennae on the cells” to “None: not allergic”. The same pollen now does nothing at all.',
    'Switch on “Antihistamine taken” and watch the docks on the vessel turn blue.',
    'Choose “One alarm cell” and raise the pollen slowly. Count how many bridges form between two antennae.',
    'Choose “A peanut”, set “Peanut protein eaten” to 250 mg and press “Eat the biscuit”. Then switch on “Adrenaline pen used”.',
  ],
  predict: {
    question: 'Someone with hay fever takes an antihistamine. What does the tablet do to the alarm cells in the nose?',
    options: ['It stops them from firing', 'They fire as before, but the histamine finds no docks', 'It removes the antibodies from them'],
    answer: 1,
    check: 'Switch on “Antihistamine taken” and compare the readings for the cells and for the vessel.',
    explain: 'The cells still empty their bags. The tablet sits in the docks on the vessels and nerves, so most of the histamine arrives and does nothing.',
  },
  quiz: [
    {
      q: 'A child eats peanut butter for years and then reacts badly to it. How can that be?',
      options: ['The peanuts must have gone off', 'Allergies always start in the first year of life', 'The earlier meals taught the body to make antibodies against it'],
      answer: 2,
      why: 'The first meetings are quiet. They only leave IgE on the alarm cells. The reaction comes when the same food meets those antibodies.',
    },
    {
      q: 'Why is a fall in blood pressure the dangerous part of a severe allergic reaction?',
      options: ['Vessels leak everywhere, so too little blood reaches the brain', 'The blood becomes much thinner than it usually is', 'The heart stops beating from one moment to the next'],
      answer: 0,
      why: 'Histamine and its fellow messengers widen the vessels everywhere. The same blood no longer fills them, and the pressure drops. Adrenaline tightens them again.',
    },
    {
      q: 'Your nose is streaming in the morning and blocked in the evening after one walk through grass. Why the second wave?',
      options: ['The pollen is still in the nose and keeps working', 'Other white cells arrive hours later and make the lining swell', 'The histamine is slowly turning into something else'],
      answer: 1,
      why: 'The first alarm calls more cells to the place. They need hours to arrive. Antihistamine tablets work on the early phase and help less against this one.',
    },
  ],
  sources: [
    { title: 'Allergic Rhinitis: A Clinical and Pathophysiological Overview', by: 'S. M. Nur Husna et al.', year: 2022, url: 'https://doi.org/10.3389/fmed.2022.874114' },
    { title: 'Allergic rhinitis', by: 'P. Small, P. K. Keith, H. Kim', year: 2018, url: 'https://doi.org/10.1186/s13223-018-0280-7' },
    { title: 'Epinephrine: the drug of choice for anaphylaxis — a statement of the World Allergy Organization', by: 'S. F. Kemp et al.', year: 2008, url: 'https://doi.org/10.1097/wox.0b013e31817c9338' },
    { title: 'Antihistaminic, anti-inflammatory, and antiallergic properties of the nonsedating second-generation antihistamine desloratadine: a review of the evidence', by: 'G. W. Canonica, M. Blaiss', year: 2011, url: 'https://doi.org/10.1097/WOX.0b013e3182093e19' },
    { title: 'The global burden of illness of peanut allergy: A comprehensive literature review', by: 'J. A. Lieberman et al.', year: 2021, url: 'https://doi.org/10.1111/all.14666' },
  ],
};
