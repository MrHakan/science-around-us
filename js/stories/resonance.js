export default [
  {
    slug: 'can-a-singer-break-a-glass',
    q: 'Can a singer really break a glass?',
    path: ['resonance', 'sound', 'materials'],
    answer: 'Yes, but hardly anyone can. The singer must hit the glass’s own note almost exactly and hold it very loudly. Then every sound wave gives the rim another small push at the right moment, until the glass bends too far. In 2005 a singer did it on camera, at about 105 decibels.',
    steps: [
      { title: 'Every glass has its own note', text: 'Tap a thin wine glass and it rings. The rim swings to and fro between two ovals, always at the same speed. This one does so 556 times a second. Your ear hears that as its note.', view: 'rim', set: { mode: 'glass', sing: false, thick: false }, act: ['again', 'tap'], speed: 0.5, hold: 12, memos: [{ at: 'rim', title: 'Two ovals in turn', text: 'Drawn much slower and far larger than in a real glass.' }] },
      { title: 'The wrong note does nothing', text: 'Our singer starts a little too low, at 548 hertz. A push helps the rim, but soon the next ones come at the wrong moment and brake it. The glass hardly stirs.', view: 'glass', set: { sing: true, tone: 548, loud: 100 }, act: 'again', hold: 12, memos: [{ at: 'singer', title: 'Loud, but wrong', text: 'Only eight vibrations per second are missing.' }] },
      { title: 'The right note adds up', text: 'Now the voice hits 556 hertz. Every wave arrives just when the rim is swinging that way already. Each push is tiny, but none is lost. This build-up is called resonance. The straw in the glass begins to rattle.', view: 'rim', set: { tone: 556, loud: 101 }, act: 'again', hold: 13, memos: [{ at: 'rim', title: 'Growing with every push', text: 'It works like pushing a swing.' }] },
      { title: 'Loud enough to break', text: 'The rim bends farther the louder the voice is. Glass hardly stretches. Somewhere a tiny scratch opens, and the crack races through the bowl. All this takes less than a second in reality.', view: 'glass', set: { loud: 108 }, act: 'again', hold: 13, memos: [{ at: 'shards', title: 'Too far', text: 'Which glass breaks depends on its invisible flaws.' }] },
      { title: 'Why your glasses are safe', text: 'With a thick everyday glass the same voice does nothing. Such a glass loses its swing almost at once and is far stiffer. Even with fine crystal, the singer of 2005 needed twelve tries before one gave way.', set: { thick: true, loud: 110 }, act: 'again', hold: 13, memos: [{ at: 'singer', title: 'As loud as a jackhammer', text: 'Normal speech has about 50 to 60 decibels.' }] },
    ],
    sources: [
      { title: 'Fact or Fiction?: An Opera Singer’s Piercing Voice Can Shatter Glass', by: 'K. Schrock, Scientific American', year: 2007, url: 'https://www.scientificamerican.com/article/fact-or-fiction-opera-singer-can-shatter-glass/' },
      { title: 'The effect of liquid on the vibrational intensity of a wineglass at steady state resonance', by: 'J. Lee', year: 2018, url: 'https://arxiv.org/abs/1801.07514' },
      { title: 'College Physics 2e, section 16.8: Forced Oscillations and Resonance', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/16-8-forced-oscillations-and-resonance' },
    ],
  },
  {
    slug: 'how-do-you-make-a-swing-go-higher',
    q: 'How do you make a swing go higher?',
    path: ['resonance', 'energy', 'forces-motion'],
    answer: 'By giving it a small push in its own rhythm, again and again. A helper pushes just as the swing starts forward. On your own you use your body: lean back with your legs out while you swing forward, and fold up on the way back. Each time a little energy is added.',
    steps: [
      { title: 'A swing has its own rhythm', text: 'Left alone, a swing slowly dies away, because air and hinges take its energy. But its rhythm hardly changes. Big or small, each trip to and fro takes about three seconds. That depends on the length of the ropes.', view: 'swing', set: { mode: 'swing', how: 'still' }, act: 'again', hold: 13, memos: [{ at: 'seat', title: 'Three seconds', text: 'A heavier child swings in nearly the same time.' }] },
      { title: 'One push every three seconds', text: 'Now someone helps, with one gentle push every three seconds. Each push comes as the swing is moving forward. So it always speeds the swing up, and the red marks climb higher and higher.', set: { how: 'push', beat: 3 }, act: 'again', hold: 15, memos: [{ at: 'push', title: 'Small pushes, big swing', text: 'What counts is the right moment.' }] },
      { title: 'Pushes at the wrong time', text: 'The same push, but every 2.2 seconds. Some pushes help. Others meet the swing on its way back and brake it. After many pushes, hardly anything has happened.', set: { beat: 2.2 }, act: 'again', hold: 14, memos: [{ at: 'push', title: 'Out of step', text: 'What one push gives, the next one takes.' }] },
      { title: 'Without any help', text: 'You can also be your own helper. Lean back and stretch your legs while you swing forward. Fold up on the way back. When your body tips one way, it turns the swing the other way. Your muscles supply the energy.', view: 'rider', set: { how: 'pump' }, act: 'again', hold: 15, memos: [{ at: 'body', title: 'Lean in time', text: 'Children find this rhythm by feel.' }] },
      { title: 'Earlier and earlier', text: 'Researchers filmed people on swings. Near the ground they leaned back farthest when passing the lowest point. The higher they got, the earlier in the swing they did it. Good swingers adjust all the time.', hold: 14, memos: [{ at: 'legs', title: 'Legs join in', text: 'Trunk and legs move together.' }] },
      { title: 'How to stop', text: 'Do everything the wrong way round, and lean forward while you swing forward. Now your body works against the swing at every pass. It calms down much faster than on its own.', set: { how: 'wrong' }, act: 'again', hold: 13, memos: [{ at: 'body', title: 'The same trick as a brake', text: 'Energy goes from the swing back into you.' }] },
    ],
    sources: [
      { title: 'Pumping a Playground Swing', by: 'A. A. Post et al.', year: 2007, url: 'https://doi.org/10.1123/mcj.11.2.136' },
      { title: 'Initial phase and frequency modulations of pumping a playground swing', by: 'C. Hirata et al.', year: 2023, url: 'https://doi.org/10.1103/physreve.107.044203' },
      { title: 'Adaptive resonance and pumping a swing', by: 'P. Glendinning', year: 2020, url: 'https://doi.org/10.1088/1361-6404/ab6a63' },
    ],
  },
  {
    slug: 'why-do-skyscrapers-hide-a-giant-pendulum',
    q: 'Why do some skyscrapers hide a giant pendulum?',
    path: ['resonance', 'forces-motion', 'plate-tectonics'],
    answer: 'Every tower sways in its own slow rhythm. If gusts hit this rhythm, the sway builds up and people inside feel sick. A heavy ball that hangs near the top swings in the same rhythm, but a little later. So it always pulls the tower back, and oil pistons turn its motion into heat.',
    steps: [
      { title: 'Towers are like slow swings', text: 'A skyscraper must bend a little, or it would break. This tower is modelled on Taipei 101 in Taiwan, 508 metres high. Once disturbed, it sways to and fro every 6.8 seconds. The gusts here come faster than that, and little happens.', view: 'tower', set: { mode: 'tower', ball: false, gust: 4.6 }, act: 'again', hold: 13, memos: [{ at: 'top', title: 'Sway at the top', text: 'Drawn about a hundred times larger than real.' }] },
      { title: 'The wind finds the rhythm', text: 'Wind does not blow evenly. Behind a tower it curls into whirls, first on one side, then on the other. If these pushes come every 6.8 seconds, each one adds to the last. The top floors move by tens of centimetres.', set: { gust: 6.8 }, act: 'again', speed: 2, hold: 15, memos: [{ at: 'top', title: 'Resonance', text: 'It does not break the tower, but it makes people sick.' }] },
      { title: 'A ball in the top floors', text: 'So the builders hung a ball there. It weighs 660 tonnes and is about 5.5 metres wide. The ropes are just long enough for it to swing in the same rhythm as the tower.', view: 'ball', set: { ball: true }, act: 'again', hold: 14, memos: [{ at: 'weight', title: 'As heavy as 100 elephants', text: 'Visitors can walk round it.' }] },
      { title: 'Always a step behind', text: 'The tower moves first, and the heavy ball follows a quarter of a swing later. Through its ropes and pistons it then pulls against the motion of the tower. The pistons press oil through narrow holes, and the energy ends up as heat.', hold: 15, memos: [{ at: 'piston', title: 'Shock absorbers', text: 'They keep the ball from swinging too far.' }] },
      { title: 'The sway stays small', text: 'Look at the chart. The gusts still hit the rhythm, but the sway stops growing early. In real storms, which blow less regularly, such a ball takes away about a third of the motion.', view: 'tower', hold: 13, memos: [{ at: 'top', title: 'Calmer', text: 'Switch the ball off to compare.' }] },
      { title: 'And in an earthquake?', text: 'The ground jerks quickly, much faster than the tower can sway. Against such jolts the ball helps little. There the strong and flexible steel frame has to do the work. Afterwards the ball helps the tower to come to rest.', act: 'quake', speed: 0.7, hold: 14, memos: [{ at: 'street', title: 'The ground shakes', text: 'Taipei 101 stands close to a fault.' }] },
    ],
    sources: [
      { title: 'Dynamic Behavior of Taipei 101 Tower: Field Measurement and Numerical Analysis', by: 'Q. S. Li et al.', year: 2011, url: 'https://doi.org/10.1061/(ASCE)ST.1943-541X.0000264' },
      { title: 'Study of wind-induced vibrations in tall buildings with tuned mass dampers taking into account vortices effects', by: 'A. A. Momtaz et al.', year: 2017, url: 'https://doi.org/10.1007/s40091-017-0174-9' },
      { title: 'Analysis of tuned mass damper effect on vibration control over tall building in seismic prone areas – A state-of-art review', by: 'C. Sandya et al.', year: 2023, url: 'https://doi.org/10.1051/e3sconf/202339101191' },
    ],
  },
];
