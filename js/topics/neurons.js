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
        '<p>Even at rest, a neuron is charged like a tiny battery. Protein pumps in its membrane push sodium <span class="term" data-def="An atom or molecule that carries an electric charge, such as positively charged sodium or potassium.">ions</span> out and pull potassium ions in. That leaves the inside of the cell about 70 millivolts more negative than the fluid outside — about a twentieth of an AA battery. This baseline voltage of about −70 mV is the <span class="term" data-def="The steady electrical voltage across a neuron’s membrane when it is not firing, about −70 millivolts.">resting potential</span>.</p>',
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
        '<p>That jump makes a huge difference. A bare axon carries signals at about 1 metre per second, roughly a slow walking pace. A large myelinated nerve fibre carries impulses up to about 100 metres per second — the length of a football pitch in one second. That is fast enough to pull your hand off a hot pan before you consciously register pain.</p>',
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
        '<p>Most nerve fibres are far too thin to probe easily, so in the late 1940s and 1950s Alan Hodgkin and Andrew Huxley worked on the giant axon of the Atlantic squid — about half a millimetre wide, broad enough to thread a fine silver wire right down its core. By holding the membrane at fixed voltages and measuring the separate sodium and potassium currents, they wrote a set of four differential equations in 1952 that reproduced the action potential from first principles. Together with John Eccles, who worked out how synapses pass signals, they received the 1963 Nobel Prize in Physiology or Medicine.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The lab solves the classic 1952 squid-axon Hodgkin–Huxley equations for one patch of membrane and scales myelinated versus unmyelinated travel speed visually so both are easy to watch on screen. Real human neurons use dozens of ion-channel subtypes, combine excitatory and inhibitory inputs across complex dendritic trees, and can adjust synaptic strength over time when you learn.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Local anaesthetics at the dentist block sodium channels so pain neurons cannot cross threshold.',
    'When your foot “falls asleep”, pressure temporarily slows signals along myelinated fibres until circulation returns.',
    'Touching a hot stove triggers a spinal reflex in milliseconds because myelinated nerves carry signals at tens of metres per second.',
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
    'Click Send pulse (or click the cell body) and watch an electrical spike shoot down the axon and peak near +35 mV on the graph.',
    'Click Weak pulse (4 µA/cm²). The voltage nudges up to about −65 mV, misses the −55 mV threshold, and falls back without firing.',
    'Switch on Steady stimulus and drag Stimulus strength from 8 to 28 µA/cm². More spikes fire each second, and each still shoots above 0 mV.',
    'Switch Myelin sleeves off and on while firing. Watch the signal shift from a slow creep to fast jumps between gaps.',
  ],
  predict: {
    question: 'A steady push keeps a neuron firing. You make that push much stronger. What happens to the spikes?',
    options: [
      'Each spike grows much taller',
      'More spikes fire each second',
      'The spikes stop altogether',
    ],
    answer: 1,
    check: 'Switch on “Steady stimulus”, drag “Stimulus strength” from 8 to 28, and compare “Firing rate” and the peaks on the graph.',
    explain: 'The firing rate climbs from about 60 to about 100 spikes each second. The peaks do not grow taller; they even sink a little. A neuron signals a stronger push by firing more often.',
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
      why: 'Fatty myelin sleeves let the signal leap from gap to gap, at up to about 100 metres per second. That is fast for a body, yet light is millions of times faster.',
    },
    {
      q: 'A neuron is resting and not sending any signal. Which statement about it is true?',
      options: [
        'It holds no charge until a signal arrives',
        'Sodium slowly leaks in until it is full',
        'Its inside is held about 70 millivolts negative',
      ],
      answer: 2,
      why: 'Even at rest, protein pumps push sodium out and pull potassium in. That keeps the inside about 70 millivolts more negative than the outside, like a tiny charged battery ready to fire.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 35 — The Nervous System', url: 'https://openstax.org/books/biology-2e/pages/35-introduction' },
    { title: 'Nobel Prize in Physiology or Medicine 1963 — Eccles, Hodgkin and Huxley', url: 'https://www.nobelprize.org/prizes/medicine/1963/summary/' },
  ],
};
