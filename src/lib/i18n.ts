export const locales = ['ko', 'en'] as const;
export type Locale = (typeof locales)[number];

export const ui = {
  ko: {
    siteTitle: '한현상 블로그', siteSubtitle: 'TIL을 기록하는 Tillog입니다.',
    language: '한국어', articles: '글', tags: '태그', categories: '카테고리', about: '소개',
    contact: '연락처', read: '읽기', allArticles: '전체 글', prev: '이전', next: '다음',
    taggedAs: (name: string) => `"${name}" 태그의 글`,
    postedIn: (name: string) => `"${name}" 카테고리의 글`,
    page: '페이지', empty: '아직 글이 없습니다.', notFound: '페이지를 찾을 수 없습니다.',
    corrections: '잘못된 내용이 있다면 Pull Request로 고쳐주시거나 혹은 Issue를 통해 제게 꼭 알려주세요! 댓글도 좋습니다.',
  },
  en: {
    siteTitle: "Hyunsang Han's Blog", siteSubtitle: 'Tillog, notes on what I learn.',
    language: 'English', articles: 'Articles', tags: 'Tags', categories: 'Categories', about: 'About me',
    contact: 'Contact me', read: 'Read', allArticles: 'All articles', prev: 'Prev', next: 'Next',
    taggedAs: (name: string) => `Posts tagged "${name}"`,
    postedIn: (name: string) => `Posts in "${name}"`,
    page: 'Page', empty: 'No posts in English yet.', notFound: 'Page not found.',
    corrections: 'Found a mistake? Please send a pull request, open an issue or leave a comment.',
  },
};

/** Korean keeps the original addresses; English lives under /en/. */
export const localePath = (locale: Locale, path: string) =>
  locale === 'ko' ? path : `/en${path}`;

export const formatDate = (locale: Locale, date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale === 'ko' ? 'ko-KR' : 'en-US', { timeZone: 'Asia/Seoul', ...options }).format(date);
