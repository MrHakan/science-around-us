export default {
  id: 'vision',
  title: 'How you see',
  field: 'biology',
  simple: [
    'At the back of your eye lies a thin carpet of light-sensitive cells. They turn light into nerve signals, and your brain makes a picture of them.',
    'Slim rods work in faint light but see no colour. Cones need more light and come in three kinds, one each for long, middle and short waves.',
    'A colour is what your brain makes of three numbers. That is why a screen can show you millions of colours with red, green and blue dots.',
  ],
  sections: [
    {
      title: 'A carpet of cells that catch light',
      body: [
        '<p>Light enters your eye through the pupil, the black hole in the middle. The clear front of the eye and a lens behind the pupil bend it so that a small, sharp, upside-down picture falls on the back wall. That wall is covered by the <span class="term" data-def="The thin layer at the back of the eye that catches light and turns it into nerve signals.">retina</span>.</p>',
        '<p>About a hundred million cells there wait for light. When light hits one, a molecule inside it changes shape, and the cell changes its signal. Other cells in the retina compare their neighbours and pass on what matters: edges, movement, differences. The result travels to the brain along the optic nerve.</p>',
      ].join(''),
    },
    {
      title: 'Rods for the night, cones for the day',
      body: [
        '<p>Most of these cells are <span class="term" data-def="Slim light-sensing cells in the eye that work in very faint light but cannot tell colours apart.">rods</span>. They are so sensitive that a single packet of light is enough to stir one. But all rods are the same kind. A rod can only report “some light” or “no light”, so night vision is grey.</p>',
        '<p>The others are <span class="term" data-def="Light-sensing cells for bright light. Three kinds react to different colours, which makes colour vision possible.">cones</span>, about five million of them. They need much more light. They are packed most tightly in the middle of the retina, where you look directly, and the very centre has no rods at all. That is why a faint star can vanish when you look straight at it, and come back when you look just beside it.</p>',
        '<p>When you walk from the sun into a dark room, you first see almost nothing. The rods have been flooded with light and need time to rebuild their molecules. After ten minutes you see much better, and after about half an hour as well as you ever will.</p>',
      ].join(''),
    },
    {
      title: 'Three numbers make a colour',
      body: [
        '<p>One kind of cone reacts best to long waves, one to middle waves and one to short waves. A ripe lemon stirs the first two strongly and the third hardly at all. Your brain compares the three signals and calls the result yellow.</p>',
        '<p>So your eye does not measure light the way an instrument does. Two very different mixtures of light look exactly the same if they stir the three cones equally. Screens rely on this. A yellow lemon on your phone sends out no yellow light at all, only red and green.</p>',
        '<p>Some people, mostly men, have only two working kinds of cones, or one that is shifted. For them some reds and greens look alike. Many birds have four kinds and probably see differences that no human can.</p>',
      ].join(''),
    },
    {
      title: 'What you see is partly made up',
      body: [
        '<p>Every eye has a <span class="term" data-def="The place where the optic nerve leaves the eye. It holds no light-sensing cells, so nothing is seen there.">blind spot</span>, the place where the nerve leaves. You never notice it. The other eye helps out, your eyes keep moving, and the brain fills the hole with whatever surrounds it.</p>',
        '<p>Filling in is what the brain does all day. Sharp vision covers only a patch about as wide as your thumb at arm’s length. The rest is blurred, and your brain builds a complete scene from quick glances and good guesses.</p>',
      ].join(''),
    },
    {
      title: 'Inside a rod', deeper: true,
      body: [
        '<p>The light-catching molecule in rods is <strong>rhodopsin</strong>: a protein that holds a small molecule made from vitamin A, called <strong>retinal</strong>. A single packet of light flips retinal from a bent to a straight shape. That starts a chain of reactions which closes tiny channels in the wall of the cell, and the cell sends less of its signal substance. In the eye, light switches a signal down, not up.</p>',
        '<p>Cones use the same trick with slightly different proteins. Their sensitivities peak near 420, 530 and 560 nanometres for the short, middle and long kinds. The last two overlap strongly, because their genes are near-copies of each other.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1802 Thomas Young guessed that the eye holds only a few kinds of colour sensors, perhaps three. In the 1850s James Clerk Maxwell mixed light of three colours and showed that this is enough to match nearly every other. The three kinds of cones themselves were measured only in the 1960s.</p>',
        '<p>In 1942 Selig Hecht, Simon Shlaer and Maurice Pirenne sat people in the dark and showed them the faintest flashes they could see. About five to fourteen packets of light were enough, spread over some 500 rods. So a single rod must react to a single packet.</p>',
        '<p>The blind spot was described by Edme Mariotte in the 1660s. He first saw the place where the nerve leaves the eye and then asked what a person sees there.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Day and night” shows a flat patch with about 270 cells. Light falls on them from above here. In a real eye it first passes through thin layers of nerve cells. How fast eyes get used to the dark follows a typical curve, and the picture you see is an estimate. By the light of a full moon, people in a test could still pick out reds, which the lab does not show.</p>',
        '<p>“Screen colours” uses the standard curves of an average eye from 1931. Your own eyes differ a little. The colours of the lamp can only be shown as well as your own screen allows, and it cannot make the purest ones.</p>',
        '<p>In “Blind spot” all angles are right, but the eye is drawn far too large next to the card.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'In moonlight a red coat looks black, while blue flowers seem oddly bright.',
    'Astronomers and sailors use dim red lamps at night, because red light hardly disturbs the rods.',
    'Put a drop of water on a phone screen that shows white. The drop works as a magnifier, and you can see the red, green and blue dots.',
    'After you stare at a red patch for half a minute, a white wall shows a blue-green ghost, because the tired cones answer weakly.',
  ],
  misconception: {
    wrong: 'Yellow on a screen is yellow light.',
    right: 'A screen sends only red, green and blue light. Red and green together stir your cones just as yellow light does, so you see yellow.',
  },
  relation: {
    formula: 'colour = (L, M, S)',
    meaning: 'What you see as a colour depends only on three numbers: how strongly the light stirs the long-, middle- and short-wave cones. Any two lights with the same three numbers look the same.',
  },
  tryThis: [
    'Drag “Light” from “sunny day” down to “full moon”. The colours fade, and the red tomato turns darkest of all.',
    'Press “Switch off the light”. At first you see almost nothing. Within about twenty minutes of model time the rods take over.',
    'Choose “Screen colours” and press “Match the lamp”. The magnified pixels show red and green, yet from afar the screen is nearly as yellow as the lamp.',
    'Set “Colour of the lamp” to 500 nm and match again. The screen gets close but stays paler than the pure blue-green.',
    'Choose “Blind spot” and drag “Distance to the card” from 50 to 29 cm. The red dot vanishes, and comes back when you get closer than 25 cm.',
  ],
  predict: {
    question: 'A card with a dot is moved slowly towards one eye that keeps looking at a cross. What happens to the dot?',
    options: ['It is visible all the way', 'It vanishes and stays gone', 'It vanishes and then comes back'],
    answer: 2,
    check: 'Choose “Blind spot” and drag “Distance to the card” slowly from 60 cm down to 15 cm.',
    explain: 'As the card comes closer, the picture of the dot wanders across the retina. Between about 34 and 25 centimetres it falls on the place where the nerve leaves, and nothing there can see it.',
  },
  quiz: [
    {
      q: 'Why does the world look almost grey in moonlight?',
      options: ['Moonlight contains no colours', 'Almost only the rods work, and they are all of one kind', 'The pupil lets only grey light through'],
      answer: 1,
      why: 'Moonlight is reflected sunlight and holds all colours. But it is almost too weak for the cones. The rods that still work can only tell light from dark.',
    },
    {
      q: 'A banana on a screen looks yellow. What light does the screen send?',
      options: ['Yellow light', 'White light through a yellow filter', 'Red light and green light'],
      answer: 2,
      why: 'Each pixel has a red, a green and a blue part. Red and green together stir your cones in the same way as yellow light.',
    },
    {
      q: 'Why do you not notice your blind spot?',
      options: ['Your brain fills the gap with what is around it', 'It is too small to matter', 'It exists only in people with poor eyesight'],
      answer: 0,
      why: 'The gap is about ten full moons wide, so it is not small. The other eye, constant eye movements and the filling-in by the brain hide it.',
    },
  ],
  sources: [
    { title: 'Evolution of the vertebrate eye: opsins, photoreceptors, retina and eye cup (T. D. Lamb, S. P. Collin, E. N. Pugh, 2007)', url: 'https://doi.org/10.1038/nrn2283' },
    { title: 'Organization of the Human Trichromatic Cone Mosaic (H. Hofer et al., 2005)', url: 'https://doi.org/10.1523/JNEUROSCI.2414-05.2005' },
    { title: 'Energy, Quanta, and Vision (S. Hecht, S. Shlaer, M. H. Pirenne, 1942)', url: 'https://doi.org/10.1085/jgp.25.6.819' },
    { title: 'The color of night: Surface color perception under dim illuminations', by: 'J. Pokorny et al.', year: 2006, url: 'https://doi.org/10.1017/S0952523806233492' },
    { title: 'OpenStax Biology 2e, section 36.5: Vision', url: 'https://openstax.org/books/biology-2e/pages/36-5-vision' },
  ],
};
