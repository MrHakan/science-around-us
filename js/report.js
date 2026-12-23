// The line at the foot of every idea and question: tell us what is wrong here. It opens a GitHub issue that already names the page.
const ISSUES = 'https://github.com/MrHakan/science-around-us/issues/new', SITE = 'https://mrhakan.github.io/science-around-us/';

export function reportUrl(title, route) {
  const body = `Page: ${SITE}${route}/\n\nWhat is wrong or unclear? (Copy the sentence, or say which step or reading of the lab.)\n\n\nWhat is right, and where can we read it? (A link helps, but is not needed.)\n\n`;
  return `${ISSUES}?${new URLSearchParams({ title: `Correction: ${title}`, body })}`;
}

export const reportLine = (title, route) => `<p class="report">Something wrong or hard to follow on this page? <a href="${reportUrl(title, route).replace(/&/g, '&amp;')}" rel="nofollow">Tell us</a>. It opens a form on GitHub, where you need a free account.</p>`;
