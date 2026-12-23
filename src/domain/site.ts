// 仕様: SCR-common
// 設計: ARC-guards

/** サイトの名前。題の後ろと、共有したときのカードに出す */
export const SITE_NAME = "SilMo";
/** ページの題。`{ページの名前} | SilMo` の形 */
export const pageTitle = (name: string) => `${name} | ${SITE_NAME}`;
/** エディタで開いている作業場の名前。画面の枠、パンくず、プロンプト、自己紹介の見出しに出す */
export const WORKSPACE = "silmo";
/** 公開する住所 */
export const SITE_URL = "https://silmo.jp";
/** 公開する住所のホスト名。画面の枠、プロンプト、共有したときの画像に出す */
export const SITE_HOST = new URL(SITE_URL).host;
/** サイトのコードを置いている所 */
export const REPOSITORY_URL = "https://github.com/silmo-yokohama/silmo";

/**
 * 公開しているサイトとして動いているか。プレビューと手元は含まない。
 * @param env Vercel が入れる環境変数 `VERCEL_ENV`
 */
export const isProduction = (env: string | undefined) => env === "production";

/** `/works` のような道筋を、公開する住所にする */
export const toSiteUrl = (path: string) => new URL(path, SITE_URL).href;
