export default {
  id: 'neurons',
  title: 'Neurons and signals',
  field: 'biology',
  simple: [
    'Every sensation, movement and thought travels through your body as brief electrical pulses along nerve cells called neurons.',
    'When a push crosses a tipping point, the cell fires a full-sized spike; stronger pushes send more spikes per second, not taller ones.',
    'These pulses pull your hand off a hot pan in a split second, and dentist anaesthetics block them so you feel no pain.',
  ],
  sections: [
    {
      title: 'A nerve cell is a tiny battery',
      body: [
        '<p>Touch a hot pan and your hand snaps back before you even think. That warning raced along specialised nerve cells called <span class="term" data-def="A nerve cell that carries electrical signals through your brain and body.">neurons</span>.</p>',
        '<p>Each neuron has three main parts. Branching <span class="term" data-def="Short, tree-like branches on a neuron that collect incoming signals from other cells.">dendrites</span> receive incoming signals, and the cell body adds them up. A long cable called an <span class="term" data-def="The long cable-like fibre of a neuron that carries outgoing electrical spikes.">axon</span> carries the outgoing pulse to a junction called a <span class="term" data-def="The tiny junction where one neuron passes a signal to the next cell.">synapse</span>.</p>',
        '<p>Even at rest, a neuron is charged like a tiny battery. Protein pumps in its membrane push sodium <span class="term" data-def="An atom or molecule that carries an electric charge, such as positively charged sodium or potassium.">ions</span> out and pull potassium ions in. Some potassium then leaks back out through channels that stay open, and it carries positive charge with it. That leaves the inside of the cell about 70 millivolts more negative than the fluid outside — about a twentieth of an AA battery. This baseline voltage of about −70 mV is the <span class="term" data-def="The steady electrical voltage across a neuron’s membrane when it is not firing, about −70 millivolts.">resting potential</span>.</p>',
      ].join(''),
    },
    {
      title: 'All or nothing: how a spike fires',
      body: [
        '<p>Give a neuron a gentle nudge and nothing dramatic happens. Its voltage rises slightly, then leaks back down to −70 mV.</p>',
        '<p>Push harder, past a tipping point called the <span class="term" data-def="The tipping-point voltage, about −55 millivolts, that a neuron must cross to fire a spike.">threshold</span> (about −55 mV), and the cell fires. Sodium channels in its membrane snap open. Positively charged sodium ions rush into the cell, driving the voltage up to about +35 mV in less than a millisecond.</p>',
        '<p>Almost at once, the sodium channels plug themselves shut while potassium channels open. Potassium ions rush out and pull the voltage swiftly back down. It briefly dips below −70 mV before settling again. This rapid rise and fall is an <span class="term" data-def="A brief, full-sized electrical spike that travels along a neuron’s axon.">action potential</span>.</p>',
        '<p>The sodium channels then need a couple of milliseconds to reset. During this <span class="term" data-def="The short pause of a couple of milliseconds after a spike, while sodium channels reset and cannot fire again.">refractory period</span>, that spot cannot fire again. The spike cannot go backward, so signals march cleanly one way along the axon. Every spike has the same full height: a neuron fires completely or not at all.</p>',
      ].join(''),
    },
    {
      title: 'How strength and speed work',
      body: [
        '<p>If every spike has the same height, how does your brain tell a feather touch from a firm grip? By timing. A stronger steady push makes the neuron fire more spikes per second — a higher <span class="term" data-def="How many electrical spikes a neuron fires each second.">firing rate</span> — rather than bigger spikes.</p>',
        '<p>Speed matters too. Many vertebrate axons are wrapped in fatty insulating sleeves called <span class="term" data-def="A fatty insulating sleeve wrapped around many axons that lets electrical signals travel much faster.">myelin</span>, separated by tiny bare gaps. Instead of recharging every millimetre of membrane, the electrical current leaps from gap to gap.</p>',
        '<p>That jump makes a huge difference. A bare axon carries signals at about 1 metre per second, roughly a slow walking pace. A large myelinated nerve fibre carries impulses up to about 100 metres per second — the length of a football pitch in one second. The thinner fibres that warn of heat manage about 15. That is still fast enough to pull your hand off a hot pan before you feel pain.</p>',
        '<p>At the far end of the axon, the spike reaches the synapse. There it triggers tiny packets to release chemical <span class="term" data-def="Chemical messengers released across a synapse to pass a signal from one neuron to the next cell.">neurotransmitters</span> across the narrow gap to the next cell.</p>',
      ].join(''),
    },
    {
      title: 'Inside the membrane: pumps, gates and nodes', deeper: true,
      body: [
        '<p>Keeping the resting battery charged takes constant work. Protein pumps in the cell membrane spend ATP to push sodium ions (Na<sup>+</sup>) out and pull potassium ions (K<sup>+</sup>) in. The channels that open during a spike are <em>voltage-gated</em>: they sense the voltage across the membrane and snap open or shut in response.</p>',
        '<p>Along a myelinated axon, the tiny bare gaps between sleeves are called <em>nodes of Ranvier</em>. Because the spike leaps from node to node, biologists call this rapid travel <em>saltatory conduction</em>. At the synapse, the tiny packets that hold neurotransmitters are membrane sacs called <em>vesicles</em>.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Most nerve fibres are far too thin to probe easily, so in the late 1940s and 1950s Alan Hodgkin and Andrew Huxley worked on the giant axon of the Atlantic squid — about half a millimetre wide, broad enough to thread a fine silver wire right down its core. By holding the membrane at fixed voltages and measuring the separate sodium and potassium currents, they wrote a set of four differential equations in 1952. Fitted to those measured currents, the equations reproduced the shape and the speed of the action potential. Together with John Eccles, who worked out how synapses pass signals, they received the 1963 Nobel Prize in Physiology or Medicine.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“One nerve cell” solves the classic 1952 equations of Hodgkin and Huxley for a squid’s nerve fibre, cut into 90 short pieces. The spike runs about 450 times slower than in life. Only a few ions are drawn, and far too many of them seem to cross: in a real spike only a tiny share moves. The squid fibre in the lab rests at about −65 millivolts instead of −70. Real myelinated fibres are much faster than this short model shows, up to about 100 metres a second.</p>',
        '<p>In “Reflex” the times are typical values for a grown-up; people differ, and the muscles of shoulder and body take part too. In “Sleeping foot” the numbness and the tingling follow a simple rule of thumb about supply and recovery, not a full model. Numbness that does not go away, or that comes without a cause, belongs in front of a doctor.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Local anaesthetics at the dentist block sodium channels so pain neurons cannot cross threshold.',
    'When your foot “falls asleep”, pressure on a nerve and its tiny blood vessels blocks its signals for a while.',
    'Touching a hot stove triggers a spinal reflex in about a tenth of a second because myelinated nerves carry signals at tens of metres per second.',
    'Multiple sclerosis damages the myelin sleeve, slowing or interrupting nerve signals between brain and body.',
  ],
  misconception: {
    wrong: 'A stronger touch sends a taller electrical spike down a nerve.',
    right: 'Every action potential has roughly the same height. Stronger stimuli make the neuron fire more spikes per second.',
  },
  relation: {
    formula: '<i>C</i><sub>m</sub> (d<i>V</i>/d<i>t</i>) = <i>I</i><sub>stim</sub> − <i>I</i><sub>Na</sub> − <i>I</i><sub>K</sub> − <i>I</i><sub>L</sub>',
    meaning: 'Membrane voltage V changes as stimulus current I_stim and ion flows through sodium (I_Na), potassium (I_K) and leak (I_L) channels charge the membrane capacitance C_m.',
  },
  tryThis: [
    'Press “Send a pulse” and watch the red spike run along the fibre. Orange sodium rushes in, then green potassium flows out.',
    'Press “Weak pulse”. The voltage rises a little near the cell body and fades away. Below the tipping point, nothing is sent.',
    'Switch on “Steady push” and drag “Push strength” from 14 to 40. More spikes run each second, and none of them is taller.',
    'Switch on “Myelin sleeves” and send another pulse. It now jumps from gap to gap and arrives much sooner.',
    'Choose “Reflex” and press “Touch the hot pan”. Compare the time the hand leaves with the time the brain feels pain.',
  ],
  predict: {
    question: 'A steady push keeps a neuron firing. You make that push much stronger. What happens to the spikes?',
    options: [
      'Each spike grows much taller',
      'More spikes fire each second',
      'The spikes stop altogether',
    ],
    answer: 1,
    check: 'Switch on “Steady push”, drag “Push strength” from 14 to 40, and compare the spikes a second and their peaks on the graph.',
    explain: 'The rate climbs from about 60 to about 90 spikes each second. The peaks do not grow taller; they even sink a little. A neuron signals a stronger push by firing more often.',
  },
  quiz: [
    {
      q: 'A very light touch nudges a touch neuron, but its voltage never reaches the tipping point. What does the neuron do?',
      options: [
        'It fires a small, weak spike',
        'It does not fire at all',
        'It fires once the touch ends',
      ],
      answer: 1,
      why: 'A neuron fires completely or not at all. Below the threshold of about −55 mV, its voltage rises a little and then leaks back to about −70 mV, and no spike is sent.',
    },
    {
      q: 'You touch a hot pan and your hand snaps back before you even feel pain. What lets the warning travel so fast?',
      options: [
        'Myelin sleeves let it leap between gaps',
        'Nerves carry it at the speed of light',
        'Your muscles react with no nerve signal',
      ],
      answer: 0,
      why: 'Fatty myelin sleeves let the signal leap from gap to gap. Heat warnings run at about 15 metres per second, the fastest nerves reach 100. Light is still millions of times faster.',
    },
    {
      q: 'A neuron is resting and not sending any signal. Which statement about it is true?',
      options: [
        'It holds no charge until a signal arrives',
        'Sodium slowly leaks in until it is full',
        'Its inside is held about 70 millivolts negative',
      ],
      answer: 2,
      why: 'Pumps gather potassium inside the resting cell, and some of it leaks out again. That keeps the inside about 70 millivolts more negative than the outside, like a tiny charged battery.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 35.2: How Neurons Communicate', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/35-2-how-neurons-communicate' },
    { title: 'Nobel Prize in Physiology or Medicine 1963 — Eccles, Hodgkin and Huxley', url: 'https://www.nobelprize.org/prizes/medicine/1963/summary/' },
  ],
};
