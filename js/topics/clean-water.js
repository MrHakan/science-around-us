export default {
  id: 'clean-water',
  title: 'Clean water, dirty water',
  field: 'chemistry',
  simple: [
    'A city cleans its water twice: once before you drink it, and once after you have used it.',
    'For drinking water, mud is made to clump and sink, sand holds back the rest, and chlorine kills the last germs.',
    'For sewage, bacteria do most of the work. They eat the dirt, as long as they get enough air.',
  ],
  sections: [
    {
      title: 'What is in a river',
      body: [
        '<p>River water is brown after rain, because it carries clay. The grains are so fine that they do not sink. How cloudy water is can be measured with a beam of light. This is called its <span class="term" data-def="How cloudy a liquid is, measured by how much light its fine particles throw aside.">turbidity</span>. The mud itself would do little harm. The germs that travel with it are the danger.</p>',
        '<p>Bacteria and viruses from the gut of people and animals can cause cholera, typhoid and bad diarrhoea. You cannot see or taste them. So a waterworks has two jobs. It has to make the water clear, and it has to make it safe.</p>',
      ].join(''),
    },
    {
      title: 'Clump, sink, filter',
      body: [
        '<p>Fine grains sink far more slowly than coarse ones. A grain that is ten times wider sinks a hundred times faster. So the trick is to make small grains large. A salt of aluminium or iron is stirred in, a <span class="term" data-def="A substance that makes fine particles in water stick together into larger flakes.">flocculant</span>. It ties the grains together into soft flakes, and most of these sink in a calm basin.</p>',
        '<p>Then the water runs slowly through a bed of sand, about as deep as you are tall. The last flakes stick to the grains. After a day or two the bed is full, and clean water is pumped through it from below to rinse it.</p>',
      ].join(''),
    },
    {
      title: 'The last step kills',
      body: [
        '<p>Even clear water may hold germs. That is why it is treated once more. This is called <span class="term" data-def="Killing germs or making them harmless, for example with chlorine, ultraviolet light or ozone.">disinfection</span>. A trace of chlorine destroys most germs within minutes. Some hardy ones, such as those that cause giardia, need longer or ultraviolet light.</p>',
        '<p>Two things decide how well it works: how much chlorine there is, and how long it has. It only works in clear water. Mud uses up the chlorine and hides the germs. So the order of the steps matters.</p>',
      ].join(''),
    },
    {
      title: 'Bacteria as cleaners',
      body: [
        '<p>Used water holds leftovers of food, soap, fat and what comes out of the toilet. In a river, bacteria would eat all this. That sounds good, but they need oxygen, and soon there would be none left for the fish. A sewage plant lets the same thing happen in a tank, with extra air.</p>',
        '<p>The bacteria live in brown flakes, called <span class="term" data-def="Brown flakes full of living bacteria that eat the dirt in a sewage plant.">activated sludge</span>. When they have eaten, they sink in the last basin, and clear water flows off. Some plants add further steps. They remove nitrogen and phosphorus, which would make algae grow, and a few also remove traces of medicines.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>In calm water a small ball sinks at the speed <i>v</i> = Δρ <i>g</i> <i>d</i>² / (18 η). For a clay grain two thousandths of a millimetre wide this gives 0.0000035 metres per second, or 30 centimetres a day. A flake of a quarter of a millimetre is hardly denser than water. Still, it sinks a metre in about twelve minutes, because its width counts twice.</p>',
        '<p>Chlorine follows a simple rule as well. In every minute it kills the same share of the germs that are still alive. The number left falls as e<sup>−<i>k</i> <i>c</i> <i>t</i></sup>, with the amount of chlorine <i>c</i> and the time <i>t</i>. Half the chlorine for twice the time does the same job.</p>',
        '<p>Dirt in sewage is measured by the oxygen that bacteria use up while they eat it in five days. Raw sewage needs between 100 and 400 milligrams for each litre, and the lab uses 300. A litre of river water holds only about 9 milligrams of oxygen. So one litre of this sewage can use up the oxygen of more than thirty litres of river.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>People in ancient Egypt and India already cleared water with alum or crushed seeds, and stored it in the Sun. In 1804 the town of Paisley in Scotland filtered water through sand for everyone who wanted to buy it.</p>',
        '<p>Nobody knew why dirty water made people ill. In 1854 the doctor John Snow marked the deaths from cholera in London on a map. They crowded around one pump. In 1892 cholera killed over 8,000 people in Hamburg, which drank from the river unfiltered. In Altona next door, which filtered the same river through sand, far fewer fell ill.</p>',
        '<p>In 1908 Jersey City was the first American city to chlorinate its water all the time. In 1914 Edward Ardern and William Lockett in Manchester blew air through sewage and kept the brown flakes instead of throwing them away. With each round the cleaning went faster. They had discovered activated sludge.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>Both works are squeezed together. Real basins are as large as swimming pools or football pitches, and there are many of each. The water needs hours for a waterworks and about a day for a sewage plant. Here it takes seconds. Grains, flakes and germs are drawn many thousand times too large.</p>',
        '<p>“Waterworks” uses simple rules for how much each step holds back. The best amount of flocculant is found by trying it out in glass jars, almost daily. Many works also use activated carbon, ozone or fine membranes. Water from deep wells is often so clean that it needs very little of this.</p>',
        '<p>“Sewage plant” follows one number, the dirt that bacteria can eat. Nitrogen, phosphorus, medicines and tiny plastic pieces are a story of their own. The water that leaves the plant is clean enough for a river, but it still holds germs.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A slight smell of swimming pool from the tap is chlorine. It goes away if you leave the glass standing for a while.',
    'Aquarium filters work like a sewage plant. The brown film in them is alive, so never wash it with hot water.',
    'Fat from the frying pan turns hard in the cold pipes. Wipe it out with paper, and never pour it into the sink.',
    'One person in four in the world still has no safe drinking water at home, says the World Health Organization.',
  ],
  misconception: {
    wrong: 'If water is clear, you can drink it.',
    right: 'Germs are far too small to see. A mountain stream can look perfect and still make you ill. Only treatment, boiling or a test can make you sure.',
  },
  relation: {
    formula: '<i>v</i> = Δρ <i>g</i> <i>d</i>² / (18 η)',
    meaning: 'A small grain sinks at the speed v. It grows with the square of its width d and with the difference in density Δρ between grain and water. η says how thick the water is. This is Stokes’ law.',
  },
  tryThis: [
    'Follow the brown grains from left to right. They grow into flakes, sink in the second basin, and only a few reach the sand.',
    'Pull “Flocculant added” from 33 up to 100. Too much is as bad as too little: the grains get coated all over and repel each other again.',
    'Switch off “Sand in the filter” and read the germs at the end. Without the sand, more mud reaches the chlorine and weakens it.',
    'Choose “Sewage plant” and set “Air for the bacteria” to 0. The bubbles stop, the sludge sinks, and the fish leave.',
    'Set the air back to 80 and switch off “Pump the bacteria back”. Most flakes vanish from the tank, because the bacteria are washed out. The dirt stays in the water.',
  ],
  predict: {
    question: 'The river gets muddy after a storm. The operator forgets the flocculant but doubles the chlorine. What comes out of the tap?',
    options: ['Clear and safe water', 'Cloudy water with living germs', 'Cloudy water without any germs'],
    answer: 1,
    check: 'Set “Flocculant added” to 0 and “Chlorine” to 0.8, and compare the last two bars of the chart.',
    explain: 'Fine clay does not sink, and it slips through the sand. In the cloudy water it uses up the chlorine and shields the germs. More chlorine cannot make up for the missing first step.',
  },
  quiz: [
    {
      q: 'Why do sewage plants blow air into the water?',
      options: ['To blow the bad smell away', 'To give oxygen to the bacteria', 'To make the dirt float on top'],
      answer: 1,
      why: 'The bacteria that eat the dirt need oxygen, as you do. Without air they stop within minutes, and the water starts to smell.',
    },
    {
      q: 'You stir muddy water and let it stand. The sand sinks at once, the clay stays in the water. Why?',
      options: ['Clay grains are much smaller', 'Clay is lighter than water', 'Clay dissolves in the water'],
      answer: 0,
      why: 'Clay is about as dense as sand. But small grains have a lot of surface for their weight, so the water slows them down much more.',
    },
    {
      q: 'Which of these may go into the toilet?',
      options: ['Wet wipes, if the pack says so', 'Leftover cooking oil', 'Toilet paper'],
      answer: 2,
      why: 'Toilet paper falls apart in water. Most wipes do not and form thick ropes in the pumps. Oil turns hard in the pipes.',
    },
  ],
  sources: [
    { title: 'Drinking-water', by: 'World Health Organization', url: 'https://www.who.int/news-room/fact-sheets/detail/drinking-water' },
    { title: 'Review on Optimization of Drinking Water Treatment Process', by: 'M. Farhaoui, M. Derraz', year: 2016, url: 'https://doi.org/10.4236/jwarp.2016.88063' },
    { title: 'Primer for Municipal Wastewater Treatment Systems', by: 'US Environmental Protection Agency', year: 2004, url: 'https://19january2021snapshot.epa.gov/sites/static/files/2015-09/documents/primer.pdf' },
    { title: 'Activated Sludge and Other Aerobic Suspended Culture Processes', by: 'C. J. Moretti et al.', year: 2011, url: 'https://doi.org/10.3390/w3030806' },
  ],
};
