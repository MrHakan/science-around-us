export default {
  id: 'particles',
  title: 'The smallest particles',
  field: 'physics',
  simple: [
    'Take anything apart, again and again, and you end up with the same few kinds of particles.',
    'Up quarks, down quarks and electrons build all things. Other particles carry the forces that hold them together.',
    'New ones can be made by smashing fast particles into each other, and some rain down on us from space.',
  ],
  sections: [
    {
      title: 'The shortest list in science',
      body: [
        '<p>A stone and a cat have little in common. But both are made of atoms, and all atoms are made of the same parts. There is a core of <span class="term" data-def="Positively charged particles in the core of an atom, each made of three quarks.">protons</span> and neutrons, and around it there are electrons.</p>',
        '<p>Protons and neutrons are not the end of it. Each of them holds three <span class="term" data-def="Particles that build protons and neutrons. They never occur alone.">quarks</span>. A proton is two up quarks and one down quark, and a neutron is one up and two down. As far as anyone can tell, quarks and electrons have no parts of their own.</p>',
        '<p>Each of these has two heavier cousins. They live for a tiny moment and then turn into the light ones. Together with the ghostly neutrinos, this makes twelve kinds of matter particles. Physicists call the whole list the <span class="term" data-def="The theory that lists all known particles and describes three of the four forces between them.">standard model</span>.</p>',
      ].join(''),
    },
    {
      title: 'Forces have messengers',
      body: [
        '<p>Two magnets push each other without touching. How does one know about the other? In the picture of modern physics, they exchange particles. For electricity and magnetism the messenger is the particle of light, the photon.</p>',
        '<p>The messengers inside a proton are called <span class="term" data-def="Particles that carry the strong force and hold quarks together.">gluons</span>, and their name fits. They hold the quarks so firmly that nobody has ever pulled one out. Two further messengers, W and Z, carry the weak force. The W can turn one kind of particle into another, and without it the Sun could not shine.</p>',
        '<p>Then there is the Higgs boson. It belongs to a field that fills all of space. Particles that feel this field have mass, and those that do not, such as light, have none.</p>',
      ].join(''),
    },
    {
      title: 'Making particles out of motion',
      body: [
        '<p>Heavy particles existed in the first moments of the universe. To see them today, we have to make them. This needs a great deal of energy in one tiny spot. In a collider, two beams of protons run at nearly the speed of light and meet head on. Energy turns into mass, and new particles appear.</p>',
        '<p>Most of them break up before they have crossed the width of an atom. What is measured is the debris. A detector notes the path and the energy of each fragment. From these, physicists compute the mass of the thing that broke up, a little like finding out from the splinters what kind of vase has been dropped.</p>',
      ].join(''),
    },
    {
      title: 'Rain from the sky',
      body: [
        '<p>Nature has its own collider. Fast protons from space hit the air above us and set off showers of particles. Many of those that reach the ground are <span class="term" data-def="A particle like an electron, but about two hundred times heavier. It lives for two millionths of a second.">muons</span>. About one passes through your hand each second.</p>',
        '<p>Neutrinos are far more numerous. More than sixty billion from the Sun go through every square centimetre of you each second. They hardly ever touch anything, not even inside the Earth. To catch a few, scientists watch huge tanks of water deep underground.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1897 J. J. Thomson found the electron. In 1912 Victor Hess went up in a balloon and measured that radiation grows with height, so it had to come from space. In such cosmic rays, Carl Anderson discovered antimatter in 1932 and the muon in 1936. “Who ordered that?” asked the physicist Isidor Rabi.</p>',
        '<p>By the early 1960s there were dozens of kinds of particles, a zoo without order. Murray Gell-Mann and George Zweig brought order in 1964 with the idea of quarks. Four years later, electrons were shot at protons in California and bounced off something small and hard inside.</p>',
        '<p>The Higgs boson was predicted in 1964 and found in 2012. Even so the list cannot be complete. It says nothing about gravity or about the dark matter that holds galaxies together.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “All particles” the shapes and colours are invented. Quarks and electrons are smaller than anything we can measure and may have no size at all. The masses in the chart are measured.</p>',
        '<p>“Inside a proton” shows quarks as balls on springs. Really they are described by quantum fields, and the distance at which the string breaks varies. Their colours have nothing to do with light.</p>',
        '<p>“Collider” computes the break-up of Z and Higgs particles with the laws of relativity and bends each path by its momentum. The number of Higgs events among the rare ones is set higher than in reality, so that the bump shows up after 200 events. The spray of the two jets is simplified.</p>',
        '<p>In “Rain from space” the person and the trees are drawn enormously too large, and all muons have the same energy at birth.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Hospitals use antimatter: in a PET scan, positrons meet electrons and send out light that shows where sugar is burned.',
    'Muons have been used to look through the Great Pyramid, and they showed an unknown empty space.',
    'The World Wide Web was invented at CERN so that particle physicists could share their results.',
    'About a dozen antimatter particles are born in a banana every day, from a little radioactive potassium. They vanish before they get out.',
  ],
  misconception: {
    wrong: 'Protons are smashed to break them open and look at the pieces inside.',
    right: 'Most of what flies out was not there before. It is made from the energy of the collision. Most pieces are light, but together they are far heavier than the two protons.',
  },
  relation: {
    formula: '<i>m</i><sup>2</sup><i>c</i><sup>4</sup> = <i>E</i><sup>2</sup> − <i>p</i><sup>2</sup><i>c</i><sup>2</sup>',
    meaning: 'Add up the energies E and the momenta p of all fragments. This rule then gives the mass m of the particle they came from. The bars in “Collider” are made in this way.',
  },
  tryThis: [
    'Click a compartment of the cabinet, or move “Particle”, and read its mass, its charge and the year it was found.',
    'Switch “Size shows the mass” on. The top quark swells, and the electron nearly vanishes.',
    'In “Inside a proton”, raise “Pull one quark out” slowly. The spring stretches, breaks near the end, and a new pair is there.',
    'In “Collider”, choose “Z into two muons” and press “Collide” several times. The computed mass is always close to 91 GeV.',
    'Press “Collect 200 rare events” two or three times. A bump grows at 125 GeV.',
  ],
  predict: {
    question: 'You pull a quark out of a proton with more and more force. What will you hold in the end?',
    options: ['A single free quark', 'Nothing, the quark dissolves', 'A new pair, a quark with an antiquark'],
    answer: 2,
    check: 'Choose “Inside a proton” and move “Pull one quark out” to 100 %.',
    explain: 'The stretched string stores so much energy that a new quark and an antiquark can form from it. The pair flies off, and the proton is whole again.',
  },
  quiz: [
    {
      q: 'A neutron is made of one up quark (+2/3) and two down quarks (−1/3 each). What is its charge?',
      options: ['Zero', 'Minus one', 'Plus one third'],
      answer: 0,
      why: 'Two thirds minus one third minus one third is zero. That is why the neutron is neutral, although its parts are charged.',
    },
    {
      q: 'Muons live two millionths of a second, enough for about 660 metres. How can they reach us from a height of 15 kilometres?',
      options: ['They fly faster than light', 'The air pushes them down', 'At their speed, time runs slower for them'],
      answer: 2,
      why: 'Fast clocks run slow. Seen from the ground, a muon at nearly the speed of light lives dozens of times longer than one at rest.',
    },
    {
      q: 'Where does most of the mass of your body come from?',
      options: ['From the mass of its electrons', 'From the energy of quarks and gluons in motion', 'From the mass of its quarks'],
      answer: 1,
      why: 'The quarks’ own mass makes up only about one percent of a proton. The rest is energy trapped inside it, and energy has mass.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 3, section 11.5: The Standard Model', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/11-5-the-standard-model' },
    { title: 'The quark and gluon structure of the proton', by: 'E. Perez, E. Rizvi', year: 2013, url: 'https://arxiv.org/abs/1208.1178' },
    { title: 'Observation of a new boson at a mass of 125 GeV with the CMS experiment at the LHC', by: 'CMS Collaboration', year: 2012, url: 'https://arxiv.org/abs/1207.7235' },
    { title: 'Astronomy 2e, section 20.4: Cosmic Rays', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/20-4-cosmic-rays' },
  ],
};
