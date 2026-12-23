export default [
  {
    slug: 'how-does-an-electric-motor-turn',
    q: 'How does an electric motor turn?',
    path: ['electric-motors', 'magnetism', 'energy'],
    answer: 'A wire that carries a current is pushed sideways by a magnet. In a coil between two poles, one side is pushed up and the other down, so the coil turns. A split ring swaps the current every half turn. Without it, the coil would soon be pushed back again.',
    steps: [
      { title: 'A coil between two magnets', text: 'A loop of copper wire sits on an axle between a red north pole and a blue south pole. The violet arrows show the magnetic field from one to the other. No current flows yet, and nothing moves.', view: 'home', set: { mode: 'motor', volts: 0, tesla: 0.3, split: true, coils: 'one' }, ease: 0, memos: [{ at: 'side', title: 'Copper wire', text: 'Copper is not magnetic. The magnets alone do nothing to it.' }] },
      { title: 'Switch the current on', text: 'Now current runs along the coil. A moving charge in a magnetic field feels a push at right angles to both. On one side of the coil the current comes towards you, on the other it goes away, so one side is pushed up and the other down.', view: 'front', set: { volts: 4 }, ease: 0.5, speed: 0.12, hold: 13, memos: [{ at: 'side', title: 'Pushed one way', text: 'The green arrow is the force.' }, { at: 'other', title: 'Pushed the other way', text: 'Because the current runs back here.' }] },
      { title: 'Half a turn, then trouble', text: 'Here the ends of the coil stay joined to the same wires. After a quarter turn the two pushes only pull the coil apart. A bit further, and they turn it back. It swings to and fro and stops.', set: { split: false }, act: 'push', ease: 0, hold: 14, memos: [{ at: 'side', title: 'Stuck upright', text: 'The push now points outwards and no longer turns the coil.' }] },
      { title: 'A ring with two gaps', text: 'The trick is this split copper ring, the commutator. Two carbon blocks press on it. Every half turn each block touches the other half of the ring. The current in the coil changes direction, and the push keeps going the same way round.', view: 'ring', set: { split: true }, act: 'push', ease: 0, speed: 0.35, hold: 15, memos: [{ at: 'ring', title: 'Swaps the ends', text: 'Twice in every turn.' }, { at: 'brush', title: 'Carbon brush', text: 'It slides on the ring and wears down slowly.' }] },
      { title: 'More coils run more smoothly', text: 'With one coil the turning force drops to zero twice per turn, as the curve shows. Three coils share the work: one of them always stands well. Real motors use many coils wound on iron.', view: 'home', set: { coils: 'three' }, ease: 0, hold: 13, memos: [{ at: 'side', title: 'The next one takes over', text: 'The curve below hardly dips any more.' }] },
      { title: 'It also works backwards', text: 'Turn round the battery, and the motor turns the other way. Turn the axle by hand, and the coil makes electricity: a generator. Electric cars use this and charge their battery while they brake.', set: { volts: -5 }, ease: 3, hold: 13, memos: [{ at: 'brush', title: 'Current reversed', text: 'So the pushes are reversed too.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 22.8: Torque on a Current Loop: Motors and Meters', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/22-8-torque-on-a-current-loop-motors-and-meters' },
      { title: 'University Physics Volume 2, section 11.5: Force and Torque on a Current Loop', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/11-5-force-and-torque-on-a-current-loop' },
      { title: 'Some simple demonstration experiments involving homopolar motors', by: 'S. M. Stewart', year: 2007, url: 'https://doi.org/10.1590/s1806-11172007000200012' },
    ],
  },
  {
    slug: 'how-does-a-loudspeaker-make-sound',
    q: 'How does a loudspeaker turn a current into music?',
    path: ['electric-motors', 'sound', 'hearing'],
    answer: 'A coil of wire hangs in the gap of a strong magnet and is glued to a paper cone. The music arrives as a current that keeps changing its direction. The magnet pushes the coil forwards and backwards in step with it, the cone shakes the air, and you hear the sound.',
    steps: [
      { title: 'Music arrives as a current', text: 'The phone turns the music into a small voltage, and the amplifier makes it strong. What flows to the loudspeaker is a current that runs forwards, then backwards, many times a second. The brown curve shows it, slowed down a lot.', view: 'speaker', set: { mode: 'speaker', pitch: 1.7, loud: 0.8 }, hold: 13, memos: [{ at: 'air', title: 'The air', text: 'Blue where it is squeezed together.' }] },
      { title: 'A coil in a magnet', text: 'The loudspeaker is cut open here. Behind the cone sits a ring-shaped magnet with a narrow gap. In the gap hangs a light coil of thin copper wire, joined to the cone.', view: 'voice', hold: 12, memos: [{ at: 'coil', title: 'Voice coil', text: 'It touches nothing and can slide in and out.' }] },
      { title: 'The push follows the current', text: 'When current flows one way, the magnet pushes the coil out. When it flows the other way, it pulls the coil in. This is the same force that turns an electric motor. Here it goes to and fro instead of round.', speed: 0.5, hold: 13, memos: [{ at: 'cone', title: 'The cone moves along', text: 'About six millimetres each way for this deep note.' }] },
      { title: 'The cone pushes the air', text: 'Moving out, the cone squeezes the air in front of it. Moving in, it leaves the air thinner. These changes travel away at about 340 metres per second, and in your ear they shake the eardrum in the same rhythm.', view: 'speaker', set: { loud: 1.3 }, ease: 2, hold: 13, memos: [{ at: 'air', title: 'Squeezed, thin, squeezed', text: 'The air itself stays where it is. Only the wave travels.' }] },
      { title: 'High notes need tiny movements', text: 'At 2,000 swings per second the heavy cone can hardly follow. It moves only a few thousandths of a millimetre. That is still enough to hear. Many boxes have a second, small loudspeaker for the high notes.', set: { pitch: 3.3, loud: 0.8 }, ease: 3, hold: 14, memos: [{ at: 'cone', title: 'Looks still', text: 'But it shakes 2,000 times a second.' }] },
      { title: 'Shout at it, and it is a microphone', text: 'The machine works both ways. Sound that shakes the cone moves the coil in the magnet, and a small voltage appears in the wire. Many stage microphones are built like a tiny loudspeaker.', view: 'voice', set: { pitch: 2.2, loud: 0.3 }, ease: 2, hold: 12, memos: [{ at: 'coil', title: 'Coil and magnet', text: 'Current makes movement, and movement makes current.' }] },
    ],
    sources: [
      { title: 'In Pursuit of Increasingly Linear Loudspeaker Motors', by: 'B. Merit et al.', year: 2009, url: 'https://doi.org/10.1109/tmag.2009.2018780' },
      { title: 'Loudspeaker voice coil in various magnetic environments: a practical approach for students', by: 'A. Novák, P. Lotton', year: 2023, url: 'https://doi.org/10.61782/fa.2023.0946' },
      { title: 'College Physics 2e, section 22.7: Magnetic Force on a Current-Carrying Conductor', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/22-7-magnetic-force-on-a-current-carrying-conductor' },
    ],
  },
  {
    slug: 'why-are-power-lines-high-voltage',
    q: 'Why does electricity travel at hundreds of thousands of volts?',
    path: ['electric-motors', 'induction', 'resistance'],
    answer: 'To lose less on the way. The same power can travel as a large current at low voltage, or as a small current at high voltage. Only the current heats the wires, and half the current makes a quarter of the heat. So transformers raise the voltage for the journey and lower it again near your home.',
    steps: [
      { title: 'From the dam to the town', text: 'A power station sends 10 megawatts to a town, 50 kilometres away. That is enough for about twenty-five thousand homes. Here the line runs at 10,000 volts. Half of the energy never arrives.', view: 'line', set: { mode: 'line', kv: 10, km: 50 }, ease: 0, hold: 13, memos: [{ at: 'heat', title: 'Lost as heat', text: 'Red dots rise where the wires warm the air.' }] },
      { title: 'The current is to blame', text: 'At 10,000 volts nearly 600 amperes have to flow. Even good wires resist a little, and over 50 kilometres that adds up. The heat grows with the square of the current: twice the current, four times the loss.', view: 'sky', hold: 13, memos: [{ at: 'wire', title: 'Hot wire', text: 'It warms the birds and nobody else.' }] },
      { title: 'Swap current for voltage', text: 'Power is voltage times current. Raise the voltage forty times, and a fortieth of the current carries the same power. Now only about three kilowatts are lost, a few hundredths of a percent.', set: { kv: 400 }, hold: 13, memos: [{ at: 'wire', title: 'Cool wire', text: 'Only 14 amperes at 400,000 volts.' }] },
      { title: 'The machine that swaps', text: 'A transformer is two coils on one iron ring. The current in the left coil makes a magnetic field that keeps changing. The field runs through the iron and makes a voltage in the right coil. Twice the turns give twice the voltage.', view: 'core', set: { mode: 'trafo', n1: 20, n2: 40, kind: 'ac' }, ease: 0, hold: 15, memos: [{ at: 'core', title: 'Field in the iron', text: 'It changes its direction again and again.' }, { at: 'second', title: 'Twice the turns', text: '12 volts go in, 24 come out.' }] },
      { title: 'It needs a changing current', text: 'With a battery the field stands still, and the right coil gives nothing. This is a main reason why the grid uses alternating current, which runs to and fro 50 or 60 times a second.', view: 'trafo', set: { kind: 'dc' }, ease: 0, hold: 13, memos: [{ at: 'lampnote', title: 'Dark', text: 'A steady field makes no voltage.' }] },
      { title: 'Down again for your home', text: 'High voltage needs tall masts and long insulators, or it would jump to the ground. No socket could be safe with it. So the voltage is lowered in several steps. The last transformer often stands in your own street.', view: 'town', set: { mode: 'line', kv: 110 }, ease: 0, hold: 14, memos: [{ at: 'down', title: 'Lowered here', text: 'In the end 230 or 120 volts reach the socket.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 23.7: Transformers', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/23-7-transformers' },
      { title: 'University Physics Volume 2, section 15.6: Transformers', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/15-6-transformers' },
      { title: 'College Physics 2e, section 20.5: Alternating Current versus Direct Current', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/20-5-alternating-current-versus-direct-current' },
    ],
  },
];
