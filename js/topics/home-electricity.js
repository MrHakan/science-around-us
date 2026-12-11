import { clamp, fmt, label } from '../kit.js';

// Lab model: one 230 V socket circuit protected by a 16 A breaker, with nine typical appliances.
// Each appliance has a power P (W). "On now" switches set the power drawn at this moment:
// current I = P_total / 230 V, and the breaker trips when I > 16 A (16 A × 230 V ≈ 3.7 kW).
// Hours a day set the energy: E (kWh/day) = P × hours / 1000; a month is 30 days; cost =
// kWh × price. Fridge and washing machine powers are averages over their on/off cycles.

const VOLTS = 230;
const BREAKER = 16; // A
const AMAX = 28; // A, end of the gauge
const DAYS = 30;
// Hours a day the dots snap to (dragging) and step through (keyboard).
const NOTCHES = [0, 1 / 12, 1 / 6, 1 / 4, 1 / 3, 1 / 2, 3 / 4, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24];
const START = [
  { name: 'Kettle', watts: 2000, hours: 0.25, on: false },
  { name: 'Electric heater', watts: 2000, hours: 2, on: false },
  { name: 'Air conditioner', watts: 1000, hours: 0, on: false },
  { name: 'Washing machine', watts: 500, hours: 1, on: false, avg: true },
  { name: 'Fridge', watts: 120, hours: 24, on: true, avg: true },
  { name: 'TV', watts: 100, hours: 3, on: true },
  { name: 'Laptop', watts: 50, hours: 4, on: true },
  { name: 'LED bulb', watts: 8, hours: 5, on: true },
  { name: 'Phone charger', watts: 5, hours: 2, on: false },
];

const hoursText = (h) => (h === 0 ? '0 h' : h < 1 ? `${Math.round(h * 60)} min` : `${h} h`);
const nearestNotch = (h) => {
  let best = 0;
  NOTCHES.forEach((v, i) => { if (Math.abs(Math.sqrt(v) - Math.sqrt(h)) < Math.abs(Math.sqrt(NOTCHES[best]) - Math.sqrt(h))) best = i; });
  return best;
};

