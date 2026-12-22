export default [
  {
    slug: 'why-is-the-earth-getting-warmer',
    q: 'Why is the Earth getting warmer?',
    path: ['greenhouse', 'heat', 'light-color'],
    answer: 'The Earth loses heat to space as invisible infrared light. Carbon dioxide and a few other gases catch part of it and send some back down. Burning coal, oil and gas has added half as much carbon dioxide again, so less heat gets out than comes in, and the planet warms.',
    steps: [
      { title: 'Sunlight comes in', text: 'This is a block of air above land and sea. The yellow darts are sunlight. Clouds, snow and other bright things reflect about a third of it. The rest warms the ground and the water.', view: 'home', act: 'y1850', memos: [{ at: 'sunlight', title: 'Sunlight', text: 'Clear air lets most of it through.' }] },
      { title: 'Heat goes out as infrared light', text: 'Every warm thing shines, only not in colours we can see. The ground sends out infrared light, drawn as red darts. If it all escaped, the Earth would lose its warmth very quickly.', view: 'catch', memos: [{ at: 'infra', title: 'Infrared light', text: 'You feel it when you hold your hand near a warm stove.' }] },
      { title: 'Some gases catch it', text: 'Nitrogen and oxygen make up 99 percent of dry air and let infrared light pass. Water vapour and carbon dioxide do not. A molecule takes up the light, shakes for a moment and sends it on in any direction, often back down.', hold: 15, memos: [{ at: 'molecule', title: 'Carbon dioxide', text: 'It turns orange here while it holds on to the light.' }] },
      { title: 'Test it: take the gases away', text: 'Now nothing holds the infrared light back. The average temperature drops to about 19 degrees below zero. So a greenhouse effect is natural, and we need it. The problem is that it is getting stronger.', view: 'home', set: { gases: false }, hold: 13, memos: [{ at: 'therm', title: 'A frozen Earth', text: 'Most of the sea would freeze over.' }] },
      { title: 'Add half as much again', text: 'Since 1850 people have raised carbon dioxide from about 285 to more than 420 molecules in every million. A little less heat now leaves than arrives. The gap is about one watt on each square metre, over the whole Earth, day and night.', view: 'top', act: 'now', speed: 0.5, hold: 15, memos: [{ at: 'out', title: 'Less goes out', text: 'As long as this stays smaller than the sunlight taken in, the Earth warms.' }] },
      { title: 'The sea makes it slow', text: 'A warmer Earth sends out more heat, so at some point the balance returns. That takes centuries, because the sea soaks up nine tenths of the extra heat first. The sooner the gas stops rising, the lower the line on which the temperature settles.', view: 'home', act: 'double', hold: 16, memos: [{ at: 'therm', title: 'Doubled', text: 'Twice the carbon dioxide of 1850 means about 3 °C more in the end.' }] },
    ],
    sources: [
      { title: 'Observational determination of surface radiative forcing by CO2 from 2000 to 2010', by: 'D. R. Feldman et al.', year: 2015, url: 'https://www.osti.gov/biblio/1512180' },
      { title: 'Transient Climate Response in a Two-Layer Energy-Balance Model. Part I: Analytical Solution and Parameter Calibration Using CMIP5 AOGCM Experiments', by: 'O. Geoffroy et al.', year: 2013, url: 'https://doi.org/10.1175/JCLI-D-12-00195.1' },
      { title: 'Climate Change 2021 – The Physical Science Basis', by: 'IPCC Working Group I', year: 2023, url: 'https://doi.org/10.1017/9781009157896' },
    ],
  },
  {
    slug: 'why-does-a-parked-car-get-so-hot',
    q: 'Why does a parked car get so hot?',
    path: ['greenhouse', 'heat', 'optics'],
    answer: 'Sunlight passes through the windows and heats the dark dashboard and seats. They heat the air, and that air cannot blow away. Within an hour a closed car can be more than 20 degrees hotter than the air outside. That can kill a child or a dog.',
    steps: [
      { title: 'Ten minutes in the Sun', text: 'A car stands in a sunny car park on a day with 28 degrees. After only ten minutes the air inside is about 8 degrees warmer. The near door is cut away so that we can see why.', view: 'car', set: { mode: 'car', outside: 28, minutes: 10, open: 0, shade: false }, memos: [{ at: 'air', title: 'Air in the car', text: 'The balls stand for air. They turn from blue to red as it warms.' }] },
      { title: 'Light gets in', text: 'Glass lets sunlight through. It lands on the dashboard and the seats, which are often dark and take up most of it. They get far hotter than the air: a dashboard can reach 70 degrees and more.', view: 'cabin', set: { minutes: 30 }, ease: 5, hold: 14, memos: [{ at: 'dash', title: 'Hot dashboard', text: 'It gets hot enough to burn your fingers.' }] },
      { title: 'Heat does not get out', text: 'The hot surfaces warm the air, and the air goes round and round under the closed roof. In the open, a breeze would carry it off. The surfaces also give off infrared light, and the glass takes that up instead of letting it pass.', hold: 15, memos: [{ at: 'glass', title: 'A one-way street', text: 'Sunlight passes the glass. The red darts, infrared light, end there.' }] },
      { title: 'After an hour', text: 'Now it is over 50 degrees inside. Measurements in real cars show the same: most of the rise comes in the first half hour. Children and dogs cannot get rid of their heat in such air. Never leave them in a parked car, not even for a short errand.', view: 'car', set: { minutes: 60 }, ease: 5, hold: 15, memos: [{ at: 'air', title: 'Deadly heat', text: 'Even at a mild 22 °C outside, a car can pass 45 °C.' }] },
      { title: 'Does a gap in the window help?', text: 'Hardly. With the windows open a crack the car is only a degree or two cooler. Shade helps much more, because the sunlight never gets in.', set: { open: 5 }, hold: 11, memos: [{ at: 'gap', title: 'A small gap', text: 'Too little air passes through it.' }] },
      { title: 'Wide open, and the Earth', text: 'With all windows wide open the hot air escapes. So in a car, trapped air matters most. The Earth is different: no lid holds its air down. There, gases keep the heat in by catching infrared light. The name “greenhouse effect” is a little misleading.', view: 'cabin', set: { open: 100 }, hold: 15, memos: [{ at: 'gap', title: 'Out it goes', text: 'Now the car stays only a few degrees above the outside air.' }] },
    ],
    sources: [
      { title: 'Evaluating the impact of solar radiation on pediatric heat balance within enclosed, hot vehicles', by: 'J. K. Vanos et al.', year: 2018, url: 'https://doi.org/10.1080/23328940.2018.1468205' },
      { title: 'Quantifying the Heat-Related Hazard for Children in Motor Vehicles', by: 'A. Grundstein et al.', year: 2010, url: 'https://doi.org/10.1175/2010BAMS2912.1' },
      { title: 'An Analysis of Children Left Unattended in Parked Motor Vehicles in Brazil', by: 'D. Costa, A. Grundstein', year: 2016, url: 'https://doi.org/10.3390/ijerph13070649' },
    ],
  },
  {
    slug: 'how-do-we-know-the-extra-co2-is-ours',
    q: 'How do we know the extra CO₂ comes from us?',
    path: ['greenhouse', 'nuclear', 'evidence'],
    answer: 'Carbon carries a fingerprint. Carbon from coal, oil and gas holds less carbon-13 than the air and no carbon-14 at all, and burning it uses up oxygen. In the air, all three are changing in the way that burning fossil fuels predicts. Volcanoes or the sea would leave other traces.',
    steps: [
      { title: 'More every year', text: 'In 1850 there were about 285 molecules of carbon dioxide in every million molecules of air. Today there are more than 420. The orange molecules in the box are the added ones. Where do they come from?', view: 'source', set: { mode: 'source', origin: 'fossil', year: 1850 }, ease: 0.5, hold: 11, memos: [{ at: 'box', title: 'The air of 1850', text: 'We know it from tiny bubbles in old ice.' }] },
      { title: 'Three clues in the air', text: 'Some carbon atoms are a little heavier: carbon-13 and carbon-14. Every source has its own mix of them. Burning also uses up oxygen. The black rings show how the three have been changing.', view: 'gauges', set: { year: 2025 }, ease: 7, hold: 15, memos: [{ at: 'ring', title: 'Measured', text: 'All three rings have dropped since 1850.' }] },
      { title: 'Was it the volcanoes?', text: 'Carbon dioxide from volcanoes has a bit more carbon-13 than the air, so that column should rise. It uses up no oxygen either. Two clues do not fit. And volcanoes give off only about a hundredth of what we do.', view: 'source', set: { origin: 'volcano' }, hold: 15, memos: [{ at: 'c13', title: 'Wrong way', text: 'Up instead of down.' }] },
      { title: 'Was it the sea?', text: 'A warming sea could let gas escape. Then the carbon would hardly change its mix, and oxygen would go up, not down. In fact the sea is taking up carbon dioxide and turning more acidic.', set: { origin: 'ocean' }, hold: 14, memos: [{ at: 'o2', title: 'No fit', text: 'Only burning and rotting use up oxygen.' }] },
      { title: 'Was it burning forests?', text: 'Two clues fit now, because plants prefer light carbon and fire needs oxygen. But living wood is full of fresh carbon-14. The air has been losing it. So the source must be carbon that has been buried for a very long time.', set: { origin: 'wood' }, hold: 15, memos: [{ at: 'c14', title: 'Too much carbon-14', text: 'It decays by half in 5,700 years. After a million years none is left.' }] },
      { title: 'It is coal, oil and gas', text: 'Fossil fuels are old plants and sea life: light carbon, no carbon-14, and burning them takes oxygen. All three columns meet the rings. The bills agree too. We have burned about twice as much carbon as has stayed in the air; sea and land took up the rest.', set: { origin: 'fossil' }, hold: 16, memos: [{ at: 'maker', title: 'Case closed', text: 'Clearing forests adds a smaller share.' }] },
    ],
    sources: [
      { title: 'Changes to Carbon Isotopes in Atmospheric CO2 Over the Industrial Era and Into the Future', by: 'H. Graven et al.', year: 2020, url: 'https://doi.org/10.1029/2019GB006170' },
      { title: 'Impacts of Changes in Atmospheric O2 on Human Physiology. Is There a Basis for Concern?', by: 'R. F. Keeling et al.', year: 2021, url: 'https://doi.org/10.3389/fphys.2021.571137' },
      { title: 'Global Carbon Budget 2024', by: 'P. Friedlingstein et al.', year: 2025, url: 'https://doi.org/10.5194/essd-17-965-2025' },
    ],
  },
];
