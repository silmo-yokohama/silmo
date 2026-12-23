// 仕様: SCR-common
// 設計: ARC-guards
import { FILES, toPath } from "./files";
import { REPOSITORY_URL, SITE_URL, toSiteUrl } from "./site";
import { toDay } from "./year-month";

const toText = (lines: readonly string[]) => `${lines.join("\n")}\n`;

/** `security.txt` の期限。組み立てた日からの日数 */
const SECURITY_VALID_DAYS = 360;
const DAY_MS = 24 * 60 * 60 * 1000;

/** 弱い所を見つけた人に、知らせる先を伝えるファイル（RFC 9116） */
export function securityTxt(builtAt: Date): string {
  const expires = new Date(builtAt.getTime() + SECURITY_VALID_DAYS * DAY_MS);
  return toText([
    `Contact: ${toSiteUrl(toPath(FILES.contact))}`,
    `Expires: ${expires.toISOString()}`,
    "Preferred-Languages: ja",
    `Canonical: ${toSiteUrl("/.well-known/security.txt")}`,
  ]);
}

/** 同業の人に、誰が何で作ったかを伝えるファイル。形は humanstxt.org の見本に合わせる */
export const humansTxt = (handle: string, builtAt: Date): string =>
  toText([
    "/* TEAM */",
    `Developer: ${handle}`,
    "",
    "/* SITE */",
    `URL: ${SITE_URL}`,
    `Source: ${REPOSITORY_URL}`,
    `Last update: ${toDay(builtAt)}`,
    "Built with: Next.js, React, TypeScript, Tailwind CSS, microCMS, Vercel",
  ]);

const SOURCE_NOTE = "このサイトのコードは、GitHubで公開しています。";

/** ページの HTML に入れるコメント。ソースを見に来た人に向けて書く */
export const HTML_COMMENT = `<!--
  ソースまで見に来てくれて、ありがとうございます。
  ${SOURCE_NOTE}
  ${REPOSITORY_URL}
-->`;

/** ブラウザのコンソールに出すひとこと。開発者ツールを開いた人に、ターミナルで遊べることを伝える */
const CONSOLE_NOTE = `画面の下のターミナルで help と打つと、使えるコマンドが出ます。
${SOURCE_NOTE}
${REPOSITORY_URL}`;

/** ひとことを出すスクリプト。ページの頭に、そのまま書く */
export const CONSOLE_SCRIPT = `console.log(${JSON.stringify(CONSOLE_NOTE)})`;
