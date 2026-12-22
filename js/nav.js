// Addresses. Every page has a real address under the site root: ./, ./physics/, ./questions/,
// ./questions/<slug>/, ./<topic-id>/ … GitHub Pages serves a pre-built HTML file for each (scripts/site.mjs), and inside
// the site the app switches pages with the History API instead of reloading.

/** The site root path: '/science-around-us/' on GitHub Pages, taken from this file's own URL. */
export const ROOT = new URL('../', import.meta.url).pathname;

/** Address of a route: href('') → the home page, href('atoms') → '/science-around-us/atoms/', href('questions/why-is-ice-slippery'). */
export const href = (route = '') => ROOT + (route ? `${route.split('/').map(encodeURIComponent).join('/')}/` : '');

/** The route shown at the current address ('' for home). */
export function currentRoute() {
  const path = location.pathname.startsWith(ROOT) ? location.pathname.slice(ROOT.length) : '';
  return decodeURIComponent(path.replace(/index\.html$/, '').replace(/\/+$/, '')).trim();
}

/** Show another page without reloading. */
export function go(route) {
  history.pushState(null, '', href(route));
  window.dispatchEvent(new Event('routechange'));
}
