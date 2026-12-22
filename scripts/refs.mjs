// Checks references: does each open, and is the title what we say it is?
//   npm run refs -- <idea ids…>     (no ids: every reference on the site)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
const cacheFile = `${tmpdir()}/around-us-refs.json`;
const cache = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, 'utf8')) : {};
const ids = process.argv.slice(2), root = new URL('../js/', import.meta.url).pathname;
let SOURCES = {};
if (ids.length) for (const id of ids) SOURCES[id] = [...(existsSync(`${root}topics/${id}.js`) ? (await import(`${root}topics/${id}.js`)).default.sources || [] : []), ...(existsSync(`${root}stories/${id}.js`) ? (await import(`${root}stories/${id}.js`)).default.flatMap((s) => s.sources || []) : [])];
else ({ SOURCES } = await import(`${root}sources.js`));
const all = new Map();
for (const [id, l] of Object.entries(SOURCES)) for (const s of l) if (!all.has(s.url + '|' + s.title)) all.set(s.url + '|' + s.title, { ...s, id });
const UA = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36', accept: 'text/html,application/json' };
const get = async (u, ms = 20000) => { for (let i = 0; i < 3; i++) { try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(ms), redirect: 'follow' }); if (r.status === 429 || r.status >= 500) { await new Promise((q) => setTimeout(q, 2500 * (i + 1))); if (i < 2) continue; } return { status: r.status, text: await r.text().catch(() => ''), url: r.url }; } catch (e) { if (i === 2) return { status: 0, text: '', err: e.cause?.code || e.name }; await new Promise((q) => setTimeout(q, 1200)); } } };
const norm = (s) => new Set(String(s).toLowerCase().replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').normalize('NFD').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 3));
const overlap = (a, b) => { const A = norm(a), B = norm(b); if (!A.size) return 1; let n = 0; for (const w of A) if (B.has(w)) n++; return n / Math.min(A.size, Math.max(1, B.size)); };
async function check(s) {
  const u = s.url; let real = '', status = 0, via = '';
  const doi = u.match(/doi\.org\/(10\..+)$/)?.[1];
  const ax = u.match(/arxiv\.org\/(?:abs|pdf)\/([^\s?#]+?)(?:\.pdf)?$/)?.[1];
  const pmc = u.match(/PMC(\d+)/)?.[1];
  if (doi) {
    via = 'crossref'; const r = await get(`https://api.crossref.org/works/${encodeURIComponent(decodeURIComponent(doi))}`);
    status = r.status; if (r.status === 200) { const m = JSON.parse(r.text).message; real = [].concat(m.title || []).join(' ') + ' ' + [].concat(m.subtitle || []).join(' '); s.year2 = m.issued?.['date-parts']?.[0]?.[0]; s.by2 = (m.author || []).slice(0, 2).map((a) => a.family).join(', '); }
    else { const d = await get(`https://api.datacite.org/dois/${encodeURIComponent(doi)}`); via = 'datacite'; status = d.status; if (d.status === 200) { const a = JSON.parse(d.text).data.attributes; real = a.titles?.[0]?.title; s.year2 = a.publicationYear; s.by2 = a.creators?.slice(0, 2).map((x) => x.familyName || x.name).join(', '); } }
  } else if (pmc) {
    via = 'eutils'; const r = await get(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pmc&id=${pmc}&retmode=json`);
    status = r.status; try { const m = JSON.parse(r.text).result[pmc]; real = m.title; s.year2 = Number(String(m.pubdate || m.epubdate).slice(0, 4)); s.by2 = (m.authors || []).slice(0, 2).map((a) => a.name).join(', '); } catch { real = ''; }
  } else {
    const r = await get(ax ? `https://arxiv.org/abs/${ax}` : u); status = r.status; via = ax ? 'arxiv' : 'page';
    real = r.text.match(/<meta[^>]+(?:citation_title|og:title)"[^>]+content="([^"]+)"/i)?.[1] || r.text.match(/<title[^>]*>([^<]+)/i)?.[1] || ''; if (r.err) real = r.err;
    if (/openstax/.test(u) && /404|not found/i.test(real)) status = 404;
  }
  return { status, via, real: String(real || '').replace(/\s+/g, ' ').trim().slice(0, 200), year2: s.year2, by2: s.by2, match: +overlap(s.title, real || '').toFixed(2) };
}
const queue = [...all.entries()].filter(([k]) => !cache[k] || cache[k].status !== 200);
await Promise.all(Array.from({ length: 14 }, async () => { while (queue.length) { const [k, s] = queue.shift(); try { cache[k] = await check(s); } catch (e) { cache[k] = { status: -1, real: e.message, match: 0 }; } } }));
writeFileSync(cacheFile, JSON.stringify({ ...(existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, 'utf8')) : {}), ...cache }));
let bad = 0;
for (const [k, s] of all) { const c = cache[k]; const y = s.year && c.year2 && Math.abs(s.year - c.year2) > 1; if (c.status !== 200 || c.match < 0.6 || y) { bad++; console.log(`${s.id}\t${c.status} ${c.via} m=${c.match}${y ? ` YEAR ${s.year}≠${c.year2}` : ''}\n\tours: ${s.title} — ${s.by || ''} (${s.year || ''})\n\treal: ${c.real} — ${c.by2 || ''}\n\t${s.url}`); } }
console.log(`${all.size} references, ${bad} to look at`);
