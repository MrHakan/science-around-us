import { clamp, fmt, label, lerp, TAU } from '../kit.js';
import { ELEMENTS, byZ } from '../data/elements.js';

const MENDELEEV_THREE = new Set([21, 31, 32]); // Sc, Ga, Ge

function categoryColor(block, dark) {
  const lightMap = {
    'Alkali metal': '#e8b4a0',
    'Alkaline earth metal': '#efd09e',
    'Transition metal': '#d8cfc2',
    'Post-transition metal': '#c5d4c0',
    'Metalloid': '#b8d4cf',
    'Nonmetal': '#b9cde3',
    'Halogen': '#c8bfe0',
    'Noble gas': '#dfc0d4',
    'Lanthanide': '#e5c6b0',
    'Actinide': '#d9b5b5',
  };
  const darkMap = {
    'Alkali metal': '#7a4232',
    'Alkaline earth metal': '#7a5c2d',
    'Transition metal': '#47433c',
    'Post-transition metal': '#39523b',
    'Metalloid': '#2f544f',
    'Nonmetal': '#314c6b',
    'Halogen': '#4b3f6b',
    'Noble gas': '#633c55',
    'Lanthanide': '#694a36',
    'Actinide': '#633b3b',
  };
  return (dark ? darkMap : lightMap)[block] || (dark ? '#3d3932' : '#ddd6c8');
}

function mixRGB(a, b, t) {
  const k = clamp(t, 0, 1);
  return `rgb(${Math.round(lerp(a[0], b[0], k))},${Math.round(lerp(a[1], b[1], k))},${Math.round(lerp(a[2], b[2], k))})`;
}

function sequentialColor(t, dark) {
  // Warm parchment -> amber -> deep terracotta/cobalt ramp, readable in both themes.
  const k = clamp(t, 0, 1);
  if (dark) {
    const lo = [44, 42, 37];
    const mid = [138, 86, 48];
    const hi = [232, 148, 86];
    return k < 0.5 ? mixRGB(lo, mid, k * 2) : mixRGB(mid, hi, (k - 0.5) * 2);
  }
  const lo = [239, 234, 223];
  const mid = [226, 166, 114];
  const hi = [174, 72, 28];
  return k < 0.5 ? mixRGB(lo, mid, k * 2) : mixRGB(mid, hi, (k - 0.5) * 2);
}

function elementPhase(el, tempK) {
  const m = el.melt_K;
  const b = el.boil_K;
  if (m == null && b == null) {
    if (tempK >= 273 && tempK <= 320 && el.state) {
      if (/gas/i.test(el.state)) return 'Gas';
      if (/liquid/i.test(el.state)) return 'Liquid';
      if (/solid/i.test(el.state)) return 'Solid';
    }
    return 'Unknown';
  }
  // Sublimation at 1 atm (e.g. arsenic: melt_K 1090 > boil_K 887)
  if (m != null && b != null && m > b) {
    return tempK >= b ? 'Gas' : 'Solid';
  }
  if (b != null && tempK >= b) return 'Gas';
  if (m != null && tempK >= m) return 'Liquid';
  if (m != null && tempK < m) return 'Solid';
  return 'Unknown';
}

function discoveryEra(disc) {
  if (!disc || disc === 'Ancient') return 0;
  const yr = Number(disc);
  if (!Number.isFinite(yr)) return 0;
  if (yr < 1800) return 1;
  if (yr <= 1868) return 2;
  if (yr <= 1939) return 3;
  return 4;
}

const ERA_LABELS = ['Ancient', '< 1800', '1800–1868', '1869–1939', '1940+'];

function eraColor(era, dark) {
  const light = ['#d9cfb8', '#e3c39b', '#d9a477', '#9bbad6', '#b8a8d4'];
  const darkC = ['#574f3e', '#6e5030', '#7a4b29', '#34526e', '#4c3e6b'];
  return (dark ? darkC : light)[era];
}

