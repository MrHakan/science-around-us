import { clamp, label, TAU } from '../kit.js';
import { byZ } from '../data/elements.js';

// Stable mass numbers A for elements Z = 1 to 18 (from docs/curriculum.md).
const STABLE_ISOTOPES = {
  1: [1, 2],
  2: [3, 4],
  3: [6, 7],
  4: [9],
  5: [10, 11],
  6: [12, 13],
  7: [14, 15],
  8: [16, 17, 18],
  9: [19],
  10: [20, 21, 22],
  11: [23],
  12: [24, 25, 26],
  13: [27],
  14: [28, 29, 30],
  15: [31],
  16: [32, 33, 34, 36],
  17: [35, 37],
  18: [36, 38, 40],
};

const SHELL_CAPS = [2, 8, 8, 2];

function shellCounts(electrons) {
  const counts = [];
  let rem = electrons;
  for (const cap of SHELL_CAPS) {
    if (rem <= 0) break;
    const take = Math.min(rem, cap);
    counts.push(take);
    rem -= take;
  }
  return counts;
}

function chargeText(charge) {
  if (charge === 0) return '0';
  return charge > 0 ? `+${charge}` : `−${Math.abs(charge)}`;
}

function chargeSup(charge) {
  if (charge === 0) return '';
  if (charge === 1) return '+';
  if (charge === -1) return '−';
  return charge > 0 ? `${charge}+` : `${Math.abs(charge)}−`;
}

