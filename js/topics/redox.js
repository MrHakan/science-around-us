import { clamp, fmt, label, arrow, TAU } from '../kit.js';

// Standard reduction potentials (V vs SHE at 25 °C, 1 mol/L) from the curriculum table.
const METALS = [
  { sym: 'Li', name: 'Lithium',   ion: 'Li⁺',  n: 1, e0: -3.04, tone: '#9a9fa8', waterReactive: true },
  { sym: 'K',  name: 'Potassium', ion: 'K⁺',   n: 1, e0: -2.93, tone: '#a2a7b0', waterReactive: true },
  { sym: 'Na', name: 'Sodium',    ion: 'Na⁺',  n: 1, e0: -2.71, tone: '#adb2ba', waterReactive: true },
  { sym: 'Mg', name: 'Magnesium', ion: 'Mg²⁺', n: 2, e0: -2.37, tone: '#b8bdc4', waterReactive: false },
  { sym: 'Al', name: 'Aluminium', ion: 'Al³⁺', n: 3, e0: -1.66, tone: '#bfc5cc', waterReactive: false },
  { sym: 'Zn', name: 'Zinc',      ion: 'Zn²⁺', n: 2, e0: -0.76, tone: '#8d99a6', waterReactive: false },
  { sym: 'Fe', name: 'Iron',      ion: 'Fe²⁺', n: 2, e0: -0.44, tone: '#787e85', waterReactive: false },
  { sym: 'Ni', name: 'Nickel',    ion: 'Ni²⁺', n: 2, e0: -0.25, tone: '#9ea199', waterReactive: false },
  { sym: 'Sn', name: 'Tin',       ion: 'Sn²⁺', n: 2, e0: -0.14, tone: '#a6acb0', waterReactive: false },
  { sym: 'Pb', name: 'Lead',      ion: 'Pb²⁺', n: 2, e0: -0.13, tone: '#6c737d', waterReactive: false },
  { sym: 'Cu', name: 'Copper',    ion: 'Cu²⁺', n: 2, e0:  0.34, tone: '#c46c3b', waterReactive: false },
  { sym: 'Ag', name: 'Silver',    ion: 'Ag⁺',  n: 1, e0:  0.80, tone: '#cfd4da', waterReactive: false },
  { sym: 'Au', name: 'Gold',      ion: 'Au³⁺', n: 3, e0:  1.50, tone: '#d4a63a', waterReactive: false },
];

const IDX_ZN = 5;
const IDX_FE = 6;
const IDX_CU = 10;
const IDX_MG = 3;
const IDX_AG = 11;

function fmtV(v) {
  const sign = v > 0 ? '+' : v < 0 ? '−' : '';
  return `${sign}${Math.abs(v).toFixed(2)}\u2009V`;
}

