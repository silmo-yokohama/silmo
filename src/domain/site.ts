// 仕様: OVW-quality, SCR-common

/** サイトの名前と、公開しているときの住所 */
export const SITE = {
  name: 'SilMo',
  title: 'SilMo - フリーランスフロントエンドエンジニア',
  url: 'https://silmo.jp',
  locale: 'ja_JP',
} as const;

/** 持ち主の、サイトの外の置き場所 */
export const SOCIAL = {
  github: 'https://github.com/silmo-yokohama',
  x: { url: 'https://x.com/silmo_yokohama', handle: '@silmo_yokohama' },
} as const;

export const REPOSITORY_URL = `${SOCIAL.github}/silmo`;
