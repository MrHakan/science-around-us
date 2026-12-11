import { clamp, fmt, label, arrow, TAU } from '../kit.js';

// Lab model: 1-D vertical fluid-tank dynamics using Archimedes' principle (F_b = ρ_fluid·V_disp·g)
// and hydrostatic pressure (p = p_atm + ρ_fluid·g·h). A 1 m³ solid block can be reshaped into a
// hollow 12 m³ hull of the exact same mass, reducing average density below water so steel floats.

const G = 9.8;
const P_ATM = 101.325; // kPa
const TANK_DEPTH = 5.0; // m of water
const SOLID_VOL = 1.0;  // m³
const HULL_VOL = 12.0;  // m³ exterior enclosed volume for the same mass of material
const SUB_DT = 0.004;

const FLUIDS = {
  fresh: { name: 'Fresh water', rho: 1000, tintLight: 'rgba(47,111,179,0.16)', tintDark: 'rgba(116,173,232,0.18)' },
  sea: { name: 'Seawater', rho: 1025, tintLight: 'rgba(36,87,166,0.20)', tintDark: 'rgba(104,162,226,0.22)' },
  deadsea: { name: 'Dead Sea', rho: 1240, tintLight: 'rgba(43,119,74,0.18)', tintDark: 'rgba(116,196,147,0.20)' },
};