export default {
  id: 'periodic-table',
  title: 'The periodic table',
  field: 'chemistry',
  simple: [
    'The periodic table puts all 118 known elements in order of how many protons they have.',
    'Elements in the same column share the same number of outer electrons, so they behave like chemical cousins.',
    'An element’s spot on the map tells you its size, whether it is a metal, and how strongly it reacts.',
  ],
  sections: [
    {
      title: 'A map, not a list',
      body: `<p>A wall calendar stacks days into rows of seven so every Monday lines up. The periodic table does the same thing for all 118 known elements, from hydrogen (1 proton) to oganesson (118 protons).</p>
      <p>Line the elements up by <span class="term" data-def="The number of protons in an atom, which decides which element it is.">atomic number</span>, and their chemical behaviour repeats in a clear rhythm. Start a new row each time a new electron shell begins, and a flat list turns into a map.</p>
      <p>Each row across is a <span class="term" data-def="A horizontal row of the periodic table; moving down one row adds a new shell of electrons.">period</span>, adding one more electron shell. Each column down is a <span class="term" data-def="A vertical column of the periodic table whose elements have the same number of outer electrons and similar chemistry.">group</span>, gathering elements with the same number of outer electrons and matching behaviour. Group 1 holds the soft, fiercely reactive alkali metals (lithium, sodium, potassium). Group 17 holds the reactive halogens (fluorine, chlorine, bromine). Group 18 holds the unreactive noble gases (helium, neon, argon).</p>`,
    },
    {
      title: 'Patterns across the table',
      body: `<p>Moving right across a row adds protons one by one. Moving down a column adds whole new electron shells. Together, those two shifts create smooth trends across the whole map:</p>
      <ul>
        <li><strong><span class="term" data-def="The size of an atom, measured from its centre to the edge of its electron cloud.">Atomic radius</span></strong> generally shrinks from left to right across a row, because extra protons pull the same shell tighter. It grows going down a column as new shells stack on top.</li>
        <li><strong><span class="term" data-def="The energy needed to pull an outer electron off an atom.">Ionisation energy</span></strong> rises toward the upper right, where atoms are small and hold their electrons tightly.</li>
        <li><strong><span class="term" data-def="A measure of how strongly an atom pulls shared electrons toward itself in a chemical bond.">Electronegativity</span></strong> peaks at fluorine (3.98) in the upper right. It drops lowest among the big alkali metals in the lower left (caesium 0.79, francium 0.70).</li>
      </ul>`,
    },
    {
      title: 'Metals, non-metals and the step between',
      body: `<p>Think of a copper wire, a breath of air and a computer chip. Those three belong to three different regions of the table.</p>
      <p>More than three-quarters of the elements are <span class="term" data-def="Elements that hold their outer electrons loosely, so they conduct heat and electricity, shine and bend.">metals</span>, filling the left and middle. Their outer electrons are held loosely, so metals carry heat and electricity, reflect light and bend without snapping. At the upper right sit the <span class="term" data-def="Elements that hold their electrons tightly, including gases like oxygen and brittle solids like carbon.">non-metals</span> — gases like oxygen and nitrogen, or brittle solids like carbon and sulfur — which grip their electrons tightly.</p>
      <p>Between them runs a narrow diagonal strip of <span class="term" data-def="Elements sitting between metals and non-metals whose ability to conduct electricity can be tuned.">metalloids</span> such as silicon and germanium. Sitting halfway between conductors and insulators, their electrical behaviour can be tuned with tiny impurities, which is why silicon runs modern microchips.</p>`,
    },
    {
      title: 'How we found out: Mendeleev’s gaps',
      deeper: true,
      body: `<p>In 1869 the Russian chemist Dmitri Mendeleev arranged the roughly 63 elements then known into a table by chemical family and atomic weight. Where the pattern seemed to break, he refused to force an element into the wrong family; instead he left empty boxes and predicted the missing elements’ weights, densities and melting points.</p>
      <p>Within twenty years three of those predicted elements were discovered: gallium in 1875, scandium in 1879 and germanium in 1886, each matching Mendeleev’s numbers remarkably closely. In 1913 Henry Moseley measured the X-ray spectra of elements and proved that atomic number (proton count), rather than atomic weight, is the true key that puts every element in its exact place.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>To fit neatly on a screen, the standard 18-column table lifts the lanthanides and actinides out into two rows below; in a strict layout they sit between columns 2 and 3, making the table 32 columns wide. The atomic radii shown come from PubChem’s van der Waals radius dataset rather than covalent radii, so neighbouring elements occasionally show small bumps instead of a completely smooth slope. Phase transitions also depend on pressure as well as temperature — the slider assumes normal sea-level pressure, where arsenic turns straight from solid to gas — and the heaviest synthetic elements decay too quickly for bulk melting points to be measured.</p>`,
    },
  ],
  everyday: [
    'Lithium-ion batteries use lithium’s tiny size and low ionisation energy at the top of group 1 to store a lot of energy per gram.',
    'Gallium melts at about 30 °C (303 K), so a solid lump turns into a silvery puddle in the palm of your hand.',
    'Only two elements — mercury and bromine — are liquid at room temperature (25 °C / 298 K).',
    'Silicon and germanium sit next to carbon in group 14 and share its four-bond pattern, making silicon the backbone of computer chips.',
  ],
  misconception: {
    wrong: 'The periodic table is an arbitrary filing system arranged alphabetically or by discovery date.',
    right: 'Its rows and columns come directly from electron shells; an element’s address predicts its size, bonding and reactivity.',
  },
  relation: {
    formula: 'Period = electron shells &nbsp;·&nbsp; Main group = outer electrons',
    meaning: 'For main-group elements (columns 1–2 and 13–18), the row tells you how many shells hold electrons and the column’s last digit tells you how many sit in the outermost shell (except helium, which is full with 2).',
  },
  tryThis: [
    'Click “Hand (32 °C)” and watch gallium (Ga) and caesium (Cs) turn blue as they melt alongside mercury and bromine.',
    'Switch “Colour by” to Electronegativity, then Atom size. Notice the brightest corner flip from upper right to lower left.',
    'Drag Temperature up to about 1 540 °C (1 815 K). Iron melts, while tungsten (W) stays solid past 3 690 K.',
    'Click “Mendeleev’s 3” to spotlight scandium, gallium and germanium — the three gaps he predicted before anyone saw them.',
  ],
  predict: {
    question: 'Heavier elements hold more protons and electrons. Where on the table do you expect to find the biggest atoms?',
    options: ['Lower right, where the heaviest elements sit', 'Lower left, among the alkali metals', 'Upper right, near fluorine and neon'],
    answer: 1,
    check: 'Set “Colour by” to Atom size. The most strongly coloured boxes are the biggest atoms; click one and read “Radius · Ionisation”.',
    explain: 'The biggest atoms are caesium and francium in the lower left. Going down a column adds electron shells, so atoms grow; going right, extra protons pull the shells tighter.',
  },
  quiz: [
    {
      q: 'Sodium reacts fiercely with water. Which element would you expect to behave most like it?',
      options: ['Potassium, in the same column', 'Magnesium, next door in the same row', 'Neon, which has one proton fewer'],
      answer: 0,
      why: 'Elements in one column have the same number of outer electrons, so they behave alike. Sodium and potassium are both fiercely reactive alkali metals in group 1.',
    },
    {
      q: 'Computer chips are built from silicon rather than copper. What makes silicon so useful there?',
      options: ['It carries electricity better than any metal', 'It never lets any electricity through', 'Tiny impurities can tune how well it conducts'],
      answer: 2,
      why: 'Silicon is a metalloid, halfway between conductors and insulators. Adding tiny amounts of impurities tunes how well it conducts, which is exactly what a chip needs.',
    },
    {
      q: 'A friend says the periodic table is just a filing system, like a phone book. What really decides where each element goes?',
      options: ['The year in which it was discovered', 'Its number of protons and electron shells', 'Whether it is a gas, a liquid or a solid'],
      answer: 1,
      why: 'Elements go in order of their proton count, and a new row starts with each new electron shell. That is why elements in the same column behave alike.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 6 — Electronic structure and periodic properties', url: 'https://openstax.org/books/chemistry-2e/pages/6-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 2 — Atoms, molecules and ions', url: 'https://openstax.org/books/chemistry-2e/pages/2-introduction' },
    { title: 'PubChem Periodic Table of Elements', url: 'https://pubchem.ncbi.nlm.nih.gov/periodic-table/' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 330,
      maxHeight: 540,
      label: 'Interactive 118-element periodic table with property shading and temperature phase explorer',
    });

    let mode = 'category';
    let tempK = 298;
    let selectedZ = 26; // Iron — familiar solid with rich data
    let highlightMendeleev = false;

    const minEN = 0.7, maxEN = 3.98;
    const minRad = 120, maxRad = 348;
    const minIon = 3.89, maxIon = 24.59;

    const modeChoice = lab.choice({
      label: 'Colour by',
      value: mode,
      options: [
        { value: 'category', label: 'Family' },
        { value: 'state', label: 'Solid / liquid / gas' },
        { value: 'en', label: 'Electronegativity' },
        { value: 'radius', label: 'Atom size' },
        { value: 'ion', label: 'Ionisation' },
        { value: 'discovery', label: 'Discovery' },
      ],
      onChange: (v) => {
        mode = v;
        highlightMendeleev = false;
        syncReadouts();
        draw();
      },
    });

    const tempSlider = lab.slider({
      label: 'Temperature',
      min: 0,
      max: 4000,
      step: 5,
      value: tempK,
      format: (v) => `${Math.round(v - 273.15)}\u2009°C (${Math.round(v)}\u2009K)`,
      hint: 'Shows which elements are solid, liquid or gas at sea-level air pressure.',
      onInput: (v) => {
        tempK = v;
        if (mode !== 'state') {
          mode = 'state';
          modeChoice.value = 'state';
        }
        highlightMendeleev = false;
        syncReadouts();
        draw();
      },
    });

    lab.buttons([
      { label: 'Room (25 °C)', onClick: () => tempSlider.set(298) },
      { label: 'Hand (32 °C)', onClick: () => tempSlider.set(305) },
      { label: 'Liquid N₂ (−196 °C)', onClick: () => tempSlider.set(77) },
      { label: 'Mendeleev’s 3', onClick: () => {
        highlightMendeleev = true;
        mode = 'discovery';
        modeChoice.value = 'discovery';
        selectedZ = 31; // Gallium
        syncReadouts();
        draw();
      } },
    ]);

    const out = lab.readouts([
      { key: 'el', label: 'Element' },
      { key: 'cat', label: 'Family' },
      { key: 'phase', label: 'State' },
      { key: 'en', label: 'Electronegativity' },
      { key: 'rad', label: 'Radius · Ionisation' },
      { key: 'disc', label: 'Discovered' },
    ]);

    const caption = lab.caption('Click or drag across the map to inspect any of the 118 elements. Move Temperature to melt and boil them.');

    function syncReadouts() {
      const el = byZ(selectedZ);
      const ph = elementPhase(el, tempK);
      out.set('el', `${el.z} ${el.symbol} — ${el.name}`);
      out.set('cat', el.block);
      const mp = el.melt_K != null ? `melts ${Math.round(el.melt_K - 273.15)} °C` : 'no melting data';
      out.set('phase', `${ph} (${mp})`);
      out.set('en', el.electronegativity != null ? fmt(el.electronegativity, 2) : '—');
      const rTxt = el.radius_pm != null ? `${Math.round(el.radius_pm)}\u2009pm` : '—';
      const iTxt = el.ionization_eV != null ? `${fmt(el.ionization_eV, 2, 'eV')}` : '—';
      out.set('rad', `${rTxt} · ${iTxt}`);
      out.set('disc', el.discovered || '—');

      if (mode === 'state') {
        let s = 0, l = 0, g = 0;
        for (const e of ELEMENTS) {
          const p = elementPhase(e, tempK);
          if (p === 'Solid') s++;
          else if (p === 'Liquid') l++;
          else if (p === 'Gas') g++;
        }
        caption.set(`At ${Math.round(tempK - 273.15)} °C (${Math.round(tempK)} K): ${s} solids, ${l} liquids, ${g} gases (rest have unmeasured melting points).`);
      } else if (highlightMendeleev) {
        caption.set('Highlighted: scandium (1879), gallium (1875) and germanium (1886) — predicted by Mendeleev in 1869 before discovery.');
      } else {
        caption.set('Click or drag across the map to inspect any of the 118 elements. Move Temperature to watch elements melt and boil.');
      }
    }

    function layout() {
      const { w, h } = view;
      const narrow = w < 540;
      const padX = narrow ? 6 : 12;
      const padTop = narrow ? 74 : 12;
      const legendH = 26;
      const availW = w - padX * 2;
      const availH = h - padTop - legendH - 8;
      const rows = 9.45; // 7 main + 0.45 gap + 2 f-block
      const cellW = availW / 18;
      const cellH = Math.min(availH / rows, cellW * 1.18);
      const gridW = cellW * 18;
      const gridH = cellH * rows;
      const ox = (w - gridW) / 2;
      const oy = padTop + Math.max(0, (availH - gridH) * 0.4);
      return { ox, oy, cellW, cellH, gridW, gridH, narrow, legendY: h - legendH + 4 };
    }

    function cellRect(el, L) {
      const col = el.x - 1;
      const row = el.y <= 7 ? el.y - 1 : el.y - 9 + 7.45;
      const gap = L.cellW < 24 ? 1 : 2;
      return {
        x: L.ox + col * L.cellW + gap * 0.5,
        y: L.oy + row * L.cellH + gap * 0.5,
        w: Math.max(2, L.cellW - gap),
        h: Math.max(2, L.cellH - gap),
      };
    }

    function hitElement(px, py) {
      const L = layout();
      for (const el of ELEMENTS) {
        const r = cellRect(el, L);
        if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return el;
      }
      return null;
    }

    lab.drag(view, {
      cursor: 'pointer',
      hit(x, y) {
        const el = hitElement(x, y);
        return el ? { z: el.z } : null;
      },
      move(item, x, y) {
        if (item === 'key') { stepSelection(x, y); return; }
        const el = hitElement(x, y);
        if (el && el.z !== selectedZ) {
          selectedZ = el.z;
          syncReadouts();
          draw();
        }
      },
      keys: () => {
        const el = byZ(selectedZ);
        const r = cellRect(el, layout());
        return [{ item: 'key', x: r.x + r.w / 2, y: r.y + r.h / 2, label: `${el.name} (${el.symbol})` }];
      },
    });

    // Keyboard: an arrow press moves the selection to the nearest element in that direction, skipping empty boxes.
    function stepSelection(x, y) {
      const cur = byZ(selectedZ);
      const r = cellRect(cur, layout());
      const ddx = x - (r.x + r.w / 2);
      const ddy = y - (r.y + r.h / 2);
      const dx = Math.abs(ddx) < 1 ? 0 : Math.sign(ddx);
      const dy = Math.abs(ddy) < 1 ? 0 : Math.sign(ddy);
      if (!dx && !dy) return;
      for (let col = cur.x + dx, row = cur.y + dy; col >= 1 && col <= 18 && row >= 1 && row <= 10; col += dx, row += dy) {
        const next = ELEMENTS.find((e) => e.x === col && e.y === row);
        if (next) {
          selectedZ = next.z;
          syncReadouts();
          draw();
          return;
        }
      }
    }

    function fillFor(el, c) {
      if (mode === 'category') return { fill: categoryColor(el.block, c.dark), missing: false };
      if (mode === 'state') {
        const ph = elementPhase(el, tempK);
        if (ph === 'Solid') return { fill: c.dark ? '#4c463c' : '#d8cfc0', missing: false };
        if (ph === 'Liquid') return { fill: c.dark ? '#2d5c8a' : '#8db8e2', missing: false };
        if (ph === 'Gas') return { fill: c.dark ? '#9e472d' : '#e69b7a', missing: false };
        return { fill: c.panel, missing: true };
      }
      if (mode === 'en') {
        if (el.electronegativity == null) return { fill: c.panel, missing: true };
        const t = (el.electronegativity - minEN) / (maxEN - minEN);
        return { fill: sequentialColor(t, c.dark), missing: false };
      }
      if (mode === 'radius') {
        if (el.radius_pm == null) return { fill: c.panel, missing: true };
        const t = (el.radius_pm - minRad) / (maxRad - minRad);
        return { fill: sequentialColor(t, c.dark), missing: false };
      }
      if (mode === 'ion') {
        if (el.ionization_eV == null) return { fill: c.panel, missing: true };
        const t = (el.ionization_eV - minIon) / (maxIon - minIon);
        return { fill: sequentialColor(t, c.dark), missing: false };
      }
      if (mode === 'discovery') {
        return { fill: eraColor(discoveryEra(el.discovered), c.dark), missing: false };
      }
      return { fill: c.panel, missing: false };
    }

    function drawDetailCard(ctx, c, el, x, y, w, h, narrow) {
      ctx.save();
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x + 0.5, y + 0.5, w, h, 8);
      ctx.fill();
      ctx.stroke();

      // Mini swatch tile inside card
      const tileS = Math.min(h - 14, narrow ? 48 : 66);
      const tx = x + 10;
      const ty = y + (h - tileS) / 2;
      const { fill } = fillFor(el, c);
      ctx.fillStyle = fill;
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(tx, ty, tileS, tileS, 6);
      ctx.fill();
      ctx.stroke();

      label(ctx, String(el.z), tx + 5, ty + 13, { color: c.ink, size: 11, font: 'mono', weight: 600 });
      label(ctx, el.symbol, tx + tileS / 2, ty + tileS * 0.58, {
        color: c.ink, size: narrow ? 18 : 23, align: 'center', baseline: 'middle', font: 'serif', weight: 700,
      });

      const infoX = tx + tileS + 12;
      const topY = y + (narrow ? 19 : 22);
      label(ctx, el.name, infoX, topY, { color: c.ink, size: narrow ? 14 : 17, font: 'serif', weight: 700 });
      label(ctx, `${el.block} · mass ${fmt(el.mass, 2)}`, infoX, topY + (narrow ? 16 : 19), {
        color: c.muted, size: 11,
      });

      const ph = elementPhase(el, tempK);
      const tempC = Math.round(tempK - 273.15);
      const enTxt = el.electronegativity != null ? `Pull ${fmt(el.electronegativity, 2)}` : 'Pull —';
      const radTxt = el.radius_pm != null ? `${Math.round(el.radius_pm)} pm` : '—';
      const ionTxt = el.ionization_eV != null ? `${fmt(el.ionization_eV, 1, 'eV')}` : '—';
      const line3 = narrow
        ? `${ph} · ${enTxt} · ${radTxt}`
        : `${ph} at ${tempC} °C · ${enTxt} · ${radTxt} · ${ionTxt}`;
      label(ctx, line3, infoX, topY + (narrow ? 32 : 37), { color: c.ink, size: 11, font: 'mono' });

      if (!narrow && h >= 86) {
        const cfg = el.config ? el.config.replace(/\s*\(.*\)/, '') : '';
        label(ctx, `Shells: ${cfg} · Discovered: ${el.discovered}`, infoX, topY + 55, {
          color: c.muted, size: 11,
        });
      }
      ctx.restore();
    }

    function drawLegend(ctx, c, L) {
      const y = L.legendY;
      const x0 = L.ox;
      const w = L.gridW;

      if (mode === 'en' || mode === 'radius' || mode === 'ion') {
        const loLabel = mode === 'en' ? '0.70' : mode === 'radius' ? '120 pm' : '3.9 eV';
        const hiLabel = mode === 'en' ? '3.98 (F)' : mode === 'radius' ? '348 pm (Fr)' : '24.6 eV (He)';
        const barW = Math.min(200, w * 0.42);
        const bx = x0 + (w - barW) / 2;
        const steps = 28;
        for (let i = 0; i < steps; i++) {
          ctx.fillStyle = sequentialColor(i / (steps - 1), c.dark);
          ctx.fillRect(bx + (i / steps) * barW, y + 2, barW / steps + 1, 10);
        }
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, y + 2.5, barW, 10);
        label(ctx, loLabel, bx - 6, y + 11, { color: c.muted, size: 11, align: 'right', font: 'mono' });
        label(ctx, hiLabel, bx + barW + 6, y + 11, { color: c.muted, size: 11, align: 'left', font: 'mono' });
        return;
      }

      let items;
      if (mode === 'state') {
        items = [
          { label: 'Solid', col: c.dark ? '#4c463c' : '#d8cfc0' },
          { label: 'Liquid', col: c.dark ? '#2d5c8a' : '#8db8e2' },
          { label: 'Gas', col: c.dark ? '#9e472d' : '#e69b7a' },
          { label: 'Unmeasured', col: c.panel, dashed: true },
        ];
      } else if (mode === 'discovery') {
        items = ERA_LABELS.map((lbl, i) => ({ label: lbl, col: eraColor(i, c.dark) }));
      } else {
        items = L.narrow
          ? [
            { label: 'Metals', col: categoryColor('Transition metal', c.dark) },
            { label: 'Metalloids', col: categoryColor('Metalloid', c.dark) },
            { label: 'Non-metals', col: categoryColor('Nonmetal', c.dark) },
            { label: 'Noble gases', col: categoryColor('Noble gas', c.dark) },
          ]
          : [
            { label: 'Alkali', col: categoryColor('Alkali metal', c.dark) },
            { label: 'Alkaline earth', col: categoryColor('Alkaline earth metal', c.dark) },
            { label: 'Transition', col: categoryColor('Transition metal', c.dark) },
            { label: 'Metalloid', col: categoryColor('Metalloid', c.dark) },
            { label: 'Non-metal', col: categoryColor('Nonmetal', c.dark) },
            { label: 'Halogen', col: categoryColor('Halogen', c.dark) },
            { label: 'Noble gas', col: categoryColor('Noble gas', c.dark) },
          ];
      }

      // Lay out swatches evenly across the bottom bar
      let cx = x0;
      const itemGap = L.narrow ? 8 : 12;
      ctx.font = '500 11px sans-serif';
      for (const it of items) {
        const tw = ctx.measureText(it.label).width + 16;
        if (cx + tw > x0 + w + 2) break;
        ctx.fillStyle = it.col;
        ctx.fillRect(cx, y + 2, 10, 10);
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.strokeRect(cx + 0.5, y + 2.5, 10, 10);
        label(ctx, it.label, cx + 14, y + 11, { color: c.muted, size: 11 });
        cx += tw + itemGap;
      }
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const L = layout();
      const selected = byZ(selectedZ);

      // Detail card: above table on phone, nested in cols 3-12 rows 1-3 on desktop
      if (L.narrow) {
        drawDetailCard(ctx, c, selected, 6, 6, w - 12, 62, true);
      } else {
        const cardX = L.ox + 2.15 * L.cellW;
        const cardY = L.oy + 2;
        const cardW = 9.7 * L.cellW;
        const cardH = Math.max(82, 2.75 * L.cellH);
        drawDetailCard(ctx, c, selected, cardX, cardY, cardW, cardH, false);
      }

      // Subtle lanthanide / actinide markers in column 3 rows 6–7
      const fRowY = L.oy + 7.45 * L.cellH;
      if (!L.narrow) {
        label(ctx, '57–71', L.ox + 2 * L.cellW - 4, fRowY + L.cellH * 0.55, { color: c.faint, size: 11, align: 'right', font: 'mono' });
        label(ctx, '89–103', L.ox + 2 * L.cellW - 4, fRowY + L.cellH * 1.55, { color: c.faint, size: 11, align: 'right', font: 'mono' });
      }

      // Draw all 118 element cells
      const showZ = L.cellW >= 29 && L.cellH >= 32;
      const symSize = L.cellW < 23 ? 11 : L.cellW < 34 ? 12 : 13;

      for (const el of ELEMENTS) {
        const r = cellRect(el, L);
        const { fill, missing } = fillFor(el, c);
        const isSel = el.z === selectedZ;
        const isMend = highlightMendeleev && MENDELEEV_THREE.has(el.z);

        ctx.save();
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.roundRect(r.x, r.y, r.w, r.h, L.cellW < 24 ? 2 : 4);
        ctx.fill();

        if (missing) {
          ctx.strokeStyle = c.rule;
          ctx.setLineDash([2, 2]);
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = isSel ? c.ink : isMend ? c.accent : c.rule;
          ctx.lineWidth = isSel ? 2 : isMend ? 2 : 0.75;
          ctx.stroke();
        }

        if (isMend) {
          // Outer accent ring for Mendeleev's predicted trio
          ctx.strokeStyle = c.accent;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(r.x + r.w - 4, r.y + 4, 2.5, 0, TAU);
          ctx.fillStyle = c.accent;
          ctx.fill();
        }

        const textCol = missing ? c.faint : c.ink;
        if (showZ) {
          label(ctx, String(el.z), r.x + 3, r.y + 11, { color: missing ? c.faint : c.muted, size: 11, font: 'mono' });
          label(ctx, el.symbol, r.x + r.w / 2, r.y + r.h * 0.66, {
            color: textCol, size: symSize, align: 'center', baseline: 'middle', weight: isSel ? 700 : 600,
          });
        } else {
          label(ctx, el.symbol, r.x + r.w / 2, r.y + r.h / 2 + 0.5, {
            color: textCol, size: symSize, align: 'center', baseline: 'middle', weight: isSel ? 700 : 600,
          });
        }
        ctx.restore();
      }

      drawLegend(ctx, c, L);
    }

    syncReadouts();
    view.onResize = () => draw();
    draw();
  },
};
