export default {
  id: 'ship-speed',
  title: 'How water holds a ship back',
  field: 'physics',
  simple: [
    'Water holds a ship back in two ways. It rubs along the hull, and it must be pushed aside, which makes waves.',
    'Both grow quickly with speed. So a ship that sails a little slower needs far less fuel for the same voyage.',
    'A bulb under the bow makes some of the waves cancel. And one large ship has less surface for its cargo than many small ones.',
  ],
  sections: [
    {
      title: 'Water that clings to the hull',
      body: [
        '<p>Run your hand along the bottom of a full bathtub. The water next to your skin moves with it. The same happens on a ship. Right at the steel the water sticks and is dragged along. This water drags the next layer, and so on. Together these layers are called the <span class="term" data-def="The layer of water close to a moving hull that is dragged along by it.">boundary layer</span>. At the stern of a large ship it is about a metre thick.</p>',
        '<p>Setting all this water in motion costs energy. This part of the <span class="term" data-def="The force with which the water holds a moving ship back.">drag</span> is called friction. For a slow ship it is nearly everything. It depends on the wetted surface and on how smooth it is. Even a thin coat of slime and barnacles makes it clearly larger, and so hulls are cleaned and painted with care.</p>',
      ].join(''),
    },
    {
      title: 'Waves cost power',
      body: [
        '<p>A ship pushes water aside at the bow, and behind it the water closes again. This raises waves that travel along with the ship. Every second the ship must make a new piece of them, and the engine supplies the energy.</p>',
        '<p>The faster the ship, the longer its waves. At 12 knots they measure about 24 metres from crest to crest, at 24 knots almost 100 metres. A <span class="term" data-def="The speed of ships: one nautical mile, 1.852 kilometres, in an hour.">knot</span> is a little less than two kilometres per hour. When only two or three waves fit along the hull, they become high, and the drag shoots up. For every ship there is a speed above which more engine power brings hardly any more speed.</p>',
        '<p>This is why the power rises so steeply. The force grows with the square of the speed, or faster. Power is force times speed. So half the speed needs about an eighth of the power. The voyage then takes twice as long, but the ship still burns much less fuel.</p>',
      ].join(''),
    },
    {
      title: 'A bulb against the waves',
      body: [
        '<p>Two waves can cancel each other. Where one has a crest and the other a hollow of the same size, the water stays flat. This is called <span class="term" data-def="What happens where waves meet: their heights add up, so that they grow or cancel.">interference</span>. The bulb under the bow uses it. It makes a wave of its own, which starts with a hollow just where the bow makes its crest.</p>',
        '<p>This works well only near one speed and at one depth in the water. If the ship sails much slower, the bow makes hardly any wave, and the bulb disturbs more than it helps. Many small and slow boats do without it.</p>',
      ].join(''),
    },
    {
      title: 'Why big ships need less',
      body: [
        '<p>Make a ship twice as long, wide and deep. It then holds eight times as much, but its wetted surface is only four times as large. For each tonne of cargo the friction is halved. Long ships also make lower waves for their size at the same speed.</p>',
        '<p>This is the reason why ships have grown so much. The largest container ships are 400 metres long. But size has its price. They fit into few ports, they need deep water, and they pay only when they are full.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The drag is <i>R</i> = ½<i>ρv</i>²<i>S C</i>, with the wetted surface <i>S</i>. The number <i>C</i> has two parts. The friction part follows the ITTC-57 line, <i>C</i><sub>F</sub> = 0.075/(log<sub>10</sub> Re − 2)², where Re = <i>vL</i>/<i>ν</i> is the Reynolds number. A form factor of 1.12 takes the shape of the hull into account. The wave part depends on the Froude number, Fn = <i>v</i>/√(<i>gL</i>).</p>',
        '<p>For the wave part the lab uses measurements on a model of the KRISO container ship (length 230 m, displacement 52,030 m³). The measured total was 3.47 thousandths at Fn = 0.227, 3.71 at 0.260 and 4.50 at 0.282, while friction alone falls all the time. Near 15 knots the power grows with the 2.97th power of the speed, near 20 knots with 3.3 and near 24 knots with about 5.</p>',
        '<p>In deep water a wave that keeps up with the ship has the length <i>λ</i> = 2π<i>v</i>²/<i>g</i>. The waves in the lab are added up with Kelvin’s and Michell’s linear theory from every slice of the hull. The bulb is a sphere of radius <i>r</i>, 6.5 m deep. Its wave grows with <i>r</i>³ and has the opposite sign to that of the bow.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1870s the English engineer William Froude pulled ship models through a long tank near Torquay. He saw that a small and a large ship of the same shape make the same pattern of waves if their speeds are in the ratio of the square roots of their lengths. So the wave drag of a ship can be measured on a model, and friction can be calculated separately. Towing tanks still work in this way.</p>',
        '<p>In 1887 Lord Kelvin calculated the V-shaped pattern of waves behind a ship. In 1898 the Australian mathematician John Henry Michell found a formula for the wave drag of a slender hull. The American engineer David W. Taylor tested bulbs before the First World War. Around 1960 the Japanese researcher Takao Inui showed how to match a bulb to the bow wave.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>All ships in the lab have the shape of one well-measured hull. The engine power is calculated for a loaded ship with a clean hull, with 15 percent added for wind and waves, 70 percent of the engine power turned into pull, and 170 grams of fuel for each kilowatt-hour. These are typical values, chosen for the lab. Real engines work less well at very low power, so real ships save less than the lab when they sail very slowly.</p>',
        '<p>The waves are those of the linear theory: they do not break. They are drawn five or six times too high. For the bulb, only the bow waves are calculated, not those of the stern, and the percentages show the trend rather than a design value. Beyond the measured range, small fast ships are estimated by a straight line. The ships in the pictures are a little wider and deeper than the ones in the calculation, and the friction layer is drawn much too thick.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A cyclist feels the same rule in air: riding a little slower saves much more strength than time.',
    'A duck that swims fast is held back by its own bow wave. Under water it can go faster.',
    'Racing rowing boats are long and narrow, because short boats run into their own waves.',
    'Swimmers glide farthest about half a metre below the surface, where they make hardly any waves.',
    'A family that travels in one bus needs less fuel than the same people in ten cars.',
  ],
  misconception: {
    wrong: 'A ship that sails twice as fast arrives in half the time and needs about the same fuel for the way.',
    right: 'It arrives in half the time, but it needs about eight times the power, and so about four times the fuel for the same distance. Near its top speed it needs even more.',
  },
  relation: {
    formula: '<i>R</i> = ½<i>ρv</i>²<i>S</i>(<i>C</i><sub>F</sub> + <i>C</i><sub>W</sub>) &nbsp;·&nbsp; <i>P</i> = <i>Rv</i>/<i>η</i>',
    meaning: 'The drag R grows with the square of the speed v, with the wetted surface S and with the numbers for friction and waves. Drag times speed, divided by the efficiency η, gives the engine power P.',
  },
  tryThis: [
    'In “Speed and fuel”, press “24 knots” and then “18 knots”. The fuel for the voyage falls to about half, and the voyage takes 3 days longer.',
    'Move “Speed” from 20 to 26 knots. The violet arrow for the waves grows from almost nothing to nearly the length of the blue one.',
    'In “Bulb under the bow”, set 19 knots. Move “Radius of the bulb” from 0 to 3.5 m. The orange wave grows, and the water beside the ship becomes flatter.',
    'Now press “12 knots”. The dot on the curve drops into the red part: the same bulb does harm.',
    'In “One large or many small”, move “Number of small ships” from 2 to 20. The cargo stays the same, the steel in the water and the power grow.',
  ],
  predict: {
    question: 'The ship slows down from 24 to 18 knots, a quarter less. How much fuel does it need for the same voyage?',
    options: ['The same, because the voyage takes longer', 'About a quarter less', 'About half as much'],
    answer: 2,
    check: 'In “Speed and fuel”, press “24 knots”, read the fuel, then press “18 knots”.',
    explain: 'The drag falls to less than half, because friction falls with the square of the speed and the waves almost vanish. The way is the same, so the fuel falls as much as the force does.',
  },
  quiz: [
    {
      q: 'A captain has time to spare and sails at 12 instead of 24 knots. What happens to the engine power?',
      options: ['It falls to about a half', 'It falls to about an eighth or less', 'It stays the same, but for longer'],
      answer: 1,
      why: 'Power is force times speed. The force falls to about a quarter or less and the speed to a half, so the power falls to about an eighth, or even less because the waves vanish.',
    },
    {
      q: 'Why does the bulb under the bow save fuel?',
      options: ['It cuts through the water like a knife', 'Its own wave partly cancels the wave of the bow', 'It makes the ship lighter at the front'],
      answer: 1,
      why: 'The bulb makes a wave with a hollow where the bow makes a crest. The sum is flatter water. Smaller waves carry away less energy, so the engine has less to do.',
    },
    {
      q: 'Two ferries have the same shape. One is twice as long, wide and deep. How do they compare?',
      options: ['Eight times the volume, four times the wetted surface', 'Twice the volume, twice the wetted surface', 'Four times the volume, eight times the wetted surface'],
      answer: 0,
      why: 'Volume grows with the cube of the length, surface with its square. So the large ferry has only half as much wetted surface for each person on board.',
    },
  ],
  sources: [
    { title: 'Localized Generative Design of Ship Hulls with Diffusion Models and High-Fidelity Assessment (table 3: measured drag of the KRISO container ship)', by: 'H. Keramati et al.', year: 2026, url: 'https://arxiv.org/abs/2610.12870' },
    { title: 'Optimal ship speed and the cubic law revisited: Empirical evidence from an oil tanker fleet', by: 'R. Ådland, P. Cariou, F.-C. Wolff', year: 2020, url: 'https://doi.org/10.1016/j.tre.2020.101972' },
    { title: 'The importance of economies of scale for reductions in greenhouse gas emissions from shipping', by: 'H. Lindstad, B. E. Asbjørnslett, A. H. Strømman', year: 2012, url: 'https://doi.org/10.1016/j.enpol.2012.03.077' },
    { title: 'The use of Ctrl+Z in ship design: removing a bulbous bow', by: 'F. Pérez-Arribas et al.', year: 2023, url: 'https://doi.org/10.1088/1757-899x/1288/1/012044' },
  ],
};