export default {
  id: 'pressure-buoyancy',
  title: 'Pressure and buoyancy',
  field: 'physics',
  simple: [
    'Pressure is how concentrated a push is. In water, pressure grows deeper down because of the weight of the water above.',
    'Because water pushes harder on an object’s bottom than on its top, it gives an upward push called buoyancy.',
    'An object floats if its average density is lower than the liquid’s — which is why a hollow steel ship floats while solid steel sinks.',
  ],
  sections: [
    {
      title: 'Why pressure grows with depth',
      body: `<p>Push a thumbtack into a corkboard. Your thumb gives the same modest force at both ends. The wide head barely presses your skin, while the sharp point easily pushes into the board.</p>
      <p>The difference is <span class="term" data-def="How concentrated a force is — the force divided by the area it presses on, measured in pascals.">pressure</span>, which is force spread over an area, measured in pascals. A fluid — any liquid or gas — pushes equally in all directions against every surface it touches.</p>
      <p>Dive to the bottom of a deep pool and you feel <span class="term" data-def="The pressure inside a still fluid caused by the weight of all the fluid sitting above.">hydrostatic pressure</span> squeezing your ears. Every deeper layer must hold up the weight of all the water sitting above it. Every 10 metres of water adds about 98 kilopascals — nearly one full extra atmosphere on top of the 101 kilopascals of air pressure at the surface.</p>`,
    },
    {
      title: 'Why water pushes things up',
      body: `<p>Drop a block into water. Water pushes inward on its sides, downward on its top face, and upward on its bottom face. Because the bottom sits deeper than the top, the upward pressure underneath is always stronger than the downward pressure on top.</p>
      <p>That extra upward push is called <span class="term" data-def="The upward push a fluid gives to any object placed in it, equal to the weight of the displaced fluid.">buoyancy</span>. Its size follows a clean rule: the upward buoyant push equals the weight of the fluid the object pushes out of the way.</p>
      <p>Whether an object floats depends on its <span class="term" data-def="How much mass is packed into a given space — total mass divided by total volume.">density</span>, how tightly its mass is packed. If an object’s average density is lower than the fluid’s, it sinks only until the displaced water weighs as much as the object, and then floats. If its average density is higher, even full submersion cannot match its weight, so it sinks to the floor.</p>`,
    },
    {
      title: 'Why steel ships float and submarines dive',
      body: `<p>Solid steel has a density of about 7850 kilograms per cubic metre — nearly eight times denser than fresh water (1000 kilograms per cubic metre). A solid steel cube drops straight to the bottom.</p>
      <p>Shape that exact same mass of steel into a wide, hollow <span class="term" data-def="The watertight outer body of a ship, enclosing air so the ship’s average density drops below water.">hull</span> filled with air, and it displaces far more water. Its average density drops below 1000 kilograms per cubic metre, so the steel ship floats comfortably.</p>
      <p>Because seawater is denser than fresh water (about 1025 kilograms per cubic metre versus 1000), a ship needs to displace slightly less volume at sea and rides higher than in a river. Every large cargo ship carries <span class="term" data-def="Marks painted on a ship’s side showing how deep the loaded ship may safely sit in the water, with separate marks for fresh water, tropical seas and winter seas.">Plimsoll load lines</span> painted on its side to show how deep the loaded ship may safely sit in fresh water, tropical seawater, and cold winter seas. Submarines use the same idea in reverse: flooding ballast tanks with seawater raises their average density so they dive, and blowing the tanks clear with compressed air lowers it so they rise.</p>`,
    },
    {
      title: 'The maths: pressure and Archimedes’ principle',
      deeper: true,
      body: `<p>Pressure is written <i>p</i> = <i>F</i>/<i>A</i>, force in newtons divided by area in square metres (pascals). Inside a still liquid, hydrostatic pressure increases with depth as <i>p</i> = <i>ρgh</i>, where <i>ρ</i> is fluid density, <i>g</i> is gravity (about 9.8 m/s²), and <i>h</i> is depth.</p>
      <p>The exact law of buoyancy is <span class="term" data-def="The rule that the upward buoyant force on any submerged or floating object equals the weight of the fluid it displaces.">Archimedes’ principle</span>: the upward force equals the weight of the displaced fluid, <i>F</i><sub>b</sub> = <i>ρ</i><sub>fluid</sub><i>V</i><sub>disp</sub><i>g</i>. Dividing total mass by enclosed volume gives the object’s average density.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Around 250 BCE the Greek mathematician Archimedes of Syracuse worked out the law of buoyancy in his treatise <em>On Floating Bodies</em>. According to the famous account recorded by Vitruvius, Archimedes used water displacement to check whether a royal gold crown had been adulterated with lighter silver without melting it down.</p>
      <p>In the 1640s Blaise Pascal demonstrated with barrels and tall water columns that hydrostatic pressure depends only on depth and fluid density, not on the shape of the container. In the 1870s the British reformer Samuel Plimsoll campaigned for mandatory load-line markings on merchant vessels — enacted in 1876 — after many overloaded, unseaworthy “coffin ships” foundered in heavy seas.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab tracks vertical motion only and omits tilting, capsizing stability, water pouring over the rim of a low hull, surface tension, and the slight compressibility of water at extreme ocean depths. Still, it uses real densities and exact Archimedes forces, so the submerged fraction, waterline shift between fresh and salty water, and the hollow-hull contrast match real physics.</p>`,
    },
  ],
  everyday: [
    'Icebergs float with roughly 90 % of their volume underwater because ice (about 917 kg/m³) is just under the density of seawater (about 1025 kg/m³).',
    'Swimmers float noticeably higher in the very salty Dead Sea (about 1240 kg/m³) than in a freshwater pool (1000 kg/m³).',
    'Your ears pop when you dive to the bottom of a deep swimming pool because hydrostatic pressure rises quickly with depth.',
    'A steel spoon sinks, yet a 100 000-tonne steel container ship floats because its hollow hull encloses a huge volume of air.',
  ],
  misconception: {
    wrong: 'Heavy things sink and light things float.',
    right: 'Floating depends on average density, not total weight. A massive steel ship floats because its hollow hull has a lower average density than water, whereas a tiny pebble sinks.',
  },
  relation: {
    formula: '<i>F</i><sub>b</sub> = <i>ρ</i><sub>fluid</sub> <i>V</i><sub>disp</sub> <i>g</i>',
    meaning: 'The upward buoyant force F<sub>b</sub> equals the fluid density ρ<sub>fluid</sub> times the displaced volume V<sub>disp</sub> times gravitational acceleration g (about 9.8 m/s²).',
  },
  tryThis: [
    'Click “Steel” while using the solid block. It sinks straight to the floor because its weight (about 77 kN) beats maximum buoyancy (about 10 kN).',
    'Keep Steel selected and switch on “Hollow hull (same mass)”. The exact same 7850 kg of steel rises and floats about 65 % submerged.',
    'With the steel hull floating, switch the fluid from Fresh to Seawater to Dead Sea. Watch it ride higher as fluid density rises.',
    'Drag any floating block underwater and let go. Buoyancy beats weight below the surface, pushing it back up until it settles.',
  ],
  predict: {
    question: 'A solid steel block sinks to the floor. You reshape the same steel into a hollow hull. What does the hull do?',
    options: ['It still sinks, because steel is too heavy', 'It floats, about two-thirds under water', 'It floats right on top of the water'],
    answer: 1,
    check: 'Click “Steel”, then switch on “Hollow hull (same mass)” and read the Submerged and Average density readouts.',
    explain: 'The hull holds the same 7850 kg of steel but encloses 12 m³, so its average density is about 654 kg/m³. That is less than water, so it floats about 65 % submerged.',
  },
  quiz: [
    {
      q: 'At the bottom of a deep pool your ears hurt, but near the surface they feel fine. Why?',
      options: ['The colder water at the bottom squeezes harder', 'More water above you presses down with its weight', 'Deep water pushes only downward, onto your head'],
      answer: 1,
      why: 'Each deeper layer holds up the weight of all the water above it, so pressure grows with depth. Every 10 metres adds about 98 kilopascals, and the water pushes on you from every direction.',
    },
    {
      q: 'A big wooden log floats on a lake, yet a small pebble sinks. What decides which one floats?',
      options: ['Which one weighs less in total', 'Which one has the bigger flat underside', 'How tightly each one packs its mass'],
      answer: 2,
      why: 'Floating depends on density, not total weight. The log packs its mass loosely, so it is less dense than water. Stone is denser than water, so even a tiny pebble sinks.',
    },
    {
      q: 'A loaded cargo ship sails from a river out into the sea. What happens to how deep it sits?',
      options: ['It rises a little higher in the water', 'It sinks deeper, because seawater is heavier', 'It stays at exactly the same depth'],
      answer: 0,
      why: 'Seawater is denser than river water, about 1025 versus 1000 kilograms per cubic metre. The ship needs to push aside slightly less of it to match its weight, so it rides higher.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 1, ch. 14 — Fluid Mechanics', url: 'https://openstax.org/books/university-physics-volume-1/pages/14-introduction' },
    { title: 'OpenStax University Physics Vol. 1, ch. 5 — Newton’s Laws of Motion', url: 'https://openstax.org/books/university-physics-volume-1/pages/5-introduction' },
    { title: 'AAAS Project 2061 — Science for All Americans', url: 'https://www.project2061.org/publications/sfaa/online/intro.htm' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 310,
      maxHeight: 500,
      label: 'A block or hollow ship hull in a water tank showing weight, buoyancy, submerged percentage and hydrostatic pressure',
    });

    let objRho = 700;       // kg/m³ of solid material
    let fluidKey = 'fresh'; // 'fresh' | 'sea' | 'deadsea'
    let hollow = false;

    // Vertical state: y = depth (m) of the bottom face of the object below undisturbed surface (positive downward)
    let yBottom = 0.7;
    let vy = 0;
    let waveAmp = 0;
    let wavePhase = 0;
    let dragging = false;

    function objSpec() {
      const mass = objRho * SOLID_VOL; // mass is strictly conserved when toggling hollow hull!
      const vol = hollow ? HULL_VOL : SOLID_VOL;
      const avgRho = mass / vol;
      const heightM = hollow ? 1.55 : 1.05; // vertical height of the drawn shape in metres
      return { mass, vol, avgRho, heightM };
    }

    function equilibriumBottom() {
      const spec = objSpec();
      const rhoF = FLUIDS[fluidKey].rho;
      if (spec.avgRho >= rhoF) return TANK_DEPTH;
      return (spec.avgRho / rhoF) * spec.heightM;
    }

    function forcesAt(bottomDepth) {
      const spec = objSpec();
      const rhoF = FLUIDS[fluidKey].rho;
      const subH = clamp(bottomDepth, 0, spec.heightM);
      const fracSub = subH / spec.heightM;
      const vDisp = spec.vol * fracSub;
      const weight = spec.mass * G;
      const buoy = rhoF * vDisp * G;
      const onFloor = bottomDepth >= TANK_DEPTH - 1e-4 && weight > buoy;
      const floorForce = onFloor ? weight - buoy : 0;
      const baseDepth = Math.max(0, bottomDepth);
      const basePressure = P_ATM + (rhoF * G * baseDepth) / 1000; // kPa
      return { spec, rhoF, subH, fracSub, vDisp, weight, buoy, onFloor, floorForce, basePressure };
    }

    function stepPhysics(dt) {
      wavePhase += dt * 4.2;
      waveAmp *= Math.exp(-dt * 2.4);

      if (dragging) return;
      const steps = Math.max(1, Math.ceil(dt / SUB_DT));
      const h = dt / steps;
      const spec = objSpec();
      const rhoF = FLUIDS[fluidKey].rho;

      // Effective vertical inertia includes a modest added-mass term for fluid displaced around the hull
      const addedMass = 0.35 * rhoF * spec.vol;
      const effMass = spec.mass + addedMass;

      for (let i = 0; i < steps; i++) {
        const subH = clamp(yBottom, 0, spec.heightM);
        const fracSub = subH / spec.heightM;
        const weight = spec.mass * G;
        const buoy = rhoF * (spec.vol * fracSub) * G;
        // Damping scales gently with effective mass so cork and steel both settle cleanly without oscillation blow-up
        const dampCoeff = effMass * (0.6 + 2.4 * fracSub);
        const drag = -dampCoeff * vy;
        const a = (weight - buoy + drag) / effMass;

        vy += a * h;
        yBottom += vy * h;

        // Top ceiling (air above tank)
        if (yBottom < -0.6) {
          yBottom = -0.6;
          if (vy < 0) vy = 0;
        }
        // Tank floor contact
        if (yBottom > TANK_DEPTH) {
          yBottom = TANK_DEPTH;
          if (vy > 0) vy = -vy * 0.12;
          if (Math.abs(vy) < 0.04 && weight >= buoy) vy = 0;
        }
      }
      if (Math.abs(vy) > 0.05 && yBottom > 0 && yBottom < spec.heightM + 0.3) {
        waveAmp = clamp(waveAmp + Math.abs(vy) * 0.008, 0, 1);
      }
    }

    const rhoSlider = lab.slider({
      label: 'Material density',
      min: 100,
      max: 8000,
      step: 10,
      value: objRho,
      unit: 'kg/m³',
      hint: 'Cork 240 · Oak 700 · Ice 917 · Steel 7850',
      onInput: (val) => {
        objRho = val;
        waveAmp = Math.max(waveAmp, 0.35);
        updateReadouts();
        draw();
      },
    });

    lab.choice({
      label: 'Fluid',
      value: fluidKey,
      options: [
        { value: 'fresh', label: 'Fresh' },
        { value: 'sea', label: 'Seawater' },
        { value: 'deadsea', label: 'Dead Sea' },
      ],
      onChange: (val) => {
        fluidKey = val;
        waveAmp = Math.max(waveAmp, 0.4);
        updateReadouts();
        draw();
      },
    });

    const hullToggle = lab.toggle({
      label: 'Hollow hull (same mass)',
      value: false,
      onChange: (val) => {
        hollow = val;
        // Gently bring the reshaped hull near its current vertical position within bounds
        yBottom = clamp(yBottom, 0.1, TANK_DEPTH);
        vy = 0;
        waveAmp = 0.65;
        updateReadouts();
        draw();
      },
    });

    lab.buttons([
      { label: 'Cork', onClick: () => rhoSlider.set(240) },
      { label: 'Oak', onClick: () => rhoSlider.set(700) },
      { label: 'Ice', onClick: () => rhoSlider.set(917) },
      { label: 'Steel', onClick: () => rhoSlider.set(7850) },
      {
        label: 'Reset',
        onClick: () => {
          hollow = false;
          hullToggle.value = false;
          rhoSlider.set(700);
          yBottom = equilibriumBottom();
          vy = 0;
          updateReadouts();
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'avg', label: 'Average density' },
      { key: 'sub', label: 'Submerged' },
      { key: 'wt', label: 'Weight (down)' },
      { key: 'buoy', label: 'Buoyancy (up)' },
      { key: 'pres', label: 'Pressure at base' },
    ]);

    lab.caption('A block or hollow hull sits in a 5-metre tank, with water pressure plotted on the right. Drag it up or down, or try Steel with “Hollow hull” to see why ships float.');

    function geometry() {
      const { w, h } = view;
      const compact = w < 440;
      const leftPad = compact ? 38 : 48;
      const rightPad = compact ? 14 : 130;
      const topPad = 30;
      const botPad = 24;
      const tankX = leftPad;
      const tankW = Math.max(150, w - leftPad - rightPad);
      const airH = Math.round((h - topPad - botPad) * 0.28);
      const surfaceY = topPad + airH;
      const tankBotY = h - botPad;
      const waterH = tankBotY - surfaceY;
      const pxPerM = waterH / TANK_DEPTH;
      return { compact, tankX, tankW, topPad, surfaceY, tankBotY, waterH, pxPerM };
    }

    function objRect(geo) {
      const spec = objSpec();
      const hPx = spec.heightM * geo.pxPerM;
      const wPx = hollow
        ? clamp(geo.tankW * (geo.compact ? 0.38 : 0.44), 80, 172)
        : clamp(hPx * 1.15, 42, 74);
      const cx = geo.tankX + geo.tankW * 0.5;
      const botY = geo.surfaceY + yBottom * geo.pxPerM;
      const topY = botY - hPx;
      return { x: cx - wPx / 2, y: topY, w: wPx, h: hPx, cx, botY };
    }

    lab.drag(view, {
      hit(px, py) {
        const geo = geometry();
        const r = objRect(geo);
        if (px >= r.x - 18 && px <= r.x + r.w + 18 && py >= r.y - 18 && py <= r.botY + 18) {
          return { offsetY: py - r.botY };
        }
        return null;
      },
      move(item, _px, py) {
        dragging = true;
        const geo = geometry();
        const newBotY = py - item.offsetY;
        yBottom = clamp((newBotY - geo.surfaceY) / geo.pxPerM, -0.5, TANK_DEPTH);
        vy = 0;
        waveAmp = 0.4;
        updateReadouts();
        draw();
      },
      end() {
        dragging = false;
      },
      // Keyboard: the ring sits at the centre of the block; offsetY keeps the same grip as a pointer.
      keys() {
        const r = objRect(geometry());
        return [{ item: { offsetY: -r.h / 2 }, x: r.cx, y: r.botY - r.h / 2, label: hollow ? 'Hollow hull' : 'Block' }];
      },
    });

    function updateReadouts() {
      const f = forcesAt(yBottom);
      out.set('avg', fmt(f.spec.avgRho, 0, 'kg/m³'));
      out.set('sub', fmt(f.fracSub * 100, 1, '%'));
      out.set('wt', fmt(f.weight / 1000, 2, 'kN'));
      out.set('buoy', fmt(f.buoy / 1000, 2, 'kN'));
      out.set('pres', fmt(f.basePressure, 1, 'kPa'));
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const geo = geometry();
      const f = forcesAt(yBottom);
      const fluid = FLUIDS[fluidKey];

      // Subtle rise of tank waterline proportional to displaced volume
      const levelRisePx = clamp((f.vDisp / 12) * 14, 0, 14);
      const surfY = geo.surfaceY - levelRisePx;

      // Top status line
      const status =
        f.spec.avgRho < f.rhoF
          ? `Floats · ${fmt((f.spec.avgRho / f.rhoF) * 100, 0, '%')} underwater`
          : Math.abs(f.spec.avgRho - f.rhoF) < 1
            ? 'Hovers (same density)'
            : 'Sinks · denser than fluid';
      label(ctx, `${fluid.name} (${fluid.rho} kg/m³)`, geo.tankX, 18, { color: c.muted, size: 11, weight: 600 });
      label(ctx, status, geo.tankX + geo.tankW, 18, {
        color: f.spec.avgRho < f.rhoF ? c.good : c.hot,
        size: 11,
        align: 'right',
        weight: 600,
      });

      // Water fill with gentle surface wave
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(geo.tankX, geo.tankBotY);
      ctx.lineTo(geo.tankX, surfY);
      const waveSteps = 32;
      for (let i = 0; i <= waveSteps; i++) {
        const u = i / waveSteps;
        const wx = geo.tankX + u * geo.tankW;
        const wy = surfY + Math.sin(u * TAU * 2 + wavePhase) * waveAmp * 2.5;
        ctx.lineTo(wx, wy);
      }
      ctx.lineTo(geo.tankX + geo.tankW, geo.tankBotY);
      ctx.closePath();
      ctx.fillStyle = c.dark ? fluid.tintDark : fluid.tintLight;
      ctx.fill();

      // Crisp waterline curve
      ctx.beginPath();
      for (let i = 0; i <= waveSteps; i++) {
        const u = i / waveSteps;
        const wx = geo.tankX + u * geo.tankW;
        const wy = surfY + Math.sin(u * TAU * 2 + wavePhase) * waveAmp * 2.5;
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.strokeStyle = c.cold;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Horizontal depth grid inside tank
      for (let d = 1; d <= TANK_DEPTH; d++) {
        const dy = geo.surfaceY + d * geo.pxPerM;
        ctx.strokeStyle = c.rule;
        ctx.globalAlpha = d === TANK_DEPTH ? 0.9 : 0.35;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(geo.tankX, Math.round(dy) + 0.5);
        ctx.lineTo(geo.tankX + geo.tankW, Math.round(dy) + 0.5);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Tank walls (open top)
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(geo.tankX + 0.5, geo.topPad);
      ctx.lineTo(geo.tankX + 0.5, geo.tankBotY + 0.5);
      ctx.lineTo(geo.tankX + geo.tankW - 0.5, geo.tankBotY + 0.5);
      ctx.lineTo(geo.tankX + geo.tankW - 0.5, geo.topPad);
      ctx.stroke();
      ctx.restore();

      // Depth axis labels on left
      for (let d = 0; d <= TANK_DEPTH; d++) {
        const dy = geo.surfaceY + d * geo.pxPerM;
        label(ctx, `${d} m`, geo.tankX - 6, dy + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      }

      // --- Draw object (solid block or hollow hull) ---
      const rect = objRect(geo);
      ctx.save();
      if (!hollow) {
        // Solid block
        ctx.fillStyle = objRho > 4000 ? (c.dark ? '#5a6069' : '#8b929c') : objRho > 850 ? (c.dark ? '#7fa9c9' : '#c9dfef') : (c.dark ? '#8a6d4b' : '#c9a982');
        ctx.strokeStyle = dragging ? c.accent : c.ink;
        ctx.lineWidth = dragging ? 2 : 1.5;
        ctx.beginPath();
        ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 3);
        ctx.fill();
        ctx.stroke();

        label(ctx, `${fmt(f.spec.mass, 0)} kg`, rect.cx, rect.y + rect.h * 0.5 + 4, {
          color: c.dark && objRho > 4000 ? c.ink : '#1c1a17',
          size: 11,
          align: 'center',
          font: 'mono',
          weight: 600,
        });
      } else {
        // Hollow hull (trapezoidal ship cross-section with hollow air cavity)
        const inset = rect.w * 0.14;
        const wall = Math.max(5, rect.w * 0.075);
        const hullFill = objRho > 4000 ? (c.dark ? '#5a6069' : '#8b929c') : objRho > 850 ? (c.dark ? '#7fa9c9' : '#c9dfef') : (c.dark ? '#8a6d4b' : '#c9a982');

        // Outer hull shape
        ctx.beginPath();
        ctx.moveTo(rect.x, rect.y);
        ctx.lineTo(rect.x + rect.w, rect.y);
        ctx.lineTo(rect.x + rect.w - inset, rect.botY);
        ctx.lineTo(rect.x + inset, rect.botY);
        ctx.closePath();
        ctx.fillStyle = hullFill;
        ctx.fill();
        ctx.strokeStyle = dragging ? c.accent : c.ink;
        ctx.lineWidth = dragging ? 2 : 1.5;
        ctx.stroke();

        // Inner air cavity
        ctx.beginPath();
        ctx.moveTo(rect.x + wall, rect.y + 1);
        ctx.lineTo(rect.x + rect.w - wall, rect.y + 1);
        ctx.lineTo(rect.x + rect.w - inset - wall, rect.botY - wall);
        ctx.lineTo(rect.x + inset + wall, rect.botY - wall);
        ctx.closePath();
        ctx.fillStyle = c.paper;
        ctx.fill();
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Air cavity label + mass
        label(ctx, 'Air inside', rect.cx, rect.y + rect.h * 0.42, {
          color: c.muted,
          size: 11,
          align: 'center',
        });
        label(ctx, `${fmt(f.spec.mass, 0)} kg`, rect.cx, rect.y + rect.h * 0.68, {
          color: c.ink,
          size: 11,
          align: 'center',
          font: 'mono',
          weight: 600,
        });

        // Plimsoll load-line mark on the outer left hull wall
        const pmX = rect.x + inset * 0.52 + 4;
        const pmY = rect.y + rect.h * 0.56;
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(pmX, pmY, 4.5, 0, TAU);
        ctx.moveTo(pmX - 7, pmY);
        ctx.lineTo(pmX + 7, pmY);
        ctx.stroke();
      }
      ctx.restore();

      // --- Weight & Buoyancy force arrows beside the object (clean, never overlapping labels) ---
      const maxArrowPx = clamp(geo.waterH * 0.34, 42, 84);
      const fRef = Math.max(f.weight, f.buoy, 10000);
      const pxPerN = maxArrowPx / fRef;

      const wLen = Math.max(12, f.weight * pxPerN);
      const bLen = f.buoy > 10 ? Math.max(12, f.buoy * pxPerN) : 0;

      // Weight arrow just left of object (pointing down)
      const wX = Math.max(geo.tankX + 16, rect.x - 12);
      const midY = rect.y + rect.h * 0.5;
      const wStartY = clamp(midY - wLen * 0.35, geo.topPad + 8, geo.tankBotY - wLen - 2);
      const wEndY = Math.min(geo.tankBotY - 2, wStartY + wLen);
      arrow(ctx, wX, wStartY, wX, wEndY, { color: c.hot, width: 2.2, head: 8 });
      const wLabelY = clamp((wStartY + wEndY) * 0.5, geo.topPad + 16, geo.tankBotY - 14);
      label(ctx, 'Weight', wX - 7, wLabelY - 2, {
        color: c.hot,
        size: 11,
        align: 'right',
        weight: 600,
      });
      label(ctx, `${fmt(f.weight / 1000, 1)} kN`, wX - 7, wLabelY + 11, {
        color: c.hot,
        size: 11,
        align: 'right',
        font: 'mono',
      });

      // Buoyancy arrow just right of object (pointing up)
      if (bLen > 0) {
        const bX = Math.min(geo.tankX + geo.tankW - 16, rect.x + rect.w + 12);
        const bStartY = clamp(midY + bLen * 0.35, geo.topPad + bLen + 8, geo.tankBotY - 2);
        const bEndY = Math.max(geo.topPad + 8, bStartY - bLen);
        arrow(ctx, bX, bStartY, bX, bEndY, { color: c.good, width: 2.2, head: 8 });
        const bLabelY = clamp((bStartY + bEndY) * 0.5, geo.topPad + 16, geo.tankBotY - 14);
        label(ctx, 'Buoyancy', bX + 7, bLabelY - 2, {
          color: c.good,
          size: 11,
          align: 'left',
          weight: 600,
        });
        label(ctx, `${fmt(f.buoy / 1000, 1)} kN`, bX + 7, bLabelY + 11, {
          color: c.good,
          size: 11,
          align: 'left',
          font: 'mono',
        });
      }

      // Floor normal force indicator when resting on tank bottom
      if (f.onFloor && f.floorForce > 100) {
        const nLen = clamp(f.floorForce * pxPerN, 12, maxArrowPx);
        arrow(ctx, rect.cx, geo.tankBotY, rect.cx, geo.tankBotY - nLen, {
          color: c.muted,
          width: 1.8,
          head: 7,
        });
      }

      // --- Hydrostatic pressure profile (right column when wide enough) ---
      if (!geo.compact) {
        const px0 = geo.tankX + geo.tankW + 18;
        const pw = w - px0 - 12;
        const pMax = P_ATM + (1240 * G * TANK_DEPTH) / 1000; // ~162 kPa scale ceiling

        label(ctx, 'Pressure (kPa)', px0, 18, { color: c.muted, size: 11, weight: 600 });

        // Vertical axis
        ctx.save();
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px0 + 0.5, geo.surfaceY);
        ctx.lineTo(px0 + 0.5, geo.tankBotY);
        ctx.lineTo(px0 + pw, geo.tankBotY);
        ctx.stroke();

        // Linear hydrostatic pressure wedge p(d) = p_atm + ρgd
        const mapP = (kpa) => px0 + clamp((kpa - 90) / (pMax - 90), 0, 1) * pw;
        const xSurf = mapP(P_ATM);
        const pBot = P_ATM + (f.rhoF * G * TANK_DEPTH) / 1000;
        const xBot = mapP(pBot);

        ctx.fillStyle = c.dark ? 'rgba(134,174,234,0.16)' : 'rgba(36,87,166,0.12)';
        ctx.beginPath();
        ctx.moveTo(px0, geo.surfaceY);
        ctx.lineTo(xSurf, geo.surfaceY);
        ctx.lineTo(xBot, geo.tankBotY);
        ctx.lineTo(px0, geo.tankBotY);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(xSurf, geo.surfaceY);
        ctx.lineTo(xBot, geo.tankBotY);
        ctx.stroke();

        // Marker at the object's base depth
        const markY = clamp(geo.surfaceY + Math.max(0, yBottom) * geo.pxPerM, geo.surfaceY, geo.tankBotY);
        const markX = mapP(f.basePressure);
        ctx.strokeStyle = c.accent;
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(geo.tankX + geo.tankW, Math.round(markY) + 0.5);
        ctx.lineTo(markX, Math.round(markY) + 0.5);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = c.accent;
        ctx.beginPath();
        ctx.arc(markX, markY, 3.8, 0, TAU);
        ctx.fill();
        ctx.restore();

        label(ctx, `${fmt(P_ATM, 0)}`, xSurf, geo.surfaceY - 6, { color: c.muted, size: 11, align: 'center', font: 'mono' });
        label(ctx, `${fmt(pBot, 0)}`, xBot, geo.tankBotY + 14, { color: c.muted, size: 11, align: 'center', font: 'mono' });
        const upperHalf = yBottom < TANK_DEPTH * 0.5;
        label(
          ctx,
          `${fmt(f.basePressure, 1)} kPa`,
          upperHalf ? px0 + pw : px0 + 4,
          clamp(markY + 4, geo.surfaceY + 14, geo.tankBotY - 6),
          {
            color: c.accent,
            size: 11,
            align: upperHalf ? 'right' : 'left',
            font: 'mono',
            weight: 600,
          },
        );
      }
    }

    yBottom = equilibriumBottom();
    updateReadouts();
    draw();

    lab.loop((dt) => {
      stepPhysics(dt);
      draw();
      updateReadouts();
    });
  },
};
