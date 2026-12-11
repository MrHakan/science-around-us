import { clamp, lerp, fmt, label, arrow, plot, TAU } from '../kit.js';

// Lab model: orographic lift (air parcel crossing a mountain).
// Dew point via Magnus approximation; lifting condensation level z_LCL = 125 m × (T0 − T_dew)
// (matching dry lapse rate Γ_d = 9.8 °C/km and dew-point lapse rate 1.8 °C/km).
// Above cloud base the parcel cools at moist lapse rate Γ_m = 5.5 °C/km and precipitates;
// descending on the lee side it warms at Γ_d = 9.8 °C/km, arriving warmer and drier (föhn).

const DRY_LAPSE = 9.8;   // °C per km
const MOIST_LAPSE = 5.5; // °C per km
const DEW_LAPSE = 1.8;   // °C per km while unsaturated

function dewPointC(tempC, rhPct) {
  const rh = clamp(rhPct, 1, 100) / 100;
  const a = 17.625;
  const b = 243.04;
  const g = Math.log(rh) + (a * tempC) / (b + tempC);
  return (b * g) / (a - g);
}

function relHumidityPct(tempC, tdC) {
  const a = 17.625;
  const b = 243.04;
  const es = Math.exp((a * tempC) / (b + tempC));
  const e = Math.exp((a * tdC) / (b + tdC));
  return clamp((e / es) * 100, 1, 100);
}

function mountainModel(t0, rh0, peakKm) {
  const td0 = dewPointC(t0, rh0);
  const cloudBaseKm = Math.max(0, 0.125 * (t0 - td0)); // 125 m per °C
  const hasCloud = peakKm > cloudBaseKm + 0.02;

  let tBase = t0;
  let tTop = t0 - DRY_LAPSE * peakKm;
  if (hasCloud) {
    tBase = t0 - DRY_LAPSE * cloudBaseKm;
    tTop = tBase - MOIST_LAPSE * (peakKm - cloudBaseKm);
  }

  // Descending dry on the lee side (after moisture rained out on the windward slope)
  const tLee = tTop + DRY_LAPSE * peakKm;
  const tdTop = hasCloud ? tTop : td0 - DEW_LAPSE * peakKm;
  const tdLee = tdTop + DEW_LAPSE * peakKm;
  const rhLee = relHumidityPct(tLee, tdLee);

  // Parcel state at normalised horizontal progress u in [0, 1]
  // Mountain rises over u in [0.20, 0.54] and falls over u in [0.54, 0.88]
  function heightAt(u) {
    if (u <= 0.20 || u >= 0.88) return 0;
    if (u <= 0.54) {
      const f = (u - 0.20) / 0.34;
      return peakKm * (0.5 - 0.5 * Math.cos(Math.PI * f));
    }
    const f = (u - 0.54) / 0.34;
    return peakKm * (0.5 + 0.5 * Math.cos(Math.PI * f));
  }

  function tempAt(u) {
    const z = heightAt(u);
    if (u <= 0.54) {
      if (hasCloud && z > cloudBaseKm) {
        return tBase - MOIST_LAPSE * (z - cloudBaseKm);
      }
      return t0 - DRY_LAPSE * z;
    }
    return tTop + DRY_LAPSE * (peakKm - z);
  }

  return { td0, cloudBaseKm, hasCloud, tBase, tTop, tLee, rhLee, heightAt, tempAt };
}

