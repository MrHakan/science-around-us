export default [
  {
    slug: 'why-does-metal-feel-colder-than-wood',
    q: 'Why does a metal spoon feel colder than a wooden one?',
    path: ['heat', 'atoms', 'energy'],
    answer: 'It is not colder. Both spoons are at room temperature. But metal carries heat away from your finger quickly, so your skin cools down. Wood hardly passes heat on, so your skin stays warm. Your nerves feel the temperature of your skin, not that of the spoon.',
    steps: [
      { title: 'Two spoons, one temperature', text: 'Two spoons have been lying in the same room all day. The blocks above them are enlarged cuts through the handles. The colour shows temperature: both are exactly 20 °C.', view: 'home', set: { mode: 'touch', material: 'steel', temp: 20 }, act: 'lift', memos: [{ at: 'woodBlock', title: 'Wood: 20 °C', text: 'Pale blue means cool.' }, { at: 'metalBlock', title: 'Steel: 20 °C', text: 'Just as cool, not a bit colder.' }] },
      { title: 'Touch both', text: 'Your skin is at about 33 °C. Heat flows from the warmer thing to the cooler one, so it leaves both fingers. Each red dot is a parcel of heat. Far more of them go into the steel.', act: 'touch', hold: 12, memos: [{ at: 'right', title: 'A wide road for heat', text: 'In the first seconds steel takes heat nearly four times as fast as wood.' }] },
      { title: 'Wood: the heat gets stuck', text: 'Wood passes heat on very slowly. A layer thinner than a coin warms up under your finger, and after that hardly any more heat can leave. The skin stays near 30 °C.', view: 'wood', memos: [{ at: 'left', title: 'A thin warm layer', text: 'It works like a blanket for your finger.' }] },
      { title: 'Steel: the heat runs off', text: 'In metal, the heat spreads into the depth at once. The surface never warms up, and your skin is pulled down to about 21 °C. Sensors in the skin report: cold!', view: 'metal', memos: [{ at: 'metalBlock', title: 'Away from the surface', text: 'Loose electrons in the metal carry the heat off.' }] },
      { title: 'Now heat both to 60 °C', text: 'If metal were cold by nature, it would still feel cooler. It does the opposite: it pours heat into your skin and burns, while wood of the same temperature is only hot. That is why sauna benches are made of wood.', view: 'home', set: { temp: 60 }, act: 'touch', ease: 0, hold: 13, memos: [{ at: 'right', title: 'The other way round', text: 'Now heat flows from the block into the finger.' }] },
    ],
    sources: [
      { title: 'Quantifying the sensation of temperature: A new method for evaluating the thermal behaviour of building materials', by: 'S. R. Bhatta et al.', year: 2019, url: 'https://doi.org/10.1016/j.enbuild.2019.04.047' },
      { title: 'Temperature Limit Values for Touching Cold Surfaces with the Fingertip', by: 'Q. Geng et al.', year: 2006, url: 'https://doi.org/10.1093/annhyg/mel030' },
      { title: 'College Physics 2e, section 14.5: Conduction', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/14-5-conduction' },
    ],
  },
  {
    slug: 'how-does-a-thermos-keep-drinks-hot',
    q: 'How does a thermos keep drinks hot?',
    path: ['heat', 'energy', 'atoms'],
    answer: 'Heat has three ways out, and a thermos blocks all of them. Between its two walls there is almost no air, so nothing can carry heat across. A mirror coating sends heat rays back. The stopper keeps the steam in. What is left is a small leak through the neck.',
    steps: [
      { title: 'A bottle inside a bottle', text: 'Tea at 90 °C goes into a mug and into a thermos. The front of the flask is cut away. It has two walls with a gap between them, drawn wider here than it really is.', view: 'flask', set: { mode: 'flask', vacuum: true, silver: true, lid: true }, act: 'pour', memos: [{ at: 'gap', title: 'Two walls', text: 'The gap runs all the way round and under the bottom.' }, { at: 'mug', text: 'The mug cools within an hour or two.' }] },
      { title: 'With air in the gap', text: 'Let air into the gap. Its molecules pick up energy at the hot wall and hand it over at the cold one. Heat walks across, and the tea is lukewarm after a few hours.', view: 'gap', set: { vacuum: false }, act: 'pour', hold: 13, memos: [{ at: 'gap', title: 'Heat carriers', text: 'Red molecules have just touched the hot wall, blue ones the cold wall.' }] },
      { title: 'Pump the air out', text: 'Without air there is almost nothing left to carry heat. But one way remains: every warm thing glows with invisible light, called infrared. Light needs no air to cross the gap.', set: { vacuum: true, silver: false }, act: 'pour', hold: 13, memos: [{ at: 'gap', title: 'Heat rays', text: 'The same kind of warmth you feel from a campfire.' }] },
      { title: 'Add a mirror', text: 'Shiny metal sends out very little infrared and throws nearly all of it back. The rays now bounce home into the tea.', set: { silver: true }, act: 'pour', hold: 11, memos: [{ at: 'mirror', title: 'Mirror coating', text: 'Glass flasks are silvered, steel ones are polished or lined with copper.' }] },
      { title: 'Forget the stopper', text: 'Hot tea loses most of its heat by giving off steam. An open flask cools in a few hours although its walls are perfect. So the stopper matters as much as the vacuum.', view: 'neck', set: { lid: false }, act: 'pour', hold: 12, memos: [{ at: 'stopper', title: 'Steam carries heat', text: 'Each gram that evaporates takes a large dose of energy with it.' }] },
      { title: 'All three ways closed', text: 'After twelve hours the tea is still above 60 °C. A thermos makes no heat. It only slows the loss, so it keeps iced water cold just as well.', view: 'flask', set: { lid: true }, act: 'pour', speed: 2.4, hold: 16, memos: [{ at: 'inside', title: 'A tiny leak is left', text: 'Mostly through the neck and the stopper.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 2, section 1.6: Mechanisms of Heat Transfer', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/1-6-mechanisms-of-heat-transfer' },
      { title: 'Vacuum insulation in cold chain equipment: A review', by: 'S. Verma, H. Singh', year: 2019, url: 'https://doi.org/10.1016/j.egypro.2019.02.086' },
    ],
  },
  {
    slug: 'why-does-wind-make-you-feel-colder',
    q: 'Why does wind make you feel colder?',
    path: ['heat', 'homeostasis', 'atmosphere'],
    answer: 'Your skin warms a thin layer of air around you, and that layer keeps you warm. Wind blows it away again and again, so your skin has to heat fresh cold air all the time and cools down. The air itself is no colder: a thermometer shows the same in the wind.',
    steps: [
      { title: 'You wear a coat of warm air', text: 'It is 5 °C and there is no wind. Air that touches your skin warms up, clings to you for a while and drifts slowly upwards. It slows down your heat loss.', view: 'wind', set: { mode: 'wind', wind: 0, air: 5, coat: false }, memos: [{ at: 'layer', title: 'The warm layer', text: 'Really only millimetres thick. It is drawn much thicker here.' }] },
      { title: 'The wind takes it away', text: 'A fresh wind of 30 km/h sweeps the warmed air off before it can settle. New cold air arrives every moment, and your body has to warm that too.', set: { wind: 30 }, hold: 12, memos: [{ at: 'layer', title: 'Stripped off', text: 'Only a very thin layer is left, so heat escapes much faster.' }] },
      { title: 'Your skin gets colder', text: 'More heat leaves the cheek than the blood can bring. Within minutes the bare skin drops by about ten degrees. This cold skin is what you feel.', view: 'face', hold: 12, memos: [{ at: 'cheek', title: 'From about 24 to 14 °C', text: 'In severe cold this can end in frostbite within minutes.' }] },
      { title: 'The thermometer notices nothing', text: 'It still shows 5 °C. When the forecast says “feels like 0 °C”, it means that your skin loses heat as fast as it would at 0 °C without wind.', view: 'gauge', hold: 13, memos: [{ at: 'thermometer', title: 'Same air, same reading', text: 'Wind cannot cool anything below the temperature of the air.' }, { at: 'bottle', text: 'The bottle cools faster too, but stops at 5 °C. It will not freeze.' }] },
      { title: 'Hold on to still air', text: 'A windproof jacket and hood keep the moving air away, and the warm layer can form again. Fur, feathers and wool do the same job: they trap air that cannot move.', view: 'wind', set: { coat: true }, hold: 12, memos: [{ at: 'jacket', title: 'Wind stays outside', text: 'The jacket makes no heat. It protects the warm air next to you.' }] },
    ],
    sources: [
      { title: 'Understanding Wind Chill', by: 'US National Weather Service', url: 'https://www.weather.gov/safety/cold-wind-chill-chart' },
      { title: 'Thermoregulatory responses to air temperature of −5 °C at different wind speeds', by: 'D.-H. Kim et al.', year: 2026, url: 'https://doi.org/10.1186/s40101-025-00419-1' },
      { title: 'Investigation of Pedestrian Comfort with Wind Chill during Winter', by: 'Y. Kim et al.', year: 2018, url: 'https://doi.org/10.3390/su10010274' },
    ],
  },
];