export default {
  id: 'home-electricity',
  title: 'Electricity at home',
  field: 'physics',
  simple: [
    'Every appliance has a power in watts: how fast it uses energy while it is switched on.',
    'Your bill counts energy, which is power multiplied by time, so a small device left on all day can cost more than a big one used briefly.',
    'Breakers stop too much current from overheating the wires, and a safety switch cuts the power if current leaks through a person.',
  ],
  sections: [
    {
      title: 'Power and energy are not the same',
      body: `<p>Look at the label on a kettle. It might say 2000 W. That number is the kettle's <span class="term" data-def="How fast an appliance uses energy. It is measured in watts (W); 1000 watts make one kilowatt.">power</span>: how fast it uses energy while it is on. An LED bulb might say 8 W. It uses energy about 250 times more slowly.</p>
      <p>The energy used depends on power and on time. A kettle is powerful, but it runs for only a few minutes a day. A fridge has a small power, but it runs all day and all night. Over a whole day, the fridge can use more energy than the kettle.</p>`,
    },
    {
      title: 'What your meter counts',
      body: `<p>Your electricity meter counts energy in <span class="term" data-def="The energy used by something with a power of 1000 watts running for one hour. Electricity bills count these units.">kilowatt-hours</span>, written kWh. One kilowatt-hour is what a 1000 W heater uses in one hour. Your bill is the number of kilowatt-hours times the price of one kilowatt-hour.</p>
      <p>A 2000 W kettle running for 3 minutes uses 0.1 kilowatt-hours. An 8 W LED bulb on for 5 hours uses 0.04 kilowatt-hours, less than half as much. A 2000 W heater on for 5 hours uses 10 kilowatt-hours. That is as much as boiling the kettle a hundred times.</p>
      <p>So the big users are the things that heat or cool. Heaters, kettles, ovens, tumble driers, air conditioners and water heaters top the list. Chargers and devices on <span class="term" data-def="Switched off with a remote or button but still plugged in and ready, using a little power.">standby</span> use little each, but they use it all day.</p>`,
    },
    {
      title: 'Why the breaker trips',
      body: `<p>Wall sockets in Türkiye and the rest of Europe supply about 230 volts. The <span class="term" data-def="How much electric charge flows through a wire each second, measured in amperes (A).">current</span> an appliance draws is its power divided by the voltage. So a 2000 W kettle draws about 9 amperes.</p>
      <p>Wires warm up when current flows through them. Too much current can make them hot enough to start a fire. So every circuit has a <span class="term" data-def="An automatic switch that cuts the power when too much current flows, so the wires cannot overheat. A fuse does the same job by melting.">circuit breaker</span> or a fuse. Socket circuits often have a 16 A breaker. That allows about 3700 watts at once: not enough for a kettle and a heater together.</p>`,
    },
    {
      title: 'Staying safe from shocks',
      body: `<p>A circuit breaker protects the wires, not you. A current far too small to trip it can still kill. About a tenth of an ampere through the chest can stop the heart from beating properly.</p>
      <p>That is why homes also have an <span class="term" data-def="Residual-current device (in Türkiye: kaçak akım rölesi). It cuts the power when current leaks out of a circuit, for example through a person.">RCD</span>. It compares the current going out to an appliance with the current coming back. If they differ, some current is leaking somewhere, perhaps through a person. An RCD made to protect people trips when about 30 thousandths of an ampere leak away. It cuts the power in a fraction of a second.</p>
      <p>Appliances with metal cases also have an <span class="term" data-def="A wire that joins the metal case of an appliance to the ground, giving leaking current a safe path away from people.">earth wire</span>. If a fault connects the live wire to the case, current rushes down the earth wire instead of through you. The breaker or the RCD then cuts the power.</p>`,
    },
    {
      title: 'The maths',
      deeper: true,
      body: `<p>Energy is power times time: <i>E</i> = <i>P</i> × <i>t</i>. With power in kilowatts and time in hours, the answer is in kilowatt-hours. A 2000 W kettle for 3 minutes: 2 kW × 0.05 h = 0.1 kWh. One kilowatt-hour is 3.6 million joules.</p>
      <p>Current is power divided by voltage: <i>I</i> = <i>P</i> / <i>V</i>. A 2000 W kettle at 230 V draws 2000 / 230 ≈ 8.7 A. A 16 A breaker allows 16 × 230 ≈ 3700 W. Two 2000 W appliances together need about 17.4 A, so the breaker trips.</p>
      <p>Mains electricity is alternating current: in Europe and Türkiye it reverses 50 times a second, in North America 60 times, at 120 V. The 230 V is an average (rms) value; the voltage actually swings to about 325 V each way.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab puts every appliance on one 16 A circuit. Real homes split their sockets and lights into several circuits, each with its own breaker, and big cookers or water heaters often get a circuit of their own. Real breakers also allow a short surge, such as a motor starting, and trip faster the bigger the overload. The fridge and washing machine use average powers: their motors and heaters really switch on and off. Real prices can change with the time of day and often include a fixed daily charge.</p>`,
    },
  ],
  everyday: [
    'A kettle and a heater on the same socket circuit can trip the breaker: together they need more than 16 amperes.',
    'The RCD in your fuse box has a test button marked T. Pressing it should make the RCD switch off at once.',
    'Energy labels on fridges give their yearly use in kilowatt-hours, so you can compare running costs before you buy.',
    'A phone charger uses only a few watts, but an electric heater left on all evening can be the biggest item on the bill.',
  ],
  misconception: {
    wrong: 'The most powerful appliance in the home always costs the most to run.',
    right: 'Cost depends on power times time. A kettle is powerful but runs for minutes; a fridge uses little power but runs all day, so over a day it can use more energy.',
  },
  relation: {
    formula: '<i>E</i> = <i>P</i> × <i>t</i>, &nbsp; <i>I</i> = <i>P</i> / <i>V</i>',
    meaning: 'Energy E (kWh) is power P (kW) times time t (hours). Current I (amperes) is power P (watts) divided by voltage V (volts): 2000 W at 230 V is about 8.7 A.',
  },
  tryThis: [
    'Slide the kettle’s switch to on. The current jumps by about 9 amperes.',
    'Now switch the electric heater on too. The current passes 16 A and the breaker trips.',
    'Drag the heater’s hours dot from 2 h to 8 h. Its energy a day grows from 4 to 16 kWh.',
    'Raise the price of 1 kWh and watch the cost per month grow in step.',
  ],
  predict: {
    question: 'A 2000 W kettle runs for 15 minutes a day. A fridge uses about 120 W on average, all day long. Which uses more energy in a day?',
    options: ['The kettle, because its power is much higher', 'The fridge, because it runs for 24 hours', 'They use about the same'],
    answer: 1,
    check: 'Compare the kettle and fridge bars under “Energy a day”.',
    explain: 'The kettle uses 2 kW for a quarter of an hour: 0.5 kWh. The fridge uses 0.12 kW for 24 hours: about 2.9 kWh. Energy is power times time, so the fridge uses more.',
  },
  quiz: [
    {
      q: 'You switch on a 2000 W kettle and a 2000 W heater on the same 16 A socket circuit. What happens?',
      options: ['Both run, only a little more slowly', 'The breaker trips and cuts the power', 'The kettle borrows power from the heater'],
      answer: 1,
      why: 'Together they need about 4000 W. At 230 V that is about 17 amperes, more than the 16 A breaker allows, so it cuts the circuit before the wires overheat.',
    },
    {
      q: 'Your electricity bill says you used 300 kWh this month. What is it counting?',
      options: ['The energy you used over the month', 'The most power you used at one time', 'The current that flowed into your home'],
      answer: 0,
      why: 'A kilowatt-hour is an amount of energy: 1000 watts for one hour. The meter adds up power times time, so small devices running for long can count as much as big ones used briefly.',
    },
    {
      q: 'Someone touches a faulty lamp, and a small current flows through them to the ground. Which device is there to protect them?',
      options: ['The 16 A circuit breaker', 'The on-off switch on the plug', 'The RCD in the fuse box'],
      answer: 2,
      why: 'A current big enough to hurt a person is far too small to trip a 16 A breaker. The RCD notices that some current is not coming back and cuts the power in a fraction of a second.',
    },
  ],
  sources: [
    { title: 'OpenStax College Physics 2e, 20.4 — Electric power and energy', url: 'https://openstax.org/books/college-physics-2e/pages/20-4-electric-power-and-energy' },
    { title: 'OpenStax College Physics 2e, 20.5 — Alternating current versus direct current', url: 'https://openstax.org/books/college-physics-2e/pages/20-5-alternating-current-versus-direct-current' },
    { title: 'OpenStax College Physics 2e, 20.6 — Electric hazards and the human body', url: 'https://openstax.org/books/college-physics-2e/pages/20-6-electric-hazards-and-the-human-body' },
    { title: 'OpenStax College Physics 2e, 23.8 — Electrical safety: systems and devices', url: 'https://openstax.org/books/college-physics-2e/pages/23-8-electrical-safety-systems-and-devices' },
    { title: 'BEAMA — Guide to RCDs (residual current devices)', url: 'https://www.beama.org.uk/static/dd77ff1b-da20-440a-bc338a083127ca46/RCD_GUIDE.pdf' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 1.5, minHeight: 480, maxHeight: 560, label: 'Nine home appliances on one 16 A circuit: switches for what is on now, and hours of use per day' });
    let apps = START.map((a) => ({ ...a }));
    let price = 0.25;
    let wasTripped = false;
    let L = null; // layout from the last draw, used by hit() and keys()

    const powerNow = () => apps.reduce((s, a) => s + (a.on ? a.watts : 0), 0);
    const kwhDay = (a) => (a.watts * a.hours) / 1000;

    lab.slider({
      label: 'Price of 1 kWh', min: 0.05, max: 5, step: 0.05, value: price,
      format: (v) => `${v.toFixed(2)} (your currency)`,
      hint: 'Set it to the price on your own bill, in any currency.',
      onInput: (v) => { price = v; update(); },
    });
    lab.buttons([
      { label: 'Kettle + heater on', onClick: () => { apps[0].on = true; apps[1].on = true; update(); } },
      { label: 'All off now', onClick: () => { apps.forEach((a) => { a.on = false; }); update(); } },
      { label: 'Reset', onClick: () => { apps = START.map((a) => ({ ...a })); update(); } },
    ]);
    const out = lab.readouts([
      { key: 'now', label: 'Power now' },
      { key: 'amps', label: 'Current at 230 V' },
      { key: 'day', label: 'Energy per day' },
      { key: 'month', label: 'Energy per month' },
      { key: 'cost', label: 'Cost per month' },
    ]);
    lab.caption('Slide a switch to turn an appliance on right now. Drag a dot to set how many hours a day it runs.');

    function update() {
      const P = powerNow(), I = P / VOLTS, tripped = I > BREAKER;
      const day = apps.reduce((s, a) => s + kwhDay(a), 0);
      out.set('now', fmt(P, 0, 'W'));
      out.set('amps', `${fmt(I, 1, 'A')} of ${BREAKER} A${tripped ? ' — tripped' : ''}`);
      out.set('day', fmt(day, 2, 'kWh'));
      out.set('month', `${fmt(day * DAYS, 0, 'kWh')} (30 days)`);
      out.set('cost', `${fmt(day * DAYS * price, 2)} in your currency`);
      if (tripped && !wasTripped) lab.announce(`The breaker tripped: ${fmt(I, 1)} amperes is more than ${BREAKER}.`);
      wasTripped = tripped;
      draw();
    }

    function layout(w, h) {
      const pad = 10;
      const yR0 = pad + 106;
      const rowH = clamp((h - yR0 - pad) / apps.length, 36, 46);
      const swX = pad + 22;
      const xName = pad + 50;
      const nameW = clamp(w * 0.24, 94, 170);
      const rest = w - pad - (xName + nameW);
      const xT0 = xName + nameW + 14;
      const xT1 = xT0 + rest * 0.5 - 24;
      const xE0 = xT1 + 22, xE1 = w - pad;
      return { pad, yR0, rowH, swX, xName, nameW, xT0, xT1, xE0, xE1 };
    }
    const rowY = (i) => L.yR0 + (i + 0.5) * L.rowH;
    const handleX = (a) => L.xT0 + Math.sqrt(a.hours / 24) * (L.xT1 - L.xT0);

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      L = layout(w, h);
      const { pad } = L;
      const P = powerNow(), I = P / VOLTS, tripped = I > BREAKER;

      // The circuit: a gauge of the current against the 16 A breaker.
      label(ctx, `One socket circuit: ${VOLTS} V, ${BREAKER} A breaker`, pad, pad + 13, { color: c.ink, size: 13, weight: 600 });
      label(ctx, tripped ? 'Breaker tripped!' : 'Breaker on', w - pad, pad + 13, { color: tripped ? c.bad : c.good, size: 13, weight: 700, align: 'right' });
      const gx = pad, gw = w - 2 * pad, gy = pad + 24, gh = 16;
      const ax = (amps) => gx + (clamp(amps, 0, AMAX) / AMAX) * gw;
      ctx.fillStyle = c.rule; ctx.fillRect(gx, gy, gw, gh);
      ctx.fillStyle = tripped ? c.bad : I > 0.8 * BREAKER ? c.warn : c.good;
      ctx.fillRect(gx, gy, ax(I) - gx, gh);
      ctx.strokeStyle = c.ink; ctx.lineWidth = 2;
      const bx = Math.round(ax(BREAKER));
      ctx.beginPath(); ctx.moveTo(bx, gy - 4); ctx.lineTo(bx, gy + gh + 4); ctx.stroke();
      for (let a = 0; a <= AMAX; a += 4) {
        if (Math.abs(a - BREAKER) < 3) continue;
        label(ctx, `${a} A`, ax(a), gy + gh + 14, { color: c.muted, size: 11, align: a === 0 ? 'left' : a === AMAX ? 'right' : 'center' });
      }
      label(ctx, `${BREAKER} A limit`, bx, gy + gh + 14, { color: c.ink, size: 11, align: 'center', weight: 700 });
      const msg = tripped
        ? `${fmt(P, 0)} W ÷ ${VOLTS} V = ${fmt(I, 1)} A: too much, the power is cut`
        : `On now: ${fmt(P, 0)} W ÷ ${VOLTS} V = ${fmt(I, 1)} A`;
      label(ctx, msg, pad, gy + gh + 34, { color: tripped ? c.bad : c.ink, size: 12, weight: 600 });

      // Table header.
      const yH = L.yR0 - 8;
      label(ctx, 'On now', L.swX, yH, { color: c.muted, size: 11, align: 'center' });
      label(ctx, 'Appliance', L.xName, yH, { color: c.muted, size: 11 });
      label(ctx, 'Hours a day', L.xT0, yH, { color: c.muted, size: 11 });
      label(ctx, 'Energy a day', L.xE0, yH, { color: c.muted, size: 11 });
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, L.yR0 + 0.5); ctx.lineTo(w - pad, L.yR0 + 0.5); ctx.stroke();

      const maxKwh = Math.max(1, ...apps.map(kwhDay));
      const barMax = Math.max(10, L.xE1 - L.xE0 - 56);
      apps.forEach((a, i) => {
        const y = rowY(i);
        // Slide switch.
        const sw = 34, sh = 18;
        ctx.fillStyle = a.on ? (tripped ? c.bad : c.good) : c.rule;
        roundRect(ctx, L.swX - sw / 2, y - sh / 2, sw, sh, sh / 2); ctx.fill();
        ctx.fillStyle = c.panel;
        ctx.beginPath(); ctx.arc(L.swX + (a.on ? 8 : -8), y, 6.5, 0, Math.PI * 2); ctx.fill();
        // Name and power.
        label(ctx, a.name, L.xName, y - 3, { color: c.ink, size: 12, weight: 600 });
        label(ctx, `${a.watts} W${a.avg ? ' average' : ''}`, L.xName, y + 12, { color: c.muted, size: 11 });
        // Hours track (square-root scale so short times are easy to set).
        const ty = y + 6;
        ctx.strokeStyle = c.rule; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(L.xT0, ty); ctx.lineTo(L.xT1, ty); ctx.stroke();
        const hx = handleX(a);
        ctx.strokeStyle = c.accent;
        ctx.beginPath(); ctx.moveTo(L.xT0, ty); ctx.lineTo(hx, ty); ctx.stroke();
        ctx.lineCap = 'butt';
        ctx.fillStyle = c.accent;
        ctx.beginPath(); ctx.arc(hx, ty, 7, 0, Math.PI * 2); ctx.fill();
        label(ctx, hoursText(a.hours), clamp(hx, L.xT0 + 14, L.xT1 - 14), ty - 11, { color: c.ink, size: 11, align: 'center' });
        // Energy a day.
        const e = kwhDay(a);
        const len = (e / maxKwh) * barMax;
        ctx.fillStyle = a.watts >= 1000 ? c.hot : c.accent;
        ctx.fillRect(L.xE0, y - 5, Math.max(e > 0 ? 2 : 0, len), 12);
        label(ctx, `${fmt(e, e >= 10 ? 1 : 2)} kWh`, L.xE0 + len + 5, y + 5, { color: c.ink, size: 11 });
        ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
        const yl = Math.round(L.yR0 + (i + 1) * L.rowH) + 0.5;
        ctx.beginPath(); ctx.moveTo(pad, yl); ctx.lineTo(w - pad, yl); ctx.stroke();
      });
    }

    function roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(x + r, y + h); ctx.arc(x + r, y + r, r, Math.PI / 2, (3 * Math.PI) / 2); ctx.closePath();
    }

    lab.drag(view, {
      hit(x, y) {
        if (!L) return null;
        const i = Math.floor((y - L.yR0) / L.rowH);
        if (i < 0 || i >= apps.length) return null;
        if (Math.abs(x - L.swX) <= 26) return { kind: 'switch', i, x0: x, started: false };
        if (x >= L.xT0 - 20 && x <= L.xT1 + 20) return { kind: 'hours', i };
        return null;
      },
      move(item, x, y, e) {
        const a = apps[item.i];
        if (item.kind === 'switch') {
          if (item.kb) { if (x !== L.swX) a.on = x > L.swX; }
          else if (!item.started) { item.started = true; a.on = !a.on; }
          else if (Math.abs(x - item.x0) > 10) a.on = x > L.swX;
        } else if (item.kb) {
          const dir = Math.sign(x - handleX(a));
          if (!dir) return;
          const k = clamp(nearestNotch(a.hours) + dir * (e?.shiftKey ? 3 : 1), 0, NOTCHES.length - 1);
          a.hours = NOTCHES[k];
        } else {
          const f = clamp((x - L.xT0) / (L.xT1 - L.xT0), 0, 1);
          a.hours = NOTCHES[nearestNotch(24 * f * f)];
        }
        update();
      },
      keys: () => (L ? apps.flatMap((a, i) => [
        { item: { kind: 'switch', i, kb: true }, x: L.swX, y: rowY(i), label: `${a.name} switch, ${a.on ? 'on' : 'off'}` },
        { item: { kind: 'hours', i, kb: true }, x: handleX(a), y: rowY(i) + 6, label: `${a.name}, ${hoursText(a.hours)} a day` },
      ]) : []),
    });

    view.onResize = () => draw();
    lab.on(window, 'themechange', () => draw());
    update();
  },
};
