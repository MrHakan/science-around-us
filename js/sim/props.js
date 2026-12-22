// Ready-made models built from the shapes in shapes.js and the clay in sculpt.js, so every scene shares one
// look: museum models with real materials, standing on paper. Each function takes the sim's `s` and returns
// an Object3D that is not yet in the scene (use s.add). Sizes are in scene units; models stand on y = 0
// unless noted. See them with: npm run props -- person tree car
export * from './props/life.js';
export * from './props/places.js';
export * from './props/lab.js';
export * from './props/nature.js';
