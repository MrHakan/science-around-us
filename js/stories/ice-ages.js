export default [
  {
    slug: 'what-starts-an-ice-age',
    q: 'What starts an ice age?',
    path: ['ice-ages', 'seasons', 'greenhouse'],
    answer: 'Cool summers in the far north. The orbit of the Earth and the tilt of its axis change slowly, over tens of thousands of years. When northern summers get too weak to melt the winter snow, it piles up into ice. The bright ice and falling carbon dioxide then cool the whole Earth further.',
    steps: [
      { title: 'The last great ice age', text: 'This is the Earth 21,000 years ago. Ice up to 3 km thick lies on Canada and northern Europe. So much water is locked up in it that the sea stands more than 120 metres lower. You could walk from France to England.', view: 'home', set: { mode: 'ice', time: 21, mirror: true, gas: true }, hold: 14, memos: [{ at: 'west', title: 'North America', text: 'The ice reaches as far as New York.' }, { at: 'east', title: 'Northern Europe', text: 'Norway, Sweden and Finland lie under it.' }] },
      { title: 'Three slow changes', text: 'What brought this ice? Look at the orbit. In a rhythm of about 100,000 years it gets rounder and longer again. The tilt of the axis changes in 41,000 years. And the axis wobbles like a top, about once in 26,000 years.', view: 'orbit', set: { mode: 'orbit', stretch: 1.7, tilt: 23.4, near: 169 }, hold: 17, memos: [{ at: 'axis', title: 'The axis', text: 'It slowly follows this circle, so it points to other stars in time.' }] },
      { title: 'Weak summers in the north', text: 'Now the three changes meet. The orbit is long, the axis stands more upright, and northern summer falls where the Earth is far from the Sun. The far north then gets about a tenth less sunlight in June than it does today.', view: 'summer', act: 'cool', hold: 17, memos: [{ at: 'june', title: '65° north', text: 'On this yellow circle the snow melts late, or not at all.' }] },
      { title: 'Snow survives the summer', text: 'About 116,000 years ago this happened. You see the ice 6,000 years later. A cold winter is not enough, because it is always cold up there in winter. What counts is that some snow is left in autumn. New snow falls on it, year after year, and slowly turns into ice.', view: 'close', set: { mode: 'ice', time: 110 }, hold: 15, memos: [{ at: 'west', title: 'It begins here', text: 'A few centimetres a year make a mountain of ice in 10,000 years.' }] },
      { title: 'Two helpers', text: 'The orbit alone would only make small ice sheets. Here is the same moment, 21,000 years ago, without the two helpers: ice that reflects sunlight, and the ocean that swallows carbon dioxide. Switch both on again, and the ice reaches New York.', view: 'home', set: { time: 21, mirror: false, gas: false }, hold: 17, memos: [{ at: 'west', title: 'Much less ice', text: 'The orbit gives the push. The helpers make it big.' }] },
      { title: 'Again and again', text: 'Watch 400,000 years go by. Four times the ice grew slowly and melted fast. The next weak summers would come in some 50,000 years. The carbon dioxide that we have added is likely to hold back even that ice age.', set: { mirror: true, gas: true }, act: 'play', hold: 40, memos: [{ at: 'west', title: 'Slow up, fast down', text: 'About 90,000 years to grow, some 10,000 to melt.' }] },
    ],
    sources: [
      { title: 'Variations in the Earth’s Orbit: Pacemaker of the Ice Ages', by: 'J. D. Hays, J. Imbrie, N. J. Shackleton', year: 1976, url: 'https://doi.org/10.1126/science.194.4270.1121' },
      { title: 'Insolation-driven 100,000-year glacial cycles and hysteresis of ice-sheet volume', by: 'A. Abe-Ouchi et al.', year: 2013, url: 'https://doi.org/10.1038/nature12374' },
      { title: 'Critical insolation–CO2 relation for diagnosing past and future glacial inception', by: 'A. Ganopolski, R. Winkelmann, H. J. Schellnhuber', year: 2016, url: 'https://doi.org/10.1038/nature16494' },
      { title: 'Milankovitch Theory and climate', by: 'A. Berger', year: 1988, url: 'https://doi.org/10.1029/RG026i004p00624' },
      { title: 'Insolation values for the climate of the last 10 million years', by: 'A. Berger, M. F. Loutre', year: 1991, url: 'https://doi.org/10.1016/0277-3791(91)90033-Q' },
      { title: 'Changing State of the Climate System', by: 'S. K. Gulev et al. (IPCC)', year: 2023, url: 'https://doi.org/10.1017/9781009157896.004' },
    ],
  },
  {
    slug: 'how-does-old-ice-remember-the-climate',
    q: 'How does old ice remember the climate?',
    path: ['ice-ages', 'greenhouse', 'evidence'],
    answer: 'In the middle of Antarctica snow never melts. Each year a new layer buries the old ones and presses them into ice. Air from that time stays trapped in small bubbles, and the water itself tells how cold it was. A core drilled through 3 km of ice reaches back 800,000 years.',
    steps: [
      { title: 'Snow that never melts', text: 'At Dome C in Antarctica it is −55 °C on average. Only a few centimetres of ice are added each year, but none ever melt. So the layers lie on top of each other like the pages of a diary, with the oldest at the bottom.', view: 'core', set: { mode: 'core', depth: 0 }, hold: 14, memos: [{ at: 'snow', title: 'This year', text: 'The newest page of the diary.' }, { at: 'bottom', title: 'The oldest page', text: 'Here the ice is about 800,000 years old.' }] },
      { title: 'From snow to ice', text: 'At 50 metres down, the snow is about 1,000 years old. The weight above presses the grains together. Air can still move between them. Only at about 100 metres do the last gaps close.', view: 'piece', set: { depth: 50 }, hold: 14, memos: [{ at: 'piece', title: 'Grains of snow', text: 'They grow together, and the gaps get smaller and smaller.' }] },
      { title: 'A bubble of old air', text: 'Below that, the air is locked in for good. This bubble comes from the last ice age. Each orange dot stands for ten carbon dioxide molecules in a million of air. There are 19 dots. In today’s air there would be more than 42.', set: { depth: 500 }, hold: 15, memos: [{ at: 'bubble', title: 'Air from the ice age', text: 'In the laboratory the ice is crushed in a vacuum, and the gas comes out.' }] },
      { title: 'Water as a thermometer', text: 'A few water molecules are heavier than the others. On the way to the pole they rain out first, and more so when it is cold. So the less heavy water there is in a layer, the colder it was. Here it was about 9 °C colder than today.', hold: 15, memos: [{ at: 'thermo', title: 'Read from the water', text: 'This is the temperature on the ice in Antarctica, not of the whole Earth.' }] },
      { title: 'Three kilometres down', text: 'The drill cuts out one piece after the other. Blue layers fell in cold times, orange ones in warm times. Deep down, the weight has squeezed the layers so thin that one metre holds about a thousand years.', view: 'core', act: 'drill', hold: 20, memos: [{ at: 'bore', title: 'Back in time', text: 'Follow the vertical line in the curve below.' }] },
      { title: 'What the diary says', text: 'In 800,000 years carbon dioxide and temperature rose and fell together. Carbon dioxide went from about 170 to 300 and back, but never above. In 2025 it stood at about 425, and most of the rise came within one lifetime.', set: { depth: 3190 }, hold: 16, memos: [{ at: 'layers', title: 'Eight ice ages', text: 'Each wide blue band is one of them, each orange one a warm time between.' }] },
    ],
    sources: [
      { title: 'Eight glacial cycles from an Antarctic ice core', by: 'EPICA community members', year: 2004, url: 'https://doi.org/10.1038/nature02599' },
      { title: 'High-resolution carbon dioxide concentration record 650,000–800,000 years before present', by: 'D. Lüthi et al.', year: 2008, url: 'https://doi.org/10.1038/nature06949' },
      { title: 'Orbital and Millennial Antarctic Climate Variability over the Past 800,000 Years', by: 'J. Jouzel et al.', year: 2007, url: 'https://doi.org/10.1126/science.1141038' },
      { title: 'The EDC3 chronology for the EPICA Dome C ice core', by: 'F. Parrenin et al.', year: 2007, url: 'https://doi.org/10.5194/cp-3-485-2007' },
    ],
  },
];
