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

// Dates written without a time zone mean Korean time.
const date = z.preprocess(
  (value) =>
    typeof value === 'string' && !/(Z|[+-]\d\d:?\d\d)$/.test(value) ? `${value}+09:00` : value,
  z.coerce.date(),
);

const posts = defineCollection({
  loader: markdown('./content/posts'),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    date,
    draft: z.boolean().default(false),
    description: z.string().default(''),
    category: z.string(),
    tags: z.array(z.string()).default([]).transform((tags) => tags.filter((tag) => tag.trim())),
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

// The list of tags that posts can use, one file per tag.
const tags = defineCollection({
  loader: glob({ base: './content/tags', pattern: '*.yml' }),
  schema: z.object({ name: z.string() }),
});

export const collections = { posts, pages, tags };