export default {
  id: 'water-cycle',
  title: 'Weather and the water cycle',
  field: 'earth',
  simple: [
    'The Sun drives a nonstop loop that lifts water from the oceans into the air and returns it as rain and snow.',
    'When damp air rises, it expands and cools until invisible water vapour turns into tiny droplets that make a cloud.',
    'That same rising and sinking air, steered by Earth’s spin and mountains, creates winds, sea breezes and rain.',
  ],
  sections: [
    {
      title: 'Water on a nonstop loop',
      body: `<p>Watch a puddle after a summer shower and it vanishes in an hour. The water is not gone: warmth from the Sun has turned it into an invisible gas called <span class="term" data-def="Water in its invisible gas form, mixed into the air around you.">water vapour</span>.</p>
      <p>The same process runs across the whole planet. Sunlight warms the oceans, lakes and soil so water <span class="term" data-def="Changes from liquid water into invisible water vapour gas.">evaporates</span> into the sky. Winds carry that vapour over land, where it forms clouds and falls back as rain or snow. Rivers and underground water then carry it back to the sea.</p>
      <p>About 97 percent of Earth’s water is salty ocean water, and most of the fresh water is locked in ice caps and glaciers. A single water molecule spends on average only about nine days in the air before falling back to the surface.</p>`,
    },
    {
      title: 'Why rising air makes clouds',
      body: `<p>Take a cold drink outside on a humid day and tiny water beads appear on the glass. Warm air can hold more water vapour than cold air — about 7 percent more for every degree Celsius warmer. When damp air touches the cold glass, it cools until it can no longer hold all its vapour.</p>
      <p>Clouds form in much the same way. As air rises into thinner air higher up, it expands and cools by about 10 degrees Celsius for each kilometre it climbs. Once it reaches its <span class="term" data-def="The temperature at which air becomes full of water vapour, so any further cooling turns vapour into liquid droplets.">dew point</span>, the vapour <span class="term" data-def="Changes from invisible water vapour gas into tiny liquid water droplets.">condenses</span> onto microscopic specks of dust and sea salt, forming millions of tiny droplets that we see as a cloud.</p>
      <p>Condensing releases heat back into the air. Because of that extra warmth, cloudy rising air cools more slowly — only about 5 to 6 degrees per kilometre instead of 10. That flat level where cooling meets the dew point is why cumulus clouds often have crisp, flat bottoms.</p>`,
    },
    {
      title: 'Wind, sea breezes and rain shadows',
      body: `<p>Stand on a coast on a sunny afternoon and you often feel a cool breeze blowing in from the water. Land heats up faster than the sea under sunlight, so warm air rises over the shore and cooler sea air flows in to replace it. At night the land cools faster, and the breeze reverses.</p>
      <p>On a larger scale, air flows from high-pressure regions toward low-pressure regions. Earth’s spin curves these moving winds, making air spiral anticlockwise around a low-pressure storm in the northern hemisphere and clockwise in the southern hemisphere.</p>
      <p>Mountains push moist air straight upward. The rising air cools, builds clouds and drops rain or snow on the side facing the wind. After crossing the peak, the now-drier air sinks down the far slope and warms at the full 10 degrees per kilometre, arriving as a warm, dry <span class="term" data-def="A warm, dry wind that flows down the sheltered far side of a mountain after rain has fallen on the upwind slope.">föhn</span> wind in the mountain’s rain shadow.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>For centuries many thinkers believed underground ocean passages pumped seawater up into mountain springs. In the late 1600s, Pierre Perrault and Edme Mariotte measured rainfall across the Seine river basin in France and compared it with the river’s flow. They found that rain and snow delivered several times more water than the river carried to the sea, proving that the Sun-driven water cycle feeds rivers.</p>
      <p>In the 1800s and 1900s, mountain stations, weather balloons and laboratory cloud chambers revealed why rising air cools at steady rates and showed that droplets need tiny dust or salt particles to start forming.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab treats the moving air as a neat, separate parcel that does not mix with surrounding air, and assumes all condensed moisture falls out as rain before the air sinks on the far side. In real clouds, some droplets stay suspended and re-evaporate as the air descends, softening the warming on the lee slope. The real moist cooling rate also varies with temperature and height instead of staying fixed at 5.5 °C per kilometre.</p>`,
    },
  ],
  everyday: [
    'Your breath turns into a brief white mist on a frosty morning as warm, damp air cools past its dew point.',
    'Flat-bottomed puffy clouds mark the exact height where rising warm air first cools to saturation.',
    'Coastal towns enjoy cool afternoon sea breezes because land warms faster than the ocean.',
    'One side of a coastal mountain range is often covered in green forest while the sheltered far side is dry grassland or desert.',
  ],
  misconception: {
    wrong: 'Clouds are made of water vapour.',
    right: 'Water vapour is an invisible gas. Clouds are made of billions of tiny liquid water droplets or ice crystals that formed when vapour cooled and condensed.',
  },
  relation: {
    formula: 'cloud base ≈ 125 m × (<i>T</i> − <i>T</i><sub>dew</sub>)',
    meaning: 'The height where clouds begin to form grows by about 125 metres for every 1 °C gap between surface air temperature T and its dew point T<sub>dew</sub>.',
  },
  tryThis: [
    'Watch the air parcel rise from the sea: a cloud forms right at the dashed cloud-base line and rain falls on the green slope.',
    'Raise the Relative humidity slider to 90 %: the cloud base drops close to the ground and the far side arrives even warmer.',
    'Lower Relative humidity to 25 %: the air stays below saturation all the way over the peak, so no cloud forms and both sides end at the same temperature.',
    'Drag the air parcel left and right over the mountain and follow its matching dot on the Temperature vs height chart.',
  ],
  predict: {
    question: 'Air at 22 °C rises over the mountain, forms a cloud and drops rain. How warm is it when it reaches the bottom of the far side?',
    options: ['Colder than 22 °C, chilled by the peak', 'The same 22 °C it started with', 'Warmer than 22 °C, and drier'],
    answer: 2,
    check: 'Drag the air parcel down the far slope and read its temperature, or read “Far side (lee)”.',
    explain: 'It arrives at about 29 °C. Going up inside the cloud, condensing vapour released heat, so the air cooled only about 5.5 °C per km. Coming down dry, it warms the full 9.8 °C per km: a warm, dry föhn wind.',
  },
  quiz: [
    {
      q: 'You take a cold can out of the fridge on a humid day. Soon its outside is covered in water drops. Where did they come from?',
      options: ['Water leaking through the metal of the can', 'Water vapour in the air turning to liquid', 'The cold metal sweating out moisture'],
      answer: 1,
      why: 'The air holds invisible water vapour. Air touching the cold can cools below its dew point, so some vapour condenses into drops on the metal. Clouds form by the same process.',
    },
    {
      q: 'A white, fluffy cloud drifts overhead. What is it actually made of?',
      options: ['Tiny drops of liquid water or ice', 'Water vapour, the gas form of water', 'Smoke and dust lifted up from the ground'],
      answer: 0,
      why: 'Water vapour is an invisible gas. You see a cloud because rising air cooled to its dew point and the vapour condensed into countless tiny droplets or ice crystals.',
    },
    {
      q: 'One side of a coastal mountain range is green forest, while the far side is dry desert. Why?',
      options: ['The far side gets more sunshine and dries out', 'The soil on the far side cannot hold rain', 'Rising air drops its rain on the side facing the wind'],
      answer: 2,
      why: 'Moist air pushed up the slope facing the wind cools, forms clouds and rains there. Once over the peak, the drier air sinks and warms, leaving the far side in a rain shadow.',
    },
  ],
  sources: [
    { title: 'USGS Water Science School — The Water Cycle', url: 'https://www.usgs.gov/special-topics/water-science-school/science/water-cycle' },
    { title: 'NOAA JetStream — An Online School for Weather', url: 'https://www.noaa.gov/jetstream' },
    { title: 'Met Office — How Weather Works', url: 'https://www.metoffice.gov.uk/weather/learn-about/weather/how-weather-works' },
    { title: 'NASA Earth Observatory — The Water Cycle', url: 'https://science.nasa.gov/earth/earth-observatory/the-water-cycle/' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 310,
      maxHeight: 500,
      label: 'Cross-section of moist sea air rising over a mountain to form clouds and rain, next to a temperature-versus-height chart',
    });

    const DEFAULT_T = 22;
    const DEFAULT_RH = 65;
    const DEFAULT_H = 2.5;

    let temp0 = DEFAULT_T;
    let rh0 = DEFAULT_RH;
    let peakKm = DEFAULT_H;
    let parcelU = 0.42; // starts in the cloud on the windward slope so the key idea is clear immediately
    let playing = true;
    let rainPhase = 0;
    let sceneRect = { x: 12, y: 20, w: 320, h: 240 };

    const tSlider = lab.slider({
      label: 'Starting temperature',
      min: 5,
      max: 35,
      step: 1,
      value: temp0,
      unit: '°C',
      onInput: (v) => { temp0 = v; updateReadouts(); draw(); },
    });

    const rhSlider = lab.slider({
      label: 'Relative humidity',
      min: 20,
      max: 95,
      step: 1,
      value: rh0,
      unit: '%',
      onInput: (v) => { rh0 = v; updateReadouts(); draw(); },
    });

    const hSlider = lab.slider({
      label: 'Mountain height',
      min: 0.5,
      max: 4.0,
      step: 0.1,
      value: peakKm,
      unit: 'km',
      digits: 1,
      onInput: (v) => { peakKm = v; updateReadouts(); draw(); },
    });

    const [playBtn] = lab.buttons([
      {
        label: 'Pause wind',
        kind: 'primary',
        onClick: (btn) => {
          playing = !playing;
          btn.textContent = playing ? 'Pause wind' : 'Play wind';
        },
      },
      {
        label: 'Dry air',
        onClick: () => { tSlider.set(22); rhSlider.set(25); hSlider.set(2.5); },
      },
      {
        label: 'Humid sea air',
        onClick: () => { tSlider.set(26); rhSlider.set(85); hSlider.set(3.0); },
      },
      {
        label: 'Reset',
        onClick: () => {
          playing = true;
          playBtn.textContent = 'Pause wind';
          tSlider.set(DEFAULT_T);
          rhSlider.set(DEFAULT_RH);
          hSlider.set(DEFAULT_H);
          parcelU = 0.42;
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'base', label: 'Cloud base' },
      { key: 'top', label: 'Mountain peak' },
      { key: 'lee', label: 'Far side (lee)' },
      { key: 'dew', label: 'Starting dew point' },
    ]);

    lab.caption('Air blows left to right over the mountain. Above the dashed cloud base, condensation releases heat so the air cools more slowly and arrives warmer and drier on the far side.');

    function updateReadouts() {
      const m = mountainModel(temp0, rh0, peakKm);
      out.set('base', m.hasCloud ? fmt(Math.round(m.cloudBaseKm * 1000), 0, 'm') : 'No cloud (too dry)');
      out.set('top', fmt(m.tTop, 1, '°C'));
      out.set('lee', `${fmt(m.tLee, 1, '°C')} · ${fmt(m.rhLee, 0, '%')} RH`);
      out.set('dew', fmt(m.td0, 1, '°C'));
    }

    // Drag the air parcel along the cross-section
    lab.drag(view, {
      hit(x, y) {
        if (x >= sceneRect.x && x <= sceneRect.x + sceneRect.w && y >= sceneRect.y && y <= sceneRect.y + sceneRect.h) {
          return 'parcel';
        }
        return null;
      },
      move(_item, x) {
        playing = false;
        playBtn.textContent = 'Play wind';
        parcelU = clamp((x - sceneRect.x) / Math.max(sceneRect.w, 1), 0.04, 0.96);
        draw();
      },
      // The parcel moves along the slope, so only x matters; y is where it is drawn (14 px above the ground).
      keys: () => {
        const z = mountainModel(temp0, rh0, peakKm).heightAt(parcelU);
        return [{
          item: 'parcel',
          x: sceneRect.x + parcelU * sceneRect.w,
          y: sceneRect.y + sceneRect.h * (1 - z / 4.4) - 14,
          label: 'air parcel',
        }];
      },
    });

    function drawMountainScene(ctx, c, x0, y0, sw, sh, m) {
      label(ctx, 'Air blowing over a mountain', x0 + 4, y0 + 13, { color: c.muted, size: 11, weight: 600 });

      const topY = y0 + 26;
      const groundY = y0 + sh - 26;
      const maxZ = 4.4; // km mapped to sky height
      const sx = (u) => x0 + u * sw;
      const sz = (zKm) => groundY - (zKm / maxZ) * (groundY - topY);

      sceneRect = { x: x0, y: topY, w: sw, h: groundY - topY };

      // Sea on the left (u in [0, 0.21])
      ctx.fillStyle = c.dark ? 'rgba(116, 173, 232, 0.35)' : 'rgba(47, 111, 179, 0.26)';
      ctx.fillRect(x0, groundY - 4, sw * 0.21, 14);
      ctx.strokeStyle = c.cold;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x0, groundY - 4);
      ctx.lineTo(sx(0.21), groundY - 4);
      ctx.stroke();

      // Gentle upward evaporation arrows above the sea
      for (const uEv of [0.06, 0.13]) {
        const ex = sx(uEv);
        arrow(ctx, ex, groundY - 8, ex, groundY - 28, { color: c.cold, width: 1.2, head: 5 });
      }
      label(ctx, 'Sea', sx(0.095), groundY + 18, { color: c.cold, size: 11, weight: 600, align: 'center' });

      // Mountain polygon split into windward (lush) and leeward (dry) slopes
      const peakX = sx(0.54);
      const peakY = sz(peakKm);

      // Windward half (left of peak)
      ctx.beginPath();
      ctx.moveTo(sx(0.20), groundY + 10);
      for (let i = 0; i <= 24; i++) {
        const u = lerp(0.20, 0.54, i / 24);
        ctx.lineTo(sx(u), sz(m.heightAt(u)));
      }
      ctx.lineTo(peakX, groundY + 10);
      ctx.closePath();
      ctx.fillStyle = m.hasCloud
        ? (c.dark ? 'rgba(116, 196, 147, 0.26)' : 'rgba(43, 119, 74, 0.22)')
        : (c.dark ? 'rgba(176, 168, 152, 0.20)' : 'rgba(160, 145, 118, 0.22)');
      ctx.fill();

      // Leeward half (right of peak) + dry plain
      ctx.beginPath();
      ctx.moveTo(peakX, groundY + 10);
      for (let i = 0; i <= 24; i++) {
        const u = lerp(0.54, 0.88, i / 24);
        ctx.lineTo(sx(u), sz(m.heightAt(u)));
      }
      ctx.lineTo(sx(1.0), groundY);
      ctx.lineTo(sx(1.0), groundY + 10);
      ctx.closePath();
      ctx.fillStyle = c.dark ? 'rgba(224, 176, 86, 0.20)' : 'rgba(196, 154, 92, 0.24)';
      ctx.fill();

      // Snow cap if peak is at or below freezing
      if (m.tTop <= 0.5 && m.hasCloud) {
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= 16; i++) {
          const u = lerp(0.47, 0.61, i / 16);
          const px = sx(u), py = sz(m.heightAt(u));
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = c.dark ? 'rgba(236, 230, 218, 0.55)' : 'rgba(255, 255, 255, 0.85)';
        ctx.fill();
        ctx.restore();
      }

      // Mountain ridge outline
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx(0.20), groundY);
      for (let i = 0; i <= 48; i++) {
        const u = lerp(0.20, 0.88, i / 48);
        ctx.lineTo(sx(u), sz(m.heightAt(u)));
      }
      ctx.lineTo(sx(1.0), groundY);
      ctx.stroke();

      // Cloud base dashed line + cloud + rain on windward slope
      if (m.hasCloud) {
        const baseY = sz(m.cloudBaseKm);
        // Find windward u where terrain reaches cloudBaseKm
        let uStart = 0.20;
        for (let i = 0; i <= 40; i++) {
          const u = lerp(0.20, 0.54, i / 40);
          if (m.heightAt(u) >= m.cloudBaseKm) { uStart = u; break; }
        }

        // Dashed cloud base level
        ctx.save();
        ctx.strokeStyle = c.muted;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(x0, baseY);
        ctx.lineTo(sx(uStart) + 4, baseY);
        ctx.stroke();
        ctx.restore();

        label(ctx, `Cloud base ${fmt(Math.round(m.cloudBaseKm * 1000), 0, 'm')}`, x0 + 4, Math.max(topY + 11, baseY - 5), {
          color: c.muted, size: 11, weight: 500,
        });

        // Flat-bottomed cloud bank hugging the windward slope up over the peak
        const cloudLeft = Math.max(x0 + 18, sx(uStart - 0.11));
        const cloudRight = sx(0.60);
        const cloudTop = Math.max(topY + 4, peakY - 26);

        ctx.save();
        ctx.fillStyle = c.dark ? 'rgba(215, 222, 232, 0.30)' : 'rgba(130, 148, 170, 0.30)';
        ctx.strokeStyle = c.dark ? 'rgba(220, 228, 240, 0.65)' : 'rgba(92, 108, 128, 0.65)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cloudLeft, baseY);
        ctx.lineTo(cloudRight, baseY);
        // Gentle puffs rising over the crest
        ctx.bezierCurveTo(cloudRight + 8, baseY - 12, peakX + 14, cloudTop, peakX, cloudTop);
        ctx.bezierCurveTo(peakX - 18, cloudTop - 4, lerp(cloudLeft, peakX, 0.45), lerp(baseY, cloudTop, 0.8), lerp(cloudLeft, peakX, 0.32), lerp(baseY, cloudTop, 0.52));
        ctx.bezierCurveTo(cloudLeft - 6, lerp(baseY, cloudTop, 0.36), cloudLeft - 4, baseY - 4, cloudLeft, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Falling rain streaks (or snow dots if peak <= 0 °C) between cloud base and windward slope
        const snow = m.tTop <= 0;
        const dropCount = 7;
        for (let i = 0; i < dropCount; i++) {
          const frac = (i + 0.5) / dropCount;
          const uRain = lerp(Math.max(0.24, uStart - 0.02), 0.52, frac);
          const rx = sx(uRain);
          const groundHere = sz(m.heightAt(uRain));
          const topHere = Math.min(baseY, groundHere - 10);
          if (groundHere - topHere < 8) continue;
          const shift = ((rainPhase + i * 0.37) % 1);
          const ry = lerp(topHere + 4, groundHere - 5, shift);
          if (snow) {
            ctx.fillStyle = c.ink;
            ctx.beginPath();
            ctx.arc(rx, ry, 1.8, 0, TAU);
            ctx.fill();
          } else {
            ctx.strokeStyle = c.cold;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - 2, ry + 7);
            ctx.stroke();
          }
        }
        ctx.restore();

        label(ctx, snow ? 'Snow' : 'Rain', sx(0.36), groundY + 18, { color: c.cold, size: 11, weight: 600, align: 'center' });
      } else {
        label(ctx, 'Dry air — no cloud', sx(0.54), Math.max(topY + 14, peakY - 14), {
          color: c.muted, size: 11, align: 'center',
        });
      }

      // Leeward side label
      const leeText = m.hasCloud ? 'Warm, dry wind' : 'Same temperature';
      label(ctx, leeText, sx(0.82), groundY + 18, {
        color: m.hasCloud ? c.hot : c.muted, size: 11, weight: 600, align: 'center',
      });

      // Streamline path of air parcel over the mountain
      ctx.save();
      ctx.strokeStyle = c.faint;
      ctx.lineWidth = 1.1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) {
        const u = lerp(0.05, 0.95, i / 50);
        const px = sx(u);
        const py = sz(m.heightAt(u)) - 14;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // Highlighted moving (or dragged) air parcel
      const pu = parcelU;
      const pz = m.heightAt(pu);
      const pt = m.tempAt(pu);
      const px = sx(pu);
      const py = sz(pz) - 14;
      const inCloud = m.hasCloud && pu <= 0.56 && pz >= m.cloudBaseKm;
      const parcelColor = pu > 0.56 && m.hasCloud ? c.hot : inCloud ? c.accent : c.cold;

      ctx.fillStyle = parcelColor;
      ctx.strokeStyle = c.panel;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, TAU);
      ctx.fill();
      ctx.stroke();

      // Parcel temperature tag
      const tagAlign = pu < 0.22 ? 'left' : pu > 0.78 ? 'right' : 'center';
      label(ctx, fmt(pt, 1, '°C'), px, Math.max(topY + 11, py - 12), {
        color: c.ink, size: 11, weight: 700, align: tagAlign,
      });

      // Mountain peak height label
      label(ctx, `${fmt(peakKm, 1, 'km')}`, peakX, groundY - 4, {
        color: c.muted, size: 11, align: 'center',
      });
    }

    function drawTempChart(ctx, c, x0, y0, cw, ch, m) {
      label(ctx, 'Temperature vs height', x0, y0 + 13, { color: c.muted, size: 11, weight: 600 });

      const px = x0 + 32;
      const py = y0 + 26;
      const pw = Math.max(76, cw - 40);
      const ph = Math.max(70, ch - 56);

      // Build ascent and descent temperature profiles
      const upPts = [[temp0, 0]];
      if (m.hasCloud) upPts.push([m.tBase, m.cloudBaseKm]);
      upPts.push([m.tTop, peakKm]);

      const downPts = [[m.tTop, peakKm], [m.tLee, 0]];

      const allT = [temp0, m.tTop, m.tLee];
      const xmin = Math.floor((Math.min(...allT) - 4) / 10) * 10;
      const xmax = Math.ceil((Math.max(...allT) + 4) / 10) * 10;
      const ymax = 4.2;

      const { mx, my } = plot(ctx, {
        x: px, y: py, w: pw, h: ph,
        xmin, xmax, ymin: 0, ymax,
        grid: 4,
        c,
        series: [
          { data: upPts, color: c.cold, width: 2.3 },
          { data: downPts, color: c.hot, width: 2.2, dash: m.hasCloud ? [] : [4, 3] },
        ],
      });

      // Cloud base horizontal marker on chart
      if (m.hasCloud) {
        const cy = my(m.cloudBaseKm);
        ctx.save();
        ctx.strokeStyle = c.muted;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(px, cy);
        ctx.lineTo(px + pw, cy);
        ctx.stroke();
        ctx.restore();
      }

      // Live parcel dot on chart
      const curZ = m.heightAt(parcelU);
      const curT = m.tempAt(parcelU);
      ctx.fillStyle = parcelU > 0.54 && m.hasCloud ? c.hot : c.cold;
      ctx.strokeStyle = c.panel;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mx(curT), my(curZ), 5, 0, TAU);
      ctx.fill();
      ctx.stroke();

      // Axis labels
      label(ctx, '4 km', px - 4, my(4), { color: c.muted, size: 11, align: 'right', baseline: 'middle' });
      label(ctx, '2 km', px - 4, my(2), { color: c.muted, size: 11, align: 'right', baseline: 'middle' });
      label(ctx, '0 km', px - 4, my(0), { color: c.muted, size: 11, align: 'right', baseline: 'middle' });

      label(ctx, `${xmin}°`, px, py + ph + 14, { color: c.muted, size: 11, align: 'left' });
      label(ctx, `${Math.round((xmin + xmax) / 2)}°C`, px + pw * 0.5, py + ph + 14, { color: c.muted, size: 11, align: 'center' });
      label(ctx, `${xmax}°`, px + pw, py + ph + 14, { color: c.muted, size: 11, align: 'right' });

      // Mini legend
      label(ctx, 'Blue: rising · Red: sinking', x0, y0 + ch - 4, { color: c.muted, size: 11 });
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const m = mountainModel(temp0, rh0, peakKm);
      const pad = 12;
      const narrow = w < 480;

      if (narrow) {
        const topH = Math.round(h * 0.58);
        drawMountainScene(ctx, c, pad, pad, w - 2 * pad, topH - pad, m);
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad, topH + 2);
        ctx.lineTo(w - pad, topH + 2);
        ctx.stroke();
        drawTempChart(ctx, c, pad, topH + 8, w - 2 * pad, h - topH - pad - 8, m);
      } else {
        const splitX = Math.round(w * 0.61);
        drawMountainScene(ctx, c, pad, pad, splitX - pad * 1.5, h - 2 * pad, m);

        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(splitX, pad);
        ctx.lineTo(splitX, h - pad);
        ctx.stroke();

        const rx = splitX + 14;
        const rw = w - rx - pad;
        drawTempChart(ctx, c, rx, pad, rw, h - 2 * pad, m);
      }
    }

    view.onResize = () => draw();

    lab.loop((dt) => {
      if (playing) {
        const windSpeed = lab.reducedMotion ? 0.05 : 0.13;
        parcelU += dt * windSpeed;
        if (parcelU > 0.96) parcelU = 0.04;
        rainPhase = (rainPhase + dt * (lab.reducedMotion ? 0.4 : 1.1)) % 1;
      }
      draw();
    });

    updateReadouts();
    draw();
  },
};
