import { defineConfig } from 'astro/config';
import { rehypeHeadingIds, unified } from '@astrojs/markdown-remark';
import remarkCjkFriendly from 'remark-cjk-friendly';
import remarkCjkFriendlyStrikethrough from 'remark-cjk-friendly-gfm-strikethrough';
import remarkGfm from 'remark-gfm';
import { rehypeHeadingAnchors } from './src/lib/rehype-heading-anchors.mjs';
import { rehypeLinksAndImages } from './src/lib/rehype-links-and-images.mjs';

export default defineConfig({
  site: 'https://tillog.netlify.app',
  build: { format: 'directory' },
  compressHTML: true,
  i18n: {
    locales: ['ko', 'en'],
    defaultLocale: 'ko',
    routing: { prefixDefaultLocale: false },
  },
  markdown: {
    processor: unified({
      gfm: false,
      // Posts write ranges such as "0~5", which must not become strikethrough.
      // The CJK plugins keep "**용어(Term)**은" bold; standard Markdown does not
      // when a letter follows the closing marks directly.
      remarkPlugins: [
        [remarkGfm, { singleTilde: false }],
        remarkCjkFriendly,
        [remarkCjkFriendlyStrikethrough, { singleTilde: false }],
      ],
      rehypePlugins: [rehypeLinksAndImages, rehypeHeadingIds, rehypeHeadingAnchors],
    }),
    shikiConfig: { theme: 'github-light', langAlias: { gradle: 'groovy', console: 'shellsession' } },
  },
});
