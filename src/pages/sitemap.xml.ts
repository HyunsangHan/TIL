import type { APIRoute } from 'astro';
import { getAlternates, getRoutes, isIndexable } from '../lib/content';

export const GET: APIRoute = async ({ site }) => {
  const routes = await getRoutes();
  const href = (path: string) => new URL(path, site).href.replace(/&/g, '&amp;');
  // robots.txt keeps search engines out of the About and Contact pages.
  const listed = [...routes].filter(([, route]) => route.kind !== 'page' && isIndexable(route));
  const urls = listed.map(([path]) => {
    const links = getAlternates(routes, path)
      .map((a) => `<xhtml:link rel="alternate" hreflang="${a.locale}" href="${href(a.path)}"/>`)
      .join('');
    return `<url><loc>${href(path)}</loc>${links}</url>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
