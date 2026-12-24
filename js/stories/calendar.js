export default [
  {
    slug: 'why-do-we-need-leap-days',
    q: 'Why do we need leap days?',
    path: ['calendar', 'seasons', 'orbits'],
    answer: 'Because the Earth does not turn a whole number of times on its way round the Sun. The cycle of the seasons takes about 365 days and almost 6 hours. If we always counted 365 days, the calendar would run ahead of the seasons by about 24 days in a century. A leap day now and then holds it back.',
    steps: [
      { title: 'Once round the Sun', text: 'The Earth sets off where spring begins. The red house on it turns once a day; to let you see it, we draw only a few turns. When the Earth is back at the green mark, 365 days have passed, and almost 6 hours more. The year does not fit into whole days.', view: 'leap', set: { mode: 'leap', rule: 'none', years: 0, drop: false }, act: 'round', hold: 16, memos: [{ at: 'gap', title: 'Not quite even', text: '365 days, 5 hours and 49 minutes.' }] },
      { title: 'A calendar without leap days', text: 'We always count 365 days and begin again. Every year the calendar is almost 6 hours too early. The ring of months slides against the seasons. After a hundred years spring begins in the middle of April, and after 750 years in September.', view: 'leap', set: { years: 100 }, ease: 6, hold: 15, memos: [{ at: 'spring', title: 'Beginning of spring', text: 'It stays put. The dates slide past it.' }] },
      { title: 'Every fourth year', text: 'Four times almost 6 hours make nearly a day. So Julius Caesar’s calendar of 46 BC added a day every fourth year. A year then has 365.25 days on average. That fits very well, but it is about 11 minutes too long.', view: 'leap', set: { rule: 'julian', years: 100 }, hold: 14, memos: [{ at: 'ring', title: 'Hardly any drift', text: 'Not even one day in a hundred years.' }] },
      { title: 'Eleven minutes add up', text: 'Now more than twelve centuries pass, from the year 325 to 1582. The eleven minutes have grown to almost ten days. Spring begins on 11 March, not on 21 March. For the Church that mattered, because the date of Easter hangs on it.', view: 'leap', set: { years: 1257 }, ease: 6, hold: 15, memos: [{ at: 'spring', title: '11 March', text: 'The calendar is about ten days behind now.' }] },
      { title: 'Ten days that never were', text: 'In 1582 Pope Gregory XIII had ten days dropped. Thursday, 4 October, was followed by Friday, 15 October. That put spring back on 21 March. Some countries joined at once, others only centuries later, so for a long time neighbours had different dates.', view: 'leap', set: { drop: true }, hold: 14, memos: [{ at: 'ring', title: 'One jerk', text: 'The ring turns by ten days, and the dates fit again.' }] },
      { title: 'The rule of today', text: 'So that it does not happen again, some leap days are left out. Years that end in 00 have one only if 400 divides them: 2000 had one, 2100 will not. This makes 97 leap days in 400 years. It takes about 3,300 years until that is one day out.', view: 'leap', set: { rule: 'greg', years: 2000, drop: false }, ease: 5, hold: 16, memos: [{ at: 'spring', title: 'After 2,000 years', text: 'Still less than a day out.' }] },
    ],
    sources: [
      { title: 'Leap Years', by: 'U.S. Naval Observatory', url: 'https://aa.usno.navy.mil/faq/leap_years' },
      { title: 'The Date of Easter', by: 'U.S. Naval Observatory', url: 'https://aa.usno.navy.mil/faq/easter' },
      { title: 'Introduction to Calendars', by: 'U.S. Naval Observatory', url: 'https://aa.usno.navy.mil/faq/calendars' },
    ],
  },
  {
    slug: 'why-do-ramadan-and-easter-move-through-the-year',
    q: 'Why do Ramadan and Easter move through the year?',
    path: ['calendar', 'moon-tides', 'seasons'],
    answer: 'Both follow the Moon, and moons do not fit into a year. Twelve moons take about 354 days, 11 fewer than a year. The Islamic calendar counts twelve moons and begins again, so Ramadan comes about 11 days earlier each year. Easter is tied to the Moon and to spring, so it only swings between two dates.',
    steps: [
      { title: 'Twelve moons are too short', text: 'The ring shows one year. Each dark ball is a new moon, about 29 and a half days after the last. Twelve such moons make 354 days. Then 11 days are still missing to a full year, the red piece. Every calendar with a Moon in it has to deal with them.', view: 'top', set: { mode: 'moon', year: 2027 }, hold: 15, memos: [{ at: 'gapDays', title: 'Eleven days', text: 'The rest after twelve moons.' }] },
      { title: 'Ramadan goes round', text: 'The Islamic calendar follows the Moon alone. Twelve moons are one year, and the next begins. So each of its months, Ramadan among them, comes about 11 days earlier in our year. We stack the years on top of each other, and the green pieces wind round like a stair.', view: 'moon', set: { year: 2020 }, act: 'pass', hold: 18, memos: [{ at: 'helix', title: 'Round once in about 33 years', text: 'In that time the fast falls in every season.' }] },
      { title: 'Seen or calculated', text: 'When does the month begin? For religious purposes many Muslims go by the first thin crescent that is seen in the evening. It depends on place and weather. For other purposes there are tables, and this lab uses one. The real first day can be a day or two apart, and can differ between countries.', view: 'moon', set: { year: 2027 }, hold: 16, memos: [{ at: 'fast', title: 'By the table', text: 'Days of this calendar begin at sunset, the evening before.' }] },
      { title: 'Easter swings', text: 'Easter is a Sunday, the first after the first full moon on or after 21 March. From year to year the Moon makes it jump by one to three weeks, but spring holds it fast. It always lies between 22 March and 25 April. The churches use a full moon from tables, which can differ a little from the real one.', view: 'moon', set: { year: 2035 }, ease: 5, hold: 17, memos: [{ at: 'egg', title: 'Golden: Easter', text: 'It goes to and fro, but never round.' }] },
      { title: 'Two dates for Easter', text: 'Many Eastern churches still work out Easter with the old Julian calendar and its Moon tables. The blue balls show it. In some years both fall on the same day, in others they lie up to five weeks apart, as in 2027: 28 March and 2 May.', view: 'moon', set: { year: 2027 }, ease: 4, hold: 15, memos: [{ at: 'egg', title: '28 March 2027', text: 'The blue ball, 2 May, is a good way further on.' }] },
      { title: 'A thirteenth month', text: 'There is a third way. The Jewish and the Chinese calendar also follow the Moon, but now and then they add a whole month, so that they keep step with the Sun. In 19 years there are almost exactly 235 moons. None of these ways is wrong. They follow different things in the sky.', view: 'top', hold: 16, memos: [{ at: 'moons', title: 'New moons', text: 'Nineteen years later they fall on nearly the same dates.' }] },
    ],
    sources: [
      { title: 'Introduction to Calendars', by: 'U.S. Naval Observatory', url: 'https://aa.usno.navy.mil/faq/calendars' },
      { title: 'The Date of Easter', by: 'U.S. Naval Observatory', url: 'https://aa.usno.navy.mil/faq/easter' },
      { title: 'Crescent Moon Visibility', by: 'U.S. Naval Observatory', url: 'https://aa.usno.navy.mil/faq/crescent' },
    ],
  },
  {
    slug: 'why-does-a-day-have-24-hours-and-a-week-seven-days',
    q: 'Why does a day have 24 hours and a week seven days?',
    path: ['calendar', 'body-clock', 'solar-system'],
    answer: 'People made it so; neither is written in the sky. The hours go back to ancient Egypt, with twelve for the night and twelve for the day. Why twelve is not certain. The seven-day week is known early from the Hebrew Bible. In the Roman Empire it was joined with a week named after seven wandering stars.',
    steps: [
      { title: 'What the sky gives', text: 'A day, a month and a year can be seen in the sky. An hour and a week cannot. They are rules that people made, and others took over. Below lies a day with 24 hours, light and dark. The seven balls stand for the seven stars that wander across the sky.', view: 'week', set: { mode: 'week', season: 3, hours: 24 }, hold: 14, memos: [{ at: 'dayBand', title: 'Twelve and twelve', text: 'Light ones for the day, dark ones for the night.' }] },
      { title: 'Twelve hours of night', text: 'About 4,000 years ago tables of stars were painted inside coffin lids in Egypt. They divide the night into twelve parts, each with its star. Later there were also twelve hours for the day. Why twelve? Perhaps it was handy, perhaps it came from the Egyptian week of ten days. Nobody knows for sure.', view: 'week', hold: 17, memos: [{ at: 'night', title: 'Star by star', text: 'When the next one rose, the next hour had begun.' }] },
      { title: 'Hours that stretched', text: 'In those days the time from sunrise to sunset always had twelve hours, in summer and in winter. So a summer hour in Egypt was longer than a winter hour, 68 minutes against 52. Greek astronomers calculated with 24 equal hours. In daily life these came only with mechanical clocks, from the 14th century on.', view: 'week', set: { season: 11.75 }, ease: 5, hold: 18, memos: [{ at: 'dayBand', title: 'Winter day', text: 'Twelve narrow hours of light, twelve wide ones of night.' }] },
      { title: 'Six days and one of rest', text: 'The earliest clear source for a seven-day week is the Hebrew Bible, with six days of work and a day of rest. You often read that it came from Babylon or Egypt. Historians who went through the texts found no evidence for that. The Egyptians had weeks of ten days, and the Romans a cycle of eight.', view: 'week', set: { season: 3 }, hold: 16, memos: [{ at: 'wheel', title: 'Seven, but why?', text: 'Seven days fit neither the month nor the year.' }] },
      { title: 'Names from the wheel', text: 'Around the time of Augustus a second week appears in Italy. Each hour belonged to one of the seven wandering stars, in order from slow to fast. A day got its name from the star of its first hour. After 24 hours the wheel stands three places further. Watch the names come out.', view: 'week', act: 'week', hold: 20, memos: [{ at: 'board', title: 'In this order', text: 'Saturn, Sun, Moon, Mars, Mercury, Jupiter, Venus.' }] },
      { title: 'With 25 hours', text: 'The two sevens fit together and became one week. With Christianity it spread through the Roman Empire in the fourth century, and later round the world. The order of the days even keeps a trace of the 24 hours. With 25 hours in a day, Friday would come after Saturday.', view: 'week', set: { hours: 25 }, act: 'week', hold: 19, memos: [{ at: 'board', title: 'Another order', text: 'Only 24 hours give the order that we know.' }] },
    ],
    sources: [
      { title: 'Ancient Egyptians measured the first hour, and changed how we related to time', by: 'R. Cockcroft, S. Symons', year: 2023, url: 'https://theconversation.com/ancient-egyptians-measured-the-first-hour-and-changed-how-we-related-to-time-203659' },
      { title: 'The seven-day week in the Roman Empire: origins, standardization, and diffusion', by: 'I. Bultrighini, S. Stern', year: 2021, url: 'https://discovery.ucl.ac.uk/id/eprint/10126925/' },
      { title: 'Why is a minute divided into 60 seconds, an hour into 60 minutes, yet there are only 24 hours in a day?', by: 'M. A. Lombardi', year: 2007, url: 'https://www.scientificamerican.com/article/experts-time-division-days-hours-minutes/' },
    ],
  },
];
