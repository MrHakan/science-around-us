export default [
  {
    slug: 'why-is-there-no-eclipse-every-month',
    q: 'Why isn’t there an eclipse every month?',
    path: ['eclipses', 'moon-tides', 'gravity'],
    answer: 'Because the Moon’s path is tilted by 5 degrees against the path of the Earth. At most new Moons its shadow passes above or below us, and at most full Moons the Moon misses Earth’s shadow. Only about twice a year do Sun, Earth and Moon stand in one straight line.',
    steps: [
      { title: 'New Moon, but no eclipse', text: 'Once a month the Moon passes between us and the Sun. You would expect it to cover the Sun each time. But look from the side: its shadow goes past the Earth.', view: 'miss', set: { mode: 'year', run: false, tilt: 5.1, day: 114.8 }, hold: 13, memos: [{ at: 'shade', title: 'The Moon’s shadow', text: 'It always points away from the Sun. Here it passes above us and falls into empty space.' }] },
      { title: 'The Moon’s path is tilted', text: 'The tilt is only 5 degrees. But the Moon is far away, so it can be 34,000 km above or below the line from Sun to Earth. That is almost three times the width of the Earth.', memos: [{ at: 'path', title: 'Tilted path', text: 'Above the plane it is yellow, below it is blue. The tilt is drawn 4 times too steep.' }] },
      { title: 'The tilt keeps its direction', text: 'As the Earth goes round the Sun, the Moon’s path stays tilted the same way. So the spots where it crosses the plane, from yellow to blue, point at the Sun only about twice a year.', view: 'home', set: { day: 203.1 }, ease: 11, hold: 18, memos: [{ at: 'cross', title: 'The crossing', text: 'The Moon must be near this spot when it passes the Sun.' }] },
      { title: 'Now everything is in line', text: 'On 22 July 2028 the new Moon is almost level with us. Its shadow hits the Earth. People in Australia and New Zealand will see the Sun go dark during the day.', view: 'hit', hold: 13, memos: [{ at: 'shade', title: 'A hit', text: 'The dots under the scene show it: only the ones inside the band are eclipses.' }] },
      { title: 'What if there were no tilt?', text: 'Then the Moon would cross the line every time. We would get an eclipse of the Sun at every new Moon and an eclipse of the Moon at every full Moon: 25 in one year, instead of 5.', view: 'home', set: { tilt: 0, run: true, hour: -1.1 }, hold: 14, memos: [{ at: 'path', title: 'A flat path', text: 'Now every dot in the strip lies inside the band.' }] },
      { title: 'And the shadow is small', text: 'Even in a real eclipse most people miss the best part. The dark spot is usually less than 270 km wide and races over the Earth. At one given place, centuries usually pass between two total eclipses.', view: 'spot', set: { mode: 'solar', run: false, dist: 360, aside: 0, hour: 0 }, ease: 9, hold: 15, memos: [{ at: 'half', title: 'Half-shadow', text: 'Around the dark spot the Sun is only partly covered.' }, { at: 'sky', title: 'Under the dark spot', text: 'The Moon just covers the whole Sun.' }] },
    ],
    sources: [
      { title: 'Why Do Eclipses Happen?', by: 'NASA Science', url: 'https://science.nasa.gov/eclipses/geometry/' },
      { title: 'Astronomy 2e, section 4.7: Eclipses of the Sun and Moon', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/4-7-eclipses-of-the-sun-and-moon' },
      { title: 'Solar Eclipses: 2021 – 2030', by: 'NASA', url: 'https://eclipse.gsfc.nasa.gov/SEdecade/SEdecade2021.html' },
      { title: 'Catalog of Solar Eclipses: 2001 to 2100', by: 'NASA', url: 'https://eclipse.gsfc.nasa.gov/SEcat5/SE2001-2100.html' },
      { title: 'The Frequency of Solar Eclipses for a Given Place: A New Approach to a Classic Question', by: 'G. Jones et al.', year: 2026, url: 'https://arxiv.org/abs/2602.04797' },
      { title: 'Development and validation of a learning progression for change of seasons, solar and lunar eclipses, and moon phases', by: 'I. Testa et al.', year: 2015, url: 'https://doi.org/10.1103/physrevstper.11.020102' },
    ],
  },
  {
    slug: 'why-does-the-moon-turn-red',
    q: 'Why does the Moon turn red in an eclipse?',
    path: ['eclipses', 'light-color', 'atmosphere'],
    answer: 'In a total eclipse of the Moon, the Earth blocks all direct sunlight. But a little light grazes the Earth and passes through our air. The air scatters the blue part away, as at sunset, and bends the red part into the shadow. That red light falls on the Moon.',
    steps: [
      { title: 'The Moon enters Earth’s shadow', text: 'Behind the Earth a long shadow reaches out into space. Sometimes the full Moon moves through it. On the big Moon you see what people on Earth see: a dark bite that grows.', view: 'lunar', set: { mode: 'lunar', run: false, air: true, dust: 0.1, hour: -1.25 }, hold: 12, memos: [{ at: 'red', title: 'A round bite', text: 'It is the edge of Earth’s shadow. It is curved because the Earth is a ball.' }] },
      { title: 'Inside, it glows red', text: 'After about an hour the Moon is completely inside. No sunlight can reach it in a straight line. You would expect it to turn black. Instead it glows like copper.', set: { hour: 0 }, ease: 6, hold: 14, memos: [{ at: 'red', title: 'Total eclipse', text: 'The Moon is now many thousand times dimmer than usual, but our eyes adapt.' }] },
      { title: 'Our air sorts the light', text: 'Follow the light that just grazes the Earth. It travels hundreds of kilometres through air. The air throws the blue part out to all sides. Mostly red is left, exactly as at sunset.', view: 'rays', hold: 14, memos: [{ at: 'blue', title: 'Blue is scattered', text: 'This is the light that makes the daytime sky blue.' }, { at: 'rim', title: 'A ring of sunsets', text: 'Along this ring the Sun is just rising or setting.' }] },
      { title: 'And bends it into the shadow', text: 'Air also bends light a little, like a weak lens: by about one degree. That is enough. By the time it has reached the distance of the Moon, the red light fills the shadow.', hold: 13, memos: [{ at: 'cone', title: 'Red light in the shadow', text: 'It is weak, but it is the only light there.' }] },
      { title: 'Without air: black', text: 'Take the air away. Now the light flies straight on, past the shadow. Nothing falls on the Moon, and it would vanish among the stars until the eclipse is over.', view: 'lunar', set: { air: false }, hold: 12, memos: [{ at: 'red', title: 'Gone', text: 'So the red Moon shows that the Earth has air.' }] },
      { title: 'If you stood on the Moon', text: 'You would see the dark Earth slide in front of the Sun, with a thin red ring around it. The ring is every sunrise and every sunset on Earth, all at the same moment.', view: 'moonside', set: { air: true }, hold: 13, memos: [{ at: 'rim', title: 'The ring lights the Moon', text: 'After big volcanic eruptions, dust dims it, and the Moon turns almost black.' }] },
    ],
    sources: [
      { title: 'Glancing Views of the Earth: From a Lunar Eclipse to an Exoplanetary Transit', by: 'A. García Muñoz et al.', year: 2012, url: 'https://doi.org/10.1088/0004-637x/755/2/103' },
      { title: 'Lunar eclipses: Probing the atmosphere of an inhabited planet', by: 'A. García Muñoz', year: 2013, url: 'https://doi.org/10.1051/epjconf/20134707001' },
      { title: 'Earth’s atmosphere’s lowest layers probed during a lunar eclipse', by: 'K. Kawauchi et al.', year: 2018, url: 'https://arxiv.org/abs/1806.09085' },
      { title: 'Astronomy 2e, section 4.7: Eclipses of the Sun and Moon', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/4-7-eclipses-of-the-sun-and-moon' },
    ],
  },
];
