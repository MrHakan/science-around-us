export default [
  {
    slug: 'how-do-starlings-fly-together',
    q: 'How do thousands of birds turn at once?',
    path: ['flocking', 'neurons', 'evolution'],
    answer: 'They do not turn quite at once, and nobody gives the order. Each starling watches about seven neighbours and copies them: keep a little distance, fly the same way, stay together. When one bird turns, its neighbours follow almost immediately, then theirs. A turn runs through hundreds of birds in about half a second, so all seem to turn at once.',
    steps: [
      { title: 'Hundreds of birds, no leader', text: 'On winter evenings starlings gather above their sleeping place. A flock may hold a few hundred birds or several hundred thousand. It bends and folds like smoke. It looks as if somebody was steering it, but nobody is.', view: 'home', set: { mode: 'birds', near: 7, rule: 'all', show: 'none', falcon: false }, act: 'start', hold: 15, memos: [{ at: 'marked', title: 'Which one is the leader?', text: 'None. This bird cannot even see the whole flock.' }] },
      { title: 'Watch seven neighbours', text: 'Researchers filmed real flocks with several cameras and worked out where each bird was. The result: a starling keeps an eye on its nearest six or seven neighbours, however far away they are. All the others do not matter to it.', view: 'flock', set: { show: 'mark' }, hold: 16, memos: [{ at: 'marked', title: 'One bird and its seven', text: 'As the birds change places, the seven change too.' }] },
      { title: 'Take away one rule', text: 'Three rules are enough for this model: do not bump, fly the same way as your neighbours, stay close to them. Here the middle rule is switched off. The birds still keep together, but now they only mill about like a cloud of midges.', view: 'home', set: { show: 'none', rule: 'noalign' }, hold: 18, memos: [{ at: 'flock', title: 'Together, but no flock', text: 'The curve below shows how many fly the same way.' }] },
      { title: 'How a turn spreads', text: 'All three rules are back. Now one bird at the edge turns. Its neighbours see it and turn too, then the next ones. Red birds turned first, blue ones last. In real flocks of 400 birds this takes little more than half a second.', set: { rule: 'all', show: 'turn' }, hold: 18, memos: [{ at: 'first', title: 'It started here', text: 'The lab shows it more slowly, so that you can follow it.' }] },
      { title: 'What is it good for?', text: 'A falcon needs one single bird to aim at. In a dense flock that swerves all the time this is hard, and many eyes notice it early. People who counted thousands of flocks also saw birds of prey at about every third one.', set: { show: 'none', falcon: true }, hold: 18, memos: [{ at: 'falcon', title: 'The hunter', text: 'The flock opens in front of it and closes behind it.' }] },
    ],
    sources: [
      { title: 'Interaction ruling animal collective behavior depends on topological rather than metric distance: Evidence from a field study', by: 'M. Ballerini et al.', year: 2008, url: 'https://doi.org/10.1073/pnas.0711437105' },
      { title: 'Information transfer and behavioural inertia in starling flocks', by: 'A. Attanasi et al.', year: 2014, url: 'https://doi.org/10.1038/nphys3035' },
      { title: 'Birds of a feather flock together: Insights into starling murmuration behaviour revealed using citizen science', by: 'A. E. Goodenough et al.', year: 2017, url: 'https://doi.org/10.1371/journal.pone.0179277' },
    ],
  },
  {
    slug: 'why-do-traffic-jams-appear-from-nowhere',
    q: 'Why do traffic jams appear from nowhere?',
    path: ['flocking', 'waves', 'chaos'],
    answer: 'When a road is nearly full, a tiny disturbance is enough. One driver brakes a little, the next one reacts late and brakes harder, and so on, until somebody stops. The jam then moves backwards as a wave: cars leave it at the front while others run into it at the back. No accident is needed.',
    steps: [
      { title: 'Twenty-two cars on a ring', text: 'In 2008 researchers in Japan put 22 cars on a round track 230 metres long. The drivers were asked to go steadily at about 30 kilometres an hour. No traffic light, no crossing, no narrow place. At first everything flows. Our model drivers are more careful and start at about 17.', view: 'cars', set: { mode: 'cars', cars: 22, brisk: 0.6, calm: false }, act: 'start', hold: 14, memos: [{ at: 'slow', title: 'Each follows the next', text: 'Every driver only watches the car in front.' }] },
      { title: 'One small tap on the brake', text: 'One driver brakes for a moment. The car behind notices it a little late and has to brake harder. The third brakes harder still. After a dozen cars somebody stands still, although the first one is long gone.', act: 'brake', hold: 16, memos: [{ at: 'slow', title: 'Red: hardly moving', text: 'Even without this tap the jam appears here after a while.' }] },
      { title: 'The jam runs backwards', text: 'Watch the red patch and the trees. The cars drive forwards, but the jam moves backwards. On real roads it does so about as fast as a cyclist. At its front one car after the other gets away. At its back new ones arrive just as quickly.', hold: 18, memos: [{ at: 'front', title: 'Free at last', text: 'In the chart below the jam is the red band that slopes the other way.' }] },
      { title: 'One calm driver', text: 'The car with the flag now drives differently. It does not rush to close each gap, but rolls along at a steady pace. The gap in front of it swallows the wave. In an experiment with real cars, one such car among more than twenty was enough.', set: { calm: true }, hold: 22, memos: [{ at: 'helper', title: 'Not faster, but steadier', text: 'Nobody has to stand still any more. After a while the average speed rises, too.' }] },
      { title: 'With more room the wave dies', text: 'Only twelve cars are left, and again one driver brakes. The gaps are large enough, so the others need not brake hard and the disturbance fades. That is why jams from nowhere appear when a road is nearly full. Keeping your distance helps.', set: { calm: false, cars: 12 }, act: 'brake', hold: 18, memos: [{ at: 'slow', title: 'Already forgotten', text: 'A gap to the next car gives you safety and smooths the traffic.' }] },
    ],
    sources: [
      { title: 'Traffic jams without bottlenecks—experimental evidence for the physical mechanism of the formation of a jam', by: 'Y. Sugiyama et al.', year: 2008, url: 'https://doi.org/10.1088/1367-2630/10/3/033001' },
      { title: 'Dissipation of stop-and-go waves via control of autonomous vehicles: Field experiments', by: 'R. E. Stern et al.', year: 2018, url: 'https://doi.org/10.1016/j.trc.2018.02.005' },
      { title: 'Phase transition in traffic jam experiment on a circuit', by: 'S. Tadaki et al.', year: 2013, url: 'https://doi.org/10.1088/1367-2630/15/10/103034' },
    ],
  },
  {
    slug: 'how-do-fireflies-flash-together',
    q: 'How do fireflies flash in time?',
    path: ['flocking', 'resonance', 'body-clock'],
    answer: 'Each firefly has a rhythm of its own, but it reacts to the light of the others. When it sees a flash, it is a little earlier with its own next flash. Again and again these small corrections pull the insects closer together, until whole trees blink in one beat. No conductor is needed.',
    steps: [
      { title: 'Each to its own beat', text: 'Fireflies are beetles that make light in their abdomen. Mostly the males flash and look for a female. Here every one follows only its own inner clock. So the bush twinkles without any order.', view: 'flies', set: { mode: 'flies', link: 0, differ: 3 }, act: 'mix', hold: 14, memos: [{ at: 'glow', title: 'A cold light', text: 'A substance in its body reacts with oxygen. It gives off light without getting hot.' }] },
      { title: 'A flash is catching', text: 'Now they pay attention to each other. Think of each clock as a glass that slowly fills. When it is full, the firefly flashes and starts again from empty. Every flash it sees adds a small drop, so its own turn comes sooner.', view: 'fly', set: { link: 60 }, hold: 16, memos: [{ at: 'glow', title: 'Drop by drop', text: 'If the glass is nearly full, a drop makes it flash along with the others.' }] },
      { title: 'One beat for all', text: 'Those who flash together stay together, and the group grows. A larger group adds more drops and pulls even harder. After a few rounds nearly all flash at the same moment. In the chart the scattered dots turn into straight lines.', view: 'flies', set: { link: 100 }, hold: 18, memos: [{ at: 'crowd', title: 'Now almost together', text: 'Two mathematicians proved in 1990 that this simple rule nearly always leads to one beat.' }] },
      { title: 'Even if the clocks differ', text: 'No two insects are alike. Here some clocks run much faster than others, and still a common beat appears. In nature it needs enough fireflies: researchers saw no order in a thin swarm, but bursts of common flashes in a dense one.', set: { differ: 14 }, hold: 18, memos: [{ at: 'crowd', title: 'Many weak pulls', text: 'If they followed each other only a little, these differences would win.' }] },
      { title: 'Easier for her to see', text: 'In one species researchers showed females artificial flashes. They answered 82 percent of the flashes that came in time, but only 3 percent of the jumbled ones. Order makes the signal easy to read in all that twinkling.', set: { differ: 3 }, hold: 18, memos: [{ at: 'female', title: 'A female in the grass', text: 'She answers just after the common flash.' }] },
    ],
    sources: [
      { title: 'Synchronization of Pulse-Coupled Biological Oscillators', by: 'R. E. Mirollo, S. H. Strogatz', year: 1990, url: 'https://doi.org/10.1137/0150098' },
      { title: 'Self-organization in natural swarms of Photinus carolinus synchronous fireflies', by: 'R. Sarfati, J. C. Hayes, O. Peleg', year: 2021, url: 'https://doi.org/10.1126/sciadv.abg9259' },
      { title: 'Firefly synchrony: a behavioral strategy to minimize visual clutter', by: 'A. Moiseff, J. Copeland', year: 2010, url: 'https://doi.org/10.1126/science.1190421' },
    ],
  },
];
