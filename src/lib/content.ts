import { getCollection, type CollectionEntry } from 'astro:content';
import kebabCase from 'lodash.kebabcase';
import { site } from '../config';
import { locales, localePath, type Locale } from './i18n';

export type Post = CollectionEntry<'posts'>;
export type PageEntry = CollectionEntry<'pages'>;

export const localeOf = (entry: { id: string }): Locale =>
  entry.id.startsWith('en/') ? 'en' : 'ko';

export const postPath = (post: Post) =>
  localePath(localeOf(post), `/posts/${post.data.slug}/`);

/** Address of the preview image made for a post. */
export const postImagePath = (post: Post) => `/og${postPath(post).replace(/\/$/, '')}.png`;

export const pageSlug = (page: PageEntry) => page.id.replace(/^en\//, '');

export type TermKind = 'tag' | 'category';
export const termPath = (locale: Locale, kind: TermKind, name: string) =>
  localePath(locale, `/${kind}/${kebabCase(name)}/`);

/** Published posts, newest first. */
export async function getPosts(locale: Locale): Promise<Post[]> {
  const posts = await getCollection('posts', (p) => !p.data.draft && localeOf(p) === locale);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getPages(locale: Locale): Promise<PageEntry[]> {
  return getCollection('pages', (p) => !p.data.draft && localeOf(p) === locale);
}

/** Stops the build when a post uses a tag that is not in `content/tags`, such as a typo. */
async function checkTags() {
  const listed = new Map<string, string>();
  for (const { id, data } of await getCollection('tags')) {
    // "NodeJS" and "Node js" would look like two tags to readers.
    const key = data.name.toLowerCase().replace(/[\s_-]+/g, '');
    const other = listed.get(key);
    if (other) throw new Error(`content/tags has "${other}" and "${data.name}" (${id}.yml). Keep one.`);
    listed.set(key, data.name);
  }

  const names = new Set(listed.values());
  const unknown = (await getCollection('posts')).flatMap(({ id, data }) =>
    data.tags.filter((tag) => !names.has(tag)).map((tag) => `  "${tag}" in content/posts/${id}.md`),
  );
  if (unknown.length > 0) {
    throw new Error(`These tags are not in content/tags. Fix the spelling or add them:\n${unknown.join('\n')}`);
  }
}

export interface Term { name: string; posts: Post[] }

/** Groups posts by tag or category. Names that share an address ("OS", "Os") are one group. */
export function groupBy(kind: TermKind, posts: Post[]): Term[] {
  const groups = new Map<string, Term>();
  for (const post of posts) {
    const names = kind === 'tag' ? post.data.tags : [post.data.category];
    for (const name of new Map(names.map((n) => [kebabCase(n), n])).values()) {
      const key = kebabCase(name);
      const term = groups.get(key) ?? { name, posts: [] };
      term.posts.push(post);
      groups.set(key, term);
    }
  }
  return [...groups.values()].sort((a, b) => (a.name < b.name ? -1 : 1));
}

export interface Neighbors { prev?: Post; next?: Post; related: Post[] }

/** What to read after a post: the ones published before and after it, and others that share its tags. */
export function getNeighbors(post: Post, posts: Post[]): Neighbors {
  const index = posts.findIndex(({ id }) => id === post.id);
  const [next, prev] = [posts[index - 1], posts[index + 1]];
  const uses = (tag: string) => posts.filter(({ data }) => data.tags.includes(tag)).length;
  // A shared tag says more when few posts have it.
  const weights = new Map(post.data.tags.map((tag) => [tag, 1 / uses(tag)]));
  const related = posts
    .filter((p) => ![post, prev, next].includes(p) && p.data.category !== 'Advertisement')
    .map((p) => ({ p, score: p.data.tags.reduce((sum, tag) => sum + (weights.get(tag) ?? 0), 0) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ p }) => p);
  return { prev, next, related };
}

export interface ListPage {
  posts: Post[];
  /** 0 for the first page. The second page is `/page/1/`, as on the old site. */
  index: number;
  prev?: string;
  next?: string;
}

/** Splits posts into list pages. `base` starts and ends with a slash. */
export function paginate(posts: Post[], base: string): (ListPage & { path: string })[] {
  const count = Math.max(1, Math.ceil(posts.length / site.postsPerPage));
  const pathOf = (i: number) => (i === 0 ? base : `${base}page/${i}/`);
  return Array.from({ length: count }, (_, index) => ({
    index,
    path: pathOf(index),
    posts: posts.slice(index * site.postsPerPage, (index + 1) * site.postsPerPage),
    prev: index > 0 ? pathOf(index - 1) : undefined,
    next: index < count - 1 ? pathOf(index + 1) : undefined,
  }));
}

export type Route =
  | { kind: 'post'; locale: Locale; post: Post; neighbors: Neighbors }
  | { kind: 'search'; locale: Locale }
  | { kind: 'page'; locale: Locale; page: PageEntry }
  | { kind: 'index'; locale: Locale; list: ListPage }
  | { kind: 'term'; locale: Locale; termKind: TermKind; name: string; list: ListPage }
  | { kind: 'terms'; locale: Locale; termKind: TermKind; terms: Term[] };

/** Every page of the site by address. Pages and the sitemap both use this. */
export async function getRoutes(): Promise<Map<string, Route>> {
  await checkTags();
  const routes = new Map<string, Route>();
  const add = (path: string, route: Route) => {
    if (routes.has(path)) throw new Error(`Two pages share the address ${path}`);
    routes.set(path, route);
  };

  for (const locale of locales) {
    const posts = await getPosts(locale);
    for (const post of posts) add(postPath(post), { kind: 'post', locale, post, neighbors: getNeighbors(post, posts) });
    add(localePath(locale, '/search/'), { kind: 'search', locale });
    for (const page of await getPages(locale)) {
      add(localePath(locale, `/pages/${pageSlug(page)}/`), { kind: 'page', locale, page });
    }
    for (const { path, ...list } of paginate(posts, localePath(locale, '/'))) {
      add(path, { kind: 'index', locale, list });
    }
    for (const [termKind, listPath] of [['tag', '/tags/'], ['category', '/categories/']] as const) {
      const terms = groupBy(termKind, posts);
      add(localePath(locale, listPath), { kind: 'terms', locale, termKind, terms });
      for (const { name, posts } of terms) {
        for (const { path, ...list } of paginate(posts, termPath(locale, termKind, name))) {
          add(path, { kind: 'term', locale, termKind, name, list });
        }
      }
    }
  }
  return routes;
}

const isEmpty = (route: Route) =>
  (route.kind === 'index' && route.list.posts.length === 0) ||
  (route.kind === 'terms' && route.terms.length === 0);

/** Addresses of the same page in each language, when more than one exists. */
export function getAlternates(routes: Map<string, Route>, path: string) {
  const base = path.replace(/^\/en\//, '/');
  const found = locales
    .map((locale) => ({ locale, path: localePath(locale, base) }))
    .filter(({ path }) => routes.has(path) && !isEmpty(routes.get(path)!));
  return found.length > 1 ? found : [];
}

/** Empty lists and the search page stay reachable but are kept out of search engines. */
export const isIndexable = (route: Route) => route.kind !== 'search' && !isEmpty(route);
