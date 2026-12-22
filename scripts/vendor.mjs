// Rebuilds js/vendor/three.js (one minified ES module) and js/vendor/land.js (coastlines) from the
// npm packages pinned in package.json. The results are committed, so the site needs no build and
// loads nothing from other servers.
//
//   npm ci --ignore-scripts && node node_modules/esbuild/install.js && npm run vendor
import { build } from 'esbuild';
import { readFile, writeFile, copyFile } from 'node:fs/promises';
import { feature } from 'topojson-client';

const repo = new URL('../', import.meta.url);
const out = new URL('js/vendor/', repo);

// The add-ons import 'three'; they must share the one copy that is bundled here.
const oneThree = { name: 'one-three', setup(b) { b.onResolve({ filter: /^three$/ }, (a) => b.resolve('three/webgpu', { kind: a.kind, resolveDir: a.resolveDir })); } };

await build({
  stdin: {
    contents: `export * from 'three/webgpu';
export * as TSL from 'three/tsl';
export { ao } from 'three/addons/tsl/display/GTAONode.js';
export { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
`,
    resolveDir: new URL('.', repo).pathname,
  },
  plugins: [oneThree], bundle: true, format: 'esm', minify: true, legalComments: 'none',
  banner: { js: '/* three.js (three/webgpu + three/tsl) — MIT License, © 2010-2026 three.js authors. See three.LICENSE.txt */' },
  outfile: new URL('three.js', out).pathname,
});
await copyFile(new URL('node_modules/three/LICENSE', repo), new URL('three.LICENSE.txt', out));

// Natural Earth 1:110m land polygons (public domain) as rings of whole tenths of a degree.
const topo = JSON.parse(await readFile(new URL('node_modules/world-atlas/land-110m.json', repo), 'utf8'));
const geo = feature(topo, topo.objects.land);
const rings = geo.features.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates))
  .flatMap((poly) => poly).map((ring) => ring.flatMap(([lon, lat]) => [Math.round(lon * 10), Math.round(lat * 10)]));
await writeFile(new URL('land.js', out), `// Coastlines: Natural Earth 1:110m land (public domain, naturalearthdata.com) via the world-atlas package.\n// Each ring is [lon, lat, lon, lat, …] in tenths of a degree.\nexport default ${JSON.stringify(rings)};\n`);
console.log(`vendored three.js and ${rings.length} coastline rings`);
