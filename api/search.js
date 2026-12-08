// PCW site-wide agent search endpoint.
// Route: GET /.well-known/search?q=...  (rewritten to /api/search by vercel.json)
// Returns text/markdown with an Accept-Query header, per "Search for Agents".
const index = require('./search-index.json');

const BASE = index.base || 'https://pcwservices.com';

function norm(s) {
  // Fold diacritics so a query for "El Nino" and "El Ni\u00f1o" behave the same:
  // the tokenizer below splits on [^a-z0-9], so an un-folded "\u00f1" produced no
  // searchable terms at all and the correctly-spelled title was unfindable.
  return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Whole-word match so "roofing" does not match "waterproofing".
function hasWord(hay, term) {
  if (!hay || !term) return false;
  const esc = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  try {
    return new RegExp('(^|[^a-z0-9])' + esc + '([^a-z0-9]|$)', 'i').test(hay);
  } catch (e) {
    return hay.includes(term);
  }
}

function scorePage(page, q) {
  const qn = norm(q).trim();
  const terms = qn.split(/[^a-z0-9]+/).filter(t => t.length > 2);
  if (!terms.length) return 0;
  let score = 0;
  const title = norm(page.title);
  const desc = norm(page.description || '');
  const head = (page.headings || []).map(norm).join(' | ');
  const text = norm(page.text || '');
  for (const t of terms) {
    if (hasWord(title, t)) score += 10;
    else if (title.startsWith(t)) score += 6;   // prefix, e.g. "roof" -> "Roofing"
    if (hasWord(head, t)) score += 5;
    if (hasWord(desc, t)) score += 3;
    if (hasWord(text, t)) score += 1;
  }
  // exact phrase bonus
  if (qn.includes(' ') && hasWord(title, qn)) score += 8;
  return score;
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Accept-Query', 'q');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');

  const q = (req.query && (req.query.q || req.query.query)) || '';
  const query = String(q).trim();

  if (!query) {
    const body = [
      '# Search results for: ""',
      '',
      'Usage: GET ' + BASE + '/.well-known/search?q=your+query',
      '',
      'This endpoint searches the public pages of ' + BASE + '.',
      'Returns up to 10 results as Markdown with title, URL and a short excerpt.',
      '',
    ].join('\n');
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    return res.status(200).send(body);
  }

  const results = index.pages
    .map(p => ({ p, s: scorePage(p, query) }))
    .filter(x => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 10);

  const lines = [`# Search results for: "${query}"`, ''];
  if (!results.length) {
    lines.push('No matching public pages found.');
    lines.push('');
    lines.push('Try broader terms, or browse the [sitemap](' + BASE + '/sitemap.xml) and [llms.txt](' + BASE + '/llms.txt).');
  } else {
    for (const { p, s } of results) {
      const excerpt = (p.description || (p.text || '').slice(0, 220)).replace(/\s+/g, ' ').trim();
      lines.push(`## [${p.title}](${p.url})`);
      lines.push('');
      lines.push(`- URL: ${p.url}`);
      if (excerpt) lines.push(`- ${excerpt}`);
      lines.push('');
    }
  }
  lines.push('---');
  lines.push(`Searched ${index.pages.length} public pages on ${BASE}. HTML is the default representation; this response is Markdown.`);

  res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  return res.status(200).send(lines.join('\n') + '\n');
};