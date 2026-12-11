// Router and page rendering. Routes (hash-based so GitHub Pages needs no rewrites):
//   #/            home            #/physics | #/chemistry | #/biology | #/earth   field pages
//   #/questions   everyday questions        #/about   how topics were chosen
//   #/<topic-id>  a topic page with its lab
import { FIELDS, TOPICS, QUESTIONS, START_PATH, isBasic, topicById, topicsIn, indexInField } from './topics.js';
import { createLab } from './kit.js';
import { mountConceptMap } from './graph.js';

const main = document.getElementById('main');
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

const chip = (id) => {
  const t = topicById(id);
  return t ? `<a class="chip" data-field="${t.field}" href="#/${t.id}">${esc(t.title)}</a>` : '';
};

function setTitle(text) {
  document.title = text ? `${text} — Around Us` : 'Around Us — the science behind everything you see';
}

function setNav(field, route) {
  document.querySelectorAll('.nav a').forEach((a) => {
    const target = a.getAttribute('href').slice(2);
    const on = target === route || (field && a.dataset.field === field);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

// ---------- pages ----------

function renderHome() {
  setTitle('');
  const s = seen();
  const total = TOPICS.length;
  const done = TOPICS.filter((t) => s.has(t.id)).length;
  const badge = (t) => (isBasic(t.id) ? '<span class="badge">Basics</span>' : '');
  const fieldCol = (key) => {
    const f = FIELDS[key];
    const items = topicsIn(key).map((t) => `
      <li><a href="#/${t.id}">
        <span class="t">${esc(t.title)}</span>${badge(t)}${s.has(t.id) ? '<span class="seen" title="Explored">✓</span>' : ''}
      </a></li>`).join('');
    return `<section class="field-col" data-field="${key}" aria-labelledby="col-${key}">
      <h3 id="col-${key}"><a href="#/${key}">${f.name}</a></h3>
      <p>${esc(f.blurb)}</p>
      <ol class="toc">${items}</ol>
    </section>`;
  };
  const basics = START_PATH.map((id, i) => {
    const t = topicById(id);
    return `<li data-field="${t.field}"><a href="#/${t.id}">
      <span class="step">${i + 1}</span>
      <span class="t">${esc(t.title)}${s.has(t.id) ? ' <span class="seen" title="Explored">✓</span>' : ''}</span>
      <span class="s">${esc(t.short)}</span>
    </a></li>`;
  }).join('');
  const questions = QUESTIONS.slice(0, 6).map(questionItem).join('');
  main.innerHTML = `
    <div class="page">
      <section class="intro">
        <div>
          <p class="kicker">A field guide to the world around you</p>
          <h1>The science of <em>everything</em> around you</h1>
          <p class="lede">Why do ships float? Why is the sky blue? What happens to the food you eat? A few dozen big ideas explain most of what you see every day. Each one gets a short, plain explanation and a lab you can play with.</p>
          <div class="intro-actions">
            <a class="btn btn-primary" href="#/${START_PATH[0]}">Start with the basics →</a>
            <a class="btn" href="#/questions">Start from a question</a>
          </div>
        </div>
        <aside class="how" aria-label="How each page works">
          <h2>How each page works</h2>
          <ol>
            <li><strong>In plain words</strong> — the idea in three short sentences.</li>
            <li><strong>Lab</strong> — move the sliders and watch what happens.</li>
            <li><strong>Explanation</strong> — the idea step by step, with everyday examples.</li>
            <li><strong>Go deeper</strong> — history, the maths and the fine print, folded away until you want it.</li>
          </ol>
          <p>Words with a dotted underline explain themselves when you hover over or tap them.</p>
        </aside>
      </section>

      <section class="section" aria-labelledby="basics-title">
        <div class="section-head">
          <h2 id="basics-title">Start here: the basics</h2>
          <p>${START_PATH.length} foundation ideas, in an order where each one needs only the ones before it. Everything else on the site builds on these.</p>
        </div>
        <ol class="basics">${basics}</ol>
      </section>

      <section class="section" aria-labelledby="q-title">
        <div class="section-head">
          <h2 id="q-title">Or start from a question</h2>
          <p>Each question is a short trail: the first idea answers it, the rest explain why.</p>
        </div>
        <ul class="questions">${questions}</ul>
        <p style="margin-top:20px"><a class="btn" href="#/questions">All ${QUESTIONS.length} questions</a></p>
      </section>

      <section class="section" aria-labelledby="contents-title">
        <div class="section-head">
          <h2 id="contents-title">All ${total} ideas</h2>
          <p class="progress-line">Sorted from basic to advanced in each field${done ? ` · ${done} explored on this device` : ''}.</p>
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
}

function questionItem(item) {
  const steps = item.path.map(chip).join('<span class="sep" aria-hidden="true">→</span>');
  return `<li><p class="q">${esc(item.q)}</p><div class="chain">${steps}</div></li>`;
}

function renderQuestions() {
  setTitle('Questions');
  main.innerHTML = `
    <div class="page">
      <header class="field-hero">
        <p class="kicker">Start from something you have seen</p>
        <h1>Everyday questions</h1>
        <p>Pick a question and follow its trail: the first idea answers it directly, the rest explain why that answer is true.</p>
      </header>
      <section class="section"><ul class="questions">${QUESTIONS.map(questionItem).join('')}</ul></section>
    </div>`;
}

function renderField(key) {
  const f = FIELDS[key];
  setTitle(f.name);
  const items = topicsIn(key).map((t, i) => `
    <li><a href="#/${t.id}"><span class="num">${pad(i + 1)}</span><span class="t">${esc(t.title)}${isBasic(t.id) ? ' <span class="badge">Basics</span>' : ''}</span><span class="s">${esc(t.short)}</span></a></li>`).join('');
  main.innerHTML = `
    <div class="page" data-field="${key}">
      <header class="field-hero">
        <p class="kicker">${topicsIn(key).length} ideas, from basic to advanced</p>
        <h1>${f.name}</h1>
        <p>${esc(f.blurb)}</p>
      </header>
      <ol class="field-list">${items}</ol>
    </div>`;
}

function renderAbout() {
  setTitle('About');
  main.innerHTML = `
    <div class="page">
      <article class="prose">
        <p class="kicker">About this guide</p>
        <h1>How the topics were chosen</h1>
        <p>The list is not a syllabus. It is the smallest set of ideas that, together, explain most of what an ordinary day puts in front of you: why things fall, float, cool, burn, rust, glow, grow, get sick and get better. To pick them, the major attempts to name science’s core ideas were read side by side and the ideas they agree on were kept.</p>
        <h2>Sources compared</h2>
        <ul>
          <li><a href="https://www.interacademies.org/sites/default/files/publication/principles-and-big-ideas-of-science-education.pdf">Principles and Big Ideas of Science Education</a> (Wynne Harlen et al., 2010) — ten “ideas of science” that every school leaver should reach, from “all material is made of very small particles” to “the diversity of organisms is the result of evolution”.</li>
          <li><a href="https://www.nextgenscience.org/">Next Generation Science Standards</a> and the National Research Council’s <a href="https://nap.nationalacademies.org/catalog/13165/a-framework-for-k-12-science-education-practices-crosscutting-concepts">Framework for K-12 Science Education</a> (2012) — disciplinary core ideas such as Matter and its interactions, Energy, Waves, Heredity and Biological evolution, plus crosscutting concepts like scale, systems and energy flow.</li>
          <li>Peter Atkins, <cite>Galileo’s Finger: The Ten Great Ideas of Science</cite> (Oxford University Press, 2003) — evolution, DNA, energy, entropy, atoms, symmetry, quanta, cosmology, spacetime and arithmetic.</li>
          <li>Richard Feynman, <a href="https://www.feynmanlectures.caltech.edu/I_01.html"><cite>The Feynman Lectures on Physics</cite>, Vol. I, ch. 1</a> — the atomic hypothesis as the single most informative sentence in science.</li>
          <li>College Board course frameworks for <a href="https://apcentral.collegeboard.org/media/pdf/ap-chemistry-course-overview.pdf">AP Chemistry</a> (scale, structure and properties, transformations, energy) and <a href="https://apcentral.collegeboard.org/media/pdf/ap-biology-course-overview.pdf">AP Biology</a> (evolution, energetics, information, systems interactions).</li>
          <li>AAAS Project 2061, <a href="https://www.project2061.org/publications/sfaa/online/intro.htm"><cite>Science for All Americans</cite></a> — the physical setting, the living environment and the human organism.</li>
        </ul>
        <p>The ideas fall into four fields: physics, chemistry, biology, and Earth &amp; space (days and seasons, tides, weather, climate, earthquakes, the stars). Seventeen of them are marked <strong>Basics</strong>: the foundation everything else builds on, in an order where each needs only the ones before it.</p>
        <h2>How a topic page works</h2>
        <p>The pages are written for readers with no science background. Every page opens with one sentence — the big idea — and three points <em>in plain words</em>. Then comes a lab: a small, honest model that keeps what matters and drops the rest. Below it is a short explanation that starts from things you have seen or felt, places you meet the idea in daily life, and a common misconception. Technical words explain themselves when you hover over or tap them.</p>
        <p>History, formulas and what the lab leaves out sit in a folded <strong>Go deeper</strong> box at the end, for when you want them. Textbook references point to the free <a href="https://openstax.org/">OpenStax</a> books wherever possible.</p>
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
        <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">/</span><a href="#/${topic.field}">${fieldName}</a><span aria-hidden="true">/</span><span>${pad(indexInField(topic))}</span></nav>
        <p class="kicker">${fieldName} · ${pad(indexInField(topic))} of ${pad(list.length)}${isBasic(topic.id) ? ' · <span class="badge">Basics</span>' : ''}</p>
        <h1>${esc(topic.title)}</h1>
        <p class="big-idea">${esc(topic.short)}</p>
      </header>
      <section class="plain" aria-label="In plain words" hidden></section>
      <section class="lab" aria-label="Interactive lab">
        <div class="lab-stage"><p class="lab-loading">Loading the lab…</p></div>
        <div class="lab-side">
          <p class="lab-title">Lab</p>
          <div class="lab-controls"></div>
        </div>
      </section>
      <div class="topic-body"><div class="article"></div><aside class="aside"></aside></div>
      <details class="deeper" hidden><summary><span>Go deeper</span><small>How we found out, the maths, and what the lab leaves out</small></summary><div class="deeper-body"></div></details>
      <footer class="connections">
        <div><h3>Builds on and leads to</h3><div class="chips">${topic.related.map(chip).join('')}</div></div>
        <div><h3>Sources and further reading</h3><ul class="sources"></ul></div>
        <nav class="pager" aria-label="Previous and next topic">
          ${prev ? `<a class="prev" href="#/${prev.id}"><small>← Previous</small><strong>${esc(prev.title)}</strong></a>` : ''}
          ${next ? `<a class="next" href="#/${next.id}"><small>Next →</small><strong>${esc(next.title)}</strong></a>` : `<a class="next" href="#/${nextFieldStart(topic.field)}"><small>Next field →</small><strong>${esc(topicById(nextFieldStart(topic.field)).title)}</strong></a>`}
        </nav>
      </footer>
    </article>`;

  const stage = main.querySelector('.lab-stage');
  const controls = main.querySelector('.lab-controls');
  let mod;
  try {
    mod = (await import(`./topics/${topic.id}.js`)).default;
  } catch (err) {
    console.error(err);
    stage.innerHTML = '<p class="lab-error">This lab could not be loaded. Please reload the page.</p>';
    return;
  }
  if (location.hash.slice(2) !== topic.id) return; // reader navigated away while loading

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
  main.querySelector('.sources').innerHTML = (mod.sources || []).map((s) => `<li><a href="${esc(s.url)}">${esc(s.title)}</a></li>`).join('');

  // Lab
  stage.innerHTML = '';
  if (mod.tryThis?.length) {
    const box = document.createElement('div');
    box.className = 'lab-try';
    box.innerHTML = `<h3>Try this</h3><ol>${mod.tryThis.map((t) => `<li>${t}</li>`).join('')}</ol>`;
    main.querySelector('.lab-side').append(box);
  }
  const lab = createLab({ stage, controls, field: topic.field });
  teardown.push(() => lab.dispose());
  try {
    mod.mount(lab);
  } catch (err) {
    console.error(err);
    stage.innerHTML = '<p class="lab-error">Something went wrong while starting this lab.</p>';
  }
}

function nextFieldStart(field) {
  const order = Object.keys(FIELDS);
  const nextField = order[(order.indexOf(field) + 1) % order.length];
  return topicsIn(nextField)[0].id;
}

function renderNotFound(route) {
  setTitle('Not found');
  main.innerHTML = `<div class="page"><article class="prose"><p class="kicker">Not found</p><h1>No page called “${esc(route)}”</h1><p><a href="#/">Back to the contents</a></p></article></div>`;
}

// ---------- router ----------

function route() {
  cleanup();
  const r = decodeURIComponent(location.hash.replace(/^#\/?/, '')).trim();
  const topic = topicById(r);
  const field = topic?.field || (FIELDS[r] ? r : null);
  document.body.dataset.route = topic ? 'topic' : (r || 'home');
  setNav(field, r);
  if (!r) renderHome();
  else if (FIELDS[r]) renderField(r);
  else if (r === 'questions') renderQuestions();
  else if (r === 'about') renderAbout();
  else if (topic) renderTopic(topic);
  else renderNotFound(r);
  window.scrollTo(0, 0);
  if (r) main.focus({ preventScroll: true });
}

window.addEventListener('hashchange', route);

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
  window.addEventListener('hashchange', hide);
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
      ? results.map((t, i) => `<li role="option" id="sr-${i}" aria-selected="${i === active}" data-field="${t.field}"><a href="#/${t.id}"><span class="dot"></span><strong>${esc(t.title)}</strong><small>${FIELDS[t.field].name} · ${esc(t.short)}</small></a></li>`).join('')
      : '<li class="empty">No matching idea. Try “heat”, “ship”, “DNA”…</li>';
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
      .slice(0, 8)
      .map((r) => r.t);
    active = results.length ? 0 : -1;
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    paint();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && results.length) { active = (active + 1) % results.length; paint(); e.preventDefault(); }
    else if (e.key === 'ArrowUp' && results.length) { active = (active - 1 + results.length) % results.length; paint(); e.preventDefault(); }
    else if (e.key === 'Enter' && active >= 0) { location.hash = `#/${results[active].id}`; input.value = ''; close(); input.blur(); }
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

setupTheme();
setupSearch();
setupTerms();
route();
window.__AROUND_US__ = { TOPICS, ready: true };
