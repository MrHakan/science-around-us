export default [
  {
    slug: 'why-do-bridges-have-gaps',
    q: 'Why do long bridges have gaps in the road?',
    path: ['thermal-expansion', 'bridges', 'materials'],
    answer: 'A bridge gets longer in the heat and shorter in the cold, because its atoms need more room when they shake harder. A steel bridge of 100 metres changes by about 8 centimetres between winter and summer. The gap lets it move. Without the gap, the bridge would push against its supports with enormous force.',
    steps: [
      { title: 'Steel fingers in the road', text: 'At the end of the long bridge two steel combs slide into each other. Your car goes tock-tock over them. Below you see the joint cut open. The dark deck on the right is the bridge, the wall on the left stands on firm ground.', view: 'bridge', set: { mode: 'bridge', air: 15, length: 100, jam: false }, act: 'again', hold: 12, memos: [{ at: 'comb', title: 'Finger joint', text: 'A wheel always finds steel under it.' }, { at: 'far', title: 'The whole bridge', text: '100 metres long.' }] },
      { title: 'A hot summer day', text: 'The sun heats the steel to 45 degrees. The bridge grows by almost 4 centimetres and pushes its comb deeper into the other one. Each metre has gained only a third of a millimetre, but there are 100 of them.', view: 'joint', set: { air: 45 }, ease: 4, hold: 12, memos: [{ at: 'comb', title: 'Nearly closed', text: 'The fingers have moved together.' }] },
      { title: 'Hot atoms need more room', text: 'This is the reason, shown in a metal ball. Its atoms shake all the time. When they are hot they shake harder and push their neighbours a little farther away. So the whole piece grows, in every direction.', view: 'atoms', set: { mode: 'ring', ball: 450, hole: 20, metal: 'steel' }, ease: 3, hold: 12, memos: [{ at: 'coldsize', title: 'Blue line', text: 'The size when cold. The growth is drawn much too large.' }] },
      { title: 'An icy winter night', text: 'At 20 degrees below zero the bridge has shrunk, and the gap is wide open. Under the deck you find rollers, so that the heavy bridge can creep back and forth without scraping.', view: 'roller', set: { mode: 'bridge', air: -20 }, ease: 4, hold: 12, memos: [{ at: 'roller', title: 'Roller', text: 'Watch the red mark: it turns with every change of the weather.' }] },
      { title: 'Longer bridge, wider gap', text: 'A bridge of 250 metres changes two and a half times as much, about 20 centimetres in a year. So the longest bridges need several joints, or very big ones.', view: 'bridge', set: { length: 250, air: 10 }, ease: 4, hold: 11, memos: [{ at: 'comb', title: 'Longer fingers', text: 'They must still reach each other in winter.' }] },
      { title: 'When stones block the joint', text: 'Now dirt and stones fill the gap, and the summer comes. The steel cannot grow. It presses against the wall with the weight of 2,700 tonnes, and the concrete cracks. That is why workers clean these joints every year.', view: 'joint', set: { length: 100, jam: true, air: 45 }, ease: 4, hold: 13, memos: [{ at: 'stones', title: 'No room', text: 'Small stones are enough.' }, { at: 'crackwall', title: 'Cracks', text: 'The wall gives way first.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 13.2: Thermal Expansion of Solids and Liquids', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/13-2-thermal-expansion-of-solids-and-liquids' },
      { title: 'Modern Bridge Bearings and Expansion Joints for Road Bridges', by: 'A. Niemierko', year: 2016, url: 'https://doi.org/10.1016/j.trpro.2016.05.501' },
      { title: 'Temperature Effects on Concrete Slab on Steel Girder Bridges with Malfunctioning Expansion Joints', by: 'I. F. Ozkan, H. H. Almansour', year: 2023, url: 'https://doi.org/10.11159/iccste23.179' },
    ],
  },
  {
    slug: 'how-does-an-iron-know-when-it-is-hot',
    q: 'How does an iron know when it is hot enough?',
    path: ['thermal-expansion', 'circuits', 'homeostasis'],
    answer: 'Inside sits a strip of two metals joined together. When it gets hot, one of them grows more than the other, so the strip curls. At the right temperature it pushes a switch open and the heating stops. When the iron cools, the strip straightens, the switch closes, and the heating starts again.',
    steps: [
      { title: 'An iron, cut open', text: 'You have just plugged it in. The current flows from the cable through a switch to the heater, a loop of metal on the sole plate. It glows, and the plate warms up.', view: 'iron', set: { mode: 'iron', dial: 180, strip: 'two', damp: false }, act: 'again', speed: 0.5, hold: 10, memos: [{ at: 'heater', title: 'Heater', text: '2,000 watts, as much as two hundred LED lamps.' }] },
      { title: 'Two metals in one strip', text: 'The strip above the plate gets hot as well. The golden half is brass, the grey half a steel with nickel that hardly grows in the heat. Brass gets longer, but it is stuck to its partner. The strip can only curl up.', view: 'strip', speed: 0.6, hold: 12, memos: [{ at: 'brass', title: 'Brass', text: 'Grows about 16 times as much as the metal above it.' }] },
      { title: 'Click', text: 'Now the tip of the strip has risen far enough and lifts the upper contact. The current stops. You can hear this click when you iron. The small lamp goes out as well.', speed: 0.9, hold: 12, memos: [{ at: 'contact', title: 'Switch', text: 'Two contacts. If they touch, current flows.' }] },
      { title: 'Off and on, all the time', text: 'The iron cools a little, the strip straightens, and the switch closes again. So the temperature swings up and down around the chosen value. A damp shirt takes a lot of heat, and the heater has to work much more.', view: 'iron', set: { damp: true }, speed: 1.2, hold: 13, memos: [{ at: 'shirt', title: 'Damp cloth', text: 'Steam carries the heat away.' }] },
      { title: 'What the dial does', text: 'Turn it down for silk, and the switch moves closer to the strip. Now a small bend is enough to open it. The dial does not make heat. It only chooses how far the strip must curl.', view: 'strip', set: { dial: 110 }, ease: 2, speed: 2, hold: 12, memos: [{ at: 'dial', text: 'A long screw joins the dial to the switch.' }, { at: 'strip', title: 'Less bend', text: 'At 110 degrees it is enough.' }] },
      { title: 'With one metal alone', text: 'Swap the strip for plain steel. It gets longer, but nothing pulls it to one side, so it stays straight. The switch never opens. The iron grows hotter and hotter, and the shirt burns.', view: 'iron', set: { strip: 'one', dial: 180, damp: false }, speed: 2.1, hold: 14, memos: [{ at: 'strip', title: 'Straight', text: 'Real irons have a fuse that melts in such a case.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 13.2: Thermal Expansion of Solids and Liquids', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/13-2-thermal-expansion-of-solids-and-liquids' },
      { title: 'Analysis of Bi-Metal Thermostats', by: 'S. Timoshenko', year: 1925, url: 'https://doi.org/10.1364/josa.11.000233' },
      { title: 'Modeling and simulation of bimetallic strips in industrial circuit breakers', by: 'L. Maurelli et al.', year: 2021, url: 'https://doi.org/10.1016/j.ifacol.2021.08.460' },
    ],
  },
  {
    slug: 'why-does-hot-glass-crack',
    q: 'Why does a hot glass crack under cold water?',
    path: ['thermal-expansion', 'materials', 'heat'],
    answer: 'The cold water chills only the inner side of the glass at first. This side wants to shrink, but the rest of the wall is still hot and holds it stretched. Glass passes heat on slowly and stands pulling badly. The pull opens a tiny scratch, and the crack races through the wall.',
    steps: [
      { title: 'A hot glass', text: 'This glass comes out of the oven at 120 degrees. On the right you see a cut through its wall. All of it is equally hot, all of it has grown equally. Nothing pulls, nothing pushes.', view: 'glass', set: { mode: 'glass', kind: 'plain', hot: 120, cold: 10, thick: 4 }, act: 'again', hold: 10, memos: [{ at: 'outer', title: 'Four millimetres', text: 'The wall, much enlarged.' }] },
      { title: 'Cold water goes in', text: 'The first layer turns cold at once, while the layers behind it are still hot. Glass lets heat through about 200 times more slowly than aluminium does.', view: 'wall', act: 'pour', speed: 0.1, hold: 11, memos: [{ at: 'inner', title: 'Cold layer', text: 'It wants to shrink and cannot. Red arrows: it is being pulled.' }] },
      { title: 'It cracks', text: 'The pull grows to 40 newtons on every square millimetre. That is too much for the scratch on the inner side. It opens, the crack runs through, and the glass falls apart. Glass can take ten times more when it is pressed than when it is pulled.', act: 'pour', speed: 0.5, hold: 10, view: 'glass', memos: [{ at: 'crack', title: 'Starts at a scratch', text: 'Every used glass has thousands of them, too fine to see.' }] },
      { title: 'Oven glass holds', text: 'The same water goes into glass made for the oven. It contains boron and grows only a third as much in the heat. So there is less to shrink, and the pull stays far below the limit.', view: 'wall', set: { kind: 'oven' }, act: 'pour', speed: 0.45, hold: 12, memos: [{ at: 'inner', title: 'Short arrows', text: 'Just as cold, but it hardly wants to shrink.' }] },
      { title: 'Thick glass is worse', text: 'A thick wall looks strong. But its inside stays hot for longer, and the pull climbs higher. Even at 90 degrees this thick glass breaks. Thin tea glasses and laboratory flasks survive much more.', set: { kind: 'plain', thick: 9, hot: 90 }, view: 'glass', act: 'pour', speed: 0.42, hold: 11, memos: [{ at: 'outer', title: 'Still hot', text: 'The heat needs about a minute to get through nine millimetres.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 13.2: Thermal Expansion of Solids and Liquids', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/13-2-thermal-expansion-of-solids-and-liquids' },
      { title: 'Thermal and mechanical characterization of borosilicate glass', by: 'N. Bouras et al.', year: 2009, url: 'https://doi.org/10.1016/j.phpro.2009.11.074' },
      { title: 'Tempered glass and thermal shock of ceramic materials', by: 'L. R. Bunnell', year: 1992, url: 'https://ntrs.nasa.gov/citations/19920021022' },
    ],
  },
];
