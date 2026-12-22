// The light of the studio in which every model stands: a soft picture of a room that shines on (and in)
// the models, and the faint shade where things touch. Both are skipped at low quality.
import * as THREE from '../vendor/three.js';

let room = null;

/** A photographer's room: bright ceiling, warm floor, a big lamp at the front right, a strip of light behind. */
export function studioRoom(renderer) {
  if (room?.renderer === renderer) return room.texture;
  const T = THREE.TSL, scene = new THREE.Scene();
  const wall = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide });
  const up = T.normalize(T.positionLocal).y;
  wall.colorNode = T.mix(T.mix(T.vec3(0.42, 0.36, 0.29), T.vec3(0.78, 0.75, 0.7), T.smoothstep(-0.7, 0.05, up)), T.vec3(1.05, 1.07, 1.1), T.smoothstep(0.05, 0.9, up));
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 20), wall));
  const lamp = (w, h, at, power, tint = [1, 1, 1]) => {
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide }); m.colorNode = T.vec3(...tint.map((x) => x * power));
    const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(...at); q.lookAt(0, 0, 0); scene.add(q);
  };
  lamp(7, 7, [7, 11, 8], 7, [1, 0.96, 0.9]);
  lamp(3, 10, [-12, 5, 4], 3.2, [0.9, 0.96, 1]);
  lamp(12, 2.4, [0, 6, -13], 3.5);
  // Tall soft boxes down to the floor: upright metal and glass mirror them as bright stripes.
  lamp(2.6, 18, [-11, -4, 8], 6.5, [0.96, 0.98, 1]);
  lamp(1.2, 18, [13, -4, 4], 5, [1, 0.97, 0.92]);
  const maker = new THREE.PMREMGenerator(renderer);
  const target = maker.fromScene(scene, 0.03);
  maker.dispose();
  scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  room = { renderer, texture: target.texture };
  return room.texture;
}

/** Draws the scene with soft shade in corners and under things (ground-truth ambient occlusion). */
export function shadedPipeline(renderer, scene, camera, { reach = 0.6, strength = 0.8 } = {}) {
  const T = THREE.TSL, pipe = new THREE.RenderPipeline(renderer);
  const before = T.pass(scene, camera, { samples: 0 });
  before.transparent = false;
  before.setMRT(T.mrt({ output: T.normalView }));
  const depth = before.getTextureNode('depth');
  const shade = THREE.ao(depth, before.getTextureNode(), camera);
  shade.resolutionScale = 0.5; shade.radius.value = reach; shade.thickness.value = reach * 1.6; shade.samples.value = 12;
  // The shade is grainy: average 4 × 4 neighbours that lie at about the same distance.
  const near = T.reference('near', 'float', camera), far = T.reference('far', 'float', camera), grain = shade.getTextureNode();
  const soft = T.Fn(() => {
    const at = T.screenUV, step = T.vec2(2).div(T.screenSize), z = T.perspectiveDepthToViewZ(depth.sample(at).r, near, far).toVar(), sum = T.float(0).toVar(), all = T.float(0.0001).toVar();
    T.Loop({ start: T.int(-2), end: T.int(2), type: 'int', name: 'i' }, { start: T.int(-2), end: T.int(2), type: 'int', name: 'j' }, ({ i, j }) => {
      const q = at.add(T.vec2(T.float(i).add(0.5), T.float(j).add(0.5)).mul(step));
      const w = T.exp(T.abs(T.perspectiveDepthToViewZ(depth.sample(q).r, near, far).sub(z)).mul(-3 / reach)).add(0.1); // a little of the other side, or edges would shine
      sum.addAssign(grain.sample(q).r.mul(w)); all.addAssign(w);
    });
    return sum.div(all);
  })();
  const beauty = T.pass(scene, camera);
  pipe.outputNode = T.vec4(beauty.rgb.mul(T.mix(T.float(1), soft, strength)), beauty.a);
  return { render: () => pipe.render(), dispose() { pipe.dispose(); before.dispose(); beauty.dispose(); shade.dispose?.(); } };
}
