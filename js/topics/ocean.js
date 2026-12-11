import { clamp, fmt, label, arrow } from '../kit.js';

// Lab model: a "lock-exchange" tank, a side view of a 2 m long, 50 cm deep tank split by a divider.
// - Density from the linear sea-water rule ρ ≈ 1027 (1 − 0.00017 (T − 10) + 0.00076 (S − 35)) kg/m³.
// - When the divider lifts, the denser water runs under as a gravity current. Each front moves at
//   U = ½ √(g′H) with g′ = g Δρ / ρ̄ (Benjamin 1968, ideal full-depth lock exchange), so in the ideal
//   flow both currents fill half the depth. After the fronts reach the end walls the tank holds two
//   layers; a short internal slosh (period 2 × length / U) fades away.
// - Colours follow where the water came from (left or right), labels say which is denser.

const G = 9.81;
const TANK_L = 2;    // m
const TANK_H = 0.5;  // m
const LIFT = 0.5;    // s for the divider to slide out
const BOSPHORUS = { leftS: 18, leftT: 15, rightS: 38, rightT: 15 };

const density = (S, T) => 1027 * (1 - 0.00017 * (T - 10) + 0.00076 * (S - 35));
const smoothStep = (x) => { const u = clamp((x + 1) / 2, 0, 1); return u * u * (3 - 2 * u); };
const kgm3 = (v) => fmt(v, 1, 'kg/m³');

