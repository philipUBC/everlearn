export const websiteGroups = {
  ai: [
    ['duck-ai', 'Duck.ai', 'https://duck.ai/'],
    ['qwen', 'Qwen AI', 'https://chat.qwen.ai/'],
  ],
  languages: [
    ['duolingo', 'Duolingo', 'https://www.duolingo.com/'],
    ['mango', 'Mango Languages', 'https://www.vpl.ca/digital-library/mango-languages'],
    ['translate', 'Google Translate', 'https://translate.google.com/'],
  ],
  outings: [
    ['maps', 'Google Maps', 'https://www.google.com/maps/'],
    ['skyscanner', 'Skyscanner', 'https://www.skyscanner.ca/'],
    ['vpl', 'Vancouver Public Library', 'https://www.vpl.ca/'],
  ],
  communication: [
    ['docs', 'Google Docs', 'https://docs.google.com/document/u/0/'],
    ['gmail', 'Gmail (Google Mail)', 'https://mail.google.com/mail/'],
  ],
  media: [
    ['youtube', 'YouTube', 'https://www.youtube.com/'],
    ['singtao', 'Sing Tao Canada', 'https://www.singtao.ca/vancouver/'],
  ],
} as const;

export type WebsiteGroup = keyof typeof websiteGroups;
export type WebsiteId = (typeof websiteGroups)[WebsiteGroup][number][0];
