import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Korean files sit directly in the folder and English ones under `en/`,
// with the same file name. The default ID would be the `slug` field, which
// both languages share, so use the file path instead.
const markdown = (base: string) =>
  glob({
    base,
    pattern: ['*.md', 'en/*.md'],
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  });

const posts = defineCollection({
  loader: markdown('./content/posts'),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().default(false),
    description: z.string().default(''),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    socialImage: z.string().optional(),
  }),
});

const pages = defineCollection({
  loader: markdown('./content/pages'),
  schema: z.object({
    title: z.string(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts, pages };
