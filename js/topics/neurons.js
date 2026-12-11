import { clamp, fmt, label, arrow, plot, TAU } from '../kit.js';

// Lab model: Hodgkin–Huxley (1952) membrane patch shifted to a −70 mV resting potential,
// coupled to a visual axon showing saltatory (myelinated) vs continuous (unmyelinated) conduction.
// Uses Rush–Larsen exponential updates for gating variables (m, h, n) with fixed 0.025 ms substeps.

const V_REST = -70.0;
const G_NA = 120.0;
const G_K = 36.0;
const G_L = 0.3;
const E_NA = 115.0; // relative to V_REST -> +45 mV
const E_K = -12.0;  // relative to V_REST -> -82 mV
const DT_MS = 0.025;
const TRACE_MS = 60;

function vtrap(x, y) {
  const z = x / y;
  if (Math.abs(z) < 1e-5) return y * (1 - z / 2);
  return x / (Math.exp(z) - 1);
}

function rates(u) {
  const am = 0.1 * vtrap(25 - u, 10);
  const bm = 4.0 * Math.exp(-u / 18);
  const ah = 0.07 * Math.exp(-u / 20);
  const bh = 1.0 / (Math.exp((30 - u) / 10) + 1);
  const an = 0.01 * vtrap(10 - u, 10);
  const bn = 0.125 * Math.exp(-u / 80);
  return { am, bm, ah, bh, an, bn };
}

const r0 = rates(0);
const M0 = r0.am / (r0.am + r0.bm);
const H0 = r0.ah / (r0.ah + r0.bh);
const N0 = r0.an / (r0.an + r0.bn);
const E_L = (G_NA * M0 * M0 * M0 * H0 * (-E_NA) + G_K * N0 * N0 * N0 * N0 * (-E_K)) / G_L;

