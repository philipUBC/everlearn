export const siteConfig = {
  name: '知學',
  englishName: 'Everlearn',
  creator: 'Cheuk Kit (Philip) Chung',
  email: 'ookkchung8@gmail.com',
  pilot: true,
  communities: ['Vancouver Chinatown', 'Richmond', 'Burnaby', 'Vancouver', 'Coquitlam', 'Surrey', 'North Vancouver'],
};
export const locales = ['zh-hant', 'zh-hans', 'en', 'fr'] as const;
export type Locale = typeof locales[number];
export const localeNames = { 'zh-hant': '繁體中文', 'zh-hans': '简体中文', en: 'English', fr: 'Français' };
export function pathFor(lang: Locale, path = '') {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${lang}/${path}${path && !path.endsWith('/') ? '/' : ''}`;
}
export function asset(path: string) { return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`; }

export function sosLink(lang: Locale) {
  const locale = {'zh-hant':'zh-Hant', 'zh-hans':'zh-Hans', en:'en', fr:'en'}[lang];
  const label = {'zh-hant':'緊急求助', 'zh-hans':'紧急求助', en:'Emergency help', fr:'Aide d’urgence (EN)'}[lang];
  return {href: asset(`sos/#${locale}`), label};
}
