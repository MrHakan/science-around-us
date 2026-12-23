export default [
  {
    slug: 'why-does-fog-lie-on-the-sea-on-a-warm-day',
    q: 'Why does fog lie on the sea on a warm day?',
    path: ['sea-fog', 'water-cycle', 'atmosphere'],
    answer: 'Because the air is warm and the sea is cold. Warm air carries a lot of water as an invisible gas. When it drifts over cold water, it cools from below and can no longer hold all of it. The surplus turns into tiny droplets, and that is fog. Dry air would stay clear.',
    steps: [
      { title: 'Sunshine here, horns out there', text: 'On the beach it is a warm day of 20 degrees. Out at sea a ship sounds her horn, because nobody can see her. She has not sailed into rain or smoke. The only difference is the water below her: it has 10 degrees.', view: 'home', set: { mode: 'fog', air: 20, damp: 88, sea: 10, drop: 18 }, hold: 12, memos: [{ at: 'fogbank', title: 'A bank of fog', text: 'It begins where the water gets cold.' }] },
      { title: 'Water you cannot see', text: 'The warm wind has come over a warm sea and carries water as a gas, called vapour. It is invisible, so the air looks clear. Every cubic metre holds about 15 grams of it here, a small sip of water.', view: 'edge', hold: 12, memos: [{ at: 'warmair', title: 'Clear, but full of water', text: 'Each blue dot stands for countless molecules of water.' }] },
      { title: 'Cooled from below', text: 'Cold air can hold less vapour than warm air. Over the cold sea the lowest air cools first. At 18 degrees it is full: that is its dew point. It cools further, and the surplus settles in droplets. You see them as white dots.', view: 'edge', hold: 14, memos: [{ at: 'front', title: 'Dew point reached', text: 'In the curve below, the red line meets the blue one.' }] },
      { title: 'One drop is enough', text: 'Most of the surplus ends up in the sea. Only about a twentieth of a gram hangs in each cubic metre, like one drop from a tap. But it is split into millions of droplets, and together they block the view. Below one kilometre of sight, weather services speak of fog.', view: 'light', hold: 14, memos: [{ at: 'tower', title: 'Lighthouse', text: 'Its beam becomes visible, because the droplets throw some of the light aside.' }] },
      { title: 'The same wind, but dry', text: 'Now the wind is just as warm and the sea just as cold, but the air is dry. It would have to cool below 8 degrees to be full. The sea has 10. So the view stays clear.', view: 'home', set: { damp: 45 }, ease: 3, hold: 13, memos: [{ at: 'cold', title: 'Not cold enough', text: 'Fog needs a sea that is colder than the dew point of the air.' }] },
      { title: 'Where it is at home', text: 'Off Newfoundland, warm air from above the Gulf Stream meets the cold Labrador Current. In July the sight there is below one kilometre for 45 percent of the time. Wind does not blow such fog away, as it keeps bringing new damp air.', set: { damp: 90, air: 16, sea: 9 }, ease: 3, hold: 14, memos: [{ at: 'ship', title: 'Out of sight', text: 'So ships in fog sail slowly, use radar and sound their horns.' }] },
    ],
    sources: [
      { title: 'Characterizing and Predicting Marine Fog Offshore Newfoundland and Labrador', by: 'G. A. Isaac et al.', year: 2020, url: 'https://doi.org/10.1175/waf-d-19-0085.1' },
      { title: 'Atmospheric Conditions for Advection-Radiation Fog Over the Western Yellow Sea', by: 'Y. Liu et al.', year: 2018, url: 'https://doi.org/10.1029/2017jd028088' },
      { title: 'Microphysics and Optical Attenuation in Fog: Observations from Two Coastal Sites', by: 'Q. Wang et al.', year: 2021, url: 'https://doi.org/10.1007/s10546-021-00675-5' },
      { title: 'International Cloud Atlas: Fog compared with mist', by: 'World Meteorological Organization', year: 2017, url: 'https://cloudatlas.wmo.int/en/fog-compared-with-mist.html' },
    ],
  },
  {
    slug: 'how-far-away-is-the-horizon',
    q: 'How far away is the horizon?',
    path: ['sea-fog', 'navigation', 'optics'],
    answer: 'Nearer than most people think. If you stand on the beach, it is only about five kilometres away. From the bridge of a ship, 20 metres up, it is 17. The horizon is the place where your line of sight just touches the round Earth. The higher your eyes, the further away it lies.',
    steps: [
      { title: 'An hour’s walk', text: 'You stand at the water’s edge, with your eyes 1.7 metres above the sea. The line of sight touches the water about 5 kilometres away. Behind that point the sea curves down and out of view.', view: 'look', set: { mode: 'horizon', eye: 1.7, dist: 4, thing: 'ship', bent: true }, hold: 12, memos: [{ at: 'line', title: 'The horizon', text: 'Heights are drawn a hundred times too large, or the Earth would look flat here.' }] },
      { title: 'Climb higher, see further', text: 'Up on the bridge of a ship your eyes are 20 metres above the water. Now the horizon is 17 kilometres away. But the gain gets smaller: to see twice as far, you have to be four times as high.', set: { eye: 20, dist: 12 }, ease: 4, hold: 13, memos: [{ at: 'eyes', title: '20 metres up', text: 'Follow the dot on the curve below: it rises less and less.' }] },
      { title: 'A ship sails away', text: 'The picture keeps the ship at the same size, as if you zoomed in more and more. First her hull sinks behind the horizon, then the containers, and the mast comes last. On a flat sea she would only get smaller.', set: { eye: 9 }, act: 'away', ease: 0, hold: 17, memos: [{ at: 'picture', title: 'Hull first', text: 'Seafarers saw this long before anyone sailed around the world.' }] },
      { title: 'A lighthouse has a horizon too', text: 'Its lamp shines 40 metres above the sea, so its own horizon is 24 kilometres away. Add yours on the beach, 5 kilometres. Together that makes 29 kilometres. From there you can just see the light, and nothing of the tower below.', set: { thing: 'tower', eye: 1.7, dist: 29 }, ease: 0.5, hold: 14, memos: [{ at: 'target', title: 'That is why they are tall', text: 'Charts give the height of the lamp, so sailors can work out from where they will see it.' }] },
      { title: 'The air bends the light', text: 'Air is denser near the sea than higher up. That bends light a little downwards, along the Earth, and moves the horizon about eight percent further away. Here is the view without this help: the light has disappeared.', set: { bent: false }, hold: 13, memos: [{ at: 'target', title: 'Out of sight', text: 'Now the rays run straight and pass above the lamp.' }] },
    ],
    sources: [
      { title: 'Distance to the Horizon', by: 'A. T. Young', url: 'https://aty.sdsu.edu/explain/atmos_refr/horizon.html' },
      { title: 'A Return to the Sextant—Maritime Navigation Using Celestial Bodies and the Horizon', by: 'J. J. R. Critchley-Marrows, D. Mortari', year: 2023, url: 'https://doi.org/10.3390/s23104869' },
    ],
  },
  {
    slug: 'why-do-ships-sometimes-float-in-the-air',
    q: 'Why do ships sometimes seem to float in the air?',
    path: ['sea-fog', 'optics', 'atmosphere'],
    answer: 'It is a mirage. When warm air lies on top of cold air, light bends down on its way through the border between them. Light that left the ship upwards comes down to your eye again. You see the ship in the direction from which the light arrives: above the horizon, often upside down.',
    steps: [
      { title: 'An ordinary day', text: 'A ship passes 20 kilometres away. The air is well mixed and gets slowly colder with height. Light runs almost straight from the ship to your eyes, and you see her where she is, with the hull half behind the horizon.', view: 'look', set: { mode: 'mirage', eye: 9, dist: 20, warm: 0, layer: 30 }, hold: 11, memos: [{ at: 'target', title: 'One way for the light', text: 'From each point of the ship, one ray reaches your eye.' }] },
      { title: 'Warm air on top of cold', text: 'In spring, warm air from the land often flows over a sea that is still cold. The lowest air cools, the air above stays warm. Between them, the temperature jumps by many degrees within a few metres. Now look at the picture.', set: { warm: 14 }, ease: 4, hold: 14, memos: [{ at: 'layer', title: 'The border', text: 'Blue is cold air, orange is warm air.' }] },
      { title: 'Light bends towards the cold', text: 'Cold air is denser, and light runs a little more slowly in it. So rays that climb into the border are bent back down. One point of the ship now reaches your eye on several ways: straight across, and in an arc from above.', view: 'rays', hold: 14, memos: [{ at: 'floating', title: 'The dashed line', text: 'Your eye does not notice the bend. It looks along the dashed line, and there it sees the ship.' }] },
      { title: 'Standing on her head', text: 'Light from the hull climbs the steepest and arrives from the highest. Light from the mast arrives below it. So the upper ship stands on her head. Often a third picture sits above that one, upright again and pressed flat.', view: 'picture', hold: 13, memos: [{ at: 'lower', title: 'The real direction', text: 'This ship stands where she belongs.' }] },
      { title: 'A ship in the sky', text: 'Further out, and with the warm layer higher up, the real ship has nearly sunk behind the horizon. Only her mast looks over it. The light in the arc still gets through. Now a ship hangs in the sky, with nothing but air below.', view: 'look', set: { eye: 9, dist: 30, layer: 50 }, ease: 3, hold: 15, memos: [{ at: 'upper', title: 'No ghost ship', text: 'She is real, only 30 kilometres away and in the wrong place.' }] },
      { title: 'Castles in the air', text: 'If the border is uneven, the pictures are stretched and squeezed, and low coasts grow into towers and walls. Sailors called this Fata Morgana, after the fairy Morgan from the legends of King Arthur. Here a hull has become a red wall.', view: 'picture', set: { dist: 28, warm: 9, layer: 14 }, ease: 3, hold: 14, memos: [{ at: 'picture', title: 'Try it yourself', text: 'Move the warm layer up and down, and the picture changes at once. At sea it changes within minutes.' }] },
    ],
    sources: [
      { title: 'Novaya Zemlya effect and Fata Morgana. Raytracing in a spherically non-symmetric atmosphere', by: 'S. Y. van der Werf', year: 2023, url: 'https://doi.org/10.5802/crphys.102' },
      { title: 'An Introduction to Mirages', by: 'A. T. Young', url: 'https://aty.sdsu.edu/mirages/mirintro.html' },
      { title: 'Practical Meteorology, section 22.6: Mirages', by: 'R. Stull', url: 'https://geo.libretexts.org/Bookshelves/Meteorology_and_Climate_Science/Practical_Meteorology_(Stull)/22%3A_Atmospheric_Optics/22.6%3A_Mirages' },
    ],
  },
];
