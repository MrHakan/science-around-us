export default [
  {
    slug: 'how-big-can-waves-get',
    q: 'How big can waves at sea get?',
    path: ['sea-waves', 'waves', 'energy'],
    answer: 'As high as a nine-storey building, in rare cases. Strong wind that blows for days over a thousand kilometres of open sea builds waves of 12 metres and more. Now and then several of them meet at one spot and pile up into a single wave of 25 metres or higher.',
    steps: [
      { title: 'The wind does the work', text: 'Wind drags on the surface and pushes against the back of every small bump. The bumps grow into waves. This is a fresh breeze: the sea is lively, but no danger for a ship.', view: 'home', set: { mode: 'open', clean: false, wind: 10, fetch: 800, hours: 24 }, memos: [{ at: 'wind', title: 'Wind', text: 'About 10 metres per second, as fast as a good sprinter.' }] },
      { title: 'Stronger, longer, farther', text: 'Three things make waves grow: how hard the wind blows, for how long, and over how much open water. Here is a storm after three days and 800 kilometres. The larger waves are now 12 metres high.', set: { wind: 26, fetch: 800, hours: 72 }, ease: 4, hold: 15, memos: [{ at: 'crest', title: 'Significant height', text: 'Seafarers average the highest third of the waves. Single waves can be twice as high.' }] },
      { title: 'When waves add up', text: 'A real sea is a mix of long, fast waves and short, slow ones. When many crests arrive at one place together, they add up to a rogue wave. A few seconds later it is gone.', view: 'size', act: 'rogue', speed: 0.6, hold: 15, memos: [{ at: 'rogue', title: 'A rogue wave', text: 'On 1 January 1995 one hit a gas platform off Norway: 25.6 metres high, in a sea of 12.' }] },
      { title: 'The highest ones measured', text: 'In February 2000 a British research ship measured a wave of 29 metres west of Scotland. That is about the height of this block of flats. In 2007 a buoy off Taiwan recorded 32 metres in a typhoon. Few instruments happen to be in the right place, so higher ones may well pass unseen.', memos: [{ at: 'tower', title: '28 metres', text: 'Nine floors, drawn at the same scale as the sea.' }] },
      { title: 'What sets the limit', text: 'Waves do not grow for ever. When a crest gets too steep it tumbles over, and the energy from the wind ends up as foam, spray and swirling water. In the end the waves lose as much as the wind adds.', view: 'home', hold: 13, set: { wind: 22, fetch: 1000 }, memos: [{ at: 'white', title: 'White horses', text: 'Every white crest is energy leaving the wave.' }] },
    ],
    sources: [
      { title: 'Were extreme waves in the Rockall Trough the largest ever recorded?', by: 'N. P. Holliday et al.', year: 2006, url: 'https://doi.org/10.1029/2005gl025238' },
      { title: 'Spectral wave modelling of Typhoon Krosa', by: 'A. V. Babanin et al.', year: 2011, url: 'https://doi.org/10.5194/nhess-11-501-2011' },
      { title: 'Laboratory recreation of the Draupner wave and the role of breaking in crossing seas', by: 'M. L. McAllister et al.', year: 2019, url: 'https://doi.org/10.1017/jfm.2018.886' },
      { title: 'Real world ocean rogue waves explained without the modulational instability', by: 'F. Fedele et al.', year: 2016, url: 'https://doi.org/10.1038/srep27715' },
    ],
  },
  {
    slug: 'why-do-waves-break-on-a-beach',
    q: 'Why do waves break on a beach?',
    path: ['sea-waves', 'waves', 'friction'],
    answer: 'Because the water gets too shallow for them. Near the shore a wave feels the bottom and slows down. The waves behind catch up, so each one becomes shorter and higher. When its height is about four fifths of the depth, the crest runs ahead of the rest and falls over.',
    steps: [
      { title: 'Out here, water goes in circles', text: 'A swell rolls in. The red dots show single bits of water: they go up, forward, down and back. The wave travels towards the beach, the water stays more or less where it is.', view: 'outside', set: { mode: 'beach', swell: 1.5, period: 8, slope: 4 }, memos: [{ at: 'far', title: 'Long, smooth waves', text: 'One crest every eight seconds, about 60 metres apart.' }] },
      { title: 'The bottom slows them down', text: 'In shallow water there is no room for circles. Near the sand they are squashed flat. A wave in shallow water moves more slowly, so the front waves slow first and the ones behind catch up.', view: 'beach', hold: 14, memos: [{ at: 'foot', title: 'The wave feels the bottom', text: 'The shallower it gets, the slower the wave. Compare the two arrows.' }] },
      { title: 'Too high to stand', text: 'Closer together also means higher, because the same energy sits in a shorter wave. When the wave is about four fifths as high as the water is deep, its top moves faster than the wave itself. The crest falls forward.', view: 'surf', hold: 15, memos: [{ at: 'lip', title: 'Here it breaks', text: 'A wave of 1.5 metres breaks where the water is about two metres deep.' }] },
      { title: 'A steep beach makes curling waves', text: 'On a flat beach the foam slides gently down the front. On a steep one the wave has to stop so suddenly that the crest is thrown forward in a curl. Surfers love it; swimmers should be careful.', set: { slope: 7 }, ease: 3, hold: 13, memos: [{ at: 'lip', title: 'Thrown forward', text: 'Same waves, steeper sand.' }] },
      { title: 'Where the energy goes', text: 'A wave may have carried its energy across a whole ocean. Here it is spent in a few seconds: on swirling foam, on noise, on moving sand, and on a tiny bit of warmth.', view: 'beach', set: { slope: 4 }, hold: 12, memos: [{ at: 'foam', title: 'White water', text: 'Air bubbles mixed into the sea by the falling crest.' }] },
    ],
    sources: [
      { title: 'Spilling Breakers, Bores, and Hydraulic Jumps', by: 'D. H. Peregrine, I. A. Svendsen', year: 1978, url: 'https://doi.org/10.9753/icce.v16.30' },
      { title: 'Two-phase flow modelling of spilling and plunging breaking waves', by: 'Z. Xie', year: 2012, url: 'https://doi.org/10.1016/j.apm.2012.07.057' },
      { title: 'Introduction to Oceanography, section 10.3: Waves on the Shore', by: 'P. Webb', url: 'https://rwu.pressbooks.pub/webboceanography/chapter/10-3-waves-on-the-shore/' },
    ],
  },
  {
    slug: 'why-is-a-tsunami-different',
    q: 'Why is a tsunami so different from other waves?',
    path: ['sea-waves', 'plate-tectonics', 'waves'],
    answer: 'Wind waves stir only the top of the sea. A tsunami starts when the seabed itself jumps, so it moves all the water down to the bottom. It crosses the ocean as fast as a plane, barely a metre high. Near the coast it slows and rises, and it keeps coming for many minutes.',
    steps: [
      { title: 'A normal wave is shallow', text: 'Wind waves move only the upper layer. Follow the red dots downwards: the circles shrink, and half a wavelength down the water is almost still. The deep sea knows nothing of a storm.', view: 'under', set: { mode: 'open', clean: true, wind: 14, fetch: 1000, hours: 24 }, hold: 13, memos: [{ at: 'orbit', title: 'Big circles on top', text: 'The motion fades quickly with depth.' }] },
      { title: 'The seabed jumps', text: 'Now the whole ocean, 400 kilometres of it. Two plates slip in an earthquake, and a strip of seabed rises by three metres. All four kilometres of water above it are lifted at once.', view: 'fault', set: { mode: 'tsunami', uplift: 3, depth: 4 }, act: 'quake', speed: 0.5, hold: 14, memos: [{ at: 'fault', title: 'A sudden push from below', text: 'No wind is needed. Landslides and volcanoes can do it too.' }] },
      { title: 'As fast as an airliner', text: 'The hump splits and runs both ways at about 700 kilometres per hour. But it is only a metre or so high and stretches over 60 kilometres. A ship rises gently over several minutes, and nobody on board notices.', view: 'basin', act: 'quake', hold: 11, memos: [{ at: 'bottom', title: 'Moving down to the floor', text: 'The whole depth of water shifts to and fro together.' }] },
      { title: 'The shallow coast traps it', text: 'Near the shore the front slows down while the back is still coming fast. The water piles up. Then the sea rises like a very fast tide and floods the land for many minutes.', view: 'coast', hold: 16, memos: [{ at: 'wave', title: 'Slower but higher', text: 'From 1.5 metres on the open sea to more than 4 here.' }] },
      { title: 'It comes again', text: 'Between two crests the sea can draw back far beyond low tide. Sometimes that comes first, and it is a warning. If the sea suddenly goes out, or the ground shakes for long, run to high ground and stay there for hours.', hold: 14, memos: [{ at: 'town', title: 'More than one wave', text: 'The first is often not the highest.' }] },
    ],
    sources: [
      { title: 'Advances in earthquake and tsunami sciences and disaster risk reduction since the 2004 Indian ocean tsunami', by: 'K. Satake', year: 2014, url: 'https://doi.org/10.1186/s40562-014-0015-7' },
      { title: 'Satellite Altimeters Measure Tsunami—Early Model Estimates Confirmed', by: 'W. H. F. Smith et al.', year: 2005, url: 'https://doi.org/10.5670/oceanog.2005.62' },
      { title: 'Tide gauge observations of the Indian Ocean tsunami, December 26, 2004', by: 'M. A. Merrifield et al.', year: 2005, url: 'https://doi.org/10.1029/2005gl022610' },
    ],
  },
];
