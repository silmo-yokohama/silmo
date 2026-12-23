// 仕様: SCR-common
import { BADGES, breadcrumb, projectFile, README, workFile } from "./files";
import type { Profile } from "./profile";
import { formatProjectPeriod, type Project } from "./project";
import { SITE_HOST } from "./site";
import { LOGO } from "./terminal/lines";
import { stackNames, type Work } from "./work";
import { formatPeriod } from "./year-month";

/** 共有したときの画像の大きさ（px） */
export const SHARE_SIZE = { width: 1200, height: 630 };

/** 共有したときの画像で使うフォントの名前。読み込む側と使う側で違うと、エラーにならずに、ほかの形の文字になる */
export const SHARE_FONTS = { code: "code", text: "text" } as const;

/** 共有したときの画像に描く中身。エディタで `file` を開いた画面に見せる */
export type ShareCard = {
  file: string;
  /** 1行目。題の文字か、文字で描いた絵 */
  heading: { kind: "title" | "art"; text: string };
  /** 題の下に並べる行 */
  facts: { name: string; value: string }[];
};

/** 使った技術を描く数 */
const STACK_MAX = 5;

/** 絵文字、絵文字にもなる記号、それをつなぐ見えない文字。© ® ™ は、文字として描けるので残す */
const EMOJI =
  /(?![©®™])\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|[\uFE0F\u200D\u20E3\u{E0020}-\u{E007F}]/gu;

/** 絵文字を外す。画像を描く道具は、フォントにない絵文字を、ほかのサイトへ取りに行くため */
const withoutEmoji = (value: string) => value.replace(EMOJI, "").trim();

const title = (text: string): ShareCard["heading"] => ({
  kind: "title",
  text: withoutEmoji(text),
});

/** 中身のある行だけにする */
const toFacts = (rows: Record<string, string>): ShareCard["facts"] =>
  Object.entries(rows)
    .map(([name, value]) => ({ name, value: withoutEmoji(value) }))
    .filter(({ value }) => value !== "");

const toStack = (names: readonly string[]) =>
  names.slice(0, STACK_MAX).join("、");

/** エディタの枠に描く文字 */
export const SHARE_FRAME = {
  badge: BADGES.markdown,
  branch: "main",
  host: SITE_HOST,
};

/** 画像に出る文字を、重なりなしで全部並べたもの。フォントを、この文字だけに絞って取る */
export function cardText({ file, heading, facts }: ShareCard): string {
  const texts = [
    ...Object.values(SHARE_FRAME),
    breadcrumb(file),
    heading.text,
    ...facts.flatMap(({ name, value }) => [name, value]),
    // 行番号と、項目の名前の後ろと、入りきらない文の終わり
    "0123456789:…",
  ];
  return [...new Set(texts.join(""))].sort().join("");
}

/** 題の文字の大きさ（px）。小さい画面のカードでも読める範囲にする */
const TITLE_SIZE = { max: 68, maxInTwoLines: 58, min: 48 };
/** 英数字と半角の記号の幅。全角の文字を1とする。題のフォントの大文字に合わせて、少し広く見積もる */
const HALF_WIDTH = 0.65;

/** 題の幅の見積もり。全角の文字がいくつ分か */
const countWidth = (text: string) =>
  [...text].reduce(
    (sum, letter) =>
      sum + (/[\u0000-\u00FF\uFF61-\uFF9F]/.test(letter) ? HALF_WIDTH : 1),
    0,
  );

/**
 * 題の文字の大きさ。1行に入るなら1行に、入らなければ2行に収まる大きさにする。
 * 最後の1文字だけが、次の行に落ちないようにするため。どちらにも入らなければ、いちばん小さくする
 * @param width 題を描く幅（px）
 */
export function titleSize(title: string, width: number): number {
  const letters = countWidth(title);
  const oneLine = width / letters;
  if (oneLine >= TITLE_SIZE.min) {
    return Math.floor(Math.min(oneLine, TITLE_SIZE.max));
  }
  // 行の頭に置けない記号などで、行の終わりが1文字分空くことがある
  const twoLines = width / (letters / 2 + 1);
  return Math.floor(
    Math.max(Math.min(twoLines, TITLE_SIZE.maxInTwoLines), TITLE_SIZE.min),
  );
}

/** 業務経歴と個人開発のほかのページが使う画像 */
export const profileCard = (
  profile: Pick<Profile, "fullName" | "title">,
): ShareCard => ({
  file: README,
  heading: { kind: "art", text: LOGO },
  facts: toFacts({ name: profile.fullName, title: profile.title }),
});

/** 業務経歴1件の画像。社名は入れない */
export const workCard = (work: Work): ShareCard => ({
  file: workFile(work.id),
  heading: title(work.title),
  facts: toFacts({
    period: formatPeriod(work.period),
    role: work.role,
    stack: toStack(stackNames(work)),
  }),
});

/** 個人開発1件の画像 */
export const projectCard = (project: Project): ShareCard => ({
  file: projectFile(project.id),
  heading: title(project.name),
  facts: toFacts({
    period: formatProjectPeriod(project),
    purpose: project.purpose,
    stack: toStack(project.stack),
  }),
});
