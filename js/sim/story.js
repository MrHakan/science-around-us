// Plays a question's explanation on its 3D simulation: each step moves the camera, changes the
// model and pops up memos beside the things they explain. Reader can pause, step, listen, or leave
// the story at any moment and play with the same model.
import { prefersReducedMotion } from '../kit.js';

const words = (html) => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const plain = (html) => html.replace(/<[^>]+>/g, '');

/** Seconds a step stays on screen: time for the camera, plus an easy reading pace. */
export const stepSeconds = (step) => step.hold ?? Math.max(6.5, 2.4 + (words(step.text) + (step.memos || []).reduce((n, m) => n + words(m.text) + words(m.title || ''), 0)) / 2.9);

/**
 * view: what mountSim returned. host: element for the step panel. controls: the lab's side panel with
 * sliders, shown when the reader switches to "Try it yourself". The model must already be mounted.
 */
export function playStory({ view, host, controls, story, lab, root }) {
  const { steps } = story;
  const calm = prefersReducedMotion();
  let i = -1, playing = false, left = 0, total = 1, exploring = false, voice = false;

  host.innerHTML = `
    <div class="story-tabs" role="tablist" aria-label="How to use this page">
      <button type="button" role="tab" aria-selected="true" data-tab="story">Explanation</button>
      <button type="button" role="tab" aria-selected="false" data-tab="try">Try it yourself</button>
    </div>
    <div class="story-body">
      <ol class="story-steps">${steps.map((st, n) => `
        <li><button type="button" data-i="${n}"><span class="n">${n + 1}</span><span class="t">${st.title}</span></button><div class="story-text"><p>${st.text}</p></div></li>`).join('')}
      </ol>
      <div class="story-bar">
        <button type="button" class="btn story-back" aria-label="Previous step">←</button>
        <button type="button" class="btn btn-primary story-play"></button>
        <button type="button" class="btn story-next" aria-label="Next step">→</button>
        ${'speechSynthesis' in window ? '<button type="button" class="btn story-voice" aria-pressed="false" title="Read the steps aloud">Read aloud</button>' : ''}
      </div>
      <div class="story-progress" aria-hidden="true"><span></span></div>
    </div>`;
  const $ = (q) => host.querySelector(q);
  const items = [...host.querySelectorAll('.story-steps li')];
  const playBtn = $('.story-play'), bar = $('.story-progress span');

  const sync = () => {
    playBtn.textContent = playing ? '❚❚ Pause' : i >= steps.length - 1 && left <= 0 ? '↺ Watch again' : '▶ Play';
    playBtn.setAttribute('aria-pressed', String(playing));
    $('.story-back').disabled = i <= 0;
    $('.story-next').disabled = i >= steps.length - 1;
  };

  const say = (text) => {
    if (!voice || !('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(plain(text));
    u.lang = 'en'; u.rate = 0.98;
    u.onend = () => { if (voice && playing) left = Math.min(left, 1.2); };
    left = Math.max(left, words(text) / 2.1 + 2);
    total = Math.max(total, left);
    speechSynthesis.speak(u);
  };

  function show(n, { announce = true } = {}) {
    // Going back (or jumping) replays the changes of the steps before it, so every step always
    // starts from the same state no matter how the reader got there.
    const st = steps[n];
    // A step without its own camera keeps the one of the step before it.
    let cam = st.view;
    if (n !== i + 1) {
      view.reset({ camera: false });
      cam ??= steps.slice(0, n).findLast((x) => x.view)?.view ?? 'home';
      for (let k = 0; k < n; k++) { if (steps[k].set) view.set(steps[k].set, { seconds: 0 }); if (steps[k].act) [].concat(steps[k].act).forEach((a) => view.act(a)); }
    }
    i = n;
    view.speed = st.speed ?? 1;
    if (cam) view.view(cam);
    if (st.set) view.set(st.set, { seconds: st.ease ?? 1.6 });
    if (st.act) [].concat(st.act).forEach((a) => view.act(a));
    view.memos(st.memos || []);
    total = left = stepSeconds(st);
    items.forEach((li, k) => { li.classList.toggle('on', k === n); li.classList.toggle('done', k < n); li.querySelector('button').setAttribute('aria-expanded', String(k === n)); });
    if (announce) lab.announce(`Step ${n + 1} of ${steps.length}: ${plain(st.title)}. ${plain(st.text)} ${(st.memos || []).map((m) => plain(m.text)).join(' ')}`);
    say(`${st.text}`);
    sync();
  }

  const play = (on) => {
    if (on && i >= steps.length - 1 && left <= 0) show(0);
    playing = on;
    if (!on && voice) speechSynthesis.cancel();
    if (on && lab.paused) root.querySelector('.lab-pause')?.click(); // the story needs the model running
    sync();
  };

  function explore(on) {
    exploring = on;
    if (on) play(false);
    host.querySelectorAll('[role=tab]').forEach((t) => t.setAttribute('aria-selected', String((t.dataset.tab === 'try') === on)));
    $('.story-body').hidden = on;
    controls.hidden = !on;
    root.classList.toggle('exploring', on);
    view.speed = 1;
    if (on) { view.memos([]); view.spots(true); } else { view.spots(false); show(Math.max(0, i)); }
  }

  host.addEventListener('click', (e) => {
    const tab = e.target.closest('[role=tab]');
    const stepBtn = e.target.closest('.story-steps button');
    if (tab) explore(tab.dataset.tab === 'try');
    else if (stepBtn) { play(false); show(Number(stepBtn.dataset.i)); }
    else if (e.target.closest('.story-play')) play(!playing);
    else if (e.target.closest('.story-next')) show(Math.min(steps.length - 1, i + 1));
    else if (e.target.closest('.story-back')) show(Math.max(0, i - 1));
    else if (e.target.closest('.story-voice')) {
      voice = !voice;
      e.target.closest('.story-voice').setAttribute('aria-pressed', String(voice));
      if (voice) say(steps[i].text); else speechSynthesis.cancel();
    }
  });
  lab.onDispose(() => { if ('speechSynthesis' in window) speechSynthesis.cancel(); });

  // The story clock runs with the lab's own loop, so pausing or scrolling away stops it too.
  lab.loop((dt) => {
    if (!playing || exploring) return;
    left -= dt;
    bar.style.transform = `scaleX(${Math.min(1, 1 - Math.max(0, left) / total)})`;
    if (left <= 0) { if (i < steps.length - 1) show(i + 1); else { playing = false; sync(); } }
  });

  view.spots(false);
  controls.hidden = true;
  show(0, { announce: false });
  if (!calm) play(true);
  return { show, play, explore, get step() { return i; }, get playing() { return playing; }, count: steps.length };
}
