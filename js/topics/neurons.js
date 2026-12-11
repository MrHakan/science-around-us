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
  sections: [
    {
      title: 'Electricity in living cells',
      body: `<p>Every sensation, movement and thought travels through your body as brief electrical pulses along specialised cells called <span class="term">neurons</span>. A typical neuron has branching <span class="term">dendrites</span> that receive inputs, a cell body that adds them up, and a long cable called an <span class="term">axon</span> that carries the outgoing signal to a junction called a <span class="term">synapse</span>.</p>
      <p>Even at rest, a neuron is charged like a tiny battery. Protein pumps in its membrane spend ATP to push sodium ions (Na<sup>+</sup>) out and pull potassium ions (K<sup>+</sup>) in, leaving the inside of the cell about 70 millivolts more negative than the fluid outside. That baseline voltage (about −70 mV) is the <span class="term">resting potential</span>.</p>`,
    },
    {
      title: 'The all-or-nothing spike',
      body: `<p>When a stimulus nudges the voltage upward slightly, nothing dramatic happens — the membrane simply leaks back to −70 mV. But if the voltage crosses a tipping point called the <span class="term">threshold</span> (about −55 mV), voltage-gated sodium channels snap open. Positively charged sodium ions rush into the cell, driving the voltage up to about +35 mV in less than a millisecond.</p>
      <p>Almost immediately, the sodium channels plug themselves shut while voltage-gated potassium channels open. Potassium ions rush out, pulling the voltage swiftly back down and briefly dipping below −70 mV before settling again. This rapid rise and fall is an <span class="term">action potential</span>. Because the sodium channels need a couple of milliseconds to reset — the <span class="term">refractory period</span> — the spike cannot fire backward, so signals march cleanly one way along the axon. Every spike is the same full height: a neuron either fires completely or not at all.</p>`,
    },
    {
      title: 'Encoding strength and jumping faster',
      body: `<p>If every action potential has the same height, how does your brain tell a feather touch from a firm grip? By timing. A stronger steady stimulus makes the neuron fire more spikes per second — a higher <span class="term">firing rate</span> — rather than bigger spikes.</p>
      <p>Many vertebrate axons are wrapped in insulating sleeves of fatty <span class="term">myelin</span> separated by tiny bare gaps called nodes of Ranvier. Instead of recharging every millimetre of membrane, the electrical current leaps rapidly from node to node. A bare axon conducts at roughly 1 metre per second, whereas a large myelinated nerve fibre carries impulses up to about 100 metres per second — fast enough to pull your hand off a hot pan before you consciously register pain. At the far end, the spike triggers vesicles to release chemical <span class="term">neurotransmitters</span> across the narrow synaptic gap to the next cell.</p>`,
    },
    {
      title: 'How do we know?',
      body: `<p>Most nerve fibres are far too thin to probe easily, so in the late 1940s and 1950s Alan Hodgkin and Andrew Huxley worked on the giant axon of the Atlantic squid — roughly half a millimetre wide, broad enough to thread a fine silver wire right down its core. By holding the membrane at fixed voltages and measuring the separate sodium and potassium currents, they wrote a set of four differential equations in 1952 that reproduced the action potential from first principles. Together with John Eccles, who worked out how synapses pass signals, they received the 1963 Nobel Prize in Physiology or Medicine.</p>`,
    },
    {
      title: 'What the lab leaves out',
      body: `<p>The lab solves the classic 1952 squid-axon Hodgkin–Huxley equations for one patch of membrane and scales myelinated versus unmyelinated travel speed visually so both are easy to watch on screen. Real human neurons use dozens of ion-channel subtypes, combine excitatory and inhibitory inputs across complex dendritic trees, and can adjust synaptic strength over time when you learn.</p>`,
    },
  ],
  everyday: [
    'Local anaesthetics at the dentist work by blocking voltage-gated sodium channels so pain neurons cannot cross threshold.',
    'When your foot “falls asleep”, pressure temporarily slows conduction along myelinated fibres until circulation returns.',
    'Touching a hot stove triggers a spinal reflex in milliseconds because myelinated sensory and motor axons carry signals at tens of metres per second.',
    'Multiple sclerosis damages the myelin sheath, slowing or interrupting nerve signals between brain and body.',
  ],
  misconception: {
    wrong: 'A stronger stimulus sends a taller electrical spike down a nerve.',
    right: 'Action potentials are all-or-nothing and stay roughly the same height. Stronger stimuli make the neuron fire more spikes per second.',
  },
  relation: {
    formula: '<i>C</i><sub>m</sub> (d<i>V</i>/d<i>t</i>) = <i>I</i><sub>stim</sub> − <i>I</i><sub>Na</sub> − <i>I</i><sub>K</sub> − <i>I</i><sub>L</sub>',
    meaning: 'Membrane voltage V changes as stimulus current I_stim and ion flows through sodium (I_Na), potassium (I_K) and leak (I_L) channels charge the membrane capacitance C_m.',
  },
  tryThis: [
    'Click Sub-threshold (4 µA/cm²). The voltage nudges up toward −62 mV and falls back without crossing the −55 mV threshold — no spike travels down the axon.',
    'Set Stimulus strength to 12 µA/cm² and click Send pulse. Watch Na⁺ rush in to drive the spike to about +35 mV, followed by K⁺ pulling it back down.',
    'Switch on Continuous stimulus and slide strength from 8 to 28 µA/cm². Notice the firing rate climbs while every spike keeps nearly the same peak height.',
    'Toggle Myelin sheath off and on while firing. Watch the signal shift from slow continuous creep to fast node-to-node jumps.',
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
      hint: 'Threshold for a single pulse is near 7 µA/cm².',
      onInput: (v) => { stimStrength = v; },
    });

    const tCont = lab.toggle({
      label: 'Continuous stimulus', value: continuous,
      onChange: (v) => { continuous = v; },
    });

    const tMyelin = lab.toggle({
      label: 'Myelin sheath', value: myelinated,
      onChange: (v) => { myelinated = v; updateReadouts(); draw(); },
    });

    lab.buttons([
      { label: 'Send pulse', kind: 'primary', onClick: () => triggerPulse(stimStrength, 1.6) },
      { label: 'Sub-threshold', onClick: () => { sStim.set(4); tCont.value = false; continuous = false; triggerPulse(4, 1.6); } },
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
      { key: 'v', label: 'Membrane voltage' },
      { key: 'peak', label: 'Last spike peak' },
      { key: 'rate', label: 'Firing rate' },
      { key: 'speed', label: 'Conduction speed' },
    ]);
    lab.caption('Click the cell body (soma) or Send pulse to fire. Sodium (red) rushes in to launch the spike; potassium (blue) flows out to reset it.');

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
      out.set('rate', hz > 1 ? fmt(hz, 0, 'Hz') : 'Single / rest');
      out.set('speed', myelinated ? '~80 m/s (myelinated)' : '~1.5 m/s (bare axon)');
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

      label(ctx, myelinated ? 'Myelinated axon · saltatory conduction (~80 m/s)' : 'Unmyelinated axon · continuous wave (~1.5 m/s)', x, y + 11, {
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
          label(ctx, 'Node of Ranvier', axonX0 + gap * 1.5 + segW, cy - 14, { color: c.muted, size: 11, align: 'center' });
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
      label(ctx, 'Soma', somaX, cy + somaR + 13, { color: c.muted, size: 11, align: 'center' });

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
      label(ctx, '— V(t)   -- Na⁺ in   -- K⁺ out', px + pw, py - 6, { color: c.muted, size: 11, align: 'right' });
    }
  },
};
