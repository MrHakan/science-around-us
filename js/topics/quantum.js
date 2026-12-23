export default {
  id: 'quantum',
  title: 'Quantum jumps and atomic light',
  field: 'physics',
  simple: [
    'Electrons inside an atom can only sit on fixed energy steps, like rungs on a ladder, never halfway in between.',
    'When an electron jumps down a step, it gives off a packet of light whose colour matches the size of the drop.',
    'Each element has its own ladder, so every element glows with a unique colour barcode — from neon signs to distant stars.',
  ],
  sections: [
    {
      title: 'Atoms are ladders, not ramps',
      body: [
        '<p>Heat a bar of iron until it glows and it gives off a smooth rainbow of light. Pass electricity through a glass tube of hydrogen or neon gas, and you see something completely different. The gas shines only at a handful of sharp, bright colours, with darkness in between.</p>',
        '<p>The reason lies in quantum physics. An electron bound inside an atom cannot hold any energy it likes. It must sit on fixed <span class="term" data-def="The fixed energy steps an electron is allowed to have inside an atom, with no values permitted in between.">energy levels</span>, like rungs on a ladder with uneven spacing. It can sit on step 2 or step 3, never halfway in between.</p>',
      ].join(''),
    },
    {
      title: 'Quantum jumps and packets of light',
      body: [
        '<p>To move from a higher step to a lower one, an electron makes a sudden jump. It releases the exact energy difference as one tiny packet of light called a <span class="term" data-def="A single packet of light energy whose energy sets its wavelength and colour.">photon</span>.</p>',
        '<p>The size of the energy drop sets the photon’s wavelength and colour. Big drops make short-wavelength blue or invisible ultraviolet light. Smaller drops make longer-wavelength red or invisible infrared light.</p>',
        '<p>The process runs backwards as well. An atom can also <span class="term" data-def="Take in a passing photon, using its energy to lift an electron to a higher energy level.">absorb</span> a passing photon. To lift an electron from one step to another, the photon’s energy must match the gap exactly. A photon with far more energy can even knock the electron right out of the atom.</p>',
        '<p>In hydrogen, jumps down to the second step make four visible colours: red, cyan-blue, blue-violet and violet. Jumps all the way to the bottom step make ultraviolet light, while jumps to the third step make infrared light.</p>',
      ].join(''),
    },
    {
      title: 'Every element’s light barcode',
      body: [
        '<p>Each chemical element has a different charge in its centre and a different crowd of electrons. That gives every element its own unique ladder of energy levels — and its own barcode of coloured lines.</p>',
        '<p>Neon packs a cluster of bright red-orange lines, giving neon signs their glow. Sodium vapour pours almost all its visible light into a tight yellow pair once familiar from street lamps. Mercury lamps shine strongly in green and blue-violet.</p>',
        '<p>Molecules have such ladders too. In fireworks, strontium, barium and copper glow red, green and blue while they are bound to chlorine. The same idea powers modern <span class="term" data-def="Semiconductor chips (LEDs) whose energy gap is tuned so falling electrons emit one chosen colour of light.">light-emitting diodes</span> (LEDs). Spectra even tell us what stars trillions of kilometres away are made of: cooler gas around a star absorbs its signature wavelengths, leaving dark lines in the star’s rainbow.</p>',
      ].join(''),
    },
    {
      title: 'The hydrogen numbers', deeper: true,
      body: [
        '<p>For hydrogen, the simplest atom, the rungs sit at <em>E<sub>n</sub></em> = −13.6 eV / <em>n</em><sup>2</sup>, where <em>n</em> = 1 is the lowest (ground) state and eV stands for electron-volts, an energy unit at the atomic scale. Each photon’s energy fixes its frequency through Planck’s relation <em>E</em> = <em>hf</em>.</p>',
        '<p>Jumps ending on <em>n</em> = 1 emit ultraviolet light (the Lyman series), jumps ending on <em>n</em> = 3 emit infrared light, and jumps down to <em>n</em> = 2 produce the four visible <span class="term" data-def="The four visible coloured lines emitted when a hydrogen electron jumps down to energy level n = 2.">Balmer lines</span>: 656.3 nm (red), 486.1 nm (cyan-blue), 434.0 nm (blue-violet) and 410.2 nm (violet). Other famous lines include sodium’s yellow doublet at 589.0 and 589.6 nm, and mercury’s green (546.1 nm) and blue-violet (435.8 nm) lines.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1868, astronomers Pierre Janssen and Norman Lockyer examined the glowing edge of the Sun, Janssen during a solar eclipse, Lockyer two months later without one. A bright yellow line at 587.6 nm matched no element known on Earth. Lockyer named the mystery element <span class="term" data-def="The second lightest chemical element, first spotted in sunlight before it was ever found on Earth.">helium</span>, after the Greek sun god Helios — twenty-seven years before helium was isolated in a laboratory on Earth.</p>',
        '<p>In 1885, Swiss schoolteacher Johann Balmer spotted a neat mathematical pattern linking hydrogen’s four visible wavelengths. In 1913, Danish physicist Niels Bohr proposed that electrons occupy quantised energy levels and radiate only when jumping between them, deriving Balmer’s formula from first principles and earning the 1922 Nobel Prize in Physics. A decade later, Werner Heisenberg and Erwin Schrödinger replaced Bohr’s circular orbits with quantum mechanics, which works for atoms with many electrons as well. In Schrödinger’s version a wave describes the electron.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Energy stairs” the electron is drawn as a ball on a step. A step is really a state of the whole atom, and an electron in it is a cloud, not a ball at a certain place. The stairs of neon and sodium show only the few steps that make their best-known colours, and the first step of neon is drawn far too low. The lab lets any jump happen, though some are much rarer than others. The wavelengths are the measured ones.</p>',
        '<p>The tube in “Glowing gas” holds some thirty atoms instead of billions of billions, and sodium has to be hot before it becomes a gas. A cool gas takes out of white light only the colours that lift an electron from the lowest step. For sodium that is the yellow pair. For the other gases here it is ultraviolet light, so no visible colour is missing. Hydrogen’s four visible lines go dark only in gas about as hot as the surface of a star.</p>',
        '<p>“Inside a laser” slows light down more than a hundred million times. Its exit mirror lets half of the light out at each pass. In a helium-neon laser it is only about one hundredth, and in the tiny lasers of pointers and disc players it can be more than half.</p>',
        '<p>“Glow star” calculates how fast warmth frees electrons from traps of different depth. The depths are typical values, not those of one product. Caught electrons can also be trapped again on their way, which the lab leaves out.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Neon shop signs glow red-orange because electricity knocks neon electrons up to higher steps, and they fall back emitting neon’s red-orange lines.',
    'Yellow sodium street lamps owe their colour directly to the energy steps of the atom. In a fluorescent tube, mercury atoms give off mostly ultraviolet light, and a powder on the glass turns it into white light.',
    'Firework colours come from heated metal salts. Sodium atoms glow yellow. Strontium, barium and copper give red, green and blue while they are bound to chlorine.',
    'LEDs in phone screens and household bulbs make electrons drop across a tuned energy gap inside a semiconductor crystal.',
    'Glow-in-the-dark stars store lamp light in electron traps and give it back slowly as the electrons shake free.',
  ],
  misconception: {
    wrong: 'Atoms glow with a single colour because each element reflects that colour from white light.',
    right: 'Glowing gases make their own light at fixed wavelengths set by their electron energy gaps. From passing white light they can take only wavelengths that fit such a gap.',
  },
  relation: {
    formula: 'Δ<i>E</i> = <i>hf</i> = <i>hc</i> / <i>λ</i>',
    meaning: 'A photon’s energy equals the gap ΔE between two atomic energy levels. Here h is Planck’s constant (about 6.63 × 10⁻³⁴ J·s), f is frequency, c is the speed of light and λ is wavelength.',
  },
  tryThis: [
    'Under “Gas in the tube”, go from “Neon” to “Sodium” to “Mercury” and compare the lines on the screen.',
    'Choose “Energy stairs”. Hydrogen falls from step 3 to step 2 and gives red light. Now lift the electron to step 4, 5 or 6: the light turns blue-green, then violet.',
    'Let it fall to step 1 instead. The drop is four to six times bigger, and the light is ultraviolet, which nobody can see.',
    'Choose “Inside a laser” and pull “Power for lifting electrons” down to 5 %. The beam dies. Raise it again and wait.',
    'Choose “Glow star” and press “Lights off”. Then warm the star to 60 °C: it glows brighter, but not for long.',
  ],
  predict: {
    question: 'Glowing sodium gas gives off yellow light. White light then shines through cool sodium gas. Where will a dark, missing colour appear?',
    options: [
      'At exactly the same place as the yellow line',
      'At a completely different colour from the yellow line',
      'Spread evenly across the whole rainbow',
    ],
    answer: 0,
    check: 'Choose “Sodium” as the gas and look at the lines on the screen. Then switch on “Send white light through cool gas” and compare.',
    explain: 'The dark line sits exactly where the bright yellow one was. From visible light, an atom takes only photons that match a gap on its own ladder. Yellow light lifts sodium’s electron over the same gap that it falls down when it glows.',
  },
  quiz: [
    {
      q: 'A neon shop sign glows red-orange at night. Where does that colour come from?',
      options: [
        'The glass tube is painted red-orange',
        'Neon atoms give off light at fixed colours',
        'The gas reflects red-orange from room light',
      ],
      answer: 1,
      why: 'Electricity knocks neon’s electrons up to higher steps. As they jump back down, each drop gives off a photon of one exact colour. Neon’s strongest drops happen to be red-orange.',
    },
    {
      q: 'Firework makers add strontium for red and copper for blue. Why do different metals glow in different colours?',
      options: [
        'Each has its own ladder of energy steps',
        'Hotter metals always burn with bluer flames',
        'Each metal reflects the colour of the flame',
      ],
      answer: 0,
      why: 'Every kind of atom or molecule has its own ladder of energy steps. Heat lifts electrons up, and as they fall back they give off only the colours of that ladder, like a barcode.',
    },
    {
      q: 'Electricity makes a tube of hydrogen gas glow. Why do you see only a few sharp colours instead of a smooth rainbow?',
      options: [
        'The glass tube blocks the other colours',
        'The gas is too cool to make a rainbow',
        'Electrons drop only between fixed steps',
      ],
      answer: 2,
      why: 'An electron in an atom can sit only on fixed energy steps. Each drop between two steps has one exact size, so it makes one exact colour. A few possible drops give a few sharp lines.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 3, section 6.4: Bohr’s Model of the Hydrogen Atom', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/6-4-bohrs-model-of-the-hydrogen-atom' },
    { title: 'University Physics Volume 3, section 8.5: Atomic Spectra and X-rays', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/8-5-atomic-spectra-and-x-rays' },
    { title: 'College Physics 2e, section 30.5: Applications of Atomic Excitations and De-Excitations', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/30-5-applications-of-atomic-excitations-and-de-excitations' },
    { title: 'NIST Atomic Spectra Database', url: 'https://physics.nist.gov/PhysRefData/ASD/lines_form.html' },
    { title: 'Helium discovered', by: 'Physics Today', year: 2016, url: 'https://physicstoday.aip.org/news/helium-discovered' },
    { title: 'Nobel Prize in Physics 1922 — Niels Bohr', url: 'https://www.nobelprize.org/prizes/physics/1922/bohr/facts/' },
  ],
};
