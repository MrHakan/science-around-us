export default [
  {
    slug: 'why-do-rockets-drop-parts-of-themselves',
    q: 'Why do rockets drop parts of themselves?',
    path: ['spaceflight', 'forces-motion', 'orbits'],
    answer: 'Because empty tanks are dead weight. A rocket at launch is almost all fuel. When the lowest tank is empty, it and its big engines are only a burden for what is left. So they are thrown off. The rest is much lighter, and the remaining fuel makes it far faster.',
    steps: [
      { title: 'Almost all fuel', text: 'This is a Moon rocket like the Saturn V, with tanks of glass. It weighs 2,800 tonnes. More than 90 percent of that is fuel and oxygen. The ship for the crew at the very top makes up less than 2 percent.', view: 'climb', set: { mode: 'climb', burnt: 0, drop: true, load: 45 }, hold: 14, memos: [{ at: 'ship', title: 'What it is all about', text: 'All the rest serves to make this fast.' }] },
      { title: 'The first part burns', text: 'In two and a half minutes the lowest part burns 2,000 tonnes. The rocket gets lighter all the time, and so it speeds up more and more. Then the big tank is empty. Together with its engines it still weighs more than 130 tonnes.', view: 'climb', act: 'launch', speed: 0.55, hold: 15, memos: [{ at: 'first', title: 'Soon empty', text: 'Watch the level in the tanks.' }] },
      { title: 'Off it goes', text: 'The empty part is let go. The next one fires. It has to push 630 tonnes instead of 770. Such an empty part falls back, in the time of the Moon flights into the ocean. Today some of them come back in one piece.', view: 'climb', set: { burnt: 82 }, ease: 3, hold: 15, memos: [{ at: 'gone', title: 'Dropped', text: 'Its work is done.' }] },
      { title: 'And if we keep it all?', text: 'Same fuel, same engines, but nothing is dropped. The dead weight is dragged along to the end. In our sums the rocket then wins 8.4 kilometres a second instead of 12.3. That is not even enough for an orbit round the Earth, let alone for the Moon.', view: 'climb', set: { drop: false, burnt: 100 }, ease: 5, hold: 16, memos: [{ at: 'first', title: 'Dead weight', text: 'Empty, but still along for the ride.' }] },
      { title: 'The law behind it', text: 'What counts is how many times heavier the rocket is before burning than after. To gain the same speed again, it has to be as many times heavier once more. So the weight grows very fast. Throwing off parts helps out of this trap.', view: 'upper', set: { drop: true, burnt: 97 }, ease: 3, hold: 15, memos: [{ at: 'third', title: 'Small and light', text: 'Now little fuel has a great effect.' }] },
    ],
    sources: [
      { title: 'Ideal Rocket Equation', by: 'NASA Glenn Research Center', url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/ideal-rocket-equation/' },
      { title: 'Saturn Launch Vehicles (press information)', by: 'NASA', url: 'https://www.nasa.gov/wp-content/uploads/static/history/alsj/02_Saturn_Launch_Vehicles_pp8-14.pdf' },
      { title: 'Looking Closer at the Saturn V', by: 'Smithsonian National Air and Space Museum', year: 2018, url: 'https://airandspace.si.edu/stories/editorial/looking-closer-saturn-v' },
    ],
  },
  {
    slug: 'why-does-a-capsule-glow-when-it-comes-home',
    q: 'Why does a capsule glow when it comes home?',
    path: ['spaceflight', 'gas-laws', 'drag'],
    answer: 'It is much faster than sound, so the air cannot get out of its way. The air in front is squeezed together and gets thousands of degrees hot. This hot air glows and heats the front of the capsule. Rubbing along the sides plays only a small part. A blunt shield keeps the hottest air at a distance.',
    steps: [
      { title: 'Coming home fast', text: 'A capsule in orbit flies at almost 8 kilometres a second. To land it has to get rid of all this speed. It carries hardly any fuel for that. So it uses the air as a brake. Up here at 120 kilometres there is almost none.', view: 'enter', set: { mode: 'enter', from: 'orbit', shape: 'blunt', way: 0 }, hold: 13, memos: [{ at: 'shield', title: 'Bottom first', text: 'The flat side with the shield goes ahead.' }] },
      { title: 'The air piles up', text: 'Now it dives deeper. Air in front of a slow thing moves aside in good time. Here it is overrun. It is squashed within a thin layer, the shock wave, and squashed air gets hot. You know this from a bicycle pump, only here it is far more violent.', view: 'shield', act: 'enter', speed: 0.5, hold: 16, memos: [{ at: 'front', title: 'Squeezed, not rubbed', text: 'The glow sits in front, not at the sides.' }] },
      { title: 'Why so blunt?', text: 'A pointed nose would seem better. But then the hot air lies close to it, and the tip would get far too hot. A blunt shield pushes a cushion of air ahead. Most of the heat stays in this air and flows past. Julian Allen of NASA’s forerunner found this out in the early 1950s.', view: 'enter', set: { shape: 'sharp', way: 62 }, ease: 3, hold: 16, memos: [{ at: 'front', title: 'Too hot at the tip', text: 'In our estimate more than 3,000 degrees.' }] },
      { title: 'A shield that wears away', text: 'Back to the blunt one. Its shield is made to char. Bits of it turn to gas, drift off and carry heat away. So the inside stays cool although the front glows. People inside are pressed into their seats with several times their weight.', view: 'shield', set: { shape: 'blunt', way: 48 }, ease: 3, hold: 15, memos: [{ at: 'shield', title: 'Sacrificed', text: 'It loses material so that the ship loses none.' }] },
      { title: 'Straight from the Moon', text: 'From the Moon a capsule arrives at 11 kilometres a second. That is 1.4 times as fast, but twice the energy. The front edge of the Apollo shield got hotter than 2,500 degrees Celsius. At the end parachutes do the rest.', view: 'enter', set: { from: 'moon' }, act: 'enter', speed: 0.55, hold: 16, memos: [{ at: 'wake', title: 'A faint trail', text: 'Hot air streams away behind it.' }] },
    ],
    sources: [
      { title: 'Core Area of Expertise: Entry Systems', by: 'NASA Ames Research Center', url: 'https://www.nasa.gov/ames/core-area-of-expertise-entry-systems/' },
      { title: 'A Short History of Reentry and Recovery from Space', by: 'R. Launius', year: 2014, url: 'https://launiusr.wordpress.com/2014/12/01/a-short-history-of-reentry-and-recovery-from-space-in-less-than-1000-words/' },
      { title: 'Autonomous Precision Landing of Space Rockets', by: 'L. Blackmore', year: 2016, url: 'https://www.nae.edu/164334/Autonomous-Precision-Landing-of-Space-Rockets' },
    ],
  },
  {
    slug: 'how-can-a-rocket-land-standing-up',
    q: 'How can a rocket land standing up?',
    path: ['spaceflight', 'balance', 'forces-motion'],
    answer: 'It falls with its engines first and lets the air brake it. Then an engine starts at just the right moment, so that its speed is zero exactly when it touches the ground. All the way down it balances itself: fins steer in the air, and the engine swivels to keep it upright.',
    steps: [
      { title: 'Falling, engines first', text: 'The lowest part of a rocket has done its work and comes back. It is as tall as a house of fourteen floors and nearly empty. It falls at almost 1,000 kilometres an hour. The air already brakes it, and four grid fins steer it to the landing place.', view: 'land', set: { mode: 'land', burn: 2200, steer: true }, act: 'land', speed: 0.35, hold: 14, memos: [{ at: 'fins', title: 'Fins like a grid', text: 'They turn and push the air to the side.' }] },
      { title: 'The engine starts', text: 'At 2,200 metres one engine fires, downwards, against the fall. Even at its weakest it pushes harder than the booster weighs. So it cannot hover. It has one try to be at a standstill exactly on the ground.', view: 'land', act: 'land', speed: 0.75, hold: 16, memos: [{ at: 'engine', title: 'Braking', text: 'Full force until just above the ground.' }] },
      { title: 'Zero at zero', text: 'Speed zero at height zero: that is the art. If the engine starts too late, the booster hits the ground. If it starts much too early, it stops too high up and has to drop. The computer works out the way down again and again during the flight.', view: 'legs', act: 'land', speed: 1.2, hold: 16, memos: [{ at: 'legs', title: 'Out they come', text: 'The legs unfold at the last moment.' }] },
      { title: 'Too late', text: 'We let the engine start at 1,200 metres. It does its best, but the way is too short. The booster still has over 300 kilometres an hour when the ground comes. Many tests ended like this before it worked.', view: 'land', set: { burn: 1200 }, act: 'land', speed: 0.9, hold: 16, memos: [{ at: 'engine', title: 'Four seconds late', text: 'Every second here means 250 metres.' }] },
      { title: 'Like a broom on your hand', text: 'Now nobody balances. A long thing with the push at its lower end tips over at once, like a broom on your hand. That is why sensors measure the tilt many times a second, and fins and engine move against it. In 2015 a first stage came back like this after a satellite launch.', view: 'land', set: { burn: 2200, steer: false }, act: 'land', speed: 0.4, hold: 16, memos: [{ at: 'engine', title: 'Out of balance', text: 'A small tilt grows by itself.' }] },
    ],
    sources: [
      { title: 'Autonomous Precision Landing of Space Rockets', by: 'L. Blackmore', year: 2016, url: 'https://www.nae.edu/164334/Autonomous-Precision-Landing-of-Space-Rockets' },
      { title: 'SpaceX Falcon 9 Returns to Flight, Sticks Landing at Cape Canaveral', by: 'The Planetary Society', year: 2015, url: 'https://www.planetary.org/articles/20151221-spacex-rtf-sticks-landing' },
    ],
  },
];
