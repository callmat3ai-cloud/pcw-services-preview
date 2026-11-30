// Markdown-for-Agents negotiation (Cloudflare "Markdown for Agents" behaviour).
// When a request's Accept header includes text/markdown, serve the pre-generated
// Markdown representation from /md/<route>.md with Content-Type: text/markdown.
// Browsers (Accept: text/html,...) pass through unchanged.

export const config = {
  // Run on page-like routes only; skip static assets, generated markdown, API and well-known.
  matcher: ['/((?!assets/|md/|api/|\\.well-known/|favicon|robots|sitemap|llms|site\\.webmanifest|.*\\.[a-z0-9]+$).*)'],
};

export default async function middleware(request) {
  const accept = request.headers.get('accept') || '';
  if (!accept.toLowerCase().includes('text/markdown')) {
    // pass through to normal static serving
    return new Response(null, { status: 200, headers: { 'x-middleware-next': '1' } });
  }

  const url = new URL(request.url);
  let p = url.pathname;
  if (p === '/' || p === '') {
    p = '/md/index.md';
  } else {
    p = '/md' + p.replace(/\/+$/, '') + '.md';
  }

  const mdUrl = new URL(p, request.url);
  let upstream;
  try {
    upstream = await fetch(mdUrl, { headers: { accept: 'text/plain' } });
  } catch (e) {
    return new Response(null, { status: 200, headers: { 'x-middleware-next': '1' } });
  }
  if (!upstream.ok) {
    // No markdown representation for this route: fall back to HTML.
    return new Response(null, { status: 200, headers: { 'x-middleware-next': '1' } });
  }

  const body = await upstream.text();
  const tokens = Math.ceil(body.length / 4);
  return new Response(body, {
    status: 200,
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'x-markdown-tokens': String(tokens),
      vary: 'Accept',
      // markdown responses are agent-specific; do not let shared caches serve them to browsers
      'cache-control': 'private, no-store',
    },
  });
}