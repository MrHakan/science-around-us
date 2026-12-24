export default {
  id: 'calendar',
  title: 'The calendar',
  field: 'earth',
  simple: [
    'Day, month and year come from the sky, but they do not fit into each other. Every calendar has to make up for that.',
    'Leap days keep our calendar in step with the seasons. Other calendars follow the Moon, or the Moon and the Sun together.',
    'Hours and weeks are made by people. They come from Egypt, the Hebrew Bible and the Roman Empire.',
  ],
  sections: [
    {
      title: 'Three clocks that do not agree',
      body: [
        '<p>The sky offers three clocks. The Earth turns: that makes a day. The Moon goes through its shapes in about 29 and a half days: that makes a month. The seasons come round in a <span class="term" data-def="The time from one beginning of spring to the next, about 365.2422 days.">solar year</span> of about 365 and a quarter days.</p>',
        '<p>None of them fits into another a whole number of times. Twelve moons are 11 days too short for a year, and thirteen are far too long. A calendar has to decide what it wants to follow, and how it deals with the rest.</p>',
      ].join(''),
    },
    {
      title: 'Leap days hold the seasons',
      body: [
        '<p>The calendar that most countries use for daily life follows the Sun. An ordinary year has 365 days. The missing hours pile up, and a <span class="term" data-def="An extra day, 29 February, that is added in some years.">leap day</span> takes them in, normally every fourth year. That is slightly too much. So in 400 years three leap days are left out.</p>',
        '<p>Without leap days your birthday would wander slowly through the seasons. A birthday in summer would lie in winter after about 750 years.</p>',
      ].join(''),
    },
    {
      title: 'Calendars with a Moon',
      body: [
        '<p>The Islamic calendar is a <span class="term" data-def="A calendar whose months follow the Moon, without regard to the seasons.">lunar calendar</span>. Its year has twelve moons, 354 or 355 days. That is why Ramadan and all feasts move through all seasons, once round in about 33 years.</p>',
        '<p>The Jewish and the Chinese calendar follow both. In some years they add a thirteenth month. So their feasts swing by some weeks but stay in their season. Easter does something similar: it depends on a full moon in spring, and it has to be a Sunday.</p>',
      ].join(''),
    },
    {
      title: 'Hours and weeks are agreements',
      body: [
        '<p>In ancient Egypt the night had twelve parts and later the day had twelve as well. These hours were long in summer and short in winter. Hours of equal length became common only with mechanical clocks.</p>',
        '<p>The week of seven days has two roots. One is the Jewish week with its day of rest. The other is a Roman week in which each day belonged to one of seven <span class="term" data-def="The Sun, the Moon and the five planets that can be seen without a telescope; they move against the other stars.">wandering stars</span>. That is where the names come from: Saturday from Saturn, Sunday from the Sun, Monday from the Moon. The other English names stand for northern gods who were matched with Roman ones.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Leap days.</strong> The seasons need 365.2422 days. Without leap days the error is 0.2422 days a year, 24 days a century. With one in four years it is 365.25 − 365.2422 = 0.0078 days, about 11 minutes. From 325 to 1582 that makes 1257 · 0.0078 ≈ 10 days. Today’s rule gives 365 + 97/400 = 365.2425 days and an error of 0.0003 days, one day in about 3,300 years.</p>',
        '<p><strong>Moons.</strong> 12 · 29.5306 = 354.37 days. The rest of 10.9 days a year fills a whole year after about 33 years. And 19 years of 365.2422 days are 6939.6 days, while 235 moons are 6939.7 days.</p>',
        '<p><strong>The names of the days.</strong> 24 = 3 · 7 + 3. So the first hour of each day falls three places further in the row Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The path.</strong> Sun, Earth and distances are not to scale, and the Earth is drawn with about twelve turns a year. The four seasons are drawn equally long; in reality they differ by a few days. The drift is counted from a year in which spring began on 21 March. In a real year the beginning of spring jumps to and fro by up to a day.</p>',
        '<p><strong>The tower</strong> shows Ramadan from a table with 30-year cycles. The month that people really keep can begin a day or two earlier or later, and a day begins at sunset. New moons are spaced evenly here; real ones come up to about 14 hours early or late. Easter follows the church rules exactly, Western and Eastern. Some churches do it differently.</p>',
        '<p><strong>The wheel.</strong> The lengths of the old hours are calculated for Abydos in Egypt from sunrise to sunset. The Egyptians left out twilight. The Romans counted the first hour partly from the evening and partly from the morning. For the order of the names that makes no difference.</p>',
      ].join(''),
    },
    {
      title: 'A calendar arrives slowly', deeper: true,
      body: [
        '<p>Pope Gregory’s new calendar began in October 1582 in Italy, Spain, Portugal and Poland. Britain followed in 1752 and had to drop eleven days by then. Russia changed in 1918 and Greece in 1923, with thirteen days. That is why Russia’s “October Revolution” is remembered in November.</p>',
        '<p>People have tried other weeks too. After the French Revolution a week had ten days for some years. It did not last.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Somebody born on 29 February has a real birthday only every four years, and once in a while only after eight.',
    'Your birthday falls one weekday later each year, and two after a leap day: 365 days are 52 weeks and one day.',
    'The holidays round Easter move by up to five weeks, and the school calendar in many countries moves with them.',
    'Chinese New Year lies between late January and late February, because it falls on a new moon.',
  ],
  misconception: {
    wrong: 'A leap year comes exactly every four years.',
    right: 'Nearly. Years that end in 00 are left out unless 400 divides them. 1900 had no 29 February, 2000 had one, and 2100 will have none.',
  },
  relation: {
    formula: '365 + 1/4 − 1/100 + 1/400 = 365.2425',
    meaning: 'The average length of a calendar year in days: one leap day every 4 years, none every 100 years, but one again every 400 years. The seasons need 365.2422 days.',
  },
  tryThis: [
    'Press “Once round the Sun”. The Earth is back at the green mark after 365 days and almost 6 hours.',
    'Set “Leap days” to “None” and press “Let the years pass”. In about 1,500 years the months slide once round the seasons.',
    'Choose “Every 4th year”, set “Years gone by” to 1257 and switch on “Ten days dropped”.',
    'Choose “Moon and Sun” and press “Let the years pass”. Ramadan winds round, Easter goes to and fro.',
    'Choose “Hours and weekdays”, press “Run through a week”, then set “Hours in a day” to 25 and do it again.',
  ],
  predict: {
    question: 'Suppose we had no leap days at all. On which date would spring begin after a hundred years?',
    options: ['Still on 21 March', 'In the middle of April', 'At the end of February'],
    answer: 1,
    check: 'Set “Leap days” to “None” and “Years gone by” to 100, and read the first number.',
    explain: 'Every year the calendar starts again almost 6 hours too early. In a hundred years that adds up to 24 days. The seasons do not wait for it, so spring falls on 14 April.',
  },
  quiz: [
    {
      q: 'Why does Ramadan sometimes fall in summer and sometimes in winter?',
      options: ['It is moved to the best weather', 'Its calendar counts twelve moons, not a solar year', 'The Moon is slower in winter'],
      answer: 1,
      why: 'Twelve moons are about 11 days shorter than a year. The Islamic calendar adds no month to make up for it. So each month moves through all seasons in about 33 years.',
    },
    {
      q: 'In 1582 the day after 4 October was 15 October. What was that for?',
      options: ['To put the calendar back in step with the seasons', 'To make the year shorter for ever', 'To begin the week on another day'],
      answer: 0,
      why: 'The old calendar had fallen about ten days behind the seasons. Leaving out ten dates put this right. The days of the week went on without a gap: a Thursday was followed by a Friday.',
    },
    {
      q: 'Which of these is not given by the sky?',
      options: ['The year', 'The month', 'The week'],
      answer: 2,
      why: 'A year is a cycle of the seasons, and a month was once a cycle of the Moon. Nothing in the sky repeats every seven days. The week is an agreement between people.',
    },
  ],
  sources: [
    { title: 'Leap Years', by: 'U.S. Naval Observatory', url: 'https://aa.usno.navy.mil/faq/leap_years' },
    { title: 'Introduction to Calendars', by: 'U.S. Naval Observatory', url: 'https://aa.usno.navy.mil/faq/calendars' },
    { title: 'The Date of Easter', by: 'U.S. Naval Observatory', url: 'https://aa.usno.navy.mil/faq/easter' },
    { title: 'Ancient Egyptians measured the first hour, and changed how we related to time', by: 'R. Cockcroft, S. Symons', year: 2023, url: 'https://theconversation.com/ancient-egyptians-measured-the-first-hour-and-changed-how-we-related-to-time-203659' },
    { title: 'The seven-day week in the Roman Empire: origins, standardization, and diffusion', by: 'I. Bultrighini, S. Stern', year: 2021, url: 'https://discovery.ucl.ac.uk/id/eprint/10126925/' },
  ],
};
