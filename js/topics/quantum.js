import { clamp, fmt, label, arrow, wavelengthToRGB, TAU } from '../kit.js';

// Lab model: Hydrogen energy levels E_n = -13.6 eV / n² (n = 1..6) with air wavelengths
// computed via hydrogen's Rydberg constant R_H = 1.0967758e-2 nm⁻¹ (giving the exact
// Balmer lines 656.3, 486.1, 434.0, 410.2 nm). Element fingerprints use persistent
// visible emission wavelengths from the NIST Atomic Spectra Database.

const HC_EV_NM = 1239.8419;       // eV·nm
const R_H_AIR = 1.09708e-2;       // n_air * R_H in nm⁻¹ (matches NIST air wavelengths)
const E1_H = -13.6057;            // eV
const LAMBDA_MIN = 380;
const LAMBDA_MAX = 750;

const ELEMENTS = {
  H: {
    name: 'Hydrogen (H)',
    note: 'Balmer series (n → 2) gives the four visible lines',
    glow: 'rgb(218, 120, 165)',
    lines: [
      { nm: 656.3, rel: 1.0, tag: 'Hα (3→2)' },
      { nm: 486.1, rel: 0.78, tag: 'Hβ (4→2)' },
      { nm: 434.0, rel: 0.55, tag: 'Hγ (5→2)' },
      { nm: 410.2, rel: 0.40, tag: 'Hδ (6→2)' },
    ],
  },
  He: {
    name: 'Helium (He)',
    note: 'Discovered in sunlight (587.6 nm yellow line) in 1868',
    glow: 'rgb(245, 205, 145)',
    lines: [
      { nm: 706.5, rel: 0.45, tag: 'Red' },
      { nm: 667.8, rel: 0.75, tag: 'Red' },
      { nm: 587.6, rel: 1.0, tag: 'D₃ yellow' },
      { nm: 501.6, rel: 0.65, tag: 'Green' },
      { nm: 492.2, rel: 0.35, tag: 'Cyan' },
      { nm: 471.3, rel: 0.40, tag: 'Blue' },
      { nm: 447.1, rel: 0.85, tag: 'Blue' },
      { nm: 402.6, rel: 0.40, tag: 'Violet' },
    ],
  },
  Ne: {
    name: 'Neon (Ne)',
    note: 'Dense cluster of red-orange lines powers neon signs',
    glow: 'rgb(240, 95, 48)',
    lines: [
      { nm: 703.2, rel: 0.60, tag: 'Red' },
      { nm: 692.9, rel: 0.55, tag: 'Red' },
      { nm: 659.9, rel: 0.50, tag: 'Red' },
      { nm: 650.7, rel: 0.75, tag: 'Red' },
      { nm: 640.2, rel: 1.0, tag: 'Red-orange' },
      { nm: 633.4, rel: 0.65, tag: 'Red-orange' },
      { nm: 626.6, rel: 0.60, tag: 'Orange' },
      { nm: 614.3, rel: 0.75, tag: 'Orange' },
      { nm: 609.6, rel: 0.60, tag: 'Orange' },
      { nm: 585.2, rel: 0.85, tag: 'Yellow' },
      { nm: 540.1, rel: 0.35, tag: 'Green' },
    ],
  },
  Na: {
    name: 'Sodium (Na)',
    note: 'Dominated by the famous 589.0 / 589.6 nm yellow doublet',
    glow: 'rgb(246, 186, 52)',
    lines: [
      { nm: 616.1, rel: 0.20, tag: 'Orange' },
      { nm: 589.6, rel: 0.90, tag: 'D₁ doublet' },
      { nm: 589.0, rel: 1.0, tag: 'D₂ doublet' },
      { nm: 568.8, rel: 0.25, tag: 'Yellow-green' },
    ],
  },
  Hg: {
    name: 'Mercury (Hg)',
    note: 'Strong 546.1 nm green and 435.8 nm violet-blue lines',
    glow: 'rgb(155, 205, 225)',
    lines: [
      { nm: 579.1, rel: 0.70, tag: 'Yellow' },
      { nm: 577.0, rel: 0.75, tag: 'Yellow' },
      { nm: 546.1, rel: 1.0, tag: 'Green' },
      { nm: 435.8, rel: 0.95, tag: 'Blue-violet' },
      { nm: 404.7, rel: 0.75, tag: 'Violet' },
    ],
  },
};

function hydrogenEnergy(n) {
  return E1_H / (n * n);
}

