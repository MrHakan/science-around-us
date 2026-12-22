// What goes into each body model: see organs.mjs. A part is [source, pattern of node names] (Reference
// Atlas), ['bp', 'name in BodyParts3D'] or [function made by hand here]. Units are millimetres.

export const HRA = { // key: [name, version, file]; creators, DOI and licence of each: …/ref-organ/<name>/<version>/metadata.json
  heart: ['heart-female', 'v1.3', '3d-vh-f-heart.glb'], blood: ['blood-vasculature-female', 'v1.3', '3d-vh-f-blood-vasculature.glb'],
  lung: ['lung-female', 'v1.4', '3d-vh-f-lung.glb'], trachea: ['trachea-female', 'v1.1', '3d-vh-f-trachea.glb'], bronchi: ['main-bronchus-female', 'v1.1', '3d-vh-f-main-bronchus.glb'], larynx: ['larynx-female', 'v1.1', '3d-vh-f-larynx.glb'],
  brain: ['brain-female', 'v1.4', '3d-allen-f-brain.glb'], eye: ['eye-female-left', 'v1.3', '3d-vh-f-eye-l.glb'], cord: ['spinal-cord-female', 'v1.1', '3d-vh-f-spinal-cord.glb'],
  kidney: ['kidney-female-left', 'v1.3', '3d-vh-f-kidney-l.glb'], kidneyR: ['kidney-female-right', 'v1.3', '3d-vh-f-kidney-r.glb'], ureter: ['ureter-female-left', 'v1.2', '3d-vh-f-ureter-l.glb'], ureterR: ['ureter-female-right', 'v1.2', '3d-vh-f-ureter-r.glb'], bladder: ['urinary-bladder-female', 'v1.2', '3d-vh-f-urinary-bladder.glb'],
  liver: ['liver-female', 'v1.2', '3d-vh-f-liver.glb'], pancreas: ['pancreas-female', 'v1.3', '3d-vh-f-pancreas.glb'], spleen: ['spleen-female', 'v1.3', '3d-vh-f-spleen.glb'],
  knee: ['knee-female-left', 'v1.3', '3d-vh-f-knee-l.glb'], node: ['lymph-node-female', 'v1.4', '3d-nih-f-lymph-node.glb'],
  uterus: ['uterus-female', 'v1.2', '3d-vh-f-uterus.glb'], tubeL: ['fallopian-tube-female-left', 'v1.2', '3d-vh-f-fallopian-tube-l.glb'], tubeR: ['fallopian-tube-female-right', 'v1.2', '3d-vh-f-fallopian-tube-r.glb'], ovaryL: ['ovary-female-left', 'v1.3', '3d-vh-f-ovary-l.glb'], ovaryR: ['ovary-female-right', 'v1.3', '3d-vh-f-ovary-r.glb'], mouth: ['mouth-female', 'v1.0', '3d-vh-f-mouth.glb'],
};

// ---------- small pieces made by hand, where the atlases have none ----------

/**
 * Cords and bands: every one a list of [[x, y, z], thickness | [wide, thick]] from end to end, rounded off
 * between the points. The wide side stays level (across the direction of `up`).
 */
const pipes = (list, up = [0, 1, 0]) => {
  const P = [], I = [], seg = 14, steps = 6, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
  for (const rings of list) {
    const R = rings.map(([at, r]) => [...at, ...(Array.isArray(r) ? r : [r, r])]), n = (R.length - 1) * steps, first = P.length / 3;
    const line = Array.from({ length: n + 1 }, (_, i) => { const t = i / steps, k = Math.min(R.length - 2, Math.floor(t)), u = t - k, q = [R[Math.max(0, k - 1)], R[k], R[k + 1], R[Math.min(R.length - 1, k + 2)]]; return R[0].map((_, c) => 0.5 * (2 * q[1][c] + (q[2][c] - q[0][c]) * u + (2 * q[0][c] - 5 * q[1][c] + 4 * q[2][c] - q[3][c]) * u * u + (3 * q[1][c] - q[0][c] - 3 * q[2][c] + q[3][c]) * u ** 3)); });
    line.forEach((c, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n, i + 1)], t = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), x = unit(cross(up, t)), y = cross(t, x); for (let j = 0; j < seg; j++) { const w = (j / seg) * Math.PI * 2, u = Math.cos(w) * c[3], v = Math.sin(w) * c[4]; P.push(c[0] + x[0] * u + y[0] * v, c[1] + x[1] * u + y[1] * v, c[2] + x[2] * u + y[2] * v); } });
    for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const a = first + i * seg + j, b = first + i * seg + ((j + 1) % seg); I.push(a, b, a + seg, b, b + seg, a + seg); }
    for (const end of [0, n]) { const m = P.length / 3; P.push(...line[end].slice(0, 3)); for (let j = 0; j < seg; j++) { const a = first + end * seg + j, b = first + end * seg + ((j + 1) % seg); if (end) I.push(m, a, b); else I.push(m, b, a); } }
  }
  return { P: Float64Array.from(P), I };
};
const RENAL = [() => pipes([[[[34, 256, -67], 5.6], [[44, 250, -72], 5.4], [[55, 244, -79], 4.6], [[66, 240, -88], 3.4]]])]; // from the end of the left renal vein into the kidney

