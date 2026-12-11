// "Guess first" (predict, then test in the lab), "Check yourself" quizzes and spaced review.
// Answers are kept only in this browser (localStorage) and are never sent anywhere.

const KEY = 'around-us:progress';
const DAY = 24 * 60 * 60 * 1000;
/** A page comes back for review 1, 7 and 30 days after a full-score quiz; a miss restarts at 1 day. */
export const REVIEW_DAYS = [1, 7, 30];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function loadProgress() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; }
}
function saveProgress(p) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode: nothing is kept */ }
}

/** When an entry is next due (ms since epoch); Infinity once all reviews are done. */
export const dueAt = (e) => (e.step >= REVIEW_DAYS.length ? Infinity : e.at + REVIEW_DAYS[e.step] * DAY);

/**
 * Store a finished quiz. A full score advances the review schedule only when the page was due
 * (retaking it the same day does not count); any miss brings it back tomorrow.
 */
export function recordQuiz(id, score, total, now = Date.now()) {
  const p = loadProgress();
  const prev = p[id];
  let { step, at } = prev || { step: -1, at: now };
  if (score < total) { step = 0; at = now; }
  else if (!prev || now >= dueAt(prev)) { step = Math.min((prev ? prev.step : -1) + 1, REVIEW_DAYS.length); at = now; }
  p[id] = { score, total, at, step, best: Math.max(prev?.best ?? 0, score) };
  saveProgress(p);
  return p[id];
}

/** Pages whose review is due, most overdue first: [{ id, score, total, at, step }]. */
export function dueTopics(now = Date.now()) {
  return Object.entries(loadProgress())
    .filter(([, e]) => dueAt(e) <= now)
    .sort((a, b) => dueAt(a[1]) - dueAt(b[1]))
    .map(([id, e]) => ({ id, ...e }));
}

function whenText(entry) {
  if (entry.step >= REVIEW_DAYS.length) return 'You have reviewed this page three times. It is yours to keep.';
  const days = REVIEW_DAYS[entry.step];
  const when = days === 1 ? 'tomorrow' : days === 7 ? 'in a week' : 'in a month';
  return `It will come back for a quick review ${when}, on the home page.`;
}

// Option buttons share one look: the chosen one is marked, then the right one is revealed.
function optionButtons(options, order) {
  return order.map((i) => `<button type="button" class="opt" data-i="${i}">${options[i]}</button>`).join('');
}
const shuffled = (n) => {
  const a = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/** "Guess first": shown above the lab. The reader picks, tests it in the lab, then asks for the answer. */
export function renderPredict(box, predict) {
  box.innerHTML = `
    <h2 id="predict-title">Guess first</h2>
    <p class="q">${predict.question}</p>
    <div class="opts" role="group" aria-labelledby="predict-title">${optionButtons(predict.options, predict.options.map((_, i) => i))}</div>
    <div class="predict-next" hidden>
      <p><strong>Now test your guess in the lab:</strong> ${predict.check}</p>
      <button type="button" class="btn reveal">Show the answer</button>
    </div>
    <div class="predict-answer" role="status" hidden></div>`;
  box.hidden = false;
  let picked = -1;
  const next = box.querySelector('.predict-next');
  const answer = box.querySelector('.predict-answer');
  box.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => {
    if (!answer.hidden) return;
    picked = Number(b.dataset.i);
    box.querySelectorAll('.opt').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    next.hidden = false;
  }));
  box.querySelector('.reveal').addEventListener('click', () => {
    box.querySelectorAll('.opt').forEach((o) => {
      const i = Number(o.dataset.i);
      if (i === predict.answer) o.classList.add('right');
      else if (i === picked) o.classList.add('wrong');
      o.disabled = true;
    });
    const verdict = picked === predict.answer ? 'You guessed right.' : 'Not quite — most people guess the same at first.';
    answer.innerHTML = `<p><strong>${verdict}</strong> ${predict.explain}</p>`;
    answer.hidden = false;
    box.querySelector('.reveal').hidden = true;
  });
}

/** "Check yourself": three questions; the score is kept and schedules the page for review. */
export function renderQuiz(box, id, quiz) {
  const draw = () => {
    const prev = loadProgress()[id];
    box.innerHTML = `
      <h2>Check yourself</h2>
      <p class="sub">Three quick questions.${prev ? ` Last time: ${prev.score} of ${prev.total}.` : ''} Your answers stay on this device.</p>
      <ol class="quiz-list">${quiz.map((x, n) => `
        <li class="quiz-q" data-n="${n}">
          <p class="q" id="quiz-${n}">${x.q}</p>
          <div class="opts" role="group" aria-labelledby="quiz-${n}">${optionButtons(x.options, shuffled(x.options.length))}</div>
          <p class="why" role="status" hidden></p>
        </li>`).join('')}
      </ol>
      <div class="quiz-done" hidden></div>`;
    let answered = 0, score = 0;
    box.querySelectorAll('.quiz-q').forEach((li) => {
      const x = quiz[Number(li.dataset.n)];
      li.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => {
        if (li.dataset.done) return;
        li.dataset.done = '1';
        const ok = Number(b.dataset.i) === x.answer;
        answered += 1;
        if (ok) score += 1;
        li.querySelectorAll('.opt').forEach((o) => {
          if (Number(o.dataset.i) === x.answer) o.classList.add('right');
          else if (o === b) o.classList.add('wrong');
          o.disabled = true;
        });
        b.setAttribute('aria-pressed', 'true');
        const why = li.querySelector('.why');
        why.innerHTML = `<strong>${ok ? 'Right.' : 'Not quite.'}</strong> ${x.why}`;
        why.hidden = false;
        if (answered === quiz.length) {
          const entry = recordQuiz(id, score, quiz.length);
          const done = box.querySelector('.quiz-done');
          done.innerHTML = `<p class="quiz-score"><strong>You got ${score} of ${quiz.length}.</strong> ${esc(whenText(entry))}</p>
            <button type="button" class="btn again">Try again</button>`;
          done.hidden = false;
          done.querySelector('.again').addEventListener('click', () => { draw(); box.querySelector('.opt')?.focus(); });
        }
      }));
    });
  };
  draw();
  box.hidden = false;
}
