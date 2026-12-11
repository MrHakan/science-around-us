import { clamp, fmt, label, arrow, TAU } from '../kit.js';

// Lab model: 2-D electrostatics using Coulomb's law F = k q1 q2 / r² in real SI units.
// Source charges are in microcoulombs (µC) inside a 4.0 m × 2.5 m arena. Field lines are
// traced with RK2 integration; the movable test charge integrates Newton's second law
// with a softening radius at the visual boundary of each source charge.

const K_COULOMB = 8.98755e9; // N·m²/C²
const WORLD_W = 4.0;         // metres
const WORLD_H = 2.5;         // metres
const SOFT_R = 0.14;         // softening radius in metres
const CAPTURE_R = 0.16;      // capture distance for test charge
const TEST_MASS = 0.015;     // kg (scaled so acceleration is easy to watch)
const MAX_CHARGES = 8;

export default {
  id: 'electric-charge',
  title: 'Charges and fields',
  field: 'physics',
  simple: [
    'Atoms contain tiny particles with electric charge: positive protons and negative electrons. Opposites pull together and matching charges push apart.',
    'Every charge fills the space around it with an invisible electric field that pushes or pulls on other charges.',
    'Electric forces hold matter together, keep you from falling through the floor, cause static shocks and push current through wires.',
  ],
  sections: [
    {
      title: 'The hidden glue of matter',
      body: `<p>Stand up and feel the solid floor under your shoes. What keeps you from sinking straight through it is an electric push, not solid walls touching.</p>
      <p>Every atom is built from particles carrying <span class="term" data-def="A basic property of protons (positive) and electrons (negative) that makes them attract or repel each other.">electric charge</span>. Protons in the centre are positive, and electrons moving around them are negative. Opposite charges attract, while matching charges push apart.</p>
      <p>Between two protons, electric repulsion is roughly 10<sup>36</sup> times stronger than their gravitational pull. Ordinary objects feel neutral from afar because they hold almost equal numbers of protons and electrons, so the forces cancel out. Up close, electric forces hold every atom together, bind atoms into molecules, and push the outer electrons of your shoes away from the outer electrons of the ground.</p>`,
    },
    {
      title: 'How charges push across space',
      body: `<p>The push or pull between two small charges fades fast with distance. Double the gap between them and the force drops to a quarter. Triple the gap and it falls to a ninth.</p>
      <p>Instead of picturing charges reaching across empty space, physicists describe each charge as creating an <span class="term" data-def="The invisible region around a charge where another charge feels a push or pull.">electric field</span> around itself. The field at any spot tells you which way and how hard a tiny positive test charge would be pushed there.</p>
      <p>In the lab above, field lines point away from positive charges and toward negative ones. They crowd tightly where the field is strong and spread out where it is weak.</p>`,
    },
    {
      title: 'From static shocks to flowing current',
      body: `<p>Rub your socks across a dry carpet and you scrape extra electrons from one material onto the other. That charge stays in place — <span class="term" data-def="Extra electric charge sitting in place on a surface until it can jump away.">static electricity</span> — until you reach for a metal doorknob. Even a tiny charge can build up several thousand volts, enough to turn air in a narrow gap conductive and jump across as a brief spark.</p>
      <p>When charge flows steadily round a closed copper wire, it becomes an <span class="term" data-def="A flow of electric charge, such as electrons moving along a wire.">electric current</span>. Three linked ideas describe a simple circuit:</p>
      <ul>
        <li><strong>Current</strong> — how much charge passes a point each second, measured in amperes.</li>
        <li><strong>Voltage</strong> — how much energy the electric field gives each unit of charge, measured in volts.</li>
        <li><strong>Resistance</strong> — how strongly a material slows the flow as moving electrons bump into vibrating atoms, measured in ohms.</li>
      </ul>
      <p>In many materials, doubling the voltage doubles the current. That steady pushing of charge powers everything from a torch bulb to the nerves carrying signals in your brain.</p>`,
    },
    {
      title: 'Units and laws',
      deeper: true,
      body: `<p>The inverse-square rule between two small charges is called <span class="term" data-def="The rule that electric force grows with the product of two charges and falls with the square of the distance between them.">Coulomb’s law</span>: multiply the two charges and divide by the square of their separation. The standard unit of charge is the coulomb (C), and a single proton or electron carries about 1.6 × 10<sup>−19</sup> C. Electric field strength is measured in newtons per coulomb, and static shocks often come from a few microcoulombs (millionths of a coulomb).</p>
      <p>In circuits, 1 ampere (<em>I</em>) is 1 coulomb per second, voltage (<em>V</em>) is energy per coulomb in volts, and resistance (<em>R</em>) is measured in ohms (Ω). In many materials they follow <span class="term" data-def="The rule V = IR: in many materials, current rises in direct proportion to voltage.">Ohm’s law</span>, written <em>V</em> = <em>IR</em>.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Over two thousand years ago, people noticed that rubbing amber (<em>elektron</em> in Greek) made it attract bits of straw. In the 1740s and 1750s, Benjamin Franklin realised rubbing does not create charge from nothing — it transfers a fixed amount from one object to another — and labelled the two kinds positive and negative. Because electrons were not discovered until 1897, Franklin’s choice left them with a minus sign.</p>
      <p>In 1785, Charles-Augustin de Coulomb hung a charged sphere from a thin wire inside a glass case and measured how much the wire twisted as another charged sphere approached, proving the inverse-square law. Half a century later, Michael Faraday pictured electric and magnetic fields as physical lines of force filling space, an idea James Clerk Maxwell turned into the equations unifying electricity, magnetism and light.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab works in two flat dimensions rather than three, and treats each source charge as fixed unless you drag it. Real charges also push on one another and move unless pinned down, and accelerating charges radiate electromagnetic waves. To keep the simulation smooth when the test charge comes very close to a source charge, the force is softened inside the drawn circle and the test charge is captured on contact rather than shooting off to infinite speed.</p>`,
    },
  ],
  everyday: [
    'A shock from a car door or doorknob in dry winter air is extra charge leaping a millimetre of air to rebalance.',
    'Cling film sticks to a bowl and hair stands up after pulling off a wool jumper because transferred electrons leave opposite charges behind.',
    'You do not fall through a chair because electrons in your clothes repel electrons in the seat.',
    'Flipping a light switch sends an electric field down the wire almost at the speed of light, nudging copper’s free electrons into motion at once.',
  ],
  misconception: {
    wrong: 'Static electricity and the electricity from a wall socket are two different things.',
    right: 'Both are the same electric charge. Static is charge sitting in place on an insulator, while current is charge flowing continuously round a conducting loop.',
  },
  relation: {
    formula: '<i>F</i> = <i>k</i> <i>q</i><sub>1</sub><i>q</i><sub>2</sub> / <i>r</i><sup>2</sup>',
    meaning: 'The electric force F between two point charges q₁ and q₂ separated by distance r. Coulomb’s constant k is about 8.99 × 10⁹ N·m²/C²; positive F means repulsion, negative means attraction.',
  },
  tryThis: [
    'Click “Release test” and watch the ringed test charge speed up in the direction of the green force arrow and curve toward the negative charge.',
    'Drag the red positive and blue negative charges closer together. Watch the field lines crowd tighter and the force climb.',
    'Slide “Test charge” below zero so it turns negative. The field stays the same, but the green force arrow flips round.',
    'Click “Same sign” and look at the calm spot midway between the two positive charges where their fields cancel out.',
  ],
  predict: {
    question: 'The ringed test charge sits near a positive and a negative charge. You flip the test charge from positive to negative. What changes?',
    options: ['The field lines and the force arrow both flip', 'Only the green force arrow flips round', 'Nothing, because the red and blue charges stay put'],
    answer: 1,
    check: 'Slide “Test charge” from +1 to −1 µC and compare the field lines and the green force arrow.',
    explain: 'The field lines come from the red and blue charges, so they stay exactly the same. A negative test charge feels that same field as a push the opposite way, so only the green force arrow turns round.',
  },
  quiz: [
    {
      q: 'You sit on a wooden chair and do not sink into it. What mainly holds you up?',
      options: ['Atoms are hard little balls that cannot overlap', 'Electrons in you and the chair push each other away', 'A thin layer of air cushions you from the seat'],
      answer: 1,
      why: 'The outer electrons of your clothes and of the chair are all negative, so they repel strongly when pushed close together. This electric push holds you up, not solid walls touching.',
    },
    {
      q: 'Two tiny charged beads sit 1 cm apart. You pull them to 2 cm apart. How does the push between them change?',
      options: ['It stays about the same', 'It drops to about half', 'It drops to about a quarter'],
      answer: 2,
      why: 'The force between two small charges falls with the square of the distance. Twice the gap gives a quarter of the force, not half; three times the gap gives a ninth.',
    },
    {
      q: 'You get a small shock from a car door on a dry day. How does that charge compare with electricity from a wall socket?',
      options: ['It is the same electric charge, sitting still until it jumps', 'It is a different kind of electricity made by rubbing', 'It is not electricity, only a reaction of your nerves'],
      answer: 0,
      why: 'Both are electric charge. Static is extra charge resting on a surface until it can jump as a spark. Socket electricity is charge flowing steadily round a loop of wire.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 2, ch. 5 — Electric Charges and Fields', url: 'https://openstax.org/books/university-physics-volume-2/pages/5-introduction' },
    { title: 'OpenStax University Physics Vol. 2, ch. 9 — Current and Resistance', url: 'https://openstax.org/books/university-physics-volume-2/pages/9-introduction' },
    { title: 'Feynman Lectures on Physics, Vol. I, ch. 1 — Atoms in Motion', url: 'https://www.feynmanlectures.caltech.edu/I_01.html' },
  ],

  mount(lab) {
    const view = lab.canvas({ aspect: 16 / 10, label: 'Interactive electric field with draggable positive and negative charges and a movable test charge' });

    let fieldMode = 'lines'; // 'lines' | 'vectors'
    let charges = [];
    const test = { x: 2.0, y: 0.72, vx: 0, vy: 0, q: 1.0, moving: false, status: 'Ready (drag or release)', trail: [] };
    let dragging = null;

    function layout(w, h) {
      const pad = 12;
      const top = 24;
      const s = Math.min((w - 2 * pad) / WORLD_W, (h - pad - top) / WORLD_H);
      const ox = (w - WORLD_W * s) / 2;
      const oy = top + (h - pad - top - WORLD_H * s) / 2;
      return { s, ox, oy, bw: WORLD_W * s, bh: WORLD_H * s };
    }

    function toScreen(wx, wy, L) {
      return { x: L.ox + wx * L.s, y: L.oy + (WORLD_H - wy) * L.s };
    }

    function toWorld(sx, sy, L) {
      return {
        x: clamp((sx - L.ox) / L.s, 0.14, WORLD_W - 0.14),
        y: clamp(WORLD_H - (sy - L.oy) / L.s, 0.14, WORLD_H - 0.14),
      };
    }

    function setDipole() {
      charges = [
        { x: 1.2, y: 1.25, q: 2.0 },
        { x: 2.8, y: 1.25, q: -2.0 },
      ];
      resetTest(2.0, 1.85);
    }

    function setSameSign() {
      charges = [
        { x: 1.25, y: 1.25, q: 2.0 },
        { x: 2.75, y: 1.25, q: 2.0 },
      ];
      resetTest(2.0, 1.9);
    }

    function resetTest(x = 2.0, y = 1.85) {
      test.x = x;
      test.y = y;
      test.vx = 0;
      test.vy = 0;
      test.moving = false;
      test.status = 'Ready (drag or release)';
      test.trail = [{ x, y }];
    }

    // Electric field in N/C at world position (x, y).
    function fieldAt(x, y, soften = SOFT_R) {
      let ex = 0, ey = 0;
      const s2 = soften * soften;
      for (const ch of charges) {
        const dx = x - ch.x;
        const dy = y - ch.y;
        const r2 = dx * dx + dy * dy + s2;
        const r = Math.sqrt(r2);
        const eMag = (K_COULOMB * ch.q * 1e-6) / r2;
        ex += eMag * (dx / r);
        ey += eMag * (dy / r);
      }
      return { ex, ey };
    }

    function formatField(e) {
      if (!Number.isFinite(e)) return '—';
      if (e >= 1e6) return fmt(e / 1e6, 2, 'MN/C');
      if (e >= 1e3) return fmt(e / 1e3, 1, 'kN/C');
      return fmt(e, 0, 'N/C');
    }

    function formatForce(f) {
      if (!Number.isFinite(f)) return '—';
      if (f >= 1) return fmt(f, 2, 'N');
      if (f >= 1e-3) return fmt(f * 1e3, 1, 'mN');
      return fmt(f * 1e6, 1, 'µN');
    }

    function stepTest(dt) {
      if (!test.moving || dragging === 'test') return;
      const sub = 8;
      const h = dt / sub;
      for (let k = 0; k < sub; k++) {
        const { ex, ey } = fieldAt(test.x, test.y, SOFT_R);
        const fx = test.q * 1e-6 * ex;
        const fy = test.q * 1e-6 * ey;
        const ax = fx / TEST_MASS;
        const ay = fy / TEST_MASS;
        test.vx = clamp(test.vx + ax * h, -6, 6);
        test.vy = clamp(test.vy + ay * h, -6, 6);
        test.x += test.vx * h;
        test.y += test.vy * h;

        // Check capture by opposite-sign source charge
        for (const ch of charges) {
          const dist = Math.hypot(test.x - ch.x, test.y - ch.y);
          if (dist < CAPTURE_R) {
            if (ch.q * test.q < 0) {
              test.moving = false;
              test.vx = 0; test.vy = 0;
              test.status = ch.q > 0 ? 'Captured by + charge' : 'Captured by − charge';
              return;
            }
            // Push gently outside same-sign charge
            const nx = (test.x - ch.x) / Math.max(dist, 1e-4);
            const ny = (test.y - ch.y) / Math.max(dist, 1e-4);
            test.x = ch.x + nx * CAPTURE_R;
            test.y = ch.y + ny * CAPTURE_R;
          }
        }
        // Arena walls
        if (test.x < 0.1 || test.x > WORLD_W - 0.1 || test.y < 0.1 || test.y > WORLD_H - 0.1) {
          test.x = clamp(test.x, 0.1, WORLD_W - 0.1);
          test.y = clamp(test.y, 0.1, WORLD_H - 0.1);
          test.moving = false;
          test.vx = 0; test.vy = 0;
          test.status = 'Reached boundary';
          return;
        }
      }
      const last = test.trail[test.trail.length - 1];
      if (!last || Math.hypot(test.x - last.x, test.y - last.y) > 0.03) {
        test.trail.push({ x: test.x, y: test.y });
        if (test.trail.length > 160) test.trail.shift();
      }
      const speed = Math.hypot(test.vx, test.vy);
      test.status = `Moving (${fmt(speed, 2, 'm/s')})`;
    }

    function traceLine(sx, sy, dir) {
      const pts = [{ x: sx, y: sy }];
      let x = sx, y = sy;
      const ds = 0.045;
      for (let i = 0; i < 140; i++) {
        const f1 = fieldAt(x, y, 0.04);
        const m1 = Math.hypot(f1.ex, f1.ey);
        if (m1 < 1) break;
        const ux1 = (f1.ex / m1) * dir, uy1 = (f1.ey / m1) * dir;
        const mx = x + ux1 * ds * 0.5, my = y + uy1 * ds * 0.5;
        const f2 = fieldAt(mx, my, 0.04);
        const m2 = Math.hypot(f2.ex, f2.ey);
        if (m2 < 1) break;
        x += (f2.ex / m2) * dir * ds;
        y += (f2.ey / m2) * dir * ds;
        if (x < -0.05 || x > WORLD_W + 0.05 || y < -0.05 || y > WORLD_H + 0.05) {
          pts.push({ x: clamp(x, 0, WORLD_W), y: clamp(y, 0, WORLD_H) });
          break;
        }
        pts.push({ x, y });
        let hit = false;
        for (const ch of charges) {
          if (Math.hypot(x - ch.x, y - ch.y) < 0.11) { hit = true; break; }
        }
        if (hit) break;
      }
      return pts;
    }

    function drawFieldLines(ctx, L, c) {
      const seedsPerCharge = 12;
      const lines = [];
      const hasPos = charges.some((ch) => ch.q > 0);
      const hasNeg = charges.some((ch) => ch.q < 0);

      for (const ch of charges) {
        if (ch.q > 0) {
          for (let i = 0; i < seedsPerCharge; i++) {
            const a = (i / seedsPerCharge) * TAU + 0.13;
            lines.push({ pts: traceLine(ch.x + Math.cos(a) * 0.13, ch.y + Math.sin(a) * 0.13, 1), dir: 1 });
          }
        } else if (!hasPos || charges.filter((z) => z.q < 0).length > charges.filter((z) => z.q > 0).length) {
          for (let i = 0; i < seedsPerCharge; i++) {
            const a = (i / seedsPerCharge) * TAU + 0.13;
            lines.push({ pts: traceLine(ch.x + Math.cos(a) * 0.13, ch.y + Math.sin(a) * 0.13, -1), dir: -1 });
          }
        }
      }
      if (hasPos && hasNeg) {
        // Also ensure negative charges not reached by all lines look balanced if charges are far apart
        for (const ch of charges) {
          if (ch.q < 0 && charges.filter((z) => z.q < 0).length <= charges.filter((z) => z.q > 0).length) {
            for (let i = 0; i < 6; i++) {
              const a = (i / 6) * TAU + 0.26;
              const pts = traceLine(ch.x + Math.cos(a) * 0.13, ch.y + Math.sin(a) * 0.13, -1);
              // Keep lines that escape to the boundary (not already drawn from a + charge)
              const end = pts[pts.length - 1];
              const hitPos = charges.some((p) => p.q > 0 && Math.hypot(end.x - p.x, end.y - p.y) < 0.16);
              if (!hitPos) lines.push({ pts, dir: -1 });
            }
          }
        }
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(L.ox, L.oy, L.bw, L.bh);
      ctx.clip();
      ctx.strokeStyle = c.muted;
      ctx.fillStyle = c.muted;
      ctx.lineWidth = 1.25;
      ctx.globalAlpha = c.dark ? 0.65 : 0.55;

      for (const line of lines) {
        if (line.pts.length < 2) continue;
        ctx.beginPath();
        line.pts.forEach((p, idx) => {
          const s = toScreen(p.x, p.y, L);
          if (idx === 0) ctx.moveTo(s.x, s.y);
          else ctx.lineTo(s.x, s.y);
        });
        ctx.stroke();

        // Small directional chevron near midpoint
        const midIdx = Math.floor(line.pts.length * 0.45);
        if (midIdx > 1 && midIdx < line.pts.length - 1) {
          const pA = toScreen(line.pts[midIdx - 1].x, line.pts[midIdx - 1].y, L);
          const pB = toScreen(line.pts[midIdx + 1].x, line.pts[midIdx + 1].y, L);
          const ang = Math.atan2(pB.y - pA.y, pB.x - pA.x) + (line.dir < 0 ? Math.PI : 0);
          const cx = (pA.x + pB.x) / 2, cy = (pA.y + pB.y) / 2;
          const sz = 5;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * sz, cy + Math.sin(ang) * sz);
          ctx.lineTo(cx - Math.cos(ang - 0.55) * sz, cy - Math.sin(ang - 0.55) * sz);
          ctx.lineTo(cx - Math.cos(ang + 0.55) * sz, cy - Math.sin(ang + 0.55) * sz);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }

    function drawVectorGrid(ctx, L, c) {
      const cols = view.w < 420 ? 11 : 16;
      const rows = view.w < 420 ? 7 : 10;
      const dx = WORLD_W / (cols + 1);
      const dy = WORLD_H / (rows + 1);
      const maxLen = Math.min(dx, dy) * L.s * 0.72;

      for (let ix = 1; ix <= cols; ix++) {
        for (let iy = 1; iy <= rows; iy++) {
          const wx = ix * dx, wy = iy * dy;
          if (charges.some((ch) => Math.hypot(wx - ch.x, wy - ch.y) < 0.2)) continue;
          const { ex, ey } = fieldAt(wx, wy, 0.08);
          const mag = Math.hypot(ex, ey);
          if (mag < 10) continue;
          const strength = clamp(Math.log10(mag / 200) / 3.5, 0.15, 1);
          const len = maxLen * (0.35 + 0.65 * strength);
          const p = toScreen(wx, wy, L);
          const ux = ex / mag, uy = -ey / mag; // canvas y points down
          ctx.save();
          ctx.globalAlpha = 0.25 + 0.65 * strength;
          arrow(ctx, p.x - ux * len * 0.45, p.y - uy * len * 0.45, p.x + ux * len * 0.55, p.y + uy * len * 0.55, {
            color: c.ink, width: 1.4, head: 5.5,
          });
          ctx.restore();
        }
      }
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const L = layout(w, h);

      // Frame
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(L.ox + 0.5, L.oy + 0.5, L.bw, L.bh);

      const header = w < 400 ? `${charges.length} charges · drag to move` : `${charges.length} source charges · drag any charge or the test charge`;
      label(ctx, header, L.ox, L.oy - 7, { color: c.muted, size: 11 });

      // Scale bar (1 m) at bottom-right inside box
      const barPx = 1.0 * L.s;
      const bx = L.ox + L.bw - 12 - barPx, by = L.oy + L.bh - 12;
      ctx.strokeStyle = c.muted;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bx, by - 3); ctx.lineTo(bx, by); ctx.lineTo(bx + barPx, by); ctx.lineTo(bx + barPx, by - 3);
      ctx.stroke();
      label(ctx, '1.0 m', bx + barPx / 2, by - 5, { color: c.muted, size: 11, align: 'center', font: 'mono' });

      // Field
      if (fieldMode === 'lines') drawFieldLines(ctx, L, c);
      else drawVectorGrid(ctx, L, c);

      // Test charge trail
      if (test.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        test.trail.forEach((pt, idx) => {
          const s = toScreen(pt.x, pt.y, L);
          if (idx === 0) ctx.moveTo(s.x, s.y);
          else ctx.lineTo(s.x, s.y);
        });
        ctx.stroke();
        ctx.restore();
      }

      // Source charges
      const rSrc = Math.max(13, Math.min(18, 0.13 * L.s));
      for (const ch of charges) {
        const p = toScreen(ch.x, ch.y, L);
        ctx.fillStyle = ch.q > 0 ? c.hot : c.cold;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rSrc, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = c.panel;
        ctx.lineWidth = 2;
        ctx.stroke();
        label(ctx, ch.q > 0 ? '+' : '−', p.x, p.y + 1, { color: c.panel, size: 16, align: 'center', baseline: 'middle', weight: 700 });
        // Crisp backdrop behind charge value so field lines don't cross through text
        const qText = `${ch.q > 0 ? '+' : '−'}${Math.abs(ch.q)} µC`;
        const ly = p.y + rSrc + 12;
        ctx.fillStyle = c.panel;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(p.x - 22, ly - 9, 44, 13);
        ctx.globalAlpha = 1;
        label(ctx, qText, p.x, ly, { color: c.muted, size: 11, align: 'center', font: 'mono' });
      }

      // Test charge + force vector
      const tp = toScreen(test.x, test.y, L);
      const { ex, ey } = fieldAt(test.x, test.y, SOFT_R);
      const eMag = Math.hypot(ex, ey);
      const fx = test.q * 1e-6 * ex;
      const fy = test.q * 1e-6 * ey;
      const fMag = Math.hypot(fx, fy);

      if (fMag > 1e-7) {
        const len = clamp(24 + 26 * Math.log10(fMag / 0.002 + 1), 22, Math.min(90, L.bw * 0.25));
        const ux = fx / fMag, uy = -fy / fMag;
        arrow(ctx, tp.x, tp.y, tp.x + ux * len, tp.y + uy * len, { color: c.good, width: 2.5, head: 9 });
        label(ctx, 'force', tp.x + ux * (len + 16), tp.y + uy * (len + 12), { color: c.good, size: 11, align: 'center', baseline: 'middle', weight: 700 });
      }

      const rTest = 11;
      ctx.fillStyle = c.panel;
      ctx.beginPath();
      ctx.arc(tp.x, tp.y, rTest, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      const signTxt = test.q > 0 ? '+' : test.q < 0 ? '−' : '0';
      label(ctx, signTxt, tp.x, tp.y + 0.5, { color: c.accent, size: 13, align: 'center', baseline: 'middle', weight: 700 });
      label(ctx, 'test', tp.x, tp.y - rTest - 5, { color: c.accent, size: 11, align: 'center', weight: 600 });

      // Readouts
      out.set('force', formatForce(fMag));
      out.set('field', formatField(eMag));
      out.set('status', test.status);
    }

    // Controls
    lab.choice({
      label: 'Field display',
      options: [
        { value: 'lines', label: 'Field lines' },
        { value: 'vectors', label: 'Arrow grid' },
      ],
      value: fieldMode,
      onChange: (v) => { fieldMode = v; draw(); },
    });

    const testQ = lab.slider({
      label: 'Test charge', min: -3, max: 3, step: 0.5, value: 1.0, unit: 'µC', digits: 1,
      hint: 'Flip the sign to see the force reverse while the field stays fixed.',
      onInput: (v) => { test.q = v; draw(); },
    });

    lab.buttons([
      {
        label: 'Add +',
        onClick: () => {
          if (charges.length >= MAX_CHARGES) return;
          const idx = charges.length;
          charges.push({ x: clamp(0.9 + (idx * 0.55) % 2.4, 0.5, WORLD_W - 0.5), y: clamp(0.75 + ((idx * 0.6) % 1.2), 0.5, WORLD_H - 0.5), q: 2.0 });
          draw();
        },
      },
      {
        label: 'Add −',
        onClick: () => {
          if (charges.length >= MAX_CHARGES) return;
          const idx = charges.length;
          charges.push({ x: clamp(3.1 - (idx * 0.55) % 2.4, 0.5, WORLD_W - 0.5), y: clamp(1.75 - ((idx * 0.6) % 1.2), 0.5, WORLD_H - 0.5), q: -2.0 });
          draw();
        },
      },
      {
        label: 'Remove',
        onClick: () => {
          if (charges.length > 1) charges.pop();
          draw();
        },
      },
    ]);

    lab.buttons([
      {
        label: 'Release test', kind: 'primary',
        onClick: () => {
          if (test.moving) {
            test.moving = false;
            test.vx = 0; test.vy = 0;
            test.status = 'Paused (drag or release)';
          } else {
            if (test.status.startsWith('Captured') || test.status.startsWith('Reached')) {
              resetTest(2.0, 1.85);
            }
            test.moving = true;
            test.trail = [{ x: test.x, y: test.y }];
          }
          draw();
        },
      },
      { label: 'Same sign', onClick: () => { setSameSign(); draw(); } },
      { label: 'Reset', onClick: () => { testQ.set(1.0); setDipole(); draw(); } },
    ]);

    const out = lab.readouts([
      { key: 'force', label: 'Force on test charge' },
      { key: 'field', label: 'Field strength at test' },
      { key: 'status', label: 'Test charge' },
    ]);

    lab.caption('Red circles are positive (+2 µC) and blue are negative (−2 µC). Drag any charge, or release the ringed test charge to follow the green force arrow.');

    lab.drag(view, {
      hit(sx, sy) {
        const L = layout(view.w, view.h);
        const tp = toScreen(test.x, test.y, L);
        if (Math.hypot(sx - tp.x, sy - tp.y) <= 24) return 'test';
        let best = null, bestD = 26;
        charges.forEach((ch, idx) => {
          const p = toScreen(ch.x, ch.y, L);
          const d = Math.hypot(sx - p.x, sy - p.y);
          if (d < bestD) { bestD = d; best = idx; }
        });
        return best;
      },
      move(item, sx, sy) {
        dragging = item;
        const L = layout(view.w, view.h);
        const wpt = toWorld(sx, sy, L);
        if (item === 'test') {
          test.x = wpt.x;
          test.y = wpt.y;
          test.vx = 0; test.vy = 0;
          test.moving = false;
          test.status = 'Ready (drag or release)';
          test.trail = [{ x: test.x, y: test.y }];
        } else if (charges[item]) {
          charges[item].x = wpt.x;
          charges[item].y = wpt.y;
        }
        draw();
      },
      end() { dragging = null; },
      keys: () => {
        const L = layout(view.w, view.h);
        const tp = toScreen(test.x, test.y, L);
        const list = [{ item: 'test', x: tp.x, y: tp.y, label: 'Test charge' }];
        charges.forEach((ch, idx) => {
          const p = toScreen(ch.x, ch.y, L);
          list.push({ item: idx, x: p.x, y: p.y, label: `${ch.q > 0 ? 'Positive' : 'Negative'} charge ${idx + 1}` });
        });
        return list;
      },
    });

    setDipole();
    view.onResize = () => draw();
    lab.loop((dt) => {
      stepTest(dt);
      draw();
    });
  },
};
