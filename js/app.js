// Router and page rendering. Every page has its own address under the site root (js/nav.js):
//   ./            home            ./physics/ | ./chemistry/ | ./biology/ | ./earth/   field pages
//   ./questions/  everyday questions        ./questions/<slug>/  one question, explained on a 3D model
//   ./about/      how it was made           ./sources/  every reference in one list
//   ./<topic-id>/ a topic page with its lab
// Old links of the form #/<route> are moved to the new address on load.
import { FIELDS, TOPICS, START_PATH, SEA_PATH, isBasic, topicById, topicsIn, groupsIn, indexInField } from './topics.js';
import { QUESTIONS } from './questions.js';
import { createLab } from './kit.js';
import { mountConceptMap } from './graph.js';
import { ROOT, href, currentRoute, go } from './nav.js';
import { renderPredict, renderQuiz, dueTopics } from './learn.js';

const main = document.getElementById('main');
// The page may move to another address without reloading; pin the icon to its absolute address first.
document.querySelectorAll('link[rel~="icon"]').forEach((l) => l.setAttribute('href', l.href));
const SEEN_KEY = 'around-us:seen';
const THEME_KEY = 'around-us:theme';

let teardown = [];
const cleanup = () => { teardown.forEach((fn) => { try { fn(); } catch (err) { console.error(err); } }); teardown = []; };

// ---------- small utilities ----------

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pad = (n) => String(n).padStart(2, '0');

function seen() {
  try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch { return new Set(); }
}
function markSeen(id) {
  const s = seen();
  if (s.has(id)) return;
  s.add(id);
  try { localStorage.setItem(SEEN_KEY, JSON.stringify([...s])); } catch { /* private mode */ }
}

// The 3D engine is about 300 kB of compressed code, so it loads only on pages that show a scene.
const engine = () => import('./sim/engine.js');
const questionBySlug = (slug) => QUESTIONS.find((x) => x.slug === slug);
const questionsOf = (sim) => QUESTIONS.filter((x) => x.sim === sim);
const questionCard = (x) => `<li data-field="${x.field}"><a href="${href(`questions/${x.slug}`)}">${esc(x.q)}</a></li>`;

/** Mount a simulation into .lab; shows a plain message when 3D is not available on this device. */
async function startSim({ stage, controls, field, sim, still, options }) {
  const lab = createLab({ stage, controls, field });
  teardown.push(() => lab.dispose());
  try {
    const [{ mountSim }, spec] = await Promise.all([engine(), typeof sim === 'string' ? import(`./sims/${sim}.js`).then((m) => m.default) : sim]);
    if (!still()) return null;
    stage.querySelector('.lab-loading')?.remove();
    const view = await mountSim(lab, spec, options);
    return view && still() ? { lab, view } : null;
  } catch (err) {
    console.error(err);
    if (still()) stage.innerHTML = '<p class="lab-error">This 3D model could not start. It needs a browser with WebGPU or WebGL 2; the explanation below works without it.</p>';
    return null;
  }
}

/** One Pause button for every moving scene; readers who ask for reduced motion start paused. */
function pauseButton(lab, after) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn lab-pause';
  const sync = () => {
    btn.textContent = lab.paused ? '▶ Play animation' : '❚❚ Pause animation';
    btn.setAttribute('aria-pressed', String(lab.paused));
  };
  btn.addEventListener('click', () => { lab.setPaused(!lab.paused); sync(); });
  sync();
  after.after(btn);
}

const chip = (id) => {
  const t = topicById(id);
  return t ? `<a class="chip" data-field="${t.field}" href="${href(t.id)}">${esc(t.title)}</a>` : '';
};

function setTitle(text) {
  document.title = text ? `${text} — Around Us` : 'Around Us — the science behind everything you see';
}

