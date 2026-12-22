export default [
  {
    slug: 'how-does-a-broken-bone-heal',
    q: 'How does a broken bone heal?',
    path: ['skeleton', 'cell-division', 'materials'],
    answer: 'It grows new bone across the gap. First a blood clot fills the break, then a thick lump of soft gristle bridges it. Cells turn the gristle into hard bone within months. In the end other cells trim the lump until the bone is a slim tube again. A cast only holds things still.',
    steps: [
      { title: 'The first hours: a clot', text: 'This is a shin bone, cut open so that you can look in. It has just snapped. Blood from torn vessels fills the gap and clots. The clot calls in cells that clear away the splinters. The bone cannot carry anything yet.', view: 'gap', set: { mode: 'heal', week: 0.8, still: true }, memos: [{ at: 'clot', title: 'Blood clot', text: 'A plug and a building site for the next days.' }] },
      { title: 'A bridge of gristle', text: 'After one to three weeks new cells have built a soft lump around the break. It is cartilage, like the tip of your nose. Fine blood vessels grow in from the sides and bring building material.', set: { week: 4 }, ease: 5, memos: [{ at: 'callus', title: 'Callus', text: 'Much wider than the bone. That makes up for being soft.' }, { at: 'builder', title: 'Blue: bone builders', text: 'Cells that lay down new tissue.' }] },
      { title: 'The lump turns to bone', text: 'Now calcium salts are built into the soft bridge and it hardens. Follow the green curve: after about four months the shin carries nearly as much as before. The lump is still rough and thick, and you can feel it under the skin.', set: { week: 17 }, ease: 8, hold: 14, memos: [{ at: 'callus', title: 'Hard now', text: 'New bone, laid down fast and without much order.' }] },
      { title: 'Trimmed back to shape', text: 'For a year or longer, two kinds of cells work together. Eaters dissolve bone where it does little, and builders add some where the load is high. The lump shrinks, and the hollow for the marrow opens again. A scar on skin stays; bone often heals without one.', set: { week: 45 }, ease: 8, hold: 14, memos: [{ at: 'eater', title: 'Violet: bone eaters', text: 'Large cells that dissolve bone. They work all your life.' }] },
      { title: 'Why it has to be held still', text: 'Here the break had no cast, and every step moves the ends. New vessels tear again and again. The bridge stays gristle and never hardens. The cast does not heal the bone. It keeps the building site quiet.', set: { still: false, week: 20 }, ease: 2, hold: 13, memos: [{ at: 'callus', title: 'Still soft', text: 'The dashed curve: hardly any strength after twenty weeks.' }] },
    ],
    sources: [
      { title: 'Anatomy and Physiology 2e, ch. 6.5: Fractures: Bone Repair', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/6-5-fractures-bone-repair' },
      { title: 'Fracture healing: mechanisms and interventions', by: 'T. A. Einhorn, L. C. Gerstenfeld', year: 2015, url: 'https://doi.org/10.1038/nrrheum.2014.164' },
      { title: 'Bone fracture healing in mechanobiological modeling: A review of principles and methods', by: 'M. S. Ghiasi et al.', year: 2017, url: 'https://doi.org/10.1016/j.bonr.2017.03.002' },
    ],
  },
  {
    slug: 'why-are-bones-light-and-strong',
    q: 'Why are bones so light and yet so strong?',
    path: ['skeleton', 'materials', 'scale'],
    answer: 'Bone puts its material only where the forces run. Long bones are tubes, and a tube bends far less than a solid rod of the same weight. At the ends a web of fine struts lines up with the load. Living cells rebuild all this for as long as you live.',
    steps: [
      { title: 'A light bone, a heavy load', text: 'On the left stands a real thigh bone. It weighs about as much as a can of beans, but with every step it carries two to three times the weight of your body. On the right is its upper end, sliced open.', view: 'inside', set: { mode: 'inside', load: 2.5, lean: 14, signs: false }, act: 'reset', memos: [{ at: 'head', title: 'The hip presses here', text: 'About 175 kilograms for a person of 70 kilograms who walks.' }] },
      { title: 'Mostly holes', text: 'Under a thin, dense shell there is no solid block. There is a web of struts, each about as thick as two hairs. More than three quarters of the space between them is filled with soft marrow.', view: 'struts', memos: [{ at: 'strut', title: 'Spongy bone', text: 'Light, stiff and good at spreading a knock.' }, { at: 'shell', title: 'Dense shell', text: 'Further down it carries nearly everything.' }] },
      { title: 'The struts follow the force', text: 'Blue struts are squeezed, red ones are pulled. The thick blue ones run straight from the ball of the hip to the inner wall. The model did not draw them that way. It let every strut grow where it was strained and shrink where it was not.', set: { signs: true }, hold: 13, memos: [{ at: 'strut', text: 'The same lines show up in X-ray pictures of the hip.' }] },
      { title: 'A tube beats a rod', text: 'Three beams of the same weight are loaded in the middle. The thin steel rod folds first, then the solid bone breaks, and the bone tube holds. In bending, only the outer layers are strained, so that is where the material should be.', view: 'bend', set: { mode: 'bend', force: 250, hole: 50 }, ease: 7, hold: 15, memos: [{ at: 'tubeBeam', title: 'Hollow inside', text: 'Same amount of bone, moved further out.' }] },
      { title: 'New load, new pattern', text: 'Back to the hip. The force now comes from the side, as after a change in the way you walk. Struts in the new direction thicken, and the old ones fade. In a real body this takes years.', view: 'struts', set: { mode: 'inside', signs: false, lean: 45 }, ease: 2, hold: 14, memos: [{ at: 'strut', title: 'Rebuilding', text: 'Watch the green bars in the chart move towards the dashed line.' }] },
      { title: 'Without load it fades', text: 'Take the weight away and the struts get thin. Astronauts lose more than one percent of the bone in their hips every month, and people who lie in bed for long lose bone too. Running, jumping and carrying keep it thick.', set: { load: 0, lean: 14 }, ease: 2, hold: 14, memos: [{ at: 'strut', title: 'Thinner every month', text: 'Bone that is not used is taken away.' }] },
    ],
    sources: [
      { title: 'Biomechanics and Mechanobiology of Trabecular Bone: A Review', by: 'R. Oftadeh et al.', year: 2015, url: 'https://doi.org/10.1115/1.4029176' },
      { title: 'Effects of mechanical forces on maintenance and adaptation of form in trabecular bone', by: 'R. Huiskes et al.', year: 2000, url: 'https://doi.org/10.1038/35015116' },
      { title: 'Hip contact forces and gait patterns from routine activities', by: 'G. Bergmann et al.', year: 2001, url: 'https://doi.org/10.1016/S0021-9290(01)00040-9' },
      { title: 'Skeletal changes during and after spaceflight', by: 'L. Vico, A. Hargens', year: 2018, url: 'https://doi.org/10.1038/nrrheum.2018.37' },
    ],
  },
  {
    slug: 'why-do-knuckles-crack',
    q: 'Why do your knuckles crack?',
    path: ['skeleton', 'gas-laws', 'phase-changes'],
    answer: 'It is not the bones that crack. When you pull a finger, the fluid in the joint is stretched and its pressure drops. Suddenly it tears, and a hollow filled with gas opens. The sound comes from that hollow. It takes about twenty minutes for the gas to dissolve before you can do it again.',
    steps: [
      { title: 'Inside a knuckle', text: 'The knuckle of a finger, cut open and enlarged. The round end of one bone sits in the shallow cup of the next. Smooth cartilage covers both, and a few drops of slippery fluid fill the gap of one millimetre.', view: 'crack', set: { mode: 'crack', pull: 20 }, act: 'reset', memos: [{ at: 'cartilage', title: 'Two smooth caps', text: 'They slide more easily than ice on ice.' }, { at: 'fluid', title: 'Joint fluid', text: 'The dots are gas dissolved in it, as in a closed bottle of fizzy water.' }] },
      { title: 'Pull: the fluid holds on', text: 'Somebody pulls on the finger. The bones hardly move, because the fluid sticks to both caps and no air can get in. It is like two wet glass plates. The pressure in the fluid drops below zero: it is under tension.', view: 'joint', set: { pull: 90 }, ease: 6, hold: 12, memos: [{ at: 'fluid', title: 'Stretched', text: 'With less pressure on it, the gas wants to leave the fluid.' }] },
      { title: 'Crack', text: 'At about ten kilograms of pull the fluid tears. Within a third of a second a hollow opens and the gap jumps to nearly three millimetres. Gas rushes into the hollow. Doctors have filmed this in an MRI scanner.', act: 'crack', hold: 12, memos: [{ at: 'bubble', title: 'A gas-filled hollow', text: 'It appears in the moment of the crack.' }] },
      { title: 'What exactly makes the noise?', text: 'Researchers still argue. The film shows that the hollow opens with the crack and stays there afterwards. A calculation says that the sound fits a bubble that partly collapses at once. Both agree that it is the fluid and not the bones.', memos: [{ at: 'bubble', title: 'Still there', text: 'If the whole bubble burst, it would be gone by now.' }] },
      { title: 'Why it will not crack twice', text: 'As long as the hollow is there, the bones can slide apart without tearing anything. The gas needs about twenty minutes to dissolve again. Only then does the fluid hold tight, and the next crack is possible.', act: 'wait', hold: 13, memos: [{ at: 'fluid', title: 'Dots return', text: 'The gas goes back into the fluid, and the gap closes.' }] },
      { title: 'Is it bad for you?', text: 'Studies that compared people who crack their knuckles with people who do not found the same amount of worn joints in both. A crack that hurts or comes with swelling is something else and belongs to a doctor.', view: 'crack', set: { pull: 30 }, memos: [{ at: 'knuckle', text: 'One doctor cracked only the left hand for decades. Both hands stayed healthy.' }] },
    ],
    sources: [
      { title: 'Real-Time Visualization of Joint Cavitation', by: 'G. N. Kawchuk et al.', year: 2015, url: 'https://doi.org/10.1371/journal.pone.0119470' },
      { title: 'A Mathematical Model for the Sounds Produced by Knuckle Cracking', by: 'V. Chandran Suja, A. I. Barakat', year: 2018, url: 'https://doi.org/10.1038/s41598-018-22664-4' },
      { title: 'Knuckle Cracking and Hand Osteoarthritis', by: 'K. deWeber et al.', year: 2011, url: 'https://doi.org/10.3122/jabfm.2011.02.100156' },
    ],
  },
];
