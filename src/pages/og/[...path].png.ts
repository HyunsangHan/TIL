import type { APIRoute, GetStaticPaths } from 'astro';
import { getPosts, localeOf, postImagePath, type Post } from '../../lib/content';
import { locales } from '../../lib/i18n';
import { postImage } from '../../lib/post-image';

export const getStaticPaths = (async () => {
  const posts = (await Promise.all(locales.map(getPosts))).flat();
  return posts
    .filter((post) => !post.data.socialImage)
    .map((post) => ({
      params: { path: postImagePath(post).replace(/^\/og\/|\.png$/g, '') },
      props: { post },
    }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ post: Post }> = async ({ props: { post } }) =>
  new Response(new Uint8Array(await postImage(post.data.title, post.data.category, localeOf(post))), {
    headers: { 'Content-Type': 'image/png' },
  });
