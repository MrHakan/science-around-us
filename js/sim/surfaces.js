// What everyday materials look like beyond their colour: wood grain, the grit of concrete, the shine of
// metal. The colour always comes from the palette (js/sim/shapes.js), so light and dark theme and the
// meaning of a colour stay as they are; a scan (Poly Haven, CC0) only adds light and shade, relief and
// roughness. The pictures are made by scripts/assets/textures.py.
import * as THREE from '../vendor/three.js';

const HOME = new URL('../../assets/tex/', import.meta.url);
const SIZE = 512;

/**
 * tex: the scan · size: scene units one tile covers · bump, shade: strength of relief and of light and dark ·
 * rough, metal: defaults, used when a model does not say otherwise · grain: the tile has a direction.
 */
export const SURFACES = {
  wood: { tex: 'wood', size: 2.4, bump: 0.5, rough: 0.6, grain: true }, darkwood: { tex: 'darkwood', size: 1.6, bump: 0.7, rough: 0.68, grain: true },
  planks: { tex: 'planks', size: 2.6, bump: 0.8, rough: 0.55, grain: true }, bark: { tex: 'bark', size: 1.1, bump: 1.1, rough: 0.92, grain: true },
  plaster: { tex: 'plaster', size: 1.6, bump: 0.5, rough: 0.9 }, concrete: { tex: 'concrete', size: 1.1, bump: 0.5, rough: 0.88 }, stone: { rough: 0.84 },
  rock: { tex: 'rock', size: 2, bump: 1, rough: 0.9 }, sand: { rough: 0.94 }, soil: { tex: 'soil', size: 1.6, bump: 0.9, rough: 0.97 },
  grass: { tex: 'grass', size: 1.3, bump: 0.9, rough: 0.96 }, foam: { rough: 0.85 }, bricks: { tex: 'bricks', size: 1.2, bump: 0.9, rough: 0.9 }, tiles: { tex: 'tiles', size: 1, bump: 1, rough: 0.8 },
  skin: { tex: 'skin', size: 0.3, bump: 0.5, shade: 0.5, rough: 0.52 },
  steel: { metal: 0.82, rough: 0.34 }, iron: { metal: 0.7, rough: 0.5 }, copper: { metal: 0.85, rough: 0.33 }, gold: { metal: 0.9, rough: 0.28 }, zinc: { metal: 0.75, rough: 0.42 },
  glass: { rough: 0.06, rim: 0.55 }, ice: { rough: 0.18, rim: 0.35 }, water: { rough: 0.1, rim: 0.25 }, deep: { rough: 0.15, rim: 0.2 },
  leaf: { rough: 0.62 }, blood: { rough: 0.38 }, muscle: { rough: 0.45 }, fat: { rough: 0.5 }, bone: { rough: 0.55 },
};

/** Scans that a model asks for with tex: 'sand'. Their names are also everyday colours, so they do not come by themselves. */
export const SCANS = {
  sand: { tex: 'sand', size: 1.4, bump: 0.7, rough: 0.96 }, stone: { tex: 'stone', size: 1.8, bump: 0.8, rough: 0.86 }, snow: { tex: 'snow', size: 1.6, bump: 0.5, rough: 0.85 },
  bone: { tex: 'plaster', size: 0.9, bump: 0.35, shade: 0.6, rough: 0.6 }, fabric: { tex: 'fabric', size: 0.5, bump: 0.6, rough: 0.95 }, leather: { tex: 'skin', size: 0.6, bump: 0.8, rough: 0.6 },
};

// ---------- the scans ----------

const loaded = new Map();
const waiting = new Set();
/** Called when a scan has arrived, so that a paused model shows it as well. */
export const onScan = (fn) => { waiting.add(fn); return () => waiting.delete(fn); };

// Red: brightness (0.5 = the palette colour itself) · green, blue: slope · alpha: roughness.
function scan(name) {
  if (loaded.has(name)) return loaded.get(name);
  const el = document.createElement('canvas'); el.width = el.height = SIZE;
  const ctx = el.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = 'rgb(128,128,128)'; ctx.fillRect(0, 0, SIZE, SIZE);
  const data = new THREE.DataTexture(new Uint8Array(ctx.getImageData(0, 0, SIZE, SIZE).data.buffer.slice(0)), SIZE, SIZE, THREE.RGBAFormat);
  data.wrapS = data.wrapT = THREE.RepeatWrapping;
  data.generateMipmaps = true; data.minFilter = THREE.LinearMipmapLinearFilter; data.magFilter = THREE.LinearFilter; data.anisotropy = 4;
  data.needsUpdate = true;
  loaded.set(name, data);
  const img = new Image();
  img.onload = () => {
    const tall = document.createElement('canvas'); tall.width = SIZE; tall.height = SIZE * 4;
    const c = tall.getContext('2d', { willReadFrequently: true });
    c.drawImage(img, 0, 0);
    const src = c.getImageData(0, 0, SIZE, SIZE * 4).data, out = data.image.data, tile = SIZE * SIZE * 4;
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      const from = ((SIZE - 1 - y) * SIZE + x) * 4, to = (y * SIZE + x) * 4; // rows run upwards in a data texture
      for (let k = 0; k < 4; k++) out[to + k] = src[from + tile * k];
    }
    data.needsUpdate = true;
    waiting.forEach((fn) => fn());
  };
  img.src = new URL(`${name}.webp`, HOME).href;
  return data;
}