/** Organs that BodyParts3D lacks find their place in its body from their neighbours. */
const TORSO = [[['liver', /capsule/], ['kidney', /capsule/], ['kidneyR', /capsule/], ['heart', /ventricle/]], ['bp', ['liver', 'left kidney', 'right kidney', 'left ventricle']]], CHEST = [['lung', /lungs_[LR]/], ['bp', ['right lung', 'left lung']]];

const hem = (re) => new RegExp(`Allen_(?:${re})_[LR]$`);
const both = (a, b, re) => [[a, re], [b, re]];

export const RECIPES = {
  heart: {
    fit: [['heart', /./], ['bp', 'heart']],
    groups: [
      { tris: 9600, parts: { leftVentricle: ['heart', /left_ventricle$/], rightVentricle: ['heart', /right_ventricle$/], septum: ['heart', /septum$/], leftAtrium: ['heart', /left_cardiac_atrium$/], rightAtrium: ['heart', /right_cardiac_atrium$/] } },
      { tris: 1900, parts: { mitralValve: ['heart', /mitral_valve$/], tricuspidValve: ['heart', /tricuspid_valve$/], aorticValve: ['heart', /aortic_valve$/], pulmonaryValve: { get: ['heart', /pulmonary_valve$/], grow: -0.4 }, papillaryMuscles: ['heart', /papillary/] } },
      { tris: 4400, parts: { aorta: { get: ['blood', /ascending_aorta$|aortic_arch$|descending_aorta_a$|(carotid|subclavian|brachiocephalic)_artery_a$/], clip: [['y', 395, 1]] }, pulmonaryArtery: ['blood', /pulmonary_(artery_[LR]|trunk)$/], pulmonaryVeins: ['blood', /pulmonary_vein_/], venaCava: { get: ['blood', /superior_vena_cava$|inferior_vena_cava_a$/], clip: [['y', 372, 1]] } } },
      { tris: 2600, parts: { coronaryArteries: ['blood', /arteries_of_heart\/VH_F_(left_ant|left_circ|diag|left_cor|left_marg|left_post|post|right)/], cardiacVeins: ['blood', /cardiac_vein\//] } },
    ],
  },
  lungs: {
    fit: CHEST,
    groups: [
      { tris: 7000, parts: { rightUpper: ['lung', /R_lung_upper/], rightMiddle: ['lung', /R_lung_middle/], rightLower: ['lung', /R_lung_lower/], leftUpper: ['lung', /L_lung_upper/], leftLower: ['lung', /L_lung_lower/] } },
      { tris: 4200, parts: { trachea: { get: [['trachea', /trachea$/], ['bronchi', /main_bronchus$/]], clip: [['y', 611, -1]] }, bronchi: ['lung', /(lobar|tertiary)_bronchi_[LR]\/|bronchi_[LR]\/.*_bronch(us|i)$/] } },
      { tris: 2600, parts: { cartilage: [['trachea', /cartilage$/], ['bronchi', /cartilage/]] } },
    ],
  },
  brain: {
    fit: [['brain', /./], ['bp', 'brain']],
    groups: [
      { tris: 15000, probe: 2, normal: Number(process.env.NW || 0.4), parts: {
        frontal: ['brain', hem('superior_frontal_gyrus|middle_frontal_gyrus|inferior_frontal.*|gyrus_rectus.*|.*orbital_gyrus|paracentral_lobule_rostral_part|frontal_operculum|rostral_gyrus|frontomarginal_gyrus|frontal_pole|paracingulate_gyrus')],
        motor: ['brain', hem('primary_motor_cortex')], touch: ['brain', hem('postcentral_gyrus')],
        parietal: ['brain', hem('supraparietal_lobule|supramarginal_gyrus|angular_gyrus|precuneus|paracentral_lobule_caudal_part|parietal_operculum')],
        temporal: ['brain', hem('.*_temporal_gyrus.*|occipitotemporal_fusiform_gyrus_temporal_part|planum.*|temporal_pole|perirhinal.*')],
        occipital: ['brain', hem('occipital_pole|cuneus|lingual_gyrus.*|lateral_occipitotemporal.*|.*_occipital_gyrus')],
        limbic: ['brain', hem('cingulate_gyrus.*|ingulo.*|subcallosal.*|.*parahippocampal_gyrus|gyrus_ambiens|lateral_olfactory_gyrus|piriform_region')], insula: ['brain', hem('.*insular.*|limen_insula')],
        cerebellum: ['brain', hem('cerebellar_vermis|paravermis_of_cerebellum|lateral_hemisphere_of_cerebellum')],
      } },
      { tris: 3600, parts: { whiteMatter: ['brain', hem('white_matter_of_(fore|hind)brain')], corpusCallosum: ['brain', hem('corpus_callosum')] } },
      { tris: 4200, parts: {
        brainStem: ['brain', hem('basilar_part_of_pons|pontine_tegmentum|.*medulla_oblongata|midbrain_tegmentum|.*colliculus|.*peduncle.*|pretectal_region|inferior_olive')],
        thalamus: ['brain', hem('thalamus|.*nucle.*thalamus|pulvinar.*|ventral_posterior.*|.*geniculate.*|habenular_nuclei')], hypothalamus: ['brain', hem('.*_HTH|hypothalamus')],
        basalGanglia: ['brain', hem('.*caudate|putamen|posteroventral_putamen|.*globus_pallidus|nucleus_accumbens')], hippocampus: ['brain', hem('.*of_hippocampus|fornix')], amygdala: ['brain', hem('amygdal.*|.*amygdaloid.*|central_nuclear_group|lateral_nucleus|baso(lateral|medial)_nucleus.*|.*cortical_nucleus|medial_nucleus')],
        ventricles: ['brain', hem('.*ventricle|cerebral_aqueduct')],       } },
      { tris: 700, parts: { opticNerves: ['brain', /optic_chiasm$|optic_tract_[LR]$/] } }, { parts: { olfactory: ['brain', hem('olfactory_(bulb|tract)|anterior_olfactory_nucleus')] } },
    ],
  },
  kidney: {
    fit: [['kidney', /capsule/], ['bp', 'left kidney']],
    groups: [
      { tris: 5400, parts: { capsule: ['kidney', /capsule/], cortex: { get: ['kidney', /renal_column|outer_cortex/], grow: -0.5 } } },
      { tris: 3000, parts: { medulla: { get: ['kidney', /pyramid_|papilla_/], grow: -0.3 } } },
      { tris: 2600, parts: { pelvis: ['ureter', /calyx|renal_pelvis_L$/], ureter: { get: ['ureter', /left_ureter$/], clip: [['y', 215, 1]] } } },
      { tris: 900, parts: { artery: ['blood', /left_renal_artery$/], vein: [['blood', /left_renal_vein$/], RENAL] } },
    ],
  },
  eye: {
    fit: [['eye', /sclera_L$|cornea_L$/], ['bp', ['left sclera', 'left cornea']]],
    groups: [
      { tris: 2600, parts: { sclera: ['eye', /sclera_L$/], cornea: ['eye', /cornea_L$/] } },
      { tris: 3000, parts: { iris: ['eye', /iris_L$/], pupil: { get: ['eye', /pupil/], grow: 0.1 }, lens: ['eye', /\/VH_F_lens_L$/], ciliaryBody: ['eye', /ciliary_(body|muscle)_L$/] } },
      { tris: 700, parts: { zonules: ['eye', /suspensory/] } },
      { tris: 3000, parts: { choroid: { get: ['eye', /choroid/], grow: -0.06 }, retina: { get: ['eye', /retina_L$/], grow: -0.04 } } },
      { tris: 400, parts: { macula: { get: ['eye', /macula|fovea/], grow: 0.06 }, opticDisc: { get: ['eye', /optic_disc/], grow: 0.06 } } },
      { tris: 700, parts: { vitreous: { get: ['eye', /vitreous/], grow: -0.5 } } },
      { parts: { opticNerve: [() => pipes([[[[28.4, 765, 9], 1.7], [[27.2, 765, 3], 2], [[25.2, 765.2, -4], 2.1], [[22.6, 765.6, -11], 2.1]]])] } },
      { tris: 3000, parts: { muscles: { move: { k: 1.05, about: [31, 765, 18] }, get: ['bp', ['left superior rectus', 'left inferior rectus', 'left lateral rectus', 'left medial rectus', 'left superior oblique', 'left inferior oblique']] } } },
    ],
  },
  liver: {
    fit: [['liver', /capsule/], ['bp', 'liver']], nudge: [0, 8, 20], // forward, in front of the stomach
    groups: [
      { tris: 4200, parts: { liver: ['liver', /capsule|bare_area/] } },
      { tris: 900, parts: { ligaments: ['liver', /falciform|round_lig|coronary|triangular/] } },
      { tris: 1700, parts: { portalVein: ['blood', /portal_vein$/], hepaticArtery: ['blood', /hepatic_artery$/], hepaticVeins: ['blood', /_hepatic_vein$/] } },
      { tris: 1100, parts: { gallbladder: { get: ['bp', ['gallbladder', 'cystic duct']], move: { t: [-26, -25, -10] } } } },
    ],
  },
  pancreas: { fit: [['pancreas', /./], ['bp', 'pancreas']], groups: [{ tris: 3200, parts: { head: ['pancreas', /head|ucinate/], body: ['pancreas', /body|neck/], tail: ['pancreas', /tail/] } }] },
  spleen: { fit: TORSO, groups: [{ tris: 1900, parts: { spleen: ['spleen', /./] } }, { tris: 1000, parts: { artery: ['blood', /splenic_artery$/], vein: ['blood', /splenic_vein$/] } }] },
  esophagus: { groups: [{ parts: { esophagus: { get: ['bp', 'esophagus'], clip: [['y', 1185, 1]] } } }] },
  stomach: { groups: [{ parts: { stomach: ['bp', 'stomach'], esophagus: { get: ['bp', 'esophagus'], clip: [['y', 1185, -1]] } } }] },
  smallIntestine: { groups: [{ tris: 12000, parts: { duodenum: ['bp', 'duodenum'], jejunum: ['bp', 'jejunum'], ileum: ['bp', 'ileum'] } }] },
  largeIntestine: { groups: [{ tris: 11000, parts: { cecum: ['bp', 'cecum'], appendix: ['bp', 'appendix'], ascending: ['bp', 'ascending colon'], transverse: ['bp', 'transverse colon'], descending: ['bp', 'descending colon'], rectum: ['bp', 'rectum'] } }] },
  urinary: {
    fit: [[['kidney', /capsule/], ['kidneyR', /capsule/]], ['bp', ['left kidney', 'right kidney']]],
    groups: [
      { tris: 3400, parts: { kidneyLeft: ['kidney', /capsule/], kidneyRight: ['kidneyR', /capsule/] } },
      { tris: 2200, parts: { ureters: [['ureter', /left_ureter$|renal_pelvis_L$/], ['ureterR', /right_ureter$|renal_pelvis_R$/]] } },
      { tris: 2400, parts: { bladder: ['bladder', /dome|base$|trigone|neck/] } },
      { tris: 1700, parts: { aorta: { get: [['blood', /descending_aorta_b$/], ['blood', /renal_artery$/]], clip: [['y', 185, 1]] }, venaCava: { get: [['blood', /inferior_vena_cava_b$/], ['blood', /renal_vein$/], RENAL], clip: [['y', 185, 1]] } } },
    ],
  },
  bladder: { fit: TORSO, groups: [{ tris: 4200, parts: { bladder: ['bladder', /dome|base$|trigone/], neck: ['bladder', /neck/] } }, { tris: 700, parts: { ureters: { get: [['ureter', /left_ureter$/], ['ureterR', /right_ureter$/]], clip: [['y', 48, -1]] } } }] },
  larynx: {
    fit: CHEST,
    groups: [
      { tris: 5000, parts: { thyroid: ['larynx', /thyroid/], cricoid: ['larynx', /cricoid/], epiglottis: ['larynx', /epiglot/], arytenoids: ['larynx', /arytenoid|corniculate/] } },
      { parts: { vocalFolds: [() => pipes([1, -1].map((q) => { const x = (d) => -9.4 + q * d; return [[[x(1.2), 630.5, -9], [2.2, 2.2]], [[x(2.6), 629.6, -14], [3.4, 2.4]], [[x(3.6), 628.6, -20], [3.4, 2.6]], [[x(4.4), 627.6, -26], [2.4, 2.4]]]; }))] } },
      { tris: 2600, parts: { trachea: { get: ['trachea', /trachea$/], clip: [['y', 560, 1], ['y', 611, -1]] }, cartilage: { get: ['trachea', /cartilage$/], clip: [['y', 561, 1]] } } },
    ],
  },
  knee: {
    groups: [
      { tris: 6000, parts: { femur: { get: ['knee', /femur_L$|fossa|enthesis|perichond|trochlear/], clip: [['y', -285, -1]] }, cartilage: ['knee', /cartilage|condyle/], tibia: { get: ['knee', /tibia/], clip: [['y', -478, 1]] }, fibula: { get: ['knee', /fibula/], clip: [['y', -478, 1]] }, patella: ['knee', /patella/], meniscus: ['knee', /meniscus/] } },
      { parts: {
        cruciates: [() => pipes([[[[121, -358, -90], [5, 3]], [[118, -368, -83], [3.5, 3]], [[114, -381, -70], [5, 3.5]]], [[[111, -360, -80], [5, 4]], [[111, -371, -90], [4, 3.5]], [[112, -386, -103], [6, 3]]]], [0, 0, 1])],
        collaterals: [() => pipes([[[[74.5, -355, -76], [2, 7]], [[74, -376, -78], [1.8, 7]], [[82, -400, -78], [1.8, 7]], [[91, -430, -76], [1.6, 7]]], [[[153, -349, -80], [2.6, 3.4]], [[156, -372, -88], [2.4, 3]], [[160, -399, -101], [2.8, 3.6]]]], [0, 0, 1])],
        tendon: [() => pipes([[[[124, -290, -46], [6, 0.8]], [[125, -304, -36], [12, 3]], [[126, -320, -28.5], [13, 3.6]], [[126, -334, -24], [15, 5]], [[126, -345, -24], [12, 5]]], [[[126, -364, -25], [11, 4]], [[126, -374, -24], [11, 3.4]], [[124, -390, -29], [10, 2.8]], [[119, -410, -42], [8, 2.6]], [[118, -424, -53], [6, 1]]]], [0, 0, 1])],
      } },
    ],
  },
  spinalCord: { fit: TORSO, groups: [{ tris: 5200, parts: { cervical: ['cord', /cervical/], thoracic: ['cord', /thoracic/], lumbar: ['cord', /lumbar/], sacral: ['cord', /sacral/] } }] },
  vertebrae: { groups: [{ parts: { upper: ['bp', 'second lumbar vertebra'], lower: ['bp', 'third lumbar vertebra'] } }, { tris: 1500, parts: { disc: ['bp', 'intervertebral disk of second lumbar vertebra'] } }] },
  uterus: {
    fit: TORSO,
    groups: [
      { tris: 5400, parts: { uterus: ['uterus', /body|fundus|cornua|lower_|ostium/], cervix: ['uterus', /cervix|_os$/], vagina: ['uterus', /cervicovaginal/] } },
      { tris: 2600, parts: { tubes: [['tubeL', /./], ['tubeR', /./]] } }, { parts: { ovaries: [['ovaryL', /./], ['ovaryR', /./]] } },
    ],
  },
  lymphNode: { groups: [{ tris: 1500, parts: { capsule: ['node', /capsule/] } }, { tris: 5200, parts: { paracortex: ['node', /paracortex/], follicles: ['node', /follicles/], medulla: ['node', /medulla/] } }, { tris: 900, parts: { lymphVessels: ['node', /afferent|efferent/] } }, { tris: 3200, parts: { bloodVessels: ['node', /blood/] } }] },
  mouth: {
    groups: [
      { tris: 3000, parts: { upperTeeth: ['mouth', /upper_jaw_teeth/] } }, { tris: 3000, parts: { lowerTeeth: ['mouth', /lower_jaw_teeth/] } }, { tris: 1300, parts: { upperGum: ['mouth', /gin.*upper_jaw/] } }, { tris: 1500, parts: { lowerGum: ['mouth', /gin.*lower_jaw/] } },
      { tris: 2400, parts: { tongue: ['mouth', /tongue$/] } }, { tris: 1500, parts: { palate: ['mouth', /palate/] } }, { tris: 900, parts: { glands: ['mouth', /gland/] } },
    ],
  },
  skull: { // BodyParts3D has the bones but no teeth: these are the Reference Atlas ones, moved to fit
    groups: [
      { tris: 9000, parts: {
        cranium: ['bp', ['frontal bone', 'right parietal bone', 'left parietal bone', 'occipital bone', 'right temporal bone', 'left temporal bone', 'sphenoid bone']],
        face: ['bp', ['ethmoid', 'right maxilla', 'left maxilla', 'right zygomatic bone', 'left zygomatic bone', 'right nasal bone', 'left nasal bone', 'right lacrimal bone', 'left lacrimal bone', 'right palatine bone', 'left palatine bone', 'vomer', 'right inferior nasal concha', 'left inferior nasal concha', 'gingiva of upper jaw']],
      } },
      { tris: 2400, parts: { jaw: ['bp', ['mandible', 'gingiva of lower jaw']] } },
      { tris: 2200, parts: { upperTeeth: { get: ['mouth', /upper_jaw_teeth/], move: { k: 1.04, t: [2.6, 729.3, 143] } } } },
      { tris: 2200, parts: { lowerTeeth: { get: ['mouth', /lower_jaw_teeth/], move: { k: 1.04, t: [3.35, 729.3, 137] } } } },
    ],
  },
  skeleton: { groups: skeleton() },
};

function skeleton() {
  const side = (list) => Object.fromEntries(['Left', 'Right'].flatMap((q) => Object.entries(list).map(([k, names]) => [`${k}${q}`, ['bp', names.map((n) => n.replace('%', q.toLowerCase()))]])));
  const wrist = ['scaphoid', 'lunate', 'triquetral', 'pisiform', 'trapezium', 'trapezoid', 'capitate', 'hamate'].map((n) => `% ${n}`);
  const ribs = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'], two = (list, what) => ['right', 'left'].flatMap((q) => list.map((r) => `${q} ${r} ${what}`));
  return [
    { tris: 3200, parts: { skull: ['bp', [...['parietal bone', 'temporal bone', 'maxilla', 'zygomatic bone', 'nasal bone'].flatMap((n) => [`right ${n}`, `left ${n}`]), 'frontal bone', 'occipital bone', 'sphenoid bone', 'gingiva of upper jaw']], jaw: ['bp', ['mandible', 'gingiva of lower jaw']] } },
    { tris: 5200, parts: { spine: ['bp', ['atlas', 'axis', ...ribs.slice(2, 7).map((r) => `${r} cervical vertebra`), ...ribs.map((r) => `${r} thoracic vertebra`), ...ribs.slice(0, 5).map((r) => `${r} lumbar vertebra`)]], discs: ['bp', 'intervertebral disk'] } },
    { tris: 5000, parts: { ribs: ['bp', two(ribs, 'rib')], ribCartilage: ['bp', two(ribs.slice(0, 7), 'costal cartilage')], sternum: ['bp', 'sternum'] } },
    { tris: 1600, parts: { pelvis: ['bp', ['right hip bone', 'left hip bone', 'sacrum']] } },
    { tris: 6400, parts: side({ clavicle: ['% clavicle'], scapula: ['% scapula'], humerus: ['% humerus'], radius: ['% radius'], ulna: ['% ulna'], hand: [...wrist, '% hand'], femur: ['% femur'], patella: ['% patella'], tibia: ['% tibia'], fibula: ['% fibula'], foot: ['% foot'] }) },
  ];
}
