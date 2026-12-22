// Shows the shared models (js/sim/props.js) in the studio, at full quality:
//
//   npm run props -- person tree car            one picture per model in one sheet (test-results/props.png)
//   npm run props -- "person(s,{h:1.7}).walk(1)" "s.box(1,1,1,'wood')"       any expression that returns an Object3D
// Options: dark · low · from:x,y,z (direction of the camera) · zoom:1.4 · out:name · size:600
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { startServer } from '../tests/serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2), flags = args.filter((a) => /^(dark|low|from:.*|zoom:.*|out:.*|size:.*|ground:.*)$/.test(a)), items = args.filter((a) => !flags.includes(a));
const opt = (k) => flags.find((f) => f.startsWith(`${k}:`))?.slice(k.length + 1);
if (!items.length) { console.error('usage: npm run props -- <model | expression> … [dark] [low] [from:1,0.6,1.6] [zoom:1]'); process.exit(2); }
const server = await startServer(0), browser = await chromium.launch(), size = Number(opt('size') || 460);
try {
  const page = await (await browser.newContext({ viewport: { width: Math.min(4, items.length) * size, height: Math.ceil(items.length / 4) * size }, colorScheme: flags.includes('dark') ? 'dark' : 'light' })).newPage();
  page.on('pageerror', (e) => console.error('ERROR', e.message)); page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|queueSerial/.test(m.text()) && console.error(m.type(), m.text().slice(0, 300)));
  await page.addInitScript((low) => { localStorage.setItem('around-us:renderer', 'webgl'); localStorage.setItem('around-us:quality', low ? 'low' : 'high'); }, flags.includes('low'));
  await page.goto(`http://127.0.0.1:${server.address().port}/science-around-us/about/`);
  await page.evaluate(async ({ items, from, zoom, size }) => {
    document.body.innerHTML = `<div id="sheet" style="display:grid;grid-template-columns:repeat(${Math.min(4, items.length)},${size}px)"></div>`;
    document.body.style.margin = 0;
    const [{ mountSim, THREE }, { createLab }, props] = await Promise.all([import('/science-around-us/js/sim/engine.js'), import('/science-around-us/js/kit.js'), import('/science-around-us/js/sim/props.js')]);
    for (const item of items) {
      const stage = document.createElement('div'), box = document.createElement('div'); stage.style.cssText = `width:${size}px;height:${size}px;overflow:hidden`; document.body.append(stage);
      const lab = createLab({ stage, controls: document.createElement('div'), field: 'physics' });
      let object, scene;
      const make = new Function('s', 'THREE', ...Object.keys(props), `return ${/^[a-zA-Z]+$/.test(item) ? `${item}(s)` : item}`);
      const spec = { id: '_props', label: 'A model from the shared collection, shown for checking', views: { home: { from: [3, 2, 5], at: [0, 0, 0] } }, shadow: 3, params: {}, build(s) { scene = s; object = make(s, THREE, ...Object.values(props)); s.root.add(object); s.box0 = new THREE.Box3().setFromObject(object); s.ground(s.box0.min.y); return {}; } };
      const sim = await mountSim(lab, spec, { aspect: 1, minHeight: size, maxHeight: size, spots: false });
      if (object.ready) { await Promise.race([object.ready, new Promise((done) => setTimeout(done, 15000))]); scene.box0.setFromObject(object, true); } // models from files
      const b = scene.box0, c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() / 2, d = new THREE.Vector3(...from).normalize().multiplyScalar((r / Math.sin((16 * Math.PI) / 180)) / zoom);
      scene.key.shadow.camera.left = scene.key.shadow.camera.bottom = -r * 1.6; scene.key.shadow.camera.right = scene.key.shadow.camera.top = r * 1.6; scene.key.shadow.camera.far = r * 20; scene.key.position.set(0.55, 1, 0.65).normalize().multiplyScalar(r * 6).add(c); scene.key.target.position.copy(c); scene.key.shadow.camera.updateProjectionMatrix();
      sim.view({ from: c.clone().add(d).toArray(), at: c.toArray() }, 0);
      lab.setPaused(true);
      for (let i = 0; i < 4; i++) { sim.advance(0.05); sim.draw(); await new Promise((q) => setTimeout(q, 250)); }
      const shot = document.createElement('canvas'); shot.width = shot.height = size; const src = stage.querySelector('canvas'); sim.draw(); shot.getContext('2d').drawImage(src, 0, 0, size, size);
      const cell = document.createElement('div'); cell.style.cssText = `position:relative;width:${size}px;height:${size}px;font:12px sans-serif`; const tag = document.createElement('span'); tag.textContent = item.slice(0, 60); tag.style.cssText = 'position:absolute;left:6px;top:4px;opacity:.6'; cell.append(shot, tag); document.querySelector('#sheet').append(cell);
      lab.dispose?.(); stage.remove();
    }
  }, { items, from: (opt('from') || '1,0.55,1.7').split(',').map(Number), zoom: Number(opt('zoom') || 1), size });
  await mkdir(new URL('../test-results/', import.meta.url), { recursive: true });
  const out = new URL(`../test-results/${opt('out') || 'props'}.png`, import.meta.url).pathname;
  await page.locator('#sheet').screenshot({ path: out }); console.log(out);
} finally { await browser.close(); server.close(); }