export default {
  id: 'ocean',
  title: 'Ocean currents and salty seas',
  field: 'earth',
  simple: [
    'The sea is salty because rivers bring tiny amounts of minerals from rocks, and the salt stays behind when sea water evaporates.',
    'Cold, salty water is heavier than warm, fresh water of the same size, so it sinks and slides underneath.',
    'Winds push the surface currents, while differences in saltiness and warmth drive slow currents deep below.',
  ],
  sections: [
    {
      title: 'Why the sea is salty',
      body: `<p>Rain is very slightly acidic. Over time it wears away rocks on land and carries tiny amounts of dissolved minerals into rivers. River water still tastes fresh, but rivers pour these minerals into the sea all the time.</p>
      <p>At sea, the sun makes water evaporate. The water leaves as vapour, but the salt stays behind. Over a very long time, the sea became salty. Today about 35 grams in every kilogram of sea water is salt, mostly the same salt we put on food. Scientists call this saltiness the <span class="term" data-def="How much salt is dissolved in water, usually given in grams of salt per kilogram of water.">salinity</span> of the water.</p>
      <p>That adds up to a vast amount of salt. If all of it were spread over the land, it would make a layer about 166 metres thick. That is about as tall as a 40-storey building.</p>`,
    },
    {
      title: 'Heavier water sinks',
      body: `<p>A bucket of sea water is a little heavier than the same bucket of fresh water. The salt adds weight but hardly any size. How heavy a material is for its size is called its <span class="term" data-def="How much mass is packed into a given volume, for example kilograms per cubic metre.">density</span>.</p>
      <p>Two things set the density of sea water. More salt makes it denser. Colder water is denser too, because water shrinks a little as it cools. Denser water sinks below lighter water. So fresh river water spreads out on top of the sea, while cold, salty water sinks to the bottom.</p>
      <p>The differences are small. A cubic metre of sea water weighs about 1025 kilograms, only about 2.5 percent more than fresh water. Yet that is enough to drive huge, slow currents.</p>`,
    },
    {
      title: 'Rivers in the sea',
      body: `<p>Winds push the surface of the ocean along. Because Earth spins, these currents curve and form huge loops called <span class="term" data-def="A huge loop of surface currents that circles an ocean basin, turned by Earth’s spin.">gyres</span>. The Gulf Stream is part of one. It carries warm water from the tropics across the Atlantic toward north-western Europe.</p>
      <p>Deep down, a much slower current flows. Near Greenland and Antarctica, sea water gets very cold. When sea ice forms, it leaves most of its salt behind in the water below. That cold, extra-salty water is dense, so it sinks to the ocean floor. Then it creeps along the bottom across the oceans, and elsewhere water rises to replace it. This worldwide loop is called the <span class="term" data-def="The slow worldwide loop of ocean water driven by differences in temperature and saltiness.">global conveyor belt</span>. One trip around it takes about 1000 years, more than ten human lifetimes.</p>`,
    },
    {
      title: 'Two seas in one strait: the Bosphorus',
      body: `<p>Istanbul sits on a <span class="term" data-def="A narrow channel of sea that joins two larger seas.">strait</span> between two seas. To the north lies the Black Sea. Big rivers such as the Danube pour fresh water into it. So its surface water has only about half the salt of the Mediterranean. To the south lies the Sea of Marmara, whose deep water comes from the Mediterranean.</p>
      <p>So the Bosphorus has two layers that move in opposite directions. The lighter Black Sea water runs south at the surface, toward the Sea of Marmara. The heavier, saltier Mediterranean water creeps north along the bottom, toward the Black Sea. The top layer carries about twice as much water as the bottom one. The Black Sea gets more fresh water from rivers and rain than it loses to the air, and the extra flows out on top.</p>
      <p>Ships passing Istanbul feel the surface current, which can run at several knots. Fishermen know the deep current too. A net lowered deep enough drifts the other way.</p>`,
    },
    {
      title: 'The maths',
      deeper: true,
      body: `<p>The lab uses a straight-line rule for the density of sea water near the surface: <i>ρ</i> ≈ 1027 × (1 − 0.00017 (<i>T</i> − 10) + 0.00076 (<i>S</i> − 35)) kg/m³, with temperature <i>T</i> in °C and salinity <i>S</i> in grams per kilogram. Each extra gram of salt adds about 0.8 kg/m³. Each degree of warming takes away about 0.17 kg/m³.</p>
      <p>When the divider lifts, the denser water slides under as a gravity current. Its speed depends on the reduced gravity <i>g</i>′ = <i>g</i> Δ<i>ρ</i> / <i>ρ</i>, the pull of gravity weakened by the small difference in density. In an ideal tank of depth <i>H</i>, each front moves at ½ √(<i>g</i>′<i>H</i>), a result of T. Brooke Benjamin (1968). With the Bosphorus preset, Δ<i>ρ</i> ≈ 16 kg/m³ and <i>g</i>′ ≈ 0.15 m/s², about one sixty-fifth of normal gravity. In the 50 cm tank the fronts then move at about 14 cm/s.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Fishermen in the Bosphorus knew about the under-current long before scientists did. In 1680 a young Italian, Luigi Ferdinando Marsili (also spelled Marsigli), studied it while visiting Constantinople with a Venetian embassy. Fishermen told him that nets let down from an anchored boat were carried the other way once they sank deep enough.</p>
      <p>Marsili weighed water from the surface and from the deep with a hydrometer and found the deep water denser. He then built a box split in two, with holes near the top and bottom of the divider. He filled the halves with water of different density. The heavier water flowed one way through the lower hole and the lighter water the other way through the upper hole. He published his results in 1681. The lab’s tank is a modern version of his box.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>Real waters mix where they meet, so the boundary is a blurry layer, not the sharp line in the tank. The lab’s straight-line density rule is approximate. Fresh water, for example, is densest at about 4 °C, which the rule cannot show. The front speed comes from an ideal formula without friction or mixing, which slow real fronts a little. When the fronts hit the end walls, real water sloshes back and forth in bores and waves; the lab shows only a short, fading slosh.</p>
      <p>The real Bosphorus is not a closed box. It is long and winding, with shallow sills, and its flow changes with the winds and with the sea level at each end. Earth’s spin, which bends the big ocean currents, matters little in a narrow strait or a small tank.</p>`,
    },
  ],
  everyday: [
    'Floating is easier in the sea than in a lake, because salt water is denser and holds you up more.',
    'Where a river meets the sea, the fresh river water often spreads out over the top of the salty water.',
    'Leave sea water in a dish in the sun: the water evaporates and leaves a crust of white salt.',
    'Ships heading north through the Bosphorus usually push against the surface current, while ships heading south ride it.',
  ],
  misconception: {
    wrong: 'The sea is salty because rivers carry salt water into it.',
    right: 'River water is fresh, with only tiny traces of dissolved minerals. The sea collects them, and when its water evaporates the minerals stay behind. Over a very long time they built up into the salty sea.',
  },
  relation: {
    formula: '<i>ρ</i> ≈ 1027 × [1 − 0.00017 (<i>T</i> − 10) + 0.00076 (<i>S</i> − 35)]',
    meaning: 'The density ρ of sea water, in kg/m³, rises with salinity S (grams of salt per kilogram) and falls with temperature T (°C). Denser water sinks below lighter water. This straight-line rule is approximate.',
  },
  tryThis: [
    'Watch the tank: after the divider lifts, the saltier water slides along the bottom and the fresher water spreads over the top.',
    'Press Reset tank, then Remove divider: the two fronts leave the middle at the same speed, in opposite directions.',
    'Set Left salinity to 38, the same as the right, and press Remove divider: nothing flows, because both waters now weigh the same.',
    'Press Bosphorus, then cool the left side to 0 °C: its density rises, the difference shrinks and the fronts move more slowly.',
  ],
  predict: {
    question: 'Ice-cold river water with no salt meets warm sea water. A divider between them is lifted. Which water slides along the bottom?',
    options: [
      'The cold river water, because cold water sinks',
      'The warm sea water, because its salt makes it heavier',
      'Neither: they mix evenly straight away',
    ],
    answer: 1,
    check: 'Set the left side to 0 g/kg and 5 °C, the right side to 35 g/kg and 25 °C, then press Remove divider.',
    explain: 'The sea water is denser, about 1024 against 1001 kg/m³. Its salt adds more weight than its warmth takes away, so the warm sea water slides under the cold river water.',
  },
  quiz: [
    {
      q: 'You float on your back in a lake, then in the sea. Where do you float higher, and why?',
      options: [
        'In the sea, because salt water is denser',
        'In the lake, because fresh water is purer',
        'The same in both, because water is water',
      ],
      answer: 0,
      why: 'Salt makes sea water denser, so it pushes up harder on you. You float a little higher in the sea, and higher still in very salty water such as the Dead Sea.',
    },
    {
      q: 'A fisherman in the Bosphorus lets a heavy net sink deep. The surface water is running south. Which way does the deep part of the net drift?',
      options: [
        'South, along with the surface water',
        'North, against the surface water',
        'Nowhere, because deep water stays still',
      ],
      answer: 1,
      why: 'Below the light Black Sea water, heavy, salty Mediterranean water flows north toward the Black Sea. A net that sinks into it is carried the other way. Deep water is not still.',
    },
    {
      q: 'Sea ice forms near Greenland every winter. Why does the sea water under the new ice start to sink?',
      options: [
        'The weight of the ice pushes it down',
        'Warm currents from the south force it under',
        'Freezing leaves salt behind, so the water gets denser',
      ],
      answer: 2,
      why: 'Sea ice holds little salt, so the salt stays in the water below. That water is very cold and extra salty, so it is denser than the water around it and sinks. This feeds the deep part of the conveyor belt.',
    },
  ],
  sources: [
    { title: 'NOAA Ocean Service — Why is the ocean salty?', url: 'https://oceanservice.noaa.gov/facts/whysalty.html' },
    { title: 'NOAA Ocean Service — Thermohaline circulation (the global conveyor belt)', url: 'https://oceanservice.noaa.gov/education/tutorial_currents/05conveyor1.html' },
    { title: 'US Geological Survey — Why is the ocean salty?', url: 'https://www.usgs.gov/faqs/why-ocean-salty' },
    { title: 'B. Soffientino & M. E. Q. Pilson — The Bosporus Strait: a special place in the history of oceanography (Oceanography, 2005)', url: 'https://tos.org/oceanography/article/the-bosporus-strait-a-special-place-in-the-history-ofoceanography' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 9,
      minHeight: 300,
      maxHeight: 520,
      label: 'Side view of a water tank: fresher water on the left, saltier water on the right, and a divider between them that can be lifted',
    });

    const water = { ...BOSPHORUS };
    let preset = 'Bosphorus';
    let applying = false;
    let lifted = false;
    let tau = 0;             // seconds since the divider was lifted
    let autoLift = 1.2;      // seconds until the divider lifts by itself (start and preset only)

    const flow = () => {
      const rhoL = density(water.leftS, water.leftT);
      const rhoR = density(water.rightS, water.rightT);
      const diff = Math.abs(rhoR - rhoL);
      const gPrime = G * diff / ((rhoL + rhoR) / 2);
      const speed = 0.5 * Math.sqrt(gPrime * TANK_H);
      return { rhoL, rhoR, diff, gPrime, speed, denseRight: rhoR >= rhoL, still: diff < 0.05 };
    };

    const reset = (auto = null) => { lifted = false; tau = 0; autoLift = auto; };
    const lift = () => { lifted = true; tau = 0; autoLift = null; };

    const slider = (key, text, max, unit) => lab.slider({
      label: text, min: 0, max, step: 0.5, value: water[key],
      format: (v) => fmt(v, v % 1 ? 1 : 0, unit),
      onInput: (v) => { water[key] = v; if (!applying) { preset = null; reset(); } draw(); },
    });
    const sliders = {
      leftS: slider('leftS', 'Left salinity', 40, 'g/kg'),
      leftT: slider('leftT', 'Left temperature', 30, '°C'),
      rightS: slider('rightS', 'Right salinity', 40, 'g/kg'),
      rightT: slider('rightT', 'Right temperature', 30, '°C'),
    };
    lab.buttons([
      { label: 'Remove divider', kind: 'primary', onClick: () => { lift(); draw(); } },
      { label: 'Reset tank', onClick: () => { reset(); draw(); } },
      {
        label: 'Bosphorus',
        onClick: () => {
          applying = true;
          Object.entries(BOSPHORUS).forEach(([k, v]) => sliders[k].set(v));
          applying = false;
          preset = 'Bosphorus';
          reset(1);
          draw();
        },
      },
    ]);
    const out = lab.readouts([
      { key: 'left', label: 'Left water' },
      { key: 'right', label: 'Right water' },
      { key: 'diff', label: 'Difference' },
      { key: 'speed', label: 'Front speed' },
      { key: 'time', label: 'Since lifted' },
      { key: 'what', label: 'What happens' },
    ]);
    const caption = lab.caption('');

    // Readers who asked for less motion start with the flow half-way, so the still frame shows the idea.
    if (lab.reducedMotion) {
      const f0 = flow();
      lifted = true;
      autoLift = null;
      tau = f0.still ? 0 : 0.5 * (TANK_L / 2) / f0.speed;
    }

    /** Height of the denser water above the floor (0–1 of the depth) at position x (0 = left wall, 1 = right wall). */
    function denseTop(x, f) {
      if (!lifted || f.still) return null;
      const xs = f.denseRight ? x : 1 - x;
      const reach = f.speed * tau;               // metres each front has run
      const p = Math.min(reach / (TANK_L / 2), 1);
      const xd = 0.5 - p / 2;                    // nose of the dense current
      const xl = 0.5 + p / 2;                    // nose of the light current
      const nose = 0.012 + 0.02 * p;
      let hgt = 0.5 * smoothStep((xs - xd) / nose) + 0.5 * smoothStep((xs - xl) / nose);
      if (p < 1) {
        const head = Math.min(1, p * 8) * 0.07;
        hgt += head * Math.exp(-(((xs - xd - 0.035) / 0.025) ** 2));
        hgt -= head * Math.exp(-(((xs - xl + 0.035) / 0.025) ** 2));
        if (xs > xd + 0.06 && xs < xl - 0.06) hgt += 0.012 * Math.sin(70 * xs - 6 * tau);
      } else {
        const after = tau - (TANK_L / 2) / f.speed;
        const period = (2 * TANK_L) / f.speed;
        hgt += 0.08 * Math.exp(-after / period) * Math.sin((2 * Math.PI * after) / period) * Math.cos(Math.PI * xs);
      }
      return clamp(hgt, 0, 1);
    }

    function update(f) {
      out.set('left', kgm3(f.rhoL));
      out.set('right', kgm3(f.rhoR));
      out.set('diff', kgm3(f.diff));
      out.set('speed', f.still ? '0 cm/s' : fmt(f.speed * 100, 1, 'cm/s'));
      out.set('time', lifted ? fmt(tau, 1, 's') : 'divider in');
      const denser = f.denseRight ? 'right' : 'left';
      let what;
      if (!lifted) what = autoLift != null ? 'The divider lifts in a moment' : 'Press Remove divider';
      else if (f.still) what = 'Same density: no flow';
      else if (f.speed * tau < TANK_L / 2) what = `The denser ${denser} water slides under`;
      else what = 'Two layers: denser water at the bottom';
      out.set('what', what);
    }

    function waterColors(c) {
      const a = c.dark ? 0.5 : 0.42;
      const tint = (hex) => {
        const n = parseInt(hex.replace('#', ''), 16);
        return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
      };
      return { left: tint(c.warn), right: tint(c.cold) };
    }

    function draw() {
      const c = lab.colors();
      const f = flow();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const pad = 12;
      const narrow = w < 520;
      const tw = w - 2 * pad - 30;
      const th = Math.min(tw * TANK_H / TANK_L, h - 170);
      const tx = pad + 30;
      const used = 44 + th + 26 + 90;
      const ty = pad + 44 + Math.max(0, (h - 2 * pad - used) / 2);
      const col = waterColors(c);
      const leftName = preset ? 'Black Sea water' : 'Left water';
      const rightName = preset ? 'Mediterranean water' : 'Right water';

      // Labels above the tank.
      const fs = narrow ? 11 : 12;
      label(ctx, leftName, tx, ty - 26, { color: c.ink, size: fs + 1, weight: 700 });
      label(ctx, `${fmt(water.leftS, water.leftS % 1 ? 1 : 0, 'g/kg')} salt · ${fmt(water.leftT, water.leftT % 1 ? 1 : 0, '°C')}`, tx, ty - 9, { color: c.muted, size: fs });
      label(ctx, rightName, tx + tw, ty - 26, { color: c.ink, size: fs + 1, weight: 700, align: 'right' });
      label(ctx, `${fmt(water.rightS, water.rightS % 1 ? 1 : 0, 'g/kg')} salt · ${fmt(water.rightT, water.rightT % 1 ? 1 : 0, '°C')}`, tx + tw, ty - 9, { color: c.muted, size: fs, align: 'right' });

      // Water.
      ctx.save();
      ctx.beginPath();
      ctx.rect(tx, ty, tw, th);
      ctx.clip();
      const top = denseTop(0.5, f);
      if (top == null) {
        ctx.fillStyle = col.left;
        ctx.fillRect(tx, ty, tw / 2, th);
        ctx.fillStyle = col.right;
        ctx.fillRect(tx + tw / 2, ty, tw / 2, th);
      } else {
        const edge = [];
        for (let px = 0; px <= tw; px += 2) edge.push([tx + px, ty + th - denseTop(px / tw, f) * th]);
        const layer = (yWall, colour) => {
          ctx.beginPath();
          ctx.moveTo(tx, yWall);
          edge.forEach(([x, y]) => ctx.lineTo(x, y));
          ctx.lineTo(tx + tw, yWall);
          ctx.closePath();
          ctx.fillStyle = colour;
          ctx.fill();
        };
        layer(ty, f.denseRight ? col.left : col.right);       // lighter water, above the boundary
        layer(ty + th, f.denseRight ? col.right : col.left);  // denser water, below it
      }
      ctx.restore();

      // Tank walls and the divider.
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx, ty - 6); ctx.lineTo(tx, ty + th); ctx.lineTo(tx + tw, ty + th); ctx.lineTo(tx + tw, ty - 6);
      ctx.stroke();
      const rise = lifted ? clamp(tau / LIFT, 0, 1) : 0;
      if (rise < 1) {
        ctx.fillStyle = c.muted;
        ctx.fillRect(tx + tw / 2 - 2, ty - 8 - rise * th, 4, th + 8);
      }
      label(ctx, `${TANK_H * 100} cm`, tx - 6, ty + th / 2 + 4, { color: c.muted, size: 11, align: 'right' });

      // Arrows and words inside the water.
      const midY = ty + th / 2;
      if (top == null || f.still) {
        const dl = f.rhoL > f.rhoR + 0.05 ? 'denser' : f.rhoL < f.rhoR - 0.05 ? 'lighter' : 'same density';
        const dr = f.rhoR > f.rhoL + 0.05 ? 'denser' : f.rhoR < f.rhoL - 0.05 ? 'lighter' : 'same density';
        label(ctx, dl, tx + tw / 4, midY - 4, { color: c.ink, size: fs + 1, align: 'center', weight: 600 });
        label(ctx, kgm3(f.rhoL), tx + tw / 4, midY + 13, { color: c.muted, size: fs, align: 'center' });
        label(ctx, dr, tx + 3 * tw / 4, midY - 4, { color: c.ink, size: fs + 1, align: 'center', weight: 600 });
        label(ctx, kgm3(f.rhoR), tx + 3 * tw / 4, midY + 13, { color: c.muted, size: fs, align: 'center' });
      } else if (rise >= 1) {
        const reach = Math.min(f.speed * tau / (TANK_L / 2), 1);
        const dir = f.denseRight ? -1 : 1; // direction the dense water runs
        const len = Math.max(30, reach * tw * 0.3);
        const dx = tx + tw / 2 + dir * reach * tw * 0.22; // middle of the dense current
        const lx = tx + tw / 2 - dir * reach * tw * 0.22; // middle of the light current
        const keep = (x) => clamp(x, tx + 95, tx + tw - 95);
        if (reach < 1) {
          arrow(ctx, dx - dir * len / 2, ty + th * 0.78, dx + dir * len / 2, ty + th * 0.78, { color: c.ink, width: 2, head: 8 });
          arrow(ctx, lx + dir * len / 2, ty + th * 0.22, lx - dir * len / 2, ty + th * 0.22, { color: c.ink, width: 2, head: 8 });
        }
        if (th > 70) {
          const lightAt = reach < 1 ? keep(lx) : tx + tw / 2;
          const denseAt = reach < 1 ? keep(dx) : tx + tw / 2;
          label(ctx, reach < 1 ? 'lighter water spreads over the top' : 'lighter water on top', lightAt, ty + th * 0.22 - 10, { color: c.ink, size: fs, align: 'center', weight: 600 });
          label(ctx, reach < 1 ? 'denser water slides under' : 'denser water below', denseAt, ty + th * 0.78 + 20, { color: c.ink, size: fs, align: 'center', weight: 600 });
        }
      }

      // Scale bar under the tank.
      const sy = ty + th + 16;
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(tx, sy - 4); ctx.lineTo(tx, sy); ctx.lineTo(tx + tw / 2, sy); ctx.lineTo(tx + tw / 2, sy - 4);
      ctx.stroke();
      label(ctx, '1 m', tx + tw / 4, sy + 13, { color: c.muted, size: 11, align: 'center' });

      // Density scale: where each water sits between fresh water and very salty, cold water.
      const ay = sy + 58;
      const ax0 = tx + (narrow ? 4 : 70);
      const ax1 = tx + tw - (narrow ? 4 : 70);
      const X = (rho) => ax0 + ((rho - 995) / 40) * (ax1 - ax0);
      ctx.strokeStyle = c.muted;
      ctx.beginPath();
      ctx.moveTo(ax0, ay); ctx.lineTo(ax1, ay);
      for (const r of [1000, 1010, 1020, 1030]) { ctx.moveTo(X(r), ay); ctx.lineTo(X(r), ay + 4); }
      ctx.stroke();
      for (const r of [1000, 1010, 1020, 1030]) label(ctx, String(r), X(r), ay + 16, { color: c.muted, size: 11, align: 'center' });
      if (!narrow) {
        label(ctx, 'lighter', ax0 - 8, ay + 4, { color: c.muted, size: 11, align: 'right' });
        label(ctx, 'denser', ax1 + 8, ay + 4, { color: c.muted, size: 11 });
      }
      label(ctx, 'density of the water, kg/m³', (ax0 + ax1) / 2, ay + 32, { color: c.muted, size: 11, align: 'center' });
      const marker = (rho, colour, row, text) => {
        const x = X(rho);
        ctx.fillStyle = colour;
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, ay - 2); ctx.lineTo(x - 6, ay - 12); ctx.lineTo(x + 6, ay - 12); ctx.closePath();
        ctx.fill();
        ctx.stroke();
        const align = x < ax0 + 60 ? 'left' : x > ax1 - 60 ? 'right' : 'center';
        label(ctx, text, x, ay - 16 - row * 15, { color: c.ink, size: 11, align });
      };
      const leftFirst = f.rhoL <= f.rhoR;
      marker(f.rhoL, col.left, leftFirst ? 0 : 1, `left ${fmt(f.rhoL, 1)}`);
      marker(f.rhoR, col.right, leftFirst ? 1 : 0, `right ${fmt(f.rhoR, 1)}`);

      update(f);
      caption.set(preset
        ? 'Bosphorus preset: Black Sea surface water (left) and Mediterranean water (right), both at 15 °C. Colours show where each water started; the arrows show which way it flows.'
        : 'Side view of a 2 m tank. Colours show where each water started: amber from the left, blue from the right. Densities use an approximate straight-line rule.');
    }

    view.onResize = () => draw();
    lab.loop((dt) => {
      if (autoLift != null) {
        autoLift -= dt;
        if (autoLift <= 0) lift();
      }
      if (lifted) tau += dt;
      draw();
    });
    draw();
  },
};