export default {
  id: 'neurons',
  title: 'Neurons and signals',
  field: 'biology',
  simple: [
    'Every sensation, movement and thought travels through your body as brief electrical pulses along nerve cells called neurons.',
    'When a push crosses a tipping point, the cell fires a full-sized spike; stronger pushes send more spikes per second, not taller ones.',
    'These pulses pull your hand off a hot pan in a split second, and dentist anaesthetics block them so you feel no pain.',
  ],
  sections: [
    {
      title: 'A nerve cell is a tiny battery',
      body: `<p>Touch a hot pan and your hand snaps back before you even think. That warning raced along specialised nerve cells called <span class="term" data-def="A nerve cell that carries electrical signals through your brain and body.">neurons</span>.</p>
      <p>Each neuron has three main parts. Branching <span class="term" data-def="Short, tree-like branches on a neuron that collect incoming signals from other cells.">dendrites</span> receive incoming signals, and the cell body adds them up. A long cable called an <span class="term" data-def="The long cable-like fibre of a neuron that carries outgoing electrical spikes.">axon</span> carries the outgoing pulse to a junction called a <span class="term" data-def="The tiny junction where one neuron passes a signal to the next cell.">synapse</span>.</p>
      <p>Even at rest, a neuron is charged like a tiny battery. Protein pumps in its membrane push sodium <span class="term" data-def="An atom or molecule that carries an electric charge, such as positively charged sodium or potassium.">ions</span> out and pull potassium ions in. That leaves the inside of the cell about 70 millivolts more negative than the fluid outside — about a twentieth of an AA battery. This baseline voltage of about −70 mV is the <span class="term" data-def="The steady electrical voltage across a neuron’s membrane when it is not firing, about −70 millivolts.">resting potential</span>.</p>`,
    },
    {
      title: 'All or nothing: how a spike fires',
      body: `<p>Give a neuron a gentle nudge and nothing dramatic happens. Its voltage rises slightly, then leaks back down to −70 mV.</p>
      <p>Push harder, past a tipping point called the <span class="term" data-def="The tipping-point voltage, about −55 millivolts, that a neuron must cross to fire a spike.">threshold</span> (about −55 mV), and the cell fires. Sodium channels in its membrane snap open. Positively charged sodium ions rush into the cell, driving the voltage up to about +35 mV in less than a millisecond.</p>
      <p>Almost at once, the sodium channels plug themselves shut while potassium channels open. Potassium ions rush out and pull the voltage swiftly back down. It briefly dips below −70 mV before settling again. This rapid rise and fall is an <span class="term" data-def="A brief, full-sized electrical spike that travels along a neuron’s axon.">action potential</span>.</p>
      <p>The sodium channels then need a couple of milliseconds to reset. During this <span class="term" data-def="The short pause of a couple of milliseconds after a spike, while sodium channels reset and cannot fire again.">refractory period</span>, that spot cannot fire again. The spike cannot go backward, so signals march cleanly one way along the axon. Every spike has the same full height: a neuron fires completely or not at all.</p>`,
    },
    {
      title: 'How strength and speed work',
      body: `<p>If every spike has the same height, how does your brain tell a feather touch from a firm grip? By timing. A stronger steady push makes the neuron fire more spikes per second — a higher <span class="term" data-def="How many electrical spikes a neuron fires each second.">firing rate</span> — rather than bigger spikes.</p>
      <p>Speed matters too. Many vertebrate axons are wrapped in fatty insulating sleeves called <span class="term" data-def="A fatty insulating sleeve wrapped around many axons that lets electrical signals travel much faster.">myelin</span>, separated by tiny bare gaps. Instead of recharging every millimetre of membrane, the electrical current leaps from gap to gap.</p>
      <p>That jump makes a huge difference. A bare axon carries signals at about 1 metre per second, roughly a slow walking pace. A large myelinated nerve fibre carries impulses up to about 100 metres per second — the length of a football pitch in one second. That is fast enough to pull your hand off a hot pan before you consciously register pain.</p>
      <p>At the far end of the axon, the spike reaches the synapse. There it triggers tiny packets to release chemical <span class="term" data-def="Chemical messengers released across a synapse to pass a signal from one neuron to the next cell.">neurotransmitters</span> across the narrow gap to the next cell.</p>`,
    },
    {
      title: 'Inside the membrane: pumps, gates and nodes',
      deeper: true,
      body: `<p>Keeping the resting battery charged takes constant work. Protein pumps in the cell membrane spend ATP to push sodium ions (Na<sup>+</sup>) out and pull potassium ions (K<sup>+</sup>) in. The channels that open during a spike are <em>voltage-gated</em>: they sense the voltage across the membrane and snap open or shut in response.</p>
      <p>Along a myelinated axon, the tiny bare gaps between sleeves are called <em>nodes of Ranvier</em>. Because the spike leaps from node to node, biologists call this rapid travel <em>saltatory conduction</em>. At the synapse, the tiny packets that hold neurotransmitters are membrane sacs called <em>vesicles</em>.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Most nerve fibres are far too thin to probe easily, so in the late 1940s and 1950s Alan Hodgkin and Andrew Huxley worked on the giant axon of the Atlantic squid — about half a millimetre wide, broad enough to thread a fine silver wire right down its core. By holding the membrane at fixed voltages and measuring the separate sodium and potassium currents, they wrote a set of four differential equations in 1952 that reproduced the action potential from first principles. Together with John Eccles, who worked out how synapses pass signals, they received the 1963 Nobel Prize in Physiology or Medicine.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab solves the classic 1952 squid-axon Hodgkin–Huxley equations for one patch of membrane and scales myelinated versus unmyelinated travel speed visually so both are easy to watch on screen. Real human neurons use dozens of ion-channel subtypes, combine excitatory and inhibitory inputs across complex dendritic trees, and can adjust synaptic strength over time when you learn.</p>`,
    },
  ],
  everyday: [
    'Local anaesthetics at the dentist block sodium channels so pain neurons cannot cross threshold.',
    'When your foot “falls asleep”, pressure temporarily slows signals along myelinated fibres until circulation returns.',
    'Touching a hot stove triggers a spinal reflex in milliseconds because myelinated nerves carry signals at tens of metres per second.',
    'Multiple sclerosis damages the myelin sleeve, slowing or interrupting nerve signals between brain and body.',
  ],
  misconception: {
    wrong: 'A stronger touch sends a taller electrical spike down a nerve.',
    right: 'Every action potential has roughly the same height. Stronger stimuli make the neuron fire more spikes per second.',
  },
  relation: {
    formula: '<i>C</i><sub>m</sub> (d<i>V</i>/d<i>t</i>) = <i>I</i><sub>stim</sub> − <i>I</i><sub>Na</sub> − <i>I</i><sub>K</sub> − <i>I</i><sub>L</sub>',
    meaning: 'Membrane voltage V changes as stimulus current I_stim and ion flows through sodium (I_Na), potassium (I_K) and leak (I_L) channels charge the membrane capacitance C_m.',
  },
  tryThis: [
    'Click Send pulse (or click the cell body) and watch an electrical spike shoot down the axon and peak near +35 mV on the graph.',
    'Click Weak pulse (4 µA/cm²). The voltage nudges toward −62 mV, misses the −55 mV threshold, and falls back without firing.',
    'Switch on Steady stimulus and drag Stimulus strength from 8 to 28 µA/cm². More spikes fire each second, while every peak stays nearly the same height.',
    'Switch Myelin sleeves off and on while firing. Watch the signal shift from a slow creep to fast jumps between gaps.',
  ],
  predict: {
    question: 'A steady push keeps a neuron firing. You make that push much stronger. What happens to the spikes?',
    options: ['Each spike grows much taller', 'More spikes fire each second', 'The spikes stop altogether'],
    answer: 1,
    check: 'Switch on “Steady stimulus”, drag “Stimulus strength” from 8 to 28, and compare “Firing rate” and the peaks on the graph.',
    explain: 'The firing rate climbs from about 60 to about 100 spikes each second. The peaks do not grow taller; they even sink a little. A neuron signals a stronger push by firing more often.',
  },
  quiz: [
    {
      q: 'A very light touch nudges a touch neuron, but its voltage never reaches the tipping point. What does the neuron do?',
      options: ['It fires a small, weak spike', 'It does not fire at all', 'It fires once the touch ends'],
      answer: 1,
      why: 'A neuron fires completely or not at all. Below the threshold of about −55 mV, its voltage rises a little and then leaks back to about −70 mV, and no spike is sent.',
    },
    {
      q: 'You touch a hot pan and your hand snaps back before you even feel pain. What lets the warning travel so fast?',
      options: ['Myelin sleeves let it leap between gaps', 'Nerves carry it at the speed of light', 'Your muscles react with no nerve signal'],
      answer: 0,
      why: 'Fatty myelin sleeves let the signal leap from gap to gap, at up to about 100 metres per second. That is fast for a body, yet light is millions of times faster.',
    },
    {
      q: 'A neuron is resting and not sending any signal. Which statement about it is true?',
      options: ['It holds no charge until a signal arrives', 'Sodium slowly leaks in until it is full', 'Its inside is held about 70 millivolts negative'],
      answer: 2,
      why: 'Even at rest, protein pumps push sodium out and pull potassium in. That keeps the inside about 70 millivolts more negative than the outside, like a tiny charged battery ready to fire.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 35 — The Nervous System', url: 'https://openstax.org/books/biology-2e/pages/35-introduction' },
    { title: 'Nobel Prize in Physiology or Medicine 1963 — Eccles, Hodgkin and Huxley', url: 'https://www.nobelprize.org/prizes/medicine/1963/summary/' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 330,
      maxHeight: 540,
      label: 'Neuron axon conduction animation above a live Hodgkin–Huxley membrane voltage oscilloscope trace',
    });

    let stimStrength = 12;
    let continuous = false;
    let myelinated = true;

    let u = 0;
    let m = M0;
    let h = H0;
    let n = N0;
    let simMs = 0;
    let pulseRemMs = 0;
    let pulseAmp = 0;
    let wasHigh = false;
    let lastPeak = null;
    let curSpikePeak = -70;
    const spikeTimes = [];
    const pulses = []; // travelling spikes along axon: { pos: 0..1, speed }
    const vesicles = []; // synaptic release flashes: { age }
    const trace = []; // { t, v, gNa, gK }
    let sampleAcc = 0;
    let somaBox = null;

    function triggerPulse(amp = stimStrength, durMs = 1.6) {
      pulseAmp = amp;
      pulseRemMs = durMs;
    }

    function stepHH(dt) {
      const I = continuous ? stimStrength : (pulseRemMs > 0 ? pulseAmp : 0);
      if (pulseRemMs > 0) pulseRemMs = Math.max(0, pulseRemMs - dt);

      const { am, bm, ah, bh, an, bn } = rates(u);
      m += (am / (am + bm) - m) * (1 - Math.exp(-(am + bm) * dt));
      h += (ah / (ah + bh) - h) * (1 - Math.exp(-(ah + bh) * dt));
      n += (an / (an + bn) - n) * (1 - Math.exp(-(an + bn) * dt));

      const gNa = G_NA * m * m * m * h;
      const gK = G_K * n * n * n * n;
      const iNa = gNa * (u - E_NA);
      const iK = gK * (u - E_K);
      const iL = G_L * (u - E_L);

      u = clamp(u + (I - iNa - iK - iL) * dt, -40, 140);
      simMs += dt;

      const V = V_REST + u;
      if (V > 0) {
        if (!wasHigh) {
          wasHigh = true;
          curSpikePeak = V;
          spikeTimes.push(simMs);
          while (spikeTimes.length > 8) spikeTimes.shift();
          // Launch travelling axon spike (scaled visually so myelinated is ~6x faster than bare).
          pulses.push({ pos: 0, myelinated });
        } else if (V > curSpikePeak) {
          curSpikePeak = V;
        }
      } else if (wasHigh && V < -15) {
        wasHigh = false;
        lastPeak = curSpikePeak;
      }

      sampleAcc += dt;
      if (sampleAcc >= 0.15) {
        sampleAcc = 0;
        trace.push({ t: simMs, v: V, gNa: gNa / 45, gK: gK / 36 });
        const cutoff = simMs - TRACE_MS;
        while (trace.length > 2 && trace[0].t < cutoff) trace.shift();
      }
    }

    function reset() {
      u = 0; m = M0; h = H0; n = N0;
      simMs = 0;
      pulseRemMs = 0;
      pulseAmp = 0;
      wasHigh = false;
      lastPeak = null;
      curSpikePeak = -70;
      spikeTimes.length = 0;
      pulses.length = 0;
      vesicles.length = 0;
      trace.length = 0;
      sampleAcc = 0;

      // Pre-seed a crisp initial action potential so the first frame shows the full spike shape and axon pulse.
      for (let i = 0; i < Math.round(28 / DT_MS); i++) {
        if (i === Math.round(8 / DT_MS)) triggerPulse(14, 1.6);
        stepHH(DT_MS);
      }
      // Position the seeded pulse mid-axon for immediate visual clarity.
      if (pulses.length) pulses[0].pos = 0.35;
      updateReadouts();
      draw();
    }

    const sStim = lab.slider({
      label: 'Stimulus strength', min: 0, max: 30, step: 1, value: stimStrength, unit: 'µA/cm²',
      hint: 'A single pulse needs about 7 µA/cm² to trigger a spike.',
      onInput: (v) => { stimStrength = v; },
    });

    const tCont = lab.toggle({
      label: 'Steady stimulus', value: continuous,
      onChange: (v) => { continuous = v; },
    });

    const tMyelin = lab.toggle({
      label: 'Myelin sleeves', value: myelinated,
      onChange: (v) => { myelinated = v; updateReadouts(); draw(); },
    });

    lab.buttons([
      { label: 'Send pulse', kind: 'primary', onClick: () => triggerPulse(stimStrength, 1.6) },
      { label: 'Weak pulse', onClick: () => { sStim.set(4); tCont.value = false; continuous = false; triggerPulse(4, 1.6); } },
      {
        label: 'Reset',
        onClick: () => {
          sStim.set(12);
          tCont.value = false; continuous = false;
          tMyelin.value = true; myelinated = true;
          reset();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'v', label: 'Cell voltage' },
      { key: 'peak', label: 'Last spike peak' },
      { key: 'rate', label: 'Firing rate' },
      { key: 'speed', label: 'Signal speed' },
    ]);
    lab.caption('Top: a neuron carrying a spike from its cell body to the synapse. Bottom: voltage inside the cell over time. Click the cell body or Send pulse to fire.');

    function computeRateHz() {
      const recent = spikeTimes.filter((t) => simMs - t < 45);
      if (recent.length < 2) return 0;
      const span = recent[recent.length - 1] - recent[0];
      return span > 0 ? ((recent.length - 1) / span) * 1000 : 0;
    }

    function updateReadouts() {
      out.set('v', fmt(V_REST + u, 1, 'mV'));
      out.set('peak', lastPeak !== null ? `+${fmt(lastPeak, 0, 'mV')}` : 'No spike yet');
      const hz = computeRateHz();
      out.set('rate', hz > 1 ? `${fmt(hz, 0)} spikes/s` : 'Single / at rest');
      out.set('speed', myelinated ? '~80 m/s (with myelin)' : '~1.5 m/s (bare axon)');
    }

    // Click the soma on the canvas to stimulate the neuron directly.
    lab.drag(view, {
      hit(x, y) {
        if (!somaBox) return null;
        if (Math.hypot(x - somaBox.cx, y - somaBox.cy) <= somaBox.r + 20) return 'soma';
        return null;
      },
      move() {},
      end() {
        triggerPulse(stimStrength, 1.6);
      },
      // Keyboard: the cell body is the only target; any arrow key sends a pulse, like a click.
      keys: () => (somaBox ? [{ item: 'soma', x: somaBox.cx, y: somaBox.cy, label: 'Cell body (press an arrow key to send a pulse)' }] : []),
      cursor: 'pointer',
    });

    reset();
    let frame = 0;
    lab.loop((dt) => {
      // Advance simulation ~14 ms per real second so individual 2-ms spikes are easy to watch.
      const simAdvanceMs = dt * (lab.reducedMotion ? 6 : 14);
      const steps = Math.max(1, Math.round(simAdvanceMs / DT_MS));
      const hStep = simAdvanceMs / steps;
      for (let k = 0; k < steps; k++) stepHH(hStep);

      // Advance travelling pulses along the axon.
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        const vVis = p.myelinated ? 0.95 : 0.17;
        p.pos += vVis * dt;
        if (p.pos >= 1) {
          pulses.splice(i, 1);
          vesicles.push({ age: 0 });
        }
      }
      for (let i = vesicles.length - 1; i >= 0; i--) {
        vesicles[i].age += dt;
        if (vesicles[i].age > 0.7) vesicles.splice(i, 1);
      }

      draw();
      if (frame++ % 4 === 0) updateReadouts();
    });

    function drawNeuron(ctx, x, y, w, h, c) {
      const cy = y + h * 0.56;
      const somaR = clamp(w * 0.036, 13, 20);
      const somaX = x + somaR + 24;
      const synX = x + w - 26;
      const axonX0 = somaX + somaR;
      const axonX1 = synX - 18;
      const axonLen = Math.max(60, axonX1 - axonX0);
      somaBox = { cx: somaX, cy, r: somaR };

      label(ctx, myelinated ? 'With myelin · signal jumps between gaps (~80 m/s)' : 'Bare axon · signal creeps steadily (~1.5 m/s)', x, y + 11, {
        color: c.muted, size: 11, weight: 600,
      });

      ctx.save();
      // Dendrites branching to the left of soma.
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      for (const ang of [-2.4, -2.85, 2.85, 2.4]) {
        const x1 = somaX + Math.cos(ang) * somaR;
        const y1 = cy + Math.sin(ang) * somaR;
        const x2 = somaX + Math.cos(ang) * (somaR + 14);
        const y2 = cy + Math.sin(ang) * (somaR + 14);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Bare axon core line.
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(axonX0, cy);
      ctx.lineTo(axonX1, cy);
      ctx.stroke();

      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(axonX0, cy);
      ctx.lineTo(axonX1, cy);
      ctx.stroke();

      // Myelin segments and nodes of Ranvier.
      const segments = 5;
      const gap = 10;
      const segW = (axonLen - gap * (segments + 1)) / segments;
      if (myelinated && segW > 8) {
        for (let i = 0; i < segments; i++) {
          const sx = axonX0 + gap + i * (segW + gap);
          ctx.fillStyle = c.paper;
          ctx.strokeStyle = c.accent;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(sx, cy - 8, segW, 16, 6);
          ctx.fill();
          ctx.stroke();
        }
        if (w >= 400) {
          label(ctx, 'Myelin sleeve', axonX0 + gap + segW * 0.5, cy + 23, { color: c.accent, size: 11, align: 'center' });
          label(ctx, 'Bare gap', axonX0 + gap * 1.5 + segW, cy - 14, { color: c.muted, size: 11, align: 'center' });
        }
      }

      // Travelling action-potential pulses along the axon.
      for (const p of pulses) {
        let px = axonX0 + p.pos * axonLen;
        if (p.myelinated && segW > 8) {
          // Visual saltatory snap: highlights the nearest node and arcs across myelin.
          const idx = Math.min(segments, Math.floor(p.pos * (segments + 0.5)));
          const nodeX = axonX0 + gap * 0.5 + idx * (segW + gap);
          const nextNodeX = Math.min(axonX1, nodeX + segW + gap);
          ctx.strokeStyle = c.hot;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(nodeX, cy - 4);
          ctx.quadraticCurveTo((nodeX + nextNodeX) * 0.5, cy - 22, nextNodeX, cy - 4);
          ctx.stroke();
          px = nodeX;
        }
        ctx.fillStyle = c.hot;
        ctx.beginPath();
        ctx.arc(px, cy, 6.5, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Soma (cell body), tinted with live membrane depolarisation.
      const depol = clamp(u / 95, 0, 1);
      ctx.fillStyle = depol > 0.35 ? c.hot : u < -4 ? c.cold : c.accent;
      ctx.globalAlpha = 0.2 + 0.65 * Math.max(depol, u < -4 ? 0.45 : 0.15);
      ctx.beginPath();
      ctx.arc(somaX, cy, somaR, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = depol > 0.35 ? c.hot : c.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(somaX, cy, somaR, 0, TAU);
      ctx.stroke();
      label(ctx, 'Cell body', somaX, cy + somaR + 13, { color: c.muted, size: 11, align: 'center' });

      // Synaptic terminal and receiving dendrite bud.
      ctx.fillStyle = c.panel;
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(axonX1 + 4, cy, 7, -Math.PI * 0.6, Math.PI * 0.6);
      ctx.stroke();

      // Postsynaptic target arc.
      ctx.beginPath();
      ctx.arc(synX + 4, cy, 10, Math.PI * 0.6, Math.PI * 1.4);
      ctx.stroke();
      label(ctx, 'Synapse', synX - 6, cy + somaR + 13, { color: c.muted, size: 11, align: 'center' });

      // Neurotransmitter vesicles crossing cleft when a spike arrives.
      for (const v of vesicles) {
        const frac = clamp(v.age / 0.55, 0, 1);
        const alpha = 1 - frac;
        ctx.fillStyle = c.hot;
        ctx.globalAlpha = alpha;
        for (const dy of [-5, 0, 5]) {
          ctx.beginPath();
          ctx.arc(axonX1 + 8 + frac * 14, cy + dy, 2.2, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const pad = 14;
      const topH = clamp(h * 0.33, 96, 138);
      drawNeuron(ctx, pad, 10, w - pad * 2, topH, c);

      // Divider line between axon and oscilloscope.
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad, topH + 16.5);
      ctx.lineTo(w - pad, topH + 16.5);
      ctx.stroke();

      // Oscilloscope plot.
      const px = pad + 38;
      const py = topH + 34;
      const pw = Math.max(120, w - px - pad - 6);
      const ph = Math.max(110, h - py - 28);

      const xmin = Math.max(0, simMs - TRACE_MS);
      const xmax = xmin + TRACE_MS;
      const ymin = -90;
      const ymax = 50;

      const vData = trace.map((p) => [p.t, p.v]);
      // Scale Na+ and K+ channel openings into the bottom band (-90 to -58 mV) for clear comparison.
      const naData = trace.map((p) => [p.t, ymin + clamp(p.gNa, 0, 1.3) * 32]);
      const kData = trace.map((p) => [p.t, ymin + clamp(p.gK, 0, 1.3) * 32]);

      const { my } = plot(ctx, {
        x: px, y: py, w: pw, h: ph,
        xmin, xmax, ymin, ymax,
        xlabel: 'Time (ms)',
        ylabel: 'Voltage (mV)',
        c, grid: 4,
        series: [
          { data: naData, color: c.hot, width: 1.3, dash: [3, 3] },
          { data: kData, color: c.cold, width: 1.3, dash: [3, 3] },
          { data: vData, color: c.ink, width: 2.3 },
        ],
      });

      // Threshold (−55 mV) and Rest (−70 mV) guide lines.
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = c.warn;
      ctx.beginPath();
      ctx.moveTo(px, my(-55));
      ctx.lineTo(px + pw, my(-55));
      ctx.stroke();

      ctx.strokeStyle = c.faint;
      ctx.beginPath();
      ctx.moveTo(px, my(-70));
      ctx.lineTo(px + pw, my(-70));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Y ticks.
      for (const v of [-90, -70, -55, 0, 40]) {
        label(ctx, `${v > 0 ? '+' : ''}${v}`, px - 6, my(v) + 4, {
          color: v === -55 ? c.warn : c.muted,
          size: 11, align: 'right', font: 'mono',
        });
      }

      label(ctx, 'Threshold −55 mV', px + pw - 4, my(-55) - 5, { color: c.warn, size: 11, align: 'right', weight: 600 });
      const legItems = w >= 420
        ? [['-- Potassium out', c.cold, 0], ['-- Sodium in', c.hot, 98], ['— Voltage', c.ink, 178]]
        : [['-- Potassium', c.cold, 0], ['-- Sodium', c.hot, 78], ['— Voltage', c.ink, 142]];
      for (const [text, col, dx] of legItems) {
        label(ctx, text, px + pw - dx, py - 6, { color: col, size: 11, align: 'right', weight: 600 });
      }
    }
  },
};