export default {
  id: 'atomic-structure',
  title: 'Inside the atom',
  field: 'chemistry',
  simple: [
    'Every atom is built from three tiny pieces: protons and neutrons in the centre, and electrons around the outside.',
    'Protons decide which element it is, neutrons help hold the centre together, and outer electrons drive chemical reactions.',
    'Everything around you — water, table salt, neon signs and your own body — comes from different counts of those three pieces.',
  ],
  sections: [
    {
      title: 'Three building blocks for everything',
      body: `<p>Look around the room: air, wood, glass and your own skin feel nothing alike. Yet every atom in them is built from the same three smaller particles: <span class="term" data-def="A positively charged particle sitting in the central core of an atom.">protons</span>, <span class="term" data-def="An uncharged particle sitting alongside protons in the nucleus, with almost the same mass as a proton.">neutrons</span> and <span class="term" data-def="A tiny, negatively charged particle surrounding the nucleus — about 1 836 times lighter than a proton.">electrons</span>. Everything that separates gold from oxygen or carbon from neon comes down to how many of each are packed together.</p>
      <ul>
        <li><strong>Protons</strong> sit in the central <span class="term" data-def="The tiny, dense core at the centre of an atom, made of protons and neutrons.">nucleus</span> and carry a positive electric charge.</li>
        <li><strong>Neutrons</strong> sit beside the protons and carry no electric charge. Each has almost the same mass as a proton.</li>
        <li><strong>Electrons</strong> surround the nucleus and carry a negative charge. An electron is about 1 836 times lighter than a proton.</li>
      </ul>
      <p>The nucleus holds more than 99.9 percent of the atom’s mass, yet it is about 100 000 times narrower than the atom. If you scaled an atom up to a football stadium, the nucleus would be about the size of a marble on the centre spot.</p>`,
    },
    {
      title: 'Protons name the element, neutrons pick the version',
      body: `<p>The number of protons is the <span class="term" data-def="The number of protons in an atom, which alone decides which element it is.">atomic number</span>, and it alone decides which element an atom is. Any atom with 6 protons is carbon. Add one proton and it becomes nitrogen; remove one and it is boron.</p>
      <p>Atoms of the same element can still carry different numbers of neutrons. These lighter or heavier versions are called <span class="term" data-def="Versions of the same element that have the same number of protons but different numbers of neutrons.">isotopes</span>. Most carbon in nature has 6 protons and 6 neutrons, giving a <span class="term" data-def="The total number of protons and neutrons in an atom’s nucleus.">mass number</span> of 12 (carbon-12). A small share has 7 neutrons (carbon-13), which is also stable. Carbon-14 has 8 neutrons and slowly decays radioactively.</p>
      <p>Because positive protons push one another apart electrically, neutrons help glue the nucleus together through the strong nuclear force. Too few or too many neutrons makes the nucleus unstable.</p>`,
    },
    {
      title: 'Electrons set charge and chemistry',
      body: `<p>In a neutral atom, the number of negative electrons matches the number of positive protons, so the charges cancel. If an atom gains or loses electrons, it becomes a charged <span class="term" data-def="An atom that has gained or lost electrons, leaving it with an overall positive or negative electric charge.">ion</span>. Losing an electron leaves a positive ion, like sodium in table salt; gaining one makes a negative ion, like chloride.</p>
      <p>For the first 18 elements, a simple picture works well: electrons fill layered <span class="term" data-def="Layers around a nucleus that hold set numbers of electrons, filling from the inside out.">shells</span> from the inside out. The first shell holds up to 2 electrons, the second up to 8, and the third up to 8.</p>
      <p>Only the outermost electrons meet neighbouring atoms, so they govern almost all chemical reactions. Elements with a full outer shell — helium (2), neon (2, 8) and argon (2, 8, 8) — barely react at all.</p>`,
    },
    {
      title: 'Symbols and shorthand',
      deeper: true,
      body: `<p>Chemists write the atomic number as <em>Z</em> (protons) and the mass number as <em>A</em> = <em>Z</em> + <em>N</em> (protons plus neutrons). Each proton carries a charge of +1, each neutron 0, and each electron −1.</p>
      <p>When an atom becomes an ion, its net charge is written as a superscript after the symbol: a sodium atom that loses one electron becomes Na<sup>+</sup>, and a chlorine atom that gains one becomes Cl<sup>−</sup>.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>For a century after John Dalton’s atomic theory, atoms were thought to be indivisible. In 1897 J. J. Thomson studied glowing beams inside glass vacuum tubes and showed they were streams of negatively charged particles — electrons — chipped off atoms.</p>
      <p>In 1909 Hans Geiger and Ernest Marsden, working with Ernest Rutherford, fired fast positively charged alpha particles at a sheet of gold foil only a few hundred atoms thick. Almost all passed straight through, yet about one in 8 000 bounced back. In 1911 Rutherford concluded that the positive charge and mass must be concentrated in a tiny, dense core. Niels Bohr then proposed electron shells in 1913 to explain atomic light, and James Chadwick identified the uncharged neutron in 1932.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>To make the nucleus visible, the diagram draws it tens of thousands of times too wide compared with the electron shells. Real electrons do not travel in neat flat circles like miniature planets; quantum mechanics describes them as three-dimensional probability clouds called orbitals. The simple 2, 8, 8 shell pattern also grows more intricate past element 18, and real radioactive decay happens at random with a characteristic half-life rather than merely quivering in place.</p>`,
    },
  ],
  everyday: [
    'Table salt is made of positive sodium ions (one electron short) locked with negative chloride ions (one extra electron).',
    'Radiocarbon dating measures the slow decay of unstable carbon-14 (6 protons, 8 neutrons) to find the age of ancient wood and bone.',
    'Neon signs glow without burning up because neon’s full outer shell of 8 electrons keeps it unreactive.',
    'Heavy water used in some nuclear reactors replaces ordinary hydrogen-1 with deuterium (hydrogen-2, carrying one neutron).',
  ],
  misconception: {
    wrong: 'Electrons orbit the nucleus on fixed circular tracks like tiny planets around the Sun.',
    right: 'Shell rings are a handy counting diagram. Real electrons occupy fuzzy, three-dimensional regions of probability called orbitals.',
  },
  relation: {
    formula: '<i>A</i> = <i>Z</i> + <i>N</i>',
    meaning: 'The mass number A equals the number of protons Z (which identifies the element) plus the number of neutrons N. Net charge equals Z minus the number of electrons.',
  },
  tryThis: [
    'Click “+ Proton” once. Carbon turns into nitrogen right away, and the atom becomes a +1 ion.',
    'Click “Carbon-14” to add two extra neutrons. Watch the badge switch to Unstable and the nucleus start to shake.',
    'Click “Sodium ion” and look at its electron shells (2, 8). It matches the full shells of neutral neon (10 protons, 10 electrons).',
    'Drag a proton, neutron or electron from the bottom tray onto the atom, or drag an outer electron away to remove it.',
  ],
  predict: {
    question: 'The atom on screen is carbon, with 6 protons. You add one more proton to its nucleus. What will the atom be?',
    options: ['A heavier kind of carbon', 'A different element, nitrogen', 'Still carbon, with a charge'],
    answer: 1,
    check: 'Click “+ Proton” once and read the Element readout.',
    explain: 'The number of protons alone decides the element. With 7 protons the atom is nitrogen. It still has 6 electrons, so it is also a +1 ion.',
  },
  quiz: [
    {
      q: 'Carbon-12 and carbon-14 are both carbon, yet carbon-14 is radioactive. What is different about them?',
      options: ['The number of neutrons in the nucleus', 'The number of protons in the nucleus', 'The number of electron shells'],
      answer: 0,
      why: 'Both have 6 protons, which is what makes them carbon. Carbon-14 has 8 neutrons instead of 6, so it is heavier and its nucleus is unstable.',
    },
    {
      q: 'In table salt, each sodium atom carries a positive charge. How did it get that charge?',
      options: ['It gained an extra proton', 'It lost one of its electrons', 'It lost one of its neutrons'],
      answer: 1,
      why: 'Losing a negative electron leaves one more proton than electrons, so the sodium becomes a positive ion. Its protons, and so its element, stay the same.',
    },
    {
      q: 'The neon gas inside a glowing sign does not react with the glass or metal around it. Why not?',
      options: ['Neon is a gas, and gases do not react', 'Neon atoms carry no electric charge', 'Neon has a full outer shell of electrons'],
      answer: 2,
      why: 'Only the outer electrons take part in reactions. Neon’s shells hold 2 and 8 electrons, both full, so it barely gains, loses or shares electrons.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 2 — Atoms, molecules and ions', url: 'https://openstax.org/books/chemistry-2e/pages/2-introduction' },
    { title: 'OpenStax University Physics Vol. 3, ch. 8 — Atomic structure', url: 'https://openstax.org/books/university-physics-volume-3/pages/8-introduction' },
    { title: 'Nobel Prize in Physics 1922 — Niels Bohr', url: 'https://www.nobelprize.org/prizes/physics/1922/bohr/facts/' },
    { title: 'PubChem Periodic Table of Elements', url: 'https://pubchem.ncbi.nlm.nih.gov/periodic-table/' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 300,
      maxHeight: 540,
      label: 'Interactive atom builder showing nucleus protons, neutrons, and electron shells',
    });

    let protons = 6;
    let neutrons = 6;
    let electrons = 6;
    let showShellLabels = true;
    let orbitPhase = 0;

    // Track current drag state for dragging particles from the tray or off the outer shell.
    let dragState = null;

    // Deterministic spiral offsets for nucleons so protons and neutrons interleave cleanly.
    const nucleonLayout = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 48; i++) {
      const r = i === 0 ? 0 : Math.sqrt(i) * 0.72;
      const a = i * golden;
      nucleonLayout.push({ dx: Math.cos(a) * r, dy: Math.sin(a) * r });
    }

    function isStable() {
      const list = STABLE_ISOTOPES[protons] || [];
      return list.includes(protons + neutrons);
    }

    function setCounts(p, n, e) {
      protons = clamp(Math.round(p), 1, 18);
      neutrons = clamp(Math.round(n), 0, 24);
      electrons = clamp(Math.round(e), 0, 20);
      syncReadouts();
      draw();
    }

    const out = lab.readouts([
      { key: 'element', label: 'Element' },
      { key: 'mass', label: 'Mass number' },
      { key: 'charge', label: 'Electric charge' },
      { key: 'stability', label: 'Nucleus' },
      { key: 'shells', label: 'Electron shells' },
    ]);

    lab.buttons([
      { label: '− Proton', onClick: () => setCounts(protons - 1, neutrons, electrons) },
      { label: '+ Proton', kind: 'primary', onClick: () => setCounts(protons + 1, neutrons, electrons) },
    ]);
    lab.buttons([
      { label: '− Neutron', onClick: () => setCounts(protons, neutrons - 1, electrons) },
      { label: '+ Neutron', onClick: () => setCounts(protons, neutrons + 1, electrons) },
    ]);
    lab.buttons([
      { label: '− Electron', onClick: () => setCounts(protons, neutrons, electrons - 1) },
      { label: '+ Electron', onClick: () => setCounts(protons, neutrons, electrons + 1) },
    ]);
    lab.buttons([
      { label: 'Neutral', onClick: () => setCounts(protons, neutrons, protons) },
      { label: 'Carbon-14', onClick: () => setCounts(6, 8, 6) },
      { label: 'Sodium ion', onClick: () => setCounts(11, 12, 10) },
      { label: 'Oxygen-16', onClick: () => setCounts(8, 8, 8) },
    ]);
    lab.toggle({
      label: 'Show shell counts (2, 8, 8)',
      value: showShellLabels,
      onChange: (v) => { showShellLabels = v; draw(); },
    });

    const caption = lab.caption('');

    function syncReadouts() {
      const el = byZ(protons);
      const mass = protons + neutrons;
      const charge = protons - electrons;
      const stable = isStable();
      const shells = shellCounts(electrons);
      out.set('element', `${el.name} (${el.symbol})`);
      out.set('mass', `${mass} (${protons} protons + ${neutrons} neutrons)`);
      const ionKind = charge === 0 ? 'neutral' : charge > 0 ? 'positive ion' : 'negative ion';
      out.set('charge', `${chargeText(charge)} (${ionKind})`);
      out.set('stability', stable ? 'Stable isotope' : 'Unstable (radioactive)');
      out.set('shells', shells.length ? shells.join(', ') : '0');
      caption.set(
        `Showing ${el.name}-${mass}${charge ? ` (${el.symbol}${chargeSup(charge)})` : ''}: ` +
        `${protons} proton${protons === 1 ? '' : 's'}, ${neutrons} neutron${neutrons === 1 ? '' : 's'}, ` +
        `${electrons} electron${electrons === 1 ? '' : 's'}. Drag particles from the bottom tray or use the buttons.`
      );
    }

    // Geometry helper shared between draw() and drag hit-testing.
    function geometry() {
      const { w, h } = view;
      const trayH = 54;
      const topPad = 14;
      const cx = w * 0.52;
      const cy = topPad + (h - trayH - topPad) * 0.5;
      const maxR = Math.min((h - trayH - topPad) * 0.45, w * 0.34);
      const shellRadii = [maxR * 0.40, maxR * 0.68, maxR * 0.94, maxR * 1.12];
      const trayY = h - trayH * 0.52;
      const trayGap = clamp(w * 0.24, 92, 148);
      const wells = [
        { kind: 'proton', label: 'Proton (+)', x: w * 0.5 - trayGap, y: trayY },
        { kind: 'neutron', label: 'Neutron (0)', x: w * 0.5, y: trayY },
        { kind: 'electron', label: 'Electron (−)', x: w * 0.5 + trayGap, y: trayY },
      ];
      return { cx, cy, maxR, shellRadii, trayH, trayY, wells };
    }

    function electronPositions(g) {
      const counts = shellCounts(electrons);
      const pts = [];
      counts.forEach((n, sIdx) => {
        const r = g.shellRadii[sIdx];
        const speed = sIdx % 2 === 0 ? 1 : -0.7;
        const base = orbitPhase * speed + sIdx * 0.65;
        for (let i = 0; i < n; i++) {
          const a = base + (i / n) * TAU - Math.PI / 2;
          pts.push({ x: g.cx + Math.cos(a) * r, y: g.cy + Math.sin(a) * r, shell: sIdx });
        }
      });
      return pts;
    }

    // Keyboard items: one particle per tray well plus one outer electron. Each stays where the
    // arrow keys leave it, and joins the atom (or leaves it) once it gets there.
    const kbItems = [
      { from: 'tray', kind: 'proton', name: 'proton from the tray', kb: true, held: false, x: 0, y: 0 },
      { from: 'tray', kind: 'neutron', name: 'neutron from the tray', kb: true, held: false, x: 0, y: 0 },
      { from: 'tray', kind: 'electron', name: 'electron from the tray', kb: true, held: false, x: 0, y: 0 },
      { from: 'shell', kind: 'electron', name: 'outer electron (move it away to remove it)', kb: true, held: false, x: 0, y: 0 },
    ];

    function kbHome(item, g) {
      if (item.from === 'tray') return g.wells.find((well) => well.kind === item.kind);
      const outerShell = shellCounts(electrons).length - 1;
      return electronPositions(g).find((p) => p.shell === outerShell) || null;
    }

    lab.drag(view, {
      hit(x, y) {
        const g = geometry();
        for (const well of g.wells) {
          if (Math.hypot(x - well.x, y - well.y) <= 28) {
            return { from: 'tray', kind: well.kind, x, y };
          }
        }
        // Check if grabbing an outer-shell electron to pull it off.
        const pts = electronPositions(g);
        const outerShell = Math.max(0, shellCounts(electrons).length - 1);
        for (const p of pts) {
          if (p.shell === outerShell && Math.hypot(x - p.x, y - p.y) <= 22) {
            return { from: 'shell', kind: 'electron', x, y };
          }
        }
        return null;
      },
      move(item, x, y) {
        if (item.kb) {
          for (const other of kbItems) if (other !== item) other.held = false;
          item.held = true;
        }
        item.x = x;
        item.y = y;
        dragState = item;
        draw();
      },
      end(item) {
        const g = geometry();
        const dist = Math.hypot(item.x - g.cx, item.y - g.cy);
        let done = false;
        if (item.from === 'tray') {
          if (item.y < view.h - g.trayH && dist < g.maxR * 1.25) {
            if (item.kind === 'proton') setCounts(protons + 1, neutrons, electrons);
            else if (item.kind === 'neutron') setCounts(protons, neutrons + 1, electrons);
            else if (item.kind === 'electron') setCounts(protons, neutrons, electrons + 1);
            done = true;
          }
        } else if (item.from === 'shell') {
          if (dist > g.maxR * 1.05 || item.y > view.h - g.trayH) {
            setCounts(protons, neutrons, electrons - 1);
            done = true;
          }
        }
        // A keyboard particle stays where it is until it reaches its target.
        if (item.kb && !done) return;
        if (item.kb) item.held = false;
        dragState = null;
        draw();
      },
      keys() {
        const g = geometry();
        const list = [];
        for (const item of kbItems) {
          if (!item.held) {
            const home = kbHome(item, g);
            if (!home) continue;
            item.x = home.x;
            item.y = home.y;
          }
          list.push({ item, x: item.x, y: item.y, label: item.name });
        }
        return list;
      },
    });

    function drawParticle(ctx, x, y, r, fill, stroke, sign, textCol) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      if (sign) {
        label(ctx, sign, x, y + 0.5, { color: textCol, size: Math.max(11, Math.round(r * 1.3)), align: 'center', baseline: 'middle', weight: 700, font: 'mono' });
      }
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const g = geometry();
      const el = byZ(protons);
      const mass = protons + neutrons;
      const charge = protons - electrons;
      const stable = isStable();
      const counts = shellCounts(electrons);
      const compact = w < 440;

      // Subtle tray divider at bottom
      const trayTop = h - g.trayH;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, trayTop + 0.5);
      ctx.lineTo(w, trayTop + 0.5);
      ctx.stroke();

      // Element symbol tile (top-left)
      const tileX = 14, tileY = 14;
      const tileW = compact ? 74 : 90;
      const tileH = compact ? 76 : 90;
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(tileX + 0.5, tileY + 0.5, tileW, tileH, 8);
      ctx.fill();
      ctx.stroke();

      label(ctx, String(mass), tileX + 8, tileY + 18, { color: c.muted, size: 11, font: 'mono', weight: 600 });
      label(ctx, String(protons), tileX + 8, tileY + tileH - 8, { color: c.accent, size: 11, font: 'mono', weight: 600 });
      if (charge !== 0) {
        label(ctx, chargeSup(charge), tileX + tileW - 8, tileY + 18, {
          color: charge > 0 ? c.hot : c.cold, size: 12, align: 'right', font: 'mono', weight: 700,
        });
      }
      label(ctx, el.symbol, tileX + tileW / 2, tileY + tileH * 0.43, {
        color: c.ink, size: compact ? 23 : 27, align: 'center', baseline: 'middle', font: 'serif', weight: 700,
      });
      label(ctx, el.name, tileX + tileW / 2, tileY + tileH * 0.72, {
        color: c.muted, size: 11, align: 'center', baseline: 'middle',
      });

      // Stability badge (top-right)
      const badgeText = stable ? 'Stable' : 'Unstable';
      const badgeCol = stable ? c.good : c.bad;
      const badgeW = stable ? 66 : 78;
      const badgeX = w - badgeW - 14;
      const badgeY = 14;
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = badgeCol;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(badgeX + 0.5, badgeY + 0.5, badgeW, 24, 12);
      ctx.fill();
      ctx.stroke();
      label(ctx, badgeText, badgeX + badgeW / 2, badgeY + 13, {
        color: badgeCol, size: 11, align: 'center', baseline: 'middle', weight: 600,
      });

      // Draw electron shell rings (always show at least 3 shells for context, 4th if occupied)
      const numRings = Math.max(3, counts.length);
      for (let i = 0; i < numRings; i++) {
        const r = g.shellRadii[i];
        const occupied = i < counts.length;
        ctx.save();
        ctx.strokeStyle = occupied ? c.muted : c.rule;
        ctx.globalAlpha = occupied ? 0.55 : 0.45;
        ctx.lineWidth = occupied ? 1.2 : 1;
        ctx.setLineDash(occupied ? [] : [4, 4]);
        ctx.beginPath();
        ctx.arc(g.cx, g.cy, r, 0, TAU);
        ctx.stroke();
        ctx.restore();

        if (showShellLabels && !compact) {
          const cap = SHELL_CAPS[i];
          const used = counts[i] || 0;
          label(ctx, `${used}/${cap}`, g.cx + r * 0.72, g.cy - r * 0.72, {
            color: occupied ? c.muted : c.faint, size: 11, font: 'mono',
          });
        }
      }

      // Build interleaved nucleon list so protons and neutrons mix evenly
      const totalNuc = protons + neutrons;
      const nucleons = [];
      let pLeft = protons, nLeft = neutrons;
      for (let i = 0; i < totalNuc; i++) {
        if (pLeft > 0 && (nLeft === 0 || (i % 2 === 0 && pLeft >= nLeft * 0.5) || pLeft > nLeft)) {
          nucleons.push('p'); pLeft--;
        } else if (nLeft > 0) {
          nucleons.push('n'); nLeft--;
        } else {
          nucleons.push('p'); pLeft--;
        }
      }

      // Subtle vibration if isotope is unstable (disabled under reducedMotion)
      const jitter = !stable && !lab.reducedMotion ? 1.7 : 0;
      const jx = jitter ? Math.sin(orbitPhase * 38) * jitter : 0;
      const jy = jitter ? Math.cos(orbitPhase * 43) * jitter : 0;

      const nucR = clamp(g.maxR * 0.056, 5.5, 8.2);
      const spacing = nucR * 1.48;
      // Draw nucleus soft outline
      const clusterR = Math.max(nucR * 1.8, (Math.sqrt(Math.max(1, totalNuc)) * 0.72) * spacing + nucR + 3);
      ctx.save();
      ctx.fillStyle = c.paper;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(g.cx + jx, g.cy + jy, clusterR, 0, TAU);
      ctx.fill();
      ctx.restore();

      const neutronFill = c.dark ? '#7c766c' : '#9c9588';
      for (let i = 0; i < totalNuc; i++) {
        const off = nucleonLayout[i % nucleonLayout.length];
        const nx = g.cx + jx + off.dx * spacing;
        const ny = g.cy + jy + off.dy * spacing;
        const isP = nucleons[i] === 'p';
        drawParticle(ctx, nx, ny, nucR, isP ? c.hot : neutronFill, c.panel, null, c.panel);
      }

      // Draw electrons on shells
      const pts = electronPositions(g);
      const eR = clamp(g.maxR * 0.044, 5, 6.5);
      for (const p of pts) {
        drawParticle(ctx, p.x, p.y, eR, c.cold, c.panel, null, c.panel);
      }

      // Scale honesty note (bottom-left above tray)
      label(ctx, 'Nucleus enlarged for clarity (~100 000× smaller in reality)', 14, trayTop - 8, {
        color: c.faint, size: 11,
      });

      // Draggable particle wells in bottom tray
      for (const well of g.wells) {
        const col = well.kind === 'proton' ? c.hot : well.kind === 'neutron' ? neutronFill : c.cold;
        const sign = well.kind === 'proton' ? '+' : well.kind === 'neutron' ? '0' : '−';
        const dotX = compact ? well.x - 26 : well.x - 36;
        drawParticle(ctx, dotX, well.y, 10, col, c.panel, sign, c.paper);
        label(ctx, compact ? well.kind[0].toUpperCase() + well.kind.slice(1) : well.label, dotX + 16, well.y + 0.5, {
          color: c.ink, size: 12, baseline: 'middle', weight: 600,
        });
      }

      // Active dragged particle preview
      if (dragState) {
        const col = dragState.kind === 'proton' ? c.hot : dragState.kind === 'neutron' ? neutronFill : c.cold;
        const sign = dragState.kind === 'proton' ? '+' : dragState.kind === 'neutron' ? '0' : '−';
        drawParticle(ctx, dragState.x, dragState.y, 11, col, c.ink, sign, c.paper);
      }
    }

    syncReadouts();
    view.onResize = () => draw();

    lab.loop((dt) => {
      if (!lab.reducedMotion) {
        orbitPhase = (orbitPhase + dt * 0.45) % TAU;
      }
      draw();
    });
  },
};
