export default [
  {
    slug: 'why-is-the-sky-blue',
    q: 'Why is the sky blue and the sunset red?',
    path: ['light-color', 'waves', 'atoms'],
    answer: 'Sunlight holds every colour. Air molecules throw short blue waves sideways far more than long red ones, so blue reaches you from the whole sky. At sunset the light has crossed so much air that most of the blue has been thrown out of it on the way, and red and orange are left.',
    steps: [
      { title: 'Sunlight brings every colour', text: 'White sunlight is a mix of colours. Here they fly in as coloured balls. Most cross the air without touching anything and land on the ground.', view: 'home', set: { mode: 'sky', sun: 50, air: true }, memos: [{ at: 'sun', title: 'White means all colours', text: 'Every colour of the rainbow arrives together.' }] },
      { title: 'Air molecules throw blue sideways', text: 'Now and then a bit of light meets a molecule of air and is sent off in a new direction. This happens to blue light four to six times as often as to red, depending on the shade of red.', view: 'molecule', speed: 0.7, hold: 12, memos: [{ at: 'molecule', title: 'One air molecule', text: 'Drawn enormous. It is a thousand times smaller than a light wave.' }] },
      { title: 'Blue comes from everywhere', text: 'Look away from the Sun and there should be nothing to see but darkness. Instead your eye catches the blue light that was thrown sideways, from every part of the sky.', view: 'look', memos: [{ at: 'eye', title: 'Your eye', text: 'It also catches a little violet, but sees violet poorly. The mix looks blue.' }] },
      { title: 'Take the air away', text: 'Without air, nothing sends light sideways. The Sun still shines, but the sky around it is black. This is what astronauts saw on the Moon in bright daylight.', act: 'moon', memos: [{ at: 'zenith', title: 'Black at noon', text: 'No air, no blue.' }] },
      { title: 'The low Sun crosses more air', text: 'Put the air back and let the Sun sink. Its light now slants through the air on a path about twenty times as long. All the way, blue is thrown out of the beam first.', view: 'path', set: { mode: 'path', sun: 2, air: true }, ease: 4, hold: 14, memos: [{ at: 'top', title: 'White on the way in', text: 'All colours are still together here.' }, { at: 'beamEnd', title: 'Orange at the end', text: 'About 2 % of the blue is left, but almost 40 % of the red.' }] },
      { title: 'So the sunset is red', text: 'The Sun itself has not changed. You see what is left of its light after a long trip through the air. The missing blue is making a blue sky for people further west.', view: 'home', set: { mode: 'sky', sun: 2 }, ease: 0, memos: [{ at: 'horizon', title: 'Red and orange', text: 'Dust and thin clouds catch this light and glow with it.' }] },
    ],
    sources: [
      { title: 'Revisiting the question “Why is the sky blue?”', by: 'A. Lange et al.', year: 2023, url: 'https://doi.org/10.5194/acp-23-14829-2023' },
      { title: 'What Color is the Sky (for a non-human)?', by: 'Y. Weiss, O. Springer', year: 2026, url: 'https://arxiv.org/abs/2606.28912' },
      { title: 'NASA Space Place: Why Is the Sky Blue?', by: 'NASA', url: 'https://spaceplace.nasa.gov/blue-sky/en/' },
    ],
  },
  {
    slug: 'why-is-the-sea-blue',
    q: 'Why is the sea blue when a glass of water is clear?',
    path: ['light-color', 'water', 'ocean'],
    answer: 'Water is very slightly blue. It soaks up red light a little and blue light hardly at all. In a glass the light crosses only a few centimetres, so you notice nothing. In the sea it crosses many metres, the red is lost, and mostly blue comes back up to you.',
    steps: [
      { title: 'A glass of clear water', text: 'Light needs to cross only a few centimetres of water here. It loses about 3 % of its red on the way. Your eye cannot notice that, so the water looks clear.', view: 'glass', set: { mode: 'sea', depth: 0.1, algae: false }, memos: [{ at: 'glass', title: 'Clear, but not quite', text: 'Water is a very pale blue. You need metres of it to see that.' }] },
      { title: 'Down into the sea', text: 'Out here the light has room to go deep. Each shaft at the back is one colour of sunlight. The shaft gets thinner as the water soaks that colour up.', set: { depth: 3 }, view: 'sea', memos: [{ at: 'redBeam', title: 'Red goes first', text: 'Two thirds of it is gone after three metres.' }, { at: 'blueBeam', title: 'Blue goes on', text: 'After fourteen metres about four fifths is still there.' }] },
      { title: 'Why red, of all colours?', text: 'Water molecules shake. Red light happens to push them in time with one of their faster shakes, so they take its energy and warm up a tiny bit. Blue light does not fit any of their shakes.', view: 'beams', memos: [{ at: 'shake', title: 'Red turns into shaking', text: 'Few other things get their colour this way.' }] },
      { title: 'Blue comes back up', text: 'Some of the light is turned around by the water itself. Red never makes it back. What leaves the surface towards your eye is mostly blue.', view: 'sea', memos: [{ at: 'back', title: 'On its way to you', text: 'The deeper it went, the bluer the light that returns.' }] },
      { title: 'Lower a red fish', text: 'Watch the fish as it goes down to fifteen metres. Its red skin has no red light left to send back, so it turns nearly black. The white plate turns blue.', view: 'plate', set: { depth: 15 }, ease: 5, hold: 13, memos: [{ at: 'fish', title: 'Red without red light', text: 'Many deep-sea animals are red: down there it hides them.' }] },
      { title: 'And why some seas are green', text: 'Tiny floating algae soak up blue light as well as red. Green is what they leave. The mirror image of the sky adds its own blue or grey on top, but the sea has a colour of its own.', view: 'sea', set: { algae: true, depth: 5 }, memos: [{ at: 'surface', title: 'Living water', text: 'Satellites measure this green to see where algae grow.' }] },
    ],
    sources: [
      { title: 'NOAA Ocean Facts: Why is the ocean blue?', by: 'NOAA', url: 'https://oceanservice.noaa.gov/facts/oceanblue.html' },
      { title: 'Optical backscattering properties of the “clearest” natural waters', by: 'M. S. Twardowski et al.', year: 2007, url: 'https://doi.org/10.5194/bg-4-1041-2007' },
      { title: 'NOAA Ocean Exploration: Why are so many deep-sea animals red in color?', by: 'NOAA', url: 'https://oceanexplorer.noaa.gov/ocean-fact/red-color/' },
    ],
  },
];
