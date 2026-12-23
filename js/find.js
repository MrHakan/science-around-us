// What the search box finds: at most nine pages for what was typed, the best first.

/** How well one word fits an idea. A whole word counts more than a part of one: “sea” means the sea, not the seasons. */
function score(t, word) {
  const title = t.title.toLowerCase(), whole = title.split(/[^\p{L}\p{N}]+/u).includes(word);
  if (t.id === word || t.id === `${word}s`) return 6;
  if (whole && title.startsWith(word)) return 5;
  if (whole || t.id.split('-').includes(word)) return 4;
  if (title.includes(word)) return 3;
  if (t.keywords.includes(word)) return 2;
  return t.short.toLowerCase().includes(word) ? 1 : 0;
}

/** Ideas first, then questions with all the words. A question that holds the very phrase of two or more words comes before everything. */
export function findPages(typed, topics, questions) {
  const phrase = typed.trim().toLowerCase(), words = phrase.split(/\s+/);
  if (!phrase) return [];
  const ideas = topics.map((t) => ({ t, s: words.reduce((sum, w) => sum + score(t, w), 0) })).filter((r) => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 6).map((r) => r.t);
  const asked = questions.filter((x) => words.every((w) => x.q.toLowerCase().includes(w))).slice(0, 5);
  const exact = words.length > 1 ? asked.filter((x) => x.q.toLowerCase().includes(phrase)).slice(0, 2) : [];
  return [...exact, ...ideas.slice(0, 9 - asked.length), ...asked.filter((x) => !exact.includes(x))];
}
