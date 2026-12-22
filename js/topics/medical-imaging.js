export default {
  id: 'medical-imaging',
  title: 'Seeing inside the body',
  field: 'physics',
  simple: [
    'Doctors can look inside you without a cut. They send something in that you cannot feel, and measure what comes out.',
    'X-rays make shadows of bones, a scanner turns many shadows into a slice, and sound makes echoes.',
    'An MRI uses a magnet and radio waves. It shows soft parts such as the brain best of all.',
  ],
  sections: [
    {
      title: 'Shadows of the bones',
      body: [
        '<p>Hold your hand in front of a torch, and it throws a shadow. With <span class="term" data-def="Light of very high energy. It passes through flesh and is partly stopped by bone and metal.">X-rays</span> it is much the same, except that these rays go through flesh. Bones stop more of them, because bones contain calcium. On the detector behind the hand, fewer rays arrive where a bone was in the way.</p>',
        '<p>How many rays get through depends on the thickness and on the material. Each centimetre takes out the same share of what is left. This is called <span class="term" data-def="The weakening of rays as they pass through matter.">attenuation</span>. Two centimetres do not stop twice as many rays as one, but a little less than that.</p>',
        '<p>Swallowed rays can harm cells. So doctors use as few as they can, and only if the picture helps.</p>',
      ].join(''),
    },
    {
      title: 'A slice made of many shadows',
      body: [
        '<p>In a normal X-ray picture everything lies on top of everything else. A <span class="term" data-def="Computed tomography: many X-ray shadows from all sides, from which a computer works out a slice through the body.">CT scan</span> solves this. The tube turns around the body and takes hundreds of shadows from different sides. Each shadow alone says little. But a computer can spread them back across the body and add them up. Where all of them agree that something is dense, there is a bone.</p>',
      ].join(''),
    },
    {
      title: 'Magnets inside you',
      body: [
        '<p>Your body is mostly water, and every water molecule has two hydrogen atoms. Their nuclei behave like tiny magnets. In the strong field of an <span class="term" data-def="Magnetic resonance imaging: pictures made with a strong magnet and radio waves.">MRI</span> machine a few of them line up. A radio wave with the right rhythm tips them over. As they turn, they send a faint radio signal back.</p>',
        '<p>The signal fades, and in dense tissue it fades faster than in fluid. By choosing when to listen, doctors decide what will be bright in the picture. No harmful rays are involved. But the magnet is never off: scissors or keys would fly into it.</p>',
      ].join(''),
    },
    {
      title: 'Echoes from the inside',
      body: [
        '<p>A bat finds its way by shouting and listening. <span class="term" data-def="Sound that is too high for human ears.">Ultrasound</span> works in the same way. A probe on the skin sends clicks into the body. Wherever two tissues meet, a part of the sound comes back. The later it arrives, the deeper the border lies.</p>',
        '<p>This is cheap, quick and without rays, so it is the method for looking at a child before birth. It fails where there is air or thick bone, because hardly any sound gets past them. High sound shows fine detail near the skin, low sound reaches deeper.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>On 8 November 1895 Wilhelm Conrad Röntgen noticed a glow on a screen that should have been dark. Six weeks later he took a picture of his wife’s hand, with the ring on her finger. “I have seen my death”, she is said to have said. Within months, doctors all over the world used X-rays. The harm they can do was understood only later, and many of the first users fell ill.</p>',
        '<p>Allan Cormack worked out the mathematics of CT in the 1960s. Godfrey Hounsfield built the first scanner without knowing of this work. In 1971 it found a tumour in a patient’s brain. The first ultrasound pictures of unborn children were made in Glasgow in 1958, with a machine for finding cracks in ships’ metal. Paul Lauterbur and Peter Mansfield made magnetic resonance into a camera in the 1970s.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“X-ray” follows each ray through bone models made from real people and applies measured absorption values. Real bone is hard outside and spongy inside; the lab uses one average. Scattered rays, which make real pictures foggy, are missing, and all rays have the same energy.</p>',
        '<p>“CT scanner” uses parallel rays and a chest built from ovals. “MRI” shows sixty nuclei, all lined up; in reality only a few in a million more point along the field than against it. The rhythm is slowed down about a hundred million times. The greys of the brain follow the real formula with typical values.</p>',
        '<p>“Ultrasound” computes the echoes from a flat cut through the model. Real sound also spreads sideways, bounces several times and is scattered by fine structures, which gives the well-known grain.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'At the airport, X-rays look into your suitcase. Metal and dense things show in other colours than clothes.',
    'The walls of an X-ray room hold a thin layer of lead, because lead stops the rays even better than bone does.',
    'Fishing boats find fish with the same trick as ultrasound: clicks and echoes.',
    'The loud knocking in an MRI comes from extra coils that are switched on and off and shake in the strong field.',
  ],
  misconception: {
    wrong: 'An MRI scan exposes you to radiation, as an X-ray does.',
    right: 'MRI uses a magnet and radio waves. They are far too weak to damage molecules. X-ray and CT use rays that can, so their dose is kept small.',
  },
  relation: {
    formula: '<i>I</i> = <i>I</i><sub>0</sub> · e<sup>−<i>µx</i></sup>',
    meaning: 'The law of Beer and Lambert. I₀ rays go in, I come out behind a thickness x. µ tells how strongly the material absorbs: at 60 keV about 0.22 per centimetre for flesh and 0.6 for solid bone.',
  },
  tryThis: [
    'Press “Take the X-ray” and compare knee, chest and hand. The gold ring stops nearly everything.',
    'Drag “Energy of the rays” from 20 to 150. The bones fade, because high-energy rays pass through them as well.',
    'In “CT scanner”, set “Pictures from different sides” to 8 and press “Start the CT”. Stripes cover the slice. With 120 they are gone.',
    'In “MRI”, move “Wait before listening” from 10 to 200 ms. The fluid in the middle of the brain becomes the brightest part.',
    'In “Ultrasound”, switch “Gel on the skin” off. The screen goes dark at once.',
  ],
  predict: {
    question: 'You raise the energy of the X-rays, so that more of them pass through the body. What happens to the picture of the bones?',
    options: ['The bones stand out more clearly', 'The bones stand out less', 'Nothing changes, bone stays bone'],
    answer: 1,
    check: 'Slide “Energy of the rays” from 60 to 150 and compare bone and flesh.',
    explain: 'Rays of high energy pass through bone almost as easily as through flesh. The difference between the two is what makes the picture, so it gets flatter.',
  },
  quiz: [
    {
      q: 'Why are bones bright in an X-ray picture?',
      options: ['Bones glow when rays hit them', 'Fewer rays arrive behind them', 'Rays bounce off them like light off a mirror'],
      answer: 1,
      why: 'The picture shows how many rays are missing. Calcium in bone catches more of them, and the few that arrive are drawn as bright.',
    },
    {
      q: 'Before an ultrasound scan, gel is spread on the skin. What is it for?',
      options: ['It lets the sound into the body without an air gap', 'It cools the hot probe', 'It makes the skin see-through'],
      answer: 0,
      why: 'Sound bounces off a layer of air almost completely. Gel carries sound about as well as the body does, so the clicks can enter.',
    },
    {
      q: 'You must take off your belt, watch and keys before an MRI. Why?',
      options: ['They would block the radio waves of your phone', 'They would light up in the dark tube', 'The strong magnet would pull on them'],
      answer: 2,
      why: 'The field is tens of thousands of times stronger than the Earth’s. It can tear iron objects out of your pocket and turn them into bullets.',
    },
  ],
  sources: [
    { title: 'College Physics 2e, section 30.4: X Rays: Atomic Origins and Applications', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/30-4-x-rays-atomic-origins-and-applications' },
    { title: 'How CT happened: the early development of medical computed tomography', by: 'R. A. Schulz, J. A. Stein, N. J. Pelc', year: 2021, url: 'https://doi.org/10.1117/1.JMI.8.5.052110' },
    { title: 'Magnetic Resonance Imaging: Principles and Techniques: Lessons for Clinicians', by: 'V. P. B. Grover et al.', year: 2015, url: 'https://doi.org/10.1016/j.jceh.2015.08.001' },
    { title: 'Obstetric ultrasound: where are we and where are we going?', by: 'J. S. Abramowicz', year: 2020, url: 'https://doi.org/10.14366/usg.20088' },
  ],
};
