import { clamp, fmt, label, arrow, TAU } from '../kit.js';

// 2-D bead-spring polymer network between a fixed left clamp and a movable right clamp.
// Backbone bonds hold each chain together; optional cross-links bridge different chains;
// short-range cohesion weakens with temperature so unlinked chains soften and flow when heated.

const LX = 20.0;
const LY = 10.6;
const X_LEFT = 1.4;
const X_REST = 11.4;
const X_PULL = 17.6;
const Y_MIN = 1.4;
const Y_MAX = LY - 1.4;
const TOTAL_TARGET = 72;
const R0 = 0.86;

export default {
  id: 'polymers',
  title: 'Polymers and plastics',
  field: 'chemistry',
  simple: [
    'Polymers are giant molecules built by linking thousands of small repeating units into long chains.',
    'How long the chains are, and whether bridges tie chains together, decides if a material is soft, stretchy, tough or rigid.',
    'Both plastics and living things rely on polymers, from shopping bags and tyres to cotton, wool, proteins and DNA.',
  ],
  sections: [
    {
      title: 'Giant molecules made of repeating links',
      body: `<p>Pick up a plastic bag, a rubber band and a cotton shirt. They feel nothing alike, yet all three are built the same way.</p>
      <p>Each is made of <span class="term" data-def="A very large molecule built from many small repeating units linked into a long chain.">polymers</span>. Every polymer starts with small molecules called <span class="term" data-def="A small molecule that can link with many others to build a long polymer chain.">monomers</span>. Chemical bonds join them end to end like beads on a string, often tens of thousands of units long.</p>
      <p>Nature invented polymers long before factories did. Starch and plant fibres are long chains of sugar units. Proteins are chains of amino acids, and DNA is a polymer that stores genetic instructions. Natural rubber, silk and wool are polymers too.</p>`,
    },
    {
      title: 'Why long chains feel tough',
      body: `<p>Short chains slide past each other easily, like cooked macaroni coated in oil. Candle wax and light oils have short carbon chains, so they melt easily and feel soft.</p>
      <p>Make those same chains thousands of units long and they tangle like a bowl of long spaghetti. Neighbouring chains cling along their length, so pulling them apart takes real force. That is why a thin polyethylene bag can carry heavy groceries without snapping.</p>
      <p>Synthetic plastics use different monomers for different jobs. Polyethylene is the most-produced plastic and makes bags and milk bottles. Other common plastics include polyester drink bottles, water pipes and nylon fibres.</p>`,
    },
    {
      title: 'Melting versus springing back',
      body: `<p>Warm a plastic bottle in hot water and it softens. In a <span class="term" data-def="A polymer made of separate tangled chains that softens when heated and can be remoulded.">thermoplastic</span>, separate chains are held together only by weak attractions. Heat makes the chains jiggle faster so they slide past one another and can be reshaped.</p>
      <p>Now think of a car tyre. Tyre rubber is warmed with sulfur so strong chemical bridges called <span class="term" data-def="A strong chemical bond that links two different polymer chains together into a single network.">cross-links</span> tie neighbouring chains into one giant net.</p>
      <p>When you pull rubber, the tangled chains straighten out, and the cross-links remember where every chain belongs. Let go and the rubber snaps back. Because cross-links do not break easily when heated, heavily cross-linked polymers — called <span class="term" data-def="A polymer whose chains are locked together by cross-links so it keeps its shape and does not melt when heated.">thermosets</span> — do not melt.</p>`,
    },
    {
      title: 'The problem of plastic waste',
      body: `<p>The same strong carbon chains that make plastics tough and waterproof also make them hard for microbes to break down. Most synthetic plastics linger in the environment for decades or centuries.</p>
      <p>According to global figures for 2019, people produced about 460 million tonnes of plastic in a single year. Of all plastic waste, about 9 percent was recycled, about 19 percent was burned and about 50 percent went to landfills. About 22 percent was mismanaged or leaked into rivers, soil and the sea.</p>
      <p>Sunlight and waves slowly crack discarded plastic into tiny specks called microplastics. Because thermoplastics can be melted and remoulded while thermosets cannot, sorting and recycling mixed plastics remains a hard engineering challenge.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Long before anyone understood polymer chains, Charles Goodyear discovered vulcanisation in 1839 by heating sticky natural rubber with sulfur. Without knowing the chemistry, he had added sulfur cross-links that turned soft gum into tough, elastic rubber.</p>
      <p>For decades many chemists thought rubber, starch and cellulose were loose clumps of small molecules. In 1920 Hermann Staudinger argued instead that they were giant molecules held together by ordinary chemical bonds. Other chemists doubted him at first, but measurements of viscosity and X-ray scattering proved him right, and Staudinger won the 1953 Nobel Prize in Chemistry.</p>
      <p>Once chemists understood chain building, new materials followed quickly. Wallace Carothers and his team made nylon in 1935, the first fully synthetic fibre drawn from long designed polymer chains.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab shows a flat layer of about seventy beads instead of trillions of three-dimensional chains thousands of units long. Real rubber springs back mostly because tangled chains have far more random shapes than stretched ones (an entropy effect), whereas the lab uses simple elastic springs for both backbone bonds and cross-links. Real plastics also vary in branching, crystallinity and chemical side groups, which are left out here so chain length, cross-links and temperature stand out cleanly.</p>`,
    },
  ],
  everyday: [
    'Polyethylene bags are flexible thermoplastics whose long chains stretch and deform before tearing.',
    'Vulcanised rubber tyres have sulfur cross-links that let them grip, flex and spring back without melting on hot roads.',
    'Starch in bread and cellulose in paper are both natural polymers built from repeating glucose sugar units.',
    'Rigid saucepan handles and electrical plugs use cross-linked thermosets so they stay solid near heat.',
  ],
  misconception: {
    wrong: 'Polymers are artificial, factory-made plastics.',
    right: 'Many of the most important polymers are natural. Your own body is built from polymers, including proteins, DNA and glycogen, and plants are built from cellulose and starch.',
  },
  relation: {
    formula: '<i>n</i> CH<sub>2</sub>=CH<sub>2</sub> &nbsp;→&nbsp; –(CH<sub>2</sub>–CH<sub>2</sub>)<sub><i>n</i></sub>–',
    meaning: 'Many ethylene monomer molecules (n can be tens of thousands) open their double bonds and join end to end to form one long polyethylene chain.',
  },
  tryThis: [
    'Click “Pull and release” with the starting settings (long chains, cross-links). The sample stretches and snaps nearly all the way back like rubber.',
    'Set Cross-links to 0 and click “Pull and release”. The long tangled chains stretch out and only partly recover, like a plastic bag.',
    'With Cross-links still at 0, raise Temperature to 120 °C and pull again. Heat weakens chain grip so the thermoplastic softens and flows.',
    'Lower Chain length to 2 and pull. Short chains cannot hold together and flow apart with almost no recovery.',
  ],
  predict: {
    question: 'The sample starts as rubber, with cross-links between its long chains. You remove every cross-link, then stretch it and let go. What happens?',
    options: ['It springs back fully, because long chains are elastic', 'It stays partly stretched, because the chains slide apart', 'It breaks into short pieces and falls apart'],
    answer: 1,
    check: 'Set “Cross-links” to 0, click “Pull and release”, and compare “Recovery after pull” with the starting settings.',
    explain: 'Without cross-links, the tangled chains slide past one another while stretched, so they only partly recover, like a plastic bag. Cross-links tie every chain back to its place, so rubber springs back.',
  },
  quiz: [
    {
      q: 'A cotton T-shirt, a wooden spoon and a slice of bread lie on the table. What do they have in common?',
      options: ['They are built from natural polymers made of sugar units', 'They contain no polymers, because they are natural', 'They contain plastic fibres added in factories'],
      answer: 0,
      why: 'Cotton and wood are built largely from cellulose, and bread is rich in starch. Both are long chains of glucose sugar units. Polymers are not only factory-made: nature built them first.',
    },
    {
      q: 'Candle wax crumbles and melts easily, yet a thin plastic bag holds heavy shopping. Both are carbon chains. What makes the bag strong?',
      options: ['Its carbon atoms are packed much more tightly', 'Its chains are much longer, so they tangle and cling', 'Its chains are tied together by sulfur, like a tyre'],
      answer: 1,
      why: 'Wax chains are short and slide past each other easily. Bag chains are thousands of units long, so they tangle like spaghetti and cling along their length. Pulling them apart takes real force.',
    },
    {
      q: 'A plastic drink bottle can be melted and remoulded into new things, but an old car tyre cannot. Why?',
      options: ['Tyre rubber would melt too, but only at a far higher heat', 'Tyre rubber is natural, while bottle plastic is factory-made', 'Cross-links tie the tyre’s chains into one net that does not melt'],
      answer: 2,
      why: 'A bottle is a thermoplastic: its separate chains are held only by weak attractions, so heat lets them slide and be reshaped. Tyre rubber is cross-linked into one giant net, so it does not melt.',
    },
  ],
  sources: [
    { title: 'OpenStax Organic Chemistry, ch. 31 — Synthetic Polymers', url: 'https://openstax.org/books/organic-chemistry/pages/31-why-this-chapter' },
    { title: 'Nobel Prize in Chemistry 1953 — Hermann Staudinger', url: 'https://www.nobelprize.org/prizes/chemistry/1953/staudinger/facts/' },
    { title: 'Our World in Data — Plastic Pollution', url: 'https://ourworldindata.org/plastic-pollution' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, minHeight: 280, maxHeight: 500, label: 'Polymer bead-spring chains held between two clamps, showing stretching and recovery' });
    const rand = lab.rng(17);

    let chainLen = 12;
    let targetLinks = 10;
    let tempC = 25;

    let beads = [];
    let bonds = [];
    let links = [];

    let gripX = X_REST;
    let gripVx = 0;
    let peakGripX = X_REST;
    let tested = false;
    let dragging = false;
    let pullPhase = 'idle'; // 'idle' | 'pulling' | 'holding'
    let pullTimer = 0;
    let lastRecovery = null;

    function buildSample() {
      const r = lab.rng(100 + chainLen * 31 + targetLinks * 7);
      beads = [];
      bonds = [];
      links = [];
      gripX = X_REST;
      gripVx = 0;
      peakGripX = X_REST;
      tested = false;
      pullPhase = 'idle';
      lastRecovery = null;

      const numChains = Math.max(1, Math.floor(TOTAL_TARGET / chainLen));
      const cols = Math.max(2, Math.ceil(Math.sqrt(numChains * 1.6)));
      const rows = Math.max(1, Math.ceil(numChains / cols));

      for (let ch = 0; ch < numChains; ch++) {
        // Place each chain snaking across the sample so long chains tangle and reach both clamps.
        let cx, cy, angle;
        if (chainLen >= 6) {
          // Span horizontally with wavy random bends so chains naturally interweave across the width.
          const yBand = Y_MIN + 0.5 + ((ch + 0.5) / numChains) * (Y_MAX - Y_MIN - 1.0);
          const dir = ch % 2 === 0 ? 1 : -1;
          cx = dir > 0 ? X_LEFT + 0.35 + r.range(0, 1.4) : X_REST - 0.35 - r.range(0, 1.4);
          cy = clamp(yBand + r.range(-0.5, 0.5), Y_MIN + 0.4, Y_MAX - 0.4);
          angle = dir > 0 ? r.range(-0.45, 0.45) : Math.PI + r.range(-0.45, 0.45);
        } else {
          const col = ch % cols;
          const row = Math.floor(ch / cols);
          cx = X_LEFT + 0.7 + ((col + 0.5) / cols) * (X_REST - X_LEFT - 1.4) + r.range(-0.3, 0.3);
          cy = Y_MIN + 0.6 + ((row + 0.5) / rows) * (Y_MAX - Y_MIN - 1.2) + r.range(-0.3, 0.3);
          angle = r.range(0, TAU);
        }

        const startIdx = beads.length;
        for (let k = 0; k < chainLen; k++) {
          if (k > 0) {
            angle += r.range(-0.65, 0.65);
            let nx = cx + Math.cos(angle) * R0;
            let ny = cy + Math.sin(angle) * R0;
            if (nx < X_LEFT + 0.3) { nx = X_LEFT + 0.35; angle = r.range(-0.7, 0.7); }
            if (nx > X_REST - 0.3) { nx = X_REST - 0.35; angle = Math.PI + r.range(-0.7, 0.7); }
            if (ny < Y_MIN + 0.35) { ny = Y_MIN + 0.4; angle = Math.abs(angle); }
            if (ny > Y_MAX - 0.35) { ny = Y_MAX - 0.4; angle = -Math.abs(angle); }
            cx = nx; cy = ny;
          }
          beads.push({
            x: clamp(cx, X_LEFT + 0.25, X_REST - 0.25),
            y: clamp(cy, Y_MIN + 0.3, Y_MAX - 0.3),
            vx: 0, vy: 0, fx: 0, fy: 0,
            chain: ch,
            pinLeft: false,
            pinRight: false,
            leftOffX: 0,
            rightOffX: 0,
          });
          if (k > 0) {
            bonds.push([startIdx + k - 1, startIdx + k]);
          }
        }
      }

      // Grip beads near the left and right clamps.
      const leftZone = X_LEFT + 1.4;
      const rightZone = X_REST - 1.4;
      let leftCount = 0;
      let rightCount = 0;
      for (const b of beads) {
        if (b.x <= leftZone) { b.pinLeft = true; b.leftOffX = b.x - X_LEFT; leftCount++; }
        else if (b.x >= rightZone) { b.pinRight = true; b.rightOffX = b.x - X_REST; rightCount++; }
      }
      // Guarantee at least 3 beads on each clamp even for small/sparse arrangements.
      if (leftCount < 3) {
        const sorted = [...beads].sort((a, b) => a.x - b.x);
        for (let i = 0; i < Math.min(4, sorted.length); i++) {
          sorted[i].pinLeft = true; sorted[i].leftOffX = sorted[i].x - X_LEFT;
        }
      }
      if (rightCount < 3) {
        const sorted = [...beads].sort((a, b) => b.x - a.x);
        for (let i = 0; i < Math.min(4, sorted.length); i++) {
          sorted[i].pinRight = true; sorted[i].rightOffX = sorted[i].x - X_REST;
        }
      }

      // Build cross-links between nearby beads on DIFFERENT chains, spread across x so the network spans well.
      if (targetLinks > 0 && numChains > 1) {
        const candidates = [];
        for (let i = 0; i < beads.length; i++) {
          for (let j = i + 1; j < beads.length; j++) {
            if (beads[i].chain === beads[j].chain) continue;
            const dx = beads[i].x - beads[j].x;
            const dy = beads[i].y - beads[j].y;
            const d = Math.hypot(dx, dy);
            if (d < 2.6) candidates.push({ i, j, d, midX: 0.5 * (beads[i].x + beads[j].x) });
          }
        }
        candidates.sort((a, b) => a.d - b.d);
        const usedBead = new Set();
        const usedChainPair = new Set();
        // First pass: prefer distinct chain pairs for strong spanning connectivity.
        for (const cand of candidates) {
          if (links.length >= targetLinks) break;
          if (usedBead.has(cand.i) || usedBead.has(cand.j)) continue;
          const pairKey = `${Math.min(beads[cand.i].chain, beads[cand.j].chain)}-${Math.max(beads[cand.i].chain, beads[cand.j].chain)}`;
          if (usedChainPair.has(pairKey)) continue;
          usedBead.add(cand.i);
          usedBead.add(cand.j);
          usedChainPair.add(pairKey);
          links.push({ i: cand.i, j: cand.j, rest: clamp(cand.d, 0.85, 1.9) });
        }
        // Second pass: fill remaining requested cross-links.
        for (const cand of candidates) {
          if (links.length >= targetLinks) break;
          if (usedBead.has(cand.i) || usedBead.has(cand.j)) continue;
          usedBead.add(cand.i);
          usedBead.add(cand.j);
          links.push({ i: cand.i, j: cand.j, rest: clamp(cand.d, 0.85, 1.9) });
        }
      }

      // Settle briefly so initial state looks relaxed and crisp.
      for (let s = 0; s < 35; s++) stepPhysics(0.012, true);
      updateReadouts();
    }

    function stepPhysics(dt, settling = false) {
      const n = beads.length;
      for (let i = 0; i < n; i++) { beads[i].fx = 0; beads[i].fy = 0; }

      // Temperature weakens intermolecular attraction and viscosity, and adds thermal jiggle.
      const heatFrac = clamp((tempC - 15) / 135, 0, 1);
      const cohStrength = 7.5 * (1 - 0.86 * heatFrac);
      const viscPair = 2.4 * (1 - 0.85 * heatFrac);
      const thermKick = settling || lab.reducedMotion ? 0 : (0.9 + 5.2 * heatFrac);

      // 1. Backbone covalent bonds (strong, do not melt)
      const kBond = 120;
      for (let b = 0; b < bonds.length; b++) {
        const [i, j] = bonds[b];
        const a = beads[i], c = beads[j];
        const dx = c.x - a.x, dy = c.y - a.y;
        const d = Math.hypot(dx, dy) || 1e-4;
        const f = clamp(kBond * (d - R0), -90, 90) / d;
        a.fx += f * dx; a.fy += f * dy;
        c.fx -= f * dx; c.fy -= f * dy;
      }

      // 2. Covalent cross-links (strong bridges between different chains, resist heat)
      const kLink = 105;
      for (let l = 0; l < links.length; l++) {
        const { i, j, rest } = links[l];
        const a = beads[i], c = beads[j];
        const dx = c.x - a.x, dy = c.y - a.y;
        const d = Math.hypot(dx, dy) || 1e-4;
        const f = clamp(kLink * (d - rest), -95, 95) / d;
        a.fx += f * dx; a.fy += f * dy;
        c.fx -= f * dx; c.fy -= f * dy;
      }

      // 3. Pairwise short-range repulsion + temperature-sensitive cohesion + neighbour drag (entanglement)
      for (let i = 0; i < n; i++) {
        const a = beads[i];
        for (let j = i + 1; j < n; j++) {
          const c = beads[j];
          const dx = c.x - a.x, dy = c.y - a.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 3.6) continue;
          const d = Math.sqrt(d2) || 1e-4;
          if (d < 0.78) {
            const rep = 45 * (0.78 - d) / d;
            a.fx -= rep * dx; a.fy -= rep * dy;
            c.fx += rep * dx; c.fy += rep * dy;
          } else if (d < 1.85 && a.chain !== c.chain) {
            // Smooth van der Waals attraction between chains
            const s = (1.85 - d) / (1.85 - 0.78);
            const att = cohStrength * s * (1 - s) * 4 / d;
            a.fx += att * dx; a.fy += att * dy;
            c.fx -= att * dx; c.fy -= att * dy;
            // Entanglement friction resists sliding past neighbours when cool
            const dvx = c.vx - a.vx, dvy = c.vy - a.vy;
            a.fx += viscPair * s * dvx; a.fy += viscPair * s * dvy;
            c.fx -= viscPair * s * dvx; c.fy -= viscPair * s * dvy;
          }
        }
      }

      // 4. Left & right clamp springs
      let rightNetFx = 0;
      const kClamp = 110;
      for (let i = 0; i < n; i++) {
        const b = beads[i];
        if (b.pinLeft) {
          const tx = X_LEFT + clamp(b.leftOffX, 0.2, 1.3);
          b.fx += kClamp * (tx - b.x);
        }
        if (b.pinRight) {
          const tx = gripX + clamp(b.rightOffX, -1.3, -0.2);
          const fGrip = clamp(kClamp * (tx - b.x), -80, 80);
          b.fx += fGrip;
          rightNetFx -= fGrip; // equal and opposite force on the movable clamp
        }
      }

      // 5. Integrate beads with damping & box walls
      const drag = 5.2;
      for (let i = 0; i < n; i++) {
        const b = beads[i];
        const jx = thermKick ? rand.gauss() * thermKick : 0;
        const jy = thermKick ? rand.gauss() * thermKick : 0;
        b.vx = clamp(b.vx + (b.fx - drag * b.vx + jx) * dt, -14, 14);
        b.vy = clamp(b.vy + (b.fy - drag * b.vy + jy) * dt, -14, 14);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x < X_LEFT + 0.2) { b.x = X_LEFT + 0.2; b.vx = Math.abs(b.vx) * 0.3; }
        if (b.x > LX - 0.5) { b.x = LX - 0.5; b.vx = -Math.abs(b.vx) * 0.3; }
        if (b.y < Y_MIN + 0.2) { b.y = Y_MIN + 0.2; b.vy = Math.abs(b.vy) * 0.3; }
        if (b.y > Y_MAX - 0.2) { b.y = Y_MAX - 0.2; b.vy = -Math.abs(b.vy) * 0.3; }
      }

      // 6. Integrate movable right clamp when free (not pulling / dragging)
      if (!settling && !dragging && pullPhase === 'idle') {
        const clampMass = 4.5;
        const clampDrag = 6.0;
        const ax = (rightNetFx - clampDrag * gripVx) / clampMass;
        gripVx = clamp(gripVx + ax * dt, -12, 12);
        gripX = clamp(gripX + gripVx * dt, X_REST - 0.4, LX - 1.1);
      }
    }

    function materialType() {
      if (chainLen <= 3 && links.length < 4) return 'Short chains (wax / oil)';
      if (links.length >= 6) return tempC > 95 ? 'Cross-linked (won’t melt)' : 'Cross-linked rubber';
      if (links.length >= 1) return 'Lightly linked polymer';
      return tempC > 85 ? 'Soft melted thermoplastic' : 'Thermoplastic (tangled)';
    }

    const lenSlider = lab.slider({
      label: 'Chain length',
      min: 1, max: 18, step: 1, value: chainLen, unit: 'units', digits: 0,
      hint: '1 = loose monomers, 18 = long tangled chains.',
      onInput: (v) => { chainLen = Math.round(v); buildSample(); },
    });

    const linkSlider = lab.slider({
      label: 'Cross-links',
      min: 0, max: 20, step: 1, value: targetLinks, unit: 'bridges', digits: 0,
      hint: 'Chemical bridges tying different chains together.',
      onInput: (v) => { targetLinks = Math.round(v); buildSample(); },
    });

    const tempSlider = lab.slider({
      label: 'Temperature',
      min: 0, max: 150, step: 5, value: tempC, unit: '°C', digits: 0,
      onInput: (v) => { tempC = v; updateReadouts(); },
    });

    lab.buttons([
      {
        label: 'Pull and release',
        kind: 'primary',
        onClick: () => {
          pullPhase = 'pulling';
          pullTimer = 0;
          peakGripX = X_REST;
          tested = true;
        },
      },
      {
        label: 'Wax',
        onClick: () => {
          chainLen = 2; targetLinks = 0; tempC = 25;
          lenSlider.value = chainLen; linkSlider.value = targetLinks; tempSlider.value = tempC;
          buildSample();
        },
      },
      {
        label: 'Plastic',
        onClick: () => {
          chainLen = 12; targetLinks = 0; tempC = 25;
          lenSlider.value = chainLen; linkSlider.value = targetLinks; tempSlider.value = tempC;
          buildSample();
        },
      },
      {
        label: 'Rubber',
        onClick: () => {
          chainLen = 12; targetLinks = 12; tempC = 25;
          lenSlider.value = chainLen; linkSlider.value = targetLinks; tempSlider.value = tempC;
          buildSample();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'len', label: 'Average chain length' },
      { key: 'links', label: 'Cross-links' },
      { key: 'type', label: 'Behaves like' },
      { key: 'rec', label: 'Recovery after pull' },
    ]);

    lab.caption('Each dot is a monomer unit linked into chains. Drag the right clamp or click “Pull and release” to test how the polymer stretches and recovers.');

    function updateReadouts() {
      out.set('len', `${chainLen} ${chainLen === 1 ? 'unit' : 'units'}`);
      out.set('links', `${links.length} ${links.length === 1 ? 'bridge' : 'bridges'}`);
      out.set('type', materialType());
      if (tested && peakGripX > X_REST + 0.5) {
        const stretch = peakGripX - X_REST;
        const rec = clamp(1 - Math.max(0, gripX - X_REST) / stretch, 0, 1) * 100;
        lastRecovery = rec;
        out.set('rec', pullPhase === 'idle' && !dragging ? fmt(rec, 0, '%') : 'Pulling…');
      } else {
        out.set('rec', 'Pull to test');
      }
    }

    // Coordinate mapping helper for rendering and drag hit-testing.
    function layout(w, h) {
      const padX = 14;
      const top = 34;
      const bot = 44;
      const sx = (w - 2 * padX) / LX;
      const sy = (h - top - bot) / LY;
      const s = Math.min(sx, sy);
      const ox = (w - LX * s) / 2;
      const oy = top + (h - top - bot - LY * s) / 2;
      return { s, ox, oy, toX: (x) => ox + x * s, toY: (y) => oy + y * s, fromX: (px) => (px - ox) / s };
    }

    lab.drag(view, {
      hit(px, py) {
        const L = layout(view.w, view.h);
        const gx = L.toX(gripX);
        if (Math.abs(px - gx) <= 26 && py >= L.toY(Y_MIN) - 10 && py <= L.toY(Y_MAX) + 10) return 'grip';
        return null;
      },
      move(_item, px) {
        const L = layout(view.w, view.h);
        dragging = true;
        pullPhase = 'idle';
        gripX = clamp(L.fromX(px), X_REST, LX - 1.1);
        gripVx = 0;
        if (gripX > peakGripX) peakGripX = gripX;
        if (peakGripX > X_REST + 0.5) tested = true;
      },
      end() {
        dragging = false;
      },
      keys: () => {
        const L = layout(view.w, view.h);
        return [{ item: 'grip', x: L.toX(gripX), y: (L.toY(Y_MIN) + L.toY(Y_MAX)) / 2, label: 'Right clamp (right arrow pulls)' }];
      },
    });

    buildSample();

    let frame = 0;
    lab.loop((dt) => {
      if (pullPhase === 'pulling') {
        pullTimer += dt;
        const p = clamp(pullTimer / 0.85, 0, 1);
        const ease = 1 - Math.pow(1 - p, 2);
        gripX = X_REST + (X_PULL - X_REST) * ease;
        gripVx = 0;
        peakGripX = Math.max(peakGripX, gripX);
        if (p >= 1) { pullPhase = 'holding'; pullTimer = 0; }
      } else if (pullPhase === 'holding') {
        pullTimer += dt;
        gripX = X_PULL;
        gripVx = 0;
        if (pullTimer >= 0.35) { pullPhase = 'idle'; }
      }

      const sub = 6;
      const subDt = Math.min(dt, 0.03) / sub;
      for (let k = 0; k < sub; k++) stepPhysics(subDt, false);

      draw();
      if (frame++ % 8 === 0) updateReadouts();
    });

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const L = layout(w, h);
      const { s, toX, toY } = L;

      // Top title and legend
      label(ctx, materialType(), 14, 21, { color: c.ink, size: 13, weight: 600 });
      const legY = 20;
      const compact = w < 440;
      if (!compact) {
        // Inline legend at top right
        ctx.fillStyle = c.accent;
        ctx.beginPath(); ctx.arc(w - 172, legY - 4, 4, 0, TAU); ctx.fill();
        label(ctx, 'Monomers', w - 163, legY, { color: c.muted, size: 11 });
        ctx.strokeStyle = c.hot;
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(w - 94, legY - 4); ctx.lineTo(w - 78, legY - 4); ctx.stroke();
        label(ctx, 'Cross-links', w - 73, legY, { color: c.muted, size: 11 });
      }

      // Chamber floor/ceiling guides
      const boxTop = toY(Y_MIN);
      const boxBot = toY(Y_MAX);
      const leftPx = toX(X_LEFT);
      const restPx = toX(X_REST);
      const gripPx = toX(gripX);

      ctx.fillStyle = c.paper;
      ctx.fillRect(leftPx, boxTop, toX(LX - 0.4) - leftPx, boxBot - boxTop);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(leftPx + 0.5, boxTop + 0.5, toX(LX - 0.4) - leftPx, boxBot - boxTop);

      // Dashed reference line for original rest length
      ctx.save();
      ctx.strokeStyle = c.faint;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(restPx + 0.5, boxTop);
      ctx.lineTo(restPx + 0.5, boxBot);
      ctx.stroke();
      ctx.restore();
      label(ctx, 'Rest length', restPx, boxTop - 4, { color: c.faint, size: 11, align: 'center' });

      // Backbone bonds
      const chainPalette = [c.accent, c.physics, c.biology, c.earth];
      ctx.lineCap = 'round';
      for (let b = 0; b < bonds.length; b++) {
        const [i, j] = bonds[b];
        const a = beads[i], d = beads[j];
        ctx.strokeStyle = chainPalette[a.chain % chainPalette.length];
        ctx.lineWidth = Math.max(2, s * 0.14);
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.moveTo(toX(a.x), toY(a.y));
        ctx.lineTo(toX(d.x), toY(d.y));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Cross-link bridges (high-contrast warm colour with thick stroke)
      for (let l = 0; l < links.length; l++) {
        const { i, j } = links[l];
        const a = beads[i], d = beads[j];
        ctx.strokeStyle = c.hot;
        ctx.lineWidth = Math.max(2.4, s * 0.16);
        ctx.beginPath();
        ctx.moveTo(toX(a.x), toY(a.y));
        ctx.lineTo(toX(d.x), toY(d.y));
        ctx.stroke();
      }

      // Monomer beads
      const rBead = clamp(s * 0.24, 3.2, 6.2);
      for (let i = 0; i < beads.length; i++) {
        const b = beads[i];
        ctx.fillStyle = chainPalette[b.chain % chainPalette.length];
        ctx.beginPath();
        ctx.arc(toX(b.x), toY(b.y), rBead, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = c.panel;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Fixed left clamp
      ctx.fillStyle = c.muted;
      ctx.fillRect(leftPx - 8, boxTop - 2, 8, boxBot - boxTop + 4);

      // Movable right clamp + grab handle
      ctx.fillStyle = c.ink;
      ctx.fillRect(gripPx, boxTop - 2, 9, boxBot - boxTop + 4);
      const midY = 0.5 * (boxTop + boxBot);
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.arc(gripPx + 14, midY, 10, 0, TAU);
      ctx.fill();
      // Grip lines inside handle
      ctx.strokeStyle = c.panel;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(gripPx + 12, midY - 4); ctx.lineTo(gripPx + 12, midY + 4);
      ctx.moveTo(gripPx + 16, midY - 4); ctx.lineTo(gripPx + 16, midY + 4);
      ctx.stroke();

      if (pullPhase === 'idle' && !dragging && !tested && gripPx < toX(LX - 3.6)) {
        arrow(ctx, gripPx + 28, midY, gripPx + 50, midY, { color: c.accent, width: 1.8, head: 7 });
        label(ctx, 'Drag', gripPx + 39, midY - 8, { color: c.accent, size: 11, align: 'center', weight: 600 });
      }

      // Bottom stretch/recovery gauge
      const gY = h - 24;
      const gLeft = leftPx;
      const gRight = toX(LX - 0.6);
      const strainPct = Math.max(0, ((gripX - X_REST) / (X_REST - X_LEFT)) * 100);
      const statusText = tested && lastRecovery !== null && pullPhase === 'idle' && !dragging
        ? `Stretch now: ${fmt(strainPct, 0, '%')}   ·   Recovered: ${fmt(lastRecovery, 0, '%')}   ·   ${fmt(tempC, 0, '°C')}`
        : `Stretch: ${fmt(strainPct, 0, '%')}   ·   ${fmt(tempC, 0, '°C')}`;
      label(ctx, statusText, gLeft, gY + 12, { color: c.muted, size: 11.5, font: 'mono' });

      // Mini bar showing current length vs rest length
      const barTop = boxBot + 8;
      ctx.fillStyle = c.rule;
      ctx.fillRect(gLeft, barTop, gRight - gLeft, 4);
      ctx.fillStyle = c.accent;
      ctx.fillRect(gLeft, barTop, Math.max(2, gripPx - gLeft), 4);
      // Marker for peak stretch
      if (peakGripX > X_REST + 0.3) {
        const pk = toX(peakGripX);
        ctx.fillStyle = c.hot;
        ctx.fillRect(pk - 1, barTop - 2, 2, 8);
      }
    }
  },
};
