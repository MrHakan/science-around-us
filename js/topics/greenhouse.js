export default {
  id: 'greenhouse',
  title: 'The greenhouse effect and climate',
  field: 'earth',
  simple: [
    'Sunlight warms Earth’s surface, and the warm surface sends invisible heat radiation back toward space.',
    'Gases such as carbon dioxide and water vapour trap part of that outgoing heat and send it back down, keeping the planet liveable.',
    'Burning coal, oil and gas adds extra carbon dioxide to the air, thickening that heat blanket and warming the climate.',
  ],
  sections: [
    {
      title: 'Why Earth is not a frozen ball',
      body: [
        '<p>Step outside on a sunny day and you can feel sunlight warming dark pavement beneath your feet. Sunlight is mostly visible light, and it passes cleanly through clear air to warm the land and oceans.</p>',
        '<p>Any warm object gives off invisible heat light called <span class="term" data-def="Invisible light with wavelengths longer than red light, given off by every warm object.">infrared</span> radiation. Earth constantly sheds heat to space this way so it does not overheat.</p>',
        '<p>Most of the air is nitrogen and oxygen, which let infrared pass right through. A small share of the air — water vapour, carbon dioxide, methane and nitrous oxide — absorbs infrared and sends part of it back down toward the ground. Without this natural <span class="term" data-def="The warming of a planet when gases in its atmosphere absorb outgoing infrared heat and send part of it back to the surface.">greenhouse effect</span>, Earth’s average temperature would be about −18 °C instead of about +15 °C.</p>',
      ].join(''),
    },
    {
      title: 'Thickening the blanket',
      body: [
        '<p>Pull a second blanket over yourself on a cold night and you feel warmer because your body heat escapes more slowly. Adding greenhouse gases to the air works in a similar way: sunlight still comes in, while outgoing infrared escapes less easily.</p>',
        '<p>Before the industrial era, Earth’s air held about 280 parts per million of carbon dioxide — meaning 280 carbon dioxide molecules in every million molecules of air. Burning coal, oil and natural gas — <span class="term" data-def="Fuels such as coal, oil and natural gas formed underground from ancient plants and sea life over millions of years.">fossil fuels</span> — has pushed that level to about 425 parts per million in 2025.</p>',
        '<p>Global average surface temperature rose by about 1.1 °C between 1850–1900 and 2011–2020, and recent years have been warmer still. Even a rise of one or two degrees shifts heat waves, rainfall and sea levels across the globe.</p>',
      ].join(''),
    },
    {
      title: 'Oceans, ice and feedbacks',
      body: [
        '<p>Earth’s oceans act like a huge buffer. They absorb about a quarter of the carbon dioxide people emit and about 90 percent of the extra heat trapped by the planet. That slows warming in the air today, though it warms the seas and makes seawater more acidic.</p>',
        '<p>Extra warmth also sets off <span class="term" data-def="A chain reaction where warming causes a change that leads to even more warming, or pushes back against it.">feedbacks</span> that amplify the shift. Warmer air holds more water vapour, which is itself a greenhouse gas and traps even more heat.</p>',
        '<p>Ice creates a second feedback. Bright snow and ice reflect sunlight back to space, raising the planet’s <span class="term" data-def="The fraction of incoming sunlight that a surface or planet reflects back into space.">albedo</span>. When ice melts, darker ocean and land are uncovered, soaking up more sunlight and warming Earth further.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>The physics of heat-trapping gases has been known for more than 160 years. In 1856 Eunice Foote filled glass cylinders with different gases, set them in sunlight, and observed that the jar of carbon dioxide grew noticeably hotter and cooled more slowly than ordinary air.</p>',
        '<p>In 1859 John Tyndall built a sensitive laboratory tube and measured directly that carbon dioxide and water vapour absorb infrared radiation while nitrogen and oxygen do not. In 1896 Svante Arrhenius made the first calculation of how much Earth would warm if carbon dioxide levels changed.</p>',
        '<p>Continuous, precise monitoring of the open air began in 1958, when Charles Keeling installed a precision detector high on Mauna Loa in Hawaii. He measured about 315 parts per million in 1958. He ran the record until his death in 2005, and the measurements he started have since climbed past 420 parts per million (in 2023), alongside tiny yearly dips and rises as northern forests grow leaves in spring and shed them in autumn.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>Light and air:</strong> the temperature comes from a balance for the whole Earth with an upper and a deep ocean, not from counting the darts. Water vapour, clouds and melting ice are packed into one number: about 3 °C for each doubling of carbon dioxide, the best estimate of the IPCC. Methane, other gases and cooling dust are left out. Real air holds far more molecules, and infrared light is caught and sent on many times. Carbon dioxide absorbs some colours of infrared light and not others.</p>',
        '<p><strong>Parked car:</strong> one average temperature for all the air inside, with glass and body values that fit measurements in ordinary cars. Colour, size, wind and the height of the Sun change the result.</p>',
        '<p><strong>Whose CO₂?</strong> The heavy carbon atoms are far rarer than the gauges suggest: one in a hundred for carbon-13, one in a million million for carbon-14. Air, sea and forests swap carbon all the time, and one factor stands for that. Thick rings are measured: carbon-13 in old ice and air, carbon-14 in tree rings up to 1950, oxygen in air samples since 1991. Thin rings are calculated from the coal, oil and gas burned. From the 1950s on, nuclear bomb tests added so much carbon-14 that its fall can no longer be read from the air.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Clear desert nights turn bitterly cold after sunset because dry air has little water vapour to trap outgoing heat.',
    'A white shirt stays cooler than a black shirt in summer sun for the same reason bright snow reflects more sunlight than dark ocean.',
    'Global warming is separate from the ozone hole: the ozone layer high up blocks ultraviolet rays, while greenhouse gases trap outgoing infrared heat.',
    'Burning a single tank of petrol turns liquid fuel into invisible carbon dioxide that stays in the air and oceans for centuries.',
  ],
  misconception: {
    wrong: 'Global warming is caused by the hole in the ozone layer letting more sunlight in.',
    right: 'The ozone layer blocks harmful ultraviolet light, and damage to it from CFC chemicals is a separate issue. Global warming happens because greenhouse gases such as carbon dioxide trap outgoing infrared heat.',
  },
  relation: {
    formula: 'Δ<i>F</i> ≈ 5.35 × ln(<i>C</i> / <i>C</i><sub>0</sub>) W/m²',
    meaning: 'The extra trapped heat per square metre (radiative forcing ΔF) grows with the natural logarithm of carbon dioxide concentration C compared with its pre-industrial level C₀ (280 ppm). Every doubling of CO₂ adds about 3.7 W/m² by this formula and 3.9 by the IPCC’s newer estimate, warming Earth by about 3 °C at equilibrium.',
  },
  tryThis: [
    'Follow one red dart, infrared light. When it meets a molecule it is caught, and then sent on in a new direction, up or down.',
    'Press “Doubled (560 ppm)”. Less heat goes out than comes in, and the curve climbs towards 17 °C, three degrees above 1750.',
    'Lower “Sunlight reflected” from 30 % to 27 %, as if snow and ice had melted. The temperature rises by several degrees.',
    'Choose “Parked car” and open the windows. A gap of 5 % changes almost nothing; wide open, the hot air gets away.',
    'Choose “Whose CO₂?” and try each source. Only one of them meets all three rings. Set “Year” to 1950 to test carbon-14 against real tree rings.',
  ],
  predict: {
    question: 'Greenhouse gases are only a small share of the air. If you took them all away, what would happen to Earth’s average temperature?',
    options: [
      'It would barely change',
      'It would drop far below freezing',
      'It would rise as more sunlight gets in',
    ],
    answer: 1,
    check: 'In “Light and air”, switch off “Greenhouse gases in the air” and watch the thermometer. Then switch it back on.',
    explain: 'The temperature falls from about 15 °C to about −19 °C. Without these gases, the infrared light escapes straight to space. A small share of the air keeps the whole planet liveable.',
  },
  quiz: [
    {
      q: 'In a dry desert, hot days often turn into bitterly cold nights once the Sun sets. Why does the heat escape so fast?',
      options: [
        'Dry air holds little heat-trapping water vapour',
        'The sand reflects its heat back toward the Sun',
        'Desert winds blow all the warm air away',
      ],
      answer: 0,
      why: 'Water vapour is a greenhouse gas. Dry desert air holds very little of it, so the infrared heat from the warm ground escapes to space instead of being sent back down.',
    },
    {
      q: 'A friend says global warming happens because the ozone hole lets in more sunlight. What mainly causes it?',
      options: [
        'More sunlight passing through the ozone hole',
        'Gases such as carbon dioxide trapping outgoing heat',
        'Heat given off directly by cars and factories',
      ],
      answer: 1,
      why: 'The ozone layer blocks ultraviolet light, and its damage is a separate problem. Warming comes from extra carbon dioxide and other greenhouse gases that trap outgoing infrared heat and send part of it back down.',
    },
    {
      q: 'Arctic sea ice melts and leaves dark open ocean in its place. What does that do to warming?',
      options: [
        'It slows warming, as the water cools the air',
        'It makes no difference to the sunlight absorbed',
        'It speeds warming, as dark water soaks up sunlight',
      ],
      answer: 2,
      why: 'Bright ice reflects much of the sunlight back to space. Dark ocean soaks it up instead, which warms the water and melts more ice. That chain reaction is a feedback.',
    },
  ],
  sources: [
    { title: 'NASA Earth Observatory — Climate and Earth’s Energy Budget', url: 'https://earthobservatory.nasa.gov/features/EnergyBalance' },
    { title: 'NOAA Global Monitoring Laboratory — Trends in Atmospheric Carbon Dioxide', url: 'https://gml.noaa.gov/ccgg/trends/' },
    { title: 'NASA Science — Climate Change: Evidence', url: 'https://science.nasa.gov/climate-change/evidence/' },
    { title: 'US EPA — Overview of Greenhouse Gases', url: 'https://www.epa.gov/ghgemissions/overview-greenhouse-gases' },
    { title: 'Climate Change 2021 – The Physical Science Basis', by: 'IPCC Working Group I', year: 2023, url: 'https://doi.org/10.1017/9781009157896' },
  ],
};
