export default {
  id: 'glue',
  title: 'Why glue sticks',
  field: 'chemistry',
  simple: [
    'All matter attracts all matter, but only at the distance of a molecule. Glue is a liquid that gets this close and then turns hard.',
    'It holds where it can flow into every valley of a surface. Grease, dust and non-stick coatings keep it away.',
    'You meet the tricks of glue in plywood, shoes, tape, sticky notes and the seam of a bottle label.',
  ],
  sections: [
    {
      title: 'Close, closer, stuck',
      body: [
        '<p>Put two plates of glass on each other and they do not stick. Their molecules do attract each other, but they are too far apart. Even polished glass is a landscape of hills and valleys, and only a few hilltops touch. The attraction reaches about a millionth of a millimetre and no further.</p>',
        '<p>A liquid can do better. It flows into the valleys and touches both sides everywhere. If it then becomes solid, the two plates are one. Every glue has to do these two things: first run, then set.</p>',
      ].join(''),
    },
    {
      title: 'The surface decides',
      body: [
        '<p>Whether glue flows into the valleys depends on who pulls harder. On clean glass or metal the surface wins, and the drop spreads out. This is called <span class="term" data-def="A liquid spreads out on a surface because the surface attracts it more than it attracts itself.">wetting</span>. On a non-stick pan the drop stays round and shuts air in underneath.</p>',
        '<p>The strength of this pull is measured by the <span class="term" data-def="The energy stored in each square metre of a surface; the higher it is, the more the surface attracts a liquid.">surface energy</span>. For plastic bags it is low, for a pan coating even lower. Grease covers a good surface with a bad one. A layer far thinner than a hair is enough.</p>',
        '<p>Rough wood and paper help in another way. Glue runs into their pores, hardens there, and is hooked in like a key in a lock.</p>',
      ].join(''),
    },
    {
      title: 'Three ways to turn hard',
      body: [
        '<p>White glue for wood and paper is plastic in water. The water creeps into the wood, and the plastic stays behind. That is why it does not hold two sheets of metal together: the water cannot get out.</p>',
        '<p>Hot glue is melted plastic that cools. Superglue and two-part glue do something else. They consist of small molecules that link up into chains or nets. This is a <span class="term" data-def="A reaction in which many small molecules join into long chains; the result is a plastic.">polymerisation</span>.</p>',
        '<p>Superglue needs only a trace of water to begin, and almost every surface has it. It works best as a very thin film, because the chains start at the surfaces and have to reach the middle.</p>',
      ].join(''),
    },
    {
      title: 'Glue that never sets',
      body: [
        '<p>Tape and sticky notes stay soft for good. Their glue is thick enough not to run and soft enough to cling to a surface when you press it on.</p>',
        '<p>Pulling tape off is easier than it should be, because you tear only a narrow line at a time. Pull at a flat angle and it holds much better. In a sticky note the glue is not a film but a scatter of soft balls. They touch little, let go easily and spring back.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>The drop.</strong> If a surface has the energy <i>γ</i><sub>s</sub> and the glue <i>γ</i><sub>l</sub>, the edge of the drop rises at an angle <i>θ</i> with cos <i>θ</i> = 2√(<i>γ</i><sub>s</sub>/<i>γ</i><sub>l</sub>) − 1. For epoxy resin (44.5) on a non-stick coating (19.4) this gives about 71°, on a plastic bag (31.6) about 47°. To part them costs <i>γ</i><sub>l</sub> (1 + cos <i>θ</i>) for each square metre. Tearing the glue itself costs 2<i>γ</i><sub>l</sub>.</p>',
        '<p><strong>Peeling.</strong> With the energy <i>G</i> for each square metre, a strip of the width <i>b</i> needs the force <i>F</i> = <i>G b</i> / (1 − cos <i>φ</i>), if it is pulled at the angle <i>φ</i>. At 30° that is more than seven times as much as at 90°.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The surface.</strong> The hills are invented. How fast the glue creeps in is a simple rule of ours: the flatter it wets, the faster. The energies are measured values, but real joints break at far higher ones, because a tough glue swallows energy while it stretches. And real glue on a non-stick coating holds even worse than the lab says. So trust the order, not the numbers.</p>',
        '<p><strong>Superglue.</strong> The lab has 420 molecules; in a real drop there are about a hundred million million million. Its chains have a few dozen links, real ones many hundreds or more. The seconds are of the right size, but they were chosen, not measured. Real water does not sit in specks.</p>',
        '<p><strong>The sticky note.</strong> The balls are drawn as large and as dense as we found them described, 50 to 75 thousandths of a millimetre. How much of the paper touches, and how fast dust spoils it, are estimates. The bend in the paper is simplified.</p>',
      ].join(''),
    },
    {
      title: 'The oldest trick in chemistry', deeper: true,
      body: [
        '<p>Neanderthals already glued stone blades to wooden handles with tar from birch bark. Later came glue from bones, skins and milk. Most of these work like white glue: they dry.</p>',
        '<p>Superglue was found by accident, twice. In 1942 Harry Coover looked for a clear plastic for gun sights, and the new stuff stuck to everything it touched. He threw it aside. Years later his team met it again, and in 1958 it went on sale.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'White glue does not harden in the bottle, because the water cannot get out. Superglue does not, because no water gets in.',
    'Labels come off a jam jar in hot water: the glue softens and water creeps under the edge.',
    'A plaster hurts less if you pull it back flat over itself than if you pull it straight up. The skin is lifted less.',
    'Archives do not allow sticky notes on old papers. A faint trace stays behind, too thin to see, and dust collects on it.',
    'Bicycle tyres are sanded before patching. That takes off dirt and gives the glue fresh rubber to hold on to.',
  ],
  misconception: {
    wrong: 'The more glue, the better it holds.',
    right: 'Glue holds at the surfaces. A thick layer sets slowly and tears more easily in the middle. A thin film between two well-fitting, clean parts is strongest.',
  },
  relation: {
    formula: '<i>F</i> = <i>G b</i> / (1 − cos <i>φ</i>)',
    meaning: 'The force F needed to peel a strip of width b at the angle φ, if parting one square metre costs the energy G. The flatter the pull, the larger the force.',
  },
  tryThis: [
    'Set “The glue lies on” to “A non-stick pan” and watch the drop on the left draw itself together.',
    'Press “Pull the plate off” on clean glass and on the pan. Once the glue tears, once it comes off whole.',
    'Switch on “A trace of grease on it” for glass. How much of the hold is left?',
    'Choose “Superglue sets” and press “Press on superglue” with 4 and with 30 specks of water. Compare the times.',
    'Choose “A sticky note” and move “Pulled at an angle of” from 90° down to 30°. The pull needed climbs.',
  ],
  predict: {
    question: 'You glue a plate to clean glass and to glass with a trace of grease, both for forty seconds. How well does the greasy one hold?',
    options: ['Nearly as well, a trace does not matter', 'Not at all', 'Only about a third as well'],
    answer: 2,
    check: 'Read “Compared with clean glass”, then switch on “A trace of grease on it” and read it again.',
    explain: 'The glue meets the grease instead of the glass. Grease attracts it only weakly, so it bridges the valleys and touches less than half the surface. Both together leave about a third.',
  },
  quiz: [
    {
      q: 'You want to glue two parts with superglue. What gives the strongest joint?',
      options: ['A thick bead, so that nothing can break', 'One small drop, pressed into a thin film', 'Several coats, each left to dry first'],
      answer: 1,
      why: 'The chains start at the damp surfaces and have to meet in the middle. In a thin film they do so in seconds. A thick layer stays soft inside for long.',
    },
    {
      q: 'Water rolls into round beads on a plastic lid. What does this say about glueing it?',
      options: ['Most glues will hold badly on it', 'Glue will hold very well, because the lid is dry', 'Nothing, water and glue have nothing in common'],
      answer: 0,
      why: 'Round beads show that the surface attracts liquids only weakly. Glue will not flow into its valleys either. Sanding or a special primer can help.',
    },
    {
      q: 'Why can you peel tape off by hand, although a whole strip can carry a heavy weight?',
      options: ['The glue gets tired after a while', 'The warmth of your fingers melts the glue', 'When peeling, only a narrow line is torn at a time'],
      answer: 2,
      why: 'A weight that pulls along the strip loads the whole surface at once. When you peel, only the edge has to give way, then the next bit, and so on.',
    },
  ],
  sources: [
    { title: 'Adhesion and Cohesion', by: 'J. A. von Fraunhofer', year: 2012, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3296218/' },
    { title: 'Critical Surface Tension and Contact Angle with Water for Various Polymers', by: 'Diversified Enterprises', url: 'https://www.accudynetest.com/polytable_01.html' },
    { title: 'Radical Polymerization of Alkyl 2-Cyanoacrylates', by: 'C. Duffy et al.', year: 2018, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6017548/' },
    { title: 'Sticky Notes (Chemical & Engineering News)', by: 'B. Halford', year: 2004, url: 'https://cen.acs.org/articles/82/i14/STICKY-NOTES.html' },
    { title: 'Spring Contact Model of Tape Peeling: A Combination of the Peel-Zone Approach and the Kendall Approach', by: 'Y. Li et al.', year: 2018, url: 'https://www.frontiersin.org/articles/10.3389/fmech.2018.00022/full' },
  ],
};
