export default {
  id: 'optics',
  title: 'Mirrors, lenses and seeing',
  field: 'physics',
  simple: [
    'We see objects because light from them, or bounced off them, enters our eyes.',
    'Light bounces off mirrors at the same angle it arrives, and bends when it enters water or glass.',
    'Curved lenses use that bending to focus light: soft, living ones in your eyes, and glass or plastic ones in spectacles, cameras and magnifying glasses.',
  ],
  sections: [
    {
      title: 'How light reaches your eyes',
      body: [
        '<p>Look at a book lying on a table. You can see the page only because light from a lamp or window hits the paper, bounces off, and enters your eyes. In a pitch-black room, the book is still there, but no light reaches you.</p>',
        '<p>A rough page scatters light in every direction, so you can read it from any seat. A smooth mirror bounces light neatly in one direction, a process called <span class="term" data-def="The bouncing of light off a surface so the outgoing angle matches the incoming angle.">reflection</span>. The angle going out always equals the angle coming in.</p>',
      ].join(''),
    },
    {
      title: 'Why a straw looks bent in water',
      body: [
        '<p>Place a straw in a clear glass of water and it looks snapped at the waterline. A swimming pool also looks shallower than it really is. Both tricks happen because light slows down when it enters water or glass.</p>',
        '<p>When a light ray meets a new material at an angle, one side of the wave slows first and the ray turns. This bending is called <span class="term" data-def="The bending of light as it passes from one transparent material into another at a different speed.">refraction</span>. Water slows light down by a factor of about 1.33, and ordinary glass by about 1.5.</p>',
        '<p>Now reverse the path: send light from glass or water back toward air. When the ray meets the surface more slanted than a cutoff called the <span class="term" data-def="The largest angle, measured from the perpendicular line, at which light can still leave glass or water into air. Beyond it, all the light bounces back inside.">critical angle</span> — about 42 degrees for glass and about 49 degrees for water — no light escapes at all. Every bit reflects back inside, which is how glass optical fibres guide internet signals. With amplifiers along the way, the signals cross whole oceans.</p>',
      ].join(''),
    },
    {
      title: 'Lenses and how your eye focuses',
      body: [
        '<p>A curved piece of glass bends each incoming ray by a slightly different amount. A <span class="term" data-def="A lens thicker in the middle that bends parallel light rays inward to meet at a point.">converging lens</span> is thicker in the middle and pulls parallel rays together at a spot called the <span class="term" data-def="The point where parallel light rays meet after passing through a converging lens.">focus</span>.</p>',
        '<p>Hold a converging lens far from an object and it throws a real, upside-down picture onto a screen, just like a camera. Bring it closer than its focal distance and it acts as a magnifying glass, forming an upright, enlarged image.</p>',
        '<p>Your eye works the same way. Its clear front window, the cornea, does about two-thirds of the bending. A flexible inner lens fine-tunes the focus onto the retina at the back. If the focus lands slightly in front of the retina, distant things blur and a thinner-middle diverging lens fixes it; if it lands behind, a converging lens helps.</p>',
      ].join(''),
    },
    {
      title: 'How raindrops paint a rainbow',
      body: [
        '<p>Stand with the Sun behind you during a passing shower and a rainbow can appear. Each falling raindrop acts like a tiny glass bead. Sunlight enters the drop and bends, reflects off the back wall, and bends again as it leaves.</p>',
        '<p>Different colours slow down by slightly different amounts in water, so red bends a little less than violet. That spreading of colours is called <span class="term" data-def="The splitting of white light into separate colours because each colour bends by a slightly different amount.">dispersion</span>. The bright arc comes out at about 42 degrees from the point directly opposite the Sun.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Ancient scholars already knew that a mirror reflects light at equal angles, and noticed that light bends when crossing from air into water. Measuring the exact rule linking the two angles took centuries of careful tables with narrow beams of light.</p>',
        '<p>The clean sine rule for refraction explained not only bent straws and shallow pools, but also the exact shape lenses needed for telescopes and microscopes. Shining sunlight through a glass prism showed that white light is a mix of colours that bend by slightly different amounts, which explained why a rainbow splits into bands of colour. The 42-degree size of the arc itself had already been worked out from the sine rule and one reflection inside each raindrop.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Straw” looks down through the flat water surface. Look through the side of a round glass instead and the curved wall acts as a lens too, so the wet part of the straw also seems thicker. The blue straw is drawn straight above the real one; for a strongly slanted view the exact place is a little different for each eye.</p>',
        '<p>“Raindrop” treats the drop as a perfect ball and light as thin rays. It draws the gap between the colours three times too wide, though the angles in the numbers are the real ones. Large falling drops are slightly flattened, and light waves add extra faint arcs that rays cannot explain. In “Rainbow” the drops are drawn far too big.</p>',
        '<p>In “Bending”, light has one colour and glass swallows none of it. “Lens” uses a perfect thin lens. Real lenses blur a little at the edges and bend blue slightly more than red.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A straw in a glass of water looks broken at the surface because light bends as it leaves the water.',
    'A swimming pool looks shallower than it really is, so always check the depth before jumping in.',
    'Fibre-optic internet cables bounce laser light along hair-thin glass threads using total internal reflection.',
    'Glasses and contact lenses add a gentle extra bend so the eye focuses sharply on the retina.',
  ],
  misconception: {
    wrong: 'A flat mirror swaps left and right.',
    right: 'A mirror swaps front and back. Raise your right hand and the reflection raises the hand on the right side too.',
  },
  relation: {
    formula: '<i>n</i><sub>1</sub> sin <i>θ</i><sub>1</sub> = <i>n</i><sub>2</sub> sin <i>θ</i><sub>2</sub>',
    meaning: 'Snell’s law links the incoming angle θ₁ in material n₁ to the bent angle θ₂ in material n₂, both measured from the perpendicular line.',
  },
  tryThis: [
    'Under “In the glass”, go from “Nothing” to “Water” to “Cooking oil”. The blue straw, the one you see, rises higher each time.',
    'Choose “Bending”, then “Glass → air”, and pull “Slant of the beam” past 42°. The beam below disappears: all the light is reflected.',
    'Choose “Raindrop” and slide “Where the light hits the drop”. The angle grows to about 42° and then shrinks again. Then switch on “Many rays”.',
    'Choose “Rainbow” and raise the Sun. The bow sinks, and past 42° it lies below the horizon. Only nearby drops in front of the ground still show a piece of it, as in the spray of a garden hose.',
    'Choose “Lens” and bring the candle closer than 20 cm. The upside-down image disappears, and a large upright one shows up behind the candle.',
  ],
  predict: {
    question: 'A ray of light travels from glass into air. You tilt it more and more slanted, past 42°. What happens to the light?',
    options: [
      'Some always escapes, bent a little more',
      'All of it reflects back into the glass',
      'It passes straight out without bending',
    ],
    answer: 1,
    check: 'Choose “Bending”, then “Glass → air”, and pull “Slant of the beam” past 42°.',
    explain: 'Past the critical angle of about 42°, no light leaves the glass. The readout says “does not leave”: every bit is reflected back inside, as in optical fibres.',
  },
  quiz: [
    {
      q: 'You switch off the only lamp in a windowless room and can no longer see the book on the table. Why?',
      options: [
        'No light bounces off the book into your eyes',
        'Your eyes send out less light in the dark',
        'The book soaks up the light it was holding',
      ],
      answer: 0,
      why: 'You see a thing only when light from it, or bounced off it, enters your eyes. With the lamp off, nothing bounces off the page, so nothing reaches you.',
    },
    {
      q: 'From the edge of a swimming pool, the water looks about 1 metre deep. It is deeper. Why does it look shallower?',
      options: [
        'The water magnifies the tiles on the bottom',
        'Light from the bottom bends as it leaves the water',
        'Ripples on the surface squash the view',
      ],
      answer: 1,
      why: 'Light from the pool floor bends at the surface as it passes into air. Your eyes trace it back along a straight line, so the floor seems higher than it really is.',
    },
    {
      q: 'Your friend reads a phone screen easily, but distant road signs look blurry. Which kind of glasses lens helps?',
      options: [
        'A lens thicker in the middle',
        'A flat tinted lens that cuts glare',
        'A lens thinner in the middle',
      ],
      answer: 2,
      why: 'Distant things blur when the eye focuses light slightly in front of the retina. A diverging lens, thinner in the middle, spreads the light a little so the focus lands on the retina.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 3, ch. 1 — The Nature of Light', url: 'https://openstax.org/books/university-physics-volume-3/pages/1-introduction' },
    { title: 'OpenStax University Physics Vol. 3, ch. 2 — Geometric Optics and Image Formation', url: 'https://openstax.org/books/university-physics-volume-3/pages/2-introduction' },
    { title: 'National Eye Institute — How the Eyes Work', url: 'https://www.nei.nih.gov/learn-about-eye-health/healthy-vision/how-eyes-work' },
  ],
};
