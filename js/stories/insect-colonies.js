export default [
  {
    slug: 'how-does-a-bee-tell-where-the-flowers-are',
    q: 'How does a bee tell the others where the flowers are?',
    path: ['insect-colonies', 'animal-senses', 'flowers'],
    answer: 'She dances it. On the upright comb she runs straight ahead, shaking her body, circles back and runs again. The angle of her run against “up” is the angle between the Sun and the flowers. The longer she shakes, the farther it is, roughly one second for a kilometre.',
    steps: [
      { title: 'Back from the flowers', text: 'A bee has found flowers two kilometres away. Back in the dark hive she runs on the comb in a narrow figure of eight. Each time she comes through the middle, she shakes her body from side to side. Other bees crowd round and touch her with their antennae.', view: 'floor', set: { mode: 'dance', hour: 10, way: 200, far: 2 }, hold: 15, memos: [{ at: 'dancer', title: 'The dancer', text: 'The message is in the straight run through the middle.' }] },
      { title: 'The angle', text: 'On the map the flowers lie 50 degrees to the right of the Sun. On the comb she runs 50 degrees to the right of straight up. So “up” in the hive stands for the Sun outside. The bees have to turn an upright picture into a flat one.', view: 'dance', hold: 16, memos: [{ at: 'sun', title: 'The Sun', text: 'The yellow arrows on map and comb mean the same.' }] },
      { title: 'The Sun moves on', text: 'Four hours later the flowers are still in the same place, but the Sun has moved on. Now they lie a little to its left. The dance has turned as well, so that it is right again. We let the Sun move evenly here, which is only roughly true.', view: 'dance', set: { hour: 14 }, ease: 7, hold: 15, memos: [{ at: 'sun', title: 'Two in the afternoon', text: 'The angle is now 10 degrees, to the other side.' }] },
      { title: 'The distance', text: 'We move the flowers to four kilometres. The shaking run now takes about four seconds instead of two. How long a kilometre is in the dance differs a little from colony to colony. The bees seem to measure it by how much of the landscape streams past their eyes.', view: 'floor', set: { far: 4 }, ease: 5, hold: 15, memos: [{ at: 'dancer', title: 'Longer run', text: 'Farther away means shaking for longer.' }] },
      { title: 'Off they go', text: 'Do the others understand? In 2005 researchers put tiny aerials on bees that had followed a dance and tracked them by radar. So they could follow the flight from the hive to the place. Dancing also has to be learned: bees that never followed older dancers danced untidily and got the distance wrong.', view: 'map', set: { far: 2, hour: 10 }, act: 'send', hold: 16, memos: [{ at: 'field', title: 'Arrived', text: 'The dance brought her here.' }] },
    ],
    sources: [
      { title: 'Social signal learning of the waggle dance in honey bees', by: 'S. Dong et al.', year: 2023, url: 'https://doi.org/10.1126/science.ade1702' },
      { title: 'A Method for Studying Social Signal Learning of the Waggle Dance in Honey Bees', by: 'S. Dong et al.', year: 2023, url: 'https://doi.org/10.21769/BioProtoc.4789' },
      { title: 'The flight paths of honeybees recruited by the waggle dance', by: 'J. R. Riley et al.', year: 2005, url: 'https://doi.org/10.1038/nature03526' },
      { title: 'Landmark knowledge overrides optic flow in honeybee waggle dance distance estimation', by: 'R. Menzel and C. G. Galizia', year: 2024, url: 'https://doi.org/10.1242/jeb.248162' },
    ],
  },
  {
    slug: 'how-do-ants-find-the-short-way',
    q: 'How do ants find the short way without a leader?',
    path: ['insect-colonies', 'algorithms', 'flocking'],
    answer: 'Walking ants leave a trace of scent, and others prefer to go where it smells stronger. On the shorter way the first ants are back sooner, so scent piles up faster there. More ants follow and leave more scent. No ant has compared the two ways. Old scent slowly fades away.',
    steps: [
      { title: 'Two ways to the sugar', text: 'Left the nest, right the sugar, and between them two ways. The one at the back is twice as long. At first nothing smells, and each ant chooses by chance. About half of them take the long way. The violet dots are the scent they leave.', view: 'trail', set: { mode: 'trail', longer: 2, fade: 30, open: true, nr: 1 }, act: 'ants', speed: 0.5, hold: 14, memos: [{ at: 'branch', title: 'The fork', text: 'Here every ant decides for itself.' }] },
      { title: 'Sooner back', text: 'Whoever took the short way is at the sugar first and is also back first. So the short way gets its second layer of scent while the others are still walking. This small lead is enough. The next ants choose the stronger scent a little more often and make it stronger still.', view: 'fork', hold: 16, memos: [{ at: 'scent', title: 'Scent on scent', text: 'Success calls for more of the same.' }] },
      { title: 'Nearly all agree', text: 'After some minutes almost the whole colony walks the short way. In 1989 researchers in Brussels tried this with real Argentine ants. With a way twice as long, the short one won in all 14 trials. With a small difference it won in 15 of 18.', view: 'trail', speed: 2, hold: 16, memos: [{ at: 'short', title: 'Chosen by all', text: 'Nobody gave an order.' }] },
      { title: 'They can be wrong', text: 'This time the short way was closed for the first ten minutes. Now it is open, and hardly anyone takes it, although it is better. The scent on the old way is too strong. The real ants got stuck in the same way: they changed over in only 2 of 18 trials.', view: 'trail', act: 'late', hold: 16, memos: [{ at: 'long', title: 'The strong trail', text: 'A habit made of scent.' }] },
      { title: 'It is good that scent fades', text: 'Trail scent evaporates, faster in the heat. When the sugar is gone, nobody renews the trail, and it disappears. Computer programs copy this: many simple searchers mark good routes, and the marks fade. That helps to find short tours for delivery vans, for example.', view: 'fork', set: { open: true, fade: 3 }, act: 'ants', speed: 2, hold: 16, memos: [{ at: 'scent', title: 'Fading away', text: 'Forgetting is part of the method.' }] },
    ],
    sources: [
      { title: 'Self-organized shortcuts in the Argentine ant', by: 'S. Goss et al.', year: 1989, url: 'https://doi.org/10.1007/BF00462870' },
      { title: 'Optimisation in a natural system: Argentine ants solve the Towers of Hanoi', by: 'C. R. Reid et al.', year: 2011, url: 'https://doi.org/10.1242/jeb.048173' },
      { title: 'Temperature limits trail following behaviour through pheromone decay in ants', by: 'L. van Oudenhove et al.', year: 2011, url: 'https://doi.org/10.1007/s00114-011-0852-6' },
    ],
  },
  {
    slug: 'how-do-bees-build-six-sided-cells',
    q: 'How do bees build six-sided cells?',
    path: ['insect-colonies', 'crystals', 'surface-tension'],
    answer: 'They start with round cells, packed so tightly that each one touches six others. Then the wax between them becomes a flat wall, and six flat walls make a hexagon. How this happens is disputed: the warm wax may flow into shape, or the bees press and scrape it flat. Perhaps both.',
    steps: [
      { title: 'Round at first', text: 'Young cells are not six-sided. The bees build little round tubes out of wax that they sweat out of their own bodies. Each tube touches six neighbours, like coins pushed together on a table. Between them small gaps remain.', view: 'comb', set: { mode: 'comb', pack: 'six', drawn: 0 }, hold: 14, memos: [{ at: 'middle', title: 'Six neighbours', text: 'Count them: the number comes from the packing.' }] },
      { title: 'The walls go flat', text: 'Now the gaps close. Where two tubes touch, one flat wall appears that serves both cells. Three walls meet at each corner, at angles of 120 degrees. This is how hexagons come about, without anyone drawing one.', view: 'comb', act: 'build', hold: 15, memos: [{ at: 'corner', title: 'Three walls meet', text: 'Soap bubbles meet like this as well.' }] },
      { title: 'Flowing or kneading?', text: 'Some researchers say that bees warm the wax until it flows and pulls itself flat like a soap film. Others measured 34 to 38 degrees in the wax while building. They say this is too cool, and that the bees shape the walls with jaws, legs and antennae. The question is still open.', view: 'cell', hold: 16, memos: [{ at: 'worker', title: 'At work', text: 'Real builders hang in thick clusters. We show only three bees.' }] },
      { title: 'Why not squares?', text: 'Suppose each cell had only four neighbours. That gives squares, and they fill the area without gaps too. But they need more wall for the same space: 2.00 instead of 1.86. Wax is costly for bees, because they have to eat honey to make it.', view: 'comb', set: { pack: 'four', drawn: 100 }, hold: 15, memos: [{ at: 'middle', title: 'Four neighbours', text: 'The walls together are 7 percent longer.' }] },
      { title: 'Not quite perfect', text: 'Real combs have flaws. Cells for drones are larger than cells for workers, and where the two sizes meet, the pattern does not fit. There the bees build cells of in-between size, and some with five or seven sides. So they do more than follow one rule blindly.', view: 'cell', set: { pack: 'six', drawn: 100 }, hold: 15, memos: [{ at: 'wall', title: 'Thin and strong', text: 'One wall serves two cells.' }] },
    ],
    sources: [
      { title: 'The hexagonal shape of the honeycomb cells depends on the construction behavior of bees', by: 'F. Nazzi', year: 2016, url: 'https://doi.org/10.1038/srep28341' },
      { title: 'Honeybee combs: how the circular cells transform into rounded hexagons', by: 'B. L. Karihaloo et al.', year: 2013, url: 'https://doi.org/10.1098/rsif.2013.0299' },
      { title: 'Hexagonal comb cells of honeybees are not produced via a liquid equilibrium process', by: 'D. Bauer and K. Bienefeld', year: 2013, url: 'https://doi.org/10.1007/s00114-012-0992-3' },
      { title: 'Imperfect comb construction reveals the architectural abilities of honeybees', by: 'M. L. Smith et al.', year: 2021, url: 'https://doi.org/10.1073/pnas.2103605118' },
    ],
  },
];