function setNav(field, route) {
  document.querySelectorAll('.nav a').forEach((a) => {
    const target = decodeURIComponent(new URL(a.href).pathname.slice(ROOT.length).replace(/\/$/, ''));
    const on = target === route || (field && a.dataset.field === field) || (target === 'questions' && route.startsWith('questions/'));
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

// ---------- pages ----------

function renderHome() {
  setTitle('');
  const s = seen();
  const total = TOPICS.length;
  const done = TOPICS.filter((t) => s.has(t.id)).length;
  const wide = window.matchMedia('(min-width: 640px)').matches; // on phones the long lists start folded
  const badge = (t) => (isBasic(t.id) ? '<span class="badge">Basics</span>' : '');
  const fieldCol = (key) => {
    const f = FIELDS[key];
    const items = groupsIn(key).map((g) => `<details class="toc-group"${wide ? ' open' : ''}><summary>${esc(g.title)}<small>${g.topics.length}</small></summary><ol class="toc">${g.topics.map((t) => `
      <li><a href="${href(t.id)}">
        <span class="t">${esc(t.title)}</span>${badge(t)}${s.has(t.id) ? '<span class="seen" title="Explored">✓</span>' : ''}
      </a></li>`).join('')}</ol></details>`).join('');
    return `<section class="field-col" data-field="${key}" aria-labelledby="col-${key}">
      <h3 id="col-${key}"><a href="${href(key)}">${f.name}</a></h3>
      <p>${esc(f.blurb)}</p>
      ${items}
    </section>`;
  };
  const basics = START_PATH.map((id, i) => {
    const t = topicById(id);
    return `<li data-field="${t.field}"><a href="${href(t.id)}">
      <span class="step">${i + 1}</span>
      <span class="t">${esc(t.title)}${s.has(t.id) ? ' <span class="seen" title="Explored">✓</span>' : ''}</span>
      <span class="s">${esc(t.short)}</span>
    </a></li>`;
  }).join('');
  const sea = SEA_PATH.map((id, i) => {
    const t = topicById(id);
    return `<li data-field="${t.field}"><a href="${href(t.id)}">
      <span class="step">${i + 1}</span>
      <span class="t">${esc(t.title)}${s.has(t.id) ? ' <span class="seen" title="Explored">✓</span>' : ''}</span>
    </a></li>`;
  }).join('');
  const due = dueTopics().filter((d) => topicById(d.id)).slice(0, 3);
  const review = due.length ? `
      <section class="section review" aria-labelledby="review-title">
        <div class="section-head">
          <h2 id="review-title">Time for a quick review</h2>
          <p>Answering a few questions again, days later, is one of the best ways to remember. Each takes about a minute.</p>
        </div>
        <ul class="review-list">${due.map((d) => {
          const t = topicById(d.id);
          return `<li data-field="${t.field}"><a href="${href(t.id)}#check"><strong>${esc(t.title)}</strong><small>Last time: ${d.score} of ${d.total}</small></a></li>`;
        }).join('')}</ul>
      </section>` : '';
  // A different handful of questions every day, the same for everyone that day.
  const day = Math.floor(Date.now() / 864e5);
  const picks = QUESTIONS.length ? Array.from({ length: Math.min(8, QUESTIONS.length) }, (_, i) => QUESTIONS[(day * 7 + i * 29) % QUESTIONS.length]) : [];
  const questions = [...new Set(picks)].map(questionCard).join('');
  main.innerHTML = `
    <div class="page">
      <section class="intro">
        <div>
          <p class="kicker">A field guide to the world around you</p>
          <h1>The science of <em>everything</em> around you</h1>
        </div>
        <div>
          <p class="lede">Why do ships float? Why is the sky blue? ${total} big ideas explain most of what you see every day. Watch each one happen on a 3D model, then take it apart yourself.</p>
          <div class="intro-actions">
            <a class="btn btn-primary" href="${href('questions')}">Pick a question</a>
            <a class="btn" href="${href(START_PATH[0])}">Start with the basics</a>
          </div>
        </div>
      </section>
      <section class="world" aria-label="A small world full of questions">
        <div class="world-stage"><p class="lab-loading">Building a small world…</p></div>
        <p class="world-note">Turn the island and choose a sign: each one opens a question about what you see there.</p>
      </section>

      <section class="section" aria-labelledby="q-title">
        <div class="section-head">
          <h2 id="q-title">Today’s questions</h2>
          <p>Each one plays a short 3D explanation: the scene moves, notes pop up where something happens, and at the end the model is yours to try.</p>
        </div>
        <ul class="q-cards">${questions}</ul>
        <p style="margin-top:20px"><a class="btn" href="${href('questions')}">All ${QUESTIONS.length} questions</a></p>
      </section>

      <section class="section" aria-labelledby="basics-title">
        <div class="section-head">
          <h2 id="basics-title">Start here: the basics</h2>
          <p>${START_PATH.length} foundation ideas, in an order where each one needs only the ones before it. Everything else on the site builds on these.</p>
        </div>
        <ol class="basics">${basics}</ol>
      </section>
${review}
      <section class="section" aria-labelledby="sea-title">
        <div class="section-head">
          <h2 id="sea-title">Science at sea</h2>
          <p>Why ships float, how they are loaded, driven, stopped and moored, what drives tides, waves and fog, and how a ship finds its way: ${SEA_PATH.length} ideas for anyone who works on or loves the sea.</p>
        </div>
        <ol class="sea-path">${sea}</ol>
      </section>

      <section class="section" aria-labelledby="contents-title">
        <div class="section-head">
          <h2 id="contents-title">All ${total} ideas</h2>
          <p class="progress-line">By subject. Learning for school? <a href="${href('textbooks')}">Find your textbook chapter</a>${done ? ` · ${done} explored on this device` : ''}.</p>
        </div>
        <div class="contents">${Object.keys(FIELDS).map(fieldCol).join('')}</div>
      </section>

      <section class="section" aria-labelledby="map-title">
        <div class="section-head">
          <h2 id="map-title">How the ideas connect</h2>
          <p>Each dot is an idea; lines join ideas that depend on each other. Hover to trace links; click to open.</p>
        </div>
        <div class="map-wrap" id="concept-map"></div>
        <p class="map-legend">${Object.keys(FIELDS).map((k) => `<span data-field="${k}">${FIELDS[k].name}</span>`).join('')}</p>
      </section>
    </div>`;
  const stop = mountConceptMap(document.getElementById('concept-map'));
  teardown.push(stop);
  const stage = main.querySelector('.world-stage');
  const mine = stage;
  startSim({ stage, controls: document.createElement('div'), sim: '_world', still: () => mine.isConnected, options: { aspect: (w) => (w < 640 ? 0.95 : 2.05), minHeight: 340, maxHeight: 600, spots: false } })
    .then((r) => { if (r) pauseButton(r.lab, stage); });
}

function renderQuestions() {
  setTitle('Questions');
  main.innerHTML = `
    <div class="page">
      <header class="field-hero">
        <p class="kicker">Start from something you have seen</p>
        <h1>Everyday questions</h1>
        <p>${QUESTIONS.length} questions, each answered on a 3D model that moves while notes explain what is happening.</p>
      </header>
      <section class="section">
        <div class="q-tools">
          <input id="q-filter" type="search" placeholder="Filter: ship, sleep, ice, phone…" aria-label="Filter questions" autocomplete="off">
          <div class="seg" role="radiogroup" aria-label="Field">${[['', 'All'], ...Object.entries(FIELDS).map(([k, f]) => [k, f.name])].map(([k, n]) => `<button type="button" class="seg-btn" role="radio" data-k="${k}" aria-checked="${!k}">${esc(n)}</button>`).join('')}</div>
          <p class="q-count" role="status"></p>
        </div>
        <div class="q-groups"></div>
      </section>
    </div>`;
  const input = main.querySelector('#q-filter');
  const groups = main.querySelector('.q-groups');
  let field = '';
  const paint = () => {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const list = QUESTIONS.filter((x) => (!field || x.field === field)
      && words.every((w) => `${x.q} ${x.path.map((id) => `${topicById(id).title} ${topicById(id).keywords}`).join(' ')}`.toLowerCase().includes(w)));
    main.querySelector('.q-count').textContent = `${list.length} question${list.length === 1 ? '' : 's'}`;
    groups.innerHTML = Object.entries(FIELDS).map(([k, f]) => {
      const mine = list.filter((x) => x.field === k);
      return mine.length ? `<section class="q-group" data-field="${k}"><h2><a href="${href(k)}">${f.name}</a></h2><ul class="q-cards">${mine.map(questionCard).join('')}</ul></section>` : '';
    }).join('') || '<p>No question matches. Try a shorter word.</p>';
  };
  input.addEventListener('input', paint);
  main.querySelector('.q-tools .seg').addEventListener('click', (e) => {
    const b = e.target.closest('.seg-btn');
    if (!b) return;
    field = b.dataset.k;
    main.querySelectorAll('.q-tools .seg-btn').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    paint();
  });
  paint();
}

/** Sources with authors and year when known: “Title — Authors (2015)”. */
const sourceItem = (s) => `<li><a href="${esc(s.url)}">${esc(s.title)}</a>${s.by || s.year ? ` <span class="by">— ${esc([s.by, s.year && `(${s.year})`].filter(Boolean).join(' '))}</span>` : ''}</li>`;

async function renderQuestion(item) {
  setTitle(item.q);
  const route = `questions/${item.slug}`;
  const sim = topicById(item.sim);
  const same = QUESTIONS.filter((x) => x !== item && (x.sim === item.sim || x.path[0] === item.path[0]));
  const near = QUESTIONS.filter((x) => x !== item && !same.includes(x) && item.path.includes(x.sim));
  const more = [...same, ...near].slice(0, 6);
  const next = QUESTIONS[(QUESTIONS.indexOf(item) + 1) % QUESTIONS.length];
  main.innerHTML = `
    <article class="page" data-field="${item.field}">
      <header class="question-head">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="${href()}">Home</a><span aria-hidden="true">/</span><a href="${href('questions')}">Questions</a><span aria-hidden="true">/</span><a href="${href(item.field)}">${FIELDS[item.field].name}</a></nav>
        <h1>${esc(item.q)}</h1>
      </header>
      <section class="lab story" aria-label="Animated explanation">
        <div class="lab-stage"><p class="lab-loading">Setting up the 3D model…</p></div>
        <div class="lab-side"><div class="story-panel"></div><div class="lab-controls" hidden></div></div>
      </section>
      <div class="answer"></div>
      ${more.length ? `<section class="watch"><h2>More questions near this one</h2><ul class="q-cards">${more.map(questionCard).join('')}</ul></section>` : ''}
      <footer class="connections">
        <div><h3>Where this comes from</h3><ul class="sources"></ul></div>
        <div><h3>The model</h3><p style="font:15px/1.5 var(--font-ui);margin:0">This is the lab from <a href="${href(sim.id)}">${esc(sim.title)}</a>. Its page says how the model works and what it leaves out.</p></div>
        <nav class="pager" aria-label="Next question"><a class="next" href="${href(`questions/${next.slug}`)}"><small>Next question →</small><strong>${esc(next.q)}</strong></a></nav>
      </footer>
    </article>`;
  const root = main.querySelector('.story');
  const stage = root.querySelector('.lab-stage'), controls = root.querySelector('.lab-controls');
  const still = () => currentRoute() === route && root.isConnected;
  let story;
  try {
    story = (await import(`./stories/${item.sim}.js`)).default.find((x) => x.slug === item.slug);
  } catch (err) { console.error(err); }
  if (!still()) return;
  if (!story) { stage.innerHTML = '<p class="lab-error">This explanation could not be loaded. Please reload the page.</p>'; return; }
  main.querySelector('.answer').innerHTML = `
    <section><h2>The short answer</h2><p class="short">${story.answer}</p></section>
    <section><h2>Follow the trail</h2><ol class="trail">${item.path.map((id) => { const t = topicById(id); return `<li data-field="${t.field}"><a href="${href(id)}"><strong>${esc(t.title)}</strong><small>${esc(t.short)}</small></a></li>`; }).join('')}</ol></section>`;
  main.querySelector('.sources').innerHTML = story.sources.map(sourceItem).join('');
  const r = await startSim({ stage, controls, field: sim.field, sim: item.sim, still, options: { spots: false, aspect: 16 / 10, minHeight: 380, maxHeight: 640, view: story.steps[0].view || 'home' } });
  if (!r) return;
  const tip = document.createElement('p');
  tip.className = 'lab-title';
  tip.textContent = 'Your turn';
  controls.prepend(tip);
  pauseButton(r.lab, tip);
  const { playStory } = await import('./sim/story.js');
  if (still()) window.__STORY__ = playStory({ view: r.view, host: root.querySelector('.story-panel'), controls, story, lab: r.lab, root });
}

async function renderSources() {
  setTitle('Sources');
  main.innerHTML = '<div class="page"><header class="field-hero"><p class="kicker">Read the originals</p><h1>Sources</h1><p>Every reference behind the ideas and the questions. Wherever possible they are open access: anyone can read them free of charge.</p></header><section class="section src-list"><p>Loading…</p></section></div>';
  const { SOURCES } = await import('./sources.js');
  if (currentRoute() !== 'sources') return;
  const total = new Set(Object.values(SOURCES).flat().map((s) => s.url)).size;
  main.querySelector('.src-list').innerHTML = `<p class="q-count">${total} references</p>${Object.entries(FIELDS).map(([k, f]) => `<section class="q-group" data-field="${k}"><h2>${f.name}</h2>${topicsIn(k).filter((t) => SOURCES[t.id]).map((t) => `<details class="deeper" style="margin:0 0 8px"><summary><span style="font-size:17px">${esc(t.title)}</span><small>${SOURCES[t.id].length}</small></summary><div class="deeper-body"><ul class="sources">${SOURCES[t.id].map(sourceItem).join('')}</ul></div></details>`).join('')}</section>`).join('')}`;
}

/** From a chapter of a school book to the models that show it. */
async function renderTextbooks() {
  setTitle('Textbooks');
  const { TEXTBOOKS } = await import('./textbooks.js');
  if (currentRoute() !== 'textbooks') return;
  main.innerHTML = `
    <div class="page">
      <header class="field-hero">
        <p class="kicker">Learning for school?</p>
        <h1>Find your chapter</h1>
        <p>Pick your book and open the chapter you are working on: each one leads to the 3D models that show it. The books are the free OpenStax textbooks and the official science programmes of Türkiye.</p>
      </header>
      <section class="section books">
        <div class="q-tools"><input id="b-filter" type="search" placeholder="Filter: Newton, acids, hücre, fizik 11…" aria-label="Filter chapters" autocomplete="off"><p class="q-count" role="status"></p></div>
        <div class="b-list"></div>
      </section>
    </div>`;
  const input = main.querySelector('#b-filter'), list = main.querySelector('.b-list');
  const plain = (x) => x.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  const paint = () => {
    const words = plain(input.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;
    list.innerHTML = TEXTBOOKS.map((b, i) => {
      const units = b.units.filter(([unit, ideas]) => words.every((w) => plain(`${b.title} ${b.by} ${unit} ${ideas.split(' ').map((id) => topicById(id).title).join(' ')}`).includes(w)));
      count += units.length;
      return units.length ? `<details class="deeper book" ${words.length || i === 0 ? 'open' : ''}><summary><span lang="${b.lang || 'en'}">${esc(b.title)}</span><small>${esc(b.by)} · <span lang="${b.lang || 'en'}">${esc(b.level)}</span></small></summary>
        <div class="deeper-body"><ol class="units">${units.map(([unit, ideas]) => `<li><strong lang="${b.lang || 'en'}">${esc(unit)}</strong><span class="chain">${ideas.split(' ').map((id) => { const t = topicById(id); return `<a class="chip" data-field="${t.field}" href="${href(id)}">${esc(t.title)}</a>`; }).join('')}</span></li>`).join('')}</ol>
        <p class="by"><a href="${esc(b.url)}">Open the book or programme</a> · <span lang="${b.lang || 'en'}">${esc(b.free)}</span></p></div></details>` : '';
    }).join('') || '<p>No chapter matches. Try a shorter word.</p>';
    main.querySelector('.q-count').textContent = `${count} chapter${count === 1 ? '' : 's'}`;
  };
  input.addEventListener('input', paint);
  paint();
}

function renderField(key) {
  const f = FIELDS[key];
  setTitle(f.name);
  const items = groupsIn(key).map((g) => `<h2>${esc(g.title)}</h2><ol class="field-list">${g.topics.map((t) => `
    <li><a href="${href(t.id)}"><span class="num">${pad(topicsIn(key).indexOf(t) + 1)}</span><span class="t">${esc(t.title)}${isBasic(t.id) ? ' <span class="badge">Basics</span>' : ''}</span><span class="s">${esc(t.short)}</span></a></li>`).join('')}</ol>`).join('');
  main.innerHTML = `
    <div class="page" data-field="${key}">
      <header class="field-hero">
        <p class="kicker">${topicsIn(key).length} ideas, each with a 3D lab</p>
        <h1>${f.name}</h1>
        <p>${esc(f.blurb)}</p>
      </header>
      <div class="field-groups">${items}</div>
    </div>`;
}

function renderAbout() {
  setTitle('About');
  main.innerHTML = `
    <div class="page">
      <article class="prose">
        <p class="kicker">About this guide</p>
        <h1>How the topics were chosen</h1>
        <p>The list is not a syllabus. Its core is a small set of ideas that, together, explain most of what an ordinary day puts in front of you: why things fall, float, cool, burn, rust, glow, grow, get sick and get better. To pick them, the major attempts to name science’s core ideas were read side by side and the ideas they agree on were kept. In a second round the guide was compared with school books, chapter by chapter, and the ideas that were still missing were added.</p>
        <h2>Sources compared</h2>
        <ul>
          <li><a href="https://www.interacademies.org/sites/default/files/publication/principles-and-big-ideas-of-science-education.pdf">Principles and Big Ideas of Science Education</a> (Wynne Harlen et al., 2010) — ten “ideas of science” that every school leaver should reach, from “all material is made of very small particles” to “the diversity of organisms is the result of evolution”.</li>
          <li><a href="https://www.nextgenscience.org/">Next Generation Science Standards</a> and the National Research Council’s <a href="https://nap.nationalacademies.org/catalog/13165/a-framework-for-k-12-science-education-practices-crosscutting-concepts">Framework for K-12 Science Education</a> (2012) — disciplinary core ideas such as Matter and its interactions, Energy, Waves, Heredity and Biological evolution, plus crosscutting concepts like scale, systems and energy flow.</li>
          <li>Peter Atkins, <cite>Galileo’s Finger: The Ten Great Ideas of Science</cite> (Oxford University Press, 2003) — evolution, DNA, energy, entropy, atoms, symmetry, quanta, cosmology, spacetime and arithmetic.</li>
          <li>Richard Feynman, <a href="https://www.feynmanlectures.caltech.edu/I_01.html"><cite>The Feynman Lectures on Physics</cite>, Vol. I, ch. 1</a> — the atomic hypothesis as the single most informative sentence in science.</li>
          <li>College Board course frameworks for <a href="https://apcentral.collegeboard.org/media/pdf/ap-chemistry-course-overview.pdf">AP Chemistry</a> (scale, structure and properties, transformations, energy) and <a href="https://apcentral.collegeboard.org/media/pdf/ap-biology-course-overview.pdf">AP Biology</a> (evolution, energetics, information, systems interactions).</li>
          <li>AAAS Project 2061, <a href="https://www.project2061.org/publications/sfaa/online/intro.htm"><cite>Science for All Americans</cite></a> — the physical setting, the living environment and the human organism.</li>
        </ul>
        <p>The ideas fall into four fields: physics, chemistry, biology, and Earth &amp; space. ${START_PATH.length} of them are marked <strong>Basics</strong>: the foundation everything else builds on, in an order where each needs only the ones before it. A second path, <strong>Science at sea</strong>, follows ${SEA_PATH.length} ideas from floating and stability to waves, currents and navigation.</p>
        <h2>How a question works</h2>
        <p>Each of the ${QUESTIONS.length} questions plays a short explanation on a 3D model. The camera moves to the place that matters, the model changes, and a note appears beside the exact thing it explains. You can pause, go back a step, have the steps read aloud, or open <strong>Try it yourself</strong> and take over the controls. The same short answer is there in writing, with the sources behind it.</p>
        <h2>How a topic page works</h2>
        <p>The pages are written for readers with no science background. Every page opens with one sentence — the big idea — and three points <em>in plain words</em>. Then comes a lab: a small, honest 3D model that keeps what matters and drops the rest. The “i” markers on it say what you are looking at. Below it is a short explanation that starts from things you have seen or felt, places you meet the idea in daily life, and a common misconception. Technical words explain themselves when you hover over or tap them.</p>
        <p>History, formulas and what the lab leaves out sit in a folded <strong>Go deeper</strong> box at the end, for when you want them.</p>
        <h2>Where the facts come from</h2>
        <p>Every question and every idea lists its references, most of them open access: papers on <a href="https://arxiv.org/">arXiv</a> and <a href="https://pmc.ncbi.nlm.nih.gov/">PubMed Central</a>, open journals, the free <a href="https://openstax.org/">OpenStax</a> textbooks and agencies such as NASA and NOAA. They are all together on the <a href="${href('sources')}">sources page</a>.</p>
        <p>The chapter lists of the OpenStax textbooks and of the official science programmes of Türkiye were compared with this guide, so that students find what they are learning: see <a href="${href('textbooks')}">Find your chapter</a>. No text was copied from any book.</p>
        <h2>The 3D models</h2>
        <p>The models compute what they show, with real laws and real constants wherever that is possible; sizes and speeds are changed only so that you can see them, and each page says how. They are drawn with <a href="https://threejs.org/">three.js</a>, on WebGPU where your browser has it and on WebGL otherwise. Drag to turn a model, pinch or hold Ctrl and scroll to zoom. Coastlines come from <a href="https://www.naturalearthdata.com/">Natural Earth</a>.</p>
        <p>Some models are built on measured data: elements from <a href="https://pubchem.ncbi.nlm.nih.gov/periodic-table/">PubChem</a>; earthquakes from the <a href="https://earthquake.usgs.gov/">US Geological Survey</a>; plate edges by <a href="https://doi.org/10.1029/2001GC000252">Peter Bird (2003)</a> in the <a href="https://github.com/fraxen/tectonicplates">digital version</a> by Hugo Ahlenius, Nordpil, under the <a href="https://opendatacommons.org/licenses/by/1-0/">Open Data Commons Attribution License</a>, simplified here; protein sequences from <a href="https://www.uniprot.org/">UniProt</a> under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>; the ozone hole from <a href="https://ozonewatch.gsfc.nasa.gov/">NASA Ozone Watch</a>; ice and air of the past from the <a href="https://doi.org/10.1029/2004PA001071">LR04 stack</a> and Antarctic ice cores.</p>
        <p>The organs and bones are real: they come from the <a href="https://humanatlas.io/3d-reference-library">Human Reference Atlas 3D library</a> (HuBMAP; Kristen Browne, Heidi Schlehlein and others), made from scans of the Visible Human, and from “<a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html">BodyParts3D</a>, © The Database Center for Life Science licensed under CC Attribution 4.0 International”; both under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, simplified and recoloured here. The maps of the Earth, the Moon and Pluto come from <a href="https://www.nasa.gov/">NASA</a> and <a href="https://www.noaa.gov/">NOAA</a>, those of the other planets and the clouds from <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> (CC BY 4.0, made smaller, some recoloured). Wood, stone, bricks, soil and other surfaces are scans from <a href="https://polyhaven.com/">Poly Haven</a> (public domain). Every file is listed with its makers in the <a href="https://github.com/MrHakan/science-around-us/blob/main/docs/credits.md">full credits</a>.</p>
        <h2>Guess first, then check yourself</h2>
        <p>Before each lab you are asked to guess what will happen; at the end of each page are three short questions. Both are there because they work: people remember more when they predict before they experiment, and when they pull an idea back out of memory a few days later instead of rereading it. After a quiz, the page comes back on the home page for a quick review after a day, a week and a month.</p>
        <p>Your answers and the pages you have opened are kept only in your own browser. Nothing is sent anywhere, there are no accounts and no tracking.</p>
        <h2>Using the labs without a mouse</h2>
        <p>Every lab works with a keyboard. Sliders and buttons take the usual keys. Tab to the picture and use the arrow keys to turn it, + and − to zoom, and 0 to return to the first view. Whatever you can drag on the picture also has a slider or a button. Every moving model has a Pause button, and if your device asks for reduced motion, models start paused and explanations wait for you to press the arrow.</p>
        <h2>Corrections</h2>
        <p>Spotted an error? Please <a href="https://github.com/MrHakan/science-around-us/issues">open an issue</a>. The full research notes behind each page live in the repository’s <a href="https://github.com/MrHakan/science-around-us/blob/main/docs/curriculum.md">docs/curriculum.md</a>.</p>
      </article>
    </div>`;
}

async function renderTopic(topic) {
  setTitle(topic.title);
  markSeen(topic.id);
  const list = topicsIn(topic.field);
  const i = list.indexOf(topic);
  const prev = list[i - 1];
  const next = list[i + 1];
  const fieldName = FIELDS[topic.field].name;
  main.innerHTML = `
    <article class="page" data-field="${topic.field}">
      <header class="topic-head">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="${href()}">Home</a><span aria-hidden="true">/</span><a href="${href(topic.field)}">${fieldName}</a><span aria-hidden="true">/</span><span>${pad(indexInField(topic))}</span></nav>
        <p class="kicker">${fieldName} · ${pad(indexInField(topic))} of ${pad(list.length)}${isBasic(topic.id) ? ' · <span class="badge">Basics</span>' : ''}</p>
        <h1>${esc(topic.title)}</h1>
        <p class="big-idea">${esc(topic.short)}</p>
      </header>
      <section class="plain" aria-label="In plain words" hidden></section>
      <section class="predict" aria-labelledby="predict-title" hidden></section>
      <section class="lab" aria-label="Interactive lab">
        <div class="lab-stage"><p class="lab-loading">Setting up the 3D model…</p></div>
        <div class="lab-side">
          <p class="lab-title">Lab</p>
          <div class="lab-controls"></div>
        </div>
      </section>
      <section class="watch" hidden></section>
      <div class="topic-body"><div class="article"></div><aside class="aside"></aside></div>
      <section class="quiz" id="check" aria-label="Check yourself" hidden></section>
      <details class="deeper" hidden><summary><span>Go deeper</span><small>How we found out, the maths, and what the lab leaves out</small></summary><div class="deeper-body"></div></details>
      <footer class="connections">
        <div><h3>Builds on and leads to</h3><div class="chips">${topic.related.map(chip).join('')}</div></div>
        <div><h3>Sources and further reading</h3><ul class="sources"></ul></div>
        <nav class="pager" aria-label="Previous and next topic">
          ${prev ? `<a class="prev" href="${href(prev.id)}"><small>← Previous</small><strong>${esc(prev.title)}</strong></a>` : ''}
          ${next ? `<a class="next" href="${href(next.id)}"><small>Next →</small><strong>${esc(next.title)}</strong></a>` : `<a class="next" href="${href(nextFieldStart(topic.field))}"><small>Next field →</small><strong>${esc(topicById(nextFieldStart(topic.field)).title)}</strong></a>`}
        </nav>
      </footer>
    </article>`;

  const stage = main.querySelector('.lab-stage');
  const controls = main.querySelector('.lab-controls');
  let mod;
  try {
    mod = (await import(`./topics/${topic.id}.js`)).default;
  } catch (err) {
    console.warn(err);
    mod = { sections: [{ title: 'The text is missing', body: '<p>The explanation could not be loaded. Please reload the page; the lab above may still work.</p>' }] };
  }
  if (currentRoute() !== topic.id) return; // reader navigated away while loading

  // Text: the plain-words summary, the basic sections, then everything marked `deeper` folded away.
  if (mod.simple?.length) {
    const plain = main.querySelector('.plain');
    plain.innerHTML = `<h2>In plain words</h2><ul>${mod.simple.map((x) => `<li>${x}</li>`).join('')}</ul>`;
    plain.hidden = false;
  }
  const section = (s) => `<h2>${esc(s.title)}</h2>${s.body}`;
  main.querySelector('.article').innerHTML = mod.sections.filter((s) => !s.deeper).map(section).join('');
  const deeper = mod.sections.filter((s) => s.deeper);
  if (deeper.length || mod.relation) {
    const box = main.querySelector('.deeper');
    box.querySelector('.deeper-body').innerHTML = `
      ${mod.relation ? `<section class="relation"><h2>The key relation</h2><p class="formula">${mod.relation.formula}</p><p>${mod.relation.meaning}</p></section>` : ''}
      ${deeper.map(section).join('')}`;
    box.hidden = false;
  }
  const aside = main.querySelector('.aside');
  aside.innerHTML = `
    ${mod.everyday?.length ? `<section><h3>You meet it when…</h3><ul>${mod.everyday.map((e) => `<li>${e}</li>`).join('')}</ul></section>` : ''}
    ${mod.misconception ? `<section class="myth"><h3>Common misconception</h3><p class="wrong">${mod.misconception.wrong}</p><p class="right">${mod.misconception.right}</p></section>` : ''}`;
  import('./textbooks.js').then(({ inTextbooks }) => {
    const seen = new Set(), places = inTextbooks(topic.id).filter(({ book }) => !seen.has(book.id) && seen.add(book.id)).slice(0, 4);
    if (!places.length || !aside.isConnected) return;
    aside.insertAdjacentHTML('beforeend', `<section><h3>In your textbook</h3><ul>${places.map(({ book, unit }) => `<li lang="${book.lang || 'en'}"><strong>${esc(book.title)}</strong>: ${esc(unit)}</li>`).join('')}</ul><p><a href="${href('textbooks')}">All books and chapters</a></p></section>`);
  }).catch(() => {});
  main.querySelector('.sources').innerHTML = (mod.sources || []).map(sourceItem).join('');
  const asked = questionsOf(topic.id);
  if (asked.length) {
    const box = main.querySelector('.watch');
    box.innerHTML = `<h2>Watch it answer a question</h2><ul class="q-cards">${asked.map(questionCard).join('')}</ul>`;
    box.hidden = false;
  }
  if (mod.predict) renderPredict(main.querySelector('.predict'), mod.predict);
  if (mod.quiz?.length) renderQuiz(main.querySelector('.quiz'), topic.id, mod.quiz);
  if (location.hash === '#check') main.querySelector('.quiz')?.scrollIntoView();

  // Lab
  if (mod.tryThis?.length) {
    const box = document.createElement('div');
    box.className = 'lab-try';
    box.innerHTML = `<h3>Try this</h3><ol>${mod.tryThis.map((t) => `<li>${t}</li>`).join('')}</ol>`;
    main.querySelector('.lab-side').after(box);
  }
  const r = await startSim({ stage, controls, field: topic.field, sim: topic.id, still: () => currentRoute() === topic.id && stage.isConnected });
  if (r?.lab.hasMotion) pauseButton(r.lab, main.querySelector('.lab-title'));
}

function nextFieldStart(field) {
  const order = Object.keys(FIELDS);
  const nextField = order[(order.indexOf(field) + 1) % order.length];
  return topicsIn(nextField)[0].id;
}

function renderNotFound(route) {
  setTitle('Not found');
  main.innerHTML = `<div class="page"><article class="prose"><p class="kicker">Not found</p><h1>No page called “${esc(route)}”</h1><p><a href="${href()}">Back to the contents</a></p></article></div>`;
}

// ---------- router ----------

function route() {
  cleanup();
  const r = currentRoute();
  const topic = topicById(r);
  const field = topic?.field || (FIELDS[r] ? r : null);
  window.__STORY__ = null;
  document.body.dataset.route = topic ? 'topic' : r.startsWith('questions/') ? 'question' : (r || 'home');
  setNav(field, r);
  if (!r) renderHome();
  else if (FIELDS[r]) renderField(r);
  else if (r === 'questions') renderQuestions();
  else if (r.startsWith('questions/') && questionBySlug(r.slice(10))) renderQuestion(questionBySlug(r.slice(10)));
  else if (r === 'sources') renderSources();
  else if (r === 'textbooks') renderTextbooks();
  else if (r === 'about') renderAbout();
  else if (topic) renderTopic(topic);
  else renderNotFound(r);
  if (location.hash !== '#check') window.scrollTo(0, 0);
  if (r) main.focus({ preventScroll: true });
}

// Old #/<route> links (and anything bookmarked before real addresses) move to the new address.
if (location.hash.startsWith('#/')) history.replaceState(null, '', href(decodeURIComponent(location.hash.slice(2))));
window.addEventListener('popstate', route);
window.addEventListener('routechange', route);
window.addEventListener('hashchange', () => {
  if (location.hash.startsWith('#/')) { history.replaceState(null, '', href(decodeURIComponent(location.hash.slice(2)))); route(); }
});
// Links inside the site switch pages without a reload.
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || !url.pathname.startsWith(ROOT) || /\.[a-z0-9]+$/i.test(url.pathname)) return;
  if (url.pathname === location.pathname && url.hash) return; // in-page anchor such as #main
  e.preventDefault();
  history.pushState(null, '', url.pathname);
  route();
});

// ---------- glossary terms ----------
// <span class="term" data-def="…"> explains itself on hover, keyboard focus or tap.
function setupTerms() {
  const pop = document.createElement('div');
  pop.className = 'def-pop';
  pop.setAttribute('role', 'tooltip');
  pop.id = 'def-pop';
  pop.hidden = true;
  document.body.append(pop);
  let current = null;
  const show = (el) => {
    current = el;
    pop.textContent = el.dataset.def;
    pop.hidden = false;
    el.setAttribute('aria-describedby', 'def-pop');
    const r = el.getBoundingClientRect();
    const w = pop.offsetWidth, h = pop.offsetHeight;
    const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
    const below = r.bottom + 8 + h < window.innerHeight;
    pop.style.left = `${left + window.scrollX}px`;
    pop.style.top = `${(below ? r.bottom + 8 : r.top - h - 8) + window.scrollY}px`;
  };
  const hide = () => { if (current) current.removeAttribute('aria-describedby'); current = null; pop.hidden = true; };
  const termOf = (e) => e.target.closest?.('.term[data-def]');
  document.addEventListener('pointerover', (e) => { const t = termOf(e); if (t && e.pointerType === 'mouse') show(t); });
  document.addEventListener('pointerout', (e) => { if (termOf(e) && e.pointerType === 'mouse') hide(); });
  document.addEventListener('focusin', (e) => { const t = termOf(e); if (t) show(t); });
  document.addEventListener('focusout', (e) => { if (termOf(e)) hide(); });
  let pointer = 'mouse';
  document.addEventListener('pointerdown', (e) => { pointer = e.pointerType; });
  document.addEventListener('click', (e) => {
    const t = termOf(e);
    if (!t) hide();
    else if (current === t && pointer !== 'mouse') hide(); // a second tap closes it
    else show(t);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  window.addEventListener('routechange', hide);
  window.addEventListener('popstate', hide);
  // Make terms reachable by keyboard once they are on the page.
  new MutationObserver(() => {
    main.querySelectorAll('.term[data-def]:not([tabindex])').forEach((el) => el.setAttribute('tabindex', '0'));
  }).observe(main, { childList: true, subtree: true });
}

// ---------- search ----------

function setupSearch() {
  const input = document.getElementById('search-input');
  const list = document.getElementById('search-results');
  let results = [];
  let active = -1;
  const score = (t, q) => {
    const title = t.title.toLowerCase();
    if (title.startsWith(q)) return 4;
    if (title.includes(q)) return 3;
    if (t.keywords.includes(q)) return 2;
    if (t.short.toLowerCase().includes(q)) return 1;
    return 0;
  };
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); active = -1; };
  const paint = () => {
    list.innerHTML = results.length
      ? results.map((t, i) => t.q ? `<li role="option" id="sr-${i}" aria-selected="${i === active}" data-field="${t.field}"><a href="${href(t.id)}"><span class="dot"></span><strong>${esc(t.q)}</strong><small>Question · watch the answer</small></a></li>` : `<li role="option" id="sr-${i}" aria-selected="${i === active}" data-field="${t.field}"><a href="${href(t.id)}"><span class="dot"></span><strong>${esc(t.title)}</strong><small>${FIELDS[t.field].name} · ${esc(t.short)}</small></a></li>`).join('')
      : '<li class="empty">Nothing found. Try “heat”, “ship”, “sleep”…</li>';
    input.setAttribute('aria-activedescendant', active >= 0 ? `sr-${active}` : '');
  };
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { close(); return; }
    const words = q.split(/\s+/);
    results = TOPICS
      .map((t) => ({ t, s: words.reduce((sum, w) => sum + score(t, w), 0) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 6)
      .map((r) => r.t);
    const asked = QUESTIONS.filter((x) => words.every((w) => x.q.toLowerCase().includes(w))).slice(0, 5).map((x) => ({ ...x, id: `questions/${x.slug}` }));
    results = [...results.slice(0, 9 - asked.length), ...asked];
    active = results.length ? 0 : -1;
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    paint();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && results.length) { active = (active + 1) % results.length; paint(); e.preventDefault(); }
    else if (e.key === 'ArrowUp' && results.length) { active = (active - 1 + results.length) % results.length; paint(); e.preventDefault(); }
    else if (e.key === 'Enter' && active >= 0) { go(results[active].id); input.value = ''; close(); input.blur(); }
    else if (e.key === 'Escape') { input.value = ''; close(); input.blur(); }
  });
  list.addEventListener('click', (e) => { if (e.target.closest('a')) { input.value = ''; close(); } });
  document.addEventListener('click', (e) => { if (!e.target.closest('.search')) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) { e.preventDefault(); input.focus(); }
  });
}

// ---------- theme ----------

function setupTheme() {
  const btn = document.querySelector('.theme-btn');
  const sync = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  };
  btn.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light'); } catch { /* ignore */ }
    sync();
    window.dispatchEvent(new CustomEvent('themechange'));
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch { /* ignore */ }
    if (saved) return;
    document.documentElement.dataset.theme = e.matches ? 'dark' : 'light';
    sync();
    window.dispatchEvent(new CustomEvent('themechange'));
  });
  sync();
}

// Header and footer links are relative in the HTML (so they work on every pre-built page); once the
// app switches pages without reloading they must point at absolute addresses.
document.querySelectorAll('a[data-route]').forEach((a) => a.setAttribute('href', href(a.dataset.route)));
setupTheme();
setupSearch();
setupTerms();
route();
window.__AROUND_US__ = { TOPICS, QUESTIONS, ready: true };
