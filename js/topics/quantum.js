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
        '<p>The process runs backwards as well. An atom can <span class="term" data-def="Take in a passing photon, using its energy to lift an electron to a higher energy level.">absorb</span> a passing photon only if the photon’s energy matches the gap between two of its steps. In hydrogen, jumps down to the second step make four visible colours: red, cyan-blue, blue-violet and violet. Jumps all the way to the bottom step make ultraviolet light, while jumps to the third step make infrared light.</p>',
      ].join(''),
    },
    {
      title: 'Every element’s light barcode',
      body: [
        '<p>Each chemical element has a different charge in its centre and a different crowd of electrons. That gives every element its own unique ladder of energy levels — and its own barcode of coloured lines.</p>',
        '<p>Neon packs a cluster of bright red-orange lines, giving neon signs their glow. Sodium vapour pours almost all its visible light into a tight yellow pair once familiar from street lamps. Mercury lamps shine strongly in green and blue-violet.</p>',
        '<p>The same idea powers fireworks (strontium salts glow red, barium green, copper blue) and modern <span class="term" data-def="Semiconductor chips (LEDs) whose energy gap is tuned so falling electrons emit one chosen colour of light.">light-emitting diodes</span> (LEDs). Spectra even tell us what stars trillions of kilometres away are made of: cooler gas around a star absorbs its signature wavelengths, leaving dark lines in the star’s rainbow.</p>',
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
        '<p>In 1868, astronomers Pierre Janssen and Norman Lockyer examined the Sun’s spectrum during a solar eclipse and noticed a bright yellow line at 587.6 nm matching no element known on Earth. Lockyer named the mystery element <span class="term" data-def="The second lightest chemical element, first spotted in sunlight before it was ever found on Earth.">helium</span>, after the Greek sun god Helios — twenty-seven years before helium was isolated in a laboratory on Earth.</p>',
        '<p>In 1885, Swiss schoolteacher Johann Balmer spotted a neat mathematical pattern linking hydrogen’s four visible wavelengths. In 1913, Danish physicist Niels Bohr proposed that electrons occupy quantised energy levels and radiate only when jumping between them, deriving Balmer’s formula from first principles and earning the 1922 Nobel Prize in Physics. A decade later, Erwin Schrödinger and Werner Heisenberg replaced Bohr’s circular orbits with quantum wavefunctions that explained multi-electron atoms as well.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The diagram draws Bohr-style rings to make the energy rungs easy to picture, whereas real atomic electrons live in three-dimensional probability clouds called orbitals. The lab also omits fine splitting caused by electron spin, selection rules that make some jumps far rarer than others, and the broad thermal glow of dense solids. Still, the wavelengths shown for hydrogen and the NIST element lines are the real measured colours of those atoms.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Neon shop signs glow red-orange because electricity knocks neon electrons up to higher steps, and they fall back emitting neon’s red-orange lines.',
    'Yellow sodium street lamps and green-white fluorescent tubes (which start from mercury vapour) owe their colour directly to atomic energy gaps.',
    'Firework colours come from heating metal salts — sodium for yellow, strontium for red, copper for blue — until their atoms jump and glow.',
    'LEDs in phone screens and household bulbs make electrons drop across a tuned energy gap inside a semiconductor crystal.',
  ],
  misconception: {
    wrong: 'Atoms glow with a single colour because each element reflects that colour from white light.',
    right: 'Glowing gases make their own light at fixed wavelengths set by their electron energy gaps, and absorb those exact same wavelengths from passing white light.',
  },
  relation: {
    formula: 'Δ<i>E</i> = <i>hf</i> = <i>hc</i> / <i>λ</i>',
    meaning: 'A photon’s energy equals the gap ΔE between two atomic energy levels. Here h is Planck’s constant (about 6.63 × 10⁻³⁴ J·s), f is frequency, c is the speed of light and λ is wavelength.',
  },
  tryThis: [
    'Click “Show all 4 visible lines” to fill the hydrogen colour strip with its four visible lines.',
    'Click step 3 and then step 2 on the hydrogen ladder to release the red 656.3 nm photon.',
    'Jump down to step 1 (such as 2 to 1). The energy drop is over five times bigger, pushing the photon into invisible ultraviolet.',
    'Switch between H, He, Ne, Na and Hg to compare barcodes, then toggle “Absorption spectrum” to see dark starlight lines.',
  ],
  predict: {
    question: 'Hydrogen gives off four bright visible colours. White light then shines through cool hydrogen gas. Where will the dark, missing colours appear?',
    options: [
      'At exactly the same places as the bright lines',
      'At completely different colours from the bright lines',
      'Spread evenly across the whole rainbow',
    ],
    answer: 0,
    check: 'Click “Show all 4 visible lines”, then switch on “Absorption spectrum (dark lines)” and compare where the lines sit.',
    explain: 'The dark lines sit at exactly the same wavelengths as the bright ones. An atom absorbs only photons that match a gap on its own ladder, the same gaps it uses to give off light.',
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
        'Each element has its own ladder of steps',
        'Hotter metals always burn with bluer flames',
        'Each metal reflects the colour of the flame',
      ],
      answer: 0,
      why: 'Every element has its own ladder of energy steps. Heat lifts electrons up, and as they fall back they give off light only at that element’s own colours, like a barcode.',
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
    { title: 'OpenStax University Physics Vol. 3, ch. 6 — Photons and Matter Waves', url: 'https://openstax.org/books/university-physics-volume-3/pages/6-introduction' },
    { title: 'OpenStax University Physics Vol. 3, ch. 8 — Atomic Structure', url: 'https://openstax.org/books/university-physics-volume-3/pages/8-introduction' },
    { title: 'NIST Atomic Spectra Database', url: 'https://physics.nist.gov/PhysRefData/ASD/lines_form.html' },
    { title: 'Nobel Prize in Physics 1922 — Niels Bohr', url: 'https://www.nobelprize.org/prizes/physics/1922/bohr/facts/' },
  ],
};
