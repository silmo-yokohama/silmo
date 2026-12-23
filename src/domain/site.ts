// 仕様: SCR-common

/** サイトの名前。題の後ろと、共有したときのカードに出す */
export const SITE_NAME = "SilMo";
/** 公開する住所 */
export const SITE_URL = "https://silmo.jp";
/** サイトのコードを置いている所 */
export const REPOSITORY_URL = "https://github.com/silmo-yokohama/silmo";

/** `/works` のような道筋を、公開する住所にする */
export const toSiteUrl = (path: string) => new URL(path, SITE_URL).href;