function hydrogenTransition(nFrom, nTo) {
  if (nFrom === nTo) return null;
  const lo = Math.min(nFrom, nTo);
  const hi = Math.max(nFrom, nTo);
  const dE = Math.abs(hydrogenEnergy(hi) - hydrogenEnergy(lo));
  const nm = 1 / (R_H_AIR * (1 / (lo * lo) - 1 / (hi * hi)));
  const emit = nFrom > nTo;
  let band = 'Visible';
  if (nm < 380) band = 'Ultraviolet (invisible)';
  else if (nm > 750) band = 'Infrared (invisible)';
  else if (nm >= 620) band = 'Visible (red)';
  else if (nm >= 585) band = 'Visible (orange-yellow)';
  else if (nm >= 495) band = 'Visible (green-cyan)';
  else if (nm >= 445) band = 'Visible (cyan-blue)';
  else band = 'Visible (violet)';
  return { nFrom, nTo, dE, nm, emit, band, visible: nm >= LAMBDA_MIN && nm <= LAMBDA_MAX };
}

export default {
  id: 'quantum',
  title: 'Quantum jumps and atomic light',
  field: 'physics',
  simple: [
    'Electrons inside an atom can only sit on fixed energy steps, like rungs on a ladder, never halfway in between.',
    'When an electron jumps down a step, it gives off a packet of light whose colour matches the size of the drop.',
    'Each element has its own ladder, so every element glows with a unique colour barcode — from neon signs to distant stars.',
  ],
  sections: [
    {
      title: 'Atoms are ladders, not ramps',
      body: `<p>Heat a bar of iron until it glows and it gives off a smooth rainbow of light. Pass electricity through a glass tube of hydrogen or neon gas, and you see something completely different. The gas shines only at a handful of sharp, bright colours, with darkness in between.</p>
      <p>The reason lies in quantum physics. An electron bound inside an atom cannot hold any energy it likes. It must sit on fixed <span class="term" data-def="The fixed energy steps an electron is allowed to have inside an atom, with no values permitted in between.">energy levels</span>, like rungs on a ladder with uneven spacing. It can sit on step 2 or step 3, never halfway in between.</p>`,
    },
    {
      title: 'Quantum jumps and packets of light',
      body: `<p>To move from a higher step to a lower one, an electron makes a sudden jump. It releases the exact energy difference as one tiny packet of light called a <span class="term" data-def="A single packet of light energy whose energy sets its wavelength and colour.">photon</span>.</p>
      <p>The size of the energy drop sets the photon’s wavelength and colour. Big drops make short-wavelength blue or invisible ultraviolet light. Smaller drops make longer-wavelength red or invisible infrared light.</p>
      <p>The process runs backwards as well. An atom can <span class="term" data-def="Take in a passing photon, using its energy to lift an electron to a higher energy level.">absorb</span> a passing photon only if the photon’s energy matches the gap between two of its steps. In hydrogen, jumps down to the second step make four visible colours: red, cyan-blue, blue-violet and violet. Jumps all the way to the bottom step make ultraviolet light, while jumps to the third step make infrared light.</p>`,
    },
    {
      title: 'Every element’s light barcode',
      body: `<p>Each chemical element has a different charge in its centre and a different crowd of electrons. That gives every element its own unique ladder of energy levels — and its own barcode of coloured lines.</p>
      <p>Neon packs a cluster of bright red-orange lines, giving neon signs their glow. Sodium vapour pours almost all its visible light into a tight yellow pair once familiar from street lamps. Mercury lamps shine strongly in green and blue-violet.</p>
      <p>The same idea powers fireworks (strontium salts glow red, barium green, copper blue) and modern <span class="term" data-def="Semiconductor chips (LEDs) whose energy gap is tuned so falling electrons emit one chosen colour of light.">light-emitting diodes</span> (LEDs). Spectra even tell us what stars trillions of kilometres away are made of: cooler gas around a star absorbs its signature wavelengths, leaving dark lines in the star’s rainbow.</p>`,
    },
    {
      title: 'The hydrogen numbers',
      deeper: true,
      body: `<p>For hydrogen, the simplest atom, the rungs sit at <em>E<sub>n</sub></em> = −13.6 eV / <em>n</em><sup>2</sup>, where <em>n</em> = 1 is the lowest (ground) state and eV stands for electron-volts, an energy unit at the atomic scale. Each photon’s energy fixes its frequency through Planck’s relation <em>E</em> = <em>hf</em>.</p>
      <p>Jumps ending on <em>n</em> = 1 emit ultraviolet light (the Lyman series), jumps ending on <em>n</em> = 3 emit infrared light, and jumps down to <em>n</em> = 2 produce the four visible <span class="term" data-def="The four visible coloured lines emitted when a hydrogen electron jumps down to energy level n = 2.">Balmer lines</span>: 656.3 nm (red), 486.1 nm (cyan-blue), 434.0 nm (blue-violet) and 410.2 nm (violet). Other famous lines include sodium’s yellow doublet at 589.0 and 589.6 nm, and mercury’s green (546.1 nm) and blue-violet (435.8 nm) lines.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In 1868, astronomers Pierre Janssen and Norman Lockyer examined the Sun’s spectrum during a solar eclipse and noticed a bright yellow line at 587.6 nm matching no element known on Earth. Lockyer named the mystery element <span class="term" data-def="The second lightest chemical element, first spotted in sunlight before it was ever found on Earth.">helium</span>, after the Greek sun god Helios — twenty-seven years before helium was isolated in a laboratory on Earth.</p>
      <p>In 1885, Swiss schoolteacher Johann Balmer spotted a neat mathematical pattern linking hydrogen’s four visible wavelengths. In 1913, Danish physicist Niels Bohr proposed that electrons occupy quantised energy levels and radiate only when jumping between them, deriving Balmer’s formula from first principles and earning the 1922 Nobel Prize in Physics. A decade later, Erwin Schrödinger and Werner Heisenberg replaced Bohr’s circular orbits with quantum wavefunctions that explained multi-electron atoms as well.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The diagram draws Bohr-style rings to make the energy rungs easy to picture, whereas real atomic electrons live in three-dimensional probability clouds called orbitals. The lab also omits fine splitting caused by electron spin, selection rules that make some jumps far rarer than others, and the broad thermal glow of dense solids. Still, the wavelengths shown for hydrogen and the NIST element lines are the real measured colours of those atoms.</p>`,
    },
  ],
  everyday: [
    'Neon shop signs glow red-orange because electricity knocks neon electrons up to higher steps, and they fall back emitting neon’s red-orange lines.',
    'Yellow sodium street lamps and green-white fluorescent tubes (which start from mercury vapour) owe their colour directly to atomic energy gaps.',
    'Firework colours come from heating metal salts — sodium for yellow, strontium for red, copper for blue — until their atoms jump and glow.',
    'LEDs in phone screens and household bulbs make electrons drop across a tuned energy gap inside a semiconductor crystal.',
  ],
  misconception: {
    wrong: 'Atoms glow with a single colour because each element reflects that colour from white light.',
    right: 'Glowing gases make their own light at fixed wavelengths set by their electron energy gaps, and absorb those exact same wavelengths from passing white light.',
  },
  relation: {
    formula: 'Δ<i>E</i> = <i>hf</i> = <i>hc</i> / <i>λ</i>',
    meaning: 'A photon’s energy equals the gap ΔE between two atomic energy levels. Here h is Planck’s constant (about 6.63 × 10⁻³⁴ J·s), f is frequency, c is the speed of light and λ is wavelength.',
  },
  tryThis: [
    'Click “Show all 4 visible lines” to fill the hydrogen colour strip with its four visible lines.',
    'Click step 3 and then step 2 on the hydrogen ladder to release the red 656.3 nm photon.',
    'Jump down to step 1 (such as 2 to 1). The energy drop is over five times bigger, pushing the photon into invisible ultraviolet.',
    'Switch between H, He, Ne, Na and Hg to compare barcodes, then toggle “Absorption spectrum” to see dark starlight lines.',
  ],
  predict: {
    question: 'Hydrogen gives off four bright visible colours. White light then shines through cool hydrogen gas. Where will the dark, missing colours appear?',
    options: ['At exactly the same places as the bright lines', 'At completely different colours from the bright lines', 'Spread evenly across the whole rainbow'],
    answer: 0,
    check: 'Click “Show all 4 visible lines”, then switch on “Absorption spectrum (dark lines)” and compare where the lines sit.',
    explain: 'The dark lines sit at exactly the same wavelengths as the bright ones. An atom absorbs only photons that match a gap on its own ladder, the same gaps it uses to give off light.',
  },
  quiz: [
    {
      q: 'A neon shop sign glows red-orange at night. Where does that colour come from?',
      options: ['The glass tube is painted red-orange', 'Neon atoms give off light at fixed colours', 'The gas reflects red-orange from room light'],
      answer: 1,
      why: 'Electricity knocks neon’s electrons up to higher steps. As they jump back down, each drop gives off a photon of one exact colour. Neon’s strongest drops happen to be red-orange.',
    },
    {
      q: 'Firework makers add strontium for red and copper for blue. Why do different metals glow in different colours?',
      options: ['Each element has its own ladder of steps', 'Hotter metals always burn with bluer flames', 'Each metal reflects the colour of the flame'],
      answer: 0,
      why: 'Every element has its own ladder of energy steps. Heat lifts electrons up, and as they fall back they give off light only at that element’s own colours, like a barcode.',
    },
    {
      q: 'Electricity makes a tube of hydrogen gas glow. Why do you see only a few sharp colours instead of a smooth rainbow?',
      options: ['The glass tube blocks the other colours', 'The gas is too cool to make a rainbow', 'Electrons drop only between fixed steps'],
      answer: 2,
      why: 'An electron in an atom can sit only on fixed energy steps. Each drop between two steps has one exact size, so it makes one exact colour. A few possible drops give a few sharp lines.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 3, ch. 6 — Photons and Matter Waves', url: 'https://openstax.org/books/university-physics-volume-3/pages/6-introduction' },
    { title: 'OpenStax University Physics Vol. 3, ch. 8 — Atomic Structure', url: 'https://openstax.org/books/university-physics-volume-3/pages/8-introduction' },
    { title: 'NIST Atomic Spectra Database', url: 'https://physics.nist.gov/PhysRefData/ASD/lines_form.html' },
    { title: 'Nobel Prize in Physics 1922 — Niels Bohr', url: 'https://www.nobelprize.org/prizes/physics/1922/bohr/facts/' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 11, minHeight: 300, maxHeight: 540, label: 'Hydrogen energy-level ladder, Bohr rings and atomic emission or absorption spectrum strip' });

    let elementKey = 'H';
    let nStart = 3;
    let nEnd = 2;
    let absorption = false;
    let pendingLevel = null; // first clicked rung in H mode
    let selectedLineIdx = 0; // inspected line in non-H mode

    // Built-up hydrogen visible spectrum lines (wavelength -> transition)
    const collectedH = new Map();
    let anim = { active: false, t: 0, duration: 1.0, tr: null };

    function triggerJump(fromN, toN, record = true) {
      nStart = fromN;
      nEnd = toN;
      const tr = hydrogenTransition(fromN, toN);
      anim = { active: Boolean(tr), t: 0, duration: lab.reducedMotion ? 0.15 : 0.95, tr };
      if (record && tr && tr.visible) {
        collectedH.set(tr.nm.toFixed(1), tr);
      }
      updateReadouts();
    }

    // Visually legible rung positions (0 = top n=6, 1 = bottom n=1), compressed gently so n=2..6 are easy to click
    const RUNG_FRAC = { 6: 0.10, 5: 0.22, 4: 0.36, 3: 0.54, 2: 0.74, 1: 0.96 };

    function layout(w, h) {
      const narrow = w < 440;
      const pad = 12;
      const stripH = 54;
      const stripY = h - stripH - 22;
      const stripX = pad + 4;
      const stripW = w - 2 * pad - 8;
      const topY = 26;
      const topH = Math.max(150, stripY - topY - 22);
      const ladderX = pad + 4;
      const ladderW = narrow ? (w - 2 * pad - 8) : Math.round((w - 2 * pad - 20) * 0.58);
      const bohrCx = ladderX + ladderW + (w - pad - (ladderX + ladderW)) / 2;
      const bohrCy = topY + topH * 0.52;
      const bohrMaxR = narrow ? 0 : Math.min((w - pad - (ladderX + ladderW)) * 0.44, topH * 0.44);
      return { narrow, pad, topY, topH, ladderX, ladderW, bohrCx, bohrCy, bohrMaxR, stripX, stripY, stripW, stripH };
    }

    function rungY(n, L) {
      return L.topY + 14 + RUNG_FRAC[n] * (L.topH - 24);
    }

    function nmToX(nm, L) {
      return L.stripX + ((nm - LAMBDA_MIN) / (LAMBDA_MAX - LAMBDA_MIN)) * L.stripW;
    }

    function drawWavePacket(ctx, x1, y1, x2, y2, color, dashed) {
      const dx = x2 - x1, dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) return;
      const ux = dx / dist, uy = dy / dist;
      const nx = -uy, ny = ux;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      if (dashed) ctx.setLineDash([4, 3]);
      ctx.beginPath();
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const env = Math.sin(u * Math.PI);
        const wave = Math.sin(u * TAU * 3.5) * 5.5 * env;
        const px = x1 + dx * u + nx * wave;
        const py = y1 + dy * u + ny * wave;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      arrow(ctx, x2 - ux * 10, y2 - uy * 10, x2, y2, { color, width: 2, head: 7 });
      ctx.restore();
    }

    function drawSpectrumStrip(ctx, L, c) {
      const { stripX: x, stripY: y, stripW: w, stripH: h } = L;
      const title = elementKey === 'H'
        ? (absorption ? 'Hydrogen dark-line strip (collected jumps)' : 'Hydrogen colour strip (builds up as you jump)')
        : `${ELEMENTS[elementKey].name} — ${absorption ? 'absorption' : 'emission'} barcode (NIST)`;
      label(ctx, title, x, y - 6, { color: c.muted, size: 11 });

      // Background: continuous rainbow in absorption mode, deep dark box in emission mode
      if (absorption) {
        const cols = Math.min(180, Math.max(80, Math.round(w / 2)));
        for (let i = 0; i < cols; i++) {
          const nm = LAMBDA_MIN + (i / (cols - 1)) * (LAMBDA_MAX - LAMBDA_MIN);
          ctx.fillStyle = wavelengthToRGB(nm, 0.9);
          ctx.fillRect(x + (i / cols) * w, y, w / cols + 1, h);
        }
      } else {
        ctx.fillStyle = c.dark ? '#0b0a08' : '#161513';
        ctx.fillRect(x, y, w, h);
      }

      // Lines to render
      let lines = [];
      let activeNm = null;
      if (elementKey === 'H') {
        lines = [...collectedH.values()].map((tr) => ({ nm: tr.nm, rel: 0.95, tag: `${tr.nFrom}→${tr.nTo}` }));
        if (anim.tr && anim.tr.visible) activeNm = anim.tr.nm;
      } else {
        lines = ELEMENTS[elementKey].lines;
        const sel = lines[clamp(selectedLineIdx, 0, lines.length - 1)];
        if (sel) activeNm = sel.nm;
      }

      for (const ln of lines) {
        const lx = nmToX(ln.nm, L);
        if (absorption) {
          ctx.strokeStyle = '#11100e';
          ctx.lineWidth = 2.2 + ln.rel * 1.4;
        } else {
          ctx.strokeStyle = wavelengthToRGB(ln.nm, 0.35 + 0.65 * ln.rel);
          ctx.lineWidth = 1.8 + ln.rel * 1.8;
        }
        ctx.beginPath();
        ctx.moveTo(lx, y + 1);
        ctx.lineTo(lx, y + h - 1);
        ctx.stroke();
      }

      // Highlight active line with pointer triangle below strip
      if (activeNm && activeNm >= LAMBDA_MIN && activeNm <= LAMBDA_MAX) {
        const ax = nmToX(activeNm, L);
        ctx.fillStyle = c.accent;
        ctx.beginPath();
        ctx.moveTo(ax, y + h + 2);
        ctx.lineTo(ax - 5, y + h + 9);
        ctx.lineTo(ax + 5, y + h + 9);
        ctx.closePath();
        ctx.fill();
      }

      // Border
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

      // Wavelength scale ticks (avoid colliding with the unit label on the right)
      for (const nm of [400, 450, 500, 550, 600, 650, 700]) {
        if (L.narrow && nm % 100 !== 0) continue;
        const tx = nmToX(nm, L);
        ctx.strokeStyle = c.rule;
        ctx.beginPath(); ctx.moveTo(tx, y + h); ctx.lineTo(tx, y + h + 4); ctx.stroke();
        label(ctx, `${nm}`, tx, y + h + 16, { color: c.muted, size: 11, align: 'center', font: 'mono' });
      }
      label(ctx, '750 nm', x + w, y + h + 16, { color: c.muted, size: 11, align: 'right', font: 'mono' });
    }

    function drawHydrogen(ctx, L, c) {
      const hint = pendingLevel
        ? `Picked step ${pendingLevel} — click a second step to jump`
        : (L.narrow ? 'Tap two energy steps to jump' : 'Click any two energy steps to release or absorb a photon');
      label(ctx, hint, L.ladderX, 16, { color: pendingLevel ? c.accent : c.muted, size: 11, weight: pendingLevel ? 600 : 500 });

      // Ladder frame
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(L.ladderX + 0.5, L.topY + 0.5, L.ladderW - 1, L.topH - 1);

      // Ionisation line (free electron, 0 eV)
      const yInf = L.topY + 12;
      const lineL = L.ladderX + 52;
      const lineR = L.ladderX + L.ladderW - 76;
      ctx.save();
      ctx.strokeStyle = c.faint;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(lineL, yInf); ctx.lineTo(lineR, yInf); ctx.stroke();
      ctx.restore();
      label(ctx, 'Free', L.ladderX + 8, yInf + 3, { color: c.faint, size: 11, font: 'mono' });
      label(ctx, '0 eV', L.ladderX + L.ladderW - 8, yInf + 3, { color: c.faint, size: 11, align: 'right', font: 'mono' });

      // Energy rungs 1..6
      for (let n = 1; n <= 6; n++) {
        const y = rungY(n, L);
        const isPending = pendingLevel === n;
        const isActive = !pendingLevel && (n === nStart || n === nEnd);
        ctx.strokeStyle = isPending ? c.accent : isActive ? c.ink : c.muted;
        ctx.lineWidth = isPending ? 2.6 : isActive ? 2.0 : 1.25;
        ctx.beginPath(); ctx.moveTo(lineL, y); ctx.lineTo(lineR, y); ctx.stroke();

        label(ctx, `Step ${n}`, L.ladderX + 8, y + 4, { color: isPending || isActive ? c.ink : c.muted, size: 11, font: 'mono', weight: isPending || isActive ? 700 : 500 });
        label(ctx, `${hydrogenEnergy(n).toFixed(2)} eV`, L.ladderX + L.ladderW - 8, y + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      }

      // Transition arrow & animated electron / photon
      const tr = anim.tr;
      const midX = (lineL + lineR) * 0.45;
      const prog = anim.active ? clamp(anim.t / anim.duration, 0, 1) : 1;
      const ease = prog * prog * (3 - 2 * prog);

      if (tr) {
        const y1 = rungY(tr.nFrom, L);
        const y2 = rungY(tr.nTo, L);
        const pColor = tr.visible ? wavelengthToRGB(tr.nm, 1) : c.muted;
        arrow(ctx, midX, y1, midX, y2, { color: pColor, width: 2.2, head: 8 });

        // Moving electron dot
        const ey = y1 + (y2 - y1) * ease;
        ctx.fillStyle = c.accent;
        ctx.beginPath(); ctx.arc(midX, ey, 5.5, 0, TAU); ctx.fill();
        ctx.strokeStyle = c.panel;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Animated wavy photon leaving (emit) or arriving (absorb)
        const ym = (y1 + y2) / 2;
        const waveLen = Math.min(54, (lineR - midX) * 0.72);
        if (tr.emit) {
          const shift = ease * 18;
          drawWavePacket(ctx, midX + 12 + shift * 0.4, ym, midX + 12 + waveLen + shift * 0.4, ym, pColor, !tr.visible);
        } else {
          const shift = (1 - ease) * 18;
          drawWavePacket(ctx, midX + 12 + waveLen + shift * 0.4, ym, midX + 12 + shift * 0.4, ym, pColor, !tr.visible);
        }

        // Photon badge
        const badge = tr.visible ? `${tr.nm.toFixed(1)} nm` : (tr.nm < 380 ? `UV (${Math.round(tr.nm)} nm)` : `IR (${Math.round(tr.nm)} nm)`);
        label(ctx, badge, midX + 16, ym - 10, { color: tr.visible ? c.ink : c.muted, size: 11, font: 'mono', weight: 600 });
      } else {
        // Stationary electron on nStart
        const y = rungY(nStart, L);
        ctx.fillStyle = c.accent;
        ctx.beginPath(); ctx.arc(midX, y, 5.5, 0, TAU); ctx.fill();
      }

      if (pendingLevel != null) {
        const py = rungY(pendingLevel, L);
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(midX, py, 10, 0, TAU); ctx.stroke();
        label(ctx, 'pick target rung', lineL + 4, py - 6, { color: c.accent, size: 11, weight: 600 });
      }

      // Bohr schematic rings on right (when viewport has space)
      if (!L.narrow && L.bohrMaxR > 35) {
        const bx = L.bohrCx, by = L.bohrCy;
        label(ctx, 'Atom view (sketch)', bx, L.topY + 13, { color: c.muted, size: 11, align: 'center' });
        for (let n = 1; n <= 6; n++) {
          const r = (n / 6) * L.bohrMaxR;
          ctx.strokeStyle = (n === nStart || n === nEnd) ? c.muted : c.rule;
          ctx.lineWidth = (n === nStart || n === nEnd) ? 1.4 : 1;
          ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.stroke();
        }
        // Nucleus
        ctx.fillStyle = c.hot;
        ctx.beginPath(); ctx.arc(bx, by, 5.5, 0, TAU); ctx.fill();
        label(ctx, '+', bx, by + 0.5, { color: c.panel, size: 11, align: 'center', baseline: 'middle', weight: 700 });

        // Electron orbiting at interpolated radius
        const curN = tr ? (tr.nFrom + (tr.nTo - tr.nFrom) * ease) : nStart;
        const er = (curN / 6) * L.bohrMaxR;
        const theta = -Math.PI * 0.25 + (lab.reducedMotion ? 0 : anim.t * 1.8);
        const ex = bx + Math.cos(theta) * er;
        const ey = by + Math.sin(theta) * er;
        ctx.fillStyle = c.accent;
        ctx.beginPath(); ctx.arc(ex, ey, 5, 0, TAU); ctx.fill();
      }
    }

    function drawElementView(ctx, L, c) {
      const el = ELEMENTS[elementKey];
      label(ctx, `${el.name} · click a line below to inspect`, L.pad + 4, 16, { color: c.muted, size: 11 });

      const boxX = L.pad + 4, boxY = L.topY, boxW = view.w - 2 * L.pad - 8, boxH = L.topH;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(boxX + 0.5, boxY + 0.5, boxW - 1, boxH - 1);

      // Discharge tube preview
      const tubeX = boxX + 20, tubeY = boxY + 24, tubeW = boxW - 40, tubeH = 30;
      ctx.fillStyle = c.muted;
      ctx.fillRect(tubeX - 8, tubeY + 3, 8, tubeH - 6);
      ctx.fillRect(tubeX + tubeW, tubeY + 3, 8, tubeH - 6);
      ctx.fillStyle = el.glow;
      ctx.fillRect(tubeX, tubeY, tubeW, tubeH);
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(tubeX, tubeY, tubeW, tubeH);
      label(ctx, 'Colour of glowing gas', tubeX + tubeW / 2, tubeY + tubeH / 2 + 1, { color: '#1a1714', size: 12, align: 'center', baseline: 'middle', weight: 600 });

      label(ctx, el.note, boxX + 16, tubeY + tubeH + 22, { color: c.ink, size: 12 });

      // Relative brightness bars for the element's strongest NIST lines
      const barsY = tubeY + tubeH + 40;
      const barsH = Math.max(46, boxY + boxH - barsY - 24);
      const selIdx = clamp(selectedLineIdx, 0, el.lines.length - 1);
      el.lines.forEach((ln, idx) => {
        const lx = nmToX(ln.nm, L);
        const bh = ln.rel * barsH;
        const isSel = idx === selIdx;
        ctx.strokeStyle = wavelengthToRGB(ln.nm, 1);
        ctx.lineWidth = isSel ? 5 : 3;
        ctx.beginPath();
        ctx.moveTo(lx, barsY + barsH);
        ctx.lineTo(lx, barsY + barsH - bh);
        ctx.stroke();
        if (isSel) {
          ctx.fillStyle = c.ink;
          ctx.beginPath(); ctx.arc(lx, barsY + barsH - bh - 5, 3.5, 0, TAU); ctx.fill();
          const align = lx < boxX + 70 ? 'left' : lx > boxX + boxW - 70 ? 'right' : 'center';
          label(ctx, `${ln.nm.toFixed(1)} nm (${ln.tag})`, lx, barsY + barsH + 15, { color: c.ink, size: 11, align, font: 'mono', weight: 600 });
        }
      });
      // Baseline
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(boxX + 12, barsY + barsH + 0.5); ctx.lineTo(boxX + boxW - 12, barsY + barsH + 0.5); ctx.stroke();
    }

    function updateReadouts() {
      if (elementKey === 'H') {
        const tr = hydrogenTransition(nStart, nEnd);
        if (!tr) {
          out.set('jump', `Step ${nStart} (no jump)`);
          out.set('energy', '0.00 eV');
          out.set('wave', '—');
          out.set('band', 'Same step');
        } else {
          out.set('jump', `Step ${tr.nFrom} → ${tr.nTo} (${tr.emit ? 'emit' : 'absorb'})`);
          out.set('energy', fmt(tr.dE, 2, 'eV'));
          out.set('wave', fmt(tr.nm, 1, 'nm'));
          out.set('band', tr.band);
        }
      } else {
        const el = ELEMENTS[elementKey];
        const ln = el.lines[clamp(selectedLineIdx, 0, el.lines.length - 1)];
        const dE = HC_EV_NM / ln.nm;
        out.set('jump', `${elementKey} · ${ln.tag}`);
        out.set('energy', fmt(dE, 2, 'eV'));
        out.set('wave', fmt(ln.nm, 1, 'nm'));
        out.set('band', 'Visible light');
      }
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const L = layout(w, h);
      if (elementKey === 'H') drawHydrogen(ctx, L, c);
      else drawElementView(ctx, L, c);
      drawSpectrumStrip(ctx, L, c);
    }

    // Controls
    const elChoice = lab.choice({
      label: 'Element',
      options: [
        { value: 'H', label: 'H' },
        { value: 'He', label: 'He' },
        { value: 'Ne', label: 'Ne' },
        { value: 'Na', label: 'Na' },
        { value: 'Hg', label: 'Hg' },
      ],
      value: elementKey,
      onChange: (v) => {
        elementKey = v;
        pendingLevel = null;
        if (v !== 'H') {
          const lines = ELEMENTS[v].lines;
          // Pick the strongest line by default
          selectedLineIdx = lines.reduce((best, cur, i) => (cur.rel > lines[best].rel ? i : best), 0);
        }
        updateReadouts();
        draw();
      },
    });

    const fromSlider = lab.slider({
      label: 'Start step (hydrogen)', min: 1, max: 6, step: 1, value: nStart, digits: 0,
      onInput: (v) => {
        if (elementKey !== 'H') { elementKey = 'H'; elChoice.value = 'H'; }
        pendingLevel = null;
        triggerJump(v, nEnd, true);
        draw();
      },
    });

    const toSlider = lab.slider({
      label: 'End step (hydrogen)', min: 1, max: 6, step: 1, value: nEnd, digits: 0,
      onInput: (v) => {
        if (elementKey !== 'H') { elementKey = 'H'; elChoice.value = 'H'; }
        pendingLevel = null;
        triggerJump(nStart, v, true);
        draw();
      },
    });

    lab.toggle({
      label: 'Absorption spectrum (dark lines)',
      value: absorption,
      onChange: (v) => { absorption = v; draw(); },
    });

    lab.buttons([
      {
        label: 'Clear strip',
        onClick: () => { collectedH.clear(); draw(); },
      },
      {
        label: 'Show all 4 visible lines', kind: 'primary',
        onClick: () => {
          elementKey = 'H';
          elChoice.value = 'H';
          pendingLevel = null;
          for (const hi of [6, 5, 4, 3]) {
            const tr = hydrogenTransition(hi, 2);
            if (tr && tr.visible) collectedH.set(tr.nm.toFixed(1), tr);
          }
          fromSlider.value = 3;
          toSlider.value = 2;
          triggerJump(3, 2, true);
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'jump', label: 'Jump / line' },
      { key: 'energy', label: 'Photon energy' },
      { key: 'wave', label: 'Wavelength' },
      { key: 'band', label: 'Light type' },
    ]);

    lab.caption('Click two steps on the hydrogen ladder to release or absorb a photon. Switch elements to compare their real colour barcodes.');

    // Direct clicking on energy rungs (H mode) or spectral lines (other elements)
    lab.on(view.el, 'pointerdown', (e) => {
      const p = view.point(e);
      const L = layout(view.w, view.h);
      if (elementKey === 'H' && p.x >= L.ladderX && p.x <= L.ladderX + L.ladderW && p.y >= L.topY && p.y <= L.topY + L.topH) {
        let bestN = null, bestD = 26;
        for (let n = 1; n <= 6; n++) {
          const d = Math.abs(p.y - rungY(n, L));
          if (d < bestD) { bestD = d; bestN = n; }
        }
        if (bestN != null) {
          if (pendingLevel == null) {
            pendingLevel = bestN;
            nStart = bestN;
            fromSlider.value = bestN;
          } else if (pendingLevel === bestN) {
            pendingLevel = null;
          } else {
            const first = pendingLevel;
            pendingLevel = null;
            fromSlider.value = first;
            toSlider.value = bestN;
            triggerJump(first, bestN, true);
          }
          draw();
        }
      } else if (elementKey !== 'H' && p.y >= L.topY && p.y <= L.stripY + L.stripH + 10) {
        const lines = ELEMENTS[elementKey].lines;
        let bestI = 0, bestD = Infinity;
        lines.forEach((ln, i) => {
          const d = Math.abs(p.x - nmToX(ln.nm, L));
          if (d < bestD) { bestD = d; bestI = i; }
        });
        selectedLineIdx = bestI;
        updateReadouts();
        draw();
      }
    });

    // Start with the classic H-alpha transition already triggered
    triggerJump(3, 2, true);
    view.onResize = () => draw();
    lab.loop((dt) => {
      if (anim.active) {
        anim.t += dt;
        if (anim.t >= anim.duration) {
          anim.t = anim.duration;
          anim.active = false;
        }
      } else if (elementKey === 'H' && !lab.reducedMotion) {
        anim.t += dt;
      }
      draw();
    });
  },
};
