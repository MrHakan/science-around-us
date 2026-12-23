export default [
  {
    slug: 'why-do-ships-have-a-bulb-on-the-bow',
    q: 'Why do big ships have a bulb under the bow?',
    path: ['ship-speed', 'waves', 'sea-waves'],
    answer: 'A moving bow piles up a wave, and making waves costs power. The bulb under water makes a second wave, which goes down where the bow wave goes up. The two partly cancel each other. The ship then makes smaller waves and needs less fuel, but only near the speed the bulb was made for.',
    steps: [
      { title: 'A nose under the water', text: 'In a dry dock you can see it: under the bow of most large merchant ships there is a round bulb of steel. When the ship is loaded it lies fully under water. It carries no cargo. It is there to shape the waves.', view: 'nose', set: { mode: 'bulb', speed: 19, bulb: 3.5, parts: false }, hold: 11, memos: [{ at: 'nose', title: 'The bulb', text: 'On this ship it is about seven metres thick.' }] },
      { title: 'The same bow without a bulb', text: 'Without the bulb the bow pushes water aside, and the water piles up into a wave. This wave travels along with the ship, day and night. The engine has to supply its energy. At 19 knots, about 35 km/h, one crest follows the next after 61 metres.', view: 'bulb', set: { bulb: 0, parts: true }, hold: 13, memos: [{ at: 'sum', title: 'The wave of the bow', text: 'Drawn six times too high.' }] },
      { title: 'The bulb makes its own wave', text: 'Now the bulb is back. It pushes water aside too, but it lies in front and below. Above it the water sinks. So its wave, the orange line, begins with a hollow at the place where the bow makes a crest.', set: { bulb: 3.5 }, ease: 3, hold: 13, memos: [{ at: 'hollow', title: 'The wave of the bulb', text: 'Down where the blue line goes up.' }] },
      { title: 'Crest and hollow cancel', text: 'The real water does both things at once: the heights of the two waves add up. A crest and a hollow of the same size leave almost flat water. Smaller waves carry away less energy. In this model the whole ship needs about 10 percent less push.', hold: 12, memos: [{ at: 'sum', title: 'What is left', text: 'The edge of the water is the sum of the two lines.' }] },
      { title: 'At 12 knots it does harm', text: 'A slow ship makes only a tiny bow wave. There is little to cancel, and now the wave of the bulb is the larger one. The bulb also adds steel that rubs on the water. So the same bulb now costs fuel, as the curve shows.', set: { speed: 12 }, ease: 3, hold: 13, memos: [{ at: 'strong', title: 'Too strong', text: 'The bulb now makes more waves than it takes away.' }] },
      { title: 'One bulb for one speed', text: 'When many container ships began to sail more slowly to save fuel, their large bulbs no longer fitted. Some owners had them cut off and smaller ones welded on. For a ship at 16 knots, a bulb of 2.5 metres radius works better in this model.', set: { speed: 16, bulb: 2.5 }, ease: 3, hold: 12, memos: [{ at: 'nose', title: 'A smaller nose', text: 'Made for a slower ship.' }] },
    ],
    sources: [
      { title: 'The use of Ctrl+Z in ship design: removing a bulbous bow', by: 'F. Pérez-Arribas et al.', year: 2023, url: 'https://doi.org/10.1088/1757-899x/1288/1/012044' },
      { title: 'Optimal design method of bulbous bow for fishing vessels', by: 'T. G. Tran, C. V. Huynh, H. C. Kim', year: 2021, url: 'https://doi.org/10.1016/j.ijnaoe.2021.10.006' },
      { title: 'The full efficiency package', by: 'DNV', url: 'https://www.dnv.com/expert-story/maritime-impact/the-full-efficiency-package.html' },
    ],
  },
  {
    slug: 'why-does-slowing-down-save-so-much-fuel',
    q: 'Why does slowing down a little save a ship so much fuel?',
    path: ['ship-speed', 'drag', 'energy'],
    answer: 'A faster ship drags on the water much harder: friction grows roughly with the square of the speed, and the waves grow faster still. So the engine power rises at least with the cube of the speed. From 24 down to 20 knots, this lab’s ship needs a fifth more time but almost 40 percent less fuel.',
    steps: [
      { title: 'Two things hold the ship back', text: 'This container ship is 230 metres long and sails at 24 knots, about 44 km/h. The propeller has to push as hard as the water holds back. There are two parts to that: water rubs along the hull, and the ship makes waves.', view: 'home', set: { mode: 'fuel', speed: 24 }, hold: 12, memos: [{ at: 'drag', title: 'Friction and waves', text: 'The longer an arrow, the stronger the force.' }] },
      { title: 'Water sticks to the steel', text: 'Right at the hull the water moves along with the ship. It drags the next layer with it, and so on. Towards the stern the ship pulls a thicker and thicker coat of water behind it. At twice the speed this friction is almost four times as strong.', view: 'skin', hold: 12, memos: [{ at: 'rub', title: 'Dragged along', text: 'Orange grains nearly keep up with the ship. Pale ones stay behind.' }] },
      { title: 'Two knots more', text: 'At 26 knots the waves suddenly matter. They have grown so long that only two of them fit along the hull, and so high that they make up two fifths of the drag. For these two knots the engine has to give about 70 percent more power.', view: 'home', set: { speed: 26 }, ease: 3, hold: 12, memos: [{ at: 'crest', title: 'The bow wave', text: 'It is now 115 metres from crest to crest.' }] },
      { title: 'Four knots less', text: 'Now the ship slows down from 24 to 20 knots. The voyage of 10,000 kilometres takes 11 days instead of 9. But fuel falls from about 1,440 to 880 tonnes. The engine runs longer, but it needs only half its power.', set: { speed: 20 }, ease: 4, hold: 13, memos: [{ at: 'wake', title: 'A quieter wake', text: 'What the ship no longer stirs up, it need not pay for.' }] },
      { title: 'The cube of the speed', text: 'Power is force times speed. If the force grows with the square of the speed, the power grows with its cube: half the speed, an eighth of the power. At 12 knots the ship is on the road twice as long and still burns less than a third of the fuel.', set: { speed: 12 }, ease: 3, hold: 13, memos: [{ at: 'hull', title: 'Almost only friction', text: 'At this speed the ship makes hardly any waves.' }] },
      { title: 'What slow ships cost', text: 'Many ships really do sail more slowly now. But the goods arrive later, and more ships are needed to carry as much as before. Measurements on real tankers also show that at low speeds the saving is smaller than the cube says. A good speed lies somewhere in between.', set: { speed: 18 }, ease: 3, hold: 12, memos: [{ at: 'drag', title: 'A compromise', text: 'At 18 knots the ship needs half the fuel of 24 knots.' }] },
    ],
    sources: [
      { title: 'Optimal ship speed and the cubic law revisited: Empirical evidence from an oil tanker fleet', by: 'R. Ådland, P. Cariou, F.-C. Wolff', year: 2020, url: 'https://doi.org/10.1016/j.tre.2020.101972' },
      { title: 'Slow Steaming as a Sustainable Measure for Low-Carbon Maritime Transport', by: 'N. Degiuli, I. Martić, C. G. Grlj', year: 2024, url: 'https://doi.org/10.3390/su162411169' },
      { title: 'Ship speed vs power or fuel consumption: Are laws of physics still valid? Regression analysis pitfalls and misguided policy implications', by: 'H. N. Psaraftis, S. Lagouvardou', year: 2023, url: 'https://doi.org/10.1016/j.clscn.2023.100111' },
    ],
  },
  {
    slug: 'why-is-one-huge-ship-better-than-ten-small-ones',
    q: 'Why is one huge ship better than ten small ones?',
    path: ['ship-speed', 'scale', 'energy'],
    answer: 'Cargo fills the volume of a ship, but water rubs only on its surface. A ship twice as long, wide and deep carries eight times as much and has only four times the wetted surface. So for each tonne of cargo a large ship needs much less fuel, as long as it is full.',
    steps: [
      { title: 'The same cargo twice', text: 'In front is one container ship 400 metres long. Behind it sail ten small ones of the same shape, each 186 metres long. Together they carry exactly as much as the large one, and they all sail at 18 knots.', view: 'size', set: { mode: 'size', fleet: 10, speed: 18 }, hold: 12, memos: [{ at: 'big', title: 'One large ship', text: 'About as long as the Empire State Building is high.' }, { at: 'little', title: 'One of ten', text: 'Not half as long, but it carries only a tenth.' }] },
      { title: 'Only two ships', text: 'Start with two. Each carries half the cargo, yet is still 317 metres long: a ship only a fifth shorter, narrower and flatter has just half the volume. Together the two have a quarter more steel in the water than the large ship. All of it rubs.', set: { fleet: 2 }, ease: 2.5, hold: 12, memos: [{ at: 'little', title: 'Half the cargo', text: 'But 63 percent of the wetted surface.' }] },
      { title: 'More and more surface', text: 'With 20 ships the cargo is still the same, but the wetted steel has grown to almost three times that of the large ship. Volume grows with the cube of the length, surface only with its square. Cutting a thing into pieces always adds surface.', set: { fleet: 20 }, ease: 4, hold: 13, memos: [{ at: 'little', title: 'One of twenty', text: 'It drags a lot of water for little cargo.' }] },
      { title: 'Short ships make more waves', text: 'Now all of them sail at 21 knots. At the same speed all waves are equally long, here 75 metres. Five of them fit along the large ship, but only two and a half along a small one. The shorter a ship is for its speed, the more of its power goes into waves.', set: { fleet: 10, speed: 21 }, ease: 3, hold: 13, memos: [{ at: 'little', title: 'Its own wave', text: 'Nearly a fifth of its drag now comes from waves.' }] },
      { title: 'But only if it is full', text: 'The ten small ships need 2.7 times as much power here. They also need ten crews and ten engines. Yet the giant fits into few harbours, needs deep water and tall cranes, and gains nothing if half its places stay empty. Small ships still bring the goods to small ports.', view: 'giant', hold: 12, memos: [{ at: 'big', title: 'Large, but not everywhere', text: 'Many ports are too shallow for it.' }] },
    ],
    sources: [
      { title: 'The importance of economies of scale for reductions in greenhouse gas emissions from shipping', by: 'H. Lindstad, B. E. Asbjørnslett, A. H. Strømman', year: 2012, url: 'https://doi.org/10.1016/j.enpol.2012.03.077' },
      { title: 'Localized Generative Design of Ship Hulls with Diffusion Models and High-Fidelity Assessment (table 3: measured drag of the KRISO container ship)', by: 'H. Keramati et al.', year: 2026, url: 'https://arxiv.org/abs/2610.12870' },
      { title: 'University Physics Volume 1, section 6.4: Drag Force and Terminal Speed', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/6-4-drag-force-and-terminal-speed' },
    ],
  },
];
