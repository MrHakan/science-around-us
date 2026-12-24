export default [
  {
    slug: 'how-can-a-flowering-plant-live-under-the-sea',
    q: 'How can a flowering plant live under the sea?',
    path: ['seagrass', 'photosynthesis', 'ocean'],
    answer: 'Seagrass is not a seaweed. It has roots, stems, leaves, flowers and fruits like a plant on land. Its ribbon leaves take gases and nutrients straight from the water. What it cannot do without is light. Water swallows light, so the seagrass of the Mediterranean grows down to about 40 metres at most, and only where the sea is clear.',
    steps: [
      { title: 'Not an alga', text: 'This is Posidonia, a seagrass found only in the Mediterranean. Below you see what no alga has: a real stem that creeps through the sand, with roots. Bundles of long leaves grow from it. The ancestors of seagrasses lived on land.', view: 'plant', set: { mode: 'plant', depth: 12, water: 'clear' }, hold: 13, memos: [{ at: 'stem', title: 'A stem with roots', text: 'It holds the plant when waves pull at the leaves.' }] },
      { title: 'It even flowers', text: 'In some autumns Posidonia puts up small greenish flowers under water. The fruits float like little olives, and the current can carry them for many kilometres. Then the seed sinks and may take root. It does not happen often. Mostly the meadow spreads by its creeping stems.', view: 'plant', act: 'bloom', hold: 15, memos: [{ at: 'flower', title: 'Flowers in the sea', text: 'Pollen drifts with the water instead of the wind.' }] },
      { title: 'Light runs out', text: 'The column on the left shows how much light is left at each depth. In very clear water half of it is gone at 12 metres. That is still plenty. We now go down to 30 metres, and the plant has only 18 per cent left. It gets by.', view: 'plant', set: { depth: 30 }, ease: 5, hold: 15, memos: [{ at: 'light', title: 'Thirty metres down', text: 'Less than a fifth of the light arrives.' }] },
      { title: 'Too dark', text: 'At 50 metres it uses more sugar than it can make. In this lab we draw the line at a tenth of the light, in clear water at about 40 metres. That fits what divers find: meadows end between 20 and 40 metres, seldom deeper.', view: 'plant', set: { depth: 50 }, ease: 5, hold: 14, memos: [{ at: 'light', title: 'Below the line', text: 'The orange line is as deep as it can go.' }] },
      { title: 'Cloudy water', text: 'Back at 20 metres, but in murky water, with mud from building work or with many tiny algae. Now even this depth is far too dark. The line has jumped up to about 12 metres. So a meadow can die without anybody touching it, only because the water gets cloudy.', view: 'plant', set: { depth: 20, water: 'murky' }, ease: 3, hold: 15, memos: [{ at: 'leaf', title: 'It starves', text: 'No light, no sugar, however much sand and water there is.' }] },
    ],
    sources: [
      { title: 'The necromass of the Posidonia oceanica seagrass meadow: fate, role, ecosystem services and vulnerability', by: 'C.-F. Boudouresque et al.', year: 2016, url: 'https://doi.org/10.1007/s10750-015-2333-y' },
      { title: 'Recruitment and Patch Establishment by Seed in the Seagrass Posidonia oceanica: Importance and Conservation Implications', by: 'E. Balestri et al.', year: 2017, url: 'https://doi.org/10.3389/fpls.2017.01067' },
      { title: 'Thriving across seawater depths: How blue light shapes a large PSI supercomplex and specific photosynthetic traits in the seagrass Posidonia oceanica', by: 'Q. Charras-Ferroussier et al.', year: 2025, url: 'https://doi.org/10.1016/j.xplc.2025.101574' },
    ],
  },
  {
    slug: 'how-does-a-seagrass-meadow-bury-carbon',
    q: 'How does a seagrass meadow bury carbon for thousands of years?',
    path: ['seagrass', 'nutrient-cycles', 'greenhouse'],
    answer: 'Its leaves slow the water, so sand and fine bits sink between them. The stems grow upwards so as not to be buried. What stays below is a mat of old stems, roots and sand. Hardly any oxygen gets in, so it barely rots. Off Corsica such mats are 2.5 metres thick on average and thousands of years old.',
    steps: [
      { title: 'Sand gets caught', text: 'Between the leaves the water is almost still. What the current carries sinks here: sand, bits of shell, remains of tiny algae. We cut the ground open to see what lies below the meadow after 500 years.', view: 'mat', set: { mode: 'mat', age: 500, rise: 0.6, carbon: 25 }, hold: 13, memos: [{ at: 'top', title: 'A calm place', text: 'The specks sink between the leaves.' }] },
      { title: 'Growing up out of the sand', text: 'The stems grow upwards so that the leaves stay in the light. Now the years run. Off Corsica the uppermost metre of the mat was on average about 1,700 years old. That is roughly 0.6 millimetres a year.', view: 'mat', act: 'grow', hold: 16, memos: [{ at: 'mat', title: 'The mat', text: 'Old stems and roots with sand between them.' }] },
      { title: 'Why it does not rot', text: 'On land, fallen leaves soon rot, and their carbon goes back into the air. Down here there is hardly any oxygen, and the old stems contain substances that few microbes can digest. So the carbon that the plants once took out of the water stays where it is.', view: 'core', set: { age: 4000 }, ease: 3, hold: 15, memos: [{ at: 'bottom', title: 'The oldest part', text: 'About 4,000 years old here.' }] },
      { title: 'How much carbon?', text: 'You often read that seagrass buries 30 or 35 times more than a forest. That came from few and mixed measurements. A study of 332 cores in 2026 finds about a quarter of the old world total: some 25 to 44 grams per square metre a year, six to eight times as much as forest soils.', view: 'mat', hold: 17, memos: [{ at: 'mat', title: 'Slow but lasting', text: 'With 25 grams a year, 4,000 years make 100 kilograms here.' }] },
      { title: 'When the meadow dies', text: 'Without leaves nothing protects the mat. In this lab waves wear away two centimetres a year, our guess for a rough spot. Oxygen gets at the old remains, and part of their carbon returns to the water and the air. What took centuries goes in years.', view: 'mat', act: 'die', hold: 16, memos: [{ at: 'top', title: 'No leaves left', text: 'The pale bubbles stand for carbon dioxide.' }] },
    ],
    sources: [
      { title: 'Seagrass sediment organic carbon burial rates are globally significant', by: 'A. Arias-Ortiz et al.', year: 2026, url: 'https://doi.org/10.1038/s41467-026-79168-3' },
      { title: 'Updated global estimates of carbon burial in seagrass sediments', by: 'S. Liu et al.', year: 2026, url: 'https://doi.org/10.1038/s41467-026-79150-z' },
      { title: 'Sizing the carbon sink associated with Posidonia oceanica seagrass meadows using very high-resolution seismic reflection imaging', by: 'B. Monnier et al.', year: 2021, url: 'https://doi.org/10.1016/j.marenvres.2021.105415' },
      { title: 'The necromass of the Posidonia oceanica seagrass meadow: fate, role, ecosystem services and vulnerability', by: 'C.-F. Boudouresque et al.', year: 2016, url: 'https://doi.org/10.1007/s10750-015-2333-y' },
    ],
  },
  {
    slug: 'why-does-an-anchor-leave-a-scar-for-decades',
    q: 'Why does an anchor leave a scar in seagrass for decades?',
    path: ['seagrass', 'anchoring', 'sea-waves'],
    answer: 'The anchor and its chain tear out leaves together with the stems. Posidonia rarely grows from seed, so its stems have to creep in from the edges. They manage only about 1 to 6 centimetres a year. A strip of one and a half metres can take from 13 to 75 years, if no other anchor falls there.',
    steps: [
      { title: 'An anchor falls', text: 'A boat has spent a night here. Its anchor dug in, and the chain swept over the ground as the boat swung. When the anchor was pulled up, it tore out whole plants with their stems. Tests show that this moment does the most harm.', view: 'scar', set: { mode: 'scar', years: 0, wide: 1.6, creep: 3, again: false }, hold: 13, memos: [{ at: 'anchor', title: 'Anchor and chain', text: 'On sand they would do no harm to the meadow.' }] },
      { title: 'Centimetres a year', text: 'The stems now creep back in from both sides. At three centimetres a year no diver would notice it. Ten years later the bare strip is still a metre wide.', view: 'edge', set: { years: 10 }, ease: 6, hold: 13, memos: [{ at: 'rim', title: 'Young plants', text: 'Short bundles of leaves at the edge.' }] },
      { title: 'Half a lifetime', text: 'We let the years pass. After about 27 years the two edges meet. Depending on the place, the stems grow 1 to 6 centimetres a year. So the same scar could close in 13 years, or need 80. The thin lines below show both.', view: 'scar', act: 'heal', hold: 16, memos: [{ at: 'strip', title: 'Slowly narrower', text: 'It closes from the edges, not from the middle.' }] },
      { title: 'And again', text: 'In a popular bay the next anchor soon comes. Here one falls on the same spot every ten years. The strip never closes. In Sant’Amanza Bay in Corsica anchoring has cost about 73 hectares of meadow, a ninth of all there was.', view: 'scar', set: { again: true }, act: 'heal', hold: 16, memos: [{ at: 'strip', title: 'Back to the start', text: 'Every new anchor tears it open again.' }] },
      { title: 'What hangs on it', text: 'The meadow is a nursery for fish, it holds the sand and takes force from the waves that run to the beach. What helps is easy: drop the anchor on bright sand, not on the dark patches, or tie up to a buoy. In some places that is the law.', view: 'scar', set: { years: 0, again: false }, hold: 15, memos: [{ at: 'strip', title: 'From above', text: 'Sand looks bright, seagrass dark.' }] },
    ],
    sources: [
      { title: 'Safeguarding Mediterranean Seagrass Blue Forests from Anchoring Damage', by: 'WWF', year: 2025, url: 'https://wwfeu.awsassets.panda.org/downloads/safeguarding-mediterranean-seagrass-blue-forests-from-anchoring-damage-full-report.pdf' },
      { title: 'Boat anchoring on Posidonia oceanica beds in a marine protected area (Italy, western Mediterranean): effect of anchor types in different anchoring stages', by: 'M. Milazzo et al.', year: 2004, url: 'https://www.vliz.be/imisdocs/publications/54789.pdf' },
      { title: 'Implications of Extreme Life Span in Clonal Organisms: Millenary Clones in Meadows of the Threatened Seagrass Posidonia oceanica', by: 'S. Arnaud-Haond et al.', year: 2012, url: 'https://doi.org/10.1371/journal.pone.0030454' },
    ],
  },
];
