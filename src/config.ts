import type { icons } from './lib/icons';

export const site = {
  title: '한현상 블로그',
  subtitle: 'TIL을 기록하는 Tillog입니다.',
  copyright: 'Hyunsang Han © All rights reserved.',
  postsPerPage: 8,
  // Comments and feed entries were registered under this address. Changing it
  // would detach existing Disqus threads and make feed readers show every
  // post as new.
  legacyUrl: 'https://tillog.netlify.com',
  disqusShortname: 'tillog',
  googleAnalyticsId: 'G-G29M15S7CE',
  adsenseClient: 'ca-pub-5838174320346482',
  repository: 'https://github.com/HyunSangHan/TIL',
  author: {
    name: 'Hyunsang Han',
    photo: '/photo4.jpg',
    bio: 'Software engineer who was product manager',
    contacts: [
      { name: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/gustkd3' },
      { name: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/현상-한-971604178' },
      { name: 'GitHub', icon: 'github', href: 'https://github.com/HyunSangHan' },
      { name: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/phenomenon_kr' },
      { name: 'Email', icon: 'email', href: 'mailto:gustkd3@gmail.com' },
      { name: 'LINE', icon: 'line', href: 'line://ti/p/gustkd3' },
    ] satisfies { name: string; icon: keyof typeof icons; href: string }[],
  },
};