// ---------- on the model ----------

/** Lays a scan over a material from three sides (no texture coordinates needed). grain: 'x' | 'y' | 'z'. */
export function dress(material, { tex, size = 1, bump = 0.7, shade = 1 }, grain = 'y') {
  const T = THREE.TSL, map = scan(tex);
  const p = T.positionGeometry.mul(T.modelScale).div(size).toVarying(), n = T.normalize(T.normalGeometry.toVarying()).toVar();
  const w4 = T.abs(n).pow(T.vec3(6)).toVar(), w = w4.div(w4.x.add(w4.y).add(w4.z)).toVar();
  // Which way is "up" on each side: the grain runs along the longest side of the thing.
  const side = (across, along) => T.texture(map, T.vec2(across, along));
  const X = (grain === 'z' ? side(p.y, p.z) : side(p.z, p.y)).toVar(), Y = (grain === 'x' ? side(p.z, p.x) : side(p.x, p.z)).toVar(), Z = (grain === 'x' ? side(p.y, p.x) : side(p.x, p.y)).toVar();
  const mixed = X.mul(w.x).add(Y.mul(w.y)).add(Z.mul(w.z)).toVar();
  const a = X.yz.sub(0.5).mul(w.x), b = Y.yz.sub(0.5).mul(w.y), c = Z.yz.sub(0.5).mul(w.z);
  const lean = (grain === 'z' ? T.vec3(0, a.x, a.y) : T.vec3(0, a.y, a.x)).add(grain === 'x' ? T.vec3(b.y, 0, b.x) : T.vec3(b.x, 0, b.y)).add(grain === 'x' ? T.vec3(c.y, c.x, 0) : T.vec3(c.x, c.y, 0));
  material.colorNode = T.materialColor.mul(T.mix(T.float(1), mixed.x.mul(2), shade));
  // Lean the true normal (also that of a skin that bends with its bones) by the slope of the scan.
  if (bump) { const v = T.normalize(T.normalViewGeometry.add(T.transformNormalToView(T.normalize(n.add(lean.mul(2 * bump))))).sub(T.transformNormalToView(n))); material.normalNode = material.side === THREE.DoubleSide ? v.mul(T.faceDirection) : v; }
  material.roughnessNode = T.clamp(T.materialRoughness.mul(mixed.w.mul(0.7).add(0.55)), 0.05, 1);
  return material;
}

/**
 * A piece of land with several grounds, each a scan seen from above: [{ tex, size, bump, shade, where(height, up) }].
 * `where` gives the weight of a ground from the height of the point and how level it lies (1 = flat), as shader nodes.
 */
export function dressLand(material, grounds) {
  const T = THREE.TSL, p = T.positionGeometry.mul(T.modelScale).toVarying(), n = T.normalize(T.normalGeometry.toVarying()).toVar();
  let all = T.float(0.0001), mixed = T.vec4(0), lean = T.vec3(0), shades = T.float(0);
  for (const { tex, size = 1, bump = 0.8, shade = 1, where } of grounds) {
    const w = T.clamp(where(p.y, n.y, T), 0, 1).toVar(), q = T.texture(scan(tex), p.xz.div(size)).toVar();
    all = all.add(w); mixed = mixed.add(q.mul(w)); shades = shades.add(w.mul(shade));
    lean = lean.add(T.vec3(q.y.sub(0.5), 0, q.z.sub(0.5)).mul(w.mul(2 * bump)));
  }
  material.colorNode = T.materialColor.mul(T.mix(T.float(1), mixed.x.div(all).mul(2), shades.div(all)));
  material.normalNode = T.normalize(T.normalViewGeometry.add(T.transformNormalToView(T.normalize(n.add(lean.div(all))))).sub(T.transformNormalToView(n)));
  material.roughnessNode = T.clamp(T.materialRoughness.mul(mixed.w.div(all).mul(0.7).add(0.55)), 0.05, 1);
  return material;
}

/** Glass, ice and water: clear when you look straight through, brighter towards the rim. */
export function rimmed(material, rim) {
  const T = THREE.TSL, edge = T.float(1).sub(T.abs(T.dot(T.normalView, T.positionViewDirection))).pow(3);
  material.opacityNode = T.mix(T.materialOpacity, T.float(1), edge.mul(rim));
  return material;
}
