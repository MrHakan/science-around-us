export default [
  {
    slug: 'why-does-rubbing-a-bump-help',
    q: 'Why does rubbing a bump make it hurt less?',
    path: ['pain', 'neurons', 'skin'],
    answer: 'On its way to the brain, the pain signal has to pass a cell in the spinal cord. Rubbing wakes up the nerve fibres for touch. In the spinal cord they switch on a second cell that holds back the first. Fewer pain signals get through, so it hurts less, although the bump is just the same.',
    steps: [
      { title: 'Ouch!', text: 'You have bumped your knee. Bruised cells spill chemicals, and bare nerve endings in the skin raise the alarm. Red signals run along a thin fibre. This scene is ten times slower than life.', view: 'knee', set: { mode: 'rub', knock: 8, rub: 0, gate: true }, act: 'bump', hold: 11, memos: [{ at: 'bruise', title: 'The bump', text: 'The alarm starts here.' }] },
      { title: 'Not straight to the brain', text: 'The fibre ends in the spinal cord, the thick bundle of nerves in your back. Here is a slice of it, much enlarged. A relay cell adds up the pain signals and sends its own signals on to the brain.', view: 'home', hold: 12, memos: [{ at: 'relay', title: 'Relay cell', text: 'Without it, the brain would not hear about the knee.' }, { at: 'up', title: 'The brain', text: 'Only here does the alarm become a feeling.' }] },
      { title: 'Now rub', text: 'The hand rubs the skin around the bump. That excites other nerve fibres, the thick ones for touch. Their green signals are also bound for the spinal cord, and on a faster line.', view: 'knee', set: { rub: 80 }, ease: 2, hold: 11, memos: [{ at: 'rubbing', title: 'Rubbing', text: 'Pressing or a cold cloth can help as well.' }] },
      { title: 'Touch closes the gate', text: 'In the spinal cord, touch wakes up a small cell, drawn in blue. It holds the relay cell back. As many pain signals arrive as before, but only about half as many leave for the brain.', view: 'gate', hold: 14, memos: [{ at: 'gatecell', title: 'Gate cell', text: 'Its signal means: hold back.' }, { at: 'relay', title: 'Relay cell', text: 'It fires less often now.' }] },
      { title: 'Test it: take the gate cell away', text: 'Now the blue cell is switched off and drawn in grey. The hand still rubs, and touch signals still arrive. But nothing holds the relay cell back, and it hurts as much as at the start. So it is not the hand that heals.', view: 'home', set: { gate: false }, hold: 13, memos: [{ at: 'relay', title: 'No brake', text: 'As many signals as without rubbing.' }] },
      { title: 'More than one gate', text: 'The idea of a gate dates from 1965, and the real wiring is more complicated. The brain also helps: comfort from someone you trust can ease pain too. Bad pain, or a knee you cannot bend, needs a doctor.', view: 'brain', set: { gate: true, rub: 100 }, hold: 13, memos: [{ at: 'up', title: 'The last word', text: 'The brain can turn pain up or down.' }] },
    ],
    sources: [
      { title: 'Pain relief by touch: a quantitative approach', by: 'F. Mancini et al.', year: 2014, url: 'https://doi.org/10.1016/j.pain.2013.12.024' },
      { title: 'Presynaptic Inhibition of Pain and Touch in the Spinal Cord: From Receptors to Circuits', by: 'A. Comitato, R. Bardoni', year: 2021, url: 'https://doi.org/10.3390/ijms22010414' },
      { title: 'The social buffering of pain by affective touch: a laser-evoked potential study in romantic couples', by: 'M. von Mohr et al.', year: 2018, url: 'https://doi.org/10.1093/scan/nsy085' },
    ],
  },
  {
    slug: 'why-does-the-same-water-feel-warm-and-cold',
    q: 'Why can the same water feel warm to one hand and cold to the other?',
    path: ['pain', 'heat', 'skin'],
    answer: 'Your skin is a poor thermometer. Its nerves report above all how its temperature changes, and after some minutes they get used to a new one. A hand that comes from cold water is warmed by a lukewarm bowl, so it feels warm. A hand from warm water is cooled by the same bowl and feels cold.',
    steps: [
      { title: 'Two hands, two bowls', text: 'The left hand goes into cold tap water, at 18 degrees. The right hand goes into water at 40 degrees. The left one feels very cold, the right one warm. The clock runs thirty times faster than life.', view: 'bowls', set: { mode: 'bowls', place: 'apart', mid: 32 }, act: 'soak', hold: 9, memos: [{ at: 'coldbowl', title: 'Cold water', text: 'It draws heat out of the skin.' }, { at: 'warmbowl', title: 'Bath water', text: 'It puts heat into the skin.' }] },
      { title: 'Two kinds of messengers', text: 'The skin has separate nerve fibres for cool and for warm. Blue dots are signals from the first kind, red dots from the second. In the cold hand the cool fibres are busy, in the warm hand the warm ones.', view: 'bowls', hold: 11, memos: [{ at: 'left', title: 'Busy with cold', text: 'More signals a second mean a stronger feeling.' }] },
      { title: 'You get used to it', text: 'Many minutes have passed, and the water is still at 18 and 40 degrees. But the warm hand hardly notices the warmth any more. The cold hand feels less cold than at first. The nerves have shifted their starting point.', view: 'bowls', hold: 13, memos: [{ at: 'right', title: 'Hardly warm any more', text: 'Hot bath water, too, stops feeling hot after a while.' }] },
      { title: 'Both hands into one bowl', text: 'Now both hands go into the bowl in the middle, at 32 degrees. It is one and the same water. The left hand, coming from the cold, feels warm. The right hand feels cold.', view: 'middle', set: { place: 'middle' }, hold: 5, memos: [{ at: 'bowl', title: '32 degrees', text: 'About as warm as your skin in a room.' }] },
      { title: 'It is the change that counts', text: 'The left hand is being warmed up, the right one cooled down. That is what the nerves report. They do not send degrees to the brain. They send: warmer than a moment ago, or colder.', view: 'middle', speed: 0.5, hold: 9, memos: [{ at: 'left', title: 'Getting warmer', text: 'Now the red signals come from this hand.' }] },
      { title: 'Why this is useful', text: 'For the body, a sudden change is news and a steady state is not. But never trust your hand with a baby’s bath: use a thermometer. And water that feels only warm to cold fingers can be hot enough to hurt.', view: 'bowls', hold: 13, memos: [{ at: 'bowl', title: 'Not a thermometer', text: 'After some minutes both hands agree again, more or less.' }] },
    ],
    sources: [
      { title: 'Thermal touch', by: 'L. Jones, Scholarpedia', year: 2009, url: 'https://doi.org/10.4249/scholarpedia.7955' },
      { title: 'The Sensory Coding of Warm Perception', by: 'R. Paricio-Montesinos et al.', year: 2020, url: 'https://doi.org/10.1016/j.neuron.2020.02.035' },
    ],
  },
  {
    slug: 'why-does-a-warm-shower-hurt-on-sunburn',
    q: 'Why does a warm shower hurt on sunburnt skin?',
    path: ['pain', 'skin', 'photons'],
    answer: 'Nerve endings in the skin carry tiny channels that open in heat and set off pain, normally at about 44 degrees. Sunburnt skin makes messengers that turn this alarm up. Now it goes off some degrees earlier. Water at 41 degrees feels pleasant on healthy skin and burns on the red part.',
    steps: [
      { title: 'A shower after the beach', text: 'The shirt has covered the upper arm. The rest got too much sun yesterday and is red and sore. The water has 41 degrees, a warm shower. On the pale part it is pleasant, on the red part it hurts.', view: 'arm', set: { mode: 'burn', water: 41, dose: 2, pill: false }, hold: 12, memos: [{ at: 'pale', title: 'Healthy', text: 'Protected by the shirt.' }, { at: 'red', title: 'Sunburnt', text: 'Same water, but it stings.' }] },
      { title: 'The heat alarm in healthy skin', text: 'Through the magnifying glass you see the skin of one nerve ending, first without a sunburn. The green gates are proteins that open in heat. At 41 degrees nearly all of them are shut. Healthy skin starts to hurt at about 44.', view: 'ending', set: { dose: 0 }, ease: 0, hold: 13, memos: [{ at: 'channel', title: 'Shut', text: 'No charged atoms get through, and the nerve is silent.' }] },
      { title: 'It opens when it gets hot', text: 'We make the water hotter, up to 46 degrees. One gate after another opens. Charged atoms, drawn in orange, rush into the nerve, and it fires. That is a sensible alarm: a little more heat would harm the skin.', view: 'ending', set: { water: 46 }, ease: 4, hold: 12, memos: [{ at: 'channel', title: 'Open', text: 'The same channel answers to chilli.' }] },
      { title: 'Sunburn turns the alarm up', text: 'Back to 41 degrees, now with the sunburn. The damaged skin makes messengers called prostaglandins. They change the channels, so that these open several degrees earlier. Warm water is now enough to set off the alarm.', view: 'burn', set: { water: 41, dose: 2 }, ease: 0, hold: 14, memos: [{ at: 'red', title: 'Touchy skin', text: 'Pain begins at about 40 to 41 degrees here.' }] },
      { title: 'Cooler water, no pain', text: 'Turn the water down to 32 degrees and the gates close. The burn is still there, but nothing sets off the alarm. Cool water and shade do sore skin good. Ice on the skin would be too harsh.', view: 'burn', set: { water: 32 }, ease: 3, hold: 11, memos: [{ at: 'drops', title: 'Lukewarm', text: 'Below the new pain limit.' }] },
      { title: 'What a painkiller does here', text: 'Some painkillers, ibuprofen for one, stop the body from making prostaglandins. Here we let it undo half of the change, and 41 degrees no longer hurts. The skin is still damaged, though: it needs days to heal, and no more sun.', view: 'burn', set: { water: 41, pill: true }, ease: 2, hold: 14, memos: [{ at: 'channel', title: 'Calmer again', text: 'Fewer messengers, fewer open gates.' }] },
    ],
    sources: [
      { title: 'The ultraviolet B inflammation model: Postinflammatory hyperpigmentation and validation of a reduced UVB exposure paradigm for inducing hyperalgesia in healthy subjects', by: 'P. S. Siebenga et al.', year: 2019, url: 'https://doi.org/10.1002/ejp.1353' },
      { title: 'Sensitization of TRPV1 by EP1 and IP reveals peripheral nociceptive mechanism of prostaglandins', by: 'T. Moriyama et al.', year: 2005, url: 'https://doi.org/10.1186/1744-8069-1-3' },
      { title: 'Ultraviolet Radiation on the Skin: A Painful Experience?', by: 'D. M. Lopes, S. B. McMahon', year: 2016, url: 'https://doi.org/10.1111/cns.12444' },
      { title: 'Sunburn', by: 'NHS', year: 2025, url: 'https://www.nhs.uk/conditions/sunburn/' },
    ],
  },
];
