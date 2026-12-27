import { getPosts, postPath } from './content';
import { formatDate, type Locale } from './i18n';
import type { SearchItem } from './search';

/** Markdown without its marks. Code stays, since readers search for commands too. */
const plainText = (markdown: string) =>
  markdown
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/^\s*```.*$/gm, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1 ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    .replace(/^\s*(#{1,6}|>|[-*+]|\d+\.)\s+/gm, ' ')
    .replace(/\*\*|`|^\s*\|?[\s|:-]+$/gm, '')
    .replace(/\s+/g, ' ')
    .trim();

export async function searchIndex(locale: Locale) {
  const items = (await getPosts(locale)).map((post): SearchItem => ({
    path: postPath(post),
    title: post.data.title,
    description: post.data.description,
    tags: [...new Set([post.data.category.trim(), ...post.data.tags])],
    date: formatDate(locale, post.data.date, { month: 'long', year: 'numeric' }),
    text: plainText(post.body ?? '').normalize('NFC'),
  }));
  return Response.json(items);
}
