# Credits for the 3D assets

What the models on this site are made of besides our own code: scans, maps and atlas data, with their makers and licences. The short version stands on the
site's About page.

## 0. Materials from Poly Haven

The surface scans in `assets/tex` (wood, bark, bricks, tiles, plaster, concrete, rock, sand, soil, grass, snow, fabric, leather …) come from
https://polyhaven.com and are in the public domain (CC0 1.0, https://polyhaven.com/license). Script: scripts/assets/textures.py. Changed: made smaller, turned to grey with
slopes and roughness in one picture; the colours are ours.

## 1. Organs from the Human Reference Atlas (HuBMAP)

Licence of every model below: Creative Commons Attribution 4.0 International, https://creativecommons.org/licenses/by/4.0/ (read from the `license` field of each model's metadata.json on 2026-12-22). Publisher: HuBMAP. Library: https://humanatlas.io/3d-reference-library. Made from the Visible Human data of the US National Library of Medicine; the brain from the Allen brain reference atlas (Ding et al. 2016), one half mirrored by its makers.

What was changed, for all of them: parts grouped and renamed, corners welded, meshes simplified to about 2 – 40 % of their triangles (the most detailed ones to less), some parts made a fraction of a millimetre thinner, long vessels, bones and tubes cut off at the edge of the model, packed into our own small file format; new colours and surfaces. Used in: js/sim/props/organs.js, files assets/mesh/*.bin, script scripts/assets/organs.mjs.

| Title | Version | Creators | DOI | Page | Used for |
|---|---|---|---|---|---|
| 3D Reference Organ for Heart, Female | v1.3 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM449.SHRV.225 | https://apps.humanatlas.io/kg-explorer/ref-organ/heart-female/v1.3 | heart |
| 3D Reference Organ for Blood Vasculature, Female | v1.3 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM322.KKFC.394 | https://apps.humanatlas.io/kg-explorer/ref-organ/blood-vasculature-female/v1.3 | heart, kidney, liver, spleen, urinary |
| 3D Reference Organ for Lung, Female | v1.4 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM994.HXJP.575 | https://apps.humanatlas.io/kg-explorer/ref-organ/lung-female/v1.4 | lungs |
| 3D Reference Organ for Trachea, Female | v1.1 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM795.KFPV.358 | https://apps.humanatlas.io/kg-explorer/ref-organ/trachea-female/v1.1 | lungs, larynx |
| 3D Reference Organ for Main Bronchus, Female | v1.1 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM266.CXBT.375 | https://apps.humanatlas.io/kg-explorer/ref-organ/main-bronchus-female/v1.1 | lungs |
| 3D Reference Organ for Larynx, Female | v1.1 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM525.FJHR.643 | https://apps.humanatlas.io/kg-explorer/ref-organ/larynx-female/v1.1 | larynx |
| 3D Reference Organ for Brain, Female | v1.4 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM674.NTLM.353 | https://apps.humanatlas.io/kg-explorer/ref-organ/brain-female/v1.4 | brain |
| 3D Reference Organ for Eye, Female, Left | v1.3 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM525.TRWD.376 | https://apps.humanatlas.io/kg-explorer/ref-organ/eye-female-left/v1.3 | eye |
| 3D Reference Organ for Spinal Cord, Female | v1.1 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM242.QQQB.777 | https://apps.humanatlas.io/kg-explorer/ref-organ/spinal-cord-female/v1.1 | spinalCord |
| 3D Reference Organ for Kidney, Female, Left | v1.3 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM449.JPXL.964 | https://apps.humanatlas.io/kg-explorer/ref-organ/kidney-female-left/v1.3 | kidney, urinary |
| 3D Reference Organ for Kidney, Female, Right | v1.3 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM968.HSNL.854 | https://apps.humanatlas.io/kg-explorer/ref-organ/kidney-female-right/v1.3 | urinary |
| 3D Reference Organ for Ureter, Female, Left | v1.2 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM343.JGCD.345 | https://apps.humanatlas.io/kg-explorer/ref-organ/ureter-female-left/v1.2 | kidney, urinary, bladder |
| 3D Reference Organ for Ureter, Female, Right | v1.2 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM375.FNHZ.563 | https://apps.humanatlas.io/kg-explorer/ref-organ/ureter-female-right/v1.2 | urinary, bladder |
| 3D Reference Organ for Urinary Bladder, Female | v1.2 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM595.LMKX.573 | https://apps.humanatlas.io/kg-explorer/ref-organ/urinary-bladder-female/v1.2 | urinary, bladder |
| 3D Reference Organ for Liver, Female | v1.2 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM599.GZLD.639 | https://apps.humanatlas.io/kg-explorer/ref-organ/liver-female/v1.2 | liver |
| 3D Reference Organ for Pancreas, Female | v1.3 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM866.PNNZ.328 | https://apps.humanatlas.io/kg-explorer/ref-organ/pancreas-female/v1.3 | pancreas |
| 3D Reference Organ for Spleen, Female | v1.3 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM883.DZCZ.658 | https://apps.humanatlas.io/kg-explorer/ref-organ/spleen-female/v1.3 | spleen |
| 3D Reference Organ for Knee, Female, Left | v1.3 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM892.RGKB.238 | https://apps.humanatlas.io/kg-explorer/ref-organ/knee-female-left/v1.3 | knee |
| 3D Reference Organ for Lymph Node, Female | v1.4 | Li Yao, Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM425.PTPB.732 | https://apps.humanatlas.io/kg-explorer/ref-organ/lymph-node-female/v1.4 | lymphNode |
| 3D Reference Organ for Uterus, Female | v1.2 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM627.VTKD.892 | https://apps.humanatlas.io/kg-explorer/ref-organ/uterus-female/v1.2 | uterus |
| 3D Reference Organ for Fallopian Tube, Female, Left | v1.2 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM529.KBQT.896 | https://apps.humanatlas.io/kg-explorer/ref-organ/fallopian-tube-female-left/v1.2 | uterus |
| 3D Reference Organ for Fallopian Tube, Female, Right | v1.2 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM952.XJJV.857 | https://apps.humanatlas.io/kg-explorer/ref-organ/fallopian-tube-female-right/v1.2 | uterus |
| 3D Reference Organ for Ovary, Female, Left | v1.3 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM695.KCXS.294 | https://apps.humanatlas.io/kg-explorer/ref-organ/ovary-female-left/v1.3 | uterus |
| 3D Reference Organ for Ovary, Female, Right | v1.3 | Kristen Browne, Heidi Schlehlein | https://doi.org/10.48539/HBM277.TVMB.676 | https://apps.humanatlas.io/kg-explorer/ref-organ/ovary-female-right/v1.3 | uterus |
| 3D Reference Organ for Mouth, Female | v1.0 | Heidi Schlehlein | https://doi.org/10.48539/HBM856.VZWZ.422 | https://apps.humanatlas.io/kg-explorer/ref-organ/mouth-female/v1.0 | mouth, skull |

The common citation of the library: Browne, Kristen, Heidi Schlehlein, Bruce W. Herr II, Ellen Quardokus, Andreas Bueckle, and Katy Börner. 2024. “HuBMAP CCF 3D Reference Object Library.” https://humanatlas.io/3d-reference-library.

## 2. BodyParts3D

- Title: BodyParts3D, version 4.0 (part-of tree, obj_99)
- Creators: The Database Center for Life Science (DBCLS), Research Organization of Information and Systems, Japan
- Attribution they ask for, word for word: “BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International”
- Licence: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ — licence page: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html (last updated 2025/02/27; older copies on the web still say CC BY-SA 2.1 Japan)
- Source: https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_BP3D_4.0_obj_99.zip
- Used for: skeleton, skull (bones), vertebrae, stomach, esophagus, small and large intestine, gallbladder (part of the liver file), eye muscles (part of the eye file), and for the place of every organ in the body
- Changed: pieces grouped and renamed, turned to our axes, corners welded, simplified, packed; new colours and surfaces; the gallbladder moved a little to fit the Reference Atlas liver

## 3. Made for this site

Optic nerve, vocal folds, knee ligaments and tendons, and the last centimetres of the left renal vein are simple shapes of our own (the atlases have none that fit). They are part of the organ files.

## 4. Maps of the Earth, the Moon and Pluto (NASA, NOAA)

NASA pictures and data are generally not under copyright and may be used freely with a credit; NASA does not endorse this site: https://www.nasa.gov/nasa-brand-center/images-and-media/. Script: scripts/assets/maps.py.

| File | Title | Credit | Source | Changed |
|---|---|---|---|---|
| earth.webp | Blue Marble: Next Generation, July 2004, with topography and bathymetry | NASA Earth Observatory (Reto Stöckli and Robert Simmon) | https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/ | made smaller, a little brighter |
| earth-relief.webp | ETOPO1 1 Arc-Minute Global Relief Model (ice surface), doi:10.7289/V5C8276M | NOAA National Geophysical Data Center (C. Amante, B. W. Eakins, 2009); free to use and redistribute | https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.html | every tenth value, square root of the height as grey |
| moon.webp, moon-relief.webp | CGI Moon Kit: colour map (LROC WAC) and heights (LOLA) | NASA's Scientific Visualization Studio (Ernie Wright, Noah Petro); LRO, Arizona State University | https://svs.gsfc.nasa.gov/4720/ | made smaller, more contrast |
| pluto.webp | Pluto Color Map (PIA11707) | NASA / Johns Hopkins University Applied Physics Laboratory / Southwest Research Institute | https://images.nasa.gov/details/PIA11707 | made smaller; the south, which no probe has seen in detail, is filled with a plain tone |

## 5. Planet maps from Solar System Scope

- Title: Solar Textures (2k)
- Creators: Solar System Scope (INOVE), based on NASA elevation and imagery data
- Licence: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ (stated on the page)
- Source: https://www.solarsystemscope.com/textures/
- Files: mercury, venus (atmosphere), venus-surface, mars, jupiter, saturn, saturn-ring, uranus, neptune, earth-clouds (.webp in assets/map)
- Changed: made smaller; Mars less red, Neptune paler (closer to its true colour, Irwin et al. 2024, doi:10.1093/mnras/stad3761), rings darker where they are thin

## 6. Shapes of molecules

- Large molecules (js/sim/props/nature-molecules.js): computed with RDKit 2026.09.3 (BSD licence, https://www.rdkit.org): lowest of 200 conformers in the MMFF94s force field. No licence attaches to the numbers. PubChem did not answer on 2026-12-22 (error 503 all day); `python3 scripts/assets/molecules.py --pubchem` replaces them with PubChem 3D conformers (public domain) when it works again.
- SO₂, SO₃, H₂S: measured bond lengths and angles as listed in the NIST Computational Chemistry Comparison and Benchmark DataBase, https://cccbdb.nist.gov.

## 7. Coastlines

Natural Earth 1:110m land (public domain), already credited.
