export const locales = ['ko', 'en'] as const;
export type Locale = (typeof locales)[number];

export const ui = {
  ko: {
    articles: 'Articles', tags: 'Tags', categories: 'Categories', about: 'About me',
    contact: 'Contact me', read: 'Read', allArticles: 'All Articles', published: 'Published',
    taggedAs: (name: string) => `All Posts tagged as "${name}"`,
    postedIn: (name: string) => `All Posts in "${name}"`,
    page: 'Page', empty: '아직 글이 없습니다.', notFound: '페이지를 찾을 수 없습니다.',
    corrections: '잘못된 내용이 있다면 Pull Request로 고쳐주시거나 혹은 Issue를 통해 제게 꼭 알려주세요! 댓글도 좋습니다.',
  },
  en: {
    articles: 'Articles', tags: 'Tags', categories: 'Categories', about: 'About me',
    contact: 'Contact me', read: 'Read', allArticles: 'All Articles', published: 'Published',
    taggedAs: (name: string) => `All Posts tagged as "${name}"`,
    postedIn: (name: string) => `All Posts in "${name}"`,
    page: 'Page', empty: 'No posts in English yet.', notFound: 'Page not found.',
    corrections: 'Found a mistake? Please send a pull request, open an issue or leave a comment.',
  },
};

/** Korean keeps the original addresses; English lives under /en/. */
export const localePath = (locale: Locale, path: string) =>
  locale === 'ko' ? path : `/en${path}`;

export const formatDate = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', ...options }).format(date);
