export default {
  id: 'sound',
  title: 'Sound and hearing',
  field: 'physics',
  simple: [
    'Sound is a moving pattern of squeezed and stretched air made by something vibrating.',
    'Faster vibrations make higher notes, and stronger pushes make louder sounds.',
    'Your ears catch those tiny pressure changes and turn them into nerve signals for your brain.',
  ],
  sections: [
    {
      title: 'A push that travels through air',
      body: [
        '<p>Rest your fingers lightly on your throat while you hum. You can feel a rapid buzz. Every sound begins with a <span class="term" data-def="A quick back-and-forth movement around a resting position.">vibration</span> like that.</p>',
        '<p>When a loudspeaker cone moves forward, it squashes the air right in front of it. When it pulls back, that air stretches out. Those squashed and stretched patches push on the air beside them, passing the pattern across the room.</p>',
        '<p>The air itself does not travel from the speaker to your ear. Each small portion of air only sways back and forth by a tiny distance. A wave whose particles move along the same line the wave travels is called a <span class="term" data-def="A wave in which particles wobble back and forth along the same line the wave travels.">longitudinal wave</span>.</p>',
      ].join(''),
    },
    {
      title: 'Pitch and loudness',
      body: [
        '<p>A whistle sounds sharp while a drum sounds deep. That difference is <span class="term" data-def="How high or low a sound seems, set by how many vibrations happen each second.">pitch</span>. It depends on <span class="term" data-def="The number of complete vibrations passing a point every second, measured in hertz.">frequency</span>, the number of vibrations per second, measured in hertz.</p>',
        '<p>Young human ears hear from about 20 hertz up to about 20 000 hertz. The upper limit slowly drops with age. Higher notes pack more squeezed bands into each metre, so their <span class="term" data-def="The distance from one squeezed peak of a wave to the next.">wavelength</span> is shorter.</p>',
        '<p>Loudness depends on how hard the air is pushed and pulled. We measure it on the <span class="term" data-def="A unit for sound level where every ten-unit step means ten times more sound intensity.">decibel</span> scale. Every jump of 10 decibels carries ten times the sound intensity and sounds roughly twice as loud.</p>',
        '<p>A quiet whisper is about 20 to 30 decibels and normal talk is about 60 decibels. A motorbike can reach 85 decibels and more, where long exposure can harm your hearing. A rock concert can reach about 110 decibels.</p>',
      ].join(''),
    },
    {
      title: 'Speed, echoes and bending round corners',
      body: [
        '<p>Sound needs a material to travel through. In room-temperature air it moves at about 343 metres per second, roughly a kilometre every three seconds. That is why you can count seconds after a lightning flash and divide by three to estimate the storm distance in kilometres.</p>',
        '<p>Water is much harder to squash than air, so it passes the push along far faster: sound races at about 1 480 metres per second. In solid steel it reaches about 5 000 to 6 000 metres per second. In the empty vacuum of space, there is nothing to push, so sound cannot travel at all.</p>',
        '<p>Sound waves bounce off cliffs and seabeds to make echoes. Ships time an underwater ping and halve the round-trip distance to map the seafloor. Sound also bends easily round doorways because its wavelengths, from centimetres to metres, match the width of an opening.</p>',
      ].join(''),
    },
    {
      title: 'How your ear turns air into sound',
      body: [
        '<p>Your outer ear funnels pressure ripples down a short canal to the eardrum, a thin sheet of skin. The eardrum vibrates in step with the air.</p>',
        '<p>Behind it, three tiny bones pass those movements into a snail-shaped, fluid-filled tube called the <span class="term" data-def="A spiral, fluid-filled organ in the inner ear that turns vibrations into nerve signals.">cochlea</span>. Inside, thousands of microscopic hair cells sway as the fluid moves. Different places along the spiral respond to different pitches, firing electrical signals along a nerve straight to your brain.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>People tested whether sound needs air by placing a ringing bell inside a sealed glass jar and pumping the air out. As the air thinned, the sound faded to silence even though the hammer could still be seen striking the metal. Letting air back in brought the ringing straight back.</p>',
        '<p>Timing the gap between seeing a distant flash and hearing its bang over a measured distance gave the first reliable values for the speed of sound in air. Similar underwater tests across lakes showed that sound moves more than four times faster in water. Anatomists found the three tiny bones of the middle ear in the 1500s. Later, microscopes revealed the hair cells inside the inner ear, explaining how mechanical vibrations become nerve impulses.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>Air molecules also race about at hundreds of metres per second. The tiny wobble of a sound wave comes on top of that. The lab shows only the wobble, slows it down 400 times and makes it far bigger than it is. Around the speaker the wave keeps its strength, while real sound spreads out and gets weaker. In water and steel the same loudness would move the particles much less than drawn.</p>',
        '<p>The wave round the house is calculated on a flat map with waves of a single pitch. A real voice mixes many pitches, passes over the roof as well and echoes from other walls. In the head, the sizes of the bars for air and bone are rough values. They differ from person to person and from sound to sound. Two studies found the largest share of bone in the middle tones, between about 700 and 2,000 hertz, but they do not agree in every detail.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Counting three seconds between lightning and thunder tells you the strike was about one kilometre away.',
    'You can hear someone calling from another room because sound waves bend round open doorways.',
    'Pressing an ear against a metal railing lets you hear a distant tap before the sound arrives through the air.',
    'Ships measure ocean depth with echo sounders by timing how long a sound pulse takes to bounce off the seabed.',
  ],
  misconception: {
    wrong: 'In space you would hear a nearby explosion.',
    right: 'Sound needs a material such as air, water or rock to pass vibrations along. Empty space is completely silent.',
  },
  relation: {
    formula: '<i>v</i> = <i>f</i><i>λ</i>',
    meaning: 'Wave speed v (metres per second) equals frequency f (hertz) multiplied by wavelength λ (metres). Echo depth uses d = v t / 2.',
  },
  tryThis: [
    'In “Sound in air”, watch the red ball. It swings about its ring and stays there, while the dark bands of squeezed air move on.',
    'Drag “Pitch (frequency)” higher. The squeezed bands crowd together as the wavelength shrinks.',
    'Switch “Material” from Air to Water and Steel. The sound runs far faster and one wave becomes longer than the whole lab.',
    'In “Round the corner”, press “Clap once” and follow the ring. Then choose “Light” and find the shadow.',
    'In “Your own voice”, switch from “Yourself, talking” to “A recording” and see which bars in the chart shrink.',
  ],
  predict: {
    question: 'You raise the pitch from 340 Hz to 900 Hz. What happens to the squeezed bands on their way to the ear?',
    options: [
      'They race through the air faster',
      'They crowd closer together at the same speed',
      'They spread farther apart at the same speed',
    ],
    answer: 1,
    check: 'Choose “Sound in air”, drag “Pitch (frequency)” up to 900 Hz and read “Now” and “Wavelength”.',
    explain: 'The wavelength shrinks from about 1 m to about 0.38 m, but the wave speed stays 343 m/s. In air, high and low notes travel at the same speed; a higher pitch only packs the squeezed bands closer together.',
  },
  quiz: [
    {
      q: 'An astronaut floating in space watches a satellite break apart nearby. What does she hear through the empty space?',
      options: [
        'A loud bang, because it is so close',
        'A faint bang, because space air is thin',
        'Nothing, because no material carries the sound',
      ],
      answer: 2,
      why: 'Sound is a push passed from particle to particle. Empty space has almost nothing to push, so the vibrations cannot travel to her and she hears nothing.',
    },
    {
      q: 'Music plays from a loudspeaker across the room. What actually travels from the speaker to your ear?',
      options: [
        'Air blown out of the speaker',
        'A pattern of squeezes passed along the air',
        'Tiny sound particles fired from the cone',
      ],
      answer: 1,
      why: 'Each small portion of air only sways back and forth by a tiny distance. What travels is the pattern of squeezed and stretched air, passed from particle to particle until it reaches your eardrum.',
    },
    {
      q: 'You turn your music up from 60 decibels to 70 decibels. Roughly how does the sound change?',
      options: [
        'Ten times the intensity, and about twice as loud',
        'About a sixth more intense, and a little louder',
        'Ten times the intensity, and ten times as loud',
      ],
      answer: 0,
      why: 'Each 10-decibel step means ten times the sound intensity. Your ears do not follow that directly: the sound seems roughly twice as loud, not ten times.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 1, section 17.2: Speed of Sound', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/17-2-speed-of-sound' },
    { title: 'NIDCD — How Do We Hear?', url: 'https://www.nidcd.nih.gov/health/how-do-we-hear' },
    { title: 'NIDCD — Noise-Induced Hearing Loss', url: 'https://www.nidcd.nih.gov/health/noise-induced-hearing-loss' },
  ],
};
