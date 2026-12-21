# Writing a topic module

Each idea's text lives in one file, `js/topics/<id>.js`, whose `<id>`, `field` and `title` match its entry in
`js/topics.js`. The page shell (header, lab frame, article layout, related links, pager) is rendered by
`js/app.js`; a topic module holds only content. The 3D lab is a separate file, `js/sims/<id>.js`, and the questions it
answers are in `js/stories/<id>.js`: see [sims.md](sims.md). `js/topics/atoms.js` is the reference example.

```js
export default {
  id: 'energy',
  title: 'Energy is conserved',        // identical to js/topics.js
  field: 'physics',                     // physics | chemistry | biology | earth
  simple: ['…', '…', '…'],              // exactly 3 "In plain words" points, 6–32 words each
  sections: [                            // 4–7 sections, ≥ 350 words total, bodies are HTML strings
    { title: 'What it is', body: '<p>…</p>' },          // 2–5 main sections: 200–700 words
    // …
    { title: 'How we found out', deeper: true, body: '<p>…</p>' },      // history, maths: folded under "Go deeper"
    { title: 'What the lab leaves out', deeper: true, body: '<p>…</p>' },  // required, always deeper
  ],
  everyday: ['…', '…', '…'],             // 3–5 short sentences (HTML allowed)
  misconception: { wrong: '…', right: '…' },
  relation: { formula: '<i>E</i> = …', meaning: '…' },   // HTML; use <i>, <sub>, <sup>
  tryThis: ['…', '…', '…'],              // 3–5 lab instructions with the expected observation
  predict: {                             // "Before you try": a guess shown just above the lab
    question: 'You lift the box higher up the ramp. What happens to its energy when it slides down?',
    options: ['…', '…', '…'],            // 2–4 options; one is right
    answer: 1,                           // index of the right option
    check: 'Raise the start height and read the speed at the bottom.',  // how to test it in the lab
    explain: '…',                        // what the lab shows and why, ≤ 45 words
  },
  quiz: [                                // "Check yourself": exactly three questions at the end
    { q: '…', options: ['…', '…', '…'], answer: 2, why: '…' },   // 3–4 options; why ≤ 45 words
    // …
  ],
  sources: [{ title: '…', by: 'A. Author', year: 2020, url: 'https://…' }],   // 2–5, verified, open access if possible
};
```

## Writing for clarity

The reader is a curious teenager or adult with no science background. They should finish the main text
without getting lost. Page order: title and one-line idea, **In plain words** (`simple`), the lab, the main
sections, then a folded **Go deeper** box holding the key relation and every `deeper: true` section.

- **`simple`**: three plain points — what it is, how it works, where you meet it. No formulas, names or dates.
- **Main sections** (not `deeper`): 2–5 sections, 200–700 words in total. Titles are plain statements or
  questions ("Why a steel ship floats"). Start from something the reader has seen or felt, then explain it.
- Short sentences: the main text averages at most 19 words per sentence (aim for 12–16) and no sentence
  runs past 38 words. One new idea per paragraph; paragraphs of 2–4 sentences.
- Define every technical word the first time it appears:
  `<span class="term" data-def="A plain one-sentence definition.">word</span>`. At least three per page;
  definitions of 10–200 characters, no double quotes inside. After that, use the same word every time —
  do not switch between synonyms.
- Numbers come with a comparison the reader can picture ("about the width of a hair"). Say "about".
- No history, formulas or symbols in the main sections; they go into `deeper` sections ("How we found out",
  "The maths", "What the lab leaves out"). Keep each deeper section under about 250 words.
- Avoid: "simply", "obviously", "just", stacked clauses, long parentheses, double negatives, and
  unexplained abbreviations.
- **Try this**: the first step is the easiest possible action. Every step says what to do and what you
  will see, in at most 40 words.
- `tryThis`, `predict.check` and the "What the lab leaves out" section talk about the real controls of
  `js/sims/<id>.js`: use the exact button and slider names, and check in the lab that what you promise happens.

## Predict and check yourself

Readers remember more when they guess first and then test the guess, and when they have to pull an idea
back out of memory a little later. Every page therefore has one **predict** question and a three-question
**quiz**. The site stores answers only in the reader's browser (`localStorage`) and brings a topic back
for review after 1, 7 and 30 days.

- **predict**: a question about what will happen in *this lab*, answerable by doing one thing in it.
  The reader picks an option before touching the lab, then `check` tells them what to do, and `explain`
  appears when they ask for the answer. A good predict question has a tempting wrong option that matches a
  common belief (often the page's `misconception`).
- **quiz**: three questions on the main sections (not the deeper ones), in everyday situations rather than
  definitions: "Your phone says 5 °C but it feels colder in the wind. Why?" beats "What is wind chill?".
  - Wrong options are real beliefs people hold, not jokes or obviously silly answers.
  - All options are about the same length and in the same grammatical form; the right one must not stand out
    by being longer or more careful. Avoid "all of the above", "none of the above" and trick negatives.
  - The right answer is in different positions across the three questions.
  - `why` explains the right answer in plain words and, where it helps, why the tempting wrong one is wrong.
  - Questions ≤ 35 words, options ≤ 16 words, no HTML except `<i>`, `<sub>`, `<sup>`.

## Checks

```sh
npm run check -- <id>      # measurable rules for the text, the simulation and its stories
npm test                   # the same for everything, plus the pre-built pages
```

`npm run serve` serves the site at `http://127.0.0.1:8080/science-around-us/`.