export default {
  id: 'redox',
  title: 'Oxidation and reduction',
  field: 'chemistry',
  sections: [
    {
      title: 'Passing electrons from hand to hand',
      body: `<p>A campfire, a rusty nail, a phone battery and the breakdown of food inside your cells look completely different, yet all four run on the same chemical trade: electrons moving from one atom or molecule to another.</p>
      <p>Chemists split every transfer into two halves. <span class="term">Oxidation</span> is the loss of electrons, and <span class="term">reduction</span> is the gain of electrons — remembered by the phrase OIL RIG (Oxidation Is Loss, Reduction Is Gain). Because electrons cannot disappear, one substance can only lose them if another takes them. The paired reaction is called a <span class="term">redox</span> reaction. The name comes from oxygen, which pulls electrons fiercely, though many redox reactions happen with no oxygen in sight.</p>`,
    },
    {
      title: 'Who pulls harder: electrode potentials',
      body: `<p>Different metals hold onto their outer electrons with very different strengths. Chemists rank them in a <span class="term">reactivity series</span> by measuring each metal’s <span class="term">standard electrode potential</span> (<i>E</i>°) in volts against a hydrogen reference set at 0 V. Reactive metals sit far below zero — lithium at −3.04 V, magnesium at −2.37 V, zinc at −0.76 V — because they give up electrons readily. Unreactive metals sit above zero — copper at +0.34 V, silver at +0.80 V, gold at +1.50 V — because their ions pull electrons tightly back, which is why gold coins stay bright for centuries.</p>
      <p>Dip two different metals into separate solutions of their ions, connect the metals with a wire and bridge the solutions with a salty wick called a <span class="term">salt bridge</span>, and you have built a <span class="term">galvanic cell</span> — a simple battery. The metal with the lower potential becomes the <span class="term">anode</span>: its atoms lose electrons into the wire and dissolve into solution as positive ions. The metal with the higher potential becomes the <span class="term">cathode</span>: electrons arrive through the wire and turn ions from the solution into fresh metal coating. Meanwhile, ions drift through the salt bridge to keep both solutions electrically neutral. The cell’s open-circuit voltage is the gap between the two potentials: <i>E</i>°<sub>cell</sub> = <i>E</i>°<sub>cathode</sub> − <i>E</i>°<sub>anode</sub>.</p>`,
    },
    {
      title: 'Rust, fire and sacrificial anodes',
      body: `<p>Rusting is an unwanted galvanic cell acting on a single piece of iron. When iron meets both water and dissolved oxygen, iron atoms give up electrons to oxygen and form flaky hydrated iron oxide. Painting or oiling steel slows rust by blocking water and air, but a single scratch lets the reaction restart.</p>
      <p>Marine engineers turn the reactivity series into protection. They bolt blocks of zinc (−0.76 V) or magnesium (−2.37 V) directly onto steel ship hulls, which are mostly iron (−0.44 V). Because zinc gives away electrons more willingly than iron does, the zinc acts as a <span class="term">sacrificial anode</span>: electrons flow from the zinc into the steel, forcing the hull to act as the cathode. The zinc blocks steadily dissolve and are replaced in dry dock, while the hull stays intact. Combustion and cellular respiration follow the same downhill flow of electrons from carbon-rich fuels to oxygen, releasing energy along the way.</p>`,
    },
    {
      title: 'How do we know?',
      body: `<p>In 1780 the Italian anatomist Luigi Galvani saw dissected frog legs twitch when touched by two dissimilar metals, and thought he had discovered “animal electricity”. His countryman Alessandro Volta disagreed: the frog was only a damp detector, and the real engine was the contact between two different metals separated by salty fluid. In 1800 Volta stacked alternating discs of zinc and copper with brine-soaked cardboard between them to build the <span class="term">voltaic pile</span>, the first battery to deliver a steady electric current. Within months, William Nicholson and Anthony Carlisle used a voltaic pile to split water into hydrogen and oxygen gas, showing for the first time that an electric current can drive a chemical reaction — the birth of electrochemistry.</p>`,
    },
    {
      title: 'What the lab leaves out',
      body: `<p>Standard electrode potentials apply under fixed lab conditions: 25 °C, 1 mol/L ion concentrations and zero current drawn. In a working battery, voltage drops slightly under load due to internal resistance and drifts as ion concentrations change (described by the Nernst equation). The lab also simplifies every electrode to a clean metal-ion exchange in water. In reality, alkali metals such as lithium, potassium and sodium react vigorously with water itself rather than sitting in an aqueous beaker, and a real steel hull in seawater reduces dissolved oxygen at the steel surface rather than plating iron metal out of solution.</p>`,
    },
  ],
  everyday: [
    'Zinc blocks bolted to a steel ship hull or inside a hot-water tank corrode first so the steel does not.',
    'An alkaline battery pushes electrons from powdered zinc to manganese dioxide through your torch or remote.',
    'A sliced apple browns in air as oxygen pulls electrons from phenolic compounds in the fruit.',
    'A gas hob transfers electrons from methane fuel to oxygen in the air, releasing heat and light.',
  ],
  misconception: {
    wrong: 'Oxidation always requires oxygen.',
    right: 'Oxidation means losing electrons. Oxygen is a strong electron-taker, but copper ions, chlorine and many other substances can oxidise a metal with no oxygen present.',
  },
  relation: {
    formula: '<i>E</i>°<sub>cell</sub> = <i>E</i>°<sub>cathode</sub> − <i>E</i>°<sub>anode</sub>',
    meaning: 'The standard voltage of a galvanic cell equals the standard reduction potential of the cathode (electron gainer) minus that of the anode (electron loser), in volts.',
  },
  tryThis: [
    'Start with Zinc and Copper (the classic Daniell cell). Check the 1.10 V reading and watch electrons flow from zinc to copper as the zinc strip thins.',
    'Click “Ship hull (Fe + Zn)”. Zinc sits lower on the potential scale than iron, so zinc becomes the sacrificial anode and dissolves while the iron stays protected.',
    'Slide both metals to the same element. The voltage falls to 0.00 V and electron flow stops — only a difference in potential drives current.',
    'Drag either pin along the potential scale at the bottom, or toggle “Circuit closed” off to see voltage remain while current halts.',
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 17 — Electrochemistry', url: 'https://openstax.org/books/chemistry-2e/pages/17-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 4 — Stoichiometry of Chemical Reactions', url: 'https://openstax.org/books/chemistry-2e/pages/4-introduction' },
    { title: 'OpenStax Biology 2e, ch. 7 — Cellular Respiration', url: 'https://openstax.org/books/biology-2e/pages/7-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 300,
      maxHeight: 540,
      label: 'Galvanic cell simulator showing two metal electrodes, electron flow in a wire, ion flow in a salt bridge, and a standard electrode potential scale',
    });

    const rand = lab.rng(17);
    let leftIdx = IDX_ZN;
    let rightIdx = IDX_CU;
    let closed = true;
    let wear = 0; // 0..1 fraction of anode dissolved
    let phase = 0;

    // Tiny pool of solution ions for visual motion inside beakers
    const ions = Array.from({ length: 16 }, (_, i) => ({
      side: i < 8 ? 0 : 1,
      u: rand.range(0.15, 0.85),
      v: rand.range(0.15, 0.85),
      vx: rand.range(-0.18, 0.18),
      vy: rand.range(-0.15, 0.15),
    }));

    function cellInfo() {
      const L = METALS[leftIdx];
      const R = METALS[rightIdx];
      const dE = R.e0 - L.e0;
      const voltage = Math.abs(dE);
      let anodeSide = 0; // -1 left, +1 right, 0 none
      if (dE > 1e-6) anodeSide = -1;
      else if (dE < -1e-6) anodeSide = 1;
      const anode = anodeSide === -1 ? L : anodeSide === 1 ? R : null;
      const cathode = anodeSide === -1 ? R : anodeSide === 1 ? L : null;
      const isShipHull = (leftIdx === IDX_FE && rightIdx === IDX_ZN) || (leftIdx === IDX_ZN && rightIdx === IDX_FE);
      return { L, R, voltage, anodeSide, anode, cathode, isShipHull };
    }

    const leftCtl = lab.slider({
      label: 'Left electrode',
      min: 0,
      max: METALS.length - 1,
      step: 1,
      value: leftIdx,
      format: (i) => `${METALS[i].name} (${fmtV(METALS[i].e0)})`,
      onInput: (v) => { leftIdx = Math.round(v); wear = 0; syncReadouts(); draw(); },
    });

    const rightCtl = lab.slider({
      label: 'Right electrode',
      min: 0,
      max: METALS.length - 1,
      step: 1,
      value: rightIdx,
      format: (i) => `${METALS[i].name} (${fmtV(METALS[i].e0)})`,
      onInput: (v) => { rightIdx = Math.round(v); wear = 0; syncReadouts(); draw(); },
    });

    const circuitCtl = lab.toggle({
      label: 'Circuit closed (allow current)',
      value: closed,
      onChange: (v) => { closed = v; syncReadouts(); draw(); },
    });

    lab.buttons([
      {
        label: 'Ship hull (Fe + Zn)',
        onClick: () => {
          leftCtl.set(IDX_FE);
          rightCtl.set(IDX_ZN);
          closed = true; circuitCtl.value = true;
          wear = 0; syncReadouts(); draw();
        },
      },
      {
        label: 'High voltage (Mg + Ag)',
        onClick: () => {
          leftCtl.set(IDX_MG);
          rightCtl.set(IDX_AG);
          closed = true; circuitCtl.value = true;
          wear = 0; syncReadouts(); draw();
        },
      },
      {
        label: 'Reset (Zn + Cu)',
        kind: 'primary',
        onClick: () => {
          leftCtl.set(IDX_ZN);
          rightCtl.set(IDX_CU);
          closed = true; circuitCtl.value = true;
          wear = 0; syncReadouts(); draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'volt', label: 'Cell voltage E°' },
      { key: 'anode', label: 'Anode (loses e⁻)' },
      { key: 'cathode', label: 'Cathode (gains e⁻)' },
      { key: 'rem', label: 'Anode remaining' },
    ]);

    const cap = lab.caption('Electrons flow through the wire from the lower-potential metal (anode) to the higher-potential metal (cathode).');

    function syncReadouts() {
      const info = cellInfo();
      out.set('volt', fmt(info.voltage, 2, 'V'));
      if (info.anode && info.cathode) {
        out.set('anode', `${info.anode.name} (${fmtV(info.anode.e0)})`);
        out.set('cathode', `${info.cathode.name} (${fmtV(info.cathode.e0)})`);
        out.set('rem', `${Math.round((1 - wear) * 100)}\u2009%`);
        if (info.isShipHull) {
          cap.set('Sacrificial protection: zinc has a lower potential than iron, so zinc oxidises and dissolves while the steel hull acts as the cathode.');
        } else if (info.L.waterReactive || info.R.waterReactive) {
          cap.set('Alkali metals (Li, K, Na) have very negative potentials; in a real aqueous beaker they react directly with water instead of waiting for a wire.');
        } else if (!closed) {
          cap.set('Open circuit: the voltage difference is still there, but no electrons can travel until the switch closes.');
        } else if (wear >= 0.995) {
          cap.set('The anode strip has dissolved completely. Press Reset or pick another pair to start fresh.');
        } else {
          cap.set(`${info.anode.sym} oxidises at the anode and pushes electrons through the wire to ${info.cathode.sym}; ions drift through the salt bridge to balance charge.`);
        }
      } else {
        out.set('anode', 'None (equal E°)');
        out.set('cathode', 'None (equal E°)');
        out.set('rem', '100\u2009%');
        cap.set('Both electrodes are the same metal, so E°cell = 0.00 V and there is no net electron flow.');
      }
    }

    // Geometry helper shared by draw() and pointer drag on the potential scale.
    function scaleGeom() {
      const { w, h } = view;
      const sx = clamp(w * 0.07, 18, 42);
      const sw = w - 2 * sx;
      const sy = h - 34;
      const emin = -3.2, emax = 1.65;
      const ex = (e0) => sx + ((e0 - emin) / (emax - emin)) * sw;
      const xe = (px) => emin + clamp((px - sx) / sw, 0, 1) * (emax - emin);
      return { sx, sw, sy, emin, emax, ex, xe };
    }

    lab.drag(view, {
      hit(x, y) {
        const g = scaleGeom();
        if (Math.abs(y - g.sy) > 26) return null;
        const lx = g.ex(METALS[leftIdx].e0);
        const rx = g.ex(METALS[rightIdx].e0);
        const dL = Math.abs(x - lx);
        const dR = Math.abs(x - rx);
        if (dL <= 24 && dL <= dR) return 'left';
        if (dR <= 24) return 'right';
        return null;
      },
      move(which, x) {
        const g = scaleGeom();
        const targetE = g.xe(x);
        let best = 0, bestD = Infinity;
        for (let i = 0; i < METALS.length; i++) {
          const d = Math.abs(METALS[i].e0 - targetE);
          if (d < bestD) { bestD = d; best = i; }
        }
        if (which === 'left' && best !== leftIdx) leftCtl.set(best);
        if (which === 'right' && best !== rightIdx) rightCtl.set(best);
      },
    });

    function drawBeaker(ctx, bx, by, bw, bh, metal, role, sideWear, c, compact) {
      const fluidTop = by + bh * 0.24;
      // Electrolyte fill (copper gets a gentle blue-teal tint, others a soft neutral water tint)
      const isCu = metal.sym === 'Cu';
      ctx.save();
      ctx.fillStyle = isCu
        ? (c.dark ? 'rgba(92, 165, 224, 0.22)' : 'rgba(47, 111, 179, 0.16)')
        : (c.dark ? 'rgba(180, 185, 195, 0.10)' : 'rgba(110, 140, 170, 0.09)');
      ctx.fillRect(bx + 2, fluidTop, bw - 4, by + bh - fluidTop - 2);

      // Meniscus line
      ctx.strokeStyle = isCu ? c.cold : c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bx + 2, fluidTop + 0.5);
      ctx.lineTo(bx + bw - 2, fluidTop + 0.5);
      ctx.stroke();

      // Metal strip: outer half of each beaker
      const stripW = clamp(bw * 0.22, 16, 28);
      const stripH = bh * 0.86;
      const stripX = bx + (role === 'left' ? bw * 0.24 : bw * 0.76) - stripW / 2;
      const stripTop = by - bh * 0.16;
      const subTop = fluidTop;
      const subBottom = stripTop + stripH;

      // Upper dry part of electrode
      ctx.fillStyle = metal.tone;
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.2;
      ctx.fillRect(stripX, stripTop, stripW, subTop - stripTop);
      ctx.strokeRect(stripX, stripTop, stripW, subTop - stripTop);

      // Submerged part: dissolves if anode (sideWear < 0), plates if cathode (sideWear > 0)
      const deltaW = sideWear * stripW * 0.42;
      const subW = clamp(stripW + deltaW, 3, stripW * 1.48);
      const subX = stripX + (stripW - subW) / 2;

      // Original outline as faint ghost when dissolving
      if (sideWear < -0.04) {
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = c.faint;
        ctx.lineWidth = 1;
        ctx.strokeRect(stripX, subTop, stripW, subBottom - subTop);
        ctx.restore();
      }

      ctx.fillStyle = metal.tone;
      ctx.fillRect(subX, subTop, subW, subBottom - subTop);
      // Fresh plated crust highlight on cathode
      if (sideWear > 0.04) {
        ctx.fillStyle = c.accent;
        ctx.globalAlpha = 0.28;
        ctx.fillRect(subX, subTop, subW, subBottom - subTop);
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(subX, subTop, subW, subBottom - subTop);

      // Symbol stamped on top of strip
      label(ctx, metal.sym, stripX + stripW / 2, stripTop + 14, {
        color: '#1c1a17', size: 11, align: 'center', weight: 700, font: 'mono',
      });

      // Beaker glass walls (open top)
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx, by + bh);
      ctx.lineTo(bx + bw, by + bh);
      ctx.lineTo(bx + bw, by);
      ctx.stroke();

      // Solution label inside bottom of beaker
      label(ctx, `${metal.ion} (aq)`, bx + bw / 2, by + bh - 8, {
        color: c.muted, size: 11, align: 'center', font: 'mono',
      });

      ctx.restore();
      return {
        topX: stripX + stripW / 2,
        topY: stripTop,
        fluidTop,
      };
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const compact = w < 440;
      const info = cellInfo();
      const active = closed && info.anodeSide !== 0 && wear < 0.995;

      // Layout regions
      const topWireY = compact ? 38 : 44;
      const beakerTop = compact ? 104 : 114;
      const beakerH = clamp(h - beakerTop - 94, 96, 195);
      const beakerW = clamp(w * 0.34, 100, 210);
      const gap = clamp(w * 0.14, 34, 96);
      const totalW = beakerW * 2 + gap;
      const leftBx = (w - totalW) / 2;
      const rightBx = leftBx + beakerW + gap;

      // Wear signs: anode dissolves (-wear), cathode plates (+wear)
      const leftWear = info.anodeSide === -1 ? -wear : info.anodeSide === 1 ? wear : 0;
      const rightWear = info.anodeSide === 1 ? -wear : info.anodeSide === -1 ? wear : 0;

      // Draw beakers & electrodes
      const leftPin = drawBeaker(ctx, leftBx, beakerTop, beakerW, beakerH, info.L, 'left', leftWear, c, compact);
      const rightPin = drawBeaker(ctx, rightBx, beakerTop, beakerW, beakerH, info.R, 'right', rightWear, c, compact);

      // Solution ion dots drifting in each beaker
      for (const p of ions) {
        const bx = p.side === 0 ? leftBx : rightBx;
        const fTop = beakerTop + beakerH * 0.28;
        const px = bx + 10 + p.u * (beakerW - 20);
        const py = fTop + p.v * (beakerH * 0.56);
        ctx.fillStyle = p.side === 0
          ? (info.L.sym === 'Cu' ? c.cold : c.muted)
          : (info.R.sym === 'Cu' ? c.cold : c.muted);
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Salt bridge (inverted U-tube dipping into inner halves of both beakers)
      const sbLeftX = leftBx + beakerW * 0.78;
      const sbRightX = rightBx + beakerW * 0.22;
      const sbTopY = beakerTop - 18;
      const sbDipY = beakerTop + beakerH * 0.52;
      const sbTube = compact ? 11 : 14;

      ctx.save();
      ctx.strokeStyle = c.dark ? 'rgba(220, 213, 199, 0.22)' : 'rgba(28, 26, 23, 0.10)';
      ctx.lineWidth = sbTube;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(sbLeftX, sbDipY);
      ctx.lineTo(sbLeftX, sbTopY);
      ctx.lineTo(sbRightX, sbTopY);
      ctx.lineTo(sbRightX, sbDipY);
      ctx.stroke();

      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.2;
      // Outer edge & inner edge of glass tube
      const rOff = sbTube / 2;
      ctx.beginPath();
      ctx.moveTo(sbLeftX - rOff, sbDipY);
      ctx.lineTo(sbLeftX - rOff, sbTopY - rOff);
      ctx.lineTo(sbRightX + rOff, sbTopY - rOff);
      ctx.lineTo(sbRightX + rOff, sbDipY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sbLeftX + rOff, sbDipY);
      ctx.lineTo(sbLeftX + rOff, sbTopY + rOff);
      ctx.lineTo(sbRightX - rOff, sbTopY + rOff);
      ctx.lineTo(sbRightX - rOff, sbDipY);
      ctx.stroke();
      ctx.restore();

      label(ctx, 'Salt bridge', w / 2, sbTopY - rOff - 5, {
        color: c.muted, size: 11, align: 'center',
      });

      // Ions moving in salt bridge when active
      if (active) {
        // Cations (+) drift toward cathode; anions (-) drift toward anode.
        const toCathodeDir = info.anodeSide === -1 ? 1 : -1;
        const midX = (sbLeftX + sbRightX) / 2;
        const span = (sbRightX - sbLeftX) * 0.72;
        for (let k = 0; k < 2; k++) {
          const frac = ((phase * 0.32 + k * 0.5) % 1) - 0.5;
          const cx = midX + frac * span * toCathodeDir;
          const ax = midX - frac * span * toCathodeDir;
          ctx.fillStyle = c.cold;
          ctx.beginPath(); ctx.arc(cx, sbTopY - 2, 3, 0, TAU); ctx.fill();
          ctx.fillStyle = c.hot;
          ctx.beginPath(); ctx.arc(ax, sbTopY + 3, 3, 0, TAU); ctx.fill();
        }
        const arrowX1 = w / 2 - 14 * toCathodeDir;
        const arrowX2 = w / 2 + 14 * toCathodeDir;
        arrow(ctx, arrowX1, sbTopY + rOff + 11, arrowX2, sbTopY + rOff + 11, {
          color: c.cold, width: 1.5, head: 6,
        });
        label(ctx, 'K⁺', w / 2, sbTopY + rOff + 23, {
          color: c.cold, size: 11, align: 'center', font: 'mono',
        });
      }

      // External wire with voltmeter in centre and switch on right branch
      const meterR = compact ? 22 : 26;
      const meterX = w / 2;
      const meterY = topWireY;
      const switchX1 = meterX + meterR + 12;
      const switchX2 = Math.min(rightPin.topX - 8, switchX1 + 26);

      ctx.save();
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 2;
      // Left wire
      ctx.beginPath();
      ctx.moveTo(leftPin.topX, leftPin.topY);
      ctx.lineTo(leftPin.topX, topWireY);
      ctx.lineTo(meterX - meterR, topWireY);
      ctx.stroke();

      // Right wire with switch gap
      ctx.beginPath();
      ctx.moveTo(meterX + meterR, topWireY);
      ctx.lineTo(switchX1, topWireY);
      ctx.moveTo(switchX2, topWireY);
      ctx.lineTo(rightPin.topX, topWireY);
      ctx.lineTo(rightPin.topX, rightPin.topY);
      ctx.stroke();

      // Switch blade
      ctx.strokeStyle = closed ? c.accent : c.muted;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(switchX1, topWireY);
      if (closed) ctx.lineTo(switchX2, topWireY);
      else ctx.lineTo(switchX2 - 3, topWireY - 12);
      ctx.stroke();
      ctx.fillStyle = c.ink;
      ctx.beginPath(); ctx.arc(switchX1, topWireY, 2.5, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(switchX2, topWireY, 2.5, 0, TAU); ctx.fill();

      // Voltmeter circle
      ctx.fillStyle = c.panel;
      ctx.strokeStyle = info.voltage > 0 ? c.accent : c.muted;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(meterX, meterY, meterR, 0, TAU);
      ctx.fill();
      ctx.stroke();
      label(ctx, `${info.voltage.toFixed(2)}V`, meterX, meterY + 1, {
        color: c.ink, size: compact ? 11 : 12, align: 'center', baseline: 'middle', weight: 700, font: 'mono',
      });
      ctx.restore();

      // Animated electrons moving along wire from anode to cathode
      if (active) {
        const dir = info.anodeSide === -1 ? 1 : -1; // +1 means left->right
        // Direction arrow above left wire segment
        const eMidX = (leftPin.topX + meterX - meterR) / 2;
        arrow(ctx, eMidX - 18 * dir, topWireY - 13, eMidX + 18 * dir, topWireY - 13, {
          color: c.accent, width: 1.8, head: 7,
        });
        label(ctx, 'e⁻', eMidX, topWireY - 19, {
          color: c.accent, size: 11, align: 'center', weight: 700, font: 'mono',
        });

        // Electron dots travelling along wire path
        const pathPts = [
          [leftPin.topX, leftPin.topY],
          [leftPin.topX, topWireY],
          [rightPin.topX, topWireY],
          [rightPin.topX, rightPin.topY],
        ];
        if (dir === -1) pathPts.reverse();
        const segLens = [];
        let totalLen = 0;
        for (let i = 0; i < pathPts.length - 1; i++) {
          const d = Math.hypot(pathPts[i + 1][0] - pathPts[i][0], pathPts[i + 1][1] - pathPts[i][1]);
          segLens.push(d);
          totalLen += d;
        }
        const nDots = 7;
        for (let k = 0; k < nDots; k++) {
          let dist = (((phase * 0.55 + k / nDots) % 1) + 1) % 1 * totalLen;
          for (let s = 0; s < segLens.length; s++) {
            if (dist <= segLens[s] || s === segLens.length - 1) {
              const t = segLens[s] ? dist / segLens[s] : 0;
              const px = pathPts[s][0] + (pathPts[s + 1][0] - pathPts[s][0]) * t;
              const py = pathPts[s][1] + (pathPts[s + 1][1] - pathPts[s][1]) * t;
              // Skip if hidden behind voltmeter disc
              if (Math.hypot(px - meterX, py - meterY) > meterR + 2) {
                ctx.fillStyle = c.accent;
                ctx.beginPath();
                ctx.arc(px, py, 3.6, 0, TAU);
                ctx.fill();
              }
              break;
            }
            dist -= segLens[s];
          }
        }
      } else if (!closed && info.anodeSide !== 0) {
        label(ctx, 'Switch open', (switchX1 + switchX2) / 2, topWireY - 17, {
          color: c.muted, size: 11, align: 'center',
        });
      }

      // Role + half-reaction labels directly under each beaker
      const lblY = beakerTop + beakerH + 15;
      const drawRole = (cx, metal, side) => {
        const isAnode = info.anodeSide === side;
        const isCathode = info.anodeSide === -side;
        const roleTxt = isAnode ? 'ANODE · oxidises' : isCathode ? 'CATHODE · reduces' : 'Equal potential';
        const roleCol = isAnode ? c.bad : isCathode ? c.good : c.muted;
        label(ctx, roleTxt, cx, lblY, { color: roleCol, size: 11, align: 'center', weight: 700 });
        const eTerm = metal.n === 1 ? 'e⁻' : `${metal.n}e⁻`;
        const eq = isAnode
          ? `${metal.sym} → ${metal.ion} + ${eTerm}`
          : isCathode
            ? `${metal.ion} + ${eTerm} → ${metal.sym}`
            : `${metal.sym} (${fmtV(metal.e0)})`;
        label(ctx, eq, cx, lblY + 14, { color: c.muted, size: 11, align: 'center', font: 'mono' });
      };
      drawRole(leftBx + beakerW / 2, info.L, -1);
      drawRole(rightBx + beakerW / 2, info.R, 1);

      // Ship-hull badge if active
      if (info.isShipHull) {
        label(ctx, 'Ship hull preset: Zn sacrifices itself to protect Fe', w / 2, 15, {
          color: c.accent, size: 11, align: 'center', weight: 600,
        });
      }

      // Bottom standard electrode potential scale (interactive draggable pins!)
      const g = scaleGeom();
      ctx.save();
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(g.sx, g.sy);
      ctx.lineTo(g.sx + g.sw, g.sy);
      ctx.stroke();

      // Highlight gap between L and R on scale
      const xL = g.ex(info.L.e0);
      const xR = g.ex(info.R.e0);
      if (Math.abs(xR - xL) > 1) {
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(xL, g.sy);
        ctx.lineTo(xR, g.sy);
        ctx.stroke();
      }

      // Ticks for all metals + H2 reference (0 V)
      const xH = g.ex(0);
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(xH, g.sy - 6); ctx.lineTo(xH, g.sy + 6); ctx.stroke();
      label(ctx, 'H₂ 0V', xH, g.sy + 19, { color: c.muted, size: 11, align: 'center', font: 'mono' });

      for (const m of METALS) {
        const mx = g.ex(m.e0);
        ctx.fillStyle = c.faint;
        ctx.beginPath(); ctx.arc(mx, g.sy, 2.2, 0, TAU); ctx.fill();
      }

      label(ctx, compact ? '−3 V' : '−3 V (gives e⁻)', g.sx, g.sy + 19, { color: c.muted, size: 11, align: 'left' });
      label(ctx, compact ? '+1.5 V' : '+1.5 V (pulls e⁻)', g.sx + g.sw, g.sy + 19, { color: c.muted, size: 11, align: 'right' });

      // Draggable pins for left and right electrodes
      const drawPin = (px, sym, color, offsetSide) => {
        ctx.fillStyle = color;
        ctx.strokeStyle = c.panel;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, g.sy, 6.5, 0, TAU);
        ctx.fill();
        ctx.stroke();
        label(ctx, sym, px + offsetSide * 10, g.sy - 10, {
          color: c.ink, size: 11, align: 'center', weight: 700, font: 'mono',
        });
      };
      const samePin = Math.abs(xL - xR) < 12;
      drawPin(xL, info.L.sym, info.anodeSide === -1 ? c.bad : info.anodeSide === 1 ? c.good : c.accent, samePin ? -0.9 : 0);
      drawPin(xR, info.R.sym, info.anodeSide === 1 ? c.bad : info.anodeSide === -1 ? c.good : c.accent, samePin ? 0.9 : 0);
      ctx.restore();
    }

    view.onResize = () => draw();
    syncReadouts();
    draw();

    let frame = 0;
    lab.loop((dt) => {
      const info = cellInfo();
      const active = closed && info.anodeSide !== 0 && wear < 0.995;
      if (active) {
        const speed = 0.35 + info.voltage * 0.45;
        if (!lab.reducedMotion) phase = (phase + dt * speed) % 1000;
        // Slow realistic dissolution so reader watches anode thin over ~25–45 s
        wear = clamp(wear + dt * (0.012 + info.voltage * 0.01), 0, 1);
      }
      if (!lab.reducedMotion) {
        for (const p of ions) {
          p.u += p.vx * dt;
          p.v += p.vy * dt;
          if (p.u < 0.1 || p.u > 0.9) { p.vx = -p.vx; p.u = clamp(p.u, 0.1, 0.9); }
          if (p.v < 0.1 || p.v > 0.9) { p.vy = -p.vy; p.v = clamp(p.v, 0.1, 0.9); }
        }
      }
      draw();
      if (frame++ % 15 === 0) syncReadouts();
    });
  },
};
