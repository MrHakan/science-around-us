export default [
  {
    slug: 'why-do-you-get-jet-lag',
    q: 'Why do you get jet lag?',
    path: ['body-clock', 'seasons', 'neurons'],
    answer: 'Because the clock in your brain stays on the time of the place you left. It can only move about an hour a day, so for a few days it says night while the new city says morning. Daylight at the right hour is what moves it.',
    steps: [
      { title: 'Two clocks, one day', text: 'At home your two clocks agree. The city clock follows the Sun; the clock in your head follows it too, because morning light corrects it a little every day.', view: 'globe', set: { mode: 'clock', zones: 8, light: true }, act: 'reset', hold: 8, memos: [{ at: 'city', title: 'Where you stand', text: 'The globe turns once a day. Nine in the morning here, and the Sun is up.' }] },
      { title: 'Eight hours east', text: 'You fly to Tokyo. The flight takes half a day; in summer the local clocks have jumped eight hours forward. Nothing in your body has been told about it.', view: 'globe', act: 'east', hold: 10, memos: [{ at: 'dial', title: 'It stayed behind', text: 'The lower dial still shows London time. Your body is in the middle of its night.' }] },
      { title: 'The first morning', text: 'Tokyo is awake and bright. Your clock says one in the morning, and that is when it expects deep sleep. You feel heavy all day and wide awake at two at night.', view: 'dials', hold: 9, memos: [{ at: 'dial', title: 'Eight hours apart', text: 'The gap between the two hands is the jet lag: eight hours, a third of a turn.' }] },
      { title: 'An hour a day', text: 'Daylight in Tokyo pulls your clock earlier, but only by about an hour each day, and in the first days the helpful light comes from about midday on. Watch the lower hand creep towards the upper one over the week.', view: 'globe', act: 'week', hold: 15, memos: [{ at: 'dial', title: 'Closing slowly', text: 'After a week the two clocks nearly agree. Eight zones east, about eight days.' }] },
      { title: 'Light is what moves it', text: 'Stay indoors and the clock barely hears about the new day. The same flight, the same week, but most of the gap is still there.', view: 'globe', set: { light: false }, act: ['reset', 'east', 'week'], hold: 16, memos: [{ at: 'dial', title: 'Hardly moved', text: 'Dim indoor light is a weak signal. The clock drifts instead of shifting.' }] },
      { title: 'Why west is kinder', text: 'Flying west you have to go to bed later, and your clock is happy to run late: it is a little slower than a day by nature. The same eight hours close in about five days.', view: 'globe', set: { light: true }, act: ['reset', 'west', 'week'], hold: 16, memos: [{ at: 'city', title: 'Los Angeles', text: 'Evening light here is the helpful kind. It pushes the clock the way it already wants to go.' }] },
    ],
    sources: [
      { title: 'How to Travel the World Without Jet Lag', by: 'C. I. Eastman, H. J. Burgess', year: 2009, url: 'https://doi.org/10.1016/j.jsmc.2009.02.006' },
      { title: 'Stability, Precision, and Near-24-Hour Period of the Human Circadian Pacemaker', by: 'C. A. Czeisler et al.', year: 1999, url: 'https://doi.org/10.1126/science.284.5423.2177' },
      { title: 'A Phase Response Curve to Single Bright Light Pulses in Human Subjects', by: 'S. B. S. Khalsa, M. E. Jewett, C. Cajochen, C. A. Czeisler', year: 2003, url: 'https://doi.org/10.1113/jphysiol.2003.040477' },
      { title: 'Generation of circadian rhythms in the suprachiasmatic nucleus', by: 'M. H. Hastings, E. S. Maywood, M. Brancaccio', year: 2018, url: 'https://doi.org/10.1038/s41583-018-0026-z' },
    ],
  },
  {
    slug: 'why-does-coffee-keep-you-awake',
    q: 'Why does coffee keep you awake?',
    path: ['body-clock', 'neurons', 'learning'],
    answer: 'While you are awake, adenosine gathers in your brain and lands on docking sites that tell nerve cells to slow down. Caffeine fits the same sites without switching them on. The tiredness is still there; for a few hours fewer cells pass it on.',
    steps: [
      { title: 'Morning: the tube is empty', text: 'You woke an hour ago. Most of the night’s adenosine has been cleared away, and the tube that stands for it is nearly empty. This is as fresh as the day gets.', view: 'desk', set: { mode: 'pressure', cup: 'none', big: false, hour: 8 }, hold: 8, memos: [{ at: 'tube', title: 'Sleep pressure', text: 'One bead for every small step of tiredness. It climbs for as long as you stay awake.' }] },
      { title: 'By evening it is full', text: 'Sixteen hours later the tube is near the red ring. When the beads reach it, sleep comes easily. Nothing was used up: something was collected.', view: 'tube', set: { hour: 22.5 }, ease: 7, hold: 11, memos: [{ at: 'tube', title: 'The ring', text: 'The height at which sleep arrives. It moves a little with the time of day.' }] },
      { title: 'Where the beads land', text: 'Each bead is adenosine. On a nerve cell it lands in docking sites like these. A cell holding adenosine fires more slowly, and many quiet cells feel like a heavy head.', view: 'docks', set: { mode: 'docks', hour: 22.5 }, hold: 10, memos: [{ at: 'dock', title: 'A docking site', text: 'Full ones quieten the cell. The line above carries what the cell still sends on.' }] },
      { title: 'Coffee takes the places', text: 'A large cup three hours before bed. Caffeine is shaped enough like adenosine to fit the sites, but it does not switch them on. It only sits in the way.', view: 'close', set: { cup: 'three', big: true }, hold: 11, memos: [{ at: 'caff', title: 'Blocked, not calmed', text: 'White is caffeine. The site is taken, so the cell never hears that message.' }] },
      { title: 'The tiredness is still there', text: 'Look at the tube again. The beads stand as high as before; only the white lid has dropped, and that is the part you still feel. In this model sleep comes about forty minutes later.', view: 'tube', set: { mode: 'pressure', hour: 23.5 }, hold: 11, memos: [{ at: 'tube', title: 'The lid', text: 'Beads above it are tiredness that caffeine is hiding, not tiredness you have avoided.' }] },
      { title: 'It leaves slowly', text: 'Half the caffeine is still in you about five hours after the cup. That is why an afternoon coffee can shorten the night, even when falling asleep felt easy.', view: 'desk', set: { cup: 'six', hour: 26 }, ease: 6, hold: 11, memos: [{ at: 'cup', title: 'Six hours before bed', text: 'Still measurable at bedtime. Sleep starts later and the first hours are lighter.' }] },
    ],
    sources: [
      { title: 'Adenosine, caffeine, and sleep–wake regulation: state of the science and perspectives', by: 'C. F. Reichert, T. Deboer, H.-P. Landolt', year: 2022, url: 'https://doi.org/10.1111/jsr.13597' },
      { title: 'Caffeine Effects on Sleep Taken 0, 3, or 6 Hours before Going to Bed', by: 'C. Drake, T. Roehrs, J. Shambroom, T. Roth', year: 2013, url: 'https://doi.org/10.5664/jcsm.3170' },
      { title: 'The two-process model of sleep regulation: a reappraisal', by: 'A. A. Borbély, S. Daan, A. Wirz-Justice, T. Deboer', year: 2016, url: 'https://doi.org/10.1111/jsr.12371' },
    ],
  },
];
