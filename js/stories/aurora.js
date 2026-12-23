export default [
  {
    slug: 'what-makes-the-northern-lights',
    q: 'What makes the northern lights?',
    path: ['aurora', 'magnetism', 'quantum'],
    answer: 'Fast electrons from space. A stream of particles from the Sun stirs up Earth’s magnetic field, and electrons are hurled down along it, into the air near the poles. More than 100 kilometres up they hit oxygen and nitrogen. The atoms take up energy and give it back as coloured light.',
    steps: [
      { title: 'Curtains of light', text: 'In a clear winter night in the far north, green curtains wave across the sky. They make no light of their own accord: something has to feed them. And it comes from far away.', view: 'home', set: { mode: 'sky', deep: 100, storm: 0.55 }, hold: 12, memos: [{ at: 'curtain', title: 'Over 100 kilometres up', text: 'Ten times higher than a passenger plane. The scale on the right shows the height.' }] },
      { title: 'It begins at the Sun', text: 'The Sun blows out a thin stream of electrons and protons, day and night. This solar wind needs about four days to reach us. The Earth’s magnetic field makes it flow around, like water around a stone.', view: 'shield', set: { mode: 'shield', field: 100, wind: 1 }, hold: 14, memos: [{ at: 'wind', title: 'Solar wind', text: 'It races along at about 400 kilometres per second.' }, { at: 'border', title: 'Here it has to turn aside', text: 'The magnetic field pushes back.' }] },
      { title: 'Down the magnetic field', text: 'But the wind tugs at the field and pulls it into a long tail on the night side. When the stretched field snaps back, electrons are sped up. They follow the field lines down and arrive in a ring around each pole.', view: 'pole', set: { wind: 3 }, ease: 4, hold: 15, memos: [{ at: 'ring', title: 'The ring of lights', text: 'That is why you see them in Norway or Canada, and rarely in Spain.' }] },
      { title: 'An electron hits an atom', text: 'We zoom in on the air, 120 kilometres up. The electrons race down and bump into atoms. An atom that is hit takes up energy. It keeps it for a short time and then lets go: a flash of light flies off.', view: 'atoms', set: { mode: 'atoms', height: 120 }, hold: 15, memos: [{ at: 'atom', title: 'Oxygen', text: 'It waits a bit less than a second, then it glows green.' }, { at: 'electron', title: 'An electron on its way down', text: 'It can hit hundreds of atoms before it stops.' }] },
      { title: 'Why some of it is red', text: 'Oxygen can also glow red, but for that it needs about two minutes. Low down, another particle bumps into it long before and takes the energy away. Only up here, in very thin air, is it left in peace long enough.', set: { height: 260 }, ease: 4, hold: 16, memos: [{ at: 'atom', title: 'Waiting to glow', text: 'Pale halos: these atoms have been hit and still hold their energy.' }] },
      { title: 'The colour tells you the height', text: 'So the sky is painted in layers: red at the top, green in the middle. In a strong storm on the Sun, very fast electrons get deeper still. There they hit nitrogen, and the curtain gets a purple hem.', view: 'high', set: { mode: 'sky', deep: 93, storm: 0.95 }, hold: 14, memos: [{ at: 'top', title: 'Red', text: 'Oxygen in thin air, above about 200 kilometres.' }, { at: 'hem', title: 'Purple', text: 'Nitrogen, below about 100 kilometres.' }] },
    ],
    sources: [
      { title: 'Aurora Tutorial', by: 'NOAA Space Weather Prediction Center', url: 'https://www.spaceweather.gov/content/aurora-tutorial' },
      { title: 'Astronomy 2e, section 15.4: Space Weather', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/15-4-space-weather' },
      { title: 'Laboratory measurements of the physics of auroral electron acceleration by Alfvén waves', by: 'J. W. R. Schroeder et al.', year: 2021, url: 'https://doi.org/10.1038/s41467-021-23377-5' },
      { title: 'Observations of Electron Precipitation During Pulsating Aurora and Its Chemical Impact', by: 'F. Tesema et al.', year: 2020, url: 'https://doi.org/10.1029/2019ja027713' },
    ],
  },
  {
    slug: 'what-if-earth-had-no-magnetic-field',
    q: 'What if Earth had no magnetic field?',
    path: ['aurora', 'magnetism', 'atmosphere'],
    answer: 'Compasses would fail, the northern lights would lose their ring, and astronauts in low orbits would get more radiation. But the air would not just blow away: Venus has no such field and still has thick air. On the ground, the air above us would remain our main shield.',
    steps: [
      { title: 'The invisible shield', text: 'Electric currents in the liquid iron deep inside the Earth make a magnetic field. It reaches far out into space. The solar wind cannot easily cross it, so most of it flows around us.', view: 'shield', set: { mode: 'shield', field: 100, wind: 1 }, hold: 13, memos: [{ at: 'border', title: 'The edge of the shield', text: 'About 60,000 kilometres away, towards the Sun. In a strong solar wind it moves closer.' }] },
      { title: 'We switch it off', text: 'Every compass needle now points anywhere. Birds and turtles that use the field to find their way lose one of their guides. And out in space, the solar wind runs straight into the top of our air.', set: { field: 0 }, ease: 5, hold: 14, memos: [{ at: 'day', title: 'Direct hit', text: 'The wind is stopped only by the thin upper air.' }] },
      { title: 'The lights lose their ring', text: 'Without field lines there is nothing that leads the electrons to the poles. Instead of bright curtains there would be a weak glow, spread over the whole sky. Spacecraft have seen just that on Mars, which has no global field.', view: 'planet', hold: 13, memos: [{ at: 'day', title: 'A faint glow everywhere', text: 'Drawn much brighter here than it would be.' }] },
      { title: 'Would our air blow away?', text: 'Many books say so. But measurements tell another story. Earth, Mars and Venus each lose about the same amount: between half a kilogram and two kilograms a second. At that rate our air would last far longer than the universe has existed.', hold: 15, memos: [{ at: 'airloss', title: 'Air on its way out', text: 'A magnetic field stops some of it, but it also opens other ways out above the poles.' }] },
      { title: 'More radiation, but not for all', text: 'The field also turns away fast particles from deep space. Without it, more of them would hit the air. Astronauts in low orbits and air crews would feel that most. On the ground, the air would still stop nearly all of them.', hold: 14, memos: [{ at: 'ground', title: 'Under a thick blanket', text: 'Ten tonnes of air lie above every square metre of ground.' }] },
      { title: 'It almost happened', text: 'About 41,000 years ago the field became very weak for some centuries. Life went on. The poles have also swapped places many times. Even with a tenth of its strength, the field would still hold off the solar wind.', view: 'shield', set: { field: 10 }, ease: 5, hold: 14, memos: [{ at: 'border', title: 'Smaller, but still there', text: 'With a tenth of the strength, the shield still reaches almost half as far.' }] },
    ],
    sources: [
      { title: 'Why an intrinsic magnetic field does not protect a planet against atmospheric escape', by: 'H. Gunell et al.', year: 2018, url: 'https://doi.org/10.1051/0004-6361/201832934' },
      { title: 'Discovery of diffuse aurora on Mars', by: 'N. M. Schneider et al.', year: 2015, url: 'https://doi.org/10.1126/science.aad0313' },
      { title: 'Reduced Geomagnetic Shielding During the Laschamps Excursion and Its Impact on Cosmic-Ray-Induced Atmospheric Radiation', by: 'N. P. Larsen et al.', year: 2026, url: 'https://doi.org/10.1029/2025ja034820' },
      { title: 'Effects of the Laschamps Excursion on Geomagnetic Cutoff Rigidities', by: 'J. Gao et al.', year: 2022, url: 'https://doi.org/10.1029/2021gc010261' },
    ],
  },
];
