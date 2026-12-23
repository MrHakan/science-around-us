export default {
  id: 'sea-fog',
  title: 'Fog, horizon and mirages at sea',
  field: 'earth',
  simple: [
    'Warm air carries invisible water. Over cold sea it cools, and the water it can no longer hold turns into fog.',
    'The Earth is round, so the sea curves away. The higher your eyes are, the further away is the line where it disappears: the horizon.',
    'Light bends on its way through layers of cold and warm air. Then you can see ships upside down, or hanging in the sky.',
  ],
  sections: [
    {
      title: 'Why warm air makes fog',
      body: [
        '<p>Air always contains some water as a gas, called <span class="term" data-def="Water as an invisible gas in the air.">water vapour</span>. You cannot see it. Warm air can hold much more of it than cold air. At 20 degrees, a cubic metre holds up to 17 grams, at 10 degrees only 9.</p>',
        '<p>Now damp, warm air drifts over cold sea water and cools from below. At some temperature it is full. This is its <span class="term" data-def="The temperature at which air is full of water vapour. If it cools further, droplets form.">dew point</span>. If the air cools further, the surplus water turns into droplets, thinner than a hair. That is <span class="term" data-def="Droplets of water in the air near the ground that cut the view to less than one kilometre.">fog</span>. Most of the surplus ends up in the sea. Less than a tenth of a gram for each cubic metre stays in the air, and that is enough to hide a ship.</p>',
        '<p>So sea fog needs two things: damp air, and a sea that is colder than its dew point. Dry air stays clear. And the wind does not blow this fog away, because the wind is what brings the damp air.</p>',
      ].join(''),
    },
    {
      title: 'Where the sea ends',
      body: [
        '<p>On a clear day the sea ends at a sharp line, the <span class="term" data-def="The line where sky and sea seem to meet. There the line of sight just touches the curved surface of the sea.">horizon</span>. It is not the end of the water. There your line of sight just touches the round Earth. From the beach it is about five kilometres away, from a ship’s bridge often fifteen or more.</p>',
        '<p>A ship that sails away does not only get smaller. Beyond the horizon she sinks: first the hull, then the cargo, last the mast. For the same reason you see a tall lighthouse from further away than a low one. The distance from which its lamp just shows is your horizon plus the horizon of the lamp.</p>',
      ].join(''),
    },
    {
      title: 'When light takes a curved way',
      body: [
        '<p>Light runs a tiny bit slower in cold, dense air than in warm, thin air. So a ray of light that passes from one to the other bends towards the colder side. On an ordinary day this effect is small.</p>',
        '<p>In spring and summer, warm air may lie on top of a cold layer above the sea. Weather people call this an <span class="term" data-def="A layer in which the air gets warmer with height instead of colder.">inversion</span>. Light that leaves a ship upwards is bent back down there, like a ball thrown in an arc. It reaches your eye from above. Your eye cannot know that. It sees the ship in the direction from which the light arrives, high above the horizon.</p>',
        '<p>Such a false picture is a <span class="term" data-def="A picture of a real thing in a wrong place, made by light that was bent in layers of warm and cold air.">mirage</span>. Often there are several at once, one of them upside down. When they are stretched into towers and walls, sailors speak of a Fata Morgana. A mirage is not a trick of the mind. You can photograph it.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The most vapour that air can hold follows a steep curve. The lab uses the Magnus formula, <i>e</i> = 6.11 · e<sup>17.6<i>T</i>/(<i>T</i> + 243)</sup> hPa, with <i>T</i> in °C. Air of 20 °C with 88 percent humidity has its dew point at 18.0 °C.</p>',
        '<p>How far you see in fog depends on the shadow area of all droplets together. With <i>w</i> grams of droplets per cubic metre and droplets of radius <i>r</i> in thousandths of a millimetre, the sight is about 2.6 · <i>r</i>/<i>w</i> metres.</p>',
        '<p>Without air, the horizon is √(2<i>Rh</i>) away: 3.57 km times the root of the height in metres. Ordinary air bends light so that this becomes about 3.86 km, or 2.08 nautical miles. For a lamp of height <i>H</i>, add √<i>H</i> to √<i>h</i>.</p>',
        '<p>For light to follow the curve of the Earth, the air must get about 0.12 °C warmer with every metre of height. In the lab, the border between cold and warm reaches up to ten times that value. The picture is computed line by line: 170 rays are followed through the air until they hit ship, sea or sky.</p>',
      ].join(''),
    },
    {
      title: 'Ships and explorers', deeper: true,
      body: [
        '<p>In January 1597 a Dutch crew under Willem Barents was caught in the ice of Novaya Zemlya in the Arctic. They saw the Sun two weeks before it could rise there. For a long time nobody believed them. Today it is explained by light that was trapped below a warm layer of air and led around the curve of the Earth for hundreds of kilometres.</p>',
        '<p>Off Newfoundland, warm air from above the Gulf Stream flows over the cold Labrador Current. On a platform there, sight was measured for 21 years. In July it was below about one kilometre for 45 percent of the time.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Sea fog” all air cools down to the temperature of the sea. That one hundredth of the surplus water stays in the air is chosen, so that the values fit measurements in coastal fogs. In real fog the top also cools by sending out heat, and wind mixes the layers. Salt and dust in the air decide how many droplets form. The picture is a sketch and not to scale.</p>',
        '<p>In “Horizon” and “Mirage”, heights are drawn a hundred times too large, so the bent rays look much more curved than they are. The air has the same layers everywhere along the way. In nature they are uneven and move, so real mirages shimmer and change. Waves are left out, although they hide the lowest metres at the horizon.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Your breath makes a little cloud on a cold morning, because it cools below its dew point.',
    'In summer, San Francisco often lies in fog, because warm air drifts over cold water along the coast.',
    'On a hot road you see water that is not there. That is a mirage the other way round, with warm air below.',
    'The setting Sun looks flattened, because the air bends the light from its lower edge the most.',
  ],
  misconception: {
    wrong: 'Fog comes when it is cold, so on a warm day the sea must be clear.',
    right: 'Sea fog is made by warm, damp air over cold water. That is why it is most common in spring and summer, when the air is already warm and the sea is still cold.',
  },
  relation: {
    formula: '<i>d</i> ≈ 2.08 · (√<i>h</i> + √<i>H</i>)',
    meaning: 'The distance d, in nautical miles, from which you can just see a light of height H when your eyes are at height h. Both heights are in metres. With H = 0 it is the distance of the horizon.',
  },
  tryThis: [
    'Lower Humidity of the air in small steps. As soon as the dew point drops below the temperature of the sea, the fog is gone.',
    'Double Width of the droplets to 36. There is no less water in the air, but you see twice as far.',
    'Choose “Horizon” and press “Let the ship sail away”. Watch what disappears first.',
    'Choose “Lighthouse”, set Distance to 29 km and Height of your eyes to 1.7 m. Then switch off Air bends the light.',
    'Choose “Mirage” and move Height of the warm layer slowly from 15 to 50 m. The ships in the picture stretch, turn over and part.',
  ],
  predict: {
    question: 'From the beach, with your eyes 1.7 m up, the horizon is 5 km away. You climb to four times that height. How far away is it now?',
    options: [
      '10 km, twice as far',
      '20 km, four times as far',
      '6 km, hardly any further',
    ],
    answer: 0,
    check: 'Choose “Horizon” and move Height of your eyes from 1.7 m to 6.8 m. Read how far you see.',
    explain: 'The distance grows with the square root of the height. Four times the height gives twice the distance. To see ten times as far, you would have to be a hundred times as high.',
  },
  quiz: [
    {
      q: 'Which day is most likely to bring fog on the sea?',
      options: [
        'Dry, cold air over warm water',
        'Dry, warm air over cold water',
        'Damp, warm air over cold water',
      ],
      answer: 2,
      why: 'The air must carry much water and then cool below its dew point. Dry air would have to get far colder before droplets form.',
    },
    {
      q: 'You watch a ship sail away through a strong telescope. At last you see only her mast. Where is the hull?',
      options: [
        'It is too small to be seen',
        'It is hidden behind the curve of the sea',
        'It is hidden by haze',
      ],
      answer: 1,
      why: 'A telescope makes small things large, but it cannot look round the Earth. The sea between you and the ship bulges up and hides the lower part.',
    },
    {
      q: 'You see a ship upside down in the sky. What happened?',
      options: [
        'Light from a real ship was bent down in warm air above',
        'Tiny water drops worked like a mirror',
        'Your brain was tired and made it up',
      ],
      answer: 0,
      why: 'Light that left the ship upwards was bent back down where cold air meets warm air. The eye sees the ship in the direction from which the light arrives. A camera shows the same.',
    },
  ],
  sources: [
    { title: 'Characterizing and Predicting Marine Fog Offshore Newfoundland and Labrador', by: 'G. A. Isaac et al.', year: 2020, url: 'https://doi.org/10.1175/waf-d-19-0085.1' },
    { title: 'Microphysics and Optical Attenuation in Fog: Observations from Two Coastal Sites', by: 'Q. Wang et al.', year: 2021, url: 'https://doi.org/10.1007/s10546-021-00675-5' },
    { title: 'Distance to the Horizon', by: 'A. T. Young', url: 'https://aty.sdsu.edu/explain/atmos_refr/horizon.html' },
    { title: 'Novaya Zemlya effect and Fata Morgana. Raytracing in a spherically non-symmetric atmosphere', by: 'S. Y. van der Werf', year: 2023, url: 'https://doi.org/10.5802/crphys.102' },
    { title: 'Practical Meteorology, section 22.6: Mirages', by: 'R. Stull', url: 'https://geo.libretexts.org/Bookshelves/Meteorology_and_Climate_Science/Practical_Meteorology_(Stull)/22%3A_Atmospheric_Optics/22.6%3A_Mirages' },
  ],
};
