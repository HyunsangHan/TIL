import { site } from '../config';
import { getPosts, postPath } from './content';
import { localePath, ui, type Locale } from './i18n';

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function rss(locale: Locale, base: URL): Promise<Response> {
  const items = (await getPosts(locale)).map((post) => {
    const path = postPath(post);
    // Same ID as the old feed, so readers do not see old posts as new.
    const guid = site.legacyUrl + path.replace(/\/$/, '');
    return `<item>
<title>${escape(post.data.title)}</title>
<description>${escape(post.data.description)}</description>
<link>${escape(new URL(path, base).href)}</link>
<guid isPermaLink="false">${escape(guid)}</guid>
<pubDate>${post.data.date.toUTCString()}</pubDate>
<content:encoded>${escape(post.rendered?.html ?? '')}</content:encoded>
</item>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
<title>${escape(ui[locale].siteTitle)}</title>
<description>${escape(ui[locale].siteSubtitle)}</description>
<link>${new URL(localePath(locale, '/'), base).href}</link>
<language>${locale}</language>
${items.join('\n')}
</channel>
</rss>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
